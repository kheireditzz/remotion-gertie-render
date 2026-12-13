// Video 199 Kelimutu Three Colour-Changing Lakes — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
renderer.toneMappingExposure=0.92;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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

// ===== Video 199 sets ref ref-photos/: danau turkuois/hijau/merah gelap, dinding kawah curam, ridge sempit, hutan =====
const lakeTex=(base,cols)=>canvasTex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=i%4>=2?0.5:0.38;g.fillRect(rnd()*w,rnd()*h,i%4>=2?7:34,3)}g.globalAlpha=1},5,5);
const texTurq=lakeTex('#19b8c4',['#2ed4dc','#0e8e9e','#8ef0e8','#e8fffa']);
const texGreen=lakeTex('#1e6e4e',['#2e8e62','#14503a','#6ac492','#d8f2dc']);
const texRedLake=lakeTex('#6e1420',['#8e2430','#4e0c16','#b84a42','#e8a090']);
const texDarkLake=lakeTex('#16324e',['#224a6e','#0e2238','#5a8ab0','#cfe4f2']);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e5a48';g.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){g.fillStyle=['#8a7460','#4e3e30','#a08a70','#382a20','#b89a6a'][i%5];g.globalAlpha=0.62;g.fillRect(rnd()*w,rnd()*h,6+rnd()*18,4+rnd()*9)}
 g.globalAlpha=0.55;g.strokeStyle='#3a2c20';g.lineWidth=4;for(let i=0;i<12;i++){g.beginPath();g.moveTo(0,i*h/11+rnd()*10);g.lineTo(w,i*h/11+rnd()*10);g.stroke()}g.globalAlpha=1},5,3);
const texForest=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#2e5a34';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#3e7a44','#22482a','#5a9a52','#7ab05e'][i%4];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,5,10+rnd()*14)}g.globalAlpha=1},7,5);
const texPath=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a87a4e';g.fillRect(0,0,w,h);
 for(let i=0;i<2000;i++){g.fillStyle=['#c49a68','#8a6238','#e0bc8a','#6e4c2a'][i%4];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,5+rnd()*9,3+rnd()*5)}g.globalAlpha=1},6,3);
const MM={turq:mat('#ffffff',0.16,0.05,texTurq),greenL:mat('#ffffff',0.18,0.05,texGreen),redL:mat('#ffffff',0.2,0.05,texRedLake),
 darkL:mat('#ffffff',0.18,0.05,texDarkLake),rock:mat('#ffffff',0.98,0,texRock),forest:mat('#ffffff',1,0,texForest),path:mat('#ffffff',0.97,0,texPath),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#4a5258',0.4,0.75),steel2:mat('#8a9298',0.35,0.8),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.5),orange:mat('#e86a10',0.55),dark:mat('#3a2a1c',0.9),
 magma:new THREE.MeshStandardMaterial({color:'#c84a16',emissive:'#8e2a06',emissiveIntensity:0.6,roughness:0.35}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.32,roughness:0.08}),
 steam:new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.16,roughness:1,depthWrite:false}),
 turqSolid:mat('#19b8c4',0.25),greenSolid:mat('#2e8e62',0.25),redSolid:mat('#8e2430',0.25),
 goo:new THREE.MeshStandardMaterial({color:'#bfeef2',emissive:'#3a8e9e',emissiveIntensity:0.35,roughness:0.25})};
const bubbles=[],steams=[];
function craterLake(parent,x,y,z,rx,rz,material,wallH=1.15){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const wall=mesh(new THREE.CylinderGeometry(1.18,0.92,wallH,36,1,true),MM.rock,0,wallH/2-0.55,0,g);wall.scale.set(rx,1,rz);wall.material=MM.rock;
 const coneOut=mesh(new THREE.CylinderGeometry(1.02,1.35,wallH,36,1,true),MM.rock,0,wallH/2-0.58,0,g);coneOut.scale.set(rx,1,rz);
 const lake=cyl(1,1,0.14,material,0,wallH-0.62,0,g,40);lake.scale.set(rx,1,rz);lake.castShadow=false;
 const rim=mesh(new THREE.TorusGeometry(1.1,0.07,9,44),MM.rock,0,wallH-0.52,0,g);rim.rotation.x=Math.PI/2;rim.scale.set(rx,rz,1);
 for(let i=0;i<14;i++){const a=rnd()*6.28;const lump=sph(0.14+rnd()*0.22,MM.rock,Math.cos(a)*rx*1.16,wallH-0.5+rnd()*0.16,Math.sin(a)*rz*1.16,g);lump.scale.y=0.6}
 for(let i=0;i<7;i++){const a=rnd()*6.28,rr=Math.sqrt(rnd())*0.72;const b=sph(0.06+rnd()*0.08,MM.goo,Math.cos(a)*rr*rx,wallH-0.5,Math.sin(a)*rr*rz,g);b.castShadow=false;bubbles.push({b,ph:rnd()*6.28,y:wallH-0.5})}
 for(let i=0;i<3;i++){const st=sph(0.15+rnd()*0.14,MM.steam,(rnd()-0.5)*rx,wallH+0.15,(rnd()-0.5)*rz*0.7,g);st.castShadow=false;st.scale.y=1.4;steams.push({s:st,ph:rnd()*6.28,y:wallH+0.15})}
 return g}
