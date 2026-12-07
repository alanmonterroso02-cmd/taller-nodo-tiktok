/**
 * CLAUDYAN — mascota original de Taller Nodo.
 *
 * Personaje pixel-art/bloques dibujado solo con SVG: cuerpo cuadrado
 * redondeado, ojos cuadrados, bracitos y patitas cortas. Naranja cálido
 * (única excepción aprobada a la paleta) para contrastar con el azul marino.
 *
 * - Respira siempre (±3 px).
 * - Parpadea cada ~97 frames.
 * - Abre la boca solo mientras suena una palabra de WORDS.
 * - Cambia de pose según `estado` y mira/apunta con `mirada`.
 * - Entra con rebote y puede salir con un salto.
 *
 * No usa imágenes externas ni copia ninguna mascota oficial.
 */
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, type WordTiming } from "../configElectronica";

export type EstadoMascota =
  | "hablando"
  | "saludando"
  | "señalando"
  | "pulgar"
  | "negando"
  | "sorprendido"
  | "celebrando"
  | "despidiendo";

type Mirada = "centro" | "izquierda" | "derecha" | "arriba";

type Props = {
  /** Esquina superior izquierda del lienzo (px de composición). */
  x: number;
  y: number;
  /** 1 = 260 px de alto. */
  escala?: number;
  estado: EstadoMascota;
  /** Frame local en el que entra con rebote. */
  entrada?: number;
  /** Frame local en el que salta para despedirse. */
  salida?: number;
  mirada?: Mirada;
  /** Palabras de la escena para la sincronía labial. */
  palabras?: WordTiming[];
  wordFrom?: number;
  wordTo?: number;
  sceneStartFrame?: number;
};

const NARANJA = COLORS.naranja;
const SOMBRA = COLORS.naranjaSombra;
const CLARO = COLORS.naranjaClaro;
const TINTA = "#0a1120";

