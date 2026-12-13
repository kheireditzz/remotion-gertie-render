// Video 211 Pando Forest Of One — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, benda realistis (trough/truss/menara/kapal ref Wikimedia) grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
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
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a8c8d8');
scene.fog=new THREE.Fog('#b8c8a8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
{const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=0.5;}
await post.addAO({aoRadius:1.1,distanceFalloff:0.9,intensity:2.4,color:new THREE.Color('#2a2018')});
renderer.toneMappingExposure=0.58;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
// inga=pahlawan engineer oranye hi-vis+cap, bram=peragu kapten navy+beret
const maya=SR.build({...base,jacket:'#1c6a4a',jacket2:'#124a32',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#8a5a2a'});
const finn=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[maya,finn,...crowd];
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a8ab8');gr.addColorStop(0.55,'#b8d0b8');gr.addColorStop(1,'#e8c88a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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




// ===== Video 211 sets ref ref-photos/: aspen batang putih bekas mata hitam, kanopi hijau-emas, sage, rusa mule telinga besar, pagar =====
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e6834';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.fillStyle=['#6e8c4a','#4e6834','#86a058','#9aa068','#7a6a44'][i%5];g.globalAlpha=0.55;g.fillRect(rnd()*w,rnd()*h,3,6+rnd()*11)}
 g.globalAlpha=1},8,8);
const texSoil=canvasTex(512,512,(g,w,h)=>{const cols=['#6e4c2e','#7e5a38','#5e4028','#8a6a44','#4e3420'];
 for(let i=0;i<10;i++){g.fillStyle=cols[i%5];g.fillRect(0,i*h/10,w,h/10+2)}
 for(let i=0;i<1800;i++){g.fillStyle=['#9a7a52','#3e2a18','#b08c5e'][i%3];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,5,3)}g.globalAlpha=1},4,2);
const texBark=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#f2eee2';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#e2dcc8','#faf6ea','#d4ccb4'][i%3];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,8+rnd()*20,3)}
 g.globalAlpha=0.85;g.fillStyle='#2a241e';
 for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h;g.beginPath();g.ellipse(x,y,7+rnd()*9,3.5+rnd()*3,0,0,7);g.fill()}
 g.globalAlpha=1},1,2);
const MM={ground:mat('#ffffff',1,0,texGround),soil:mat('#ffffff',1,0,texSoil),bark:mat('#ffffff',0.72,0,texBark),
 barkDead:mat('#cfc8b8',0.95),black:mat('#241e18',0.9),leaf:mat('#4e8c3a',0.85),leaf2:mat('#6aa84a',0.85),
 leafGold:mat('#e8b83a',0.8),leafGold2:mat('#f2cf2c',0.8),sage:mat('#8a9a7a',0.98),sage2:mat('#6e8262',0.98),
 spruce:mat('#2a4e34',0.95),spruce2:mat('#38603e',0.95),trunk:mat('#5a4028',0.95),root:mat('#7a5230',0.9),
 rootGlow:mat('#c88a3a',0.6),rock:mat('#8a8478',0.98),hill:mat('#5e7a52',1),dirt:mat('#6e5234',1),
 deer:mat('#b07a4e',0.9),deer2:mat('#c89468',0.9),deerBelly:mat('#e8d8bc',0.9),antler:mat('#d8c8a8',0.85),
 steel:mat('#6a7278',0.35,0.8),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),white:mat('#f6f0e2',0.7),
 orange:mat('#e86a10',0.65),seed:mat('#e8dcc0',0.8),glass:new THREE.MeshStandardMaterial({color:'#d8eef2',transparent:true,opacity:0.3,roughness:0.08,envMapIntensity:1.4})};
