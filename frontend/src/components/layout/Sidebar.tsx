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
    `relative flex min-h-11 items-center gap-3 rounded-lg px-3 transition-colors lg:min-h-10 ${
      isActive
        ? 'font-semibold text-gray-900 before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-[#2f9456]'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  return (
    <aside className="trazo flex h-full flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link to="/dashboard" onClick={onClose} className="rounded-lg text-xl">
          <Logo className="h-10" />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="-mr-3 grid size-11 place-items-center rounded-lg hover:bg-gray-100"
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
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                {name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Perfil del usuario → navega a la configuración de la cuenta */}
      <div className="border-t border-gray-200 p-3">
        <NavLink to="/dashboard/perfil" end onClick={onClose} className={claseEnlace}>
          <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gray-100">
            <UserAvatar avatar={user?.avatar} />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-semibold">{user?.username}</span>
            <span className="block text-sm font-normal text-gray-600">{nombreRol(user?.role)}</span>
          </span>
          <Settings className="size-4" aria-label="Ajustes de la cuenta" />
        </NavLink>
      </div>
    </aside>
  );
}