export const Mascota: React.FC<Props> = ({
  x,
  y,
  escala = 1,
  estado,
  entrada = 0,
  salida,
  mirada = "centro",
  palabras = [],
  wordFrom = 0,
  wordTo = 0,
  sceneStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---------------- entrada y salida ---------------- */
  const entradaP = spring({
    frame: frame - entrada,
    fps,
    config: { damping: 8, stiffness: 150, mass: 0.7 },
    durationInFrames: 28,
  });

  const salidaP =
    salida === undefined
      ? 0
      : interpolate(frame, [salida, salida + 26], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const salto = Math.sin(salidaP * Math.PI) * 150;

  /* ---------------- vida ---------------- */
  const respirar = Math.sin((frame + entrada) / 23) * 3.2;
  const flotar = Math.sin((frame + entrada) / 17) * 1.8;
  const cicloParpadeo = 97;
  const faseParpadeo = (frame + entrada * 3) % cicloParpadeo;
  const parpadeo = faseParpadeo < 4 && estado !== "sorprendido";

  /* ---------------- boca: una palabra activa = abierta ---------------- */
  const segundoGlobal = (frame + sceneStartFrame) / fps;
  const rango = palabras.slice(wordFrom, wordTo);
  const palabraActiva = rango.some(
    (p) => segundoGlobal >= p.start && segundoGlobal <= p.end + 0.04,
  );
  const puedeHablar = estado === "hablando" || estado === "señalando";
  const bocaAbierta =
    puedeHablar && palabraActiva
      ? 10 + Math.abs(Math.sin(frame / 2.6)) * 14
      : 5;

  /* ---------------- mirada ---------------- */
  const mirarX =
    mirada === "izquierda" ? -7 : mirada === "derecha" ? 7 : 0;
  const mirarY = mirada === "arriba" ? -6 : 0;

  /* ---------------- brazos ---------------- */
  const saludando = estado === "saludando" || estado === "despidiendo";
  const brazosArriba = estado === "celebrando" || estado === "sorprendido";
  const senalando = estado === "señalando";
  const pulgar = estado === "pulgar";
  const negando = estado === "negando";

  const saludoOnda = Math.sin(frame / 4.6) * 14;
  const brazoDerecho = brazosArriba
    ? 198 + Math.sin(frame / 5) * 7
    : saludando
      ? 190 + saludoOnda
      : senalando
        ? mirada === "izquierda"
          ? -258
          : -104
        : pulgar
          ? -142
          : 6 + Math.sin(frame / 19) * 4;
  const brazoIzquierdo = brazosArriba
    ? -198 - Math.sin(frame / 5) * 7
    : negando
      ? -18
      : -6 - Math.sin(frame / 19) * 4;

  const saltoCelebra =
    estado === "celebrando" ? -Math.abs(Math.sin(frame / 6)) * 16 : 0;
  const temblorNiega = negando ? Math.sin(frame / 2.4) * 5 : 0;

  const visible = frame >= entrada - 3;
  const opacidad = visible
    ? interpolate(salidaP, [0, 0.75, 1], [1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) * interpolate(entradaP, [0, 0.2, 1], [0, 1, 1])
    : 0;

  const alto = 260 * escala;
  const ancho = alto * (220 / 290);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: ancho,
        height: alto,
        opacity: opacidad,
        transform: `translateY(${
          (1 - entradaP) * 230 + respirar + flotar + saltoCelebra - salto
        }px) scale(${0.82 + entradaP * 0.18})`,
        transformOrigin: "50% 100%",
        filter: `drop-shadow(0 16px 18px rgba(0,0,0,0.55)) drop-shadow(0 0 24px ${NARANJA}44)`,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <svg
        width={ancho}
        height={alto}
        viewBox="0 0 220 290"
        style={{ overflow: "visible" }}
      >
        {/* Sombra */}
        <ellipse
          cx={110}
          cy={278}
          rx={74}
          ry={10}
          fill="rgba(0,0,0,0.45)"
          opacity={1 - salidaP * 0.6}
        />

        <g transform={`translate(${temblorNiega} 0)`}>
          {/* Patitas */}
          <rect
            x={62}
            y={228}
            width={38}
            height={42}
            rx={12}
            fill={SOMBRA}
            stroke={TINTA}
            strokeWidth={5}
          />
          <rect
            x={120}
            y={228}
            width={38}
            height={42}
            rx={12}
            fill={SOMBRA}
            stroke={TINTA}
            strokeWidth={5}
          />
          <rect
            x={56}
            y={258}
            width={48}
            height={18}
            rx={8}
            fill={CLARO}
            stroke={TINTA}
            strokeWidth={5}
          />
          <rect
            x={116}
            y={258}
            width={48}
            height={18}
            rx={8}
            fill={CLARO}
            stroke={TINTA}
            strokeWidth={5}
          />

          {/* Brazo izquierdo (detrás) */}
          <g transform={`rotate(${brazoIzquierdo} 42 132)`}>
            <rect
              x={30}
              y={124}
              width={24}
              height={82}
              rx={12}
              fill={SOMBRA}
              stroke={TINTA}
              strokeWidth={5}
            />
            <circle
              cx={42}
              cy={206}
              r={13}
              fill={NARANJA}
              stroke={TINTA}
              strokeWidth={5}
            />
          </g>

          {/* Cuerpo cuadrado redondeado */}
          <g
            transform={`rotate(${negando ? Math.sin(frame / 2.2) * 3 : 0} 110 140)`}
          >
            <rect
              x={34}
              y={42}
              width={152}
              height={190}
              rx={30}
              fill={NARANJA}
              stroke={TINTA}
              strokeWidth={7}
            />
            {/* Bloques de sombra y brillo, estilo pixel */}
            <path
              d="M 62 226 L 158 226 L 158 232 L 62 232 Z"
              fill={SOMBRA}
              opacity={0.85}
            />
            <rect x={48} y={54} width={44} height={14} rx={7} fill={CLARO} opacity={0.75} />
            <rect x={150} y={60} width={22} height={54} rx={8} fill={SOMBRA} opacity={0.45} />
            <rect x={54} y={70} width={16} height={16} rx={4} fill={SOMBRA} opacity={0.35} />

            {/* Placa del pecho */}
            <rect
              x={86}
              y={196}
              width={48}
              height={22}
              rx={7}
              fill={TINTA}
              opacity={0.9}
            />
            <circle cx={98} cy={207} r={3.4} fill={CLARO} />
            <circle cx={110} cy={207} r={3.4} fill={COLORS.yellow} />
            <circle cx={122} cy={207} r={3.4} fill={COLORS.green} />

            {/* Ojos cuadrados */}
            {estado === "sorprendido" ? (
              <>
                <rect x={70} y={100} width={36} height={36} rx={8} fill={COLORS.white} stroke={TINTA} strokeWidth={4} />
                <rect x={114} y={100} width={36} height={36} rx={8} fill={COLORS.white} stroke={TINTA} strokeWidth={4} />
                <rect x={84} y={112} width={9} height={12} rx={3} fill={TINTA} />
                <rect x={128} y={112} width={9} height={12} rx={3} fill={TINTA} />
                <rect x={64} y={88} width={24} height={6} rx={3} fill={TINTA} transform="rotate(-12 76 91)" />
                <rect x={132} y={88} width={24} height={6} rx={3} fill={TINTA} transform="rotate(12 144 91)" />
              </>
            ) : (
              <>
                <g transform={`translate(${mirarX} ${mirarY})`}>
                  <rect
                    x={72}
                    y={parpadeo ? 116 : 104}
                    width={32}
                    height={parpadeo ? 5 : 32}
                    rx={parpadeo ? 2 : 6}
                    fill={TINTA}
                  />
                  <rect
                    x={116}
                    y={parpadeo ? 116 : 104}
                    width={32}
                    height={parpadeo ? 5 : 32}
                    rx={parpadeo ? 2 : 6}
                    fill={TINTA}
                  />
                  {parpadeo ? null : (
                    <>
                      <rect x={80} y={110} width={8} height={8} rx={2} fill={COLORS.white} opacity={0.9} />
                      <rect x={124} y={110} width={8} height={8} rx={2} fill={COLORS.white} opacity={0.9} />
                    </>
                  )}
                </g>
                {/* Cejas pixeladas */}
                <rect
                  x={70}
                  y={estado === "negando" ? 94 : estado === "celebrando" ? 90 : 96}
                  width={30}
                  height={6}
                  rx={3}
                  fill={TINTA}
                  transform={`rotate(${estado === "negando" ? 12 : -4} 85 97)`}
                />
                <rect
                  x={120}
                  y={estado === "negando" ? 94 : estado === "celebrando" ? 90 : 96}
                  width={30}
                  height={6}
                  rx={3}
                  fill={TINTA}
                  transform={`rotate(${estado === "negando" ? -12 : 4} 135 97)`}
                />
              </>
            )}

            {/* Boca */}
            {estado === "sorprendido" ? (
              <circle cx={110} cy={168} r={13} fill="#8a3b2c" stroke={TINTA} strokeWidth={4} />
            ) : estado === "negando" ? (
              <rect x={92} y={166} width={36} height={7} rx={3.5} fill="#8a3b2c" stroke={TINTA} strokeWidth={3} />
            ) : (
              <>
                <rect
                  x={90}
                  y={160}
                  width={40}
                  height={bocaAbierta}
                  rx={Math.min(9, bocaAbierta / 2)}
                  fill="#8a3b2c"
                  stroke={TINTA}
                  strokeWidth={4}
                />
                {bocaAbierta > 14 ? (
                  <rect x={98} y={164} width={16} height={5} rx={2.5} fill={COLORS.white} opacity={0.85} />
                ) : null}
              </>
            )}
            {/* Mejillas */}
            <rect x={58} y={146} width={12} height={7} rx={3.5} fill={COLORS.yellow} opacity={0.28} />
            <rect x={150} y={146} width={12} height={7} rx={3.5} fill={COLORS.yellow} opacity={0.28} />
          </g>

          {/* Brazos cruzados al negar */}
          {negando ? (
            <>
              <rect x={66} y={186} width={88} height={20} rx={10} fill={NARANJA} stroke={TINTA} strokeWidth={5} transform="rotate(13 110 196)" />
              <rect x={66} y={198} width={88} height={20} rx={10} fill={SOMBRA} stroke={TINTA} strokeWidth={5} transform="rotate(-13 110 208)" />
            </>
          ) : null}

          {/* Brazo derecho: saluda, señala o pulgar */}
          <g transform={`rotate(${brazoDerecho} 178 132)`}>
            <rect
              x={166}
              y={124}
              width={24}
              height={82}
              rx={12}
              fill={NARANJA}
              stroke={TINTA}
              strokeWidth={5}
            />
            <circle
              cx={178}
              cy={206}
              r={14}
              fill={NARANJA}
              stroke={TINTA}
              strokeWidth={5}
            />
            {pulgar ? (
              <rect
                x={172}
                y={192}
                width={11}
                height={24}
                rx={5}
                fill={CLARO}
                stroke={TINTA}
                strokeWidth={4}
                transform="rotate(8 177 204)"
              />
            ) : null}
          </g>

          {/* Signos de sorpresa / celebración */}
          {estado === "sorprendido" ? (
            <>
              <rect x={14} y={74} width={8} height={26} rx={4} fill={COLORS.yellow} transform={`rotate(18 ${18} ${87})`} />
              <rect x={198} y={74} width={8} height={26} rx={4} fill={COLORS.yellow} transform={`rotate(-18 ${202} ${87})`} />
            </>
          ) : null}
          {estado === "celebrando"
            ? [0, 1, 2, 3].map((i) => (
                <rect
                  key={`estrella-${i}`}
                  x={18 + i * 52}
                  y={24 + Math.abs(Math.sin(frame / 7 + i)) * 18}
                  width={8}
                  height={8}
                  rx={2}
                  fill={i % 2 ? COLORS.yellow : COLORS.green}
                  opacity={0.55 + Math.abs(Math.sin(frame / 5 + i)) * 0.45}
                />
              ))
            : null}
        </g>
      </svg>
    </div>
  );
};
