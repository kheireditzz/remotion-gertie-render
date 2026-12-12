// Video 166 Pitch Drop — GAYA BARU claude-3d-animated-shorts
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q=new URLSearchParams(location.search),WW=+(Q.get('w')||540),HH=+(Q.get('h')||960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eio=x=>{x=clamp(x);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const lerp=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z),vl=(a,b,k)=>a.clone().lerp(b,k);
{const f=new FontFace('Anton','url(./film/Anton.ttf)');await f.load();document.fonts.add(f)}
const getJ=async u=>(await fetch(u)).json();
let WORDS=await getJ('./film/words.json'),LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06);if(i<0)i=FL.length-1;FL[i].words.push({w:w.w,t:w.start,e:w.end})}
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+0.25;
const SPEAKER=['par','dou','par','narr','dou','par','narr','dou','par','narr','dou','par','narr','dou','par','narr','dou','par','narr','dou','par','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2e3d3a');scene.fog=new THREE.Fog('#3a4a44',24,70);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,300);
scene.add(new THREE.HemisphereLight('#d6e4f5','#8a6d4a',1.55));
const sun=new THREE.DirectionalLight('#ffd29a',4.6);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.55,0.8,0.45).normalize();
const warm=new THREE.PointLight('#ffb36b',42,20,1.6);warm.position.set(0,4.6,1.5);scene.add(warm);
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH}),U=post.grade.uniforms;
renderer.toneMappingExposure=1.45;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.55;U.uTeal.value=0.05;
post.bloomPass.threshold=0.95;post.bloomPass.strength=0.25;
// faces
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke()}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill()}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke()}};
const mFrown=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke()};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke()};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke()};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke()};
const FACES={calm:g=>{lidEyes(g);mFrown(g)},talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke()},grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},sleep:g=>{g.strokeStyle=IK;g.lineWidth=18;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*EX-38,-60);g.quadraticCurveTo(sd*EX,-42,sd*EX+38,-60);g.stroke()}mFrown(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
// cast gaya baru TANPA Tommy/Raka
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17110d',flatCloth:true,noodle:true,mitten:true};
const par=SR.build({...base,jacket:'#f6efe0',jacket2:'#33415e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e2f1c',beltCol:'#3a2416',pattern:['vest','#33415e'],hat:'beret',hatCol:'#26324a'});
const dou=SR.build({...base,jacket:'#159a8c',jacket2:'#0d6e63',style:'tunic',details:['buttons','belt'],btn:'#083f39',beltCol:'#3a2416',pattern:['stripes','#e8f4f0'],hat:'cap',hatCol:'#e43a2a'});
const john=SR.build({...base,jacket:'#e8a33a',jacket2:'#b87a24',style:'tunic',details:['collar','buttons','belt'],btn:'#6a4a10',beltCol:'#3a2416',pattern:['hstripes','#8a5a1c'],hat:'boonie',hatCol:'#6b7a4a'});
const CROWDDEF=[['#e5483a','#b02e24'],['#9a6ad6','#6e46a6'],['#3f8de0','#2a65a8'],['#6cc04a','#4a9431']];
const crowd=CROWDDEF.map(([a,b],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:['buttons'],pattern:[['dots','#fff'],['plaid','#4a2a7a'],['pinstripe','#bcd8f7'],['zigzag','#e0a60f']][i],hat:i%2?'beret':'cap',hatCol:['#333','#8e1b22','#2a65a8','#333'][i]}));
const ALL=[par,dou,john,...crowd];ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});

