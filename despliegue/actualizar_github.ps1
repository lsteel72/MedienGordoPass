# Pasarela de actualización: sube los cambios de esta copia a GitHub
#   https://github.com/lsteel72/MedienGordoPass  (rama main)
#
# Uso (desde la carpeta medienpass_app):
#   powershell -ExecutionPolicy Bypass -File despliegue\actualizar_github.ps1 "Qué cambió"
#   powershell -ExecutionPolicy Bypass -File despliegue\actualizar_github.ps1 "Qué cambió" -Probar   (corre npm test antes)
#   powershell -ExecutionPolicy Bypass -File despliegue\actualizar_github.ps1 -SoloBajar             (solo trae lo de GitHub)
#
# Pasos: 1) trae lo que otro equipo haya subido, 2) (opcional) corre las pruebas, 3) revisa que no se
# suban datos personales ni claves, 4) guarda los cambios con el mensaje y 5) los sube.
# La primera vez Windows abre la ventana de inicio de sesión de GitHub (Git Credential Manager).
# Nunca suben: .env, data/ (salvo 2 archivos de configuración), respaldos .tgz/.zip, logs ni scratch/ (.gitignore).

param(
    [string]$Mensaje = '',
    [switch]$Probar,
    [switch]$SoloBajar
)

$ErrorActionPreference = 'Stop'
$git = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $git) { $git = 'C:\Program Files\Git\cmd\git.exe' }
if (-not (Test-Path $git)) { throw 'No se encontró Git. Instálalo con: winget install --id Git.Git -e' }
Set-Location (Split-Path $PSScriptRoot -Parent)

function Invoke-Git { & $git @args; if ($LASTEXITCODE -ne 0) { throw "git $($args -join ' ') terminó con error $LASTEXITCODE" } }

# 1. Traer lo que haya en GitHub (si otro equipo subió cambios). --autostash guarda y devuelve lo local.
Write-Host '1. Trayendo los cambios de GitHub...' -ForegroundColor Cyan
& $git fetch origin
if ($LASTEXITCODE -eq 0 -and (& $git branch -r --list 'origin/main')) {
    & $git pull --rebase --autostash origin main
    if ($LASTEXITCODE -ne 0) {
        Write-Host 'Hay cambios que chocan con los de GitHub. Resuélvelos (o pide ayuda) antes de volver a subir.' -ForegroundColor Red
        exit 1
    }
}
if ($SoloBajar) { Write-Host 'Listo: la copia local quedó al día con GitHub.' -ForegroundColor Green; exit 0 }

# 2. Pruebas (opcional)
if ($Probar) {
    Write-Host '2. Corriendo las pruebas (npm test)...' -ForegroundColor Cyan
    npm test
    if ($LASTEXITCODE -ne 0) { Write-Host 'Las pruebas fallaron: no se sube nada.' -ForegroundColor Red; exit 1 }
}

# 3. Preparar los cambios y revisar que no se cuele nada personal
Invoke-Git add -A
$staged = & $git diff --cached --name-only
if (-not $staged) { Write-Host 'No hay cambios para subir.' -ForegroundColor Yellow; exit 0 }
$prohibidos = $staged | Where-Object {
    $_ -match '(^|/)\.env$' -or ($_ -match '^data/' -and $_ -notmatch '^data/(challenge_tools_config|school_years)\.json$') -or
    $_ -match '\.(tgz|zip|tar|log)$' -or $_ -match '^(scratch|logs|node_modules)/' -or $_ -match '(^|/)respaldo'
}
if ($prohibidos) {
    & $git reset -q
    Write-Host 'Se detuvo: estos archivos no deben ir al repositorio público:' -ForegroundColor Red
    $prohibidos | ForEach-Object { Write-Host "  $_" }
    exit 1
}
Write-Host "3. Archivos que cambian: $(@($staged).Count)" -ForegroundColor Cyan
$staged | Select-Object -First 30 | ForEach-Object { Write-Host "   $_" }

# 4. Guardar con el mensaje
if (-not $Mensaje) { $Mensaje = 'Actualización ' + (Get-Date -Format 'yyyy-MM-dd HH:mm') }
Invoke-Git commit -q -m $Mensaje

# 5. Subir
Write-Host '5. Subiendo a GitHub...' -ForegroundColor Cyan
Invoke-Git push -u origin main
Write-Host 'Listo: https://github.com/lsteel72/MedienGordoPass' -ForegroundColor Green
