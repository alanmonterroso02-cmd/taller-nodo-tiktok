/**
 * Chip SVG reutilizable.
 * Compatible con la composición Microcontrolador (draw, pinProgress, glow,
 * variant="cutaway" y children) y con RegresoTikTok (litPins/color).
 */
import type { ReactNode } from "react";
import { interpolate } from "remotion";
import { COLORS } from "../configElectronica";

type ChipProps = {
  size?: number;
  /** Versión TikTok: cuántos pines están encendidos (0-16). */
  litPins?: number;
  color?: string;
  label?: string;
  /** Composición anterior: progreso de dibujo 0-1. */
  draw?: number;
  /** Composición anterior: progreso de encendido de pines 0-1. */
  pinProgress?: number;
  /** Composición anterior: intensidad del resplandor. */
  glow?: number;
  /** Composición anterior: variante con ventana interior. */
  variant?: "solid" | "cutaway";
  children?: ReactNode;
};

export const Chip: React.FC<ChipProps> = ({
  size = 240,
  litPins = 0,
  color = COLORS.green,
  label = "MCU",
  draw = 1,
  pinProgress,
  glow = 1,
  variant = "solid",
  children,
}) => {
  const pinesLaterales = [0, 1, 2, 3];
  const pinesArribaAbajo = [0, 1, 2, 3];
  const pinesEncendidos =
    pinProgress !== undefined
      ? Math.round(interpolate(pinProgress, [0, 1], [0, 16]))
      : litPins;

  const pinActivo = (indice: number) => indice < pinesEncendidos;
  const entrada = interpolate(draw, [0, 1], [0.74, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacidadEntrada = interpolate(draw, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        opacity: opacidadEntrada,
        transform: `scale(${entrada})`,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        style={{
          filter: `drop-shadow(0 0 ${size * 0.13 * glow}px ${color})`,
          overflow: "visible",
        }}
      >
        {/* Pines izquierda y derecha */}
        {pinesLaterales.map((i) => {
          const y = 58 + i * 24;
          return (
            <g key={`lado-${i}`}>
              <rect
                x={14}
                y={y}
                width={30}
                height={12}
                rx={4}
                fill={pinActivo(i * 2) ? color : "#334155"}
              />
              <rect
                x={156}
                y={y}
                width={30}
                height={12}
                rx={4}
                fill={pinActivo(i * 2 + 1) ? color : "#334155"}
              />
            </g>
          );
        })}

        {/* Pines arriba y abajo */}
        {pinesArribaAbajo.map((i) => {
          const x = 58 + i * 24;
          return (
            <g key={`vertical-${i}`}>
              <rect
                x={x}
                y={14}
                width={12}
                height={30}
                rx={4}
                fill={pinActivo(8 + i * 2) ? color : "#334155"}
              />
              <rect
                x={x}
                y={156}
                width={12}
                height={30}
                rx={4}
                fill={pinActivo(9 + i * 2) ? color : "#334155"}
              />
            </g>
          );
        })}

        {/* Cuerpo del chip */}
        <rect
          x={40}
          y={40}
          width={120}
          height={120}
          rx={16}
          fill="#071b12"
          stroke={color}
          strokeWidth={6}
        />
        <rect
          x={52}
          y={52}
          width={96}
          height={96}
          rx={10}
          fill={variant === "cutaway" ? "#0f172a" : "#0b1220"}
          stroke={COLORS.cyan}
          strokeWidth={2}
          opacity={0.85}
        />

        {/* Núcleo brillante */}
        <circle
          cx={100}
          cy={100}
          r={38}
          fill={color}
          opacity={0.12 + Math.min(pinesEncendidos, 16) * 0.012}
        />
        {variant === "solid" ? (
          <>
            <rect x={82} y={86} width={36} height={28} rx={4} fill={color} opacity={0.9} />
            {label ? (
              <text
                x={100}
                y={126}
                textAnchor="middle"
                fill={COLORS.white}
                fontSize={16}
                fontFamily="monospace"
                fontWeight={700}
              >
                {label}
              </text>
            ) : null}
          </>
        ) : null}

        {/* Esquinas tipo circuito */}
        <path
          d="M 28 48 H 40 M 28 152 H 40 M 160 48 H 172 M 160 152 H 172"
          stroke={COLORS.cyan}
          strokeWidth={2}
          opacity={0.5}
        />
      </svg>

      {/* Contenido interior para la variante cutaway */}
      {variant === "cutaway" && children ? (
        <div
          style={{
            position: "absolute",
            left: "26%",
            top: "26%",
            width: "48%",
            height: "48%",
            display: "flex",
            alignItems: "stretch",
            justifyContent: "stretch",
            pointerEvents: "none",
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};
