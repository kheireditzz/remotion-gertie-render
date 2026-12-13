// Video 247 Dugong — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, dugong abu fusiform moncong menekuk fluke bercabang padang lamun ref iNaturalist grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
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
const SPEAKER=["mara", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#4a6a4e');
scene.fog=new THREE.Fog('#9ab89a',45,150);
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
// inga=pahlawan engineer oranye hi-vis+cap, theo=peragu kapten navy+beret
const mara=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const theo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[mara,theo,...crowd];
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
let seed=247;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a6e');gr.addColorStop(0.55,'#8ab89a');gr.addColorStop(1,'#f0c890');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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










// ===== Video 247 sets ref ref-photos/dugong.jpg: badan abu-coklat fusiform, kepala tumpul moncong menekuk ke bawah, flipper dayung, TANPA sirip dorsal, fluke bercabang segitiga =====
const texSkin=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a6a5e';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#8a7a6c','#6a5a4e','#96887a','#5e5046'][i%4];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*14,3+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,2);
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c8b088';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.fillStyle=['#dcc49c','#b89c72','#e8d4ae','#a88c64'][i%4];g.globalAlpha=0.6;
  g.fillRect(rnd()*w,rnd()*h,3,3)}g.globalAlpha=1},8,8);
const texSea=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1e6a7a';g.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){g.fillStyle=['#2a8494','#16505e','#7ac4c4','#cfeadd'][i%4];g.globalAlpha=i%4>=2?0.45:0.5;
  g.fillRect(rnd()*w,rnd()*h,i%4>=2?5:22,2)}g.globalAlpha=1},7,7);
const texTusk=canvasTex(512,384,(g,w,h)=>{g.fillStyle='#eaf4ee';g.fillRect(0,0,w,h);
 g.strokeStyle='#14606e';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
 g.fillStyle='#7a6a5e';g.beginPath();g.ellipse(220,215,160,62,0,0,7);g.fill();
 g.beginPath();g.ellipse(385,190,55,48,0,0,7);g.fill();
 g.beginPath();g.moveTo(70,215);g.lineTo(8,160);g.lineTo(28,215);g.lineTo(8,272);g.closePath();g.fill();
 g.fillStyle='#5e5046';g.beginPath();g.ellipse(300,282,52,20,0.5,0,7);g.fill();
 g.fillStyle='#144a6a';g.font='50px Anton, sans-serif';g.textAlign='center';g.fillText('FORKED FLUKE = DUGONG',256,56);
 g.fillStyle='#3a2e26';g.font='38px Anton, sans-serif';g.fillText('ROUND PADDLE = MANATEE',256,352)});