[MM.leaf,MM.leaf2,MM.leafGold,MM.leafGold2].forEach(m=>m.side=THREE.DoubleSide);
const leafDiscs=[],deerHeads=[],suckers=[];
function aspen(parent,x,z,s=1,gold=false,dead=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=rnd()*6.28;parent.add(g);
 const H=5.6+rnd()*1.4;
 cyl(0.13,0.2,H,dead?MM.barkDead:MM.bark,0,H/2,0,g,14);
 cyl(0.21,0.26,0.55,MM.black,0,0.27,0,g,14);
 for(let i=0;i<7;i++){const sc=sph(0.055,MM.black,(rnd()-0.5)*0.2,0.8+rnd()*(H-1.6),0.16,g);sc.scale.set(1.5,0.55,0.35);sc.castShadow=false}
 for(let i=0;i<5;i++){const a=i*1.26+rnd()*0.5,by=H*0.62+i*0.32;
  const br=cyl(0.025,0.05,1.5,dead?MM.barkDead:MM.trunk,Math.cos(a)*0.55,by+0.4,Math.sin(a)*0.55,g,7);
  br.rotation.z=Math.cos(a)*0.85;br.rotation.x=-Math.sin(a)*0.85}
 if(!dead){const cols=gold?[MM.leafGold,MM.leafGold2,MM.leaf2]:[MM.leaf,MM.leaf2,MM.leaf];
  for(let i=0;i<6;i++){const c=sph(0.85+rnd()*0.45,cols[i%3],(rnd()-0.5)*1.9,H-0.5+rnd()*1.1,(rnd()-0.5)*1.4,g);c.scale.y=0.78}
  for(let i=0;i<12;i++){const a=rnd()*6.28,rr=0.9+rnd()*0.9;
   const d=mesh(new THREE.CircleGeometry(0.11,10),gold?MM.leafGold2:MM.leaf2,Math.cos(a)*rr,H-0.9+rnd()*1.6,Math.sin(a)*rr*0.7,g);
   d.material= d.material; d.castShadow=false;leafDiscs.push({d,ph:rnd()*6.28,rz:rnd()*3})}}
 const sh=mesh(new THREE.CircleGeometry(0.7,20),new THREE.MeshBasicMaterial({color:'#1a2412',transparent:true,opacity:0.28,depthWrite:false}),0,0.035,0,g);
 sh.rotation.x=-Math.PI/2;sh.castShadow=false;return g}
function spruce(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.09,0.14,1.2,MM.trunk,0,0.6,0,g,8);
 for(let i=0;i<4;i++)mesh(new THREE.ConeGeometry(1.15-i*0.24,1.7,12),i%2?MM.spruce:MM.spruce2,0,1.5+i*0.95,0,g);
 return g}
function sageBush(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<5;i++){const b=sph(0.3+rnd()*0.18,i%2?MM.sage:MM.sage2,(rnd()-0.5)*0.7,0.26,(rnd()-0.5)*0.5,g);b.scale.y=0.6}
 return g}
function grassTuft(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const b=box(0.045,0.5+rnd()*0.45,0.02,i%2?MM.leaf2:MM.sage,(rnd()-0.5)*0.45,0.3,(rnd()-0.5)*0.35,g);
  b.rotation.z=(rnd()-0.5)*0.5;b.rotation.y=rnd()*3}return g}
