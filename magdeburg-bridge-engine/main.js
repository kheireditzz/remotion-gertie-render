// Video 181 Magdeburg Water Bridge — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=['inga','bram','inga','inga','bram','narr','narr','bram','inga','narr','bram','inga','narr','bram','inga','narr','bram','inga','narr','bram','inga','narr','inga','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#87a8b8');
scene.fog=new THREE.Fog('#a8bfc4',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',2.05);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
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
const FACES={calm:g=>{lidEyes(g);mFrownS(g)},talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17120e',flatCloth:true,noodle:true,mitten:true};
// inga=pahlawan engineer oranye hi-vis+cap, bram=peragu kapten navy+beret
const inga=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'cap',hatCol:'#e86a10'});
const bram=SR.build({...base,jacket:'#1c3a5e',jacket2:'#12263e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#0f2036'],hat:'beret',hatCol:'#0f2036'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[inga,bram,...crowd];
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
let seed=181;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e6a8e');gr.addColorStop(0.55,'#7aa4ae');gr.addColorStop(1,'#e0bc84');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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
// kapal kargo realistis: lambung runcing, dek, kontainer, wheelhouse jendela, mast, railing, wake
function cargoShip(parent,hullMat,scale=1){const g=new THREE.Group();g.scale.setScalar(scale);parent.add(g);
 const hull=box(5.6,0.85,1.5,hullMat,0,0.1,0,g);
 const bow=mesh(new THREE.CylinderGeometry(0.75,0.75,0.85,3,1),hullMat,3.15,0.1,0,g);bow.rotation.y=Math.PI;bow.scale.set(1.15,1,1);
 box(5.7,0.14,1.56,M.dark,0,0.58,0,g); // gunwale
 box(5.5,0.1,1.34,M.wood2,-0.1,0.62,0,g); // dek
 const contCols=['#d93a2b','#2a65a8','#2e8a4e','#e86a10','#7a4c9e','#c9a516'];
 for(let i=0;i<4;i++){const c=box(1.05,0.62,1.15,mat(contCols[i],0.65,0.2),-1.9+i*1.12,0.98,0,g);
  for(let k=0;k<4;k++)box(0.05,0.56,1.17,M.dark,-2.28+i*1.12+k*0.26,0.98,0,g)}
 // wheelhouse putih + jendela gelap + atap + cerobong
 box(0.95,0.95,1.25,M.white,-2.95,1.12,0,g);box(1.05,0.1,1.35,M.dark,-2.95,1.65,0,g);
 for(let i=0;i<3;i++)box(0.06,0.34,0.3,mat('#16242e',0.25,0.4),-2.45,1.3,-0.4+i*0.4,g);
 box(0.7,0.3,0.06,mat('#16242e',0.25,0.4),-2.95,1.32,0.64,g);box(0.7,0.3,0.06,mat('#16242e',0.25,0.4),-2.95,1.32,-0.64,g);
 cyl(0.14,0.17,0.7,M.dark,-3.25,1.95,0.3,g,12);cyl(0.15,0.15,0.12,M.red,-3.25,2.28,0.3,g,12);
 cyl(0.035,0.05,1.9,M.steel,2.5,1.5,0,g,8);const fl=box(0.55,0.34,0.03,M.red,2.82,2.25,0,g);flags.push(fl);
 railing(g,-2.3,2.7,1.05,0.72);railing(g,-2.3,2.7,1.05,-0.72);
 for(let i=0;i<7;i++){const wk=sph(0.16+rnd()*0.14,M.white,-3.6-i*0.42,-0.28,(rnd()-0.5)*0.9,g);wk.scale.y=0.35;wk.castShadow=false}
 return g}
// SET A jembatan: platform walkway y=0, trough z=-4.6 air y=2.05, Elbe bawah y=-3.1
const bridge=new THREE.Group();scene.add(bridge);let shipTop=null,shipLow=null;
{const plat=box(17,0.5,4.4,M.pave,0,-0.25,0.9,bridge); // walkway tempat berdiri, kaki y=0
 const grassL=box(46,0.4,30,M.grass,0,-3.5,-16,bridge);grassL.castShadow=false;
 const elbe=box(11,0.18,34,M.water,3.2,-3.05,-15,bridge);elbe.castShadow=false; // Elbe tegak lurus di bawah
 box(46,0.16,7,M.water,0,-3.28,-4.6,bridge).castShadow=false;
 // trough: dinding pucat + air + tepi walkway kedua sisi
 box(30,0.8,0.28,M.pale,0,1.45,-3.15,bridge);box(30,1.15,0.28,M.pale,0,1.62,-6.05,bridge);
 const tw=box(30,0.16,2.7,M.water,0,2.08,-4.6,bridge);tw.castShadow=false;
 box(30,0.22,0.7,M.conc2,0,2.28,-3.0,bridge);box(30,0.22,0.7,M.conc2,0,2.28,-6.2,bridge);
 railing(bridge,-14,14,2.85,-2.85);railing(bridge,-14,14,2.85,-6.35);
 // truss segitiga gelap di sisi depan trough (ref aerial)
 box(30,0.24,0.2,M.steel,0,1.02,-2.95,bridge);box(30,0.24,0.2,M.steel,0,0.05,-2.95,bridge);
 for(let x=-14.4;x<14.5;x+=1.6){const d=box(0.13,1.25,0.13,M.steel,x+0.4,0.53,-2.95,bridge);d.rotation.z=0.72;
  const d2=box(0.13,1.25,0.13,M.steel,x+1.2,0.53,-2.95,bridge);d2.rotation.z=-0.72;
  cyl(0.06,0.06,1.0,M.steel,x,0.53,-2.95,bridge,6)}
 box(30,0.5,3.1,M.steel,0,-0.28,-4.6,bridge); // girder bawah
 // pilar beton di sungai + floodplain
 for(const px of[-11,-5.5,0.5,6.5,12]){box(1.5,3.4,2.6,M.concrete,px,-1.9,-4.6,bridge);box(2.1,0.5,3.2,M.conc2,px,-3.45,-4.6,bridge)}
 // menara beton persegi tinggi (ref oben-unten)
 for(const px of[-8.6,9.2]){box(1.5,7.6,1.5,M.concrete,px,2.2,-6.6,bridge);box(1.7,0.3,1.7,M.conc2,px,6.1,-6.6,bridge);
  box(0.5,0.9,0.08,M.dark,px,4.6,-5.82,bridge)}
 // lampu walkway
 for(const px of[-7,-3.5,3.5,7]){cyl(0.045,0.06,2.6,M.steel,px,1.3,-1.15,bridge,8);
  const lamp=sph(0.15,new THREE.MeshStandardMaterial({color:'#ffe8b0',emissive:'#ffb45e',emissiveIntensity:1.6}),px,2.7,-1.15,bridge);lamp.castShadow=false}
 for(let i=0;i<26;i++){let tx=-20+rnd()*40,tz=-9-rnd()*14;if(Math.abs(tx-3.2)<6.5)tx+=13;tree(bridge,tx,tz,1.1+rnd()*1.3,-3.3)}
 for(const tx of[-13,-10.5,10.5,13])tree(bridge,tx,2.8,0.7,-0.1);
 board('918 METRES',-6.2,2.6,-1.9,0.18,0.95,bridge,'MAGDEBURG');
 board('ELBE BELOW',6.4,2.4,-1.9,-0.2,0.9,bridge,'CANAL ABOVE');
 shipTop=cargoShip(bridge,M.hull,1.18);shipTop.position.set(-2,2.5,-4.6);
 shipLow=cargoShip(bridge,M.hull2,0.92);shipLow.rotation.y=-Math.PI/2;shipLow.position.set(3.2,-2.72,-11);
 for(let i=0;i<20;i++){const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.34),M.conc2,-9+rnd()*18,0.1,2.4+rnd()*0.9,bridge);r.scale.y=0.55}}
