/**
 * COMPOSICIÓN — ELECTRÓNICA BÁSICA PARA TU ESP32
 * 1080x1920, 30 fps, 8 escenas. Voz de Liam desde el frame 0, SFX sutiles
 * y una <Sequence> por escena, con su componente propio.
 */
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { AUDIO, COLORS, SCENES, SFX, VIDEO } from "./configElectronica";
import { Camino } from "./scenes/electronica/Camino";
import { Cierre } from "./scenes/electronica/Cierre";
import { Corriente } from "./scenes/electronica/Corriente";
import { Gancho } from "./scenes/electronica/Gancho";
import { ProtoboardEscena } from "./scenes/electronica/ProtoboardEscena";
import { ResistenciaEscena } from "./scenes/electronica/ResistenciaEscena";
import { Voltaje } from "./scenes/electronica/Voltaje";
import { Voltajes } from "./scenes/electronica/Voltajes";

const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const desplazamiento = (frame * 1.4) % 90;
  const pulso = interpolate(frame % 120, [0, 60, 120], [0.4, 0.7, 0.4]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <AbsoluteFill
        style={{
          opacity: 0.22,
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
          opacity: 0.5,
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
          opacity: 0.5,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 42,
          right: 42,
          bottom: 205,
          height: 4,
          borderRadius: 2,
          background: "rgba(148,163,184,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${(frame / VIDEO.durationInFrames) * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${COLORS.green}, ${COLORS.cyan})`,
            boxShadow: `0 0 14px ${COLORS.greenGlow}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const ElectronicaBasicaTikTok: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <Fondo />

      {/* Voz principal desde el frame 0 */}
      <Audio src={staticFile(AUDIO.file)} volume={1} />

      {/* Efectos de sonido sutiles */}
      {SFX.map((efecto, i) => (
        <Sequence
          key={`sfx-${i}`}
          from={efecto.frame}
          durationInFrames={36}
          name={`SFX ${efecto.file}`}
        >
          <Audio
            src={staticFile(`sfx/${efecto.file}`)}
            volume={efecto.volume}
          />
        </Sequence>
      ))}

      {/* Una Sequence por escena */}
      <Sequence
        from={SCENES.gancho.startFrame}
        durationInFrames={SCENES.gancho.durationInFrames}
        name="Escena 1 — Gancho"
      >
        <Gancho />
      </Sequence>

      <Sequence
        from={SCENES.voltaje.startFrame}
        durationInFrames={SCENES.voltaje.durationInFrames}
        name="Escena 2 — Voltaje"
      >
        <Voltaje />
      </Sequence>

      <Sequence
        from={SCENES.corriente.startFrame}
        durationInFrames={SCENES.corriente.durationInFrames}
        name="Escena 3 — Corriente"
      >
        <Corriente />
      </Sequence>

      <Sequence
        from={SCENES.camino.startFrame}
        durationInFrames={SCENES.camino.durationInFrames}
        name="Escena 4 — Camino y GND"
      >
        <Camino />
      </Sequence>

      <Sequence
        from={SCENES.voltajes.startFrame}
        durationInFrames={SCENES.voltajes.durationInFrames}
        name="Escena 5 — 3.3 V vs 5 V"
      >
        <Voltajes />
      </Sequence>

      <Sequence
        from={SCENES.resistencia.startFrame}
        durationInFrames={SCENES.resistencia.durationInFrames}
        name="Escena 6 — Resistencia"
      >
        <ResistenciaEscena />
      </Sequence>

      <Sequence
        from={SCENES.protoboard.startFrame}
        durationInFrames={SCENES.protoboard.durationInFrames}
        name="Escena 7 — Protoboard"
      >
        <ProtoboardEscena />
      </Sequence>

      <Sequence
        from={SCENES.cierre.startFrame}
        durationInFrames={SCENES.cierre.durationInFrames}
        name="Escena 8 — Cierre"
      >
        <Cierre />
      </Sequence>
    </AbsoluteFill>
  );
};
