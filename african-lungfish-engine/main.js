// Video 218 African Lungfish Mud Cocoon — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, lungfish zaitun berbintik sirip benang + kepompong mukus + lumpur retak ref Wikimedia grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q=new URLSearchParams(location.search);
const WW=+(Q.get('w')||540),HH=+(Q.get('h')||960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const lerp=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z),vl=(a,b,k)=>a.clone().lerp(b,k);
{const f=new FontFace('Anton','url(./film/Anton.ttf)');await f.load();document.fonts.add(f);}
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'),LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06);if(i<0)i=FL.length-1;FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+0.25;
const SPEAKER=["zara", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara", "narr", "theo", "zara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#b8c8c4');
scene.fog=new THREE.Fog('#d8c8a4',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.62;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
post.bloomPass.threshold=0.8;post.bloomPass.strength=0.45;
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={calm:g=>{lidEyes(g);mFrownS(g)},talk:g=>{ringEyes(g);brows(g,0.05,-150);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{ringEyes(g);brows(g,-0.2,-150);mSmile(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17120e',flatCloth:true,noodle:true,mitten:true};
// inga=pahlawan engineer oranye hi-vis+cap, theo=peragu kapten navy+beret
const zara=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const theo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[zara,theo,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.55,24),new THREE.MeshBasicMaterial({color:'#0c1412',transparent:true,opacity:0.34,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=199;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// beton pucat berpanel (ref menara/piers), baja truss gelap, air kanal gelap, rumput floodplain
const texConcrete=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9c4b8';g.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){g.fillStyle=['#b8b2a4','#d8d2c4','#a8a294'][i%3];g.globalAlpha=0.4;g.fillRect(rnd()*w,rnd()*h,20+rnd()*60,8+rnd()*24)}
 g.globalAlpha=0.65;g.strokeStyle='#8a8478';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke();g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}g.globalAlpha=1},2,2);
const texGrass=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a8a3e';g.fillRect(0,0,w,h);
 for(let i=0;i<1400;i++){g.fillStyle=['#6aa04a','#4a7a34','#7ab058','#8a9a4a'][i%4];g.globalAlpha=0.55;g.fillRect(rnd()*w,rnd()*h,3,9+rnd()*14)}g.globalAlpha=1},8,8);
const texWater=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#23444e';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#2e5a66','#1a343e','#7ab8c4','#cfe8dd'][i%4];g.globalAlpha=i%4>=2?0.5:0.4;g.fillRect(rnd()*w,rnd()*h,i%4>=2?4:18,2)}g.globalAlpha=1},6,6);
const texPave=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b0aa9c';g.fillRect(0,0,w,h);
 g.strokeStyle='#8a8474';g.lineWidth=3;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke();g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,h);g.stroke()}},4,4);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={concrete:mat('#ffffff',0.92,0,texConcrete),conc2:mat('#a8a294',0.95),steel:mat('#3a4248',0.5,0.65),steel2:mat('#565e64',0.45,0.7),
 pale:mat('#d8d2c2',0.7,0.15),water:mat('#ffffff',0.2,0.08,texWater),grass:mat('#ffffff',1,0,texGrass),pave:mat('#ffffff',0.95,0,texPave),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),brass:mat('#b08a3a',0.35,0.8),glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.3,roughness:0.1}),
 hull:mat('#8e1b22',0.55,0.3),hull2:mat('#1c3a5e',0.55,0.3),white:mat('#f2eee2',0.6),dark:mat('#22262a',0.8),
 green:mat('#2e7a3e',0.95),green2:mat('#4a9a4e',0.95),trunk:mat('#5a3a22',0.95),red:mat('#d93a2b',0.7),yellow:mat('#f2cf2c',0.7)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5e94b8');gr.addColorStop(0.55,'#c4d4c8');gr.addColorStop(1,'#ecd2a0');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<7;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.6+rnd()*1.8,mat('#ffffff',1),k*1.7-3.4,rnd()*0.7,rnd()*1.2,cl);s.scale.y=0.45;s.castShadow=false}}}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#144a6a';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const flags=[];
