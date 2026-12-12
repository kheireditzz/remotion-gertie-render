// Video 188 Pistol Shrimp — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+shoes planted on sand/lab floor,
// banded pistol shrimp giant claw plunger/socket, cavitation bubble flash (estimate not measured),
// watchman goby, realistic held props, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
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
const SPEAKER=["maya", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr", "dario", "maya", "narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2a6a7e');
scene.fog=new THREE.Fog('#3d7d8c',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#7a6248',1.75);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.86;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const maya=SR.build({...base,jacket:'#0e7a7a',jacket2:'#0a5a5a',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#c2185b'});
const dario=SR.build({...base,jacket:'#f2b81e',jacket2:'#c98f08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#8e5a10'],hat:'cap',hatCol:'#a8321e'});
const nia=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'cap',hatCol:'#2a5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[maya,dario,nia,...crowd];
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
let seed=188;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#14424f');gr.addColorStop(0.45,'#2a6a7e');gr.addColorStop(0.78,'#7d9a7a');gr.addColorStop(1,'#e8b878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
// ---- Pistol shrimp world (ref: Alpheus villosus side + tiger pistol top) ----
const ANIM=[];
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9b183';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=26){g.strokeStyle='rgba(150,122,80,.55)';g.lineWidth=5;g.beginPath();
  for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*0.05+y)*6);g.stroke();
  g.strokeStyle='rgba(240,222,180,.6)';g.lineWidth=3;g.beginPath();
  for(let x=0;x<=w;x+=16)g.lineTo(x,y+7+Math.sin(x*0.05+y)*6);g.stroke()}
 for(let i=0;i<2600;i++){g.fillStyle=['rgba(255,244,210,.7)','rgba(140,112,72,.5)','rgba(90,110,105,.35)'][i%3];g.fillRect(rnd()*w,rnd()*h,3,2)}},10,10);
const texBand=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#e8d9b8';g.fillRect(0,0,w,h);
 for(let i=0;i<6;i++){g.fillStyle=['#8a5a34','#c97e3a','#6e4526'][i%3];g.fillRect(0,i*44+8,w,20);
  g.fillStyle='rgba(255,240,210,.8)';g.fillRect(0,i*44+28,w,5)}
 for(let i=0;i<900;i++){g.fillStyle='rgba(120,84,48,.35)';g.fillRect(rnd()*w,rnd()*h,3,2)}},1,1);
const texBrain=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b8894a';g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(90,58,28,.85)';g.lineWidth=5;
 for(let i=0;i<26;i++){g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);
  for(let k=0;k<6;k++){x+=(rnd()-0.5)*70;y+=(rnd()-0.5)*70;g.quadraticCurveTo(x+18,y-14,x,y)}g.stroke()}
 for(let i=0;i<700;i++){g.fillStyle='rgba(240,205,140,.5)';g.fillRect(rnd()*w,rnd()*h,3,2)}},2,2);
const texLab=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7d9aa0';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#8aa8ad':'#74969c';g.fillRect(x*128+3,y*128+3,122,122)}
 g.strokeStyle='rgba(30,48,54,.8)';g.lineWidth=5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}
 for(let i=0;i<1200;i++){g.fillStyle='rgba(220,240,240,.25)';g.fillRect(rnd()*w,rnd()*h,3,2)}},8,8);
M.sand=mat('#ffffff',1,0,texSand);M.band=mat('#ffffff',0.62,0.05,texBand);M.brain=mat('#ffffff',0.9,0,texBrain);
M.lab=mat('#ffffff',0.7,0.1,texLab);M.shrimp=mat('#e2c491',0.55,0.05);M.shrimp2=mat('#c98d4e',0.6,0.05);
M.claw=mat('#d9b878',0.5,0.08);M.antenna=mat('#7a3a28',0.6);M.eye=mat('#14100e',0.3,0.2);
M.coralA=mat('#e86a4a',0.85);M.coralB=mat('#e89ab0',0.85);M.coralC=mat('#7a5ac8',0.85);
M.sponge=mat('#e8c83a',0.95);M.anem=mat('#4ac88a',0.8);M.seaweed=mat('#2e7a4a',0.9);
M.rock=mat('#6e7a72',1);M.rock2=mat('#54645e',1);M.goby=mat('#f2cf2c',0.6);M.goby2=mat('#e8e2d4',0.6);
M.fin=new THREE.MeshStandardMaterial({color:'#ffe9a8',roughness:0.5,transparent:true,opacity:0.75,side:THREE.DoubleSide});
M.bubble=new THREE.MeshStandardMaterial({color:'#cfeef8',roughness:0.08,metalness:0.1,transparent:true,opacity:0.38});
M.flash=new THREE.MeshStandardMaterial({color:'#fff3c8',emissive:'#ffb83a',emissiveIntensity:3.2,roughness:0.3,transparent:true,opacity:0});
M.jet=new THREE.MeshStandardMaterial({color:'#bfe8f8',roughness:0.2,transparent:true,opacity:0});
M.ring=new THREE.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false});
M.sunCore=new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff8a1e',emissiveIntensity:1.6,roughness:0.5});
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function tube(points,r,material,parent){const curve=new THREE.CatmullRomCurve3(points);
 const m=mesh(new THREE.TubeGeometry(curve,20,r,6),material,0,0,0,parent);return m}
