// Video 303 Yeti Crab — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#2a7a9e');
scene.fog=new THREE.Fog('#4a9ab2',38,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#dff4ff','#2a5a66',2.7);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.02;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e6e8c',jacket2:'#084a5e',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#f2cf2c'});
const finn=SR.build({...base,jacket:'#b84a2a',jacket2:'#8a3418',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=303;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#123a5e');gr.addColorStop(0.55,'#2a7a9e');gr.addColorStop(1,'#7ac2c9');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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










































// ===== Video 303 sets ref ref-photos/: yeti crab pucat pipih, cheliped panjang setae blond rapat,
// mata tereduksi tanpa pigmen, black smoker, mussel bed, tube worm, Alvin, methane seep =====
const texBasalt=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3d6a72';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#2e565e','#4d7f86','#5f9296','#27484f','#8fb8a8'][i%5];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*30,5+rnd()*16,rnd()*3,0,7);g.fill()}g.globalAlpha=1},7,7);
const texShell=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f2ead8';g.fillRect(0,0,w,h);
 for(let i=0;i<5000;i++){g.strokeStyle=['#e6d9bc','#fffaf0','#d8c8a4','#cbb98e'][i%4];g.globalAlpha=0.5;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+rnd()*16,y+(rnd()-0.5)*5);g.stroke()}g.globalAlpha=1},3,3);
const texChimney=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#2c2c30';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#1c1c20','#3e3a34','#5a4632','#7a5a34','#8c6a3a'][i%5];g.globalAlpha=0.6;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*22,4+rnd()*12,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#0e3a52';g.fillRect(0,0,w,h);g.strokeStyle='#7ff2e2';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // yeti crab top view: pale flattened carapace, long hairy chelipeds forward, walking legs
 g.strokeStyle='#e8dcc0';g.lineCap='round';
 for(const sd of[-1,1]){ // walking legs
  for(let i=0;i<3;i++){g.lineWidth=20;g.beginPath();g.moveTo(w/2+sd*70,330+i*46);
   g.quadraticCurveTo(w/2+sd*190,350+i*60,w/2+sd*225,450+i*36);g.stroke();
   g.strokeStyle='#f6e8c8';g.lineWidth=3;
   for(let k=0;k<10;k++){const px=w/2+sd*(120+k*11),py=345+i*52+k*9;
    g.beginPath();g.moveTo(px,py);g.lineTo(px+sd*26,py+18);g.stroke()}
   g.strokeStyle='#e8dcc0'}}
 for(const sd of[-1,1]){ // long chelipeds up-forward
  g.lineWidth=34;g.beginPath();g.moveTo(w/2+sd*52,300);
  g.quadraticCurveTo(w/2+sd*150,210,w/2+sd*128,96);g.stroke();
  g.fillStyle='#f6efdc';g.beginPath();g.ellipse(w/2+sd*126,78,34,52,sd*0.25,0,7);g.fill();
  g.strokeStyle='#fff3d0';g.lineWidth=4;
  for(let k=0;k<26;k++){const px=w/2+sd*(70+k*3.4),py=292-k*7.6;
   g.beginPath();g.moveTo(px,py);g.lineTo(px+sd*44,py-14);g.stroke()}
  g.strokeStyle='#e8dcc0'}
 g.fillStyle='#f6efdc';g.strokeStyle='#b8a67e';g.lineWidth=6;
 g.beginPath();g.ellipse(w/2,368,104,128,0,0,7);g.fill();g.stroke();
 g.beginPath();g.moveTo(w/2-26,262);g.lineTo(w/2,196);g.lineTo(w/2+26,262);g.closePath();g.fill();g.stroke();
 g.fillStyle='#e8dcc0';for(const sd of[-1,1]){g.beginPath();g.ellipse(w/2+sd*34,268,13,20,0,0,7);g.fill()}
 g.textAlign='center';g.font='58px Anton, sans-serif';g.fillStyle='#ffffff';g.fillText('KIWA HIRSUTA',w/2,h*0.90);
 g.font='52px Anton, sans-serif';g.fillStyle='#ffe36b';g.fillText('HAIRY FARMER?!',w/2,h*0.97);});
