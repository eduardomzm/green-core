import type { MaterialId } from "../components/common/Materiales";

/** Reconoce el material por su nombre. Los que agregue un administrador devuelven null. */
export const tipoMaterial = (nombre?: string | null): MaterialId | null => {
  const n = (nombre ?? "").toLowerCase();
  if (/pet|botella|pl[aá]stico/.test(n)) return "pet";
  if (/lata|aluminio|metal/.test(n)) return "lata";
  if (/cart[oó]n|papel/.test(n)) return "carton";
  return null;
};
