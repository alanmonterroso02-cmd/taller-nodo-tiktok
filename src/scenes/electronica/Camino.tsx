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
import { EtiquetaGuia, Led } from "./dibujos";
import { Etiqueta, Panel, Titular } from "./ui";

const SEGMENTOS = [
  { x1: 250, y1: 710, x2: 250, y2: 520 },
  { x1: 250, y1: 520, x2: 790, y2: 520 },
  { x1: 790, y1: 520, x2: 790, y2: 850 },
  { x1: 790, y1: 850, x2: 250, y2: 850 },
  { x1: 250, y1: 850, x2: 250, y2: 780 },
];

const LARGO_TOTAL = SEGMENTOS.reduce(
  (total, s) => total + Math.hypot(s.x2 - s.x1, s.y2 - s.y1),
  0,
);

const puntoEnLoop = (t: number) => {
  let d = (((t % 1) + 1) % 1) * LARGO_TOTAL;
  for (const s of SEGMENTOS) {
    const largo = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    if (d <= largo) {
      const k = largo === 0 ? 0 : d / largo;
      return { x: s.x1 + (s.x2 - s.x1) * k, y: s.y1 + (s.y2 - s.y1) * k };
    }
    d -= largo;
  }
  return { x: SEGMENTOS[0].x1, y: SEGMENTOS[0].y1 };
};

export const Camino: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.camino;
  const cortado = frame >= b.caminoCorta;

  return (
    <AbsoluteFill>
      <Titular delay={0} top={142} size={90} maxWidth={900}>
        EL CIRCUITO
        <br />
        ES UN
      </Titular>
      <Titular delay={6} top={300} size={90} color={COLORS.yellow} maxWidth={900}>
        {TEXTOS.camino.titulo2}
      </Titular>

      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {/* Cables */}
        <path d="M 250 710 V 520 H 505" fill="none" stroke={COLORS.green} strokeWidth={12} strokeLinecap="round" />
        <path d="M 575 520 H 790 V 850 H 250 V 790" fill="none" stroke={COLORS.cyan} strokeWidth={12} strokeLinecap="round" />
        <path d="M 250 780 V 850" fill="none" stroke={COLORS.muted} strokeWidth={12} strokeLinecap="round" opacity={0.65} />

        {/* Fuente en el lado izquierdo */}
        <g>
          <rect x={206} y={762} width={88} height={84} rx={10} fill={COLORS.surfaceAlt} stroke={COLORS.green} strokeWidth={5} />
          <rect x={232} y={784} width={36} height={40} rx={4} fill={COLORS.green} opacity={0.55} />
          <text x={250} y={810} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={26}>
            +
          </text>
        </g>

        {/* Hueco para el LED sobre el cable superior */}
        <rect x={498} y={488} width={84} height={64} rx={8} fill={COLORS.bg} />

        {/* Electrones */}
        {!cortado
          ? Array.from({ length: 18 }, (_, i) => {
              const p = puntoEnLoop((frame / 95 + i / 18) % 1);
              return <circle key={`e-${i}`} cx={p.x} cy={p.y} r={8} fill={COLORS.yellow} opacity={0.9} style={{ filter: `drop-shadow(0 0 8px ${COLORS.yellow})` }} />;
            })
          : Array.from({ length: 8 }, (_, i) => {
              const p = puntoEnLoop(0.02 + i * 0.02);
              return <circle key={`e-stop-${i}`} cx={p.x} cy={p.y} r={7} fill={COLORS.muted} opacity={0.6} />;
            })}

        {/* Corte del cable inferior */}
        {cortado ? (
          <g>
            <rect x={500} y={830} width={46} height={42} fill={COLORS.bg} />
            <path d="M 465 850 H 500 M 556 850 H 592" stroke={COLORS.cyan} strokeWidth={12} strokeLinecap="round" />
            <path d="M 500 834 L 486 866 M 556 834 L 570 866" stroke={COLORS.rojo} strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>

      <Led x={475} y={430} size={130} estado={cortado ? "apagado" : "encendido"} frame={frame} brillo={0.8} />

      <EtiquetaGuia x={56} y={600} toX={250} toY={730} color={COLORS.green} delay={b.caminoPositivo} size={54}>
        POSITIVO
      </EtiquetaGuia>

      <div style={{ position: "absolute", top: 900, left: 60, width: 500 }}>
        <Etiqueta delay={b.caminoGnd} color={COLORS.cyan} size={52} style={{ maxWidth: 500 }}>
          {TEXTOS.camino.gnd}
        </Etiqueta>
      </div>

      {cortado ? (
        <div style={{ position: "absolute", top: 900, right: 60, width: 420 }}>
          <Etiqueta delay={b.caminoCorta} color={COLORS.rojo} size={54}>
            {TEXTOS.camino.cortado}
          </Etiqueta>
        </div>
      ) : null}

      <div style={{ position: "absolute", top: 1024, left: 120, right: 120, display: "flex", justifyContent: "center" }}>
        <Panel x={0} y={0} width={840} height={160} color={COLORS.yellow} delay={b.caminoTodosGnd} style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 28px", textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 56, lineHeight: 1.06, color: COLORS.yellow }}>
            {TEXTOS.camino.nota}
          </div>
        </Panel>
      </div>

      <Mascota
        x={92}
        y={1262}
        estado={cortado ? "sorprendido" : "señalando"}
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