const MM={shell:mat('#ffffff',0.85,0,texShell),pale:mat('#ecd9ae',0.85),paleD:mat('#cdb27e',0.9),
 setae:mat('#dcb978',0.95),setaeD:mat('#b98f4e',0.95),cream:mat('#fffaf0',0.9),white:mat('#ffffff',0.85),
 dark:mat('#22262a',0.8),black:mat('#2a2622',0.95),eye:mat('#e8dcc0',0.6),claw:mat('#cbb98e',0.6),
 basalt:mat('#ffffff',0.98,0,texBasalt),basaltD:mat('#2e565e',0.98),chimney:mat('#ffffff',0.98,0,texChimney),
 rock:mat('#5f7f86',0.95),rockD:mat('#3d5a62',0.95),hill:mat('#2a5a72',0.98),hill2:mat('#356a82',0.98),
 mussel:mat('#3a4a5e',0.55),mussel2:mat('#5a6e82',0.55),worm:mat('#e8e2d2',0.85),wormTip:mat('#d93a2b',0.6),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),red:mat('#c83a2a',0.6),
 orange:mat('#e86a10',0.6),wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),
 water:mat('#2a6e9e',0.25),glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.3,roughness:0.08}),
 smoke:new THREE.MeshStandardMaterial({color:'#3a3f44',transparent:true,opacity:0.55,roughness:1}),
 glow:new THREE.MeshStandardMaterial({color:'#ffb03a',emissive:'#c85a10',emissiveIntensity:1.1,roughness:0.4}),
 bact:new THREE.MeshStandardMaterial({color:'#ffe9a8',emissive:'#a87f1e',emissiveIntensity:0.55,roughness:0.7})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
function setaeTuft(parent,x,y,z,n=14,len=0.34,spread=0.16){
 for(let i=0;i<n;i++){const a=rnd()*6.28,tilt=0.5+rnd()*0.8;
  const c=mesh(new THREE.ConeGeometry(0.022,len*(0.7+rnd()*0.6),5),i%3?MM.setae:MM.setaeD,
   x+Math.cos(a)*spread*rnd(),y+len*0.32,z+Math.sin(a)*spread*rnd(),parent);
  c.rotation.set(Math.sin(a)*tilt,0,Math.cos(a)*tilt);c.castShadow=false}}
