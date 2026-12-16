import { useState, useEffect } from "react";
import Alerta from "../components/common/Alerta";
import MaterialColor from "../components/common/Material";
import Opciones from "../components/common/Opciones";
import api from "../services/api";
import { getMateriales, createMeta, type Material } from "../services/reciclajeService";

interface Meta {
  id: number;
  nombre?: string;
  material_nombre?: string;
  cantidad_meta: number;
  cumplida: boolean;
  fecha_inicio: string;
  fecha_cumplimiento?: string;
  alumno_username?: string;
  material?: { nombre: string };
}

export default function Metas() {
  const [metasSistema, setMetasSistema] = useState<Meta[]>([]);
  const [metasAlumnos, setMetasAlumnos] = useState<Meta[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"SISTEMA" | "ALUMNOS">("SISTEMA");
  const [filter, setFilter] = useState<"TODAS" | "CUMPLIDAS" | "PROGRESO">("TODAS");

  const [materiales, setMateriales] = useState<Material[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [metaForm, setMetaForm] = useState({ nombre: "", material: "", cantidad_meta: "" });
  const [metaMsg, setMetaMsg] = useState({ text: "", type: "" });

  const fetchMetas = async () => {
    try {
      if (loading) setLoading(true); // Only show global loader on initial fetch
      const [resSist, resAlum, matData] = await Promise.all([
        api.get("metas-sistema/"),
        api.get("metas-alumnos/"),
        getMateriales()
      ]);
      setMetasSistema(resSist.data);
      setMetasAlumnos(resAlum.data);
      setMateriales(matData);
    } catch (error) {
      console.error("Error al cargar metas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMetaSubmit = async () => {
    if (!metaForm.nombre || !metaForm.cantidad_meta || !metaForm.material) return;
    setMetaMsg({ text: "Configurando...", type: "loading" });

    try {
      await createMeta({
        nombre: metaForm.nombre,
        material: parseInt(metaForm.material),
        cantidad_meta: parseInt(metaForm.cantidad_meta),
        activa: true
      });
      setMetaMsg({ text: "¡Meta global actualizada! ", type: "success" });
      setMetaForm({ nombre: "", material: "", cantidad_meta: "" });
      
      await fetchMetas();

      setTimeout(() => {
        setMetaMsg({ text: "", type: "" });
        setIsFormOpen(false);
      }, 3000);
    } catch (error: any) {
      const data = error.response?.data;
      let errorMsg = "Error al actualizar la meta.";
      
      if (data) {
        if (typeof data === 'string') errorMsg = data;
        else if (Array.isArray(data)) errorMsg = data[0];
        else if (data.non_field_errors) errorMsg = data.non_field_errors[0];
        else if (typeof data === 'object') {
          // Capturar el primer error de cualquier campo
          const firstError = Object.values(data)[0];
          errorMsg = Array.isArray(firstError) ? firstError[0] : String(firstError);
        }
      }
      
      setMetaMsg({ text: errorMsg, type: "error" });
    }
  };

  const handleDeleteMeta = async (id: number) => {
    if (!window.confirm("¿Estás seguro de que deseas cancelar esta meta? Se eliminará permanentemente.")) return;
    
    try {
      const endpoint = tab === "SISTEMA" ? "metas-sistema" : "metas-alumnos";
      await api.delete(`${endpoint}/${id}/`);
      fetchMetas();
    } catch (error) {
      console.error("Error al eliminar meta:", error);
      alert("Error al intentar cancelar la meta.");
    }
  };

  useEffect(() => {
    fetchMetas();
  }, []);

  const filteredMetas = (tab === "SISTEMA" ? metasSistema : metasAlumnos).filter(m => {
    if (filter === "CUMPLIDAS") return m.cumplida;
    if (filter === "PROGRESO") return !m.cumplida;
    return true;
  });

  const fecha = (valor: string) =>
    new Date(valor).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Opciones
          label="Tipo de metas"
          valor={tab}
          onChange={setTab}
          opciones={[
            { valor: "SISTEMA", texto: "De la universidad" },
            { valor: "ALUMNOS", texto: "De alumnos" },
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Filtrar metas"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="field w-auto"
          >
            <option value="TODAS">Todas</option>
            <option value="CUMPLIDAS">Cumplidas</option>
            <option value="PROGRESO">En progreso</option>
          </select>
          <button
            type="button"
            aria-expanded={isFormOpen}
            onClick={() => setIsFormOpen(!isFormOpen)}
            className={`btn ${isFormOpen ? 'btn-outline' : 'btn-primary'}`}
          >
            {isFormOpen ? "Descartar" : "Nueva meta"}
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold">Nueva meta de la universidad</h2>
          <p className="mt-2 max-w-[65ch] text-gray-600">
            Si ya hay una meta sin cumplir para el mismo material, queda en el historial y la nueva pasa a ser la prioritaria.
          </p>
          <form onSubmit={(e) => { e.preventDefault(); handleMetaSubmit(); }} className="mt-6">
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label htmlFor="meta-nombre" className="field-label">Nombre</label>
                <input
                  id="meta-nombre"
                  type="text"
                  value={metaForm.nombre}
                  onChange={(e) => setMetaForm({ ...metaForm, nombre: e.target.value })}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="meta-material" className="field-label">Material</label>
                <select
                  id="meta-material"
                  value={metaForm.material}
                  onChange={(e) => setMetaForm({ ...metaForm, material: e.target.value })}
                  className="field"
                >
                  <option value="">Elige un material</option>
                  {materiales.map((m) => <option key={m.id} value={m.id}>{m.nombre} ({m.unidad})</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="meta-cantidad" className="field-label">Piezas a juntar</label>
                <input
                  id="meta-cantidad"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  value={metaForm.cantidad_meta}
                  onChange={(e) => setMetaForm({ ...metaForm, cantidad_meta: e.target.value })}
                  className="field"
                />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={!metaForm.nombre || !metaForm.cantidad_meta || !metaForm.material || metaMsg.type === 'loading'}
                className="btn btn-primary"
              >
                {metaMsg.type === 'loading' ? 'Creando…' : 'Crear meta'}
              </button>
              {metaMsg.text && metaMsg.type !== 'loading' && (
                <Alerta tipo={metaMsg.type === 'success' ? 'exito' : 'error'}>{metaMsg.text}</Alerta>
              )}
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <p role="status" className="py-20 text-center text-gray-600">Cargando metas…</p>
      ) : filteredMetas.length === 0 ? (
        <p className="card p-10 text-center text-gray-600">
          {filter === "TODAS" ? "Todavía no hay metas." : "Ninguna meta coincide con el filtro."}
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMetas.map((meta) => (
            <li key={meta.id} className="card flex flex-col p-6">
              <h2 className="text-lg font-bold">
                {tab === "SISTEMA" ? (meta.nombre || "Meta general") : `@${meta.alumno_username}`}
              </h2>
              <p className="mt-3 font-display text-4xl font-bold tracking-tight">
                {meta.cantidad_meta.toLocaleString("es-MX")} <span className="text-xl font-medium text-gray-500">piezas</span>
              </p>
              <MaterialColor nombre={meta.material?.nombre || meta.material_nombre || "Cualquier material"} className="mt-1" />
              <div className="mt-auto flex min-h-11 flex-wrap items-end justify-between gap-3 pt-5">
                <p className="text-gray-600">
                  {meta.cumplida && meta.fecha_cumplimiento
                    ? <span className="font-semibold text-primary">Cumplida el {fecha(meta.fecha_cumplimiento)}</span>
                    : `Desde el ${fecha(meta.fecha_inicio)}`}
                </p>
                {!meta.cumplida && (
                  <button
                    type="button"
                    onClick={() => handleDeleteMeta(meta.id)}
                    className="btn border-red-300 bg-white text-red-800 hover:bg-red-50"
                  >
                    Cancelar meta
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
