// src/components/Lectura/useContentProtection.ts
//
// Bloquea los caminos "fáciles" de extracción de contenido mientras el
// modal de lectura está abierto: portapapeles, clic derecho, arrastrar,
// imprimir, atajos de DevTools y pérdida de foco.
//
// Límite honesto (ver spec §5): ninguna página web puede impedir la
// captura de pantalla del sistema operativo ni deshabilitar DevTools de
// forma inaludible. Acá se cierra el camino fácil + aviso al usuario.

import { useCallback, useEffect, useRef, useState } from "react";

const NOTICE_MS = 3200;

// Umbrales conservadores para no disparar falsos positivos con la
// barra de herramientas normal del navegador.
const DEVTOOLS_WIDTH_GAP = 250;
const DEVTOOLS_HEIGHT_GAP = 350;

const BLOCKED_COMBOS = new Set(["p", "s", "u"]);
const BLOCKED_SHIFT_COMBOS = new Set(["i", "j", "c", "k"]);
const CLIPBOARD_COMBOS = new Set(["c", "x", "v", "a"]);

export interface ContentProtection {
  /** Aviso temporal de bloqueo (null = sin aviso activo). */
  notice: string | null;
  /** true cuando el contenido está desenfocado (foco perdido / DevTools). */
  blurred: boolean;
  /** Cierra el aviso antes de tiempo. */
  dismissNotice: () => void;
}

export function useContentProtection(open: boolean): ContentProtection {
  const [notice, setNotice] = useState<string | null>(null);
  const [blurred, setBlurred] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS);
  }, []);

  const dismissNotice = useCallback(() => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(null);
  }, []);

  useEffect(() => {
    if (!open) {
      setNotice(null);
      setBlurred(false);
      return;
    }

    const isMod = (e: KeyboardEvent) => e.ctrlKey || e.metaKey;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      // DevTools / impresión / fuente
      if (
        e.key === "F12" ||
        (isMod(e) && e.shiftKey && BLOCKED_SHIFT_COMBOS.has(key)) ||
        (isMod(e) && !e.shiftKey && BLOCKED_COMBOS.has(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
        flash("Función deshabilitada: el material de lectura está protegido");
        return;
      }

      // Portapapeles y "seleccionar todo" mientras el deck está abierto
      if (isMod(e) && !e.shiftKey && CLIPBOARD_COMBOS.has(key)) {
        e.preventDefault();
        flash("Contenido protegido: copiar, cortar y pegar están deshabilitados");
        return;
      }

      // Tecla Imprimir Pantalla (Windows): el aviso deja constancia
      if (key === "printscreen" || key === "snapshot") {
        e.preventDefault();
        flash("Captura detectada: este material es de uso personal e intransferible");
      }
    };

    const block = (message?: string) => (e: Event) => {
      e.preventDefault();
      if (message) flash(message);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 1) e.preventDefault();
    };

    const handleWindowBlur = () => setBlurred(true);
    const handleWindowFocus = () => setBlurred(false);

    const originalPrint = window.print;
    window.print = () => {
      flash("Impresión deshabilitada: el material solo puede verse en pantalla");
    };

    const interval = setInterval(() => {
      const widthGap = window.outerWidth - window.innerWidth;
      const heightGap = window.outerHeight - window.innerHeight;
      if (widthGap > DEVTOOLS_WIDTH_GAP || heightGap > DEVTOOLS_HEIGHT_GAP) {
        setBlurred(true);
      } else if (document.hasFocus()) {
        // Recupera solo si la ventana realmente tiene foco y la brecha
        // volvió a ser normal (falsos positivos se autocorrigen).
        setBlurred(false);
      }
    }, 1200);

    const onKeyDown = (e: KeyboardEvent) => handleKeyDown(e);
    const onContextMenu = block("Clic derecho deshabilitado en material protegido");
    const onCopy = block("Copia deshabilitada en material protegido");
    const onCut = block("Cortar deshabilitado en material protegido");
    const onPaste = block("Pegado deshabilitado en material protegido");
    const onSelectStart = block();
    const onDragStart = block("Arrastrar deshabilitado en material protegido");
    const onBeforePrint = (e: Event) => {
      e.preventDefault();
      flash("Impresión deshabilitada: el material solo puede verse en pantalla");
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCut);
    document.addEventListener("paste", onPaste);
    document.addEventListener("selectstart", onSelectStart);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("beforeprint", onBeforePrint);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCut);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("selectstart", onSelectStart);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.print = originalPrint;
      clearInterval(interval);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      setNotice(null);
      setBlurred(false);
    };
  }, [open, flash]);

  return { notice, blurred, dismissNotice };
}
