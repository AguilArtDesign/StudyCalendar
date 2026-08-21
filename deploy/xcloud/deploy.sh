#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$PROJECT_ROOT"

npm ci --include=dev
npm run build
npm run prisma:migrate:deploy
npm prune --omit=dev
