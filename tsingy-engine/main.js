// Video 191 Tsingy de Bemaraha — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+closed boots planted on bridge planks,
// fluted limestone pinnacles, suspension bridge+rope net, realistic held props
// (fossil replica, carabiner+harness, helmet, map, magnifier, rope coil),
// camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch, no music.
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
const SPEAKER=["noro", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr", "ben", "noro", "narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#87a8c0');
scene.fog=new THREE.Fog('#c4b49a',38,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#7a6248',1.75);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.93;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={calm:g=>{lidEyes(g);mFrownS(g)},talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#1c1c22',flatCloth:true,noodle:true,mitten:true};
const noro=SR.build({...base,jacket:'#0e7a7a',jacket2:'#0a5a5a',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#c2185b'});
const ben=SR.build({...base,jacket:'#f2b81e',jacket2:'#c98f08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#8e5a10'],hat:'cap',hatCol:'#a8321e'});
const tovo=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'cap',hatCol:'#2a5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[noro,ben,tovo,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=191;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// hexagon salt crust texture (ref hexagons-dry.jpg: pale plates, raised crystal ridges)
const texHex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b5ac9a';g.fillRect(0,0,w,h);
 const R=64,dx=R*1.5,dy=R*Math.sqrt(3);
 for(let row=-1;row<6;row++)for(let col=-1;col<6;col++){const cx=col*dx,cy=row*dy+(col%2?dy/2:0);
  g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;const px=cx+R*Math.cos(a),py=cy+R*Math.sin(a);k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
  g.fillStyle=['#c2b9a4','#b3a98f','#cbc2ac','#a89d84'][(row+col+12)%4];g.fill();
  g.strokeStyle='rgba(245,242,235,.95)';g.lineWidth=7;g.stroke();
  g.strokeStyle='rgba(120,108,88,.55)';g.lineWidth=2;g.stroke();}
 for(let i=0;i<900;i++){g.fillStyle=['rgba(255,255,255,.7)','rgba(150,138,115,.5)'][i%2];g.fillRect(rnd()*w,rnd()*h,3,3)}},9,9);
const texSaltBlock=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ddd2ba';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<3;x++){g.fillStyle=['#e6dbc2','#d5c8a8','#efe4c8'][(x+y)%3];g.fillRect(x*86+3,y*64+3,80,58)}
 g.strokeStyle='rgba(130,112,84,.8)';g.lineWidth=4;for(let y=0;y<=4;y++){g.beginPath();g.moveTo(0,y*64);g.lineTo(w,y*64);g.stroke()}
 for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(rnd()*w,rnd()*h,3,2)}},3,2);
const texThatch=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a6a38';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.strokeStyle=['rgba(190,150,80,.8)','rgba(110,82,42,.8)','rgba(220,180,105,.6)'][i%3];g.lineWidth=2;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+22);g.stroke()}},4,2);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={hex:mat('#ffffff',1,0,texHex),saltBlock:mat('#ffffff',0.95,0,texSaltBlock),thatch:mat('#ffffff',1,0,texThatch),
 pale:mat('#d8cfb8',0.85),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.6,0.35),orange:mat('#e07a1e',0.65,0.2),teal:mat('#0e7a7a',0.65),metal:mat('#8a9298',0.38,0.8),
 steel:mat('#5c646c',0.45,0.75),glass:new THREE.MeshStandardMaterial({color:'#9fc8d8',roughness:0.18,metalness:0.3,transparent:true,opacity:0.8}),
 winDark:mat('#22303c',0.35,0.4),snow:mat('#eef2f0',1),mud:mat('#5c4c38',1),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 leaf:mat('#2e5a3c',1),trunk:mat('#4a3826',1),pink:mat('#e86a92',0.8),mount:mat('#4a5a78',1),mount2:mat('#5c6a8a',1),
 gold:mat('#a87c22',0.45,0.8),solar:mat('#1c3a6e',0.35,0.6),
 brine:new THREE.MeshStandardMaterial({color:'#1e9a8a',emissive:'#0a6a5e',emissiveIntensity:0.9,roughness:0.3}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#26507c');gr.addColorStop(0.45,'#5a84a4');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
// clouds (reflected in mirror) + distant Andes ridge, shared backdrop per set
function backdrop(parent){for(let i=0;i<9;i++){const cx=-26+i*6.5+(rnd()-0.5)*3,cy=11+rnd()*4.5,cz=-38-rnd()*16;
  for(let k=0;k<4;k++){const s=sph(1.3+rnd()*1.2,new THREE.MeshBasicMaterial({color:'#e6dfcd',fog:false}),cx+k*1.5-2.2,cy+(rnd()-0.5)*0.6,cz,parent);s.scale.y=0.36;s.castShadow=false}}
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(7+rnd()*5,3.2+rnd()*2.2,5),i%2?M.mount:M.mount2,-30+i*10,1.2,-30-rnd()*6,parent);m.castShadow=false}
 const isl=mesh(new THREE.ConeGeometry(4.5,1.1,7),M.mount2,9,0.3,-24,parent);isl.castShadow=false;}
const ripples=[];
function ripple(parent,x,z,s=1){const r=mesh(new THREE.RingGeometry(0.42,0.5,28),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}),x,0.045,z,parent);
 r.rotation.x=-Math.PI/2;r.castShadow=false;r.receiveShadow=false;r.renderOrder=4;ripples.push({m:r,s,ph:rnd()*6});return r}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}

