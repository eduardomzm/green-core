import { useState, useCallback } from "react";
import { Shuffle } from "lucide-react";
import { Modal } from "../common/Modal";
import Opciones from "../common/Opciones";

interface Props {
    onSave: (url: string) => void;
    onClose: () => void;
    initialAvatar?: string;
}

// Opciones extraídas y validadas con DiceBear 7.x schema
const HAIR_OPTIONS = [
    { id: "bob", label: "Corte Bob" },
    { id: "bun", label: "Chongo" },
    { id: "curly", label: "Rizado" },
    { id: "curvy", label: "Ondulado" },
    { id: "dreads", label: "Rastas" },
    { id: "frida", label: "Estilo Frida" },
    { id: "fro", label: "Afro" },
    { id: "froBand", label: "Afro con Banda" },
    { id: "longButNotTooLong", label: "Largo Medio" },
    { id: "miaWallace", label: "Estilo Mia" },
    { id: "shavedSides", label: "Lados Rapados" },
    { id: "straight01", label: "Lacio 1" },
    { id: "straight02", label: "Lacio 2" },
    { id: "straightAndStrand", label: "Lacio con Mechón" },
    { id: "dreads01", label: "Rastas Cortas" },
    { id: "dreads02", label: "Rastas Largas" },
    { id: "frizzle", label: "Frizz" },
    { id: "shaggy", label: "Despeinado" },
    { id: "shaggyMullet", label: "Mullet" },
    { id: "shortCurly", label: "Corto Rizado" },
    { id: "shortFlat", label: "Corto Liso" },
    { id: "shortRound", label: "Corto Redondo" },
    { id: "shortWaved", label: "Corto Ondulado" },
    { id: "sides", label: "Rapado" },
    { id: "theCaesar", label: "César" },
    { id: "theCaesarAndSidePart", label: "César Lado" },
    { id: "bigHair", label: "Cabello Grande" },
    { id: "hat", label: "Sombrero" },
    { id: "hijab", label: "Hijab" },
    { id: "turban", label: "Turbante" },
    { id: "winterHat1", label: "Gorro Invierno 1" },
    { id: "winterHat02", label: "Gorro Invierno 2" },
    { id: "winterHat03", label: "Gorro Invierno 3" },
    { id: "winterHat04", label: "Gorro Invierno 4" },
];

const HAIR_COLORS = [
    { id: "auburn", hex: "#A55728" },
    { id: "black", hex: "#2C1B18" },
    { id: "blonde", hex: "#B58143" },
    { id: "blondeGolden", hex: "#D6B370" },
    { id: "brownDark", hex: "#4A3123" },
    { id: "brown", hex: "#724133" },
    { id: "pastelPink", hex: "#F59797" },
    { id: "platinum", hex: "#ECDCBF" },
    { id: "red", hex: "#C93305" },
    { id: "silverGray", hex: "#E8E1E1" },
];

const EYES_OPTIONS = [
    { id: "closed", label: "Cerrados" },
    { id: "cry", label: "Llorando" },
    { id: "default", label: "Normal" },
    { id: "xDizzy", label: "Mareado" },
    { id: "eyeRoll", label: "Rodando" },
    { id: "happy", label: "Feliz" },
    { id: "hearts", label: "Corazones" },
    { id: "side", label: "Lado" },
    { id: "squint", label: "Entrecerrados" },
    { id: "surprised", label: "Sorprendido" },
    { id: "wink", label: "Guiño" },
    { id: "winkWacky", label: "Loco" },
];

const EYEBROWS_OPTIONS = [
    { id: "angryNatural", label: "Enojo (Natural)" },
    { id: "defaultNatural", label: "Normal (Natural)" },
    { id: "flatNatural", label: "Plano (Natural)" },
    { id: "frownNatural", label: "Ceño (Natural)" },
    { id: "raisedExcitedNatural", label: "Levantadas (Nat)" },
    { id: "sadConcernedNatural", label: "Tristes (Nat)" },
    { id: "unibrowNatural", label: "Uniceja (Nat)" },
    { id: "upDownNatural", label: "Asimétricas (Nat)" },
    { id: "angry", label: "Enojo" },
    { id: "default", label: "Normal" },
    { id: "raisedExcited", label: "Levantadas" },
    { id: "sadConcerned", label: "Tristes" },
    { id: "upDown", label: "Asimétricas" }
];

const MOUTH_OPTIONS = [
    { id: "concerned", label: "Preocupado" },
    { id: "default", label: "Normal" },
    { id: "disbelief", label: "Incrédulo" },
    { id: "eating", label: "Comiendo" },
    { id: "grimace", label: "Mueca" },
    { id: "sad", label: "Triste" },
    { id: "screamOpen", label: "Grito" },
    { id: "serious", label: "Serio" },
    { id: "smile", label: "Sonrisa" },
    { id: "tongue", label: "Lengua" },
    { id: "twinkle", label: "Brillo" },
    { id: "vomit", label: "Vómito" },
];