const blobs=ALL.map(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.62,24),new THREE.MeshBasicMaterial({color:'#0d0603',transparent:true,opacity:0.68,depthWrite:false,side:THREE.DoubleSide}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=2;scene.add(b);return b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.27,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.27,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
// materials
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a5636';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.fillStyle=['#86603c','#6e4c2e','#7d5836'][(y/64)%3];g.fillRect(0,y,w,62);g.strokeStyle='rgba(40,24,12,.6)';g.strokeRect(-2,y,w+4,64);for(let i=0;i<26;i++){g.strokeStyle='rgba(60,38,20,.35)';g.beginPath();g.moveTo(rnd()*w,y+rnd()*60);g.lineTo(rnd()*w,y+rnd()*60);g.stroke()}}},6,6);
const texWall=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9b18c';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){g.fillStyle=['#bfa57e','#d6bf9a','#b3986e'][i%3];g.fillRect(rnd()*w,rnd()*h,5,5)}},4,2);
const texBoard=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#27473e';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=5;g.font='64px Anton';g.fillStyle='#f2ead2';g.fillText('PITCH DROP',50,90);g.font='44px Anton';g.fillText('1927  ->  1930  ->  1938',50,180);g.fillText('viscosity = flow ?',50,260);g.fillText('9 DROPS - NO WITNESS',50,350);g.beginPath();g.moveTo(760,90);g.lineTo(900,90);g.lineTo(830,250);g.closePath();g.stroke();g.beginPath();g.moveTo(830,250);g.lineTo(830,390);g.stroke();g.beginPath();g.ellipse(830,420,34,48,0,0,7);g.fill()});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={floor:mat('#a87f5c',0.9,0,texFloor),wall:mat('#fff',0.95,0,texWall),board:mat('#fff',0.9,0,texBoard),wood:mat('#6e4a2c',0.85),wood2:mat('#8a6238',0.85),dark:mat('#2c2118',0.9),metal:mat('#8a9298',0.35,0.8),brass:mat('#b08a3e',0.35,0.75),pitch:new THREE.MeshStandardMaterial({color:'#0a0806',roughness:0.16,metalness:0.0}),cream:mat('#f2e6cc',0.85),teal:mat('#2e5a52',0.9),red:mat('#b03a2a',0.8),green:mat('#3f7a4a',0.9)};
const glass=new THREE.MeshPhysicalMaterial({color:'#cfe4e2',roughness:0.06,metalness:0,transparent:true,opacity:0.14,side:THREE.DoubleSide,depthWrite:false});
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=20)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,22,16),material,x,y,z,parent);
function boardSign(text,x,y,z,ry=0,scale=1,sub='',col='#8e2f1c'){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton`;while(g.measureText(text).width>w-46&&fs>28){fs-=6;g.font=`${fs}px Anton`}g.fillText(text,w/2,sub?h/2-36:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton';g.fillText(sub,w/2,h/2+60)}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);mesh(new THREE.PlaneGeometry(2.0*scale,1.0*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);box(2.1*scale,1.1*scale,0.07,M.wood,0,0,-0.05,g);return g}
// ---------- LAB SET ----------
{const fl=mesh(new THREE.PlaneGeometry(26,22),M.floor,0,0,-2);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(18,7.5,0.4,M.wall,0,3.75,-7.2);box(0.4,7.5,16,M.teal,-8.2,3.75,-1);box(0.4,7.5,16,mat('#a8895c',0.95),8.2,3.75,-1);
 box(18,0.35,16,mat('#5c4a36',0.95),0,7.4,-1);
 // wainscot + rug
 box(18,1.1,0.12,M.wood,0,0.55,-6.95);const rug=box(7.5,0.04,5.2,mat('#7a3040',1),0,0.03,0.4);rug.castShadow=false;box(6.9,0.045,4.6,mat('#96604a',1),0,0.035,0.4).castShadow=false;
 // windows left wall warm
 for(let i=0;i<3;i++){const z=-5+i*3.4;box(0.12,3.2,2.0,mat('#ffd9a0',0.4),-7.95,4.0,z);box(0.16,3.4,0.14,M.wood,-7.92,4.0,z-1.0);box(0.16,3.4,0.14,M.wood,-7.92,4.0,z+1.0);box(0.16,0.14,2.1,M.wood,-7.92,5.65,z);box(0.16,0.14,2.1,M.wood,-7.92,2.35,z);box(0.14,3.2,0.08,M.wood,-7.93,4.0,z)}
 // chalkboard back
 const bd=mesh(new THREE.PlaneGeometry(6.4,3.2),M.board,-2.6,3.9,-6.95);box(6.7,3.5,0.12,M.wood,-2.6,3.9,-7.02);
 // shelves right with bottles/books
 for(let s=0;s<3;s++){box(4.6,0.12,0.7,M.wood,5.2,2.0+s*1.25,-6.7);
  for(let i=0;i<9;i++){const x=3.3+i*0.48;if((i+s)%3===0){box(0.3,0.72,0.45,mat(['#b03a2a','#2e6d8f','#3f7a4a','#e8a33a'][(i+s)%4],0.85),x,2.45+s*1.25,-6.7)}
   else{const bm=new THREE.MeshStandardMaterial({color:['#2fb3a6','#e8a33a','#7ab648','#b06ad6'][i%4],roughness:0.2,transparent:true,opacity:0.85});cyl(0.13,0.15,0.55,bm,x,2.36+s*1.25,-6.7,scene,14);cyl(0.05,0.09,0.22,bm,x,2.74+s*1.25,-6.7,scene,12)}}}
 // clock
 const ck=cyl(0.62,0.62,0.1,M.cream,4.9,5.9,-6.9,scene,28);ck.rotation.x=Math.PI/2;const rim=mesh(new THREE.TorusGeometry(0.62,0.07,10,32),M.wood,4.9,5.9,-6.82);
 box(0.07,0.48,0.05,M.dark,4.9,6.08,-6.78);const hand=box(0.06,0.4,0.05,M.dark,5.05,5.82,-6.78);hand.rotation.z=-0.9;
 // pendant lamps
 for(const x of[-3.4,0,3.4]){cyl(0.025,0.025,1.5,M.dark,x,6.6,-1.2,scene,8);const sh=cyl(0.16,0.55,0.5,M.teal,x,5.75,-1.2,scene,22);const bulb=sph(0.16,new THREE.MeshBasicMaterial({color:'#ffe2a8'}),x,5.48,-1.2);bulb.castShadow=false}
 // side desks + chairs + papers/books
 for(const sx of[-1,1]){box(3.4,0.16,1.5,M.wood2,sx*5.4,1.02,-2.6);for(const dx of[-1.45,1.45])for(const dz of[-0.55,0.55])box(0.14,1.0,0.14,M.wood,sx*5.4+dx,0.5,-2.6+dz);
  for(let i=0;i<5;i++){const p=box(0.55,0.03,0.75,M.cream,sx*5.4-1.1+i*0.55,1.13,-2.6+(i%2)*0.4-0.2);p.rotation.y=(rnd()-0.5)*0.7}
  for(let i=0;i<4;i++)box(0.42,0.14+i*0.03,0.58,mat(['#b03a2a','#2e6d8f','#e8a33a','#3f7a4a'][i],0.85),sx*6.4,1.18+i*0.15,-3.0);
  for(const dx of[-0.9,0.9]){box(0.75,0.1,0.75,M.wood,sx*5.4+dx,0.62,-1.35);box(0.75,1.0,0.1,M.wood,sx*5.4+dx,1.15,-1.02);for(const lx of[-0.3,0.3])for(const lz of[-0.3,0.3])box(0.09,0.62,0.09,M.dark,sx*5.4+dx+lx,0.31,-1.35+lz)}}
 // plants
 for(const [x,z] of[[-7,-5.8],[7.2,-5.6],[-7.2,2.8]]){cyl(0.42,0.32,0.7,mat('#a85a38',0.9),x,0.35,z,scene,16);for(let i=0;i<7;i++){const lf=sph(0.42,mat(i%2?'#4a7a38':'#5d9044',0.95),x+(rnd()-0.5)*0.8,1.15+rnd()*0.7,z+(rnd()-0.5)*0.8);lf.scale.y=0.75}}
 boardSign('SINCE 1927',-5.6,3.1,-6.85,0,0.95,'NO WITNESS');boardSign('DUBLIN 2013',6.9,3.2,-4.2,-0.7,0.9,'FILMED!','#2e6d3a');
}
// main table
{box(4.6,0.18,2.4,M.wood2,0,1.02,-1.6);box(4.8,0.1,2.6,M.wood,0,0.9,-1.6);
 for(const dx of[-2.05,2.05])for(const dz of[-0.95,0.95])box(0.18,0.95,0.18,M.wood,dx,0.48,-1.6+dz);
 box(4.2,0.12,0.14,M.wood,0,0.28,-0.68);box(4.2,0.12,0.14,M.wood,0,0.28,-2.52);
 for(let i=0;i<6;i++){const p=box(0.5,0.025,0.68,M.cream,-1.9+i*0.72,1.13,-0.72+(i%2)*0.18);p.rotation.y=(rnd()-0.5)*0.8}
}
// ---------- APPARATUS ikut ref ----------
const app=new THREE.Group();app.position.set(0.55,1.11,-1.85);app.scale.setScalar(0.58);scene.add(app);
let dropBulb,dropStem,fallDrop,beakerPitch;
{ // alas kayu bulat berkaki
 cyl(1.02,1.06,0.16,mat('#4a2e20',0.7),0,0.14,0,app,36);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2+0.5;const f=sph(0.11,mat('#3a2418',0.7),Math.cos(a)*0.82,0.02,Math.sin(a)*0.82,app);f.scale.y=0.8}
 cyl(0.88,0.92,0.07,M.brass,0,0.25,0,app,36);
 // beaker
 const bk=cyl(0.34,0.30,0.62,glass,0,0.60,0,app,28);bk.castShadow=false;
 const rim=mesh(new THREE.TorusGeometry(0.34,0.022,8,32),glass,0,0.91,0,app);rim.rotation.x=Math.PI/2;
 beakerPitch=sph(0.27,M.pitch,0,0.36,0,app);beakerPitch.scale.set(1,0.42,1);
 // tripod logam + kerucut penopang
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2+0.35;const leg=cyl(0.035,0.045,1.75,M.metal,Math.cos(a)*0.48,1.12,Math.sin(a)*0.48,app,10);leg.rotation.z=Math.cos(a)*0.34;leg.rotation.x=-Math.sin(a)*0.34}
 cyl(0.58,0.16,0.52,mat('#4a4d52',0.38,0.85),0,1.86,0,app,30);
 // corong kaca + pitch hitam di dalam
 const fun=cyl(0.72,0.10,0.78,glass,0,2.28,0,app,34);fun.castShadow=false;
 const frim=mesh(new THREE.TorusGeometry(0.72,0.025,8,40),glass,0,2.67,0,app);frim.rotation.x=Math.PI/2;
 const pitchIn=cyl(0.63,0.12,0.62,M.pitch,0,2.34,0,app,30);
 const mound=sph(0.38,M.pitch,0,2.66,0,app);mound.scale.set(1.25,0.6,1.25);
 // stem + tetes memanjang
 dropStem=cyl(0.055,0.045,0.85,M.pitch,0,1.52,0,app,14);
 dropBulb=sph(0.16,M.pitch,0,1.02,0,app);dropBulb.scale.set(0.82,1.45,0.82);
 fallDrop=sph(0.15,M.pitch,0,0.95,0,app);fallDrop.scale.set(0.85,1.25,0.85);fallDrop.visible=false;
 // bell jar + knob
 const jar=cyl(0.92,0.96,2.95,glass,0,1.72,0,app,40);jar.castShadow=false;
 const dome=sph(0.92,glass,0,3.18,0,app);dome.scale.y=0.62;dome.castShadow=false;
 cyl(0.16,0.22,0.18,glass,0,3.78,0,app,20);sph(0.21,glass,0,4.02,0,app);
 // highlight strip kaca
 const hl=box(0.035,2.5,0.02,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.16}),-0.62,1.9,0.72,app);hl.rotation.z=0.06;hl.castShadow=false;
}
// props dinamis
const chunk=new THREE.Group();scene.add(chunk);
{const c=mesh(new THREE.DodecahedronGeometry(0.34),M.pitch,0,0,0,chunk);c.scale.set(1.2,0.8,1);
 const crack=box(0.5,0.035,0.06,M.cream,0,0.2,0.24,chunk);crack.rotation.z=0.5;const crack2=box(0.36,0.03,0.05,M.cream,0.08,0.1,0.27,chunk);crack2.rotation.z=-0.7}
const hammer=new THREE.Group();scene.add(hammer);
{cyl(0.035,0.04,0.72,M.wood2,0,0,0,hammer,10);cyl(0.045,0.045,0.2,mat('#3a2416',0.9),0,-0.24,0,hammer,10);box(0.34,0.17,0.17,M.metal,0,0.42,0,hammer);const claw=box(0.2,0.07,0.15,M.metal,-0.24,0.46,0,hammer);claw.rotation.z=0.5}
const jug=new THREE.Group();scene.add(jug);
{cyl(0.24,0.30,0.55,M.metal,0,0,0,jug,20);const sp=cyl(0.05,0.10,0.42,M.metal,0.34,0.18,0,jug,12);sp.rotation.z=-0.9;cyl(0.20,0.20,0.05,M.pitch,0,0.29,0,jug,20)}
const cup=new THREE.Group();scene.add(cup);
{cyl(0.14,0.11,0.24,M.cream,0,0,0,cup,18);cyl(0.12,0.12,0.03,mat('#5c3a22',0.5),0,0.12,0,cup,18);const ch=mesh(new THREE.TorusGeometry(0.085,0.022,8,20,Math.PI),M.cream,0.15,0,0,cup);ch.rotation.z=-Math.PI/2}
const camProp=new THREE.Group();scene.add(camProp);let camScreen;
{box(0.62,0.42,0.85,M.dark,0,0,0,camProp);cyl(0.17,0.20,0.34,M.metal,0,0,0.58,camProp,20).rotation.x=Math.PI/2;
 camScreen=mesh(new THREE.PlaneGeometry(0.5,0.32),new THREE.MeshBasicMaterial({color:'#9fd8e8'}),0,0.02,-0.44,camProp);camScreen.rotation.y=Math.PI;
 const rec=sph(0.05,new THREE.MeshBasicMaterial({color:'#ff3a2a'}),0.24,0.28,0.2,camProp);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=cyl(0.03,0.03,1.5,M.metal,Math.cos(a)*0.4,-0.95,Math.sin(a)*0.4,camProp,8);leg.rotation.z=Math.cos(a)*0.42;leg.rotation.x=-Math.sin(a)*0.42}}
const waterGlass=new THREE.Group();scene.add(waterGlass);
{cyl(0.20,0.17,0.52,glass,0,0,0,waterGlass,22);cyl(0.18,0.16,0.40,new THREE.MeshStandardMaterial({color:'#5aa8d8',roughness:0.15,transparent:true,opacity:0.8}),0,-0.03,0,waterGlass,22)}
function hideProps(){chunk.visible=hammer.visible=jug.visible=cup.visible=camProp.visible=waterGlass.visible=false;fallDrop.visible=false}
// ---------- shots ----------
let focus=V(0,1.6,-1),shadowR=11,bangAt=null,cardAt=null,EXP=1.45;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}

function camFov(t,li,pa,pb,ta,tb,fa,fb,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(fa,fb,u),roll)}
function whipMove(t,li,pa,pb,ta,tb,fov){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d;const w=s<0.55?0:s<0.83?eio((s-0.55)/0.28):1;look(vl(pa,pb,w),vl(ta,tb,w),fov,Math.sin(w*Math.PI)*0.07)}
function snapMove(t,li,pa,pb,ta,tb){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d;const u=s<0.38?eio(s/0.38):1;const creep=u>=1?0.05*eio(clamp((s-0.38)/Math.max(0.1,d-0.38))):0;look(vl(pa,pb,Math.min(1,u+creep)),vl(ta,tb,u),lerp(54,34,u))}
function dollyZoom(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(52,36,u),lerp(0,0.075,u))}
function hideAll(){ALL.forEach(c=>c.root.visible=false);hideProps();bangAt=null;cardAt=null;EXP=1.45;
 dropBulb.visible=true;dropStem.visible=true;dropBulb.position.y=1.02;dropBulb.scale.set(0.82,1.45,0.82);dropStem.scale.y=1;dropStem.position.y=1.52}
const APP=V(0.55,2.45,-1.85),DROP=V(0.55,1.85,-1.85);
shot(0,t=>{hideAll();place(par,-0.7,1.35,0.35);place(dou,1.55,-0.2,-0.55);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'calm');pointAt(par,APP);
 camFov(t,0,V(-0.1,1.12,6.5),V(-0.15,1.28,5.55),V(-0.25,1.42,-1.2),V(-0.3,1.48,-1.3),42,38);shadowR=11;cardAt=['SINCE 1927',300,118,'#ffe36b']});
shot(1,t=>{hideAll();place(dou,0.75,0.45,-0.4);place(par,-1.5,-0.5,0.7);idle(dou,t);idle(par,t);face(dou,'smug');face(par,'calm');
 chunk.visible=true;chunk.position.set(-0.62,1.3,-0.62);chunk.rotation.y=t*0.4;arm(dou,'Left',chunk.position.clone().add(V(0.34,0.06,0.18)));
 camMove(t,1,V(1.9,1.7,3.4),V(1.55,1.65,2.8),V(0,1.7,-0.9),V(-0.1,1.75,-1),44);bangAt=headC(dou).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(par,-0.85,0.2,0.5);place(john,1.15,0.35,-0.6);place(dou,2.0,-1.2,-0.9);idle(par,t);idle(john,t);idle(dou,t);face(par,'grin');face(john,'sleep');face(dou,'wide');
 cup.visible=true;cup.position.copy(Lw(john,-0.45,1.25,0.35));arm(john,'Right',cup.position.clone().add(V(0.19,0.0,0)));
 whipMove(t,2,V(-2.4,1.9,3.8),V(1.2,1.8,3.6),V(0,1.8,-1),V(0.5,1.85,-1),48);cardAt=['52 YEARS... 5 MIN!',320,92,'#ffe36b'];bangAt=headC(dou).add(V(0.3,0.5,0))});
shot(3,t=>{hideAll();place(par,-1.7,-0.4,0.85);place(dou,1.9,-0.3,-0.7);idle(par,t);idle(dou,t);face(par,'calm');face(dou,'calm');
 jug.visible=true;const jp=Lw(par,0.55,2.05,0.35);jug.position.copy(jp);jug.rotation.z=-0.85;holdBoth(par,jp);
 camFov(t,3,V(0,4.4,8.4),V(0,2.7,6.2),V(0,1.9,-1.6),V(0,1.95,-1.7),56,50);shadowR=13;cardAt=['BRISBANE',320,105,'#ffe36b']});
shot(4,t=>{hideAll();place(dou,-1.2,0.4,0.45);place(par,1.6,-0.6,-0.7);idle(dou,t);idle(par,t);face(dou,'wide');face(par,'calm');pointAt(dou,APP,'Left');
 camMove(t,4,V(-2.2,2.0,4.2),V(-1.7,2.1,3.4),V(0.2,2.2,-1.5),V(0.35,2.3,-1.7),50);cardAt=['3 YEARS SEALED',320,96,'#ffe36b']});
shot(5,t=>{hideAll();place(par,-1.05,-0.1,0.75);idle(par,t);face(par,'grin');pointAt(par,DROP);
 dropStem.scale.y=0.35;dropStem.position.y=1.78;dropBulb.position.y=1.42;dropBulb.scale.set(0.7,1.0,0.7);
 snapMove(t,5,V(2.5,2.7,2.4),V(1.85,2.5,1.35),V(0.45,2.35,-1.8),V(0.52,2.3,-1.85));cardAt=['1930: CUT!',320,112,'#ffe36b']});
shot(6,t=>{hideAll();place(par,-1.6,0.1,0.65);place(dou,1.85,0.0,-0.65);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'wide');
 const u=eio(prog(t,6));dropBulb.visible=u<0.45;dropStem.visible=u<0.45;fallDrop.visible=u>=0.4;
 fallDrop.position.y=lerp(1.0,0.48,clamp((u-0.4)/0.45));beakerPitch.scale.y=0.42+clamp((u-0.75)/0.25)*0.25;
 camMove(t,6,V(0.4,3.3,3.6),V(0.5,2.2,3.3),V(0.55,2.7,-1.85),V(0.55,1.9,-1.85),48);cardAt=['1938: DROP 1',320,108,'#ffe36b']});
shot(7,t=>{hideAll();place(dou,0.55,0.65,-0.25);place(par,-1.7,-0.6,0.8);idle(dou,t);idle(par,t);face(dou,'shout');face(par,'calm');wave(dou,t);
 dollyZoom(t,7,V(1.5,1.6,2.9),V(2.15,1.78,4.2),V(0,1.8,-0.8),V(-0.1,1.8,-0.9));cardAt=['8 YEARS?!',320,122,'#ff7a5c'];bangAt=headC(dou).add(V(0.32,0.55,0))});
shot(8,t=>{hideAll();place(par,-1.25,0.25,0.55);place(dou,1.7,-0.2,-0.65);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'wide');
 chunk.visible=true;chunk.position.set(-0.2,1.3,-0.8);hammer.visible=true;const hp=V(-0.2,1.85+Math.abs(Math.sin(t*5))*0.35,-0.8);hammer.position.copy(hp);hammer.rotation.z=0.7+Math.sin(t*5)*0.35;arm(par,'Right',hp.clone().add(V(-0.16,-0.26,0)));
 camMove(t,8,V(-2.3,1.9,3.9),V(-1.8,1.85,3.2),V(-0.2,1.75,-1),V(-0.2,1.8,-1.1),50);cardAt=['SHATTERS... FLOWS',320,88,'#ffe36b']});
shot(9,t=>{hideAll();place(par,-1.8,-0.3,0.7);place(john,1.9,-0.4,-0.7);idle(par,t);idle(john,t);face(par,'calm');face(john,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,-3.6+i*0.4,-3.2-i,0.4);idle(c,t);face(c,'calm')});
 const u=eio(prog(t,9));dropBulb.scale.y=lerp(0.9,1.7,u);dropBulb.position.y=lerp(1.25,0.95,u);
 const a=lerp(-0.6,0.55,u);look(V(Math.sin(a)*6.2,2.6,Math.cos(a)*6.2-0.6),V(0.3,2.1,-1.7),47);shadowR=12;cardAt=['1 DROP / DECADE',320,96,'#ffe36b']});
shot(10,t=>{hideAll();place(dou,-1.15,0.45,0.45);place(par,1.65,-0.5,-0.7);idle(dou,t);idle(par,t);face(dou,'wide');face(par,'calm');pointAt(dou,APP,'Left');
 camMove(t,10,V(-2.5,2.1,4.4),V(-1.9,2.15,3.6),V(0.3,2.3,-1.6),V(0.4,2.35,-1.7),51);cardAt=['9 DROPS RECORDED',320,92,'#ffe36b'];bangAt=headC(dou).add(V(0.3,0.5,0))});
shot(11,t=>{hideAll();place(par,-0.95,0.55,0.35);place(dou,1.8,-0.7,-0.8);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'calm');pointAt(par,DROP);
 camMove(t,11,V(0.2,1.6,4.5),V(0.05,1.7,3.8),V(-0.1,1.95,-1.3),V(-0.05,2.0,-1.4),52);cardAt=['NO WITNESS',320,122,'#ffe36b']});
shot(12,t=>{hideAll();place(john,-0.85,0.35,0.45);place(par,1.75,-0.6,-0.75);idle(john,t);idle(par,t);face(john,'calm');face(par,'calm');pointAt(john,APP);
 camMove(t,12,V(-2.2,1.85,4.0),V(-1.7,1.9,3.3),V(0.1,2.0,-1.4),V(0.2,2.05,-1.5),51);cardAt=['JOHN: 52 YEARS',320,98,'#ffe36b']});
shot(13,t=>{hideAll();const u=eio(prog(t,13));const jx=lerp(-0.85,3.6,u),jz=lerp(0.35,1.6,u);
 place(john,jx,jz,1.25);SR.clipAt(john,'walk',t*1.7);face(john,'calm');
 cup.visible=true;cup.position.copy(Lw(john,-0.45,1.3,0.3));arm(john,'Right',cup.position.clone());
 place(dou,-1.7,-0.2,0.7);idle(dou,t);face(dou,'wide');pointAt(dou,V(jx,1.5,jz),'Left');
 dropBulb.position.y=lerp(1.05,0.88,u);dropBulb.scale.y=lerp(1.4,1.8,u);
 camMove(t,13,V(0,2.2,6.4),V(0.8,2.1,5.6),V(0.4,2.0,-1.2),V(0.9,1.95,-0.8),54);cardAt=['1988: REFRESHMENT',320,90,'#ffe36b']});
shot(14,t=>{hideAll();place(john,1.85,0.55,-0.85);place(par,-1.45,-0.3,0.65);idle(john,t);idle(par,t);face(john,'wide');face(par,'grin');pointAt(par,V(0.55,1.6,-1.85));
 dropBulb.visible=false;dropStem.visible=false;beakerPitch.scale.y=0.75;
 cup.visible=true;cup.position.copy(Lw(john,-0.5,1.05,0.35));arm(john,'Right',cup.position.clone());
 camMove(t,14,V(2.9,2.0,3.9),V(2.3,1.9,3.1),V(0.6,1.95,-1.5),V(0.55,1.9,-1.6),50,0.03);cardAt=['5 MIN LATE!',320,126,'#ff7a5c'];bangAt=headC(john).add(V(0.3,0.55,0))});
shot(15,t=>{hideAll();place(john,-1.65,-0.1,0.75);place(dou,2.2,-0.9,-0.9);idle(john,t);idle(dou,t);face(john,'wide');face(dou,'calm');
 camProp.visible=true;camProp.position.set(2.15,1.85,1.15);camProp.rotation.y=Math.atan2(0.55-2.15,-1.85-1.15);
 const u=prog(t,15);camScreen.material.color.set(u>0.35&&u<0.8?'#14181c':'#9fd8e8');EXP=(u>0.35&&u<0.8)?1.18:1.45;
 dropBulb.visible=u<0.55;dropStem.visible=u<0.55;
 camMove(t,15,V(-0.6,2.3,6.2),V(-0.2,2.2,5.3),V(0.7,2.0,-1.2),V(0.7,2.0,-1.3),54);cardAt=['2000: CAMERA GLITCH',320,88,'#ffe36b']});
shot(16,t=>{hideAll();place(dou,0.35,0.7,-0.2);place(john,-1.8,-0.5,0.8);idle(dou,t);idle(john,t);face(dou,'shout');face(john,'wide');wave(dou,t);
 camProp.visible=true;camProp.position.set(2.15,1.85,1.15);camProp.rotation.y=Math.atan2(0.55-2.15,-1.85-1.15);camScreen.material.color.set('#14181c');
 dropBulb.visible=false;dropStem.visible=false;
 camMove(t,16,V(2.0,1.7,3.8),V(1.6,1.65,3.0),V(0.2,1.85,-0.9),V(0.1,1.85,-1),50,-0.025);cardAt=['IT ESCAPED AGAIN?!',320,90,'#ff7a5c'];bangAt=headC(dou).add(V(0.32,0.55,0))});
shot(17,t=>{hideAll();place(par,-1.35,0.15,0.6);idle(par,t);face(par,'grin');pointAt(par,DROP);
 waterGlass.visible=true;waterGlass.position.set(-0.85,1.38,-0.75);
 dropBulb.scale.y=1.8;dropBulb.position.y=0.9;
 camMove(t,17,V(2.6,2.6,2.2),V(1.95,2.45,1.2),V(0.35,2.3,-1.75),V(0.48,2.25,-1.85),46);cardAt=['20 BILLION x WATER',320,90,'#ffe36b']});
shot(18,t=>{hideAll();place(par,-1.7,-0.5,0.75);place(dou,1.95,-0.4,-0.75);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'wide');
 camProp.visible=true;camProp.position.set(-2.3,1.85,1.2);camProp.rotation.y=Math.atan2(0.55+2.3,-1.85-1.2);camScreen.material.color.set('#a8e8b8');
 const u=eio(prog(t,18));dropBulb.visible=u<0.4;dropStem.visible=u<0.4;fallDrop.visible=u>=0.38;fallDrop.position.y=lerp(1.0,0.5,clamp((u-0.38)/0.4));
 camMove(t,18,V(0,2.5,6.6),V(0,2.35,5.6),V(0.3,2.15,-1.6),V(0.4,2.05,-1.7),54);cardAt=['DUBLIN 2013: FILMED!',320,86,'#a8e8b8']});
shot(19,t=>{hideAll();place(dou,-1.15,0.4,0.45);place(par,1.6,-0.55,-0.7);place(john,2.6,-1.6,-0.9);idle(dou,t);idle(par,t);idle(john,t);face(dou,'wide');face(par,'calm');face(john,'sleep');pointAt(dou,APP,'Left');
 camMove(t,19,V(-2.4,2.0,4.4),V(-1.85,2.05,3.7),V(0.3,2.2,-1.5),V(0.4,2.25,-1.6),51);cardAt=['DROP 10 = ?',320,124,'#ffe36b']});
shot(20,t=>{hideAll();place(par,-0.85,0.6,0.3);place(dou,1.7,-0.35,-0.65);idle(par,t);idle(dou,t);face(par,'grin');face(dou,'grin');pointAt(par,APP);
 camMove(t,20,V(0.15,1.25,4.4),V(0,1.4,3.8),V(-0.15,1.95,-1.2),V(-0.2,2.0,-1.3),52);cardAt=['BLINK... DECADE GONE',320,86,'#ffe36b']});
shot(21,t=>{hideAll();place(par,-1.15,0.35,0.35);place(dou,1.35,0.25,-0.45);place(john,2.55,-0.9,-0.8);idle(par,t);idle(dou,t);idle(john,t);face(par,'grin');face(dou,'grin');face(john,'grin');wave(par,t);wave(dou,t);wave(john,t+0.3);
 crowd.forEach((c,i)=>{place(c,-3.4+i*1.05,-2.9-(i%2)*0.8,0.2);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.1,6.8),V(0,3.0,8.6),V(0.2,2.1,-1.8),V(0.2,2.0,-2.2),56);shadowR=14;cardAt=['THE DROP NOBODY SAW',320,84,'#ffe36b']});
// caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['dripping','unseen','rock','because','fifty-two','missed','brisbane','parnell','pitch','sealed','thirty','cut','first','thirty-eight','eight','ridiculous','shatters','flows','decade','nine','unwitnessed','mainstone','eighty-eight','refreshment','five','seventh','glitch','camera','escaped','twenty','billion','dublin','filmed','thirteen','ten','blink','subscribe']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,''),S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.74);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,920/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(){if(!cardAt)return;const[text,y,sz,colr]=cardAt,S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
function render(t){let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='par'&&par.root.visible)face(par,'talk');if(sp==='dou'&&dou.root.visible)face(dou,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(SUNDIR,40);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=100;sc.updateProjectionMatrix();
 ALL.forEach((c,i)=>{blobs[i].visible=c.root.visible;blobs[i].position.set(c.root.position.x,c.root.position.y+0.035,c.root.position.z)});post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=[0,1,5,17].includes(i)?0.013:0.0045;renderer.toneMappingExposure=EXP;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);cardDraw();bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92)}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
