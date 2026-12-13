// Video 212 Rainbow Eucalyptus Tree Paints Itself — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc49a');
scene.fog=new THREE.Fog('#9ac49a',45,150);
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
let seed=212;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a8d8ea');gr.addColorStop(0.55,'#7ab86a');gr.addColorStop(1,'#e8c88a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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


// ===== Video 212 sets ref ref-photos/: batang lurus patch vertikal hijau/biru/ungu/oranye/maroon, strip mengelupas, buttress, tajuk hijau =====
const barkTex=(muted)=>canvasTex(512,1024,(g,w,h)=>{
 g.fillStyle=muted?'#6a7258':'#7d8a68';g.fillRect(0,0,w,h);
 const cols=muted?['#5a7a4a','#6a8a5a','#7a6a4e','#5e6e52','#8a7a5a']:['#7ec84a','#a8d85a','#5a9a8a','#6a7ab8','#8a5aa8','#e87a2e','#c84a3a','#8a5a3e','#9ab86a'];
 for(let i=0;i<170;i++){const x=rnd()*w,y=rnd()*h,ww=12+rnd()*44,hh=160+rnd()*520;
  g.fillStyle=cols[i%cols.length];g.globalAlpha=0.55+rnd()*0.4;
  g.beginPath();g.roundRect(x-ww/2,y-hh/2,ww,hh,ww/2);g.fill();}
 g.globalAlpha=0.5;g.strokeStyle='#3a2a1e';g.lineWidth=3;
 for(let i=0;i<70;i++){const x=rnd()*w;g.beginPath();g.moveTo(x,rnd()*h);g.lineTo(x+(rnd()-0.5)*24,rnd()*h);g.stroke()}
 g.globalAlpha=0.35;for(let i=0;i<1600;i++){g.fillStyle=i%2?'#2e2016':'#f0e0c0';g.fillRect(rnd()*w,rnd()*h,3,7)}
 g.globalAlpha=1},2,1);
const texBark=barkTex(false),texBarkMuted=barkTex(true);
const texMoss=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a7a3a';g.fillRect(0,0,w,h);
 for(let i=0;i<3600;i++){g.fillStyle=['#5a9448','#3a662e','#6aa854','#7a8a44','#8a6a3e'][i%5];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,4,8+rnd()*14)}g.globalAlpha=1},8,8);
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3e8a34';g.fillRect(0,0,w,h);
 for(let i=0;i<1500;i++){g.fillStyle=['#4a9a3e','#2e7028','#5aa84a','#6ab85a'][i%4];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,16+rnd()*30,5)}g.globalAlpha=1},3,2);
const texRock2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e6a5e';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#8a8678','#545046','#a09a8a','#3e3a32'][i%4];g.globalAlpha=0.62;g.fillRect(rnd()*w,rnd()*h,6+rnd()*16,4+rnd()*8)}g.globalAlpha=1},4,3);
const MM={bark:mat('#ffffff',0.72,0,texBark),barkMuted:mat('#ffffff',0.85,0,texBarkMuted),
 moss:mat('#ffffff',1,0,texMoss),leaf:mat('#ffffff',0.8,0,texLeaf),leaf2:mat('#4a9a3e',0.85),leaf3:mat('#2e7028',0.9),
 rock:mat('#ffffff',0.97,0,texRock2),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),
 steel:mat('#8a9298',0.35,0.8),gold:mat('#c9a227',0.35,0.7),black:mat('#17141a',0.6),
 white:mat('#f6f0e2',0.7),cream:mat('#f0e6c8',0.8),dark:mat('#2a2018',0.9),
 greenFresh:new THREE.MeshStandardMaterial({color:'#57c84a',roughness:0.55,emissive:'#2e7a1e',emissiveIntensity:0.35}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 puddle:new THREE.MeshStandardMaterial({color:'#7ab8c4',roughness:0.12,metalness:0.25})};
