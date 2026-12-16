import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import Alerta from "../components/common/Alerta";
import AuthLayout from "../components/layout/AuthLayout";

export default function RestablecerContrasena() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); 
  
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    setStatus("loading");
    try {
      
      await api.post("password_reset/confirm/", { token, password });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (!token) {
    return (
      <AuthLayout titulo="Este enlace ya no sirve" descripcion="Puede haber expirado o estar incompleto. Pide uno nuevo con tu correo.">
        <Link to="/olvide-mi-contrasena" className="btn btn-primary">Pedir otro enlace</Link>
      </AuthLayout>
    );
  }

  if (status === "success") {
    return (
      <AuthLayout titulo="Contraseña actualizada" descripcion="Ya puedes entrar con tu contraseña nueva.">
        <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout titulo="Crea una contraseña nueva" descripcion="Usa al menos 8 caracteres.">
      <form onSubmit={handleSubmit} className="space-y-5">
        {status === "error" && (
          <Alerta>No se pudo guardar la contraseña. Es posible que el enlace haya expirado.</Alerta>
        )}

        <Input
          label="Contraseña nueva"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button className="w-full" disabled={status === "loading"}>
          {status === "loading" ? "Guardando…" : "Guardar contraseña"}
        </Button>
      </form>
    </AuthLayout>
  );
}