function yeticrab(parent,x,z,s=1,ry=0,coat='wild',pose='stand',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const wave=(pose==='wave');
 // flattened pyriform carapace, pale unpigmented
 const body=sph(0.62,MM.shell,0,0.52,0,g);body.scale.set(0.92,0.42,1.12);
 const dome=sph(0.5,MM.pale,0,0.62,-0.08,g);dome.scale.set(0.85,0.38,1.0);
 const rostrum=mesh(new THREE.ConeGeometry(0.14,0.42,10),MM.pale,0,0.56,0.78,g);
 rostrum.rotation.x=Math.PI/2+0.18;rostrum.scale.set(1,1,0.45);
 // strongly reduced eyes: tiny pale membranous bumps, NO pigment
 for(const sd of[-1,1]){const e=sph(0.055,MM.eye,sd*0.16,0.6,0.62,g);e.scale.set(1,0.8,1.3)}
 // long antennae
 for(const sd of[-1,1])limbTube(g,[[sd*0.1,0.58,0.66],[sd*0.42,0.72,1.15],[sd*0.62,0.6,1.6]],0.016,MM.paleD);
 // tucked abdomen hint at rear
 const abd=sph(0.4,MM.paleD,0,0.4,-0.62,g);abd.scale.set(0.8,0.35,0.7);
 // LONG chelipeds forward (>2x carapace feel) + pincers, dense blond setae
 for(const sd of[-1,1]){
  const lift=wave?0.55+0.12*sd:0.12;
  limbTube(g,[[sd*0.34,0.5,0.42],[sd*0.62,0.55+lift*0.5,0.95],[sd*0.58,0.62+lift,1.5]],0.11,MM.pale);
  limbTube(g,[[sd*0.58,0.62+lift,1.5],[sd*0.52,0.68+lift,1.95]],0.09,MM.pale);
  const palm=sph(0.17,MM.pale,sd*0.52,0.7+lift,2.08,g);palm.scale.set(0.75,0.6,1.5);
  for(const fg of[-1,1]){const fin=mesh(new THREE.ConeGeometry(0.055,0.34,8),MM.claw,
    sd*0.52+fg*0.06,0.7+lift,2.42,g);fin.rotation.x=Math.PI/2+fg*0.16}
  setaeTuft(g,sd*0.6,0.62+lift*0.5,1.0,34,0.52,0.15);
  setaeTuft(g,sd*0.57,0.7+lift,1.55,34,0.54,0.14);
  setaeTuft(g,sd*0.52,0.78+lift,2.05,24,0.44,0.12);
  // bacteria glow dots in setae
  for(let i=0;i<7;i++){const b=sph(0.028,MM.bact,sd*(0.5+rnd()*0.16),0.72+lift*(0.5+rnd()*0.5),1.0+rnd()*1.1,g);b.castShadow=false}
 }
 // walking legs 3 pairs, jointed, setae fringe, feet on ground
 for(const sd of[-1,1])for(let i=0;i<3;i++){
  const hz=0.34-i*0.36, stride=(pose==='walk'?(i%2?0.18:-0.18):0);
  limbTube(g,[[sd*0.44,0.48,hz],[sd*0.92,0.62,hz-0.1],[sd*1.12,0.06,hz+stride]],0.065,MM.pale);
  const foot=mesh(new THREE.ConeGeometry(0.045,0.22,7),MM.claw,sd*1.14,0.05,hz+stride+0.08,g);
  foot.rotation.x=Math.PI/2+0.4;
  setaeTuft(g,sd*0.9,0.6,hz-0.08,16,0.38,0.12)}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function smoker(parent,x,z,s=1,active=true){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const base=mesh(new THREE.ConeGeometry(1.5,2.2,9),MM.chimney,0,1.1,0,g);base.scale.z=0.85;
 const mid=mesh(new THREE.ConeGeometry(0.95,2.6,9),MM.chimney,0.15,3.0,0,g);mid.rotation.z=0.08;
 const top=mesh(new THREE.ConeGeometry(0.55,1.8,8),MM.chimney,0.3,4.9,0,g);top.rotation.z=0.12;
 for(let i=0;i<14;i++){const r=sph(0.16+rnd()*0.3,i%3?MM.rockD:MM.orange,(rnd()-0.5)*2.2,0.3+rnd()*3.6,(rnd()-0.5)*1.6,g);r.scale.y=0.7}
 if(active){const mouth=sph(0.34,MM.glow,0.38,5.75,0,g);mouth.scale.y=0.5;mouth.castShadow=false;
  for(let i=0;i<9;i++){const sm=sph(0.42+i*0.13,MM.smoke,0.4+Math.sin(i*1.3)*0.35,6.1+i*0.62,(rnd()-0.5)*0.4,g);
   sm.scale.y=0.75;sm.castShadow=false;bubbles.push({m:sm,y:sm.position.y,ph:rnd()*6.28})}}
 return g}
function musselBed(parent,x,z,n=26){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 for(let i=0;i<n;i++){const mx=(rnd()-0.5)*3.4,mz=(rnd()-0.5)*2.0;
  const sh=sph(0.16+rnd()*0.1,i%2?MM.mussel:MM.mussel2,mx,0.14,mz,g);
  sh.scale.set(0.55,0.5,1.5);sh.rotation.y=rnd()*3.14;sh.rotation.z=0.35}
 return g}
function tubeWorms(parent,x,z,n=18){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 for(let i=0;i<n;i++){const wx=(rnd()-0.5)*2.6,wz=(rnd()-0.5)*1.6,wh=0.6+rnd()*0.8;
  cyl(0.035,0.05,wh,MM.worm,wx,wh/2,wz,g,7);
  const tip=sph(0.07,MM.wormTip,wx,wh+0.05,wz,g);tip.scale.y=0.7}
 return g}
function alvin(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,1.35,z);g.rotation.y=ry;g.scale.setScalar(1.3);parent.add(g);
 const hull=sph(1.05,MM.white,0,0,0,g);hull.scale.set(1.0,0.92,1.55);
 const sail=box(0.9,0.62,1.1,MM.orange,0,0.92,-0.15,g);
 box(1.5,0.34,2.2,MM.orange,0,-0.82,0,g);
 for(const sd of[-1,1]){const port=cyl(0.21,0.21,0.1,MM.dark,sd*0.42,0.12,1.42,g,18);port.rotation.x=Math.PI/2;
  const gl=cyl(0.16,0.16,0.05,MM.glass,sd*0.42,0.12,1.48,g,18);gl.rotation.x=Math.PI/2;gl.castShadow=false;
  const lamp=cyl(0.11,0.14,0.2,MM.steel,sd*0.78,-0.3,1.3,g,12);lamp.rotation.x=Math.PI/2;
  const beam=mesh(new THREE.ConeGeometry(0.55,2.6,14),new THREE.MeshStandardMaterial({color:'#fff3c0',transparent:true,opacity:0.16,roughness:1}),
   sd*0.78,-0.55,2.7,g);beam.rotation.x=-Math.PI/2-0.18;beam.castShadow=false;
  limbTube(g,[[sd*0.5,-0.7,1.0],[sd*0.85,-1.05,1.7],[sd*0.7,-0.9,2.25]],0.07,MM.steel);
  box(0.3,0.12,0.42,MM.dark,sd*0.7,-0.88,2.4,g)}
 const prop=cyl(0.5,0.5,0.14,MM.dark,0,0,-1.72,g,18);prop.rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const bl=box(0.12,0.95,0.05,MM.steel,0,0,-1.82,g);bl.rotation.z=i*2.09}
 swimmers.push({g,y:1.35,ph:rnd()*6.28,fish:false});
 return g}
