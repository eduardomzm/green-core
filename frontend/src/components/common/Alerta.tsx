import type { ReactNode } from "react";
import { CheckCircle, AlertCircle } from "lucide-react";

/** Mensaje de resultado. Se anuncia a lectores de pantalla al aparecer. */
export default function Alerta({ tipo = "error", children }: { tipo?: "error" | "exito"; children: ReactNode }) {
  const Icono = tipo === "error" ? AlertCircle : CheckCircle;
  return (
    <div
      role={tipo === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-xl px-4 py-3 font-medium ${
        tipo === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"
      }`}
    >
      <Icono className="mt-0.5 size-5" aria-hidden="true" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}
