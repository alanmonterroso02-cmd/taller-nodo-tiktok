#!/usr/bin/env node
/**
 * Servidor MCP local de TikTok para el pipeline diario de Taller Nodo.
 * Protocolo MCP por stdio (JSON-RPC una línea por mensaje), sin dependencias.
 *
 * Herramientas:
 *   tiktok_get_metrics     lee data/metrics.json y resume lo que funcionó
 *   tiktok_fetch_metrics   actualiza métricas con la Display API (si hay token)
 *   tiktok_publish_video   publica, deja borrador o programa un video
 *   tiktok_publish_due     publica los videos programados que ya vencieron
 *   tiktok_status          estado de publicación de un run
 */
import { createInterface } from "node:readline";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  fetchPublishStatus,
  getVideoList,
  loadTokens,
  publishVideo,
} from "./tiktok-client.mjs";
import { enriquecerVideos } from "./metrics-helpers.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const DATA = join(ROOT, "data");
const QUEUE = join(DATA, "publish-queue.json");
const METRICS = join(DATA, "metrics.json");

const ensureDir = (p) => mkdirSync(p, { recursive: true });
const readJson = (p, fallback) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};
const writeJson = (p, value) => {
  ensureDir(dirname(p));
  writeFileSync(p, JSON.stringify(value, null, 2), "utf8");
};
const nowIso = () => new Date().toISOString();

function loadQueue() {
  const q = readJson(QUEUE, { items: [] });
  if (!Array.isArray(q.items)) q.items = [];
  return q;
}

function saveQueue(q) {
  writeJson(QUEUE, q);
}

function engagement(v) {
  const vistas = Number(v.vistas || v.view_count || 0);
  const inter =
    Number(v.likes || v.like_count || 0) +
    Number(v.comentarios || v.comment_count || 0) +
    Number(v.compartidos || v.share_count || 0);
  return vistas > 0 ? Number(((inter / vistas) * 100).toFixed(2)) : 0;
}

function resumenMetricas(metrics) {
  const videos = Array.isArray(metrics.videos) ? metrics.videos : [];
  const ordenados = [...videos].sort(
    (a, b) => Number(b.vistas || b.view_count || 0) - Number(a.vistas || a.view_count || 0),
  );
  const temas = new Map();
  for (const v of videos) {
    for (const t of v.temas || []) {
      const actual = temas.get(t) || { tema: t, videos: 0, vistas: 0, engagement: 0 };
      actual.videos += 1;
      actual.vistas += Number(v.vistas || v.view_count || 0);
      actual.engagement += engagement(v);
      temas.set(t, actual);
    }
  }
  const topTemas = [...temas.values()]
    .map((t) => ({ ...t, engagement: Number((t.engagement / t.videos).toFixed(2)) }))
    .sort((a, b) => b.vistas - a.vistas)
    .slice(0, 8);
  return {
    fuente: metrics.fuente || "desconocida",
    actualizadoEn: metrics.actualizadoEn || null,
    totalVideos: videos.length,
    promedioVistas: videos.length
      ? Math.round(videos.reduce((s, v) => s + Number(v.vistas || v.view_count || 0), 0) / videos.length)
      : 0,
    topVideos: ordenados.slice(0, 5).map((v) => ({
      titulo: v.titulo || v.title || v.id,
      vistas: Number(v.vistas || v.view_count || 0),
      engagement: engagement(v),
      temas: v.temas || [],
      formato: v.formato || null,
    })),
    topTemas,
    nota:
      metrics.fuente === "seed"
        ? "Datos de ejemplo. No hay token de TikTok: el agente debe tratar esto como exploración, no como evidencia real."
        : undefined,
  };
}

