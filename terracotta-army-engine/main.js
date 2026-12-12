
// Video 171 Terracotta Army — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Wei vs doubter Chen). TANPA Tommy/Raka.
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
const SPEAKER=['wei','chen','wei','narr','chen','wei','narr','chen','wei','narr','chen','wei','narr','chen','wei','narr','chen','wei','narr','chen','wei','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#6f8fae');
scene.fog=new THREE.Fog('#93a9ba',30,110);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#cfe2f5','#8a7350',1.12);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.9);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.9;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.5;U.uTeal.value=0.05;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
// faces deadpan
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
// cast gaya baru
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.72,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#3a2b26',flatCloth:true,noodle:true,mitten:true};
const wei=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['stripes','#f6ead2'],hat:'nonla',hatCol:'#e3cf98'});
const chen=SR.build({...base,jacket:'#f6efe0',jacket2:'#2e4a6a',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#2e4a6a'],hat:'cap',hatCol:'#2e4a6a'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[wei,chen,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
// materials
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=23;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texDry=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a8845a';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#97744c','#b89468','#8a6a44','#c2a273'][i%4];g.fillRect(rnd()*w,rnd()*h,5,3)}
 g.strokeStyle='rgba(70,48,28,.65)';g.lineWidth=3;for(let i=0;i<26;i++){g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-0.5)*90;y+=(rnd()-0.5)*90;g.lineTo(x,y)}g.stroke()}},8,8);
const texEarth=canvasTex(512,512,(g,w,h)=>{const cols=['#9a7a52','#8a6c46','#a8895e','#7d6240','#b2946a'];for(let y=0;y<8;y++){g.fillStyle=cols[y%5];g.fillRect(0,y*64,w,64)}
 for(let i=0;i<1800;i++){g.fillStyle=['#6e5638','#c0a276','#86684a'][i%3];g.fillRect(rnd()*w,rnd()*h,6,4)}
 g.strokeStyle='rgba(60,42,24,.5)';for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}},5,2);
