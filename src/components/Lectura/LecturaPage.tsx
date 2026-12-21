// src/components/Lectura/LecturaPage.tsx
//
// Grilla de material de lectura disponible para el psicólogo.
// El listado es estático (contenido embebido en la app, sin PDF servido
// al cliente); el admin decide si el módulo aparece en el menú.

import { useState } from "react";
import ReadingModal from "./ReadingModal";

interface ReadingDoc {
  id: string;
  title: string;
  slides: number;
}

const DOCUMENTS: ReadingDoc[] = [
  {
    id: "psicoeducacion-pensamientos",
    title:
      "Psicoeducación_ Cómo nuestros pensamientos influyen en nuestras emociones y comportamientos.pdf",
    slides: 10,
  },
];

export default function LecturaPage() {
  const [openDocId, setOpenDocId] = useState<string | null>(null);

  if (DOCUMENTS.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white/60 p-12 text-center"
      >
        <p className="text-base font-bold text-gray-700">Aún no hay material disponible</p>
        <p className="text-sm text-gray-500">
          El administrador está cargando lecturas. Vuelve a intentar más tarde.
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {DOCUMENTS.map((doc) => (
          <li key={doc.id}>
            <button
              type="button"
              onClick={() => setOpenDocId(doc.id)}
              className="group w-full h-full text-left rounded-2xl border border-gray-100 bg-white p-5 shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {/* Icono del documento */}
              <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </span>

              <h2 className="text-sm font-bold leading-snug text-gray-900 break-words">
                {doc.title}
              </h2>

              <p className="mt-3 text-xs font-semibold text-gray-500">
                {doc.slides} diapositivas · material protegido
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600">
                Abrir lectura
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <ReadingModal
        open={openDocId !== null}
        onClose={() => setOpenDocId(null)}
      />
    </>
  );
}
