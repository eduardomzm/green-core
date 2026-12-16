import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import CampusScene from "../common/CampusScene";

interface AuthLayoutProps {
  titulo: string;
  descripcion?: ReactNode;
  children: ReactNode;
  pie?: ReactNode;
}

/** Marco común de acceso, registro y recuperación de contraseña. */
export default function AuthLayout({ titulo, descripcion, children, pie }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-white lg:grid-cols-2 lg:grid-rows-1">
      <div className="relative h-40 overflow-hidden bg-sky sm:h-52 lg:sticky lg:top-0 lg:order-2 lg:h-dvh">
        <CampusScene className="absolute inset-0 size-full" />
        <p className="relative hidden max-w-[14ch] p-14 font-display text-5xl leading-none font-bold tracking-tight text-forest-deep lg:block">
          Cada pieza cuenta para tu carrera
        </p>
      </div>

      <main className="flex flex-col px-5 py-8 sm:px-10 lg:min-h-dvh lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link to="/home" className="inline-block rounded-lg text-2xl text-primary">
            <Logo variante="completo" className="h-28" />
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>
          {descripcion && <p className="mt-2 text-gray-600">{descripcion}</p>}
          <div className="mt-8">{children}</div>
          {pie && <div className="mt-8 border-t border-gray-200 pt-6 text-gray-600">{pie}</div>}
        </div>
      </main>
    </div>
  );
}