const texBrick=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8f7a5c';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#9c8668':'#847052';g.fillRect(x*128+((y%2)*64)-64+3,y*64+3,122,58)}},7,7);
const texClay=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9a7c5e';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#93765a','#a08062','#8a6e54','#aa8a6a'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*16,3+rnd()*10,rnd()*3,0,7);g.fill()}},2,2);
const texGrass=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a8a4e';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle=['#6a7c42','#8a9a58','#5e7038','#97a862'][i%4];g.fillRect(rnd()*w,rnd()*h,3,7)}},9,9);
const mat=(c,r=0.9,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={dry:mat('#ffffff',1,0,texDry),earth:mat('#ffffff',1,0,texEarth),brick:mat('#ffffff',0.95,0,texBrick),
 clay:mat('#ffffff',0.96,0,texClay),clay2:mat('#8a6e52',0.96),clay3:mat('#a8896a',0.96),darkclay:mat('#6e5844',0.97),
 grass:mat('#ffffff',1,0,texGrass),leaf:mat('#4a7a42',0.95),leaf2:mat('#5e8c4c',0.95),trunk:mat('#6a4a30',0.95),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#33261c',0.9),white:mat('#f6f1e4',0.75),
 straw:mat('#d9b96a',0.95),stone:mat('#9a8a76',0.95),metal:mat('#7a8288',0.45,0.7),bronze:mat('#a87c34',0.4,0.8),
 red:mat('#b03a2a',0.85),green:mat('#2e7a5c',0.85),purple:mat('#6a4a8a',0.85),blue:mat('#2e5a9a',0.85),
 skin:mat('#c98a62',0.85),black:mat('#241c18',0.9),roof:mat('#8a4a34',0.92),wall:mat('#c9b18c',0.95)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a7aa8');gr.addColorStop(0.55,'#9ab8d0');gr.addColorStop(1,'#f2d9ae');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(220,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sd=sph(7,new THREE.MeshBasicMaterial({color:'#ffdf8a',fog:false}),-70,62,-120,scene);sd.castShadow=false;}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=84;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>26){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='40px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.6,M.wood,-0.8*scale,-1.2*scale,-0.05,g);cyl(0.05,0.06,1.6,M.wood,0.8*scale,-1.2*scale,-0.05,g);return g}
const animGears=[],animPtr=[],bubbles=[],planets=[];
// --- terracotta warrior (ref: lamellar armor, robe skirt, side topknot, mustache, scarf) ---
function warrior(x,z,parent,o={}){const s=o.s||1,det=o.det!==false,paint=o.paint||null,v=o.v||0;
 const g=new THREE.Group();g.position.set(x,o.y||0,z);g.rotation.y=o.ry||0;g.scale.setScalar(s);parent.add(g);
 const clayM=paint?M.skin:M.clay, robeM=paint?[M.red,M.green,M.purple,M.blue][v%4]:M.clay3, armM=paint?M.darkclay:M.clay2;
 for(const sd of[-1,1]){cyl(0.11,0.13,0.72,armM,sd*0.17,0.36,0,g,10);const sh=box(0.2,0.11,0.36,M.darkclay,sd*0.17,0.055,0.07,g);}
 const skirt=cyl(0.34,0.46,0.72,robeM,0,1.02,0,g,14);skirt.scale.z=0.78;
 const torso=cyl(0.36,0.33,0.72,armM,0,1.68,0,g,14);torso.scale.z=0.74;
 if(det){for(let r=0;r<4;r++)for(let cix=0;cix<4;cix++){const px=-0.24+cix*0.16,py=1.44+r*0.17;
   const pl=box(0.145,0.15,0.035,paint?M.bronze:M.clay3,px,py,0.245-Math.abs(px)*0.18,g);pl.rotation.y=-px*0.55;
   sph(0.02,M.darkclay,px,py+0.045,0.27-Math.abs(px)*0.18,g);}
  const belt=mesh(new THREE.TorusGeometry(0.35,0.045,8,20),M.darkclay,0,1.34,0,g);belt.rotation.x=Math.PI/2;belt.scale.set(1,0.78,1);}
 for(const sd of[-1,1]){const pad=sph(0.19,armM,sd*0.4,1.94,0,g);pad.scale.set(1,0.72,0.9);
  const up=cyl(0.095,0.085,0.55,robeM,sd*0.47,1.62,0.02,g,10);up.rotation.z=sd*0.16;
  const fo=cyl(0.08,0.07,0.5,clayM,sd*0.5,1.16,0.1,g,10);fo.rotation.x=-0.5;fo.rotation.z=sd*0.1;
  sph(0.09,clayM,sd*0.51,0.94,0.22,g);}
 cyl(0.13,0.16,0.24,clayM,0,2.12,0,g,12);
 const scarf=mesh(new THREE.TorusGeometry(0.19,0.075,9,18),paint?M.white:M.clay3,0,2.08,0.02,g);scarf.rotation.x=Math.PI/2-0.25;scarf.scale.set(1,0.85,1);
 const head=sph(0.27,clayM,0,2.42,0,g);head.scale.set(0.92,1.08,0.95);
 if(det){for(const sd of[-1,1]){sph(0.07,clayM,sd*0.25,2.42,0,g);
   const eye=sph(0.032,M.black,sd*0.095,2.47,0.24,g);eye.scale.set(1.5,0.55,0.5);
   const brow=box(0.13,0.035,0.03,M.black,sd*0.1,2.56,0.24,g);brow.rotation.z=sd*-0.18;}
  const nose=box(0.07,0.15,0.08,clayM,0,2.38,0.26,g);
  for(const sd of[-1,1]){const mu=box(0.13,0.04,0.035,M.black,sd*0.075,2.27,0.245,g);mu.rotation.z=sd*(0.35+v*0.08);}
  box(0.11,0.028,0.03,M.darkclay,0,2.2,0.25,g);}
 const hair=sph(0.28,paint?M.black:M.darkclay,0,2.52,-0.045,g);hair.scale.set(0.94,0.82,0.96);
 const bunSide=v%2?1:-1;const bun=sph(0.13,paint?M.black:M.darkclay,bunSide*0.17,2.74,-0.02,g);bun.scale.set(1.15,0.85,1);
 const band=mesh(new THREE.TorusGeometry(0.24,0.035,8,20),paint?M.red:M.clay2,0,2.62,0,g);band.rotation.x=Math.PI/2-0.18;
 return g}
function warriorHead(x,y,z,parent,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const mound=sph(0.62,M.earth,0,-0.18,0,g);mound.scale.set(1.25,0.5,1.1);
 const neck=cyl(0.2,0.3,0.5,M.clay,0,0.18,0,g,12);
 const scarf=mesh(new THREE.TorusGeometry(0.3,0.11,9,18),M.clay3,0,0.34,0.02,g);scarf.rotation.x=Math.PI/2-0.2;
 const head=sph(0.42,M.clay,0,0.78,0,g);head.scale.set(0.92,1.08,0.95);
 for(const sd of[-1,1]){sph(0.1,M.clay,sd*0.38,0.78,0,g);
  const eye=sph(0.05,M.black,sd*0.145,0.86,0.37,g);eye.scale.set(1.5,0.55,0.5);
  const brow=box(0.2,0.05,0.045,M.black,sd*0.155,0.99,0.37,g);brow.rotation.z=sd*-0.18;
  const mu=box(0.2,0.055,0.05,M.black,sd*0.115,0.56,0.38,g);mu.rotation.z=sd*0.35;}
 box(0.1,0.23,0.12,M.clay,0,0.72,0.4,g);box(0.17,0.04,0.045,M.darkclay,0,0.45,0.39,g);
 const hair=sph(0.43,M.darkclay,0,0.93,-0.07,g);hair.scale.set(0.94,0.82,0.96);
 const bun=sph(0.2,M.darkclay,-0.26,1.28,-0.03,g);bun.scale.set(1.15,0.85,1);
 const band=mesh(new THREE.TorusGeometry(0.37,0.05,8,20),M.clay2,0,1.09,0,g);band.rotation.x=Math.PI/2-0.18;
 for(let i=0;i<7;i++){const r=mesh(new THREE.DodecahedronGeometry(0.1+rnd()*0.12),M.earth,-0.7+rnd()*1.4,0.02,-0.5+rnd()*1.0,g);r.rotation.set(rnd()*3,rnd()*3,0)}
 return g}
function horse(x,z,parent,o={}){const g=new THREE.Group();g.position.set(x,o.y||0,z);g.rotation.y=o.ry||0;g.scale.setScalar(o.s||1);parent.add(g);
 const body=sph(0.62,M.clay,0,1.32,0,g);body.scale.set(0.78,0.82,1.55);
 const chest=sph(0.46,M.clay,0,1.34,0.78,g);const rump=sph(0.48,M.clay,0,1.36,-0.8,g);
 const neck=cyl(0.24,0.36,0.95,M.clay,0,1.82,1.05,g,12);neck.rotation.x=0.62;
 const headG=new THREE.Group();headG.position.set(0,2.18,1.42);headG.rotation.x=0.5;g.add(headG);
 const skull=sph(0.27,M.clay,0,0,0,headG);skull.scale.set(0.8,0.95,1.15);
 const muzzle=cyl(0.13,0.19,0.55,M.clay3,0,-0.1,0.42,headG,12);muzzle.rotation.x=Math.PI/2-0.25;
 for(const sd of[-1,1]){const ear=mesh(new THREE.ConeGeometry(0.07,0.26,8),M.clay2,sd*0.13,0.32,-0.08,headG);ear.rotation.z=sd*-0.25;
  sph(0.04,M.black,sd*0.17,0.06,0.2,headG);}
 const mane=box(0.09,1.0,0.34,M.darkclay,0,1.95,0.82,g);mane.rotation.x=0.62;
 for(const sx of[-0.3,0.3])for(const sz of[0.68,-0.7]){cyl(0.11,0.085,1.15,M.clay,sx,0.58,sz,g,10);box(0.19,0.1,0.26,M.darkclay,sx,0.05,sz+0.03,g);}
 const tail=cyl(0.05,0.11,0.85,M.darkclay,0,1.15,-1.28,g,8);tail.rotation.x=-0.35;
 const strap=mesh(new THREE.TorusGeometry(0.52,0.045,8,22),M.darkclay,0,1.34,0.55,g);strap.scale.set(0.85,1,1);
 box(0.72,0.1,0.8,M.clay2,0,1.86,-0.05,g);
 return g}
function chariot(x,z,parent,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(1.7,0.14,1.25,M.wood,0,0.95,0,g);
 box(1.7,0.62,0.1,M.wood2,0,1.3,0.58,g);box(1.7,0.62,0.1,M.wood2,0,1.3,-0.58,g);
 box(0.1,0.62,1.25,M.wood2,-0.8,1.3,0,g);box(0.1,0.62,1.25,M.wood2,0.8,1.3,0,g);
 for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*0.95,0.85,0);w.rotation.y=Math.PI/2;g.add(w);
  mesh(new THREE.TorusGeometry(0.82,0.07,10,36),M.wood,0,0,0,w);
  for(let i=0;i<8;i++){const sp=cyl(0.035,0.035,1.55,M.wood2,0,0,0,w,8);sp.rotation.z=i*Math.PI/8*2;}
  const hub=cyl(0.16,0.16,0.22,M.bronze,0,0,0,w,12);hub.rotation.x=Math.PI/2;}
 cyl(0.06,0.06,2.1,M.wood,0,0.85,0,g,10).rotation.z=Math.PI/2;
 const shaft=cyl(0.05,0.05,2.6,M.wood,0,1.05,1.75,g,10);shaft.rotation.x=Math.PI/2-0.12;
 for(const sx of[-0.7,0.7])cyl(0.04,0.04,1.5,M.wood,sx,1.95,-0.45,g,8);
 const canopy=cyl(1.25,1.35,0.12,M.straw,0,2.72,-0.1,g,20);canopy.scale.z=0.78;
 const capTop=mesh(new THREE.ConeGeometry(0.5,0.35,14),M.roof,0,2.95,-0.1,g);
 warrior(0,0.05,g,{s:0.92,y:1.02,v:3});
 return g}
