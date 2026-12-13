// Video 207 Glass Frog Hides Its Blood — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#33583c');
scene.fog=new THREE.Fog('#4a7a52',42,145);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.0;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7ab86a');gr.addColorStop(0.55,'#3e7a4a');gr.addColorStop(1,'#c9a45e');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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



// ===== Video 207 sets ref ref-photos/: hijau lime tembus, bintik kuning, mata emas, kaki pucat, perut bening organ =====
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3e8a34';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#4a9a3e','#2e7028','#5aa84a','#6ab85a'][i%4];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,14+rnd()*30,4)}g.globalAlpha=1},3,2);
const texMoss=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a6a34';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.fillStyle=['#5a7f3e','#3a5628','#6a9448','#7a8a4a'][i%4];g.globalAlpha=0.65;g.fillRect(rnd()*w,rnd()*h,4,8+rnd()*12)}g.globalAlpha=1},8,8);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4028';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#6e5034','#46321e','#7d5c3a'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,6,26+rnd()*50)}g.globalAlpha=1},2,3);
const texRock2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e6a5e';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#8a8678','#545046','#a09a8a','#3e3a32'][i%4];g.globalAlpha=0.62;g.fillRect(rnd()*w,rnd()*h,6+rnd()*16,4+rnd()*8)}g.globalAlpha=1},4,3);
const MM={leaf:mat('#ffffff',0.75,0,texLeaf),leaf2:mat('#4a9a3e',0.8),leaf3:mat('#2e7028',0.85),
 moss:mat('#ffffff',1,0,texMoss),bark:mat('#ffffff',0.95,0,texBark),rock:mat('#ffffff',0.97,0,texRock2),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),steel:mat('#4a5258',0.4,0.75),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#d92323',0.45),darkred:mat('#9e1420',0.5),
 cream:mat('#f0e6c8',0.8),gold:mat('#c9a227',0.35,0.7),yellow:mat('#f2cf2c',0.6),
 mirror:new THREE.MeshStandardMaterial({color:'#e9f2ee',roughness:0.22,metalness:0.25,emissive:'#5a6a62',emissiveIntensity:0.35}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 drop:new THREE.MeshStandardMaterial({color:'#e8f6fa',transparent:true,opacity:0.55,roughness:0.1}),
 frogBody:new THREE.MeshStandardMaterial({color:'#62c84a',transparent:true,opacity:0.86,roughness:0.32}),
 frogPale:new THREE.MeshStandardMaterial({color:'#cfe8b8',transparent:true,opacity:0.62,roughness:0.35}),
 belly:new THREE.MeshStandardMaterial({color:'#eef4dc',transparent:true,opacity:0.42,roughness:0.2})};
