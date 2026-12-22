# Lectura (menú + deck psicoeducativo protegido) — Design Spec

> Base: `feature/PSI001-fix-ui` (apilada, decisión del usuario 2026-12-20).
> Fuente de contenido: `Psicoeducación_ Cómo nuestros pensamientos influyen en nuestras emociones y comportamientos.pdf` (10 páginas, repo root).

---

## 1. Problema

Los psicólogos necesitan material psicoeducativo dentro de la plataforma, pero el
PDF circulando suelto se copia, se descarga y se reutiliza sin control. Sin un
menú dedicado no hay dónde ponerlo; sin protección el contenido se filtra.

## 2. Roles y AC

| Rol | Quién es | Goal principal |
|---|---|---|
| Psicólogo (`org:client`) | usuario de la plataforma | leer el material en la app |
| Admin (`org:admin`) | gestor CRM | activar/desactivar el módulo Lectura |

### Acceptance Criteria

- [ ] **AC-1:** Given el admin con `Lectura` desactivado en la plantilla global,
      When el psicólogo abre el sidebar, Then **no** aparece el ítem "Lectura".
- [ ] **AC-2:** Given el admin activa `Lectura` (global + aplicar a existentes),
      When el psicólogo recarga, Then el ítem "Lectura" abre `/client/lectura`.
- [ ] **AC-3:** Given `/client/lectura`, When carga, Then se muestra una card con
      el nombre exacto del documento.
- [ ] **AC-4:** Given click en la card, When se abre el modal, Then el deck se
      navega con botones, flechas del teclado, Escape cierra, y el contenido se
      muestra en slides tipo PowerPoint (16:9, transiciones, progreso).
- [ ] **AC-5:** Given el modal abierto, When el usuario intenta copiar / pegar /
      clic derecho / arrastrar / imprimir / `F12` / `Ctrl+Shift+I|J|C` /
      `Ctrl+P` / `Ctrl+S`, Then la acción se bloquea y aparece un aviso.
- [ ] **AC-6:** Given el modal abierto, When la ventana pierde foco o se abre
      DevTools, Then el contenido queda desenfocado (blur) hasta recuperar foco.
- [ ] **AC-7:** Given un admin intenta abrir `/client/lectura`, Then el
      middleware lo redirige a `/dashboard` (regla existente, sin cambios).

## 3. Criterios UX

- **Loading:** skeleton de cards (mismo patrón que el sidebar).
- **Empty:** sin documents no aplica (1 card); estado vacío defensivo igual.
- **Error:** el modal nunca rompe la página — fallos de teclado/foco degradan a
  aviso, no a crash.
- **Primary action:** abrir el documento (la card).
- **Mobile:** modal a pantalla completa, targets ≥ 44pt, sin scroll del body.

## 4. Flujo

```
Sidebar "Lectura" → /client/lectura (cards) → click card
  → modal fullscreen (deck 10 slides) ←→ navegar / Escape → cerrar
```

## 5. Diseño

### Rutas

```
src/pages/client/lectura.astro        # página (LayoutClient + DashboardWrapper)
```

### Componentes (uno por responsabilidad)

| Componente | Responsabilidad |
|---|---|
| `src/components/Lectura/LecturaPage.tsx` | grid de cards + estado open/close |
| `src/components/Lectura/ReadingModal.tsx` | shell del modal, nav del deck, watermark, avisos |
| `src/components/Lectura/slides.tsx` | contenido de las 10 slides (fuente: PDF) |
| `src/components/Lectura/useContentProtection.ts` | hook: bloqueos de teclado/clipboard/impresión/foco/devtools |

### Menú

- `src/lib/turso/Header/default-menu.ts`: nuevo item
  `{ id: 9, name: 'lectura', slug: 'lectura', nametext: 'Lectura', status: false }`
  → oculto por defecto; el admin lo activa en **Configuración → Módulos**
  (`SettingsCRM`, toggle existente + "aplicar a existentes").
- `src/components/sidebar/Sidebar.jsx`: icono libro en `getIcon()` para "lectura".
  El path se resuelve solo: `/client/${name}` → `/client/lectura`.

### Protección del contenido (alcance honesto)

Se bloquea: selección, copiar/cortar/pegar, clic derecho, drag, `window.print`,
`Ctrl/Cmd+P|S|U|A|C|X|V`, `F12`, `Ctrl/Cmd+Shift+I|J|C|K`, `PrintScreen` (key),
y blur del deck al perder foco / al detectar DevTools. Watermark diagonal con el
email del usuario.

**Fuera de alcance (no es posible en web):** impedir captura de pantalla del SO
(`Cmd+Shift+3/4` a nivel de sistema), y deshabilitar DevTools de forma
inaludible (se puede arrancar el navegador con flags). No hay DRM.

## 6. API

Ninguna nueva. Se reutiliza `GET/PATCH /api/settings/modules` existente.

## 7. Fuera de scope

- Subida/gestión de PDFs por parte del admin (el contenido se hardcodea en slides).
- Watermark por-usuario en base de datos (se usa el email de Clerk en cliente).
- Player de video / audio del material.
