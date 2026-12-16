import { useId, useState } from "react";
import PiezaLinea from "../../components/common/PiezaLinea";

const MAXIMO = 200;

export default function Simulador() {
  const [botellas, setBotellas] = useState(40);
  const id = useId();

  const resultados = [
    { valor: (botellas * 0.02).toFixed(1), detalle: "árboles equivalentes salvados" },
    { valor: `${(botellas * 0.5).toFixed(1)}%`, detalle: "de energía ahorrada" },
    { valor: `${(botellas * 0.03).toFixed(1)} kg`, detalle: "de CO₂ evitado" },
  ];

  return (
    <section id="simulador" className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl *:min-w-0 items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex items-center gap-8 md:gap-14">
          <PiezaLinea material="pet" lleno={(botellas / MAXIMO) * 100} className="h-56 max-sm:hidden md:h-80" />
          <div className="min-w-0 flex-1">
            <h2 className="text-3xl leading-tight tracking-tight md:text-4xl">Haz la cuenta de tu impacto</h2>
            <label htmlFor={id} className="mt-6 block text-lg text-gray-600">
              ¿Cuántas botellas vas a reciclar?
            </label>
            <output htmlFor={id} className="mt-2 block text-8xl leading-none font-medium tracking-[-0.04em]">
              {botellas}
            </output>
            <input
              id={id}
              type="range"
              min={0}
              max={MAXIMO}
              value={botellas}
              onChange={(e) => setBotellas(Number(e.target.value))}
              className="mt-4 h-11 w-full cursor-pointer accent-[#2f9456]"
            />
            <div className="flex justify-between text-sm text-gray-600" aria-hidden="true">
              <span>0</span>
              <span>{MAXIMO}</span>
            </div>
          </div>
        </div>

        <dl className="border-t border-gray-200">
          {resultados.map(({ valor, detalle }) => (
            <div key={detalle} className="flex items-baseline justify-between gap-6 border-b border-gray-200 py-6">
              <dt className="text-lg text-gray-600">{detalle}</dt>
              <dd className="text-3xl font-medium tracking-tight whitespace-nowrap tabular-nums md:text-4xl">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