const peelStrips=[],colorDiscs=[],fallLeaves=[];let glowLayer=null;
function rainbowTree(parent,x,z,s=1,muted=false,big=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const R=big?1.55:0.82,H=big?13:11;
 const trunk=cyl(R*0.82,R,H,muted?MM.barkMuted:MM.bark,0,H/2,0,g,24);
 for(let i=0;i<6;i++){const a=i/6*6.28+0.4;const bt=box(0.22,1.7,R*1.5,muted?MM.barkMuted:MM.bark,Math.cos(a)*R*0.95,0.75,Math.sin(a)*R*0.95,g);
  bt.rotation.y=-a;bt.rotation.z=Math.cos(a)*0.32;bt.rotation.x=-Math.sin(a)*0.32}
 const stripCols=['#7a4a34','#57c84a','#8a4ad6','#e86a10','#5e3a2a'];
 for(let i=0;i<(big?14:9);i++){const a=-1.1+i*0.24,y=1.4+(i%5)*1.15;
  const st=box(0.3,1.5,0.045,mat(stripCols[i%5],0.8),Math.sin(a)*(R+0.06),y,Math.cos(a)*(R+0.06),g);
  st.rotation.y=a;st.rotation.x=-0.22-(i%3)*0.1;peelStrips.push({m:st,base:st.rotation.x,ph:i*0.9})}
 for(let i=0;i<5;i++){const a=i/5*6.28;const br=cyl(0.09,0.2,3.4,MM.wood,Math.cos(a)*1.1,H+0.7,Math.sin(a)*1.1,g,10);
  br.rotation.z=Math.cos(a)*0.75;br.rotation.x=-Math.sin(a)*0.75}
 for(let q=0;q<9;q++){const c1=sph(1.15+rnd()*0.9,q%2?MM.leaf2:MM.leaf3,(rnd()-0.5)*3.4,H+1.5+q*0.42,(rnd()-0.5)*2.2,g);c1.scale.y=0.72}
 const sh=mesh(new THREE.CircleGeometry(R*2.1,28),new THREE.MeshBasicMaterial({color:'#14280f',transparent:true,opacity:0.32,depthWrite:false}),0,0.03,0.3,g);
 sh.rotation.x=-Math.PI/2;sh.scale.set(1.25,0.75,1);sh.castShadow=false;
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.28;const bl=box(0.1,1.2+rnd()*0.7,0.03,i%2?MM.leaf2:MM.leaf3,Math.cos(a)*0.4,0.6,Math.sin(a)*0.3,g);
  bl.rotation.z=Math.cos(a)*0.55;bl.rotation.x=-Math.sin(a)*0.4;bl.rotation.y=-a}return g}
function forestFloor(parent){box(32,0.5,17,MM.moss,0,-0.25,-2.5,parent);
 const path=box(4.6,0.08,13,mat('#9a7a52',1),0,0.02,-2.5,parent);path.castShadow=false;
 const pud=cyl(1.15,1.15,0.05,MM.puddle,4.9,0.04,-3.4,parent,26);pud.castShadow=false;
 for(let i=0;i<22;i++){const p=sph(0.13+rnd()*0.32,MM.rock,-12+rnd()*24,0.07,-8.6+rnd()*7,parent);p.scale.y=0.55}
 for(let i=0;i<46;i++){const gx=-11+rnd()*22,gz=-8+rnd()*8;if(Math.abs(gx)<2.6&&gz>-4)continue;
  const tu=mesh(new THREE.ConeGeometry(0.14,0.55+rnd()*0.4,7),i%2?MM.leaf2:MM.leaf3,gx,0.28,gz,parent)}
 fern(parent,-7.4,-4.2,1.3);fern(parent,8.0,-4.6,1.45);fern(parent,-10,-2,1.05);fern(parent,10.4,-2.2,1.15);fern(parent,-5.6,-7.6,1.5);fern(parent,6.2,-7.8,1.4);
 for(let i=0;i<7;i++){const tx=-13.5+i*4.5+(rnd()-0.5),tz=-11-rnd()*2;
  if(i%2)rainbowTree(parent,tx,tz,0.72,true);else{const tr=cyl(0.3,0.48,9,MM.wood,tx,4.5,tz,parent,12);
   for(let q=0;q<5;q++){const c1=sph(1.1+rnd()*0.9,q%2?MM.leaf2:MM.leaf3,tx+(rnd()-0.5)*1.8,8.4+q*0.8,tz+(rnd()-0.5)*1.2,parent);c1.scale.y=0.8}}}
 for(let i=0;i<8;i++){const lf=box(0.22,0.02,0.3,i%2?MM.leaf2:mat('#c8a83a',0.9),-6+rnd()*12,2.6+rnd()*3.4,-5+rnd()*4,parent);
  lf.castShadow=false;fallLeaves.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<4;i++){const ray=box(0.55,10,0.06,new THREE.MeshBasicMaterial({color:'#ffe9b8',transparent:true,opacity:0.09,depthWrite:false}),-7+i*4.6,5,-8.8,parent);
  ray.rotation.z=0.32;ray.castShadow=false}}