const MM={skin:mat('#ffffff',0.82,0,texSkin),skin2:mat('#6a5a4e',0.88),belly:mat('#a89888',0.9),calf:mat('#8a7c6e',0.85),
 snout:mat('#6e5e50',0.8),disc:mat('#8a7664',0.75),black:mat('#14100c',0.35),ivory:mat('#e8e0cc',0.45),
 sand:mat('#ffffff',0.98,0,texSand),sea:mat('#ffffff',0.16,0.05,texSea),deep:mat('#144a5e',0.2,0.05),
 foam:mat('#f4fbf4',0.7),grass:mat('#2e7a3e',0.95),grass2:mat('#4a9a4e',0.95),grass3:mat('#7ab058',0.95),
 wood:mat('#5a3a22',0.92),wood2:mat('#7a4c28',0.9),leaf:mat('#2e6a34',0.95),leaf2:mat('#4a8a44',0.95),leaf3:mat('#1e4e28',0.95),
 rock:mat('#8a7a68',0.95),hill:mat('#3e6a4a',0.98),hill2:mat('#2e5238',0.98),
 white:mat('#f8f2e4',0.65),grey:mat('#8a9094',0.8),gold:mat('#c9a227',0.35,0.7),steel:mat('#4a5258',0.4,0.75),
 dark:mat('#241a14',0.9),red:mat('#c83a2e',0.6),orange:mat('#e86a10',0.6),yellow:mat('#f2cf2c',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 mist:new THREE.MeshStandardMaterial({color:'#eaf6f2',transparent:true,opacity:0.05,roughness:1,emissive:'#a8d4c8',emissiveIntensity:0.3}),
 lantern:new THREE.MeshStandardMaterial({color:'#ffd98a',roughness:0.4,emissive:'#ff9a20',emissiveIntensity:1.2})};
const bobLeaves=[],beetles=[],ripples=[],heatBalls=[];
// dugong: badan fusiform horizontal, kepala tumpul, moncong menekuk + disc berbulu kasar, mata kecil, nostril di atas, flipper dayung, fluke bercabang dua lobus segitiga, tanpa sirip dorsal
function dugong(parent,x,y,z,s=1,ry=0,calf=false){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const coat=calf?MM.calf:MM.skin;
 const body=sph(0.62,coat,0,0.62,0,g);body.scale.set(0.78,0.74,1.85);
 const hips=sph(0.52,coat,0,0.64,-0.82,g);hips.scale.set(0.72,0.66,1.1);
 const belly=sph(0.5,MM.belly,0,0.44,0.1,g);belly.scale.set(0.62,0.5,1.6);
 for(let i=0;i<8;i++){const sc=sph(0.09+rnd()*0.08,MM.skin2,(rnd()-0.5)*0.55,0.98,-0.9+i*0.26,g);sc.scale.set(1.2,0.35,1.4);sc.castShadow=false}
 const head=sph(0.4,coat,0,0.72,1.28,g);head.scale.set(0.78,0.82,1.0);
 const snout=sph(0.3,MM.snout,0,0.5,1.62,g);snout.scale.set(0.85,0.78,0.9);snout.rotation.x=0.5;
 const disc=cyl(0.21,0.24,0.14,MM.disc,0,0.32,1.78,g,16);disc.rotation.x=0.9;
 for(let i=0;i<14;i++){const a=i/14*6.28,br=cyl(0.004,0.01,0.13,MM.ivory,Math.cos(a)*0.17,0.26,1.86+Math.sin(a)*0.1,g,4);
  br.rotation.x=1.1;br.castShadow=false}
 for(const sd of[-1,1]){const eye=sph(0.045,MM.black,sd*0.26,0.82,1.5,g);eye.castShadow=false;
  const nostril=sph(0.035,MM.black,sd*0.09,1.02,1.58,g);nostril.scale.set(1,0.5,1.6);nostril.castShadow=false;
  const ear=sph(0.05,MM.dark,sd*0.3,0.78,1.18,g);ear.scale.set(0.3,0.7,0.7);ear.castShadow=false;
  const fl=sph(0.34,coat,sd*0.58,0.42,0.72,g);fl.scale.set(0.32,0.85,1.25);fl.rotation.z=sd*0.55;fl.rotation.x=0.35}
 // peduncle + fluke bercabang (dua lobus segitiga, takik tengah) — pembeda dari manatee
 const ped=cyl(0.16,0.3,0.85,coat,0,0.66,-1.62,g,12);ped.rotation.x=Math.PI/2.05;
 for(const sd of[-1,1]){const lobe=sph(0.42,coat,sd*0.48,0.7,-2.18,g);lobe.scale.set(1.25,0.16,0.62);lobe.rotation.y=sd*-0.42}
 const sh=mesh(new THREE.CircleGeometry(1.0,28),new THREE.MeshBasicMaterial({color:'#0e3a42',transparent:true,opacity:0.36,depthWrite:false}),0,-0.52,-0.3,g);
 sh.rotation.x=-Math.PI/2;sh.scale.set(0.9,2.4,1);sh.castShadow=false;
 bobLeaves.push({g,y,ph:rnd()*6.28});return g}
// manatee pembanding: ekor dayung bulat tunggal, moncong kurang menekuk
function manatee(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.62,MM.skin2,0,0.62,0,g);body.scale.set(0.82,0.78,1.8);
 const head=sph(0.38,MM.skin2,0,0.7,1.3,g);head.scale.set(0.8,0.85,0.95);
 const snout=sph(0.27,MM.snout,0,0.58,1.66,g);snout.scale.set(0.9,0.75,0.85);
 for(const sd of[-1,1]){const eye=sph(0.04,MM.black,sd*0.25,0.82,1.52,g);eye.castShadow=false;
  const fl=sph(0.32,MM.skin2,sd*0.58,0.42,0.7,g);fl.scale.set(0.3,0.8,1.2);fl.rotation.z=sd*0.5}
 const paddle=sph(0.55,MM.skin2,0,0.66,-1.95,g);paddle.scale.set(1.05,0.16,0.95);
 bobLeaves.push({g,y,ph:rnd()*6.28});return g}
