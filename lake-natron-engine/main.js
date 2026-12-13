// Video 206 Lake Natron Statue Lake — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fc4d4');
scene.fog=new THREE.Fog('#d8c8a8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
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
const maya=SR.build({...base,jacket:'#c8a24a',jacket2:'#9a7a34',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#0f7a6e'],hat:'boonie',hatCol:'#d9a441'});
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e7ea8');gr.addColorStop(0.55,'#a8beb2');gr.addColorStop(1,'#d89a58');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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



// ===== Video 206 sets ref ref-photos/: danau merah, kerak garam, flamingo pink leher S paruh bengkok gelap, Lengai =====
const texRedLake=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8e241e';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.fillStyle=['#b83a26','#7e1e1a','#c85a34','#e08a5a','#8e2a3a'][i%5];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*70,8+rnd()*22,rnd()*0.6-0.3,0,7);g.fill()}
 g.globalAlpha=0.75;g.strokeStyle='#f2e2cc';for(let i=0;i<46;i++){g.lineWidth=2+rnd()*3;g.beginPath();
  const y=rnd()*h;g.moveTo(rnd()*w*0.5,y);g.quadraticCurveTo(w*0.5,y+8-rnd()*16,w*(0.6+rnd()*0.4),y);g.stroke()}g.globalAlpha=1},5,3);
const texSalt=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e9e0cc';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#f6efdc','#d8cbb0','#e2b8a0','#cbb894'][i%4];g.globalAlpha=0.55;g.fillRect(rnd()*w,rnd()*h,14+rnd()*30,8+rnd()*18)}
 g.globalAlpha=0.7;g.strokeStyle='#a89272';g.lineWidth=2;for(let i=0;i<70;i++){g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);
  for(let k=0;k<4;k++){x+=30-rnd()*60;y+=30-rnd()*60;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1},7,7);
const texDry=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b08c58';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#c8a468','#96744a','#d8bc84','#7a5e3c'][i%4];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,5,3+rnd()*7)}g.globalAlpha=1},8,8);
const texMud=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a6a4c';g.fillRect(0,0,w,h);
 for(let i=0;i<12;i++){g.fillStyle=i%2?'#a8845e':'#6e5238';g.globalAlpha=0.65;g.fillRect(0,i*h/12,w,h/12)}
 for(let i=0;i<1200;i++){g.fillStyle=['#c8a878','#5e4630','#e2d2b2'][i%3];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,6,3)}g.globalAlpha=1},6,4);
const MM={salt:mat('#ffffff',0.96,0,texSalt),dry:mat('#ffffff',1,0,texDry),mud:mat('#ffffff',0.98,0,texMud),
 redlake:mat('#ffffff',0.32,0.05,texRedLake),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),
 steel:mat('#4a5258',0.4,0.75),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),
 pink:mat('#f2a8bc',0.75),pink2:mat('#e87a9a',0.75),pinkD:mat('#c94e74',0.8),leg:mat('#d96a7e',0.8),
 chalk:mat('#e6ddc8',0.95),chalk2:mat('#cfc2a6',0.98),bill:mat('#2a1c20',0.55),eye:mat('#e86a10',0.4),
 olive:mat('#6e7a3a',0.95),olive2:mat('#8a9448',0.95),trunk:mat('#5a4028',0.95),rock:mat('#8a7a64',0.98),
 hill:mat('#86684a',1),lengai:mat('#8e8a84',1),grass:mat('#7a9a4a',0.95),drygrass:mat('#c8a860',0.95),
 glass:new THREE.MeshStandardMaterial({color:'#d8eef2',transparent:true,opacity:0.32,roughness:0.08}),
 redwater:mat('#b03024',0.25),gold:mat('#c9a227',0.35,0.7),cream:mat('#f0e2c8',0.8),
 steam:new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.26,roughness:1}),
 fish:mat('#7ab8c4',0.45,0.3),chick:mat('#b8b0a2',0.95)};
