import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Logo from "../components/common/Logo";
import ManosBotella from "./home/manos_botella";
import ImpactoAmbiental from "./home/impacto_ambienal";
import ComoFunciona from "./home/como_funciona";
import Materiales from "./home/materiales";
import TimelineReciclaje from "./home/timeline_reciclaje";
import Simulador from "./home/simulador";

export const Landing = () => (
  <div className="trazo bg-white">
    <Navbar />

    <main>
      <section
        id="inicio"
        className="mx-auto grid max-w-7xl *:min-w-0 items-center gap-12 px-5 py-12 md:px-8 lg:min-h-[min(calc(100dvh-4rem),50rem)] lg:grid-cols-[1.1fr_1fr] lg:py-8"
      >
        <div>
          <h1 className="text-[clamp(2.375rem,1.4rem+3.6vw,4rem)] leading-[1.08] tracking-[-0.03em]">
            Recicla, compite y haz tu universidad más verde
          </h1>
          <p className="mt-6 max-w-[34em] text-lg leading-relaxed text-gray-600 md:text-xl">
            Entregas botellas, latas y cartón en el campus. Green Core los suma a tu cuenta,
            a tu grupo y a tu carrera.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/registro" className="btn btn-primary min-h-12">Crear mi cuenta</Link>
            <a href="#funciona" className="btn btn-outline min-h-12">Cómo funciona</a>
          </div>
        </div>
        <ManosBotella className="mx-auto w-full max-w-72 sm:max-w-96 lg:max-w-[33rem]" />
      </section>

      <ImpactoAmbiental />
      <ComoFunciona />
      <Materiales />
      <TimelineReciclaje />
      <Simulador />

      <section className="border-t border-gray-200 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-[18ch] text-3xl leading-tight tracking-tight md:text-5xl md:leading-[1.1]">Tu carrera necesita tus piezas esta semana</h2>
          <Link to="/registro" className="btn btn-primary min-h-12 shrink-0">Crear mi cuenta</Link>
        </div>
      </section>
    </main>

    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto grid max-w-7xl *:min-w-0 gap-10 px-5 py-14 md:grid-cols-[auto_1fr_auto_auto] md:gap-16 md:px-8">
        <Logo variante="completo" className="h-32" />
        <p className="max-w-[44ch] self-center text-gray-600">
          Plataforma que fomenta el reciclaje en la comunidad universitaria con tecnología,
          conciencia ambiental y participación colectiva.
        </p>
        <nav aria-label="Legal" className="self-center">
          <ul className="space-y-3">
            <li><Link to="/terminos" className="underline-offset-4 hover:underline">Términos y condiciones</Link></li>
            <li><Link to="/privacidad" className="underline-offset-4 hover:underline">Política de privacidad</Link></li>
          </ul>
        </nav>
        <div className="self-center">
          <p className="font-semibold">Contacto</p>
          <p className="mt-3 text-gray-600">greencore@email.com</p>
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-8 text-sm text-gray-600 md:px-8">
        © 2026 Green Core, proyecto universitario
      </p>
    </footer>
  </div>
);
