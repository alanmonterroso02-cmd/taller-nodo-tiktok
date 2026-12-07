import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Escena } from "./Escena";
import { Fondo } from "./Fondo";
import { SubtituloDaily } from "./SubtituloDaily";
import { COLORS } from "./theme";
import type { DailyProps } from "./types";

const BarraProgreso: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progreso = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 196,
        height: 8,
        borderRadius: 999,
        background: "rgba(148, 163, 184, 0.22)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${progreso * 100}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${COLORS.green}, ${COLORS.cyan})`,
          boxShadow: `0 0 18px ${COLORS.green}`,
        }}
      />
    </div>
  );
};

/**
 * Composición diaria: recibe guion, tiempos y escenas por props.
 * El pipeline escribe props.json y Remotion solo renderiza.
 */
export const TallerNodoDaily: React.FC<DailyProps> = ({
  audioSrc,
  scenes,
  words,
  highlights,
  replacements,
  sfx = [],
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <Fondo />
      <Audio src={staticFile(audioSrc)} />
      {sfx.map((efecto, i) => (
        <Sequence
          key={`${efecto.file}-${efecto.frame}-${i}`}
          from={efecto.frame}
          durationInFrames={30}
        >
          <Audio
            src={staticFile(`sfx/${efecto.file}`)}
            volume={efecto.volume}
          />
        </Sequence>
      ))}
      {scenes.map((escena, i) => (
        <Sequence
          key={`${escena.kind}-${i}`}
          from={escena.startFrame}
          durationInFrames={escena.durationInFrames}
          premountFor={30}
        >
          <Escena escena={escena} indice={i} />
        </Sequence>
      ))}
      <BarraProgreso />
      <SubtituloDaily
        words={words}
        highlights={highlights}
        replacements={replacements}
      />
    </AbsoluteFill>
  );
};
