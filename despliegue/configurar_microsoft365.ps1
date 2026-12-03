# Configura el ingreso con Microsoft en ESTE equipo (archivo .env de la app).
# Pide los datos de la aplicación de Azure («mediempassLucho») y los guarda en .env sin mostrarlos.
# Son los mismos nombres que usa el sitio publicado: AZURE_TENANT_ID, AZURE_CLIENT_ID y AZURE_CLIENT_SECRET.
# El secreto se escribe sin que se vea en pantalla. Las demás líneas del .env no se tocan.
# Uso: clic derecho › «Ejecutar con PowerShell» (o: powershell -ExecutionPolicy Bypass -File despliegue\configurar_microsoft365.ps1)
# En el sitio publicado (CapRover) los mismos datos van en App Configs › Environmental Variables (ver DESPLIEGUE.md).
$ErrorActionPreference = 'Stop'
$app = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $app '.env'
$guid = '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'

Write-Host ''
Write-Host 'Ingreso con Microsoft - configuración de este equipo' -ForegroundColor Cyan
Write-Host 'Los datos están en Azure > App registrations > mediempassLucho > Overview (Información general).'
Write-Host ''

do { $tenant = (Read-Host 'Id. de directorio (inquilino) - Directory (tenant) ID').Trim() } until ($tenant -match $guid)
do { $client = (Read-Host 'Id. de aplicación (cliente) - Application (client) ID').Trim() } until ($client -match $guid)
$secure = Read-Host 'Valor del secreto de cliente (no se verá al escribir)' -AsSecureString
$secret = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
if (-not $secret.Trim()) { Write-Host 'No se escribió el secreto. No se cambió nada.' -ForegroundColor Red; exit 1 }
$base = (Read-Host 'Dirección de la app en este equipo [Enter = http://localhost:3000]').Trim()
if (-not $base) { $base = 'http://localhost:3000' }

$values = [ordered]@{
    AZURE_TENANT_ID     = $tenant
    AZURE_CLIENT_ID     = $client
    AZURE_CLIENT_SECRET = $secret.Trim()
    APP_BASE_URL        = $base.TrimEnd('/')
}

# Reemplaza las variables que ya existan y agrega las que falten; el resto del archivo queda igual
$lines = @()
if (Test-Path -LiteralPath $envFile) { $lines = [IO.File]::ReadAllLines($envFile) }
$done = @{}
$out = foreach ($line in $lines) {
    $key = if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=') { $Matches[1] } else { $null }
    if ($key -and $values.Contains($key)) { "$key=$($values[$key])"; $done[$key] = $true } else { $line }
}
$out = @($out)
foreach ($key in $values.Keys) { if (-not $done[$key]) { $out += "$key=$($values[$key])" } }
# Sin copias del .env: tendrían el secreto (las demás líneas se conservan tal cual)
[IO.File]::WriteAllLines($envFile, [string[]]$out, (New-Object Text.UTF8Encoding($false)))

Write-Host ''
Write-Host 'Listo: datos guardados en .env.' -ForegroundColor Green
Write-Host "En Azure, la aplicación debe tener la dirección de retorno (plataforma Web):"
Write-Host "  $($values.APP_BASE_URL)/auth/microsoft/callback" -ForegroundColor Yellow
Write-Host 'Reinicia la app para que tome los datos.'
Write-Host ''
Read-Host 'Presiona Enter para cerrar'