function fence(parent){for(let x=-7;x<=7;x+=1.75)cyl(0.035,0.045,0.95,MM.wood,x,0.47,-1.55,parent,8);
 const pts=[];for(let x=-7;x<=7;x+=0.7)pts.push(V(x,0.92-Math.abs(Math.sin(x*1.8))*0.09,-1.55));
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.028,7),MM.red,0,0,0,parent)}
function forestRow(parent,n,x0,x1,z0,z1,s0=0.8,s1=1.5){for(let i=0;i<n;i++)tree(parent,x0+rnd()*(x1-x0),z0+rnd()*(z1-z0),s0+rnd()*(s1-s0))}
// SET A danau kembar timur x0
const twin=new THREE.Group();scene.add(twin);
{box(26,0.5,7,MM.path,0,-0.25,1.6,twin);box(38,0.4,22,MM.forest,0,-0.45,-12,twin);
 craterLake(twin,-3.6,0.25,-5.6,3.7,2.6,MM.turq,1.5);craterLake(twin,3.8,0.25,-5.8,3.5,2.5,MM.redL,1.5);
 const ridge=box(1.0,1.9,5.2,MM.rock,0.1,0.55,-5.7,twin);ridge.rotation.z=0.05;
 for(let i=0;i<10;i++){const lump=sph(0.2+rnd()*0.3,MM.rock,(rnd()-0.5)*0.9,1.25+rnd()*0.25,-8.8+i*0.55,twin);lump.scale.y=0.6}
 fence(twin);forestRow(twin,14,-13,13,-14.5,-12,0.55,0.9);forestRow(twin,4,-12.5,-10,-6,-3.5,0.5,0.75);forestRow(twin,4,10,12.5,-6,-3.5,0.5,0.75);
 board('KELIMUTU',-6.9,3.5,-3.4,0.2,0.95,twin,'FLORES');board('3 LAKES',7.1,3.5,-3.4,-0.2,0.95,twin,'CHANGE COLOUR');
 board('ONE VOLCANO',0,5.6,-13.5,0,1.05,twin,'THREE COLOURS');
 const hill=sph(9,MM.forest,-15,-1.6,-24,twin);hill.scale.set(1.5,0.5,0.7);hill.castShadow=false;
 const hill2=sph(9,MM.rock,15,-1.8,-25,twin);hill2.scale.set(1.6,0.45,0.7);hill2.castShadow=false;}
// SET B danau barat x+40
const west=new THREE.Group();west.position.x=40;scene.add(west);
{box(26,0.5,7,MM.path,0,-0.25,1.6,west);box(38,0.4,22,MM.forest,0,-0.45,-12,west);
 craterLake(west,-0.6,0.25,-6.2,4.8,3.1,MM.darkL,1.6);
 craterLake(west,8.6,-0.3,-11.5,2.4,1.6,MM.greenL,1.0);
 fence(west);forestRow(west,18,-13,13,-14.5,-12,0.55,0.95);forestRow(west,4,-12.5,-10,-6,-3.5,0.5,0.8);forestRow(west,4,10,12.5,-6,-3.5,0.5,0.8);
 board('TIWU ATA MBUPU',-5.8,3.6,-3.6,0.15,0.9,west,'LAKE OF OLD PEOPLE');board('WESTERN LAKE',6.2,3.6,-3.6,-0.15,0.9,west,'SITS APART');
 board('DARK BLUE?',0,5.8,-13.8,0,1.0,west,'OR BLACK');}
