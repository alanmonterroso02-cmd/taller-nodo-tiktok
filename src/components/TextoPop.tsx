/**
 * Texto con entrada tipo TikTok: rebote, escala y opacidad.
 * También exporta useSacudida() para temblar la pantalla en los golpes.
 */
import type { CSSProperties, ReactNode } from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../configElectronica";
import { POPPINS } from "../fonts";

type TextoPopProps = {
  children: ReactNode;
  delay?: number;
  size?: number;
  color?: string;
  maxWidth?: number;
  align?: CSSProperties["textAlign"];
  lineHeight?: number;
  letterSpacing?: number;
  style?: CSSProperties;
};

export const TextoPop: React.FC<TextoPopProps> = ({
  children,
  delay = 0,
  size = 96,
  color = COLORS.white,
  maxWidth = 840,
  align = "center",
  lineHeight = 0.98,
  letterSpacing = -3,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = spring({
    frame: frame - delay,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.55 },
    durationInFrames: 20,
  });

  const escala = interpolate(entrada, [0, 0.65, 1], [0.35, 1.16, 1]);
  const desplazamiento = interpolate(entrada, [0, 1], [80, 0]);
  const rotacion = interpolate(entrada, [0, 0.55, 1], [-5, 2, 0]);
  const opacidad = interpolate(frame, [delay, delay + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        maxWidth,
        margin: "0 auto",
        textAlign: align,
        fontFamily: POPPINS,
        fontWeight: 800,
        fontSize: size,
        lineHeight,
        letterSpacing,
        color,
        opacity: opacidad,
        transform: `translateY(${desplazamiento}px) scale(${escala}) rotate(${rotacion}deg)`,
        textShadow: `0 8px 0 ${COLORS.bgDeep}, 0 0 40px rgba(34, 197, 94, 0.28)`,
        textTransform: "uppercase",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Devuelve una sacudida que decae después de un golpe.
 * Se usa para mover toda la escena unos píxeles durante 12-18 frames.
 */
export const useSacudida = (frameGolpe: number, intensidad = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const golpe = spring({
    frame: frame - frameGolpe,
    fps,
    config: { damping: 9, stiffness: 240, mass: 0.5 },
    durationInFrames: 18,
  });

  const activo = frame >= frameGolpe ? 1 : 0;
  const decaimiento = (1 - golpe) * activo;
  const t = frame - frameGolpe;

  return {
    x: Math.sin(t * 3.2) * intensidad * decaimiento,
    y: Math.cos(t * 4.1) * intensidad * 0.7 * decaimiento,
    rotacion: Math.sin(t * 2.6) * intensidad * 0.12 * decaimiento,
  };
};