// SET A x0 clearing + batang pelangi raksasa
const setA=new THREE.Group();scene.add(setA);
{forestFloor(setA);rainbowTree(setA,0.4,-5.4,1.12,false,true);
 rainbowTree(setA,-7.8,-7.4,0.8,true);rainbowTree(setA,8.2,-7.6,0.85,false);
 board('NO PAINT!',-6.9,3.7,-3.6,0.2,0.95,setA,'NO BRUSH');board('RAINBOW GUM',7.1,3.7,-3.6,-0.2,0.95,setA,'EUCALYPTUS DEGLUPTA');
 board('PEELS IN PATCHES',0,6.4,-10.2,0,1.05,setA,'ALL YEAR');
 // kaleng cat + kuas ditinggalkan peragu (benda asli, di tanah samping, tidak menutup kaki)
 const can=cyl(0.34,0.34,0.62,MM.steel,-3.4,0.31,-1.2,setA,22);
 cyl(0.3,0.3,0.06,mat('#8a4ad6',0.35),-3.4,0.64,-1.2,setA,22);
 const brush=cyl(0.035,0.045,0.95,MM.wood2,-2.85,0.42,-1.15,setA,10);brush.rotation.z=0.7;
 box(0.16,0.3,0.06,mat('#e86a10',0.8),-2.52,0.16,-1.15,setA);
 for(let i=0;i<7;i++){const fs=box(0.3,0.04,1.1,mat(['#7a4a34','#57c84a','#e86a10'][i%3],0.9),-4.6+rnd()*9.4,0.05,-3.2+rnd()*1.6,setA);fs.rotation.y=rnd()*3}}
// SET B x+40 strip mengelupas ECU + jam warna
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forestFloor(setB);rainbowTree(setB,0.2,-5.6,1.25,false,true);
 const cols=['#57c84a','#4a8ae8','#8a4ad6','#e86a10','#7a3a2e'];
 cols.forEach((c,i)=>{const d=cyl(0.52,0.52,0.18,mat(c,0.5),-3.4+i*1.7,0.62,-2.6,setB,24);
  d.rotation.x=Math.PI/2;colorDiscs.push(d);cyl(0.06,0.07,0.62,MM.wood,-3.4+i*1.7,0.2,-2.75,setB,8)});
 board('FRESH = GREEN',-6.7,3.8,-4.0,0.18,0.92,setB,'CHLOROPHYLL');board('AGES TO MAROON',6.8,3.8,-4.0,-0.18,0.92,setB,'TANNINS BUILD UP');
 board('DIFFERENT CLOCKS',0,6.5,-10.4,0,1.02,setB,'PATCH BY PATCH')}
