#!/bin/sh
# Monta index.html a partir de index.src.html + logic.js
cd "$(dirname "$0")"
python3 - <<'PY'
src=open('index.src.html',encoding='utf-8').read()
logic=open('logic.js',encoding='utf-8').read()
assert '/*LOGIC*/' in src
open('index.html','w',encoding='utf-8').write(src.replace('/*LOGIC*/',logic))
print('index.html',len(src)+len(logic))
PY
