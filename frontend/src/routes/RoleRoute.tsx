import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import type { User } from "../types/auth.types";

type Role = User["role"];

interface Props {
  roles: Role[];
  children: ReactNode;
  /**
   * A dónde mandar a un rol sin acceso, si tiene una página equivalente
   * (p. ej. el alumno que abre el enlace "Mi Grupo" del tutor). Por defecto, al inicio.
   */
  redirectByRole?: Partial<Record<Role, string>>;
}

/**
 * Protege una ruta del dashboard por rol. El backend es quien realmente autoriza;
 * esto evita que un usuario vea pantallas rotas de otro rol.
 */
const RoleRoute = ({ roles, children, redirectByRole }: Props) => {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return <div className="p-8 text-gray-400 animate-pulse font-medium">Cargando...</div>;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={redirectByRole?.[user.role] ?? "/dashboard"} replace />;
  }

  return <>{children}</>;
};

export default RoleRoute;
