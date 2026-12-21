# Tasks — Menú Lectura + deck protegido

## Task 1: Item "Lectura" en el menú por defecto + icono
**Description:** Agregar `{ id: 9, name: 'lectura', slug: 'lectura', nametext: 'Lectura', status: false }` a `DEFAULT_PSYCHOLOGIST_MENU` y el icono libro en `getIcon()` del sidebar.
**AC:**
- [ ] El ítem aparece con `status: false` (oculto por defecto).
- [ ] El sidebar renderiza icono propio para "Lectura".
**Verification:** `npx astro check` sin errores nuevos; revisar render del sidebar.
**Files:** `src/lib/turso/Header/default-menu.ts`, `src/components/sidebar/Sidebar.jsx`

## Task 2: Hook de protección de contenido
**Description:** `useContentProtection(open)` — bloquea clipboard/contextmenu/drag/impresión/atajos de DevTools, detecta pérdida de foco y DevTools.
**AC:**
- [ ] Con `open=false` no registra listeners (cleanup completo).
- [ ] Cada bloqueo dispara un callback de aviso visible.
**Verification:** `npx astro check`; reviso handlers uno por uno.
**Files:** `src/components/Lectura/useContentProtection.ts`

## Task 3: Página `/client/lectura` + cards
**Description:** Ruta con `LayoutClient` + `DashboardWrapper` + grid de cards (nombre exacto del documento) que abre el modal.
**AC:**
- [ ] `/client/lectura` renderiza autenticado, redirige sin sesión.
- [ ] Card muestra el nombre exacto del PDF y responde a click/Enter.
**Files:** `src/pages/client/lectura.astro`, `src/components/Lectura/LecturaPage.tsx`

## Task 4: Contenido del deck (10 slides)
**Description:** Convertir las 10 páginas del PDF a slides didácticas.
**AC:**
- [ ] Cubre las 10 páginas, sin inventar contenido.
**Files:** `src/components/Lectura/slides.tsx`

## Task 5: Modal deck PowerPoint-like
**Description:** Modal fullscreen: stage 16:9, transiciones, barra de progreso, nav (botones/teclado/Escape), watermark, avisos de bloqueo, blur por foco/devtools.
**AC:**
- [ ] AC-4, AC-5, AC-5 del spec cumplidos.
- [ ] Focus trap + Escape + aria-modal.
**Files:** `src/components/Lectura/ReadingModal.tsx`

## Task 6: Verificación
**AC:**
- [ ] `pnpm build` + `pnpm build:style` en verde.
- [ ] `npx astro check` sin errores.
- [ ] Smoke manual en dev server: menú off/on según toggle del admin.

## Checkpoint
- [ ] Review con usuario antes de PR
