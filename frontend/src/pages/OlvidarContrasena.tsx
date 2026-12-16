import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import Alerta from "../components/common/Alerta";
import AuthLayout from "../components/layout/AuthLayout";

export default function OlvidarContrasena() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    try {
      await api.post("password_reset/", { email });
      setStatus("success");
    } catch (error: any) {
      console.error("Error en recuperar contrasena:", error);
      setStatus("error");
      setErrorMessage(
        (error.response?.status === 429 && "Ya enviamos varios correos a esta cuenta. Revisa tu bandeja (y spam) o intenta más tarde.") ||
        error.response?.data?.detail ||
        error.response?.data?.email?.[0] || 
        "Hubo un problema al enviar el correo. Por favor, intenta de nuevo."
      );
    }
  };

  return (
    <AuthLayout
      titulo="Recupera tu acceso"
      descripcion="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva."
      pie={
        <Link to="/login" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
          Volver a iniciar sesión
        </Link>
      }
    >
      {status === "success" ? (
        <Alerta tipo="exito">
          <p>
            Si <strong>{email}</strong> está registrado, el enlace ya va en camino.
          </p>
          <p className="mt-1 font-normal">Revisa tu bandeja de entrada y la carpeta de spam.</p>
        </Alerta>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {status === "error" && <Alerta>{errorMessage}</Alerta>}

          <Input
            label="Correo electrónico"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button className="w-full" disabled={status === "loading"}>
            {status === "loading" ? "Enviando…" : "Enviar enlace"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
