$ErrorActionPreference = 'Stop'

$envPath = Join-Path $PSScriptRoot '.env'
$plantillaPath = Join-Path $PSScriptRoot 'kong.yml.plantilla'
$salidaPath = Join-Path $PSScriptRoot 'kong.yml'

if (-not (Test-Path -LiteralPath $envPath)) {
  throw 'Falta kong/.env. Copia .env.example a .env y configura ambas claves.'
}

$valores = @{}
foreach ($linea in Get-Content -LiteralPath $envPath) {
  if ($linea -match '^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$') {
    $valores[$matches[1]] = $matches[2].Trim('"', "'")
  }
}

$claveFrontend = $valores['KONG_API_KEY_FRONTEND']
$clavePruebas = $valores['KONG_API_KEY_TEST']
if ([string]::IsNullOrWhiteSpace($claveFrontend) -or [string]::IsNullOrWhiteSpace($clavePruebas)) {
  throw 'Configura KONG_API_KEY_FRONTEND y KONG_API_KEY_TEST en kong/.env.'
}
foreach ($clave in @($claveFrontend, $clavePruebas)) {
  if ($clave -notmatch '^[A-Za-z0-9._~-]+$') {
    throw 'Las claves solo pueden contener letras, numeros, punto, guion, guion bajo y tilde.'
  }
}

$contenido = Get-Content -LiteralPath $plantillaPath -Raw
$contenido = $contenido.Replace('__FRONTEND_API_KEY__', $claveFrontend)
$contenido = $contenido.Replace('__TEST_API_KEY__', $clavePruebas)
[System.IO.File]::WriteAllText($salidaPath, $contenido, [System.Text.UTF8Encoding]::new($false))
Write-Output 'Configuracion kong.yml generada.'