function tree(parent,x,z,s=1,y=0){const tr=new THREE.Group();tr.position.set(x,y,z);tr.scale.setScalar(s);parent.add(tr);
 cyl(0.09,0.14,1.5,M.trunk,0,0.75,0,tr,8);
 for(let q=0;q<5;q++){const c1=sph(0.5+rnd()*0.35,q%2?M.green:M.green2,(rnd()-0.5)*1.0,1.8+q*0.34,(rnd()-0.5)*0.8,tr);c1.scale.y=1.12}
 return tr}
function railing(parent,x0,x1,y,z){const len=x1-x0;for(const dy of[0,0.42]){const r=cyl(0.03,0.03,len,M.steel2,(x0+x1)/2,y+dy,z,parent,8);r.rotation.z=Math.PI/2}
 for(let x=x0;x<=x1+0.01;x+=1.1)cyl(0.025,0.025,0.85,M.steel,x,y-0.0,z,parent,6)}





// ===== Video 218 sets ref ref-photos/: lungfish memanjang zaitun berbintik, sirip dorsal menyatu, sirip benang, kepompong mukus kertas + tabung napas, lumpur retak poligonal =====
const texFish=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#85805c';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#4c4630','#8a845e','#3a3626','#9a9470'][i%4];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*9,2+rnd()*5,rnd()*3,0,7);g.fill()}
 g.globalAlpha=0.35;g.strokeStyle='#a8a37e';for(let y=0;y<h;y+=26){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+8);g.stroke()}g.globalAlpha=1},3,1);
const texMud=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b08c5e';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#c2a06e','#96754a','#d0b282','#7e623e'][i%4];g.globalAlpha=0.7;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*12,2+rnd()*6,rnd()*3,0,7);g.fill()}
 g.globalAlpha=1;g.strokeStyle='#5e4630';g.lineWidth=5;
 for(let i=0;i<26;i++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);
  for(let k=0;k<5;k++){x+=(rnd()-0.5)*150;y+=(rnd()-0.5)*150;g.lineTo(x,y)}g.stroke()}},9,9);
const texCocoon=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a8845c';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#96754a','#bfa06e','#7e623e','#cbb282'][i%4];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*36,5+rnd()*14,rnd()*3,0,7);g.fill()}
 g.globalAlpha=0.5;g.strokeStyle='#6e5234';for(let i=0;i<40;i++){g.beginPath();g.moveTo(rnd()*w,0);g.lineTo(rnd()*w,h);g.stroke()}g.globalAlpha=1},2,2);
const texPanel=canvasTex(512,384,(g,w,h)=>{g.fillStyle='#c8a878';g.fillRect(0,0,w,h);
 g.fillStyle='#a8845c';g.fillRect(0,60,w,60);g.fillStyle='#8a6a44';g.fillRect(0,120,w,h-120);
 g.strokeStyle='#5e4630';g.lineWidth=6;for(let i=0;i<14;i++){g.beginPath();g.moveTo(rnd()*w,0);g.lineTo(rnd()*w,58);g.stroke()}
 g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(256,245,150,105,0,0,7);g.fill();
 g.strokeStyle='#6e5234';g.lineWidth=10;g.stroke();
 g.strokeStyle='#4c4630';g.lineWidth=34;g.beginPath();g.arc(256,245,82,0.4,5.6);g.stroke();
 g.fillStyle='#e8dcc0';g.fillRect(238,30,36,125);g.strokeStyle='#6e5234';g.lineWidth=6;g.strokeRect(238,30,36,125);
 g.fillStyle='#7fd0f2';g.beginPath();g.arc(256,88,13,0,7);g.fill();g.beginPath();g.arc(256,132,10,0,7);g.fill()},1,1);
const texTile2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b4beb2';g.fillRect(0,0,w,h);
 g.strokeStyle='#8a988c';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke();g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}},8,8);
