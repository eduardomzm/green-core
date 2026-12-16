import { useState, useEffect } from "react";
import Alerta from "../components/common/Alerta";
import { getUsers, getCarreras, type User, type Carrera } from "../services/userService";
import { getGrupos, createGrupo, type Grupo } from "../services/reciclajeService";

export default function GruposCarreras() {
  // Datos
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [tutores, setTutores] = useState<User[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);

  // Formularios y Mensajes

  const [grupoForm, setGrupoForm] = useState({ nombre: "", carrera_id: "", tutor_id: "" });
  const [grupoMsg, setGrupoMsg] = useState({ text: "", type: "" });

  // Cargar información al abrir la pantalla
  const fetchData = async () => {
    try {
      setLoading(true);
      const [carrerasData, usuariosData, gruposData] = await Promise.all([
        getCarreras(),
        getUsers(),
        getGrupos()
      ]);
      setCarreras(carrerasData);
      setTutores(usuariosData.filter((u: User) => u.role === "TUTOR"));
      setGrupos(gruposData);
    } catch (error) {
      console.error("Error cargando datos", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);


  // Función para crear Grupo
  const handleGrupoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grupoForm.nombre || !grupoForm.carrera_id || !grupoForm.tutor_id) return;
    setGrupoMsg({ text: "Creando grupo...", type: "loading" });

    try {
      await createGrupo({
        nombre: grupoForm.nombre,
        carrera: parseInt(grupoForm.carrera_id),
        tutor: parseInt(grupoForm.tutor_id),
        activo: true
      });
      setGrupoMsg({ text: "¡Grupo creado! El código se generó automáticamente.", type: "success" });
      setGrupoForm({ nombre: "", carrera_id: "", tutor_id: "" });
      fetchData(); // Recargar la lista
      setTimeout(() => setGrupoMsg({ text: "", type: "" }), 3000);
    } catch {
      setGrupoMsg({ text: "Error. Verifica que el tutor no tenga ya un grupo asignado.", type: "error" });
    }
  };

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando grupos…</p>;
  }

  return (
    <div className="grid items-start gap-6 *:min-w-0 xl:grid-cols-[1.6fr_1fr]">
      <section className="card overflow-hidden">
        <h1 className="px-6 pt-5 pb-3 text-2xl font-bold">Grupos ({grupos.length})</h1>
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr><th>Grupo</th><th>Carrera</th><th>Tutor</th></tr>
            </thead>
            <tbody>
              {grupos.map(g => (
                <tr key={g.id}>
                  <td className="font-semibold whitespace-nowrap">{g.nombre}</td>
                  <td>{g.carrera_nombre || 'Sin carrera'}</td>
                  <td>{g.tutor_nombre || 'Sin asignar'}</td>
                </tr>
              ))}
              {grupos.length === 0 && (
                <tr><td colSpan={3} className="text-center text-gray-600">Todavía no hay grupos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-bold">Crear grupo</h2>
        <p className="mt-1 text-gray-600">El código de invitación se genera solo.</p>
        <form onSubmit={handleGrupoSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="grupo-nombre" className="field-label">Nombre</label>
            <input
              id="grupo-nombre"
              type="text"
              required
              value={grupoForm.nombre}
              onChange={(e) => setGrupoForm({ ...grupoForm, nombre: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="grupo-carrera" className="field-label">Carrera</label>
            <select
              id="grupo-carrera"
              required
              value={grupoForm.carrera_id}
              onChange={(e) => setGrupoForm({ ...grupoForm, carrera_id: e.target.value })}
              className="field"
            >
              <option value="">Elige una carrera</option>
              {carreras.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="grupo-tutor" className="field-label">Tutor</label>
            <select
              id="grupo-tutor"
              required
              value={grupoForm.tutor_id}
              onChange={(e) => setGrupoForm({ ...grupoForm, tutor_id: e.target.value })}
              className="field"
            >
              <option value="">Elige un tutor</option>
              {tutores.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.primer_apellido}</option>)}
            </select>
          </div>
          {grupoMsg.text && grupoMsg.type !== 'loading' && (
            <Alerta tipo={grupoMsg.type === 'success' ? 'exito' : 'error'}>{grupoMsg.text}</Alerta>
          )}
          <button
            type="submit"
            disabled={!grupoForm.nombre || !grupoForm.carrera_id || !grupoForm.tutor_id || grupoMsg.type === 'loading'}
            className="btn btn-primary w-full"
          >
            {grupoMsg.type === 'loading' ? 'Creando…' : 'Crear grupo'}
          </button>
        </form>
      </section>
    </div>
  );
}
