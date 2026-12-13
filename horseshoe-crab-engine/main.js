// Video 214 Horseshoe Crab Blue Blood — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["mara", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara", "narr", "bram", "mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fc8dc');
scene.fog=new THREE.Fog('#c4d8d2',45,150);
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
const mara=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const bram=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[mara,bram,...crowd];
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4e86b4');gr.addColorStop(0.55,'#a8c8d4');gr.addColorStop(1,'#e2c99a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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




// ===== Video 214 sets ref ref-photos/: prosoma kubah tapal kuda cokelat-zaitun, opisthosoma berengsel+duri marginal, telson spike, pantai pasir-kerikil+laut, lab LAL botol biru =====
const texShell=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7e7050';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#6e6042','#4c422c','#7e7050','#3e3626'][i%4];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*30,5+rnd()*16,rnd()*3,0,7);g.fill()}
 for(let i=0;i<500;i++){g.fillStyle='#8a7c5a';g.globalAlpha=0.35;g.fillRect(rnd()*w,rnd()*h,3,3)}g.globalAlpha=1},2,2);
const texSandWet=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c8ab7e';g.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){g.fillStyle=['#dbc096','#b29468','#e8d4aa','#9a7e56'][i%4];g.globalAlpha=0.8;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*7,2+rnd()*4,rnd()*3,0,7);g.fill()}g.globalAlpha=1},10,10);
const texBlue=canvasTex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7fd0f2');gr.addColorStop(0.45,'#1e7fc4');gr.addColorStop(1,'#0c4a8e');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){g.strokeStyle='#dff4ff';g.globalAlpha=0.5;g.lineWidth=3;g.beginPath();g.arc(rnd()*w,rnd()*h,4+rnd()*16,0,7);g.stroke()}
 g.globalAlpha=1},1,1);
const texTile=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b8c4c2';g.fillRect(0,0,w,h);
 g.strokeStyle='#8a9a98';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke();g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}
 for(let i=0;i<400;i++){g.fillStyle='#a4b4b2';g.globalAlpha=0.4;g.fillRect(rnd()*w,rnd()*h,14,8)}g.globalAlpha=1},8,8);
const MM={shell:mat('#ffffff',0.55,0.05,texShell),shell2:mat('#6b5c3e',0.6),shellDark:mat('#453a28',0.65),
 sand:mat('#ffffff',0.97,0,texSandWet),blue:mat('#ffffff',0.25,0.05,texBlue),blueSolid:mat('#1478c8',0.3),
 blueLight:mat('#6ec8f2',0.35),tile:mat('#ffffff',0.85,0,texTile),wall:mat('#9db8b4',0.92),wall2:mat('#7e9a96',0.92),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#5a646c',0.35,0.8),steel2:mat('#aeb8c0',0.28,0.85),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.5),orange:mat('#e86a10',0.55),
 dark:mat('#3a2a1c',0.9),cream:mat('#f0e2c8',0.8),gold:mat('#c9a227',0.35,0.7),
 sea:mat('#1e6e96',0.22,0.08),sea2:mat('#2e8ab4',0.25,0.08),foam:mat('#f4fbfc',0.9),
 grass:mat('#5e8a44',0.98),grass2:mat('#7aa656',0.98),rock:mat('#8a7c6a',0.98),shellPink:mat('#e8c4b4',0.8),
 glass:new THREE.MeshStandardMaterial({color:'#d8f0f8',transparent:true,opacity:0.32,roughness:0.08}),
 gel:new THREE.MeshStandardMaterial({color:'#2e9ae0',transparent:true,opacity:0.85,roughness:0.35})};
