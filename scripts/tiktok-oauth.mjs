#!/usr/bin/env node
/**
 * OAuth de TikTok para Taller Nodo.
 *
 * Uso:
 *   node scripts/tiktok-oauth.mjs
 *   node scripts/tiktok-oauth.mjs --redirect http://localhost:8080/callback
 *   node scripts/tiktok-oauth.mjs --manual
 *   node scripts/tiktok-oauth.mjs --scopes video.publish,video.list
 *
 * Requisitos:
 *   - TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en .env
 *   - El Redirect URI debe coincidir EXACTAMENTE con uno registrado en la app.
 *
 * El script abre la URL de autorización, espera el callback (si es localhost)
 * o te pide pegar la URL/código (modo --manual), cambia el código por tokens
 * y guarda .tiktok-tokens.json. Opcionalmente actualiza .env con --write-env.
 */
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv, saveTokens } from "../mcp/tiktok/tiktok-client.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function flag(name, fallback = null) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const has = (name) => args.includes(name);

const redirectUri = flag("--redirect", "http://localhost:3000/callback");
const scopes = flag("--scopes", "video.publish,video.list");
const manual = has("--manual");
const writeEnv = has("--write-env");

const env = loadEnv(root);
const clientKey = env.TIKTOK_CLIENT_KEY;
const clientSecret = env.TIKTOK_CLIENT_SECRET;

if (!clientKey || !clientSecret) {
  console.error("Faltan TIKTOK_CLIENT_KEY o TIKTOK_CLIENT_SECRET en .env");
  process.exit(1);
}

const redirect = new URL(redirectUri);
if (!["http:", "https:"].includes(redirect.protocol)) {
  console.error("El Redirect URI debe empezar con http:// o https://");
  process.exit(1);
}
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(redirect.hostname);

const state = randomBytes(16).toString("hex");

// Desktop (localhost) exige PKCE. Los redirect https (Web/Pages) no lo usan.
const pkce = isLocal || has("--pkce");
const codeVerifier = pkce ? randomBytes(32).toString("base64url") : "";
const codeChallenge = pkce
  ? createHash("sha256").update(codeVerifier).digest("base64url")
  : "";

const authUrl = new URL("https://www.tiktok.com/v2/auth/authorize/");
authUrl.searchParams.set("client_key", clientKey);
authUrl.searchParams.set("scope", scopes);
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("redirect_uri", redirectUri);
authUrl.searchParams.set("state", state);
if (pkce) {
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
}

async function exchange(code) {
  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });
  if (pkce) body.set("code_verifier", codeVerifier);
  const res = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`TikTok token ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

function finish(data) {
  const tokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    openId: data.open_id,
    expiresAt: Date.now() + Number(data.expires_in || 86400) * 1000,
  };
  saveTokens(root, tokens);
  console.log("\n✅ Tokens guardados en .tiktok-tokens.json");
  console.log("   open_id:", tokens.openId);
  console.log("   access_token expira:", new Date(tokens.expiresAt).toISOString());
  console.log("   scope:", data.scope || scopes);

  if (writeEnv && existsSync(join(root, ".env"))) {
    const path = join(root, ".env");
    let text = readFileSync(path, "utf8");
    const set = (key, value) => {
      const re = new RegExp(`^${key}=.*$`, "m");
      text = re.test(text) ? text.replace(re, `${key}=${value}`) : `${text.trimEnd()}\n${key}=${value}\n`;
    };
    set("TIKTOK_ACCESS_TOKEN", tokens.accessToken);
    set("TIKTOK_REFRESH_TOKEN", tokens.refreshToken);
    set("TIKTOK_OPEN_ID", tokens.openId);
    writeFileSync(path, text, "utf8");
    console.log("✅ .env actualizado (TIKTOK_ACCESS_TOKEN, TIKTOK_REFRESH_TOKEN, TIKTOK_OPEN_ID)");
  } else {
    console.log("\nPara GitHub Actions, actualiza los secrets:");
    console.log("  TIKTOK_ACCESS_TOKEN, TIKTOK_REFRESH_TOKEN, TIKTOK_OPEN_ID");
    console.log("(o vuelve a correr con --write-env para actualizar .env)");
  }
}

if (isLocal && !manual) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `${redirect.protocol}//${redirect.host}`);
    if (url.pathname !== redirect.pathname) {
      res.writeHead(404).end("Not found");
      return;
    }
    const code = url.searchParams.get("code");
    const returnedState = url.searchParams.get("state");
    const error = url.searchParams.get("error");
    if (error) {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Error de TikTok: ${error} ${url.searchParams.get("error_description") || ""}`);
      console.error("\n❌ TikTok devolvió un error:", error, url.searchParams.get("error_description") || "");
      server.close();
      process.exit(1);
    }
    if (!code || returnedState !== state) {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Callback inválido (falta code o state no coincide).");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h2>Listo. Ya puedes cerrar esta pestaña y volver a la terminal.</h2>");
    server.close();
    try {
      const data = await exchange(code);
      finish(data);
      process.exit(0);
    } catch (e) {
      console.error("\n❌", e.message);
      process.exit(1);
    }
  });

  const port = Number(redirect.port || (redirect.protocol === "https:" ? 443 : 80));
  server.listen(port, redirect.hostname, () => {
    console.log("Abre esta URL en tu navegador e inicia sesión con la cuenta @tallernodo:\n");
    console.log(authUrl.toString());
    console.log(`\nEsperando callback en ${redirectUri} ...`);
  });
  server.on("error", (e) => {
    console.error(`No pude escuchar en ${redirect.hostname}:${port}: ${e.message}`);
    console.error("Prueba con otro puerto: --redirect http://localhost:8080/callback");
    process.exit(1);
  });
  setTimeout(() => {
    console.error("\n⏱ Tiempo de espera agotado (5 min). Vuelve a intentarlo.");
    server.close();
    process.exit(1);
  }, 5 * 60 * 1000);
} else {
  console.log("Abre esta URL en tu navegador e inicia sesión con la cuenta @tallernodo:\n");
  console.log(authUrl.toString());
  console.log("\nDespués de autorizar, copia la URL completa a la que te redirige (aunque dé error) y pégala aquí.");
  const rl = createInterface({ input, output });
  const answer = (await rl.question("\nURL o código: ")).trim();
  rl.close();
  let code = answer;
  try {
    const u = new URL(answer);
    code = u.searchParams.get("code") || answer;
    const returnedState = u.searchParams.get("state");
    if (returnedState && returnedState !== state) {
      console.error("❌ El state no coincide. Vuelve a empezar.");
      process.exit(1);
    }
  } catch {
    // El usuario pegó solo el código.
  }
  if (!code) {
    console.error("No encontré el código.");
    process.exit(1);
  }
  try {
    finish(await exchange(code));
  } catch (e) {
    console.error("\n❌", e.message);
    process.exit(1);
  }
}