// ---- Tsingy materials (ref: grey fluted limestone blades, plank bridge + rope net, green crevice trees) ----
const texFlute=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#8f9296';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=8){const v=118+Math.floor(46*Math.abs(Math.sin(x*0.55)));g.fillStyle=`rgb(${v},${v+3},${v+7})`;g.fillRect(x,0,5,h);
  g.fillStyle='rgba(52,54,58,.75)';g.fillRect(x+5,0,2,h)}
 for(let i=0;i<1800;i++){g.fillStyle=['rgba(210,212,214,.35)','rgba(70,72,76,.35)'][i%2];g.fillRect(rnd()*w,rnd()*h,2,5)}},2,1);
const texGround2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a7c55';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.fillStyle=['rgba(140,108,68,.5)','rgba(205,172,120,.55)','rgba(96,74,46,.4)','rgba(150,150,148,.5)'][i%4];const s=2+rnd()*5;g.fillRect(rnd()*w,rnd()*h,s,s*0.7)}},10,10);
const texPlank=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a6238';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.strokeStyle=['rgba(120,82,44,.8)','rgba(176,132,82,.8)'][i%2];g.lineWidth=2;const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(rnd()-0.5)*8);g.stroke()}},1,1);
M.rock=new THREE.MeshStandardMaterial({map:texFlute,roughness:0.95,flatShading:true});
M.rockDark=new THREE.MeshStandardMaterial({color:'#6d7074',roughness:0.97,flatShading:true});
M.rockPale=new THREE.MeshStandardMaterial({color:'#a9abad',roughness:0.92,flatShading:true});
M.ground=mat('#ffffff',1,0,texGround2);M.plank=mat('#ffffff',0.92,0,texPlank);
M.rope=mat('#c8b088',1);M.cable=mat('#4c5258',0.4,0.85);M.leaf2=mat('#3e7a34',1);M.leaf3=mat('#5c9a3a',1);
M.water=new THREE.MeshStandardMaterial({color:'#1e8a96',roughness:0.15,metalness:0.1,transparent:true,opacity:0.88});
M.creamFur=mat('#f0e6d2',0.95);M.shell=mat('#e8d8b8',0.7);M.coral=mat('#d86a4a',0.85);
// fluted pinnacle: tapered faceted cone + shoulder spikes (ref blades.jpg)
function pinnacle(parent,x,z,h,r=0.9,baseY=0){
 const g=new THREE.Group();g.position.set(x,baseY,z);g.rotation.y=rnd()*3;parent.add(g);
 const main=mesh(new THREE.ConeGeometry(r,h,9,3),M.rock,0,h/2,0,g);main.scale.z=0.72;main.castShadow=false;
 const sh=mesh(new THREE.ConeGeometry(r*0.55,h*0.62,8),M.rockDark,r*0.75,h*0.31,r*0.2,g);sh.scale.z=0.7;sh.castShadow=false;
 const sh2=mesh(new THREE.ConeGeometry(r*0.42,h*0.45,8),M.rockPale,-r*0.7,h*0.22,-r*0.15,g);sh2.scale.z=0.7;sh2.castShadow=false;
 return g}
function pinnacleField(parent,n,x0,x1,z0,z1,h0,h1,baseY=-2.5){
 for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);
  if(Math.abs(x)<2.1&&z>-7&&z<3.5)continue;
  pinnacle(parent,x,z,h0+rnd()*(h1-h0),0.55+rnd()*0.85,baseY)}}
function creviceTree(parent,x,z,s=1,baseY=0){
 const g=new THREE.Group();g.position.set(x,baseY,z);parent.add(g);
 const tr=cyl(0.07*s,0.11*s,1.5*s,M.trunk,0,0.75*s,0,g,7);tr.rotation.z=0.14;
 for(let i=0;i<4;i++){const c=sph((0.55+rnd()*0.3)*s,i%2?M.leaf2:M.leaf3,(rnd()-0.5)*0.9*s,(1.55+rnd()*0.5)*s,(rnd()-0.5)*0.7*s,g);c.scale.y=0.62}
 return g}
function sifaka(parent,x,y,z,s=1){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const body=sph(0.30*s,M.creamFur,0,0.42*s,0,g);body.scale.set(0.85,1.25,0.8);
 const head=sph(0.20*s,M.creamFur,0,0.95*s,0,g);
 sph(0.13*s,mat('#3a2e28',0.9),0,0.93*s,0.12*s,g).scale.set(0.9,1.05,0.6); // dark face
 for(const sd of[-1,1]){sph(0.075*s,M.creamFur,sd*0.19*s,1.08*s,0,g); // ears
  const arm=cyl(0.045*s,0.055*s,0.85*s,M.creamFur,sd*0.34*s,0.55*s,0.05*s,g,7);arm.rotation.z=sd*0.5;
  const leg=cyl(0.055*s,0.065*s,0.8*s,M.creamFur,sd*0.20*s,0.02*s,0.08*s,g,7);leg.rotation.z=sd*0.35}
 const tail=cyl(0.035*s,0.05*s,0.95*s,M.creamFur,0.1*s,0.25*s,-0.3*s,g,7);tail.rotation.x=0.7;
 return g}