const crabs=[],foams=[],bubbles=[],gelTops=[];
function crab(parent,x,z,s=1,ry=0,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 // prosoma kubah tapal kuda (ref-1/3)
 const pro=sph(1,MM.shell,0,0.48,0.25,g);pro.scale.set(1.38,0.64,1.08);
 const rim=mesh(new THREE.TorusGeometry(1.06,0.09,10,40),MM.shell2,0,0.30,0.25,g);rim.rotation.x=Math.PI/2;rim.scale.set(1.28,1.0,0.55);
 const ridge=sph(0.5,MM.shell2,0,0.78,0.25,g);ridge.scale.set(0.42,0.30,1.65);
 for(const sd of[-1,1]){const eyeRidge=sph(0.34,MM.shell2,sd*0.78,0.72,0.42,g);eyeRidge.scale.set(0.55,0.32,1.25);eyeRidge.rotation.y=sd*0.35;
  const eye=sph(0.085,MM.black,sd*0.86,0.80,0.55,g);eye.scale.set(0.7,0.55,1.5)}
 const med=sph(0.07,MM.black,0,0.92,0.95,g);med.scale.y=0.6;
 // opisthosoma berengsel + duri marginal
 const opi=sph(0.82,MM.shell,0,0.34,-0.95,g);opi.scale.set(1.05,0.42,0.78);
 const hinge=mesh(new THREE.TorusGeometry(0.8,0.06,8,32),MM.shellDark,0,0.42,-0.48,g);hinge.rotation.x=Math.PI/2;hinge.scale.set(1.25,0.8,0.6);
 for(const sd of[-1,1])for(let i=0;i<6;i++){const sp=mesh(new THREE.ConeGeometry(0.07,0.42,8),MM.shellDark,sd*(0.88-i*0.045),0.34,-0.62-i*0.17,g);
  sp.rotation.z=sd*1.85;sp.rotation.y=-sd*0.35}
 // telson spike panjang ke belakang
 const tel=mesh(new THREE.ConeGeometry(0.13,3.1,10),MM.shellDark,0,0.34,-2.85,g);tel.rotation.x=-Math.PI/2+0.10;
 // kaki jalan di bawah tepi prosoma
 for(const sd of[-1,1])for(let i=0;i<5;i++){const leg=cyl(0.045,0.06,0.72,MM.shellDark,sd*(0.85-i*0.08),0.16,0.95-i*0.34,g,8);
  leg.rotation.z=sd*0.95;leg.rotation.x=(i-2)*0.22;
  const claw=mesh(new THREE.ConeGeometry(0.06,0.24,8),MM.shellDark,sd*(1.18-i*0.08),0.05,0.95-i*0.34,g);claw.rotation.z=sd*1.5}
 const shadow=mesh(new THREE.CircleGeometry(1.9,30),new THREE.MeshBasicMaterial({color:'#2e2416',transparent:true,opacity:0.32,depthWrite:false}),0,0.03,-0.5,g);
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.1,1.35,1);shadow.castShadow=false;
 crabs.push({g,y,ph:rnd()*6.28});return g}
function flaskBlue(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const body=cyl(0.42,0.46,1.05,MM.glass,0,0.53,0,g,24);body.castShadow=false;
 cyl(0.38,0.42,0.82,MM.blueSolid,0,0.44,0,g,24);
 cyl(0.16,0.30,0.42,MM.glass,0,1.24,0,g,20);
 cyl(0.17,0.17,0.16,MM.red,0,1.52,0,g,16);
 const label=box(0.52,0.4,0.03,MM.white,0,0.55,0.44,g);
 for(let i=0;i<7;i++){const b=sph(0.045+rnd()*0.05,MM.blueLight,(rnd()-0.5)*0.55,0.18+rnd()*0.6,(rnd()-0.5)*0.55,g);
  b.castShadow=false;bubbles.push({b,y:b.position.y,ph:rnd()*6.28})}
 return g}
function tubeRack(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 box(2.3,0.14,0.62,MM.wood,0,0.62,0,g);box(2.3,0.12,0.62,MM.wood2,0,0.06,0,g);
 for(const sx of[-1.05,1.05])box(0.12,0.68,0.62,MM.wood,sx,0.34,0,g);
 for(let i=0;i<6;i++){const tx=-0.92+i*0.37;
  const tube=cyl(0.105,0.105,1.05,MM.glass,tx,0.72,0,g,16);tube.castShadow=false;
  const gel=cyl(0.09,0.09,0.55,MM.gel,tx,0.48,0,g,14);gelTops.push({gel,y:0.48,ph:i});
  cyl(0.115,0.115,0.09,i%2?MM.red:MM.blueSolid,tx,1.29,0,g,14)}
 return g}
