# Implementation Plan: Menú Lectura + deck protegido

Spec: `docs/superpowers/specs/2026-12-20-lectura-menu-design.md`
Base: `feature/PSI001-fix-ui` (711176c). Tareas: `tasks/todo.md`.

## Decisiones de arquitectura

- Sin API nueva: la activación vive en el menú por usuario (`user_games.menu`)
  que ya gobierna `SettingsCRM` + `/api/settings/modules`.
- Protección como hook (`useContentProtection`) para que el modal quede libre de
  efectos secundarios y sea testeable por separado.
- Contenido en `slides.tsx` como data/JSX — sin assets descargables, el PDF no
  se sirve nunca al cliente.

## Orden (grafo de dependencias)

```
T1 default-menu + icono sidebar  ──┐
                                   ├── T3 página /client/lectura + cards
T2 hook de protección ─────────────┤
T4 slides (contenido del PDF) ─────┘
        └── T5 modal deck + nav + watermark
                └── T6 verificación (build, style, check)
```

## Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Heurística de DevTools da falsos positivos | Medio | umbrales conservadores; solo blur + aviso, reversible |
| `Ctrl+P` del menú del navegador | Bajo | `window.print` anulado mientras el modal está abierto |
| Psicólogos con menú propio en DB no ven el item | Medio | activación global con "aplicar a existentes" (flujo existente) |