const MM={fish:mat('#ffffff',0.5,0.05,texFish),fishBelly:mat('#c9c2a2',0.6),fin:mat('#9a6a52',0.65),
 mud:mat('#ffffff',0.97,0,texMud),mudDark:mat('#7e623e',0.98),cocoon:mat('#ffffff',0.9,0,texCocoon),
 cocoon2:mat('#96754a',0.92),tile:mat('#ffffff',0.85,0,texTile2),wall:mat('#a8b8a4',0.92),wall2:mat('#86987f',0.92),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#5a646c',0.35,0.8),steel2:mat('#aeb8c0',0.28,0.85),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.5),orange:mat('#e86a10',0.55),
 dark:mat('#3a2a1c',0.9),cream:mat('#f0e2c8',0.8),gold:mat('#c9a227',0.35,0.7),
 water:mat('#2e7a8e',0.18,0.08),water2:new THREE.MeshStandardMaterial({color:'#4a9ab0',transparent:true,opacity:0.45,roughness:0.2}),foam:mat('#f4fbfc',0.9),
 grass:mat('#8a9448',0.98),grass2:mat('#b0a45a',0.98),reed:mat('#4e7a3e',0.95),rock:mat('#8a7c6a',0.98),
 trunk:mat('#5e4230',0.95),leaf:mat('#5e7a3a',0.95),leaf2:mat('#7a9448',0.95),
 glass:new THREE.MeshStandardMaterial({color:'#d8f0f8',transparent:true,opacity:0.30,roughness:0.08}),
 rain:new THREE.MeshBasicMaterial({color:'#cfe8f8',transparent:true,opacity:0.55})};
const fishes=[],rains=[],ripples=[],airBubbles=[];
function threadFin(parent,x,y,z,dir,len){let px=x,py=y,pz=z;
 for(let i=0;i<3;i++){const seg=cyl(0.042-i*0.008,0.052-i*0.008,len/3,MM.fin,px+dir*len/6,py-len*0.10,pz,parent,7);
  seg.rotation.z=dir*(1.05+i*0.28);px+=dir*len*0.30;py-=len*0.20}}
function lungfish(parent,x,z,s=1,ry=0,y=0,curled=false){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const N=15;
 for(let i=0;i<N;i++){const u=i/(N-1);let px,pz,py=0.42;
  if(curled){const a=0.5+u*4.6;px=Math.cos(a)*1.05;pz=Math.sin(a)*1.05-0.1;py=0.45}
  else{px=-2.1+u*4.2;pz=Math.sin(u*5.2)*0.16}
  const r=0.30+0.24*Math.sin(Math.min(1,u*1.25)*Math.PI*0.72)*(1-u*0.35);
  const seg=sph(r,MM.fish,px,py,pz,g);seg.scale.set(1.25,0.92,0.78);
  if(i>2&&i<N-1){const fin=sph(r*0.8,MM.fin,px,py+r*0.85,pz,g);fin.scale.set(1.3,0.55,0.16)}}
 // kepala tumpul + moncong + mata (ref-2)
 const hx=curled?Math.cos(0.5)*1.05:2.35,hz=curled?Math.sin(0.5)*1.05-0.1:0.05;
 const head=sph(0.46,MM.fish,hx,0.45,hz,g);head.scale.set(1.25,0.82,0.85);
 const snout=sph(0.30,MM.fishBelly,hx+0.42,0.36,hz,g);snout.scale.set(1.15,0.62,0.8);
 for(const sd of[-1,1]){const eye=sph(0.095,MM.black,hx+0.28,0.58,hz+sd*0.34,g);eye.scale.set(0.8,1,0.6)}
 // sirip benang 2 pasang (ref-1/2)
 threadFin(g,hx-0.25,0.42,hz+0.35,1,1.5);threadFin(g,hx-0.25,0.42,hz-0.35,-1,1.5);
 if(!curled){threadFin(g,-0.7,0.40,0.32,1,1.25);threadFin(g,-0.7,0.40,-0.32,-1,1.25);
  const tail=mesh(new THREE.ConeGeometry(0.42,1.25,10),MM.fin,-2.75,0.42,0,g);
  tail.rotation.z=Math.PI/2;tail.scale.set(1,1,0.22)}
 const shadow=mesh(new THREE.CircleGeometry(curled?1.65:2.5,30),new THREE.MeshBasicMaterial({color:'#2e2416',transparent:true,opacity:0.30,depthWrite:false}),0,0.03,0,g);
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,curled?1:0.42,1);shadow.castShadow=false;
 fishes.push({g,y,ph:rnd()*6.28,curled});return g}
