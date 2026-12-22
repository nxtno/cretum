import sys
base=open('/tmp/u2/app.html',encoding='utf-8').read()
name,js,old=sys.argv[1],sys.argv[2],sys.argv[3]=='1'
pre='<script>window.KK_TODAY="2026-12-21";try{localStorage.clear()}catch(e){}</script>'
b=base.replace('<head>','<head>'+pre,1)
oldcss0='<style>.flex,.toast.on{display:-webkit-box!important}.oldbox .wrap,.oldbox .donuts{display:block!important}</style>' if old else ''
oldcss=oldcss0+"<style>.drawer{transition:none!important;-webkit-transition:none!important}</style>"
inj='<script>window.onerror=function(m,u,l){document.body.setAttribute("data-err",m+" @"+l)};'+('document.documentElement.className+=" oldbox";' if old else '')+'setTimeout(function(){try{'+js+'}catch(e){document.body.setAttribute("data-err",e.message)}},300)</script>'+oldcss
b=b.replace('</body>',inj+'</body>')
open('/tmp/u2/'+name+'.html','w',encoding='utf-8').write(b)