const flamHeads=[],steams=[],chicks=[];
function flamingo(parent,x,z,s=1,ry=0,pale=false,feed=false){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const bodyM=pale?MM.chalk:MM.pink,wingM=pale?MM.chalk2:MM.pinkD,legM=pale?MM.chalk2:MM.leg;
 for(const sd of[-1,1]){const leg=cyl(0.028,0.035,1.05,legM,sd*0.14,0.52,0,g,8);
  const foot=box(0.16,0.04,0.24,legM,sd*0.14,0.03,0.06,g);
  const knee=sph(0.055,legM,sd*0.14,0.58,0.02,g)}
 const body=sph(0.52,bodyM,0,1.28,0,g);body.scale.set(1.25,0.82,0.78);
 const wing=sph(0.46,wingM,-0.08,1.36,0.3,g);wing.scale.set(1.15,0.62,0.35);
 const wing2=sph(0.46,wingM,-0.08,1.36,-0.3,g);wing2.scale.set(1.15,0.62,0.35);
 const tail=mesh(new THREE.ConeGeometry(0.2,0.55,10),wingM,-0.72,1.42,0,g);tail.rotation.z=1.9;
 const hg=new THREE.Group();hg.position.set(0.55,1.45,0);g.add(hg);
 const pts=feed?[V(0,0,0),V(0.34,0.28,0),V(0.52,-0.25,0),V(0.6,-0.85,0)]
              :[V(0,0,0),V(0.3,0.42,0),V(0.18,0.85,0),V(0.38,1.12,0)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.085,10),bodyM,0,0,0,hg);
 const hp=pts[3];const head=sph(0.17,bodyM,hp.x,hp.y,hp.z,hg);head.scale.set(1.25,0.9,0.85);
 const bill1=mesh(new THREE.ConeGeometry(0.09,0.34,10),pale?MM.chalk2:MM.bill,hp.x+0.2,hp.y-0.05,0,hg);bill1.rotation.z=feed?2.6:1.85;
 const bill2=mesh(new THREE.ConeGeometry(0.065,0.26,10),pale?MM.chalk2:MM.bill,hp.x+0.3,hp.y-0.22,0,hg);bill2.rotation.z=feed?0.5:0.25;
 if(!pale)for(const sd of[-1,1])sph(0.035,MM.eye,hp.x+0.08,hp.y+0.05,sd*0.13,hg);
 const sh=mesh(new THREE.CircleGeometry(0.85,24),new THREE.MeshBasicMaterial({color:'#2a1c12',transparent:true,opacity:0.3,depthWrite:false}),0,0.03,0,g);
 sh.rotation.x=-Math.PI/2;sh.scale.set(1.25,0.6,1);sh.castShadow=false;
 if(!pale)flamHeads.push({hg,ph:rnd()*6.28,feed});return g}
function acacia(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const tr=cyl(0.09,0.16,1.7,MM.trunk,0,0.85,0,g,8);tr.rotation.z=0.12;
 for(let i=0;i<4;i++){const b=cyl(0.04,0.07,1.3,MM.trunk,Math.cos(i*1.7)*0.55,2.0,Math.sin(i*1.7)*0.4,g,7);
  b.rotation.z=Math.cos(i*1.7)*0.75;b.rotation.x=-Math.sin(i*1.7)*0.6}
 for(let i=0;i<5;i++){const c=sph(0.8,i%2?MM.olive:MM.olive2,(rnd()-0.5)*1.7,2.8+rnd()*0.3,(rnd()-0.5)*1.0,g);c.scale.y=0.45}
 return g}
function grassTuft(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const b=box(0.05,0.55+rnd()*0.5,0.02,i%2?MM.grass:MM.drygrass,(rnd()-0.5)*0.45,0.32,(rnd()-0.5)*0.35,g);
  b.rotation.z=(rnd()-0.5)*0.55;b.rotation.y=rnd()*3}return g}
