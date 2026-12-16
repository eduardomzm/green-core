import { useState, useEffect } from "react";
import Alerta from "../common/Alerta";
import MaterialColor from "../common/Material";
import { triggerConfettiBurst } from "../../utils/confetti";
import type { DashboardResponse } from "../../types/dashboard.types";

// Importamos los servicios necesarios (Asegúrate de que las rutas sean correctas)
import { getUsers, type User } from "../../services/userService";
import { getMateriales, createDeposito, type Material } from "../../services/reciclajeService";

interface Props {
  data: DashboardResponse;
}

const OperadorDashboard = ({ data }: Props) => {
  // Estados para cargar alumnos y materiales desde el backend
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [alumnos, setAlumnos] = useState<User[]>([]);
  const [loadingDatos, setLoadingDatos] = useState(true);

  // Estados idénticos a los de tu vista de Depósitos.tsx
  const [matriculaBusqueda, setMatriculaBusqueda] = useState("");
  const [alumnoEncontrado, setAlumnoEncontrado] = useState<User | null>(null);
  const [errorAlumno, setErrorAlumno] = useState("");
  const [depositoForm, setDepositoForm] = useState({ material_id: "", cantidad: "" });
  const [depositoMsg, setDepositoMsg] = useState({ text: "", type: "" }); 

  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingDatos(true);
        const [materialesData, usuariosData] = await Promise.all([
          getMateriales(),
          getUsers({ role: 'ALUMNO', page_size: 1000 })
        ]);
        
        setMateriales(materialesData);
        // Manejamos tanto si la respuesta es un array como si es un objeto paginado
        const usersArray = Array.isArray(usuariosData) ? usuariosData : (usuariosData.results || []);
        setAlumnos(usersArray.filter((u: User) => u.role === "ALUMNO"));
      } catch (error) {
        console.error("Error al cargar datos iniciales", error);
      } finally {
        setLoadingDatos(false);
      }
    };
    fetchData();
  }, []);

  // Lógica de búsqueda idéntica a Depositos.tsx
  const buscarAlumno = () => {
    setErrorAlumno("");
    setAlumnoEncontrado(null);
    setDepositoMsg({ text: "", type: "" });
    
    if (!matriculaBusqueda.trim()) return;

    const match = alumnos.find(a => a.matricula === matriculaBusqueda.trim());
    
    if (match) {
      setAlumnoEncontrado(match);
    } else {
      setErrorAlumno("No se encontró ningún alumno con esta matrícula.");
    }
  };

  // Lógica de envío idéntica a Depositos.tsx
  const handleDepositoSubmit = async () => {
    if (!alumnoEncontrado || !depositoForm.material_id || !depositoForm.cantidad) return;
    setDepositoMsg({ text: "Registrando...", type: "loading" });

    try {
      if (parseInt(depositoForm.cantidad) > 200) {
        setDepositoMsg({ text: "La cantidad no puede exceder las 200 piezas.", type: "error" });
        return;
      }

      await createDeposito({
        alumno: alumnoEncontrado.id,
        material: parseInt(depositoForm.material_id),
        cantidad: parseInt(depositoForm.cantidad) 
      });
      
      setDepositoMsg({ text: "¡Depósito registrado con éxito! ", type: "success" });
      triggerConfettiBurst();
      setDepositoForm({ material_id: "", cantidad: "" });
      setMatriculaBusqueda("");
      setAlumnoEncontrado(null);
      
      setTimeout(() => {
        setDepositoMsg({ text: "", type: "" });
        // Opcional: Aquí podrías forzar una recarga de la página para actualizar las estadísticas
        // window.location.reload(); 
      }, 3000);
    } catch {
      setDepositoMsg({ text: "Error al registrar el depósito.", type: "error" });
    }
  };

  if (loadingDatos) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando alumnos y materiales…</p>;
  }

  return (
    <div className="grid items-start gap-6 *:min-w-0 xl:grid-cols-[1.5fr_1fr]">
      <section className="card p-6 md:p-8">
        <h2 className="text-2xl font-bold">Nuevo depósito</h2>

        <form
          className="mt-6 space-y-6"
          onSubmit={(e) => { e.preventDefault(); handleDepositoSubmit(); }}
        >
          <div>
            <label htmlFor="dep-matricula" className="field-label">Matrícula del alumno</label>
            <div className="flex gap-3">
              <input
                id="dep-matricula"
                type="text"
                autoComplete="off"
                value={matriculaBusqueda}
                onChange={(e) => setMatriculaBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), buscarAlumno())}
                className="field"
              />
              <button type="button" onClick={buscarAlumno} className="btn btn-outline shrink-0">Buscar</button>
            </div>
            <div className="mt-3 empty:hidden">
              {alumnoEncontrado && (
                <Alerta tipo="exito">
                  {alumnoEncontrado.first_name} {alumnoEncontrado.primer_apellido} ({alumnoEncontrado.matricula})
                </Alerta>
              )}
              {errorAlumno && <Alerta>{errorAlumno}</Alerta>}
            </div>
          </div>

          <fieldset disabled={!alumnoEncontrado} className="grid gap-6 disabled:opacity-60 sm:grid-cols-2">
            <div>
              <label htmlFor="dep-material" className="field-label">Material</label>
              <select
                id="dep-material"
                value={depositoForm.material_id}
                onChange={(e) => setDepositoForm({ ...depositoForm, material_id: e.target.value })}
                className="field"
              >
                <option value="">Elige un material</option>
                {materiales.map(m => <option key={m.id} value={m.id}>{m.nombre} ({m.unidad})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="dep-cantidad" className="field-label">Cantidad (máximo 200)</label>
              <input
                id="dep-cantidad"
                type="number"
                inputMode="numeric"
                min="1"
                max="200"
                value={depositoForm.cantidad}
                onChange={(e) => setDepositoForm({ ...depositoForm, cantidad: e.target.value })}
                className="field"
              />
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={!alumnoEncontrado || !depositoForm.material_id || !depositoForm.cantidad || depositoMsg.type === 'loading'}
            className="btn btn-primary w-full text-lg"
          >
            {depositoMsg.type === 'loading' ? "Registrando…" : "Registrar depósito"}
          </button>

          {depositoMsg.text && depositoMsg.type !== 'loading' && (
            <Alerta tipo={depositoMsg.type === 'success' ? "exito" : "error"}>{depositoMsg.text}</Alerta>
          )}
        </form>
      </section>

      <div className="space-y-6">
        <dl className="grid grid-cols-2 rounded-3xl bg-forest p-6 text-white">
          <div className="flex flex-col-reverse justify-end">
            <dt className="text-white/85">depósitos registrados por ti</dt>
            <dd className="font-display text-5xl font-bold tracking-tight">{data.estadisticas.total_depositos.toLocaleString("es-MX")}</dd>
          </div>
          <div className="flex flex-col-reverse justify-end pl-4">
            <dt className="text-white/85">piezas recibidas</dt>
            <dd className="font-display text-5xl font-bold tracking-tight">{data.estadisticas.total_piezas.toLocaleString("es-MX")}</dd>
          </div>
        </dl>

        <section className="card overflow-hidden">
          <h2 className="px-6 pt-5 pb-3 text-xl font-bold">Últimos registros</h2>
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr><th>Material</th><th>Fecha</th><th className="num">Piezas</th></tr>
              </thead>
              <tbody>
                {data.ultimos_depositos?.slice(0, 8).map((deposito) => (
                  <tr key={deposito.id}>
                    <td className="whitespace-nowrap"><MaterialColor nombre={deposito.material} /></td>
                    <td className="whitespace-nowrap text-gray-600">
                      {new Date(deposito.fecha).toLocaleDateString('es-MX', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="num font-semibold">{deposito.cantidad}</td>
                  </tr>
                ))}
                {!data.ultimos_depositos?.length && (
                  <tr><td colSpan={3} className="text-center text-gray-600">Aún no registras depósitos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default OperadorDashboard;