// SET B tangki Archimedes x+40
const tank=new THREE.Group();tank.position.x=40;scene.add(tank);let tankShip=null,tankWater=null,overflow=null;
{const fl=box(30,0.4,24,M.grass,0,-3.5,-8,tank);fl.castShadow=false;
 box(17,0.5,4.4,M.pave,0,-0.25,0.9,tank);
 // meja + tangki kaca besar
 box(5.4,0.22,2.6,M.wood,0,0.55,-3.4,tank);
 for(const [lx,lz] of[[-2.5,-4.5],[2.5,-4.5],[-2.5,-2.3],[2.5,-2.3]])box(0.22,0.55,0.22,M.wood2,lx,0.28,lz,tank);
 const glass=box(4.8,2.5,2.2,M.glass,0,1.95,-3.4,tank);glass.castShadow=false;
 for(const [lx,lz] of[[-2.4,-4.5],[2.4,-4.5],[-2.4,-2.3],[2.4,-2.3]])box(0.1,2.5,0.1,M.steel,lx,1.95,lz,tank);
 box(4.9,0.1,2.3,M.steel,0,3.24,-3.4,tank);box(4.9,0.1,2.3,M.steel,0,0.7,-3.4,tank);
 tankWater=box(4.6,1.5,2.0,new THREE.MeshStandardMaterial({color:'#2e7a9e',transparent:true,opacity:0.72,roughness:0.15}),0,1.5,-3.4,tank);tankWater.castShadow=false;
 // garis level + spout overflow + ember
 box(4.62,0.05,2.02,M.yellow,0,2.28,-3.4,tank).castShadow=false;
 const spout=cyl(0.07,0.07,0.9,M.brass,2.75,2.28,-3.4,tank,10);spout.rotation.z=Math.PI/2;
 overflow=cyl(0.045,0.06,1.5,new THREE.MeshStandardMaterial({color:'#7ac4de',transparent:true,opacity:0.75}),3.15,1.5,-3.4,tank,8);overflow.castShadow=false;
 cyl(0.42,0.34,0.62,M.steel2,3.15,0.31,-3.4,tank,16);cyl(0.44,0.44,0.07,M.steel,3.15,0.64,-3.4,tank,16);
 tankShip=cargoShip(tank,M.hull,0.58);tankShip.position.set(0,2.62,-3.4);
 // timbangan dial besar
 cyl(0.85,0.85,0.14,M.white,-4.6,2.5,-3.6,tank,28).rotation.x=Math.PI/2;
 const rim=mesh(new THREE.TorusGeometry(0.85,0.07,8,32),M.steel,-4.6,2.5,-3.5,tank);
 const needle=box(0.07,0.72,0.05,M.red,-4.6,2.78,-3.44,tank);needle.rotation.z=-0.5;flags.push(needle);
 cyl(0.09,0.12,1.7,M.steel,-4.6,0.85,-3.6,tank,10);
 board('SAME LOAD',4.9,2.7,-4.4,-0.2,0.9,tank,'SHIP OR NO SHIP');
 board('ARCHIMEDES',-5.2,1.1,-1.6,0.25,0.85,tank,'DISPLACEMENT');
 for(let i=0;i<16;i++)tree(tank,-15+rnd()*30,-9-rnd()*10,1+rnd()*1.2,-3.3)}
