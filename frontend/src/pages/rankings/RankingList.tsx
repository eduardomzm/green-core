import { Link } from "react-router-dom";
import UserAvatar from "../../components/common/UserAvatar";

type RankingItem = {
  name: string;
  username?: string;
  avatar?: string;
  subtitle?: string;
  extraInfo?: string;
  value: number;
};

type Props = {
  data: RankingItem[];
  startIndex?: number;
  disableLinks?: boolean;
};

export default function RankingList({ data, startIndex = 4, disableLinks = false }: Props) {
  if (!data || data.length === 0) return null;

  return (
    <ol start={startIndex} className="card divide-y divide-gray-200 overflow-hidden">
      {data.map((item, index) => {
        const contenido = (
          <>
            <span className="w-7 shrink-0 font-display text-xl font-bold text-gray-600">{startIndex + index}</span>
            {item.username && (
              <span className="size-11 shrink-0 overflow-hidden rounded-full bg-gray-100">
                <UserAvatar avatar={item.avatar} />
              </span>
            )}
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block font-semibold">{item.name}</span>
              {(item.subtitle || item.extraInfo) && (
                <span className="block text-sm text-gray-600">
                  {[item.subtitle, item.extraInfo].filter(Boolean).join(", ")}
                </span>
              )}
            </span>
            <span className="shrink-0 text-gray-600">
              <strong className="text-lg text-gray-900 tabular-nums">{item.value.toLocaleString("es-MX")}</strong> piezas
            </span>
          </>
        );
        const clase = "flex items-center gap-4 px-6 py-3";
        return (
          <li key={item.username ?? `${item.name}-${index}`}>
            {item.username && !disableLinks ? (
              <Link to={`/dashboard/perfil/${item.username}`} className={`${clase} hover:bg-gray-50`}>{contenido}</Link>
            ) : (
              <div className={clase}>{contenido}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
