import { useState } from "react";
import { isAxiosError } from "axios";
import { useNavigate, Link } from "react-router-dom"; 
import { loginRequest } from "../services/authService";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import Alerta from "../components/common/Alerta";
import AuthLayout from "../components/layout/AuthLayout";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = await loginRequest(username, password);
      await login(data.access, data.refresh); // guardar tokens en contexto
      navigate("/dashboard");
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        setError("Demasiados intentos. Espera un minuto antes de volver a intentarlo.");
      } else {
        setError("Credenciales incorrectas");
      }
    }
  };

  return (
    <AuthLayout
      titulo="Inicia sesión"
      descripcion="Consulta tus piezas, tu racha y tu lugar en el ranking."
      pie={
        <p>
          ¿Aún no tienes cuenta?{" "}
          <Link to="/registro" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
            Regístrate
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <Alerta>{error}</Alerta>}

        <Input
          label="Usuario o correo"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <Input
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button className="w-full">Iniciar sesión</Button>

        <p>
          <Link to="/olvide-mi-contrasena" className="font-medium text-gray-600 underline underline-offset-4 hover:text-gray-900">
            Olvidé mi contraseña
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