function deep(parent,kind='vent'){
 const ground=box(32,0.4,19,MM.basalt,0,-0.22,-3.5,parent);ground.castShadow=false;
 // pillow basalt mounds
 for(let i=0;i<26;i++){const px=-14+rnd()*28,pz=-9.5+rnd()*11;
  if(Math.abs(px)<2.8&&pz>-1.8)continue;
  const p=sph(0.5+rnd()*0.9,i%2?MM.rock:MM.basaltD,px,0.12,pz,parent);p.scale.set(1.25,0.45,1)}
 for(let i=0;i<16;i++){const r=sph(0.18+rnd()*0.42,i%2?MM.rock:MM.rockD,-13+rnd()*26,0.1,-2.6-rnd()*6.5,parent);r.scale.y=0.6}
 // backdrop ridge silhouettes + light rays
 for(let i=0;i<5;i++){const px=-24+i*12,ph=7+((i*53)%4);
  const hill=mesh(new THREE.ConeGeometry(8.5,ph,8),i%2?MM.hill:MM.hill2,px,ph/2-1.8,-25-i*1.4,parent);
  hill.castShadow=false;hill.scale.z=0.7}
 for(let i=0;i<4;i++){const ray=mesh(new THREE.ConeGeometry(1.6,15,10),
   new THREE.MeshStandardMaterial({color:'#cfeef2',transparent:true,opacity:0.07,roughness:1}),
   -9+i*6,7.5,-13,parent);ray.rotation.z=0.22;ray.castShadow=false}
 // marine snow
 for(let i=0;i<26;i++){const lf=sph(0.035+rnd()*0.04,MM.white,-8+rnd()*16,1.2+rnd()*5.5,-5+rnd()*5,parent);
  lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<10;i++){const b=sph(0.03+rnd()*0.045,MM.glass,-7+rnd()*14,0.6+rnd()*3.4,-4.5-rnd()*3,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}
 if(kind==='vent'){smoker(parent,-4.9,-6.9,1.05,true);smoker(parent,5.7,-7.5,0.85,true);
  musselBed(parent,-3.6,-5.2,30);musselBed(parent,4.8,-5.8,24);tubeWorms(parent,2.6,-6.4,20);tubeWorms(parent,-5.4,-4.4,14)}
 if(kind==='alvin'){smoker(parent,6.8,-8.2,0.9,false);smoker(parent,-7.6,-9.0,0.65,true);
  alvin(parent,-3.5,-5.4,0.55);musselBed(parent,3.8,-5.4,26);tubeWorms(parent,-1.8,-6.8,16)}
 if(kind==='ecu'){smoker(parent,-7.0,-8.4,0.75,true);tubeWorms(parent,-3.4,-4.6,26);
  tubeWorms(parent,4.2,-5.0,22);musselBed(parent,0.6,-6.6,30);
  // giant setae strands foreground sides (ECU garden feel)
  for(const sd of[-1,1])for(let i=0;i<9;i++)
   limbTube(parent,[[sd*(4.6+rnd()*1.4),0,-2.6-rnd()*1.6],[sd*(4.2+rnd()),1.4+rnd(),-2.9-rnd()],[sd*(4.8+rnd()),2.6+rnd()*1.2,-3.2]],0.035,MM.setae)}
 if(kind==='seep'){ // carbonate rocks + seep shimmer, no smoker
  for(let i=0;i<10;i++){const c=sph(0.7+rnd()*0.8,i%2?MM.cream:MM.rock,-11+i*2.4,0.3,-7.6-rnd()*2.4,parent);c.scale.set(1.3,0.55,1)}
  musselBed(parent,-4.2,-5.0,28);tubeWorms(parent,5.0,-5.6,18);
  for(let i=0;i<14;i++){const b=sph(0.05+rnd()*0.06,MM.glass,-5+rnd()*10,0.4+rnd()*2.6,-4.6-rnd()*2.4,parent);
   b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}}
function cameraTrap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.1,2.2,MM.steel,0,1.1,0,g,8);
 box(0.52,0.68,0.34,MM.yellow,0,1.5,0.2,g);
 const lens=cyl(0.13,0.16,0.16,MM.dark,0,1.58,0.42,g,16);lens.rotation.x=Math.PI/2;
 const gl=cyl(0.1,0.1,0.04,MM.glass,0,1.58,0.52,g,16);gl.rotation.x=Math.PI/2;gl.castShadow=false;
 for(let i=0;i<6;i++)sph(0.04,MM.glow,-0.16+(i%3)*0.16,1.86-((i/3)|0)*0.15,0.4,g);
 box(0.6,0.34,0.4,MM.orange,0,0.35,0.1,g);
 return g}