// SET C penampang kimia x+80
const chem=new THREE.Group();chem.position.x=80;scene.add(chem);let magmaBall=null;
{box(24,0.5,7,MM.path,0,-0.25,1.6,chem);
 box(17,3.4,1.5,MM.rock,0,1.35,-5.2,chem);
 magmaBall=sph(2.4,MM.magma,0,-0.25,-4.85,chem);magmaBall.scale.set(1.25,0.2,0.3);magmaBall.castShadow=false;
 const lakeMats=[MM.turq,MM.greenL,MM.redL];
 [-5.2,0,5.2].forEach((px,i)=>{craterLake(chem,px,2.55,-5.0,2.15,1.15,lakeMats[i],0.85);
  const pts=[V(px,0.65,-4.25),V(px+(i-1)*0.5,1.7,-4.25),V(px,2.9,-4.4)];
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.13,10),MM.goo,0,0,0,chem);
  for(let k=0;k<4;k++){const b=sph(0.09+k*0.02,MM.goo,px+(rnd()-0.5)*0.3,1.0+k*0.5,-4.15,chem);b.castShadow=false;bubbles.push({b,ph:rnd()*6.28,y:1.0+k*0.5})}});
 fence(chem);forestRow(chem,8,-12,12,-12,-10.5,0.5,0.85);
 board('FUMAROLES',-6.2,5.1,-4.6,0.15,0.9,chem,'GAS FROM BELOW');board('IRON + OXYGEN',6.3,5.1,-4.6,-0.15,0.9,chem,'= COLOUR FLIP');
 board('ACIDIC WATER',0,6.7,-6.4,0,1.0,chem,'DO NOT SWIM');}
// SET D nama Lio + sunrise x+120
const lio=new THREE.Group();lio.position.x=120;scene.add(lio);let sunDisc=null;
{box(26,0.5,7,MM.path,0,-0.25,1.6,lio);box(38,0.4,22,MM.forest,0,-0.45,-12,lio);
 craterLake(lio,-6.2,0.2,-6.6,3.0,2.1,MM.darkL,1.3);craterLake(lio,0,0.2,-7.4,3.2,2.2,MM.turq,1.35);craterLake(lio,6.2,0.2,-6.6,3.0,2.1,MM.redL,1.3);
 sunDisc=sph(1.5,new THREE.MeshBasicMaterial({color:'#ffd98a',fog:false}),0,7.6,-26,lio);sunDisc.castShadow=false;
 fence(lio);forestRow(lio,16,-13,13,-14.5,-12,0.55,0.95);
 // penanda batu sakral sederhana (hormat, bukan properti lelucon)
 box(0.7,1.25,0.5,MM.rock,-4.9,0.62,-2.3,lio);box(0.9,0.22,0.65,MM.rock,-4.9,1.35,-2.3,lio);
 board('ATA MBUPU',-6.2,3.3,-4.2,0.12,0.82,lio,'OLD PEOPLE');board('NUWA MURI',0,3.6,-4.8,0,0.82,lio,'YOUNG MEN + MAIDENS');
 board('ATA POLO',6.2,3.3,-4.2,-0.12,0.82,lio,'ENCHANTED');board('SACRED LAKES',0,6.0,-12.5,0,1.05,lio,'LIO NAMES');}
// rak 3 tabung sampel digenggam Sari (grip mitten di tepi rak)
const tubes=new THREE.Group();scene.add(tubes);
{box(0.95,0.09,0.34,MM.wood,0,-0.42,0,tubes);box(0.95,0.09,0.34,MM.wood,0,0.28,0,tubes);
 for(const sx of[-0.44,0.44])box(0.08,0.8,0.34,MM.wood2,sx,-0.07,0,tubes);
 [MM.turqSolid,MM.greenSolid,MM.redSolid].forEach((m,i)=>{const x=-0.3+i*0.3;
  cyl(0.105,0.105,0.78,MM.glass,x,-0.02,0,tubes,18).castShadow=false;
  cyl(0.088,0.088,0.58,m,x,-0.1,0,tubes,16);
  cyl(0.115,0.115,0.12,MM.black,x,0.42,0,tubes,16);
  sph(0.035,MM.white,x-0.04,0.12,0.09,tubes)});}
function holdTubes(c){tubes.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,0.34);P.y=1.12;
 tubes.scale.setScalar(0.6);tubes.position.copy(P);tubes.rotation.set(0.06,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.05,0)),dirW(c,1,-0.4,0.3))}