const sifakas=[];
function hills(parent){backdrop(parent);
 for(let i=0;i<5;i++){const m=mesh(new THREE.ConeGeometry(9+rnd()*6,2.4+rnd()*1.6,7),M.rockDark,-26+i*13,0.6,-26-rnd()*8,parent);m.castShadow=false;m.scale.z=0.55}}
function groundDisc(parent,y=-0.02){const fl=mesh(new THREE.CircleGeometry(36,48),M.ground,0,y,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false}
// SET A suspension bridge over pinnacle labyrinth x0 (ref bridge.jpg)
const setA=new THREE.Group();scene.add(setA);
{hills(setA);
 // chasm floor far below + dense pinnacles all around bridge
 const floor=mesh(new THREE.CircleGeometry(38,40),mat('#5c6a4a',1),0,-4.2,-6,setA);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 pinnacleField(setA,40,-16,16,-20,-4.5,4.5,10.5,-3.2);
 pinnacleField(setA,12,-13,-3.2,-5,3,3,7,-3.2);pinnacleField(setA,12,3.2,13,-5,3,3,7,-3.2);
 pinnacle(setA,-2.9,-3.4,6.4,1.05,-3.0);pinnacle(setA,3.0,-3.8,7.2,1.1,-3.0);
 pinnacle(setA,-3.4,1.8,4.6,0.9,-3.0);pinnacle(setA,3.5,2.2,5.2,0.95,-3.0);
 for(const [tx,tz,ts] of [[-4.6,-5.5,1.3],[4.8,-6,1.4],[-6,-2,1.1],[6.2,-1.5,1.2],[-3.8,-8,1.5],[4,-9,1.5]])creviceTree(setA,tx,tz,ts,-1.6);
 // plank deck (feet plant at y=0) + rope-net rails + steel cables
 for(let i=0;i<26;i++){const p=box(2.5,0.09,0.34,M.plank,0,-0.045,3.4-i*0.42,setA);p.rotation.y=(rnd()-0.5)*0.02}
 for(const sd of[-1,1]){
  for(let i=0;i<9;i++)cyl(0.045,0.055,1.15,M.wood,sd*1.32,0.55,3.2-i*1.25,setA,8);
  const rail=cyl(0.035,0.035,10.6,M.rope,sd*1.32,1.12,-1.7,setA,7);rail.rotation.x=Math.PI/2;
  const mid=cyl(0.025,0.025,10.6,M.rope,sd*1.32,0.62,-1.7,setA,7);mid.rotation.x=Math.PI/2;
  for(let i=0;i<16;i++){const d=cyl(0.014,0.014,0.85,M.rope,sd*1.32,0.62,3.0-i*0.62,setA,5);d.rotation.x=i%2?0.75:-0.75;d.castShadow=false}}
 // anchor posts + ladder on far tower (via ferrata)
 for(const sd of[-1,1]){cyl(0.09,0.11,2.3,M.wood,sd*1.5,1.0,-6.9,setA,9);cyl(0.09,0.11,2.3,M.wood,sd*1.5,1.0,3.6,setA,9)}
 for(let i=0;i<6;i++){const r=cyl(0.03,0.03,0.7,M.cable,2.05,-0.4-i*0.55,-4.6,setA,7);r.rotation.z=Math.PI/2}
 board('TSINGY DE BEMARAHA',-3.5,2.9,-3.4,0.34,0.72,setA,'NEVER BAREFOOT');
 board('100 METRES',3.6,2.85,-3.5,-0.32,0.72,setA,'STONE KNIVES');
 const sf=sifaka(setA,-2.7,2.5,-5.2,0.55);sf.rotation.y=0.5;sifakas.push({g:sf,x:-2.7,y:2.5,ph:0});
}
// SET B Jurassic lagoon x-40
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{hills(setB);groundDisc(setB);
 const sea=mesh(new THREE.CircleGeometry(10,40),M.water,0,0.03,-14,setB);sea.rotation.x=-Math.PI/2;sea.castShadow=false;
 // layered limestone cliff behind (future plateau)
 for(let i=0;i<4;i++)box(15-i*1.2,0.85,1.6,M.rock,0,0.45+i*0.85,-8.6,setB);
 for(let i=0;i<7;i++)pinnacle(setB,-8+i*2.7,-10.5,3.2+rnd()*1.6,0.8,2.8);
 // shells, spiral fossils, coral on sand
 for(let i=0;i<14;i++){const sx=-5.5+rnd()*11,sz=-4.5+rnd()*4.5;
  const sh=sph(0.16+rnd()*0.12,M.shell,sx,0.10,sz,setB);sh.scale.set(1.25,0.55,1);sh.rotation.y=rnd()*3}
 for(let i=0;i<6;i++){const sp=mesh(new THREE.TorusGeometry(0.20,0.075,8,20),M.shell,-4.5+i*1.8,0.16,-2.2-(i%2)*0.9,setB);sp.rotation.x=Math.PI/2.4}
 for(const [cx,cz] of [[-4.8,-3.6],[4.9,-3.4],[-3.4,-5.2],[3.6,-5.4]]){
  for(let k=0;k<5;k++){const br=cyl(0.035,0.06,0.85,M.coral,cx+(rnd()-0.5)*0.4,0.4,cz+(rnd()-0.5)*0.4,setB,6);br.rotation.z=(rnd()-0.5)*0.9;br.rotation.x=(rnd()-0.5)*0.6}}
 board('JURASSIC LAGOON',-4.6,3.0,-3.8,0.32,0.9,setB,'200 MILLION YEARS');
 board('FOSSIL SEABED',4.6,2.95,-3.9,-0.3,0.85,setB,'CALCITE SETTLES');
}
// SET C karst cross-section: rain above, groundwater below x+40
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
const rainGroup=new THREE.Group();setC.add(rainGroup);
{hills(setC);groundDisc(setC);
 // fluted limestone wall with cave mouth
 box(14,6.4,1.5,new THREE.MeshStandardMaterial({map:texFlute,color:'#efe9dc',roughness:0.95,flatShading:true}),0,3.2,-8.2,setC);
 for(let i=0;i<8;i++)pinnacle(setC,-7+i*2,-7.2,2.6+rnd()*1.8,0.75,5.6);
 const cave=sph(0.8,mat('#2c2f36',1),4.1,0.85,-7.35,setC);cave.scale.set(1.25,0.95,0.45);cave.castShadow=false;
 const cave2=sph(0.55,mat('#2c2f36',1),-4.3,0.65,-7.4,setC);cave2.scale.set(1.2,0.9,0.45);cave2.castShadow=false;
 // groundwater pool + stream from cave
 const pool=mesh(new THREE.CircleGeometry(4.6,32),M.water,1.6,0.04,-4.4,setC);pool.rotation.x=-Math.PI/2;pool.castShadow=false;pool.scale.y=0.55;
 const stream=box(0.85,0.05,3.4,M.water,1.8,0.05,-5.4,setC);stream.castShadow=false;
 pinnacleField(setC,10,-13,-4.5,-6,1,2.6,5.5,-1.4);pinnacleField(setC,10,4.5,13,-6,1,2.6,5.5,-1.4);
 creviceTree(setC,-4.7,-3.4,1.15,-0.6);creviceTree(setC,5.1,-3.8,1.25,-0.6);
 // rain streaks (animated fall in render)
 for(let i=0;i<70;i++){const r=cyl(0.012,0.012,0.55,new THREE.MeshBasicMaterial({color:'#bfe2f2',transparent:true,opacity:0.65}),-7+rnd()*14,1+rnd()*6,-6.5+rnd()*6,rainGroup,4);
  r.rotation.z=0.22;r.castShadow=false;r.receiveShadow=false}
 board('ACID RAIN ABOVE',-4.6,3.1,-3.6,0.32,0.85,setC,'GROOVES DISSOLVE');
 board('GROUNDWATER BELOW',4.6,3.05,-3.7,-0.3,0.8,setC,'CAVES HOLLOW');
}
// SET D Manambolo gorge + pirogue + sifaka x+80
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{hills(setD);groundDisc(setD);
 const river=mesh(new THREE.PlaneGeometry(9,26),M.water,0,-1.15,-7,setD);river.rotation.x=-Math.PI/2;river.castShadow=false;
 const bankL=box(9,0.3,26,M.ground,-7.5,-0.15,-7,setD);const bankR=box(9,0.3,26,M.ground,7.5,-0.15,-7,setD);
 pinnacleField(setD,16,-14,-3.6,-16,-3,4.5,9,-1.2);pinnacleField(setD,16,3.6,14,-16,-3,4.5,9,-1.2);
 pinnacle(setD,-3.3,-4.2,6.8,1.0,-1.0);pinnacle(setD,3.4,-4.6,7.6,1.05,-1.0);
 for(const [tx,tz] of [[-4.4,-5.6],[4.6,-6],[-5.2,-2.6],[5.4,-2.8]])creviceTree(setD,tx,tz,1.3,-0.4);
 // pirogue dugout canoe on river
 const boat=new THREE.Group();boat.position.set(1.9,-0.95,-4.9);boat.rotation.y=0.35;setD.add(boat);
 const hull=cyl(0.34,0.20,3.4,M.wood,0,0.18,0,boat,10);hull.rotation.x=Math.PI/2;hull.scale.x=1.35;
 box(0.62,0.08,0.5,M.wood2,0,0.38,-0.7,boat);box(0.62,0.08,0.5,M.wood2,0,0.38,0.75,boat);
 const pole=cyl(0.03,0.035,2.6,M.wood,0.45,0.7,0.4,boat,7);pole.rotation.z=0.5;
 board('MANAMBOLO GORGE',-4.6,3.1,-4.0,0.32,0.85,setD,'DEEP CANYON');
 board('VAZIMBA HERITAGE',4.6,3.05,-4.1,-0.3,0.8,setD,'ANCESTRAL PLACES');
 const sf2=sifaka(setD,3.55,3.3,-4.8,0.55);sf2.rotation.y=-0.5;sifakas.push({g:sf2,x:3.55,y:3.3,ph:2.1});
 const sf3=sifaka(setD,-3.45,2.9,-4.4,0.5);sf3.rotation.y=0.6;sifakas.push({g:sf3,x:-3.45,y:2.9,ph:4.0});
}

// held props — mitten at prop sides (real grip): fossil replica, carabiner+harness, helmet, map, magnifier, rope
const fossil=new THREE.Group();scene.add(fossil);
{const rock=mesh(new THREE.IcosahedronGeometry(0.30,1),M.rockPale,0,0,0,fossil);rock.scale.set(1.25,0.85,0.8);
 const spiral=mesh(new THREE.TorusGeometry(0.15,0.05,8,22),M.shell,0.02,0.03,0.22,fossil);
 const spiral2=mesh(new THREE.TorusGeometry(0.08,0.035,8,18),mat('#a8885c',0.8),0.02,0.03,0.26,fossil);
 sph(0.055,M.shell,-0.20,-0.10,0.20,fossil).scale.set(1.3,0.6,0.7);}
const carabiner=new THREE.Group();scene.add(carabiner);
{const body=mesh(new THREE.TorusGeometry(0.20,0.038,10,26),mat('#e07a1e',0.35,0.8),0,0.08,0,carabiner);body.scale.y=1.35;
 const gate=cyl(0.028,0.028,0.42,M.cable,0.17,0.08,0,carabiner,8);
 const strap=box(0.30,0.42,0.045,mat('#c2185b',0.85),0,-0.34,0,carabiner);
 box(0.30,0.07,0.055,mat('#f2cf2c',0.7),0,-0.22,0,carabiner);
 const loop=mesh(new THREE.TorusGeometry(0.11,0.03,8,18),mat('#8e1440',0.85),0,-0.12,0,carabiner);}
const helmet=new THREE.Group();scene.add(helmet);
{const shell=sph(0.30,mat('#f2b81e',0.45,0.15),0,0.02,0,helmet);shell.scale.set(1.05,0.78,1.12);
 const brim=cyl(0.34,0.36,0.05,mat('#d89a10',0.5),0,-0.10,0,helmet,20);
 for(let i=0;i<4;i++)box(0.07,0.03,0.20,M.dark,-0.15+i*0.10,0.20,0.10,helmet);
 const chin=mesh(new THREE.TorusGeometry(0.20,0.022,7,20),M.dark,0,-0.22,0,helmet);chin.rotation.x=0.35;}
const mapBoard=new THREE.Group();scene.add(mapBoard);
{box(0.40,0.54,0.04,M.wood2,0,0,0,mapBoard);
 const paperTex=canvasTex(256,340,(g,w,h)=>{g.fillStyle='#f4ecd8';g.fillRect(0,0,w,h);
  g.strokeStyle='#8a9298';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.moveTo(20+i*26,h-30);g.lineTo(34+i*24,60+((i*37)%70));g.lineTo(48+i*22,h-30);g.stroke()}
  g.strokeStyle='#c2185b';g.lineWidth=7;g.setLineDash([12,8]);g.beginPath();g.moveTo(24,h-46);g.quadraticCurveTo(w/2,120,w-28,52);g.stroke();g.setLineDash([]);
  g.fillStyle='#1e8a96';g.beginPath();g.ellipse(w/2,h-24,90,16,0,0,7);g.fill();
  g.fillStyle='#8e2f1c';g.font='34px Anton, sans-serif';g.textAlign='center';g.fillText('GRAND TSINGY',w/2,40)});
 mesh(new THREE.PlaneGeometry(0.35,0.48),new THREE.MeshStandardMaterial({map:paperTex,roughness:0.85}),0,0,0.032,mapBoard);
 box(0.16,0.06,0.05,M.metal,0,0.29,0.03,mapBoard);}
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.20,0.032,10,28),mat('#a87c22',0.35,0.85),0,0.14,0,magnifier);
 const lens=cyl(0.19,0.19,0.015,M.glass,0,0.14,0,magnifier,24);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.035,0.045,0.42,M.wood,0,-0.24,0,magnifier,9);}
