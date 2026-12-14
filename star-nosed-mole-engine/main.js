// Video 263 Star-Nosed Mole — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+1.1; // tail callback hold >=90dtk
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc0d8');
scene.fog=new THREE.Fog('#b8ccb0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.90;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#14665a',jacket2:'#0d4a40',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#2a4a3a'});
const finn=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c4268',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#f2a03a'],hat:'cap',hatCol:'#c83a10'});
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
let seed=263;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a7ca8');gr.addColorStop(0.55,'#9fc4d4');gr.addColorStop(1,'#ecd9a8');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<0;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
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









































// ===== Video 263 sets ref ref-photos/: mole badan cokelat beludru memanjang, bintang pink 22 ray,
// cakar depan pink lebar, ekor panjang; rawa cattail, lumpur, kolam =====
const texGrassW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e7a3e';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.strokeStyle=['#6e8a48','#4e6a34','#86a058','#3e5a2c','#9ab06a'][i%5];g.globalAlpha=0.65;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*20);g.stroke()}g.globalAlpha=1},7,7);
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e563c';g.fillRect(0,0,w,h);
 for(let i=0;i<7000;i++){g.strokeStyle=['#70563c','#4a3826','#86684a','#3a2c1c','#96754e'][i%5];g.globalAlpha=0.7;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y+8+rnd()*16);g.stroke()}g.globalAlpha=1},4,4);
const texMud=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#6e5638','#4a3826','#7d653e','#3e2c1c','#8a7a52'][i%5];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*30,4+rnd()*13,rnd()*3,0,7);g.fill()}
 for(let i=0;i<260;i++){g.fillStyle='#2e5a66';g.globalAlpha=0.35;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*26,3+rnd()*7,rnd()*3,0,7);g.fill()}g.globalAlpha=1},6,6);
