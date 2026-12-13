// Video 209 Lluvia de Peces Yoro Fish After Storms — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#7a8a9a');
scene.fog=new THREE.Fog('#9aa4a8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.96;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5a6a7e');gr.addColorStop(0.55,'#8a94a0');gr.addColorStop(1,'#c8a878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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



// ===== Video 209 sets ref ref-photos/: ikan perak kecil ekor garpu mata pucat buta, waterspout corong melengkung =====
const texWet=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e6258';g.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){g.fillStyle=['#7e7268','#5e544c','#8a7e72','#4e463e'][i%4];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,8+rnd()*20,5+rnd()*10)}
 g.globalAlpha=0.5;g.fillStyle='#aebfc4';for(let i=0;i<40;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*50,8+rnd()*16,rnd()*3,0,7);g.fill()}g.globalAlpha=1},8,8);
const texRoof=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a84e32';g.fillRect(0,0,w,h);
 for(let y=0;y<8;y++)for(let x=0;x<10;x++){g.fillStyle=['#b85a3a','#96422a','#c46848'][ (x+y)%3];g.fillRect(x*w/10+2,y*h/8+2,w/10-4,h/8-4)}},3,2);
const texWall=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e8dcc4';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#dcccae','#f2e8d2','#cbb894'][i%3];g.globalAlpha=0.45;g.fillRect(rnd()*w,rnd()*h,14+rnd()*30,8+rnd()*18)}g.globalAlpha=1},2,1);
const texRockC=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e5248';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#6e6054','#4a4038','#7e7062','#382e28'][i%4];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,6+rnd()*20,4+rnd()*10)}g.globalAlpha=1},5,3);
const texScale=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#c8d2d4';g.fillRect(0,0,w,h);
 for(let y=0;y<10;y++)for(let x=0;x<10;x++){g.strokeStyle='rgba(110,130,138,0.65)';g.lineWidth=3;g.beginPath();g.arc(x*26+(y%2)*13,y*26,15,0,Math.PI);g.stroke()}
 g.fillStyle='rgba(240,220,150,0.8)';g.fillRect(0,h*0.46,w,7)},2,1);
const MM={wet:mat('#ffffff',0.55,0.05,texWet),roof:mat('#ffffff',0.9,0,texRoof),wall:mat('#ffffff',0.95,0,texWall),
 rock:mat('#ffffff',0.98,0,texRockC),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#8a9298',0.35,0.8),
 galv:mat('#a8b2b8',0.42,0.75),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.5),
 orange:mat('#e86a10',0.55),dark:mat('#3a2a1c',0.9),cream:mat('#f0e2c8',0.8),gold:mat('#c9a227',0.35,0.7),
 fish:mat('#ffffff',0.32,0.55,texScale),fishPale:mat('#e6e2da',0.4,0.35,texScale),fin:mat('#a8886a',0.55,0.2),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 spout:new THREE.MeshStandardMaterial({color:'#eef2f4',transparent:true,opacity:0.62,roughness:0.9}),
 cloud:mat('#8a949e',1),cloud2:mat('#6e7882',1),sea:mat('#ffffff',0.22,0.08,texWater)};
const fishes=[],rains=[],spouts=[],buntings=[];
function fish(parent,x,y,z,s=1,ry=0,blind=true){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const body=sph(0.5,blind?MM.fishPale:MM.fish,0,0,0,g);body.scale.set(1.55,0.78,0.34);
 const head=sph(0.34,blind?MM.fishPale:MM.fish,0.62,0.02,0,g);head.scale.set(1,0.85,0.5);
 for(const sd of[-1,1]){const tail=mesh(new THREE.ConeGeometry(0.21,0.46,4),MM.fin,-0.92,sd*0.11,0,g);
  tail.rotation.z=Math.PI/2+sd*0.42;tail.scale.z=0.18;
  const pec=mesh(new THREE.ConeGeometry(0.13,0.34,4),MM.fin,0.42,-0.2,sd*0.2,g);pec.rotation.set(sd*0.9,0,2.4);pec.scale.z=0.25;
  const eye=sph(0.055,blind?mat('#d8d2c8',0.5):MM.black,0.78,0.12,sd*0.16,g);eye.scale.z=0.5}
 const dorsal=mesh(new THREE.ConeGeometry(0.2,0.42,4),MM.fin,-0.05,0.42,0,g);dorsal.scale.z=0.16;dorsal.rotation.z=-0.25;
 const anal=mesh(new THREE.ConeGeometry(0.16,0.36,4),MM.fin,-0.35,-0.38,0,g);anal.scale.z=0.16;anal.rotation.z=2.8;
 const gill=mesh(new THREE.TorusGeometry(0.3,0.022,6,20),mat('#9aa8ac',0.4,0.5),0.5,0,0,g);gill.rotation.y=Math.PI/2;gill.scale.set(1,1,0.55);
 fishes.push({g,ph:rnd()*6.28,y});return g}