function cocoon(parent,x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const shell=sph(1.42,MM.cocoon,0,0.92,-0.78,g);shell.scale.set(1.22,0.80,0.72);
 const inner=sph(1.18,MM.cream,0,0.78,-0.18,g);inner.scale.set(1.18,0.74,0.62);
 lungfish(g,0,0.78,1.12,-0.55,0.10,true);
 // tabung napas sempit ke permukaan
 const tube=cyl(0.13,0.19,2.3,MM.cocoon2,0.85,2.15,-0.15,g,12);tube.rotation.z=-0.16;
 const rim=mesh(new THREE.TorusGeometry(0.17,0.05,8,18),MM.mudDark,1.03,3.28,-0.15,g);rim.rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const b=sph(0.07,MM.water2,0.92-i*0.07,1.5+i*0.62,-0.15,g);b.castShadow=false;
  airBubbles.push({b,y:b.position.y,ph:i*2.1})}
 for(let i=0;i<16;i++){const a=i/16*6.28;const cl=sph(0.20+rnd()*0.16,MM.cocoon2,Math.cos(a)*1.72,0.16,Math.sin(a)*1.32-0.1,g);cl.scale.y=0.55}
 return g}
function grassTuft(parent,x,z,s=1,green=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<15;i++){const b=cyl(0.012,0.032,0.85+rnd()*0.6,green?(i%2?MM.reed:MM.grass):(i%2?MM.grass:MM.grass2),(rnd()-0.5)*0.6,0.45,(rnd()-0.5)*0.45,g,6);
  b.rotation.z=(rnd()-0.5)*0.85;b.rotation.x=(rnd()-0.5)*0.5}return g}
function acacia(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const tr=cyl(0.14,0.24,2.9,MM.trunk,0,1.45,0,g,9);tr.rotation.z=0.12;
 for(const[bx,bz,rz]of[[-1.1,0,0.85],[1.05,0.2,-0.8],[0.1,-0.7,0.25]]){
  const br=cyl(0.06,0.11,2.3,MM.trunk,bx*0.55,3.45,bz,g,8);br.rotation.z=rz}
 for(const[cx,cz,cs]of[[-1.7,0,1.7],[1.6,0.3,1.55],[0,-0.8,1.4],[0.2,0.7,1.25]]){
  const c=sph(cs,cx<0?MM.leaf:MM.leaf2,cx,4.35,cz,g);c.scale.set(1.25,0.30,1.0)}
 return g}
function mudflat(parent,wet=false){box(38,0.5,18,wet?mat('#8a6a48',0.75,0,texMud):MM.mud,0,-0.25,-2,parent);
 for(let i=0;i<30;i++){const p=sph(0.10+rnd()*0.34,i%3?MM.rock:MM.mudDark,-15+rnd()*30,0.05,-7.5+rnd()*9,parent);p.scale.y=0.45}
 for(let i=0;i<12;i++){const plate=cyl(0.55+rnd()*0.7,0.65+rnd()*0.7,0.09,MM.cocoon2,-13+rnd()*26,0.045,-7+rnd()*8.5,parent,7);plate.rotation.y=rnd()*3}
 const pud=wet?[[-6.5,-6.5,3.2],[6.8,-6.8,3.6],[0,-8.6,4.4],[-3.5,-3.2,1.8],[4.2,-3.0,2.0]]:[[-8.5,-7.6,2.6],[9.2,-7.8,2.9]];
 for(const[px,pz,pr]of pud){const w=cyl(pr,pr,0.07,MM.water,px,0.035,pz,parent,30);w.castShadow=false;
  const ring=mesh(new THREE.TorusGeometry(pr*0.42,0.035,8,36),MM.foam,px,0.09,pz,parent);
  ring.rotation.x=Math.PI/2;ring.castShadow=false;ripples.push({ring,ph:rnd()*6.28})}
 acacia(parent,-11.5,-8.6,1.15);acacia(parent,12,-9,1.3);acacia(parent,-7.5,-10.5,0.85);acacia(parent,8,-10.8,0.9);
 grassTuft(parent,-8.4,-4.4,1.35,wet);grassTuft(parent,8.8,-4.7,1.5,wet);grassTuft(parent,-11.5,-2.2,1.05,wet);
 grassTuft(parent,11.6,-2.5,1.15,wet);grassTuft(parent,-5.6,-7.4,1.2,wet);grassTuft(parent,6.4,-7.6,1.3,wet)}
