// Video 194 Dallol Neon Acid Pools — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, benda realistis (trough/truss/menara/kapal ref Wikimedia) grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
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
const SPEAKER=["saba", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba", "narr", "finn", "saba"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#9ab8cc');
scene.fog=new THREE.Fog('#e0c8a0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.56;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const saba=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const finn=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[saba,finn,...crowd];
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
let seed=194;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#38607e');gr.addColorStop(0.55,'#a88a5e');gr.addColorStop(1,'#e0aa6e');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<14;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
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

// ===== Video 194 sets ref ref-photos/: kolam neon hijau-kuning, kerak karat, teras sulfur, unta garam =====
const texAcid=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a8c81e';g.fillRect(0,0,w,h);
 for(let i=0;i<1200;i++){g.fillStyle=['#c8e83a','#8ab81a','#e8f26a','#6a9a2e','#f2f8a0'][i%5];g.globalAlpha=i%5>=3?0.5:0.4;g.fillRect(rnd()*w,rnd()*h,i%5>=3?6:30,3)}g.globalAlpha=1},5,5);
const texAcid2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1e7a8e';g.fillRect(0,0,w,h);
 for(let i=0;i<1000;i++){g.fillStyle=['#2e9ab0','#14606e','#7ad0dc','#cfeef2'][i%4];g.globalAlpha=0.45;g.fillRect(rnd()*w,rnd()*h,i%4>=2?6:26,3)}g.globalAlpha=1},5,5);
const texRust=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8e3a1a';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#b85a28','#6e2a12','#d47a34','#4e1e0c','#e89a4a'][i%5];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,4+rnd()*10,3+rnd()*6)}g.globalAlpha=1},6,4);
const texSulfur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e8c81e';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#f2dc4a','#c8a812','#faf08a','#a8880e'][i%4];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,4+rnd()*8,3+rnd()*5)}g.globalAlpha=1},5,3);
const texSaltC=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#efe6d2';g.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){g.fillStyle=['#ffffff','#ddd0b4','#c9b992','#faf4e4'][i%4];g.globalAlpha=0.7;g.fillRect(rnd()*w,rnd()*h,4+rnd()*8,3+rnd()*4)}
 g.globalAlpha=0.5;g.strokeStyle='#a89878';g.lineWidth=3;for(let i=0;i<26;i++){g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+40-rnd()*80,y+30-rnd()*60);g.stroke()}g.globalAlpha=1},6,4);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e5a48';g.fillRect(0,0,w,h);
 for(let i=0;i<2000;i++){g.fillStyle=['#8a7460','#4e3e30','#a08a70','#382a20'][i%4];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,6+rnd()*16,4+rnd()*8)}g.globalAlpha=1},4,3);
const MM={acid:mat('#ffffff',0.16,0.05,texAcid),acid2:mat('#ffffff',0.16,0.05,texAcid2),rust:mat('#ffffff',0.98,0,texRust),
 sulfur:mat('#ffffff',0.92,0,texSulfur),salt:mat('#ffffff',0.94,0,texSaltC),rock:mat('#ffffff',0.98,0,texRock),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#4a5258',0.4,0.75),steel2:mat('#8a9298',0.35,0.8),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.5),orange:mat('#e86a10',0.55),
 camel:mat('#c49a68',0.95),camel2:mat('#a87e50',0.95),dark:mat('#3a2a1c',0.9),
 magma:new THREE.MeshStandardMaterial({color:'#c84a16',emissive:'#8e2a06',emissiveIntensity:0.65,roughness:0.35}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 steam:new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.34,roughness:1,depthWrite:false}),
 blue:mat('#1c6a9e',0.25,0.1),green:mat('#2e7a3e',0.9),yellow:mat('#f2cf2c',0.6),
 goo:new THREE.MeshStandardMaterial({color:'#d8f26a',emissive:'#7a9a10',emissiveIntensity:0.55,roughness:0.25})};
const bubbles=[],steams=[],camels=[];
function pool(parent,x,y,z,rx,rz,material){const p=cyl(1,1.06,0.16,material,x,y,z,parent,36);p.scale.set(rx,1,rz);p.castShadow=false;
 const rim=mesh(new THREE.TorusGeometry(1,0.05,9,40),MM.rust,x,y+0.05,z,parent);rim.rotation.x=Math.PI/2;rim.scale.set(rx,rz,1);
 for(let i=0;i<9;i++){const a=rnd()*6.28,rr=Math.sqrt(rnd())*0.8;const b=sph(0.07+rnd()*0.09,MM.goo,x+Math.cos(a)*rr*rx,y+0.1,z+Math.sin(a)*rr*rz,parent);b.castShadow=false;bubbles.push({b,ph:rnd()*6.28,y:y+0.1})}
 for(let i=0;i<4;i++){const s=sph(0.3+rnd()*0.3,MM.steam,x+(rnd()-0.5)*rx*1.2,y+0.55,z+(rnd()-0.5)*rz,parent);s.castShadow=false;s.scale.y=1.35;steams.push({s,ph:rnd()*6.28,y:y+0.55})}
 return p}
