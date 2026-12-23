import { clerkMiddleware } from "@clerk/astro/server";
import { triggerUserAccessEvent } from "./lib/clerk/user-provisioning";
import type { APIContext } from "astro";
import { checkUserGameAccess } from "./utils/checkUserGameAccess";

import { handleUserWithoutRole, handleInsertUsersAdmin } from "./utils/utils";
import { checkUserPaymentAccess } from "./utils/chechUserPaymentAccess";
import { getUserRole } from "./utils/getUserRole";

function waitUntil(context: APIContext, promise: Promise<any>) {
  // @ts-ignore - Vercel/Cloudflare specific
  if (context.locals?.waitUntil) {
    // @ts-ignore
    context.locals.waitUntil(promise);
  } else if (import.meta.env.DEV) {
    promise.catch(e => console.error("Background task failed:", e));
  } else {
    promise.catch(e => console.error("Background task failed:", e));
  }
}

function getClientIp(context: APIContext): string {
  const forwarded = context.request.headers.get('x-forwarded-for')?.toString();
  if (forwarded) return forwarded;
  try {
    return context.clientAddress || 'unknown';
  } catch {
    return 'unknown';
  }
}

function asyncLogAccessEvent(
  context: APIContext,
  userId: string,
  orgRole: string | undefined,
  action: 'login' | 'logout' | 'access' | 'redirect' | 'denied',
  route: string,
  metadata?: Record<string, any>
) {
  const promise = triggerUserAccessEvent({
    userId,
    email: '',
    action,
    route,
    role: orgRole,
    ip: getClientIp(context),
    userAgent: context.request.headers.get('user-agent')?.toString(),
    metadata: {
      timestamp: new Date().toISOString(),
      source: 'middleware',
      ...metadata
    }
  }).catch(error => {
    console.warn('Error registrando evento (no crítico):', error?.message || error);
  });

  return promise;
}

function parseCookies(cookieHeader?: string) {
  return (cookieHeader || '').split(';').map(c => c.trim()).reduce<Record<string, string>>((acc, kv) => {
    if (!kv) return acc;
    const [k, ...vParts] = kv.split('=');
    const v = vParts.join('=');
    if (k && v !== undefined) acc[k] = decodeURIComponent(v);
    return acc;
  }, {});
}

// ⚡️ In-memory TTL caches to avoid hitting Turso/Clerk on every navigation/prefetch
const ADMIN_SYNC_TTL_MS = 10 * 60 * 1000;
const PAYMENT_CACHE_TTL_MS = 60 * 1000;
const ROLE_CACHE_TTL_MS = 5 * 60 * 1000;

const adminSyncCache = new Map<string, number>();
const paymentCache = new Map<string, { data: { canAccess: boolean; daysRemaining: number; isExpired: boolean }; ts: number }>();
const roleCache = new Map<string, { role: string; ts: number }>();

function isPrefetchRequest(request: Request): boolean {
  const purpose = request.headers.get('purpose') || '';
  const secPurpose = request.headers.get('sec-purpose') || '';
  return purpose.includes('prefetch') || secPurpose.includes('prefetch');
}

function redirectToRoute(route: string, message: string, status: number = 302) {
  console.log(`🔄 REDIRECT: ${message} -> ${route} (Status: ${status})`);
  const encodedMessage = encodeURIComponent(message);
  const redirectUrl = message ? `${route}?message=${encodedMessage}` : route;
  return new Response(null, {
    status,
    headers: {
      Location: redirectUrl,
    },
  });
}

