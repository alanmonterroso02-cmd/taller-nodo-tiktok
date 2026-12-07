/**
 * Dibujos SVG de la serie Electrónica: agua, LED, resistencia, pila,
 * medidor y tuberías. Formas simples, sin imágenes externas.
 */
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../../configElectronica";
import { POPPINS } from "../../fonts";
import { Chispas, Humo } from "./ui";

/* ---------------------------------------------------------- */
/*  TANQUE DE AGUA                                            */
/* ---------------------------------------------------------- */

export const Tanque: React.FC<{
  x: number;
  y: number;
  width?: number;
  /** 0 = vacío, 1 = lleno. */
  nivel: number;
  chorro?: "fuerte" | "debil" | "normal";
  color?: string;
  etiqueta?: string;
}> = ({ x, y, width = 240, nivel, chorro = "normal", color = COLORS.cyan, etiqueta }) => {
  const frame = useCurrentFrame();
  const height = width * 1.25;
  const aguaY = 190 - nivel * 138;
  const gotas = chorro === "fuerte" ? 7 : chorro === "debil" ? 2 : 4;
  const longitud = chorro === "fuerte" ? 96 : chorro === "debil" ? 42 : 70;

  return (
    <div style={{ position: "absolute", left: x, top: y, width, height }}>
      <svg width={width} height={height} viewBox="0 0 240 300" style={{ overflow: "visible" }}>
        {/* Tubería que baja */}
        <rect x={106} y={190} width={28} height={96} rx={6} fill={COLORS.surfaceAlt} stroke={color} strokeWidth={4} />
        <rect x={112} y={190} width={16} height={96} rx={4} fill={color} opacity={0.22} />
        {/* Tanque */}
        <rect x={24} y={16} width={192} height={188} rx={18} fill="rgba(7,13,26,0.72)" stroke={color} strokeWidth={6} />
        <rect
          x={32}
          y={aguaY}
          width={176}
          height={Math.max(0, 198 - aguaY)}
          rx={10}
          fill={color}
          opacity={0.55}
        />
        <path
          d={`M 32 ${aguaY + 6} Q 70 ${aguaY - 8} 110 ${aguaY + 4} T 208 ${aguaY + 2}`}
          fill="none"
          stroke={COLORS.white}
          strokeWidth={3}
          opacity={0.55}
        />
        <rect x={24} y={16} width={192} height={188} rx={18} fill="none" stroke={color} strokeWidth={6} />
        <rect x={58} y={6} width={124} height={14} rx={6} fill={color} opacity={0.65} />
        {/* Agua que cae */}
        {Array.from({ length: gotas }, (_, i) => {
          const t = ((frame / (chorro === "fuerte" ? 7 : 12) + i / gotas) % 1);
          return (
            <g key={`gota-${i}`} opacity={1 - t * 0.55}>
              <circle
                cx={120 + Math.sin(i * 2 + frame / 6) * (chorro === "debil" ? 1.5 : 4)}
                cy={206 + t * longitud}
                r={chorro === "fuerte" ? 7 : 4}
                fill={color}
              />
              <rect
                x={118}
                y={206 + t * longitud - 14}
                width={4}
                height={10}
                rx={2}
                fill={color}
                opacity={0.5}
              />
            </g>
          );
        })}
        {/* Ondas al caer */}
        <ellipse cx={120} cy={218 + longitud} rx={chorro === "debil" ? 14 : 26} ry={5} fill={color} opacity={0.28} />
        {etiqueta ? (
          <text
            x={120}
            y={272}
            textAnchor="middle"
            fill={COLORS.white}
            fontFamily={POPPINS}
            fontWeight={800}
            fontSize={26}
            letterSpacing={-0.5}
          >
            {etiqueta}
          </text>
        ) : null}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  LED                                                       */
/* ---------------------------------------------------------- */

export type EstadoLed = "apagado" | "encendido" | "quemado";

export const Led: React.FC<{
  x: number;
  y: number;
  size?: number;
  estado: EstadoLed;
  frame: number;
  brillo?: number;
}> = ({ x, y, size = 180, estado, frame, brillo = 1 }) => {
  const alto = size * 1.3;
  const pulso = 0.72 + Math.abs(Math.sin(frame / 6)) * 0.28 * brillo;
  const color = estado === "quemado" ? "#475569" : estado === "encendido" ? COLORS.yellow : "#64748b";
  const centroX = x + size / 2;
  const centroY = y + size * 0.52;

  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: size, height: alto }}>
        <svg width={size} height={alto} viewBox="0 0 160 208" style={{ overflow: "visible" }}>
          {/* Patas */}
          <rect x={54} y={108} width={9} height={86} rx={4} fill="#94a3b8" />
          <rect x={98} y={108} width={9} height={72} rx={4} fill="#94a3b8" />
          <rect x={45} y={184} width={27} height={6} rx={3} fill="#cbd5e1" />
          <rect x={93} y={172} width={27} height={6} rx={3} fill="#cbd5e1" />
          {/* Cuerpo */}
          <path
            d="M 38 54 Q 38 18 80 18 Q 122 18 122 54 L 122 82 Q 122 118 80 122 Q 38 118 38 82 Z"
            fill={color}
            stroke={COLORS.bgDeep}
            strokeWidth={6}
            opacity={estado === "apagado" ? 0.9 : 1}
            style={{
              filter:
                estado === "encendido"
                  ? `drop-shadow(0 0 ${26 * pulso}px ${COLORS.yellow})`
                  : estado === "quemado"
                    ? "drop-shadow(0 0 8px #000)"
                    : "none",
            }}
          />
          <ellipse cx={64} cy={46} rx={18} ry={24} fill={COLORS.white} opacity={estado === "apagado" ? 0.18 : 0.55} />
          {estado === "quemado" ? (
            <>
              <path d="M 54 62 L 70 82 M 74 60 L 64 88 M 94 66 L 84 92" stroke={COLORS.bgDeep} strokeWidth={6} strokeLinecap="round" />
              <circle cx={86} cy={90} r={9} fill={COLORS.bgDeep} />
            </>
          ) : null}
          {estado === "encendido" ? (
            <g stroke={COLORS.yellow} strokeWidth={5} strokeLinecap="round" opacity={0.7 + 0.3 * pulso}>
              <path d="M 132 40 L 148 32" />
              <path d="M 136 64 L 154 64" />
              <path d="M 130 88 L 148 98" />
              <path d="M 28 40 L 12 32" />
              <path d="M 24 64 L 6 64" />
              <path d="M 30 88 L 12 98" />
            </g>
          ) : null}
        </svg>
      </div>
      {estado === "quemado" ? (
        <>
          <Chispas x={centroX} y={centroY} frame={frame} start={0} count={12} radius={100} />
          <Humo x={centroX} y={centroY - 10} frame={frame} start={0} />
        </>
      ) : null}
    </>
  );
};

