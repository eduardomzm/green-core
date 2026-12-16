import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";

interface PersonaProps {
  avatar?: string;
  nombre: ReactNode;
  detalle?: ReactNode;
  /** Ruta del perfil. Sin ella (ni onClick) es solo informativa. */
  to?: string;
  onClick?: () => void;
}

/** Renglón con avatar, nombre y un dato secundario. */
export default function Persona({ avatar, nombre, detalle, to, onClick }: PersonaProps) {
  const contenido = (
    <>
      <span className="size-11 shrink-0 overflow-hidden rounded-full bg-gray-100">
        <UserAvatar avatar={avatar} />
      </span>
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-semibold text-gray-900">{nombre}</span>
        {detalle && <span className="block text-sm text-gray-600">{detalle}</span>}
      </span>
    </>
  );
  const clase = "flex w-full items-center gap-3 rounded-xl p-2 text-left";

  if (to) return <Link to={to} onClick={onClick} className={`${clase} hover:bg-gray-100`}>{contenido}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={`${clase} hover:bg-gray-100`}>{contenido}</button>;
  return <div className={clase}>{contenido}</div>;
}
