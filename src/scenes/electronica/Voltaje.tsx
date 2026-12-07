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
import { Medidor, Pila, Tanque } from "./dibujos";
import { Etiqueta, Panel, Titular } from "./ui";

const Comparacion: React.FC<{
  x: number;
  delay: number;
  titulo: string;
  nivel: number;
  chorro: "fuerte" | "debil";
  detalle: string;
  color: string;
}> = ({ x, delay, titulo, nivel, chorro, detalle, color }) => {
  const frame = useCurrentFrame();
  const visible = frame >= delay;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 810,
        width: 400,
        height: 290,
        borderRadius: 30,
        border: `3px solid ${color}66`,
        background: "rgba(17,28,51,0.82)",
        boxShadow: `inset 0 0 40px ${color}12, 0 18px 40px rgba(0,0,0,0.35)`,
        opacity: visible ? 1 : 0,
        transform: `scale(${visible ? 1 : 0.86})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: POPPINS,
          fontWeight: 800,
          fontSize: 54,
          letterSpacing: -1,
          lineHeight: 1,
          whiteSpace: "nowrap",
          color,
        }}
      >
        {titulo}
      </div>
      <Tanque x={32} y={66} width={126} nivel={nivel} chorro={chorro} color={COLORS.cyan} />
      <div
        style={{
          position: "absolute",
          left: 180,
          top: 90,
          width: 205,
          fontFamily: POPPINS,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1,
          color: COLORS.white,
        }}
      >
        {detalle}
      </div>
    </div>
  );
};

export const Voltaje: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.voltaje;
  const nivel = 0.82 + Math.sin(frame / 26) * 0.02;

  return (
    <AbsoluteFill>
      <Titular delay={0} top={150} size={92} maxWidth={940}>
        {TEXTOS.voltaje.titulo}
      </Titular>

      <Panel x={120} y={290} width={400} height={430} color={COLORS.cyan} delay={4}>
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 56,
            color: COLORS.cyan,
            letterSpacing: 1,
          }}
        >
          {TEXTOS.voltaje.agua}
        </div>
        <Tanque x={90} y={74} width={220} nivel={nivel} chorro="fuerte" color={COLORS.cyan} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 14,
            textAlign: "center",
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 54,
            color: COLORS.white,
          }}
        >
          {TEXTOS.voltaje.tanque}
        </div>
      </Panel>

      <Panel x={560} y={290} width={400} height={430} color={COLORS.green} delay={14}>
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 54,
            color: COLORS.green,
            letterSpacing: -3,
          }}
        >
          {TEXTOS.voltaje.electricidad}
        </div>
        <Pila x={105} y={66} width={190} color={COLORS.green} polaridad={false} />
        <Medidor
          x={83}
          y={174}
          size={234}
          valor={0.78}
          etiqueta="PRESIÓN"
          unidad="VOLTAJE"
          color={COLORS.green}
        />
      </Panel>

      <div style={{ position: "absolute", top: 716, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Etiqueta delay={b.voltajePresion} color={COLORS.yellow} size={54}>
          {TEXTOS.voltaje.fuerza}
        </Etiqueta>
      </div>

      <Comparacion
        x={120}
        delay={b.voltajeAlto}
        titulo={TEXTOS.voltaje.alto}
        nivel={0.92}
        chorro="fuerte"
        detalle={"CHORRO\nFUERTE"}
        color={COLORS.green}
      />
      <Comparacion
        x={560}
        delay={b.voltajeAlto + 10}
        titulo={TEXTOS.voltaje.bajo}
        nivel={0.34}
        chorro="debil"
        detalle={"CHORRO\nDÉBIL"}
        color={COLORS.muted}
      />

      <div style={{ position: "absolute", top: 1124, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Etiqueta delay={b.voltajeUnidad} color={COLORS.yellow} size={56}>
          {TEXTOS.voltaje.unidad}
        </Etiqueta>
      </div>

      <Mascota
        x={92}
        y={1300}
        estado="señalando"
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
