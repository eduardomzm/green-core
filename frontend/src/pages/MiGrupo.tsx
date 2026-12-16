import { useState, useEffect } from "react";
import { CheckCircle, Copy } from "lucide-react";
import Alerta from "../components/common/Alerta";
import MaterialColor from "../components/common/Material";
import { Modal } from "../components/common/Modal";
import Persona from "../components/common/Persona";
import { Link } from "react-router-dom";
import { autorizarIngresoGrupo, autorizarSalidaGrupo, rechazarIngresoGrupo, rechazarSalidaGrupo, getMiGrupoTutor, getMateriales, asignarMetaAlumno, cancelarMetaAlumno, type Material } from "../services/reciclajeService";


export default function MiGrupo() {
  const [grupoData, setGrupoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [materiales, setMateriales] = useState<Material[]>([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAlumno, setSelectedAlumno] = useState<any>(null);
  const [showMetaForm, setShowMetaForm] = useState(false);
  const [metaForm, setMetaForm] = useState({ material_id: "", cantidad_meta: "" });
  const [metaMsg, setMetaMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    const init = async () => {
      try {
        const [grupoRes, materialesRes]: [any, Material[]] = await Promise.all([
          getMiGrupoTutor(),
          getMateriales()
        ]);
        setGrupoData(grupoRes);
        setMateriales(materialesRes.filter((m: Material) => m.activo));
      } catch (error) {
        console.error("Error al cargar datos", error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const autorizarIngreso = async (alumno_id: number) => {
    try {
      await autorizarIngresoGrupo(alumno_id);
      const data = await getMiGrupoTutor();
      setGrupoData(data);
    } catch (error) {
      console.error("Error al autorizar ingreso", error);
    }
  };

  const autorizarSalida = async (alumno_id: number) => {
    try {
      await autorizarSalidaGrupo(alumno_id);
      const data = await getMiGrupoTutor();
      setGrupoData(data);
    } catch (error) {
      console.error("Error al autorizar salida", error);
    }
  };

  const copiarCodigo = () => {
    if (grupoData?.codigo_invitacion) {
      navigator.clipboard.writeText(grupoData.codigo_invitacion);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const rechazarIngreso = async (alumno_id: number) => {
    try {
      if (!window.confirm("¿Seguro que deseas rechazar esta solicitud de ingreso?")) return;
      await rechazarIngresoGrupo(alumno_id);
      const data = await getMiGrupoTutor();
      setGrupoData(data);
    } catch (error) {
      console.error(error);
    }
  };

  const rechazarSalida = async (alumno_id: number) => {
    try {
      if (!window.confirm("¿Seguro que deseas rechazar esta solicitud de salida?")) return;
      await rechazarSalidaGrupo(alumno_id);
      const data = await getMiGrupoTutor();
      setGrupoData(data);
    } catch (error) {
      console.error(error);
    }
  };

  const openModal = (alumno: any) => {
    setSelectedAlumno(alumno);
    setMetaForm({ material_id: "", cantidad_meta: "" });
    setShowMetaForm(false);
    setMetaMsg({ text: "", type: "" });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedAlumno(null);
  };

  const handleAsignarMeta = async () => {
    if (!metaForm.material_id || !metaForm.cantidad_meta || !selectedAlumno) return;
    setMetaMsg({ text: "Guardando...", type: "loading" });

    try {
      await asignarMetaAlumno({
        alumno_id: selectedAlumno.id,
        material_id: parseInt(metaForm.material_id),
        cantidad_meta: parseInt(metaForm.cantidad_meta),
      });
      setMetaMsg({ text: "¡Meta asignada con éxito!", type: "success" });
      
      const data = await getMiGrupoTutor();
      setGrupoData(data);
      const updatedAlumno = data.alumnos_activos?.find((a: any) => a.id === selectedAlumno.id);
      if (updatedAlumno) setSelectedAlumno(updatedAlumno);

      setTimeout(() => {
        setShowMetaForm(false);
        setMetaMsg({ text: "", type: "" });
      }, 1500);
    } catch {
      setMetaMsg({ text: "Error al asignar la meta.", type: "error" });
    }
  };

  const handleCancelarMeta = async (meta_id: number) => {
    if(!window.confirm("¿Seguro que deseas cancelar esta meta?")) return;
    try {
      await cancelarMetaAlumno(meta_id);
      const data = await getMiGrupoTutor();
      setGrupoData(data);
      const updatedAlumno = data.alumnos_activos?.find((a: any) => a.id === selectedAlumno.id);
      if (updatedAlumno) setSelectedAlumno(updatedAlumno);
    } catch (error) {
      console.error("Error al cancelar meta", error);
      alert("Error al cancelar la meta.");
    }
  };

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando tu grupo…</p>;
  }

  if (!grupoData) {
    return (
      <section className="card mx-auto max-w-2xl p-6 md:p-10">
        <h1 className="text-3xl font-bold tracking-tight">Aún no tienes grupo</h1>
        <p className="mt-3 text-lg text-gray-600">Pide a un administrador que te asigne como tutor de uno.</p>
      </section>
    );
  }

  const solicitudes = [
    ...(grupoData.solicitudes_ingreso || []).map((s: any) => ({ ...s, tipo: 'INGRESO' })),
    ...(grupoData.solicitudes_salida || []).map((s: any) => ({ ...s, tipo: 'SALIDA' }))
  ];
  const alumnos = grupoData.alumnos_activos || [];
  const actividad = grupoData.actividad_reciente || [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-8 rounded-3xl bg-forest p-6 text-white md:flex-row md:items-center md:p-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">{grupoData.nombre}</h1>
          <p className="mt-1 text-lg text-white/85">{grupoData.carrera}</p>
        </div>
        <div className="on-dark">
          <p className="mb-2 text-white/85">Código para que tus alumnos se unan</p>
          <button
            type="button"
            onClick={copiarCodigo}
            className="flex items-center gap-4 rounded-2xl bg-sun px-5 py-2.5 text-forest-deep hover:bg-[#ffd772]"
          >
            <span className="font-display text-3xl font-bold tracking-widest">{grupoData.codigo_invitacion}</span>
            <span className="flex items-center gap-2 font-semibold" aria-live="polite">
              {copiado ? <CheckCircle className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
              {copiado ? "Copiado" : "Copiar"}
            </span>
          </button>
        </div>
      </section>

      {solicitudes.length > 0 && (
        <section className="card p-6">
          <h2 className="text-xl font-bold">Solicitudes por revisar ({solicitudes.length})</h2>
          <ul className="mt-2 divide-y divide-gray-200">
            {solicitudes.map((alumno: any) => {
              const ingreso = alumno.tipo === 'INGRESO';
              return (
                <li key={`${alumno.tipo}-${alumno.id}`} className="flex flex-wrap items-center justify-between gap-4 py-4 last:pb-0">
                  <div>
                    <p className="font-semibold">{alumno.nombre} {ingreso ? "quiere entrar" : "quiere salir"}</p>
                    <p className="text-sm text-gray-600">Matrícula {alumno.matricula}</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => ingreso ? rechazarIngreso(alumno.id) : rechazarSalida(alumno.id)}
                      className="btn btn-outline"
                    >
                      Rechazar
                    </button>
                    <button
                      type="button"
                      onClick={() => ingreso ? autorizarIngreso(alumno.id) : autorizarSalida(alumno.id)}
                      className="btn btn-primary"
                    >
                      {ingreso ? "Aceptar" : "Autorizar salida"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xl font-bold">Tus alumnos ({alumnos.length})</h2>
          {alumnos.length === 0 ? (
            <p className="mt-3 text-gray-600">Comparte el código de invitación para que empiecen a unirse.</p>
          ) : (
            <ul className="-mx-2 mt-3 max-h-[28rem] overflow-y-auto">
              {alumnos.map((alumno: any) => (
                <li key={alumno.id}>
                  <Persona
                    avatar={alumno.avatar}
                    nombre={alumno.nombre}
                    detalle={`Matrícula ${alumno.matricula}`}
                    onClick={() => openModal(alumno)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <h2 className="text-xl font-bold">Lo último del grupo</h2>
          {actividad.length === 0 ? (
            <p className="mt-3 text-gray-600">Todavía no hay depósitos del grupo.</p>
          ) : (
            <ul className="-mx-2 mt-3 max-h-[28rem] overflow-y-auto">
              {actividad.map((act: any) => (
                <li key={act.id}>
                  <Persona
                    avatar={act.alumno_avatar}
                    nombre={act.alumno_nombre}
                    detalle={`${act.cantidad} piezas de ${act.material_nombre}, ${new Date(act.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}`}
                    to={`/dashboard/perfil/${act.alumno_username}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {modalOpen && selectedAlumno && (
        <Modal onClose={closeModal} title={selectedAlumno.nombre} ancho={32} pie={null}>
          <Persona
            avatar={selectedAlumno.avatar}
            nombre={`@${selectedAlumno.username}`}
            detalle={`Matrícula ${selectedAlumno.matricula}`}
          />
          <Link to={`/dashboard/perfil/${selectedAlumno.username}`} className="btn btn-outline mt-3 w-full">Ver perfil</Link>

          <h2 className="mt-8 text-xl font-bold text-gray-900">Metas asignadas</h2>
          {selectedAlumno.metas?.length > 0 ? (
            <ul className="mt-2 divide-y divide-gray-200">
              {selectedAlumno.metas.map((meta: any) => (
                <li key={meta.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="flex flex-wrap gap-x-2 font-semibold text-gray-900">
                      {meta.cantidad_meta} <MaterialColor nombre={meta.material_nombre} />
                    </p>
                    <p className="text-sm text-gray-600">
                      Desde el {new Date(meta.creada_en).toLocaleDateString("es-MX", { day: "numeric", month: "long" })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancelarMeta(meta.id)}
                    className="btn border-red-300 bg-white text-red-800 hover:bg-red-50"
                  >
                    Cancelar meta
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-gray-600">Todavía no tiene metas.</p>
          )}

          {!showMetaForm ? (
            <button type="button" onClick={() => setShowMetaForm(true)} className="btn btn-primary mt-4">Asignar meta</button>
          ) : (
            <div className="mt-5 space-y-5 rounded-2xl bg-gray-50 p-5">
              <div>
                <label htmlFor="meta-material" className="field-label">Material</label>
                <select
                  id="meta-material"
                  value={metaForm.material_id}
                  onChange={(e) => setMetaForm({ ...metaForm, material_id: e.target.value })}
                  className="field"
                >
                  <option value="">Elige un material</option>
                  {materiales.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre} ({m.unidad})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="meta-cantidad" className="field-label">Cantidad a lograr</label>
                <input
                  id="meta-cantidad"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={metaForm.cantidad_meta}
                  onChange={(e) => setMetaForm({ ...metaForm, cantidad_meta: e.target.value })}
                  className="field"
                />
              </div>
              {metaMsg.text && metaMsg.type !== 'loading' && (
                <Alerta tipo={metaMsg.type === 'success' ? 'exito' : 'error'}>{metaMsg.text}</Alerta>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowMetaForm(false);
                    setMetaMsg({ text: "", type: "" });
                  }}
                  className="btn btn-outline flex-1"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={handleAsignarMeta}
                  disabled={!metaForm.material_id || !metaForm.cantidad_meta || metaMsg.type === 'loading' || metaMsg.type === 'success'}
                  className="btn btn-primary flex-1"
                >
                  Asignar meta
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
