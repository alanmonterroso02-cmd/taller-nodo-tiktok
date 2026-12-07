# Registra (o actualiza) la tarea diaria de Windows.
# Uso:  powershell -ExecutionPolicy Bypass -File scripts\install-task.ps1 -Hora 17:00
param(
  [string]$Hora = "17:00",
  [string]$Nombre = "TallerNodo TikTok diario"
)

$root = Split-Path -Parent $PSScriptRoot
$script = Join-Path $root "scripts\daily-local.ps1"
$accion = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$script`"" `
  -WorkingDirectory $root
$disparador = New-ScheduledTaskTrigger -Daily -At $Hora
$ajustes = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -DontStopIfGoingOnBatteries `
  -AllowStartIfOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Hours 2)

Register-ScheduledTask -TaskName $Nombre -Action $accion -Trigger $disparador `
  -Settings $ajustes -Description "Genera, renderiza y programa el TikTok diario de Taller Nodo." -Force | Out-Null

Write-Host "Tarea '$Nombre' registrada para todos los días a las $Hora."
Write-Host "Probar ahora:  Start-ScheduledTask -TaskName '$Nombre'"
Write-Host "Ver estado:    Get-ScheduledTaskInfo -TaskName '$Nombre'"