function microscope(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.85,0.14,1.15,MM.black,0,0.07,0,g);box(0.95,0.08,0.95,MM.steel,0,0.62,0.08,g);
 const armM=cyl(0.09,0.11,1.35,MM.black,0,0.85,-0.42,g,12);armM.rotation.x=0.28;
 const tube=cyl(0.15,0.17,1.25,MM.steel2,0,1.55,-0.02,g,18);tube.rotation.x=0.42;
 const eye=cyl(0.19,0.19,0.22,MM.black,0,2.08,-0.28,g,16);eye.rotation.x=0.42;
 for(let i=0;i<3;i++){const ob=mesh(new THREE.ConeGeometry(0.09,0.34,12),MM.gold,(i-1)*0.2,0.92,0.22,g);ob.rotation.x=Math.PI}
 cyl(0.16,0.16,0.1,MM.gold,0.3,0.35,-0.42,g,14).rotation.z=Math.PI/2;
 const slide=box(0.55,0.03,0.4,MM.blueLight,0,0.68,0.14,g);return g}
function vial(parent,x,y,z,s=1,col=null){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.17,0.17,0.52,MM.glass,0,0.26,0,g,16);cyl(0.14,0.14,0.36,col||MM.blueSolid,0,0.2,0,g,14);
 cyl(0.18,0.18,0.13,MM.steel2,0,0.58,0,g,16);box(0.24,0.24,0.02,MM.white,0,0.28,0.165,g);return g}
function grassTuft(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<13;i++){const b=cyl(0.012,0.03,0.8+rnd()*0.55,i%2?MM.grass:MM.grass2,(rnd()-0.5)*0.55,0.42,(rnd()-0.5)*0.4,g,6);
  b.rotation.z=(rnd()-0.5)*0.8;b.rotation.x=(rnd()-0.5)*0.5}return g}
function beach(parent){box(36,0.5,17,MM.sand,0,-0.25,-1.5,parent);
 const sea=box(38,0.32,11,MM.sea,0,-0.10,-12.5,parent);
 for(let i=0;i<5;i++){const f=box(30-i*2.5,0.07,0.34,MM.foam,(rnd()-0.5)*3,0.10,-7.6-i*1.15,parent);
  f.castShadow=false;foams.push({f,x:f.position.x,ph:rnd()*6.28})}
 for(let i=0;i<34;i++){const p=sph(0.09+rnd()*0.3,i%3?MM.rock:MM.shellPink,-14+rnd()*28,0.05,-6.8+rnd()*8.5,parent);p.scale.y=0.45}
 for(const[dx,dz,ds]of[[-12,-8.5,5.5],[12.5,-8.8,6],[-8,-9.5,4],[8.5,-9.8,4.4]]){
  const dune=sph(1,MM.sand,dx,-0.5,dz,parent);dune.scale.set(ds,ds*0.26,ds*0.4)}
 grassTuft(parent,-8.2,-4.6,1.3);grassTuft(parent,8.6,-4.9,1.45);grassTuft(parent,-11,-2.4,1.0);
 grassTuft(parent,11.2,-2.7,1.1);grassTuft(parent,-5.4,-7.2,1.15);grassTuft(parent,6.2,-7.4,1.25);
 crab(parent,-9.8,-6.4,0.55,0.7);crab(parent,10.4,-6.8,0.62,-0.6)}