function rangerPost(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 // seafloor observatory frame + sensor mast (protect set)
 for(const sx of[-1.1,1.1])for(const sz of[-0.8,0.8])cyl(0.06,0.08,1.5,MM.steel,sx,0.75,sz,g,8);
 box(2.8,0.14,2.1,MM.steel,0,1.55,0,g);
 box(1.1,0.8,0.8,MM.yellow,-0.6,2.0,0,g);
 const dome=sph(0.42,MM.glass,0.65,2.05,0,g);dome.castShadow=false;
 cyl(0.04,0.05,2.4,MM.steel,1.15,2.6,-0.6,g,8);
 sph(0.11,MM.glow,1.15,3.85,-0.6,g);
 box(0.8,0.5,0.45,MM.orange,0.2,1.9,0.55,g);
 return g}
// SET A x0 vent hook: yeti crab utuh kanan cheliped berbulu + smoker
const setA=new THREE.Group();scene.add(setA);
{deep(setA,'vent');
 yeticrab(setA,1.85,-3.5,1.42,-0.55,'wild','stand',0);
 yeticrab(setA,-4.6,-5.9,0.85,1.15,'wild','walk',0);
 yeticrab(setA,6.1,-6.6,0.7,-1.0,'wild','stand',0);
 cameraTrap(setA,-3.2,-4.3,0.5);cameraTrap(setA,4.7,-5.2,-0.6);
 board('HAIRY FARMER?!',-6.9,5.4,-4.2,0.18,0.85,setA,'ARMS ARE A FARM');
 board('KIWA HIRSUTA',7.0,5.4,-4.2,-0.18,0.85,setA,'2,200 METRES DOWN');
 board('NO SUNLIGHT',0,8.4,-11.0,0,0.92,setA,'VENTS FEED LIFE')}
// SET B x+40 Alvin discovery 2005
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{deep(setB,'alvin');
 yeticrab(setB,-1.9,-3.9,1.34,-0.5,'wild','stand',0);
 yeticrab(setB,4.7,-5.7,0.8,1.2,'wild','walk',0);
 yeticrab(setB,-5.9,-6.7,0.65,-1.1,'wild','stand',0);
 cameraTrap(setB,2.8,-4.5,-0.5);
 board('FOUND IN 2005',-6.9,5.5,-4.2,0.18,0.92,setB,'BRAND NEW FAMILY');
 board('SOUTH OF EASTER ISLAND',6.9,5.5,-4.2,-0.18,0.85,setB,'ALVIN FOUND IT');
 board('15 CENTIMETRES',0,8.4,-11.0,0,0.85,setB,'NOT FUR: SETAE')}
