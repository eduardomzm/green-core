import { useEffect, useState } from "react";
import { getDashboard } from "../services/dashboardService";
import { getMe } from "../services/userService";
import type { DashboardResponse } from "../types/dashboard.types";
import type { MeResponse } from "../types/user.types";
import { getMetasSistema, type MetaSistema } from "../services/reciclajeService";
import Alerta from "../components/common/Alerta";
import Material from "../components/common/Material";
import PiezaMeta from "../components/dashboard/PiezaMeta";

import AdminDashboard from "../components/dashboard/AdminDashboard";
import OperadorDashboard from "../components/dashboard/OperadorDashboard";
import AlumnoDashboard from "../components/dashboard/AlumnoDashboard";
import TutorDashboard from "../components/dashboard/TutorDashboard";

const Dashboard = () => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [user, setUser] = useState<MeResponse | null>(null);
  const [metas, setMetas] = useState<MetaSistema[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardData, userData, metasData] = await Promise.all([
          getDashboard(),
          getMe(),
          getMetasSistema()
        ]);

        setData(dashboardData);
        setUser(userData);
        setMetas(metasData.filter((m: MetaSistema) => m.activa));
      } catch {
        console.error("Error loading dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando tu panel…</p>;
  }

  if (!data || !user) {
    return <Alerta>No pudimos cargar tu información. Recarga la página para intentarlo de nuevo.</Alerta>;
  }

  return (
    <div className="space-y-12 md:px-4">
      <h1 className="sr-only text-3xl tracking-tight lg:not-sr-only lg:mb-8">Inicio</h1>

      {user.role === "ADMIN" && <AdminDashboard data={data} />}
      {user.role === "OPERADOR" && <OperadorDashboard data={data} />}
      {user.role === "ALUMNO" && <AlumnoDashboard data={data} user={user} />}
      {user.role === "TUTOR" && <TutorDashboard data={data} />}

      {metas.length > 0 && (
        <section aria-labelledby="metas-globales">
          <h2 id="metas-globales" className="text-xl">Metas de toda la universidad</h2>
          <ul className="mt-4 grid gap-x-16 border-t border-gray-200 lg:grid-cols-2">
            {metas.map((m) => (
              <li key={m.id} className="flex items-center gap-5 border-b border-gray-200 py-5">
                <PiezaMeta porcentaje={m.porcentaje} material={m.material_nombre} label={`Avance de ${m.nombre}`} className="h-20" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{m.nombre}</h3>
                  <Material nombre={m.material_nombre} className="mt-1 text-gray-600" />
                </div>
                <p className="text-right tabular-nums">
                  <span className="block text-2xl font-medium">{Math.floor(m.porcentaje)}%</span>
                  <span className="block text-sm text-gray-600">
                    {m.actual.toLocaleString("es-MX")} de {m.cantidad_meta.toLocaleString("es-MX")}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
