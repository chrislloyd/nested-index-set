#!/usr/bin/env bash
set -euo pipefail

# check npm lockfile
npm ci

# check types and behavior
npm run build
node --test test/*.test.mjs

# check npm package.json
# finds errors in the configuration (exports, types etc.)
root="$PWD"
tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT
npm pack --pack-destination "$tmpdir"
cd "$tmpdir"
npm init --yes > /dev/null
npm install ./*.tgz
cat << EOF > index.mts
import NestedIndexSet from '@chrislloyd/nested-index-set';
const index: number = NestedIndexSet.fromRange(0, 10).above().index;
if (!(index > 5)) throw new Error('unexpected index ' + index);
EOF
"$root/node_modules/.bin/tsc" --strict --target es2022 --module nodenext --moduleResolution nodenext index.mts
node index.mjs
echo "package ok"
