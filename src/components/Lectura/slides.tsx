// src/components/Lectura/slides.tsx
//
// Contenido del deck "Psicoeducación: cómo nuestros pensamientos influyen
// en nuestras emociones y comportamientos" (fuente: PDF de 10 páginas en
// la raíz del repo). Cada slide es data + JSX; el modal decide layout,
// navegación y transiciones.

import { useState, type ReactNode } from "react";

export interface SlideDef {
  id: string;
  /** Título corto — se usa como aria-label de la slide. */
  title: string;
  content: ReactNode;
}

/* ── Piezas reutilizables dentro de las slides ── */

function SlideTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[clamp(1.4rem,2.6vw,2.4rem)] font-black tracking-tight text-gray-900 leading-tight">
      {children}
    </h2>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block text-[clamp(.6rem,1vw,.75rem)] font-bold uppercase tracking-[.18em] text-indigo-600">
      {children}
    </span>
  );
}

function Reveal({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-200/60 transition-all active:scale-95"
      >
        {open ? "Ocultar" : label}
      </button>
      {open && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {children}
        </div>
      )}
    </div>
  );
}

function ExampleCard({ children, kicker = "Ejemplo" }: { children: ReactNode; kicker?: string }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 sm:p-5">
      <p className="text-[11px] font-bold uppercase tracking-[.14em] text-indigo-500 mb-1.5">{kicker}</p>
      <div className="text-gray-800 text-[clamp(.9rem,1.4vw,1.15rem)] leading-relaxed">{children}</div>
    </div>
  );
}

/* ── Slides ── */

const cover: SlideDef = {
  id: "portada",
  title: "Portada",
  content: (
    <div className="h-full flex flex-col items-center justify-center text-center gap-6 px-6">
      <Eyebrow>Psicoeducación</Eyebrow>
      <h1 className="text-[clamp(1.7rem,4vw,3.4rem)] font-black leading-[1.05] tracking-tight text-gray-900">
        Cómo nuestros pensamientos
        <span className="block text-indigo-600">influyen en nuestras emociones</span>
        <span className="block">y comportamientos</span>
      </h1>
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
        <span className="h-px w-10 bg-gray-300" />
        Material para psicólogos · Psicologic
        <span className="h-px w-10 bg-gray-300" />
      </div>
    </div>
  ),
};