// SET C lock/sejarah x-40
const lock=new THREE.Group();lock.position.x=-40;scene.add(lock);let lockShip=null,gateL=null,gateR=null;
{const fl=box(30,0.4,24,M.grass,0,-3.5,-8,lock);fl.castShadow=false;
 box(17,0.5,4.4,M.pave,0,-0.25,0.9,lock);
 // dinding lock beton + air + gerbang baja
 box(1.2,3.4,9,M.concrete,-3.4,0.4,-5.5,lock);box(1.2,3.4,9,M.concrete,3.4,0.4,-5.5,lock);
 const lw=box(5.6,0.16,9,M.water,0,1.15,-5.5,lock);lw.castShadow=false;
 box(9,0.16,6,M.water,0,-1.6,-12.5,lock).castShadow=false;
 gateL=box(2.7,1.7,0.22,M.steel,-1.35,0.45,-2.2,lock);gateR=box(2.7,1.7,0.22,M.steel,1.35,0.45,-2.2,lock);
 for(const gx of[-1.35,1.35])for(let k=0;k<3;k++)box(2.7,0.16,0.28,M.steel2,gx,0.2+k*0.85,-2.05,lock);
 railing(lock,-3.4,-3.4,2.5,-5);box(1.3,0.2,9.2,M.conc2,-3.4,2.2,-5.5,lock);box(1.3,0.2,9.2,M.conc2,3.4,2.2,-5.5,lock);
 // menara kontrol + crane konstruksi
 box(1.6,5.2,1.6,M.concrete,5.6,1.6,-4.2,lock);box(1.9,0.9,1.9,M.dark,5.6,4.5,-4.2,lock);
 box(1.7,0.5,0.08,mat('#9ad4ea',0.2,0.3),5.6,4.5,-3.22,lock);
 const crane=new THREE.Group();crane.position.set(-6.4,0,-5);lock.add(crane);
 box(0.28,6.4,0.28,M.yellow,0,3.2,0,crane);const jib=box(5.6,0.24,0.24,M.yellow,2.2,6.3,0,crane);
 cyl(0.02,0.02,2.6,M.dark,4.4,5.0,0,crane,6);box(0.8,0.5,0.5,M.conc2,4.4,3.55,0,crane);
 board('1905',-5.4,2.7,-2.4,0.2,0.95,lock,'WORK BEGAN');
 board('OPENED 2003',5.8,2.5,-1.8,-0.2,0.85,lock,'EAST + WEST');
 lockShip=cargoShip(lock,M.hull2,0.8);lockShip.rotation.y=Math.PI/2;lockShip.position.set(0,1.42,-6.2);
 for(let i=0;i<18;i++){let tx=-15+rnd()*30;if(Math.abs(tx)<5)tx+=10;tree(lock,tx,-9-rnd()*10,1+rnd()*1.2,-3.3)}}