function coralBranch(parent,x,z,s,material){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 function branch(px,py,pz,dx,dy,dz,len,r,depth){const end=V(px+dx*len,py+dy*len,pz+dz*len);
  const c=cyl(r*0.7,r,len,material,(px+end.x)/2,(py+end.y)/2,(pz+end.z)/2,g,7);
  c.quaternion.setFromUnitVectors(V(0,1,0),V(dx,dy,dz).normalize());
  sph(r*0.85,material,end.x,end.y,end.z,g);
  if(depth<=0)return;
  branch(end.x,end.y,end.z,dx+0.45,dy+0.25,dz+(rnd()-0.5)*0.5,len*0.72,r*0.72,depth-1);
  branch(end.x,end.y,end.z,dx-0.45,dy+0.3,dz+(rnd()-0.5)*0.5,len*0.68,r*0.7,depth-1);}
 branch(0,0,0,0,1,0,0.85*s,0.11*s,3);return g}
function reefDecor(parent,dark=false){ // distant rocks, corals, sponges, anemones, seaweed, shells, bubbles, fish
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(6+rnd()*5,3+rnd()*2.5,6),dark?M.rock2:M.mount2,-28+i*9.5,0.8,-27-rnd()*7,parent);m.castShadow=false;m.scale.z=0.55}
 const cols=[M.coralA,M.coralB,M.coralC];
 for(const sx of[-5.2,-4.1,4.3,5.5]){coralBranch(parent,sx,-3.4-rnd()*1.6,0.9+rnd()*0.5,cols[Math.floor(rnd()*3)]);
  const bc=sph(0.55+rnd()*0.3,M.brain,sx+(rnd()-0.5),0.32,-2.4-rnd(),parent);bc.scale.y=0.62;
  for(let k=0;k<3;k++){const sp=cyl(0.13,0.19,0.75+rnd()*0.5,M.sponge,sx+(rnd()-0.5)*1.4,0.4,-3-rnd()*1.4,parent,10);
   const lip=mesh(new THREE.TorusGeometry(0.13,0.035,7,14),M.sponge,sp.position.x,sp.position.y+0.42,sp.position.z,parent);lip.rotation.x=Math.PI/2}}
 for(let i=0;i<10;i++){const x=-7.5+i*1.65+(rnd()-0.5),z=-1.8-rnd()*3.6;
  const rock=mesh(new THREE.IcosahedronGeometry(0.28+rnd()*0.4,0),i%2?M.rock:M.rock2,x,0.16,z,parent);rock.scale.y=0.6;rock.rotation.set(rnd()*3,rnd()*3,rnd()*3);
  if(i%3===0){const an=new THREE.Group();an.position.set(x,0.34,z);parent.add(an);
   cyl(0.2,0.26,0.22,M.anem,0,0,0,an,12);
   for(let k=0;k<14;k++){const a=k/14*Math.PI*2;const tn=cyl(0.018,0.03,0.34,M.anem,Math.cos(a)*0.13,0.24,Math.sin(a)*0.13,an,5);
    tn.rotation.z=Math.cos(a)*0.45;tn.rotation.x=-Math.sin(a)*0.45}}}
 const weeds=[];
 for(let i=0;i<16;i++){const x=-8+i*1.05+(rnd()-0.5)*0.6,z=-2.2-rnd()*3.4;
  const wd=mesh(new THREE.ConeGeometry(0.09,1.1+rnd()*0.9,6),M.seaweed,x,0.55,z,parent);wd.scale.z=0.35;wd.castShadow=false;weeds.push(wd)}
 ANIM.push(t=>{weeds.forEach((wd,i)=>{wd.rotation.z=Math.sin(t*1.3+i*0.8)*0.09})});
 for(let i=0;i<8;i++){const sh=sph(0.16,M.cream,-6+i*1.7+(rnd()-0.5),0.07,-0.9-rnd()*1.6,parent);sh.scale.set(1,0.45,0.8);sh.rotation.y=rnd()*3}
 for(let i=0;i<3;i++){const st=new THREE.Group();st.position.set(-4.5+i*4.4,0.06,-1.3-i*0.5);parent.add(st);
  sph(0.13,M.orange,0,0,0,st).scale.y=0.4;
  for(let k=0;k<5;k++){const a=k/5*Math.PI*2;const armM=sph(0.16,M.orange,Math.cos(a)*0.26,0,Math.sin(a)*0.26,st);
   armM.scale.set(1.7,0.32,0.55);armM.rotation.y=-a}} 
 const bubbles=[];
 for(let i=0;i<22;i++){const b=sph(0.035+rnd()*0.06,M.bubble,-7+rnd()*14,0.4+rnd()*3,-2-rnd()*4,parent);b.castShadow=false;
  bubbles.push({m:b,x:b.position.x,z:b.position.z,ph:rnd()*6,sp:0.25+rnd()*0.3})}
 ANIM.push(t=>{bubbles.forEach(b=>{b.m.position.y=0.3+((t*b.sp+b.ph)%3.6);b.m.position.x=b.x+Math.sin(t*1.6+b.ph)*0.12})});
 const fishes=[];
 for(let i=0;i<6;i++){const f=new THREE.Group();parent.add(f);
  const body=sph(0.17,i%2?M.orange:M.teal,0,0,0,f);body.scale.set(1.45,0.95,0.5);
  const tail=mesh(new THREE.ConeGeometry(0.15,0.3,8),M.fin,-0.34,0,0,f);tail.rotation.z=Math.PI/2;tail.scale.z=0.3;
  sph(0.035,M.eye,0.2,0.05,0.07,f);sph(0.035,M.eye,0.2,0.05,-0.07,f);
  fishes.push({g:f,ph:i*1.05,r:6.5+(i%3),h:2.6+(i%3)*0.55})}
 ANIM.push(t=>{fishes.forEach(f=>{const a=t*0.14+f.ph;f.g.position.set(Math.cos(a)*f.r,f.h+Math.sin(t*1.4+f.ph)*0.16,-6.5+Math.sin(a)*1.8);
  f.g.rotation.y=-a-Math.PI/2+Math.PI})});
 // god rays (warm, faint)
 for(let i=0;i<4;i++){const ray=mesh(new THREE.ConeGeometry(1.1,9,10,1,true),
   new THREE.MeshBasicMaterial({color:'#ffe2a8',transparent:true,opacity:0.055,side:THREE.DoubleSide,depthWrite:false}),
   -6+i*4,4.6,-7,parent);ray.rotation.z=0.32;ray.castShadow=false;ray.receiveShadow=false}
}
function groundSand(parent){const fl=mesh(new THREE.CircleGeometry(36,48),M.sand,0,-0.02,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false}
function burrow(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const mound=sph(1.25,M.sand,0,-0.55,0,g);mound.scale.set(1.25,0.75,1);
 const hole=mesh(new THREE.CircleGeometry(0.36,24),new THREE.MeshBasicMaterial({color:'#4a3826'}),0,0.34,0.9,g);
 hole.rotation.x=-0.42;
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const peb=mesh(new THREE.IcosahedronGeometry(0.11+rnd()*0.1,0),i%2?M.rock:M.cream,
   Math.cos(a)*0.72,0.3+Math.sin(a)*0.34,0.82,g);peb.scale.y=0.65}
 return g}
