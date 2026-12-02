#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if [[ ! -f .env ]]; then
  umask 077
  cp .env.example .env
  echo 'Edit .env privately, then run this script again.'
  exit 1
fi
chmod 600 .env
if grep -Eq 'PASTE_TOKEN_HERE|REPLACE_WITH_RANDOM_PASSWORD' .env; then
  echo 'Replace placeholders in .env first.'; exit 1
fi
docker compose config --quiet
docker compose up -d --build
docker compose ps
echo 'Check: docker compose logs --tail 50 bot'
