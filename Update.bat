@echo off
setlocal
cd /d "%~dp0"
if not exist .env (echo Missing .env. Copy files into the existing BruniMusic folder. & pause & exit /b 1)
docker compose config --quiet
if errorlevel 1 (echo Invalid Compose configuration. & pause & exit /b 1)
docker compose up -d --build --no-deps --force-recreate bot
if errorlevel 1 (echo Update failed. & pause & exit /b 1)
echo BruniMusic v0.1.6 updated. Existing Lavalink container was not restarted.
echo If Lavalink is stopped, run Start.bat. Press Ctrl+C to exit logs only.
docker compose logs -f --tail 50 bot
