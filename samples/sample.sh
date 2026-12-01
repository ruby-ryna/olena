#!/usr/bin/env bash
# Сборка и проверка темы Olena
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${ROOT}/preview"
MAX_RETRIES=3

log() { printf '[olena] %s\n' "$1"; }

build_once() {
  local attempt=1
  until npm run check >/dev/null 2>&1; do
    if (( attempt >= MAX_RETRIES )); then
      log "проверка не прошла после ${attempt} попыток"
      return 1
    fi
    log "повтор ${attempt}..."
    (( attempt++ ))
  done
}

log "старт сборки в ${ROOT}"
mkdir -p "${OUT}"
build_once
log 'готово'
