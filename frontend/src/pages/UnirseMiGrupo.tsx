import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserAvatar from "../components/common/UserAvatar";
import Alerta from "../components/common/Alerta";
import { Modal } from "../components/common/Modal";
import Persona from "../components/common/Persona";
import {
  getMiGrupoAlumno,
  solicitarSalidaGrupo,
  unirseGrupo,
} from "../services/reciclajeService";

export default function UnirseMiGrupo() {
  const [miGrupoAlumno, setMiGrupoAlumno] = useState<any | null>(null);
  const [loadingAlumno, setLoadingAlumno] = useState(true);

  const [codigo, setCodigo] = useState("");
  const [joinMsg, setJoinMsg] = useState<{ text: string; type: string }>({
    text: "",
    type: "",
  });
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(true);

  // Modals para compañeros y actividad
  const [showCompanerosModal, setShowCompanerosModal] = useState(false);
  const [showActividadModal, setShowActividadModal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const fetchMiGrupoAlumno = async () => {
    try {
      const data = await getMiGrupoAlumno();
      const hasGrupo = !!data?.grupo;
      setMiGrupoAlumno(hasGrupo ? data : null);

      if (hasGrupo && data?.estado === "PENDIENTE_INGRESO") {
        setShowJoinForm(false);
      } else if (!hasGrupo) {
        setShowJoinForm(true);
      }
    } catch (error) {
      console.error("Error al cargar mi grupo", error);
      setMiGrupoAlumno(null);
    } finally {
      setLoadingAlumno(false);
    }
  };

  useEffect(() => {
    fetchMiGrupoAlumno();
  }, []);

  const handleUnirseGrupo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return;
    if (miGrupoAlumno?.estado === "ACTIVO") return;
    if (miGrupoAlumno?.estado === "PENDIENTE_SALIDA") return;

    setLoadingJoin(true);
    setJoinMsg({ text: "Verificando...", type: "loading" });

    try {
      const code = codigo.trim().toUpperCase();
      const res = await unirseGrupo(code);
      setJoinMsg({
        text: res.mensaje || "¡Solicitud enviada!",
        type: "success",
      });
      setCodigo("");
      setShowJoinForm(false);
      await fetchMiGrupoAlumno();

      setTimeout(() => setJoinMsg({ text: "", type: "" }), 4000);
    } catch (error: any) {
      const errorText =
        error.response?.data?.error ||
        "Código inválido o grupo no encontrado.";
      setJoinMsg({ text: errorText, type: "error" });
    } finally {
      setLoadingJoin(false);
    }
  };

  const handleIngresarOtroCodigo = () => {
    setShowJoinForm(true);
    setCodigo("");
    setJoinMsg({ text: "", type: "" });
  };

  const handleSolicitarSalida = async () => {
    setLoadingJoin(true);
    setJoinMsg({ text: "Enviando solicitud...", type: "loading" });
    try {
      await solicitarSalidaGrupo();
      await fetchMiGrupoAlumno();
      setJoinMsg({ text: "Solicitud de salida enviada correctamente.", type: "success" });
      setTimeout(() => setJoinMsg({ text: "", type: "" }), 4000);
    } catch (error: any) {
      console.error("Error al solicitar salida", error);
      const errorText = error.response?.data?.error || "Error al enviar la solicitud.";
      setJoinMsg({ text: errorText, type: "error" });
    } finally {
      setLoadingJoin(false);
    }
  };

  const estado = miGrupoAlumno?.estado as string | undefined;
  const codigoInvitacion = miGrupoAlumno?.grupo?.codigo_invitacion as
    | string
    | undefined;

  const grupo = miGrupoAlumno?.grupo;
  const companeros = miGrupoAlumno?.companeros ?? [];
  const actividad = miGrupoAlumno?.actividad_reciente ?? [];

  const filaCompanero = (comp: any) => (
    <li key={comp.id}>
      <Persona
        avatar={comp.avatar}
        nombre={`${comp.nombre} ${comp.apellidos}`}
        detalle={`@${comp.username}`}
        to={`/dashboard/perfil/${comp.username}`}
      />
    </li>
  );

  const filaActividad = (act: any) => (
    <li key={act.id}>
      <Persona
        avatar={act.alumno_avatar}
        nombre={act.alumno_nombre}
        detalle={`${act.cantidad} piezas de ${act.material_nombre}, ${new Date(act.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}`}
        to={`/dashboard/perfil/${act.alumno_username}`}
      />
    </li>
  );

  if (loadingAlumno) {
    return <p role="status" className="py-20 text-center text-gray-600">Cargando tu grupo…</p>;
  }

  return (
    <>
      {miGrupoAlumno && estado === "ACTIVO" ? (
        <div className="space-y-6">
          <section className="flex flex-col justify-between gap-8 rounded-3xl bg-forest p-6 text-white md:flex-row md:items-center md:p-8">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">{grupo?.nombre}</h1>
              <p className="mt-1 text-lg text-white/85">{grupo?.carrera}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="size-16 shrink-0 overflow-hidden rounded-full bg-white">
                <UserAvatar avatar={grupo?.tutor_info?.avatar} />
              </span>
              <p className="leading-snug">
                <span className="block text-white/85">Tu tutor</span>
                <span className="block text-lg font-semibold">
                  {grupo?.tutor_info ? `${grupo.tutor_info.nombre} ${grupo.tutor_info.apellidos}` : "Sin asignar"}
                </span>
              </p>
            </div>
          </section>

          <div className="grid items-start gap-6 *:min-w-0 lg:grid-cols-2">
            <section className="card p-6">
              <h2 className="text-xl font-bold">Compañeros ({companeros.length})</h2>
              {companeros.length === 0 ? (
                <p className="mt-3 text-gray-600">Eres la primera persona del grupo.</p>
              ) : (
                <ul className="-mx-2 mt-3">{companeros.slice(0, 5).map(filaCompanero)}</ul>
              )}
              {companeros.length > 5 && (
                <button type="button" onClick={() => setShowCompanerosModal(true)} className="btn btn-outline mt-4 w-full">
                  Ver a los {companeros.length}
                </button>
              )}
            </section>

            <section className="card p-6">
              <h2 className="text-xl font-bold">Lo último del grupo</h2>
              {actividad.length === 0 ? (
                <p className="mt-3 text-gray-600">Todavía no hay depósitos del grupo.</p>
              ) : (
                <ul className="-mx-2 mt-3">{actividad.slice(0, 5).map(filaActividad)}</ul>
              )}
              {actividad.length > 5 && (
                <button type="button" onClick={() => setShowActividadModal(true)} className="btn btn-outline mt-4 w-full">
                  Ver toda la actividad
                </button>
              )}
            </section>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={loadingJoin}
              onClick={() => setShowExitConfirm(true)}
              className="btn border-red-300 bg-white text-red-800 hover:bg-red-50"
            >
              {loadingJoin ? "Enviando solicitud…" : "Solicitar salir del grupo"}
            </button>
            {joinMsg.text && joinMsg.type !== "loading" && (
              <Alerta tipo={joinMsg.type === "success" ? "exito" : "error"}>{joinMsg.text}</Alerta>
            )}
          </div>
        </div>
      ) : miGrupoAlumno && estado === "PENDIENTE_SALIDA" ? (
        <section className="card mx-auto max-w-2xl p-6 md:p-10">
          <h1 className="text-3xl font-bold tracking-tight">Tu salida está en revisión</h1>
          <p className="mt-3 text-lg text-gray-600">
            Tu tutor tiene que aprobarla. Después podrás unirte a otro grupo con su código.
          </p>
        </section>
      ) : miGrupoAlumno && estado === "PENDIENTE_INGRESO" && !showJoinForm ? (
        <section className="card mx-auto max-w-2xl p-6 md:p-10">
          <h1 className="text-3xl font-bold tracking-tight">Solicitud enviada</h1>
          <p className="mt-3 text-lg text-gray-600">
            Pediste entrar con el código <strong className="text-gray-900">{codigoInvitacion}</strong>. Cuando tu
            tutor lo apruebe se abrirán tu panel y los rankings.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dashboard/mi-perfil" className="btn btn-primary">Completar mi perfil</Link>
            <button type="button" onClick={handleIngresarOtroCodigo} className="btn btn-outline">Usar otro código</button>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-2xl rounded-3xl bg-forest p-6 text-white md:p-10">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Únete a tu grupo</h1>
          <p className="mt-3 text-lg text-white/85">Escribe el código que te dio tu tutor para empezar a sumar juntos.</p>
          <form onSubmit={handleUnirseGrupo} className="on-dark mt-8 space-y-4">
            <div>
              <label htmlFor="codigo-grupo" className="mb-2 block font-semibold">Código de invitación</label>
              <input
                id="codigo-grupo"
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                maxLength={6}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="field py-3 text-center font-display text-3xl font-bold tracking-[0.2em] text-gray-900 uppercase"
              />
            </div>
            <button type="submit" disabled={loadingJoin || codigo.length < 4} className="btn btn-sun w-full text-lg">
              {loadingJoin ? "Enviando…" : "Enviar solicitud"}
            </button>
            {joinMsg.text && joinMsg.type !== "loading" && (
              <Alerta tipo={joinMsg.type === "success" ? "exito" : "error"}>{joinMsg.text}</Alerta>
            )}
          </form>
        </section>
      )}

      {showCompanerosModal && (
        <Modal onClose={() => setShowCompanerosModal(false)} title="Compañeros" ancho={26} pie={null}>
          <ul className="-mx-2">{companeros.map(filaCompanero)}</ul>
        </Modal>
      )}

      {showActividadModal && (
        <Modal onClose={() => setShowActividadModal(false)} title="Actividad del grupo" ancho={32} pie={null}>
          <ul className="-mx-2">{actividad.map(filaActividad)}</ul>
        </Modal>
      )}

      {showExitConfirm && (
        <Modal
          onClose={() => setShowExitConfirm(false)}
          title="¿Salir del grupo?"
          ancho={26}
          pie={
            <>
              <button type="button" autoFocus onClick={() => setShowExitConfirm(false)} className="btn btn-outline">Quedarme</button>
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  handleSolicitarSalida();
                }}
                className="btn bg-red-700 text-white hover:bg-red-800"
              >
                Solicitar salida
              </button>
            </>
          }
        >
          <p>Tu tutor tendrá que aprobar la solicitud antes de que puedas unirte a otro grupo.</p>
        </Modal>
      )}
    </>
  );
}