function lab(parent){box(36,0.5,18,MM.tile,0,-0.25,-2,parent);
 box(36,11,0.6,MM.wall,0,5.5,-10.5,parent);box(36,1.6,0.65,MM.wall2,0,0.8,-10.45,parent);
 for(const wx of[-9.5,0,9.5]){box(5.6,4.6,0.18,MM.steel,wx,6.6,-10.15,parent);
  const win=box(5.1,4.1,0.1,mat('#cfe8f2',0.4),wx,6.6,-10.05,parent);win.castShadow=false;
  box(0.14,4.1,0.12,MM.steel,wx,6.6,-9.98,parent);box(5.1,0.14,0.12,MM.steel,wx,6.6,-9.98,parent)}
 // bench panjang + kabinet
 box(15,0.28,2.6,MM.cream,0,2.05,-6.6,parent);
 for(let i=0;i<5;i++){box(2.7,1.85,2.3,i%2?MM.wall2:MM.steel,-5.9+i*2.95,0.95,-6.6,parent);
  box(0.9,0.09,0.08,MM.black,-5.9+i*2.95,1.55,-5.4,parent)}
 // rak dinding vial/flask
 for(const sy of[4.15,5.15]){box(13,0.14,0.9,MM.wood,0,sy,-9.7,parent);
  for(let i=0;i<9;i++){if((i+ (sy>5?1:0))%3===0)flaskBlue(parent,-5.6+i*1.4,sy+0.07,-9.7,0.42);
   else vial(parent,-5.6+i*1.4,sy+0.07,-9.7,0.85,i%2?MM.blueSolid:MM.cream)}}
}
// SET A x0 pantai hero
const setA=new THREE.Group();scene.add(setA);
{beach(setA);crab(setA,1.7,-3.4,1.7,-0.62);
 box(1.5,0.9,1.5,MM.wood,-3.5,0.45,-3.1,setA);flaskBlue(setA,-3.5,0.9,-3.1,1.15);
 vial(setA,2.55,0,-2.2,1.15);vial(setA,-3.1,0,-2.4,1.0,MM.cream);
 board('BLUE BLOOD',-6.9,3.9,-4.0,0.2,0.95,setA,'MEDICINE BORROWS IT');board('NOT A TRUE CRAB',7.1,3.9,-4.0,-0.2,0.95,setA,'SPIDER RELATIVE');
 board('COPPER, NOT IRON',0,6.3,-10.2,0,1.05,setA,'HEMOCYANIN')}
// SET B x+40 lab LAL
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{lab(setB);tubeRack(setB,0.4,2.19,-6.5,1.55);microscope(setB,-4.6,2.19,-6.4,1.15,0.35);
 flaskBlue(setB,4.7,2.19,-6.6,1.05);vial(setB,3.5,2.19,-5.8,1.2);vial(setB,5.9,2.19,-5.9,1.05,MM.cream);
 crab(setB,-2.9,-7.3,0.62,0.5,2.19);
 board('LAL TEST',-6.7,4.0,-4.6,0.18,0.9,setB,'AMEBOCYTE LYSATE');board('GEL = ENDOTOXIN',6.8,4.0,-4.6,-0.18,0.9,setB,'DANGER DETECTED');
 board('1 PER TRILLION',0,6.9,-10.0,0,1.0,setB,'LESS THAN THAT')}
// SET C x+80 pelepasan
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{beach(setC);crab(setC,-0.6,-4.4,1.4,-0.7);crab(setC,3.1,-6.2,1.0,0.65);crab(setC,-4.8,-6.4,0.85,-0.5);
 // crate pelepasan
 const crate=new THREE.Group();crate.position.set(4.9,0,-3.4);crate.rotation.y=-0.3;setC.add(crate);
 for(let i=0;i<4;i++){box(2.2,0.16,0.1,MM.wood,0,0.25+i*0.34,0.85,crate);box(2.2,0.16,0.1,MM.wood,0,0.25+i*0.34,-0.85,crate);
  box(0.1,0.16,1.8,MM.wood2,-1.05,0.25+i*0.34,0,crate);box(0.1,0.16,1.8,MM.wood2,1.05,0.25+i*0.34,0,crate)}
 box(2.2,0.12,1.8,MM.wood2,0,0.06,0,crate);crab(crate,0,-0.1,0.55,0.4,0.12);
 // perahu kecil di laut
 const boat=new THREE.Group();boat.position.set(-6.8,0.15,-11.5);boat.rotation.y=0.5;setC.add(boat);
 const hull=box(3.6,0.85,1.5,MM.red,0,0.45,0,boat);const bow=mesh(new THREE.ConeGeometry(0.78,1.7,4),MM.red,2.55,0.45,0,boat);
 bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;box(3.7,0.16,1.62,MM.white,0,0.95,0,boat);
 cyl(0.06,0.08,3.1,MM.wood,0.2,2.3,0,boat,10);box(1.15,0.85,0.9,MM.white,-0.95,1.35,0,boat);
 const buoy=sph(0.42,MM.orange,6.4,0.25,-8.6,setC);buoy.scale.y=0.85;cyl(0.05,0.05,0.7,MM.white,6.4,0.75,-8.6,setC,8);
 board('BLED, THEN RELEASED',-6.7,4.1,-4.4,0.15,0.88,setC,'ABOUT A THIRD TAKEN');board('SOME DIE AFTER',6.9,4.1,-4.4,-0.15,0.9,setC,'NOT HARMLESS');
 board('ESTIMATES DEBATED',0,6.5,-10.2,0,1.0,setC,'15% OR HIGHER?')}