const hearts=[],frogs=[],bloodDiscs=[],drops=[],insects=[],liverSacs=[];
function glassFrog(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const body=sph(0.85,MM.frogBody,0,0.55,0,g);body.scale.set(1.05,0.92,0.82);
 const belly=sph(0.62,MM.belly,0,0.42,0.42,g);belly.scale.set(0.92,1.0,0.55);belly.castShadow=false;
 const heart=sph(0.2,MM.red,0,0.72,0.62,g);heart.scale.set(1,1.15,0.7);hearts.push(heart);
 const liver=sph(0.34,MM.mirror,0.3,0.34,0.55,g);liver.scale.set(1.25,0.85,0.55);liverSacs.push(liver);
 const gut=mesh(new THREE.TorusGeometry(0.24,0.075,10,28),MM.cream,-0.3,0.3,0.58,g);gut.rotation.x=0.25;
 const head=sph(0.58,MM.frogBody,0,1.28,0.12,g);head.scale.set(1.18,0.78,0.9);
 for(const sd of[-1,1]){const eye=sph(0.26,mat('#d8a838',0.3),sd*0.44,1.52,0.42,g);
  const pup=sph(0.16,MM.black,sd*0.44,1.52,0.64,g);pup.scale.set(1.25,0.72,0.45);
  const shine=sph(0.045,MM.white,sd*0.36,1.6,0.68,g);shine.castShadow=false}
 for(let i=0;i<16;i++){const sp=sph(0.045,MM.yellow,(rnd()-0.5)*1.3,0.75+rnd()*0.75,-0.55+rnd()*0.35,g);sp.castShadow=false}
 for(const sd of[-1,1]){
  const thigh=cyl(0.17,0.2,0.95,MM.frogPale,sd*0.88,0.38,0.05,g,12);thigh.rotation.z=sd*0.95;thigh.rotation.x=-0.25;
  const shin=cyl(0.1,0.13,0.85,MM.frogPale,sd*1.18,0.2,0.55,g,12);shin.rotation.x=1.25;shin.rotation.z=sd*0.25;
  const armM=cyl(0.09,0.11,0.8,MM.frogPale,sd*0.62,0.62,0.62,g,12);armM.rotation.z=sd*0.35;armM.rotation.x=-0.3;
  for(let toe=0;toe<4;toe++){const a=(toe/3-0.5)*1.1;
   const t1=cyl(0.035,0.045,0.42,MM.frogPale,sd*1.22+Math.sin(a)*0.2,0.04,0.98+Math.cos(a)*0.16,g,8);
   t1.rotation.x=Math.PI/2;t1.rotation.y=a;
   const pad=cyl(0.085,0.085,0.045,MM.yellow,sd*1.22+Math.sin(a)*0.38,0.03,1.16+Math.cos(a)*0.3,g,14);
   const t2=cyl(0.03,0.04,0.34,MM.frogPale,sd*0.72+Math.sin(a)*0.16,0.2,1.02+Math.cos(a)*0.12,g,8);
   t2.rotation.x=Math.PI/2;t2.rotation.y=a;
   cyl(0.07,0.07,0.04,MM.yellow,sd*0.72+Math.sin(a)*0.3,0.18,1.16+Math.cos(a)*0.24,g,14)}}
 const shadow=mesh(new THREE.CircleGeometry(1.45,28),new THREE.MeshBasicMaterial({color:'#10240f',transparent:true,opacity:0.3,depthWrite:false}),0,0.03,0.25,g);
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.25,0.75,1);shadow.castShadow=false;
 frogs.push({g,body,belly,y});return g}
function bigLeaf(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const lf=sph(1,MM.leaf,0,0,0,g);lf.scale.set(2.9,0.16,1.75);lf.rotation.z=-0.06;
 const vein=box(5.2,0.05,0.09,MM.leaf3,0,0.1,0,g);vein.rotation.z=-0.06;
 for(let i=-3;i<=3;i++){if(!i)continue;const v=box(1.5,0.035,0.05,MM.leaf3,i*0.72,0.09,(i%2?0.55:-0.55),g);v.rotation.y=(i%2?0.7:-0.7)}
 const stem=cyl(0.07,0.11,2.6,MM.leaf3,-3.4,-0.35,0,g,10);stem.rotation.z=1.25;
 for(let i=0;i<10;i++){const d=sph(0.06+rnd()*0.05,MM.drop,-2+rnd()*4,0.2,(rnd()-0.5)*2.4,g);d.castShadow=false;drops.push({b:d,ph:rnd()*6.28,y:d.position.y})}
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.28;const bl=box(0.1,1.25+rnd()*0.7,0.03,i%2?MM.leaf2:MM.leaf3,Math.cos(a)*0.4,0.62,Math.sin(a)*0.3,g);
  bl.rotation.z=Math.cos(a)*0.55;bl.rotation.x=-Math.sin(a)*0.4;bl.rotation.y=-a}return g}