function shore(parent){box(34,0.5,9,MM.dry,0,-0.25,2.5,parent);
 box(34,0.54,7,MM.salt,0,-0.23,-3.4,parent);
 const lake=box(38,0.3,11,MM.redlake,0,-0.18,-10.5,parent);lake.castShadow=false;
 box(38,0.36,1.1,MM.mud,0,-0.2,-5.6,parent);
 for(let i=0;i<22;i++){const p=sph(0.14+rnd()*0.34,MM.rock,-13+rnd()*26,0.08,-4.6+rnd()*4.6,parent);p.scale.y=0.55}
 for(let i=0;i<14;i++)grassTuft(parent,(i%2?1:-1)*(4.2+rnd()*8),-2.6-rnd()*1.8,0.55+rnd()*0.4);
 acacia(parent,-9.5,-2.2,1.25);acacia(parent,10.2,-2.6,1.45);acacia(parent,-12.5,-4.5,0.95);acacia(parent,13,-5,1.05);
 const lengai=mesh(new THREE.ConeGeometry(7.5,7.2,28),MM.lengai,-13,3.4,-26,parent);lengai.castShadow=false;
 const cap=mesh(new THREE.ConeGeometry(2.2,2.1,24),MM.white,-13,6.1,-26,parent);cap.castShadow=false;
 for(const[hx,hz,hs]of[[9,-24,6],[17,-20,4.5],[-20,-19,5],[2,-27,5.5]]){
  const hill=mesh(new THREE.ConeGeometry(hs,hs*0.42,20),MM.hill,hx,hs*0.18,hz,parent);hill.castShadow=false}
 for(let i=0;i<8;i++){const bush=sph(0.32+rnd()*0.22,MM.olive,(i%2?1:-1)*(5+rnd()*7),0.22,-1.4-rnd()*1.2,parent);bush.scale.y=0.55}}
// SET A x0 tepi danau + flamingo pucat di dahan
const setA=new THREE.Group();scene.add(setA);
{shore(setA);
 const branch=cyl(0.07,0.1,3.4,MM.trunk,1.9,1.15,-3.4,setA,8);branch.rotation.z=Math.PI/2-0.14;
 const post=cyl(0.08,0.11,1.25,MM.trunk,0.8,0.6,-3.4,setA,8);
 const statue=flamingo(setA,2.05,-3.4,0.95,-0.5,true);statue.position.y=0.28;
 flamingo(setA,-4.6,-6.4,0.85,0.5,false,true);flamingo(setA,-6.1,-7.4,0.8,-0.4);flamingo(setA,6.4,-6.8,0.85,0.9,false,true);
 flamingo(setA,8.0,-8.0,0.78,-0.8);flamingo(setA,-8.6,-8.4,0.75,0.3);
 board('LAKE NATRON',-6.9,3.7,-3.4,0.2,0.95,setA,'TANZANIA');board('STATUE LAKE?',7.1,3.7,-3.4,-0.2,0.95,setA,'OR PRESERVED?');
 board('PALE STATUES',0,6.1,-10.5,0,1.05,setA,'DEAD, NOT STONE')}
