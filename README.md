# Taller Nodo — videos de TikTok

Proyecto Remotion para los videos verticales de Taller Nodo (1080x1920, 30 fps,
voz Liam, subtítulos palabra por palabra) y pipeline diario automatizado.

## Comandos

```powershell
npm i
npm run dev                 # Remotion Studio
npx tsc --noEmit            # tipos
```

Composiciones:

- `ElectronicaBasicaTikTok` — video largo de electrónica básica (8 escenas).
- `TallerNodoDaily` — composición guiada por `props.json`; la usa el pipeline diario.

## Pipeline diario

Cada día un cron ejecuta `opencode run --agent tiktok-daily` con
`pipeline/prompt.md`. El agente lee métricas, elige tema, escribe el guion,
genera la voz, renderiza, programa la publicación y registra `data/log.md`.

```powershell
# corrida manual de hoy
powershell -ExecutionPolicy Bypass -File scripts\daily-local.ps1

# tarea diaria de Windows a las 17:00
powershell -ExecutionPolicy Bypass -File scripts\install-task.ps1 -Hora 17:00

# render de un run existente
node scripts/render-run.mjs data/runs/AAAA-MM-DD
```

Documentación completa: [`pipeline/README.md`](pipeline/README.md).

## Licencia

Remotion requiere licencia para algunas empresas.
[Leer términos](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
