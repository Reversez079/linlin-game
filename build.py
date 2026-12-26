import re,base64,glob
h=open('index.html',encoding='utf-8').read()
h=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(m[1],'rb').read()).decode()+')',h)
h=re.sub(r'url\((img/[^)]+\.jpg)\)',lambda m:'url(data:image/jpeg;base64,'+base64.b64encode(open(m[1],'rb').read()).decode()+')',h)
h=re.sub(r'<script src="(.*?)"></script>',lambda m:'<script>\n'+open(m[1],encoding='utf-8').read().replace('</script','<\\/script')+'</script>',h)
# เพลงอยู่ท้ายไฟล์ เกมจะได้เริ่มก่อนโดยไม่ต้องรอ
h=h.replace('</body>',''.join('<script>'+open(f,encoding='utf-8').read().strip()+'</script>\n' for f in sorted(glob.glob('js/tunes/*.js')))+'</body>')
open('linlin-game.html','w',encoding='utf-8').write(h); print(len(h)//1024,'KB')
