#!/bin/bash
# kısayol: bash a.sh onizle|uret …   (Playwright'ın kurulu olduğu klasör NODE_PATH ile verilebilir)
: "${NODE_PATH:?NODE_PATH, Playwright bulunan node_modules klasorunu gostermeli}"; export NODE_PATH
cd "$(dirname "$0")" && node atolye.mjs "$@"
