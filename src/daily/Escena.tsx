import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { POPPINS } from "../fonts";
import { Icono } from "./Icono";
import { ACENTOS, ACENTOS_SOFT, COLORS, SAFE_ZONE } from "./theme";
import type { DailyScene } from "./types";

const tamanoTitulo = (lineas: string[]) => {
  const largo = Math.max(...lineas.map((l) => l.length), 1);
  if (largo <= 8) return 132;
  if (largo <= 11) return 116;
  if (largo <= 15) return 98;
  return 84;
};

/** Una escena genérica: kicker, titular enorme, icono y dato opcional. */
export const Escena: React.FC<{ escena: DailyScene; indice: number }> = ({
  escena,
  indice,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const acento = ACENTOS[escena.acento] ?? COLORS.green;
  const suave = ACENTOS_SOFT[escena.acento] ?? COLORS.greenSoft;

  const entrada = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 120, mass: 0.8 },
    durationInFrames: 22,
  });
  const salida = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        opacity: salida,
        transform: `translateY(${(1 - entrada) * 46}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -120,
          top: 330,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${suave}, transparent 68%)`,
          opacity: 0.9,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          top: 200,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: 3,
            color: COLORS.bgDeep,
            background: acento,
            padding: "12px 26px",
            borderRadius: 999,
            textTransform: "uppercase",
            boxShadow: `0 0 34px ${suave}`,
          }}
        >
          {escena.kicker}
        </div>
        <div
          style={{
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: 4,
            color: COLORS.muted,
          }}
        >
          {String(indice + 1).padStart(2, "0")}/04
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 40,
          top: 470,
          opacity: 0.32,
          transform: `rotate(${interpolate(entrada, [0, 1], [-14, -6])}deg) scale(${interpolate(entrada, [0, 1], [0.7, 1])})`,
        }}
      >
        <Icono nombre={escena.icono} size={430} color={acento} strokeWidth={4} />
      </div>

      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          top: 520,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 4,
        }}
      >
        {escena.titulo.map((linea, i) => {
          const pop = spring({
            frame: frame - 8 - i * 7,
            fps,
            config: { damping: 11, stiffness: 190, mass: 0.55 },
            durationInFrames: 18,
          });
          return (
            <div
              key={`${linea}-${i}`}
              style={{
                fontFamily: POPPINS,
                fontWeight: 800,
                fontSize: tamanoTitulo(escena.titulo),
                lineHeight: 0.94,
                letterSpacing: -4,
                textTransform: "uppercase",
                color: i === 0 ? acento : COLORS.white,
                opacity: interpolate(pop, [0, 1], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                transform: `translateY(${(1 - pop) * 60}px) scale(${interpolate(pop, [0, 0.7, 1], [0.6, 1.06, 1])})`,
                textShadow: `0 8px 0 ${COLORS.bgDeep}, 0 0 44px ${suave}`,
              }}
            >
              {linea}
            </div>
          );
        })}
      </div>

      {escena.dato ? (
        <div
          style={{
            position: "absolute",
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            bottom: 430,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: POPPINS,
              fontWeight: 800,
              fontSize: 34,
              lineHeight: 1.15,
              textAlign: "center",
              color: COLORS.white,
              background: "rgba(15, 23, 42, 0.9)",
              border: `3px solid ${acento}`,
              borderRadius: 22,
              padding: "16px 28px",
              boxShadow: `0 0 36px ${suave}`,
            }}
          >
            {escena.dato}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
