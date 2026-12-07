/**
 * Añade una entrada a data/log.md y actualiza data/state.json.
 *
 * Uso:
 *   node scripts/log-run.mjs data/runs/2026-12-07 --status=programado [--url=...] [--nota="..."]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const runDirArg = args.find((a) => !a.startsWith("--"));
if (!runDirArg) {
  console.error("Uso: node scripts/log-run.mjs data/runs/AAAA-MM-DD --status=...");
  process.exit(1);
}

const flag = (name, fallback = "") => {
  const pref = `--${name}=`;
  const found = args.find((a) => a.startsWith(pref));
  return found ? found.slice(pref.length) : fallback;
};

const root = process.cwd();
const runDir = resolve(root, runDirArg);
const readJson = (p, fallback) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

const manifest = readJson(join(runDir, "manifest.json"), {});
const brief = readJson(join(runDir, "brief.json"), {});
const fecha = manifest.runId || brief.fecha || runDirArg.split(/[\\/]/).pop();
const tema = manifest.tema || brief.tema || fecha;
const estado = flag("status", "generado");
const url = flag("url", "");
const nota = flag("nota", brief.angulo || "");
const duracion = manifest.durationSeconds
  ? `${Number(manifest.durationSeconds).toFixed(1)}s`
  : "-";
const video = manifest.video ? manifest.video.replace(root + "\\", "").replace(root + "/", "") : "-";

const dataDir = join(root, "data");
mkdirSync(dataDir, { recursive: true });
const logPath = join(dataDir, "log.md");

if (!existsSync(logPath)) {
  writeFileSync(
    logPath,
    "# Log diario de TikTok — Taller Nodo\n\n| Fecha | Tema | Duración | Estado | Video | Notas |\n| --- | --- | --- | --- | --- | --- |\n",
    "utf8",
  );
}

const escapar = (t) => String(t || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
const linea = `| ${escapar(fecha)} | ${escapar(tema)} | ${duracion} | ${escapar(estado)} | ${escapar(video)}${url ? ` ([ver](${url}))` : ""} | ${escapar(nota)} |\n`;
writeFileSync(logPath, readFileSync(logPath, "utf8") + linea, "utf8");

const statePath = join(dataDir, "state.json");
const state = readJson(statePath, { temas: [] });
if (!Array.isArray(state.temas)) state.temas = [];
state.temas.push({
  fecha,
  tema,
  angulo: brief.angulo || "",
  formato: Array.isArray(brief.escenas) ? brief.escenas.map((e) => e.kind).join(" > ") : "",
  voz: manifest.vozProveedor || null,
  estado,
  url: url || null,
  agregadoEn: new Date().toISOString(),
});
state.temas = state.temas.slice(-120);
state.actualizadoEn = new Date().toISOString();
writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");

console.log(
  JSON.stringify(
    {
      ok: true,
      log: logPath,
      state: statePath,
      entrada: { fecha, tema, estado, duracion, url: url || null },
    },
    null,
    2,
  ),
);
