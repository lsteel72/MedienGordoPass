# Medienpass en la red local (por ejemplo, una sala de 26 computadores) para probar cambios antes de publicar.
# Muestra las direcciones que deben abrir los estudiantes y revisa que el cortafuegos de Windows deje entrar
# conexiones al puerto 3000 en la red actual. Si falta la regla, ofrece crearla (pide permisos de administrador).
# Uso: clic derecho › «Ejecutar con PowerShell» (la app debe estar encendida: despliegue\servidor_windows.ps1).
# Importante: lo que hagan los estudiantes se guarda en la base de datos real (Supabase), igual que en el sitio.
param([switch]$CrearRegla)
$ErrorActionPreference = 'Continue'
$port = 3000
$ruleName = 'Medienpass (red local, puerto 3000)'

Write-Host ''
Write-Host 'Medienpass en la red local' -ForegroundColor Cyan

# 1. ¿Está encendida la app?
$listening = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if (-not $listening) {
    Write-Host "La app no está escuchando en el puerto $port. Enciéndela con despliegue\servidor_windows.ps1." -ForegroundColor Red
} else {
    Write-Host "La app está encendida en el puerto $port." -ForegroundColor Green
}

# 2. Direcciones para los estudiantes
$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -ExpandProperty IPAddress
Write-Host ''
Write-Host 'Los estudiantes abren en el navegador cualquiera de estas direcciones:' -ForegroundColor Yellow
Write-Host "  http://$($env:COMPUTERNAME):$port" -ForegroundColor Yellow
foreach ($ip in $ips) { Write-Host "  http://$($ip):$port" -ForegroundColor Yellow }
Write-Host '  (la IP puede cambiar si el equipo se reconecta; el nombre del equipo no)'

# 3. Cortafuegos: ¿hay una regla que deje entrar a Node.js o al puerto en el perfil de la red actual?
$profiles = (Get-NetConnectionProfile -ErrorAction SilentlyContinue | Select-Object -ExpandProperty NetworkCategory) -join ', '
Write-Host ''
Write-Host "Red actual: $profiles"
$category = (Get-NetConnectionProfile -ErrorAction SilentlyContinue | Select-Object -First 1).NetworkCategory
$profileName = switch ("$category") { 'DomainAuthenticated' { 'Domain' } 'Private' { 'Private' } default { 'Public' } }
# Filtros en bloque (consultar regla por regla tarda minutos)
$candidates = @()
$candidates += Get-NetFirewallApplicationFilter -ErrorAction SilentlyContinue | Where-Object { $_.Program -match 'node\.exe' } | Get-NetFirewallRule -ErrorAction SilentlyContinue
$candidates += Get-NetFirewallPortFilter -Protocol TCP -ErrorAction SilentlyContinue | Where-Object { @($_.LocalPort) -contains "$port" } | Get-NetFirewallRule -ErrorAction SilentlyContinue
$allowed = @($candidates | Where-Object {
    "$($_.Direction)" -eq 'Inbound' -and "$($_.Action)" -eq 'Allow' -and "$($_.Enabled)" -eq 'True' -and
    ("$($_.Profile)" -eq 'Any' -or "$($_.Profile)" -match $profileName)
})
if ($allowed.Count) {
    Write-Host "El cortafuegos deja entrar a la app en esta red ($profileName)." -ForegroundColor Green
} else {
    Write-Host "El cortafuegos NO deja entrar a la app en esta red ($profileName)." -ForegroundColor Red
    $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    if ($CrearRegla -and $isAdmin) {
        New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort $port -Profile Domain, Private | Out-Null
        Write-Host "Regla creada: «$ruleName» (TCP $port, redes de dominio y privadas)." -ForegroundColor Green
    } else {
        $answer = Read-Host "¿Crear la regla para el puerto $port en redes de dominio y privadas? Pide permisos de administrador (s/n)"
        if ($answer -match '^[sSyY]') {
            Start-Process powershell -Verb RunAs -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-CrearRegla')
            Write-Host 'Se abrió una ventana con permisos de administrador para crear la regla.'
        }
    }
}

Write-Host ''
Write-Host 'Antes de la clase:' -ForegroundColor Cyan
Write-Host '  1. Desde UN computador de la sala abre la dirección de arriba. Si no carga, la red Wi-Fi puede'
Write-Host '     aislar a los equipos entre sí: pide a TI que permita el puerto 3000 hacia este equipo.'
Write-Host '  2. Deja este equipo conectado a la corriente y sin suspensión mientras dure la prueba.'
Write-Host '  3. Los estudiantes entran con su clase y su código (el ingreso con Microsoft solo funciona en el sitio'
Write-Host '     publicado o en este mismo equipo).'
Write-Host ''
Read-Host 'Presiona Enter para cerrar'
