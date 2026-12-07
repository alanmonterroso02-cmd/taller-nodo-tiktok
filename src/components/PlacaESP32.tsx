/**
 * PLACA ESP32 — diagrama SVG reutilizable.
 *
 * No es la réplica de ninguna marca: es un esquema claro y reconocible
 * de una placa de desarrollo (módulo central con antena, USB en un
 * extremo, regulador, traductor USB, botones, LED y pines a los lados).
 *
 * Cada parte se puede resaltar por separado para la serie «Anatomía».
 * Todo es SVG/CSS: sin imágenes ni logos externos.
 */
import { useId } from "react";
import type { CSSProperties } from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../configElectronica";
import { POPPINS } from "../fonts";

export type PartePlaca =
  | "todo"
  | "modulo"
  | "chip"
  | "antena"
  | "usb"
  | "traductor"
  | "regulador"
  | "en"
  | "boot"
  | "ledRojo"
  | "ledAzul"
  | "pines"
  | "pinesIzquierda"
  | "pinesDerecha";

type Props = {
  /** Ancho en px de composición. El alto sale del viewBox (440 × 700). */
  width?: number;
  /** Parte que se ilumina; el resto se atenúa. */
  highlight?: PartePlaca | null;
  /** Si es false, no se atenúa el resto de la placa. */
  atenuar?: boolean;
  /** 30 pines (15 por lado) o 38 pines (19 por lado). */
  pines?: 30 | 38;
  ledRojo?: boolean;
  ledAzul?: boolean;
  antenaOndas?: boolean;
  usbActivo?: boolean;
  /** Fade/entrada externa 0–1. */
  opacidad?: number;
  /** Frame local de aparición de cada pieza (para armar la placa). */
  aparicion?: Partial<Record<PartePlaca, number>>;
  style?: CSSProperties;
};

