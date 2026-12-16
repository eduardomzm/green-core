import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Logo from "../common/Logo";

/** Página de texto legal: ancho de lectura cómodo y jerarquía tipográfica. */
export default function LegalLayout({ titulo, actualizado, children }: { titulo: string; actualizado: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" aria-label="Green Core, inicio" className="rounded-lg"><Logo className="h-10" /></Link>
          <Link to="/registro" className="btn btn-outline">Crear cuenta</Link>
        </div>
      </header>
      <main className="legal mx-auto max-w-3xl px-5 py-12 text-lg leading-relaxed text-gray-700 md:py-16">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">{titulo}</h1>
        <p className="mt-4 mb-10 text-base text-gray-600">Última actualización: {actualizado}</p>
        {children}
      </main>
    </div>
  );
}
