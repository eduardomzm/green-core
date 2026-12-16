import { TreePine, Droplets, Zap } from "lucide-react";

type Props = {
  totalPiezas: number;
};

export default function ImpactoAmbiental({ totalPiezas }: Props) {
  const datos = [
    { icono: TreePine, valor: Math.floor(totalPiezas / 100), texto: "árboles salvados" },
    { icono: Droplets, valor: totalPiezas * 3, texto: "litros de agua ahorrados" },
    { icono: Zap, valor: totalPiezas * 2, texto: "kWh de energía ahorrados" },
  ];

  return (
    <section className="rounded-3xl bg-green-100 p-6 md:p-8">
      <h2 className="text-2xl font-bold">Lo que logramos con eso</h2>
      <dl className="mt-5 grid gap-6 sm:grid-cols-3">
        {datos.map(({ icono: Icono, valor, texto }) => (
          <div key={texto} className="grid grid-cols-[auto_1fr] items-center gap-x-4">
            <Icono className="row-span-2 size-9 text-primary" aria-hidden="true" />
            <dt className="order-last col-start-2 text-gray-700">{texto}</dt>
            <dd className="font-display text-3xl font-bold tracking-tight">{valor.toLocaleString("es-MX")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
