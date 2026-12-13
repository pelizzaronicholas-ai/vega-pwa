#!/bin/bash
# Prepara il progetto iOS e apre Xcode
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  echo "Serve Node 22 o successivo (nodejs.org)"; exit 1
fi
npm ci && npm run ios:sync && npx cap open ios