function cone(parent,x,y,z,s=1,material=MM.sulfur){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 mesh(new THREE.ConeGeometry(0.55,1.15,18),material,0,0.57,0,g);
 for(let i=0;i<10;i++){const a=rnd()*6.28;const lump=sph(0.12+rnd()*0.13,material,Math.cos(a)*0.42,0.18+rnd()*0.5,Math.sin(a)*0.42,g);lump.scale.y=0.65}
 const st=sph(0.24,MM.steam,0,1.45,0,g);st.castShadow=false;st.scale.y=1.5;steams.push({s:st,ph:rnd()*6.28,y:1.45});return g}
function saltSlabs(parent,x,y,z,ry=0,n=5){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<n;i++){const s=box(0.95,0.13,0.62,MM.salt,(rnd()-0.5)*0.14,0.08+i*0.145,(rnd()-0.5)*0.1,g);s.rotation.y=(rnd()-0.5)*0.16}return g}
function camel(parent,x,y,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const body=sph(0.85,MM.camel,0,1.55,0,g);body.scale.set(1.55,0.82,0.72);
 const hump=sph(0.5,MM.camel2,-0.08,2.12,0,g);hump.scale.set(1.0,0.85,0.7);
 const neckPts=[V(1.05,1.75,0),V(1.45,2.25,0),V(1.62,2.85,0),V(1.78,3.15,0)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts),20,0.21,10),MM.camel,0,0,0,g);
 const head=sph(0.3,MM.camel,1.98,3.22,0,g);head.scale.set(1.45,0.72,0.62);
 const muzzle=sph(0.17,MM.camel2,2.38,3.14,0,g);muzzle.scale.set(1.25,0.7,0.7);
 for(const sd of[-1,1]){sph(0.045,MM.black,2.05,3.32,sd*0.17,g);const ear=mesh(new THREE.ConeGeometry(0.08,0.2,8),MM.camel2,1.78,3.48,sd*0.15,g);ear.rotation.x=sd*0.4}
 const halter=mesh(new THREE.TorusGeometry(0.2,0.025,8,18),MM.red,2.3,3.16,0,g);halter.rotation.y=Math.PI/2;
 for(const [lx,lz] of[[0.82,0.34],[0.82,-0.34],[-0.88,0.34],[-0.88,-0.34]]){
  const upper=cyl(0.13,0.1,0.95,MM.camel,lx,0.95,lz,g,10);
  const lower=cyl(0.085,0.07,0.85,MM.camel2,lx+0.05,0.42,lz,g,10);
  const foot=sph(0.14,MM.dark,lx+0.1,0.07,lz,g);foot.scale.set(1.35,0.45,1.0)}
 const tail=cyl(0.035,0.05,0.95,MM.camel2,-1.38,1.45,0,g,7);tail.rotation.z=0.35;sph(0.09,MM.dark,-1.56,0.98,0,g);
 // rangka kayu + lempeng garam putih terikat (ref karavan)
 for(const sd of[-1,1]){box(1.15,0.08,0.08,MM.wood,-0.08,2.32,sd*0.52,g);
  for(let i=0;i<3;i++){const slab=box(0.92,0.62,0.13,MM.salt,-0.08,1.98,sd*(0.58+i*0.02),g);slab.rotation.x=sd*0.1}
  const strap=box(0.07,0.85,0.05,MM.dark,-0.45,2.0,sd*0.68,g);const strap2=box(0.07,0.85,0.05,MM.dark,0.3,2.0,sd*0.68,g)}
 box(0.8,0.34,0.7,MM.white,-0.08,2.5,0,g);
 camels.push({g,ph:rnd()*6.28,y});return g}
