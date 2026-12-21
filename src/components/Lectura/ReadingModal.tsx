// src/components/Lectura/ReadingModal.tsx
//
// Modal a pantalla completa con el deck de lectura en modo presentación.
// Combinado con useContentProtection: bloquea extracción fácil del
// contenido (ver spec §5) y desenfoca cuando el foco se pierde.

import { useCallback, useEffect, useRef, useState } from "react";
import { SLIDES } from "./slides";
import { useContentProtection } from "./useContentProtection";

interface Props {
  open: boolean;
  onClose: () => void;
}

const DOC_TITLE =
  "Psicoeducación_ Cómo nuestros pensamientos influyen en nuestras emociones y comportamientos.pdf";

function getViewerIdentity(): string {
  try {
    const clerk = (window as unknown as { Clerk?: any }).Clerk;
    const email =
      clerk?.user?.primaryEmailAddress?.emailAddress ||
      clerk?.user?.emailAddresses?.[0]?.emailAddress;
    if (email) return email;
    const name = clerk?.user?.fullName;
    if (name) return name;
  } catch {
    // Clerk aún no hidratado: identidad genérica
  }
  return "Psicologic";
}

export default function ReadingModal({ open, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [identity, setIdentity] = useState("Psicologic");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { notice, blurred, dismissNotice } = useContentProtection(open);

  const total = SLIDES.length;
  const slide = SLIDES[index];

  const go = useCallback(
    (next: number, dir: 1 | -1) => {
      if (next < 0 || next >= total) return;
      setDirection(dir);
      setIndex(next);
      dismissNotice();
    },
    [total, dismissNotice]
  );

  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  // Al abrir: identidad del usuario, slide inicial, foco y scroll bloqueado
  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setIdentity(getViewerIdentity());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
    };
  }, [open]);

  // Navegación por teclado + Escape + trampa de foco
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        next();
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        go(0, -1);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        go(total - 1, 1);
        return;
      }
      if (e.key === "Tab") {
        // Trampa de foco: dos elementos focusables (cerrar + controles)
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>("button, [href]");
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, next, prev, go, onClose, total]);

  if (!open) return null;

  const progress = ((index + 1) / total) * 100;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Material de lectura: ${DOC_TITLE}`}
      className="fixed inset-0 z-[120] flex flex-col bg-gray-950 text-white"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ── Barra superior ── */}
      <header className="flex items-center gap-3 border-b border-white/10 px-4 sm:px-6 py-3 shrink-0">
        <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-[.16em] text-indigo-300">
          Lectura
        </span>
        <p className="flex-1 min-w-0 truncate text-sm font-semibold text-gray-200" title={DOC_TITLE}>
          {DOC_TITLE}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar material de lectura"
          className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold transition-colors"
        >
          Cerrar ✕
        </button>
      </header>

      {/* ── Progreso ── */}
      <div className="h-1 bg-white/10 shrink-0" aria-hidden>
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* ── Stage 16:9 ── */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 relative">
        <div
          className={`relative w-full max-w-6xl aspect-video max-h-full rounded-2xl overflow-hidden bg-white shadow-2xl transition-[filter,opacity] duration-200 ${
            blurred ? "blur-xl opacity-40 select-none" : ""
          }`}
          style={{ userSelect: "none", WebkitUserSelect: "none" }}
          aria-live="polite"
        >
          <article
            key={slide.id}
            className={`h-full w-full text-gray-900 animate-in duration-300 ${
              direction === 1 ? "slide-in-from-right" : "slide-in-from-left"
            }`}
            aria-roledescription="diapositiva"
            aria-label={`${index + 1} de ${total}: ${slide.title}`}
          >
            {slide.content}
          </article>

          {/* Watermark de identificación */}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-[.07]">
            <div className="absolute inset-[-60%] flex flex-col gap-20 -rotate-[24deg]">
              {Array.from({ length: 14 }).map((_, row) => (
                <p
                  key={row}
                  className="whitespace-nowrap text-center text-sm font-bold tracking-widest text-gray-900"
                >
                  {Array.from({ length: 4 })
                    .map(() => `${identity} · uso personal · ${new Date().getFullYear()}`)
                    .join("   ·   ")}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* ── Contenido desenfocado (foco perdido / DevTools) ── */}
        {blurred && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-gray-950/70 backdrop-blur-sm px-6">
            <p className="max-w-md text-center text-sm sm:text-base font-semibold text-gray-200">
              Material protegido: el contenido queda oculto mientras la ventana no esté en primer
              plano o DevTools esté abierto.
            </p>
          </div>
        )}
      </main>

      {/* ── Controles ── */}
      <footer className="flex items-center justify-between gap-3 border-t border-white/10 px-4 sm:px-6 py-3 shrink-0">
        <button
          type="button"
          onClick={prev}
          disabled={index === 0}
          aria-label="Diapositiva anterior"
          className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-bold transition-colors"
        >
          ← Anterior
        </button>

        <span className="text-xs sm:text-sm font-semibold text-gray-300 tabular-nums" aria-hidden>
          {index + 1} / {total}
        </span>

        <button
          type="button"
          onClick={next}
          disabled={index === total - 1}
          aria-label="Diapositiva siguiente"
          className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-bold transition-colors"
        >
          Siguiente →
        </button>
      </footer>

      {/* ── Aviso de bloqueo ── */}
      {notice && (
        <div
          role="status"
          className="pointer-events-none absolute left-1/2 bottom-20 z-40 -translate-x-1/2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-gray-950 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
