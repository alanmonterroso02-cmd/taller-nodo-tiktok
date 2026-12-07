import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "./theme";

/** Fondo común: azul marino, rejilla tenue, glows y viñeta. */
export const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const desplazamiento = (frame * 1.4) % 90;
  const pulso = interpolate(frame % 120, [0, 60, 120], [0.35, 0.68, 0.35]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <AbsoluteFill
        style={{
          opacity: 0.2,
          backgroundImage:
            "linear-gradient(rgba(34,197,94,0.24) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.2) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          backgroundPosition: `0px ${desplazamiento}px`,
          maskImage:
            "radial-gradient(circle at 50% 45%, black 20%, transparent 78%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px 700px at 14% 18%, ${COLORS.greenSoft}, transparent 70%)`,
          opacity: pulso,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(780px 780px at 88% 78%, ${COLORS.cyanSoft}, transparent 72%)`,
          opacity: pulso,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 38%, rgba(0,0,0,0.72) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 42,
          top: 250,
          bottom: 300,
          width: 3,
          background: `linear-gradient(transparent, ${COLORS.green}, transparent)`,
          opacity: 0.45,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 42,
          top: 250,
          bottom: 300,
          width: 3,
          background: `linear-gradient(transparent, ${COLORS.cyan}, transparent)`,
          opacity: 0.45,
        }}
      />
    </AbsoluteFill>
  );
};
