/**
 * Enriquece los videos de la API con el tema y las palabras clave que escribió
 * el agente, usando data/publish-queue.json y data/runs/<runId>/brief.json.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const readJson = (p, fallback) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

export function enriquecerVideos(root, videos) {
  const queue = readJson(join(root, "data", "publish-queue.json"), { items: [] });
  const porPublishId = new Map();
  const porRunId = new Map();

  for (const item of queue.items || []) {
    if (item.publishId) porPublishId.set(String(item.publishId), item.runId);
    porRunId.set(item.runId, item);
  }

  return videos.map((v) => {
    if ((v.temas || []).length) return v;
    const runId = porPublishId.get(String(v.id));
    const item = runId ? porRunId.get(runId) : null;
    if (!item) return v;
    const brief = readJson(
      join(root, "data", "runs", item.runId, "brief.json"),
      {},
    );
    const temas = [
      brief.tema,
      ...(brief.palabrasClave || []),
    ]
      .filter(Boolean)
      .map((t) => String(t).toLowerCase())
      .slice(0, 5);
    return {
      ...v,
      runId: item.runId,
      temas,
      formato: Array.isArray(brief.escenas)
        ? brief.escenas.map((e) => e.kind).join(" > ")
        : v.formato,
    };
  });
}