// SET D x+120 lab rFC
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{lab(setD);
 // fermenter baja rFC
 const tank=cyl(1.55,1.55,3.9,MM.cream,2.9,2.35,-7.0,setD,30);for(const by of[1.2,2.35,3.5]){const band=mesh(new THREE.TorusGeometry(1.57,0.07,8,36),MM.steel,2.9,by,-7.0,setD);band.rotation.x=Math.PI/2}
 const dome=sph(1.55,MM.steel2,2.9,4.3,-7.0,setD);dome.scale.y=0.42;
 cyl(0.22,0.22,1.1,MM.steel,2.9,5.25,-7.0,setD,14);
 for(const lx of[-1.1,1.1])cyl(0.11,0.13,0.85,MM.steel,2.9+lx,0.42,-7.0,setD,10);
 const gauge=cyl(0.42,0.42,0.12,MM.white,2.9,3.35,-5.42,setD,24);gauge.rotation.x=Math.PI/2;
 const needle=box(0.06,0.34,0.04,MM.red,2.98,3.42,-5.34,setD);needle.rotation.z=-0.7;
 const pipe=mesh(new THREE.TorusGeometry(1.25,0.13,10,28,Math.PI),MM.steel,0.9,3.9,-7.0,setD);pipe.rotation.z=0;
 tubeRack(setD,-3.4,2.19,-6.5,1.35);flaskBlue(setD,-6.1,2.19,-6.6,0.95);
 vial(setD,-1.6,2.19,-5.8,1.2,MM.cream);microscope(setD,6.3,2.19,-6.4,1.05,-0.35);
 crab(setD,-6.4,-4.3,0.72,0.45);
 board('RECOMBINANT FACTOR C',-6.6,4.1,-4.5,0.15,0.85,setD,'LAB-MADE SENSOR');board('WITHOUT CRABS',6.9,4.1,-4.5,-0.15,0.9,setD,'KEY SENSOR COPIED');
 board('VALIDATION TAKES TIME',0,6.9,-10.0,0,0.95,setD,'TRANSITION IS REAL')}

