import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { POPPINS } from "../fonts";
import { COLORS, SAFE_ZONE } from "./theme";
import type { DailyWord } from "./types";

type Props = {
  words: DailyWord[];
  highlights: string[];
  replacements?: Record<string, string>;
};

/**
 * Subtítulos palabra por palabra. A diferencia de la composición fija, aquí
 * las palabras llegan por props para que el pipeline diario cambie el guion
 * sin tocar el código.
 */
export const SubtituloDaily: React.FC<Props> = ({
  words,
  highlights,
  replacements = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const mostrar = (palabra: string) => replacements[palabra] ?? palabra;

  const lineas: DailyWord[][] = [];
  let i = 0;
  while (i < words.length) {
    const actual = words[i];
    const siguiente = words[i + 1];
    if (
      mostrar(actual.text).length > 14 ||
      !siguiente ||
      mostrar(siguiente.text).length > 14
    ) {
      lineas.push([actual]);
      i += 1;
    } else {
      lineas.push([actual, siguiente]);
      i += 2;
    }
  }

  let lineaActiva = 0;
  lineas.forEach((linea, indice) => {
    if (seconds >= linea[0].start) lineaActiva = indice;
  });
  const linea = lineas[lineaActiva] ?? [];

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        bottom: SAFE_ZONE.bottom,
        minHeight: 146,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        columnGap: 18,
        rowGap: 2,
        padding: "16px 26px 20px",
        borderRadius: 32,
        border: `3px solid ${COLORS.greenGlow}`,
        background: "rgba(15, 23, 42, 0.86)",
        boxShadow: `0 0 48px ${COLORS.greenSoft}, inset 0 0 30px rgba(6, 182, 212, 0.08)`,
        backdropFilter: "blur(8px)",
      }}
    >
      {linea.map((palabra) => {
        const texto = mostrar(palabra.text);
        const framePalabra = frame - palabra.start * fps;
        const pop = spring({
          frame: framePalabra,
          fps,
          config: { damping: 10, stiffness: 260, mass: 0.45 },
          durationInFrames: 12,
        });
        const visible = framePalabra >= 0;
        const esActual =
          seconds >= palabra.start - 0.01 && seconds <= palabra.end + 0.07;
        const esClave = highlights.includes(texto.toUpperCase());
        const escala = interpolate(pop, [0, 0.7, 1], [0.35, 1.2, 1]);
        const opacidad = visible
          ? interpolate(pop, [0, 1], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;

        return (
          <span
            key={`${palabra.text}-${palabra.start}`}
            style={{
              fontFamily: POPPINS,
              fontWeight: 800,
              fontSize: 92,
              lineHeight: 0.98,
              letterSpacing: texto.length > 14 ? -6 : -4,
              textTransform: "uppercase",
              whiteSpace: "normal",
              maxWidth: "100%",
              color: esActual
                ? COLORS.green
                : esClave
                  ? COLORS.yellow
                  : COLORS.white,
              opacity: opacidad,
              display: "inline-block",
              transform: `scale(${escala}) translateY(${(1 - pop) * 26}px)`,
              textShadow: esActual
                ? `0 0 30px ${COLORS.greenGlow}, 0 6px 0 ${COLORS.bgDeep}`
                : `0 6px 0 ${COLORS.bgDeep}`,
            }}
          >
            {texto}
          </span>
        );
      })}
    </div>
  );
};
