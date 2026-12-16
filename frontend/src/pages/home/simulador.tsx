import { useId, useState } from "react";
import { TreePine, Zap, Cloud } from "lucide-react";

const MAXIMO = 200;

export default function Simulador() {
  const [botellas, setBotellas] = useState(40);
  const id = useId();

  const resultados = [
    { icono: TreePine, valor: (botellas * 0.02).toFixed(1), detalle: "árboles equivalentes salvados" },
    { icono: Zap, valor: `${(botellas * 0.5).toFixed(1)}%`, detalle: "de energía ahorrada" },
    { icono: Cloud, valor: `${(botellas * 0.03).toFixed(1)} kg`, detalle: "de CO₂ evitado" },
  ];

  return (
    <section id="simulador" className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <h2 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">
            Haz la cuenta de tu impacto
          </h2>
          <label htmlFor={id} className="mt-8 block text-lg text-gray-600">
            ¿Cuántas botellas vas a reciclar?
          </label>
          <output htmlFor={id} className="mt-2 block font-display text-8xl leading-none font-bold tracking-tight text-pet tabular-nums">
            {botellas}
          </output>
          <input
            id={id}
            type="range"
            min={0}
            max={MAXIMO}
            value={botellas}
            onChange={(e) => setBotellas(Number(e.target.value))}
            className="mt-6 h-11 w-full cursor-pointer accent-pet"
          />
          <div className="flex justify-between text-sm text-gray-500" aria-hidden="true">
            <span>0</span>
            <span>{MAXIMO}</span>
          </div>
        </div>

        <dl className="divide-y divide-gray-200 border-y border-gray-200">
          {resultados.map(({ icono: Icono, valor, detalle }) => (
            <div key={detalle} className="flex items-center gap-5 py-6">
              <Icono className="size-9 text-primary" aria-hidden="true" />
              <dt className="order-2 text-lg text-gray-600">{detalle}</dt>
              <dd className="min-w-[3.7em] font-display text-4xl font-bold tracking-tight tabular-nums md:text-5xl">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
