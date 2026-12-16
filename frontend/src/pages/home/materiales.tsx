import type { MaterialId } from "../../components/common/Materiales";
import PiezaLinea from "../../components/common/PiezaLinea";

const MATERIALES: { id: MaterialId; nombre: string; texto: string }[] = [
  {
    id: "pet",
    nombre: "Botellas PET",
    texto: "Se convierten en nuevos envases o en fibras textiles.",
  },
  {
    id: "lata",
    nombre: "Latas",
    texto: "El aluminio se recicla una y otra vez sin perder sus propiedades.",
  },
  {
    id: "carton",
    nombre: "Cartón",
    texto: "Vuelve como empaque nuevo y reduce la tala de árboles.",
  },
];

/** Compensa el aire del dibujo para que la línea empiece donde empieza el texto */
const MARGEN: Record<MaterialId, string> = { pet: "md:-ml-4", lata: "md:-ml-3.5", carton: "md:-ml-2" };

export default function Materiales() {
  return (
    <section id="materiales" className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[18ch] text-3xl leading-tight tracking-tight md:text-5xl md:leading-[1.1]">Tres materiales, tres botes</h2>
        <ul className="mt-12 divide-gray-200 max-md:divide-y md:mt-16 md:grid md:grid-cols-3 md:divide-x">
          {MATERIALES.map((m) => (
            <li key={m.id} className="flex items-center gap-8 py-8 md:block md:px-10 md:py-0 md:first:pl-0 md:last:pr-0">
              <PiezaLinea material={m.id} className={`h-32 md:h-60 ${MARGEN[m.id]}`} />
              <div className="md:mt-10">
                <h3 className="text-2xl">{m.nombre}</h3>
                <p className="mt-2 max-w-[30ch] text-lg text-gray-600">{m.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
