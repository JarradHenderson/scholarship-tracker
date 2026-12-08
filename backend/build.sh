#!/usr/bin/env bash
# Builds backend/dist/lambda.zip for upload to AWS Lambda (Node.js 20 or 22).
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist/pkg
cp src/*.mjs dist/pkg/
cp ../web/src/lib/ledger.js dist/pkg/ledger.js
cp ../web/src/lib/starter.js dist/pkg/starter.js
cat > dist/pkg/package.json <<'JSON'
{ "type": "module" }
JSON
(cd dist/pkg && zip -qr ../lambda.zip .)
echo "Built backend/dist/lambda.zip"