// panel biru digenggam Mara (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texBlue,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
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
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(bram,x2,z2,ry2)}
const CARDS=[["BLUE BLOOD?!", 285, 92, "#7fd0f2"], ["ARMORED CRAB?!", 285, 72, "#ffffff"], ["COPPER, NOT IRON", 285, 72, "#ffe36b"], ["LIMULUS POLYPHEMUS", 285, 64, "#7ff2e2"], ["CRAB HELMET?", 300, 92, "#ffffff"], ["NOT A TRUE CRAB", 285, 72, "#ffe36b"], ["CHELICERATES", 300, 92, "#7ff2e2"], ["SPIDER RELATIVE?!", 285, 72, "#ffffff"], ["CELLS SENSE ENDOTOXIN", 285, 64, "#7fd0f2"], ["FEVER FRAGMENT", 300, 92, "#ffe36b"], ["SPOIL A DRUG?", 300, 92, "#ffffff"], ["CLOTTING FACTORS", 285, 72, "#7ff2e2"], ["LAL EXTRACT", 300, 104, "#7fd0f2"], ["BLUE GEL = DANGER?", 285, 72, "#ffe36b"], ["GELS AROUND IT", 300, 92, "#ffffff"], ["1 PER TRILLION", 300, 92, "#7fd0f2"], ["IMPOSSIBLY SENSITIVE?!", 285, 64, "#ffffff"], ["SCREENS MANY PRODUCTS", 285, 64, "#7ff2e2"], ["ACCEPTED IN 1977", 285, 72, "#ffe36b"], ["EVERY VACCINE?", 300, 92, "#ffffff"], ["NO. ALTERNATIVES EXIST", 285, 64, "#7ff2e2"], ["LAL OR rFC", 300, 104, "#7fd0f2"], ["WHY CATCH WILD ONES?", 285, 64, "#ffffff"], ["BLED, THEN RELEASED", 285, 72, "#ffe36b"], ["ABOUT A THIRD", 300, 92, "#7fd0f2"], ["NOBODY HARMED?", 300, 92, "#ffffff"], ["SOME DIE AFTER", 300, 92, "#ffe36b"], ["ROUGHLY 15%", 300, 104, "#7ff2e2"], ["HIGHER ESTIMATES?", 285, 72, "#ffffff"], ["SPAWNING CAN DROP", 285, 72, "#ffe36b"], ["LISTED VULNERABLE", 285, 72, "#7ff2e2"], ["A REAL COST", 300, 104, "#ffe36b"], ["rFC WITHOUT CRABS", 285, 72, "#7fd0f2"], ["VALIDATION TAKES TIME", 285, 64, "#ffffff"], ["BLUE BLOOD GUARDIAN", 285, 72, "#7ff2e2"], ["BLUE BLOOD GUARDIAN", 285, 72, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "crane", "whip", "ots", "crane", "hero", "snap", "crane", "whip", "hero", "crane", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "crane", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(mara,t);idle(bram,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(mara,sp==='mara'?'grin':'wide');face(bram,sp==='bram'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(bram,'grin')}else{pointAt(mara,V(off+0.4,2.2,-4.5));}
  holdPanel(mara);if(li!==35)holdMagnifier(bram);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='bram')bangAt=headC(bram).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["blue", "blood", "medicine", "borrows", "armored", "fake", "because", "copper", "iron", "oxygen", "limulus", "polyphemus", "atlantic", "horseshoe", "helmet", "true", "crab", "closer", "spiders", "chelicerates", "scorpions", "ticks", "relative", "guarding", "hospital", "cells", "sense", "bacterial", "endotoxin", "fever", "fragment", "tiny", "spoil", "injectable", "amebocytes", "clotting", "factors", "extract", "amebocyte", "lysate", "lal", "gel", "danger", "gels", "detect", "trillion", "trillionth", "sensitive", "screen", "injectables", "devices", "regulators", "1977", "every", "vaccine", "alternatives", "recombinant", "factor", "wild", "demand", "bled", "released", "third", "harmed", "wrong", "die", "debated", "fifteen", "percent", "mortality", "higher", "handling", "spawning", "vulnerable", "cost", "without", "crabs", "validation", "subscribe", "guardian"]);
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
const CHARMAP={mara,bram};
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
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='bram'&&bram.root.visible)face(bram,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const c of crabs){c.g.position.y=c.y+Math.sin(t*1.4+c.ph)*0.018;c.g.rotation.z=Math.sin(t*0.9+c.ph)*0.008}
 for(const f of foams)f.f.position.x=f.x+Math.sin(t*0.55+f.ph)*0.7;
 for(const b of bubbles)b.b.position.y=b.y+Math.sin(t*2.2+b.ph)*0.09;
 gelTops.forEach((g,i)=>{const k=1+0.05*Math.sin(t*2.8+g.ph);g.gel.scale.set(k,1,k)});

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
