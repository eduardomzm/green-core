import { useState, useEffect, useCallback } from "react";
import { getMateriales, getMisDepositos, type Material } from "../services/reciclajeService";
import MaterialColor from "../components/common/Material";
import Paginacion from "../components/common/Paginacion";

export default function Historial() {
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Estados para el historial y filtros
  const [depositosData, setDepositosData] = useState<any>(null);
  const [loadingTable, setLoadingTable] = useState(false);
  const [page, setPage] = useState(1);
  
  const [filters, setFilters] = useState({
    fecha: "",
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
      
      const data = await getMisDepositos(params);
      setDepositosData(data);
    } catch (error) {
      console.error("Error al cargar mis depósitos", error);
    } finally {
      setLoadingTable(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoadingInitial(true);
        const materialesData = await getMateriales();
        setMateriales(materialesData.filter((m: Material) => m.activo));
        await fetchHistory();
      } catch (error) {
        console.error("Error al cargar datos iniciales", error);
      } finally {
        setLoadingInitial(false);
      }
    };
    fetchInitialData();
  }, []);

  // Refetch cuando cambian los filtros o la página
  useEffect(() => {
    if (!loadingInitial) {
      fetchHistory();
    }
  }, [page, filters, fetchHistory, loadingInitial]);

  const clearFilters = () => {
    setFilters({
      fecha: "",
      material: ""
    });
    setPage(1);
  };

  if (loadingInitial) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando tus depósitos…</p>;
  }

  const hayFiltros = Object.values(filters).some(Boolean);

  return (
    <section className="card overflow-hidden">
      <div className="px-6 pt-5 pb-3">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Todo lo que has entregado</h1>
          {hayFiltros && <button type="button" onClick={clearFilters} className="btn btn-outline">Quitar filtros</button>}
        </div>
        <div className="mt-4 grid max-w-2xl gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="h-fecha" className="field-label">Fecha</label>
            <input
              id="h-fecha"
              type="date"
              value={filters.fecha}
              onChange={(e) => { setFilters({ ...filters, fecha: e.target.value }); setPage(1); }}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="h-material" className="field-label">Material</label>
            <select
              id="h-material"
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
            <tr><th>Material</th><th>Fecha</th><th>Registró</th><th className="num">Piezas</th></tr>
          </thead>
          <tbody>
            {depositosData?.results?.map((d: any) => (
              <tr key={d.id}>
                <td><MaterialColor nombre={d.material_nombre} /></td>
                <td className="whitespace-nowrap text-gray-600">{new Date(d.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="text-gray-600">{d.operador}</td>
                <td className="num font-semibold">{d.cantidad}</td>
              </tr>
            ))}
            {!depositosData?.results?.length && (
              <tr>
                <td colSpan={4} className="py-12 text-center text-gray-600">
                  {loadingTable
                    ? 'Cargando…'
                    : hayFiltros
                      ? 'Ningún depósito coincide con los filtros.'
                      : 'Aún no tienes depósitos. Lleva tus piezas a un operador para empezar.'}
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
  );
}