function house(parent,x,z,w=3.4,h=2.6,col='#e8dcc4',ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(w,h,2.6,mat(col,0.95,0,texWall),0,h/2,0,g);
 const roof=mesh(new THREE.ConeGeometry(w*0.78,1.15,4),MM.roof,0,h+0.55,0,g);roof.rotation.y=Math.PI/4;roof.scale.z=0.72;
 box(0.72,1.35,0.1,MM.wood,0,0.68,1.32,g);
 for(const sx of[-1,1]){box(0.66,0.8,0.08,MM.glass,sx*w*0.3,1.65,1.32,g);box(0.76,0.09,0.1,MM.white,sx*w*0.3,2.08,1.33,g)}
 box(w*0.92,0.16,0.5,MM.wood2,0,2.28,1.42,g);return g}
function church(parent,x,z){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 box(3.2,3.4,4.2,MM.wall,0,1.7,0,g);const roof=mesh(new THREE.ConeGeometry(2.6,1.5,4),MM.roof,0,4.1,0,g);roof.rotation.y=Math.PI/4;roof.scale.z=1.25;
 box(1.35,5.6,1.35,MM.wall,-2.1,2.8,1.2,g);const spire=mesh(new THREE.ConeGeometry(1.05,1.7,4),MM.roof,-2.1,6.4,1.2,g);spire.rotation.y=Math.PI/4;
 box(0.09,0.85,0.09,MM.gold,-2.1,7.65,1.2,g);box(0.5,0.09,0.09,MM.gold,-2.1,7.78,1.2,g);
 box(0.8,1.15,0.1,MM.glass,-2.1,4.5,1.9,g);box(1.0,1.9,0.12,MM.wood,0,0.95,2.12,g);return g}
function hills(parent){for(let i=0;i<7;i++){const h=sph(4.5+rnd()*3.5,i%2?M.green:M.green2,-16+i*5.4,0.4,-16-rnd()*4,parent);h.scale.y=0.52;h.castShadow=false}
 for(let i=0;i<16;i++)tree(parent,-13+rnd()*26,-10.5-rnd()*3,0.9+rnd()*0.7)}
function stormClouds(parent){for(let i=0;i<9;i++){const cl=new THREE.Group();cl.position.set(-13+i*3.3,8.6+rnd()*1.6,-11-rnd()*4);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.3+rnd()*1.2,k%2?MM.cloud:MM.cloud2,k*1.25-2.5,rnd()*0.55,rnd()*0.9,cl);s.scale.y=0.42;s.castShadow=false}}}
function rain(parent,n=90){for(let i=0;i<n;i++){const r=cyl(0.008,0.008,0.55,new THREE.MeshBasicMaterial({color:'#cfe2ea',transparent:true,opacity:0.55}),-11+rnd()*22,1+rnd()*6,-7+rnd()*7,parent,4);
 r.rotation.z=0.18;r.castShadow=false;rains.push({r,ph:rnd()*6.28,x:r.position.x})}}
function street(parent){box(30,0.5,17,MM.wet,0,-0.25,-2.5,parent);box(30,0.56,3.4,M.grass,0,-0.22,-10.2,parent);
 for(let i=0;i<22;i++){const p=sph(0.3+rnd()*0.55,MM.glass,-12+rnd()*24,0.03,-6.5+rnd()*5.5,parent);p.scale.y=0.06;p.castShadow=false}
 for(let i=0;i<18;i++)fish(parent,-9.5+rnd()*19,0.16,-5.8+rnd()*4.6,0.42+rnd()*0.25,rnd()*6.28,true)}
