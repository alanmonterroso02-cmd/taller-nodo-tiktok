import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Mascota } from "../../components/Mascota";
import { Protoboard } from "../../components/Protoboard";
import { Subtitulo } from "../../components/Subtitulo";
import {
  BEATS,
  COLORS,
  PRONUNCIACION,
  SCENES,
  SUBTITLE_HIGHLIGHTS,
  TEXTOS,
  WORDS,
} from "../../configElectronica";
import { Etiqueta, Titular } from "./ui";

export const ProtoboardEscena: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.protoboard;
  const encendido = frame >= b.protoboardEncendido;

  return (
    <AbsoluteFill>
      <Titular delay={0} top={150} size={94} maxWidth={900}>
        {TEXTOS.protoboard.titulo}
      </Titular>

      <div style={{ position: "absolute", left: 100, top: 340 }}>
        <Protoboard
          width={880}
          columnaResaltada={frame >= b.protoboardCinco ? 4 : null}
          rielResaltado={frame >= b.protoboardRieles ? "positivo" : null}
          ranuraResaltada={frame >= b.protoboardRanura}
          piezas={{
            cableGpio: frame >= b.protoboardCableGpio,
            resistencia: frame >= b.protoboardResistencia,
            led: frame >= b.protoboardLed,
            cableGnd: frame >= b.protoboardCableGnd,
          }}
          aparicion={{
            cableGpio: b.protoboardCableGpio,
            resistencia: b.protoboardResistencia,
            led: b.protoboardLed,
            cableGnd: b.protoboardCableGnd,
          }}
          ledEncendido={encendido}
        />
      </div>

      <div style={{ position: "absolute", left: 380, top: 806, opacity: frame >= b.protoboardConectados ? 1 : 0 }}>
        <Etiqueta delay={b.protoboardConectados} color={COLORS.green} size={54} style={{ maxWidth: 560 }}>
          {TEXTOS.protoboard.conectados}
        </Etiqueta>
      </div>

      <div style={{ position: "absolute", left: 120, top: 896, opacity: frame >= b.protoboardRieles ? 1 : 0 }}>
        <Etiqueta delay={b.protoboardRieles} color={COLORS.yellow} size={54}>
          {TEXTOS.protoboard.positivo}
        </Etiqueta>
      </div>
      <div style={{ position: "absolute", right: 120, top: 896, opacity: frame >= b.protoboardGnd ? 1 : 0 }}>
        <Etiqueta delay={b.protoboardGnd} color={COLORS.cyan} size={54}>
          {TEXTOS.protoboard.gnd}
        </Etiqueta>
      </div>

      <div style={{ position: "absolute", top: 982, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: frame >= b.protoboardRanura ? 1 : 0 }}>
        <Etiqueta delay={b.protoboardRanura} color={COLORS.yellow} size={54}>
          {TEXTOS.protoboard.ranura}
        </Etiqueta>
      </div>

      <div style={{ position: "absolute", top: 1064, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: frame >= b.protoboardRevisa ? 1 : 0 }}>
        <Etiqueta delay={b.protoboardRevisa} color={COLORS.cyan} size={54} style={{ maxWidth: 920 }}>
          {TEXTOS.protoboard.revisa}
        </Etiqueta>
      </div>

      <div style={{ position: "absolute", right: 80, top: 244, opacity: encendido ? 1 : 0.55 }}>
        <Etiqueta color={encendido ? COLORS.green : COLORS.muted} size={54}>
          {TEXTOS.protoboard.led} {encendido ? "ON" : "OFF"}
        </Etiqueta>
      </div>

      <svg style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} width={1080} height={1920}>
        {frame >= b.protoboardConectados ? (
          <line x1={500} y1={828} x2={473} y2={582} stroke={COLORS.green} strokeWidth={3} strokeDasharray="8 7" opacity={0.8} />
        ) : null}
        {frame >= b.protoboardRieles ? (
          <>
            <line x1={210} y1={916} x2={164} y2={690} stroke={COLORS.yellow} strokeWidth={3} strokeDasharray="8 7" opacity={0.7} />
            <line x1={870} y1={916} x2={916} y2={690} stroke={COLORS.cyan} strokeWidth={3} strokeDasharray="8 7" opacity={0.7} />
          </>
        ) : null}
        {frame >= b.protoboardRanura ? (
          <line x1={540} y1={1000} x2={540} y2={580} stroke={COLORS.yellow} strokeWidth={3} strokeDasharray="8 7" opacity={0.55} />
        ) : null}
      </svg>

      <Mascota
        x={92}
        y={1262}
        estado={encendido ? "pulgar" : "señalando"}
        mirada="derecha"
        entrada={2}
        palabras={WORDS}
        wordFrom={s.wordFrom}
        wordTo={s.wordTo}
        sceneStartFrame={s.startFrame}
      />

      <Subtitulo
        wordFrom={s.wordFrom}
        wordTo={s.wordTo}
        sceneStartFrame={s.startFrame}
        words={WORDS}
        highlights={SUBTITLE_HIGHLIGHTS}
        replacements={PRONUNCIACION}
      />
    </AbsoluteFill>
  );
};