function forest(parent,night=false){box(32,0.5,17,MM.moss,0,-0.25,-2.5,parent);
 const stream=box(30,0.14,3.4,mat('#ffffff',0.18,0.05,texWater),0,0.02,-7.6,parent);stream.castShadow=false;
 for(let i=0;i<24;i++){const p=sph(0.14+rnd()*0.34,MM.rock,-12+rnd()*24,0.08,-8.6+rnd()*3.4,parent);p.scale.y=0.55}
 for(let i=0;i<8;i++){const tx=-13+i*3.7+(rnd()-0.5),tz=-10.5-rnd()*2.5;
  const tr=cyl(0.32,0.5,9,MM.bark,tx,4.5,tz,parent,12);
  for(let q=0;q<5;q++){const c1=sph(1.1+rnd()*0.9,q%2?MM.leaf2:MM.leaf3,tx+(rnd()-0.5)*1.8,8.2+q*0.8,tz+(rnd()-0.5)*1.2,parent);c1.scale.y=0.8}
  const vine=cyl(0.035,0.035,4.6,MM.leaf3,tx+0.9,5.6,tz+1.1,parent,7);vine.rotation.z=0.14}
 fern(parent,-7.6,-4.4,1.25);fern(parent,8.1,-4.8,1.4);fern(parent,-10.2,-2.2,1.0);fern(parent,10.6,-2.4,1.1);fern(parent,0,-9.6,1.5);
 bigLeaf(parent,-5.9,2.2,-6.2,0.72,0.5);bigLeaf(parent,6.4,2.7,-6.8,0.82,-0.45);
 for(let i=0;i<6;i++){const ray=box(0.55,10,0.06,new THREE.MeshBasicMaterial({color:night?'#bfe0ff':'#ffe9b8',transparent:true,opacity:night?0.07:0.11,depthWrite:false}),-8+i*3.4,5,-9.5,parent);
  ray.rotation.z=0.32;ray.castShadow=false}
 if(night){const moon=sph(0.85,new THREE.MeshBasicMaterial({color:'#f2ecd8'}),7.8,8.4,-13,parent);moon.castShadow=false;
  for(let i=0;i<26;i++){const f=sph(0.055,new THREE.MeshBasicMaterial({color:'#ffe98a'}),-10+rnd()*20,0.8+rnd()*3.6,-7+rnd()*5,parent);
   f.castShadow=false;drops.push({b:f,ph:rnd()*6.28,y:f.position.y})}}}
// SET A x0 daun + sungai, frog besar perut bening
const setA=new THREE.Group();scene.add(setA);
{forest(setA);bigLeaf(setA,0.4,1.32,-4.9,1.12,0.06);glassFrog(setA,-0.2,1.52,-4.85,1.28,0.05);
 board('GLASS FROG',-6.9,4.0,-3.8,0.2,0.95,setA,'HEART VISIBLE');board('HIDES ITS BLOOD',7.0,4.0,-3.8,-0.2,0.95,setA,'TO VANISH');
 board('SLEEPS ON A LEAF',0,6.7,-10.5,0,1.02,setA,'DAY SHIFT')}
// SET B x+40 aliran sel darah ke hati
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB);bigLeaf(setB,-2.4,1.2,-5.1,1.0,0.1);glassFrog(setB,-2.4,1.4,-4.95,1.18,0.18);
 const pts=[V(-1.2,2.6,-4.6),V(1.2,3.3,-4.8),V(3.4,3.0,-5.0),V(5.2,2.2,-5.1)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.34,14),
   new THREE.MeshStandardMaterial({color:'#e8b8b0',transparent:true,opacity:0.4,roughness:0.25}),0,0,0,setB);
 for(let i=0;i<18;i++){const d=cyl(0.21,0.21,0.09,MM.red,0,0,0,setB,18);d.rotation.x=Math.PI/2.4;
  bloodDiscs.push({d,ph:i/18,pts})}
 const sac=sph(1.05,MM.mirror,6.1,2.05,-5.2,setB);sac.scale.set(1.3,0.95,0.75);liverSacs.push(sac);
 board('89% DRAINED',-6.7,4.3,-4.0,0.18,0.95,setB,'FROM CIRCULATION');board('TO THE LIVER',6.8,4.5,-4.2,-0.18,0.95,setB,'SAFE PARKING');
 board('RED CELLS OUT',0,6.8,-10.5,0,1.0,setB,'SHADOW ERASED')}