// SET A x0 jalan Yoro sesudah badai
const setA=new THREE.Group();scene.add(setA);
{street(setA);hills(setA);stormClouds(setA);rain(setA,80);
 house(setA,-7.6,-7.6,3.6,2.7,'#f2d8a8',0.14);house(setA,-3.9,-8.2,3.2,2.5,'#cfe0d8',0.05);
 church(setA,5.6,-8.6);house(setA,10.2,-7.4,3.4,2.6,'#f0c8b8',-0.14);house(setA,-11,-6.4,3.0,2.4,'#d8e2f0',0.3);
 tree(setA,-9.6,-3.4,1.25);tree(setA,9.8,-3.2,1.35);tree(setA,-12,-8.8,1.1);tree(setA,12.4,-8.6,1.15);
 fish(setA,0.5,0.32,-3.1,1.35,0.25,true);fish(setA,-2.4,0.2,-2.2,0.8,-0.6,true);fish(setA,3.1,0.2,-2.4,0.75,2.6,true);
 board('YORO, HONDURAS',-6.9,3.9,-4.6,0.18,0.95,setA,'LLUVIA DE PECES');board('FISH AFTER STORMS',6.9,3.9,-4.6,-0.18,0.95,setA,'EVERY YEAR?');
 board('MAY OR JUNE',0,6.3,-10.6,0,1.0,setA,'AFTER BIG RAIN')}
// SET B x+40 waterspout laut 72 km
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{box(32,0.5,18,MM.sea,0,-0.28,-3,setB);box(32,0.7,4.2,mat('#c8b088',0.95),0,-0.2,3.4,setB);stormClouds(setB);rain(setB,50);
 const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push(V(Math.sin(u*1.15)*2.6,u*8.6,-6.4+u*0.8))}
 const spout=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,0.34,10),MM.spout,0.4,0.15,0,setB);
 spout.castShadow=false;spouts.push(spout);
 const spray=cyl(1.25,1.7,0.35,MM.spout,0.4,0.18,-6.4,setB,24);spray.castShadow=false;
 for(let i=0;i<10;i++)fish(setB,-2.5+rnd()*5,1.2+rnd()*4.6,-6.2+rnd()*1.2,0.4+rnd()*0.22,rnd()*6.28,false);
 const arrow=cyl(0.05,0.05,7.5,MM.red,0,3.5,-3.4,setB,8);arrow.rotation.z=Math.PI/2;
 const tip=mesh(new THREE.ConeGeometry(0.3,0.8,10),MM.red,4.1,3.5,-3.4,setB);tip.rotation.z=-Math.PI/2;
 board('WATERSPOUT?',-6.8,4.2,-4.8,0.16,0.95,setB,'TORNADO VACUUM');board('72 KM TO OCEAN',6.8,4.2,-4.8,-0.16,0.95,setB,'REMARKABLE AIM');
 board('SAME TOWN YEARLY?',0,6.5,-10.8,0,1.0,setB,'PATTERN PROBLEM')}
// SET C x+80 gua sungai bawah tanah
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{box(30,0.5,17,new THREE.MeshStandardMaterial({color:'#a88a6c',roughness:0.98,map:texRockC,emissive:'#5e4630',emissiveIntensity:0.7}),0,-0.25,-2.5,setC);box(32,13,1.2,new THREE.MeshStandardMaterial({color:'#b09478',roughness:0.98,map:texRockC,emissive:'#7a5f42',emissiveIntensity:1.7}),0,5.2,-11.5,setC);
 for(let i=0;i<14;i++){const r=sph(1.4+rnd()*1.8,MM.rock,-14+i*2.15,5.6+rnd()*1.6,-8.6-rnd()*2,setC);r.scale.y=0.75}
 for(let i=0;i<18;i++){const st=mesh(new THREE.ConeGeometry(0.32+rnd()*0.3,1.6+rnd()*1.8,7),MM.rock,-12+rnd()*24,5.9,-7.5-rnd()*2.5,setC);st.rotation.x=Math.PI}
 for(const sx of[-12.5,12.5])for(let i=0;i<6;i++){const r=sph(1.5+rnd(),MM.rock,sx+(rnd()-0.5)*1.6,0.8+i*0.95,-5.5-rnd()*2,setC);r.scale.y=0.8}
 const river=box(26,0.34,4.6,MM.sea,0,0.02,-5.6,setC);river.castShadow=false;
 for(let i=0;i<16;i++)fish(setC,-10+rnd()*20,0.34,-6.8+rnd()*2.4,0.55+rnd()*0.35,rnd()*6.28,true);
 fish(setC,0.6,0.62,-3.4,1.45,0.2,true);
 for(let i=0;i<10;i++){const lamp=sph(0.11,new THREE.MeshStandardMaterial({color:'#ffd98a',emissive:'#ffb84a',emissiveIntensity:1.6}),-10.5+i*2.35,3.1,-6.8,setC);lamp.castShadow=false;
  cyl(0.025,0.025,2.6,MM.dark,-10.5+i*2.35,4.5,-6.8,setC,6)}
 board('BLIND FISH',-6.8,4.3,-4.8,0.16,0.95,setC,'FRESHWATER, ONE KIND');board('UNDERGROUND RIVER?',6.8,4.3,-4.8,-0.16,0.95,setC,'FLOOD UPWARD');
 board('NO SUNLIGHT',0,6.6,-10.4,0,1.0,setC,'CLUE POINTS DOWN')}
