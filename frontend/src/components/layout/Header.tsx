import { useState, useEffect, useRef } from "react";
import { LogOut, Bell, Menu, Info, AlertTriangle, CheckCircle, Settings, Award, Search, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getNotificaciones, marcarComoLeida, marcarTodasComoLeidas } from "../../services/notificationService";
import type { Notificacion } from "../../services/notificationService";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NAVIGATION } from "../../config/navigation";
import { buscarAlumnos } from "../../services/userService";
import UserAvatar from "../common/UserAvatar";

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notificaciones.filter(n => !n.leida).length;

  const fetchNotificaciones = async () => {
    try {
      const data = await getNotificaciones();
      setNotificaciones(data);
    } catch (e) {
      console.error("Error fetching notifications", e);
    }
  };

  useEffect(() => {
    fetchNotificaciones();
    const interval = setInterval(fetchNotificaciones, 60000); // 1 minute
    return () => clearInterval(interval);
  }, []);

  // Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const results = await buscarAlumnos(searchQuery);
          setSearchResults(results);
          setShowResults(true);
        } catch (error) {
          console.error("Search error:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarcarLeida = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await marcarComoLeida(id);
      setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: true } : n));
    } catch (e) {
      console.error("Error marking as read", e);
    }
  };

  const handleMarcarTodasLeidas = async () => {
    try {
      await marcarTodasComoLeidas();
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
      setShowDropdown(false);
    } catch (e) {
      console.error("Error marking all as read", e);
    }
  };

  const getIconForType = (tipo: string) => {
    switch (tipo) {
      case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-primary" />;
      case 'WARNING': return <AlertTriangle className="w-5 h-5 text-accent" />;
      case 'SYSTEM': return <Settings className="w-5 h-5 text-gray-500" />;
      case 'ACHIEVEMENT': return <Award className="w-5 h-5 text-accent" />;
      default: return <Info className="w-5 h-5 text-secondary" />;
    }
  };

  const handleResultClick = (username: string) => {
    navigate(`/dashboard/perfil/${username}`);
    setSearchQuery("");
    setShowResults(false);
  };

  const seccion = pathname.startsWith("/dashboard/perfil/")
    ? "Perfil de alumno"
    : pathname === "/dashboard/perfil"
      ? "Ajustes de la cuenta"
      : NAVIGATION.find((n) => n.path === pathname && n.roles.includes(user?.role ?? ""))?.name ?? "";

  return (
    <header className="trazo sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 md:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Abrir menú"
        aria-haspopup="dialog"
        className="-ml-2 grid size-11 place-items-center rounded-lg text-gray-800 hover:bg-gray-100 lg:hidden"
      >
        <Menu className="size-6" />
      </button>

      {/* En escritorio, Inicio ya lleva su propio título en la página */}
      <p className={`truncate text-lg font-medium ${pathname === "/dashboard" ? "lg:hidden" : ""}`}>{seccion}</p>

      <div className="ml-auto flex items-center gap-1">
        {user?.role !== "OPERADOR" && (
          <div className="relative mr-2 hidden w-72 md:block lg:w-96" ref={searchRef}>
            <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-gray-500" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar alumnos"
              className="field pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
              placeholder="Buscar alumnos"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
              onKeyDown={(e) => e.key === "Escape" && setShowResults(false)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Borrar búsqueda"
                className="absolute inset-y-0 right-0 grid w-10 place-items-center text-gray-500 hover:text-gray-900"
              >
                <X className="size-4" />
              </button>
            )}

            {showResults && (
              <div className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
                {isSearching ? (
                  <p role="status" className="p-5 text-center text-gray-600">Buscando…</p>
                ) : searchResults.length > 0 ? (
                  <ul className="max-h-80 overflow-y-auto p-2">
                    {searchResults.map((al) => (
                      <li key={al.username}>
                        <button
                          type="button"
                          onClick={() => handleResultClick(al.username)}
                          className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-100"
                        >
                          <span className="size-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
                            <UserAvatar avatar={al.avatar} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{al.first_name} {al.primer_apellido}</span>
                            <span className="block truncate text-sm text-gray-600">
                              @{al.username}{al.carrera && `, ${al.carrera}`}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p role="status" className="p-5 text-center text-gray-600">
                    Nadie coincide con “{searchQuery.trim()}”.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="relative" ref={dropdownRef} onKeyDown={(e) => e.key === "Escape" && setShowDropdown(false)}>
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            aria-expanded={showDropdown}
            aria-label={unreadCount > 0 ? `Notificaciones, ${unreadCount} sin leer` : "Notificaciones"}
            className={`relative grid size-11 place-items-center rounded-lg ${showDropdown ? "bg-green-50 text-primary" : "text-gray-700 hover:bg-gray-100"}`}
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-xs font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute -right-12 z-10 mt-2 w-[min(24rem,calc(100dvw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg sm:right-0">
              <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3">
                <h2 className="text-lg font-bold">Notificaciones</h2>
                {unreadCount > 0 && (
                  <button type="button" onClick={handleMarcarTodasLeidas} className="rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    Marcar todas como leídas
                  </button>
                )}
              </div>

              <div className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
                {notificaciones.length === 0 ? (
                  <p className="p-8 text-center text-gray-600">No tienes notificaciones.</p>
                ) : (
                  notificaciones.map(n => {
                    const Content = (
                      <>
                        {getIconForType(n.tipo)}
                        <span className="min-w-0 flex-1">
                          <span className={`block ${n.leida ? "text-gray-700" : "font-semibold"}`}>{n.titulo}</span>
                          <span className="mt-0.5 line-clamp-2 text-sm text-gray-600">{n.mensaje}</span>
                          <span className="mt-1 block text-sm text-gray-500">
                            {new Date(n.fecha_creacion).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </span>
                        {!n.leida && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" role="img" aria-label="Sin leer" />}
                      </>
                    );
                    const clase = `flex w-full items-start gap-3 p-4 text-left hover:bg-gray-50 ${n.leida ? "" : "bg-green-50"}`;

                    if (n.enlace) {
                      return (
                        <Link to={n.enlace} key={n.id} className={clase} onClick={(e) => { if (!n.leida) handleMarcarLeida(e, n.id); else setShowDropdown(false); }}>
                          {Content}
                        </Link>
                      );
                    }
                    return (
                      <button type="button" key={n.id} className={clase} onClick={(e) => !n.leida && handleMarcarLeida(e, n.id)}>
                        {Content}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex h-11 items-center gap-2 rounded-lg px-3 font-medium text-gray-700 hover:bg-gray-100"
        >
          <LogOut className="size-5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Salir</span>
        </button>
      </div>
    </header>
  );
}