// SET B x+40 kimia: mata air panas, pan evaporasi, skala pH
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{shore(setB);
 const pool=cyl(1.7,1.9,0.35,MM.redwater,-4.4,0.18,-4.6,setB,26);
 const rim=mesh(new THREE.TorusGeometry(1.78,0.17,10,32),MM.salt,-4.4,0.36,-4.6,setB);rim.rotation.x=Math.PI/2;
 for(let i=0;i<7;i++){const s=sph(0.17+rnd()*0.14,MM.steam,-4.4+(rnd()-0.5)*1.8,0.9+rnd()*1.1,-4.6+(rnd()-0.5)*1.4,setB);
  s.castShadow=false;steams.push({s,y:s.position.y,ph:rnd()*6.28})}
 const fish=sph(0.34,MM.fish,-4.1,0.42,-4.3,setB);fish.scale.set(1.5,0.55,0.4);
 const ftail=box(0.3,0.34,0.05,MM.fish,-4.68,0.42,-4.3,setB);ftail.rotation.y=0.5;sph(0.05,MM.black,-3.75,0.5,-4.12,setB);
 const pan=cyl(1.5,1.25,0.3,MM.steel,4.6,0.2,-4.8,setB,26);
 cyl(1.38,1.38,0.12,MM.white,4.6,0.38,-4.8,setB,26);
 for(let i=0;i<16;i++)mesh(new THREE.ConeGeometry(0.1,0.3,6),MM.white,4.6+(rnd()-0.5)*2.1,0.55,-4.8+(rnd()-0.5)*2.1,setB);
 const phCols=['#d93a2b','#e86a10','#f2cf2c','#a8c83a','#3a9a4e','#2a8a8a','#2a6ab8','#5a3a9a'];
 phCols.forEach((c,i)=>box(0.55,0.42,0.14,mat(c,0.6),6.9,0.6+i*0.46,-5.6,setB));
 box(0.12,3.9,0.1,MM.wood,6.55,2.2,-5.6,setB);
 const marker=mesh(new THREE.ConeGeometry(0.17,0.4,4),MM.black,6.28,0.6+6.2*0.46,-5.55,setB);marker.rotation.z=-Math.PI/2;
 board('pH 10.5',-6.7,3.8,-3.6,0.18,0.95,setB,'NEARLY AMMONIA');board('NO OUTFLOW',7.0,4.6,-3.8,-0.18,0.9,setB,'EVAPORATION ONLY');
 board('60C SHALLOWS',0,6.2,-10.5,0,1.0,setB,'HOTTEST WATER')}
// SET C x+80 pantai Brandt: bangkai pucat diposekan + kamera tripod
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{shore(setC);
 for(const[bx,bz,bs,br]of[[-3.6,-4.2,0.85,0.6],[0.6,-5.0,0.95,-0.4],[4.4,-4.3,0.8,0.9]]){
  const br2=cyl(0.06,0.09,3.0,MM.trunk,bx,1.05,bz,setC,8);br2.rotation.z=Math.PI/2-0.1;
  cyl(0.07,0.1,1.1,MM.trunk,bx-1.1,0.55,bz,setC,8);
  const st=flamingo(setC,bx+0.25,bz,bs,br,true);st.position.y=0.22}
 const cam=new THREE.Group();cam.position.set(-6.2,0,-1.4);cam.rotation.y=0.55;setC.add(cam);
 box(0.85,0.55,0.5,MM.black,0,1.55,0,cam);cyl(0.19,0.23,0.55,MM.steel,0,1.55,-0.5,cam,18).rotation.x=Math.PI/2;
 box(0.3,0.14,0.3,MM.black,0,1.92,0,cam);sph(0.07,MM.redwater,0.3,1.72,0.27,cam);
 for(let i=0;i<3;i++){const leg=cyl(0.035,0.045,1.6,MM.steel,Math.cos(i*2.1)*0.42,0.68,Math.sin(i*2.1)*0.42,cam,8);
  leg.rotation.z=Math.cos(i*2.1)*0.42;leg.rotation.x=-Math.sin(i*2.1)*0.42}
 board('REAL BODIES',-6.8,3.9,-3.8,0.18,0.95,setC,'SALT-PRESERVED');board('POSED',6.9,3.9,-3.8,-0.18,0.95,setC,'BY THE PHOTOGRAPHER');
 board('NICK BRANDT',0,6.2,-10.5,0,1.0,setC,'FAMOUS PHOTOS')}
