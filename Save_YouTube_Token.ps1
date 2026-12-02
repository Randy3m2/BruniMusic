$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath '.env')) { throw 'Missing .env. Use the existing BruniMusic folder.' }
$secret = Read-Host 'Paste the YouTube refresh token (input hidden)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try { $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
$token = $token.Trim()
if ($token -notmatch '^[A-Za-z0-9_./+~=-]{15,2048}$') { throw 'Unexpected token format. Copy only the refresh token, not the device code or an entire log line.' }
$path = Join-Path $PSScriptRoot '.env'
$lines = @([IO.File]::ReadAllLines($path) | Where-Object { $_ -notmatch '^\s*(?:export\s+)?YOUTUBE_REFRESH_TOKEN\s*=' })
$lines += "YOUTUBE_REFRESH_TOKEN='$token'"
[IO.File]::WriteAllLines($path, [string[]]$lines, (New-Object System.Text.UTF8Encoding($false)))
$token = $null
$secret.Dispose()
Write-Host 'Token saved locally to .env. Do not upload or share this file.'
docker compose up -d --force-recreate lavalink
if ($LASTEXITCODE -ne 0) { throw 'Lavalink restart failed. Check Docker Desktop.' }
Write-Host 'Lavalink restarted. Check YouTube_Login.bat locally; wait for Audio server ready in bot logs before playing.'
