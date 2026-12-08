# Pipeline diario de TikTok — Taller Nodo

```
cron / GitHub Actions (cada día)
  → opencode run --agent tiktok-daily "prompt del día"
     1. tiktok_publish_due      publica lo programado que ya venció
     2. fetch-metrics + MCP     lee métricas
     3. decide tema y formato
     4. escribe brief.json
     5. render-run.mjs          voz Liam + props + Remotion → MP4
     6. tiktok_publish_video    programa la publicación
     7. log-run.mjs             data/log.md
```

## Estructura

| Ruta | Para qué |
| --- | --- |
| `pipeline/prompt.md` | El prompt del día que recibe `opencode run`. |
| `pipeline/config.json` | Horario, duración, voz, hashtags y temas. |
| `.opencode/agents/tiktok-daily.md` | Agente primario que ejecuta el pipeline. |
| `opencode.json` | MCP local `tiktok` (stdio, sin dependencias). |
| `mcp/tiktok/server.mjs` | Herramientas MCP de métricas y publicación. |
| `mcp/tiktok/tiktok-client.mjs` | Cliente de la API oficial de TikTok. |
| `scripts/render-run.mjs` | Brief → voz → tiempos → props → render. |
| `scripts/fetch-metrics.mjs` | Actualiza `data/metrics.json`. |
| `scripts/log-run.mjs` | Añade la fila a `data/log.md` y a `data/state.json`. |
| `scripts/daily-local.ps1` | Corrida diaria en Windows. |
| `scripts/install-task.ps1` | Registra la tarea diaria de Windows. |
| `.github/workflows/daily-tiktok.yml` | Cron en GitHub Actions. |
| `src/daily/*` | Composición `TallerNodoDaily` guiada por props JSON. |
| `data/metrics.json` | Métricas de videos (reales o seed). |
| `data/publish-queue.json` | Cola de publicaciones programadas. |
| `data/state.json` | Memoria de temas para no repetir. |
| `data/log.md` | Bitácora diaria. |

## Uso local

Probar sin publicar y sin gastar voz (necesita que el run ya tenga `props.json`):

```powershell
cd C:\Users\Admin\microcontrolador-video
node scripts/render-run.mjs data/runs/<fecha> --reuse-voice --skip-render
```

Para probar el render sin créditos de ElevenLabs (audio silencioso):

```powershell
node scripts/render-run.mjs data/runs/<fecha> --allow-silent
```

Corrida real de hoy:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\daily-local.ps1
```

Programar la tarea diaria a las 17:00:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-task.ps1 -Hora 17:00
```

La tarea usa `opencode run --agent tiktok-daily --auto` y guarda la salida en
`data/logs/<fecha>.log`.

## GitHub Actions

El workflow `.github/workflows/daily-tiktok.yml` corre a las 23:00 UTC
(17:00 en Guatemala) y también se puede lanzar a mano.

Secretos necesarios:

| Secreto | Uso |
| --- | --- |
| `ELEVENLABS_API_KEY` | Voz Liam. |
| `TIKTOK_CLIENT_KEY` | App de TikTok. |
| `TIKTOK_CLIENT_SECRET` | App de TikTok. |
| `TIKTOK_ACCESS_TOKEN` | Publicar y leer métricas. |
| `TIKTOK_REFRESH_TOKEN` | Renovar el token solo. |
| `TIKTOK_OPEN_ID` | Cuenta de TikTok. |
| `OPENCODE_AUTH` | (Opcional) Export de `opencode auth export` para autenticar el modelo en CI. |

Variable opcional del repo: `OPENCODE_MODEL` (por ejemplo
`deepseek/deepseek-chat`). Si no la pones, OpenCode usa el modelo por defecto
del runner, que debe estar autenticado. Para CI conviene definir un proveedor
con clave propia. Si usas `OPENCODE_AUTH`, el modelo queda autenticado aunque
no haya variable de entorno de proveedor.

El workflow guarda `out/*.mp4` como artifact y hace commit de `data/` para que
la memoria de temas y el log sobrevivan entre corridas.

