import { useState, useEffect } from "react";
import { getRankings, type RankingsResponse, getMedallasDisponibles, hacerCorteMensual } from "../services/reciclajeService";
import { useAuth } from "../hooks/useAuth";
import { Award } from "lucide-react";
import Alerta from "../components/common/Alerta";
import { Modal } from "../components/common/Modal";
import Opciones from "../components/common/Opciones";

import TimeframeSelector from "../pages/rankings/TimeframeSelector";
import StatsCards from "../pages/rankings/StatsCards";
import ImpactoAmbiental from "../pages/rankings/ImpactoAmbientalP";

import TopPodium from "../pages/rankings/TopPodium";
import RankingList from "../pages/rankings/RankingList";

type TimeframeType = "actual" | "mensual";

export default function Rankings() {

  const [data, setData] = useState<RankingsResponse | null>(null);
  const [timeframe, setTimeframe] = useState<TimeframeType>("actual");
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    now.setMonth(now.getMonth() - 1);
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}`;
  });
  const [activeFilter, setActiveFilter] = useState("alumnos");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const { user } = useAuth();
  const [showCorteModal, setShowCorteModal] = useState(false);
  const [medallas, setMedallas] = useState<any[]>([]);
  const [selectedMedalla, setSelectedMedalla] = useState("");
  const [loadingCorte, setLoadingCorte] = useState(false);
  const [corteMsg, setCorteMsg] = useState("");

  useEffect(() => {

    const fetchData = async () => {
      try {
        const result = await getRankings(timeframe, timeframe === 'mensual' ? selectedMonth : undefined);
        setData(result);
        setLastUpdated(new Date());
      } catch (error) {
        console.error("Error obteniendo rankings", error);
      }
    };

    // primera carga
    fetchData();

    // actualización cada 10s
    const interval = setInterval(fetchData, 10000);

    return () => clearInterval(interval);

  }, [timeframe, selectedMonth]);

  const handleOpenCorte = async () => {
    setShowCorteModal(true);
    setCorteMsg("");
    try {
        const meds = await getMedallasDisponibles();
        setMedallas(meds);
        if (meds.length > 0) setSelectedMedalla(meds[0].id.toString());
    } catch (e) {
        console.error("Error loading medals", e);
    }
  };

  const handleRealizarCorte = async () => {
    if (!selectedMedalla) return;
    setLoadingCorte(true);
    setCorteMsg("");
    try {
        const res = await hacerCorteMensual(parseInt(selectedMedalla), selectedMonth);
        setCorteMsg(`Éxito: ${res.mensaje}. Medallas entregadas: ${res.medallas_entregadas}`);
    } catch (e: any) {
        setCorteMsg("Error al realizar el corte: " + (e.response?.data?.error || "Desconocido"));
    } finally {
        setLoadingCorte(false);
    }
  };


  /*CALCULAR DATOS PARA TARJETAS*/

  const totalPiezas =
    data?.top_alumnos?.reduce(
      (acc, item) => acc + item.total_piezas,
      0
    ) || 0;

  const totalAlumnos = data?.top_alumnos?.length || 0;

  const totalGrupos = data?.top_grupos?.length || 0;

  const materialTop =
    data?.top_materiales?.[0]?.material__nombre || "Sin datos";

  /* DATOS PARA LA GRÁFICA */

  const chartData = (() => {

    if (!data) return [];

    switch (activeFilter) {

      case "alumnos":
        return data.top_alumnos.map((item) => ({
          name: item.alumno__first_name ? `${item.alumno__first_name} ${item.alumno__primer_apellido || ''}`.trim() : item.alumno__username,
          username: item.alumno__username,
          avatar: item.alumno__avatar,
          extraInfo: item.alumno__alumnogrupo__grupo__carrera__abreviatura 
            ? `${item.alumno__alumnogrupo__grupo__carrera__abreviatura} - ${item.alumno__alumnogrupo__grupo__nombre}`
            : 'Sin Grupo',
          value: item.total_piezas
        }));

      case "grupos":
        return data.top_grupos.map((item) => ({
          name: item.alumno__alumnogrupo__grupo__nombre,
          subtitle: `Tutor: ${item.alumno__alumnogrupo__grupo__tutor__first_name} ${item.alumno__alumnogrupo__grupo__tutor__primer_apellido}`,
          extraInfo: item.alumno__alumnogrupo__grupo__carrera__abreviatura,
          value: item.total_piezas
        }));

      case "carreras":
        return data.top_carreras.map((item) => ({
          name: item.alumno__alumnogrupo__grupo__carrera__abreviatura || 'S/A',
          subtitle: item.alumno__alumnogrupo__grupo__carrera__nombre,
          value: item.total_piezas
        }));

      case "materiales":
        return data.top_materiales.map((item) => ({
          name: item.material__nombre,
          value: item.total_piezas
        }));

      default:
        return [];
    }

  })();


  const sinEnlaces = user?.role === 'OPERADOR';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Opciones
          label="Clasificación"
          valor={activeFilter}
          onChange={setActiveFilter}
          opciones={[
            { valor: "alumnos", texto: "Alumnos" },
            { valor: "grupos", texto: "Grupos" },
            { valor: "carreras", texto: "Carreras" },
            { valor: "materiales", texto: "Materiales" },
          ]}
        />
        <TimeframeSelector
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
        />
      </div>

      <section className="overflow-hidden rounded-3xl bg-forest text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-6 md:px-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {timeframe === "mensual" ? "Así terminó el mes" : "Así va la competencia"}
            </h1>
            <p className="mt-1 text-white/80">
              Actualizado a las {lastUpdated.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          {user?.role === 'ADMIN' && timeframe === 'mensual' && (
            <button type="button" onClick={handleOpenCorte} className="on-dark btn btn-sun">
              <Award className="size-5" aria-hidden="true" /> Entregar medallas
            </button>
          )}
        </div>
        {chartData.length > 0 ? (
          <TopPodium data={chartData.slice(0, 3)} disableLinks={sinEnlaces} />
        ) : (
          <p className="px-6 py-16 text-center text-white/85">
            {data ? "Nadie ha reciclado en este periodo." : "Cargando posiciones…"}
          </p>
        )}
      </section>

      <RankingList data={chartData.slice(3, 10)} startIndex={4} disableLinks={sinEnlaces} />

      <StatsCards
        totalPiezas={totalPiezas}
        totalAlumnos={totalAlumnos}
        totalGrupos={totalGrupos}
        materialTop={materialTop}
      />

      <ImpactoAmbiental totalPiezas={totalPiezas} />

      {showCorteModal && (
        <Modal
          onClose={() => setShowCorteModal(false)}
          title="Entregar medallas"
          ancho={32}
          pie={
            <>
              <button type="button" onClick={() => setShowCorteModal(false)} className="btn btn-outline">Cerrar</button>
              <button
                type="button"
                onClick={handleRealizarCorte}
                disabled={loadingCorte || medallas.length === 0}
                className="btn btn-primary"
              >
                {loadingCorte ? "Entregando…" : "Entregar"}
              </button>
            </>
          }
        >
          <p>La medalla es para los tres primeros lugares de <strong>{selectedMonth}</strong>.</p>
          <label htmlFor="corte-medalla" className="field-label mt-5">Medalla</label>
          <select
            id="corte-medalla"
            className="field"
            value={selectedMedalla}
            onChange={(e) => setSelectedMedalla(e.target.value)}
          >
            {medallas.map(m => <option key={m.id} value={m.id}>{m.nombre}: {m.descripcion}</option>)}
          </select>
          <div className="mt-4 empty:hidden">
            {medallas.length === 0 && <Alerta>No hay medallas registradas.</Alerta>}
            {corteMsg && <Alerta tipo={corteMsg.includes('Error') ? 'error' : 'exito'}>{corteMsg}</Alerta>}
          </div>
        </Modal>
      )}
    </div>
  );
}