// SET C x+80 hati cermin kristal guanine
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC);bigLeaf(setC,-4.8,1.05,-5.4,0.8,0.3);glassFrog(setC,-4.8,1.25,-5.25,0.92,0.35);
 const sac=sph(1.55,MM.mirror,2.4,2.55,-5.6,setC);sac.scale.set(1.35,0.95,0.72);liverSacs.push(sac);
 for(let i=0;i<30;i++){const a=rnd()*6.28,r=0.5+rnd()*1.15;
  const cr=mesh(new THREE.ConeGeometry(0.13,0.42,6),MM.mirror,2.4+Math.cos(a)*r*1.25,2.55+Math.sin(a)*r*0.82,-4.75,setC);
  cr.rotation.x=-1.1;cr.rotation.z=a}
 for(let i=0;i<16;i++){const d=cyl(0.2,0.2,0.09,MM.red,1.2+rnd()*2.5,1.9+rnd()*1.3,-4.62,setC,18);d.rotation.x=Math.PI/2.3}
 board('MIRROR LIVER',-6.6,4.5,-4.2,0.15,0.92,setC,'GUANINE CRYSTALS');board('SWELLS +40%',6.8,4.7,-4.4,-0.15,0.92,setC,'HOLDS THE CARGO');
 board('2-3X CLEARER',0,6.9,-10.5,0,1.0,setC,'WHILE SLEEPING')}
// SET D x+120 malam bangun + serangga + laser
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,true);bigLeaf(setD,-0.6,1.3,-5.0,1.08,-0.05);glassFrog(setD,-0.6,1.5,-4.85,1.2,-0.08);
 for(let i=0;i<5;i++){const g=new THREE.Group();g.position.set(3.6+i*1.15,3.1+(i%2)*0.8,-5.6-(i%3)*0.7);setD.add(g);
  const bd=sph(0.2,MM.darkred,0,0,0,g);bd.scale.set(1.5,0.8,0.8);sph(0.13,MM.black,0.32,0.05,0,g);
  for(const sd of[-1,1]){const wg=mesh(new THREE.CircleGeometry(0.34,18),new THREE.MeshStandardMaterial({color:'#e8f2f8',transparent:true,opacity:0.5,side:THREE.DoubleSide}),-0.05,0.22,sd*0.24,g);
   wg.rotation.x=-Math.PI/2.6;wg.rotation.z=sd*0.5;wg.castShadow=false}
  insects.push({g,ph:i*1.3,y:g.position.y})}
 const beam=cyl(0.05,0.16,4.6,new THREE.MeshBasicMaterial({color:'#ff5a4a',transparent:true,opacity:0.55}),-4.9,3.6,-5.0,setD,12);
 beam.rotation.z=0.95;beam.castShadow=false;
 board('WAKES AT NIGHT',-6.7,4.4,-4.0,0.15,0.92,setD,'BLOOD RETURNS');board('NO GIANT CLOT?',6.8,4.6,-4.2,-0.15,0.92,setD,'STILL A MYSTERY');
 board('LASERS LISTEN',0,6.9,-10.5,0,1.0,setD,'PHOTOACOUSTIC')}