function shovel(x,y,z,parent,rz=0.5,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(0,ry,rz);parent.add(g);
 cyl(0.052,0.052,1.5,M.wood2,0,0.55,0,g,10);
 const blade=box(0.38,0.5,0.06,M.metal,0,-0.42,0,g);blade.rotation.x=0.15;
 const grip=mesh(new THREE.TorusGeometry(0.11,0.03,8,16),M.wood,0,1.36,0,g);return g}
function bucket(x,z,parent,y=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 cyl(0.24,0.19,0.42,M.wood2,0,0.21,0,g,14);
 const rim=mesh(new THREE.TorusGeometry(0.24,0.03,8,20),M.metal,0,0.42,0,g);rim.rotation.x=Math.PI/2;
 const hd=mesh(new THREE.TorusGeometry(0.24,0.025,8,20,Math.PI),M.metal,0,0.42,0,g);return g}
function tree(x,z,parent,s=1,pine=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.14,0.22,1.8,M.trunk,0,0.9,0,g,9);
 if(pine){for(let i=0;i<3;i++){const c=mesh(new THREE.ConeGeometry(1.25-i*0.3,1.5,12),M.leaf,0,2.1+i*0.85,0,g);}}
 else{for(let i=0;i<5;i++){const b=sph(0.85,M.leaf,(rnd()-0.5)*1.3,2.5+rnd()*0.9,(rnd()-0.5)*1.3,g);b.scale.y=0.82;}}
 return g}
function pots(x,z,parent,n=6){for(let i=0;i<n;i++){const px=x+(rnd()-0.5)*2.4,pz=z+(rnd()-0.5)*1.8;
 const p=sph(0.24+rnd()*0.14,i%2?M.clay2:M.clay3,px,0.26,pz,parent);p.scale.y=1.15;
 cyl(0.11,0.15,0.2,M.clay2,px,0.58,pz,parent,10);}}