function grove(parent,goldMix=false){box(36,0.5,20,MM.ground,0,-0.25,-4,parent);
 const path=box(1.5,0.06,15,MM.dirt,0.4,0.03,-3.5,parent);path.castShadow=false;
 for(let i=0;i<20;i++){const p=sph(0.13+rnd()*0.3,MM.rock,-13+rnd()*26,0.07,-6+rnd()*7,parent);p.scale.y=0.55}
 for(let i=0;i<16;i++)grassTuft(parent,(i%2?1:-1)*(3.6+rnd()*8.5),-1.2-rnd()*4.5,0.6+rnd()*0.45);
 for(let i=0;i<10;i++)sageBush(parent,(i%2?1:-1)*(4.4+rnd()*7.5),-1.6-rnd()*3.6,0.8+rnd()*0.6);
 const xs=[-11,-8.6,-6.4,-4.6,-2.9,3.1,4.8,6.6,8.8,11.2];
 xs.forEach((x,i)=>aspen(parent,x,-4.6-(i%3)*1.7,0.95+rnd()*0.35,goldMix&&i%2===0));
 for(let i=0;i<9;i++)aspen(parent,-12+i*3.0+(rnd()-0.5),-10.5-rnd()*2.5,1.15+rnd()*0.4,goldMix&&i%3===0);
 aspen(parent,-6.8,1.6,1.05,goldMix);aspen(parent,7.0,1.4,1.1,false);
 spruce(parent,-14.5,-9,1.5);spruce(parent,14.5,-9.5,1.6);spruce(parent,-13,-13,1.8);spruce(parent,13.5,-13.5,1.9);
 for(const[hx,hz,hs]of[[-9,-24,8],[8,-26,9],[0,-30,10]]){
  const hill=mesh(new THREE.ConeGeometry(hs,hs*0.45,20),MM.hill,hx,hs*0.16,hz,parent);hill.castShadow=false}}
function sucker(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.035,0.05,1.15,MM.bark,0,0.57,0,g,10);
 for(let i=0;i<6;i++){const a=i*1.05;const d=mesh(new THREE.CircleGeometry(0.13,10),i%2?MM.leaf2:MM.leaf,Math.cos(a)*0.22,1.05+rnd()*0.35,Math.sin(a)*0.22,g);
  d.castShadow=false;leafDiscs.push({d,ph:rnd()*6.28,rz:rnd()*3})}
 const top=sph(0.24,MM.leaf2,0,1.32,0,g);top.scale.y=0.8;
 suckers.push({g,ph:rnd()*6.28});return g}
function deer(parent,x,z,ry=0,eat=true){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const body=sph(0.62,MM.deer,0,1.18,0,g);body.scale.set(1.45,0.85,0.72);
 const belly=sph(0.55,MM.deerBelly,0,1.02,0,g);belly.scale.set(1.35,0.7,0.66);
 for(const[lx,lz]of[[-0.62,0.24],[-0.62,-0.24],[0.62,0.24],[0.62,-0.24]]){
  cyl(0.055,0.04,1.05,MM.deer2,lx,0.52,lz,g,8);box(0.14,0.07,0.1,MM.black,lx+0.03,0.035,lz,g)}
 const tail=mesh(new THREE.ConeGeometry(0.11,0.42,9),MM.deerBelly,-0.95,1.32,0,g);tail.rotation.z=0.7;
 const hg=new THREE.Group();hg.position.set(0.82,1.42,0);g.add(hg);
 const neck=cyl(0.15,0.21,0.85,MM.deer,0.12,0.22,0,hg,10);neck.rotation.z=-0.55;
 const head=sph(0.27,MM.deer2,0.48,0.58,0,hg);head.scale.set(1.25,0.9,0.78);
 const muzzle=sph(0.16,MM.deerBelly,0.78,0.46,0,hg);muzzle.scale.set(1.3,0.75,0.7);
 sph(0.065,MM.black,0.97,0.5,0,hg);
 for(const sd of[-1,1]){sph(0.045,MM.black,0.58,0.68,sd*0.19,hg);
  const ear=sph(0.2,MM.deer2,0.3,0.86,sd*0.34,hg);ear.scale.set(0.55,1.25,0.28);ear.rotation.x=sd*0.5;ear.rotation.z=-0.25;
  const earIn=sph(0.13,MM.deerBelly,0.34,0.86,sd*0.4,hg);earIn.scale.set(0.4,1.1,0.16);earIn.rotation.x=sd*0.5;
  const a1=cyl(0.025,0.04,0.62,MM.antler,0.34,1.05,sd*0.16,hg,7);a1.rotation.z=-0.35;a1.rotation.x=sd*0.35;
  const a2=cyl(0.018,0.03,0.45,MM.antler,0.5,1.32,sd*0.3,hg,7);a2.rotation.z=0.5;a2.rotation.x=sd*0.3;
  const a3=cyl(0.015,0.025,0.36,MM.antler,0.2,1.3,sd*0.26,hg,7);a3.rotation.z=-0.9;a3.rotation.x=sd*0.3}
 const sh=mesh(new THREE.CircleGeometry(0.95,22),new THREE.MeshBasicMaterial({color:'#1a2412',transparent:true,opacity:0.3,depthWrite:false}),0,0.03,0,g);
 sh.rotation.x=-Math.PI/2;sh.scale.set(1.3,0.65,1);sh.castShadow=false;
 deerHeads.push({hg,eat,ph:rnd()*6.28});return g}