/* ---------------------------------------------------------- */
/*  RESISTENCIA                                               */
/* ---------------------------------------------------------- */

export const Resistencia: React.FC<{
  x: number;
  y: number;
  width?: number;
  vertical?: boolean;
  color?: string;
}> = ({ x, y, width = 220, vertical = false, color = COLORS.yellow }) => {
  const height = width * 0.34;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        transform: vertical ? `rotate(90deg)` : undefined,
        transformOrigin: "50% 50%",
        filter: `drop-shadow(0 0 14px ${color}44)`,
      }}
    >
      <svg width={width} height={height} viewBox="0 0 220 75" style={{ overflow: "visible" }}>
        <path d="M 6 38 H 44" stroke="#94a3b8" strokeWidth={7} strokeLinecap="round" />
        <path d="M 176 38 H 214" stroke="#94a3b8" strokeWidth={7} strokeLinecap="round" />
        <rect x={40} y={12} width={140} height={52} rx={22} fill="#d6c4a3" stroke={COLORS.bgDeep} strokeWidth={5} />
        <rect x={58} y={12} width={14} height={52} fill={COLORS.rojo} opacity={0.9} />
        <rect x={82} y={12} width={14} height={52} fill={COLORS.rojo} opacity={0.9} />
        <rect x={106} y={12} width={14} height={52} fill="#7c3f12" opacity={0.9} />
        <rect x={140} y={12} width={12} height={52} fill={color} opacity={0.9} />
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  PILA / FUENTE                                             */
/* ---------------------------------------------------------- */