// SET C x+80 ECU setae bakteri + mata tereduksi
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{deep(setC,'ecu');
 yeticrab(setC,0.95,-3.55,1.5,-0.5,'wild','stand',0);
 yeticrab(setC,4.5,-5.4,0.78,1.15,'wild','walk',0);
 yeticrab(setC,-4.1,-5.6,0.62,-0.9,'wild','stand',0);
 cameraTrap(setC,-2.6,-3.3,0.6);
 board('BACTERIA GARDEN',-6.9,5.5,-4.2,0.18,0.9,setC,'CHEMICAL ENERGY');
 board('REDUCED EYES',6.9,5.5,-4.2,-0.18,0.92,setC,'THOUGHT TO BE BLIND');
 board('CHEMOSYNTHESIS',0,8.5,-11.0,0,0.85,setC,'NOT PHOTOSYNTHESIS')}
// SET D x+120 seep puravida dancing + protect
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{deep(setD,'seep');
 yeticrab(setD,2.1,-4.2,1.3,-0.55,'wild','wave',0);
 yeticrab(setD,-4.8,-6.0,0.8,1.2,'wild','wave',0);
 yeticrab(setD,5.9,-6.4,0.62,-0.9,'wild','stand',0);
 rangerPost(setD,6.0,-6.6,-0.4);cameraTrap(setD,-2.4,-3.1,0.5);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#0e3a52';g.fillRect(0,0,w,h);
  g.fillStyle='#2a7a9e';g.beginPath();g.ellipse(w/2,360,270,300,0,0,7);g.fill();
  g.fillStyle='#ffe36b';for(const [x,y] of [[320,300],[180,430],[430,500],[250,560],[470,240],[140,250]]){
   g.beginPath();g.arc(x,y,17,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='50px Anton, sans-serif';g.fillText('FIVE KIWA SPECIES',w/2,736);
  g.font='42px Anton, sans-serif';g.fillText('VENTS + SEEPS',w/2,64)});
 const map=mesh(new THREE.PlaneGeometry(3.1,3.7),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.6,3.7,-8.9,setD);map.castShadow=false;
 box(3.3,3.9,0.12,MM.wood,-6.6,3.7,-9.08,setD);
 board('DANCING FOR DINNER',6.9,5.7,-4.2,-0.15,0.9,setD,'COMB-LIKE MOUTHPARTS');
 board('NOT EVALUATED',-6.9,6.1,-4.2,0.15,0.88,setD,'UNKNOWN IS NOT SAFE');
 board('PROTECT THE VENTS',0,8.5,-11.0,0,0.95,setD,'BEFORE MINING')}


