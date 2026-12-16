import { useEffect, useState } from "react";
import { getDashboard } from "../services/dashboardService";
import { getMe } from "../services/userService";
import type { DashboardResponse } from "../types/dashboard.types";
import type { MeResponse } from "../types/user.types";
import { getMetasSistema, type MetaSistema } from "../services/reciclajeService";
import Alerta from "../components/common/Alerta";
import Material from "../components/common/Material";
import Progreso from "../components/common/Progreso";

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
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        Hola, {user.first_name || user.username}
      </h1>

      {user.role === "ADMIN" && <AdminDashboard data={data} />}
      {user.role === "OPERADOR" && <OperadorDashboard data={data} />}
      {user.role === "ALUMNO" && <AlumnoDashboard data={data} user={user} />}
      {user.role === "TUTOR" && <TutorDashboard data={data} />}

      {metas.length > 0 && (
        <section aria-labelledby="metas-globales">
          <h2 id="metas-globales" className="text-2xl font-bold">Metas de toda la universidad</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metas.map((m) => (
              <li key={m.id} className="card flex flex-col p-5">
                <h3 className="text-lg font-bold">{m.nombre}</h3>
                <Material nombre={m.material_nombre} className="mt-1 mb-5 text-gray-600" />
                <div className="mt-auto">
                  <Progreso valor={m.porcentaje} label={`Avance de ${m.nombre}`} />
                  <p className="mt-2 flex justify-between text-gray-600 tabular-nums">
                    <span>{m.actual.toLocaleString("es-MX")} de {m.cantidad_meta.toLocaleString("es-MX")}</span>
                    <span className="font-semibold text-gray-900">{m.porcentaje}%</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