function lab(parent){box(38,0.5,18,MM.tile,0,-0.25,-2,parent);
 box(38,11,0.6,MM.wall,0,5.5,-10.5,parent);box(38,1.6,0.65,MM.wall2,0,0.8,-10.45,parent);
 for(const wx of[-9.5,0,9.5]){box(5.6,4.6,0.18,MM.steel,wx,6.6,-10.15,parent);
  const win=box(5.1,4.1,0.1,mat('#cfe0d8',0.4),wx,6.6,-10.05,parent);win.castShadow=false;
  box(0.14,4.1,0.12,MM.steel,wx,6.6,-9.98,parent);box(5.1,0.14,0.12,MM.steel,wx,6.6,-9.98,parent)}
 box(16,0.28,2.7,MM.cream,0,2.05,-6.7,parent);
 for(let i=0;i<5;i++){box(2.85,1.85,2.35,i%2?MM.wall2:MM.steel,-6.1+i*3.05,0.95,-6.7,parent);
  box(0.95,0.09,0.08,MM.black,-6.1+i*3.05,1.55,-5.45,parent)}}
// SET A x0 lumpur kering hero
const setA=new THREE.Group();scene.add(setA);
{mudflat(setA,false);cocoon(setA,2.7,-4.7,1.18);
 lungfish(setA,-4.6,-5.6,0.72,0.5);lungfish(setA,6.9,-6.3,0.6,-0.7);
 box(1.5,0.9,1.5,MM.wood,-3.6,0.45,-3.2,setA);
 const jar=cyl(0.42,0.46,1.15,MM.glass,-3.6,1.48,-3.2,setA,22);jar.castShadow=false;
 cyl(0.38,0.42,0.5,MM.mudDark,-3.6,1.16,-3.2,setA,20);cyl(0.44,0.44,0.14,MM.red,-3.6,2.12,-3.2,setA,20);
 board('SLEEPS IN MUD',-7.1,4.0,-4.2,0.2,0.95,setA,'FOR MONTHS');board('BREATHES AIR',7.3,4.0,-4.2,-0.2,0.95,setA,'TINY TUBE');
 board('WEST AFRICAN LUNGFISH',0,6.6,-10.4,0,1.05,setA,'PROTOPTERUS ANNECTENS')}
// SET B x+40 penampang bawah tanah
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{box(38,0.5,18,MM.mud,0,-0.25,-2,setB);
 // dinding strata tanah
 box(34,2.2,1.2,MM.cocoon2,0,6.4,-8.6,setB);box(34,2.6,1.2,mat('#8a6a44',0.98),0,4.0,-8.6,setB);
 box(34,3.4,1.2,mat('#6e5234',0.98),0,1.0,-8.6,setB);
 for(let i=0;i<44;i++){const st=sph(0.14+rnd()*0.3,i%3?MM.rock:MM.mudDark,-15+rnd()*30,0.4+rnd()*6.4,-7.85,setB);st.scale.y=0.7}
 for(let i=0;i<10;i++){const root=cyl(0.03,0.055,2.6+rnd()*1.6,MM.trunk,-13+i*2.9,6.1,-7.8,setB,7);
  root.rotation.z=(rnd()-0.5)*0.7}
 acacia(setB,-11.5,-9.6,1.0);acacia(setB,12,-9.8,1.1);
 grassTuft(setB,-8.2,-4.6,1.3);grassTuft(setB,8.6,-4.8,1.4);
 cocoon(setB,0.9,-5.4,1.5);
 board('MUCUS COCOON',-7.0,4.1,-4.4,0.18,0.92,setB,'DRIES LIKE PAPER');board('AESTIVATION',7.2,4.1,-4.4,-0.18,0.92,setB,'NOT ORDINARY SLEEP');
 board('HEART KEEPS BEATING',0,8.3,-9.8,0,0.98,setB,'SLOW, NEVER STOPPED')}
