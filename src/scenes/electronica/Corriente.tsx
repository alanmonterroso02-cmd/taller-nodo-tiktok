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
import { Led, Medidor, TuberiaFlujo } from "./dibujos";
import { Chispas, Etiqueta, Humo, Panel, Titular } from "./ui";

const estados = TEXTOS.corriente.estados;

export const Corriente: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.corriente;

  const poca = b.corrientePoca;
  const justa = b.corrienteJusta;
  const demasiada = b.corrienteDemasiada;

  return (
    <AbsoluteFill>
      <Titular delay={0} top={150} size={90} maxWidth={920}>
        {TEXTOS.corriente.titulo}
      </Titular>

      <Panel x={120} y={340} width={400} height={430} color={COLORS.cyan} delay={4}>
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
            color: COLORS.cyan,
          }}
        >
          {TEXTOS.corriente.agua}
        </div>
        <TuberiaFlujo x={22} y={70} width={356} flujo={0.8} />
        <Medidor
          x={94}
          y={206}
          size={200}
          valor={0.7}
          etiqueta="CAUDAL"
          unidad="FLUJO"
          color={COLORS.cyan}
        />
      </Panel>

      <Panel x={560} y={340} width={400} height={430} color={COLORS.green} delay={14}>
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
            letterSpacing: -3,
            color: COLORS.green,
          }}
        >
          {TEXTOS.corriente.electricidad}
        </div>
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={400} height={430}>
          <path d="M 52 128 H 130 V 172" fill="none" stroke={COLORS.green} strokeWidth={7} strokeLinecap="round" />
          <path d="M 270 202 V 250 H 348" fill="none" stroke={COLORS.cyan} strokeWidth={7} strokeLinecap="round" />
          <path d="M 270 250 H 348 V 320 H 180" fill="none" stroke={COLORS.cyan} strokeWidth={7} strokeLinecap="round" opacity={0.65} />
        </svg>
        <Led x={112} y={156} size={164} estado="encendido" frame={frame} />
        <div
          style={{
            position: "absolute",
            left: 290,
            top: 184,
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 54,
            color: COLORS.cyan,
          }}
        >
          LED
        </div>
      </Panel>

      <div style={{ position: "absolute", top: 772, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Etiqueta delay={b.corrienteUnidad} color={COLORS.yellow} size={54}>
          {TEXTOS.corriente.unidad}
        </Etiqueta>
      </div>

      {/* Tres estados: poca, justa y demasiada corriente */}
      <div style={{ position: "absolute", top: 856, left: 120, right: 120, display: "flex", flexDirection: "column", gap: 8 }}>
        {estados.map((estado, i) => {
          const delay = [poca, justa, demasiada][i];
          const activo = frame >= delay;
          const color = i === 2 ? COLORS.rojo : i === 1 ? COLORS.green : COLORS.muted;
          return (
            <div
              key={estado.titulo}
              style={{
                position: "relative",
                width: "100%",
                height: 122,
                borderRadius: 24,
                border: `3px solid ${color}88`,
                background: "rgba(17,28,51,0.9)",
                boxShadow: `inset 0 0 34px ${color}12, 0 12px 24px rgba(0,0,0,0.35)`,
                opacity: activo ? 1 : 0,
                transform: `translateX(${activo ? 0 : -28}px)`,
              }}
            >
              <div style={{ position: "absolute", left: 16, top: 6, width: 560, fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 1, color: i === 2 ? COLORS.rojo : i === 1 ? COLORS.green : COLORS.white }}>
                {estado.titulo}
              </div>
              <div style={{ position: "absolute", left: 16, top: 68, width: 560, fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 1, color: i === 2 ? COLORS.yellow : COLORS.white }}>
                {estado.detalle}
              </div>
              <div style={{ position: "absolute", left: 566, top: 34 }}>
                <TuberiaFlujo
                  x={0}
                  y={0}
                  width={180}
                  flujo={i === 0 ? 0.12 : i === 1 ? 0.85 : 0.2}
                  reventada={i === 2}
                />
              </div>
              <div style={{ position: "absolute", left: 758, top: 42 }}>
                <Led
                  x={0}
                  y={0}
                  size={54}
                  estado={i === 0 ? "apagado" : i === 1 ? "encendido" : "quemado"}
                  frame={frame}
                  brillo={0.6}
                />
              </div>
              {i === 2 ? (
                <>
                  <Chispas x={792} y={68} frame={frame} start={demasiada} count={10} radius={54} />
                  <Humo x={792} y={58} frame={frame} start={demasiada + 2} />
                </>
              ) : null}
            </div>
          );
        })}
      </div>

      <Mascota
        x={92}
        y={1290}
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