const SKIN_COLORS = [
    { id: "tanned", hex: "#FD9841" },
    { id: "yellow", hex: "#F8D25C" },
    { id: "pale", hex: "#FFDBB4" },
    { id: "light", hex: "#EDB98A" },
    { id: "brown", hex: "#D08B5B" },
    { id: "darkBrown", hex: "#AE5D29" },
    { id: "black", hex: "#614335" },
];

const CLOTHING_OPTIONS = [
    { id: "blazerAndShirt", label: "Blazer y Camisa" },
    { id: "blazerAndSweater", label: "Blazer y Suéter" },
    { id: "collarAndSweater", label: "Cuello y Suéter" },
    { id: "graphicShirt", label: "Camisa Gráfica" },
    { id: "hoodie", label: "Sudadera" },
    { id: "overall", label: "Overol" },
    { id: "shirtCrewNeck", label: "Cuello Redondo" },
    { id: "shirtScoopNeck", label: "Cuello Ancho" },
    { id: "shirtVNeck", label: "Cuello V" },
];

const CLOTHING_COLORS = [
    { id: "black", hex: "#262E33" },
    { id: "blue01", hex: "#65C9FF" },
    { id: "blue02", hex: "#5199E4" },
    { id: "blue03", hex: "#25557C" },
    { id: "gray01", hex: "#E6E6E6" },
    { id: "gray02", hex: "#929598" },
    { id: "heather", hex: "#3C4F5C" },
    { id: "pastelBlue", hex: "#B1E2FF" },
    { id: "pastelGreen", hex: "#A7FFC4" },
    { id: "pastelOrange", hex: "#FFDEB5" },
    { id: "pastelRed", hex: "#FFAFB9" },
    { id: "pastelYellow", hex: "#FFFFB1" },
    { id: "pink", hex: "#FF488E" },
    { id: "red", hex: "#FF5C5C" },
    { id: "white", hex: "#FFFFFF" },
];

const ACCESSORIES_OPTIONS = [
    { id: "blank", label: "Ninguno" },
    { id: "kurt", label: "Kurt" },
    { id: "prescription01", label: "Gafas 1" },
    { id: "prescription02", label: "Gafas 2" },
    { id: "round", label: "Redondas" },
    { id: "sunglasses", label: "De Sol" },
    { id: "wayfarers", label: "Wayfarers" },
];

const PARTES = [
    { valor: "cabeza", texto: "Cabeza" },
    { valor: "rostro", texto: "Rostro" },
    { valor: "ropa", texto: "Ropa" },
    { valor: "accesorios", texto: "Accesorios" },
];

interface GrupoProps {
    titulo: string;
    valor: string;
    onChange: (id: string) => void;
}