// Shrimp facing +x. Giant claw on +z side, animated dactyl + jet + bubble + flash.
function makeShrimp(parent,x,y,z,ry,s=1,phase=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 // abdomen: 6 banded segments curving down-back (ref villosus)
 for(let i=0;i<6;i++){const seg=sph(0.42-i*0.028,M.band,-0.55-i*0.34,0.62-Math.sin(i*0.42)*0.3,0,g);
  seg.scale.set(0.78,0.95,0.82);seg.rotation.z=0.25+i*0.16}
 // tail fan
 for(const dz of[-0.22,0,0.22]){const fan=sph(0.3,M.shrimp2,-2.62,0.08,dz,g);fan.scale.set(1.25,0.32,0.55);fan.rotation.y=dz*1.4;fan.rotation.z=-0.5}
 // carapace + rostrum + eyes
 const car=sph(0.58,M.shrimp,0.18,0.82,0,g);car.scale.set(1.28,0.8,0.74);
 const ros=mesh(new THREE.ConeGeometry(0.13,0.62,9),M.shrimp2,1.18,0.92,0,g);ros.rotation.z=-Math.PI/2+0.18;
 for(const dz of[-0.2,0.2]){cyl(0.045,0.055,0.3,M.shrimp2,0.92,1.02,dz,g,7).rotation.z=-0.7;
  sph(0.13,M.eye,1.06,1.16,dz,g)}
 // long banded antennae sweeping forward (ref)
 for(const dz of[-0.16,0.16]){tube([V(0.95,0.86,dz),V(1.9,1.05,dz*2.6),V(3.0,0.75,dz*4.2),V(3.9,0.15,dz*5.2)],0.028,M.antenna,g);
  tube([V(0.9,0.72,dz),V(1.7,0.55,dz*3.4),V(2.6,0.25,dz*5)],0.02,M.antenna,g)}
 // walking legs (4 pairs, jointed)
 for(const dz of[-0.34,0.34])for(let i=0;i<4;i++){const hx=0.55-i*0.34;
  tube([V(hx,0.45,dz),V(hx-0.12,0.12,dz*1.9),V(hx-0.3,-0.34,dz*2.3)],0.032,M.antenna,g)}
 // swimmerets under abdomen
 for(let i=0;i<4;i++){const sw=sph(0.16,M.fin,-0.8-i*0.36,0.16-Math.sin(i*0.42)*0.18,0,g);sw.scale.set(0.7,0.25,1.15)}
 // small claw (-z)
 tube([V(0.75,0.5,-0.4),V(1.25,0.28,-0.62)],0.09,M.shrimp2,g);
 const small=sph(0.2,M.claw,1.48,0.24,-0.68,g);small.scale.set(1.5,0.75,0.6);small.rotation.z=-0.25;
 const sf=mesh(new THREE.ConeGeometry(0.07,0.34,8),M.claw,1.78,0.34,-0.68,g);sf.rotation.z=-Math.PI/2+0.4;
 // GIANT claw (+z): arm, palm, fixed finger, dactyl pivot with plunger
 tube([V(0.7,0.52,0.42),V(1.2,0.3,0.66)],0.14,M.shrimp2,g);
 const palm=sph(0.54,mat('#c97e3a',0.5,0.08),1.62,0.42,0.72,g);palm.scale.set(0.82,1.42,0.68);palm.rotation.z=0.22;
 const palmBand=sph(0.53,M.band,1.56,0.72,0.72,g);palmBand.scale.set(0.9,0.42,0.7);palmBand.rotation.z=0.22;
 const fixed=mesh(new THREE.ConeGeometry(0.15,0.72,10),M.claw,2.02,0.02,0.72,g);fixed.rotation.z=2.45;
 const dactyl=new THREE.Group();dactyl.position.set(1.78,1.02,0.72);g.add(dactyl);
 const df=sph(0.34,mat('#a85a28',0.5,0.08),0.3,-0.28,0,dactyl);df.scale.set(1.0,1.55,0.58);df.rotation.z=0.55;
 const plunger=cyl(0.1,0.13,0.4,M.cream,-0.02,-0.42,0,dactyl,10);plunger.rotation.z=0.5;
 const socket=mesh(new THREE.TorusGeometry(0.17,0.06,8,18),M.shrimp2,1.86,0.62,0.72,g);socket.rotation.y=0.4;
 // jet cone + cavitation bubble + flash core in front of claw
 const jet=mesh(new THREE.ConeGeometry(0.3,1.25,14,1,true),M.jet.clone(),2.75,0.42,0.72,g);
 jet.rotation.z=Math.PI/2;jet.castShadow=false;
 const bubble=sph(0.34,M.bubble.clone(),3.55,0.42,0.72,g);bubble.castShadow=false;
 const flash=sph(0.2,M.flash.clone(),3.55,0.42,0.72,g);flash.castShadow=false;
 const ringM=mesh(new THREE.TorusGeometry(0.5,0.035,8,36),M.ring.clone(),3.55,0.42,0.72,g);
 ringM.castShadow=false;
 ANIM.push(t=>{const u=((t+phase)%2.9)/2.9;
  // dactyl: cock open, snap shut at u=0.62, reopen slowly
  dactyl.rotation.z=u<0.55?-0.55+u*0.25:u<0.66?-0.41+ (u-0.55)/0.11*0.85:0.44-(u-0.66)/0.34*0.99;
  const jetOn=u>0.62&&u<0.8?Math.sin((u-0.62)/0.18*Math.PI):0;
  jet.material.opacity=jetOn*0.5;jet.scale.set(1,0.6+jetOn*0.7,1);
  // bubble grows 0.62-0.8, collapses 0.8-0.88 with flash, gone after
  let bs=0.001,fo=0,ro=0,rs=0.4;
  if(u>0.62&&u<=0.8)bs=0.25+(u-0.62)/0.18*1.05;
  else if(u>0.8&&u<=0.88){const k=(u-0.8)/0.08;bs=1.3*(1-k)+0.12;fo=Math.sin(k*Math.PI);ro=fo*0.85;rs=0.5+k*1.7}
  bubble.scale.setScalar(Math.max(0.001,bs));bubble.material.opacity=bs>0.05?0.4:0;
  flash.scale.setScalar(0.4+fo*1.5);flash.material.opacity=fo*0.95;
  ringM.scale.setScalar(rs);ringM.material.opacity=ro;
  g.position.y=y+Math.sin(t*1.5+phase)*0.045;});
 return g}