// teleskop kuningan dipegang mitten Inga (grip tabung tengah)
const scope=new THREE.Group();scene.add(scope);
{const t1=cyl(0.055,0.07,0.62,M.brass,0,0,0,scope,14);t1.rotation.x=Math.PI/2;
 const t2=cyl(0.04,0.055,0.34,M.wood,0,0,0.46,scope,12);t2.rotation.x=Math.PI/2;
 const lens=cyl(0.062,0.062,0.03,mat('#9ad4ea',0.15,0.3),0,0,-0.32,scope,14);lens.rotation.x=Math.PI/2;
 const ring=mesh(new THREE.TorusGeometry(0.072,0.018,8,18),M.brass,0,0,0.18,scope)}
function holdScope(c){scope.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.42).addScaledVector(sd,0.16);P.y=1.02;
 scope.scale.setScalar(0.82);scope.position.copy(P);scope.rotation.set(-0.35,c.root.rotation.y+0.35,0.1);
 arm(c,'Left',P.clone(),dirW(c,1,-0.4,0.3))}
// kemudi kapal kayu dipegang Bram (grip rim)
const wheel=new THREE.Group();scene.add(wheel);
{const rim=mesh(new THREE.TorusGeometry(0.42,0.045,10,28),M.wood,0,0,0,wheel);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const sp=cyl(0.03,0.03,0.98,M.wood2,Math.cos(a)*0.0,Math.sin(a)*0.0,0,wheel,8);sp.rotation.z=a+Math.PI/2;
  sph(0.055,M.brass,Math.cos(a)*0.52,Math.sin(a)*0.52,0,wheel)}
 sph(0.11,M.brass,0,0,0.03,wheel);box(0.16,0.85,0.16,M.wood,0,-0.75,-0.08,wheel)}
function holdWheel(c){wheel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.55).addScaledVector(sd,-0.15);P.y=0.95;
 wheel.scale.setScalar(0.78);wheel.position.copy(P);wheel.rotation.set(0,c.root.rotation.y,0);
 const grip=P.clone().addScaledVector(sd,-0.33);grip.y=1.08;
 arm(c,'Right',grip,dirW(c,-1,-0.3,0.4))}
let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<23?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camCrane(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<23?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,camU(t,li)),vl(ta,tb,camU(t,li)),lerp(52,33,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w*0.9+0.1*camU(t,li));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;scope.visible=false;wheel.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(inga,x1,z1,ry1);place(bram,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.55,0.4,0.95,-0.7,0.35,-0.6);idle(inga,t);idle(bram,t);pointAt(inga,V(-1,3.2,-4.6));face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.8+i*1.1,-1.6-i*0.4,-0.5);idle(c,t);face(c,'wide')});
 camHero(t,0,V(-0.05,0.95,5.3),V(-0.08,1.05,4.7),V(0.05,1.85,-1.8),V(0.08,1.95,-2.1));shadowR=11;cardAt=['SHIP OVER A RIVER!',300,84,'#ffe36b']});
shot(1,t=>{hideAll();duo(-0.95,-0.6,0.85,-0.1,-0.5,-0.35);idle(inga,t);idle(bram,t);face(bram,'smug');face(inga,'calm');holdScope(inga);holdWheel(bram);pointAt(bram,V(0,6,-5),'Left');
 camOTS(t,1,V(2.05,1.6,2.8),V(1.8,1.55,2.2),V(-0.5,1.35,-2.2),V(-0.55,1.4,-2.5));shadowR=9;bangAt=headC(bram).add(V(0.3,0.5,0));cardAt=['NOT IN THE SKY!',300,92,'#ffffff']});