const texSoilW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#96754e';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=64){g.fillStyle=['#a8875c','#86684a','#b59668','#70563c'][(y/64)%4];g.globalAlpha=0.55;g.fillRect(0,y,w,30)}
 for(let i=0;i<1100;i++){g.fillStyle=['#3e2c1c','#9a7a52','#5a4630'][i%3];g.globalAlpha=0.6;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*14,2+rnd()*6,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#eef2e2';g.fillRect(0,0,w,h);g.strokeStyle='#1c2a3a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // mud mound
 g.fillStyle='#5a4630';g.beginPath();g.ellipse(256,500,250,95,0,Math.PI,0);g.fill();
 g.strokeStyle='#3e2c1c';g.lineWidth=6;g.stroke();
 // tail long
 g.strokeStyle='#8a6a5a';g.lineWidth=17;g.lineCap='round';
 g.beginPath();g.moveTo(385,415);g.quadraticCurveTo(470,440,498,405);g.stroke();
 // body brown profile
 g.fillStyle='#4a3826';g.strokeStyle='#241a10';g.lineWidth=7;
 g.beginPath();g.ellipse(255,375,165,105,-0.08,0,7);g.fill();g.stroke();
 g.strokeStyle='#6e5638';g.lineWidth=5;
 for(let i=0;i<12;i++){g.beginPath();g.moveTo(150+i*20,330);g.lineTo(145+i*20,420);g.stroke()}
 // head pointed left
 g.fillStyle='#4a3826';g.strokeStyle='#241a10';g.lineWidth=7;
 g.beginPath();g.moveTo(150,310);g.quadraticCurveTo(60,340,52,385);g.quadraticCurveTo(70,435,160,445);g.closePath();g.fill();g.stroke();
 // star 22 rays pink at snout
 g.strokeStyle='#f2a0b5';g.lineWidth=13;g.lineCap='round';
 for(let i=0;i<22;i++){const a=(i/22)*Math.PI*2;const len=34+((i*37)%3)*13;
  g.beginPath();g.moveTo(52,385);g.lineTo(52+Math.cos(a)*len,385+Math.sin(a)*len);g.stroke()}
 g.fillStyle='#f7b8c8';g.beginPath();g.arc(52,385,17,0,7);g.fill();
 // tiny eye
 g.fillStyle='#0e0c0a';g.beginPath();g.arc(128,352,7,0,7);g.fill();
 // big pink forepaw + claws
 g.fillStyle='#f2b8c4';g.strokeStyle='#8a5a66';g.lineWidth=5;
 g.beginPath();g.ellipse(185,470,52,34,0.3,0,7);g.fill();g.stroke();
 g.strokeStyle='#e8dcc8';g.lineWidth=8;
 for(let i=0;i<5;i++){g.beginPath();g.moveTo(150+i*17,492);g.lineTo(140+i*17,522);g.stroke()}
 g.fillStyle='#f2b8c4';g.beginPath();g.ellipse(345,478,40,26,-0.2,0,7);g.fill();g.stroke();
 g.textAlign='center';g.font='72px Anton, sans-serif';g.fillStyle='#14161a';g.fillText('STAR-NOSED',w/2,h*0.90);
 g.font='58px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('22 RAYS?!',w/2,h*0.975);});
const MM={fur:mat('#ffffff',0.98,0,texFur),furD:mat('#33261a',0.98),pink:mat('#f2a0b5',0.55),pinkL:mat('#f7c4d2',0.55),
 paw:mat('#d89aa8',0.65),claw:mat('#e8dcc8',0.4),eye:mat('#0e0c0a',0.25),tail:mat('#8a6a5a',0.8),
 black:mat('#14161a',0.9),white:mat('#ffffff',0.85),cream:mat('#e8e2cc',0.9),red:mat('#e83a3a',0.6),
 grass:mat('#ffffff',1,0,texGrassW),mud:mat('#ffffff',0.95,0,texMud),soil:new THREE.MeshStandardMaterial({map:texSoilW,roughness:0.98,emissive:'#4a3418',emissiveIntensity:1.2}),soilD:mat('#4a3826',0.98),
 bark:mat('#4e3a28',0.95),leaf:mat('#3e6e34',0.98),leaf2:mat('#4e7f3e',0.98),leaf3:mat('#6a9448',0.98),reed:mat('#7a9a4e',0.95),
 cattail:mat('#6e4526',0.95),wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),
 rock:mat('#8a8f94',0.95),rockD:mat('#6e767e',0.95),hill:mat('#4e6e42',0.98),hill2:mat('#5d7f4c',0.98),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),
 water:mat('#2a6e9e',0.18),water2:mat('#3a8ab8',0.18),deep:mat('#1e4a5e',0.3),
 worm:mat('#c88a7a',0.55),wormD:mat('#a86a5e',0.55),larva:mat('#d8c49a',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 bubble:new THREE.MeshStandardMaterial({color:'#d8f2fa',transparent:true,opacity:0.45,roughness:0.05}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
function star(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 // 22 rays exactly: 11 per side arcs around nostrils, in plane facing +z
 for(let side=-1;side<=1;side+=2)for(let i=0;i<11;i++){
  const a=side*(0.18+i*0.29); // spread around circle, mirrored
  const len=(i===10?0.38:0.44+((i*37)%3)*0.09);
  const dx=Math.sin(a)*len,dy=Math.cos(a)*len*0.92;
  limbTube(g,[[side*0.05,0,0],[side*0.05+dx*0.55,dy*0.55,0.05],[side*0.05+dx,dy,0.1]],0.033,MM.pink);
  const tip=sph(0.038,MM.pinkL,side*0.05+dx,dy,0.1,g);tip.scale.set(0.8,0.8,1.2)}
 const hub=sph(0.13,MM.pinkL,0,0,0.02,g);hub.scale.set(1.15,0.9,0.7);
 for(const sd of[-1,1]){const n=sph(0.045,MM.furD,sd*0.07,0.02,0.13,g)}
 return g}
function mole(parent,x,z,s=1,ry=0,mode='bank',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // elongated velvety body, head +z
 const body=sph(0.62,MM.fur,0,0.52,-0.15,g);body.scale.set(0.78,0.72,1.55);
 const rump=sph(0.55,MM.fur,0,0.55,-0.85,g);rump.scale.set(0.82,0.78,0.95);
 const belly=sph(0.5,MM.furD,0,0.34,0.05,g);belly.scale.set(0.72,0.55,1.3);
 // head pointed
 const headG=new THREE.Group();headG.position.set(0,0.55,0.78);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.42,MM.fur,0,0,0,headG);head.scale.set(0.72,0.68,1.15);
 const snout=mesh(new THREE.ConeGeometry(0.26,0.62,14),MM.fur,0,-0.04,0.55,headG);
 snout.rotation.x=Math.PI/2;snout.scale.set(0.85,1,0.8);
 for(const sd of[-1,1]){const eye=sph(0.035,MM.eye,sd*0.24,0.14,0.28,headG)}
 star(headG,0,-0.04,0.92,1.02);
 // tweezer front teeth under star
 for(const sd of[-1,1]){const tooth=box(0.05,0.16,0.05,MM.white,sd*0.06,-0.34,0.72,headG);tooth.rotation.x=0.25}
 // big pink forepaws splayed with claws (ref)
 for(const sd of[-1,1]){
  limbTube(g,[[sd*0.34,0.42,0.55],[sd*0.55,0.2,0.72],[sd*0.62,0.1,0.85]],0.13,MM.furD);
  const palm=sph(0.19,MM.paw,sd*0.56,0.12,0.8,g);palm.scale.set(0.9,0.5,1.15);palm.rotation.y=sd*0.35;
  for(let f=0;f<5;f++){const a=sd*(0.5-f*0.25);
   const claw=mesh(new THREE.ConeGeometry(0.045,0.42,8),MM.claw,sd*0.64+Math.sin(a)*0.28,0.07,1.24+Math.cos(a)*0.1,g);
   claw.rotation.x=Math.PI/2.3;claw.rotation.y=a}}
 // small hind feet
 for(const sd of[-1,1]){
  const foot=sph(0.17,MM.paw,sd*0.42,0.09,-0.95,g);foot.scale.set(0.8,0.35,1.3);foot.rotation.y=sd*0.5;
  for(let f=0;f<4;f++){const claw=mesh(new THREE.ConeGeometry(0.032,0.2,8),MM.claw,sd*0.5+(f-1.5)*0.07,0.06,-1.22,g);
   claw.rotation.x=-Math.PI/2.3}}
 // long scaly tail behind, slightly raised
 limbTube(g,[[0,0.5,-1.35],[0.12,0.42,-1.95],[0.3,0.5,-2.55]],0.07,MM.tail);
 for(let i=0;i<6;i++){const ring=mesh(new THREE.TorusGeometry(0.075-i*0.006,0.016,6,14),MM.furD,0.04+i*0.045,0.47-i*0.005,-1.55-i*0.18,g);
  ring.rotation.x=0.25}
 if(mode==='swim'){g.rotation.x=0.06;
  for(let i=0;i<7;i++){const b=sph(0.07+((i*37)%3)*0.045,MM.bubble,(rnd()-0.5)*0.7,0.75+i*0.16,1.5+rnd()*0.7,g);b.castShadow=false}}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function cattail(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<5;i++){const a=i/5*6.28;
  limbTube(g,[[0,0,0],[Math.cos(a)*0.3,1.1,Math.sin(a)*0.3],[Math.cos(a)*0.65,2.0+((i*37)%3)*0.35,Math.sin(a)*0.65]],0.035,i%2?MM.reed:MM.leaf2)}
 for(let i=0;i<3;i++){const dx=(i-1)*0.28;
  limbTube(g,[[dx,0,0],[dx*1.2,1.2,0.05],[dx*1.35,2.15,0.08]],0.03,MM.reed);
  const head=cyl(0.09,0.1,0.62,MM.cattail,dx*1.35,2.35,0.08,g,10);
  limbTube(g,[[dx*1.35,2.66,0.08],[dx*1.4,3.05,0.1]],0.016,MM.cattail)}
 return g}
function marshTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.16,0.3,2.8,MM.bark,0,1.4,0,g,10);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,2.6,0],[Math.cos(a)*0.9,3.5,Math.sin(a)*0.7],[Math.cos(a)*1.8,4.1,Math.sin(a)*1.3]],0.07,MM.bark)}
 for(let i=0;i<10;i++){const a=i/10*6.28;
  const c=sph(0.78,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.3,4.45+((i*37)%3)*0.18,Math.sin(a)*1.0,g);
  c.scale.set(1.15,0.52,0.95)}
 const top=sph(1.05,MM.leaf2,0,4.95,0,g);top.scale.set(1.25,0.6,1.0);
 return g}
