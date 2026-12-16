import { useState, useEffect } from "react";
import { Pencil, PartyPopper } from "lucide-react";
import { triggerConfettiBurst, triggerConfettiFirecrackers } from "../utils/confetti";
import { useAuth } from "../hooks/useAuth";
import { updateMe, getMisSeguidores, getMisSiguiendo, toggleSeguir } from "../services/userService";
import { getMisMedallas, type MedallaObtenida } from "../services/reciclajeService";
import AvatarGenerator from "../components/layout/AvatarGenerator";
import UserAvatar from "../components/common/UserAvatar";
import Alerta from "../components/common/Alerta";
import Medallas from "../components/common/Medallas";
import { Modal } from "../components/common/Modal";
import Persona from "../components/common/Persona";
import Progreso from "../components/common/Progreso";
import { Input } from "../components/common/Input";


interface FormState {
  biografia: string;
  instagram: string;
  twitter: string;
  facebook: string;
}

export default function MiPerfil() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState<FormState>({
    biografia: "",
    instagram: "",
    twitter: "",
    facebook: "",
  });

  const [isAvatarGeneratorOpen, setIsAvatarGeneratorOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'default');

  // Estados para Seguidores / Seguiendo
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [followersList, setFollowersList] = useState<any[]>([]);
  const [followingList, setFollowingList] = useState<any[]>([]);

  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" | "" }>({ text: "", type: "" });
  const [saving, setSaving] = useState(false);

  const [misMedallas, setMisMedallas] = useState<MedallaObtenida[]>([]);

  useEffect(() => {
    if (user) {
      setForm({
        biografia: user.biografia || "",
        instagram: user.instagram || "",
        twitter: user.twitter || "",
        facebook: user.facebook || "",
      });
      setSelectedAvatar(user.avatar || 'default');

      if (user.role === 'ALUMNO') {
        getMisMedallas().then(data => setMisMedallas(data)).catch(console.error);
      }
    }
  }, [user]);

  const handleSubmit = async () => {
    setSaving(true);
    setMsg({ text: "", type: "" });

    const payload: any = {};
    if (selectedAvatar !== user?.avatar) payload.avatar = selectedAvatar;
    if (form.biografia !== user?.biografia) payload.biografia = form.biografia;
    if (form.instagram !== user?.instagram) payload.instagram = form.instagram;
    if (form.twitter !== user?.twitter) payload.twitter = form.twitter;
    if (form.facebook !== user?.facebook) payload.facebook = form.facebook;

    if (Object.keys(payload).length === 0) {
      setMsg({ text: "No hay cambios para guardar.", type: "error" });
      setSaving(false);
      return;
    }

    try {
      await updateMe(payload);
      await refreshUser();
      setMsg({ text: "¡Tu perfil ha sido actualizado correctamente!", type: "success" });
      setTimeout(() => setMsg({ text: "", type: "" }), 4000);
    } catch {
      setMsg({ text: "Error al guardar los cambios.", type: "error" });
    } finally {
      setSaving(false);
    }
  };




  const loadFollowers = async () => {
    try {
      const data = await getMisSeguidores();
      setFollowersList(data);
      setShowFollowers(true);
    } catch (error) {
      console.error(error);
    }
  };

  const loadFollowing = async () => {
    try {
      const data = await getMisSiguiendo();
      setFollowingList(data);
      setShowFollowing(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnfollow = async (username: string) => {
    try {
      await toggleSeguir(username);
      setFollowingList(prev => prev.filter(u => u.username !== username));
      await refreshUser(); // Update siguiendo_count
    } catch (error) {
      console.error(error);
    }
  };


  const esAlumno = user?.role === 'ALUMNO';
  const faltan = (user?.piezas_proximo_nivel || 0) - (user?.total_piezas_historico || 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col gap-6 rounded-3xl bg-forest p-6 text-white sm:flex-row sm:items-center md:p-8">
        <button
          type="button"
          onClick={() => setIsAvatarGeneratorOpen(true)}
          aria-label="Cambiar avatar"
          className="on-dark relative size-32 shrink-0 self-start rounded-3xl bg-white"
        >
          <span className="block size-full overflow-hidden rounded-3xl"><UserAvatar avatar={selectedAvatar} /></span>
          <span className="absolute -right-2 -bottom-2 grid size-11 place-items-center rounded-full bg-sun text-forest-deep">
            <Pencil className="size-5" aria-hidden="true" />
          </span>
        </button>

        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight break-words md:text-4xl">{user?.first_name} {user?.primer_apellido}</h1>
          <p className="mt-1 text-white/80">@{user?.username}</p>
          <div className="on-dark mt-4 flex flex-wrap gap-x-6 gap-y-1">
            <button type="button" onClick={loadFollowers} className="min-h-11 rounded-lg underline-offset-4 hover:underline">
              <strong className="text-xl">{user?.seguidores_count || 0}</strong> seguidores
            </button>
            <button type="button" onClick={loadFollowing} className="min-h-11 rounded-lg underline-offset-4 hover:underline">
              <strong className="text-xl">{user?.siguiendo_count || 0}</strong> seguidos
            </button>
          </div>
        </div>
      </section>

      {esAlumno && (
        <section className="card p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className="text-2xl font-bold">Nivel {user.nivel || 1}: {user.nivel_nombre || 'Navegante'}</h2>
            <p className="text-gray-600">
              {(user.porcentaje_nivel || 0) < 100 && user.piezas_proximo_nivel
                ? `Faltan ${faltan} piezas para el siguiente nivel`
                : 'Llegaste al nivel máximo'}
            </p>
          </div>
          <div className="mt-4">
            <Progreso valor={user.porcentaje_nivel || 0} label="Avance al siguiente nivel" />
          </div>
          {!((user.porcentaje_nivel || 0) < 100 && user.piezas_proximo_nivel) && (
            <button type="button" onClick={() => triggerConfettiFirecrackers()} className="btn btn-sun mt-4">
              <PartyPopper className="size-5" aria-hidden="true" /> Celebrar
            </button>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-gray-200 pt-6 md:grid-cols-4">
            {[
              ['piezas recicladas', user.total_piezas ?? user.total_piezas_historico ?? 0],
              ['depósitos', user.total_depositos || 0],
              ['semanas de racha', user.racha_actual || 0],
              ['semanas, tu mejor racha', user.max_racha || 0],
            ].map(([texto, valor]) => (
              <div key={texto} className="flex flex-col-reverse justify-end">
                <dt className="text-gray-600">{texto}</dt>
                <dd className="font-display text-4xl font-bold tracking-tight">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {esAlumno && (
        <section className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold">Tus medallas</h2>
          <Medallas
            medallas={misMedallas}
            onSelect={() => triggerConfettiBurst()}
            vacio="Aún no tienes medallas. Se entregan cada mes a los tres primeros lugares del ranking."
          />
        </section>
      )}

      <form
        className="card p-6 md:p-8"
        onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}
      >
        <h2 className="text-2xl font-bold">Lo que ven los demás</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="perfil-bio" className="field-label">Sobre ti</label>
            <textarea
              id="perfil-bio"
              value={form.biografia}
              onChange={e => setForm({ ...form, biografia: e.target.value })}
              className="field min-h-28 resize-y"
            />
          </div>
          <Input
            label="Instagram (tu usuario, sin @)"
            autoCapitalize="none"
            value={form.instagram}
            onChange={e => setForm({ ...form, instagram: e.target.value.replace(/@/g, '') })}
          />
          <Input
            label="Twitter (tu usuario, sin @)"
            autoCapitalize="none"
            value={form.twitter}
            onChange={e => setForm({ ...form, twitter: e.target.value.replace(/@/g, '') })}
          />
          <Input
            className="md:col-span-2"
            label="Enlace de Facebook"
            type="url"
            placeholder="https://facebook.com/usuario"
            value={form.facebook}
            onChange={e => setForm({ ...form, facebook: e.target.value })}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Guardando…" : "Guardar perfil"}
          </button>
          {msg.text && <Alerta tipo={msg.type === 'success' ? 'exito' : 'error'}>{msg.text}</Alerta>}
        </div>
      </form>

      {showFollowers && (
        <Modal onClose={() => setShowFollowers(false)} title="Seguidores" ancho={26} pie={null}>
          {followersList.length === 0 ? (
            <p className="py-6 text-center text-gray-600">Todavía nadie te sigue.</p>
          ) : (
            <ul className="-mx-2">
              {followersList.map((u) => (
                <li key={u.username} className="flex items-center gap-2">
                  <Persona
                    avatar={u.avatar}
                    nombre={`${u.first_name || u.username} ${u.primer_apellido || ""}`}
                    detalle={`@${u.username}`}
                    to={`/dashboard/perfil/${u.username}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {showFollowing && (
        <Modal onClose={() => setShowFollowing(false)} title="Seguidos" ancho={26} pie={null}>
          {followingList.length === 0 ? (
            <p className="py-6 text-center text-gray-600">Todavía no sigues a nadie.</p>
          ) : (
            <ul className="-mx-2">
              {followingList.map((u) => (
                <li key={u.username} className="flex items-center gap-2">
                  <Persona
                    avatar={u.avatar}
                    nombre={`${u.first_name || u.username} ${u.primer_apellido || ""}`}
                    detalle={`@${u.username}`}
                    to={`/dashboard/perfil/${u.username}`}
                  />
                  <button type="button" onClick={() => handleUnfollow(u.username)} className="btn btn-outline shrink-0">
                    Dejar de seguir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {isAvatarGeneratorOpen && (
        <AvatarGenerator
          onClose={() => setIsAvatarGeneratorOpen(false)}
          onSave={async (url) => {
            setIsAvatarGeneratorOpen(false);

            try {
              setSaving(true);

              await updateMe({ avatar: url });

              await refreshUser();

              setSelectedAvatar(url);

              setMsg({
                text: "¡Avatar actualizado correctamente!",
                type: "success"
              });

            } catch {
              setMsg({
                text: "Error al guardar el avatar",
                type: "error"
              });
            } finally {
              setSaving(false);
            }
          }}
        />
      )}


    </div>
  );
}