shot(2,t=>{hideAll();place(inga,-1.4,-0.2,0.6);idle(inga,t);face(inga,'grin');pointAt(inga,V(0,3.2,-4.6));holdScope(inga);
 place(bram,1.1,-0.7,-0.75);idle(bram,t);face(bram,'wide');holdWheel(bram);
 camSnap(t,2,V(1.2,2.1,5.4),V(0.7,2.0,4.2),V(0.2,2.4,-3.6),V(0.25,2.45,-4));shadowR=10;cardAt=['CANAL IN THE AIR',300,92,'#7ff2e2']});
shot(3,t=>{hideAll();duo(-1.5,0.6,1.25,0.1,0.3,-0.5);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');pointAt(inga,V(3.2,-2.4,-9));holdScope(inga);holdWheel(bram);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.5+i*0.6,-1.4-i*0.6,0.4);idle(c,t);face(c,'wide')});
 camCrane(t,3,V(0.4,5.8,11),V(0.1,3.0,7.4),V(0.6,1.6,-4),V(0.8,1.5,-4.6));shadowR=15;cardAt=['LOOK BELOW!',310,104,'#ffe36b']});
shot(4,t=>{hideAll();duo(-1.3,-0.4,0.85,-0.1,0.55,-0.85);idle(inga,t);idle(bram,t);face(bram,'wide');face(inga,'grin');holdScope(inga);holdWheel(bram);
 camWhip(t,4,V(-2.7,1.5,4.0),V(2.05,1.5,3.8),V(-1.15,1.35,-1.2),V(0.7,1.35,-1.2));shadowR=10;cardAt=['TWO RIVERS CROSSING?',290,76,'#ffffff']});
shot(5,t=>{hideAll();duo(-1.5,0.6,1.25,0.1,0.3,-0.5);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');pointAt(inga,V(3,-2,-10));holdScope(inga);holdWheel(bram);
 camCrane(t,5,V(0.6,6.2,11.5),V(0.2,3.1,7.6),V(0.4,1.7,-4.4),V(0.5,1.7,-5));shadowR=16;cardAt=['MAGDEBURG',315,108,'#7ff2e2']});
shot(6,t=>{hideAll();duo(-1.15,-0.5,0.75,-0.1,-0.55,2.5);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(-9,2.4,-4.6));
 camCrane(t,6,V(-3.4,4.6,9.5),V(3.2,3.4,8.2),V(-1,2.0,-4.4),V(1.2,1.9,-4.8));shadowR=16;cardAt=['918 METRES LONG',300,92,'#ffe36b']});
shot(7,t=>{hideAll();duo(-0.95,-0.7,0.85,-0.15,-0.5,-0.35);idle(inga,t);idle(bram,t);face(bram,'shout');face(inga,'calm');holdScope(inga);holdWheel(bram);
 camDollyZoom(t,7,V(1.9,1.45,2.8),V(2.4,1.6,4.2),V(0,1.3,-1.6),V(-0.1,1.35,-1.8));shadowR=9;bangAt=headC(bram).add(V(0.32,0.55,0));cardAt=['FLOATING RIVER?!',300,92,'#ffe36b']});
shot(8,t=>{hideAll();duo(-1.5,0.6,1.25,0.1,0.3,-0.5);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');pointAt(inga,V(-8,0.5,-3));holdScope(inga);holdWheel(bram);
 crowd.slice(0,3).forEach((c,i)=>{place(c,3.2+i*0.9,-1.8-i*0.5,-0.5);idle(c,t);face(c,'calm')});
 camHero(t,8,V(0.1,1.0,5.0),V(0,1.1,4.4),V(0,1.7,-2),V(0.05,1.75,-2.3));shadowR=12;cardAt=['690M OVER LAND',300,96,'#7ff2e2']});
shot(9,t=>{hideAll();duo(-1.3,-0.4,0.9,-0.6,0.55,-0.75);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(3.2,-2,-9));
 camCrane(t,9,V(0.2,2.8,7.6),V(0.4,5.6,11.2),V(0.6,1.5,-4.2),V(0.8,1.4,-4.8));shadowR=16;cardAt=['228M OVER WATER',300,92,'#7ff2e2']});
