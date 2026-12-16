import { useId, type ReactNode } from "react";
import { X } from "lucide-react";
import Dialog from "./Dialog";

interface ModalProps {
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Botones del pie. Por defecto, uno para cerrar. Con null no se dibuja. */
  pie?: ReactNode;
  /** Ancho máximo en rem */
  ancho?: number;
}

/** Ventana con título, contenido desplazable y acciones al pie. */
export const Modal = ({ isOpen = true, onClose, title, children, pie, ancho = 42 }: ModalProps) => {
  const titleId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      className={ancho >= 60 ? "[--dialog-width:60rem]" : ancho >= 42 ? "[--dialog-width:42rem]" : ancho >= 32 ? "[--dialog-width:32rem]" : "[--dialog-width:26rem]"}
    >
      <div className="flex max-h-[min(90dvh,100dvh-2rem)] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-6 py-3">
          <h1 id={titleId} className="text-xl font-bold">{title}</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-gray-700">{children}</div>
        {pie !== null && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 px-6 py-4">
            {pie ?? <button type="button" onClick={onClose} className="btn btn-outline">Entendido</button>}
          </div>
        )}
      </div>
    </Dialog>
  );
};
