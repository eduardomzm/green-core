import { Recycle, Truck, Factory, Shirt } from "lucide-react";

const ETAPAS = [
  { icono: Recycle, titulo: "Depósito", texto: "Dejas botellas, latas o cartón en los puntos de reciclaje de la universidad." },
  { icono: Truck, titulo: "Recolección", texto: "Los materiales viajan a centros de reciclaje especializados." },
  { icono: Factory, titulo: "Procesamiento", texto: "Se limpian, se clasifican y se vuelven materia prima." },
  { icono: Shirt, titulo: "Nuevo producto", texto: "Regresan como envases, ropa, empaques o materiales reutilizables." },
];

export default function TimelineReciclaje() {
  return (
    <section id="timeline" className="bg-forest px-5 py-20 text-white md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[20ch] text-4xl leading-tight font-bold tracking-tight md:text-5xl">
          El viaje de lo que reciclas
        </h2>
        <ol className="mt-14 grid gap-y-10 md:grid-cols-4">
          {ETAPAS.map(({ icono: Icono, titulo, texto }, i) => (
            <li key={titulo} className="relative flex gap-5 md:block md:pr-8">
              {/* Tramo que une cada etapa con la siguiente */}
              {i < ETAPAS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-14 -bottom-10 left-7 w-0.5 bg-green-400 md:top-7 md:right-0 md:bottom-auto md:left-14 md:h-0.5 md:w-auto"
                />
              )}
              <span className="relative grid size-14 shrink-0 place-items-center rounded-full bg-sun text-forest-deep">
                <Icono className="size-7" aria-hidden="true" />
              </span>
              <div className="md:mt-6">
                <h3 className="text-2xl font-bold">{titulo}</h3>
                <p className="mt-2 max-w-[34ch] text-lg text-white/85">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
