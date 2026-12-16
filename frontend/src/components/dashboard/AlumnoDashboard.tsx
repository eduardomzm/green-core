import { useState, useMemo, useEffect } from "react";
import { Search, PartyPopper, Flame } from "lucide-react";
import { triggerConfettiBurst } from "../../utils/confetti";
import { Link } from "react-router-dom";
import { buscarAlumnos } from "../../services/userService";
import UserAvatar from "../common/UserAvatar";
import Material from "../common/Material";
import Progreso from "../common/Progreso";
import type { DashboardResponse, DepositoHistorial } from "../../types/dashboard.types";

interface Props {
  data: DashboardResponse;
  user?: any;
}

const SIN_DEPOSITOS: DepositoHistorial[] = [];

const AlumnoDashboard = ({ data, user }: Props) => {
  const [filtroMaterial, setFiltroMaterial] = useState<string>("");
  const [filtroFecha, setFiltroFecha] = useState<string>("");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 2) {
        setIsSearching(true);
        try {
          const results = await buscarAlumnos(searchQuery);
          setSearchResults(results);
        } catch (e) {
          console.error(e);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const depositos = data.ultimos_depositos || SIN_DEPOSITOS;

  const depositosFiltrados = useMemo(() => {
    return depositos.filter((deposito) => {
      const coincideMaterial = filtroMaterial ? deposito.material === filtroMaterial : true;
      const coincideFecha = filtroFecha ? deposito.fecha.startsWith(filtroFecha) : true;
      return coincideMaterial && coincideFecha;
    });
  }, [depositos, filtroMaterial, filtroFecha]);

  const materialesUnicos = Array.from(new Set(depositos.map(d => d.material)));
  const metaAlumno = data.meta_alumno;

  const getMonthName = () => {
    const months = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];
    const now = new Date();
    // Alineación ISO: El jueves de la semana actual determina el mes
    const day = now.getDay(); // 0=Dom, 1=Lun, ..., 6=Sab
    const isoDay = day === 0 ? 7 : day;
    const thursday = new Date(now);
    thursday.setDate(now.getDate() + (4 - isoDay));
    return months[thursday.getMonth()];
  };

  const formatDateRange = (inicio: string, fin: string) => {
    const d1 = new Date(inicio + 'T00:00:00'); // Ensure local date
    const d2 = new Date(fin + 'T00:00:00');
    const day1 = d1.getDate().toString().padStart(2, '0');
    const day2 = d2.getDate().toString().padStart(2, '0');
    // Abbreviated month in Spanish
    const month = d1.toLocaleString('es-ES', { month: 'short' }).replace('.', '');
    return `${day1}-${day2} ${month}`;
  };

  const racha = data.racha_actual ?? user?.racha_actual ?? 0;

  return (
    <div className="space-y-8">
      {/* En pantallas anchas la búsqueda vive en el encabezado */}
      <div className="relative z-20 md:hidden">
        <Search className="pointer-events-none absolute top-0 left-3 h-11 w-4 text-gray-500" aria-hidden="true" />
        <input
          type="search"
          aria-label="Buscar alumnos"
          placeholder="Buscar alumnos"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="field pl-9"
        />
        {isSearching && <p role="status" className="mt-2 text-sm text-gray-600">Buscando…</p>}
        {searchResults.length > 0 && searchQuery.trim().length > 2 && (
          <ul className="absolute inset-x-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-lg">
            {searchResults.map((res: any) => (
              <li key={res.username}>
                <Link to={`/dashboard/perfil/${res.username}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-gray-100">
                  <span className="size-10 shrink-0 overflow-hidden rounded-full bg-gray-100"><UserAvatar avatar={res.avatar} /></span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{res.first_name} {res.primer_apellido}</span>
                    <span className="block truncate text-sm text-gray-600">@{res.username}{res.carrera ? `, ${res.carrera}` : ''}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={`grid gap-4 ${metaAlumno ? "xl:grid-cols-[1.6fr_1fr]" : ""}`}>
        {/* Racha del mes */}
        <section className="rounded-3xl bg-forest p-6 text-white md:p-8">
          <h2 className="text-lg font-semibold text-white/85">Racha de {getMonthName().toLowerCase()}</h2>
          <p className="mt-1 font-display text-5xl font-bold tracking-tight">
            {racha} {racha === 1 ? "semana" : "semanas"}
          </p>
          <p className="mt-2 text-white/85">Recicla al menos una vez por semana para no perderla.</p>

          <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.semanas_racha?.map((semana) => (
              <li
                key={semana.n_semana}
                aria-current={semana.es_actual ? "date" : undefined}
                className={`flex items-center gap-3 rounded-2xl p-3 sm:flex-col sm:items-start ${
                  semana.activa
                    ? "bg-sun text-forest-deep"
                    : semana.es_actual
                      ? "border-2 border-dashed border-sun"
                      : "bg-white/10"
                }`}
              >
                <Flame className={`size-7 ${semana.activa ? "fill-current" : "opacity-70"}`} aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block font-semibold">{semana.es_actual ? "Esta semana" : `Semana ${semana.n_semana}`}</span>
                  <span className="block text-sm">{formatDateRange(semana.inicio, semana.fin)}</span>
                  <span className="sr-only">{semana.activa ? "Cumplida" : "Sin depósitos"}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Meta asignada por el tutor (si existe) */}
        {metaAlumno && (
          <section className="card flex flex-col p-6 md:p-8">
            <h2 className="text-lg font-semibold text-gray-600">Meta de tu tutor</h2>
            <p className="mt-1 font-display text-4xl font-bold tracking-tight">
              {metaAlumno.actual} <span className="text-xl font-medium text-gray-500">de {metaAlumno.cantidad_meta} {metaAlumno.material_unidad}s</span>
            </p>
            <Material nombre={metaAlumno.material} className="mt-3" />
            <div className="mt-auto pt-6">
              <Progreso valor={metaAlumno.porcentaje} label="Avance de tu meta" barra="bg-carton" />
              <div className="mt-2 flex min-h-11 items-center justify-between gap-3">
                <span className="text-gray-600">{metaAlumno.porcentaje}% completado</span>
                {metaAlumno.porcentaje >= 100 && (
                  <button type="button" onClick={() => triggerConfettiBurst()} className="btn btn-sun">
                    <PartyPopper className="size-5" aria-hidden="true" /> Celebrar
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-5 pb-3">
          <h2 className="text-xl font-bold">Tus depósitos recientes</h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="date"
              aria-label="Filtrar por fecha"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="field w-auto"
            />
            <select
              aria-label="Filtrar por material"
              value={filtroMaterial}
              onChange={(e) => setFiltroMaterial(e.target.value)}
              className="field w-auto"
            >
              <option value="">Todos los materiales</option>
              {materialesUnicos.map(mat => (
                <option key={mat} value={mat}>{mat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr><th>Material</th><th>Fecha</th><th>Registró</th><th className="num">Piezas</th></tr>
            </thead>
            <tbody>
              {depositosFiltrados.map((deposito) => (
                <tr key={deposito.id}>
                  <td><Material nombre={deposito.material} /></td>
                  <td className="whitespace-nowrap text-gray-600">
                    {new Date(deposito.fecha).toLocaleDateString('es-MX', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="text-gray-600">{deposito.operador}</td>
                  <td className="num font-semibold">{deposito.cantidad}</td>
                </tr>
              ))}
              {depositosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-gray-600">
                    {depositos.length === 0
                      ? "Aún no tienes depósitos. Lleva tus piezas a un operador para empezar."
                      : "Ningún depósito coincide con los filtros."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AlumnoDashboard;
