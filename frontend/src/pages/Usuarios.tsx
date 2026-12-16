import { useEffect, useState, useCallback } from "react";
import {
  getUsers,
  createUser,
  updateUser,
  getCarreras,
  getGrupos,
  type User,
  type Carrera,
  type Grupo
} from "../services/userService";

import Alerta from "../components/common/Alerta";
import { Modal } from "../components/common/Modal";
import Paginacion from "../components/common/Paginacion";
import UserAvatar from "../components/common/UserAvatar";
import { nombreRol } from "../utils/roles";

const Usuarios = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Paginación y Filtros
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [carreraFilter, setCarreraFilter] = useState("");
  const [grupoFilter, setGrupoFilter] = useState("");

  // Opciones de filtros
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [modalError, setModalError] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    primer_apellido: "",
    segundo_apellido: "",
    role: "ALUMNO",
    matricula: "",
    activo: true,
  });

  const fetchFilters = async () => {
    try {
      const [cData, gData] = await Promise.all([getCarreras(), getGrupos()]);
      setCarreras(cData);
      setGrupos(gData);
    } catch (err) {
      console.error("Error cargando filtros:", err);
    }
  };

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        search: search || undefined,
        role: roleFilter || undefined,
        carrera: carreraFilter || undefined,
        grupo: grupoFilter || undefined,
      };
      const data = await getUsers(params);
      setUsers(data.results);
      setTotalCount(data.count);
    } catch {
      setError("No se pudo cargar la lista de usuarios.");
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, carreraFilter, grupoFilter]);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: "",
      first_name: user.first_name || "",
      primer_apellido: user.primer_apellido || "",
      segundo_apellido: user.segundo_apellido || "",
      role: user.role,
      matricula: user.matricula || "",
      activo: user.activo,
    });
    setModalError("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormData({
      username: "", email: "", password: "", first_name: "",
      primer_apellido: "", segundo_apellido: "", role: "ALUMNO", matricula: "", activo: true,
    });
    setModalError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");

    if (formData.role === "ALUMNO") {
      const matriculaRegex = /^\d{4,5}[A-Z]{4}\d{3}$/;
      if (!matriculaRegex.test(formData.matricula)) {
        setModalError("Formato de matrícula inválido.");
        return;
      }
    }

    try {
      if (editingUser) {
        const dataToUpdate = { ...formData };
        if (!dataToUpdate.password) {
          delete (dataToUpdate as any).password;
        }
        await updateUser(editingUser.id, dataToUpdate);
        fetchUsers(); // Recargar para ver cambios
      } else {
        await createUser(formData);
        fetchUsers();
      }

      handleCloseModal();
    } catch (err: any) {
      setModalError(err.message);
    }
  };

  const totalPages = Math.ceil(totalCount / 10);

  return (
    <>
      <section className="card overflow-hidden">
        <div className="px-6 pt-5 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold">Cuentas ({totalCount})</h1>
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setIsModalOpen(true);
              }}
              className="btn btn-primary"
            >
              Crear cuenta
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <input
              type="search"
              aria-label="Buscar por nombre o matrícula"
              placeholder="Buscar por nombre o matrícula"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="field"
            />
            <select
              aria-label="Filtrar por rol"
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="field"
            >
              <option value="">Todos los roles</option>
              <option value="ADMIN">Administrador</option>
              <option value="TUTOR">Tutor</option>
              <option value="OPERADOR">Operador</option>
              <option value="ALUMNO">Alumno</option>
            </select>
            <select
              aria-label="Filtrar por carrera"
              value={carreraFilter}
              onChange={(e) => { setCarreraFilter(e.target.value); setPage(1); }}
              className="field"
            >
              <option value="">Todas las carreras</option>
              {carreras.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <select
              aria-label="Filtrar por grupo"
              value={grupoFilter}
              onChange={(e) => { setGrupoFilter(e.target.value); setPage(1); }}
              className="field"
            >
              <option value="">Todos los grupos</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <p role="status" className="py-16 text-center text-gray-600">Cargando cuentas…</p>
        ) : error ? (
          <div className="p-6"><Alerta>{error}</Alerta></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th className="max-md:hidden">Correo</th>
                    <th className="max-lg:hidden">Matrícula</th>
                    <th className="max-md:hidden">Rol</th>
                    <th className="max-md:hidden">Estado</th>
                    <th><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <span className="flex items-center gap-3">
                          <span className="size-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
                            <UserAvatar avatar={u.avatar} />
                          </span>
                          <span className="leading-snug">
                            <span className="block font-semibold">{u.first_name} {u.primer_apellido} {u.segundo_apellido}</span>
                            <span className="block text-sm text-gray-600">@{u.username}</span>
                            <span className="block text-sm text-gray-600 md:hidden">
                              {nombreRol(u.role)}{u.activo ? '' : ', inactiva'}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="max-md:hidden">{u.email}</td>
                      <td className="max-lg:hidden">{u.matricula || <span className="text-gray-500">No aplica</span>}</td>
                      <td className="max-md:hidden">{nombreRol(u.role)}</td>
                      <td className={`max-md:hidden ${u.activo ? '' : 'font-semibold text-red-800'}`}>{u.activo ? 'Activa' : 'Inactiva'}</td>
                      <td className="num">
                        <button type="button" onClick={() => handleEdit(u)} aria-label={`Editar ${u.username}`} className="btn btn-outline">
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={6} className="py-12 text-center text-gray-600">Ninguna cuenta coincide con los filtros.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Paginacion page={page} total={totalCount} haySiguiente={page < totalPages} onChange={setPage} />
          </>
        )}
      </section>

      {isModalOpen && (
        <Modal
          onClose={handleCloseModal}
          title={editingUser ? `Editar a ${editingUser.username}` : 'Crear cuenta'}
          pie={
            <>
              <button type="button" onClick={handleCloseModal} className="btn btn-outline">Descartar</button>
              <button form="userForm" type="submit" className="btn btn-primary">
                {editingUser ? 'Guardar cambios' : 'Crear cuenta'}
              </button>
            </>
          }
        >
          {modalError && <div className="mb-5 break-words"><Alerta>{modalError}</Alerta></div>}
          <form id="userForm" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="u-username" className="field-label">Usuario</label>
                <input id="u-username" type="text" name="username" value={formData.username} onChange={handleChange} required autoCapitalize="none" autoComplete="off" className="field" />
              </div>
              <div>
                <label htmlFor="u-email" className="field-label">Correo</label>
                <input id="u-email" type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="off" className="field" />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="u-first_name" className="field-label">Nombre</label>
                <input id="u-first_name" type="text" name="first_name" value={formData.first_name} onChange={handleChange} required className="field" />
              </div>
              <div>
                <label htmlFor="u-primer_apellido" className="field-label">Primer apellido</label>
                <input id="u-primer_apellido" type="text" name="primer_apellido" value={formData.primer_apellido} onChange={handleChange} required className="field" />
              </div>
              <div>
                <label htmlFor="u-segundo_apellido" className="field-label">Segundo apellido</label>
                <input id="u-segundo_apellido" type="text" name="segundo_apellido" value={formData.segundo_apellido} onChange={handleChange}  className="field" />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="u-role" className="field-label">Rol</label>
                <select id="u-role" name="role" value={formData.role} onChange={handleChange} disabled={!!editingUser} className="field disabled:opacity-60">
                  <option value="ALUMNO">Alumno</option>
                  <option value="OPERADOR">Operador</option>
                  <option value="TUTOR">Tutor</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>
              {formData.role === "ALUMNO" && (
              <div>
                <label htmlFor="u-matricula" className="field-label">Matrícula</label>
                <input id="u-matricula" type="text" name="matricula" value={formData.matricula} onChange={handleChange} required autoComplete="off" placeholder="12345ABCD123" className="field" />
              </div>
              )}
              <div className="sm:col-span-2">
                <label htmlFor="u-password" className="field-label">
                  {editingUser ? 'Contraseña nueva (déjala vacía para no cambiarla)' : 'Contraseña temporal'}
                </label>
                <input
                  id="u-password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingUser}
                  className="field"
                />
              </div>
            </div>
            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
              <input type="checkbox" name="activo" checked={formData.activo} onChange={handleChange} className="size-5 accent-primary" />
              Cuenta activa (puede iniciar sesión)
            </label>
          </form>
        </Modal>
      )}
    </>
  );
};

export default Usuarios;
