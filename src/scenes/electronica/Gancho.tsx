import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Mascota } from "../../components/Mascota";
import { Subtitulo } from "../../components/Subtitulo";
import { useSacudida } from "../../components/TextoPop";
import {
  BEATS,
  COLORS,
  PRONUNCIACION,
  SCENES,
  SUBTITLE_HIGHLIGHTS,
  TEXTOS,
  WORDS,
} from "../../configElectronica";
import { Led } from "./dibujos";
import { Chispas, Destello, Etiqueta, Humo, Titular } from "./ui";
import { POPPINS } from "../../fonts";

export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const sacudida = useSacudida(b.ganchoLed, 18);
  const s = SCENES.gancho;

  const bienvenida = interpolate(frame, [0, 8, 110, 132], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titulo = interpolate(frame, [b.ganchoTitulo, b.ganchoTitulo + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const preguntas = interpolate(frame, [b.ganchoTres, b.ganchoTres + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const estadoMascota =
    frame < b.ganchoLed
      ? frame < 110
        ? "saludando"
        : "hablando"
      : "sorprendido";

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${sacudida.x}px, ${sacudida.y}px) rotate(${sacudida.rotacion}deg)`,
      }}
    >
      {/* Tarjeta de bienvenida */}
      <div
        style={{
          position: "absolute",
          top: 186,
          left: 90,
          right: 90,
          display: "flex",
          justifyContent: "center",
          opacity: bienvenida,
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "18px 46px 22px",
            borderRadius: 28,
            border: `3px solid ${COLORS.cyanGlow}`,
            background: "rgba(7,13,26,0.88)",
            boxShadow: `0 0 44px ${COLORS.cyanSoft}`,
          }}
        >
          <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: 46, color: COLORS.cyan, letterSpacing: 2 }}>
            {TEXTOS.bienvenida.linea1}
          </div>
          <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: 94, color: COLORS.green, letterSpacing: -3 }}>
            {TEXTOS.bienvenida.linea2}
          </div>
          <div style={{ height: 7, width: 260, margin: "6px auto 0", borderRadius: 4, background: `linear-gradient(90deg, ${COLORS.yellow}, ${COLORS.cyan})` }} />
        </div>
      </div>

      {/* SOY CLAUDYAN */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 410,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [b.ganchoClaudyan, b.ganchoClaudyan + 10, 200, 220], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Etiqueta delay={b.ganchoClaudyan} color={COLORS.naranja} size={58}>
          {TEXTOS.gancho.soy} {TEXTOS.gancho.nombre}
        </Etiqueta>
      </div>

      {/* Titular */}
      <div style={{ opacity: titulo }}>
        <Titular delay={b.ganchoTitulo} top={500} size={92} maxWidth={900}>
          {TEXTOS.gancho.titulo1}
        </Titular>
        <Titular delay={b.ganchoTitulo + 8} top={700} size={94} color={COLORS.yellow} maxWidth={900}>
          {TEXTOS.gancho.titulo2}
        </Titular>
      </div>

      {/* Preguntas */}
      <div
        style={{
          position: "absolute",
          left: 350,
          right: 330,
          top: 960,
          opacity: preguntas,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          alignItems: "flex-start",
        }}
      >
        <Etiqueta delay={b.ganchoTres} color={COLORS.rojo} size={58} style={{ letterSpacing: -1, maxWidth: 400 }}>
          {TEXTOS.gancho.pregunta1}
        </Etiqueta>
        <Etiqueta delay={b.ganchoTres + 26} color={COLORS.yellow} size={60} style={{ maxWidth: 400 }}>
          {TEXTOS.gancho.pregunta2}
        </Etiqueta>
      </div>

      {/* LED que brilla y se quema */}
      <div
        style={{
          position: "absolute",
          left: 760,
          top: 1120,
          transform: `scale(${frame >= b.ganchoLed ? 1 + Math.sin(frame / 2) * 0.03 : 1})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -20,
            top: -18,
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(250,204,21,0.55), transparent 68%)`,
            opacity: frame < b.ganchoLed ? 0.55 + Math.sin(frame / 5) * 0.2 : 0,
          }}
        />
        <Led
          x={0}
          y={0}
          size={180}
          estado={frame >= b.ganchoLed ? "quemado" : "encendido"}
          frame={frame}
        />
        {frame >= b.ganchoLed ? (
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 268,
              color: COLORS.rojo,
              fontFamily: POPPINS,
              fontWeight: 800,
              fontSize: 54,
              letterSpacing: 1,
              transform: `rotate(-6deg) scale(${interpolate(frame, [b.ganchoLed, b.ganchoLed + 10], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
            }}
          >
            {TEXTOS.gancho.quemado}
          </div>
        ) : null}
      </div>
      <Chispas x={850} y={1230} frame={frame} start={b.ganchoLed} count={18} radius={150} />
      <Humo x={850} y={1200} frame={frame} start={b.ganchoLed + 2} />
      <Destello frame={frame} start={b.ganchoLed} />

      <Mascota
        x={92}
        y={1262}
        estado={estadoMascota}
        entrada={0}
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
    </AbsoluteFill>
  );
};