// SET A teras mineral x0
const terra=new THREE.Group();scene.add(terra);
{box(24,0.5,7,MM.salt,0,-0.25,1.6,terra); // jalur aman padat
 box(34,0.4,20,MM.rust,0,-0.32,-9,terra);
 pool(terra,0.3,-0.05,-4.6,4.6,2.5,MM.acid);pool(terra,-6.4,-0.02,-6.8,2.9,1.8,MM.acid2);pool(terra,6.8,-0.02,-7.2,3.2,1.9,MM.acid);
 pool(terra,-3.2,0.0,-10.5,3.8,2.0,MM.sulfur);pool(terra,4.2,0.0,-11.5,4.2,2.2,MM.acid2);
 for(const [x,z,s] of[[-5.2,-3.4,1.0],[5.6,-3.8,1.2],[-8.6,-5.2,0.85],[9.0,-5.6,0.95],[-1.8,-8.6,0.8],[2.6,-9.2,0.9]])cone(terra,x,-0.1,z,s);
 for(let i=0;i<26;i++){const x=-11+rnd()*22,z=-2.6-rnd()*10;const lump=sph(0.18+rnd()*0.3,i%3?MM.rust:MM.sulfur,x,0.02,z,terra);lump.scale.y=0.5}
 for(let i=0;i<14;i++){const cr=mesh(new THREE.ConeGeometry(0.1,0.42,6),MM.yellow,-10+rnd()*20,0.12,-2.8-rnd()*8,terra);cr.rotation.set((rnd()-0.5)*0.7,0,(rnd()-0.5)*0.7)}
 // pagar tali jalur aman
 for(let x=-7;x<=7;x+=1.75)cyl(0.035,0.045,0.95,MM.wood,x,0.47,-1.55,terra,8);
 const ropePts=[];for(let x=-7;x<=7;x+=0.7)ropePts.push(V(x,0.92-Math.abs(Math.sin(x*1.8))*0.09,-1.55));
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts),60,0.028,7),MM.red,0,0,0,terra);
 board('DALLOL',-6.8,3.4,-3.2,0.2,0.95,terra,'DANAKIL');board('ACID POOLS',7.0,3.5,-3.2,-0.2,0.9,terra,'DO NOT SWIM');
 board('ETHIOPIA',0,5.0,-12.5,0,1.05,terra,'BELOW SEA LEVEL');
 const hill=sph(9,MM.rock,-14,-1.5,-22,terra);hill.scale.set(1.5,0.42,0.7);hill.castShadow=false;
 const hill2=sph(9,MM.rust,14,-1.8,-23,terra);hill2.scale.set(1.6,0.38,0.7);hill2.castShadow=false;}
// SET B kubah garam + magma x+40
const dome=new THREE.Group();dome.position.x=40;scene.add(dome);let magmaBall=null;
{box(20,0.5,6,MM.salt,0,-0.25,1.4,dome);
 box(15,3.6,1.4,MM.salt,0,1.55,-4.6,dome);box(15,1.5,1.5,MM.rust,0,0.45,-4.55,dome);
 magmaBall=sph(2.2,MM.magma,0,0.55,-4.0,dome);magmaBall.scale.set(1.7,0.45,0.4);magmaBall.castShadow=false;
 for(const px of[-3.6,0,3.6]){const pts=[V(px,1.2,-3.5),V(px+(px? -px*0.15:0.3),2.6,-3.5),V(px*1.25,3.9,-3.5)];
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.11,10),MM.goo,0,0,0,dome);
  pool(dome,px*1.35,3.42,-3.9,1.35,0.75,px===0?MM.acid:MM.acid2)}
 for(let i=0;i<12;i++){const lump=sph(0.22+rnd()*0.28,i%2?MM.sulfur:MM.rust,-7+rnd()*14,3.45,-4.2+rnd()*0.8,dome);lump.scale.y=0.55}
 board('SALT DOME',-5.6,4.9,-3.9,0.15,0.9,dome,'ANCIENT SEA');board('MAGMA BELOW',5.7,4.9,-3.9,-0.15,0.9,dome,'HEATS BRINE');
 board('IRON + AIR',0,6.3,-5.2,0,1.0,dome,'= COLOUR');
 cone(dome,-6.8,-0.05,-2.2,0.9);cone(dome,7.0,-0.05,-2.4,1.0,MM.rust);saltSlabs(dome,-5.4,0,0.6,0.3,5);saltSlabs(dome,5.8,0,0.4,-0.2,4);}
