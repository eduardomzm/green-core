import { createContext } from "react";
import type { AuthContextType } from "../types/auth.types";

// Separado de AuthContext.tsx para que ese archivo solo exporte componentes
// (requisito del fast refresh de Vite).
export const AuthContext = createContext<AuthContextType | undefined>(undefined);