function worm(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 limbTube(g,[[-0.7,0.08,0],[-0.25,0.2,0.25],[0.25,0.08,-0.15],[0.7,0.18,0.15]],0.11,MM.worm);
 for(let i=0;i<8;i++){const ring=mesh(new THREE.TorusGeometry(0.115,0.02,6,14),MM.wormD,-0.6+i*0.17,0.13+Math.sin(i*1.2)*0.05,Math.sin(i*0.9)*0.16,g);
  ring.rotation.y=Math.PI/2}
 return g}
function wetland(parent,kind='bank'){
 const ground=box(30,0.4,18,kind==='mud'||kind==='pond'?MM.mud:MM.grass,0,-0.22,-3.5,parent);ground.castShadow=false;
 if(kind!=='pond'){const pond=box(30,0.12,6.5,MM.water2,0,0.02,-10.5,parent);pond.castShadow=false;
  for(let i=0;i<12;i++){const wv=sph(0.5,MM.white,-14+i*2.6,0.1,-8.6-((i*37)%3)*0.9,parent);wv.scale.set(1.6,0.14,0.38);wv.castShadow=false}}
 else{const water=box(30,0.14,10,MM.water,0,0.32,-7.5,parent);water.castShadow=false;
  for(let i=0;i<14;i++){const wv=sph(0.55,MM.white,-14+i*2.2,0.42,-4.6-((i*37)%4)*1.1,parent);wv.scale.set(1.7,0.13,0.4);wv.castShadow=false}}
 {const bladeGeo=new THREE.ConeGeometry(0.034,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1700);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<260&&bi<1700;i++){const tx=-13.5+rnd()*27,tz=-9.5+rnd()*12.5;
   if(Math.abs(tx)<2.6&&tz>-1.6)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1700;b++){const hgt=0.5+rnd()*0.85;
    dummy.position.set(tx+(rnd()-0.5)*0.36,0,tz+(rnd()-0.5)*0.36);
    dummy.rotation.set((rnd()-0.5)*0.55,rnd()*3.14,(rnd()-0.5)*0.55);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#6e8a48','#4e6a34','#86a058','#7a9a4e','#9ab06a'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<14;i++){const r=sph(0.16+rnd()*0.4,i%2?MM.rock:MM.rockD,-12+rnd()*24,0.08,-2.6-rnd()*6,parent);r.scale.y=0.55}
 cattail(parent,-5.8,-3.4,0.95);cattail(parent,6.4,-3.8,1.05);cattail(parent,-9.2,-6.4,1.15);cattail(parent,9.6,-6.8,1.2);
 cattail(parent,-3.9,-7.6,0.85);cattail(parent,4.4,-8.0,0.9);
 marshTree(parent,-10.2,-10.5,1.15);marshTree(parent,10.8,-11,1.3);marshTree(parent,-14,-7,0.95);marshTree(parent,14.4,-7.4,1.0);
 for(let i=0;i<5;i++){const px=-22+i*11,ph=5.5+((i*53)%3);
  const hill=sph(8.2,i%2?MM.hill:MM.hill2,px,-ph*0.55,-25-i*1.3,parent);hill.castShadow=false;hill.scale.set(1,ph*0.16,0.55);
  const hillB=sph(5.6,i%2?MM.hill2:MM.hill,px+3.4,-ph*0.5,-24-i*1.3,parent);hillB.castShadow=false;hillB.scale.set(1,ph*0.14,0.5);
  for(let k=0;k<4;k++){const c=sph(0.8+rnd()*0.5,MM.leaf2,px-2.4+k*1.6,ph*0.42+rnd()*0.8,-23.6-i*1.3,parent);c.scale.y=0.6;c.castShadow=false}}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,14.5+rnd()*3.5,-34-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.55;s.castShadow=false}}
 for(let i=0;i<10;i++){const lf=sph(0.06,MM.yellow,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.8,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function mound(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const m=sph(1.15,MM.mud,0,0.05,0,g);m.scale.set(1.25,0.42,1.0);
 const hole=cyl(0.34,0.42,0.2,MM.black,0.55,0.42,0.55,g,16);hole.rotation.x=0.7;hole.rotation.z=-0.4;
 for(let i=0;i<9;i++){const cl=sph(0.1+rnd()*0.14,MM.soilD,(rnd()-0.5)*2.0,0.3+rnd()*0.25,(rnd()-0.5)*1.4,g);cl.scale.y=0.65}
 return g}
function tunnelWall(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(9.5,4.6,0.7,MM.soil,0,2.3,0,g);
 for(const [hx,hy,hr] of [[-3.2,1.1,0.62],[-0.6,2.0,0.78],[2.4,1.25,0.66],[3.6,3.0,0.5],[-2.2,3.4,0.52]]){
  const hole=cyl(hr,hr,0.24,MM.black,hx,hy,0.42,g,20);hole.rotation.x=Math.PI/2;
  const rim=mesh(new THREE.TorusGeometry(hr,0.09,8,22),MM.soilD,hx,hy,0.5,g)}
 for(let i=0;i<14;i++){const root=limbTube(g,[[-4.4+i*0.68,4.6,0.45],[-4.3+i*0.68,3.9,0.55],[-4.5+i*0.68,3.35,0.5]],0.03,MM.bark)}
 worm(g,-2.6,0.55,0.85,0.9,0.4);worm(g,2.9,0.5,0.85,0.75,-0.5);
 return g}
function starModel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.09,1.7,MM.steel,0,0.85,0,g,10);
 box(1.5,0.14,0.9,MM.wood,0,0.07,0,g);
 star(g,0,2.0,0.25,1.12);
 const labelTex=canvasTex(512,160,(c,w,h)=>{c.fillStyle='#f6ead2';c.fillRect(0,0,w,h);c.strokeStyle='#7a4c26';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#14161a';c.textAlign='center';c.font='62px Anton, sans-serif';c.fillText('22 RAYS = TOUCH',w/2,102)});
 mesh(new THREE.PlaneGeometry(1.9,0.6),new THREE.MeshStandardMaterial({map:labelTex,roughness:0.85}),0,1.05,0.3,g);
 return g}
function bubbleTrail(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 for(let i=0;i<12;i++){const b=sph(0.09+((i*37)%4)*0.05,MM.bubble,Math.sin(i*0.9)*0.55,i*0.24,Math.cos(i*0.7)*0.3,g);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y+y,ph:i*0.5})}
 return g}