const objective: SlideDef = {
  id: "objetivo",
  title: "Objetivo terapéutico",
  content: (
    <div className="h-full flex flex-col justify-center gap-6 px-6 sm:px-10">
      <Eyebrow>Objetivo terapéutico de esta psicoeducación</Eyebrow>
      <SlideTitle>Identificar y modificar los pensamientos irracionales</SlideTitle>
      <p className="text-[clamp(.95rem,1.5vw,1.2rem)] leading-relaxed text-gray-600 max-w-3xl">
        Reconocer la relación entre <strong className="text-gray-900">acontecimientos</strong>,{" "}
        <strong className="text-gray-900">creencias</strong> y{" "}
        <strong className="text-gray-900">consecuencias emocionales y conductuales</strong>, para
        identificar y modificar los pensamientos irracionales que mantienen la inseguridad afectiva
        y las conductas de control.
      </p>
      <ul className="flex flex-wrap gap-3">
        {["Acontecimientos", "Creencias", "Consecuencias"].map((t) => (
          <li
            key={t}
            className="px-4 py-2 rounded-full bg-white border border-gray-200 shadow-sm text-sm font-bold text-indigo-700"
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  ),
};

const ideaCentral: SlideDef = {
  id: "idea-central",
  title: "Idea central",
  content: (
    <div className="h-full flex flex-col justify-center gap-6 px-6 sm:px-10">
      <Eyebrow>Idea central</Eyebrow>
      <blockquote className="text-[clamp(1.2rem,2.6vw,2.1rem)] font-extrabold leading-snug text-gray-900 border-l-4 border-indigo-500 pl-5">
        No siempre reaccionamos ante lo que sucede, sino ante lo que pensamos acerca de lo que
        sucede.
      </blockquote>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">
          <p className="text-sm font-bold text-gray-900 mb-1">La misma situación</p>
          <p className="text-[clamp(.85rem,1.3vw,1rem)] text-gray-600 leading-relaxed">
            Dos personas viven exactamente el mismo acontecimiento.
          </p>
        </div>
        <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
          <p className="text-sm font-bold text-indigo-700 mb-1">Reacciones distintas</p>
          <p className="text-[clamp(.85rem,1.3vw,1rem)] text-gray-700 leading-relaxed">
            Porque sus pensamientos, creencias y significados son diferentes.
          </p>
        </div>
      </div>
    </div>
  ),
};

const abcA: SlideDef = {
  id: "abc-a",
  title: "Modelo ABC — Acontecimiento activador",
  content: (
    <div className="h-full flex flex-col justify-center gap-5 px-6 sm:px-10">
      <Eyebrow>El modelo ABC</Eyebrow>
      <div className="flex items-baseline gap-4">
        <span className="text-[clamp(3rem,7vw,5.5rem)] font-black leading-none text-indigo-600">A</span>
        <SlideTitle>Acontecimiento activador</SlideTitle>
      </div>
      <p className="text-[clamp(.95rem,1.5vw,1.2rem)] text-gray-600 leading-relaxed max-w-3xl">
        Es la situación que ocurre, los hechos concretos, antes de cualquier interpretación.
      </p>
      <Reveal label="Ver ejemplo">
        <ExampleCard>Mi pareja está conversando con otra mujer.</ExampleCard>
      </Reveal>
    </div>
  ),
};

const abcB: SlideDef = {
  id: "abc-b",
  title: "Modelo ABC — Creencias y pensamientos",
  content: (
    <div className="h-full flex flex-col justify-center gap-5 px-6 sm:px-10">
      <Eyebrow>El modelo ABC</Eyebrow>
      <div className="flex items-baseline gap-4">
        <span className="text-[clamp(3rem,7vw,5.5rem)] font-black leading-none text-indigo-600">B</span>
        <SlideTitle>Creencias y pensamientos</SlideTitle>
      </div>
      <p className="text-[clamp(.95rem,1.5vw,1.2rem)] text-gray-600 leading-relaxed max-w-3xl">
        Es la interpretación que hacemos de lo sucedido: las reglas que aplicamos sin darnos
        cuenta.
      </p>
      <Reveal label="Ver ejemplos de creencias">
        <ul className="space-y-2 text-[clamp(.9rem,1.4vw,1.1rem)] text-gray-800">
          {[
            "No debería hablar tanto con ella.",
            "Debería prestarme toda su atención.",
            "Si me quisiera, evitaría hacer algo que me molesta.",
          ].map((t) => (
            <li key={t} className="flex gap-3 rounded-xl bg-white border border-gray-200 p-3">
              <span className="text-indigo-500 font-black">·</span>
              {t}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  ),
};

const abcC: SlideDef = {
  id: "abc-c",
  title: "Modelo ABC — Consecuencias",
  content: (
    <div className="h-full flex flex-col justify-center gap-5 px-6 sm:px-10">
      <Eyebrow>El modelo ABC</Eyebrow>
      <div className="flex items-baseline gap-4">
        <span className="text-[clamp(3rem,7vw,5.5rem)] font-black leading-none text-indigo-600">C</span>
        <SlideTitle>Consecuencias emocionales y conductuales</SlideTitle>
      </div>
      <p className="text-[clamp(.95rem,1.5vw,1.2rem)] text-gray-600 leading-relaxed max-w-3xl">
        Son las emociones y los comportamientos que aparecen como respuesta a la interpretación.
      </p>
      <ul className="flex flex-wrap gap-2.5">
        {["Rabia", "Celos", "Ansiedad", "Reclamos", "Discusiones", "Prohibiciones"].map((t) => (
          <li
            key={t}
            className="px-4 py-2 rounded-full bg-rose-50 border border-rose-100 text-sm font-bold text-rose-600"
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  ),
};

const ejemplo: SlideDef = {
  id: "ejemplo",
  title: "Ejemplo integrador",
  content: (
    <div className="h-full flex flex-col justify-center gap-5 px-6 sm:px-10">
      <Eyebrow>A, B y C en la vida real</Eyebrow>
      <SlideTitle>Cuando la interpretación supera al hecho</SlideTitle>
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { k: "A", t: "Observas que tu pareja conversa con otra persona." },
          { k: "B", t: "Tu interpretación de esa situación genera una emoción intensa." },
          { k: "C", t: "Reaccionas de una manera que termina afectando tu relación." },
        ].map((s) => (
          <div key={s.k} className="rounded-2xl bg-white border border-gray-200 p-4 shadow-sm">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-black text-sm mb-2">
              {s.k}
            </span>
            <p className="text-[clamp(.85rem,1.3vw,1rem)] text-gray-700 leading-relaxed">{s.t}</p>
          </div>
        ))}
      </div>
    </div>
  ),
};

const comparativa: SlideDef = {
  id: "comparativa",
  title: "Pensamientos racionales e irracionales",
  content: (
    <div className="h-full flex flex-col justify-center gap-4 px-6 sm:px-10">
      <Eyebrow>Diferencia esencial</Eyebrow>
      <SlideTitle>Pensamiento irracional vs. racional</SlideTitle>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-2.5">
          <p className="text-xs font-black uppercase tracking-wider text-rose-500">
            Irracional
          </p>
          {[
            "Mi pareja no debería hablar con otras mujeres.",
            "No soporto que comparta con otras mujeres.",
            "Si me ama, debe hacer siempre lo que me tranquiliza.",
            "No debería sentir celos.",
            "Tengo que evitar que sucedan situaciones que me incomodan.",
          ].map((t) => (
            <p
              key={t}
              className="rounded-xl bg-rose-50 border border-rose-100 px-3.5 py-2.5 text-[clamp(.8rem,1.2vw,.95rem)] text-rose-700 leading-snug"
            >
              {t}
            </p>
          ))}
        </div>
        <div className="space-y-2.5">
          <p className="text-xs font-black uppercase tracking-wider text-emerald-600">Racional</p>
          {[
            "Preferiría que me prestara atención, pero puede relacionarse con otras personas.",
            "Me incomoda, pero puedo tolerarlo.",
            "El amor no significa renunciar a la autonomía.",
            "Puedo sentir celos sin actuar impulsivamente.",
            "No puedo controlar todas las situaciones, pero puedo gestionar mis respuestas.",
          ].map((t) => (
            <p
              key={t}
              className="rounded-xl bg-emerald-50 border border-emerald-100 px-3.5 py-2.5 text-[clamp(.8rem,1.2vw,.95rem)] text-emerald-700 leading-snug"
            >
              {t}
            </p>
          ))}
        </div>
      </div>
    </div>
  ),
};

const cierre: SlideDef = {
  id: "cierre",
  title: "Cierre",
  content: (
    <div className="h-full flex flex-col justify-center gap-5 px-6 sm:px-10">
      <Eyebrow>Para llevarse</Eyebrow>
      <SlideTitle>Elegir cómo responder</SlideTitle>
      <ul className="space-y-3">
        {[
          "No siempre podemos elegir las situaciones que vivimos ni controlar lo que hacen los demás.",
          "Sí podemos identificar nuestros pensamientos, cuestionar interpretaciones y elegir cómo responder.",
          "Sentir celos no te convierte en una mala persona: te responsabilizas de lo que haces con esa emoción.",
          "Tu tranquilidad no depende de que tu pareja deje de hacer cosas que te incomodan: también se construye seguridad hacia dentro.",
        ].map((t) => (
          <li key={t} className="flex gap-3 text-[clamp(.9rem,1.4vw,1.1rem)] text-gray-700 leading-relaxed">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-indigo-500" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  ),
};

const gracias: SlideDef = {
  id: "gracias",
  title: "Cierre",
  content: (
    <div className="h-full flex flex-col items-center justify-center text-center gap-4 px-6">
      <span className="text-[clamp(2rem,5vw,3.5rem)] font-black text-indigo-600">Muchas gracias</span>
      <p className="text-gray-500 text-sm font-semibold max-w-md">
        Material de uso personal e intransferible para profesionales de la plataforma Psicologic.
      </p>
    </div>
  ),
};

export const SLIDES: SlideDef[] = [
  cover,
  objective,
  ideaCentral,
  abcA,
  abcB,
  abcC,
  ejemplo,
  comparativa,
  cierre,
  gracias,
];
