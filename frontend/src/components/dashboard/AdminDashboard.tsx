import type { DashboardResponse } from "../../types/dashboard.types";
import { Link } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import Material from "../common/Material";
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
    <div className="space-y-8">
      <div className="grid gap-4 *:min-w-0 lg:grid-cols-[1.3fr_1fr_1fr]">
        <section className="flex flex-col rounded-3xl bg-forest p-6 text-white">
          <h2 className="text-lg font-semibold text-white/85">Piezas recicladas</h2>
          <p className="mt-2 font-display text-6xl font-bold tracking-tight">
            {data.estadisticas.total_piezas.toLocaleString("es-MX")}
          </p>
          <p className="mt-auto flex flex-wrap gap-x-2 pt-5 text-white/85">
            Lo que más llega: <Material nombre={data.estadisticas.material_top || "sin datos"} className="text-white" />
          </p>
        </section>

        <section className="card flex flex-col p-6">
          <h2 className="text-lg font-semibold text-gray-600">Alumnos participando</h2>
          <p className="mt-2 font-display text-4xl font-bold tracking-tight">
            {alumnosActivos} <span className="text-xl font-medium text-gray-500">de {totalAlumnos}</span>
          </p>
          <div className="mt-auto pt-5">
            <Progreso valor={porcentajeParticipacion} label="Participación de alumnos" barra="bg-pet" />
            <p className="mt-2 text-gray-600">{porcentajeParticipacion}% de la comunidad</p>
          </div>
        </section>

        <section className="card flex flex-col p-6">
          <h2 className="text-lg font-semibold text-gray-600">Meta global</h2>
          <p className="mt-2 font-display text-4xl font-bold tracking-tight">{data.progreso.porcentaje}%</p>
          <div className="mt-auto pt-5">
            <Progreso valor={data.progreso.porcentaje} label="Avance de la meta global" barra="bg-carton" />
            <p className="mt-2 text-gray-600">
              {faltan > 0 ? `Faltan ${faltan.toLocaleString("es-MX")} piezas` : "Meta alcanzada"}
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-6 *:min-w-0 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
            <h2 className="text-xl font-bold">Últimos depósitos</h2>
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

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
            <h2 className="text-xl font-bold">Cuentas nuevas</h2>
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
