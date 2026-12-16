import { Bote, Pieza, type MaterialId } from "../../components/common/Materiales";

const MATERIALES: { id: MaterialId; nombre: string; texto: string; fondo: string }[] = [
  {
    id: "pet",
    nombre: "Botellas PET",
    texto: "Se convierten en nuevos envases o en fibras textiles.",
    fondo: "bg-pet-soft",
  },
  {
    id: "lata",
    nombre: "Latas",
    texto: "El aluminio se recicla una y otra vez sin perder sus propiedades.",
    fondo: "bg-lata-soft",
  },
  {
    id: "carton",
    nombre: "Cartón",
    texto: "Vuelve como empaque nuevo y reduce la tala de árboles.",
    fondo: "bg-carton-soft",
  },
];

export default function Materiales() {
  return (
    <section id="materiales" className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">
          Tres materiales, tres botes
        </h2>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {MATERIALES.map((m) => (
            <li key={m.id} className={`reveal flex flex-col overflow-hidden rounded-3xl ${m.fondo}`}>
              <div className="p-6 md:p-8">
                <h3 className="text-2xl font-bold">{m.nombre}</h3>
                <p className="mt-2 max-w-[32ch] text-lg text-gray-800">{m.texto}</p>
              </div>
              <svg viewBox="0 0 200 190" className="mx-auto mt-auto h-64 w-full" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                <g transform={`translate(${m.id === "carton" ? 66 : 76} 2) rotate(10 25 40)`}><Pieza material={m.id} /></g>
                <g transform="translate(40 66)"><Bote material={m.id} /></g>
              </svg>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
