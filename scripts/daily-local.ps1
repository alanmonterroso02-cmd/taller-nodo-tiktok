# Corre el TikTok diario en Windows (Programador de tareas).
# Uso manual:  powershell -ExecutionPolicy Bypass -File scripts\daily-local.ps1
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$fecha = Get-Date -Format "yyyy-MM-dd"
$runDir = "data/runs/$fecha"
$logDir = "data/logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
New-Item -ItemType Directory -Force -Path $runDir | Out-Null
$logFile = Join-Path $logDir "$fecha.log"

$prompt = Get-Content (Join-Path $root "pipeline\prompt.md") -Raw
$prompt = $prompt.Replace("{{FECHA}}", $fecha).Replace("{{RUN_DIR}}", $runDir)

# En el Programador de tareas el PATH puede no incluir npm global.
$opencodeCmd = (Get-Command opencode -ErrorAction SilentlyContinue).Source
if (-not $opencodeCmd) {
  $candidatos = @(
    (Join-Path $env:APPDATA "npm\opencode.cmd"),
    (Join-Path $env:USERPROFILE ".opencode\bin\opencode.exe")
  )
  $opencodeCmd = $candidatos | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $opencodeCmd) {
  throw "No encuentro el ejecutable de opencode. Añádelo al PATH o ajusta scripts\daily-local.ps1."
}

"[$(Get-Date -Format o)] Inicio del run $fecha" | Tee-Object -FilePath $logFile -Append

try {
  # Los logs de opencode van por stderr; con ErrorActionPreference=Stop eso
  # se convertiría en error terminante. Lo bajamos solo durante la llamada.
  $ErrorActionPreference = "Continue"
  $salida = & $opencodeCmd run --agent tiktok-daily --auto --title "TikTok $fecha" $prompt 2>&1
  $codigo = $LASTEXITCODE
  $salida | Tee-Object -FilePath $logFile -Append
  $ErrorActionPreference = "Stop"
  if ($codigo -ne 0) {
    throw "opencode terminó con código $codigo"
  }
  "[$(Get-Date -Format o)] Fin correcto" | Tee-Object -FilePath $logFile -Append
  exit 0
} catch {
  "[$(Get-Date -Format o)] ERROR: $_" | Tee-Object -FilePath $logFile -Append
  # Deja rastro en el log aunque el agente no haya llegado al paso 7.
  if (Test-Path (Join-Path $runDir "brief.json")) {
    & node scripts/log-run.mjs $runDir --status=error --nota="Fallo en la corrida local: $_"
  }
  exit 1
}