function seagrassTuft(parent,x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<13;i++){const a=(i/13)*6.28,b=cyl(0.012,0.035,0.85+rnd()*0.6,i%3?MM.grass:MM.grass2,Math.cos(a)*0.18,0.42,Math.sin(a)*0.18,g,5);
  b.rotation.z=Math.cos(a)*0.55;b.rotation.x=-Math.sin(a)*0.55}return g}
function mangrove(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<6;i++){const a=i/6*6.28,root=cyl(0.035,0.06,1.5,MM.wood,Math.cos(a)*0.55,0.55,Math.sin(a)*0.55,g,7);
  root.rotation.z=Math.cos(a)*0.65;root.rotation.x=-Math.sin(a)*0.65}
 cyl(0.16,0.3,2.6,MM.wood,0,2.2,0,g,9);
 for(let q=0;q<6;q++){const c1=sph(0.75+rnd()*0.5,q%2?MM.leaf:MM.leaf2,(rnd()-0.5)*1.8,3.7+q*0.36,(rnd()-0.5)*1.4,g);c1.scale.y=0.82}
 return g}
function palmTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.13,0.25,4.4,MM.wood,0,2.2,0,g,9);trunk.rotation.z=0.08;
 for(let i=0;i<9;i++){const a=i/9*6.28,fr=cyl(0.02,0.07,2.3,i%2?MM.leaf2:MM.grass3,Math.cos(a)*0.95,4.75,Math.sin(a)*0.95,g,6);
  fr.rotation.z=Math.cos(a)*1.15;fr.rotation.x=-Math.sin(a)*1.15;fr.scale.z=0.35}
 for(let i=0;i<5;i++){sph(0.16,MM.wood2,(rnd()-0.5)*0.6,4.25,(rnd()-0.5)*0.6,g)}
 return g}
function boat(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0.25,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const hull=box(1.5,0.55,3.6,MM.white,0,0.35,0,g);hull.scale.x=1;
 const bow=cyl(0.02,0.72,1.1,MM.white,0,0.35,2.25,g,4);bow.rotation.x=Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.y=1;
 box(1.56,0.16,3.7,MM.red,0,0.66,0,g);box(1.1,0.75,1.3,MM.white,0,1.05,-0.5,g);
 box(0.95,0.45,0.06,MM.glass,0,1.12,0.18,g);cyl(0.045,0.045,2.0,MM.wood,0,1.7,0.9,g,8);
 const motor=box(0.42,0.62,0.34,MM.dark,0,0.55,-2.0,g);
 return g}