shot(10,t=>{hideAll();duo(-1.2,-0.4,0.85,-0.15,0.55,-0.3);idle(inga,t);idle(bram,t);face(bram,'smug');face(inga,'calm');holdScope(inga);holdWheel(bram);
 camOTS(t,10,V(2.1,1.7,3.4),V(1.7,1.65,2.5),V(0.2,1.35,-1.6),V(0.15,1.4,-1.9));shadowR=9;cardAt=['OVER DRY LAND?',300,96,'#ffffff']});
shot(11,t=>{hideAll();duo(-0.9,-0.3,0.95,-0.7,0.45,-0.65);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(0,3.4,-4.6));
 camHero(t,11,V(0.15,1.0,4.7),V(0.02,1.12,4.1),V(0.05,1.6,-1.9),V(0.08,1.65,-2.2));shadowR=11;cardAt=['LONGEST ON EARTH',300,92,'#ffe36b']});
shot(12,t=>{hideAll();duo(-1.4,-0.2,1.1,-0.7,0.6,-0.75);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(0,2.3,-4.6));
 camSnap(t,12,V(1.4,2.6,5.6),V(1.0,2.45,4.3),V(0.1,2.5,-3.8),V(0.15,2.55,-4.2));shadowR=11;cardAt=['34 METRES WIDE',300,96,'#7ff2e2']});
shot(13,t=>{hideAll();duo(-1.2,-0.4,0.85,-0.15,0.55,-0.3);idle(inga,t);idle(bram,t);face(bram,'wide');face(inga,'calm');holdScope(inga);holdWheel(bram);pointAt(bram,V(0,2.1,-4.6),'Left');
 camOTS(t,13,V(2.05,1.6,2.8),V(1.8,1.55,2.2),V(-0.5,1.35,-2.2),V(-0.55,1.4,-2.5));shadowR=9;bangAt=headC(bram).add(V(0.3,0.5,0));cardAt=['HOW DEEP?',315,104,'#ffffff']});
shot(14,t=>{hideAll();duo(-1.4,-0.2,1.1,-0.7,0.6,-0.75);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(-1,2.2,-4.6));
 camSnap(t,14,V(0.8,2.2,5.2),V(0.5,2.1,3.9),V(-0.4,2.3,-3.8),V(-0.35,2.35,-4.2));shadowR=11;cardAt=['4.25 METRES DEEP',300,92,'#7ff2e2']});
shot(15,t=>{hideAll();duo(-1.5,0.6,1.25,0.1,0.3,-0.5);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(-6,0.6,-3));
 camCrane(t,15,V(-2.8,3.2,8.6),V(2.6,4.4,9.6),V(-0.6,1.7,-3.6),V(0.8,1.6,-4.2));shadowR=15;cardAt=['24,000 TONNES OF STEEL',285,72,'#ffe36b']});
shot(16,t=>{hideAll();duo(38.7,-0.3,40.85,-0.8,0.6,-0.7);idle(inga,t);idle(bram,t);face(bram,'shout');face(inga,'calm');holdScope(inga);holdWheel(bram);
 camWhip(t,16,V(37.7,1.7,4.0),V(42.3,1.7,3.8),V(38.8,1.6,-1.5),V(40.6,1.6,-1.5));shadowR=11;bangAt=headC(bram).add(V(0.3,0.55,0));cardAt=['CRUSH THE BRIDGE?!',295,84,'#ffe36b']});
shot(17,t=>{hideAll();duo(38.6,0.4,40.9,-0.1,0.5,-0.7);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(40,2.4,-3.4));
 camSnap(t,17,V(39.4,2.5,5.4),V(39.7,2.35,4.1),V(40,2.5,-3.2),V(40,2.55,-3.6));shadowR=11;cardAt=['OWN WEIGHT IN WATER',290,76,'#7ff2e2']});
shot(18,t=>{hideAll();duo(38.7,-0.3,40.85,-0.8,0.6,-0.7);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(43.15,1.2,-3.4));
 camCrane(t,18,V(40.4,5.2,10.6),V(40.1,2.9,7.2),V(40,2.1,-3.6),V(40,2.15,-4));shadowR=14;cardAt=['ALMOST THE SAME LOAD',290,76,'#7ff2e2']});
shot(19,t=>{hideAll();duo(38.7,-0.3,40.85,-0.8,0.6,-0.7);idle(inga,t);idle(bram,t);face(bram,'grin');face(inga,'calm');holdScope(inga);holdWheel(bram);pointAt(bram,V(43.15,0.6,-3.4),'Left');
 camOTS(t,19,V(42.3,1.9,2.7),V(41.9,1.85,2.1),V(39.6,1.8,-2.8),V(39.7,1.85,-3.1));shadowR=11;cardAt=['WEIGHT STAYS EQUAL?',290,80,'#ffffff']});
