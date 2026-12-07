import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Mascota } from "../../components/Mascota";
import { PlacaESP32 } from "../../components/PlacaESP32";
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
import { POPPINS } from "../../fonts";
import { Chispas, Equis, Etiqueta, Palomita, Panel, Titular } from "./ui";

const ArduinoUno: React.FC = () => (
  <svg width={300} height={234} viewBox="0 0 320 250" style={{ overflow: "visible", filter: "drop-shadow(0 16px 24px rgba(0,0,0,0.5))" }}>
    <rect x={12} y={26} width={296} height={196} rx={16} fill="#123243" stroke={COLORS.cyan} strokeWidth={5} />
    <rect x={12} y={26} width={296} height={196} rx={16} fill="none" stroke={COLORS.white} strokeWidth={2} opacity={0.18} />
    {/* USB */}
    <rect x={16} y={62} width={76} height={70} rx={6} fill="#cbd5e1" stroke={COLORS.bgDeep} strokeWidth={4} />
    <rect x={26} y={76} width={56} height={40} rx={3} fill="#0b1220" />
    {/* Headers */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={`h-${i}`} x={108 + i * 23} y={10} width={14} height={30} rx={3} fill={COLORS.yellow} />
    ))}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={`b-${i}`} x={108 + i * 23} y={208} width={14} height={30} rx={3} fill={COLORS.yellow} opacity={0.8} />
    ))}
    {/* Chip */}
    <rect x={126} y={100} width={90} height={64} rx={6} fill="#0b1220" stroke={COLORS.muted} strokeWidth={3} />
    {/* Botón */}
    <rect x={240} y={96} width={40} height={34} rx={6} fill={COLORS.green} opacity={0.8} />
    <text x={62} y={162} textAnchor="middle" fill={COLORS.yellow} fontFamily={POPPINS} fontWeight={800} fontSize={26}>
      5 V
    </text>
  </svg>
);

export const Voltajes: React.FC = () => {
  const frame = useCurrentFrame();
  const b = BEATS;
  const s = SCENES.voltajes;
  const peligro = frame >= b.voltajesPeligro;
  const sacudida = useSacudida(b.voltajesPeligro, 14);

  return (
    <AbsoluteFill style={{ transform: peligro ? `translate(${sacudida.x}px, ${sacudida.y}px)` : undefined }}>
      <Titular delay={0} top={150} size={90} maxWidth={920}>
        {TEXTOS.voltajes.titulo}
      </Titular>

      <Panel x={60} y={300} width={460} height={500} color={COLORS.green} delay={4}>
        <div style={{ position: "absolute", top: 12, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 0.98, color: COLORS.white }}>
          ESP32
          <br />
          <span style={{ color: COLORS.green }}>3.3 V</span>
        </div>
        <div style={{ position: "absolute", left: 152, top: 150 }}>
          <PlacaESP32 width={156} pines={30} ledRojo ledAzul={false} highlight={peligro ? "pinesDerecha" : "todo"} atenuar={peligro} />
        </div>
        <div style={{ position: "absolute", left: 22, top: 402 }}>
          <Etiqueta delay={b.voltajesPines} color={COLORS.green} size={54}>
            {TEXTOS.voltajes.gpio}
          </Etiqueta>
        </div>
        {!peligro ? (
          <div style={{ position: "absolute", right: 14, top: 168 }}>
            <Palomita x={0} y={0} size={96} delay={b.voltajesEsp32} />
          </div>
        ) : null}
      </Panel>

      <Panel x={560} y={300} width={460} height={500} color={COLORS.cyan} delay={14}>
        <div style={{ position: "absolute", top: 12, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, lineHeight: 0.98, color: COLORS.white }}>
          ARDUINO UNO
          <br />
          <span style={{ color: COLORS.cyan }}>5 V</span>
        </div>
        <div style={{ position: "absolute", left: 84, top: 148 }}>
          <ArduinoUno />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: POPPINS, fontWeight: 800, fontSize: 54, color: COLORS.muted }}>
          PLACA DE 5 V
        </div>
      </Panel>

      {peligro ? (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
            <path d="M 600 620 H 452" fill="none" stroke={COLORS.rojo} strokeWidth={13} strokeLinecap="round" strokeDasharray="18 12" />
            <path d="M 480 585 L 438 620 L 480 655" fill="none" stroke={COLORS.rojo} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: "absolute", left: 498, top: 548 }}>
            <Etiqueta delay={b.voltajesPeligro} color={COLORS.rojo} size={58}>
              5 V
            </Etiqueta>
          </div>
          <Equis x={368} y={546} size={144} delay={b.voltajesPeligro + 3} />
          <Chispas x={420} y={618} frame={frame} start={b.voltajesPeligro + 2} count={16} radius={140} color={COLORS.rojo} />
        </>
      ) : null}

      <div style={{ position: "absolute", top: 840, left: 70, right: 70, display: "flex", justifyContent: "center", opacity: peligro ? 1 : 0 }}>
        <Etiqueta delay={b.voltajesPeligro + 6} color={COLORS.rojo} size={58} style={{ maxWidth: 900 }}>
          {TEXTOS.voltajes.peligro1}
          <br />
          {TEXTOS.voltajes.peligro2}
        </Etiqueta>
      </div>

      <div style={{ position: "absolute", top: 1036, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: frame >= b.voltajesRevisa ? 1 : 0 }}>
        <Etiqueta delay={b.voltajesRevisa} color={COLORS.yellow} size={54} style={{ maxWidth: 900 }}>
          {TEXTOS.voltajes.recordatorio}
        </Etiqueta>
      </div>

      <Mascota
        x={92}
        y={1262}
        estado={peligro ? "negando" : "hablando"}
        mirada="izquierda"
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