const ropeCoil=new THREE.Group();scene.add(ropeCoil);
{for(let i=0;i<3;i++){const t=mesh(new THREE.TorusGeometry(0.30-i*0.035,0.055,9,26),mat('#2a9a8a',0.9),0,-0.12+i*0.13,0,ropeCoil);t.rotation.x=Math.PI/2}
 const tail=cyl(0.04,0.04,0.55,mat('#2a9a8a',0.9),0.34,-0.32,0.1,ropeCoil,7);tail.rotation.z=0.5;
 const clip=mesh(new THREE.TorusGeometry(0.09,0.026,8,18),mat('#e07a1e',0.35,0.8),0.42,-0.55,0.12,ropeCoil);}
fossil.scale.setScalar(0.62);carabiner.scale.setScalar(0.55);helmet.scale.setScalar(0.68);ropeCoil.scale.setScalar(0.8);
const PROPS=[fossil,carabiner,helmet,mapBoard,magnifier,ropeCoil];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){if(prop===helmet)dy+=0.28;prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===fossil?0.22:prop===carabiner?0.13:prop===helmet?0.24:prop===mapBoard?0.22:prop===magnifier?0.10:0.27;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}

let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(noro,x1,z1,ry1);place(ben,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// Shot plan: types cycle hero/OTS/ECU-snap/crane/whip/dolly-Dutch per mandat; sets A0 B-40 C40 D80
const SETOFF=[0, 0, 0, 0, 0, 0, 0, 0, -40, -40, -40, -40, 40, 40, 40, 40, 40, 40, 80, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0];
const CARDS=[["NEVER WALK BAREFOOT!",72,"#ffe36b"],["TREES MADE OF STONE?!",72,"#ffffff"],["BECAUSE: A SEABED CARVED INTO KNIVES!",52,"#7fe8d8"],["TSINGY DE BEMARAHA, MADAGASCAR",58,"#ffe36b"],["PLEASE WEAR SHOES?",84,"#ffffff"],["WHERE ONE CANNOT WALK BAREFOOT",56,"#7fe8d8"],["100 METRES TALL",92,"#ffe36b"],["A BUILDING OF BLADES!",76,"#ffffff"],["ANCIENT SEA SEDIMENT",76,"#7fe8d8"],["200 MILLION YEARS AGO",76,"#ffe36b"],["A FOSSIL OCEAN FLOOR?",76,"#ffffff"],["FOSSILS HIDE IN THE ROCK",68,"#7fe8d8"],["UPLIFTED, SEA FELL AWAY",72,"#ffe36b"],["RAIN SHARPENED A PLATEAU?",68,"#ffffff"],["ACID RAIN FROM ABOVE",76,"#7fe8d8"],["GROUNDWATER FROM BELOW",72,"#ffe36b"],["ROCK SANDWICH ATTACK!",76,"#ffffff"],["CAVE ROOFS COLLAPSED",76,"#7fe8d8"],["MANAMBOLO GORGE",92,"#ffe36b"],["CROSS ON THAT BRIDGE?!",72,"#ffffff"],["CLIPPED IN + HARNESS",80,"#7fe8d8"],["LADDERS, CABLES, BRIDGES",68,"#ffe36b"],["ONE SLIP...?",96,"#ff8a6a"],["HELMETS + BOOTS CLOSED",72,"#7fe8d8"],["UNESCO 1990: SHARP STONES",64,"#ffe36b"],["LEMURS BETWEEN BLADES?",68,"#ffffff"],["SIFAKAS LEAP THE PINNACLES",60,"#7fe8d8"],["EVERY NICHE, NEW LIFE",76,"#ffe36b"],["A WILDLIFE FORTRESS?",80,"#ffffff"],["KEPT WILD BY BLADES",80,"#7fe8d8"],["VAZIMBA ANCESTRAL PLACES",64,"#ffe36b"],["SOFT WATER, STONE KNIVES?",68,"#ffffff"],["BOOTS ON, BEN!",96,"#7fe8d8"],["THE FOREST YOU CANNOT WALK BAREFOOT",48,"#ffe36b"]];
const TYPES=['hero','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','whip','dolly','crane','ots','ecu','crane','whip','hero','crane','ots','hero','ots','dolly','whip','crane','whip','hero','pullback'];
const PROPPLAN=[[carabiner,mapBoard],[mapBoard,carabiner],[fossil,mapBoard],[mapBoard,fossil],[carabiner,mapBoard],[fossil,carabiner],[mapBoard,carabiner],[mapBoard,helmet],[fossil,magnifier],[magnifier,fossil],[fossil,magnifier],[magnifier,fossil],[mapBoard,fossil],[helmet,mapBoard],[magnifier,helmet],[mapBoard,magnifier],[helmet,mapBoard],[ropeCoil,mapBoard],[mapBoard,ropeCoil],[carabiner,helmet],[carabiner,ropeCoil],[ropeCoil,carabiner],[helmet,carabiner],[helmet,carabiner],[mapBoard,helmet],[magnifier,mapBoard],[magnifier,mapBoard],[mapBoard,magnifier],[mapBoard,helmet],[fossil,mapBoard],[mapBoard,fossil],[fossil,helmet],[carabiner,helmet],[carabiner,mapBoard]];
for(let li=0;li<34;li++){
 shot(li,t=>{hideAll();const off=SETOFF[li],type=TYPES[li],sp=SPEAKER[li];
  const sway=Math.sin(t*1.7+li)*0.06;
  if(type==='crane'||type==='pullback'){
   if(off===0){duo(off-0.85,0.85,off+0.8,0.35,0.3,-0.5);place(tovo,off+0.55,-2.7,-0.3);
    crowd.slice(0,li===33?6:3).forEach((c,i)=>{place(c,off+(i%2?0.55:-0.55),-3.7-i*0.95,0.25);idle(c,t);face(c,li===33?'grin':'calm');if(li===33)wave(c,t+i*0.22)});}
   else{duo(off-1.5,0.85,off+1.35,0.35,0.3,-0.5);place(tovo,off+2.9,-0.7,-0.5);
    crowd.slice(0,li===33?6:3).forEach((c,i)=>{place(c,off-4.1+i*1.35,-0.7-(i%2)*0.9,0.3);idle(c,t);face(c,li===33?'grin':'calm');if(li===33)wave(c,t+i*0.22)});}
   idle(tovo,t);face(tovo,li===33?'grin':'calm');
  }else if(type==='ots'){
   duo(off-1.2,-1.05,off+0.4,-0.2,0.5,-0.25);
   place(tovo,off+(off===0?0.6:2.1),off===0?-2.6:-0.95,-0.55);idle(tovo,t);face(tovo,'calm');
  }else if(type==='ecu'){
   duo(off-0.55,-0.4,off+0.8,-1.05,0.55,-0.7);
   place(tovo,off+(off===0?0.6:2.2),off===0?-2.6:-0.7,-0.5);idle(tovo,t);face(tovo,'wide');
  }else if(type==='whip'){
   duo(off-1.05,0.2,off+1.1,-0.4,0.55,-0.8);
   place(tovo,off+(off===0?0.6:2.3),off===0?-2.7:-1.1,-0.5);idle(tovo,t);face(tovo,'wide');
  }else{
   duo(off-0.42+sway,0.55,off+0.95,-0.35,0.38,-0.55);
   place(tovo,off+(off===0?0.62:2.05),off===0?-2.55:-1.05,-0.5);idle(tovo,t);face(tovo,li%5===0?'wide':'calm');
  }
  idle(noro,t);idle(ben,t);
  face(noro,sp==='noro'?'grin':'calm');face(ben,sp==='ben'?'shout':'wide');
  if(li===20||li===29)face(noro,'shout');
  const [pa,pb]=PROPPLAN[li];
  holdProp(noro,pa,-0.18,0.92,0.52);holdProp(ben,pb,0.22,0.9,0.5);
  if(type==='whip'&&sp==='ben')wave(ben,t);
  if(li===33){wave(noro,t);wave(tovo,t+0.3)}
  if(sp==='ben'&&(type==='whip'||type==='ots'))bangAt=headC(ben).add(V(0.34,0.55,0));
  shadowR=type==='crane'||type==='pullback'?15:10;
  cardAt=[CARDS[li][0],290,CARDS[li][1],CARDS[li][2]];
  if(type==='hero')camMove(t,li,V(off+0.1,0.98,4.65),V(off+0.1,1.16,3.95),V(off+0.1,1.5,-2.1),V(off+0.12,1.56,-2.4),46);
  else if(type==='ots')camMove(t,li,V(off+1.85,1.78,3.8),V(off+1.3,1.64,3.0),V(off-0.35,1.56,-2.4),V(off-0.45,1.6,-2.8),43);
  else if(type==='ecu')camMove(t,li,V(off+1.1,2.0,4.05),V(off+0.8,1.88,3.15),V(off-0.4,1.52,-2.3),V(off-0.5,1.58,-2.7),42,0,33);
  else if(type==='crane')camMove(t,li,V(off,3.9,6.6),V(off,2.3,5.1),V(off,1.85,-3.2),V(off,1.9,-3.7),48);
  else if(type==='whip')whipCam(t,li,V(off-2.55,1.72,3.65),V(off+2.15,1.62,3.3),V(off-1.0,1.6,-2.0),V(off+0.8,1.6,-2.1),li%2?0.05:-0.05);
  else if(type==='dolly')camMove(t,li,V(off,2.55,7.4),V(off,3.45,8.9),V(off+0.1,1.68,-3.2),V(off+0.1,1.62,-3.7),50,0.05,36);
  else camMove(t,li,V(off,2.3,6.9),V(off,3.7,9.2),V(off,1.9,-3.4),V(off,1.82,-4.2),50,0,37);
 });
}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set('stone sharp name warns never walk barefoot grey trees because seabed water carved knives tsingy bemaraha madagascar shoes cannot tallest limestone pinnacles hundred metres thirty-storey building blades ancient sea sediment million years calcite jurassic lagoon fossil ocean floor marine fossils hide rock tectonic uplift raised groundwater caves fissures rain acidic dissolved grooves collapsed canyons towers manambolo river gorge bridge fixed routes clipped cables harness ladders steel suspension grand slip clip helmets boots closed unesco nineteen ninety lemurs decken sifakas leap crevices summit slope shaded endemic warning fortress wild tradition honours vazimba ancestral soft dance subscribe share forest'.split(' '));
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.72);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}