// SET A x0 marsh bank hook: mole diagonal besar kanan, mound, cattail
const setA=new THREE.Group();scene.add(setA);
{wetland(setA,'bank');
 mound(setA,2.2,-2.9,1.3);
 mole(setA,2.0,-3.0,1.4,-0.75,'bank',0.44);
 mound(setA,-4.8,-6.2,1.0);
 mole(setA,-4.8,-6.2,0.85,1.15,'bank',0.34);
 worm(setA,3.1,0.5,-2.5,0.85,0.5);
 board('NOSE DOES THE SEEING?!',-6.9,5.4,-4.2,0.18,0.85,setA,'STAR-NOSED MOLE');
 board('22 TOUCH RAYS',7.0,5.4,-4.2,-0.18,0.9,setA,'NOT EYES, NOT FINGERS');
 board('EASTERN WETLANDS',0,8.2,-11.0,0,0.95,setA,'CONDYLURA CRISTATA')}
// SET B x+40 tunnel cutaway + star model ECU + worm
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{wetland(setB,'mud');
 tunnelWall(setB,0,-8.6,0);
 starModel(setB,3.6,-3.9,-0.35);
 mound(setB,-2.2,-3.8,1.15);
 mole(setB,-2.2,-3.8,1.15,-1.0,'bank',0.4);
 worm(setB,-0.4,0.16,-2.6,1.0,0.3);
 board('25,000 EIMER ORGANS',-6.9,5.5,-4.2,0.18,0.85,setB,'TOUCH DOMES');
 board('RAY 11 = FOCUS',6.9,5.5,-4.2,-0.18,0.88,setB,'LIKE CENTRE VISION');
 board('120 MILLISECONDS?!',0,8.2,-11.0,0,0.92,setB,'FASTEST-EATING MAMMAL')}