// SET C karavan garam x+80
const caravan=new THREE.Group();caravan.position.x=80;scene.add(caravan);
{box(26,0.5,9,MM.salt,0,-0.25,0.6,caravan);box(40,0.3,18,MM.salt,0,-0.4,-11,caravan);
 camel(caravan,-4.6,0,-3.4,0.22,0.92);camel(caravan,0.6,0,-5.2,0.12,1.0);camel(caravan,5.8,0,-7.0,0.05,0.88);camel(caravan,-9.4,0,-6.4,0.3,0.8);
 // reruntuhan blok garam
 for(const [x,z,w,h] of[[-8.2,-10.5,3.4,2.2],[-4.2,-11,2.6,1.5],[7.8,-11,3.8,2.5],[11.4,-10.2,2.4,1.4]]){
  box(w,h,0.7,MM.salt,x,h/2-0.1,z,caravan);box(w*0.7,0.5,0.75,MM.salt,x+0.3,h+0.12,z,caravan);
  box(0.7,1.0,0.78,MM.dark,x-w*0.22,0.55,z,caravan)}
 saltSlabs(caravan,-6.2,0,0.8,0.25,6);saltSlabs(caravan,6.6,0,0.7,-0.3,5);saltSlabs(caravan,3.4,0,1.5,0.1,4);
 board('34.6°C AVERAGE',0,5.2,-10.8,0,1.05,caravan,'1960–1966');board('AFAR SALT',-7.2,3.3,-3.0,0.2,0.9,caravan,'EXPERTS HERE');
 board('CAMEL CARAVAN',7.4,3.4,-3.2,-0.2,0.9,caravan,'SALT SLABS');
 const hill=sph(10,MM.rock,0,-2.2,-25,caravan);hill.scale.set(2.0,0.36,0.6);hill.castShadow=false;}
// SET D rift + laut masa depan x+120
const rift=new THREE.Group();rift.position.x=120;scene.add(rift);let seaPlane=null;
{box(20,0.5,6,MM.salt,0,-0.25,1.4,rift);
 const plateL=box(9,2.0,7,MM.rust,-5.6,0.55,-6.5,rift);plateL.rotation.z=0.07;
 const plateR=box(9,2.0,7,MM.rock,5.6,0.55,-6.5,rift);plateR.rotation.z=-0.07;
 box(1.6,2.4,7,MM.magma,0,0.3,-6.5,rift).castShadow=false;
 seaPlane=box(30,0.22,13,MM.blue,0,2.35,-15.5,rift);seaPlane.castShadow=false;
 pool(rift,-4.4,-0.02,-3.0,2.2,1.25,MM.acid);pool(rift,4.6,-0.02,-3.2,2.3,1.3,MM.acid2);
 cone(rift,-7.4,-0.05,-2.0,0.9);cone(rift,7.6,-0.05,-2.2,1.0,MM.rust);
 board('THREE PLATES',-5.8,4.7,-5.4,0.15,0.9,rift,'TEARING APART');board('FUTURE OCEAN?',5.9,4.7,-5.4,-0.15,0.9,rift,'MAY FLOOD IN');
 board('LIFE LIMITS',0,6.4,-8.5,0,1.0,rift,'EARTH + MARS');}
// tongkat pemandu bendera merah digenggam Saba
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.6,MM.wood,0,0,0,stick,10);
 const flag=box(0.62,0.4,0.04,MM.red,0.34,1.12,0,stick);
 sph(0.07,MM.yellow,0,1.34,0,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.32,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,0.4);P.y=1.18+c.root.position.y;
 stick.scale.setScalar(0.62);stick.position.copy(P);stick.rotation.set(0.14,c.root.rotation.y,0.16);
 arm(c,'Left',P.clone().add(V(0,0.18,0)),dirW(c,1,-0.4,0.3))}
// termometer tanah digenggam Finn (kaca, kolom merah, dial)
const thermo=new THREE.Group();scene.add(thermo);
{cyl(0.09,0.09,1.15,MM.glass,0,0,0,thermo,16).castShadow=false;
 cyl(0.035,0.035,0.85,MM.red,0,0.02,0,thermo,10);
 sph(0.13,MM.red,0,-0.62,0,thermo);
 cyl(0.16,0.16,0.09,MM.white,0,0.72,0,thermo,20).rotation.x=Math.PI/2;
 const needle=box(0.03,0.24,0.03,MM.red,0.05,0.78,0.06,thermo);needle.rotation.z=-0.7;
 box(0.3,0.5,0.07,MM.wood,0,-0.15,-0.1,thermo)}
function holdThermo(c){thermo.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,-0.22);P.y=1.05+c.root.position.y;
 thermo.scale.setScalar(0.58);thermo.position.copy(P);thermo.rotation.set(-0.1,c.root.rotation.y,0.1);
 arm(c,'Right',P.clone().add(V(0,-0.08,0)),dirW(c,-1,-0.3,0.4))}
