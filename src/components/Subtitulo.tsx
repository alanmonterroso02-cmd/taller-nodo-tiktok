/**
 * Subtítulos palabra por palabra con efecto pop.
 * Se sincronizan con WORDS (tiempos absolutos de la voz).
 */
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLORS,
  SAFE_ZONE,
  SUBTITLE_HIGHLIGHTS,
  WORDS,
  type WordTiming,
} from "../configElectronica";
import { POPPINS } from "../fonts";

/**
 * Cortes naturales para palabras largas. Sin esto, el corte fijo a 5 letras
 * parte «STMICROELECTRONICS» como «STMIC / ROELECTRONICS».
 */
const CORTES_LARGOS: Record<string, [string, string]> = {
  STMICROELECTRONICS: ["STMICRO", "ELECTRONICS"],
  "MICROCONTROLADOR.": ["MICRO", "CONTROLADOR."],
  MICROCONTROLADOR: ["MICRO", "CONTROLADOR"],
};

type SubtituloProps = {
  wordFrom: number;
  wordTo: number;
  sceneStartFrame: number;
  /** Lista de palabras a usar (por defecto, WORDS de config.ts). */
  words?: WordTiming[];
  /** Palabras que se pintan en amarillo. */
  highlights?: readonly string[];
  /** Texto alternativo para mostrar una palabra (siglas, modelos). */
  replacements?: Record<string, string>;
};

export const Subtitulo: React.FC<SubtituloProps> = ({
  wordFrom,
  wordTo,
  sceneStartFrame,
  words: palabrasFuente = WORDS,
  highlights = SUBTITLE_HIGHLIGHTS,
  replacements = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const globalFrame = frame + sceneStartFrame;
  const seconds = globalFrame / fps;
  const words = palabrasFuente.slice(wordFrom, wordTo);
  const mostrar = (palabra: string) => replacements[palabra] ?? palabra;

  // Agrupamos de dos en dos; las palabras largas van solas.
  const lineas: WordTiming[][] = [];
  let indicePalabra = 0;
  while (indicePalabra < words.length) {
    const actual = words[indicePalabra];
    const siguiente = words[indicePalabra + 1];

    if (
      mostrar(actual.text).length > 14 ||
      !siguiente ||
      mostrar(siguiente.text).length > 14
    ) {
      lineas.push([actual]);
      indicePalabra += 1;
    } else {
      lineas.push([actual, siguiente]);
      indicePalabra += 2;
    }
  }

  // La línea activa es la última cuya primera palabra ya empezó.
  let lineaActiva = 0;
  lineas.forEach((linea, indice) => {
    if (seconds >= linea[0].start) {
      lineaActiva = indice;
    }
  });

  const linea = lineas[lineaActiva] ?? [];

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        bottom: SAFE_ZONE.bottom,
        minHeight: 132,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        columnGap: 18,
        rowGap: 2,
        padding: "14px 24px 18px",
        borderRadius: 30,
        border: `3px solid ${COLORS.greenGlow}`,
        background: "rgba(15, 23, 42, 0.82)",
        boxShadow: `0 0 45px ${COLORS.greenSoft}, inset 0 0 30px rgba(6, 182, 212, 0.08)`,
        backdropFilter: "blur(8px)",
      }}
    >
      {linea.map((palabra) => {
        const texto = mostrar(palabra.text);
        const framePalabra = globalFrame - palabra.start * fps;
        const pop = spring({
          frame: framePalabra,
          fps,
          config: { damping: 10, stiffness: 260, mass: 0.45 },
          durationInFrames: 12,
        });
        const visible = framePalabra >= 0;
        const esActual =
          seconds >= palabra.start - 0.01 && seconds <= palabra.end + 0.07;
        const esClave =
          highlights.includes(palabra.text) || highlights.includes(texto);
        const escala = interpolate(pop, [0, 0.7, 1], [0.35, 1.2, 1]);
        const espaciado = texto.length > 14 ? -6 : -4;
        const esLarga = texto.length > 14;
        const corte: [string, string] = esLarga
          ? (CORTES_LARGOS[texto] ?? [texto.slice(0, 5), texto.slice(5)])
          : [texto, ""];
        const [parteInicio, parteFin] = corte;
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
              letterSpacing: espaciado,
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
            {esLarga ? (
              <>
                {parteInicio}
                <br />
                {parteFin}
              </>
            ) : (
              texto
            )}
          </span>
        );
      })}
    </div>
  );
};
