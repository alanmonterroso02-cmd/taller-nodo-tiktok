/**
 * PROTOBOARD reutilizable — SVG puro.
 *
 * - 10 columnas × 5 agujeros por mitad (la ranura central separa las mitades).
 * - Rieles laterales para positivo y GND.
 * - Se puede resaltar una columna, un riel o la ranura.
 * - Se pueden colocar un cable de GPIO, una resistencia de 220 Ω, un LED
 *   y un cable a GND, cada uno con su propio "pop".
 *
 * Sirve para todos los videos de la serie Electrónica.
 */
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../configElectronica";
import { POPPINS } from "../fonts";

export type PiezaProto = "cableGpio" | "resistencia" | "led" | "cableGnd";

export const PB = {
  vbW: 900,
  vbH: 460,
  colX: (col: number) => 150 + col * 58,
  /** fila 0-4 arriba, 5-9 abajo. */
  rowY: (row: number) => (row < 5 ? 60 + row * 38 : 270 + (row - 5) * 38),
  railPosX: 65,
  railGndX: 835,
  slotY: 241,
} as const;

type Props = {
  width?: number;
  columnaResaltada?: number | null;
  rielResaltado?: "positivo" | "gnd" | null;
  ranuraResaltada?: boolean;
  piezas?: Partial<Record<PiezaProto, boolean>>;
  aparicion?: Partial<Record<PiezaProto, number>>;
  ledEncendido?: boolean;
  mostrarSimbolos?: boolean;
};

