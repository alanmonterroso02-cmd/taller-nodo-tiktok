/**
 * Iconos SVG del pipeline diario. Sin imágenes externas ni emojis: en Linux
 * los emojis no siempre están instalados y el render se vería distinto.
 */
import type { IconoNombre } from "./types";

type Props = {
  nombre: IconoNombre;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
};

const PATHS: Record<IconoNombre, React.ReactNode> = {
  bolt: <path d="M56 5 22 55h22l-6 40 40-58H54l2-32Z" />,
  chip: (
    <>
      <rect x="26" y="26" width="48" height="48" rx="9" />
      <rect x="39" y="39" width="22" height="22" rx="4" />
      <path d="M40 26V12M60 26V12M40 88V74M60 88V74M26 40H12M26 60H12M88 40H74M88 60H74" />
    </>
  ),
  warning: (
    <>
      <path d="M50 10 92 86H8L50 10Z" />
      <path d="M50 36v24" />
      <circle cx="50" cy="72" r="3" fill="currentColor" stroke="none" />
    </>
  ),
  check: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M28 52l15 15 30-34" />
    </>
  ),
  led: (
    <>
      <path d="M30 34a26 26 0 1 1 40 0v18H30V34Z" />
      <path d="M32 66h36M34 76h32M40 86h20" />
      <path d="M76 20l14-12M82 36l16-4" />
    </>
  ),
  board: (
    <>
      <rect x="10" y="26" width="80" height="50" rx="6" />
      <path d="M28 26v50M72 26v50" strokeDasharray="5 6" />
      <circle cx="50" cy="44" r="5" />
      <path d="M10 88h80" />
    </>
  ),
  water: <path d="M50 8C34 32 24 46 24 60a26 26 0 0 0 52 0c0-14-10-28-26-52Z" />,
  fire: (
    <>
      <path d="M50 6c14 20 30 30 30 50a30 30 0 0 1-60 0c0-12 6-21 14-30 3 8 8 12 14 14-2-12-2-24 2-34Z" />
      <path d="M50 56c6 8 10 13 10 20a10 10 0 0 1-20 0c0-7 4-12 10-20Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M50 24v30l20 12" />
    </>
  ),
  wifi: (
    <>
      <path d="M8 40a60 60 0 0 1 84 0M24 58a38 38 0 0 1 52 0M39 74a15 15 0 0 1 22 0" />
      <circle cx="50" cy="88" r="4" fill="currentColor" stroke="none" />
    </>
  ),
  code: <path d="M34 24 8 50l26 26M66 24l26 26-26 26M58 14 42 86" />,
  arrow: <path d="M12 50h72M60 24l26 26-26 26" />,
  spark: (
    <path d="M50 6l9 29 29 9-29 9-9 29-9-29-29-9 29-9 9-29Z" />
  ),
};

export const Icono: React.FC<Props> = ({
  nombre,
  size = 260,
  color = "#22c55e",
  strokeWidth = 6,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", ...style }}
    >
      {PATHS[nombre] ?? PATHS.spark}
    </svg>
  );
};
