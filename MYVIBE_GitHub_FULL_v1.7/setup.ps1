$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
npm.cmd install
if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
if (-not (Test-Path '.env')) { Copy-Item '.env.example' '.env' }
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
Write-Host 'Edit .env, run npx expo-doctor, then npm start.' -ForegroundColor Green