function makeGoby(parent,x,y,z,ry,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const body=sph(0.34,M.goby,0,0.34,0,g);body.scale.set(2.1,0.78,0.62);
 const head=sph(0.3,M.goby,0.62,0.4,0,g);head.scale.set(1,0.92,0.8);
 for(const dz of[-0.15,0.15]){sph(0.085,M.white,0.72,0.66,dz,g);sph(0.045,M.eye,0.78,0.68,dz,g)}
 const mouth=mesh(new THREE.TorusGeometry(0.09,0.025,7,16),M.shrimp2,0.9,0.3,0,g);mouth.rotation.y=Math.PI/2;
 const dorsal=sph(0.3,M.fin,-0.05,0.68,0,g);dorsal.scale.set(1.7,0.75,0.14);
 for(const dz of[-0.24,0.24]){const pec=sph(0.17,M.fin,0.34,0.26,dz,g);pec.scale.set(1,0.65,0.16);pec.rotation.x=dz>0?0.7:-0.7}
 const tail=new THREE.Group();tail.position.set(-0.68,0.34,0);g.add(tail);
 const tf=sph(0.3,M.fin,-0.3,0,0,tail);tf.scale.set(1.15,1.05,0.16);
 for(let i=0;i<7;i++)sph(0.045,M.white,-0.5+i*0.2,0.48-(i%2)*0.18,0.2,g);
 ANIM.push(t=>{tail.rotation.y=Math.sin(t*5.2)*0.32;g.position.y=y+Math.sin(t*2.1)*0.035});
 return g}
