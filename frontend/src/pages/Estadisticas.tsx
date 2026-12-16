import { useState, useEffect } from "react";
import { FileText, FileSpreadsheet } from "lucide-react";
import Alerta from "../components/common/Alerta";
import Opciones from "../components/common/Opciones";
import { 
  type RankingsResponse, 
  getRankingHistorial
} from "../services/reciclajeService";
import { useAuth } from "../hooks/useAuth";
import { 
  buscarAlumnos, 
  getCarreras, 
  getGrupos, 
  type Carrera, 
  type Grupo 
} from "../services/userService";

type ReportType = "mensual" | "alumno" | "grupo" | "historial";

export default function Estadisticas() {
  const { user } = useAuth();
  const [data, setData] = useState<RankingsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [reportType, setReportType] = useState<ReportType>("mensual");

  // Filtros Mensual
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Filtros Alumno
  const [matriculaSearch, setMatriculaSearch] = useState("");
  const [selectedAlumno, setSelectedAlumno] = useState<any>(null);
  const [searchingAlumno, setSearchingAlumno] = useState(false);

  // Filtros Grupo
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [selectedCarrera, setSelectedCarrera] = useState<string>("");
  const [selectedGrupo, setSelectedGrupo] = useState<string>("");
  const [searchError, setSearchError] = useState<string | null>(null);


  useEffect(() => {
    if (reportType === "mensual") {
      fetchMonthlyData();
    }
  }, [selectedMonth, reportType]);

  useEffect(() => {
    if (reportType === "grupo") {
      getCarreras().then(setCarreras);
    }
  }, [reportType]);

  useEffect(() => {
    if (selectedCarrera) {
      getGrupos().then(allGrupos => {
        setGrupos(allGrupos.filter(g => g.carrera === parseInt(selectedCarrera)));
      });
    }
  }, [selectedCarrera]);

  const fetchMonthlyData = async () => {
    setLoading(true);
    try {
      const [year, month] = selectedMonth.split('-').map(Number);
      const res = await getRankingHistorial(month, year);
      setData(res);
    } catch (error) {
      console.error("Error cargando estadísticas", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchAlumno = async () => {
    if (!matriculaSearch.trim()) return;
    setSearchingAlumno(true);
    setSearchError(null);
    try {
      const results = await buscarAlumnos(matriculaSearch);
      if (results && results.length > 0) {
        setSelectedAlumno(results[0]);
      } else {
        setSearchError("No se encontró ningún alumno con esa matrícula o nombre.");
        setSelectedAlumno(null);
      }

    } catch (e) {
      console.error(e);
    } finally {
      setSearchingAlumno(false);
    }
  };

  const generatePDF = async () => {
    setGenerating(true);
    try {
      // Se cargan al exportar para no inflar el bundle inicial.
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      
      let reportTitle = "Reporte de Reciclaje";
      let subtitle = "";
      let reportData = data;

      // Logic to fetch specialized data if not "mensual"
      if (reportType === "alumno" && selectedAlumno) {
        reportTitle = `Reporte Individual: ${selectedAlumno.first_name} ${selectedAlumno.primer_apellido}`;
        subtitle = `Matrícula: ${matriculaSearch}`;
        const resFiltered = await (await import("../services/api")).default.get('rankings/', { 
          params: { timeframe: 'historial', alumno: selectedAlumno.id } 
        });
        reportData = resFiltered.data;
      } else if (reportType === "grupo" && selectedGrupo) {
        const grupo = grupos.find(g => g.id === parseInt(selectedGrupo));
        reportTitle = `Reporte de Grupo: ${grupo?.nombre}`;
        subtitle = `Carrera: ${carreras.find(c => c.id === parseInt(selectedCarrera))?.nombre}`;
        const resFiltered = await (await import("../services/api")).default.get('rankings/', { 
          params: { timeframe: 'historial', grupo: selectedGrupo } 
        });
        reportData = resFiltered.data;
      } else if (reportType === "historial") {
          reportTitle = "Historial Completo de Depósitos";
          const res = await getRankingHistorial(0, 0); 
          reportData = res;
      }

      if (!reportData) return;

      // -- MINIMALIST HEADER --
      doc.setTextColor(17, 24, 39);
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("Green Core", 20, 25);
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(107, 114, 128);
      doc.text(reportTitle, 20, 32);
      if (subtitle) doc.text(subtitle, 20, 38);
      
      doc.setFontSize(9);
      doc.text(`Generado: ${new Date().toLocaleDateString()}`, pageWidth - 20, 25, { align: "right" });

      doc.setDrawColor(243, 244, 246);
      doc.setLineWidth(0.5);
      doc.line(20, 42, pageWidth - 20, 42);

      // -- SUMMARY DASHBOARD --
      let currentY = 52;
      doc.setFillColor(249, 250, 251);
      doc.roundedRect(20, currentY, 54, 28, 4, 4, 'F');
      doc.roundedRect(78, currentY, 54, 28, 4, 4, 'F');
      doc.roundedRect(136, currentY, 54, 28, 4, 4, 'F');

      const totalPiezas = reportData.top_alumnos.reduce((acc, item) => acc + item.total_piezas, 0);
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(75, 85, 99);
      doc.text("TOTAL PIEZAS", 26, currentY + 10);
      doc.setFontSize(16);
      doc.setTextColor(34, 197, 94);
      doc.text(totalPiezas.toLocaleString(), 26, currentY + 20);

      doc.setFontSize(8);
      doc.setTextColor(75, 85, 99);
      doc.text("ALUMNOS IMPACTADOS", 84, currentY + 10);
      doc.setFontSize(16);
      doc.setTextColor(17, 24, 39);
      doc.text((reportData.top_alumnos?.length || 0).toString(), 84, currentY + 20);

      doc.setFontSize(8);
      doc.setTextColor(75, 85, 99);
      doc.text("FECHA REPORTE", 142, currentY + 10);
      doc.setFontSize(14);
      doc.setTextColor(17, 24, 39);
      doc.text(new Date().toLocaleDateString(), 142, currentY + 20);

      currentY += 45;

      // RANKING TABLE
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("Desglose de Participación", 20, currentY);
      currentY += 6;

      const rows = (reportData.top_alumnos || []).map((a, index) => [
        `#${index + 1}`,
        a.alumno__alumnoperfil__matricula || "N/A",
        a.alumno__first_name || a.alumno__username,
        a.alumno__primer_apellido || "",
        `${a.total_piezas.toLocaleString()} pzs`
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Pos.', 'Matrícula', 'Nombre', 'Apellido', 'Total']],
        body: rows,
        theme: 'plain',
        headStyles: { fillColor: [249, 250, 251], textColor: [75, 85, 99], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 4, textColor: [55, 65, 81] },
        alternateRowStyles: { fillColor: [252, 253, 253] },
        margin: { left: 20, right: 20 }
      });

      // MATERIAL TABLE
      currentY = (doc as any).lastAutoTable.finalY + 15;
      if (currentY > 230) { doc.addPage(); currentY = 20; }

      doc.text("Desglose por Material", 20, currentY);
      currentY += 6;

      const mRows = (reportData.top_materiales || []).map(m => [m.material__nombre, `${m.total_piezas.toLocaleString()} pzs`]);
      autoTable(doc, {
        startY: currentY,
        head: [['Material', 'Total']],
        body: mRows,
        theme: 'plain',
        headStyles: { fillColor: [249, 250, 251], textColor: [75, 85, 99], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 4, textColor: [55, 65, 81] },
        margin: { left: 20, right: 20 }
      });

      doc.save(`Reporte_GreenCore_${reportType}.pdf`);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const generateExcel = async () => {
    setGenerating(true);
    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      
      // Similar logic to PDF for data fetching
      let reportData = data;
      if (reportType === "alumno" && selectedAlumno) {
          const resFiltered = await (await import("../services/api")).default.get('rankings/', { 
            params: { timeframe: 'historial', alumno: selectedAlumno.id } 
          });
          reportData = resFiltered.data;
      } else if (reportType === "grupo" && selectedGrupo) {
          const resFiltered = await (await import("../services/api")).default.get('rankings/', { 
            params: { timeframe: 'historial', grupo: selectedGrupo } 
          });
          reportData = resFiltered.data;
      } else if (reportType === "historial") {
          const res = await getRankingHistorial(0, 0);
          reportData = res;
      }

      if (!reportData) return;

      const alumnosData = (reportData.top_alumnos || []).map((a, index) => ({
        Posicion: index + 1,
        Matricula: a.alumno__alumnoperfil__matricula || "N/A",
        Nombre: a.alumno__first_name || a.alumno__username,
        Apellido: a.alumno__primer_apellido || "",
        Total_Piezas: a.total_piezas
      }));
      const alumnosWS = XLSX.utils.json_to_sheet(alumnosData);
      XLSX.utils.book_append_sheet(workbook, alumnosWS, "Ranking");

      const materialesData = (reportData.top_materiales || []).map((m) => ({
        Material: m.material__nombre || "N/A",
        Total_Piezas: m.total_piezas
      }));
      const materialesWS = XLSX.utils.json_to_sheet(materialesData);
      XLSX.utils.book_append_sheet(workbook, materialesWS, "Materiales");

      XLSX.writeFile(workbook, `Reporte_GreenCore_${reportType}.xlsx`);
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const sinSeleccion = (reportType === "alumno" && !selectedAlumno) || (reportType === "grupo" && !selectedGrupo);
  const esAdmin = user?.role === 'ADMIN';
  const opciones: { valor: ReportType; texto: string }[] = [
    { valor: "mensual", texto: "Por mes" },
    { valor: "alumno", texto: "Por alumno" },
    ...(esAdmin
      ? [
          { valor: "grupo" as const, texto: "Por grupo" },
          { valor: "historial" as const, texto: "Todo el historial" },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <Opciones label="Tipo de reporte" opciones={opciones} valor={reportType} onChange={setReportType} />

      <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-[1fr_1.6fr]">
        <section className="card p-6">
          <h1 className="text-2xl font-bold">Descargar reporte</h1>

          <div className="mt-5 space-y-5">
            {reportType === "mensual" && (
              <div>
                <label htmlFor="rep-mes" className="field-label">Mes</label>
                <input
                  id="rep-mes"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="field"
                />
              </div>
            )}

            {reportType === "alumno" && (
              <form onSubmit={(e) => { e.preventDefault(); handleSearchAlumno(); }}>
                <label htmlFor="rep-matricula" className="field-label">Matrícula o nombre del alumno</label>
                <div className="flex gap-3">
                  <input
                    id="rep-matricula"
                    type="text"
                    autoComplete="off"
                    value={matriculaSearch}
                    onChange={(e) => setMatriculaSearch(e.target.value)}
                    className="field"
                  />
                  <button type="submit" disabled={searchingAlumno} className="btn btn-outline shrink-0">
                    {searchingAlumno ? "Buscando…" : "Buscar"}
                  </button>
                </div>
                <div className="mt-3 empty:hidden">
                  {searchError && <Alerta>{searchError}</Alerta>}
                  {selectedAlumno && (
                    <Alerta tipo="exito">
                      {selectedAlumno.first_name} {selectedAlumno.primer_apellido}
                      {selectedAlumno.matricula ? ` (${selectedAlumno.matricula})` : ''}
                    </Alerta>
                  )}
                </div>
              </form>
            )}

            {reportType === "grupo" && (
              <>
                <div>
                  <label htmlFor="rep-carrera" className="field-label">Carrera</label>
                  <select id="rep-carrera" value={selectedCarrera} onChange={(e) => setSelectedCarrera(e.target.value)} className="field">
                    <option value="">Elige una carrera</option>
                    {carreras.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="rep-grupo" className="field-label">Grupo</label>
                  <select
                    id="rep-grupo"
                    value={selectedGrupo}
                    onChange={(e) => setSelectedGrupo(e.target.value)}
                    disabled={!selectedCarrera}
                    className="field disabled:opacity-60"
                  >
                    <option value="">Elige un grupo</option>
                    {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                  </select>
                </div>
              </>
            )}

            {reportType === "historial" && (
              <p className="text-gray-600">Incluye todos los depósitos registrados hasta hoy.</p>
            )}

            <div className="grid gap-3">
              <button type="button" onClick={generatePDF} disabled={generating || loading || sinSeleccion} className="btn btn-primary">
                <FileText className="size-5" aria-hidden="true" /> {generating ? "Preparando…" : "Descargar PDF"}
              </button>
              <button type="button" onClick={generateExcel} disabled={generating || loading || sinSeleccion} className="btn btn-outline">
                <FileSpreadsheet className="size-5" aria-hidden="true" /> {generating ? "Preparando…" : "Descargar Excel"}
              </button>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          {reportType === "mensual" ? (
            <>
              <div className="px-6 pt-5 pb-3">
                <h2 className="text-xl font-bold">Vista previa</h2>
                <p className="mt-1 text-gray-600" aria-live="polite">
                  {loading
                    ? "Cargando…"
                    : `${data?.top_alumnos?.length || 0} participantes, ${(data?.top_alumnos?.reduce((acc, i) => acc + i.total_piezas, 0) || 0).toLocaleString("es-MX")} piezas`}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="tabla">
                  <thead>
                    <tr><th>Lugar</th><th>Alumno</th><th className="num">Piezas</th></tr>
                  </thead>
                  <tbody>
                    {data?.top_alumnos?.slice(0, 5).map((al, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td className="font-semibold">{al.alumno__first_name} {al.alumno__primer_apellido}</td>
                        <td className="num font-semibold">{al.total_piezas}</td>
                      </tr>
                    ))}
                    {!loading && !data?.top_alumnos?.length && (
                      <tr><td colSpan={3} className="py-12 text-center text-gray-600">Nadie recicló en este mes.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-6">
              <h2 className="text-xl font-bold">Qué trae el reporte</h2>
              <p className="mt-2 max-w-[60ch] text-gray-600">
                El total de piezas, la lista de alumnos con su matrícula y lo que aportó cada quien, y el desglose por material.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
