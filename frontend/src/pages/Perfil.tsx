import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { updateMe } from "../services/userService";
import AvatarGenerator from "../components/layout/AvatarGenerator";
import UserAvatar from "../components/common/UserAvatar";
import Alerta from "../components/common/Alerta";
import { Input } from "../components/common/Input";
import { nombreRol } from "../utils/roles";

interface FormState {
  username: string;
  email: string;
  contrasena_actual: string;
  nueva_contrasena: string;
  repetir_contrasena: string;
}

export default function Perfil() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState<FormState>({
    username: "",
    email: "",
    contrasena_actual: "",
    nueva_contrasena: "",
    repetir_contrasena: "",
  });

  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'default');
  const [isAvatarGeneratorOpen, setIsAvatarGeneratorOpen] = useState(false);

  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" | "" }>({ text: "", type: "" });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || "",
        email: user.email || "",
        contrasena_actual: "",
        nueva_contrasena: "",
        repetir_contrasena: "",
      });
      setSelectedAvatar(user.avatar || 'default');
    }
  }, [user]);


  const handleSubmit = async () => {
    setSaving(true);
    setErrors({});
    setMsg({ text: "", type: "" });

    const payload: any = {};

    if (form.username !== user?.username) payload.username = form.username;
    if (form.email !== user?.email) payload.email = form.email;
    if (selectedAvatar !== user?.avatar) payload.avatar = selectedAvatar;

    if (form.nueva_contrasena) {
      payload.contrasena_actual = form.contrasena_actual;
      payload.nueva_contrasena = form.nueva_contrasena;
      payload.repetir_contrasena = form.repetir_contrasena;
    }



    if (Object.keys(payload).length === 0) {
      setMsg({ text: "No hay cambios para guardar.", type: "error" });
      setSaving(false);
      return;
    }

    try {
      await updateMe(payload);
      await refreshUser();
      setMsg({ text: "¡Cambios guardados correctamente!", type: "success" });
      setForm(f => ({ ...f, contrasena_actual: "", nueva_contrasena: "", repetir_contrasena: "" }));

      // Limpiar mensaje de éxito después de 3 segundos
      setTimeout(() => setMsg({ text: "", type: "" }), 3000);
    } catch (err: any) {
      const data = err?.response?.data;
      if (data && typeof data === "object") {
        const mapped: Record<string, string> = {};
        for (const [key, val] of Object.entries(data)) {
          mapped[key] = Array.isArray(val) ? (val as string[])[0] : String(val);
        }
        setErrors(mapped);
        setMsg({ text: "Corrige los errores indicados.", type: "error" });
      } else {
        setMsg({ text: "Error al guardar los cambios.", type: "error" });
      }
    } finally {
      setSaving(false);
    }
  };


  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col gap-6 rounded-3xl bg-forest p-6 text-white sm:flex-row sm:items-center md:p-8">
        <button
          type="button"
          onClick={() => setIsAvatarGeneratorOpen(true)}
          aria-label="Cambiar avatar"
          className="on-dark relative size-28 shrink-0 self-start rounded-3xl bg-white"
        >
          <span className="block size-full overflow-hidden rounded-3xl"><UserAvatar avatar={selectedAvatar} /></span>
          <span className="absolute -right-2 -bottom-2 grid size-11 place-items-center rounded-full bg-sun text-forest-deep">
            <Pencil className="size-5" aria-hidden="true" />
          </span>
        </button>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight break-words">
            {user?.first_name ? `${user.first_name} ${user.primer_apellido ?? ''} ${user.segundo_apellido ?? ''}` : user?.username}
          </h1>
          <p className="mt-1 text-white/85">
            {nombreRol(user?.role)}{user?.role === 'ALUMNO' && user?.matricula ? `, matrícula ${user.matricula}` : ''}
          </p>
          {user?.role !== 'ADMIN' && (
            <p className="mt-3 text-sm text-white/80">Si tu nombre o matrícula están mal, pide el cambio a un administrador.</p>
          )}
        </div>
      </section>

      <form className="card p-6 md:p-8" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          <div className="space-y-5">
            <h2 className="text-xl font-bold">Datos de acceso</h2>
            <Input
              label="Usuario"
              autoCapitalize="none"
              autoComplete="username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              error={errors.username}
            />
            <Input
              label="Correo"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />
          </div>

          <div className="space-y-5">
            <h2 className="text-xl font-bold">Cambiar contraseña</h2>
            <Input
              label="Contraseña actual"
              type="password"
              autoComplete="current-password"
              value={form.contrasena_actual}
              onChange={e => setForm({ ...form, contrasena_actual: e.target.value })}
              error={errors.contrasena_actual}
            />
            <Input
              label="Contraseña nueva (mínimo 8 caracteres)"
              type="password"
              autoComplete="new-password"
              value={form.nueva_contrasena}
              onChange={e => setForm({ ...form, nueva_contrasena: e.target.value })}
              error={errors.nueva_contrasena}
            />
            <Input
              label="Repite la contraseña nueva"
              type="password"
              autoComplete="new-password"
              value={form.repetir_contrasena}
              onChange={e => setForm({ ...form, repetir_contrasena: e.target.value })}
              error={errors.repetir_contrasena}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          {msg.text && <Alerta tipo={msg.type === 'success' ? 'exito' : 'error'}>{msg.text}</Alerta>}
        </div>
      </form>

      {isAvatarGeneratorOpen && (
        <AvatarGenerator
          initialAvatar={selectedAvatar}
          onClose={() => setIsAvatarGeneratorOpen(false)}
          onSave={async (url) => {
            setIsAvatarGeneratorOpen(false);
            setSelectedAvatar(url);
            try {
              setSaving(true);
              await updateMe({ avatar: url });
              await refreshUser();
              setMsg({ text: "¡Avatar actualizado correctamente!", type: "success" });
              setTimeout(() => setMsg({ text: "", type: "" }), 3000);
            } catch {
              setMsg({ text: "Error al guardar el avatar.", type: "error" });
            } finally {
              setSaving(false);
            }
          }}
        />
      )}
    </div>
  );
}