shot(20,t=>{hideAll();duo(39.1,-0.2,40.9,-0.8,0.45,-0.65);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'grin');holdScope(inga);holdWheel(bram);pointAt(inga,V(40,2.6,-3.4));
 camHero(t,20,V(40.1,1.0,4.6),V(40,1.12,4.0),V(40,1.65,-1.9),V(40,1.7,-2.2));shadowR=11;cardAt=['ARCHIMEDES',315,108,'#ffe36b']});
shot(21,t=>{hideAll();duo(-41.4,0.5,-38.9,0.0,0.4,-0.6);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'wide');holdScope(inga);holdWheel(bram);pointAt(inga,V(-46,4,-5));
 camCrane(t,21,V(-40,2.6,7.6),V(-40,5.4,11.2),V(-40,1.9,-3.8),V(-40,1.85,-4.4));shadowR=15;cardAt=['1905 → HALTED',300,96,'#ffffff']});
shot(22,t=>{hideAll();duo(-0.9,-0.3,0.95,-0.7,0.45,-0.65);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'grin');holdScope(inga);holdWheel(bram);pointAt(inga,V(0,3.4,-4.6));
 crowd.slice(0,4).forEach((c,i)=>{place(c,-3.6+i*1.15,-1.7-(i%2)*0.7,0.1);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camCrane(t,22,V(0,2.4,6.8),V(0,4.8,10.8),V(0,1.9,-3.4),V(0,1.85,-4.2));shadowR=15;cardAt=['OPENED 2003',310,104,'#ffe36b']});
shot(23,t=>{hideAll();duo(-0.85,0.5,0.95,0.0,0.2,-0.4);idle(inga,t);idle(bram,t);face(inga,'grin');face(bram,'grin');wave(inga,t);holdWheel(bram);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-0.9-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camCrane(t,23,V(0,2.3,6.6),V(0,4.9,11.0),V(0,1.9,-3.4),V(0,1.85,-4.4));shadowR=16;cardAt=['SHIP OVER A RIVER',300,92,'#7ff2e2']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['ship','sailing','bridge','river','water','sky','because','germany','canal','air','below','boat','underneath','crossing','magdeburg','mittelland','elbe','eighteen','metres','floating','impossible','ninety','floodplain','land','twenty-eight','longest','earth','steel','trough','thirty-four','wide','deep','cargo','ships','tonnes','heavy','crush','weight','same','load','equal','archimedes','holding','nineteen-oh-five','halted','war','division','opened','three','east','west','subscribe']);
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
const CHARMAP={inga,bram};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 const need=dist>dNeed||Math.abs(hn0.x)>0.58||hn0.y>0.72||hn0.y<-0.35;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.30;look(pos,upper,fov,(window.__cam&&window.__cam.roll)||0)}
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
 if(talking(li,t)){if(sp==='inga'&&inga.root.visible)face(inga,'talk');if(sp==='bram'&&bram.root.visible)face(bram,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 // kapal atas melintas trough, kapal bawah menyusuri Elbe tegak lurus
 if(shipTop){shipTop.position.x=-3.6+(t/DUR)*12.5;shipTop.position.y=2.5+Math.sin(t*1.4)*0.02}
 if(shipLow){shipLow.position.z=-15+((t*0.55)%17);shipLow.position.y=-2.72+Math.sin(t*1.1+2)*0.02}
 if(lockShip)lockShip.position.y=1.42+Math.sin(t*0.9)*0.03;
 // tangki: kapal turun masuk air baris17-18, level tetap (overflow), naik lagi baris20-21
 if(tankShip){let k=0;if(li===16)k=ease(prog(t,16))*0.5;else if(li===17)k=0.5+ease(prog(t,17))*0.5;
  else if(li===18||li===19)k=1;else if(li===20)k=1-ease(prog(t,20))*0.6;
  tankShip.position.y=2.62-k*0.55;tankShip.rotation.z=Math.sin(t*1.8)*0.012;
  if(overflow)overflow.visible=k>0.25&&k<1.01&&li>=16&&li<=19;
  if(tankWater)tankWater.scale.y=1+k*0.04}
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.3});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