// SET C x+80 lab lab-vs-alam
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{lab(setC);
 // tangki kaca besar + lungfish + lumpur
 const tank=new THREE.Group();tank.position.set(0.9,2.19,-6.7);setC.add(tank);
 box(5.6,0.18,2.2,MM.steel,0,0.09,0,tank);box(5.3,0.55,1.95,MM.mudDark,0,0.45,0,tank);
 const tw=box(5.3,1.25,1.95,MM.water2,0,1.35,0,tank);tw.castShadow=false;
 const tg=box(5.6,2.25,2.2,MM.glass,0,1.22,0,tank);tg.castShadow=false;
 lungfish(tank,-0.2,-0.15,0.92,0.12,0.58,false);
 for(const sx of[-2.78,2.78])box(0.12,2.3,2.25,MM.steel,sx,1.22,0,tank);
 // kalender musim + jam lab
 box(2.5,3.1,0.14,MM.white,-3.6,4.15,-7.6,setC);box(2.5,0.55,0.16,MM.red,-3.6,5.45,-7.58,setC);
 for(let r=0;r<5;r++)for(let c=0;c<6;c++)box(0.3,0.3,0.05,(r*6+c)%7===0?MM.orange:MM.cream,-4.55+c*0.38,4.75-r*0.42,-7.5,setC);
 const clock=cyl(0.85,0.85,0.14,MM.white,6.9,5.6,-9.9,setC,28);clock.rotation.x=Math.PI/2;
 const hand1=box(0.07,0.62,0.05,MM.black,6.9,5.82,-9.8,setC);hand1.rotation.z=-0.6;
 const hand2=box(0.06,0.45,0.05,MM.red,7.08,5.5,-9.8,setC);hand2.rotation.z=1.2;
 for(let i=0;i<5;i++){const j=cyl(0.30,0.33,0.95,MM.glass,-6.3+i*1.05,2.67,-6.2,setC,18);j.castShadow=false;
  cyl(0.27,0.30,0.5,i%2?MM.mudDark:MM.water,-6.3+i*1.05,2.45,-6.2,setC,16);
  cyl(0.32,0.32,0.11,MM.steel2,-6.3+i*1.05,3.2,-6.2,setC,18)}
 board('WILD: MONTHS',-6.9,4.0,-4.5,0.16,0.9,setC,'FOLLOWS THE RAINS');board('LAB: EXTREME',7.1,4.0,-4.5,-0.16,0.9,setC,'NOT EVERYDAY NATURE');
 board('UREA, NOT AMMONIA',0,7.1,-10.0,0,0.98,setC,'SAFER UNTIL RAIN')}
// SET D x+120 hujan bangun
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{mudflat(setD,true);cocoon(setD,-4.3,-5.6,0.95);
 lungfish(setD,1.6,-3.4,1.35,-0.35,0.10,false);lungfish(setD,6.8,-6.6,0.7,0.6,0.05,false);
 for(let i=0;i<90;i++){const r=cyl(0.012,0.012,0.85,MM.rain,-13+rnd()*26,2+rnd()*6.5,-8.5+rnd()*8,setD,5);
  r.rotation.z=0.16;r.castShadow=false;rains.push({r,y:r.position.y,ph:rnd()*6.28})}
 board('RAIN RETURNS',-6.9,4.1,-4.4,0.16,0.92,setD,'MUD SOFTENS');board('IT EMERGES',7.1,4.1,-4.4,-0.16,0.92,setD,'AND FEEDS AGAIN');
 board('NOT FOREVER',0,6.6,-10.4,0,1.0,setD,'JUST PATIENT')}

// panel penampang kepompong digenggam Zara (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texPanel,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.62);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.34);P.y=1.22;
 magnifier.scale.setScalar(0.72);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15);
 arm(c,'Right',P.clone().add(V(0,-0.34,0)),dirW(c,-1,-0.3,0.4))}
// tongkat penunjuk peneliti ketiga
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.wood,0,0,0,stick,10);sph(0.075,MM.wood2,0,1.28,0,stick);cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().add(V(0,0.16,0)),dirW(c,1,-0.4,0.3))}

