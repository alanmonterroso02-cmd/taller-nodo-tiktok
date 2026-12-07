/**
 * Piezas visuales compartidas de la serie Electrónica.
 * Todo es CSS/SVG, sin imágenes externas.
 */
import type { CSSProperties, ReactNode } from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../../configElectronica";
import { POPPINS } from "../../fonts";

export const usePop = (delay = 0, stiffness = 190, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness, mass: 0.55 },
    durationInFrames: 22,
  });
  return {
    p,
    scale: interpolate(p, [0, 0.65, 1], [0.4, 1.14, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    opacity: interpolate(p, [0, 0.25, 1], [0, 1, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    y: interpolate(p, [0, 1], [36, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  };
};

export const Titular: React.FC<{
  children: ReactNode;
  delay?: number;
  size?: number;
  top?: number;
  color?: string;
  align?: CSSProperties["textAlign"];
  maxWidth?: number;
}> = ({
  children,
  delay = 0,
  size = 92,
  top = 150,
  color = COLORS.white,
  align = "center",
  maxWidth = 900,
}) => {
  const { scale, opacity, y } = usePop(delay, 170, 12);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        paddingLeft: 90,
        paddingRight: 90,
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth,
          textAlign: align,
          fontFamily: POPPINS,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 0.94,
          letterSpacing: -3,
          color,
          textTransform: "uppercase",
          textShadow: `0 8px 0 ${COLORS.bgDeep}, 0 0 44px rgba(34,197,94,0.3)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Etiqueta: React.FC<{
  children: ReactNode;
  delay?: number;
  color?: string;
  size?: number;
  style?: CSSProperties;
}> = ({ children, delay = 0, color = COLORS.cyan, size = 56, style }) => {
  const { scale, opacity } = usePop(delay, 240, 10);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 22px",
        borderRadius: 18,
        border: `3px solid ${color}`,
        background: "rgba(7,13,26,0.86)",
        boxShadow: `0 0 26px ${color}44, 0 8px 0 ${COLORS.bgDeep}`,
        fontFamily: POPPINS,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: -1.5,
        textAlign: "center",
        color: COLORS.white,
        opacity,
        transform: `scale(${scale})`,
        textTransform: "uppercase",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Panel: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}> = ({ x, y, width, height, color = COLORS.cyan, children, delay = 0, style }) => {
  const { opacity, scale } = usePop(delay, 150, 13);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 30,
        border: `3px solid ${color}66`,
        background: "rgba(17,28,51,0.82)",
        boxShadow: `inset 0 0 40px ${color}12, 0 18px 40px rgba(0,0,0,0.35)`,
        opacity,
        transform: `scale(${scale})`,
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Palomita: React.FC<{
  x: number;
  y: number;
  size?: number;
  delay?: number;
  color?: string;
}> = ({ x, y, size = 110, delay = 0, color = COLORS.green }) => {
  const { scale, opacity } = usePop(delay, 260, 9);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `scale(${scale})`,
        filter: `drop-shadow(0 0 18px ${color})`,
      }}
    >
      <circle cx={50} cy={50} r={42} fill="rgba(7,13,26,0.78)" stroke={color} strokeWidth={7} />
      <path d="M28 52 L44 68 L74 34" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Equis: React.FC<{
  x: number;
  y: number;
  size?: number;
  delay?: number;
  color?: string;
}> = ({ x, y, size = 130, delay = 0, color = "#ef4444" }) => {
  const { scale, opacity } = usePop(delay, 260, 8);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `scale(${scale})`,
        filter: `drop-shadow(0 0 22px ${color})`,
      }}
    >
      <circle cx={50} cy={50} r={42} fill="rgba(7,13,26,0.72)" stroke={color} strokeWidth={7} />
      <path d="M30 30 L70 70 M70 30 L30 70" stroke={color} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

export const Chispas: React.FC<{
  x: number;
  y: number;
  frame: number;
  start: number;
  count?: number;
  radius?: number;
  color?: string;
}> = ({ x, y, frame, start, count = 14, radius = 130, color = COLORS.yellow }) => {
  const t = (frame - start) / 26;
  if (t < 0 || t > 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const ang = (i / count) * Math.PI * 2 + 0.4;
        const d = radius * (0.45 + t * 0.9);
        return (
          <div
            key={`chispa-${i}`}
            style={{
              position: "absolute",
              left: Math.cos(ang) * d,
              top: Math.sin(ang) * d,
              width: i % 3 === 0 ? 12 : 7,
              height: i % 3 === 0 ? 12 : 7,
              borderRadius: i % 2 ? "50%" : 2,
              background: i % 3 === 2 ? COLORS.white : color,
              opacity: 1 - t,
              transform: `rotate(${(ang * 180) / Math.PI}deg)`,
              boxShadow: `0 0 14px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

export const Humo: React.FC<{
  x: number;
  y: number;
  frame: number;
  start: number;
}> = ({ x, y, frame, start }) => {
  const t = (frame - start) / 55;
  if (t < 0 || t > 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      {Array.from({ length: 6 }, (_, i) => {
        const local = Math.max(0, t - i * 0.07);
        return (
          <div
            key={`humo-${i}`}
            style={{
              position: "absolute",
              left: Math.sin(i * 2.1 + t * 5) * 26,
              top: -local * 190 - i * 8,
              width: 34 + local * 44,
              height: 34 + local * 44,
              borderRadius: "50%",
              background: "rgba(148,163,184,0.32)",
              filter: "blur(6px)",
              opacity: Math.max(0, 0.75 - local) * (1 - t),
            }}
          />
        );
      })}
    </div>
  );
};

export const Destello: React.FC<{
  frame: number;
  start: number;
  color?: string;
}> = ({ frame, start, color = COLORS.yellow }) => {
  const t = interpolate(frame, [start, start + 4, start + 16], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: color,
        opacity: t,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};
