import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Logo from "../components/common/Logo";
import CampusScene from "../components/common/CampusScene";
import ImpactoAmbiental from "./home/impacto_ambienal";
import ComoFunciona from "./home/como_funciona";
import Materiales from "./home/materiales";
import TimelineReciclaje from "./home/timeline_reciclaje";
import Simulador from "./home/simulador";

export const Landing = () => (
  <div className="bg-white">
    <Navbar />

    <main>
      <section
        id="inicio"
        className="relative isolate flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-sky"
      >
        <div className="mx-auto w-full max-w-5xl px-5 pt-12 text-center md:px-8 md:pt-16">
          <h1 className="text-[clamp(2.5rem,1.4rem+4.6vw,5.25rem)] leading-[0.98] font-bold tracking-[-0.03em] text-forest-deep">
            Recicla, compite y haz tu universidad más verde
          </h1>
          <p className="mx-auto mt-6 max-w-[52ch] text-lg text-forest md:text-xl">
            Cada botella, lata y caja que entregas cuenta para ti, tu grupo y tu carrera.
            Green Core lleva la cuenta.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/registro" className="btn btn-primary text-lg">Crear mi cuenta</Link>
            <a href="#funciona" className="btn btn-outline text-lg">Ver cómo funciona</a>
          </div>
        </div>
        <div className="relative -z-10 -mt-6 min-h-72 flex-1 md:-mt-16 md:min-h-96">
          <CampusScene className="absolute inset-0 size-full" />
        </div>
      </section>

      <ImpactoAmbiental />
      <ComoFunciona />
      <Materiales />
      <TimelineReciclaje />
      <Simulador />

      <section className="px-5 pb-20 md:px-8 md:pb-28">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl bg-sun px-6 py-10 text-forest-deep md:flex-row md:items-center md:px-12 md:py-14">
          <h2 className="max-w-[20ch] text-3xl leading-tight font-bold tracking-tight md:text-4xl">
            Tu carrera necesita tus piezas esta semana
          </h2>
          <Link to="/registro" className="btn shrink-0 bg-forest-deep text-lg text-white hover:bg-forest">
            Crear mi cuenta
          </Link>
        </div>
      </section>
    </main>

    <footer className="on-dark bg-forest-deep text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <div>
          <Logo className="text-2xl" />
          <p className="mt-4 max-w-[46ch] text-white/80">
            Plataforma que fomenta el reciclaje en la comunidad universitaria con tecnología,
            conciencia ambiental y participación colectiva.
          </p>
        </div>
        <nav aria-label="Legal">
          <ul className="space-y-3">
            <li><Link to="/terminos" className="underline-offset-4 hover:underline">Términos y condiciones</Link></li>
            <li><Link to="/privacidad" className="underline-offset-4 hover:underline">Política de privacidad</Link></li>
          </ul>
        </nav>
        <div>
          <p className="font-semibold">Contacto</p>
          <p className="mt-3 text-white/80">greencore@email.com</p>
        </div>
      </div>
      <p className="mx-auto max-w-7xl border-t border-white/15 px-5 py-6 text-sm text-white/70 md:px-8">
        © 2026 Green Core, proyecto universitario
      </p>
    </footer>
  </div>
);
