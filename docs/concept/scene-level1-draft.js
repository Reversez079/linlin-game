const W=1600,H=900,cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setPixelRatio(1.5);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const env=(()=>{
  const s=new T.Scene(),
    c=canvas(16,256,
      x=>{const g=x.createLinearGradient(0,0,0,256);
        [[0,'#dfe9ff'],[.35,'#a9ccf4'],[.5,'#86b4e4'],[.55,'#c9b8a8'],[1,'#b09a90']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,16,256)});
  s.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.MeshBasicMaterial({map:c,side:T.BackSide})));
  const b=new T.Mesh(new T.SphereGeometry(2,16,8),new T.MeshBasicMaterial({color:new T.Color(5,4.8,4.4)}));b.position.set(-5,6,4);s.add(b);
  return new T.PMREMGenerator(R).fromScene(s,.03).texture})();
function light(s,sh){s.environment=env;s.add(new T.HemisphereLight('#ffffff','#ffc4b0',.95));const u=new T.DirectionalLight('#fff0d2',1.65);
  u.position.set(-7,12,9);u.castShadow=true;u.shadow.mapSize.set(4096,4096);
  Object.assign(u.shadow.camera,{left:-sh,right:sh,top:sh*.7,bottom:-sh*.6,near:1,far:60});u.shadow.bias=-.0005;u.shadow.normalBias=.03;u.shadow.radius=6;
  s.add(u);const b=new T.DirectionalLight('#9fd8ff',1);b.position.set(5,5,-8);s.add(b)}
const cam=new T.PerspectiveCamera(30,W/H,.1,300);cam.position.set(0,3.1,17.5);cam.lookAt(0,2.35,0);
// ── ฉากหลัง (ในเกมจริงจะอบเป็นภาพชั้น ๆ) ──
const bg=new T.Scene();light(bg,40);bg.fog=new T.Fog('#9ad4ff',30,120);
bg.background=canvas(8,512,
  c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#1c7df0');g.addColorStop(.4,'#4db4fb');g.addColorStop(.72,'#a8e2ff');
    g.addColorStop(1,'#e8f8ff');c.fillStyle=g;c.fillRect(0,0,8,512)});
rainbow(bg,9,-3,-48,17,4.2,.7);
castle(bg,19.5,9.4,-42,2.1);
for(const [x,y,z,s] of [[-26,13,-46,2.6],[-8,15.5,-50,2.1],[8,1.5,-46,3],[-20,-2,-40,3.6],[24,-1,-38,3.6],[4,-4,-34,3.4],[-9,-3.5,-32,3],[14,-4,-30,3],
  [-30,4,-48,3]])cloud(bg,x,y,z,s,11);
{const i=island(bg,-15.5,6.2,-27,4.2,2.6,5.2,{g:26,gs:1.8});house(i,-.4,.1,.2,1.35);tree(i,2.4,.1,-.3,1.2);tree(i,-2.9,.1,-.6,1);bush(i,1.4,.1,1.1,.6);
  fall(i,1.9,-.05,2.45,.45,6.5);for(let k=0;k<6;k++)flower(i,rr(-3,3),.1,rr(.8,2),1.6,['#ff8fc0','#fff'][k%2]);}
{const i=island(bg,-1.5,4.6,-36,4,2.4,5,{g:20,gs:1.8});cake(i,0,.05,0,1.75);tree(i,-2.9,.1,.2,1.1,['#ff9cc6','#ffb7d6','#ff84b6','#ffcfe2']);
  tree(i,2.9,.1,.2,1,['#ff9cc6','#ffb7d6','#ff84b6','#ffcfe2']);fall(i,-1.6,-.05,2.3,.4,6)}
{const i=island(bg,12.8,3.1,-25,3.8,2.3,4.6,{g:26,gs:1.8});
  for(const [x,y,s,c,r] of [[-1.2,.7,1,'#5fcfff',.2],[0,1.1,1.5,'#b98cff',-.05],[1.2,.75,1.1,'#ff9ae0',-.25],[2.1,.5,.7,'#5fcfff',-.4],
    [-2.1,.45,.65,'#b98cff',.4]])gem(i,x,y,0,s,c,r);
  bush(i,-2.7,.05,.6,.7);fall(i,.9,-.05,2.2,.42,6)}
for(const [x,y,z,w] of [[-24,1.5,-44,2.6],[6.5,10.5,-46,2],[25,3.5,-40,2.4],[4.5,.6,-40,2.6]]){const i=island(bg,x,y,z,w,w*.6,w*1.3,{g:14,gs:1.8});
  tree(i,-.5,.05,0,1.1);bush(i,.9,.05,.2,.8)}
for(const [x,y,z,s,r] of [[-5.5,8.6,-16,.55,.2],[3.6,9.3,-20,.6,-.2],[-12.8,3,-16,.5,-.2],[8.6,7.3,-18,.5,.25],
  [12.6,6.6,-14,.4,-.1]])gem(bg,x,y,z,s,'#5fd6ff',r);
