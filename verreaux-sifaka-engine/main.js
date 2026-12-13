// Video 234 Verreaux Sifaka — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc4c8');
scene.fog=new THREE.Fog('#a8c8b8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.88;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e6e8e',jacket2:'#0a4e66',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#e86a10'});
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
let seed=234;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e7a8e');gr.addColorStop(0.55,'#7fb8a8');gr.addColorStop(1,'#f2c898');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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






// ===== Video 234 sets ref ref-photos/: sifaka bulu putih krem, mahkota+wajah hitam, mata kuning, ekor panjang =====
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f0e8d8';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.strokeStyle=['#ddd2ba','#f8f2e4','#e6dcc4','#cfc2a4'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*8,y+14+rnd()*22);g.stroke()}g.globalAlpha=1},2,2);
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#96603a';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#96603a','#bc7c4e','#8a5634','#c8905c'][i%4];g.globalAlpha=0.5;
  g.fillRect(rnd()*w,rnd()*h,3+rnd()*9,2+rnd()*4)}
 for(let i=0;i<240;i++){g.strokeStyle='#7a7a3e';g.globalAlpha=0.6;g.lineWidth=2;const x=rnd()*w,y=rnd()*h;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y-8-rnd()*14);g.stroke()}g.globalAlpha=1},6,6);
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a7a34';g.fillRect(0,0,w,h);
 for(let i=0;i<1000;i++){g.fillStyle=['#5e9440','#3a6628','#6ea84c','#4c8036'][i%4];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*30,6+rnd()*12,rnd()*3,0,7);g.fill()}g.globalAlpha=1},4,4);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a6a58';g.fillRect(0,0,w,h);
 for(let i=0;i<180;i++){g.strokeStyle=['#66563f','#8c7c64','#57482f','#9a8a6e'][i%4];g.globalAlpha=0.6;g.lineWidth=3+rnd()*5;
  const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+(rnd()-0.5)*40,h/2,x+(rnd()-0.5)*24,h);g.stroke()}g.globalAlpha=1},2,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ead2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // sifaka silhouette sideways hop: white body, black face, arms up, long legs, long tail
 g.strokeStyle='#5a4630';g.lineWidth=30;g.lineCap='round';
 g.beginPath();g.moveTo(w*0.42,h*0.52);g.quadraticCurveTo(w*0.2,h*0.62,w*0.12,h*0.42);g.stroke();
 g.fillStyle='#f6f0e0';g.strokeStyle='#2a1c10';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.52,h*0.44,74,104,-0.15,0,7);g.fill();g.stroke();
 g.beginPath();g.arc(w*0.56,h*0.22,52,0,7);g.fill();g.stroke();
 g.fillStyle='#17100a';g.beginPath();g.ellipse(w*0.56,h*0.235,34,40,0,0,7);g.fill();
 g.fillStyle='#f2cf2c';for(const sx of[-1,1]){g.beginPath();g.arc(w*0.56+sx*15,h*0.22,7,0,7);g.fill()}
 g.strokeStyle='#cbbfa4';g.lineWidth=34;
 for(const sx of[-1,1]){g.beginPath();g.moveTo(w*0.52+sx*44,h*0.36);g.lineTo(w*0.52+sx*92,h*0.14);g.stroke();
  g.beginPath();g.moveTo(w*0.5+sx*30,h*0.56);g.lineTo(w*0.5+sx*52,h*0.72);g.stroke()}
 g.textAlign='center';g.font='50px Anton, sans-serif';g.fillStyle='#8a3a1e';g.fillText('DANCES SIDEWAYS',w/2,h*0.84);
 g.font='44px Anton, sans-serif';g.fillStyle='#1e5a2e';g.fillText('NOT A MONKEY',w/2,h*0.93);});