// panel kucing digenggam Sari
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.55);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Right',P.clone().addScaledVector(sd,-0.08).addScaledVector(f,0.16).add(V(0,-0.3,0)),dirW(c,-1,-0.4,0.3))}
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
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.54);P.y=0.98;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Left',P.clone().addScaledVector(sd,0.22).addScaledVector(f,0.06).add(V(0,-0.1,0)),dirW(c,1,-0.3,0.4));
 arm(c,'Right',P.clone().addScaledVector(sd,-0.18).addScaledVector(f,0.1).add(V(0,-0.22,0)),dirW(c,-1,-0.4,0.3))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Right',P.clone().addScaledVector(f,0.05).add(V(0,0.12,0)),dirW(c,-1,-0.4,0.3))}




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
const CARDS=[["HAIRY FARMER?!", 165, 58, "#ffe36b"], ["ARMS ARE A FARM?!", 165, 56, "#ffffff"], ["BECAUSE: BACTERIA", 165, 60, "#7ff2e2"], ["2,200 METRES DOWN", 165, 58, "#ffe36b"], ["NO SUNLIGHT?!", 165, 66, "#ffffff"], ["VENTS FEED LIFE", 165, 62, "#7ff2e2"], ["FOUND IN 2005", 165, 64, "#ffe36b"], ["NEW FAMILY?!", 165, 66, "#ffffff"], ["NEVER SEEN BEFORE", 165, 58, "#ff9a5a"], ["SOUTH OF EASTER ISLAND", 165, 48, "#ffe36b"], ["15 CM FUR COAT?", 165, 60, "#ffffff"], ["NOT FUR: SETAE", 165, 62, "#ff9a5a"], ["REDUCED EYES", 165, 64, "#7ff2e2"], ["BASICALLY BLIND?", 165, 58, "#ffffff"], ["THOUGHT TO BE", 165, 64, "#ffe36b"], ["VENT CHEMICALS", 165, 62, "#7ff2e2"], ["CHEMOSYNTHESIS?!", 165, 58, "#ffffff"], ["CHEMICAL ENERGY", 165, 60, "#ffe36b"], ["COUSIN WAVES CLAWS", 165, 54, "#7ff2e2"], ["DANCING FOR DINNER?!", 165, 52, "#ffffff"], ["FEED THE GARDEN", 165, 60, "#ff9a5a"], ["COMB MOUTHPARTS", 165, 60, "#ffe36b"], ["COMBS ITS LUNCH?!", 165, 56, "#ffffff"], ["MAIN FOOD: BACTERIA", 165, 52, "#ff9a7a"], ["STILL BEING TESTED", 165, 54, "#7ff2e2"], ["DO NOT OVERSELL", 165, 58, "#ffffff"], ["LIKELY, NOT PROVEN", 165, 56, "#ffe36b"], ["FIVE KIWA SPECIES", 165, 56, "#7ff2e2"], ["ANTARCTICA TO COSTA RICA", 165, 44, "#ffffff"], ["VENTS + SEEPS", 165, 64, "#ffe36b"], ["NOT EVALUATED", 165, 62, "#ff9a5a"], ["UNKNOWN = SAFE?", 165, 62, "#ffffff"], ["MINING THREAT", 165, 64, "#ff9a7a"], ["PROTECT THE VENTS", 165, 56, "#7ff2e2"], ["HAIRY FARMER BELOW", 165, 54, "#ffffff"], ["SHARE THE YETI CRAB", 165, 54, "#ffe36b"]]
const OFFS=[0, 0, 40, 0, 0, 80, 40, 40, 120, 40, 40, 0, 80, 80, 120, 80, 80, 40, 120, 120, 0, 120, 120, 80, 0, 0, 120, 40, 40, 0, 80, 80, 120, 120, 0, 0]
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
  // speaker besar menghadap/3-4 ke kamera, wajah+lip-sync terbaca (bukan profil)
  if(sp==='maya'){maya.root.rotation.y=0.16*mx;finn.root.rotation.y*=0.45}
  else if(sp==='finn'){finn.root.rotation.y=-0.16*mx;maya.root.rotation.y*=0.45}
  else{maya.root.rotation.y*=0.45;finn.root.rotation.y*=0.45}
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
  else if(li===35){place(guide,off+3.6,-1.1,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.18,2.78,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.7,0.95,-3.4));panel.visible=false;camHero(t,li,V(0.05,1.0,7.2),V(0.1,1.08,6.5),V(0.35,1.35,-2.6),V(0.4,1.4,-2.8))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-5.7,2.9,4.7),V(off-5.2,2.6,3.9),V(off-1.9,0.8,-3.9),V(off-1.85,0.85,-4.0))}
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
const KEYWORDS=new Set(["farms", "farm", "because", "bacteria", "metres", "sunlight", "vents", "discovered", "family", "never", "alvin", "fur", "setae", "eyes", "blind", "darkness", "chemicals", "chemosynthesis", "chemical", "waves", "dancing", "waving", "harvests", "combs", "evidence", "tested", "oversell", "likely", "species", "antarctica", "cousins", "evaluated", "unknown", "mining", "protect", "guard", "subscribe"]);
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
 const tanF=Math.tan(fov*Math.PI/360);
 // fit head-top..feet (tinggi ~2,1 unit) dengan margin: kaki+sepatu wajib terlihat
 const dFit=1.18/tanF;
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.05,0.38);dir.normalize();
 camera.updateMatrixWorld(true);
 const hn0=head.clone().project(camera);
 const feet0=c.root.position.clone().project(camera);
 const top0=head.clone();top0.y+=0.3;const tp0=top0.project(camera);
 const crop=clamp(Math.max((Math.abs(hn0.x)-0.4)/0.3,(-0.8-feet0.y)/0.35,(tp0.y-0.86)/0.3));
 const excess=clamp((dist-dFit*1.55)/(dFit*0.8));
 const w=(li===0?0:1)*eio(clamp(prog(t,li)/0.22))*clamp(Math.max(crop,excess))*0.94;
 const need=w>0.02;
 if(need){const mid=head.clone();mid.y-=0.78;
  const pos=mid.clone().addScaledVector(dir,Math.max(Math.min(dist,dFit*1.35),dFit));pos.y=Math.max(pos.y,mid.y+0.15);
  look(vl(cam0,pos,w),vl(focus,mid,w),fov,(window.__cam&&window.__cam.roll)||0)}
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],feetNdcY:+fp.y.toFixed(3),dist:+camera.position.distanceTo(head).toFixed(2),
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