// SET A ladang kering + lubang sumur (x0)
const field=new THREE.Group();scene.add(field);
{const fl=mesh(new THREE.CircleGeometry(19,40),M.dry,0,-0.03,-4,field);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 for(let i=0;i<9;i++){const hill=sph(6+rnd()*5,M.grass,-26+i*6.5,-2.6,-26-rnd()*6,field);hill.scale.y=0.42;hill.castShadow=false;}
 // barisan tanaman kering
 for(let r=0;r<6;r++)for(let i=0;i<26;i++){const x=-11+i*0.88+(r%2)*0.4,z=-9.5+r*1.15;
   if(Math.abs(x)<3.4&&z>-6)continue;
   const st=cyl(0.02,0.035,0.85,M.straw,x,0.42,z,field,5);st.rotation.z=(rnd()-0.5)*0.35;
   const hd=mesh(new THREE.ConeGeometry(0.09,0.34,7),mat('#c9a24e',0.95),x,0.95,z,field);hd.rotation.z=(rnd()-0.5)*0.4;}
 // lubang sumur galian + kepala prajurit hero
 const hole=cyl(1.05,0.8,0.5,M.dark,0,0.02,-2.5,field,22);
 const rim=mesh(new THREE.TorusGeometry(1.12,0.24,10,26),M.earth,0,0.16,-2.5,field);rim.rotation.x=Math.PI/2;rim.scale.set(1,1,0.55);
 warriorHead(0.15,0.28,-2.55,field,1.05,0.12);
 shovel(-2.6,0.7,-3.4,field,-0.8,0.5);
 bucket(2.0,-1.15,field);bucket(-2.25,-1.5,field);
 for(let i=0;i<16;i++){const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.26),M.earth,-3.4+rnd()*6.8,0.14,-4.6+rnd()*3.6,field);r.rotation.set(rnd()*3,rnd()*3,0)}
 pots(-4.6,-3.4,field,5);pots(4.8,-4.2,field,4);
 // tiga wajah berbeda (shot 3) di galian samping
 warrior(-3.1,-5.6,field,{s:0.95,v:0});warrior(-1.85,-5.75,field,{s:1.02,v:1});warrior(-0.6,-5.6,field,{s:0.9,v:2,paint:true});
 // rumah petani + pagar + pohon
 const house=new THREE.Group();house.position.set(-7.6,0,-8.6);house.rotation.y=0.35;field.add(house);
 box(3.6,2.1,2.6,M.wall,0,1.05,0,house);const rf=mesh(new THREE.ConeGeometry(2.9,1.3,4),M.roof,0,2.75,0,house);rf.rotation.y=Math.PI/4;rf.scale.set(1.15,1,0.85);
 box(0.8,1.4,0.1,M.wood,0,0.7,1.32,house);box(0.8,0.8,0.1,M.dark,-1.1,1.3,1.32,house);box(0.8,0.8,0.1,M.dark,1.1,1.3,1.32,house);
 for(let i=0;i<12;i++){box(0.12,1.0,0.12,M.wood,-6.5+i*1.18,0.5,-6.9,field)}
 box(13.4,0.1,0.08,M.wood2,0,0.82,-6.9,field);box(13.4,0.1,0.08,M.wood2,0,0.42,-6.9,field);
 tree(6.8,-7.6,field,1.25);tree(-5.4,-10.5,field,1.05);tree(9.2,-4.6,field,0.95);tree(-9.6,-4.2,field,1.1);
 board('1974',3.9,2.35,-6.2,-0.18,1.0,field,'DRY FIELD');
 board('WELL',-4.3,2.2,-6.0,0.2,0.92,field,'NO WATER YET');
 // cutaway terkubur di kanan ladang (shot 16): dinding tanah + barisan di bawah
 const cut=new THREE.Group();cut.position.set(6.4,0,-2.2);cut.rotation.y=-0.32;field.add(cut);
 box(5.6,0.35,2.6,M.dry,0,2.55,0,cut);
 box(5.6,2.6,0.4,M.earth,0,1.15,-1.25,cut);box(0.4,2.6,2.6,M.earth,-2.7,1.15,0,cut);box(0.4,2.6,2.6,M.earth,2.7,1.15,0,cut);
 box(5.6,0.25,2.6,M.brick,0,-0.1,0,cut);
 for(let i=0;i<4;i++)warrior(-1.9+i*1.25,-0.35,cut,{s:0.82,v:i,det:i%2===0});
 for(let i=0;i<3;i++)warriorHead(-1.3+i*1.3,0.05,0.75,cut,0.62,i);
}
// SET B pit museum barisan (x+40)
const pit=new THREE.Group();pit.position.x=40;scene.add(pit);
{const fl=mesh(new THREE.CircleGeometry(19,40),M.brick,0,-0.04,-4,pit);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // dinding tanah pit berlapis
 box(21,5.2,1.2,M.earth,0,2.6,-11.5,pit);box(1.2,5.2,20,M.earth,-10,2.6,-2,pit);box(1.2,5.2,20,M.earth,10,2.6,-2,pit);
 box(21,0.7,2.2,M.dry,0,5.4,-11.5,pit);
 for(let i=0;i<7;i++){const beam=box(0.35,0.35,19,M.wood,-8.4+i*2.8,6.4,-2.5,pit);beam.castShadow=false;}
 box(21,0.3,20,mat('#6a7a86',0.8),0,6.85,-2.5,pit).castShadow=false;
 for(let i=0;i<6;i++)box(2.6,0.12,3.4,new THREE.MeshBasicMaterial({color:'#ffe9b8'}),-7.5+i*3,6.68,-4,pit).castShadow=false;
 // punggungan tanah antar parit
 for(const rx of[-6.2,-2.1,2.1,6.2]){const ridge=box(1.15,1.5,15,M.earth,rx,0.75,-4.2,pit);}
 // barisan prajurit: depan detail, belakang sederhana
 const cols=[-8.2,-4.15,0,4.15,8.2];
 cols.forEach((cx,ci)=>{for(let r=0;r<7;r++){if(ci===2&&r>=3)continue;const z=-9.6+r*1.55;
   warrior(cx+(r%2?0.32:-0.32),z,pit,{s:0.94+((ci+r)%3)*0.05,v:ci+r,det:r>=4});}});
 // kuda + kereta di tengah depan
 horse(-1.55,-0.7,pit,{s:0.92,ry:0.1});horse(-0.52,-0.85,pit,{s:0.92,ry:0.03});
 horse(0.52,-0.85,pit,{s:0.92,ry:-0.03});horse(1.55,-0.7,pit,{s:0.92,ry:-0.1});
 chariot(0,-3.6,pit,0,0.95);
 // prajurit cat vs coklat (shot 12) di kanan depan
 warrior(6.9,0.6,pit,{s:1.05,v:1,paint:true});warrior(8.25,0.6,pit,{s:1.05,v:2});
 board('3 PITS',-6.4,3.1,-10.6,0.12,1.05,pit,'UNDERGROUND');
 board('8,000',5.9,3.2,-10.6,-0.12,1.05,pit,'WARRIORS');
 board('LINTONG',0,3.9,-10.7,0,1.0,pit,'EXCAVATED');
 pots(-8.6,1.8,pit,5);pots(8.7,-3.4,pit,4);
 for(let i=0;i<14;i++){const r=mesh(new THREE.DodecahedronGeometry(0.16+rnd()*0.3),M.earth,-9+rnd()*18,0.16,1.5+rnd()*3.4,pit);r.rotation.set(rnd()*3,rnd()*3,0)}
}
// SET C bengkel pengrajin Qin (x-40)
const shop=new THREE.Group();shop.position.x=-40;scene.add(shop);
{const fl=mesh(new THREE.CircleGeometry(19,40),M.brick,0,-0.03,-3,shop);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(19,6.4,0.6,M.wall,0,3.2,-9.4,shop);
 const roofM=mesh(new THREE.ConeGeometry(9.5,2.6,4),M.roof,0,7.6,-9.2,shop);roofM.rotation.y=Math.PI/4;roofM.scale.set(1.25,1,0.42);
 for(let i=0;i<5;i++){cyl(0.24,0.28,5.6,M.wood,-7.6+i*3.8,2.8,-7.6,shop,12);}
 box(16.5,0.4,0.5,M.wood,0,5.75,-7.6,shop);
 // kiln
 const kiln=new THREE.Group();kiln.position.set(-6.2,0,-4.6);shop.add(kiln);
 const dome=sph(1.7,M.clay2,0,0.7,0,kiln);dome.scale.y=0.95;
 cyl(0.42,0.55,1.5,M.clay3,0,2.35,0,kiln,12);
 const mouth=sph(0.55,new THREE.MeshBasicMaterial({color:'#ff8a3a'}),0,0.62,1.42,kiln);mouth.scale.set(1,0.85,0.4);mouth.castShadow=false;
 // meja kerja + kepala + pot cat
 box(5.4,0.18,1.8,M.wood2,0.6,0.95,-3.2,shop);for(const sx of[-1.8,0.6,3.0])box(0.18,0.95,1.5,M.wood,sx,0.48,-3.2,shop);
 warriorHead(-0.9,1.02,-3.3,shop,0.72,0.2);warriorHead(1.15,1.02,-3.45,shop,0.66,-0.25);
 const paintCols=[M.red,M.green,M.purple,M.blue,M.straw];
 paintCols.forEach((pm,i)=>{cyl(0.2,0.16,0.3,pm,2.0+i*0.48,1.2,-2.75,shop,12);});
 // prajurit dicat warna-warni + satu coklat
 warrior(-2.6,-1.9,shop,{s:1.02,v:0,paint:true});warrior(-1.15,-2.15,shop,{s:1.08,v:1,paint:true});
 warrior(3.6,-2.0,shop,{s:1.02,v:2,paint:true});warrior(5.05,-2.2,shop,{s:0.98,v:3});
 horse(6.6,-4.8,shop,{s:0.9,ry:-0.7});
 // rak kepala
 box(4.2,0.14,0.9,M.wood,-5.2,1.5,-7.9,shop);box(4.2,0.14,0.9,M.wood,-5.2,2.6,-7.9,shop);
 for(let i=0;i<4;i++){warriorHead(-6.7+i*1.05,1.56,-7.9,shop,0.5,i*0.4);warriorHead(-6.7+i*1.05,2.66,-7.9,shop,0.5,i*0.7);}
 board('PAINTED',3.9,3.3,-7.2,-0.14,1.0,shop,'BRIGHT COLORS');
 board('QIN WORKSHOP',-2.2,4.15,-7.4,0.1,0.95,shop,'2,200 YEARS AGO');
 pots(6.9,-1.6,shop,6);pots(-7.8,-1.8,shop,5);
 tree(8.6,-6.4,shop,1.1,true);tree(-9.0,-6.0,shop,1.0,true);
}
// SET D gunduk makam kaisar + penjaga (x+80)
const tomb=new THREE.Group();tomb.position.x=80;scene.add(tomb);
{const fl=mesh(new THREE.CircleGeometry(19,40),M.grass,0,-0.03,-4,tomb);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const mound=sph(11,M.grass,0,-3.4,-17,tomb);mound.scale.set(1.35,0.62,0.9);
 const mound2=sph(7,M.leaf2,-13,-2.6,-14,tomb);mound2.scale.set(1.2,0.55,0.9);
 for(let i=0;i<26;i++){tree(-15+rnd()*30,-13.5+rnd()*5.5,tomb,0.5+rnd()*0.35,true);}
 for(let i=0;i<6;i++)box(4.6-i*0.35,0.32,1.0,M.stone,0,0.16+i*0.3,-6.6-i*0.85,tomb);
 box(2.2,2.6,0.5,M.stone,0,1.3,-10.6,tomb);
 board('QIN SHI HUANG',-4.6,2.7,-7.6,0.22,1.05,tomb,'FIRST EMPEROR');
 board('AFTERLIFE',4.9,2.55,-7.4,-0.22,0.98,tomb,'GUARDED');
 for(let r=0;r<3;r++)for(let i=0;i<11;i++){const x=-6.4+i*1.28+(r%2)*0.5;
   if(Math.abs(x)<1.5)continue;
   warrior(x,-4.9-r*1.45,tomb,{s:0.96,v:i+r,det:r===0});}
 horse(-4.4,-2.2,tomb,{s:0.92,ry:0.5});horse(4.6,-2.4,tomb,{s:0.92,ry:-0.5});
 tree(-8.8,-4.4,tomb,0.95,true);tree(9.0,-4.2,tomb,0.9,true);tree(-10.5,-1.5,tomb,0.9);tree(10.6,-1.2,tomb,0.95);
 for(let i=0;i<40;i++){const st=cyl(0.02,0.035,0.7,M.straw,-11+rnd()*22,0.35,-5.5+rnd()*6,tomb,5);st.rotation.z=(rnd()-0.5)*0.3;}
}
const heldShovel=new THREE.Group();heldShovel.position.y=-10;scene.add(heldShovel);heldShovel.visible=false;heldShovel.scale.setScalar(0.62);
{const hd=mesh(new THREE.TorusGeometry(0.13,0.04,9,18),M.wood,0,0,0,heldShovel);
 cyl(0.075,0.075,1.35,mat('#c98a4a',0.8),0,-0.72,0,heldShovel,12);
 cyl(0.075,0.065,0.22,M.metal,0,-1.42,0,heldShovel,12);
 const bl=box(0.42,0.52,0.06,M.metal,0,-1.72,0,heldShovel);bl.rotation.x=0.12;
 const tip=mesh(new THREE.ConeGeometry(0.21,0.3,4),M.metal,0,-2.05,0,heldShovel);tip.rotation.x=Math.PI;tip.scale.z=0.25;}
