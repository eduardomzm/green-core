import { useState, useEffect, useCallback } from "react";
import { getUsers, getCarreras, getGrupos, type User, type Carrera, type Grupo } from "../services/userService";
import { getMateriales, createDeposito, getDepositos, type Material, type Deposito, type PaginatedDepositos } from "../services/reciclajeService";
import Alerta from "../components/common/Alerta";
import MaterialColor from "../components/common/Material";
import Paginacion from "../components/common/Paginacion";

const Depositos = () => {
  // Estados para el formulario de registro
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [alumnos, setAlumnos] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [matriculaBusqueda, setMatriculaBusqueda] = useState("");
  const [alumnoEncontrado, setAlumnoEncontrado] = useState<User | null>(null);
  const [errorAlumno, setErrorAlumno] = useState("");
  const [depositoForm, setDepositoForm] = useState({ material_id: "", cantidad: "" });
  const [depositoMsg, setDepositoMsg] = useState({ text: "", type: "" }); 

  // Estados para el historial y filtros
  const [depositosData, setDepositosData] = useState<PaginatedDepositos | null>(null);
  const [loadingTable, setLoadingTable] = useState(false);
  const [page, setPage] = useState(1);
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  
  const [filters, setFilters] = useState({
    fecha: "",
    grupo: "",
    carrera: "",
    material: ""
  });

  const fetchHistory = useCallback(async () => {
    try {
      setLoadingTable(true);
      const params: any = {
        page,
        ...filters
      };
      // Eliminar filtros vacíos
      Object.keys(params).forEach(key => (params[key] === "" || params[key] === null) && delete params[key]);
      
      const data = await getDepositos(params);
      setDepositosData(data);
    } catch (error) {
      console.error("Error al cargar historial", error);
    } finally {
      setLoadingTable(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [materialesData, usuariosData, carrerasData, gruposData] = await Promise.all([
          getMateriales(),
          getUsers({ role: 'ALUMNO', page_size: 1000 }), // Intentar traer todos los alumnos para la búsqueda local
          getCarreras(),
          getGrupos()
        ]);
        
        setMateriales(materialesData);
        setAlumnos(usuariosData.results || usuariosData); // Manejar si viene paginado o no
        setCarreras(carrerasData);
        setGrupos(gruposData);
        
        await fetchHistory();
      } catch (error) {
        console.error("Error al cargar datos iniciales", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []); // Solución: Solo se ejecuta al montar para evitar que 'setLoading(true)' ocurra en cada filtro

  // Refetch cuando cambian los filtros o la página
  useEffect(() => {
    if (!loading) {
      fetchHistory();
    }
  }, [page, filters, fetchHistory, loading]);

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
      setDepositoForm({ material_id: "", cantidad: "" });
      setMatriculaBusqueda("");
      setAlumnoEncontrado(null);
      
      // Recargar historial
      fetchHistory();
      
      setTimeout(() => setDepositoMsg({ text: "", type: "" }), 3000);
    } catch {
      setDepositoMsg({ text: "Error al registrar el depósito.", type: "error" });
    }
  };

  const clearFilters = () => {
    setFilters({
      fecha: "",
      grupo: "",
      carrera: "",
      material: ""
    });
    setPage(1);
  };

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando depósitos…</p>;
  }

  const hayFiltros = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-6">
      <section className="card p-6 md:p-8">
        <h1 className="text-2xl font-bold">Registrar depósito</h1>
        <form
          className="mt-6 space-y-5"
          onSubmit={(e) => { e.preventDefault(); handleDepositoSubmit(); }}
        >
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end">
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
            </div>
            <div>
              <label htmlFor="dep-material" className="field-label">Material</label>
              <select
                id="dep-material"
                disabled={!alumnoEncontrado}
                value={depositoForm.material_id}
                onChange={(e) => setDepositoForm({ ...depositoForm, material_id: e.target.value })}
                className="field disabled:opacity-60"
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
                disabled={!alumnoEncontrado}
                value={depositoForm.cantidad}
                onChange={(e) => setDepositoForm({ ...depositoForm, cantidad: e.target.value })}
                className="field disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={!alumnoEncontrado || !depositoForm.material_id || !depositoForm.cantidad || depositoMsg.type === 'loading'}
              className="btn btn-primary"
            >
              {depositoMsg.type === 'loading' ? 'Registrando…' : 'Registrar'}
            </button>
          </div>

          {alumnoEncontrado && (
            <Alerta tipo="exito">
              {alumnoEncontrado.first_name} {alumnoEncontrado.primer_apellido} ({alumnoEncontrado.matricula})
            </Alerta>
          )}
          {errorAlumno && <Alerta>{errorAlumno}</Alerta>}
          {depositoMsg.text && depositoMsg.type !== 'loading' && (
            <Alerta tipo={depositoMsg.type === 'success' ? 'exito' : 'error'}>{depositoMsg.text}</Alerta>
          )}
        </form>
      </section>

      <section className="card overflow-hidden">
        <div className="px-6 pt-5 pb-3">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Todos los depósitos</h2>
            {hayFiltros && <button type="button" onClick={clearFilters} className="btn btn-outline">Quitar filtros</button>}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="f-fecha" className="field-label">Fecha</label>
              <input
                id="f-fecha"
                type="date"
                value={filters.fecha}
                onChange={(e) => { setFilters({ ...filters, fecha: e.target.value }); setPage(1); }}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="f-carrera" className="field-label">Carrera</label>
              <select
                id="f-carrera"
                value={filters.carrera}
                onChange={(e) => { setFilters({ ...filters, carrera: e.target.value, grupo: "" }); setPage(1); }}
                className="field"
              >
                <option value="">Todas</option>
                {carreras.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-grupo" className="field-label">Grupo</label>
              <select
                id="f-grupo"
                value={filters.grupo}
                onChange={(e) => { setFilters({ ...filters, grupo: e.target.value }); setPage(1); }}
                className="field"
              >
                <option value="">Todos</option>
                {grupos
                  .filter(g => filters.carrera === "" || g.carrera === parseInt(filters.carrera))
                  .map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-material" className="field-label">Material</label>
              <select
                id="f-material"
                value={filters.material}
                onChange={(e) => { setFilters({ ...filters, material: e.target.value }); setPage(1); }}
                className="field"
              >
                <option value="">Todos</option>
                {materiales.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className={`overflow-x-auto transition-opacity ${loadingTable ? 'opacity-50' : ''}`} aria-busy={loadingTable}>
          <table className="tabla">
            <thead>
              <tr><th>Alumno</th><th>Material</th><th>Fecha</th><th>Registró</th><th className="num">Piezas</th></tr>
            </thead>
            <tbody>
              {depositosData?.results?.map((d: Deposito) => (
                <tr key={d.id}>
                  <td className="leading-snug">
                    <span className="block font-semibold">{d.alumno_info?.nombre_completo || d.alumno_info?.username}</span>
                    <span className="block text-sm text-gray-600">@{d.alumno_info?.username}</span>
                  </td>
                  <td><MaterialColor nombre={d.material_nombre ?? ''} /></td>
                  <td className="whitespace-nowrap text-gray-600">{new Date(d.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="text-gray-600">{d.operador_info?.nombre_completo || d.operador_info?.username}</td>
                  <td className="num font-semibold">{d.cantidad}</td>
                </tr>
              ))}
              {!depositosData?.results?.length && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-600">
                    {loadingTable ? 'Cargando…' : hayFiltros ? 'Ningún depósito coincide con los filtros.' : 'Todavía no hay depósitos.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {depositosData && (
          <Paginacion page={page} total={depositosData.count} haySiguiente={!!depositosData.next} onChange={setPage} />
        )}
      </section>
    </div>
  );
};


export default Depositos;