const MM={fur:mat('#ffffff',0.92,0,texFur),furD:mat('#d8cbb0',0.92),cream:mat('#f6efdd',0.9),face:mat('#17120e',0.75),
 eye:new THREE.MeshStandardMaterial({color:'#d8a812',roughness:0.12,metalness:0.1,emissive:'#6a4a06',emissiveIntensity:0.4}),
 pupil:mat('#120c08',0.25),paw:mat('#2a211a',0.8),leaf:mat('#ffffff',0.95,0,texLeaf),leaf2:mat('#5e9440',0.95),leaf3:mat('#3a6628',0.95),
 sand:mat('#ffffff',0.98,0,texSand),wood:mat('#6e4a26',0.9),wood2:mat('#8a5e30',0.9),bark:mat('#ffffff',0.96,0,texBark),
 spiny:mat('#7a8a5c',0.9),spiny2:mat('#94a46e',0.9),rock:mat('#8a7a68',0.95),rock2:mat('#6e6050',0.95),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),orange:mat('#e86a10',0.65),teal:mat('#0e7a6e',0.6),
 dry:mat('#9a9a52',0.98),char:mat('#2e2a26',0.95),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4}),
 ring:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.9,transparent:true,opacity:0.9,roughness:0.3})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function sifaka(parent,x,y,z,s=1,ry=0,mode='hop'){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.5,MM.fur,0,0,0,g);body.scale.set(0.82,1.18,0.78);
 const belly=sph(0.38,MM.cream,0,-0.14,0.28,g);belly.scale.set(0.7,0.95,0.55);
 const headG=new THREE.Group();headG.position.set(0,0.78,0.06);g.add(headG);TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.36,MM.fur,0,0,0,headG);head.scale.set(0.95,1.0,0.9);
 const crown=sph(0.34,MM.face,0,0.14,-0.04,headG);crown.scale.set(0.92,0.72,0.9);
 const faceM=sph(0.24,MM.face,0,-0.05,0.2,headG);faceM.scale.set(0.82,0.95,0.72);
 const muzzle=sph(0.13,MM.face,0,-0.2,0.34,headG);muzzle.scale.set(0.9,0.7,0.8);
 sph(0.04,MM.pupil,0,-0.14,0.45,headG);
 for(const sd of[-1,1]){
  const eye=sph(0.075,MM.eye,sd*0.13,0.03,0.36,headG);eye.scale.set(1,1.1,0.6);
  sph(0.038,MM.pupil,sd*0.13,0.03,0.42,headG);
  const hi=sph(0.02,MM.white,sd*0.13-0.025,0.08,0.45,headG);hi.castShadow=false;
  const ear=sph(0.13,MM.fur,sd*0.34,0.12,-0.02,headG);ear.scale.set(0.35,0.9,0.7);ear.rotation.z=sd*-0.3;}
 for(const sd of[-1,1]){
  if(mode==='hop'){ // upright, arms overhead, long legs down to ground
   limbTube(g,[[sd*0.3,0.42,0.1],[sd*0.62,0.95,0.14],[sd*0.78,1.42,0.18]],0.1,MM.fur);
   sph(0.1,MM.paw,sd*0.8,1.48,0.18,g);
   limbTube(g,[[sd*0.26,-0.42,0.08],[sd*0.44,-0.95,0.16],[sd*0.4,-1.5,0.2]],0.14,MM.fur);
   const foot=sph(0.13,MM.paw,sd*0.4,-1.62,0.3,g);foot.scale.set(0.75,0.45,1.7);}
  else if(mode==='leap'){ // extended: arms forward, legs trailing
   limbTube(g,[[sd*0.3,0.42,0.12],[sd*0.66,0.72,0.42],[sd*0.8,0.62,0.78]],0.1,MM.fur);
   sph(0.1,MM.paw,sd*0.82,0.6,0.84,g);
   limbTube(g,[[sd*0.26,-0.42,0.02],[sd*0.5,-0.92,-0.34],[sd*0.44,-1.44,-0.62]],0.14,MM.fur);
   const foot=sph(0.13,MM.paw,sd*0.44,-1.56,-0.7,g);foot.scale.set(0.75,0.45,1.7);}
  else if(mode==='sun'){ // sitting, arms wide open, legs folded
   limbTube(g,[[sd*0.32,0.4,0.12],[sd*0.86,0.62,0.2],[sd*1.18,0.95,0.24]],0.1,MM.fur);
   sph(0.1,MM.paw,sd*1.22,1.0,0.24,g);
   limbTube(g,[[sd*0.28,-0.4,0.14],[sd*0.68,-0.72,0.34],[sd*0.5,-1.02,0.52]],0.15,MM.fur);
   const foot=sph(0.13,MM.paw,sd*0.48,-1.08,0.62,g);foot.scale.set(0.75,0.45,1.6);}
  else{ // cling upright to trunk in front
   limbTube(g,[[sd*0.3,0.42,0.16],[sd*0.56,0.78,0.42],[sd*0.42,1.12,0.58]],0.1,MM.fur);
   sph(0.1,MM.paw,sd*0.42,1.16,0.6,g);
   limbTube(g,[[sd*0.28,-0.4,0.12],[sd*0.62,-0.72,0.4],[sd*0.46,-1.14,0.56]],0.15,MM.fur);
   const foot=sph(0.13,MM.paw,sd*0.46,-1.2,0.62,g);foot.scale.set(0.75,0.5,1.5);}}
 // long tail curving behind for balance
 limbTube(g,[[0,-0.52,-0.3],[0.34,-1.05,-0.62],[0.3,-1.7,-0.55],[0.02,-2.15,-0.3]],0.07,MM.fur);
 const tuft=sph(0.1,MM.furD,0.0,-2.2,-0.28,g);tuft.scale.set(0.8,1.4,0.8);
 if(mode==='leap')LEAPERS.push({g,x,y,ph:rnd()*6.28});
 else if(mode==='hop')HOPPERS.push({g,x,y,ph:rnd()*6.28});
 else swimmers.push({g,y,ph:rnd()*6.28,fish:false});
 return g}
function spinyTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<5;i++){const a=i/5*6.28,c=cyl(0.07,0.13,4.6,MM.spiny,Math.cos(a)*0.34,2.3,Math.sin(a)*0.34,g,9);
  c.rotation.z=Math.cos(a)*0.16;c.rotation.x=-Math.sin(a)*0.16;
  for(let k=0;k<6;k++)sph(0.045,MM.white,Math.cos(a)*0.34+0.09,0.8+k*0.68,Math.sin(a)*0.34,g).castShadow=false}
 for(let i=0;i<4;i++){const lf=sph(0.5,MM.leaf,(i%2?1:-1)*0.55,4.75+(i>1?0.4:0),(i<2?0.3:-0.3),g);lf.scale.y=0.55}
 return g}
function baobab(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const tr=cyl(0.62,1.0,4.4,MM.bark,0,2.2,0,g,18);tr.scale.z=0.88;
 for(let i=0;i<6;i++){const a=i/6*6.28,br=cyl(0.1,0.2,2.3,MM.bark,Math.cos(a)*0.95,5.1,Math.sin(a)*0.95,g,9);
  br.rotation.z=Math.cos(a)*0.85;br.rotation.x=-Math.sin(a)*0.85;
  const lf=sph(0.72,MM.leaf,Math.cos(a)*1.75,5.95,Math.sin(a)*1.75,g);lf.scale.y=0.6}
 return g}
