# Pack, upload, and redeploy on VPS (Windows). Requires OpenSSH client (ssh/scp).
#
# Usage:
#   $env:VPS_HOST = "185.231.112.240"
#   $env:VPS_USER = "root"   # optional
#   .\deploy\deploy-to-vps.ps1
param(
  [string]$Tarball = (Join-Path (Split-Path $PSScriptRoot -Parent) "kadoos-portal.tar.gz")
)

$ErrorActionPreference = "Stop"

if (-not $env:VPS_HOST) {
  throw "Set VPS_HOST first, e.g. `$env:VPS_HOST = '185.231.112.240'"
}

$VpsUser = if ($env:VPS_USER) { $env:VPS_USER } else { "root" }
$VpsPort = if ($env:VPS_PORT) { $env:VPS_PORT } else { "22" }
$RemoteTar = "/root/kadoos-portal.tar.gz"
$RemoteScript = "/opt/kadoos-portal/deploy/vps-redeploy.sh"

& (Join-Path $PSScriptRoot "pack-tarball.ps1") -Out $Tarball

Write-Host "==> upload $Tarball -> ${VpsUser}@${env:VPS_HOST}:${RemoteTar}"
scp -P $VpsPort $Tarball "${VpsUser}@${env:VPS_HOST}:${RemoteTar}"

Write-Host "==> redeploy on VPS"
ssh -p $VpsPort "${VpsUser}@${env:VPS_HOST}" "bash $RemoteScript"

Write-Host "DEPLOY_COMPLETE"