function shore(parent){box(42,0.3,9,MM.sand,0,-0.16,2.2,parent);
 const sea=box(42,0.14,20,MM.sea,0,-0.08,-11,parent);sea.castShadow=false;
 const foam=box(42,0.05,0.7,MM.foam,0,0.03,-2.1,parent);foam.castShadow=false;
 for(let i=0;i<6;i++){const hill=sph(4.5+rnd()*2.5,i%2?MM.hill:MM.hill2,-16+i*6.4,0.2,-19-(i%2)*2.5,parent);hill.scale.y=0.4}
 mangrove(parent,-11,-3.5,1.15);mangrove(parent,11.5,-4,1.05);palmTree(parent,-13,0.5,0.9);palmTree(parent,13,0,0.95);
 for(let i=0;i<54;i++)seagrassTuft(parent,-13+rnd()*26,-2.8-rnd()*10,0.6+rnd()*0.7,-0.05);
 for(let i=0;i<14;i++){const r=sph(0.2+rnd()*0.42,i%2?MM.rock:MM.grey,-12+rnd()*24,0.1,-0.5-rnd()*6,parent);r.scale.y=0.6}
 for(let i=0;i<9;i++){const f=sph(0.14,MM.yellow,-8+rnd()*16,0.35,-4-rnd()*6,parent);f.scale.set(0.45,0.8,1.5);f.castShadow=false;
  beetles.push({g:f,x:f.position.x,y:0.35,z:f.position.z,ph:rnd()*6.28})}
 for(let i=0;i<5;i++){const hb=sph(0.4+rnd()*0.4,MM.mist,-9+rnd()*18,2.6+rnd()*2,-9-rnd()*4,parent);hb.castShadow=false;heatBalls.push({hb,x:hb.position.x,y:hb.position.y,ph:rnd()*6.28})}}
function trail(parent,x,z,ry=0){const t=box(1.1,0.05,6.5,MM.sand,x,0.02,z,parent);t.rotation.y=ry;t.castShadow=false;return t}
// SET A x0 pantai + dugong hero besar di air dangkal
const setA=new THREE.Group();scene.add(setA);
{shore(setA);
 dugong(setA,-3.4,0.55,-4.2,1.65,0.95);dugong(setA,4.6,0.45,-7.6,1.0,-0.55);
 dugong(setA,-7.0,0.4,-9.0,0.85,0.6);dugong(setA,7.0,0.4,-9.8,0.8,-0.6);
 manatee(setA,6.4,0.42,-5.2,0.82,-0.85);
 for(let r=0;r<3;r++){const ring=mesh(new THREE.TorusGeometry(0.6+r*0.42,0.04,8,36),
  new THREE.MeshBasicMaterial({color:'#eafcf2',transparent:true,opacity:0.42,depthWrite:false}),-1.6,1.7,-3.6,setA);
  ring.rotation.x=Math.PI/2.4;ring.castShadow=false;ripples.push({rip:ring,ph:r*0.9})}
 board('MERMAID LEGEND?',-7.1,3.9,-4,0.2,0.95,setA,'POSSIBLE, NEVER PROVEN');board('FORKED FLUKE',7.2,3.9,-4,-0.2,0.95,setA,'NOT A MANATEE');
 board('SEA COW GRAZER',0,6.5,-11,0,1.05,setA,'DOWN-TURNED SNOUT')}
// SET B x+40 padang lamun + jejak makan
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{shore(setB);trail(setB,-2.6,-6.5,0.35);trail(setB,3.2,-8.5,-0.3);
 dugong(setB,-3.0,0.5,-5.0,1.5,0.72);dugong(setB,5.2,0.45,-8.4,0.95,-0.55);dugong(setB,-7.2,0.4,-9.4,0.82,0.6);
 for(let r=0;r<3;r++){const ring=mesh(new THREE.TorusGeometry(0.7+r*0.5,0.04,8,36),
  new THREE.MeshBasicMaterial({color:'#ffe36b',transparent:true,opacity:0.45,depthWrite:false}),-0.8,1.4,-4.2,setB);
  ring.rotation.x=Math.PI/2.4;ring.castShadow=false;ripples.push({rip:ring,ph:r*1.1})}
 board('SEAGRASS, ROOTS AND ALL',-7.0,3.9,-4,0.18,0.92,setB,'BRISTLED LIPS UPROOT');board('FEEDING TRAILS',7.0,3.9,-4,-0.18,0.92,setB,'MOWED MEADOW PATHS');
 board('STRICTLY MARINE HERBIVORE',0,6.5,-11,0,1.0,setB,'SURFACE TO BREATHE')}
