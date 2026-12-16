import { Recycle, Truck, Factory, Shirt } from "lucide-react";

const ETAPAS = [
  { icono: Recycle, titulo: "Depósito", texto: "Dejas botellas, latas o cartón en los puntos de reciclaje de la universidad." },
  { icono: Truck, titulo: "Recolección", texto: "Los materiales viajan a centros de reciclaje especializados." },
  { icono: Factory, titulo: "Procesamiento", texto: "Se limpian, se clasifican y se vuelven materia prima." },
  { icono: Shirt, titulo: "Nuevo producto", texto: "Regresan como envases, ropa, empaques o materiales reutilizables." },
];

export default function TimelineReciclaje() {
  return (
    <section id="timeline" className="bg-[#07384a] px-5 py-20 text-white md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[18ch] text-3xl leading-tight tracking-tight md:text-5xl md:leading-[1.1]">El viaje de lo que reciclas</h2>
        {/* Una sola línea, del grosor del logotipo, recorre las cuatro etapas */}
        <ol className="relative mt-12 space-y-10 pl-10 before:absolute before:inset-y-0 before:left-0 before:w-2.5 before:rounded-full before:bg-[#50a647] md:mt-20 md:grid md:grid-cols-4 md:gap-x-10 md:space-y-0 md:pt-12 md:pl-0 md:before:inset-x-0 md:before:top-0 md:before:bottom-auto md:before:h-2.5 md:before:w-auto">
          {ETAPAS.map(({ icono: Icono, titulo, texto }) => (
            <li key={titulo}>
              <Icono className="size-8 text-[#8fd07f]" strokeWidth={2} aria-hidden="true" />
              <h3 className="mt-4 text-xl font-semibold!">{titulo}</h3>
              <p className="mt-2 max-w-[32ch] text-white/80">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
