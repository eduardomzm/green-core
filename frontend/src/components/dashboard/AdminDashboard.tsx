import type { DashboardResponse } from "../../types/dashboard.types";
import { Link } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import Material from "../common/Material";
import Cifra from "./Cifra";
import PiezaMeta from "./PiezaMeta";
import Progreso from "../common/Progreso";
import { nombreRol } from "../../utils/roles";

interface Props {
  data: DashboardResponse;
}

const AdminDashboard = ({ data }: Props) => {
  // Cálculos para las tarjetas
  const totalAlumnos = data.estadisticas.total_alumnos || 0;
  const alumnosActivos = data.estadisticas.alumnos_participantes || 0;
  const porcentajeParticipacion = totalAlumnos > 0 
    ? Math.round((alumnosActivos / totalAlumnos) * 100) 
    : 0;

  const faltan = Math.max(0, data.progreso.meta - data.progreso.actual);

  return (
    <div className="space-y-12">
      <div className="grid items-center gap-12 *:min-w-0 lg:grid-cols-2">
        <div className="space-y-10">
          <Cifra titulo="Piezas recicladas" valor={data.estadisticas.total_piezas} principal>
            <p className="mt-4 flex flex-wrap gap-x-2 text-gray-600">
              Lo que más llega: <Material nombre={data.estadisticas.material_top || "sin datos"} className="text-gray-900" />
            </p>
          </Cifra>
          <Cifra titulo="Alumnos participando" valor={alumnosActivos} resto={`de ${totalAlumnos.toLocaleString("es-MX")}`}>
            <div className="mt-3 max-w-md">
              <Progreso valor={porcentajeParticipacion} label="Participación de alumnos" barra="bg-[#2f9456]" />
            </div>
          </Cifra>
        </div>

        <section className="flex items-center gap-8">
          <PiezaMeta porcentaje={data.progreso.porcentaje} label="Meta global" className="h-44 md:h-56" />
          <div>
            <h2 className="text-gray-600">Meta global</h2>
            <p className="mt-1 text-4xl font-medium tracking-tight">{Math.floor(data.progreso.porcentaje)}%</p>
            <p className="mt-2 tabular-nums">
              {data.progreso.actual.toLocaleString("es-MX")} de {data.progreso.meta.toLocaleString("es-MX")} piezas
            </p>
            <p className="mt-1 text-gray-600">
              {faltan > 0 ? `Faltan ${faltan.toLocaleString("es-MX")}` : "Meta alcanzada"}
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-x-16 gap-y-12 *:min-w-0 xl:grid-cols-2">
        <section>
          <div className="flex items-center justify-between gap-4 pb-3">
            <h2 className="text-xl">Últimos depósitos</h2>
            <Link to="/dashboard/depositos" className="enlace">Ver depósitos</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr><th>Alumno</th><th>Material</th><th className="num">Piezas</th></tr>
              </thead>
              <tbody>
                {data.ultimos_depositos?.slice(0, 5).map((d: any) => (
                  <tr key={d.id}>
                    <td>
                      <span className="flex items-center gap-3 font-semibold">
                        <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gray-100"><UserAvatar avatar={d.alumno_avatar} /></span>
                        {d.alumno}
                      </span>
                    </td>
                    <td><Material nombre={d.material} /></td>
                    <td className="num font-semibold">{d.cantidad}</td>
                  </tr>
                ))}
                {!data.ultimos_depositos?.length && (
                  <tr><td colSpan={3} className="text-center text-gray-600">Todavía no hay depósitos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between gap-4 pb-3">
            <h2 className="text-xl">Cuentas nuevas</h2>
            <Link to="/dashboard/usuarios" className="enlace">Ver usuarios</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr><th>Usuario</th><th>Rol</th><th className="num">Registro</th></tr>
              </thead>
              <tbody>
                {data.ultimos_usuarios?.slice(0, 5).map((u: any) => (
                  <tr key={u.id}>
                    <td>
                      <span className="flex items-center gap-3">
                        <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gray-100"><UserAvatar avatar={u.avatar} /></span>
                        <span className="leading-tight">
                          <span className="block font-semibold">{u.first_name} {u.primer_apellido}</span>
                          <span className="block text-sm text-gray-600">@{u.username}</span>
                        </span>
                      </span>
                    </td>
                    <td>{nombreRol(u.role)}</td>
                    <td className="num text-gray-600">
                      {new Date(u.date_joined).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                    </td>
                  </tr>
                ))}
                {!data.ultimos_usuarios?.length && (
                  <tr><td colSpan={3} className="text-center text-gray-600">Todavía no hay registros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
