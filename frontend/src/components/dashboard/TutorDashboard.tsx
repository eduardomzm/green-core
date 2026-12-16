import { Link } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import Material from "../common/Material";
import Progreso from "../common/Progreso";
import type { DashboardResponse } from "../../types/dashboard.types";

interface Props {
  data: DashboardResponse;
}

const TutorDashboard = ({ data }: Props) => {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 *:min-w-0 lg:grid-cols-2">
        <section className="flex flex-col items-start rounded-3xl bg-forest p-6 text-white md:p-8">
          <h2 className="text-lg font-semibold text-white/85">Tu grupo ha reciclado</h2>
          <p className="mt-2 font-display text-6xl font-bold tracking-tight">
            {data.estadisticas.total_piezas.toLocaleString("es-MX")}{" "}
            <span className="text-2xl font-medium">piezas</span>
          </p>
          <Link to="/dashboard/mi-grupo" className="on-dark btn btn-sun mt-6">Ver mi grupo</Link>
        </section>

        <section className="card flex flex-col p-6 md:p-8">
          <h2 className="text-lg font-semibold text-gray-600">Meta global</h2>
          <p className="mt-2 font-display text-4xl font-bold tracking-tight">
            {data.progreso.actual.toLocaleString("es-MX")}{" "}
            <span className="text-xl font-medium text-gray-500">de {data.progreso.meta.toLocaleString("es-MX")} piezas</span>
          </p>
          <div className="mt-auto pt-6">
            <Progreso valor={data.progreso.porcentaje} label="Avance de la meta global" barra="bg-carton" />
            <p className="mt-2 text-gray-600">{data.progreso.porcentaje}% completado</p>
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <h2 className="px-6 pt-5 pb-3 text-xl font-bold">Últimos depósitos de tu grupo</h2>
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr><th>Alumno</th><th>Material</th><th>Fecha</th><th className="num">Piezas</th></tr>
            </thead>
            <tbody>
              {data.ultimos_depositos?.slice(0, 8).map((deposito) => (
                <tr key={deposito.id}>
                  <td>
                    <span className="flex items-center gap-3 font-semibold">
                      <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gray-100">
                        <UserAvatar avatar={(deposito as any).alumno_avatar} />
                      </span>
                      {deposito.alumno || "Alumno"}
                    </span>
                  </td>
                  <td><Material nombre={deposito.material} /></td>
                  <td className="whitespace-nowrap text-gray-600">
                    {new Date(deposito.fecha).toLocaleDateString('es-MX', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="num font-semibold">{deposito.cantidad}</td>
                </tr>
              ))}
              {!data.ultimos_depositos?.length && (
                <tr><td colSpan={4} className="text-center text-gray-600">Tu grupo aún no registra depósitos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default TutorDashboard;
