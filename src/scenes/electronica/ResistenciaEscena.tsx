import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Mascota } from "../../components/Mascota";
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
import { POPPINS } from "../../fonts";
import { Led, Resistencia, TuberiaFlujo } from "./dibujos";
import { Chispas, Equis, Etiqueta, Humo, Palomita, Panel, Titular } from "./ui";

const LedPolaridad: React.FC<{ frame: number }> = ({ frame }) => {
  const pulso = 0.72 + Math.abs(Math.sin(frame / 6)) * 0.28;
  return (
    <svg width={210} height={230} viewBox="0 0 260 260" style={{ overflow: "visible" }}>
      {/* Pata larga (izquierda) y pata corta (derecha) */}
      <rect x={74} y={150} width={11} height={88} rx={5} fill="#cbd5e1" />
      <rect x={126} y={172} width={11} height={66} rx={5} fill="#cbd5e1" />
      <path
        d="M 42 76 Q 42 28 100 28 Q 158 28 158 76 L 158 112 Q 158 158 100 162 Q 42 158 42 112 Z"
        fill={COLORS.yellow}
        stroke={COLORS.bgDeep}
        strokeWidth={6}
        style={{ filter: `drop-shadow(0 0 26px ${COLORS.yellow})` }}
      />
      <ellipse cx={76} cy={66} rx={18} ry={22} fill={COLORS.white} opacity={0.55} />
      <g stroke={COLORS.yellow} strokeWidth={5} strokeLinecap="round" opacity={0.6 + 0.4 * pulso}>
        <path d="M 168 56 L 190 44" />
        <path d="M 172 86 L 196 86" />
        <path d="M 166 116 L 190 130" />
      </g>
    </svg>
  );
};

export const ResistenciaEscena: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.resistencia;
  const quema = frame >= b.resistenciaQuema;
  const conResistencia = frame >= b.resistenciaDoscientos;

  return (
    <AbsoluteFill>
      <Titular delay={0} top={146} size={90} maxWidth={920}>
        RESISTENCIA =
      </Titular>
      <Titular delay={6} top={242} size={90} color={COLORS.yellow} maxWidth={920}>
        TUBERÍA ANGOSTA
      </Titular>

      <Panel x={70} y={350} width={450} height={240} color={COLORS.cyan} delay={4}>
        <div style={{ position: "absolute", top: 8, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.cyan }}>
          {TEXTOS.resistencia.agua}
        </div>
        <TuberiaFlujo x={95} y={66} width={260} flujo={0.5} angosta />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 4, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.white }}>
          POCA AGUA
        </div>
      </Panel>

      <Panel x={560} y={350} width={450} height={240} color={COLORS.green} delay={14}>
        <div style={{ position: "absolute", top: 8, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, letterSpacing: -3, color: COLORS.green }}>
          {TEXTOS.resistencia.electricidad}
        </div>
        <Resistencia x={112} y={86} width={220} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.white }}>
          LIMITA
        </div>
      </Panel>

      <div style={{ position: "absolute", top: 602, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Etiqueta delay={b.resistenciaAngosta} color={COLORS.yellow} size={54} style={{ maxWidth: 940 }}>
          LIMITA LA CORRIENTE
          <br />
          SE MIDE EN OHMIOS (Ω)
        </Etiqueta>
      </div>

      {/* Comparación: LED sin y con resistencia */}
      <div style={{ position: "absolute", top: 744, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
        <Panel x={0} y={0} width={460} height={296} color={COLORS.rojo} delay={b.resistenciaLed} style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 10, right: 10, top: 6, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 0.95, color: COLORS.rojo }}>
            LED SIN
            <br />
            RESISTENCIA
          </div>
          <div style={{ position: "absolute", left: 34, top: 116 }}>
            <Led x={0} y={0} size={98} estado={quema ? "quemado" : "encendido"} frame={frame} brillo={0.7} />
          </div>
          <svg style={{ position: "absolute", left: 140, top: 128 }} width={290} height={110}>
            <path d="M 0 46 H 270" stroke={COLORS.muted} strokeWidth={6} />
            <path d="M 0 92 H 270" stroke={COLORS.muted} strokeWidth={6} opacity={0.5} />
          </svg>
          {quema ? (
            <>
              <Equis x={350} y={118} size={86} delay={b.resistenciaQuema} />
              <Chispas x={84} y={168} frame={frame} start={b.resistenciaQuema} count={10} radius={72} />
              <Humo x={84} y={150} frame={frame} start={b.resistenciaQuema + 2} />
            </>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.yellow, opacity: quema ? 1 : 0 }}>
            {TEXTOS.resistencia.quema}
          </div>
        </Panel>

        <Panel x={0} y={0} width={460} height={296} color={COLORS.green} delay={b.resistenciaDoscientos} style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 10, right: 10, top: 6, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 0.95, color: COLORS.green }}>
            LED CON
            <br />
            RESISTENCIA
          </div>
          {conResistencia ? (
            <>
              <Resistencia x={16} y={146} width={118} />
              <div style={{ position: "absolute", left: 150, top: 118 }}>
                <Led x={0} y={0} size={94} estado="encendido" frame={frame} brillo={0.8} />
              </div>
              <div style={{ position: "absolute", left: 270, top: 150, fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.yellow }}>
                220 Ω
              </div>
              <Palomita x={394} y={2} size={62} delay={b.resistenciaDoscientos + 4} />
            </>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.green, opacity: conResistencia ? 1 : 0 }}>
            {TEXTOS.resistencia.bien}
          </div>
        </Panel>
      </div>

      {/* Polaridad del LED, ampliada */}
      <div style={{ position: "absolute", top: 1064, left: 60, width: 330 }}>
        <Etiqueta delay={b.resistenciaLarga} color={COLORS.yellow} size={54} style={{ maxWidth: 330 }}>
          {TEXTOS.resistencia.larga}
        </Etiqueta>
      </div>
      <div style={{ position: "absolute", left: 410, top: 1054 }}>
        <LedPolaridad frame={frame} />
      </div>
      <div style={{ position: "absolute", top: 1064, right: 120, width: 330 }}>
        <Etiqueta delay={b.resistenciaCorta} color={COLORS.cyan} size={54} style={{ maxWidth: 330 }}>
          {TEXTOS.resistencia.corta}
        </Etiqueta>
      </div>

      <Mascota
        x={92}
        y={1262}
        estado={frame >= b.resistenciaCorta ? "pulgar" : "señalando"}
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