// SET D x+120 festival
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{street(setD);hills(setD);
 house(setD,-7.8,-7.8,3.6,2.7,'#f2d8a8',0.14);church(setD,5.8,-8.8);house(setD,10.4,-7.4,3.4,2.6,'#cfe0d8',-0.14);house(setD,-11.2,-6.2,3.0,2.4,'#f0c8b8',0.3);
 tree(setD,-9.8,-3.2,1.3);tree(setD,10,-3.0,1.35);
 const cols=['#e5483a','#f2cf2c','#3f8de0','#6cc04a','#ee7a10','#9a6ad6'];
 for(let row=0;row<3;row++){const y=4.5-row*0.55,z=-3.6-row*1.7;
  const rope=cyl(0.02,0.02,19,MM.dark,0,y+0.32,z,setD,6);rope.rotation.z=Math.PI/2;
  for(let i=0;i<15;i++){const f=mesh(new THREE.ConeGeometry(0.3,0.62,3),mat(cols[(i+row)%6],0.8),-8.8+i*1.26,y,z,setD);
   f.rotation.x=Math.PI;f.scale.z=0.12;buntings.push({f,ph:i*0.5+row})}}
 for(let i=0;i<8;i++){const bx=-8.4+i*2.4;box(1.7,0.95,1.1,MM.wood,bx,0.48,-6.4,setD);
  const aw=box(1.95,0.09,1.35,mat(cols[i%6],0.8),bx,1.72,-6.4,setD);aw.rotation.x=0.16;
  for(const sx of[-0.8,0.8])cyl(0.04,0.04,1.75,MM.wood,bx+sx,0.88,-5.95,setD,8);
  fish(setD,bx,1.08,-6.3,0.42,rnd()*3,true)}
 fish(setD,0.5,0.34,-2.9,1.3,0.25,true);
 board('FESTIVAL SINCE 1998',-6.8,4.1,-4.8,0.16,0.95,setD,'PARADE + CARNIVAL');board('NOT PROVEN',6.8,4.1,-4.8,-0.16,0.95,setD,'MYSTERY REMAINS');
 board('SKY, CAVE, OR FLOOD?',0,6.5,-10.8,0,1.0,setD,'FISH STILL APPEAR')}
// ember galvanis digenggam Lucia (grip mitten gagang)
const bucket=new THREE.Group();scene.add(bucket);
{const wall=cyl(0.34,0.27,0.52,MM.galv,0,0,0,bucket,22);wall.material=MM.galv;
 const rim=mesh(new THREE.TorusGeometry(0.34,0.028,8,28),MM.steel,0,0.26,0,bucket);rim.rotation.x=Math.PI/2;
 const water=cyl(0.315,0.315,0.04,MM.sea,0,0.2,0,bucket,22);
 const handlePts=[V(-0.34,0.24,0),V(-0.3,0.58,0),V(0,0.7,0),V(0.3,0.58,0),V(0.34,0.24,0)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(handlePts),24,0.026,8),MM.steel,0,0,0,bucket);
 fish(bucket,0.02,0.28,0.02,0.34,0.5,true);fish(bucket,-0.08,0.24,-0.06,0.27,2.8,true)}
