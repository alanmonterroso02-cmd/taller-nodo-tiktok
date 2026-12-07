/**
 * Construye un video diario de Taller Nodo a partir de brief.json.
 *
 * Uso:
 *   node scripts/render-run.mjs data/runs/2026-12-07
 *   node scripts/render-run.mjs data/runs/2026-12-07 --reuse-voice --skip-render
 *
 * Entrada:  data/runs/<fecha>/brief.json  (lo escribe el agente)
 * Salida:   data/runs/<fecha>/props.json, publicacion.md, manifest.json
 *           public/daily/<fecha>/voz.mp3 + alignment
 *           out/<fecha>.mp4
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { ensureSfx } from "./ensure-sfx.mjs";

const args = process.argv.slice(2);
const runDirArg = args.find((a) => !a.startsWith("--"));
const flags = new Set(args.filter((a) => a.startsWith("--")));

function runNpx(npxArgs, options = {}) {
  if (process.platform === "win32") {
    const citar = (a) =>
      /[\s"&|<>^]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a;
    return spawnSync(
      process.env.ComSpec || "cmd.exe",
      ["/d", "/s", "/c", `npx ${npxArgs.map(citar).join(" ")}`],
      options,
    );
  }
  return spawnSync("npx", npxArgs, options);
}


if (!runDirArg) {
  console.error("Uso: node scripts/render-run.mjs data/runs/AAAA-MM-DD [--reuse-voice] [--skip-render]");
  process.exit(1);
}

const root = process.cwd();
ensureSfx(root);
const runDir = resolve(root, runDirArg);
const briefPath = join(runDir, "brief.json");

if (!existsSync(briefPath)) {
  console.error(`No existe ${briefPath}. El agente debe escribirlo primero.`);
  process.exit(1);
}

const brief = JSON.parse(readFileSync(briefPath, "utf8"));
const cfg = JSON.parse(
  readFileSync(join(root, "pipeline", "config.json"), "utf8"),
);
const fecha = String(brief.fecha || runDirArg.split(/[\\/]/).pop());
const fps = Number(brief.fps || 30);
const width = Number(brief.width || 1080);
const height = Number(brief.height || 1920);
const velocidad = Number(brief.voz?.velocidad || 1.05);

const ICONOS = new Set([
  "bolt", "chip", "warning", "check", "led", "board", "water",
  "fire", "clock", "wifi", "code", "arrow", "spark",
]);
const ACENTOS = new Set(["green", "cyan", "yellow"]);
const KINDS = new Set(["gancho", "giro", "explicacion", "cierre"]);

const escenas = brief.escenas;
if (!Array.isArray(escenas) || escenas.length < 3 || escenas.length > 5) {
  console.error("brief.escenas debe tener entre 3 y 5 escenas.");
  process.exit(1);
}
escenas.forEach((e, i) => {
  if (!e.texto || !String(e.texto).trim()) {
    console.error(`La escena ${i + 1} no tiene texto.`);
    process.exit(1);
  }
  if (!Array.isArray(e.titulo) || e.titulo.length === 0) {
    console.error(`La escena ${i + 1} no tiene titulo (array de líneas).`);
    process.exit(1);
  }
  if (!ICONOS.has(e.icono)) e.icono = "spark";
  if (!ACENTOS.has(e.acento)) e.acento = "green";
  if (!KINDS.has(e.kind)) e.kind = i === 0 ? "gancho" : i === escenas.length - 1 ? "cierre" : "explicacion";
});

const publicDir = join(root, "public", "daily", fecha);
mkdirSync(publicDir, { recursive: true });
mkdirSync(runDir, { recursive: true });
mkdirSync(join(root, "out"), { recursive: true });

// 1. Guion completo (una sola toma, sin pausas raras).
const guion = escenas
  .map((e) => String(e.texto).replace(/\s+/g, " ").trim())
  .join(" ");
const guionPath = join(runDir, "guion.txt");
writeFileSync(guionPath, guion + "\n", "utf8");

// 2. Voz con timestamps. Liam (ElevenLabs) por defecto; Edge TTS como respaldo.
const vozPath = join(publicDir, "voz.mp3");
const alignmentPath = join(publicDir, "voz.alignment.json");
const propsPath = join(runDir, "props.json");
const reusarProps =
  flags.has("--reuse-voice") && existsSync(vozPath) && existsSync(propsPath);
let reuse =
  flags.has("--reuse-voice") && existsSync(vozPath) && existsSync(alignmentPath);
const allowSilent = flags.has("--allow-silent");

const proveedor =
  brief.voz?.proveedor || process.env.TTS_PROVIDER || "elevenlabs";
const permitirEdge =
  flags.has("--allow-edge") ||
  proveedor === "edge" ||
  cfg.voz?.fallback === "edge";

let words = [];
let audioEnd = 0;
let vozUsada = proveedor;

if (reusarProps) {
  const previo = JSON.parse(readFileSync(propsPath, "utf8"));
  words = (previo.words || []).map((w) => ({ ...w }));
  if (words.length) {
    audioEnd = Math.max(...words.map((w) => w.end)) + 0.35;
    reuse = true;
    vozUsada = previo.vozProveedor || "reutilizada";
  }
}

function dividirPalabras(texto) {
  return String(texto).trim().split(/\s+/).filter(Boolean);
}

function generarVozEdge() {
  const voz = brief.voz?.edgeVoice || cfg.voz?.edgeVoice || "es-GT-AndresNeural";
  const rate = brief.voz?.edgeRate || cfg.voz?.edgeRate || "+8%";
  const wordsPath = join(publicDir, "voz.words.json");
  console.log(`→ Generando voz con Edge TTS (${voz} ${rate})...`);
  const python = process.platform === "win32" ? "python" : "python3";
  const res = spawnSync(
    python,
    [
      join(root, "scripts", "edge_tts_words.py"),
      guionPath,
      vozPath,
      wordsPath,
      voz,
      rate,
    ],
    { stdio: "inherit", cwd: root },
  );
  if (res.status !== 0) {
    throw new Error("Falló Edge TTS. Instala con: python -m pip install --user edge-tts");
  }
  const data = JSON.parse(readFileSync(wordsPath, "utf8"));
  words = (data.words || []).map((w) => ({ ...w, scene: 0 }));
  if (!words.length) throw new Error("Edge TTS no devolvió límites de palabra.");
  audioEnd = Number(data.duration || 0) + 0.3;
  vozUsada = `edge:${voz}`;
}

function generarSilencio() {
  console.warn("⚠ Sin voz: generando audio silencioso y tiempos estimados (modo prueba).");
  const textos = dividirPalabras(guion);
  let t = 0.2;
  for (const texto of textos) {
    const dur = Math.min(0.72, Math.max(0.24, 0.2 + texto.length * 0.045));
    words.push({ text: texto, start: t, end: t + dur });
    t += dur + 0.05;
  }
  audioEnd = t + 0.35;
  vozUsada = "silencioso";
  const ffmpeg = runNpx(
    [
      "remotion", "ffmpeg", "-y",
      "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
      "-t", String(audioEnd),
      "-c:a", "libmp3lame", "-q:a", "9",
      vozPath,
    ],
    { stdio: "inherit", cwd: root },
  );
  if (ffmpeg.status !== 0) {
    console.error("No se pudo generar el audio silencioso.");
    process.exit(1);
  }
}

if (!reuse) {
  if (proveedor === "edge") {
    generarVozEdge();
  } else {
    console.log("→ Generando voz con ElevenLabs (Liam 1.05)...");
    const voiceScript = join(root, "scripts", "generate-voice.mjs");
    const res = spawnSync(
      process.execPath,
      [voiceScript, guionPath, vozPath, String(velocidad)],
      { stdio: "inherit", cwd: root },
    );
    if (res.status !== 0) {
      if (permitirEdge) {
        console.warn("⚠ ElevenLabs falló (¿cuota?). Uso Edge TTS como respaldo.");
        try {
          generarVozEdge();
        } catch (error) {
          console.error(String(error.message || error));
          process.exit(1);
        }
      } else if (allowSilent) {
        generarSilencio();
      } else {
        console.error(
          "Falló la generación de voz. Añade --allow-edge para usar Edge TTS o --allow-silent para probar el render.",
        );
        process.exit(res.status || 1);
      }
    }
  }
}

if (!words.length) {
  const alignmentFile = JSON.parse(readFileSync(alignmentPath, "utf8"));
  const alignment = alignmentFile.alignment;
  if (!alignment?.characters?.length) {
    console.error("El alignment no trae caracteres.");
    process.exit(1);
  }

  // 3. Palabras con tiempos reales.
  const chars = alignment.characters;
  const starts = alignment.character_start_times_seconds;
  const ends = alignment.character_end_times_seconds;
  let actual = "";
  let inicio = null;
  let fin = null;
  for (let i = 0; i < chars.length; i += 1) {
    const c = chars[i];
    if (/\s/.test(c)) {
      if (actual) {
        words.push({ text: actual, start: inicio, end: fin });
        actual = "";
        inicio = null;
        fin = null;
      }
    } else {
      if (inicio === null) inicio = starts[i];
      actual += c;
      fin = ends[i];
    }
  }
  if (actual) words.push({ text: actual, start: inicio, end: fin });
  audioEnd = Math.max(...words.map((w) => w.end)) + 0.35;
}
const maxSeconds = Number(brief.duracionMaximaSegundos || 90);
if (audioEnd > maxSeconds) {
  console.warn(
    `⚠ El audio dura ${audioEnd.toFixed(1)}s y el máximo configurado es ${maxSeconds}s.`,
  );
}

// 4. Repartir palabras por escena según el texto de cada una.
const counts = escenas.map(
  (e) => String(e.texto).trim().split(/\s+/).filter(Boolean).length,
);
const limits = [];
let acumulado = 0;
for (let i = 0; i < counts.length; i += 1) {
  acumulado += counts[i];
  limits.push(i === counts.length - 1 ? words.length : Math.min(acumulado, words.length));
}
// Corrige si el conteo del alignment no coincide exactamente.
for (let i = 1; i < limits.length; i += 1) {
  if (limits[i] < limits[i - 1]) limits[i] = limits[i - 1];
}

const sceneStartTimes = escenas.map((_, i) => {
  const firstWord = i === 0 ? 0 : limits[i - 1];
  return i === 0 ? 0 : words[Math.min(firstWord, words.length - 1)].start;
});

const totalFrames = Math.max(30, Math.ceil(audioEnd * fps));
const startFrames = sceneStartTimes.map((t) => Math.max(0, Math.floor(t * fps)));
startFrames[0] = 0;
for (let i = 1; i < startFrames.length; i += 1) {
  if (startFrames[i] <= startFrames[i - 1]) startFrames[i] = startFrames[i - 1] + 15;
}

const dailyScenes = escenas.map((e, i) => {
  const startFrame = startFrames[i];
  const endFrame = i === escenas.length - 1 ? totalFrames : startFrames[i + 1];
  return {
    kind: e.kind,
    kicker: String(e.kicker || "TALLER NODO").toUpperCase().slice(0, 28),
    titulo: e.titulo.map((t) => String(t).toUpperCase()),
    dato: e.dato ? String(e.dato) : undefined,
    icono: e.icono,
    acento: e.acento,
    startFrame,
    durationInFrames: Math.max(15, endFrame - startFrame),
  };
});

// 5. Palabras con índice de escena para depurar.
const wordScene = [];
for (let s = 0; s < escenas.length; s += 1) {
  const desde = s === 0 ? 0 : limits[s - 1];
  const hasta = limits[s];
  for (let w = desde; w < hasta; w += 1) {
    if (words[w]) wordScene.push({ ...words[w], scene: s });
  }
}
for (let w = wordScene.length; w < words.length; w += 1) {
  wordScene.push({ ...words[w], scene: escenas.length - 1 });
}

// 6. Highlights y reemplazos visibles.
const palabrasClave = Array.isArray(brief.palabrasClave)
  ? brief.palabrasClave.map((p) => String(p).toUpperCase())
  : [];
const deTitulos = escenas.flatMap((e) =>
  e.titulo
    .join(" ")
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase())
    .filter((p) => p.length >= 4),
);
const highlights = [...new Set([...palabrasClave, ...deTitulos])].slice(0, 14);

const replacements = {
  Claudyan: "CLAUDYAN",
  ESP32: "ESP32",
  ...(brief.reemplazos || {}),
};

// 7. SFX en los inicios de escena.
const sfx = dailyScenes.map((s, i) => ({
  file: i === dailyScenes.length - 1 ? "ding.wav" : "whoosh.wav",
  frame: s.startFrame,
  volume: i === dailyScenes.length - 1 ? 0.16 : 0.14,
}));

const props = {
  runId: fecha,
  audioSrc: `daily/${fecha}/voz.mp3`,
  vozProveedor: vozUsada,
  fps,
  width,
  height,
  durationInFrames: totalFrames,
  title: String(brief.tema || fecha),
  scenes: dailyScenes,
  words: wordScene,
  highlights,
  replacements,
  sfx,
};

writeFileSync(join(runDir, "props.json"), JSON.stringify(props, null, 2), "utf8");

// 8. Texto de publicación listo para copiar.
const pub = brief.publicacion || {};
const hashtags = (pub.hashtags || []).join(" ");
const publicacion = [
  `# ${brief.tema || fecha}`,
  "",
  "## Descripción",
  "",
  "```",
  pub.descripcion || "",
  "```",
  "",
  "## Hashtags",
  "",
  "```",
  hashtags,
  "```",
  "",
  "## Comentario fijado",
  "",
  "```",
  pub.comentarioFijado || "",
  "```",
  "",
  `Generado: ${new Date().toISOString()}`,
  "",
].join("\n");
writeFileSync(join(runDir, "publicacion.md"), publicacion, "utf8");

// 9. Render.
const videoPath = join(root, "out", `${fecha}.mp4`);
if (!flags.has("--skip-render")) {
  console.log(`→ Renderizando ${totalFrames} frames (${audioEnd.toFixed(1)}s)...`);
  const render = runNpx(
    [
      "remotion",
      "render",
      "src/index.ts",
      "TallerNodoDaily",
      videoPath,
      `--props=${join(runDir, "props.json")}`,
      "--codec=h264",
      "--crf=18",
      "--audio-codec=aac",
      "--concurrency=4",
    ],
    { stdio: "inherit", cwd: root },
  );
  if (render.status !== 0) {
    console.error("Falló el render de Remotion.");
    process.exit(render.status || 1);
  }
}

const manifest = {
  runId: fecha,
  tema: brief.tema || fecha,
  creadoEn: new Date().toISOString(),
  vozProveedor: vozUsada,
  fps,
  width,
  height,
  durationSeconds: Number(audioEnd.toFixed(3)),
  durationInFrames: totalFrames,
  video: existsSync(videoPath) ? videoPath : null,
  videoBytes: existsSync(videoPath) ? statSync(videoPath).size : 0,
  audio: vozPath,
  props: join(runDir, "props.json"),
  publicacion: join(runDir, "publicacion.md"),
  descripcion: pub.descripcion || "",
  hashtags: pub.hashtags || [],
  comentarioFijado: pub.comentarioFijado || "",
  basadoEn: brief.basadoEn || null,
};
writeFileSync(join(runDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

console.log(
  JSON.stringify(
    {
      ok: true,
      runDir,
      video: manifest.video,
      voz: vozUsada,
      durationSeconds: manifest.durationSeconds,
      durationInFrames: totalFrames,
      scenes: dailyScenes.length,
      words: wordScene.length,
      next: "Publica con la herramienta MCP tiktok_publish_video",
    },
    null,
    2,
  ),
);