// SET D x+120 nursery flamingo
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{shore(setD);
 for(let i=0;i<13;i++){const fx=-8.5+i*1.42+(rnd()-0.5)*0.6,fz=-5.6-(i%3)*1.5-rnd()*0.7;
  flamingo(setD,fx,fz,0.72+rnd()*0.2,(rnd()-0.5)*1.6,false,i%3===0)}
 for(const[nx,nz]of[[-3.4,-4.4],[0.4,-4.1],[3.8,-4.5],[6.6,-4.2]]){
  const mound=mesh(new THREE.ConeGeometry(0.62,0.55,16),MM.mud,nx,0.26,nz,setD);
  sph(0.17,MM.white,nx-0.14,0.56,nz,setD);sph(0.17,MM.cream,nx+0.18,0.56,nz+0.1,setD)}
 for(const[cx,cz]of[[-1.8,-3.9],[2.2,-3.8],[5.4,-3.9]]){
  const chick=new THREE.Group();chick.position.set(cx,0,cz);setD.add(chick);
  const cb=sph(0.3,MM.chick,0,0.42,0,chick);cb.scale.set(1.2,0.85,0.8);
  cyl(0.025,0.03,0.4,MM.leg,-0.1,0.2,0,chick,6);cyl(0.025,0.03,0.4,MM.leg,0.1,0.2,0,chick,6);
  const ch=sph(0.15,MM.chick,0.34,0.72,0,chick);
  const cbill=mesh(new THREE.ConeGeometry(0.06,0.24,8),MM.bill,0.52,0.66,0,chick);cbill.rotation.z=1.9;
  chicks.push({chick,y:0,ph:rnd()*6.28})}
 board('75% HATCH HERE',-6.8,3.9,-3.8,0.18,0.95,setD,'WORLD POPULATION');board('CAUSTIC MOAT',6.9,3.9,-3.8,-0.18,0.95,setD,'PREDATORS STAY OUT');
 board('LESSER FLAMINGOS',0,6.3,-10.5,0,1.0,setD,'MILLIONS STRONG')}
// jar sampel digenggam Nia (grip mitten di badan jar)
const jar=new THREE.Group();scene.add(jar);
{cyl(0.3,0.32,0.78,MM.glass,0,0,0,jar,20).castShadow=false;
 cyl(0.27,0.29,0.55,MM.redwater,0,-0.08,0,jar,18);
 cyl(0.33,0.33,0.13,MM.gold,0,0.45,0,jar,20);
 box(0.4,0.3,0.03,MM.white,0,0.02,0.3,jar)}
function holdJar(c){jar.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,0.55);P.y=0.95;
 jar.scale.setScalar(0.55);jar.position.copy(P);jar.rotation.set(0.05,c.root.rotation.y,0.06);
 arm(c,'Left',P.clone().add(V(0,-0.1,0)),dirW(c,1,-0.4,0.3))}
// strip pH digenggam Bram
const strip=new THREE.Group();scene.add(strip);
{box(0.34,1.05,0.04,MM.white,0,0,0,strip);
 ['#d93a2b','#f2cf2c','#3a9a4e','#2a6ab8','#5a3a9a'].forEach((c,i)=>box(0.24,0.15,0.05,mat(c,0.6),0,0.36-i*0.19,0.01,strip));
 cyl(0.04,0.05,0.34,MM.wood,0,-0.68,0,strip,8)}