// SET C x+80 pond swim + bubbles underwater scent
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{wetland(setC,'pond');
 mole(setC,1.3,-4.4,1.25,-1.1,'swim',0.28);
 bubbleTrail(setC,0.1,0.7,-3.2);
 mole(setC,-4.6,-6.4,0.8,1.2,'swim',0.3);
 worm(setC,3.4,0.42,-3.0,0.8,-0.4);
 cattail(setC,-6.4,-3.2,1.0);cattail(setC,6.8,-3.6,1.05);
 board('SMELLS UNDERWATER?!',-6.9,5.9,-4.2,0.18,0.85,setC,'BUBBLES OUT, BUBBLES IN');
 board('STRONG SWIMMER',6.9,5.5,-4.2,-0.18,0.9,setC,'FOREPAWS PADDLE');
 board('CATANIA FILMED IT',0,8.4,-11.0,0,0.95,setC,'NATURE, 2006')}
// SET D x+120 marsh conservation wide
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{wetland(setD,'bank');
 mound(setD,-1.8,-4.0,1.2);
 mole(setD,-1.8,-4.0,1.2,-1.05,'bank',0.42);
 starModel(setD,4.2,-4.4,0.3);
 worm(setD,0.6,0.16,-2.7,0.9,0.6);
 board('IUCN LEAST CONCERN',6.9,5.7,-4.2,-0.15,0.85,setD,'WIDE RANGE, STABLE');
 board('DRAINED MARSH = NO HOME',-6.9,6.1,-4.2,0.15,0.8,setD,'PROTECT WET GROUND');
 board('LOOK, DO NOT GRAB',0,8.4,-11.0,0,0.92,setD,'MUD + WATER + QUIET')}