// SET A x0 hutan Pando
const setA=new THREE.Group();scene.add(setA);
{grove(setA,true);
 sucker(setA,-2.6,-2.6,0.9);sucker(setA,2.9,-2.9,1.0);sucker(setA,-4.2,-3.4,0.75);
 board('PANDO',-6.9,3.9,-3.6,0.2,0.95,setA,'UTAH');board('ONE TREE?!',7.1,3.9,-3.6,-0.2,0.95,setA,'ONE ORGANISM');
 board('47,000 TRUNKS',0,6.6,-10.5,0,1.05,setA,'ALL CONNECTED')}
// SET B x+40 akar + skala
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{grove(setB,false);
 const wall=box(15,3.2,0.7,MM.soil,0,-0.85,-5.0,setB);wall.castShadow=false;
 box(15,0.24,0.85,MM.dirt,0,0.82,-5.0,setB);
 const rootPts=[V(-7.0,-0.15,-4.55),V(-4.5,-0.75,-4.5),V(-1.5,-0.3,-4.55),V(1.5,-0.9,-4.5),V(4.5,-0.35,-4.55),V(7.0,-0.7,-4.5)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rootPts),64,0.17,10),MM.root,0,0,0,setB);
 const root2=[V(-6.5,-1.35,-4.53),V(-3,-1.0,-4.48),V(0,-1.55,-4.53),V(3.2,-1.05,-4.48),V(6.5,-1.45,-4.53)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(root2),64,0.12,10),MM.root,0,0,0,setB);
 for(const rx of[-6.4,-2.9,0.2,3.1,6.6]){
  const up=[V(rx,-0.45,-4.55),V(rx+0.2,0.25,-4.4),V(rx,0.9,-4.2)];
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(up),20,0.09,8),MM.root,0,0,0,setB);
  sph(0.14,MM.rootGlow,rx,-0.4,-4.38,setB)}
 sucker(setB,-2.7,-3.0,1.15);sucker(setB,0.3,-3.3,1.3);sucker(setB,3.3,-3.0,1.05);sucker(setB,-5.2,-3.6,0.85);sucker(setB,5.6,-3.7,0.9);
 const seed=sph(0.16,MM.seed,-4.6,0.5,-2.4,setB);seed.scale.set(1.4,0.7,0.9);
 mesh(new THREE.ConeGeometry(0.2,0.5,10),MM.white,-4.6,0.85,-2.4,setB);
 board('106 ACRES',-6.9,3.9,-3.6,0.18,0.95,setB,'ONE CLONE');board('6,000 TONNES',7.0,3.9,-3.6,-0.18,0.95,setB,'HEAVIEST TREE');
 board('I SPREAD',0,6.6,-10.5,0,1.0,setB,'PANDO IN LATIN')}
// SET C x+80 umur tak pasti + rusa makan sucker
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{grove(setC,false);
 aspen(setC,-4.4,-3.2,1.0,false,true);aspen(setC,5.2,-3.6,0.95,false,true);aspen(setC,0.8,-5.2,1.05,false,true);
 deer(setC,2.7,-3.6,-0.5,true);deer(setC,-4.9,-3.4,0.7,false);
 sucker(setC,4.55,-1.55,0.8);sucker(setC,-3.4,-2.5,0.65);
 const stump=cyl(0.3,0.36,0.55,MM.barkDead,-2.2,0.27,-2.2,setC,14);
 cyl(0.26,0.26,0.05,MM.seed,-2.2,0.57,-2.2,setC,14);
 board('AGE UNKNOWN',-6.9,3.9,-3.6,0.18,0.95,setC,'NOT PROVEN');board('MULE DEER',7.0,3.9,-3.6,-0.18,0.95,setC,'EAT THE SUCKERS');
 board('THOUSANDS?',0,6.6,-10.5,0,1.0,setC,'ESTIMATES VARY')}
