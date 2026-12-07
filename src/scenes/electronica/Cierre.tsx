import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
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
import { Chispas, Etiqueta, Titular, usePop } from "./ui";

const BotonSeguir: React.FC<{ activo: boolean }> = ({ activo }) => {
  const frame = useCurrentFrame();
  const pulso = 1 + Math.abs(Math.sin(frame / 16)) * 0.04;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 380,
        padding: "18px 44px",
        borderRadius: 24,
        border: `5px solid ${activo ? COLORS.green : COLORS.yellow}`,
        background: activo ? "rgba(34,197,94,0.22)" : "rgba(250,204,21,0.14)",
        boxShadow: `0 0 34px ${activo ? COLORS.greenGlow : "rgba(250,204,21,0.45)"}`,
        fontFamily: POPPINS,
        fontWeight: 800,
        fontSize: 58,
        color: activo ? COLORS.green : COLORS.white,
        transform: `scale(${pulso})`,
      }}
    >
      {activo ? TEXTOS.cierre.botonActivo : TEXTOS.cierre.boton}
    </div>
  );
};

export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.cierre;

  const seguir = usePop(b.cierreSigueme + 6, 200, 9);
  const activo = frame >= b.cierreSigueme + 44;

  // El resumen se retira justo cuando entra la llamada a seguir.
  const resumenOpacity = interpolate(
    frame,
    [b.cierreSigueme - 22, b.cierreSigueme + 2],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const fade = interpolate(
    frame,
    [s.durationInFrames - 26, s.durationInFrames - 1],
    [0, 0.92],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill>
      <div style={{ opacity: resumenOpacity }}>
        <Titular delay={0} top={146} size={90} maxWidth={900}>
          RESUMIENDO
        </Titular>
        <div
          style={{
            position: "absolute",
            top: 264,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          {TEXTOS.cierre.tarjetas.map((texto, i) => (
            <Etiqueta
              key={texto}
              delay={[b.cierreTarjeta0, b.cierreTarjeta1, b.cierreTarjeta2, b.cierreTarjeta3, b.cierreTarjeta4][i]}
              color={i === 3 ? COLORS.yellow : i === 4 ? COLORS.green : COLORS.cyan}
              size={54}
              style={{ width: 860, justifyContent: "center" }}
            >
              {texto}
            </Etiqueta>
          ))}
        </div>
      </div>

      {/* Llamada a seguir */}
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 250,
          right: 80,
          opacity: seguir.opacity,
          transform: `translateY(${seguir.y}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontFamily: POPPINS,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.04,
            color: COLORS.white,
            textShadow: `0 8px 0 ${COLORS.bgDeep}`,
          }}
        >
          {TEXTOS.cierre.seguir}
          <br />
          <span style={{ color: COLORS.yellow }}>{TEXTOS.cierre.seguir2}</span>
        </div>
        <BotonSeguir activo={activo} />
      </div>

      <Chispas x={760} y={700} frame={frame} start={b.cierreSigueme} count={20} radius={190} />
      {frame >= b.cierreSigueme
        ? Array.from({ length: 10 }, (_, i) => (
            <div
              key={`confeti-${i}`}
              style={{
                position: "absolute",
                left: 120 + ((i * 97 + frame * 2) % 820),
                top: 420 + ((i * 53 + frame * 1.6) % 360),
                width: 12,
                height: 18,
                borderRadius: 3,
                background: [COLORS.green, COLORS.cyan, COLORS.yellow][i % 3],
                opacity: 0.7,
                transform: `rotate(${frame * 4 + i * 30}deg)`,
              }}
            />
          ))
        : null}

      <Mascota
        x={92}
        y={1262}
        estado={frame >= b.cierreSigueme + 30 ? "despidiendo" : "celebrando"}
        entrada={2}
        mirada="centro"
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

      <AbsoluteFill style={{ background: COLORS.bgDeep, opacity: fade, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