// peta satelit digenggam Leo (3 elips warna di papan)
const mapBoard=new THREE.Group();scene.add(mapBoard);
{const tex=canvasTex(512,384,(g,w,h)=>{g.fillStyle='#4e3e30';g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){g.fillStyle=['#6e5a48','#382a20','#2e5a34'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,8,5)}g.globalAlpha=1;
  const ell=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0.3,0,7);g.fill();g.strokeStyle='#e8dcc2';g.lineWidth=7;g.stroke()};
  ell(140,190,105,135,'#19b8c4');ell(300,175,82,118,'#1e6e4e');ell(425,185,72,108,'#6e1420');
  g.fillStyle='#fff';g.font='44px Anton, sans-serif';g.textAlign='center';g.fillText('KELIMUTU',w/2,48);});
 mesh(new THREE.PlaneGeometry(1.05,0.79),new THREE.MeshStandardMaterial({map:tex,roughness:0.75,side:THREE.DoubleSide}),0,0,0,mapBoard);
 box(1.12,0.86,0.05,MM.wood,0,0,-0.04,mapBoard);}
function holdMap(c){mapBoard.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.54).addScaledVector(sd,-0.3);P.y=1.08;
 mapBoard.scale.setScalar(0.66);mapBoard.position.copy(P);mapBoard.rotation.set(-0.08,c.root.rotation.y,-0.06);
 arm(c,'Right',P.clone().add(V(0,-0.1,0)),dirW(c,-1,-0.3,0.4))}
// tongkat pemandu Lio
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;tubes.visible=false;mapBoard.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(saba,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["3 LAKES CHANGE COLOUR!",285,72,"#ffe36b"],["RED WAS GREEN?!",300,92,"#ffffff"],["OXYGEN FLIPS CHEMISTRY",285,72,"#7ff2e2"],["KELIMUTU, FLORES",300,92,"#ffe36b"],["3 LAKES, 3 COLOURS?",285,92,"#ffffff"],["NEIGHBOURS SWAP!",300,92,"#7ff2e2"],["ONE NARROW WALL",300,92,"#ffe36b"],["TURQUOISE vs RED?",300,92,"#ffffff"],["EACH ITS OWN VENTS",285,92,"#7ff2e2"],["WESTERN LAKE APART",285,92,"#ffe36b"],["NOT PERMANENT?!",300,92,"#ffffff"],["6 COLOURS RECORDED",285,92,"#7ff2e2"],["CHANGED 44 TIMES!",300,92,"#ffe36b"],["MOOD RING?!",300,104,"#ffffff"],["NOBODY SCHEDULES IT",285,92,"#7ff2e2"],["6 TIMES IN 2016!",300,92,"#ffe36b"],["WHAT STIRS BELOW?",300,92,"#ffffff"],["UNDERWATER FUMAROLES",285,72,"#7ff2e2"],["ACIDITY + OXYGEN",300,92,"#ffe36b"],["OXYGEN PAINTS?",300,92,"#ffffff"],["IRON + OXYGEN = RED",285,92,"#7ff2e2"],["LESS OXYGEN = BLUE",285,92,"#ffe36b"],["RUST OUTFIT?!",300,104,"#ffffff"],["IRON + MANGANESE",300,92,"#7ff2e2"],["RAIN DILUTES IT",300,92,"#ffe36b"],["OWN SCHEDULE",300,104,"#ffffff"],["3 CHEMICAL KITCHENS",285,92,"#7ff2e2"],["SACRED LAKES",300,104,"#ffe36b"],["EACH NAME MEANS?",300,92,"#ffffff"],["OLD / YOUNG / ENCHANTED",285,72,"#7ff2e2"],["TIWU ATA POLO",300,104,"#ffe36b"],["SWIM IN IT?",300,104,"#ffffff"],["ACIDIC! NO SWIM",300,92,"#7ff2e2"],["SUNRISE, 3 COLOURS",285,92,"#ffe36b"],["3 MIRRORS",300,104,"#ffffff"],["VOLCANO REPAINTS ITSELF",285,72,"#7ff2e2"]];
const OFFS=[0,0,0,0,0,0,0,0,80,40,40,0,0,0,0,0,80,80,80,80,80,80,80,80,80,80,80,120,120,120,120,0,0,120,0,0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(saba,t);idle(finn,t);if(off===120){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(saba,sp==='saba'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(saba,t);face(saba,'grin');face(finn,'grin')}else{pointAt(saba,V(off+0.4,2.2,-4.5));}
  holdTubes(saba);if(li!==35)holdMap(finn);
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
const KEYWORDS=new Set(["three", "lakes", "volcano", "changing", "colour", "red", "green", "because", "gases", "mineral", "oxygen", "chemistry", "kelimutu", "flores", "indonesia", "summit", "colours", "neighbours", "swap", "narrow", "crater", "turquoise", "rusty", "vents", "recipe", "western", "dark", "blue", "black", "permanent", "recorded", "brown", "white", "forty-four", "mood", "ring", "schedule", "six", "stirring", "fumaroles", "sulfur", "dioxide", "acidity", "paints", "iron", "reacts", "less", "rust", "manganese", "light", "rain", "dilute", "venting", "chemical", "kitchens", "lio", "sacred", "souls", "enchanted", "tiwu", "ata", "mbupu", "nuwa", "muri", "koo", "fai", "polo", "swim", "acidic", "dangerous", "rim", "sunrise", "mirrors", "subscribe", "repaints"]);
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
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/((window.__amFace||0.25)*2*tanF*(WW/HH));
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
  const upper=head.clone();upper.y-=0.30;upper.x+=(window.__amOff||0);look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],dist:+camera.position.distanceTo(head).toFixed(2),
  facingDot:+dirW(c,0,0,1).dot(toCam).toFixed(2),reframed:need}}