// SET D x+120 pagar + tumbuh lagi
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{grove(setD,true);
 for(let i=0;i<9;i++){const fx=-8+i*2.0;cyl(0.055,0.07,2.3,MM.wood,fx,1.15,-3.9,setD,9);
  sph(0.075,MM.wood2,fx,2.32,-3.9,setD)}
 for(const wy of[0.55,1.25,1.95]){const wire=cyl(0.016,0.016,16.4,MM.steel,0,wy,-3.9,setD,6);wire.rotation.z=Math.PI/2;wire.castShadow=false}
 for(let i=0;i<25;i++){const vx=-7.8+i*0.65;const v=cyl(0.008,0.008,1.85,MM.steel,vx,1.25,-3.92,setD,5);v.castShadow=false}
 for(let i=0;i<11;i++)sucker(setD,-6.5+i*1.3+(rnd()-0.5)*0.5,-4.9-(i%3)*0.9,0.95+rnd()*0.55);
 deer(setD,4.7,-2.7,-0.7,false);
 board('FENCED = GROWING',-6.8,3.9,-3.4,0.18,0.92,setD,'YOUNG STEMS BACK');board('SUCKERS SURVIVE',6.9,3.9,-3.4,-0.18,0.92,setD,'PROTECTED');
 board('FOREST OF ONE',0,6.6,-10.5,0,1.0,setD,'PANDO LIVES')}
// ranting daun aspen bulat digenggam June (grip mitten di ranting)
const sprig=new THREE.Group();scene.add(sprig);
{const br=cyl(0.03,0.045,1.15,MM.trunk,0,0,0,sprig,9);br.rotation.z=0.25;
 for(let i=0;i<9;i++){const a=i*0.7;const d=mesh(new THREE.CircleGeometry(0.105,12),i%3===0?MM.leafGold2:MM.leaf2,
   Math.cos(a)*0.3,0.28+i*0.075,Math.sin(a)*0.16,sprig);d.castShadow=false;
  const st=cyl(0.008,0.012,0.3,MM.trunk,Math.cos(a)*0.15,0.2+i*0.075,Math.sin(a)*0.08,sprig,5);st.rotation.z=Math.cos(a)*1.1;st.castShadow=false}}
function holdSprig(c){sprig.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,0.62);P.y=0.95;
 sprig.scale.setScalar(0.5);sprig.position.copy(P);sprig.rotation.set(0.05,c.root.rotation.y,0.1);
 arm(c,'Left',P.clone().add(V(0,-0.12,0)),dirW(c,1,-0.4,0.3))}
// tag pohon aluminium digenggam Bram
const tag=new THREE.Group();scene.add(tag);
{box(0.52,0.34,0.035,MM.steel,0,0,0,tag);box(0.44,0.1,0.045,MM.orange,0,0.07,0.005,tag);
 box(0.36,0.05,0.045,MM.black,0,-0.07,0.005,tag);
 const ring=mesh(new THREE.TorusGeometry(0.11,0.02,8,20),MM.steel,0,0.3,0,tag);
 cyl(0.025,0.035,0.4,MM.wood,0,-0.36,0,tag,8)}
