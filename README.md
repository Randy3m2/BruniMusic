# BruniMusic v0.1.6 — YouTube Autocomplete Edition

Discord music bot using discord.js, Lavalink and Docker Compose. YouTube search and links, queue, compact confirmations, one active player per guild per process, progress bar, rewind/forward, pause, seek, skip, stop, shuffle, loop, volume and queue. No Spotify or SoundCloud commands. Diagnostic MP3 is retained.

## YouTube autocomplete
Type at least three characters in `/play query` to see up to 25 matching YouTube tracks, including title, channel when available, and duration. Selecting a suggestion sends the exact video URL; pasted video/playlist links still work. Free-text searches remain available when suggestions time out. Playlist suggestions are not included. The cache is in memory (45 seconds for successful matches); the lookup has a 1.8-second deadline. No new credentials.

## Windows upgrade
Run `/stop` in Discord first. Extract this ZIP into the existing project directory, preserving `.env`. Run `Update.bat` (bot only), or `Start.bat` if Lavalink is stopped. Check bot logs for `Audio server ready`.

## Fresh install
Copy `.env.example` to `.env` and configure locally. Run `Start.bat` or `bash deploy.sh`. See `DEPLOY_ORACLE.md` for Linux, and `YouTube_Login.bat` / `Save_YouTube_Token.bat` for local OAuth if necessary.

## Security and limitations
Never publish `.env`, refresh tokens, device codes, passwords, SSH keys or full private logs. Rotate any exposed tokens before deployment. Only play content you have permission to reproduce; use providers in accordance with their terms. YouTube integration is unofficial and may fail with upstream changes or cloud IPs. The pinned snapshot and audio configuration are unchanged from v0.1.4. The queue and current player message are in memory, not durable across bot restarts. Autocomplete tested against simulated Lavalink and Discord responses. No real Discord/Docker runtime test was performed for v0.1.6.
