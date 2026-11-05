$ErrorActionPreference = 'Stop'
$panindaRoot = Split-Path -Parent $PSScriptRoot
$panindaPython = Join-Path $panindaRoot '.work/paddle-runtime/python/python.exe'
if (-not (Test-Path -LiteralPath $panindaPython)) { throw 'Install the isolated Python runtime described in services/recognition/README.md first.' }
if (Get-NetTCPConnection -LocalPort 9411 -State Listen -ErrorAction SilentlyContinue) { throw 'Port 9411 is already in use. Check the running photo service before starting another.' }
$panindaKeys = (& npx.cmd supabase projects api-keys --project-ref wpmcwstoyzrcucmlxhgg --reveal --output json 2>$null | Out-String) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'Supabase CLI could not read development credentials.' }
$env:PANINDA_SUPABASE_URL = 'https://wpmcwstoyzrcucmlxhgg.supabase.co'
$env:PANINDA_SUPABASE_PUBLIC_KEY = ($panindaKeys | Where-Object type -eq publishable | Select-Object -First 1).api_key
$env:PANINDA_SUPABASE_SECRET_KEY = ($panindaKeys | Where-Object type -eq secret | Select-Object -First 1).api_key
try {
  if (-not $env:PANINDA_SUPABASE_SECRET_KEY) { throw 'A development server key is required.' }
  $panindaProcess = Start-Process -FilePath $panindaPython -ArgumentList '-m','uvicorn','--app-dir','services/recognition','app:app','--host','127.0.0.1','--port','9411','--no-access-log' -WorkingDirectory $panindaRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $panindaRoot '.work/paddle-server.stdout.log') -RedirectStandardError (Join-Path $panindaRoot '.work/paddle-server.stderr.log') -PassThru
  Write-Output "Photo service process: $($panindaProcess.Id); local endpoint: http://127.0.0.1:9411/recognize"
} finally {
  Remove-Item Env:PANINDA_SUPABASE_SECRET_KEY -ErrorAction SilentlyContinue
  Remove-Variable panindaKeys
}