export const Pila: React.FC<{
  x: number;
  y: number;
  width?: number;
  color?: string;
  polaridad?: boolean;
}> = ({ x, y, width = 170, color = COLORS.green, polaridad = true }) => {
  const height = width * 0.55;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height }}>
      <svg width={width} height={height} viewBox="0 0 170 94" style={{ overflow: "visible" }}>
        <rect x={10} y={18} width={118} height={58} rx={10} fill={COLORS.surfaceAlt} stroke={color} strokeWidth={5} />
        <rect x={128} y={34} width={20} height={26} rx={5} fill={color} />
        <rect x={22} y={28} width={18} height={38} rx={3} fill={color} opacity={0.45} />
        <text x={69} y={57} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={30}>
          +
        </text>
        {polaridad ? (
          <>
            <text x={14} y={12} fill={COLORS.yellow} fontFamily={POPPINS} fontWeight={800} fontSize={20}>
              POSITIVO
            </text>
            <text x={116} y={12} fill={COLORS.cyan} fontFamily={POPPINS} fontWeight={800} fontSize={20}>
              GND
            </text>
          </>
        ) : null}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  MEDIDOR DE PRESIÓN / CAUDAL                               */
/* ---------------------------------------------------------- */

export const Medidor: React.FC<{
  x: number;
  y: number;
  size?: number;
  valor: number;
  etiqueta: string;
  unidad: string;
  color?: string;
}> = ({ x, y, size = 230, valor, etiqueta, unidad, color = COLORS.green }) => {
  const frame = useCurrentFrame();
  const oscilacion = Math.sin(frame / 8) * 0.05;
  const v = Math.max(0, Math.min(1, valor + oscilacion));
  const ang = -120 + v * 240;
  const rad = (ang * Math.PI) / 180;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.08 }}>
      <svg width={size} height={size * 1.08} viewBox="0 0 220 238" style={{ overflow: "visible" }}>
        <circle cx={110} cy={110} r={88} fill="rgba(7,13,26,0.82)" stroke={color} strokeWidth={5} />
        <path d="M 36 150 A 88 88 0 1 1 184 150" fill="none" stroke={COLORS.surfaceAlt} strokeWidth={14} />
        <path
          d="M 36 150 A 88 88 0 1 1 184 150"
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeDasharray={`${v * 276} 276`}
          opacity={0.85}
        />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (-120 + i * 40) * (Math.PI / 180);
          return (
            <line
              key={`marca-${i}`}
              x1={110 + Math.cos(a) * 68}
              y1={110 + Math.sin(a) * 68}
              x2={110 + Math.cos(a) * 80}
              y2={110 + Math.sin(a) * 80}
              stroke={COLORS.muted}
              strokeWidth={4}
            />
          );
        })}
        <line
          x1={110}
          y1={110}
          x2={110 + Math.cos(rad) * 66}
          y2={110 + Math.sin(rad) * 66}
          stroke={COLORS.yellow}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <circle cx={110} cy={110} r={10} fill={COLORS.yellow} />
        <text x={110} y={216} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={24}>
          {etiqueta}
        </text>
        <text x={110} y={54} textAnchor="middle" fill={color} fontFamily={POPPINS} fontWeight={800} fontSize={22}>
          {unidad}
        </text>
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  TUBERÍA CON FLUJO                                         */
/* ---------------------------------------------------------- */