function dryFloor(parent){
 const ground=box(26,0.4,16,MM.sand,0,-0.22,-3.5,parent);ground.castShadow=false;
 for(let i=0;i<34;i++){const t=sph(0.16+rnd()*0.3,i%2?MM.dry:MM.leaf3,-11+rnd()*22,0.06,-1.5-rnd()*6,parent);t.scale.y=0.5}
 for(let i=0;i<22;i++){const t=sph(0.12+rnd()*0.22,i%2?MM.dry:MM.leaf2,-8+rnd()*16,0.05,2.2+rnd()*1.6,parent);t.scale.y=0.5}
 for(let i=0;i<12;i++){const r=sph(0.2+rnd()*0.42,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.1,-2-rnd()*5.5,parent);r.scale.y=0.62}
 spinyTree(parent,-8.8,-6.8,1.15);spinyTree(parent,9.0,-7.0,1.3);spinyTree(parent,-4.2,-10.5,1.5);spinyTree(parent,5.0,-11,1.6);
 baobab(parent,0.2,-13.8,1.55);baobab(parent,-10.5,-11.5,1.1);
 // hero vertical trunks sifakas cling to
 for(const [tx,tz,tr] of [[3.1,-4.6,0.3],[-3.4,-5.2,0.27],[6.6,-5.8,0.25]]){
  cyl(tr,tr*1.3,7.6,MM.bark,tx,3.6,tz,parent,16);
  const br=cyl(0.08,0.13,3.8,MM.bark,tx+0.9,5.9,tz,parent,10);br.rotation.z=Math.PI/2-0.14;
  const can=sph(1.45,MM.leaf,tx,7.6,tz,parent);can.scale.y=0.7}
 for(const dx of[-5.6,-4.85]){box(0.72,0.72,0.72,MM.wood2,dx,0.38,-1.9,parent);box(0.76,0.1,0.76,MM.wood,dx,0.78,-1.9,parent)}
 for(const dx of[5.0,5.75]){cyl(0.3,0.3,0.85,dx<5.4?MM.teal:MM.orange,dx,0.45,-1.9,parent,18);cyl(0.32,0.32,0.09,MM.steel,dx,0.9,-1.9,parent,18)}
 for(let i=0;i<14;i++){const lf=sph(0.09,MM.leaf2,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.6,0.25,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<10;i++){const b=sph(0.035+rnd()*0.04,MM.glow,-6+rnd()*12,0.7+rnd()*3.0,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 hero sideways hop
const setA=new THREE.Group();scene.add(setA);
{dryFloor(setA);
 sifaka(setA,2.35,1.66,-3.9,1.25,0.08,'hop');
 sifaka(setA,-3.0,1.35,-4.6,1.0,-0.12,'hop');
 sifaka(setA,3.1,3.0,-5.25,0.85,0.05,'cling');
 board('DANCES SIDEWAYS?!',-6.9,5.2,-4.2,0.18,0.95,setA,'ARMS UP, HOP HOP');
 board('NOT A MONKEY',7.0,5.2,-4.2,-0.18,0.95,setA,'A MADAGASCAR LEMUR');
 board("VERREAUX'S SIFAKA",0,7.9,-10.8,0,1.02,setA,'DRY WEST + SOUTH')}
// SET B x+40 vertical leap 10m
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{dryFloor(setB);
 sifaka(setB,0.2,3.2,-4.5,1.2,0.45,'leap');
 sifaka(setB,3.1,2.6,-5.25,1.0,0.05,'cling');
 sifaka(setB,-3.4,3.1,-5.85,0.9,-0.1,'cling');
 for(let i=0;i<4;i++){const r=mesh(new THREE.TorusGeometry(0.34+i*0.28,0.028,8,40),MM.ring,-1.2+i*0.9,3.5-Math.abs(i-1.5)*0.28,-4.1,setB);r.rotation.y=1.25;r.castShadow=false;if(i===1)glowLayer=r}
 board('LEAPS 10 METERS!',-6.9,5.3,-4.2,0.18,0.95,setB,'POWERFUL HIND LEGS');
 board('CLINGS UPRIGHT',6.9,5.3,-4.2,-0.18,0.92,setB,'TRUNK TO TRUNK');
 board('TREE ATHLETE FIRST',0,7.9,-10.8,0,1.0,setB,'GROUND DANCER SECOND')}
// SET C x+80 sunbathe + diet + group
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{dryFloor(setC);
 sifaka(setC,2.6,1.25,-3.8,1.25,0.06,'sun');
 sifaka(setC,-2.9,1.05,-4.5,1.0,0.2,'sun');
 sifaka(setC,6.4,2.5,-5.4,0.85,-0.15,'sun');
 sifaka(setC,-6.2,1.3,-5.2,0.8,0.3,'hop');
 const sunBall=sph(0.85,MM.glow,-6.5,7.6,-10.5,setC);sunBall.castShadow=false;
 for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.45+i*0.28,0.028,8,40),MM.ring,2.6,2.4,-3.3,setC);r.rotation.x=0.3;r.castShadow=false;if(i===1)glowLayer=r}
 for(let i=0;i<8;i++){const f=sph(0.14,i%2?MM.orange:MM.yellow,-4.5+i*1.15,0.16,-2.5,setC);f.scale.y=0.85}
 board('MORNING SUNBATH',-6.9,5.3,-4.2,0.18,0.95,setC,'BELLIES TO THE SUN');
 board('LEAVES + BARK + FRUIT',6.9,5.3,-4.2,-0.18,0.9,setC,'SEASONAL MENU');
 board('SHI-FAK!',0,7.9,-10.8,0,1.0,setC,'THAT IS THE NAME')}
// SET D x+120 map Madagascar + CR habitat
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{dryFloor(setD);
 sifaka(setD,3.1,2.8,-5.25,1.1,0.08,'cling');
 sifaka(setD,-3.2,1.45,-4.2,1.05,-0.08,'hop');
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#5e9440';g.strokeStyle='#5e9440';g.lineCap='round';
  // Madagascar island shape (stylised): long tilted island
  g.beginPath();g.moveTo(330,60);g.quadraticCurveTo(470,120,455,300);g.quadraticCurveTo(440,520,330,700);
  g.quadraticCurveTo(250,720,235,540);g.quadraticCurveTo(215,320,250,150);g.quadraticCurveTo(275,70,330,60);g.fill();
  g.fillStyle='#e8a83a';g.beginPath();g.ellipse(285,470,52,150,0.18,0,7);g.fill();
  g.fillStyle='#ffffff';g.textAlign='center';g.font='52px Anton, sans-serif';g.fillText('MADAGASCAR',w/2,745);
  g.font='34px Anton, sans-serif';g.fillText('DRY WEST+SOUTH',300,480)});
 const map=mesh(new THREE.PlaneGeometry(4.4,5.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-3.8,4.0,-8.9,setD);map.castShadow=false;
 box(4.6,5.5,0.12,MM.wood,-3.8,4.0,-9.08,setD);
 for(let i=0;i<5;i++){const sk=sph(0.42,MM.char,4.9+i*0.55,0.34,-2.7-(i%2)*0.4,setD);sk.scale.y=0.8}
 for(let i=0;i<6;i++){cyl(0.05,0.07,0.8,MM.bark,-6.4+i*0.75,0.4,-2.6,setD,8);
  const lf=sph(0.34,MM.leaf2,-6.4+i*0.75,1.05,-2.6,setD);lf.scale.y=0.75}
 board('CRITICALLY ENDANGERED',-6.9,5.6,-4.2,0.15,0.9,setD,'IUCN 2020');
 board('FOREST FRAGMENTS',7.0,5.6,-4.2,-0.15,0.9,setD,'KEEP IT CONNECTED');
 board('PROTECT DRY FOREST',0,8.0,-11.0,0,1.0,setD,'SAVE THE DANCER')}