// SET A reef burrow x0 — hook: giant shrimp + goby + bubble flash
const setA=new THREE.Group();scene.add(setA);
{groundSand(setA);reefDecor(setA);burrow(setA,-0.4,-4.9,1.15);
 makeShrimp(setA,-1.45,0.66,-4.7,0.3,1.02,0.4);
 makeGoby(setA,2.55,0.06,-2.55,-0.55,1.45);
 board('PISTOL SHRIMP',-3.15,2.8,-3.9,0.32,0.8,setA,'ALMOST SUN-HOT?');
 board('BUBBLE WEAPON',3.15,2.75,-4.0,-0.3,0.8,setA,'NOT A PUNCH');}
// SET B claw lab x-40 — plunger/socket cutaway model
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{const fl=mesh(new THREE.CircleGeometry(36,48),M.lab,0,-0.02,-4,setB);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 reefDecor(setB);
 // lab bench + giant claw model on stand
 box(6.4,0.22,1.7,M.steel,0,0.95,-4.6,setB);
 for(const dx of[-2.9,2.9])box(0.22,0.95,1.4,M.dark,dx,0.47,-4.6,setB);
 cyl(0.09,0.13,0.85,M.dark,-0.4,1.45,-4.6,setB,10);
 const clawG=new THREE.Group();clawG.position.set(-0.4,2.55,-4.6);clawG.rotation.y=0.25;setB.add(clawG);
 const palm=sph(0.85,mat('#c97e3a',0.5,0.08),0,0,0,clawG);palm.scale.set(0.78,1.42,0.68);palm.rotation.z=0.22;
 const pb=sph(0.86,M.band,-0.08,0.48,0,clawG);pb.scale.set(0.9,0.4,0.7);pb.rotation.z=0.22;
 const fixed=mesh(new THREE.ConeGeometry(0.24,1.15,10),M.claw,0.62,-0.72,0,clawG);fixed.rotation.z=2.45;
 const dactyl=new THREE.Group();dactyl.position.set(0.28,0.98,0);clawG.add(dactyl);
 const df=sph(0.55,mat('#a85a28',0.5,0.08),0.48,-0.45,0,dactyl);df.scale.set(0.95,1.55,0.58);df.rotation.z=0.55;
 const plunger=cyl(0.16,0.2,0.62,M.cream,-0.05,-0.68,0,dactyl,12);plunger.rotation.z=0.5;
 const socket=mesh(new THREE.TorusGeometry(0.28,0.09,9,20),M.cream,0.42,0.28,0.55,clawG);
 const jet=mesh(new THREE.ConeGeometry(0.42,1.9,14,1,true),M.jet.clone(),2.0,-0.1,0,clawG);
 jet.rotation.z=Math.PI/2;jet.castShadow=false;
 const bubble=sph(0.52,M.bubble.clone(),3.25,-0.1,0,clawG);bubble.castShadow=false;
 const flash=sph(0.3,M.flash.clone(),3.25,-0.1,0,clawG);flash.castShadow=false;
 ANIM.push(t=>{const u=((t+1.1)%2.9)/2.9;
  dactyl.rotation.z=u<0.55?-0.55+u*0.25:u<0.66?-0.41+(u-0.55)/0.11*0.85:0.44-(u-0.66)/0.34*0.99;
  const jetOn=u>0.62&&u<0.8?Math.sin((u-0.62)/0.18*Math.PI):0;
  jet.material.opacity=jetOn*0.5;
  let bs=0.001,fo=0;
  if(u>0.62&&u<=0.8)bs=0.25+(u-0.62)/0.18*1.05;
  else if(u>0.8&&u<=0.88){const k=(u-0.8)/0.08;bs=1.3*(1-k)+0.12;fo=Math.sin(k*Math.PI)}
  bubble.scale.setScalar(Math.max(0.001,bs));flash.scale.setScalar(0.4+fo*1.5);flash.material.opacity=fo*0.95});
 // jars + hydrophone tank on bench
 for(let i=0;i<3;i++){cyl(0.3,0.3,0.85,M.glass,-2.5+i*0.85,1.5,-4.9,setB,14);
  sph(0.2,i%2?M.coralA:M.coralB,-2.5+i*0.85,1.32,-4.9,setB).scale.y=0.7;
  cyl(0.32,0.32,0.09,M.metal,-2.5+i*0.85,1.96,-4.9,setB,14)}
 board('PLUNGER + SOCKET',-3.15,2.85,-3.9,0.32,0.8,setB,'WATER PISTOL');
 board('90 KM/H JET',3.15,2.8,-4.0,-0.3,0.8,setB,'IN A BLINK');}