const heldBucket=new THREE.Group();heldBucket.position.y=-10;scene.add(heldBucket);heldBucket.visible=false;
{const hd=mesh(new THREE.TorusGeometry(0.3,0.035,9,22,Math.PI),M.metal,0,-0.34,0,heldBucket);
 cyl(0.32,0.25,0.52,mat('#8a97a3',0.45,0.65),0,-0.62,0,heldBucket,16);
 const rim=mesh(new THREE.TorusGeometry(0.32,0.04,9,22),M.metal,0,-0.36,0,heldBucket);rim.rotation.x=Math.PI/2;
 const band=mesh(new THREE.TorusGeometry(0.29,0.03,8,22),M.metal,0,-0.72,0,heldBucket);band.rotation.x=Math.PI/2;
 const water=cyl(0.29,0.29,0.03,mat('#3a6a8a',0.25,0.1),0,-0.4,0,heldBucket,16);}
// camera + shots
let focus=V(0,1,0),shadowR=11,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;heldShovel.visible=false;heldBucket.visible=false;window.__hold=null}
function duo(x1,z1,x2,z2,ry1,ry2){place(wei,x1,z1,ry1);place(chen,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.62,-0.35,0.78,-0.85,0.42,-0.55);idle(wei,t);idle(chen,t);{const gp=Lw(wei,0.44,1.42,0.36);arm(wei,'Left',gp);arm(wei,'Right',Lw(wei,-0.5,1.25,0.3));heldShovel.visible=true;heldShovel.position.copy(gp);heldShovel.rotation.set(0.08,0.4,0.1)}face(wei,'grin');face(chen,'wide');
 crowd.slice(0,2).forEach((c,i)=>{place(c,-1.85+i*3.7,-3.3,-0.3+i*0.6);idle(c,t);face(c,'wide')});
 camMove(t,0,V(0.05,1.35,3.75),V(0.0,1.42,3.15),V(0.05,1.32,-1.2),V(0.02,1.38,-1.35),46);shadowR=11;cardAt=['8,000 SOLDIERS',300,104,'#ffe36b']});
shot(1,t=>{hideAll();duo(-0.68,-1.35,0.62,-0.45,-0.35,-0.55);idle(wei,t);idle(chen,t);face(chen,'smug');face(wei,'calm');pointAt(chen,V(0.15,1.15,-2.55),'Left');
 {const u=prog(t,1),w=u<0.35?eio(u/0.35)*0.25:u<0.62?0.25+eio((u-0.35)/0.27)*0.6:0.85+eio((u-0.62)/0.38)*0.15;look(vl(V(2.15,1.6,3.15),V(1.45,1.5,2.35),w),vl(V(-0.7,1.3,-1.3),V(0.0,1.25,-1.25),w),42,Math.sin(u*Math.PI)*0.07)}shadowR=9;bangAt=headC(chen).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(wei,-2.58,-3.75,0.6);idle(wei,t);face(wei,'grin');pointAt(wei,V(-1.85,2.1,-5.75));
 place(chen,-1.12,-3.85,-0.6);idle(chen,t);face(chen,'wide');
 camMove(t,2,V(-1.55,1.85,0.9),V(-1.7,1.8,0.0),V(-1.85,1.7,-4.6),V(-1.88,1.75,-4.9),43);shadowR=10;cardAt=['OWN FACE',315,112,'#ffe36b']});
shot(3,t=>{hideAll();duo(-0.95,0.15,0.95,-0.15,0.45,-0.5);idle(wei,t);idle(chen,t);face(wei,'calm');face(chen,'calm');pointAt(wei,V(0,0.4,-2.5));
 crowd.forEach((c,i)=>{place(c,-4.6+i*1.55,-3.9-(i%2)*0.9,0.3);idle(c,t);face(c,'calm')});
 camMove(t,3,V(0.15,2.9,7.0),V(0,2.35,5.7),V(0,1.15,-2.8),V(0,1.2,-3.1),50);shadowR=15;cardAt=['1974',330,118,'#ffe36b']});