// SET C x+80 induk + anak menyusu
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{shore(setC);
 dugong(setC,-3.2,0.55,-4.8,1.55,0.72);dugong(setC,-1.15,1.25,-4.15,0.62,0.72,true);
 dugong(setC,4.4,0.45,-7.4,1.0,-0.55);dugong(setC,-7.2,0.4,-9.2,0.85,0.62);dugong(setC,7.0,0.4,-9.8,0.8,-0.6);
 board('CALF NURSES BY FLIPPER',-6.9,3.9,-4,0.18,0.92,setC,'ONE CALF, SLOW YEARS');board('VULNERABLE GLOBALLY',7.0,3.9,-4,-0.18,0.92,setC,'FAR WORSE IN PLACES');
 board('FUNCTIONALLY EXTINCT: CHINA 2022',0,6.5,-11,0,1.0,setC,'LOCAL LOSS IS FAST')}
// SET D x+120 ancaman + kawasan terlindungi
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{shore(setD);boat(setD,7.4,-7.2,1.0,-0.5);
 for(let i=0;i<7;i++){cyl(0.045,0.055,1.6,MM.wood,-8.5+i*1.7,0.6,-9.6,setD,8)}
 const net=box(10.4,1.05,0.05,new THREE.MeshStandardMaterial({color:'#cfe0d8',transparent:true,opacity:0.32,roughness:0.9,side:THREE.DoubleSide}),-3.4,0.62,-9.6,setD);net.castShadow=false;
 const post=box(3.0,2.1,2.3,MM.wood2,8.0,1.05,-1.2,setD);const roof=box(3.6,0.18,2.9,MM.red,8.0,2.32,-1.2,setD);roof.rotation.z=0.08;
 box(0.85,1.5,0.08,MM.dark,7.5,0.8,0.0,setD);box(0.8,0.7,0.08,MM.glass,8.6,1.4,0.0,setD);
 dugong(setD,-3.5,0.55,-4.4,1.55,0.74);dugong(setD,-6.8,0.42,-7.4,0.9,0.6);dugong(setD,3.6,0.45,-7.6,0.92,-0.5);
 board('NETS + BOATS + LOST GRASS',-7.0,3.9,-4,0.18,0.92,setD,'THREE THREATS');board('RESPECT LOCAL KNOWLEDGE',7.0,3.9,-4,-0.18,0.92,setD,'SLOW BOATS, SAVE GRASS');
 board('NEVER TOUCH OR FEED',0,6.5,-11,0,1.0,setD,'WATCH QUIETLY')}

// panel bulu digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texTusk,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.62);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.34);P.y=1.22;
 magnifier.scale.setScalar(0.72);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15);
 arm(c,'Right',P.clone().add(V(0,-0.34,0)),dirW(c,-1,-0.3,0.4))}