// panel daun digenggam Lena (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texLeaf,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.45);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Marco
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.42).addScaledVector(sd,-0.2);P.y=1.22;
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
const CARDS=[["HIDES ITS BLOOD!", 285, 80, "#ffe36b"], ["HEART BEATING?!", 300, 92, "#ffffff"], ["BLOOD IN ITS LIVER", 285, 80, "#7ff2e2"], ["3 CENTIMETRES!", 300, 92, "#ffe36b"], ["CLEAR BELLY, GREEN BACK?", 285, 64, "#ffffff"], ["MATCHES THE LEAF", 285, 80, "#7ff2e2"], ["HEART, LIVER, GUT", 285, 80, "#ffe36b"], ["WHY NOTHING RED?", 285, 80, "#ffffff"], ["WATCH IT DRAIN", 300, 92, "#7ff2e2"], ["89% REMOVED!", 300, 104, "#ffe36b"], ["THAT SHOULD KILL IT!", 285, 72, "#ffffff"], ["MIRROR-COATED LIVER", 285, 72, "#7ff2e2"], ["GUANINE MIRRORS", 300, 92, "#ffe36b"], ["MIRROR DOOR?", 300, 104, "#ffffff"], ["SWELLS +40%", 300, 104, "#7ff2e2"], ["2-3X MORE TRANSPARENT", 285, 64, "#ffe36b"], ["FROM HIDING BLOOD?", 285, 72, "#ffffff"], ["ERASES THE SHADOW", 285, 80, "#7ff2e2"], ["PREDATORS LOOK PAST", 285, 72, "#ffe36b"], ["LEAF LUNCH?!", 300, 104, "#ffffff"], ["RESTING = VULNERABLE", 285, 72, "#7ff2e2"], ["WAKES, HUNTS INSECTS", 285, 72, "#ffe36b"], ["NO GIANT CLOT?", 300, 92, "#ffffff"], ["STILL A MYSTERY", 300, 92, "#7ff2e2"], ["PHOTOACOUSTIC IMAGING", 285, 64, "#ffe36b"], ["LASERS LISTEN?!", 300, 92, "#ffffff"], ["TINY SOUND WAVES", 285, 80, "#7ff2e2"], ["HELP HUMAN RESEARCH?", 285, 72, "#ffe36b"], ["NO MEDICINE YET?", 285, 80, "#ffffff"], ["NOT PROVEN", 300, 104, "#7ff2e2"], ["MEXICO TO S. AMERICA", 285, 72, "#ffe36b"], ["TURN RED AGAIN?", 285, 80, "#ffffff"], ["IT REAPPEARS!", 300, 104, "#7ff2e2"], ["VANISHES BY HIDING BLOOD", 285, 64, "#ffe36b"], ["STARING AND LOSING", 285, 80, "#7ff2e2"], ["HIDES ITS BLOOD", 300, 92, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 80, 80, 80, 80, 80, 0, 0, 0, 0, 0, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 0, 0, 0, 0, 0]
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
const KEYWORDS=new Set(["hides", "blood", "invisible", "heart", "beating", "because", "sleeps", "red", "cells", "liver", "glass", "frog", "centimetres", "belly", "clear", "green", "leaf", "translucent", "gut", "trick", "drain", "eighty-nine", "percent", "circulation", "kill", "mirror-coated", "guanine", "crystals", "mirrors", "swells", "forty", "cargo", "transparent", "absorb", "shadow", "predators", "daytime", "lunch", "resting", "night", "wakes", "releases", "hunts", "insects", "flows", "clot", "somehow", "scientists", "photoacoustic", "imaging", "lasers", "light", "sound", "waves", "human", "clotting", "research", "medicine", "promising", "proven", "streams", "mexico", "america", "red", "again", "reappears", "vanishes", "staring", "losing", "subscribe"]);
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
 const sleepK=(li>=8&&li<=20)?1:0;
 MM.frogBody.opacity=0.86-sleepK*0.3;MM.belly.opacity=0.42-sleepK*0.14;
 const pulse=1+Math.max(0,Math.sin(t*5.2))*0.22;
 for(const h of hearts)h.scale.set(pulse,1.15*pulse,0.7);
 for(const f of frogs){f.g.position.y=f.y+Math.sin(t*1.7+f.g.position.x)*0.03;f.g.rotation.z=Math.sin(t*1.1+f.g.position.x)*0.015}
 const curve=new THREE.CatmullRomCurve3([V(-1.2,2.6,-4.6),V(1.2,3.3,-4.8),V(3.4,3.0,-5.0),V(5.2,2.2,-5.1)]);
 for(const b of bloodDiscs){const u=(b.ph+t*0.07)%1;const p=curve.getPoint(u);b.d.position.copy(p);b.d.rotation.z=t*1.5+b.ph*6}
 for(const d of drops){d.b.position.y=d.y+Math.sin(t*1.6+d.ph)*0.09}
 for(const ins of insects){ins.g.position.y=ins.y+Math.sin(t*3.1+ins.ph)*0.16;ins.g.position.x+=Math.sin(t*0.9+ins.ph)*0.0016;ins.g.rotation.y=Math.sin(t*1.3+ins.ph)*0.4}
 texWater.offset.set((t*0.02)%1,0);
 if(panelFace)panelFace.material.map=texLeaf;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
