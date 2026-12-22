const T=require('three'),$=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp;
const R=new T.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(65,innerWidth/innerHeight,.3,2000);
onresize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
const hemi=new T.HemisphereLight(0x8899ff,0x221a22,1),sun=new T.DirectionalLight(0xffffff,1);sun.position.set(-200,120,80);S.add(hemi,sun);
const mat=(c,e=0,o={})=>new T.MeshStandardMaterial({color:c,emissive:e,...o});
const box=(w,h,d,m,x,y,z,p=S)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function sign(text,bg,w,h,x,y,z,ry=0){const m=new T.MeshBasicMaterial({side:T.DoubleSide,map:tex(512,128,g=>{g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle='#fff';g.font='bold 60px "Yu Gothic",Meiryo';g.textAlign='center';g.fillText(text,256,85,490)})});const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;S.add(o)}

// ---- roads ----
const roads=[],grid=new Map(),C=32,road=mat(0x25262b,0,{roughness:.9,side:T.DoubleSide}),white=new T.MeshBasicMaterial({color:0xbbbbbb}),rail=mat(0x999999,0,{side:T.DoubleSide}),rock=mat(0x26301f,0,{side:T.DoubleSide});
function ribbon(p,o1,y1,o2,y2,m){const v=[],ix=[];p.forEach((a,i)=>{v.push(a.x+a.nx*o1,a.y+y1,a.z+a.nz*o1,a.x+a.nx*o2,a.y+y2,a.z+a.nz*o2);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();S.add(new T.Mesh(g,m))}
function addRoad(pts,w,type,closed){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n=Math.ceil(c.getLength()/4);
const p=c.getSpacedPoints(n).map((q,i)=>{const t=c.getTangentAt(i/n),l=Math.hypot(t.x,t.z);return{x:q.x,y:q.y,z:q.z,nx:-t.z/l,nz:t.x/l,tx:t.x/l,tz:t.z/l}});
roads.push({p,w,type,closed});
for(let i=0;i<n;i++){const s={a:p[i],b:p[i+1],w};for(let X=Math.floor((Math.min(s.a.x,s.b.x)-w-4)/C);X<=Math.floor((Math.max(s.a.x,s.b.x)+w+4)/C);X++)for(let Z=Math.floor((Math.min(s.a.z,s.b.z)-w-4)/C);Z<=Math.floor((Math.max(s.a.z,s.b.z)+w+4)/C);Z++){const k=X+','+Z;(grid.get(k)||grid.set(k,[]).get(k)).push(s)}}}
const G=[-120,0,120];for(const a of G){addRoad([[-120,0,a],[0,0,a],[120,0,a]],9,'city');addRoad([[a,0,-120],[a,0,0],[a,0,120]],9,'city')}
addRoad([[120,0,0],[170,1,0],[250,10,0],[312,12,0]],8,'ramp');
addRoad([[312,12,0],[320,12,300],[200,12,520],[-300,12,520],[-500,12,300],[-500,12,-300],[-300,12,-520],[200,12,-520],[320,12,-300]],13,'hw',true);
addRoad([[-120,0,0],[-180,2,0],[-240,8,-60],[-175,14,-135],[-260,20,-205],[-380,30,-170],[-300,36,-90],[-420,44,-30],[-440,50,80],[-330,44,90],[-400,36,175],[-300,28,225],[-235,20,130],[-185,10,200],[-120,0,120]],7,'touge');
function near(x,z,y){let best=null;for(const s of grid.get(Math.floor(x/C)+','+Math.floor(z/C))||[]){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,t=clamp(((x-s.a.x)*dx+(z-s.a.z)*dz)/(dx*dx+dz*dz),0,1),qx=s.a.x+dx*t,qz=s.a.z+dz*t,qy=s.a.y+(s.b.y-s.a.y)*t,d=Math.hypot(x-qx,z-qz),e=d-s.w+1.2;if(Math.abs(qy-y)<5&&(!best||e<best.e))best={e,d,qx,qz,y:qy}}return best}
// a rail point is drawn only where no other road passes
for(const r of roads){ribbon(r.p,-r.w,.02,r.w,.02,road);ribbon(r.p,-.15,.05,.15,.05,white);
for(const s of[-1,1]){let run=[];for(const a of r.p){const o=s*(r.w+.3),n=near(a.x+a.nx*o,a.z+a.nz*o,a.y);if(n&&n.e>1){run.push(a)}else{if(run.length>1)ribbon(run,o,0,o,1,rail);run=[]}}if(run.length>1)ribbon(run,s*(r.w+.3),0,s*(r.w+.3),1,rail);
if(r.type=='touge')ribbon(r.p,s*(r.w+.3),0,s*(r.w+9),-60,rock);ribbon(r.p,s*(r.w-.5),.06,s*(r.w-.3),.06,white)}
if(r.type=='hw')r.p.forEach((a,i)=>{if(i%10==0)box(3,12,3,rail,a.x,5.8,a.z);
if(a.z>505&&Math.abs(a.x+50)<150){if(i%3==0){for(const s of[-14,14])box(.5,7,13,mat(0x333844),a.x,a.y+3.5,a.z+s);box(12,.5,29,mat(0x222630),a.x,a.y+7.3,a.z);box(5,.2,.6,mat(0,0xffaa33,{emissiveIntensity:3}),a.x,a.y+7,a.z)}}
else if(i%55==0){sign(['湾岸線 横浜 ↑','首都高 C1 新宿','出口 渋谷 500m'][i/55%3],'#0a6b3c',20,5,a.x,a.y+8,a.z,Math.atan2(a.tx,a.tz)+Math.PI);for(const s of[-1,1])box(.5,9,.5,rail,a.x+a.nx*s*13.5,a.y+4.5,a.z+a.nz*s*13.5)}})}
const ground=new T.Mesh(new T.PlaneGeometry(2400,2400),mat(0x141a14));ground.rotation.x=-Math.PI/2;ground.position.y=-.15;S.add(ground);
// ---- scenery ----
const win=tex(64,128,g=>{g.fillStyle='#000';g.fillRect(0,0,64,128);for(let y=4;y<128;y+=10)for(let x=4;x<64;x+=12)if(Math.random()<.45){g.fillStyle=Math.random()<.7?'#ffdc9a':'#9ad8ff';g.fillRect(x,y,7,5)}});
const bm=mat(0x1b1e2b,0xffffff,{emissiveMap:win});
const neon=['ラーメン','カラオケ','薬局 24h','ゲームセンター','寿司','渋谷 SHIBUYA'],nc=['#d6246e','#1565c0','#c62828','#6a1b9a'];
let k=0;for(const x of[-60,60])for(const z of[-60,60])for(const dx of[-25,25])for(const dz of[-25,25]){const h=18+Math.random()*40;box(34,h,34,bm,x+dx,h/2,z+dz);sign(neon[k%6],nc[k%4],18,4.5,x+dx,9,z+dz-Math.sign(dz)*-17.3*(dz>0?-1:1));k++}
for(const x of G)for(let z=-90;z<=90;z+=30){if(!z)continue;box(.3,7,.3,rail,x+10.5,3.5,z);box(1.6,.3,.6,mat(0,0xfff0cc,{emissiveIntensity:2}),x+9.8,7,z);
if(z%60)box(1.2,2,.8,mat(0x1144aa,0x3377cc),x-11,1,z);else box(.8,1.1,.8,mat(0xaa1100,0xff3311),x-10.6,2.6,z)}
const lamps=[0,1].map(()=>mat(0x111111,0));
for(const x of G)for(const z of G){for(let i=-7;i<=7;i+=2)for(const s of[-12,12]){box(1,.02,3,white,x+i,.07,z+s);box(3,.02,1,white,x+s,.07,z+i)}
for(const s of[-10,10]){box(.3,6,.3,rail,x+s,3,z+s);box(.8,.8,.8,lamps[0],x+s,6,z+s);box(.8,.8,.8,lamps[1],x+s,5,z+s)}}
function scatter(geo,color,n,off,sc){const m=new T.InstancedMesh(geo,mat(color),n),o=new T.Object3D(),p=roads.at(-1).p;let c=0;for(let i=0;i<n*3&&c<n;i++){const a=p[Math.random()*p.length|0],s=(Math.random()<.5?-1:1)*(off+Math.random()*sc),x=a.x+a.nx*s,z=a.z+a.nz*s,q=near(x,z,a.y);if(q&&q.e<3||Math.abs(x)<135&&Math.abs(z)<135)continue;o.position.set(x,a.y-Math.abs(s)*.5+4,z);o.updateMatrix();m.setMatrixAt(c++,o.matrix)}m.count=c;S.add(m)}
scatter(new T.ConeGeometry(2.6,10,7),0x14361f,700,11,14);scatter(new T.IcosahedronGeometry(2.6,1),0xffa8c8,160,10,4);
// ---- cars ----
const tire=mat(0x0c0c0c),glass=mat(0x08101a,0,{metalness:.9,roughness:.1});
const lightF=mat(0xffffff,0xfff4dd,{emissiveIntensity:2}),lightR=mat(0x550000,0xff0000);
function makeCar(color,type){const g=new T.Group(),body=new T.Group(),paint=mat(color,0,{metalness:.6,roughness:.25});g.add(body);
const L=type==2?3.9:4.5,truck=type==3;box(1.85,.55,L,paint,0,.65,0,body);box(1.65,.55,truck?1.3:type==2?2.3:1.9,glass,0,1.18,truck?1.4:type==2?-.55:-.3,body);box(1.6,.08,truck?1.2:1.4,paint,0,1.49,truck?1.4:-.4,body);
if(truck)box(1.85,1.5,2.8,mat(0xdddddd),0,1.6,-.8,body);else if(type<2){box(1.8,.07,.35,paint,0,1.2,-L/2+.15,body);for(const x of[-.6,.6])box(.08,.3,.15,paint,x,1,-L/2+.15,body)}
for(const x of[-.6,.6]){box(.4,.15,.05,lightF,x,.72,L/2,body);box(.4,.15,.05,lightR,x,.75,-L/2,body)}
const wheels=[],disc=mat(0x777777,0xff4400,{emissiveIntensity:0});
for(const z of[L*.31,-L*.31])for(const x of[-.92,.92]){const w=new T.Group(),s=new T.Group();w.position.set(x,.38,z);g.add(w);w.add(s);for(const[r,h,m]of[[.38,.3,tire],[.22,.32,disc]]){const c=new T.Mesh(new T.CylinderGeometry(r,r,h,16),m);c.rotation.z=Math.PI/2;s.add(c)}box(.34,.06,.4,rail,0,0,0,s);wheels.push({w,s,front:z>0})}
g.userData={body,paint,wheels,disc};S.add(g);return g}
const CARS=[{n:'كوبيه دريفت (Kaze S)',p:11,gf:1.15,gr:1.02,top:68,awd:0,a:0},{n:'AWD توين تيربو (Raijin GT)',p:15,gf:1.4,gr:1.45,top:86,awd:1,a:1},{n:'هاتشباك التوغي (Hachi)',p:9.5,gf:1.35,gr:1.2,top:57,awd:0,a:2}];
let sel=0,car,spec,glow,playing=false,mode=0,wx=0,auto=true;
function build(){if(car)S.remove(car);spec=CARS[sel];car=makeCar($('col').value,spec.a);glow=new T.PointLight(0xff00cc,$('glow').checked?30:0,8);glow.position.y=.25;car.add(glow);
[...$('cars').children].forEach((b,i)=>b.className=i==sel?'on':'')}
CARS.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.n;b.onclick=()=>{sel=i;build()};$('cars').append(b)});$('col').oninput=$('glow').onchange=build;build();
const beam=new T.SpotLight(0xfff2dd,600,120,.5,.6,1.5);S.add(beam,beam.target);let high=1;
// ---- weather ----
const rainGeo=new T.BufferGeometry(),rp=[];for(let i=0;i<2500;i++){const x=Math.random()*80-40,y=Math.random()*30,z=Math.random()*80-40;rp.push(x,y,z,x,y-.7,z)}rainGeo.setAttribute('position',new T.Float32BufferAttribute(rp,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0x8899bb,transparent:true,opacity:.5}));S.add(rain);
const pm=new T.PMREMGenerator(R),es=new T.Scene();es.background=new T.Color(0x151a30);[0xff2e88,0x22ccff,0xffaa33,0xffffff].forEach((c,i)=>box(3,6,3,new T.MeshBasicMaterial({color:c}),Math.cos(i*1.6)*12,4,Math.sin(i*1.6)*12,es));S.environment=pm.fromScene(es).texture;
function weather(){const[sky,h,s,sc]=[[0x070a18,1,.5,0x8899ff],[0x10151f,.9,.3,0x778899],[0xff9a5c,1.6,2.8,0xffb070]][wx];S.background=new T.Color(sky);S.fog=new T.Fog(sky,80,wx==1?420:800);hemi.intensity=h;sun.intensity=s;sun.color.set(sc);rain.visible=wx==1;road.roughness=wx==1?.12:.85;road.metalness=wx==1?.7:0}weather();
// ---- audio ----
let A,osc,filt,eg,sq,noise;
function initAudio(){if(A)return A.resume();A=new AudioContext();const out=A.createDynamicsCompressor();out.connect(A.destination);eg=A.createGain();eg.gain.value=0;filt=A.createBiquadFilter();const sh=A.createWaveShaper();sh.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*3));sh.connect(filt).connect(eg).connect(out);
osc=['sawtooth','square','sawtooth'].map(t=>{const o=A.createOscillator(),g=A.createGain();o.type=t;g.gain.value=.35;o.connect(g).connect(sh);o.start();return o});
noise=A.createBuffer(1,A.sampleRate,A.sampleRate);noise.getChannelData(0).forEach((_,i,d)=>d[i]=Math.random()*2-1);
const n=A.createBufferSource(),f=A.createBiquadFilter();n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=1100;f.Q.value=9;sq=A.createGain();sq.gain.value=0;n.connect(f).connect(sq).connect(out);n.start()}
function burst(freq,dur,vol){const n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+dur);n.connect(f).connect(g).connect(A.destination);n.start(0,Math.random()*.5,dur)}
// ---- effects ----
const puff=tex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff8');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)});
const smoke=Array.from({length:120},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:0}));S.add(s);return s});let si=0;
const SK=3000,sg=new T.BufferGeometry(),sa=new T.BufferAttribute(new Float32Array(SK*18),3);sg.setAttribute('position',sa);const skid=new T.Mesh(sg,new T.MeshBasicMaterial({color:0x050505,transparent:true,opacity:.7,side:T.DoubleSide}));skid.frustumCulled=false;S.add(skid);let ki=0,last=[];
const flame=new T.Mesh(new T.ConeGeometry(.14,.8,8),new T.MeshBasicMaterial({color:0xff8822}));flame.rotation.x=-Math.PI/2;let flameT=0;
// ---- traffic ----
const traffic=[];const hw=roads.find(r=>r.type=='hw');
for(let i=0;i<14;i++){const c=makeCar([0xeeeeee,0x3366aa,0x888888,0xddaa22][i%4],[1,2,3][i%3]);traffic.push({c,s:i*hw.p.length/14,lane:i%2?4:8,v:20+i%3*3})}
for(let i=0;i<8;i++){const c=makeCar([0xffffff,0x227755,0xaa3333][i%3],i%2?2:1);traffic.push({c,city:true,axis:i%2,line:G[i%3],dir:i%4<2?1:-1,s:-100+i*29,v:10})}
function moveTraffic(t,dt){const ph=t%20,green=[ph<8,ph>=10&&ph<18];lamps[0].emissive.set(green[0]?0x00ff55:0xff0000);lamps[1].emissive.set(green[1]?0x00ff55:0xff0000);
for(const o of traffic){const px=o.c.position.x,pz=o.c.position.z,fx=Math.sin(o.c.rotation.y),fz=Math.cos(o.c.rotation.y),ahead=(x,z)=>{const d=(x-px)*fx+(z-pz)*fz;return d>0&&d<12&&Math.abs((x-px)*fz-(z-pz)*fx)<2.2};let go=!(Math.abs(car.position.y-o.c.position.y)<3&&ahead(car.position.x,car.position.z));
if(o.city){if(!green[o.axis])for(const g of G){const d=(g-o.s)*o.dir;if(d>13&&d<17)go=false}if(go)o.s+=o.v*o.dir*dt;if(Math.abs(o.s)>120){o.dir*=-1;o.s=clamp(o.s,-120,120)}const l=-o.dir*4.5;
o.axis?o.c.position.set(o.line-l,0,o.s):o.c.position.set(o.s,0,o.line+l);o.c.rotation.y=o.axis?(o.dir>0?0:Math.PI):o.dir*Math.PI/2}
else{if(go)o.s=(o.s+o.v*dt/4)%(hw.p.length-1);const i=o.s|0,a=hw.p[i],b=hw.p[i+1],f=o.s-i;o.c.position.set(a.x+(b.x-a.x)*f+a.nx*o.lane,a.y,a.z+(b.z-a.z)*f+a.nz*o.lane);o.c.rotation.y=Math.atan2(a.tx,a.tz)}}}
// ---- input ----
const K={},P={};let pad={};
function press(c){if(c=='KeyC')mode=(mode+1)%3;if(c=='KeyV'){wx=(wx+1)%3;weather()}if(c=='KeyR')reset();if(c=='KeyH')high=(high+1)%3;if(c=='KeyT')auto=!auto;
if(!auto&&/Shift/.test(c))shift(1);if(!auto&&/Control/.test(c))shift(-1);if(c=='Escape'){playing=false;$('menu').style.display='';$('hud').style.display='none';if(A)A.suspend()}if(c=='Enter'&&!playing)start()}
onkeydown=e=>{e.preventDefault();K[e.code]=true;if(!e.repeat)press(e.code)};onkeyup=e=>K[e.code]=false;onblur=()=>{for(const c in K)K[c]=false};
document.querySelectorAll('#q button').forEach(b=>b.onclick=()=>{press(b.dataset.k);b.blur()});
function pollPad(){const g=[...navigator.getGamepads()].find(x=>x);pad={};if(!g)return;const b=i=>g.buttons[i].value,x=g.axes[0];pad={x:Math.abs(x)>.12?x:0,gas:b(7),brake:b(6),hand:b(0)>.5};
g.buttons.forEach((q,i)=>{if(q.pressed&&!P[i]){if(playing){const m={3:'KeyC',8:'KeyV',2:'KeyR',1:'KeyH',5:'ShiftLeft',4:'ControlLeft',9:'Escape',11:'KeyT'}[i];if(m)press(m)}else{if(i==0)start();if(i==14||i==15){sel=(sel+(i==15?1:2))%3;build()}if(i==3){const c=['#e8203a','#1466ff','#f5f5f5','#111111','#ffcc00','#7b2cff'];$('col').value=c[(c.indexOf($('col').value)+1)%6];build()}if(i==2){$('glow').checked=!$('glow').checked;build()}}}P[i]=q.pressed})}
// ---- physics ----
let x,y,z,h,vx,vy,w,gear,rpm=900,steer=0,score=0,combo=1,chain=0,gas0=0,roll=0,pitch=0,rv=0,pv=0;
function reset(){const n=roads.flatMap(r=>r.p).reduce((a,b)=>Math.hypot(b.x-x,b.z-z)+Math.abs(b.y-y)*3<Math.hypot(a.x-x,a.z-z)+Math.abs(a.y-y)*3?b:a);x=n.x;z=n.z;y=n.y;h=Math.atan2(n.tx,n.tz);vx=vy=w=0;gear=1;last=[]}
function start(){auto=$('auto').checked;initAudio();build();car.add(flame);flame.position.set(.5,.45,-2.5);x=20;y=0;z=0;reset();h=Math.PI/2;playing=true;$('menu').style.display='none';$('hud').style.display='block';document.activeElement.blur()}
function shift(d){const n=clamp(gear+d,0,6);if(n!=gear&&A)burst(2500,.15,.1);gear=n}
function step(dt){const up=Math.max(K.KeyW||K.ArrowUp?1:0,pad.gas||0),dn=Math.max(K.KeyS||K.ArrowDown?1:0,pad.brake||0),hb=K.Space||pad.hand;
let gas=up,brake=dn;if(auto){if(dn&&vx<1)gear=0;if(up&&gear==0&&vx>-1)gear=1;if(gear==0){gas=dn;brake=up}}
const input=(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)-(pad.x||0),sp=Math.hypot(vx,vy),slip=sp>5?Math.atan2(vy,Math.abs(vx)):0;
const target=clamp(input*(.6/(1+sp/35))+(vx>5?slip*.7:0),-.65,.65);steer+=(target-steer)*Math.min(1,dt*9);
const gmax=spec.top*(.2+[0,0,.17,.33,.5,.65,.8][gear]);rpm+=((clamp(Math.abs(vx)/(gear?gmax:15),0,1)*7200+(hb?gas*3000:0)+900)-rpm)*Math.min(1,dt*10);
if(auto&&gear>0){if(rpm>7400&&gear<6)shift(1);else if(gear>1&&Math.abs(vx)<spec.top*(.2+[0,0,0,.17,.33,.5,.65][gear])*.7)shift(-1)}
let drive=gas*spec.p*(gear?1.35-gear*.1:-.6)*(rpm>8000?0:1);if(vx>spec.top||(gear&&Math.abs(vx)>gmax))drive=0;
const mu=wx==1?.75:1,ax0=drive-(Math.abs(vx)>.3?Math.sign(vx)*(brake*18+.4+vx*vx*.0012):0),tr=clamp(ax0*.012,-.18,.18);
const gf=spec.gf*mu*9.8*(1-tr),gr=spec.gr*mu*9.8*(1+tr)*(hb?.35:1)*(1-(spec.awd?.08:.32)*gas*clamp(Math.abs(input)+Math.abs(slip)*2,0,1));
const d=Math.max(Math.abs(vx),4),ff=-clamp(Math.atan2(vy+1.3*w,d)-steer*Math.sign(vx||1),-.2,.2)*5*gf*.5,fr=-clamp(Math.atan2(vy-1.3*w,d),-.2,.2)*5*gr*.5;
const ax=ax0-(hb?Math.sign(vx)*3:0)-ff*Math.sin(steer)*.4,ay=ff+fr;
vx+=(ax+vy*w)*dt;vy+=(ay-vx*w)*dt;w+=(ff-fr)*1.3/2*dt;w*=1-dt*.8;
if(sp<4){const b=Math.min(1,dt*8);vy*=1-b;w+=(vx*Math.tan(steer)/2.6-w)*b;if(!gas&&Math.abs(vx)<.5)vx=0}
h+=w*dt;const s=Math.sin(h),c=Math.cos(h);let wxv=s*vx+c*vy,wzv=c*vx-s*vy;x+=wxv*dt;z+=wzv*dt;
const n=near(x,z,y);if(!n){reset();return}if(n.e>0){const nx=(x-n.qx)/n.d,nz=(z-n.qz)/n.d;x-=nx*n.e;z-=nz*n.e;const out=wxv*nx+wzv*nz;if(out>0){wxv-=nx*out*1.3;wzv-=nz*out*1.3;vx=(wxv*s+wzv*c)*.97;vy=wxv*c-wzv*s;w*=.6;if(out>4){burst(150,.3,Math.min(1,out/20));chain=0;combo=1}}}
const dy=n.y-y;y=n.y;
for(const o of traffic){const q=o.c.position,dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz);if(l<2.8&&l>0&&Math.abs(y-q.y)<3){x+=dx/l*(2.8-l);z+=dz/l*(2.8-l);vx*=.9;chain=0;combo=1}}
// score
const drifting=Math.abs(slip)>.2&&sp>8&&vx>0;if(drifting){chain+=dt;combo=Math.min(8,1+(chain/2|0));score+=Math.abs(slip)*sp*combo*dt*10}else{chain=Math.max(0,chain-dt*2);if(!chain)combo=1}
// visuals
const u=car.userData;car.position.set(x,y,z);car.rotation.set(-Math.atan2(dy,Math.max(sp*dt,.3))*Math.sign(vx),h,0,'YXZ');
rv+=((clamp(-ay*.006,-.09,.09)-roll)*90-rv*10)*dt;roll+=rv*dt;pv+=((clamp(-ax*.005,-.07,.07)-pitch)*90-pv*10)*dt;pitch+=pv*dt;u.body.rotation.set(pitch,0,roll);
u.wheels.forEach(q=>{q.s.rotation.x+=vx/.38*dt;if(q.front)q.w.rotation.y=steer});u.disc.emissiveIntensity=brake&&sp>15?Math.min(3,u.disc.emissiveIntensity+dt*3):u.disc.emissiveIntensity*(1-dt);
const sliding=sp>5&&(Math.abs(slip)>.18||hb);
[-.92,.92].forEach((side,i)=>{const px=x-s*1.4+c*side,pz=z-c*1.4-s*side;if(!sliding){last[i]=null;return}const l=last[i];if(l){const ox=c*.15,oz=-s*.15,a=[l[0]-ox,l[1],l[2]-oz],b=[l[0]+ox,l[1],l[2]+oz],e=[px-ox,y+.09,pz-oz],f=[px+ox,y+.09,pz+oz];sa.array.set([a,b,e,b,f,e].flat(),ki*18);ki=(ki+1)%SK;sa.needsUpdate=true}last[i]=[px,y+.09,pz];
const m=smoke[si++%120];m.position.set(px,y+.4,pz);m.scale.setScalar(1);m.material.opacity=.7});
// audio
const t=A.currentTime,f=rpm/60*(spec.a==1?3:2);osc.forEach((o,i)=>o.frequency.setTargetAtTime(f*[1,.5,1.01][i],t,.03));filt.frequency.setTargetAtTime(300+rpm*.25+gas*1800,t,.05);eg.gain.setTargetAtTime(.07+gas*.11,t,.05);sq.gain.setTargetAtTime(sliding?Math.min(.3,Math.abs(slip)*.5):0,t,.05);
if(gas0>.5&&gas<.2&&rpm>4500){if(spec.a<2)burst(4000,.45,.3);flameT=.35}gas0=gas;
if(flameT>0){flameT-=dt;flame.visible=Math.random()<.5;if(Math.random()<dt*14)burst(300,.07,.6)}else flame.visible=false;
$('v').textContent=Math.round(sp*3.6);$('g').textContent=(gear||'R')+(auto?' AT':' MT');$('rpm').style.width=rpm/80+'%';$('rpm').style.background=rpm>6800?'#f23':'#2cf';$('sc').textContent=score?`DRIFT ${score|0} ×${combo}`:''}
const mc=$('map').getContext('2d');
function minimap(){mc.clearRect(0,0,220,220);mc.save();mc.translate(110,110);mc.rotate(h-Math.PI);mc.scale(.45,.45);mc.translate(-x,-z);for(const r of roads){mc.strokeStyle=r.type=='touge'?'#ff8fb8':r.type=='city'?'#aab':'#3cf';mc.lineWidth=r.w;mc.beginPath();r.p.forEach(p=>mc.lineTo(p.x,p.z));mc.stroke()}mc.fillStyle='#fd3';for(const o of traffic)mc.fillRect(o.c.position.x-4,o.c.position.z-4,8,8);mc.restore();mc.fillStyle='#f36';mc.beginPath();mc.moveTo(110,100);mc.lineTo(117,118);mc.lineTo(103,118);mc.fill()}
// ---- loop ----
$('go').onclick=start;build();x=20;y=z=0;car.position.set(x,0,0);h=Math.PI/2;
const clock=new T.Clock();let time=0;
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);time+=dt;pollPad();
if(playing){for(let i=0;i<3;i++)step(dt/3);moveTraffic(time,dt);minimap();
const s=Math.sin(h),c=Math.cos(h);if(mode==1){cam.position.set(x+s*.4,y+1.55,z+c*.4);cam.lookAt(x+s*20,y+1.2,z+c*20)}else{const vh=Math.hypot(vx,vy)>4&&vx>0?h+Math.atan2(vy,vx):h,a=mode==2?vh+1.1:vh,D=mode==2?9:7.5;cam.position.lerp(V(x-Math.sin(a)*D,y+(mode==2?1.6:3),z-Math.cos(a)*D),1-Math.exp(-dt*(mode==2?3:7)));cam.lookAt(x,y+1,z)}
beam.intensity=[0,600,1800][high];beam.position.set(x+s*2,y+1,z+c*2);beam.target.position.set(x+s*30,y,z+c*30)}
else{car.position.set(20,0,0);car.rotation.set(0,time*.4,0);cam.position.set(26,2.8,6);cam.lookAt(20,0,0)}
for(const m of smoke)if(m.material.opacity>0){m.material.opacity-=dt*.6;m.scale.addScalar(dt*3);m.position.y+=dt}
if(rain.visible){rain.position.set(cam.position.x,cam.position.y-12-(time*25%10)+5,cam.position.z)}
R.render(S,cam)});
