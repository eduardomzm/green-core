import Material from "../../components/common/Material";

type Props = {
  totalPiezas: number;
  totalAlumnos: number;
  totalGrupos: number;
  materialTop: string;
};

export default function StatsCards({ totalPiezas, totalAlumnos, totalGrupos, materialTop }: Props) {
  const datos = [
    { texto: "piezas recicladas", valor: totalPiezas.toLocaleString("es-MX") },
    { texto: "alumnos participando", valor: totalAlumnos },
    { texto: "grupos en la tabla", valor: totalGrupos },
  ];

  return (
    <dl className="card grid grid-cols-2 gap-6 p-6 md:p-8 lg:grid-cols-4">
      {datos.map((d) => (
        <div key={d.texto} className="flex flex-col-reverse justify-end">
          <dt className="text-gray-600">{d.texto}</dt>
          <dd className="font-display text-4xl font-bold tracking-tight">{d.valor}</dd>
        </div>
      ))}
      <div className="flex flex-col-reverse justify-end">
        <dt className="text-gray-600">es lo que más llega</dt>
        <dd className="flex min-h-10 items-center text-xl font-bold"><Material nombre={materialTop} /></dd>
      </div>
    </dl>
  );
}
