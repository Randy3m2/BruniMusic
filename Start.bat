@echo off
cd /d "%~dp0"
if not exist .env (
  copy .env.example .env >nul
  echo Configure DISCORD_TOKEN and GUILD_ID in Notepad. Save and run Start.bat again.
  notepad .env
  exit /b
)
findstr /C:"PASTE_TOKEN_HERE" /C:"REPLACE_WITH_RANDOM_PASSWORD" .env >nul
if not errorlevel 1 (
  echo Replace the token and password placeholders.
  notepad .env
  exit /b
)
docker info >nul 2>&1
if errorlevel 1 (
  echo Install and start Docker Desktop first.
  pause
  exit /b 1
)
docker compose up -d --build
if errorlevel 1 (
  pause
  exit /b 1
)
docker compose logs -f --tail 50 bot