// panel star-nosed-mole digenggam Nora
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Finn (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,-0.36);P.y=1.08;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().addScaledVector(sd,0.25).addScaledVector(f,0.05).add(V(0,-0.06,0)),dirW(c,-1,-0.3,0.4));
 arm(c,'Left',P.clone().addScaledVector(sd,-0.16).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().addScaledVector(f,0.08).add(V(0,0.2,0)),dirW(c,1,-0.4,0.3))}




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
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["NOSE DOES THE SEEING?!", 285, 64, "#ffe36b"], ["NOT EYES!", 285, 84, "#ffffff"], ["BECAUSE: 22 TOUCH RAYS", 285, 62, "#7ff2e2"], ["SMELLS UNDERWATER?!", 285, 64, "#ffe36b"], ["22 TINY FINGERS?", 285, 68, "#ffffff"], ["NOT FINGERS - RAYS", 285, 64, "#ff9a5a"], ["EASTERN WETLANDS", 285, 68, "#ffe36b"], ["NEARLY BLIND + LOST?", 285, 62, "#ffffff"], ["LOST? NEVER!", 285, 80, "#7ff2e2"], ["25,000 EIMER ORGANS", 285, 62, "#ffe36b"], ["ONE TINY NOSE?!", 285, 72, "#ffffff"], ["100,000+ TOUCH NERVES", 285, 58, "#7ff2e2"], ["BRAIN MAPS THE STAR", 285, 62, "#ffe36b"], ["EYES MADE OF TOUCH?", 285, 62, "#ffffff"], ["TAP, FOCUS, DECIDE", 285, 68, "#ff9a5a"], ["120 MILLISECONDS!", 285, 68, "#ff9a7a"], ["FASTER THAN A BLINK?!", 285, 62, "#ffffff"], ["AVERAGE: ABOUT 230", 285, 64, "#ff9a5a"], ["TINY PREY, WORTH IT", 285, 64, "#7ff2e2"], ["SLOW = STARVE?", 285, 76, "#ffffff"], ["RECORD-SPEED MEALS", 285, 68, "#ffe36b"], ["TUNNELS OPEN UNDERWATER", 285, 54, "#7ff2e2"], ["IT SWIMS TOO?!", 285, 76, "#ffffff"], ["FOREPAWS PADDLE", 285, 68, "#ffe36b"], ["BUBBLES ON SCENT TRAILS", 285, 56, "#ff9a7a"], ["SNIFFS ITS OWN BUBBLES?", 285, 58, "#ffffff"], ["ODORS RIDE BUBBLES IN", 285, 60, "#ff9a5a"], ["WORMS + LARVAE MENU", 285, 62, "#ffe36b"], ["GIANT MONSTER MEALS?", 285, 62, "#ffffff"], ["NO MONSTER - GENTLE!", 285, 64, "#7ff2e2"], ["IUCN LEAST CONCERN", 285, 64, "#ffe36b"], ["UNLESS MARSH VANISHES?", 285, 58, "#ffffff"], ["PROTECT WET GROUND", 285, 68, "#7ff2e2"], ["LOOK, DO NOT GRAB", 285, 68, "#7ff2e2"], ["BARELY NEEDS EYES", 285, 68, "#ffffff"], ["STAR-NOSED MOLE", 285, 72, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "snap", "ots", "crane", "hero", "snap", "dolly", "ots", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
// ===== ANTI-MONOTON VARIASI (Kondo 14 Des 2026 03:41 WIB) — SHOT-PLAN-TEMPLATE.md =====
// Lokasi: anchor OFFS + excursion insert sub-lokasi lain tiap shot ke-3 (set sama <=2 berurutan, 4 sub-lokasi tersebar).
// Staging 6 berputar + mirror, aksi fisik 8 berputar (walk/run/sneak/agree/headShake/sad + point/wave/hold), insert hewan/benda, kamera TYPES tanpa label sama berurutan + mirror x.
const STAGE=[[-0.95,0.45,1.1,-0.35,0.1,-0.16],[1.05,0.3,-1.15,-0.5,-0.12,0.18],[-1.45,-0.4,1.3,-0.9,0.45,-0.4],[-1.25,0.55,1.4,-0.9,0.15,-0.1],[-1.55,-0.9,1.25,0.55,0.1,-0.15],[-0.7,-1.1,0.85,-1.4,0.35,-0.35]];
const AKSI=['point-hewan','wave-kaget','geleng-setuju','jalan-masuk','lari-masuk','sneak-hewan','berdua-point','setuju-kalah'];
const VARIASI=[];
for(let li=0;li<36;li++){const anchor=OFFS[li],type=TYPES[li];
 const excursion=li%3===2&&li!==35;
 const off=excursion?(anchor+40*(1+((li/3|0)%3)))%160:anchor;
 const st=li%6,ak=li%8,mx=li%2?-1:1;
 const fokus=li===0?'karakter+hewan-hook':excursion?'hewan/benda-insert':(type==='crane'?'lingkungan-wide':(type==='ots'||type==='snap')?'benda/hewan':'karakter');
 VARIASI.push({shot:li+1,lokasi:off,sudut:excursion?'ECU-insert':type,staging:st,aksi:AKSI[ak],fokus});
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li),eu=eio(u);
  const s=STAGE[st];let x1=off+mx*s[0],z1=s[1],x2=off+mx*s[2],z2=s[3];
  if(ak===3)x1+=(1-eu)*-2.6*mx;
  if(ak===4)x2+=(1-eio(Math.min(1,u*1.8)))*2.8*mx;
  if(ak===5)z1-=eu*1.1;
  duo(x1,z1,x2,z2,mx*s[4],mx*s[5]);
  idle(maya,t);idle(finn,t);
  if(ak===3)SR.clipAt(maya,'walk',t*1.5);
  if(ak===4&&u<0.55)SR.clipAt(finn,'run',t*1.8);
  if(ak===5)SR.clipAt(maya,'sneak_pose',0.4+eu*0.8);
  if(ak===2){SR.clipAt(finn,'headShake',t);SR.clipAt(maya,'agree',t)}
  if(ak===7){SR.clipAt(maya,'agree',t);SR.clipAt(finn,'sad_pose',0.5)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}
  else if(ak===1){wave(maya,t);pointAt(finn,V(off-mx*0.4,2.2,-4.5))}
  else if(ak===6){pointAt(maya,V(off+mx*0.4,2.4,-4.5));pointAt(finn,V(off-mx*1.2,1.6,-4.2),'Left')}
  else if(ak===0||ak===5)pointAt(maya,V(off-mx*2.6,1.3,-4.2));
  else pointAt(maya,V(off+mx*0.4,2.2,-4.5));
  if(ak!==1&&li!==35)holdPanel(maya);
  if(li!==35&&ak!==6)holdMagnifier(finn);
  if(off===120||off===80||li%4===1){place(guide,off+(li%8<4?-3.4:3.4),0.25,li%8<4?0.45:-0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.18,2.15,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(0.6,1.0,-1.2));panel.visible=false;camHero(t,li,V(0.0,1.15,6.0),V(0.05,1.22,5.4),V(0.4,1.45,-2.7),V(0.45,1.5,-2.9))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-3.8,1.85,2.6),V(off-3.5,1.75,2.1),V(off-2.0,0.9,-3.9),V(off-1.95,0.95,-4.0))}
  else if(excursion)camSnap(t,li,V(off-mx*0.6,1.9,3.4),V(off-mx*0.9,1.7,2.6),V(off-mx*2.2,1.3,-3.6),V(off-mx*2.3,1.25,-3.8));
  else if(type==='hero')camHero(t,li,V(off-mx*0.1,0.95,4.7),V(off-mx*0.12,1.08,4.15),V(off+mx*0.1,1.95,-2),V(off+mx*0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+mx*2.1,1.6,2.9),V(off+mx*1.85,1.55,2.25),V(off-mx*0.5,1.5,-2.2),V(off-mx*0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+mx*1.0,2.5,5.8),V(off+mx*0.7,2.35,4.4),V(off+mx*0.3,2.7,-3.2),V(off+mx*0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+mx*0.5,4.2,8.2),V(off+mx*0.1,2.7,6.1),V(off+mx*0.3,1.65,-3.2),V(off+mx*0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-mx*2.7,1.6,4.1),V(off+mx*2.1,1.6,3.9),V(off-mx*1.1,1.5,-1.4),V(off+mx*0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+mx*1.9,1.45,2.9),V(off+mx*2.5,1.6,4.4),V(off,1.4,-1.6),V(off-mx*0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
window.__variasi=VARIASI;
for(let i=1;i<VARIASI.length;i++){const a=VARIASI[i-1],b=VARIASI[i];const sama=(a.lokasi===b.lokasi)+(a.sudut===b.sudut)+(a.aksi===b.aksi)+(a.fokus===b.fokus);if(sama>1)console.warn('ANTI-MONOTON baris mirip',i,i+1,sama)}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["nose", "seeing", "eyes", "because", "twenty-two", "touch", "rays", "underwater", "bubbles", "fingers", "nostrils", "condylura", "cristata", "wetlands", "blind", "never", "eimer", "organs", "thousand", "sensors", "exactly", "nerves", "brain", "star", "eleventh", "focus", "vision", "taps", "decides", "milliseconds", "blink", "average", "worms", "larvae", "starve", "record", "tunnels", "swims", "paddle", "catania", "sniffs", "odor", "earthworms", "leeches", "crustaceans", "monster", "gentle", "iucn", "concern", "marsh", "protect", "quiet", "wow", "subscribe", "share"]);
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
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.66/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.28)/0.24);
 const w=(li===0?0:1)*eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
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
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.13;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){const k=(Math.sin(t*0.9+lp.ph)+1)/2;lp.g.position.x=lp.x+(k-0.5)*2.2;lp.g.position.y=lp.y+Math.sin(k*Math.PI)*0.6;lp.g.rotation.z=(k-0.5)*-0.4}
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.22;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.2+hp.ph))*0.035;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
 for(const lf of snowflakes){lf.m.position.y=lf.y-((t*0.32+lf.ph)%2.6);lf.m.position.x=lf.x+Math.sin(t*1.3+lf.ph)*0.35}
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
