import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * Campo con etiqueta y error asociados. En los de tipo "password" agrega el
 * botón para mostrar u ocultar lo escrito.
 */
export const Input = ({ label, error, type = "text", className = "", ...props }: InputProps) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const esPassword = type === "password";

  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={esPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`field ${esPassword ? "pr-12" : ""} ${error ? "border-red-600" : ""}`}
          {...props}
        />
        {esPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-gray-500 hover:text-gray-900"
          >
            {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
};
