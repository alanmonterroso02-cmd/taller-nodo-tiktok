/**
 * Actualiza data/metrics.json con la Display API de TikTok.
 * Sin token no falla: deja las métricas actuales y avisa.
 *
 * Uso: node scripts/fetch-metrics.mjs [limite]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getVideoList, loadTokens } from "../mcp/tiktok/tiktok-client.mjs";
import { enriquecerVideos } from "../mcp/tiktok/metrics-helpers.mjs";

const root = process.cwd();
const dataDir = join(root, "data");
const metricsPath = join(dataDir, "metrics.json");
const limit = Number(process.argv[2] || 20);

mkdirSync(dataDir, { recursive: true });

function readJson(p, fallback) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

const tokens = loadTokens(root);
if (!tokens.accessToken) {
  const actual = readJson(metricsPath, { fuente: "seed", videos: [] });
  console.log(
    JSON.stringify(
      {
        ok: true,
        simulado: true,
        mensaje:
          "Sin TIKTOK_ACCESS_TOKEN. No se sobrescribieron métricas; se usa data/metrics.json.",
        fuente: actual.fuente,
        videos: (actual.videos || []).length,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

const data = await getVideoList(root, limit);
const previo = readJson(metricsPath, { videos: [] });
const temasPorId = new Map(
  (previo.videos || []).map((v) => [String(v.id), v.temas || []]),
);

const videos = (data?.data?.videos || []).map((v) => ({
  id: v.id,
  titulo: v.title || v.video_description || v.id,
  publicadoEn: v.create_time ? new Date(v.create_time * 1000).toISOString() : null,
  vistas: v.view_count,
  likes: v.like_count,
  comentarios: v.comment_count,
  compartidos: v.share_count,
  duracionSegundos: v.duration,
  url: v.share_url,
  temas: temasPorId.get(String(v.id)) || [],
}));

const salida = {
  fuente: "tiktok",
  actualizadoEn: new Date().toISOString(),
  videos: enriquecerVideos(root, videos),
};
writeFileSync(metricsPath, JSON.stringify(salida, null, 2), "utf8");
console.log(
  JSON.stringify(
    { ok: true, simulado: false, videos: videos.length, archivo: metricsPath },
    null,
    2,
  ),
);