let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camCrane(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,camU(t,li)),vl(ta,tb,camU(t,li)),lerp(52,33,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w*0.9+0.1*camU(t,li));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;panel.visible=false;magnifier.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(zara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["SLEEPS IN MUD?!", 285, 92, "#ffe36b"], ["THAT SOUNDS DEAD!", 285, 72, "#ffffff"], ["BREATHES AIR", 300, 92, "#7fd0f2"], ["PROTOPTERUS ANNECTENS", 285, 60, "#7ff2e2"], ["GILLS, NOT LUNGS?", 285, 72, "#ffffff"], ["MUST BREATHE AIR", 285, 72, "#ffe36b"], ["FOUR SPECIES", 300, 92, "#7ff2e2"], ["SWAMP DRIES = DIES?", 285, 64, "#ffffff"], ["DIGS + CURLS UP", 285, 72, "#ffe36b"], ["BULB CHAMBER", 300, 92, "#7fd0f2"], ["WAITS UNDERGROUND?", 285, 64, "#ffffff"], ["MUCUS COCOON", 300, 92, "#ffe36b"], ["NARROW AIR PASSAGE", 285, 64, "#7fd0f2"], ["SLIME SLEEPING BAG?", 285, 64, "#ffffff"], ["BODY SLOWS DOWN", 285, 72, "#7ff2e2"], ["AESTIVATION", 300, 104, "#ffe36b"], ["STOPS COMPLETELY?", 285, 64, "#ffffff"], ["HEART KEEPS BEATING", 285, 64, "#7ff2e2"], ["BELOW HALF", 300, 104, "#7fd0f2"], ["ONE DRY SEASON?", 285, 72, "#ffffff"], ["WILD: USUALLY MONTHS", 285, 64, "#7ff2e2"], ["LABORATORY CONDITIONS", 285, 60, "#ffe36b"], ["FOUR YEARS?!", 300, 104, "#ffffff"], ["NOT EVERYDAY NATURE", 285, 64, "#7ff2e2"], ["LIMITS CHANGE", 300, 92, "#ffe36b"], ["NO FOOD?!", 300, 104, "#ffffff"], ["BURNS FAT + MUSCLE", 285, 64, "#7ff2e2"], ["AMMONIA TO UREA", 285, 72, "#7fd0f2"], ["POISON INSIDE?!", 285, 72, "#ffffff"], ["UREA IS SAFER", 300, 92, "#7ff2e2"], ["RAIN! IT EMERGES", 285, 72, "#7fd0f2"], ["DINNER IMMEDIATELY?", 285, 64, "#ffffff"], ["FEEDS AGAIN", 300, 104, "#ffe36b"], ["NOT FOREVER", 300, 104, "#7ff2e2"], ["NAPS THROUGH DROUGHT", 285, 64, "#ffffff"], ["MUD COCOON FISH", 285, 72, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "snap", "crane", "ots", "dolly"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(zara,t);idle(theo,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(zara,sp==='zara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(zara,t);face(zara,'grin');face(theo,'grin')}else{pointAt(zara,V(off+0.4,2.2,-4.5));}
  holdPanel(zara);if(li!==35)holdMagnifier(theo);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["sleeps", "mud", "months", "dead", "because", "breathes", "air", "tube", "protopterus", "annectens", "african", "lungfish", "gills", "lungs", "must", "live", "four", "species", "fresh", "swamp", "dries", "dies", "digs", "curls", "chews", "bulb", "chamber", "waits", "underground", "secretes", "mucus", "cocoon", "narrow", "passage", "mouth", "paper", "slime", "slows", "dormancy", "aestivation", "ordinary", "sleep", "stops", "never", "heart", "beating", "oxygen", "below", "half", "season", "wild", "usually", "rains", "laboratory", "years", "buried", "normal", "extreme", "records", "nature", "condition", "drought", "limit", "food", "burns", "fat", "muscle", "ammonia", "urea", "poison", "safer", "water", "rain", "emerges", "dinner", "rehydrates", "flushes", "feeds", "forever", "frozen", "patient", "naps", "subscribe"]);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.79);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
// Gerbang dialog 02:38: pembicara medium-closeup, wajah utuh margin aman.
const CHARMAP={zara,theo};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.42)/0.3);
 const w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
 const need=w>0.02;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.30;look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],dist:+camera.position.distanceTo(head).toFixed(2),
  facingDot:+dirW(c,0,0,1).dot(toCam).toFixed(2),reframed:need}}
window.__auditAt=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);dialogueFrame(t);return{shot:i,cam:window.__cam,speaker:window.__speaker}};
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);dialogueFrame(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='zara'&&zara.root.visible)face(zara,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const f of fishes){f.g.position.y=f.y+Math.sin(t*1.3+f.ph)*0.022;f.g.rotation.z=Math.sin(t*0.85+f.ph)*0.010}
 for(const r of rains){r.r.position.y=0.4+((r.y-t*5.2)%7+7)%7}
 for(const r of ripples){const k=1+0.16*Math.sin(t*2.4+r.ph);r.ring.scale.set(k,k,1)}
 for(const b of airBubbles)b.b.position.y=b.y+Math.sin(t*1.9+b.ph)*0.10;

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
