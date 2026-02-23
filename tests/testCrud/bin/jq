#!/bin/bash
# Basic jq shim using node
if [ "$1" == "." ]; then
  node -e "const data = JSON.parse(require('fs').readFileSync(0, 'utf8')); console.log(JSON.stringify(data, null, 2));"
  exit 0
fi

FILTER=$1
# Remove leading dot
FILTER=${FILTER#.}
# Handle -r flag (raw output)
RAW=false
if [ "$1" == "-r" ]; then
  RAW=true
  FILTER=$2
  FILTER=${FILTER#.}
fi

node -e "
const fs = require('fs');
const data = JSON.parse(fs.readFileSync(0, 'utf8'));
const path = '$FILTER'.split('.');
let result = data;
for (const p of path) {
  if (result === null || result === undefined) break;
  result = result[p];
}
if ('$RAW' === 'true') {
  console.log(result);
} else {
  console.log(JSON.stringify(result, null, 2));
}
"