// SET C x+80 penampang lapisan kulit
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forestFloor(setC);rainbowTree(setC,-5.4,-5.6,0.78,false);
 box(8.6,0.55,0.75,MM.cream,2.4,0.8,-5.2,setC);
 glowLayer=box(8.6,0.5,0.8,MM.greenFresh,2.4,1.45,-5.2,setC);
 box(8.6,0.45,0.75,mat('#8a4ad6',0.65),2.4,2.05,-5.2,setC);
 box(8.6,0.5,0.75,mat('#7a4a34',0.85),2.4,2.62,-5.2,setC);
 const cols=['#57c84a','#4a8ae8','#8a4ad6','#e86a10','#c83a4a','#7a3a2e'];
 for(let i=0;i<12;i++){const d=cyl(0.3,0.3,0.16,mat(cols[i%6],0.5),-1.2+i*0.66,3.25,-5.1,setC,20);
  d.rotation.x=Math.PI/2;colorDiscs.push(d)}
 board('NEW LAYER WAITS',-6.5,4.3,-4.2,0.15,0.9,setC,'UNDER THE BROWN');board('NOT ALWAYS NEON',6.9,4.3,-4.2,-0.15,0.9,setC,'VARIES BY TREE');
 board('HONEST TREES',0,6.4,-10.2,0,1.0,setC,'NO SCHEDULE')}
// SET D x+120 peta sebaran + tinggi vs gedung
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forestFloor(setD);rainbowTree(setD,-4.8,-6.2,1.05,false,true);
 const mapTex=canvasTex(768,512,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#57a84a';const blob=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0.4,0,7);g.fill()};
  blob(180,120,60,95);blob(300,265,120,55);blob(560,300,150,70);blob(430,205,55,40);
  g.strokeStyle='#ffe36b';g.lineWidth=7;g.setLineDash([22,14]);g.beginPath();g.moveTo(0,215);g.lineTo(w,215);g.stroke();g.setLineDash([]);
  g.fillStyle='#ffffff';g.textAlign='center';g.font='44px Anton, sans-serif';
  g.fillText('PHILIPPINES',180,95);g.fillText('INDONESIA',300,345);g.fillText('PAPUA NEW GUINEA',560,405);
  g.fillStyle='#ffe36b';g.font='36px Anton, sans-serif';g.fillText('EQUATOR',640,195)});
 const map=mesh(new THREE.PlaneGeometry(7.6,5.0),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),3.4,3.1,-8.4,setD);map.castShadow=false;
 box(7.8,5.2,0.12,MM.wood,3.4,3.1,-8.55,setD);
 // gedung 20 lantai pembanding tinggi
 const bld=box(2.2,8.6,1.6,mat('#b8b2a4',0.9),7.6,4.3,-5.6,setD);
 for(let r=0;r<10;r++)for(let c=0;c<3;c++)box(0.42,0.5,0.06,mat('#3a5a6e',0.3,0.4),6.95+c*0.65,0.85+r*0.82,-4.76,setD);
 board('60-78 METRES',-6.8,4.2,-4.0,0.15,0.92,setD,'RAINFOREST GIANT');board('NORTH OF EQUATOR',6.9,6.6,-4.4,-0.15,0.9,setD,'IN THE PHILIPPINES');
 board('FROST KILLS IT',0,6.8,-10.6,0,1.0,setD,'PLANTED WIDELY NOW')}