const Estilos = ({ titulo, valor, onChange, opciones }: GrupoProps & { opciones: { id: string; label: string }[] }) => (
    <fieldset>
        <legend className="mb-3 text-lg font-bold text-gray-900">{titulo}</legend>
        <div className="flex flex-wrap gap-2">
            {opciones.map((o) => (
                <button
                    key={o.id}
                    type="button"
                    aria-pressed={valor === o.id}
                    onClick={() => onChange(o.id)}
                    className={`min-h-10 rounded-xl border px-3 font-medium transition-colors ${valor === o.id
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                        }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    </fieldset>
);

const Colores = ({ titulo, valor, onChange, opciones }: GrupoProps & { opciones: { id: string; hex: string }[] }) => (
    <fieldset>
        <legend className="mb-3 text-lg font-bold text-gray-900">{titulo}</legend>
        <div className="flex flex-wrap gap-3">
            {opciones.map((c, i) => (
                <button
                    key={c.id}
                    type="button"
                    aria-pressed={valor === c.id}
                    aria-label={`${titulo}, opción ${i + 1}`}
                    onClick={() => onChange(c.id)}
                    className={`size-11 rounded-full border border-black/20 ${valor === c.id ? "ring-3 ring-primary ring-offset-2" : ""}`}
                    style={{ backgroundColor: c.hex }}
                />
            ))}
        </div>
    </fieldset>
);

const getRandomItem = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)].id;

export default function AvatarGenerator({ onSave, onClose, initialAvatar }: Props) {
    const [tab, setTab] = useState("cabeza");
    const [seed, setSeed] = useState(() => {
        if (initialAvatar?.includes("dicebear.com")) {
            try {
                const url = new URL(initialAvatar);
                return url.searchParams.get("seed") || Math.random().toString();
            } catch {
                return Math.random().toString();
            }
        }
        return Math.random().toString();
    });

    // Inicializamos con un item aleatorio desde el principio para evitar fallos (400 Bad Request)
    const [top, setTop] = useState(() => getRandomItem(HAIR_OPTIONS));
    const [topColor, setTopColor] = useState(() => getRandomItem(HAIR_COLORS));
    const [eyes, setEyes] = useState(() => getRandomItem(EYES_OPTIONS));
    const [eyebrows, setEyebrows] = useState(() => getRandomItem(EYEBROWS_OPTIONS));
    const [mouth, setMouth] = useState(() => getRandomItem(MOUTH_OPTIONS));
    const [skin, setSkin] = useState(() => getRandomItem(SKIN_COLORS));
    const [clothes, setClothes] = useState(() => getRandomItem(CLOTHING_OPTIONS));
    const [clothesColor, setClothesColor] = useState(() => getRandomItem(CLOTHING_COLORS));
    const [accessories, setAccessories] = useState(() => getRandomItem(ACCESSORIES_OPTIONS));

    const handleRandomize = useCallback(() => {
        setSeed(Math.random().toString());
        setTop(getRandomItem(HAIR_OPTIONS));
        setTopColor(getRandomItem(HAIR_COLORS));
        setEyes(getRandomItem(EYES_OPTIONS));
        setEyebrows(getRandomItem(EYEBROWS_OPTIONS));
        setMouth(getRandomItem(MOUTH_OPTIONS));
        setSkin(getRandomItem(SKIN_COLORS));
        setClothes(getRandomItem(CLOTHING_OPTIONS));
        setClothesColor(getRandomItem(CLOTHING_COLORS));
        setAccessories(getRandomItem(ACCESSORIES_OPTIONS));
    }, []);

    // URL PRINCIPAL CON VALIDACIÓN PARA DICEBEAR 7.x
    const buildAvatarUrl = () => {
        const url = new URL("https://api.dicebear.com/7.x/avataaars/svg");
        url.searchParams.set("seed", seed);

        if (top) url.searchParams.set("top", top);

        const hColor = HAIR_COLORS.find(c => c.id === topColor);
        if (hColor) url.searchParams.set("hairColor", hColor.hex.replace("#", ""));

        if (accessories && accessories !== "blank") {
            url.searchParams.set("accessories", accessories);
            url.searchParams.set("accessoriesProbability", "100");
        } else {
            url.searchParams.set("accessoriesProbability", "0");
        }

        if (eyes) url.searchParams.set("eyes", eyes);
        if (eyebrows) url.searchParams.set("eyebrows", eyebrows);
        if (mouth) url.searchParams.set("mouth", mouth);

        const sColor = SKIN_COLORS.find(c => c.id === skin);
        if (sColor) url.searchParams.set("skinColor", sColor.hex.replace("#", ""));

        if (clothes) url.searchParams.set("clothing", clothes);

        const cColor = CLOTHING_COLORS.find(c => c.id === clothesColor);
        if (cColor) url.searchParams.set("clothesColor", cColor.hex.replace("#", ""));

        return url.toString();
    };

    const avatarUrl = buildAvatarUrl();

    return (
        <Modal
            onClose={onClose}
            title="Diseña tu avatar"
            ancho={60}
            pie={
                <>
                    <button type="button" onClick={onClose} className="btn btn-outline">Descartar</button>
                    <button type="button" onClick={() => onSave(avatarUrl)} className="btn btn-primary">Guardar avatar</button>
                </>
            }
        >
            <div className="grid gap-6 md:grid-cols-[14rem_1fr] md:gap-8">
                <div className="flex items-center gap-5 self-start max-md:border-b max-md:border-gray-200 max-md:pb-5 md:sticky md:top-0 md:flex-col">
                    <div className="size-28 shrink-0 overflow-hidden rounded-3xl bg-sky md:size-56">
                        <img src={avatarUrl} className="size-full object-cover" alt="Vista previa de tu avatar" />
                    </div>
                    <button type="button" onClick={handleRandomize} className="btn btn-outline">
                        <Shuffle className="size-5" aria-hidden="true" /> Al azar
                    </button>
                </div>

                <div className="min-w-0 space-y-7 md:min-h-[26rem]">
                    <Opciones label="Parte del avatar" opciones={PARTES} valor={tab} onChange={setTab} />

                    {tab === "cabeza" && (
                        <>
                            <Colores titulo="Color de cabello" opciones={HAIR_COLORS} valor={topColor} onChange={setTopColor} />
                            <Estilos titulo="Cabello" opciones={HAIR_OPTIONS} valor={top} onChange={setTop} />
                        </>
                    )}
                    {tab === "rostro" && (
                        <>
                            <Colores titulo="Tono de piel" opciones={SKIN_COLORS} valor={skin} onChange={setSkin} />
                            <Estilos titulo="Ojos" opciones={EYES_OPTIONS} valor={eyes} onChange={setEyes} />
                            <Estilos titulo="Cejas" opciones={EYEBROWS_OPTIONS} valor={eyebrows} onChange={setEyebrows} />
                            <Estilos titulo="Boca" opciones={MOUTH_OPTIONS} valor={mouth} onChange={setMouth} />
                        </>
                    )}
                    {tab === "ropa" && (
                        <>
                            <Estilos titulo="Prenda" opciones={CLOTHING_OPTIONS} valor={clothes} onChange={setClothes} />
                            <Colores titulo="Color de la prenda" opciones={CLOTHING_COLORS} valor={clothesColor} onChange={setClothesColor} />
                        </>
                    )}
                    {tab === "accesorios" && (
                        <Estilos titulo="Lentes" opciones={ACCESSORIES_OPTIONS} valor={accessories} onChange={setAccessories} />
                    )}
                </div>
            </div>
        </Modal>
    );
}
