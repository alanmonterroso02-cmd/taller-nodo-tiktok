/**
 * Cliente mínimo de la API oficial de TikTok (Content Posting + Display).
 * Sin dependencias: solo fetch de Node 20+.
 *
 * Credenciales (en .env del proyecto o en el entorno):
 *   TIKTOK_CLIENT_KEY
 *   TIKTOK_CLIENT_SECRET
 *   TIKTOK_ACCESS_TOKEN
 *   TIKTOK_REFRESH_TOKEN
 *   TIKTOK_OPEN_ID
 *
 * Si guardas los tokens en .tiktok-tokens.json, este módulo los lee y los
 * refresca automáticamente cuando expiran.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const API = "https://open.tiktokapis.com/v2";

export function parseEnvFile(filePath) {
  const out = {};
  if (!existsSync(filePath)) return out;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq <= 0) continue;
    const key = t.slice(0, eq).trim().replace(/^export\s+/, "");
    let value = t.slice(eq + 1).trim();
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

export function loadEnv(root) {
  const files = [
    join(root, ".env"),
    join(homedir(), ".config", "opencode", ".env"),
  ];
  return Object.assign({}, ...files.map(parseEnvFile), process.env);
}

function tokenFile(root) {
  return join(root, ".tiktok-tokens.json");
}

export function loadTokens(root) {
  const env = loadEnv(root);
  let stored = {};
  if (existsSync(tokenFile(root))) {
    try {
      stored = JSON.parse(readFileSync(tokenFile(root), "utf8"));
    } catch {
      stored = {};
    }
  }
  return {
    accessToken: stored.accessToken || env.TIKTOK_ACCESS_TOKEN || "",
    refreshToken: stored.refreshToken || env.TIKTOK_REFRESH_TOKEN || "",
    openId: stored.openId || env.TIKTOK_OPEN_ID || "",
    expiresAt: stored.expiresAt || 0,
    clientKey: env.TIKTOK_CLIENT_KEY || stored.clientKey || "",
    clientSecret: env.TIKTOK_CLIENT_SECRET || stored.clientSecret || "",
    source: stored.accessToken ? "archivo" : env.TIKTOK_ACCESS_TOKEN ? "entorno" : "ninguna",
  };
}

export function saveTokens(root, tokens) {
  writeFileSync(
    tokenFile(root),
    JSON.stringify(
      {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        openId: tokens.openId,
        expiresAt: tokens.expiresAt,
      },
      null,
      2,
    ),
    "utf8",
  );
}

export async function refreshTokens(root, tokens) {
  if (!tokens.refreshToken || !tokens.clientKey || !tokens.clientSecret) {
    throw new Error(
      "Faltan TIKTOK_REFRESH_TOKEN, TIKTOK_CLIENT_KEY o TIKTOK_CLIENT_SECRET para refrescar.",
    );
  }
  const body = new URLSearchParams({
    client_key: tokens.clientKey,
    client_secret: tokens.clientSecret,
    grant_type: "refresh_token",
    refresh_token: tokens.refreshToken,
  });
  const res = await fetch(`${API}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`TikTok refresh ${res.status}: ${JSON.stringify(data)}`);
  }
  const next = {
    ...tokens,
    accessToken: data.access_token,
    refreshToken: data.refresh_token || tokens.refreshToken,
    openId: data.open_id || tokens.openId,
    expiresAt: Date.now() + Number(data.expires_in || 86400) * 1000,
  };
  saveTokens(root, next);
  return next;
}

export async function getAccessToken(root) {
  let tokens = loadTokens(root);
  if (!tokens.accessToken) return tokens;
  if (tokens.expiresAt && Date.now() > tokens.expiresAt - 60_000) {
    tokens = await refreshTokens(root, tokens);
  }
  return tokens;
}

async function api(path, { method = "GET", body, token, query } = {}) {
  const url = new URL(`${API}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
  }
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`TikTok ${method} ${path} → ${res.status}: ${text.slice(0, 600)}`);
  }
  if (data?.error?.code && data.error.code !== "ok") {
    throw new Error(`TikTok ${path} → ${data.error.code}: ${data.error.message}`);
  }
  return data;
}

const VIDEO_FIELDS = [
  "id",
  "title",
  "video_description",
  "duration",
  "cover_image_url",
  "share_url",
  "create_time",
  "view_count",
  "like_count",
  "comment_count",
  "share_count",
].join(",");

export async function getVideoList(root, limit = 20) {
  const tokens = await getAccessToken(root);
  if (!tokens.accessToken) {
    throw new Error("Sin TIKTOK_ACCESS_TOKEN. Configura la app o usa modo simulado.");
  }
  return api("/video/list/", {
    method: "POST",
    token: tokens.accessToken,
    query: { fields: VIDEO_FIELDS },
    body: { max_count: limit },
  });
}

export async function getUserInfo(root) {
  const tokens = await getAccessToken(root);
  return api("/user/info/", {
    method: "GET",
    token: tokens.accessToken,
    query: { fields: "open_id,union_id,avatar_url,display_name" },
  });
}

export async function publishVideo(
  root,
  { videoPath, title, privacyLevel, mode = "direct" },
) {
  const tokens = await getAccessToken(root);
  if (!tokens.accessToken) {
    throw new Error("Sin TIKTOK_ACCESS_TOKEN. Configura la app o usa modo simulado.");
  }
  const { readFileSync, statSync } = await import("node:fs");
  const size = statSync(videoPath).size;
  if (size < 1) throw new Error("El video está vacío.");
  if (size > 64 * 1024 * 1024) {
    throw new Error("El video supera 64 MB; añade subida por chunks.");
  }

  const sourceInfo = {
    source: "FILE_UPLOAD",
    video_size: size,
    chunk_size: size,
    total_chunk_count: 1,
  };

  // draft: sube a la bandeja del creador (scope video.upload).
  // direct: publica/programa en el perfil (scope video.publish).
  const esBorrador = mode === "draft";
  const init = await api(
    esBorrador
      ? "/post/publish/inbox/video/init/"
      : "/post/publish/video/init/",
    {
      method: "POST",
      token: tokens.accessToken,
      body: esBorrador
        ? { source_info: sourceInfo }
        : {
            post_info: {
              title: title.slice(0, 2200),
              privacy_level: privacyLevel,
              disable_comment: false,
              disable_duet: false,
              disable_stitch: false,
              video_cover_timestamp_ms: 1000,
            },
            source_info: sourceInfo,
          },
    },
  );

  const publishId = init?.data?.publish_id;
  const uploadUrl = init?.data?.upload_url;
  if (!publishId || !uploadUrl) {
    throw new Error(`Respuesta inesperada de init: ${JSON.stringify(init)}`);
  }

  const buffer = readFileSync(videoPath);
  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "video/mp4",
      "Content-Range": `bytes 0-${size - 1}/${size}`,
      "Content-Length": String(size),
    },
    body: buffer,
  });
  if (!upload.ok) {
    const detail = await upload.text();
    throw new Error(`Falló la subida ${upload.status}: ${detail.slice(0, 400)}`);
  }

  return { publishId, privacyLevel, size, mode: esBorrador ? "draft" : "direct" };
}

export async function fetchPublishStatus(root, publishId) {
  const tokens = await getAccessToken(root);
  return api("/post/publish/status/fetch/", {
    method: "POST",
    token: tokens.accessToken,
    body: { publish_id: publishId },
  });
}

export async function queryCreatorInfo(root) {
  const tokens = await getAccessToken(root);
  return api("/post/publish/creator_info/query/", {
    method: "POST",
    token: tokens.accessToken,
    body: {},
  });
}