// SET C cavitation chamber x+40 — collapse flash + sun comparison + estimate
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{groundSand(setC);reefDecor(setC,true);
 // giant slow-mo bubble centre-back
 const bigBubble=sph(1.25,M.bubble.clone(),-0.6,2.5,-5.2,setC);bigBubble.castShadow=false;
 const bigFlash=sph(0.55,M.flash.clone(),-0.6,2.5,-5.2,setC);bigFlash.castShadow=false;
 const rings=[];
 for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.7,0.045,8,40),M.ring.clone(),-0.6,2.5,-5.0,setC);r.castShadow=false;rings.push(r)}
 ANIM.push(t=>{const u=((t+0.7)%3.4)/3.4;let bs,fo=0;
  if(u<0.55)bs=0.45+u/0.55*0.85;
  else if(u<0.68){const k=(u-0.55)/0.13;bs=1.3*(1-k)+0.14;fo=Math.sin(k*Math.PI)}
  else bs=0.14+(u-0.68)/0.32*0.31;
  bigBubble.scale.setScalar(bs);bigBubble.material.opacity=0.22;
  bigFlash.scale.setScalar(0.35+fo*1.6);bigFlash.material.opacity=fo*0.95;
  rings.forEach((r,i)=>{const k=clamp(fo*1.2-i*0.22);r.scale.setScalar(0.6+k*2.6);r.material.opacity=k*0.75})});
 // sun comparison sphere with rays
 const sunG=new THREE.Group();sunG.position.set(2.95,3.05,-5.6);setC.add(sunG);
 sph(0.85,M.sunCore,0,0,0,sunG);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const ray=mesh(new THREE.ConeGeometry(0.14,0.75,7),M.sunCore,Math.cos(a)*1.25,Math.sin(a)*1.25,0,sunG);
  ray.rotation.z=a-Math.PI/2}
 ANIM.push(t=>{sunG.rotation.z=Math.sin(t*0.7)*0.08;sunG.position.y=3.1+Math.sin(t*1.2)*0.09});
 makeShrimp(setC,-3.4,0.35,-4.3,0.5,0.72,1.9);
 board('5,000 K',-3.15,2.9,-3.9,0.32,0.82,setC,'ESTIMATE FROM FLASH');
 board('SUN: 5,500 C',3.15,1.95,-4.0,-0.3,0.8,setC,'NOT A THERMOMETER');}
// SET D goby burrow dusk x+80 — antenna contact, callback
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{groundSand(setD);reefDecor(setD);burrow(setD,0.3,-4.7,1.3);
 makeShrimp(setD,-1.85,0.54,-4.5,0.34,0.92,2.2);
 makeGoby(setD,2.45,0.08,-2.7,-0.55,1.5);
 // antenna touching goby (warning link)
 tube([V(0.15,1.35,-4.15),V(1.15,1.15,-3.95),V(2.0,0.72,-3.78)],0.03,M.antenna,setD);
 board('WATCHMAN GOBY',-3.15,2.8,-3.9,0.32,0.8,setD,'EYES ON GUARD');
 board('ANTENNA ALARM',3.15,2.75,-4.0,-0.3,0.8,setD,'WARNING FLICKS');}
// held props — mitten at prop sides (real grip)
const bubbleModel=new THREE.Group();scene.add(bubbleModel);bubbleModel.userData.hw=0.25;
{const ring=mesh(new THREE.TorusGeometry(0.25,0.035,9,28),M.metal,0,0,0,bubbleModel);
 const bb=sph(0.22,M.bubble,0,0,0,bubbleModel);bb.castShadow=false;
 sph(0.09,M.flash.clone(),0,0,0,bubbleModel).material.opacity=0.85;
 cyl(0.035,0.045,0.3,M.wood,0,-0.4,0,bubbleModel,9);}