// papan sampel kulit digenggam Sari (grip mitten tepi papan)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texBark,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.62);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Bram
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
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["NO BRUSH! RAINBOW TREE", 285, 72, "#ffe36b"], ["GREEN PURPLE ORANGE?!", 285, 72, "#ffffff"], ["BECAUSE BARK PEELS", 285, 80, "#7ff2e2"], ["RAINBOW EUCALYPTUS", 285, 80, "#ffe36b"], ["AUSTRALIA AND KOALAS?", 285, 72, "#ffffff"], ["WET TROPICAL RAINFOREST", 285, 64, "#7ff2e2"], ["PHILIPPINES INDONESIA PNG", 285, 64, "#ffe36b"], ["WHY BRIGHT GREEN?", 285, 80, "#ffffff"], ["WATCH IT PEEL", 300, 92, "#7ff2e2"], ["CHLOROPHYLL GREEN", 285, 80, "#ffe36b"], ["BLUE AND PURPLE?", 300, 92, "#ffffff"], ["TANNINS BUILD UP", 285, 80, "#7ff2e2"], ["GREEN TO MAROON", 300, 92, "#ffe36b"], ["SLOW-MOTION BRUISE?", 285, 72, "#ffffff"], ["DIFFERENT CLOCKS", 285, 80, "#7ff2e2"], ["NO PAINT REQUIRED", 285, 80, "#ffe36b"], ["OLDEST STRIP PEELS?", 285, 72, "#ffffff"], ["GREEN LAYER WAITING", 285, 72, "#7ff2e2"], ["NEVER SITS STILL", 300, 92, "#ffe36b"], ["ALWAYS THIS NEON?", 285, 80, "#ffffff"], ["CAREFUL. IT VARIES.", 285, 80, "#7ff2e2"], ["VIVID OR MUTED", 300, 92, "#ffe36b"], ["BEST-DAY PHOTOS?", 300, 92, "#ffffff"], ["NO SCHEDULE", 300, 104, "#7ff2e2"], ["60 TO 78 METRES", 285, 80, "#ffe36b"], ["TWENTY STOREYS!", 300, 92, "#ffffff"], ["BUTTRESS ROOTS", 300, 92, "#7ff2e2"], ["RAINFOREST EUCALYPTUS", 285, 72, "#ffe36b"], ["NORTH OF EQUATOR?", 285, 72, "#ffffff"], ["UNUSUAL SPECIES", 300, 92, "#7ff2e2"], ["FROST KILLS IT", 300, 92, "#ffe36b"], ["FOOL ME AGAIN?", 300, 92, "#ffffff"], ["RAINBOW MOVED", 300, 104, "#7ff2e2"], ["SHEDS ITS SKIN", 300, 92, "#ffe36b"], ["BARK IS WINNING", 300, 92, "#ffffff"], ["TREE PAINTS ITSELF", 285, 72, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 0, 0, 0, 0, 0, 120, 120, 120, 120, 120, 120, 120, 0, 0, 0, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdPanel(maya);if(li!==35)holdMagnifier(finn);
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
const KEYWORDS=new Set(["paints", "rainbow", "nobody", "brush", "painted", "trunk", "green", "purple", "orange", "because", "bark", "peels", "patches", "different", "times", "eucalyptus", "deglupta", "rainforest", "giant", "australia", "koalas", "grows", "naturally", "wet", "tropical", "home", "philippines", "indonesia", "papua", "guinea", "fresh", "bright", "underneath", "watch", "strip", "peel", "packed", "chlorophyll", "pigment", "leaves", "photosynthesis", "blue", "ages", "tannins", "build", "colours", "deepen", "shift", "maroon-brown", "bruise", "ripening", "slow", "motion", "patch", "clock", "uneven", "timing", "trick", "paint", "oldest", "brown", "again", "layer", "waiting", "cycle", "repeats", "pattern", "never", "still", "neon", "careful", "vary", "light", "rain", "individual", "vivid", "muted", "famous", "photos", "honest", "schedule", "huge", "sixty", "seventy-eight", "metres", "twenty-storey", "building", "stripes", "straight", "buttress", "roots", "gripping", "soil", "only", "lives", "range", "crosses", "north", "equator", "unusual", "species", "plant", "widely", "frost", "kill", "quickly", "painter", "fool", "weeks", "moved", "sheds", "skin", "changes", "colour", "aging", "staring", "winning", "subscribe"]);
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
 for(const s of peelStrips)s.m.rotation.x=s.base+Math.sin(t*1.4+s.ph)*0.07;
 colorDiscs.forEach((d,i)=>{const k=0.92+0.14*Math.max(0,Math.sin(t*2.2+i*0.8));d.scale.set(k,k,1)});
 if(glowLayer)glowLayer.material.emissiveIntensity=0.3+0.18*Math.sin(t*2.6);
 for(const lf of fallLeaves){lf.m.position.y=lf.y-((t*0.32+lf.ph)%2.6);lf.m.position.x=lf.x+Math.sin(t*1.3+lf.ph)*0.35;lf.m.rotation.set(t*1.1+lf.ph,t*0.7,0.4)}
 if(panelFace)panelFace.material.map=(li>=19&&li<=23)?texBarkMuted:texBark;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