function holdTag(c){tag.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48).addScaledVector(sd,-0.3);P.y=1.2;
 tag.scale.setScalar(0.58);tag.position.copy(P);tag.rotation.set(-0.08,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.3,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ranger karakter ketiga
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;sprig.visible=false;tag.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["ONE TREE?!", 300, 120, "#ffe36b"], ["THOUSANDS OF TRUNKS?!", 285, 64, "#ffffff"], ["ONE ROOT SYSTEM", 300, 92, "#7ff2e2"], ["PANDO, UTAH", 300, 104, "#ffe36b"], ["47,000 TRUNKS?!", 300, 104, "#ffffff"], ["ONE MALE CLONE", 300, 104, "#7ff2e2"], ["106 ACRES", 300, 120, "#ffe36b"], ["80 FOOTBALL FIELDS?!", 285, 72, "#ffffff"], ["6,000 TONNES", 300, 104, "#7ff2e2"], ["I SPREAD", 300, 120, "#ffe36b"], ["ONE TINY SEED?", 300, 104, "#ffffff"], ["SUCKERS RISE", 300, 104, "#7ff2e2"], ["150 YEARS EACH", 300, 104, "#ffe36b"], ["PANDO SURVIVES?", 300, 104, "#ffffff"], ["FRESH SUCKERS", 300, 104, "#7ff2e2"], ["LEAVES TREMBLE", 300, 104, "#ffe36b"], ["QUAKING ASPEN!", 300, 104, "#ffffff"], ["GOLD TOGETHER", 300, 104, "#7ff2e2"], ["GENETIC TESTING", 300, 104, "#ffe36b"], ["HOW OLD, REALLY?", 285, 72, "#ffffff"], ["NOBODY KNOWS", 300, 104, "#7ff2e2"], ["THOUSANDS... OR MORE", 285, 72, "#ffe36b"], ["80,000 PROVEN?", 300, 104, "#ffffff"], ["VERY ROUGH ESTIMATE", 285, 72, "#7ff2e2"], ["SLOWLY THINNING", 300, 104, "#ffe36b"], ["WHAT'S HURTING IT?", 285, 72, "#ffffff"], ["DEER EAT SUCKERS", 300, 104, "#7ff2e2"], ["NO REPLACEMENTS", 300, 104, "#ffe36b"], ["NO BABIES?!", 300, 104, "#ffffff"], ["DISEASE + DROUGHT", 300, 104, "#7ff2e2"], ["FENCES HELP", 300, 104, "#ffe36b"], ["REPLACE ITSELF?", 300, 104, "#ffffff"], ["GROW TALL AGAIN", 300, 104, "#7ff2e2"], ["FOREST THAT SPREADS", 285, 72, "#ffe36b"], ["MIND BLOWN.", 300, 104, "#ffffff"], ["FOREST OF ONE", 300, 104, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 0, 0, 0, 0, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 0, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdSprig(maya);if(li!==35)holdTag(finn);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["forest", "one", "single", "tree", "thousands", "white", "trunks", "because", "root", "system", "underground", "pando", "quaking", "aspen", "utah", "forty-seven", "organism", "genetically", "identical", "clone", "spreads", "acres", "eighty", "football", "weighs", "tonnes", "latin", "seed", "roots", "suckers", "fifty", "dies", "survives", "replacing", "coin-shaped", "leaves", "tremble", "autumn", "gold", "scientists", "genetic", "old", "nobody", "exact", "estimates", "thousands", "eighty", "rough", "thinning", "deer", "eating", "young", "replacements", "vanish", "retirement", "disease", "drought", "fences", "growing", "fencing", "protected", "tall", "blown", "subscribe"]);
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
const CHARMAP={maya,finn};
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const l of leafDiscs){l.d.rotation.set(Math.sin(t*3.1+l.ph)*0.55,l.rz+Math.sin(t*2.3+l.ph)*0.4,Math.cos(t*2.7+l.ph)*0.3)}
 for(const d of deerHeads)d.hg.rotation.z=d.eat?(-0.42+Math.sin(t*1.6+d.ph)*0.16):(Math.sin(t*0.9+d.ph)*0.07);
 for(const s of suckers)s.g.rotation.z=Math.sin(t*1.8+s.ph)*0.035;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