function proximaPublicacion() {
  // Guatemala es UTC-6 todo el año. Próxima 18:30 local.
  const ahora = Date.now();
  const local = new Date(ahora - 6 * 3600 * 1000);
  let candidato = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
    18,
    30,
    0,
  );
  if (candidato <= ahora) candidato += 24 * 3600 * 1000;
  const d = new Date(candidato);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T18:30:00-06:00`;
}

function captionDe(manifest, caption) {
  if (caption) return caption;
  const hashtags = (manifest.hashtags || []).join(" ");
  return [manifest.descripcion || manifest.tema || "", hashtags]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 2200);
}

async function publishRun({ runDir, mode = "schedule", scheduledAt, privacyLevel, caption, force = false }) {
  const candidato = resolve(ROOT, runDir || "");
  const alterno = resolve(ROOT, "data", "runs", runDir || "");
  const dir = existsSync(join(candidato, "manifest.json")) ? candidato : alterno;
  const manifestPath = join(dir, "manifest.json");
  if (!existsSync(manifestPath)) {
    throw new Error(`No existe ${manifestPath}. Ejecuta scripts/render-run.mjs primero.`);
  }
  const manifest = readJson(manifestPath, {});
  if (!manifest.video || !existsSync(manifest.video)) {
    throw new Error(`El video no existe: ${manifest.video}`);
  }

  const q = loadQueue();
  const runId = manifest.runId || dir.split(/[\\/]/).pop();
  const texto = captionDe(manifest, caption);
  const existente = q.items.find((i) => i.runId === runId);
  const cuando = scheduledAt || (mode === "schedule" ? proximaPublicacion() : null);

  const item = existente || {
    id: `${runId}-${Date.now()}`,
    runId,
    creadoEn: nowIso(),
  };

  Object.assign(item, {
    runId,
    runDir: dir,
    video: manifest.video,
    caption: texto,
    mode,
    privacyLevel:
      // Sin app auditada TikTok solo permite SELF_ONLY. Tras la aprobación
      // se puede pasar PUBLIC_TO_EVERYONE explícitamente.
      privacyLevel || "SELF_ONLY",
    scheduledAt: cuando,
    actualizadoEn: nowIso(),
    error: null,
  });

  const tokens = loadTokens(ROOT);
  const simulado = !tokens.accessToken;

  if (mode === "schedule") {
    item.status = simulado ? "programado-simulado" : "programado";
    item.publishId = item.publishId || null;
    if (simulado) {
      item.nota = "Sin token: se guardó en la cola y no se publicará en TikTok.";
    }
    if (!existente) q.items.push(item);
    saveQueue(q);
    return { ok: true, simulado, item: publicarVista(item) };
  }

  if (simulado) {
    item.status = "simulado";
    item.nota =
      "Sin credenciales de TikTok. Configura TIKTOK_ACCESS_TOKEN o .tiktok-tokens.json.";
    if (!existente) q.items.push(item);
    saveQueue(q);
    return { ok: true, simulado: true, item: publicarVista(item) };
  }

  try {
    const result = await publishVideo(ROOT, {
      videoPath: manifest.video,
      title: texto,
      privacyLevel: item.privacyLevel,
      mode: item.mode === "draft" ? "draft" : "direct",
    });
    item.status = item.mode === "draft" ? "borrador" : "publicado";
    item.publishId = result.publishId;
    item.publicadoEn = nowIso();
    item.privacyLevel = result.privacyLevel;
    if (!existente) q.items.push(item);
    saveQueue(q);
    return { ok: true, simulado: false, item: publicarVista(item) };
  } catch (error) {
    item.status = "error";
    item.error = String(error.message || error);
    if (!existente) q.items.push(item);
    saveQueue(q);
    if (force) throw error;
    return { ok: false, item: publicarVista(item), error: item.error };
  }
}

function publicarVista(item) {
  return {
    runId: item.runId,
    status: item.status,
    mode: item.mode,
    scheduledAt: item.scheduledAt,
    publishId: item.publishId || null,
    privacyLevel: item.privacyLevel,
    caption: item.caption,
    error: item.error || null,
    nota: item.nota || null,
  };
}

async function publishDue({ force = false } = {}) {
  const q = loadQueue();
  const ahora = Date.now();
  const pendientes = q.items.filter(
    (i) =>
      ["programado", "programado-simulado"].includes(i.status) &&
      i.scheduledAt &&
      new Date(i.scheduledAt).getTime() <= ahora,
  );
  const results = [];
  for (const item of pendientes) {
    results.push(
      await publishRun({
        runDir: item.runDir || item.runId,
        mode: item.mode === "draft" ? "draft" : "direct",
        scheduledAt: item.scheduledAt,
        privacyLevel: item.privacyLevel,
        caption: item.caption,
        force,
      }),
    );
  }
  return { revisados: pendientes.length, results };
}

const TOOLS = [
  {
    name: "tiktok_get_metrics",
    description:
      "Lee data/metrics.json y devuelve qué videos y temas funcionaron mejor (vistas, engagement, top temas). Úsalo antes de decidir el tema del día.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "tiktok_fetch_metrics",
    description:
      "Actualiza data/metrics.json desde la API oficial de TikTok. Si no hay token, devuelve el modo simulado sin fallar.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 50, default: 20 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "tiktok_publish_video",
    description:
      "Publica, deja borrador o programa el video de un run. mode=direct publica ya; mode=draft sube privado; mode=schedule lo encola para tiktok_publish_due.",
    inputSchema: {
      type: "object",
      properties: {
        runDir: { type: "string", description: "Ej: data/runs/2026-12-07" },
        mode: { type: "string", enum: ["direct", "draft", "schedule"], default: "schedule" },
        scheduledAt: { type: "string", description: "ISO 8601. Obligatorio si mode=schedule." },
        privacyLevel: {
          type: "string",
          enum: ["PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "SELF_ONLY"],
        },
        caption: { type: "string", description: "Texto completo. Si falta, usa manifest + hashtags." },
      },
      required: ["runDir"],
      additionalProperties: false,
    },
  },
  {
    name: "tiktok_publish_due",
    description:
      "Publica los videos programados cuya hora ya venció. Llámalo al inicio de cada corrida.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "tiktok_status",
    description: "Consulta el estado de publicación de un run o de toda la cola.",
    inputSchema: {
      type: "object",
      properties: { runId: { type: "string" } },
      additionalProperties: false,
    },
  },
];

async function callTool(name, args = {}) {
  switch (name) {
    case "tiktok_get_metrics": {
      const metrics = readJson(METRICS, { fuente: "seed", videos: [] });
      return resumenMetricas(metrics);
    }
    case "tiktok_fetch_metrics": {
      const limit = Number(args.limit || 20);
      const tokens = loadTokens(ROOT);
      if (!tokens.accessToken) {
        return {
          ok: true,
          simulado: true,
          mensaje: "Sin token de TikTok. Se mantiene data/metrics.json actual.",
          resumen: resumenMetricas(readJson(METRICS, { fuente: "seed", videos: [] })),
        };
      }
      const data = await getVideoList(ROOT, limit);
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
        temas: [],
      }));
      const metrics = {
        fuente: "tiktok",
        actualizadoEn: nowIso(),
        videos: enriquecerVideos(ROOT, videos),
      };
      writeJson(METRICS, metrics);
      return { ok: true, simulado: false, resumen: resumenMetricas(metrics) };
    }
    case "tiktok_publish_video":
      if (!args.runDir) throw new Error("runDir es obligatorio.");
      return publishRun(args);
    case "tiktok_publish_due":
      return publishDue({});
    case "tiktok_status": {
      const q = loadQueue();
      if (args.runId) {
        const item = q.items.find((i) => i.runId === args.runId);
        return item ? publicarVista(item) : { runId: args.runId, status: "no-existe" };
      }
      return { items: q.items.map(publicarVista) };
    }
    default:
      throw new Error(`Herramienta desconocida: ${name}`);
  }
}

function send(payload) {
  process.stdout.write(JSON.stringify(payload) + "\n");
}

const rl = createInterface({ input: process.stdin, terminal: false });

rl.on("line", async (line) => {
  const text = line.trim();
  if (!text) return;
  let msg;
  try {
    msg = JSON.parse(text);
  } catch {
    return;
  }
  const { id, method, params } = msg;
  const esNotificacion = id === undefined || id === null;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2025-06-18",
          capabilities: { tools: {} },
          serverInfo: { name: "tiktok", version: "1.0.0" },
        },
      });
      return;
    }
    if (method === "notifications/initialized") return;
    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }
    if (method === "tools/call") {
      const name = params?.name;
      const result = await callTool(name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          isError: false,
        },
      });
      return;
    }
    if (!esNotificacion) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Método no soportado: ${method}` },
      });
    }
  } catch (error) {
    if (!esNotificacion) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: `Error: ${error.message || error}` }],
          isError: true,
        },
      });
    }
  }
});

process.stderr.write("tiktok MCP listo\n");