## Credenciales de TikTok

1. Crea una app en <https://developers.tiktok.com/> con los productos
   **Content Posting API** y **Display API**.
2. Añade el scope `video.publish` y `video.list`.
3. Genera el token OAuth de la cuenta de Taller Nodo con el helper:

   ```powershell
   # El redirect debe coincidir EXACTAMENTE con el registrado en la app.
   node scripts/tiktok-oauth.mjs --redirect http://localhost:3000/callback --write-env
   # Si el redirect es https (no localhost), usa modo manual:
   node scripts/tiktok-oauth.mjs --redirect https://tu-dominio.com/callback --manual --write-env
   ```

   El script imprime la URL de autorización, captura el `code` (callback local
   o pegado a mano), lo cambia por tokens y guarda `.tiktok-tokens.json`.
   Con `--write-env` también actualiza `TIKTOK_ACCESS_TOKEN`,
   `TIKTOK_REFRESH_TOKEN` y `TIKTOK_OPEN_ID` en `.env`.

4. Alternativa manual: pega en `.env` (nunca lo subas al repo):

```text
TIKTOK_CLIENT_KEY=...
TIKTOK_CLIENT_SECRET=...
TIKTOK_ACCESS_TOKEN=...
TIKTOK_REFRESH_TOKEN=...
TIKTOK_OPEN_ID=...
```

Sin token, el pipeline funciona en **modo simulado**: mide con `data/metrics.json`,
guarda la publicación en la cola y lo marca como `programado-simulado`.
No publica nada en TikTok.

> **Créditos de ElevenLabs:** cada carácter del guion consume un crédito. Un
> video de 30 s ronda los 300–500 créditos. Si la cuenta se queda sin créditos,
> `render-run.mjs` falla y el agente registra `error-sin-voz` sin publicar.
> Revisa el saldo antes de dejar el cron activo. Edge TTS queda solo como
> opción manual con `--allow-edge`.

> Una app sin auditar solo puede publicar como `SELF_ONLY` (privado). Para
> publicar en público hay que pasar la revisión de TikTok. Mientras tanto usa
> `mode=draft` o deja la privacidad en `SELF_ONLY`.

### Métricas

`tiktok_fetch_metrics` usa `Display API /video/list/` y devuelve vistas, likes,
comentarios y compartidos. La retención y el tiempo medio de visualización no
están en la API pública: si los necesitas, expórtalos de TikTok Analytics y
añádelos a mano en `data/metrics.json` en el campo `retencion`.

## Flujo de publicación programada

- El agente llama `tiktok_publish_video` con `mode=schedule` y `scheduledAt`
  (18:30 hora de Guatemala).
- El ítem queda en `data/publish-queue.json` como `programado`.
- La corrida siguiente empieza con `tiktok_publish_due`, que publica lo vencido
  y actualiza el estado a `publicado` (o `error`).

Si quieres publicar al instante, usa `mode=direct`. Para revisar antes, usa
`mode=draft` y publica desde la app de TikTok.

## Antes de activar el cron

- [ ] El proyecto completo está commiteado y empujado a GitHub (incluye `src/daily`, `scripts`, `pipeline`, `data` y `public/sfx`; los SFX también se regeneran solos).
- [ ] `ELEVENLABS_API_KEY` tiene créditos suficientes (≈300–500 por video de 30 s).
- [ ] Los secretos de TikTok están configurados (o aceptas el modo simulado).
- [ ] `OPENCODE_MODEL` apunta a un modelo que el runner pueda usar, o el modelo por defecto tiene credenciales.
- [ ] (Opcional) `OPENCODE_AUTH` exportado de `opencode auth export` está en Secrets para autenticar el modelo en CI.
- [ ] Corriste una vez a mano y revisaste `out/<fecha>.mp4` y `data/log.md`.

## Verificación

```powershell
npx tsc --noEmit
node scripts/render-run.mjs data/runs/<fecha> --reuse-voice --skip-render
opencode mcp list
```

El render completo se comprueba con `npx remotion render` o mirando
`manifest.json` (duración, frames, tamaño y rutas).