export const PlacaESP32: React.FC<Props> = ({
  width = 440,
  highlight = null,
  atenuar = true,
  pines = 30,
  ledRojo = false,
  ledAzul = false,
  antenaOndas = false,
  usbActivo = false,
  opacidad = 1,
  aparicion,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `placa-${rawId}`;
  const alto = width * (700 / 440);

  const pulso = 0.55 + Math.abs(Math.sin(frame / 7)) * 0.45;
  const es = (parte: PartePlaca) =>
    highlight === "todo" ||
    highlight === parte ||
    (highlight === "pines" &&
      (parte === "pinesIzquierda" || parte === "pinesDerecha"));
  const opacidadParte = (parte: PartePlaca) => {
    if (!highlight || !atenuar) return 1;
    return es(parte) ? 1 : 0.28;
  };
  const brillo = (parte: PartePlaca, color: string) =>
    es(parte) && highlight !== null
      ? `drop-shadow(0 0 ${10 + pulso * 14}px ${color})`
      : "none";

  /** Animación de armado: cada pieza entra con un pop en su frame. */
  const arma = (parte: PartePlaca, cx: number, cy: number) => {
    const delay = aparicion?.[parte];
    if (delay === undefined) return { opacidad: 1, transform: undefined };
    const p = spring({
      frame: frame - delay,
      fps,
      config: { damping: 9, stiffness: 190, mass: 0.5 },
      durationInFrames: 20,
    });
    const escala = interpolate(p, [0, 1], [0.18, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      opacidad: interpolate(p, [0, 0.2, 1], [0, 1, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      transform: `translate(${cx} ${cy}) scale(${escala}) translate(${-cx} ${-cy})`,
    };
  };

  const pinCount = pines === 38 ? 19 : 15;
  const pinAlto = 14;
  const pinGap = 26;
  const pinInicio = 220;

  const apModulo = arma("modulo", 220, 333);
  const apUsb = arma("usb", 220, 30);
  const apTraductor = arma("traductor", 109, 132);
  const apRegulador = arma("regulador", 337, 132);
  const apEn = arma("en", 113, 538);
  const apBoot = arma("boot", 327, 538);
  const apLedRojo = arma("ledRojo", 150, 640);
  const apLedAzul = arma("ledAzul", 190, 640);
  const apPinesIzq = arma("pinesIzquierda", 27, 430);
  const apPinesDer = arma("pinesDerecha", 413, 430);

  const pin = (i: number, lado: "izq" | "der", color: string) => {
    const y = pinInicio + i * pinGap;
    const x = lado === "izq" ? 12 : 398;
    return (
      <g key={`${lado}-${i}`}>
        <rect
          x={x}
          y={y}
          width={30}
          height={pinAlto}
          rx={5}
          fill={color}
          stroke={COLORS.bgDeep}
          strokeWidth={2}
        />
        <rect
          x={lado === "izq" ? 18 : 404}
          y={y + 4}
          width={18}
          height={pinAlto - 8}
          rx={2}
          fill={COLORS.bgDeep}
          opacity={0.45}
        />
      </g>
    );
  };

  return (
    <div
      style={{
        width,
        height: alto,
        opacity: opacidad,
        filter: `drop-shadow(0 18px 26px rgba(0,0,0,0.55))`,
        ...style,
      }}
    >
      <svg
        width={width}
        height={alto}
        viewBox="0 0 440 700"
        style={{ overflow: "visible" }}
      >
        <defs>
          <linearGradient id={`${id}-pcb`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b3a44" />
            <stop offset="1" stopColor="#122a35" />
          </linearGradient>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cbd5e1" />
            <stop offset="0.5" stopColor="#94a3b8" />
            <stop offset="1" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id={`${id}-usb`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2e8f0" />
            <stop offset="1" stopColor="#64748b" />
          </linearGradient>
        </defs>

        {/* Pines: van primero para que queden debajo de la placa */}
        <g
          opacity={opacidadParte("pinesIzquierda") * apPinesIzq.opacidad}
          transform={apPinesIzq.transform}
          style={{ filter: brillo("pinesIzquierda", COLORS.cyan) }}
        >
          {Array.from({ length: pinCount }, (_, i) =>
            pin(i, "izq", es("pinesIzquierda") ? COLORS.cyan : COLORS.yellow),
          )}
        </g>
        <g
          opacity={opacidadParte("pinesDerecha") * apPinesDer.opacidad}
          transform={apPinesDer.transform}
          style={{ filter: brillo("pinesDerecha", COLORS.cyan) }}
        >
          {Array.from({ length: pinCount }, (_, i) =>
            pin(i, "der", es("pinesDerecha") ? COLORS.cyan : COLORS.yellow),
          )}
        </g>

        {/* PCB */}
        <rect
          x={34}
          y={14}
          width={372}
          height={672}
          rx={28}
          fill={`url(#${id}-pcb)`}
          stroke={COLORS.green}
          strokeWidth={5}
        />
        <rect
          x={46}
          y={26}
          width={348}
          height={648}
          rx={20}
          fill="none"
          stroke={COLORS.cyan}
          strokeWidth={2}
          opacity={0.35}
        />

        {/* Agujeros de montaje */}
        {[
          [56, 36],
          [384, 36],
          [56, 664],
          [384, 664],
        ].map(([cx, cy], i) => (
          <circle
            key={`agujero-${i}`}
            cx={cx}
            cy={cy}
            r={8}
            fill={COLORS.bgDeep}
            stroke={COLORS.muted}
            strokeWidth={3}
          />
        ))}

        {/* Pistas decorativas (esquema, no marca real) */}
        <g stroke={COLORS.cyan} strokeWidth={2} opacity={0.32} fill="none">
          <path d="M 70 160 H 110 V 200" />
          <path d="M 360 160 H 330 V 200" />
          <path d="M 60 480 H 100 V 520" />
          <path d="M 380 480 H 340 V 520" />
          <path d="M 120 620 H 320" />
          <path d="M 150 170 H 290" />
        </g>
        <g fill={COLORS.green} opacity={0.5}>
          <circle cx={70} cy={160} r={4} />
          <circle cx={360} cy={160} r={4} />
          <circle cx={120} cy={620} r={4} />
          <circle cx={320} cy={620} r={4} />
        </g>

        {/* MÓDULO metálico central */}
        <g
          opacity={opacidadParte("modulo") * apModulo.opacidad}
          transform={apModulo.transform}
          style={{ filter: brillo("modulo", COLORS.green) }}
        >
          <rect
            x={104}
            y={196}
            width={232}
            height={274}
            rx={10}
            fill={`url(#${id}-metal)`}
            stroke={COLORS.bgDeep}
            strokeWidth={6}
          />
          <rect
            x={114}
            y={206}
            width={212}
            height={254}
            rx={6}
            fill="none"
            stroke={COLORS.white}
            strokeWidth={2}
            opacity={0.35}
          />
          {/* Chip dentro del módulo (esquema) */}
          <g
            opacity={opacidadParte("chip")}
            style={{ filter: brillo("chip", COLORS.yellow) }}
          >
            <rect
              x={144}
              y={250}
              width={152}
              height={116}
              rx={10}
              fill="#0b1220"
              stroke={es("chip") ? COLORS.yellow : COLORS.cyan}
              strokeWidth={5}
              strokeDasharray={es("chip") ? "0" : "10 7"}
            />
            <text
              x={220}
              y={306}
              textAnchor="middle"
              fill={COLORS.white}
              fontFamily={POPPINS}
              fontWeight={800}
              fontSize={32}
              letterSpacing={1}
            >
              ESP32
            </text>
            <text
              x={220}
              y={336}
              textAnchor="middle"
              fill={COLORS.muted}
              fontFamily={MONO}
              fontSize={14}
              letterSpacing={1}
            >
              ESPRESSIF
            </text>
            {/* Patitas del chip */}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={`pata-${i}`}>
                <rect x={144} y={266 + i * 20} width={12} height={8} fill={COLORS.cyan} opacity={0.8} />
                <rect x={284} y={266 + i * 20} width={12} height={8} fill={COLORS.cyan} opacity={0.8} />
              </g>
            ))}
          </g>
          {/* Memoria flash (esquema) */}
          <rect
            x={144}
            y={378}
            width={62}
            height={48}
            rx={5}
            fill="#0b1220"
            stroke={COLORS.cyan}
            strokeWidth={3}
          />
          <text x={175} y={407} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={13}>
            FLASH
          </text>
          <rect
            x={224}
            y={378}
            width={72}
            height={48}
            rx={5}
            fill="#0b1220"
            stroke={COLORS.cyan}
            strokeWidth={3}
          />
          <text x={260} y={407} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={13}>
            ANTENA
          </text>

          {/* ANTENA: zigzag en una punta del módulo */}
          <g
            opacity={opacidadParte("antena")}
            style={{ filter: brillo("antena", COLORS.yellow) }}
          >
            <rect
              x={104}
              y={430}
              width={232}
              height={40}
              rx={6}
              fill={es("antena") ? "rgba(250,204,21,0.22)" : "rgba(7,13,26,0.35)"}
              stroke={es("antena") ? COLORS.yellow : COLORS.cyan}
              strokeWidth={es("antena") ? 4 : 2}
            />
            <path
              d="M 122 452 L 138 440 L 154 462 L 170 440 L 186 462 L 202 440 L 218 462 L 234 440 L 250 462 L 266 440 L 282 462 L 298 440 L 314 452"
              fill="none"
              stroke={es("antena") ? COLORS.yellow : COLORS.cyan}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Ondas de la antena */}
        {antenaOndas ? (
          <g
            fill="none"
            stroke={COLORS.yellow}
            strokeWidth={4}
            opacity={0.65}
            transform="translate(336 450)"
          >
            {[0, 1, 2].map((i) => {
              const t = (frame / 18 + i * 0.33) % 1;
              return (
                <path
                  key={`onda-antena-${i}`}
                  d={`M ${8 + i * 0} ${-10 - i * 10} Q ${28 + t * 34} 0 ${8 + i * 0} ${10 + i * 10}`}
                  opacity={(1 - t) * 0.9}
                  transform={`scale(${0.8 + t * 0.35})`}
                />
              );
            })}
          </g>
        ) : null}

        {/* USB en el extremo superior */}
        <g
          opacity={opacidadParte("usb") * apUsb.opacidad}
          transform={apUsb.transform}
          style={{ filter: brillo("usb", COLORS.cyan) }}
        >
          <rect
            x={162}
            y={-6}
            width={116}
            height={72}
            rx={9}
            fill={`url(#${id}-usb)`}
            stroke={COLORS.bgDeep}
            strokeWidth={6}
          />
          <rect
            x={180}
            y={8}
            width={80}
            height={34}
            rx={4}
            fill="#0b1220"
            stroke={COLORS.muted}
            strokeWidth={2}
          />
          <rect x={192} y={14} width={56} height={9} rx={2} fill={COLORS.muted} opacity={usbActivo ? 1 : 0.55} />
          <rect x={192} y={28} width={56} height={9} rx={2} fill={COLORS.muted} opacity={usbActivo ? 1 : 0.55} />
          {usbActivo ? (
            <circle cx={250} cy={55} r={5} fill={COLORS.green}>
              <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
            </circle>
          ) : null}
        </g>

        {/* Traductor USB (cerca del USB) */}
        <g
          opacity={opacidadParte("traductor") * apTraductor.opacidad}
          transform={apTraductor.transform}
          style={{ filter: brillo("traductor", COLORS.cyan) }}
        >
          <rect
            x={70}
            y={104}
            width={78}
            height={56}
            rx={6}
            fill="#0b1220"
            stroke={es("traductor") ? COLORS.cyan : COLORS.muted}
            strokeWidth={es("traductor") ? 5 : 3}
          />
          <text x={109} y={126} textAnchor="middle" fill={COLORS.white} fontFamily={MONO} fontSize={13} fontWeight={700}>
            USB
          </text>
          <text x={109} y={144} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={11}>
            CP2102
          </text>
          {[0, 1, 2, 3].map((i) => (
            <g key={`pata-usb-${i}`}>
              <rect x={76 + i * 18} y={160} width={9} height={12} fill={COLORS.muted} />
              <rect x={76 + i * 18} y={92} width={9} height={12} fill={COLORS.muted} />
            </g>
          ))}
        </g>

        {/* Regulador de voltaje */}
        <g
          opacity={opacidadParte("regulador") * apRegulador.opacidad}
          transform={apRegulador.transform}
          style={{ filter: brillo("regulador", COLORS.yellow) }}
        >
          <rect
            x={296}
            y={104}
            width={82}
            height={56}
            rx={6}
            fill="#0b1220"
            stroke={es("regulador") ? COLORS.yellow : COLORS.muted}
            strokeWidth={es("regulador") ? 5 : 3}
          />
          <text x={337} y={126} textAnchor="middle" fill={COLORS.white} fontFamily={MONO} fontSize={12} fontWeight={700}>
            REG
          </text>
          <text x={337} y={144} textAnchor="middle" fill={COLORS.yellow} fontFamily={MONO} fontSize={11}>
            3.3V
          </text>
          {[0, 1, 2].map((i) => (
            <rect key={`pata-reg-${i}`} x={310 + i * 26} y={160} width={10} height={14} fill={COLORS.muted} />
          ))}
        </g>

        {/* Botones EN y BOOT */}
        <g
          opacity={opacidadParte("en") * apEn.opacidad}
          transform={apEn.transform}
          style={{ filter: brillo("en", COLORS.green) }}
        >
          <rect
            x={82}
            y={512}
            width={62}
            height={52}
            rx={10}
            fill={es("en") ? COLORS.green : "#1e293b"}
            stroke={COLORS.bgDeep}
            strokeWidth={5}
          />
          <rect x={100} y={526} width={26} height={22} rx={5} fill={COLORS.bgDeep} opacity={0.5} />
          <text x={113} y={586} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={21}>
            EN
          </text>
        </g>
        <g
          opacity={opacidadParte("boot") * apBoot.opacidad}
          transform={apBoot.transform}
          style={{ filter: brillo("boot", COLORS.yellow) }}
        >
          <rect
            x={296}
            y={512}
            width={62}
            height={52}
            rx={10}
            fill={es("boot") ? COLORS.yellow : "#1e293b"}
            stroke={COLORS.bgDeep}
            strokeWidth={5}
          />
          <rect x={314} y={526} width={26} height={22} rx={5} fill={COLORS.bgDeep} opacity={0.5} />
          <text x={327} y={586} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={21}>
            BOOT
          </text>
        </g>

        {/* LED rojo y azul */}
        <g opacity={opacidadParte("ledRojo") * apLedRojo.opacidad} transform={apLedRojo.transform}>
          <circle
            cx={150}
            cy={628}
            r={11}
            fill={ledRojo ? "#ef4444" : "#5b1a1a"}
            stroke={COLORS.bgDeep}
            strokeWidth={3}
            style={{
              filter: ledRojo
                ? `drop-shadow(0 0 ${12 + pulso * 10}px #ef4444)`
                : "none",
            }}
          />
          <text x={150} y={662} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={12}>
            PWR
          </text>
        </g>
        <g opacity={opacidadParte("ledAzul") * apLedAzul.opacidad} transform={apLedAzul.transform}>
          <circle
            cx={190}
            cy={628}
            r={11}
            fill={ledAzul ? "#38bdf8" : "#12324a"}
            stroke={COLORS.bgDeep}
            strokeWidth={3}
            style={{
              filter: ledAzul
                ? `drop-shadow(0 0 ${12 + pulso * 10}px #38bdf8)`
                : "none",
            }}
          />
          <text x={190} y={662} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={12}>
            IO2
          </text>
        </g>
      </svg>
    </div>
  );
};

const MONO =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/* ---------------------------------------------------------- */
/*  MÓDULO suelto (para la escena de los tres niveles)         */
/* ---------------------------------------------------------- */

export const ModuloESP32: React.FC<{
  width?: number;
  highlight?: "chip" | "flash" | "antena" | "todo" | null;
  style?: CSSProperties;
}> = ({ width = 300, highlight = null, style }) => {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `modulo-${rawId}`;
  const alto = width * (330 / 360);
  const es = (p: "chip" | "flash" | "antena") =>
    highlight === "todo" || highlight === p;
  const op = (p: "chip" | "flash" | "antena") =>
    !highlight || highlight === "todo" ? 1 : es(p) ? 1 : 0.35;

  return (
    <div style={{ width, height: alto, ...style }}>
      <svg width={width} height={alto} viewBox="0 0 360 330" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cbd5e1" />
            <stop offset="0.5" stopColor="#94a3b8" />
            <stop offset="1" stopColor="#64748b" />
          </linearGradient>
        </defs>
        <rect
          x={8}
          y={8}
          width={344}
          height={270}
          rx={12}
          fill={`url(#${id}-metal)`}
          stroke={COLORS.bgDeep}
          strokeWidth={6}
        />
        <g opacity={op("chip")}>
          <rect
            x={88}
            y={50}
            width={184}
            height={110}
            rx={8}
            fill="#0b1220"
            stroke={es("chip") ? COLORS.yellow : COLORS.cyan}
            strokeWidth={4}
          />
          <text x={180} y={104} textAnchor="middle" fill={COLORS.white} fontFamily={POPPINS} fontWeight={800} fontSize={34}>
            ESP32
          </text>
          <text x={180} y={132} textAnchor="middle" fill={COLORS.muted} fontFamily={MONO} fontSize={13}>
            EL CHIP
          </text>
        </g>
        <g opacity={op("flash")}>
          <rect
            x={88}
            y={182}
            width={76}
            height={52}
            rx={5}
            fill="#0b1220"
            stroke={es("flash") ? COLORS.cyan : COLORS.muted}
            strokeWidth={4}
          />
          <text x={126} y={214} textAnchor="middle" fill={COLORS.white} fontFamily={MONO} fontSize={13}>
            FLASH
          </text>
        </g>
        <g opacity={op("antena")}>
          <rect
            x={190}
            y={182}
            width={82}
            height={52}
            rx={5}
            fill={es("antena") ? "rgba(250,204,21,0.25)" : "#0b1220"}
            stroke={es("antena") ? COLORS.yellow : COLORS.muted}
            strokeWidth={4}
          />
          <text x={231} y={214} textAnchor="middle" fill={COLORS.white} fontFamily={MONO} fontSize={13}>
            ANTENA
          </text>
        </g>
        {/* Antena impresa en la punta del módulo */}
        <g opacity={op("antena")}>
          <rect x={8} y={278} width={344} height={44} rx={6} fill={COLORS.bgDeep} opacity={0.7} />
          <path
            d="M 26 306 L 46 290 L 66 318 L 86 290 L 106 318 L 126 290 L 146 318 L 166 290 L 186 318 L 206 290 L 226 318 L 246 290 L 266 318 L 286 290 L 306 318 L 326 296"
            fill="none"
            stroke={es("antena") ? COLORS.yellow : COLORS.cyan}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
};
