/**
 * Genera la narración con la voz oficial de Taller Nodo (Liam) y guarda
 * el alignment por palabra.
 *
 * Uso:
 *   node generate-voice.mjs <guion.txt> <salida.mp3> [velocidad] [voiceId]
 *
 * Ejemplo:
 *   node generate-voice.mjs guion.txt public/voz.mp3 1.05
 *
 * La clave ELEVENLABS_API_KEY se busca en este orden:
 *   1. Variable de entorno del proceso.
 *   2. .env del directorio actual (proyecto Remotion).
 *   3. .env subiendo hasta 4 carpetas desde el directorio actual.
 *   4. .env junto a este script y hasta 3 carpetas arriba.
 *   5. %USERPROFILE%\.config\opencode\.env
 *
 * Nunca imprimas la clave: este script no la muestra en consola.
 *
 * Salida:
 *   - El MP3 indicado.
 *   - Un JSON junto al MP3: <nombre>.alignment.json
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));

/** Lee un .env sin dependencias y devuelve las claves encontradas. */
function parseEnvFile(filePath) {
  const out = {};
  let raw;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    return out;
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    let key = trimmed.slice(0, eq).trim();
    if (key.startsWith("export ")) key = key.slice(7).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** Busca .env desde un directorio hacia arriba. */
function envFilesUpwards(startDir, levels) {
  const found = [];
  let dir = resolve(startDir);
  for (let i = 0; i <= levels; i += 1) {
    const candidate = join(dir, ".env");
    if (existsSync(candidate)) found.push(candidate);
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return found;
}

function candidateEnvFiles() {
  const list = [
    ...envFilesUpwards(process.cwd(), 4),
    ...envFilesUpwards(scriptDir, 3),
  ];
  const home = process.env.USERPROFILE || process.env.HOME;
  if (home) {
    list.push(join(home, ".config", "opencode", ".env"));
    list.push(join(home, ".elevenlabs", ".env"));
  }
  return [...new Set(list)];
}

/** Devuelve la clave y de dónde salió. */
function resolveApiKey() {
  if (process.env.ELEVENLABS_API_KEY) {
    return { key: process.env.ELEVENLABS_API_KEY, source: "variable de entorno" };
  }

  for (const file of candidateEnvFiles()) {
    const vars = parseEnvFile(file);
    if (vars.ELEVENLABS_API_KEY) {
      return { key: vars.ELEVENLABS_API_KEY, source: file };
    }
  }

  return { key: "", source: "" };
}

const [, , textPath, outPath, speedArg, voiceArg] = process.argv;

if (!textPath || !outPath) {
  console.error(
    "Uso: node generate-voice.mjs <guion.txt> <salida.mp3> [velocidad] [voiceId]",
  );
  process.exit(1);
}

const { key, source } = resolveApiKey();

if (!key) {
  console.error(
    [
      "No encuentro ELEVENLABS_API_KEY.",
      "",
      "Crea un archivo .env en la raíz del proyecto Remotion con esta línea:",
      "  ELEVENLABS_API_KEY=tu_clave_aqui",
      "",
      "El .env ya está excluido por .gitignore.",
      "",
      "Sitios donde el script busca automáticamente:",
      "  - <proyecto>\\.env",
      "  - carpetas superiores del proyecto (hasta 4 niveles)",
      `  - ${join(scriptDir, "..", ".env")}`,
      "  - %USERPROFILE%\\.config\\opencode\\.env",
    ].join("\n"),
  );
  process.exit(1);
}

// Voz oficial: Liam (masculina, joven, enérgica).
const voiceId = voiceArg || process.env.VOICE_ID || "TX3LPaxmHKxFdv7VOQHJ";
const speed = Number(speedArg || "1.05");
const text = readFileSync(textPath, "utf8").replace(/\s+/g, " ").trim();

if (!text) {
  console.error("El guion está vacío.");
  process.exit(1);
}

const res = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
  {
    method: "POST",
    headers: {
      "xi-api-key": key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.4,
        similarity_boost: 0.75,
        style: 0.35,
        use_speaker_boost: true,
        speed,
      },
    }),
  },
);

if (!res.ok) {
  const body = await res.text();
  console.error(`ElevenLabs ${res.status}: ${body}`);
  if (res.status === 401) {
    console.error(`La clave usada vino de: ${source}`);
    console.error("Revisa que sea correcta y que no tenga espacios ni comillas.");
  }
  process.exit(1);
}

const data = await res.json();
if (!data.audio_base64) {
  console.error("La respuesta no incluye audio_base64.");
  process.exit(1);
}

writeFileSync(outPath, Buffer.from(data.audio_base64, "base64"));

const alignmentPath = join(
  dirname(outPath),
  `${basename(outPath).replace(/\.mp3$/i, "")}.alignment.json`,
);

writeFileSync(
  alignmentPath,
  JSON.stringify(
    {
      text,
      voiceId,
      speed,
      model: "eleven_multilingual_v2",
      alignment: data.alignment,
    },
    null,
    2,
  ),
  "utf8",
);

console.log(
  JSON.stringify(
    {
      mp3: outPath,
      alignment: alignmentPath,
      speed,
      voiceId,
      keySource: source,
      words: data.alignment?.characters?.length ?? 0,
    },
    null,
    2,
  ),
);
console.log(
  "\nMide la duración real con:\n" +
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${outPath}"`,
);
