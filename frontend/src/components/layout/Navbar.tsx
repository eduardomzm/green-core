import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "../common/Logo";
import Dialog from "../common/Dialog";

const ENLACES = [
  { href: "#impacto", texto: "Impacto" },
  { href: "#funciona", texto: "Cómo funciona" },
  { href: "#materiales", texto: "Materiales" },
  { href: "#timeline", texto: "El viaje" },
  { href: "#simulador", texto: "Simulador" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 md:px-8">
        <a href="#inicio" className="rounded-lg text-xl text-primary">
          <Logo />
        </a>

        <nav aria-label="Secciones" className="ml-auto hidden lg:block">
          <ul className="flex gap-1">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <a href={e.href} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900">
                  {e.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden gap-2 sm:flex lg:ml-0">
          <Link to="/login" className="btn btn-outline">Iniciar sesión</Link>
          <Link to="/registro" className="btn btn-primary">Registrarme</Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          className="-mr-2 ml-auto grid size-11 place-items-center rounded-lg text-gray-800 hover:bg-gray-100 sm:ml-0 lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </div>

      <Dialog open={isOpen} onClose={() => setIsOpen(false)} variant="drawer" label="Menú">
        <div className="on-dark flex h-full flex-col overflow-y-auto p-5 text-white">
          <div className="flex items-center justify-between">
            <Logo className="text-xl" />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar menú"
              className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-white/10"
            >
              <X className="size-6" />
            </button>
          </div>
          <nav aria-label="Secciones" className="mt-6">
            <ul>
              {ENLACES.map((e) => (
                <li key={e.href}>
                  <a
                    href={e.href}
                    onClick={() => setIsOpen(false)}
                    className="block rounded-lg px-3 py-3 text-lg font-medium hover:bg-white/10"
                  >
                    {e.texto}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-8">
            <Link to="/registro" className="btn btn-sun">Registrarme</Link>
            <Link to="/login" className="btn border-white/40 hover:bg-white/10">Iniciar sesión</Link>
          </div>
        </div>
      </Dialog>
    </header>
  );
}