const hydrophone=new THREE.Group();scene.add(hydrophone);hydrophone.userData.hw=0.16;
{cyl(0.09,0.11,0.52,M.dark,0,0.08,0,hydrophone,14);
 cyl(0.115,0.115,0.1,M.metal,0,0.38,0,hydrophone,14);
 for(let i=0;i<4;i++){const gr=mesh(new THREE.TorusGeometry(0.1,0.016,6,18),M.metal,0,0.22-i*0.11,0,hydrophone);gr.rotation.x=Math.PI/2}
 const cable=mesh(new THREE.TorusGeometry(0.24,0.03,7,24),M.dark,0.18,-0.32,0,hydrophone);cable.rotation.x=0.5;
 cyl(0.04,0.05,0.3,M.wood,0,-0.32,0,hydrophone,9);}
const thermometer=new THREE.Group();scene.add(thermometer);thermometer.userData.hw=0.14;
{box(0.3,0.78,0.05,M.wood2,0,0,-0.04,thermometer);
 cyl(0.045,0.045,0.62,M.glass,0,0.08,0.02,thermometer,10);
 cyl(0.028,0.028,0.44,mat('#d8232a',0.4),0,-0.02,0.025,thermometer,8);
 sph(0.09,mat('#d8232a',0.4),0,-0.3,0.025,thermometer);
 for(let i=0;i<6;i++)box(0.09,0.018,0.012,M.dark,0.1,-0.16+i*0.11,0.0,thermometer);}
const magnifier=new THREE.Group();scene.add(magnifier);magnifier.userData.hw=0.23;
{const ring=mesh(new THREE.TorusGeometry(0.23,0.035,9,30),M.gold,0,0.14,0,magnifier);
 const lens=mesh(new THREE.CircleGeometry(0.22,28),M.glass,0,0.14,0,magnifier);lens.castShadow=false;
 cyl(0.04,0.05,0.42,M.wood,0,-0.32,0,magnifier,9);}
const ruler=new THREE.Group();scene.add(ruler);ruler.userData.hw=0.36;
{box(0.78,0.16,0.035,mat('#f2cf2c',0.55),0,0,0,ruler);
 for(let i=0;i<9;i++)box(0.02,i%2?0.06:0.1,0.012,M.dark,-0.34+i*0.085,0.03,0.025,ruler);}