shot(4,t=>{hideAll();duo(-0.85,-0.7,0.5,-0.35,0.5,-0.8);idle(wei,t);idle(chen,t);face(chen,'shout');face(wei,'calm');
 {const gp=Lw(chen,0.66,1.30,0.42);arm(chen,'Left',gp);arm(chen,'Right',Lw(chen,-0.55,1.15,0.2));heldBucket.visible=true;heldBucket.position.copy(gp);heldBucket.rotation.set(0,0.5,0.06)}
 camMove(t,4,V(-1.7,1.65,3.6),V(-1.4,1.58,3.0),V(0.05,1.4,-1.2),V(0.0,1.42,-1.35),44);shadowR=10;bangAt=headC(chen).add(V(0.3,0.52,0))});
shot(5,t=>{hideAll();place(wei,1.15,-0.95,-0.6);idle(wei,t);face(wei,'grin');
 {const bob=Math.sin(t*4.2)*0.09,gp=V(0.32,1.28+bob,-1.72);arm(wei,'Left',gp);arm(wei,'Right',V(0.14,0.95+bob,-1.92));
 heldShovel.visible=true;heldShovel.position.copy(gp);heldShovel.rotation.set(0.5,-0.3,0.4)}
 place(chen,-1.3,-1.2,0.65);idle(chen,t);face(chen,'wide');
 {const u=prog(t,5),sn=clamp(u/0.16),se=1-Math.pow(1-sn,3),z=clamp(0.14*u+0.86*se);look(vl(V(2.2,1.95,3.4),V(1.65,1.8,2.5),z),V(0.45,1.2+0.03*u,-2.0),48-9*se-1.5*u,0.01*u)}shadowR=9;cardAt=['CLAY HEAD!',315,108,'#ffe36b']});
shot(6,t=>{hideAll();duo(39.1,3.5,40.9,3.25,0.45,-0.5);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'wide');pointAt(wei,V(40,1.6,-5));
 crowd.slice(0,4).forEach((c,i)=>{place(c,37.6+i*0.62,1.1-i*0.55,0.5);idle(c,t);face(c,'wide')});
 camMove(t,6,V(40.2,5.6,11.2),V(40.05,3.2,8.2),V(40,1.45,-2.6),V(40,1.5,-3.2),52);shadowR=16;cardAt=['3 PITS',320,118,'#ffe36b']});
shot(7,t=>{hideAll();duo(39.15,2.0,40.85,1.7,0.5,-0.65);idle(wei,t);idle(chen,t);face(chen,'wide');face(wei,'calm');wave(chen,t);
 {const u=eio(prog(t,7));look(vl(V(41.15,1.7,5.2),V(41.75,1.85,7.0),u),V(40,1.52,-0.75),52-15*u,0.065*u)}shadowR=12;bangAt=headC(chen).add(V(0.3,0.55,0))});
shot(8,t=>{hideAll();duo(39.0,2.7,41.0,2.45,0.55,-0.6);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'wide');pointAt(wei,V(40,1.5,1.2));
 camMove(t,8,V(40,2.8,9.6),V(40,2.3,7.9),V(40,1.5,-1.6),V(40,1.55,-2.1),50);shadowR=15;cardAt=['HORSES + CHARIOTS',295,82,'#ffe36b']});
shot(9,t=>{hideAll();duo(-40.95,0.35,-39.1,0.05,0.55,-0.65);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'wide');pointAt(wei,V(-41.15,2.0,-2.1));
 crowd.slice(0,4).forEach((c,i)=>{place(c,-43.6+i*1.55,-4.7-(i%2)*0.7,0.28);idle(c,t);face(c,'calm')});
 camMove(t,9,V(-40,2.75,6.6),V(-40,2.3,5.3),V(-40,1.55,-2.2),V(-40,1.6,-2.6),50);shadowR=14;cardAt=['PAINTED!',320,112,'#7fe8d8']});
shot(10,t=>{hideAll();duo(46.75,1.9,47.9,1.55,0.55,-0.8);idle(wei,t);idle(chen,t);face(chen,'smug');face(wei,'calm');pointAt(chen,V(48.25,1.9,0.6),'Left');
 camMove(t,10,V(48.3,1.8,6.2),V(47.95,1.72,5.4),V(47.2,1.55,0.2),V(47.15,1.58,-0.1),44);shadowR=11;bangAt=headC(chen).add(V(0.3,0.52,0))});
shot(11,t=>{hideAll();place(wei,46.9,2.25,0.6);idle(wei,t);face(wei,'grin');pointAt(wei,V(47.6,2.0,0.6));
 place(chen,48.3,2.1,-0.75);idle(chen,t);face(chen,'wide');
 const a=lerp(-0.42,0.3,eio(prog(t,11)));look(V(47.55+Math.sin(a)*5.6,2.0,0.7+Math.cos(a)*5.6),V(47.55,1.65,0.45),44);shadowR=11;cardAt=['COLORS FADED',305,96,'#ffffff']});
shot(12,t=>{hideAll();duo(79.1,1.7,80.9,1.4,0.45,-0.5);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'wide');pointAt(wei,V(80,2.6,-8));
 crowd.slice(0,3).forEach((c,i)=>{place(c,77.5+i*0.62,-0.9-i*0.7,0.5);idle(c,t);face(c,'calm')});
 camMove(t,12,V(80,2.85,8.8),V(80,2.4,7.3),V(80,1.65,-3.2),V(80,1.75,-3.8),50);shadowR=15;cardAt=['FIRST EMPEROR',300,96,'#ffe36b']});
shot(13,t=>{hideAll();duo(79.35,-0.1,80.7,-0.45,0.5,-0.75);idle(wei,t);idle(chen,t);face(chen,'wide');face(wei,'calm');wave(chen,t);
 camMove(t,13,V(81.9,1.7,4.3),V(81.55,1.62,3.6),V(79.95,1.5,-1.2),V(79.9,1.52,-1.45),44);shadowR=11;bangAt=headC(chen).add(V(0.3,0.55,0))});
shot(14,t=>{hideAll();duo(79.25,-0.25,80.85,-1.05,0.35,-0.55);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'grin');pointAt(wei,V(80,3.0,-9));
 camMove(t,14,V(80.2,1.0,4.2),V(80.05,1.15,3.55),V(79.9,1.65,-1.4),V(79.85,1.75,-1.7),45);shadowR=12;cardAt=['PROTECTED FOREVER',290,80,'#ffe36b']});
shot(15,t=>{hideAll();duo(5.5,0.55,7.3,0.3,0.55,-0.6);idle(wei,t);idle(chen,t);face(wei,'calm');face(chen,'wide');pointAt(wei,V(6.4,1.1,-2.2));
 camMove(t,15,V(6.35,2.5,6.2),V(6.38,2.1,5.0),V(6.38,1.3,-1.9),V(6.4,1.35,-2.2),48);shadowR=13;cardAt=['STILL BURIED',310,100,'#ffe36b']});