// tongkat penunjuk peneliti ketiga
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;panel.visible=false;magnifier.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[ ["MERMAID LEGEND?!", 285, 64, "#ffe36b"], ["GREY POTATO?!", 285, 68, "#ffffff"], ["BECAUSE: SAILORS GLIMPSED", 285, 56, "#7ff2e2"], ["POSSIBLE, NEVER PROVEN", 285, 56, "#ffe36b"], ["IS IT A MANATEE?", 285, 62, "#ffffff"], ["CHECK THE TAIL!", 285, 70, "#7ff2e2"], ["FORKED FLUKES", 285, 76, "#ffe36b"], ["ROUND PADDLE TAIL", 285, 64, "#ffffff"], ["TAIL GIVES IT AWAY", 285, 62, "#7ff2e2"], ["DOWN-TURNED SNOUT", 285, 64, "#ffe36b"], ["UNDERWATER COW?", 285, 68, "#ffffff"], ["SEAGRASS + ROOTS", 285, 68, "#7ff2e2"], ["BRISTLED LIPS UPROOT", 285, 58, "#ffe36b"], ["MOWED TRAILS?", 285, 70, "#ffffff"], ["FEEDING TRAILS", 285, 70, "#7ff2e2"], ["MARINE HERBIVORE", 285, 66, "#ffe36b"], ["ONLY PLANTS?!", 285, 70, "#ffffff"], ["ALMOST ENTIRELY SEAGRASS", 285, 54, "#7ff2e2"], ["SURFACE TO BREATHE", 285, 62, "#ffe36b"], ["MILK UNDERWATER?!", 285, 64, "#ffffff"], ["NURSES BY FLIPPER", 285, 64, "#7ff2e2"], ["13+ MONTHS, ONE CALF", 285, 60, "#ffe36b"], ["ANOTHER BABY QUICKLY?", 285, 58, "#ffffff"], ["YEARS BETWEEN CALVES", 285, 60, "#7ff2e2"], ["RECOVERY IS SLOW", 285, 66, "#ffe36b"], ["DOING FINE?!", 285, 76, "#ffffff"], ["VULNERABLE GLOBALLY", 285, 60, "#7ff2e2"], ["CHINA: FUNCTIONALLY EXTINCT", 285, 50, "#ffe36b"], ["GONE THERE?!", 285, 76, "#ffffff"], ["LOCAL LOSS IS FAST", 285, 62, "#7ff2e2"], ["NETS, BOATS, LOST GRASS", 300, 56, "#ffe36b"], ["PROTECT THE GRASS", 300, 64, "#ffffff"], ["RESPECT LOCAL KNOWLEDGE", 300, 54, "#7ff2e2"], ["NEVER TOUCH OR FEED", 300, 60, "#ffe36b"], ["WATCH QUIETLY", 300, 72, "#ffffff"], ["REAL SEA COW!", 300, 76, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "hero", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "hero", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(mara,t);idle(theo,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}else{pointAt(mara,V(off+0.4,2.2,-4.5));}
  holdPanel(mara);if(li!==35)holdMagnifier(theo);
  if(li===30||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["sea", "cow", "mermaid", "legends", "grey", "because", "sailors", "dugongs", "possible", "never", "proven", "manatee", "cousin", "tail", "whale-like", "forked", "flukes", "paddle", "downturned", "snout", "grazing", "seagrass", "roots", "seabed", "bristled", "lips", "uproot", "trails", "meadow", "strictly", "marine", "herbivorous", "mammals", "plants", "warm", "shallows", "surface", "breathe", "babies", "milk", "calves", "nurse", "flipper", "thirteen-plus", "months", "years", "slow", "breeding", "recovery", "vulnerable", "globally", "china", "functionally", "extinct", "2022", "local", "loss", "nets", "boats", "vanishing", "threaten", "protecting", "grass", "protect", "respect", "knowledge", "touch", "feed", "wild", "dugong", "quietly", "graze", "subscribe", "share"]);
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
const CHARMAP={mara,theo};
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
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of bobLeaves)b.g.position.y=b.y+Math.sin(t*1.25+b.ph)*0.045;
 for(const b of beetles){b.g.position.x=b.x+Math.sin(t*1.7+b.ph)*0.34;b.g.position.y=b.y+Math.sin(t*6.5+b.ph)*0.09;b.g.position.z=b.z+Math.cos(t*1.35+b.ph)*0.22;b.g.rotation.y=Math.sin(t*1.7+b.ph)*0.65;b.g.rotation.z=Math.sin(t*6.5+b.ph)*0.08}
 for(const r of ripples){const k=1+0.05*Math.sin(t*1.6+r.ph);r.rip.scale.set(k,k,1);r.rip.material.opacity=0.26+0.14*Math.sin(t*1.6+r.ph)}
 for(const h of heatBalls){const u=((t*0.22+h.ph)%1);h.hb.position.y=h.y+u*1.5;h.hb.position.x=h.x+Math.sin(t*2.4+h.ph)*0.16;const sc=0.75+u*0.9;h.hb.scale.set(sc,sc*1.25,sc);h.hb.material.opacity=0.06}

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
