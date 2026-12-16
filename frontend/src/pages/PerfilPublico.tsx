import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPublicProfile, toggleSeguir } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { Instagram, Twitter, Facebook, ArrowLeft } from "lucide-react";
import UserAvatar from "../components/common/UserAvatar";
import Medallas from "../components/common/Medallas";
import { nombreRol } from "../utils/roles";

export default function PerfilPublico() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null); // Use any to bypass strict User type for new fields
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!username) return;
        setLoading(true);
        const data = await getPublicProfile(username);
        setProfile(data);
      } catch {
        setError("Usuario no encontrado o perfil privado.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  const handleToggleSeguir = async () => {
    if (!profile || !username) return;
    try {
      const res = await toggleSeguir(username);
      setProfile((prev: any) => {
        if (!prev) return prev;
        const isFollowingNow = res.status === 'followed';
        return {
          ...prev,
          lo_sigo: isFollowingNow,
          seguidores_count: prev.seguidores_count + (isFollowingNow ? 1 : -1)
        };
      });
    } catch (e) {
      console.error("Error al seguir/dejar de seguir", e);
    }
  };

  if (loading) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando perfil…</p>;
  }

  const restringido = currentUser?.role === 'OPERADOR';

  if (error || !profile || restringido) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-3xl font-bold">{restringido ? "No puedes ver perfiles" : "No encontramos este perfil"}</h1>
        <p className="mt-2 text-gray-600">
          {restringido ? "Las cuentas de operador no tienen acceso a los perfiles de usuarios." : error}
        </p>
        <button type="button" onClick={() => navigate(-1)} className="btn btn-outline mt-6">Volver</button>
      </div>
    );
  }

  const isAlumno = profile.role === 'ALUMNO';

  // Restricciones para Admin y Tutor cuando ven el perfil de un alumno
  const isRestrictedView = isAlumno && (currentUser?.role === 'ADMIN' || currentUser?.role === 'TUTOR');
  const verDatosSociales = isAlumno && !isRestrictedView;

  const redes = [
    profile.instagram && { nombre: "Instagram", icono: Instagram, url: `https://instagram.com/${profile.instagram.replace('@', '')}` },
    profile.twitter && { nombre: "Twitter", icono: Twitter, url: `https://twitter.com/${profile.twitter.replace('@', '')}` },
    profile.facebook && { nombre: "Facebook", icono: Facebook, url: profile.facebook },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button type="button" onClick={() => navigate(-1)} className="flex min-h-11 items-center gap-2 rounded-lg font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="size-5" aria-hidden="true" /> Volver
      </button>

      <section className="on-dark flex flex-col gap-6 rounded-3xl bg-forest p-6 text-white sm:flex-row sm:items-center md:p-8">
        <div className="size-32 shrink-0 overflow-hidden rounded-3xl bg-white">
          <UserAvatar avatar={profile.avatar} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight break-words md:text-4xl">{profile.first_name} {profile.primer_apellido}</h1>
          <p className="mt-1 text-white/80">
            @{profile.username}, {isAlumno && profile.nivel ? `nivel ${profile.nivel}` : nombreRol(profile.role).toLowerCase()}
          </p>
          {verDatosSociales && (
            <p className="mt-4 flex flex-wrap gap-x-6">
              <span><strong className="text-xl">{profile.seguidores_count || 0}</strong> seguidores</span>
              <span><strong className="text-xl">{profile.siguiendo_count || 0}</strong> seguidos</span>
            </p>
          )}
        </div>
        {isAlumno && currentUser?.username !== profile.username && currentUser?.role === 'ALUMNO' && (
          <button
            type="button"
            onClick={handleToggleSeguir}
            className={`btn shrink-0 self-start ${profile.lo_sigo ? 'border-white/40 hover:bg-white/10' : 'btn-sun'}`}
          >
            {profile.lo_sigo ? 'Dejar de seguir' : 'Seguir'}
          </button>
        )}
      </section>

      {verDatosSociales && (profile.biografia || redes.length > 0) && (
        <section className="card p-6 md:p-8">
          {profile.biografia && <p className="max-w-[65ch] text-lg break-words">{profile.biografia}</p>}
          {redes.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3 first:mt-0">
              {redes.map(({ nombre, icono: Icono, url }: any) => (
                <li key={nombre}>
                  <a href={url} target="_blank" rel="noreferrer" className="btn btn-outline">
                    <Icono className="size-5" aria-hidden="true" /> {nombre}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {isAlumno && (
        <section className="card p-6 md:p-8">
          <dl className="grid grid-cols-2 gap-4">
            <div className="flex flex-col-reverse">
              <dt className="text-gray-600">piezas recicladas</dt>
              <dd className="font-display text-5xl font-bold tracking-tight">{profile.total_piezas || 0}</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-gray-600">depósitos</dt>
              <dd className="font-display text-5xl font-bold tracking-tight">{profile.total_depositos || 0}</dd>
            </div>
          </dl>
        </section>
      )}

      {isAlumno && (
        <section className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold">Medallas</h2>
          <Medallas medallas={profile.medallas} vacio="Todavía no tiene medallas." />
        </section>
      )}
    </div>
  );
}
