import { Link } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import Material from "../common/Material";
import Cifra from "./Cifra";
import PiezaMeta from "./PiezaMeta";
import type { DashboardResponse } from "../../types/dashboard.types";

interface Props {
  data: DashboardResponse;
}

const TutorDashboard = ({ data }: Props) => {
  return (
    <div className="space-y-12">
      <div className="grid items-center gap-12 *:min-w-0 lg:grid-cols-2">
        <Cifra titulo="Piezas que ha reciclado tu grupo" valor={data.estadisticas.total_piezas} principal>
          <Link to="/dashboard/mi-grupo" className="btn btn-primary mt-8">Ver mi grupo</Link>
        </Cifra>

        <section className="flex items-center gap-8">
          <PiezaMeta porcentaje={data.progreso.porcentaje} label="Meta global" className="h-44 md:h-56" />
          <div>
            <h2 className="text-gray-600">Meta global</h2>
            <p className="mt-1 text-4xl font-medium tracking-tight">{Math.floor(data.progreso.porcentaje)}%</p>
            <p className="mt-2 tabular-nums">
              {data.progreso.actual.toLocaleString("es-MX")} de {data.progreso.meta.toLocaleString("es-MX")} piezas
            </p>
          </div>
        </section>
      </div>

      <section>
        <h2 className="pb-3 text-xl">Últimos depósitos de tu grupo</h2>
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