function holdBucket(c){bucket.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48).addScaledVector(sd,0.55);P.y=0.62;
 bucket.scale.setScalar(0.72);bucket.position.copy(P);bucket.rotation.set(0.04,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,0.56,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar Diego
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.34);P.y=1.22;
 magnifier.scale.setScalar(0.72);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15);
 arm(c,'Right',P.clone().add(V(0,-0.3,0.06)),dirW(c,-1,-0.3,0.4))}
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;bucket.visible=false;magnifier.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["FISH AFTER STORMS!", 285, 72, "#ffe36b"], ["FROM THE SKY?!", 300, 104, "#ffffff"], ["SMALL FISH, BIG RAIN", 285, 72, "#7ff2e2"], ["YORO, HONDURAS", 300, 92, "#ffe36b"], ["RAIN OF FISH?", 300, 104, "#ffffff"], ["FATHER SUBIRANA", 300, 92, "#7ff2e2"], ["THREE DAYS OF PRAYER", 285, 72, "#ffe36b"], ["NOBODY FILMED IT?", 285, 72, "#ffffff"], ["FOUND AFTER STORMS", 285, 72, "#7ff2e2"], ["FESTIVAL SINCE 1998", 285, 72, "#ffe36b"], ["NOBODY SAW FALLING?", 285, 72, "#ffffff"], ["FOOD + CELEBRATION", 285, 72, "#7ff2e2"], ["SPECIMENS EXAMINED", 285, 72, "#ffe36b"], ["OCEAN FISH?", 300, 104, "#ffffff"], ["BLIND FRESHWATER FISH", 285, 64, "#7ff2e2"], ["NO SUNLIGHT DOWN THERE", 285, 64, "#ffe36b"], ["NOT A SUNNY RIVER!", 285, 72, "#ffffff"], ["CLUE POINTS UNDERGROUND", 285, 64, "#7ff2e2"], ["HIDDEN RIVERS FLOOD UP", 285, 64, "#ffe36b"], ["BATHTUB OVERFLOWING?", 285, 72, "#ffffff"], ["FLOOD LEAVES FISH", 285, 72, "#7ff2e2"], ["WATERSPOUTS LIFT FISH?", 285, 64, "#ffe36b"], ["TORNADO VACUUM!", 300, 92, "#ffffff"], ["72 KILOMETRES AWAY", 285, 72, "#7ff2e2"], ["REMARKABLE AIM", 300, 92, "#ffe36b"], ["SAME BLIND FISH?", 300, 92, "#ffffff"], ["SKY STORY SHAKY", 300, 92, "#7ff2e2"], ["FISH HIT ROOFS?", 300, 92, "#ffe36b"], ["ROOFS?!", 300, 130, "#ffffff"], ["MECHANISM NOT PROVEN", 285, 72, "#7ff2e2"], ["NOT SETTLED", 300, 104, "#ffe36b"], ["YORO THROWS A PARADE", 285, 72, "#ffffff"], ["CELEBRATE THE MYSTERY", 285, 72, "#7ff2e2"], ["SKY, CAVE, OR FLOOD?", 285, 72, "#ffe36b"], ["I NEED A BUCKET", 300, 92, "#ffffff"], ["RAIN OF FISH MYSTERY", 285, 72, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 80, 80, 80, 80, 80, 80, 80, 80, 80, 40, 40, 40, 40, 40, 40, 0, 0, 0, 0, 120, 120, 120, 120, 120]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdBucket(maya);if(li!==35)holdMagnifier(finn);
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
const KEYWORDS=new Set(["fish", "storms", "sky", "impossible", "because", "rain", "small", "ground", "yoro", "honduras", "lluvia", "peces", "subirana", "prayed", "three", "hungry", "filmed", "exactly", "may", "june", "festival", "nineteen", "ninety-eight", "parade", "carnival", "falling", "neighbours", "respectfully", "food", "celebration", "seventies", "national", "geographic", "specimens", "ocean", "sea", "freshwater", "blind", "sunlight", "sunny", "river", "clue", "underground", "clouds", "hypothesis", "hidden", "rivers", "caves", "flood", "bathtub", "overflowing", "floodwater", "stranded", "waterspouts", "lifting", "tornado", "vacuum", "atlantic", "seventy-two", "kilometres", "remarkable", "aim", "pattern", "shaky", "witnesses", "roofs", "proven", "mechanism", "published", "settled", "science", "shrugs", "celebrates", "mystery", "people", "cave", "appear", "debunk", "bucket", "subscribe"]);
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
 for(const f of fishes){f.g.rotation.z=Math.sin(t*5.2+f.ph)*0.16;f.g.position.y=f.y+Math.abs(Math.sin(t*3.4+f.ph))*0.045}
 for(const r of rains){r.r.position.y=0.6+((r.ph*1.7+t*3.2)%6.4);r.r.position.x=r.x+Math.sin(t*1.3+r.ph)*0.08}
 for(const s of spouts){s.rotation.y=Math.sin(t*1.8)*0.14;s.scale.x=s.scale.z=1+Math.sin(t*4.4)*0.05}
 for(const b of buntings)b.f.rotation.z=Math.sin(t*3.1+b.ph)*0.22;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
