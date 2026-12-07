export type Acento = "green" | "cyan" | "yellow";

export type IconoNombre =
  | "bolt"
  | "chip"
  | "warning"
  | "check"
  | "led"
  | "board"
  | "water"
  | "fire"
  | "clock"
  | "wifi"
  | "code"
  | "arrow"
  | "spark";

export type DailyScene = {
  kind: string;
  kicker: string;
  titulo: string[];
  dato?: string;
  icono: IconoNombre;
  acento: Acento;
  startFrame: number;
  durationInFrames: number;
};

export type DailyWord = {
  text: string;
  start: number;
  end: number;
  scene: number;
};

export type DailySfx = {
  file: string;
  frame: number;
  volume: number;
};

export type DailyProps = {
  runId: string;
  audioSrc: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  title: string;
  scenes: DailyScene[];
  words: DailyWord[];
  highlights: string[];
  replacements?: Record<string, string>;
  sfx?: DailySfx[];
};

export const DEFAULT_DAILY_PROPS: DailyProps = {
  runId: "demo",
  audioSrc: "sfx/ding.wav",
  fps: 30,
  width: 1080,
  height: 1920,
  durationInFrames: 300,
  title: "Demo",
  scenes: [
    {
      kind: "gancho",
      kicker: "TALLER NODO",
      titulo: ["DEMO", "DE ESCENA"],
      icono: "bolt",
      acento: "green",
      startFrame: 0,
      durationInFrames: 300,
    },
  ],
  words: [
    { text: "Demo", start: 0, end: 1, scene: 0 },
    { text: "de", start: 1, end: 1.4, scene: 0 },
    { text: "escena.", start: 1.4, end: 2.2, scene: 0 },
  ],
  highlights: ["Demo"],
  replacements: {},
  sfx: [],
};