// panel lompat digenggam Voary
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.34);P.y=0.98;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Ben (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.28,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur pemandu
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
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
const CARDS=[["DANCES SIDEWAYS?!", 285, 72, "#ffe36b"], ["WALK FORWARD?!", 285, 72, "#ffffff"], ["BECAUSE LEGS LEAP TREES", 285, 60, "#7ff2e2"], ["ONLY IN MADAGASCAR", 285, 64, "#ffe36b"], ["A MONKEY?!", 285, 80, "#ffffff"], ["NOT A MONKEY: A LEMUR", 285, 62, "#7ff2e2"], ["WHITE FUR, BLACK FACE", 285, 62, "#ffe36b"], ["OTHER SIFAKAS DIFFER?", 285, 62, "#ffffff"], ["EACH SPECIES DIFFERS", 285, 64, "#ff9a7a"], ["CLINGS UPRIGHT", 285, 72, "#ffe36b"], ["JUST LAUNCHES?!", 285, 72, "#ffffff"], ["LEAPS UP TO 10 METERS", 285, 62, "#7ff2e2"], ["ARMS UP FOR BALANCE", 285, 64, "#ffe36b"], ["HOPPING SAVES ENERGY?", 285, 62, "#ffffff"], ["ALL FOURS IS AWKWARD", 285, 64, "#7ff2e2"], ["ARMS SHORTER THAN LEGS", 285, 60, "#ffe36b"], ["DESIGN TRADE-OFF?", 285, 68, "#ffffff"], ["TREE ATHLETE FIRST", 285, 68, "#7ff2e2"], ["MORNING SUNBATH", 285, 72, "#ffe36b"], ["ARMS WIDE OPEN?", 285, 72, "#ffffff"], ["SOAK UP THE WARMTH", 285, 68, "#7ff2e2"], ["LEAVES, BARK, FRUIT", 285, 68, "#ffe36b"], ["NAME MEANS DANCER?", 285, 64, "#ffffff"], ["SHI-FAK ALARM CALL", 285, 68, "#ff9a7a"], ["FEMALES LEAD", 285, 76, "#ffe36b"], ["LEAD THE TROOP?", 285, 72, "#ffffff"], ["FIRST ACCESS TO FOOD", 285, 64, "#7ff2e2"], ["TOOTHCOMB GROOMING", 285, 64, "#ffe36b"], ["CRITICALLY ENDANGERED?", 285, 60, "#ffffff"], ["IUCN 2020: CRITICAL", 285, 64, "#ff9a7a"], ["HABITAT LOSS + HUNTING", 285, 60, "#ffe36b"], ["LARGEST SIFAKA RANGE?", 285, 62, "#ffffff"], ["FOREST FRAGMENTS", 285, 72, "#7ff2e2"], ["PROTECT DRY FOREST", 285, 68, "#ffe36b"], ["SIDEWAYS DANCER!", 285, 76, "#ffffff"], ["SUBSCRIBE + SHARE!", 300, 80, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80,80,80,120,120,120,120,120,120,120,120,0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]

// ===== ANTI-MONOTON 14 Des 2026 (Kondo 03:41, skill poin 15) =====
// Akar lama: duo posisi sama tiap shot + dialogueFrame menarik semua ke medium sama.
// Baru: 10 mode kamera bicara + 6 mode fokus-hewan (narator), zona sub-lokasi bergilir
// (kiri/tengah/kanan x 4 set habitat), karakter jalan/berbalik/menunjuk, hewan ECU/insert/wide.
const ANIMALF={0:V(2.35,2.3,-3.9),40:V(0.2,3.7,-4.5),80:V(2.6,1.9,-3.8),120:V(3.1,3.4,-5.25)};
const ZONES=[-3.1,0.1,3.1,-1.7,1.8,-2.4,2.5,0.0];
function walkClip(c,t){SR.clipAt(c,'walk',t*1.35+c.phase*3)}
for(let li=0;li<36;li++){const off=OFFS[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li);
  const A=ANIMALF[off].clone();A.x+=off;
  const zx=off+ZONES[li%ZONES.length];
  const S=sp==='finn'?finn:maya;
  window.__keepWide=false;
  let mode='';
  const narr=sp==='narr';
  const nm=Math.floor(li/4)%6, sm=li%10;
  let ax=zx-0.95,az=0.45,ary=0.12,bx=zx+1.1,bz=-0.35,bry=-0.18,walkA=false,walkB=false,props=true;
  if(li===0){mode='HOOK hero-low hewan di belakang';
    duo(off-0.7,0.7,off+1.25,-0.5,0.08,-0.2);camHero(t,li,V(off-0.15,0.82,5.0),V(off-0.2,0.95,4.35),V(off+0.05,1.75,-1.6),V(off+0.1,1.85,-1.9));}
  else if(li===35){mode='CTA crane-wide kerumunan melambai';window.__keepWide=true;
    duo(off-1.2,0.3,off+1.2,-0.2,0.1,-0.12);
    crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
    place(guide,off+2.9,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4);
    camCrane(t,li,V(off+0.4,4.6,9.0),V(off,3.0,7.2),V(off+0.2,1.5,-2.6),V(off+0.3,1.5,-3.0));}
  else if(narr&&nm===0){mode='ECU hewan insert';window.__keepWide=true;props=false;
    duo(A.x-2.6,-0.6,A.x+2.7,-0.9,2.75,-2.75);
    camSnap(t,li,V(A.x+1.9,A.y+0.7,A.z+4.4),V(A.x+1.25,A.y+0.35,A.z+3.1),A.clone(),A.clone());}
  else if(narr&&nm===1){mode='WIDE habitat crane tinggi';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-2.2+(u-0.5)*2.4;az=-0.8;ary=1.35;bx=zx+2.3-(u-0.5)*2.4;bz=-1.5;bry=-1.35;
    duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(off-1.5,7.2,9.5),V(off+0.8,5.6,8.2),V(off+0.2,1.2,-3.4),V(off+0.3,1.3,-3.8));}
  else if(narr&&nm===2){mode='INSERT tanah rendah kaki-cakar-paruh';window.__keepWide=true;props=false;
    duo(A.x-3.0,0.2,A.x+3.1,-0.3,2.6,-2.6);
    const low=V(A.x,Math.max(0.45,A.y-1.15),A.z);
    camHero(t,li,V(A.x-2.3,0.38,A.z+4.6),V(A.x-1.7,0.5,A.z+3.6),low,low.clone());}
  else if(narr&&nm===3){mode='OTS punggung duo ke hewan';window.__keepWide=true;props=false;
    duo(A.x-1.15,1.15,A.x+1.2,0.95,Math.PI-0.25,Math.PI+0.25);
    camOTS(t,li,V(A.x+0.3,2.15,3.6),V(A.x+0.15,2.0,2.9),A.clone(),A.clone());}
  else if(narr&&nm===4){mode='TOP crane turun hewan+duo';window.__keepWide=true;walkA=true;props=false;
    ax=zx-1.6+(u-0.5)*2.0;az=-1.2;ary=1.2;bx=zx+1.7;bz=-0.4;bry=-0.5;
    duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(off+0.6,9.0,2.2),V(off+0.3,7.0,3.4),V(A.x*0.4+off*0.6,0.8,-2.8),V(A.x*0.4+off*0.6,0.9,-3.1));}
  else if(narr){mode='SIDE tracking hewan profil';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-2.4+(u-0.5)*2.6;az=-1.9;ary=1.45;bx=zx+2.5-(u-0.5)*2.6;bz=-2.3;bry=-1.45;
    duo(ax,az,bx,bz,ary,bry);
    camWhip(t,li,V(A.x+6.2,A.y+0.5,A.z+1.6),V(A.x+5.4,A.y+0.3,A.z+2.4),A.clone(),A.clone());}
  else if(sm===0){mode='hero-low zona';duo(ax,az,bx,bz,ary,bry);
    camHero(t,li,V(zx-0.1,0.85,5.4),V(zx-0.15,1.0,4.65),V(zx+0.1,1.9,-2.0),V(zx+0.12,2.0,-2.3));}
  else if(sm===1){mode='side profil dua arah';window.__keepWide=true;props=false;
    ax=zx-1.9;az=-0.7;ary=1.05;bx=zx+1.9;bz=-0.9;bry=-1.05;duo(ax,az,bx,bz,ary,bry);
    camOTS(t,li,V(zx+5.9,1.75,2.6),V(zx+5.2,1.65,2.0),V(zx,1.45,-1.1),V(zx,1.5,-1.3));}
  else if(sm===2){mode='OTS non-pembicara ke hewan';window.__keepWide=true;
    const sx=sp==='maya'?zx-0.6:zx+0.7;
    duo(zx-0.6,0.35,zx+0.85,-0.55,sp==='maya'?0.35:Math.PI-0.3,sp==='finn'?-0.35:Math.PI+0.3);
    camOTS(t,li,V(sx+(sp==='maya'?-2.5:2.5),1.85,3.3),V(sx+(sp==='maya'?-2.1:2.1),1.75,2.7),V(A.x*0.55+sx*0.45,1.9,-2.6),V(A.x*0.55+sx*0.45,1.95,-2.9));}
  else if(sm===3){mode='crane tinggi duo berjalan berpisah';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.4-(u-0.5)*2.2;az=-0.5;ary=-1.25;bx=zx+1.5+(u-0.5)*2.2;bz=-1.1;bry=1.25;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx+0.6,6.4,8.6),V(zx+0.2,4.8,7.2),V(zx+0.2,1.1,-2.8),V(zx+0.3,1.2,-3.2));}
  else if(sm===4){mode='ground-low mendongak';duo(ax,az-0.4,bx,bz-0.4,ary,bry);
    camHero(t,li,V(zx+1.6,0.32,4.9),V(zx+1.25,0.45,4.1),V(zx+0.1,2.15,-2.2),V(zx+0.1,2.25,-2.5));}
  else if(sm===5){mode='ECU pembicara kiri hewan blur';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camSnap(t,li,V(sx-1.55,1.95,sz+3.5),V(sx-1.25,1.85,sz+2.8),V(sx+0.25,1.72,sz-0.6),V(sx+0.28,1.76,sz-0.8));}
  else if(sm===6){mode='dutch-close pembicara kanan';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camDollyZoom(t,li,V(sx+1.7,1.35,sz+3.1),V(sx+2.15,1.55,sz+4.0),V(sx-0.15,1.62,sz-0.7),V(sx-0.2,1.66,sz-0.9));}
  else if(sm===7){mode='wide duo jalan mendekat kamera';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.15;az=-1.7+u*2.1;ary=0.22;bx=zx+1.25;bz=-2.0+u*2.1;bry=-0.22;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx-0.8,3.4,8.8),V(zx-0.4,2.7,7.6),V(zx+0.15,1.25,-1.6),V(zx+0.2,1.35,-1.9));}
  else if(sm===8){mode='reverse dari sisi hewan';window.__keepWide=true;
    duo(ax,az,bx,bz,ary+0.35,bry-0.35);
    const cx=A.x+(A.x>off?-2.6:2.6);
    camOTS(t,li,V(cx,A.y+0.55,A.z+3.0),V(cx*0.96+off*0.04,A.y+0.4,A.z+2.5),V(zx+0.1,1.55,0.2),V(zx+0.1,1.6,0.0));}
  else{mode='whip hewan ke reaksi duo';props=false;
    duo(ax,az,bx,bz,ary,bry);
    camWhip(t,li,V(A.x-1.2,A.y+0.4,A.z+4.2),V(zx+2.4,1.65,4.0),A.clone(),V(zx-0.7,1.55,-0.9));}
  if(walkA)walkClip(maya,t);else idle(maya,t);
  if(walkB)walkClip(finn,t);else idle(finn,t);
  if((off===120||off===80)&&li!==35&&li%3===0){place(guide,zx-3.3,0.25,0.5);idle(guide,t);face(guide,'calm');holdStick(guide)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}
  else if(props){pointAt(maya,A);holdPanel(maya);holdMagnifier(finn)}
  else if(!walkA&&!walkB){pointAt(S,A)}
  shadowR=(mode.includes('WIDE')||mode.includes('crane')||mode.includes('TOP'))?17:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];window.__shotMode=mode;});}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["lemur", "dances", "sideways", "ground", "walk", "forward", "because", "legs", "built", "leaping", "trees", "verreaux", "sifaka", "lives", "only", "madagascar", "dry", "west", "south", "monkey", "forgot", "not", "older", "primate", "branch", "white", "fur", "black", "face", "hands", "mark", "species", "other", "sifakas", "different", "colors", "range", "clings", "upright", "vertical", "trunks", "launches", "air", "powerful", "hind", "leap", "ten", "meters", "arms", "swing", "overhead", "balance", "hops", "hopping", "saves", "energy", "open", "awkward", "shorter", "long", "design", "trade-off", "exactly", "tree", "athlete", "dancer", "morning", "groups", "sunbathe", "bellies", "warm", "sunlight", "sunbathing", "wide", "soak", "warmth", "eat", "leaves", "bark", "flowers", "seasonal", "fruit", "name", "means", "echoes", "sharp", "shi-fak", "alarm", "call", "groups", "thirteen", "dominant", "females", "lead", "troop", "commonly", "first", "access", "food", "toothcomb", "groom", "teeth", "critically", "endangered", "iucn", "listed", "twenty", "habitat", "loss", "charcoal", "farms", "fires", "hunting", "declines", "largest", "range", "forests", "breaking", "fragments", "protecting", "connected", "protect", "believe", "subscribe", "share", "dancing"]);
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
 const w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92*(window.__keepWide?0.15:1); // anti-monoton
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
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.38;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){const k=(Math.sin(t*0.9+lp.ph)+1)/2;lp.g.position.x=lp.x+(k-0.5)*2.2;lp.g.position.y=lp.y+Math.sin(k*Math.PI)*0.6;lp.g.rotation.z=(k-0.5)*-0.4}
 for(const hp of HOPPERS){const k=(Math.sin(t*2.4+hp.ph)+1)/2;hp.g.position.x=hp.x+(k-0.5)*1.1;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.4+hp.ph))*0.34;hp.g.rotation.z=Math.sin(t*2.4+hp.ph)*0.13}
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