// ===== ANTI-MONOTON v2 (Kondo 14 Des 2026 03:41, skill poin 15) =====
// Tabel variasi: dialog ecu/low/ots/dutch/side/medium/benda/high;
// narasi wide-walk/top/crane-env/side-walk/benda/low-env/orbit.
// Aksi fisik nyata: jalan (clip walk), lompat, swap, OTS punggung, tunjuk benda.
const AMPROPS=PROPS;
const AMD=['ecu','low','ots','dutch','side','medium','benda','high'];
const AMN=['wide-walk','top','crane-env','side-walk','benda','low-env','orbit'];
const AMMODE=[];{let d=0,n=0;for(let li=0;li<FL.length;li++){
 if(li===0)AMMODE.push('hook');else if(li===FL.length-1)AMMODE.push('payoff');
 else if(SPEAKER[li]==='narr')AMMODE.push(AMN[n++%AMN.length]);
 else AMMODE.push(AMD[d++%AMD.length]);}}
function amWalk(c,t,dir){SR.clipAt(c,'walk',t*1.25+c.phase*3);
 c.root.rotation.y='z'==='z'?0.15:(dir>0?1.22:-1.22);c.root.updateMatrixWorld(true)}
function amStage(t,li){const mode=AMMODE[li];window.__amMode=mode;
 window.__amFace={ecu:0.38,low:0.27,ots:0.26,dutch:0.30,side:0.22,medium:0.25,benda:0.17,high:0.20}[mode]||0.25;
 window.__amOff=(li%2?0.38:-0.38);
 if(mode==='hook'||mode==='payoff')return;
 const u=eio(prog(t,li)),vis=ALL.filter(c=>c.root.visible);if(!vis.length)return;
 const cx=vis.reduce((s,c)=>s+c.root.position.x,0)/vis.length;
 const cz=vis.reduce((s,c)=>s+c.root.position.z,0)/vis.length;
 const dir=li%4<2?1:-1,hideProps=()=>AMPROPS.forEach(p=>p.visible=false);
 const walkMove=(c,k,span)=>{if('z'==='z'){c.root.position.z+=(u-0.5)*span;c.root.position.x+=(k-1)*0.35}
   else{c.root.position.x+=(u-0.5)*dir*span;c.root.position.z+=(k-1)*0.55}amWalk(c,t+k*0.4,dir)};
 if(['wide-walk','side-walk','crane-env','top','orbit','low-env'].includes(mode)){
  hideProps();vis.slice(0,3).forEach((c,k)=>walkMove(c,k,2.7-k*0.55));
  if(mode==='wide-walk')look(V(cx-dir*1.3,2.0,8.8-u*1.3),V(cx,1.45,cz-2.8),50);
  else if(mode==='side-walk')look(V(cx+dir*4.7,1.7,cz+3.6-u*0.9),V(cx,1.4,cz-0.8),46);
  else if(mode==='crane-env')look(V(cx-dir*2.6,5.4-u*1.7,9.6-u*1.7),V(cx,1.25,cz-3.4),52);
  else if(mode==='top')look(V(cx+dir*1.5,8.4-u*1.1,cz+4.8),V(cx,0.5,cz-1.6),50);
  else if(mode==='low-env')look(V(cx-dir*0.9,0.42,7.0-u*1.1),V(cx,1.95,cz-2.6),52);
  else{const a=-0.75+u*1.5,R=6.4;look(V(cx+Math.sin(a)*R,2.7+u*0.9,cz+Math.cos(a)*R),V(cx,1.45,cz-1.4),48)}
  shadowR=16;return}
 let sp=vis[0];
 if(typeof CHARMAP!=='undefined'&&CHARMAP[SPEAKER[li]]&&CHARMAP[SPEAKER[li]].root.visible)sp=CHARMAP[SPEAKER[li]];
 else if(SPEAKER[li]===SPEAKER[1]&&ALL[1].root.visible)sp=ALL[1];else if(ALL[0].root.visible)sp=ALL[0]
 const other=vis.find(c=>c!==sp)||sp,head=headC(sp),sx=sp.root.position.x,sz=sp.root.position.z;
 if(mode==='ecu'){other.root.position.x+=dir*1.5;other.root.position.z-=1.3;other.root.updateMatrixWorld(true);
  look(V(head.x+dir*0.52,head.y+0.16,sz+2.15-u*0.38),V(head.x-dir*0.24,head.y-0.30,sz-1.2),42)}
 else if(mode==='low'){hideProps();sp.root.position.y+=Math.sin(u*Math.PI)*0.34;sp.root.updateMatrixWorld(true);wave(sp,t);
  look(V(sx-dir*0.75,0.45,sz+3.7-u*0.55),V(sx,1.85,sz-1.6),48)}
 else if(mode==='ots'){hideProps();other.root.position.set(cx-dir*1.08,0,cz+2.2);
  other.root.rotation.y=Math.PI+dir*0.28;other.root.updateMatrixWorld(true);idle(other,t);
  look(V(cx-dir*0.5,1.66,cz+4.3-u*0.55),V(head.x,head.y-0.32,sz-1.4),44)}
 else if(mode==='dutch'){look(V(sx+dir*1.55,1.9,sz+3.4-u*0.65),V(head.x-dir*0.2,head.y-0.38,sz-1.2),44,0.13)}
 else if(mode==='side'){hideProps();sp.root.position.x+=(u-0.5)*dir*1.8;
  SR.clipAt(sp,'walk',t*1.25+sp.phase*3);sp.root.rotation.y=dir*0.95;sp.root.updateMatrixWorld(true);
  look(V(cx+dir*3.5,1.62,cz+3.3-u*0.5),V(sx,1.42,sz-1.0),45)}
 else if(mode==='medium'){const hx=vis[0].root.position.x;vis[0].root.position.x=vis[1]?vis[1].root.position.x:hx;
  if(vis[1])vis[1].root.position.x=hx;vis.forEach(c=>c.root.updateMatrixWorld(true));
  look(V(cx-dir*0.95,1.52,cz+4.5-u*0.75),V(cx+dir*0.25,1.48,cz-2.2),45)}
 else if(mode==='benda'){const prop=AMPROPS.filter(p=>p.visible).sort((a,b)=>a.position.distanceTo(sp.root.position)-b.position.distanceTo(sp.root.position))[0];
  if(prop){arm(sp,'Right',Lw(sp,-0.62,1.92,0.3),dirW(sp,-1,-0.2,0.3));
   look(V(prop.position.x+dir*0.55,prop.position.y+0.42,prop.position.z+1.95-u*0.32),
        V(prop.position.x-dir*0.18,prop.position.y+0.30,prop.position.z-0.9),44)}
  else look(V(sx+dir*0.6,1.7,sz+3.2-u*0.5),V(head.x,head.y-0.35,sz-1.2),44)}
 else if(mode==='high'){look(V(cx+dir*1.9,3.7-u*0.55,cz+4.7-u*0.6),V(cx,1.15,cz-2.4),48)}
 shadowR=13}

function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='noro'&&noro.root.visible)face(noro,'talk');if(sp==='ben'&&ben.root.visible)face(ben,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 rainGroup.position.y=-((t*2.6)%1.4);sifakas.forEach(s=>{s.g.position.y=s.y+Math.abs(Math.sin(t*1.6+s.ph))*0.35;s.g.position.x=s.x+Math.sin(t*0.8+s.ph)*0.18});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