shot(16,t=>{hideAll();duo(-0.68,-0.65,0.7,-0.35,0.5,-0.8);idle(wei,t);idle(chen,t);face(chen,'smug');face(wei,'calm');pointAt(chen,V(0,0.5,-2.5),'Left');{const gp=Lw(wei,0.44,1.42,0.36);arm(wei,'Left',gp);heldShovel.visible=true;heldShovel.position.copy(gp);heldShovel.rotation.set(0.08,0.4,0.1)}
 camMove(t,16,V(2.15,1.6,3.1),V(1.75,1.55,2.5),V(-0.1,1.3,-1.4),V(-0.18,1.32,-1.55),43);shadowR=10});
shot(17,t=>{hideAll();duo(-0.7,-0.5,0.72,-1.05,0.35,-0.55);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'grin');pointAt(wei,V(0.15,1.15,-2.55));
 camMove(t,17,V(0.15,1.05,3.55),V(0.0,1.18,2.95),V(-0.3,1.45,-1.4),V(-0.35,1.5,-1.55),45);shadowR=11;cardAt=['2,200 YEARS',305,104,'#ffe36b']});
shot(18,t=>{hideAll();duo(39.1,3.8,40.9,3.5,0.4,-0.5);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'grin');wave(wei,t);
 crowd.forEach((c,i)=>{place(c,37.4+i*1.05,1.7-(i%2)*0.9,0.15);idle(c,t);face(c,i%2?'grin':'wide')});
 camMove(t,18,V(40,2.7,10.2),V(40,3.6,12.0),V(40,1.55,-2.6),V(40,1.5,-3.2),50);shadowR=16;cardAt=['LINTONG',325,112,'#ffe36b']});
shot(19,t=>{hideAll();duo(-0.9,-0.55,0.8,-0.95,0.5,-0.68);idle(wei,t);idle(chen,t);face(chen,'grin');face(wei,'calm');pointAt(chen,V(0.15,1.15,-2.55),'Left');
 camMove(t,19,V(-2.45,1.65,3.3),V(-2.0,1.58,2.65),V(0.0,1.4,-1.6),V(-0.08,1.42,-1.75),44);shadowR=10});
shot(20,t=>{hideAll();duo(-0.78,-0.5,0.85,-1.1,0.3,-0.55);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'grin');pointAt(wei,V(0.15,1.15,-2.55));
 camMove(t,20,V(0.2,1.1,3.4),V(0.02,1.22,2.85),V(-0.35,1.45,-1.35),V(-0.4,1.5,-1.5),45);shadowR=11;cardAt=['HISTORY ANSWERED',295,88,'#ffe36b']});
