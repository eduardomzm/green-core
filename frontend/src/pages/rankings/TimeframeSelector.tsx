import type { ChangeEvent } from "react";
import Opciones from "../../components/common/Opciones";

type Props = {
    timeframe: "actual" | "mensual"
    setTimeframe: (value: "actual" | "mensual") => void
    selectedMonth?: string;
    setSelectedMonth?: (value: string) => void;
}

export default function TimeframeSelector({ timeframe, setTimeframe, selectedMonth, setSelectedMonth }: Props) {

    const now = new Date();
    // Maximum selectable month is the previous month
    now.setMonth(now.getMonth() - 1);
    const maxMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const handleMonthChange = (e: ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val > maxMonth) {
            alert("Solo puedes seleccionar meses que ya hayan transcurrido. Para ver el mes en curso, usa la opción 'Actual'.");
            return;
        }
        if (setSelectedMonth) setSelectedMonth(val);
    };

    return (
        <div className="flex flex-wrap items-center gap-3">
            {timeframe === "mensual" && selectedMonth !== undefined && (
                <input
                    type="month"
                    aria-label="Mes"
                    value={selectedMonth}
                    max={maxMonth}
                    onChange={handleMonthChange}
                    className="field w-auto"
                />
            )}
            <Opciones
                label="Periodo"
                valor={timeframe}
                onChange={setTimeframe}
                opciones={[
                    { valor: "actual", texto: "Actual" },
                    { valor: "mensual", texto: "Por mes" },
                ]}
            />
        </div>
    );
}
