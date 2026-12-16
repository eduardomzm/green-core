import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NAVIGATION } from '../../config/navigation';
import { X, Settings } from 'lucide-react';
import Logo from '../common/Logo';
import UserAvatar from '../common/UserAvatar';
import { nombreRol } from '../../utils/roles';

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user } = useAuth();

  const menuItems = NAVIGATION.filter(item => {
    // 1. Verificar si el rol tiene permiso para ver el ítem
    const isRoleAllowed = !item.roles || (user?.role && item.roles.includes(user.role));
    if (!isRoleAllowed) return false;

    // 2. Si es alumno y no está activo, solo mostrar "Mi Grupo"
    if (user?.role === 'ALUMNO' && user.grupo_estado !== 'ACTIVO') {
      return item.path === '/dashboard/mi-grupo/unirse';
    }

    return true;
  });

  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ${
      isActive ? 'bg-white text-forest' : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <aside className="on-dark flex h-full flex-col bg-forest text-white">
      <div className="flex h-16 shrink-0 items-center justify-between px-6">
        <Link to="/dashboard" onClick={onClose} className="rounded-lg text-xl">
          <Logo />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="-mr-3 grid size-11 place-items-center rounded-lg hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {menuItems.map(({ path, name, icon: Icon }) => (
            <li key={path}>
              <NavLink to={path} end onClick={onClose} className={claseEnlace}>
                <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
                {name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Perfil del usuario → navega a la configuración de la cuenta */}
      <div className="border-t border-white/15 p-3">
        <NavLink to="/dashboard/perfil" end onClick={onClose} className={claseEnlace}>
          <span className="size-9 shrink-0 overflow-hidden rounded-full bg-white">
            <UserAvatar avatar={user?.avatar} />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-semibold">{user?.username}</span>
            <span className="block text-sm font-normal opacity-80">{nombreRol(user?.role)}</span>
          </span>
          <Settings className="size-4" aria-label="Ajustes de la cuenta" />
        </NavLink>
      </div>
    </aside>
  );
}