// ⚡️ Separamos el handler protegido por Clerk del bypass completo
const clerkHandler = clerkMiddleware(async (auth, context, next) => {

  const { userId, sessionId, orgRole } = auth();
  const currentPath = new URL(context.request.url).pathname;

  // ✅ Rutas públicas que pasan por Clerk (necesitan Astro.locals.auth()) pero no requieren auth
  if (
    currentPath.startsWith('/agenda/meet') ||
    currentPath.startsWith('/agenda/confirm')
  ) {
    return next();
  }

  // ✅ Otras rutas API (excepto signaling que ya bypass en el onRequest) pasan sin bloqueo
  if (currentPath.startsWith('/api/')) {
    return next();
  }

  const cookies = parseCookies(context.request.headers.get('cookie') ?? '');
  const authSource = cookies['auth_source'];
  const isGameLogin = typeof authSource === 'string' && authSource.startsWith('game:');
  const gameId = isGameLogin ? authSource.split(':')[1] : null;

  // Redirigir a login si no hay sesión en rutas protegidas
  if (!userId && (
    currentPath.startsWith('/client') ||
    currentPath.startsWith('/dashboard') ||
    currentPath.startsWith('/admin') ||
    currentPath.startsWith('/agenda')
  )) {
    return redirectToRoute('/', 'Debes iniciar sesión');
  }

  // Página raíz sin sesión: pasar
  if (!userId && currentPath === '/') {
    return next();
  }

  const isPrefetch = isPrefetchRequest(context.request);

  // ⚡ Log de acceso (omitir en prefetches para no duplicar registros ni latencia)
  if (!isPrefetch) {
    waitUntil(context, asyncLogAccessEvent(
      context,
      userId ?? 'anonymous',
      orgRole ?? 'SIN_ROL',
      'access',
      currentPath,
      { sessionId, authenticated: true }
    ));
  }

  // Validar acceso a juego
  if (isGameLogin && userId) {
    const allowed = await checkUserGameAccess(userId, gameId);
    if (!allowed) {
      waitUntil(context, asyncLogAccessEvent(
        context,
        userId ?? 'anonymous',
        orgRole ?? 'SIN_ROL',
        'denied',
        currentPath,
        { reason: 'game_access_denied', gameId }
      ));
      const res = redirectToRoute('/', 'No tienes acceso al juego');
      res.headers.set('Set-Cookie', 'auth_source=; Path=/; Max-Age=0;');
      return res;
    }
  }

  let newAssignedRole = "";

  const now = Date.now();
  const cachedPayment = userId ? paymentCache.get(userId) : undefined;
  const paymentCheckPromise = (cachedPayment && now - cachedPayment.ts < PAYMENT_CACHE_TTL_MS)
    ? Promise.resolve(cachedPayment.data)
    : checkUserPaymentAccess(userId ?? "").then(res => {
        if (userId) paymentCache.set(userId, { data: res, ts: Date.now() });
        return res;
      });

  let adminInsertPromise: Promise<void | string> = Promise.resolve();
  let shouldSetAdminCookie = false;

  if (orgRole === "org:admin" && userId) {
    const lastSync = adminSyncCache.get(userId) ?? 0;
    const hasSyncCookie = cookies['psi_admin_synced'] === '1';
    if (!hasSyncCookie && now - lastSync >= ADMIN_SYNC_TTL_MS) {
      adminInsertPromise = handleInsertUsersAdmin(context, userId).then((res) => {
        adminSyncCache.set(userId, Date.now());
        shouldSetAdminCookie = true;
        return res;
      });
    }
  }

  const [{ canAccess, daysRemaining, isExpired }] = await Promise.all([
    paymentCheckPromise,
    adminInsertPromise
  ]);

  if (!canAccess) {
    waitUntil(context, asyncLogAccessEvent(
      context,
      userId ?? 'anonymous',
      orgRole ?? 'SIN_ROL',
      'denied',
      currentPath,
      { reason: 'payment_required', daysRemaining, isExpired }
    ));

    if (isExpired) {
      return redirectToRoute('/', 'Su cuenta ha vencido. Por favor comuníquese con administración para habilitar su cuenta.');
    }
    return redirectToRoute('/', `Acceso restringido - por favor complete su pago (${daysRemaining} días restantes)`);
  }

  if (!orgRole) {
    const cachedRole = userId ? roleCache.get(userId) : undefined;
    if (cachedRole && now - cachedRole.ts < ROLE_CACHE_TTL_MS) {
      newAssignedRole = cachedRole.role;
    } else {
      newAssignedRole = await getUserRole(userId ?? "");

      if (!newAssignedRole) {
        newAssignedRole = await handleUserWithoutRole(context, userId ?? "", isGameLogin);
      }

      if (userId && newAssignedRole) {
        roleCache.set(userId, { role: newAssignedRole, ts: Date.now() });
      }
    }

    if (!newAssignedRole) {
      waitUntil(context, asyncLogAccessEvent(
        context,
        userId ?? 'anonymous',
        newAssignedRole,
        'denied',
        currentPath,
        { reason: 'role_assignment_failed' }
      ));
      return redirectToRoute('/index', 'Error asignando rol, por favor intente de nuevo');
    }
  } else {
    newAssignedRole = orgRole;
  }

  if (newAssignedRole === "org:admin") {
    if (currentPath.startsWith('/dashboard') || currentPath.startsWith('/admin') || currentPath.startsWith('/client/games')) {
      const response = await next();
      if (shouldSetAdminCookie) {
        response.headers.append('Set-Cookie', 'psi_admin_synced=1; Path=/; Max-Age=600; HttpOnly; SameSite=Lax');
      }
      return response;
    }

    waitUntil(context, asyncLogAccessEvent(
      context,
      userId ?? 'anonymous',
      newAssignedRole,
      'redirect',
      '/dashboard',
      { fromRoute: currentPath, targetRole: 'admin', role: newAssignedRole }
    ));
    return redirectToRoute('/dashboard', 'Redirigiendo a dashboard');
  }

  if (newAssignedRole === "org:client" || newAssignedRole === "org:moderator") {
    if (currentPath.startsWith('/client')) {
      return next();
    }

    console.log("🔄 Redirigiendo client a client");
    waitUntil(context, asyncLogAccessEvent(
      context,
      userId ?? 'anonymous',
      newAssignedRole,
      'redirect',
      '/client',
      { fromRoute: currentPath, targetRole: 'client', role: newAssignedRole }
    ));
    return redirectToRoute('/client', 'Redirigiendo a client');
  }

  // Rol no reconocido
  waitUntil(context, asyncLogAccessEvent(
    context,
    userId ?? 'anonymous',
    newAssignedRole,
    'denied',
    currentPath,
    { reason: 'unrecognized_role', role: newAssignedRole }
  ));
  return redirectToRoute('/', 'Rol de usuario no válido');
});

// ⚡️ OnRequest principal: Clerk solo para rutas que lo necesitan
export const onRequest = async (context: APIContext, next: any) => {
  const currentPath = new URL(context.request.url).pathname;

  // Rutas que NO necesitan Clerk en absoluto
  if (
    currentPath === '/api/agenda/signaling' ||
    currentPath.startsWith('/_') ||
    currentPath.includes('.') ||
    currentPath === '/favicon.ico' ||
    currentPath === '/error'
  ) {
    return next();
  }

  return clerkHandler(context, next);
};