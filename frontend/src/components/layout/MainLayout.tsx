import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Dialog from "../common/Dialog";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const primeraCarga = useRef(true);

  // Al cambiar de pantalla: volver arriba y llevar el foco al contenido, para
  // que teclado y lectores de pantalla no se queden en el enlace anterior.
  useEffect(() => {
    if (primeraCarga.current) {
      primeraCarga.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="sticky top-0 hidden h-dvh lg:block">
        <Sidebar />
      </div>

      <Dialog open={sidebarOpen} onClose={() => setSidebarOpen(false)} variant="drawer" label="Menú">
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </Dialog>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main ref={mainRef} tabIndex={-1} className={`flex-1 p-4 pb-16 outline-none! md:p-8 ${pathname === "/dashboard" ? "trazo bg-white" : ""}`}>
          <div key={pathname} className="page-enter mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