function holdStrip(c){strip.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48).addScaledVector(sd,-0.3);P.y=1.18;
 strip.scale.setScalar(0.66);strip.position.copy(P);strip.rotation.set(-0.08,c.root.rotation.y,-0.12);
 arm(c,'Right',P.clone().add(V(0,-0.42,0)),dirW(c,-1,-0.3,0.4))}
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;jar.visible=false;strip.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["STATUE LAKE?!", 300, 104, "#ffe36b"], ["CARVED FROM CHALK?!", 285, 72, "#ffffff"], ["SODA SALTS PRESERVE", 285, 72, "#7ff2e2"], ["LAKE NATRON, TANZANIA", 285, 64, "#ffe36b"], ["LIVING STONE?!", 300, 104, "#ffffff"], ["NO. THAT'S A MYTH.", 300, 92, "#7ff2e2"], ["pH 10.5!", 300, 120, "#ffe36b"], ["BURNS SKIN + EYES!", 285, 72, "#ffffff"], ["SODIUM CARBONATE", 300, 92, "#7ff2e2"], ["NO WAY OUT", 300, 104, "#ffe36b"], ["SODA SOUP?", 300, 104, "#ffffff"], ["SUN LEAVES SALTS", 300, 92, "#7ff2e2"], ["60 DEGREES CELSIUS", 285, 72, "#ffe36b"], ["HOT COFFEE LAKE?!", 285, 72, "#ffffff"], ["HOTTEST SHALLOWS ONLY", 285, 64, "#7ff2e2"], ["DRIED + SALT-CRUSTED", 285, 64, "#ffe36b"], ["NICK BRANDT FOUND THEM", 285, 64, "#ffffff"], ["POSED ON BRANCHES", 285, 72, "#7ff2e2"], ["REAL BODIES, HIS POSES", 285, 64, "#ffe36b"], ["STAGED, NOT MAGIC?", 285, 72, "#ffffff"], ["NO STONE SPELL", 300, 104, "#7ff2e2"], ["NATRON MUMMIES", 300, 104, "#ffe36b"], ["WHY BLOOD RED?", 300, 104, "#ffffff"], ["MICROBES + SPIRULINA", 285, 72, "#7ff2e2"], ["RED MAKES PINK", 300, 104, "#ffe36b"], ["LIVE IN BURNING SODA?!", 285, 64, "#ffffff"], ["TOUGH SCALY LEGS", 300, 92, "#7ff2e2"], ["75% HATCH HERE!", 300, 104, "#ffe36b"], ["CAUSTIC MOAT", 300, 104, "#ffffff"], ["ISLAND NESTS", 300, 104, "#7ff2e2"], ["FILTER-FEEDING ALGAE", 285, 72, "#ffe36b"], ["ONE TOUGH TILAPIA?", 285, 72, "#ffffff"], ["LIFE ADAPTS", 300, 104, "#7ff2e2"], ["DEAD PRESERVED, LIFE GUARDED", 285, 56, "#ffe36b"], ["NOT SWIMMING.", 300, 104, "#ffffff"], ["STATUE LAKE", 300, 120, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 0, 0, 0, 120, 120, 120, 120, 120, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdJar(maya);if(li!==35)holdStrip(finn);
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
const KEYWORDS=new Set(["preserves", "dead", "statues", "chalk", "because", "soda", "salts", "coat", "dry", "bodies", "death", "natron", "tanzania", "splash", "living", "stone", "petrifies", "alive", "myth", "ph", "ten", "ammonia", "burn", "skin", "eyes", "sodium", "carbonate", "volcano", "hot", "springs", "flows", "evaporation", "concentrates", "soup", "sun", "sixty", "degrees", "celsius", "coffee", "hottest", "shallows", "wash", "ashore", "dried", "salt-crusted", "photographer", "nick", "brandt", "posed", "carcasses", "branches", "photographs", "real", "lifelike", "poses", "staged", "magic", "preservation", "spell", "egyptians", "mummification", "blood", "red", "salt-loving", "microbes", "spirulina", "algae", "pigments", "colour", "flamingos", "pink", "burning", "lesser", "thrive", "tough", "scaly", "legs", "seventy-five", "percent", "world", "population", "hatches", "millions", "babies", "caustic", "moat", "nest", "dry-season", "islands", "predators", "filter-feed", "harsh", "tilapia", "adapts", "guards", "swimming", "subscribe"]);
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
 texRedLake.offset.set((t*0.006)%1,(t*0.003)%1);
 for(const h of flamHeads)h.hg.rotation.z=Math.sin(t*1.5+h.ph)*(h.feed?0.05:0.09);
 for(const s of steams){s.s.position.y=s.y+((t*0.32+s.ph)%1.3);const sc=1+((t*0.32+s.ph)%1.3)*0.45;s.s.scale.set(sc,sc*1.25,sc)}
 for(const c of chicks)c.chick.position.y=Math.abs(Math.sin(t*2.6+c.ph))*0.07;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