shot(21,t=>{hideAll();duo(39.15,3.9,40.9,3.6,0.22,-0.42);idle(wei,t);idle(chen,t);face(wei,'grin');face(chen,'grin');wave(wei,t);wave(chen,t);
 crowd.forEach((c,i)=>{place(c,37.3+i*1.08,2.0-(i%2)*0.95,0.14);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(40,2.4,10.6),V(40,3.5,12.6),V(40,1.6,-2.4),V(40,1.55,-3.2),50);shadowR=16;cardAt=['FOUND AN ARMY!',300,100,'#ffe36b']});

// ---- PERBAIKAN 13 Des 2026 02:38 WIB: pembicara besar/jelas + kamera skill tanpa diam ----
// Urutan persis skill berulang tiap 6 shot: crane-down -> hero low push -> OTS insert ->
// ECU snap-zoom -> whip-pan 0,28dtk+roll -> dolly-zoom Dutch. Fase gerak selalu punya
// komponen linear (contPh) + creep sebelum/sesudah whip/snap: TIDAK ada plateau/hold statis.
// Dialog: medium-closeup pembicara (target badan pembicara, azimuth dikunci ke arah wajah
// maks ~49deg supaya wajah+lip-sync terbaca, tidak terpotong). Narator: komposisi asli
// dipertahankan (prop/reveal/CTA), hanya aksen tipe kamera + drift kontinu.
const CAMSEQ0238=['crane-down','hero-low-push','ots-insert','ecu-snap','whip-pan','dolly-dutch'];
const SPEAKER_OBJ0238={wei,chen};
const DISTK0238=0.92;
const contPh0238=u=>0.18*u+0.82*eio(u);
let __roll0238=0;
function lookRaw0238(p,tg,fov,roll){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();__roll0238=roll||0}
function director0238(t,li){
 const type=CAMSEQ0238[li%6],u=prog(t,li),ph=contPh0238(u);
 const dur=Math.max(0.5,(li<21?L(li+1):DUR)-L(li)),s=u*dur;
 const origPos=camera.position.clone(),origTg=focus.clone(),origFov=camera.fov;
 const spName=SPEAKER[li],sp=SPEAKER_OBJ0238[spName];
 if(sp&&!sp.root.visible){place(sp,origTg.x-0.65,origTg.z+1.15,0.25);idle(sp,t)}
 if(sp){
  sp.root.updateMatrixWorld(true);
  const root=sp.root.position.clone();
  const tg=V(lerp(root.x,origTg.x,0.07),lerp(0.88,0.97,ph),lerp(root.z,origTg.z,0.07));
  tg.x+=0.02*Math.sin(ph*Math.PI*2+li*1.3);
  const faceAz=sp.root.rotation.y;
  let rel=Math.atan2(origPos.x-root.x,origPos.z-root.z)-faceAz;
  rel=((rel+Math.PI*3)%(Math.PI*2))-Math.PI; rel=clamp(rel,-0.38,0.38);
  let az=faceAz+rel,dist=3.95,camY=1.36,fov=44,roll=0.012*Math.sin(ph*Math.PI);
  if(type==='crane-down'){az+=lerp(-0.22,0.08,ph);dist=lerp(3.95,3.72,ph);camY=lerp(2.28,1.44,ph);fov=lerp(46,43,ph)}
  else if(type==='hero-low-push'){az+=lerp(-0.13,0.07,ph);dist=lerp(4.28,4.02,ph);camY=lerp(0.72,1.00,ph);fov=lerp(42,38,ph)}
  else if(type==='ots-insert'){az+=(rel>=0?1:-1)*lerp(0.30,0.12,ph);dist=lerp(4.10,3.86,ph);camY=lerp(1.58,1.38,ph);fov=lerp(45,41,ph)}
  else if(type==='ecu-snap'){const sn=clamp(s/0.38),se=1-Math.pow(1-sn,3);az+=lerp(-0.15,0.05,ph);dist=lerp(4.35,3.85,se)-0.12*ph;camY=lerp(1.62,1.36,ph);fov=lerp(50,40,se)-1.4*ph}
  else if(type==='whip-pan'){const w0=Math.max(0.45,dur*0.34),w=clamp((s-w0)/0.28),we=w*w*(3-2*w);
   az+=lerp(-0.40,0.32,we)+0.08*ph;dist=lerp(4.06,3.84,ph);camY=lerp(1.52,1.34,ph);fov=lerp(46,42,ph);roll=Math.sin(we*Math.PI)*0.07+0.01*ph}
  else{dist=lerp(3.58,4.56,ph);fov=lerp(50,37,ph);camY=lerp(1.18,1.46,ph);az+=lerp(-0.09,0.13,ph);roll=lerp(0,0.075,ph)}
  dist*=DISTK0238;
  const pos=V(tg.x+Math.sin(az)*dist,camY,tg.z+Math.cos(az)*dist);
  lookRaw0238(pos,tg,fov,roll);
 }else{
  let pos=origPos.clone(),tg=origTg.clone(),fov=origFov,roll=0.011*Math.sin(ph*Math.PI);
  const dir=pos.clone().sub(tg),d=Math.max(0.1,dir.length());dir.normalize();
  if(type==='crane-down'){pos.y+=lerp(0.95,0,ph);pos.addScaledVector(dir,lerp(0.42,-0.22,ph));fov=lerp(Math.min(56,origFov+5),origFov,ph)}
  else if(type==='ecu-snap'){const sn=clamp(s/0.38),se=1-Math.pow(1-sn,3);
   pos=tg.clone().addScaledVector(dir,d*(lerp(1.14,0.99,se)-0.07*ph));pos.y+=0.08*ph;
   fov=lerp(origFov+6,Math.max(36,origFov-3),se)-1.4*ph}
  else if(type==='whip-pan'){const w0=Math.max(0.45,dur*0.34),w=clamp((s-w0)/0.28),we=w*w*(3-2*w);
   pos.x+=lerp(-0.55,0.55,we)+0.18*ph;pos.addScaledVector(dir,lerp(0.18,-0.22,ph));fov=origFov-2.5*ph;roll=Math.sin(we*Math.PI)*0.07+0.01*ph}
  else if(type==='dolly-dutch'){pos.addScaledVector(dir,lerp(-0.35,0.75,ph));fov=lerp(Math.min(54,origFov+4),37,ph);roll=lerp(0,0.075,ph)}
  else{pos.addScaledVector(dir,lerp(0.28,-0.30,ph));pos.y+=type==='hero-low-push'?lerp(-0.35,0,ph):lerp(0.22,0,ph);fov=origFov-2.5*ph}
  pos.x+=0.055*Math.sin(ph*Math.PI*2+li*1.7);pos.y+=0.035*ph;
  tg.x+=0.03*Math.sin(ph*Math.PI+li);tg.y+=0.02*ph;
  lookRaw0238(pos,tg,fov,roll);
 }
 if(post&&post.bokeh){const shallow=['hero-low-push','ots-insert','ecu-snap'].includes(type);
  post.bokeh.enabled=shallow;
  if(shallow){post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=0.0012}}
 // audit terukur: proyeksi badan/wajah pembicara + state kamera (dibaca probe, bukan render)
 let spAudit=null;
 if(sp){sp.root.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const head=headC(sp),hr=0.3*sp.root.scale.x;
  const right=V(camera.matrixWorld.elements[0],camera.matrixWorld.elements[1],camera.matrixWorld.elements[2]).normalize();
  const proj=p=>{const q=p.clone().project(camera);return[(q.x+1)/2,(1-q.y)/2,q.z]};
  const feet=proj(V(sp.root.position.x,sp.root.position.y,sp.root.position.z));
  const top=proj(V(head.x,head.y+hr*1.18,head.z));
  const hl=proj(head.clone().addScaledVector(right,-hr)),hrr=proj(head.clone().addScaledVector(right,hr));
  const ht=proj(V(head.x,head.y+hr,head.z)),hb=proj(V(head.x,head.y-hr,head.z));
  spAudit={visible:!!sp.root.visible,root:sp.root.position.toArray(),head:head.toArray(),headR:hr,
   bodyFrac:Math.min(feet[1],1)-Math.max(top[1],0),bodyFull:feet[1]-top[1],
   faceFrac:Math.abs(hrr[0]-hl[0]),
   headBox:{left:Math.min(hl[0],hrr[0]),right:Math.max(hl[0],hrr[0]),top:ht[1],bottom:hb[1]},
   feetY:feet[1],topY:top[1]}}
 window.__audit0238={t,li,type,speaker:spName,camera:camera.position.toArray(),
  target:focus.toArray(),fov:camera.fov,roll:__roll0238,sp:spAudit};
}
window.__camSeq0238=CAMSEQ0238;
window.__probe0238=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;
 SHOTS[i].fn(t);director0238(t,SHOTS[i].li);
 const li=lineAt(t),sp=SPEAKER_OBJ0238[SPEAKER[li]];
 if(sp&&sp.root.visible&&talking(li,t))face(sp,'talk');
 return window.__audit0238};


// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['water','eight','thousand','soldiers','head','pot','because','warrior','face','uniform','march','seventy-four','drought','well','fields','pottery','shovel','clay','staring','archaeologists','three','underground','pits','hide','warriors','horses','chariots','life-size','painted','brown','air','colors','detail','guarded','qin','emperor','afterlife','power','forever','buried','waiting','twenty-two','hundred','excavated','lintong','dry','army','history','subscribe']);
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
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);director0238(t,SHOTS[i].li);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='wei'&&wei.root.visible)face(wei,'talk');if(sp==='chen'&&chen.root.visible)face(chen,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});if(window.__hold){const h=window.__hold,hp=SR.wp(h.c.bone(h.side+'Hand'));h.prop.position.set(hp.x+(h.dx||0),hp.y+h.dy,hp.z+(h.dz||0));h.prop.rotation.set(h.rot[0],h.rot[1],h.rot[2])}
 animGears.forEach(o=>{if(o.axis==='x')o.g.rotation.x=t*o.speed;else o.g.rotation.z=t*o.speed});
 animPtr.forEach(o=>{o.g.rotation.z=-t*o.speed});
 bubbles.forEach(o=>{o.b.position.y=0.3+((o.y0+t*o.sp)%6.2)});
 planets.forEach(o=>{const a=t*o.sp+o.ph;o.b.position.set(Math.cos(a)*o.r,Math.sin(a)*o.r*0.32,Math.sin(a)*o.r*0.55)});
 if(window.__moon)window.__moon.position.x=0.28+Math.sin(t*0.45)*0.22;
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=['hero-low-push','ots-insert','ecu-snap'].includes(CAMSEQ0238[i%6]);if(post.bokeh.enabled){post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=0.0012;post.bokeh.uniforms.maxblur.value=0.004}renderer.toneMappingExposure=(focus.x>28&&focus.x<58)?1.52:(focus.x<-28?1.44:0.92);hemi.intensity=(focus.x>28&&focus.x<58)?1.65:1.12;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