export const TuberiaFlujo: React.FC<{
  x: number;
  y: number;
  width?: number;
  flujo: number;
  angosta?: boolean;
  color?: string;
  reventada?: boolean;
}> = ({ x, y, width = 380, flujo, angosta = false, color = COLORS.cyan, reventada = false }) => {
  const frame = useCurrentFrame();
  const height = width * 0.42;
  const cuello = angosta ? 20 : 58;
  const bolitas = reventada ? 3 : Math.round(flujo * 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height }}>
      <svg width={width} height={height} viewBox="0 0 380 160" style={{ overflow: "visible" }}>
        <path
          d={`M 8 56 H 140 Q 190 56 190 80 Q 190 104 140 104 H 8`}
          fill="none"
          stroke={COLORS.surfaceAlt}
          strokeWidth={64}
          strokeLinecap="round"
        />
        <path
          d={`M 8 56 H 140 Q 190 56 190 80 Q 190 104 140 104 H 8`}
          fill="none"
          stroke={color}
          strokeWidth={cuello}
          strokeLinecap="round"
          opacity={0.35}
        />
        <path
          d={`M 240 80 H 372`}
          stroke={COLORS.surfaceAlt}
          strokeWidth={64}
          strokeLinecap="round"
        />
        <path d="M 240 80 H 372" stroke={color} strokeWidth={cuello} strokeLinecap="round" opacity={0.35} />
        {Array.from({ length: bolitas }, (_, i) => {
          const t = ((frame / (flujo > 0.6 ? 16 : 28) + i / Math.max(1, bolitas)) % 1);
          const px = 20 + t * 340;
          const py = 80 + Math.sin(t * Math.PI * 2) * 5;
          return <circle key={`bolita-${i}`} cx={px} cy={py} r={angosta ? 7 : 10} fill={color} opacity={0.95} />;
        })}
        {reventada ? (
          <g>
            <path d="M 250 34 L 238 12 M 270 32 L 276 6 M 292 36 L 310 10" stroke={COLORS.yellow} strokeWidth={6} strokeLinecap="round" />
            <path d="M 246 126 L 232 150 M 272 128 L 282 154" stroke={COLORS.yellow} strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  FLECHA CON ETIQUETA                                       */
/* ---------------------------------------------------------- */

export const Flecha: React.FC<{
  x: number;
  y: number;
  width?: number;
  color?: string;
  label?: string;
  progreso?: number;
  vertical?: boolean;
}> = ({ x, y, width = 260, color = COLORS.yellow, label, progreso = 1, vertical = false }) => {
  const height = width * 0.42;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        transform: vertical ? "rotate(90deg)" : undefined,
        transformOrigin: "50% 50%",
        opacity: interpolate(progreso, [0, 0.15, 1], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        filter: `drop-shadow(0 0 16px ${color}66)`,
      }}
    >
      <svg width={width} height={height} viewBox="0 0 260 110" style={{ overflow: "visible" }}>
        <line x1={10} y1={55} x2={10 + 218 * progreso} y2={55} stroke={color} strokeWidth={11} strokeLinecap="round" />
        <path
          d={`M ${232 * progreso} 20 L 252 55 L ${232 * progreso} 90 Z`}
          fill={color}
          opacity={progreso > 0.85 ? 1 : 0}
        />
        {label ? (
          <text x={130} y={34} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={30}>
            {label}
          </text>
        ) : null}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------- */
/*  ETIQUETA CON LÍNEA GUÍA                                   */
/* ---------------------------------------------------------- */

export const EtiquetaGuia: React.FC<{
  x: number;
  y: number;
  toX: number;
  toY: number;
  children: ReactNode;
  color?: string;
  delay?: number;
  size?: number;
  align?: "left" | "right";
}> = ({ x, y, toX, toY, children, color = COLORS.cyan, delay = 0, size = 54, align = "left" }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - delay, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t <= 0) return null;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", overflow: "visible" }}>
        <line x1={x + (align === "left" ? 0 : 0)} y1={y + 30} x2={toX} y2={toY} stroke={color} strokeWidth={3} opacity={0.75} strokeDasharray="8 7" />
        <circle cx={toX} cy={toY} r={9} fill={color} opacity={0.9} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          maxWidth: 520,
          padding: "6px 14px",
          borderRadius: 12,
          background: "rgba(7,13,26,0.9)",
          border: `2px solid ${color}aa`,
          color: COLORS.white,
          fontFamily: POPPINS,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: -1,
          textAlign: align,
          textTransform: "uppercase",
          opacity: t,
          transform: `translateX(${(1 - t) * (align === "left" ? -16 : 16)}px)`,
        }}
      >
        {children}
      </div>
    </>
  );
};
