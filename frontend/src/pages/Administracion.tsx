import { useState, useEffect } from "react";
import { getMateriales, createMaterial, type Material } from "../services/reciclajeService";
import { getCarreras, createCarrera, type Carrera, getNiveles, updateNivel, createNivel, deleteNivel, type NivelConfig } from "../services/userService";
import { enviarNotificacionGlobal } from "../services/notificationService";
import { Trash2 } from "lucide-react";
import Alerta from "../components/common/Alerta";
import MaterialColor from "../components/common/Material";

const Administracion = () => {
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  const [materialForm, setMaterialForm] = useState({ nombre: "", unidad: "pieza" });
  const [materialMsg, setMaterialMsg] = useState({ text: "", type: "" });

  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [carreraForm, setCarreraForm] = useState({ nombre: "", abreviatura: "" });
  const [carreraMsg, setCarreraMsg] = useState({ text: "", type: "" });

  const [niveles, setNiveles] = useState<NivelConfig[]>([]);
  const [nivelMsg, setNivelMsg] = useState({ text: "", type: "" });

  const [notificationForm, setNotificationForm] = useState({ titulo: "", mensaje: "", tipo: "INFO", enlace: "" });
  const [notificationMsg, setNotificationMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [materialesData, carrerasData, nivelesData] = await Promise.all([
          getMateriales(),
          getCarreras(),
          getNiveles()
        ]);
        setMateriales(materialesData);
        setCarreras(carrerasData);
        setNiveles(nivelesData);
      } catch (error) {
        console.error("Error al cargar datos", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleNivelUpdate = async (id: number, nombre: string, piezas: number) => {
    setNivelMsg({ text: "Actualizando...", type: "loading" });
    try {
      const updated = await updateNivel(id, { nombre, piezas_requeridas: piezas });
      setNiveles(niveles.map(n => n.id === id ? updated : n));
      setNivelMsg({ text: "¡Nivel actualizado!", type: "success" });
      setTimeout(() => setNivelMsg({ text: "", type: "" }), 3000);
    } catch {
      setNivelMsg({ text: "Error al actualizar nivel.", type: "error" });
    }
  };

  const handleCreateNivel = async () => {
    const nextNivel = niveles.length > 0 ? Math.max(...niveles.map(n => n.nivel)) + 1 : 1;
    setNivelMsg({ text: "Creando...", type: "loading" });
    try {
      const nuevo = await createNivel({
        nivel: nextNivel,
        nombre: `Nivel ${nextNivel}`,
        piezas_requeridas: nextNivel === 1 ? 0 : 500 * (nextNivel - 1),
        color: "#2D6A4F"
      });
      setNiveles([...niveles, nuevo].sort((a, b) => a.nivel - b.nivel));
      setNivelMsg({ text: "¡Nuevo nivel creado!", type: "success" });
      setTimeout(() => setNivelMsg({ text: "", type: "" }), 3000);
    } catch {
      setNivelMsg({ text: "Error al crear nivel.", type: "error" });
    }
  };

  const handleDeleteNivel = async (id: number, nivel: number) => {
    if (nivel === 1) {
      alert("No se puede eliminar el nivel inicial.");
      return;
    }
    if (!window.confirm(`¿Seguro que deseas eliminar el Nivel ${nivel}?`)) return;

    setNivelMsg({ text: "Eliminando...", type: "loading" });
    try {
      await deleteNivel(id);
      setNiveles(niveles.filter(n => n.id !== id));
      setNivelMsg({ text: "¡Nivel eliminado!", type: "success" });
      setTimeout(() => setNivelMsg({ text: "", type: "" }), 3000);
    } catch {
      setNivelMsg({ text: "Error al eliminar nivel.", type: "error" });
    }
  };

  const handleMaterialSubmit = async () => {
    if (!materialForm.nombre) return;
    setMaterialMsg({ text: "Guardando...", type: "loading" });

    try {
      const nuevoMaterial = await createMaterial(materialForm);
      setMateriales([...materiales, nuevoMaterial]);
      setMaterialMsg({ text: "¡Material guardado!", type: "success" });
      setMaterialForm({ nombre: "", unidad: "pieza" });

      setTimeout(() => setMaterialMsg({ text: "", type: "" }), 3000);
    } catch {
      setMaterialMsg({ text: "Error al crear material.", type: "error" });
    }
  };

  const handleCarreraSubmit = async () => {
    if (!carreraForm.nombre || !carreraForm.abreviatura) return;
    setCarreraMsg({ text: "Guardando...", type: "loading" });

    try {
      const nuevaCarrera = await createCarrera({
        nombre: carreraForm.nombre,
        abreviatura: carreraForm.abreviatura
      });
      setCarreras([...carreras, nuevaCarrera]);
      setCarreraMsg({ text: "¡Carrera creada con éxito!", type: "success" });
      setCarreraForm({ nombre: "", abreviatura: "" });

      setTimeout(() => setCarreraMsg({ text: "", type: "" }), 3000);
    } catch {
      setCarreraMsg({ text: "Error al crear la carrera.", type: "error" });
    }
  };

  const handleNotificationSubmit = async () => {
    if (!notificationForm.titulo || !notificationForm.mensaje) return;
    setNotificationMsg({ text: "Enviando...", type: "loading" });

    try {
      await enviarNotificacionGlobal(notificationForm);
      setNotificationMsg({ text: "¡Notificación enviada a todos!", type: "success" });
      setNotificationForm({ titulo: "", mensaje: "", tipo: "INFO", enlace: "" });
      setTimeout(() => setNotificationMsg({ text: "", type: "" }), 3000);
    } catch {
      setNotificationMsg({ text: "Error al enviar notificación.", type: "error" });
    }
  };

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando configuración…</p>;
  }

  return (
    <div className="space-y-6">
      <section className="card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Niveles</h1>
          <button type="button" onClick={handleCreateNivel} disabled={nivelMsg.type === 'loading'} className="btn btn-primary">
            Agregar nivel
          </button>
        </div>
        <p className="mt-1 max-w-[65ch] text-gray-600">
          Cada cambio se guarda al salir del campo. El nivel 1 siempre empieza en 0 piezas.
        </p>
        <div className="mt-4 empty:hidden">
          {nivelMsg.text && nivelMsg.type !== 'loading' && (
            <Alerta tipo={nivelMsg.type === 'success' ? 'exito' : 'error'}>{nivelMsg.text}</Alerta>
          )}
        </div>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {niveles.map((n: NivelConfig) => (
            <li key={n.id} className="rounded-2xl bg-gray-50 p-4">
              <div className="flex min-h-11 items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <span className="size-3 rounded-full" style={{ backgroundColor: n.color }} aria-hidden="true" />
                  Nivel {n.nivel}
                </h2>
                {n.nivel !== 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteNivel(n.id, n.nivel)}
                    aria-label={`Eliminar el nivel ${n.nivel}`}
                    className="-mr-2 grid size-11 place-items-center rounded-full text-gray-600 hover:bg-red-50 hover:text-red-800"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <label htmlFor={`nivel-nombre-${n.id}`} className="field-label mt-2">Nombre</label>
              <input
                id={`nivel-nombre-${n.id}`}
                type="text"
                defaultValue={n.nombre}
                onBlur={(e) => {
                  if (e.target.value !== n.nombre) {
                    handleNivelUpdate(n.id, e.target.value, n.piezas_requeridas);
                  }
                }}
                className="field"
              />
              <label htmlFor={`nivel-piezas-${n.id}`} className="field-label mt-3">Piezas necesarias</label>
              <input
                id={`nivel-piezas-${n.id}`}
                type="number"
                inputMode="numeric"
                min="0"
                defaultValue={n.piezas_requeridas}
                onBlur={(e) => {
                  const val = parseInt(e.target.value);
                  if (val !== n.piezas_requeridas) {
                    handleNivelUpdate(n.id, n.nombre, val);
                  }
                }}
                className="field"
              />
            </li>
          ))}
        </ol>
      </section>

      <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-2">
        <section className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold">Materiales</h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {materiales.map((m: Material) => <li key={m.id}><MaterialColor nombre={m.nombre} /></li>)}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); handleMaterialSubmit(); }} className="mt-6 space-y-5 border-t border-gray-200 pt-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="mat-nombre" className="field-label">Material nuevo</label>
                <input
                  id="mat-nombre"
                  type="text"
                  value={materialForm.nombre}
                  onChange={(e) => setMaterialForm({ ...materialForm, nombre: e.target.value })}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="mat-unidad" className="field-label">Se cuenta por</label>
                <select
                  id="mat-unidad"
                  value={materialForm.unidad}
                  onChange={(e) => setMaterialForm({ ...materialForm, unidad: e.target.value })}
                  className="field"
                >
                  <option value="pieza">Pieza</option>
                </select>
              </div>
            </div>
          {materialMsg.text && materialMsg.type !== 'loading' && (
            <Alerta tipo={materialMsg.type === 'success' ? 'exito' : 'error'}>{materialMsg.text}</Alerta>
          )}
            <button type="submit" disabled={!materialForm.nombre || materialMsg.type === 'loading'} className="btn btn-primary">
              Guardar material
            </button>
          </form>
        </section>

        <section className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold">Carreras</h2>
          <ul className="mt-4 space-y-1">
            {carreras.map((c: Carrera) => (
              <li key={c.id}>{c.nombre}{c.abreviatura && <span className="text-gray-600"> ({c.abreviatura})</span>}</li>
            ))}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); handleCarreraSubmit(); }} className="mt-6 space-y-5 border-t border-gray-200 pt-6">
            <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
              <div>
                <label htmlFor="car-nombre" className="field-label">Carrera nueva</label>
                <input
                  id="car-nombre"
                  type="text"
                  value={carreraForm.nombre}
                  onChange={(e) => setCarreraForm({ ...carreraForm, nombre: e.target.value })}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="car-abreviatura" className="field-label">Abreviatura</label>
                <input
                  id="car-abreviatura"
                  type="text"
                  value={carreraForm.abreviatura}
                  onChange={(e) => setCarreraForm({ ...carreraForm, abreviatura: e.target.value.toUpperCase() })}
                  className="field"
                />
              </div>
            </div>
          {carreraMsg.text && carreraMsg.type !== 'loading' && (
            <Alerta tipo={carreraMsg.type === 'success' ? 'exito' : 'error'}>{carreraMsg.text}</Alerta>
          )}
            <button
              type="submit"
              disabled={!carreraForm.nombre || !carreraForm.abreviatura || carreraMsg.type === 'loading'}
              className="btn btn-primary"
            >
              Guardar carrera
            </button>
          </form>
        </section>
      </div>

      <section className="card p-6 md:p-8">
        <h2 className="text-2xl font-bold">Avisar a todos</h2>
        <p className="mt-1 text-gray-600">La notificación le llega a cada cuenta de Green Core.</p>
        <form onSubmit={(e) => { e.preventDefault(); handleNotificationSubmit(); }} className="mt-6 space-y-5">
          <div className="grid gap-5 md:grid-cols-[2fr_1fr_1fr]">
            <div>
              <label htmlFor="not-titulo" className="field-label">Título</label>
              <input
                id="not-titulo"
                type="text"
                value={notificationForm.titulo}
                onChange={(e) => setNotificationForm({ ...notificationForm, titulo: e.target.value })}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="not-tipo" className="field-label">Tipo</label>
              <select
                id="not-tipo"
                value={notificationForm.tipo}
                onChange={(e) => setNotificationForm({ ...notificationForm, tipo: e.target.value })}
                className="field"
              >
                <option value="INFO">Información</option>
                <option value="SUCCESS">Éxito</option>
                <option value="WARNING">Advertencia</option>
                <option value="SYSTEM">Sistema</option>
              </select>
            </div>
            <div>
              <label htmlFor="not-enlace" className="field-label">Enlace (opcional)</label>
              <input
                id="not-enlace"
                type="text"
                placeholder="/dashboard/rankings"
                value={notificationForm.enlace}
                onChange={(e) => setNotificationForm({ ...notificationForm, enlace: e.target.value })}
                className="field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="not-mensaje" className="field-label">Mensaje</label>
            <textarea
              id="not-mensaje"
              rows={3}
              value={notificationForm.mensaje}
              onChange={(e) => setNotificationForm({ ...notificationForm, mensaje: e.target.value })}
              className="field resize-y"
            />
          </div>
          {notificationMsg.text && notificationMsg.type !== 'loading' && (
            <Alerta tipo={notificationMsg.type === 'success' ? 'exito' : 'error'}>{notificationMsg.text}</Alerta>
          )}
          <button
            type="submit"
            disabled={!notificationForm.titulo || !notificationForm.mensaje || notificationMsg.type === 'loading'}
            className="btn btn-primary"
          >
            {notificationMsg.type === 'loading' ? 'Enviando…' : 'Enviar a todos'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Administracion;
