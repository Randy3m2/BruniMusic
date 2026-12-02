@echo off
cd /d "%~dp0"
echo PRIVATE LOGS. Do not share device codes or refresh tokens.
echo Ctrl+C closes the log view, not the detached containers.
docker compose logs -f --tail 150 lavalink
