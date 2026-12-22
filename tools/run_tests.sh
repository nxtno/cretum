#!/bin/sh
# Runs the functional tests against ../Kakeibo-Kompass.html in headless Chrome.
# Each tests/*.inject = head script + "@@BODY@@" + body script; result is in data-log / data-err.
cd "$(dirname "$0")"; W=$(mktemp -d)
for t in tests/*.inject; do
  n=$(basename $t .inject)
  python3 - "$t" "$W/$n.html" <<'PY'
import sys
app=open('../Kakeibo-Kompass.html',encoding='utf-8').read()
head,body=open(sys.argv[1],encoding='utf-8').read().split('\n@@BODY@@\n')
head='<script>try{Object.defineProperty(navigator,"language",{get:function(){return "de-DE"}})}catch(e){}</script>'+head
open(sys.argv[2],'w',encoding='utf-8').write(app.replace('<head>','<head>'+head,1).replace('</body>',body+'</body>'))
PY
  echo "== $n"; google-chrome --headless=new --no-sandbox --disable-gpu --window-size=480,800 --virtual-time-budget=4000 --dump-dom file://$W/$n.html 2>/dev/null | grep -oE 'data-(log|err)="[^"]*"' | sed 's/&quot;/"/g' | cut -c1-400
done