// ── ชั้นเล่น ──
const fg=new T.Scene();light(fg,14);
{ // พื้นดินยาว ขอบหญ้าย้อย
 const x0=-13,x1=4.3,
   slab=(a,b)=>{const g=G(fg);const shp=[];const n=Math.round((b-a)*2);const top=new T.PlaneGeometry(b-a,4,n*2,12);top.rotateX(-PI/2);
     const p=top.attributes.position;
     for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.max(0,(z-1.5)/.7);p.setY(i,.05*N3(x*.8,1,z)*(Math.abs(z)<.8?.2:1)-e*e*.25)}
     top.computeVertexNormals();put(g,top,M('#69c545',.85),(a+b)/2,0,0);
  for(let x=a;x<b;x+=.62){rock(g,x+.3,-.25,1.35,.62,rr(3.4,4.2),.8,['#c39a78','#9a7590','#6b5c94'])}
  for(let x=a;x<b+.1;x+=.2)B(g,rr(.16,.25),M(['#5dbb40','#72cd49','#66c446'][Math.floor(rnd()*3)],.8),x,-.14-rnd()*.16,2.02,1.05,1.35,.7);
  if(b<5)for(let z=-2;z<2;z+=.22)B(g,rr(.16,.24),M('#66c446',.8),b,-.12-rnd()*.1,z,.7,1.25,1);
  const L=[];
  for(let i=0;i<(b-a)*330;i++){const x=rr(a,b),z=rr(-2.1,2.15);if(Math.abs(z+.05)<.75&&rnd()<.6)continue;
    L.push([x,z>1.5?-.05-(z-1.5)*.25:0,z,rr(.13,.27)*(z>1.2?.95:Math.abs(z)<.8?.6:1),rr(-.9,.9),rr(.1,.55),1.35])}
  for(let i=0;i<(b-a)*3;i++)tuft(L,rr(a,b),0,rnd()<.35?rr(1.4,2):rr(-2,-.9),rr(.3,.48));grass(g,L);
  for(let i=0;i<(b-a)*2.6;i++){const z=rnd()<.45?rr(1.2,2):rr(-2.1,-.9),x=rr(a,b);if(z>0&&[-6.6,-2.6,2.5,3.5].some(q=>Math.abs(q-x)<1))continue;
    flower(g,x,0,z,rr(.9,1.5),['#ffffff','#ff9ac6','#ffd34d','#c79bff'][Math.floor(rnd()*4)],rnd()<.7?'#ffc531':'#fff3c0')}};
 slab(x0,x1);slab(8.1,14);
 bush(fg,-9.6,0,-2.2,1.25);tree(fg,-7.4,-.05,-2.7,1.75);bush(fg,-5.7,0,-2.4,.9);bush(fg,2.9,0,-2.3,.95);tree(fg,10.6,-.05,-2.5,1.8);bush(fg,8.9,0,-2.2,.9);
 gem(fg,-1.7,.45,-2.1,.62,'#59d4ff',.15);gem(fg,-1.2,.3,-2,.42,'#8fe6ff',-.35);gem(fg,11.9,.45,1.4,.55,'#59d4ff',-.2);
 const p=island(fg,6.2,1.35,0,1.25,1,1.7,{g:120});flower(p,-.8,.08,.5,1.1,'#ff9ac6');flower(p,.7,.08,.6,1,'#fff');
 const q=island(fg,1.2,3.55,0,1.35,1,1.6,{g:120});flower(q,-.9,.08,.4,1,'#fff');flower(q,.95,.08,.45,1.1,'#ffd34d');
 for(const [x,y] of [[-.3,4.55],[.7,4.8],[1.7,4.8],[2.7,4.55],[5.4,2.6],[6.2,2.85],[7,2.6]])star(fg,.27,M('#ffc21f',.25,{glow:.18}),x,y,0,0,.35,0);
 shroom(fg,2.3,.05,.3,1.3,'open',-.35);shroom(fg,3.6,.05,-.3,.95,'joy',-.3);shroom(fg,-6.6,.05,0,1.1,'joy',.4);bee(fg,4.1,3.1,.1,.78,-.75);
 king(fg,9.9,1.3,.1,1.35,-.45);seedling(fg,-4.6,3.6,-.6,.85);
 const g=makeLinRig2();g.fc.force='happy';g.root.position.set(-2.6,.04,.5);g.spin.rotation.y=.95;for(let i=0;i<60;i++)g.pose(.98+i*.0005,'run',0,.4,.016);
 fg.add(g.root);
}
const o=document.getElementById('o'),x=o.getContext('2d');o.width=W*1.5;o.height=H*1.5;o.style.width=W+'px';
R.render(bg,cam);x.filter='blur(1.8px)';x.drawImage(cv,0,0);x.filter='none';const cb=R.info.render.calls;R.setClearColor(0,0);R.render(fg,cam);
x.drawImage(cv,0,0);console.log('CALLS bg',cb,'fg',R.info.render.calls,R.info.render.triangles);window.OK=1;
