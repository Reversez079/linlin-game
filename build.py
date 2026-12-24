import re,base64
h=open('index.html',encoding='utf-8').read()
h=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(m[1],'rb').read()).decode()+')',h)
h=re.sub(r'<script src="(.*?)"></script>',lambda m:'<script>\n'+open(m[1],encoding='utf-8').read().replace('</script','<\\/script')+'</script>',h)
open('linlin-demo.html','w',encoding='utf-8').write(h); print(len(h)//1024,'KB')