const clipboard=new THREE.Group();scene.add(clipboard);clipboard.userData.hw=0.2;
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const PROPS=[bubbleModel,hydrophone,thermometer,magnifier,ruler,clipboard];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop.userData.hw||0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(dario,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// Shot plan: types cycle hero/OTS/ECU-snap/crane/whip/dolly-Dutch per mandat; sets A0 B-40 C40 D80
const SETOFF=[0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,-40,-40,40,40,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80];
const CARDS=[["ALMOST AS HOT AS THE SUN!",66,'#ffe36b'],['BUBBLES ARE HARMLESS?',76,'#ffffff'],
 ['BECAUSE: SEA TEARS INTO VAPOUR!',58,'#7fe8d8'],['PISTOL SHRIMP, FINGER-SIZED',62,'#ffe36b'],
 ['PUNCH ITS PREY FLAT?',76,'#ffffff'],['THE CLAW NEVER TOUCHES IT',64,'#7fe8d8'],
 ['CLAW = HALF ITS BODY',72,'#ffe36b'],['ONE ENORMOUS HAND?!',80,'#ffffff'],
 ['PLUNGER + SOCKET',84,'#7fe8d8'],['SNAP! WATER JET!',88,'#ffe36b'],
 ['HOW FAST CAN IT SQUIRT?',68,'#ffffff'],['90 KM/H, IN A BLINK',76,'#7fe8d8'],
 ['SEAWATER FLASHES TO VAPOUR',62,'#ffe36b'],['THE BUBBLE IS THE BULLET?',64,'#ffffff'],
 ['THE COLLAPSE IS!',88,'#7fe8d8'],['SHOCK WAVE STUNS PREY',70,'#ffe36b'],
 ['BANG = BUBBLE DYING?',76,'#ffffff'],['SOUND FOLLOWS THE COLLAPSE',60,'#7fe8d8'],
 ['2001: A TINY FLASH!',84,'#ffe36b'],['LIGHT WITHOUT GLOWING ORGANS?',56,'#ffffff'],
 ['SHRIMPOLUMINESCENCE!',72,'#7fe8d8'],['AT LEAST 5,000 KELVIN',70,'#ffe36b'],
 ['4,700 DEGREES CELSIUS?!',68,'#ff8a6a'],['ESTIMATED, NOT MEASURED',68,'#7fe8d8'],
 ['MILLIMETRES, SPLIT SECOND',66,'#ffe36b'],['BOIL THE REEF?',88,'#ffffff'],
 ['HEAT VANISHES INSTANTLY',66,'#7fe8d8'],['WATCHMAN GOBY GUARD',72,'#ffe36b'],
 ['A FISH BODYGUARD?',80,'#ffffff'],['ANTENNA WARNING FLICKS',66,'#7fe8d8'],
 ['GOBY WATCHES, SHRIMP DIGS',64,'#ffe36b'],['SUN-HOT BUBBLE?!',88,'#ffffff'],
 ['FIRES PHYSICS, NOT BULLETS',62,'#7fe8d8'],['THE FLASHING-BUBBLE SHRIMP',62,'#ffe36b']];
const TYPES=['hero','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','whip','dolly','hero','ots','crane','whip','hero','ots','ecu','crane','whip','hero','pullback'];
const PROPPLAN=[[bubbleModel,clipboard],[clipboard,bubbleModel],[bubbleModel,hydrophone],[ruler,clipboard],[clipboard,magnifier],
 [bubbleModel,clipboard],[ruler,magnifier],[magnifier,ruler],[bubbleModel,clipboard],[hydrophone,bubbleModel],
 [clipboard,hydrophone],[bubbleModel,clipboard],[bubbleModel,hydrophone],[clipboard,bubbleModel],[bubbleModel,clipboard],
 [hydrophone,clipboard],[clipboard,hydrophone],[hydrophone,bubbleModel],[bubbleModel,clipboard],[clipboard,magnifier],
 [bubbleModel,thermometer],[thermometer,clipboard],[clipboard,thermometer],[thermometer,bubbleModel],[ruler,clipboard],
 [clipboard,thermometer],[bubbleModel,clipboard],[clipboard,magnifier],[magnifier,clipboard],[bubbleModel,clipboard],
 [clipboard,ruler],[bubbleModel,clipboard],[bubbleModel,hydrophone],[bubbleModel,clipboard]];
for(let li=0;li<34;li++){
 shot(li,t=>{hideAll();const off=SETOFF[li],type=TYPES[li],sp=SPEAKER[li];
  const sway=Math.sin(t*1.7+li)*0.06;
  if(type==='crane'||type==='pullback'){
   duo(off-1.5,0.85,off+1.35,0.35,0.3,-0.5);
   place(nia,off+2.9,-0.7,-0.5);idle(nia,t);face(nia,li===33?'grin':'calm');
   crowd.slice(0,li===33?6:3).forEach((c,i)=>{place(c,off-4.1+i*1.35,-0.7-(i%2)*0.9,0.3);idle(c,t);face(c,li===33?'grin':'calm');if(li===33)wave(c,t+i*0.22)});
  }else if(type==='ots'){
   duo(off-1.2,-1.05,off+0.4,-0.2,0.5,-0.25);
   place(nia,off+2.1,-0.95,-0.55);idle(nia,t);face(nia,'calm');
  }else if(type==='ecu'){
   duo(off-0.55,-0.4,off+0.8,-1.05,0.55,-0.7);
   place(nia,off+2.2,-0.7,-0.5);idle(nia,t);face(nia,'wide');
  }else if(type==='whip'){
   duo(off-1.05,0.2,off+1.1,-0.4,0.55,-0.8);
   place(nia,off+2.3,-1.1,-0.5);idle(nia,t);face(nia,'wide');
  }else{
   duo(off-0.42+sway,0.55,off+0.95,-0.35,0.38,-0.55);
   place(nia,off+2.05,-1.05,-0.5);idle(nia,t);face(nia,li%5===0?'wide':'calm');
  }
  idle(maya,t);idle(dario,t);
  face(maya,sp==='maya'?'grin':'calm');face(dario,sp==='dario'?'shout':'wide');
  if(li===5||li===23)face(maya,'shout');
  const [pa,pb]=PROPPLAN[li];
  holdProp(maya,pa,-0.18,0.92,0.52);holdProp(dario,pb,0.22,0.9,0.5);
  if(type==='whip'&&sp==='dario')wave(dario,t);
  if(li===33){wave(maya,t);wave(nia,t+0.3)}
  if(sp==='dario'&&(type==='whip'||type==='ots'))bangAt=headC(dario).add(V(0.34,0.55,0));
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
const KEYWORDS=new Set(['tiny','shrimp','fires','bubble','almost','hot','sun','bubbles','soft','harmless','because','claw','shoots','water','fast','sea','tears','vapour','crushes','shut','pistol','finger-sized','hunter','tropical','reefs','giant','punch','prey','flat','never','touches','victim','half','body','enormous','hand','plunger','socket','snaps','blasts','jet','ninety','kilometres','hour','blink','pressure','seawater','flashes','bullet','collapse','ocean','slams','violently','implosion','shock','wave','stun','bang','dying','high-speed','cameras','proved','sound','follows','thousand','scientists','detected','flash','light','glowing','organs','shrimpoluminescence','collapsing','implies','five','kelvin','four','seven','hundred','degrees','celsius','estimated','never','measured','thermometer','split','second','millimetres','wide','boil','reef','heat','vanishes','instantly','share','burrow','watchman','goby','guard','fish','bodyguard','antenna','touching','warning','flicks','watches','digs','cleans','defends','engineer','sun-hot','physics','bullets','subscribe']);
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
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='dario'&&dario.root.visible)face(dario,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 ANIM.forEach(fn=>fn(t));
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