window.__auditAt=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);dialogueFrame(t);return{shot:i,cam:window.__cam,speaker:window.__speaker}};

// ===== ANTI-MONOTON v2 (Kondo 14 Des 2026 03:41, skill poin 15) =====
// Tabel variasi: dialog ecu/low/ots/dutch/side/medium/benda/high;
// narasi wide-walk/top/crane-env/side-walk/benda/low-env/orbit.
// Aksi fisik nyata: jalan (clip walk), lompat, swap, OTS punggung, tunjuk benda.
const AMPROPS=[stick,tubes,mapBoard];
const AMD=['ecu','low','ots','dutch','side','medium','benda','high'];
const AMN=['wide-walk','top','crane-env','side-walk','benda','low-env','orbit'];
const AMMODE=[];{let d=0,n=0;for(let li=0;li<FL.length;li++){
 if(li===0)AMMODE.push('hook');else if(li===FL.length-1)AMMODE.push('payoff');
 else if(SPEAKER[li]==='narr')AMMODE.push(AMN[n++%AMN.length]);
 else AMMODE.push(AMD[d++%AMD.length]);}}
function amWalk(c,t,dir){SR.clipAt(c,'walk',t*1.25+c.phase*3);
 c.root.rotation.y='x'==='z'?0.15:(dir>0?1.22:-1.22);c.root.updateMatrixWorld(true)}
function amStage(t,li){const mode=AMMODE[li];window.__amMode=mode;
 window.__amFace={ecu:0.38,low:0.27,ots:0.26,dutch:0.30,side:0.22,medium:0.25,benda:0.17,high:0.20}[mode]||0.25;
 window.__amOff=(li%2?0.38:-0.38);
 if(mode==='hook'||mode==='payoff')return;
 const u=eio(prog(t,li)),vis=ALL.filter(c=>c.root.visible);if(!vis.length)return;
 const cx=vis.reduce((s,c)=>s+c.root.position.x,0)/vis.length;
 const cz=vis.reduce((s,c)=>s+c.root.position.z,0)/vis.length;
 const dir=li%4<2?1:-1,hideProps=()=>AMPROPS.forEach(p=>p.visible=false);
 const walkMove=(c,k,span)=>{if('x'==='z'){c.root.position.z+=(u-0.5)*span;c.root.position.x+=(k-1)*0.35}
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
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);dialogueFrame(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='saba'&&saba.root.visible)face(saba,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 texTurq.offset.set((t*0.008)%1,(t*0.005)%1);texRedLake.offset.set((t*0.006)%1,0);texDarkLake.offset.set((t*0.005)%1,0);
 for(const b of bubbles){const p=1+Math.sin(t*4.2+b.ph)*0.35;b.b.scale.set(p,0.7+0.3*Math.sin(t*4.2+b.ph),p);b.b.position.y=b.y+Math.max(0,Math.sin(t*2.1+b.ph))*0.05}
 for(const s of steams){s.s.position.y=s.y+Math.sin(t*0.9+s.ph)*0.16;const sc=1+Math.sin(t*1.3+s.ph)*0.12;s.s.scale.set(sc,1.35*sc,sc)}
 if(magmaBall)magmaBall.scale.set(1.25,0.2+Math.sin(t*2.0)*0.015,0.3);
 if(sunDisc)sunDisc.position.y=7.6+Math.sin(t*0.7)*0.12;

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
