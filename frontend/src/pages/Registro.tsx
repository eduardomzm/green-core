import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerAlumno } from '../services/authService';
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import Alerta from "../components/common/Alerta";
import AuthLayout from "../components/layout/AuthLayout";
import { Modal } from '../components/common/Modal';
import { TERMINOS_CONTENT, PRIVACIDAD_CONTENT } from '../constants/legalContent';
import { parseBackendErrors } from '../utils/errorUtils';
import type { FieldErrors } from '../utils/errorUtils';
import { CheckCircle, AlertCircle } from 'lucide-react';




export const Registro = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    primer_apellido: '',
    segundo_apellido: '',
    matricula: '',
  });

  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});



  const [showTerminos, setShowTerminos] = useState(false);
  const [showPrivacidad, setShowPrivacidad] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [legalError, setLegalError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const pwd = formData.password;

  const reqLength = pwd.length >= 8;

  const reqNotNumeric = pwd.length > 0 && !/^\d+$/.test(pwd);

  const reqNotSimilar = pwd.length > 0 &&
    !(formData.username.length >= 3 && pwd.toLowerCase().includes(formData.username.toLowerCase())) &&
    !(formData.email.length >= 3 && pwd.toLowerCase().includes(formData.email.split('@')[0].toLowerCase()));

  const reqNotCommon = pwd.length > 0 && !['12345678', 'password', 'qwertyui', '123456789', 'admin123'].includes(pwd.toLowerCase());

  const getRuleColor = (isValid: boolean) => {
    if (pwd.length === 0) return "text-gray-600";
    return isValid ? "text-primary font-semibold" : "text-red-700";
  };

  const getRuleIcon = (isValid: boolean) => {
    if (pwd.length === 0) return "○";
    return isValid ? "✓" : "✕";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (pwd !== confirmPassword) {
      setErrors({ confirmPassword: ["Las contraseñas no coinciden. Por favor, verifícalas."] });
      return;
    }

    if (!aceptaTerminos || !aceptaPrivacidad) {
      setLegalError(true);
      return;
    }
    setLegalError(false);



    if (!reqLength || !reqNotNumeric || !reqNotSimilar || !reqNotCommon) {
      setErrors({ password: ["Por favor, asegúrate de que tu contraseña cumpla con todos los requisitos de seguridad."] });
      return;
    }

    // Validación de Matricula (5 números, 4 letras, 3 números)
    const matriculaRegex = /^\d{4,5}[A-Z]{4}\d{3}$/;
    if (!matriculaRegex.test(formData.matricula)) {
      setErrors({ matricula: ["Formato de matrícula inválido."] });
      return;
    }




    try {
      const response = await registerAlumno(formData);
      setSuccessMessage(response.mensaje || '¡Tu cuenta ha sido creada exitosamente! Ahora puedes iniciar sesión y comenzar a reciclar.');
      setShowSuccessModal(true);
    } catch (error: any) {
      const errorData = error.response?.data;
      const parsedErrors = parseBackendErrors(errorData);

      setErrors(parsedErrors);
      console.error("Error completo:", error);
    }


  };

  return (
    <AuthLayout
      titulo="Crea tu cuenta"
      descripcion="Con tu matrícula empiezas a sumar piezas para tu grupo y tu carrera."
      pie={
        <p>
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
            Inicia sesión
          </Link>
        </p>
      }
    >
        <form onSubmit={handleSubmit} className="space-y-5">
          {errors.non_field_errors && (
            <Alerta>
              <ul className="space-y-1">
                {errors.non_field_errors.map((err, index) => (
                  <li key={index}>{err}</li>
                ))}
              </ul>
            </Alerta>
          )}

          <Input label="Nombre de usuario" name="username" value={formData.username} onChange={handleChange} error={errors.username?.[0]} autoComplete="username" autoCapitalize="none" spellCheck={false} required />

          <Input label="Nombre(s)" name="first_name" value={formData.first_name} onChange={handleChange} error={errors.first_name?.[0]} autoComplete="given-name" required />

          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Primer apellido" name="primer_apellido" value={formData.primer_apellido} onChange={handleChange} error={errors.primer_apellido?.[0]} autoComplete="family-name" required />
            <Input label="Segundo apellido" name="segundo_apellido" value={formData.segundo_apellido} onChange={handleChange} error={errors.segundo_apellido?.[0]}  required />
            <Input label="Matrícula" name="matricula" value={formData.matricula} onChange={handleChange} error={errors.matricula?.[0]} maxLength={12} required />
            <Input label="Correo electrónico" type="email" name="email" value={formData.email} onChange={handleChange} error={errors.email?.[0]} autoComplete="email" required />
            <Input label="Contraseña" type="password" name="password" value={formData.password} onChange={handleChange} error={errors.password?.[0]} autoComplete="new-password" required />
            <Input
              label="Repetir contraseña"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword?.[0] ?? (confirmPassword.length > 0 && pwd !== confirmPassword ? "Las contraseñas no coinciden." : undefined)}
              required
            />
          </div>

          {/* Lista de Requisitos de Django (Feedback Visual) */}
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="mb-2 text-sm font-semibold">Tu contraseña:</p>
            <ul className="space-y-1.5 text-sm">
              <li className={`transition-colors ${getRuleColor(reqLength)}`}>
                <span className="inline-block w-4">{getRuleIcon(reqLength)}</span> Tiene al menos 8 caracteres.
              </li>
              <li className={`transition-colors ${getRuleColor(reqNotNumeric)}`}>
                <span className="inline-block w-4">{getRuleIcon(reqNotNumeric)}</span> No es solo números.
              </li>
              <li className={`transition-colors ${getRuleColor(reqNotSimilar)}`}>
                <span className="inline-block w-4">{getRuleIcon(reqNotSimilar)}</span> No se parece a tu usuario o correo.
              </li>
              <li className={`transition-colors ${getRuleColor(reqNotCommon)}`}>
                <span className="inline-block w-4">{getRuleIcon(reqNotCommon)}</span> No es una contraseña común.
              </li>
            </ul>
          </div>

          {/* CASILLAS LEGALES (OBLIGATORIAS) */}
          <div className={`space-y-3 rounded-xl border p-4 ${legalError ? "border-red-600 bg-red-50" : "border-gray-200"}`}>

            {legalError && (
              <p role="alert" className="flex items-center gap-2 text-sm font-medium text-red-800">
                <AlertCircle className="size-4" /> Acepta los dos documentos para continuar.
              </p>
            )}

            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="flex items-center mt-0.5 h-5">
                <input
                  type="checkbox"
                  checked={aceptaTerminos}
                  onChange={(e) => {
                    setAceptaTerminos(e.target.checked);
                    if (e.target.checked && aceptaPrivacidad) setLegalError(false);
                  }}
                  className="size-5"
                />
              </div>
              <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">
                He leído y acepto los <button type="button" onClick={() => setShowTerminos(true)} className="text-primary font-bold underline underline-offset-4">Términos y Condiciones de Uso</button>, deslindando al sistema de responsabilidad por mal uso.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="flex items-center mt-0.5 h-5">
                <input
                  type="checkbox"
                  checked={aceptaPrivacidad}
                  onChange={(e) => {
                    setAceptaPrivacidad(e.target.checked);
                    if (aceptaTerminos && e.target.checked) setLegalError(false);
                  }}
                  className="size-5"
                />
              </div>
              <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors">
                He leído y acepto la <button type="button" onClick={() => setShowPrivacidad(true)} className="text-primary font-bold underline underline-offset-4">Política de Privacidad</button> respecto al tratamiento de mi matrícula y datos personales.
              </span>
            </label>
          </div>

          <Button className="w-full">Crear cuenta</Button>
        </form>

      {/* MODALES LEGALES */}
      <Modal
        isOpen={showTerminos}
        onClose={() => setShowTerminos(false)}
        title="Términos y Condiciones de Uso"
      >
        {TERMINOS_CONTENT}
      </Modal>

      <Modal
        isOpen={showPrivacidad}
        onClose={() => setShowPrivacidad(false)}
        title="Política de Privacidad"
      >
        {PRIVACIDAD_CONTENT}
      </Modal>

      <Modal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          navigate('/login');
        }}
        title="¡Te damos la bienvenida!"
      >
        <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-primary mb-2">
            <CheckCircle className="w-12 h-12" />
          </div>
          <p className="text-gray-600 text-lg font-medium px-4">{successMessage}</p>
          <button
            onClick={() => {
              setShowSuccessModal(false);
              navigate('/login');
            }}
            className="btn btn-primary w-full"
          >
            Iniciar sesión
          </button>
        </div>
      </Modal>

    </AuthLayout>
  );
};