// tali unta dipegang pemandu Afar (ke unta terdekat di set aktif)
const camelRope=new THREE.Group();scene.add(camelRope);
function holdRope(c,off){camelRope.visible=true;
 while(camelRope.children.length)camelRope.remove(camelRope.children[0]);
 const f=dirW(c,0,0,1);const hand=c.root.position.clone().addScaledVector(f,0.5);hand.y=1.02;
 const target=V(off-2.75,2.85,-3.25);
 const mid=hand.clone().lerp(target,0.5);mid.y-=0.35;
 const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hand,mid,target]),20,0.03,7),MM.wood2,0,0,0,camelRope);
 tube.castShadow=false;
 arm(c,'Right',hand,dirW(c,-1,-0.3,0.4))}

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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;thermo.visible=false;camelRope.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(saba,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["NEON ACID POOLS!", 300, 104, "#ffe36b"], ["SWIM IN THAT?!", 295, 92, "#ffffff"], ["HOTTER THAN BOILING!", 280, 76, "#7ff2e2"], ["DALLOL, ETHIOPIA", 290, 84, "#ffe36b"], ["NO OCEAN HERE?", 295, 92, "#ffffff"], ["THREE PLATES TEARING!", 280, 72, "#7ff2e2"], ["34.6° AVERAGE!", 295, 92, "#ffe36b"], ["EVEN AT NIGHT?", 295, 92, "#ffffff"], ["HEAT NEVER LET UP", 285, 80, "#ffe36b"], ["RELENTLESS AVERAGE", 285, 80, "#7ff2e2"], ["CANDY COLOURS?", 295, 92, "#ffffff"], ["IRON + AIR", 300, 104, "#ffe36b"], ["MINERALS PRECIPITATE", 275, 66, "#7ff2e2"], ["ALGAE PAINTED IT?", 285, 80, "#ffffff"], ["CHEMISTRY ARTWORK", 285, 80, "#ffe36b"], ["108°C+  pH < 0", 295, 92, "#7ff2e2"], ["pH BELOW ZERO?!", 295, 92, "#ffffff"], ["MINUS 1.7!", 300, 104, "#ffe36b"], ["10x SEAWATER SALT", 285, 80, "#7ff2e2"], ["SOLID CRUST?", 295, 92, "#ffffff"], ["STOP! THIN SALT!", 295, 92, "#ffe36b"], ["AFAR SALT CARAVANS", 280, 72, "#7ff2e2"], ["BOILING ACID?!", 295, 92, "#ffffff"], ["NEVER WANDER ALONE", 280, 72, "#ffe36b"], ["SULFUR GASES", 295, 92, "#7ff2e2"], ["WARNING LABEL?", 295, 92, "#ffffff"], ["BEAUTY = KEEP BACK", 280, 72, "#ffe36b"], ["MAGMA + ANCIENT SALT", 275, 66, "#7ff2e2"], ["FUTURE OCEAN?", 295, 92, "#ffffff"], ["SEA MAY RETURN", 295, 92, "#ffe36b"], ["LIFE LIMITS: MARS?", 280, 72, "#7ff2e2"], ["MICROBES TAP OUT?", 285, 80, "#ffffff"], ["NO LIFE AT ALL?", 295, 92, "#ffe36b"], ["ARCHAEA DEBATE", 295, 92, "#7ff2e2"], ["ACID NEON!", 300, 104, "#ffe36b"], ["TOO ACID TO SWIM", 285, 80, "#7ff2e2"]];

