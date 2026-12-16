const NOMBRES: Record<string, string> = {
  ADMIN: "Administrador",
  OPERADOR: "Operador",
  TUTOR: "Tutor",
  ALUMNO: "Alumno",
};

/** Nombre legible del rol que envía el backend. */
export const nombreRol = (role?: string | null) => (role ? NOMBRES[role] ?? role : "");
