import { Link } from "react-router-dom";
import UserAvatar from "../../components/common/UserAvatar";

type PodiumItem = {
  name: string;
  username?: string;
  avatar?: string;
  subtitle?: string;
  extraInfo?: string;
  value: number;
};

type Props = {
  data: PodiumItem[];
  disableLinks?: boolean;
};

// En el documento van 1, 2, 3; en pantalla el primero queda al centro.
const LUGARES = [
  { orden: "order-2", alto: "h-40 sm:h-48", color: "bg-sun text-forest-deep" },
  { orden: "order-1", alto: "h-30 sm:h-34", color: "bg-gray-200 text-gray-900" },
  { orden: "order-3", alto: "h-24 sm:h-26", color: "bg-[#a65a24] text-white" },
];

export default function TopPodium({ data, disableLinks = false }: Props) {
  if (!data || data.length === 0) return null;

  return (
    <ol className="on-dark mx-auto mt-10 grid max-w-2xl grid-cols-3 items-end gap-2 px-3 sm:gap-4 sm:px-6">
      {data.slice(0, 3).map((item, i) => {
        const { orden, alto, color } = LUGARES[i];
        const persona = (
          <>
            {item.username && (
              <span className={`mx-auto block overflow-hidden rounded-full bg-white ${i === 0 ? "size-20 sm:size-24" : "size-16 sm:size-18"}`}>
                <UserAvatar avatar={item.avatar} />
              </span>
            )}
            <span className="mt-3 block leading-tight font-semibold text-balance sm:text-lg">{item.name}</span>
            {(item.subtitle || item.extraInfo) && (
              <span className="mt-1 block text-sm leading-snug text-white/80">
                {[item.subtitle, item.extraInfo].filter(Boolean).join(", ")}
              </span>
            )}
          </>
        );
        return (
          <li key={item.username ?? item.name} className={`${orden} min-w-0 text-center`}>
            {item.username && !disableLinks ? (
              <Link to={`/dashboard/perfil/${item.username}`} className="block rounded-xl underline-offset-4 hover:underline">{persona}</Link>
            ) : (
              persona
            )}
            <div className={`mt-4 flex flex-col items-center rounded-t-2xl pt-3 ${alto} ${color}`}>
              <span className="font-display text-4xl leading-none font-bold sm:text-5xl" aria-label={`Lugar ${i + 1}`}>{i + 1}</span>
              <span className="mt-2 text-sm leading-tight sm:text-base">
                <strong className="tabular-nums">{item.value.toLocaleString("es-MX")}</strong> piezas
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