// ===== ANTI-MONOTON VARIETY DIRECTOR (14 Des 2026, poin 15 skill) =====
try{dialogueFrame=function(t,li){window.__speaker=null}}catch(e){}
try{director=function(t,li){if(typeof updateBlobs==='function')updateBlobs()}}catch(e){}
function vPoint(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function vAct(c,act,t,off){if(act==='walk')SR.clipAt(c,'walk',t*1.55+c.phase*2);
 else if(act==='run')SR.clipAt(c,'run',t*1.7+c.phase*2);
 else if(act==='sneak')SR.clipAt(c,'sneak_pose',0.45+Math.sin(t*2.2+c.phase)*0.12);
 else if(act==='agree')SR.clipAt(c,'agree',t*0.9+c.phase);
 else if(act==='shake')SR.clipAt(c,'headShake',t*0.9+c.phase);
 else if(act==='sad')SR.clipAt(c,'sad_pose',0.5);
 else idle(c,t);
 if(act==='wave')wave(c,t);
 if(act==='point')vPoint(c,V(off+0.6,2.35,-4.6));
 if(act==='pointL')vPoint(c,V(off-2.6,2.1,-4.2),'Left');}
const VPLAN=[[0,'hero'],[0,'dutch'],[0,'insert'],[0,'wide'],[120,'ots'],[120,'high'],[80,'profile'],[80,'close2'],[80,'low'],[0,'orbit'],[40,'dutch'],[40,'insert'],[40,'high'],[40,'ots'],[40,'ecu'],[0,'work'],[0,'dutch'],[0,'ecu'],[40,'profile'],[0,'low'],[0,'heroR'],[80,'crowd'],[80,'ots'],[80,'profile'],[0,'insert'],[0,'close2'],[0,'orbit'],[40,'insert'],[120,'dutch'],[120,'wide'],[120,'climb'],[120,'ots'],[0,'work'],[40,'insert'],[0,'heroR'],[0,'payoff']];
function vStage(li){return t=>{hideAll();
 const off=VPLAN[li][0],mode=VPLAN[li][1],sp=SPEAKER[li];
 const H=saba,D=finn,S=(sp==='finn')?D:H,O=(S===H)?D:H;
 const u=prog(t,li),eu=eio(u);
 let sx=-0.55,sz=0.45,sry=0.3,sy=0,srx=0,ox=1.05,oz=-0.7,ory=-0.5,oy=0,orx=0;
 let pa=[-0.2,0.85,4.3],pb=[-0.25,1.0,3.6],ta=[-0.35,1.45,-1],tb=[-0.4,1.5,-1.2],fov=44,fovB=null,roll=0;
 let sAct='idle',oAct='idle',crowdN=0,crowdWave=false;
 if(mode==='heroR'){sx=0.6;sry=-0.32;ox=-1.1;oz=-0.75;ory=0.55;pa=[0.25,0.85,4.3];pb=[0.3,1.0,3.6];ta=[0.4,1.45,-1];tb=[0.45,1.5,-1.2]}
 else if(mode==='ecu'){sx=0.6;sz=0.35;sry=-0.28;ox=-1.7;oz=-1.5;ory=0.65;oAct='shake';pa=[1.55,1.78,2.75];pb=[1.2,1.66,2.12];ta=[0.5,1.38,-0.6];tb=[0.52,1.42,-0.8];fov=38}
 else if(mode==='wide'){sx=-1.9;sz=-1.7;sry=0.55;sAct='walk';ox=1.7;oz=-2.4;ory=-0.6;oAct='walk';crowdN=4;pa=[0,5.4,9.0];pb=[0,3.5,7.0];ta=[0,1.15,-3.4];tb=[0,1.25,-3.8];fov=52}
 else if(mode==='ots'){ox=1.0;oz=1.78;ory=2.95;sx=-0.6;sz=-0.95;sry=0.35;sAct='point';pa=[0.42,1.82,4.05];pb=[0.26,1.7,3.42];ta=[-0.55,1.42,-1.3];tb=[-0.6,1.45,-1.5];fov=42}
 else if(mode==='profile'){sx=-1.95+u*2.3;sz=-0.55;sry=1.35;sAct='walk';ox=-3.2+u*2.3;oz=-1.65;ory=1.35;oAct='walk';pa=[-1.65+u*2.3,1.42,4.75];pb=[-1.45+u*2.3,1.36,4.35];ta=[sx+0.15,1.35,-1];tb=[sx+0.3,1.38,-1.2];fov=44}
 else if(mode==='high'){sx=0.78;sz=-1.3;sry=-0.3;sAct='pointL';ox=-1.42;oz=-2.6;ory=0.7;oAct='walk';pa=[0.35,6.7,3.3];pb=[-0.45,5.6,4.5];ta=[0,0.45,-2.1];tb=[-0.1,0.6,-2.3];fov=50}
 else if(mode==='low'){sx=-0.45;sz=0.28;sry=0.28;ox=1.5;oz=-1.85;ory=-0.7;oAct='shake';pa=[-1.05,0.3,3.55];pb=[-0.72,0.44,2.92];ta=[-0.25,1.66,-1];tb=[-0.3,1.7,-1.2];fov=46}
 else if(mode==='orbit'){sx=0;sz=-0.85;sry=0.18;sAct='point';ox=1.95;oz=-2.1;ory=-0.85;oy=-0.36;oAct='sneak';const a=lerp(-0.78,0.62,eu);pa=[Math.sin(a)*4.55,1.98,Math.cos(a)*4.55-0.8];pb=pa;ta=[0,1.35,-1.25];tb=ta;fov=44}
 else if(mode==='dutch'){sx=0.92;sz=0.35;sry=-0.36;sAct='shake';ox=-1.55;oz=-1.25;ory=0.65;oAct='point';pa=[0.28,1.55,4.12];pb=[0.42,1.4,3.36];ta=[0.56,1.45,-1];tb=[0.6,1.48,-1.2];fov=42;roll=0.1}
 else if(mode==='insert'){sx=-1.78;sz=-0.3;sry=0.95;sAct='point';ox=1.88;oz=-0.72;ory=-0.9;oAct='shake';pa=[0.98,1.22,2.35];pb=[0.76,1.1,1.52];ta=[0.55,1.16,-3.4];tb=[0.5,1.12,-3.6];fov=40}
 else if(mode==='climb'){sx=-1.18;sz=-1.72;sry=0.45;sy=1.18;sAct='point';ox=1.02;oz=0.22;ory=-0.55;oAct='shake';pa=[-0.25,0.68,4.25];pb=[-0.45,0.85,3.6];ta=[-0.72,2.05,-1.65];tb=[-0.78,2.1,-1.8];fov=45}
 else if(mode==='work'){sx=-0.78;sz=-0.35;sry=0.42;sy=-0.36;sAct='sneak';ox=1.18;oz=-0.92;ory=-0.62;oAct='pointL';pa=[-1.95,0.88,3.45];pb=[-1.6,0.98,2.9];ta=[-0.42,0.95,-0.85];tb=[-0.46,1.0,-1.05];fov=44}
 else if(mode==='crowd'){sx=-0.65;sz=0.5;sry=0.3;ox=0.95;oz=-0.45;ory=-0.55;oAct='walk';crowdN=6;pa=[3.95,2.75,5.75];pb=[3.05,2.32,4.95];ta=[-0.4,1.3,-1.7];tb=[-0.45,1.35,-1.9];fov=48}
 else if(mode==='payoff'){sx=-0.65;sz=0.42;sry=0.25;sAct='wave';ox=0.88;oz=-0.2;ory=-0.45;oAct='wave';crowdN=6;crowdWave=true;pa=[0,2.0,6.6];pb=[0,3.45,9.45];ta=[0,1.45,-2.4];tb=[0,1.4,-3.1];fov=50}
 else if(mode==='close2'){sx=-0.92;sz=0.55;sry=0.55;ox=1.02;oz=0.4;ory=-0.62;oAct='shake';pa=[0,1.64,3.22];pb=[0,1.58,2.66];ta=[0,1.46,-0.5];tb=[0,1.48,-0.7];fov=40}
 else if(mode==='swim'){if(sp==='narr'){sx=-0.75;sz=-0.7;sy=0.42;srx=-1.16;sry=0.12;ox=0.95;oz=-2.3;oy=0.42;orx=-1.16;ory=-0.1}
   else{sx=-0.55;sz=-0.25;sy=-0.58;sry=0.3;ox=1.12;oz=-2.15;oy=0.42;orx=-1.16;ory=-0.12}
   pa=[-1.75,0.78,3.65];pb=[-1.25,0.92,2.95];ta=[-0.15,0.92,-1.45];tb=[-0.2,0.95,-1.65];fov=46}
 else if(mode==='float'){sx=-0.55;sz=-0.85;sy=0.12;srx=-1.24;sry=0.15;ox=1.35;oz=-0.5;ory=-0.6;oAct='pointL';pa=[-1.85,1.05,3.5];pb=[-1.45,1.18,2.9];ta=[-0.2,0.72,-1.5];tb=[-0.25,0.75,-1.7];fov=45}
 else if(mode==='waist'){sx=-0.72;sz=-0.55;sry=0.42;sy=-0.8;sAct='sneak';ox=1.25;oz=-1.15;ory=-0.62;oy=-0.55;pa=[-1.95,0.95,3.5];pb=[-1.6,1.05,2.95];ta=[-0.4,0.82,-0.95];tb=[-0.44,0.86,-1.15];fov=44}
 else if(mode==='back'){sx=-0.42;sz=-0.35-u*1.7;sry=3.02;sAct='walk';ox=1.28;oz=0.32;ory=-0.52;oAct='shake';pa=[0.35,1.92,4.85];pb=[0.12,2.24,4.25];ta=[-0.32,1.3,-2.1];tb=[-0.36,1.32,-2.5];fov=46}
 else if(mode==='sideL'){sx=-3.72;sz=0.5;sry=0.42;ox=-1.72;oz=-0.92;ory=0.62;oAct='point';pa=[-2.68,1.52,4.65];pb=[-2.92,1.42,3.85];ta=[-3.5,1.26,-0.65];tb=[-3.55,1.3,-0.85];fov=44}
 else if(mode==='sideR'){sx=3.72;sz=0.5;sry=-0.42;ox=1.72;oz=-0.92;ory=-0.62;oAct='pointL';pa=[2.68,1.52,4.65];pb=[2.92,1.42,3.85];ta=[3.5,1.26,-0.65];tb=[3.55,1.3,-0.85];fov=44}
 place(S,off+sx,sz,sry,sy);place(O,off+ox,oz,ory,oy);
 if(srx)S.root.rotation.x=srx;if(orx)O.root.rotation.x=orx;
 S.root.updateMatrixWorld(true);O.root.updateMatrixWorld(true);
 vAct(S,sAct,t,off);vAct(O,oAct,t,off);
 face(H,sp==='saba'?'grin':(sp==='narr'?'grin':'calm'));
 face(D,sp==='finn'?'shout':'wide');
 if(!['payoff','insert','ots'].includes(mode)){if(S===saba)holdStick(saba);else holdThermo(finn)}
 if(!['payoff','ots'].includes(mode)){if(O===saba)holdStick(saba);else holdThermo(finn)}
 if(crowdN)crowd.slice(1).slice(0,crowdN).forEach((c,i)=>{place(c,off-3.7+i*1.18,-1.35-(i%2)*1.05,0.28);face(c,i%2?'grin':'calm');
   if(crowdWave)wave(c,t+i*0.22);else SR.clipAt(c,'walk',t*1.45+i*0.8)});
 if(off===80||mode==='crowd'||mode==='payoff'){place(guide,off-3.35,0.32,0.48);idle(guide,t);face(guide,'grin');
   if(off===80)holdRope(guide,off);else wave(guide,t+0.4)}
 const C=a=>V(off+a[0],a[1],a[2]);
 look(vl(C(pa),C(pb),eu),vl(C(ta),C(tb),eu),fovB===null?fov:lerp(fov,fovB,eu),roll);
 shadowR=(mode==='wide'||mode==='payoff'||mode==='high')?16:11;
 if(sp==='finn')bangAt=headC(D).add(V(0.34,0.54,0));
 cardAt=CARDS[li];
}}
for(let li=0;li<VPLAN.length;li++)shot(li,vStage(li));

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['hottest','neon','acid','pools','swim','because','boiling','hyper-acidic','dallol','ethiopia','danakil','below','ocean','three','tectonic','plates','averaged','thirty-four','average','heat','relentless','candy','colours','iron','oxidises','brine','yellow','green','orange','rust','minerals','algae','chemistry','springs','eight','ph','zero','minus','seven','saltier','seawater','crust','stop','thin','guide','afar','camel','caravans','salt','slabs','boiling','never','alone','fumaroles','sulfur','gases','warning','beauty','magma','ancient','future','rift','seawater','scientists','life','mars','microbes','hottest','acidic','archaea','debate','subscribe']);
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
const CHARMAP={saba,finn};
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
 if(talking(li,t)){if(sp==='saba'&&saba.root.visible)face(saba,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 texAcid.offset.set((t*0.01)%1,(t*0.006)%1);texAcid2.offset.set((t*0.008)%1,0);
 for(const b of bubbles){const p=1+Math.sin(t*4.2+b.ph)*0.35;b.b.scale.set(p,0.7+0.3*Math.sin(t*4.2+b.ph),p);b.b.position.y=b.y+Math.max(0,Math.sin(t*2.1+b.ph))*0.05}
 for(const s of steams){s.s.position.y=s.y+Math.sin(t*0.9+s.ph)*0.16;const sc=1+Math.sin(t*1.3+s.ph)*0.12;s.s.scale.set(sc,1.35*sc,sc)}
 for(const c of camels){c.g.position.y=c.y+Math.sin(t*1.6+c.ph)*0.03;c.g.rotation.z=Math.sin(t*1.6+c.ph)*0.012}
 if(magmaBall)magmaBall.scale.set(1.7,0.45+Math.sin(t*2.0)*0.03,0.4);
 if(seaPlane)seaPlane.position.y=2.35+Math.sin(t*1.1)*0.05;

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
