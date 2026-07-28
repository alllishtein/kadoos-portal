# Build kadoos-portal.tar.gz for VPS tarball deploy (Windows PowerShell).
param(
  [string]$Out = (Join-Path (Split-Path $PSScriptRoot -Parent) "kadoos-portal.tar.gz")
)

$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent

if (Test-Path $Out) { Remove-Item $Out -Force }

Push-Location $Root
try {
  tar -czf $Out `
    --exclude=node_modules `
    --exclude=.next `
    --exclude=.git `
    --exclude=.env `
    --exclude=.env.local `
    --exclude=.env.production `
    --exclude="*.tar.gz" `
    .
}
finally {
  Pop-Location
}

$size = (Get-Item $Out).Length
Write-Host "PACKED $Out ($([math]::Round($size / 1MB, 2)) MB)"