export const Protoboard: React.FC<Props> = ({
  width = 880,
  columnaResaltada = null,
  rielResaltado = null,
  ranuraResaltada = false,
  piezas = {},
  aparicion = {},
  ledEncendido = false,
  mostrarSimbolos = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const height = width * (PB.vbH / PB.vbW);
  const pulso = 0.55 + Math.abs(Math.sin(frame / 8)) * 0.45;

  const pop = (pieza: PiezaProto) => {
    const delay = aparicion[pieza];
    if (!piezas[pieza]) return { opacity: 0, transform: undefined as string | undefined };
    if (delay === undefined) return { opacity: 1, transform: undefined };
    const p = spring({
      frame: frame - delay,
      fps,
      config: { damping: 9, stiffness: 220, mass: 0.45 },
      durationInFrames: 18,
    });
    const escala = interpolate(p, [0, 1], [0.2, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      opacity: interpolate(p, [0, 0.2, 1], [0, 1, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      transform: `scale(${escala})`,
    };
  };

  const cableGpio = pop("cableGpio");
  const resistencia = pop("resistencia");
  const led = pop("led");
  const cableGnd = pop("cableGnd");

  const col = columnaResaltada;
  const xCol = col === null ? 0 : PB.colX(col);

  return (
    <div style={{ width, height, filter: "drop-shadow(0 20px 34px rgba(0,0,0,0.5))" }}>
      <svg width={width} height={height} viewBox="0 0 900 460" style={{ overflow: "visible" }}>
        {/* Tabla */}
        <rect x={8} y={8} width={884} height={444} rx={30} fill={COLORS.surface} stroke={COLORS.cyan} strokeWidth={5} />
        <rect x={22} y={22} width={856} height={416} rx={22} fill="none" stroke={COLORS.cyan} strokeWidth={2} opacity={0.3} />

        {/* Rieles laterales */}
        <g
          style={{
            filter:
              rielResaltado === "positivo"
                ? `drop-shadow(0 0 ${12 * pulso}px ${COLORS.yellow})`
                : undefined,
          }}
        >
          <rect
            x={44}
            y={54}
            width={42}
            height={352}
            rx={20}
            fill={rielResaltado === "positivo" ? "rgba(250,204,21,0.3)" : COLORS.surfaceAlt}
            stroke={rielResaltado === "positivo" ? COLORS.yellow : COLORS.dim}
            strokeWidth={rielResaltado === "positivo" ? 5 : 3}
          />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={`riel-p-${i}`}>
              <circle cx={PB.railPosX} cy={78 + i * 38} r={9} fill={COLORS.bgDeep} stroke={COLORS.yellow} strokeWidth={3} />
              <circle cx={PB.railPosX} cy={78 + i * 38} r={3.5} fill={COLORS.yellow} />
            </g>
          ))}
          {mostrarSimbolos ? (
            <text x={65} y={40} textAnchor="middle" fill={COLORS.yellow} fontFamily={POPPINS} fontWeight={800} fontSize={28}>
              +
            </text>
          ) : null}
        </g>

        <g
          style={{
            filter:
              rielResaltado === "gnd"
                ? `drop-shadow(0 0 ${12 * pulso}px ${COLORS.cyan})`
                : undefined,
          }}
        >
          <rect
            x={814}
            y={54}
            width={42}
            height={352}
            rx={20}
            fill={rielResaltado === "gnd" ? "rgba(6,182,212,0.3)" : COLORS.surfaceAlt}
            stroke={rielResaltado === "gnd" ? COLORS.cyan : COLORS.dim}
            strokeWidth={rielResaltado === "gnd" ? 5 : 3}
          />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={`riel-g-${i}`}>
              <circle cx={PB.railGndX} cy={78 + i * 38} r={9} fill={COLORS.bgDeep} stroke={COLORS.cyan} strokeWidth={3} />
              <circle cx={PB.railGndX} cy={78 + i * 38} r={3.5} fill={COLORS.cyan} />
            </g>
          ))}
          {mostrarSimbolos ? (
            <text x={835} y={40} textAnchor="middle" fill={COLORS.cyan} fontFamily={POPPINS} fontWeight={800} fontSize={24}>
              GND
            </text>
          ) : null}
        </g>

        {/* Columna resaltada: 5 agujeros conectados */}
        {col !== null && col >= 0 && col < 10 ? (
          <>
            <rect
              x={xCol - 26}
              y={44}
              width={52}
              height={188}
              rx={24}
              fill="rgba(34,197,94,0.22)"
              stroke={COLORS.green}
              strokeWidth={3}
              strokeDasharray="8 6"
              opacity={0.95}
            />
            <rect
              x={xCol - 26}
              y={256}
              width={52}
              height={174}
              rx={24}
              fill="rgba(34,197,94,0.1)"
              stroke={COLORS.green}
              strokeWidth={2}
              strokeDasharray="8 6"
              opacity={0.6}
            />
          </>
        ) : null}

        {/* Ranura central */}
        <rect
          x={126}
          y={PB.slotY - 7}
          width={648}
          height={14}
          rx={7}
          fill={ranuraResaltada ? COLORS.yellow : COLORS.bgDeep}
          opacity={ranuraResaltada ? 0.85 : 1}
          style={{
            filter: ranuraResaltada ? `drop-shadow(0 0 ${10 * pulso}px ${COLORS.yellow})` : undefined,
          }}
        />

        {/* Agujeros */}
        {Array.from({ length: 10 }, (_, c) =>
          Array.from({ length: 10 }, (_, r) => {
            const activa = col === c;
            const color = activa ? COLORS.green : r < 5 ? COLORS.muted : COLORS.dim;
            return (
              <g key={`h-${c}-${r}`}>
                <circle cx={PB.colX(c)} cy={PB.rowY(r)} r={10} fill={COLORS.bgDeep} stroke={color} strokeWidth={3} opacity={0.95} />
                <circle cx={PB.colX(c)} cy={PB.rowY(r)} r={3.6} fill={activa ? COLORS.green : "#334155"} />
              </g>
            );
          }),
        )}

        {/* Cable desde GPIO */}
        <g opacity={cableGpio.opacity} style={{ transform: cableGpio.transform, transformOrigin: "150px 60px" }}>
          <path
            d={`M 26 34 C 90 34 110 ${PB.rowY(0)} ${PB.colX(2)} ${PB.rowY(0)}`}
            fill="none"
            stroke={COLORS.green}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <circle cx={PB.colX(2)} cy={PB.rowY(0)} r={12} fill={COLORS.green} />
          <text x={26} y={20} fill={COLORS.green} fontFamily={POPPINS} fontWeight={800} fontSize={22}>
            GPIO
          </text>
        </g>

        {/* Resistencia de 220 Ω, cruzando la ranura */}
        <g opacity={resistencia.opacity} style={{ transform: resistencia.transform, transformOrigin: `${PB.colX(2)}px ${PB.slotY}px` }}>
          <line x1={PB.colX(2)} y1={PB.rowY(4)} x2={PB.colX(2)} y2={PB.slotY - 40} stroke="#94a3b8" strokeWidth={8} />
          <line x1={PB.colX(2)} y1={PB.slotY + 40} x2={PB.colX(2)} y2={PB.rowY(5)} stroke="#94a3b8" strokeWidth={8} />
          <rect x={PB.colX(2) - 16} y={PB.slotY - 44} width={32} height={88} rx={14} fill="#d6c4a3" stroke={COLORS.bgDeep} strokeWidth={4} />
          <rect x={PB.colX(2) - 16} y={PB.slotY - 30} width={32} height={9} fill={COLORS.rojo} />
          <rect x={PB.colX(2) - 16} y={PB.slotY - 8} width={32} height={9} fill={COLORS.rojo} />
          <rect x={PB.colX(2) - 16} y={PB.slotY + 14} width={32} height={9} fill="#7c3f12" />
          <rect x={PB.colX(2) - 16} y={PB.slotY + 32} width={32} height={7} fill={COLORS.yellow} />
          <text x={PB.colX(2) + 26} y={PB.slotY - 24} fill={COLORS.yellow} fontFamily={POPPINS} fontWeight={800} fontSize={24}>
            220 Ω
          </text>
        </g>

        {/* LED */}
        <g opacity={led.opacity} style={{ transform: led.transform, transformOrigin: `${PB.colX(2)}px ${PB.rowY(7)}px` }}>
          <line x1={PB.colX(2)} y1={PB.rowY(6)} x2={PB.colX(2)} y2={PB.rowY(7) - 26} stroke="#94a3b8" strokeWidth={7} />
          <line x1={PB.colX(2)} y1={PB.rowY(7) + 24} x2={PB.colX(2)} y2={PB.rowY(8)} stroke="#94a3b8" strokeWidth={7} />
          <circle
            cx={PB.colX(2)}
            cy={PB.rowY(7)}
            r={30}
            fill={ledEncendido ? COLORS.yellow : "#334155"}
            stroke={COLORS.bgDeep}
            strokeWidth={5}
            style={{
              filter: ledEncendido ? `drop-shadow(0 0 ${18 * pulso}px ${COLORS.yellow})` : undefined,
            }}
          />
          <ellipse cx={PB.colX(2) - 9} cy={PB.rowY(7) - 9} rx={7} ry={9} fill={COLORS.white} opacity={0.5} />
          {ledEncendido ? (
            <g stroke={COLORS.yellow} strokeWidth={5} strokeLinecap="round" opacity={0.8}>
              <path d={`M ${PB.colX(2) + 36} ${PB.rowY(7) - 20} L ${PB.colX(2) + 50} ${PB.rowY(7) - 32}`} />
              <path d={`M ${PB.colX(2) + 38} ${PB.rowY(7)} L ${PB.colX(2) + 54} ${PB.rowY(7)}`} />
              <path d={`M ${PB.colX(2) + 36} ${PB.rowY(7) + 20} L ${PB.colX(2) + 50} ${PB.rowY(7) + 32}`} />
            </g>
          ) : null}
        </g>

        {/* Cable a GND */}
        <g opacity={cableGnd.opacity} style={{ transform: cableGnd.transform, transformOrigin: "835px 308px" }}>
          <path
            d={`M ${PB.colX(2)} ${PB.rowY(8)} C ${PB.colX(2) + 200} ${PB.rowY(8) + 40} ${PB.railGndX - 20} 330 ${PB.railGndX} 330`}
            fill="none"
            stroke={COLORS.cyan}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <circle cx={PB.railGndX} cy={330} r={12} fill={COLORS.cyan} />
        </g>
      </svg>
    </div>
  );
};
