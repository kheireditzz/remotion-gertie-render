// Video 186 Salar de Uyuni — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+boots planted in shallow mirror water,
// TRUE mirror reflection (Reflector), realistic held props (DSLR camera, water ruler, salt
// crystal, clipboard, satellite model, binoculars), camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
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
const SPEAKER=['luna','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr','dario','luna','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7fa8c4');
scene.fog=new THREE.Fog('#c4b49a',38,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#7a6248',1.75);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.80;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#1c1c22',flatCloth:true,noodle:true,mitten:true};
const luna=SR.build({...base,jacket:'#0e7a7a',jacket2:'#0a5a5a',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#c2185b'});
const dario=SR.build({...base,jacket:'#f2b81e',jacket2:'#c98f08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#8e5a10'],hat:'cap',hatCol:'#a8321e'});
const inti=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'cap',hatCol:'#2a5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[luna,dario,inti,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=186;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// hexagon salt crust texture (ref hexagons-dry.jpg: pale plates, raised crystal ridges)
const texHex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b5ac9a';g.fillRect(0,0,w,h);
 const R=64,dx=R*1.5,dy=R*Math.sqrt(3);
 for(let row=-1;row<6;row++)for(let col=-1;col<6;col++){const cx=col*dx,cy=row*dy+(col%2?dy/2:0);
  g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;const px=cx+R*Math.cos(a),py=cy+R*Math.sin(a);k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
  g.fillStyle=['#c2b9a4','#b3a98f','#cbc2ac','#a89d84'][(row+col+12)%4];g.fill();
  g.strokeStyle='rgba(245,242,235,.95)';g.lineWidth=7;g.stroke();
  g.strokeStyle='rgba(120,108,88,.55)';g.lineWidth=2;g.stroke();}
 for(let i=0;i<900;i++){g.fillStyle=['rgba(255,255,255,.7)','rgba(150,138,115,.5)'][i%2];g.fillRect(rnd()*w,rnd()*h,3,3)}},9,9);
const texSaltBlock=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ddd2ba';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<3;x++){g.fillStyle=['#e6dbc2','#d5c8a8','#efe4c8'][(x+y)%3];g.fillRect(x*86+3,y*64+3,80,58)}
 g.strokeStyle='rgba(130,112,84,.8)';g.lineWidth=4;for(let y=0;y<=4;y++){g.beginPath();g.moveTo(0,y*64);g.lineTo(w,y*64);g.stroke()}
 for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(rnd()*w,rnd()*h,3,2)}},3,2);
const texThatch=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a6a38';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.strokeStyle=['rgba(190,150,80,.8)','rgba(110,82,42,.8)','rgba(220,180,105,.6)'][i%3];g.lineWidth=2;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+22);g.stroke()}},4,2);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={hex:mat('#ffffff',1,0,texHex),saltBlock:mat('#ffffff',0.95,0,texSaltBlock),thatch:mat('#ffffff',1,0,texThatch),
 pale:mat('#d8cfb8',0.85),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.6,0.35),orange:mat('#e07a1e',0.65,0.2),teal:mat('#0e7a7a',0.65),metal:mat('#8a9298',0.38,0.8),
 steel:mat('#5c646c',0.45,0.75),glass:new THREE.MeshStandardMaterial({color:'#9fc8d8',roughness:0.18,metalness:0.3,transparent:true,opacity:0.8}),
 winDark:mat('#22303c',0.35,0.4),snow:mat('#eef2f0',1),mud:mat('#5c4c38',1),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 leaf:mat('#2e5a3c',1),trunk:mat('#4a3826',1),pink:mat('#e86a92',0.8),mount:mat('#4a5a78',1),mount2:mat('#5c6a8a',1),
 gold:mat('#a87c22',0.45,0.8),solar:mat('#1c3a6e',0.35,0.6),
 brine:new THREE.MeshStandardMaterial({color:'#1e9a8a',emissive:'#0a6a5e',emissiveIntensity:0.9,roughness:0.3}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#26507c');gr.addColorStop(0.45,'#5a84a4');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
// clouds (reflected in mirror) + distant Andes ridge, shared backdrop per set
function backdrop(parent){for(let i=0;i<9;i++){const cx=-26+i*6.5+(rnd()-0.5)*3,cy=11+rnd()*4.5,cz=-38-rnd()*16;
  for(let k=0;k<4;k++){const s=sph(1.3+rnd()*1.2,new THREE.MeshBasicMaterial({color:'#e6dfcd',fog:false}),cx+k*1.5-2.2,cy+(rnd()-0.5)*0.6,cz,parent);s.scale.y=0.36;s.castShadow=false}}
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(7+rnd()*5,3.2+rnd()*2.2,5),i%2?M.mount:M.mount2,-30+i*10,1.2,-30-rnd()*6,parent);m.castShadow=false}
 const isl=mesh(new THREE.ConeGeometry(4.5,1.1,7),M.mount2,9,0.3,-24,parent);isl.castShadow=false;}
const ripples=[];
function ripple(parent,x,z,s=1){const r=mesh(new THREE.RingGeometry(0.42,0.5,28),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}),x,0.045,z,parent);
 r.rotation.x=-Math.PI/2;r.castShadow=false;r.receiveShadow=false;r.renderOrder=4;ripples.push({m:r,s,ph:rnd()*6});return r}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
// tour SUV 4x4: boxy body, cabin glass, roof rack, spare wheel, 4 wheels planted
function suv(parent,x,z,ry=0,col='#e8e2d4'){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const body=mat(col,0.45,0.35);
 box(3.9,0.85,1.75,body,0,0.78,0,g);box(2.3,0.78,1.65,body,-0.25,1.58,0,g);
 box(2.34,0.5,1.69,M.winDark,-0.25,1.66,0,g);box(0.1,0.34,1.5,M.winDark,1.93,1.05,0,g);
 box(4.0,0.22,1.85,M.dark,0,0.38,0,g);
 for(const [wx,wz] of [[1.35,0.88],[1.35,-0.88],[-1.35,0.88],[-1.35,-0.88]]){
  const w=cyl(0.42,0.42,0.3,M.dark,wx,0.42,wz,g,20);w.rotation.x=Math.PI/2;
  const hub=cyl(0.19,0.19,0.32,M.metal,wx,0.42,wz,g,14);hub.rotation.x=Math.PI/2;}
 const spare=cyl(0.4,0.4,0.24,M.dark,-2.08,1.05,0,g,20);spare.rotation.z=Math.PI/2;
 box(1.9,0.09,1.4,M.steel,-0.25,2.06,0,g);
 for(let i=0;i<4;i++)box(0.08,0.16,1.4,M.steel,-1.05+i*0.53,2.12,0,g);
 box(0.9,0.34,1.1,M.orange,-0.5,2.32,0,g);box(0.7,0.3,0.9,M.teal,0.45,2.3,0,g);
 sph(0.11,M.lamp,1.98,0.85,0.58,g);sph(0.11,M.lamp,1.98,0.85,-0.58,g);
 box(0.06,0.3,0.5,M.white,1.99,0.55,0,g);return g}
function saltPile(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const c=mesh(new THREE.ConeGeometry(0.85,1.15,14),M.snow,0,0.57,0,g);c.material=mat('#e3dac6',1);return g}
function flamingo(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(1.12);parent.add(g);
 const b=sph(0.34,M.pink,0,0.95,0,g);b.scale.set(1.35,0.85,0.8);
 cyl(0.045,0.055,0.75,M.pink,0.42,1.3,0,g,8).rotation.z=-0.5;
 sph(0.13,M.pink,0.62,1.62,0,g);
 const beak=mesh(new THREE.ConeGeometry(0.07,0.34,8),M.dark,0.82,1.52,0,g);beak.rotation.z=2.2;
 cyl(0.025,0.025,0.95,mat('#c24a6a',0.8),-0.08,0.48,0.1,g,6);cyl(0.025,0.025,0.95,mat('#c24a6a',0.8),0.14,0.48,-0.1,g,6);
 const tail=mesh(new THREE.ConeGeometry(0.16,0.5,8),mat('#c2185b',0.8),-0.52,1.02,0,g);tail.rotation.z=1.9;return g}
function gpsTripod(parent,x,z){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=cyl(0.035,0.045,1.7,M.steel,Math.cos(a)*0.42,0.82,Math.sin(a)*0.42,g,8);leg.rotation.z=Math.cos(a)*0.48;leg.rotation.x=-Math.sin(a)*0.48}
 cyl(0.07,0.07,0.5,M.dark,0,1.72,0,g,10);
 const dome=sph(0.3,M.white,0,2.08,0,g);dome.scale.y=0.72;
 const ring=mesh(new THREE.TorusGeometry(0.3,0.035,8,24),M.teal,0,1.98,0,g);ring.rotation.x=Math.PI/2;
 sph(0.06,M.lamp,0.2,2.2,0.18,g);return g}
// SET A mirror rainy season x0 — TRUE Reflector + faint hexagons under thin water
const setA=new THREE.Group();scene.add(setA);
{backdrop(setA);
 const mirror=new Reflector(new THREE.CircleGeometry(34,48),{clipBias:0.003,textureWidth:1024,textureHeight:1024,color:0x8fa5ad});
 mirror.rotation.x=-Math.PI/2;mirror.position.set(0,0,-4);setA.add(mirror);
 const hexFilm=mesh(new THREE.CircleGeometry(34,48),new THREE.MeshStandardMaterial({map:texHex,transparent:true,opacity:0.16,roughness:0.4,depthWrite:false}),0,0.02,-4,setA);
 hexFilm.rotation.x=-Math.PI/2;hexFilm.castShadow=false;hexFilm.renderOrder=2;
 suv(setA,-4.1,-4.5,0.55);suv(setA,5.2,-5.4,-0.45,'#c8d4da');
 board("EARTH'S MIRROR",-4.4,2.8,-3.8,0.32,0.9,setA,'SALAR DE UYUNI');
 board('129 KM ACROSS',4.5,2.75,-3.9,-0.3,0.9,setA,'RAINY SEASON');
 saltPile(setA,-6.2,-1.6,0.9);saltPile(setA,6.6,-2.0,1.1);
 ripple(setA,-0.55,0.35);ripple(setA,0.85,-0.5,0.8);ripple(setA,1.6,-1.2,0.7);ripple(setA,-2.2,-0.8,1.2);ripple(setA,2.8,-2.2,1.4);
 flamingo(setA,-5.6,-6.5,0.6);flamingo(setA,6.2,-7.5,-0.7);
}
// SET B dry hexagons + salt hotel x-40
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{backdrop(setB);
 const fl=mesh(new THREE.CircleGeometry(34,48),M.hex,0,-0.02,-4,setB);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const hotel=new THREE.Group();hotel.position.set(-5.4,0,-6.2);hotel.rotation.y=0.35;setB.add(hotel);
 box(5.2,2.4,3.0,M.saltBlock,0,1.2,0,hotel);
 const roof=mesh(new THREE.ConeGeometry(3.6,1.5,4),M.thatch,0,3.15,0,hotel);roof.rotation.y=Math.PI/4;roof.scale.z=0.72;
 for(let i=0;i<4;i++)box(0.62,0.8,0.08,i%2?M.lamp:M.winDark,-1.8+i*1.2,1.45,1.53,hotel);
 box(0.85,1.6,0.1,M.wood,0.4,0.8,1.53,hotel);
 board('SALT HOTEL',0,2.95,1.62,0,0.66,hotel,'BLOCKS OF SALT');
 suv(setB,5.6,-4.6,-0.5,'#e0d4b8');
 board('HEXAGONS',3.8,2.8,-3.4,-0.3,0.9,setB,'DRY SEASON');
 board('FLAMINGOS',-3.6,2.75,-3.2,0.3,0.85,setB,'WATER RETURNS');
 saltPile(setB,-3.4,-1.4,1.15);saltPile(setB,4.4,-1.6,0.95);saltPile(setB,6.4,-2.6,1.3);saltPile(setB,-6.6,-3.0,1.0);
 flamingo(setB,-3.1,-4.0,0.5);flamingo(setB,-2.1,-4.6,-0.4);flamingo(setB,2.9,-4.2,0.9);flamingo(setB,3.9,-4.9,-0.8);flamingo(setB,-4.6,-5.0,0.2);
 for(let i=0;i<8;i++){const c=mesh(new THREE.OctahedronGeometry(0.14+rnd()*0.16),M.snow,-5+i*1.4,0.12,-1.1-rnd()*0.8,setB);c.scale.y=0.7}
}
// SET C cutaway crust + lithium brine x+40
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
const brineGlows=[];
{backdrop(setC);
 const fl=mesh(new THREE.CircleGeometry(34,48),M.hex,0,-0.02,-4,setC);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // layered wall: thin water / salt crust / brine / mud
 box(16,0.35,1.0,mat('#7fb8cc',0.25,0.2),0,4.55,-4.8,setC);
 box(16,1.7,1.0,M.saltBlock,0,3.5,-4.8,setC);
 const brine=box(16,1.5,1.0,M.brine,0,1.9,-4.8,setC);brineGlows.push(brine);
 box(16,1.15,1.0,M.mud,0,0.58,-4.8,setC);
 for(let i=0;i<10;i++){const c=mesh(new THREE.OctahedronGeometry(0.22+rnd()*0.3),M.snow,-7+i*1.55,4.35,-4.15,setC);c.scale.y=0.75}
 board('ANCIENT LAKES',-4.7,5.9,-4.2,0.25,0.8,setC,'DRIED AWAY');
 board('SALT CRUST',4.7,3.6,-4.2,-0.25,0.8,setC,'METRES THICK');
 board('LITHIUM BRINE',0,1.9,-4.15,0,0.85,setC,'UNDER THE MIRROR');
 suv(setC,6.2,-3.2,-0.55,'#d8e2e8');
 saltPile(setC,-4.2,-1.5,1.1);saltPile(setC,4.6,-1.4,0.9);
 for(let i=0;i<6;i++)sph(0.11,M.lamp,-4.5+i*1.8,0.95,-2.4,setC);
}
// SET D satellite calibration x+80
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{backdrop(setD);
 const mirror=new Reflector(new THREE.CircleGeometry(34,48),{clipBias:0.003,textureWidth:1024,textureHeight:1024,color:0x8fa5ad});
 mirror.rotation.x=-Math.PI/2;mirror.position.set(0,0,-4);setD.add(mirror);
 const hexFilm=mesh(new THREE.CircleGeometry(34,48),new THREE.MeshStandardMaterial({map:texHex,transparent:true,opacity:0.16,roughness:0.4,depthWrite:false}),0,0.02,-4,setD);
 hexFilm.rotation.x=-Math.PI/2;hexFilm.castShadow=false;hexFilm.renderOrder=2;
 gpsTripod(setD,-3.1,-2.5);gpsTripod(setD,3.4,-3.1);
 // big satellite on stand
 const sat=new THREE.Group();sat.position.set(3.4,3.9,-8.6);sat.scale.setScalar(0.55);sat.rotation.z=0.18;setD.add(sat);
 box(1.1,1.5,1.1,M.gold,0,0,0,sat);
 const dish=mesh(new THREE.SphereGeometry(0.85,20,12,0,Math.PI*2,0,1.05),M.white,0,-1.05,0.25,sat);dish.rotation.x=Math.PI;
 for(const sd of[-1,1]){box(2.3,0.08,1.05,M.solar,sd*1.85,0.25,0,sat);cyl(0.06,0.06,0.85,M.steel,sd*0.85,0.25,0,sat,8).rotation.z=Math.PI/2;
  for(let i=0;i<4;i++)box(0.04,0.1,1.05,M.metal,sd*(1.05+i*0.55),0.27,0,sat)}
 cyl(0.07,0.1,3.0,M.steel,3.4,1.5,-8.6,setD,10);
 board('CALIBRATION',-3.9,2.85,-3.6,0.3,0.9,setD,'NASA + ESA');
 board('< 1 METRE',4.0,2.8,-3.7,-0.3,0.9,setD,'ACROSS IT ALL');
 suv(setD,-6.0,-4.4,0.5,'#e8e2d4');
 ripple(setD,-0.55,0.3);ripple(setD,0.9,-0.6,0.85);ripple(setD,-2.4,-1.0,1.25);
}
// held props — mitten at prop sides (real grip)
const dslr=new THREE.Group();scene.add(dslr);
{box(0.52,0.36,0.22,M.dark,0,0,0,dslr);box(0.2,0.12,0.18,M.dark,0,0.24,0,dslr);
 const lens=cyl(0.14,0.16,0.3,M.dark,0,0,0.24,dslr,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.11,0.11,0.03,mat('#2a6a9a',0.15,0.7),0,0,0.4,dslr,20);glass.rotation.x=Math.PI/2;
 cyl(0.05,0.05,0.06,M.metal,0.19,0.21,0,dslr,10);box(0.1,0.05,0.04,M.red,-0.19,0.14,0.12,dslr);
 box(0.34,0.24,0.02,M.winDark,0,0,-0.12,dslr);}
const ruler=new THREE.Group();scene.add(ruler);
{box(0.14,1.15,0.035,mat('#f2cf2c',0.6),0,0,0,ruler);
 for(let i=0;i<10;i++)box(i%5===0?0.11:0.07,0.022,0.012,M.dark,0,-0.5+i*0.11,0.025,ruler);
 box(0.16,0.1,0.05,M.red,0,0.62,0,ruler);}
const saltChunk=new THREE.Group();scene.add(saltChunk);
{const c=mesh(new THREE.IcosahedronGeometry(0.27,0),mat('#e9e0ca',0.95),0,0,0,saltChunk);c.scale.set(1.2,0.8,0.9);c.rotation.set(0.4,0.7,0.2);
 const c2=mesh(new THREE.IcosahedronGeometry(0.18,0),M.snow,0.24,0.14,0.1,saltChunk);c2.scale.y=0.8;c2.rotation.set(0.8,0.3,0.5);
 const c3=mesh(new THREE.OctahedronGeometry(0.15),mat('#e0d4ba',0.95),-0.26,0.1,-0.06,saltChunk);}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const satModel=new THREE.Group();scene.add(satModel);
{box(0.34,0.44,0.34,M.gold,0,0,0,satModel);
 const dish=mesh(new THREE.SphereGeometry(0.27,16,10,0,Math.PI*2,0,1.05),M.white,0,-0.34,0.08,satModel);dish.rotation.x=Math.PI;
 for(const sd of[-1,1]){box(0.72,0.035,0.34,M.solar,sd*0.58,0.08,0,satModel);cyl(0.025,0.025,0.28,M.steel,sd*0.28,0.08,0,satModel,8).rotation.z=Math.PI/2}}
const binoculars=new THREE.Group();scene.add(binoculars);
{for(const sd of[-1,1]){const t=cyl(0.085,0.1,0.34,M.dark,sd*0.11,0,0,binoculars,14);t.rotation.x=Math.PI/2;
 const g=cyl(0.07,0.07,0.03,mat('#2a6a9a',0.15,0.7),sd*0.11,0,0.18,binoculars,14);g.rotation.x=Math.PI/2}
 box(0.24,0.08,0.12,M.dark,0,0.05,-0.02,binoculars);}
const PROPS=[dslr,ruler,saltChunk,clipboard,satModel,binoculars];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(prop===satModel?-0.28:0,c.root.rotation.y,rz);if(prop===satModel)prop.scale.setScalar(0.85);
 const hw=prop===dslr?0.3:prop===ruler?0.12:prop===saltChunk?0.36:prop===satModel?0.42:prop===binoculars?0.2:0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(luna,x1,z1,ry1);place(dario,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// 1 hero low hook on mirror
shot(0,t=>{hideAll();duo(-0.35,0.35,0.8,-0.7,0.3,-0.5);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,dslr,0,1.1,0.6);holdProp(dario,clipboard,0.1,1.0,0.5);
 place(inti,1.6,-1.3,-0.45);idle(inti,t);face(inti,'grin');holdProp(inti,ruler,0,1.1,0.5);
 camMove(t,0,V(0.1,0.95,4.65),V(0.1,1.15,3.95),V(0.1,1.45,-1.8),V(0.12,1.5,-2.1),46);shadowR=11;cardAt=["EARTH'S BIGGEST MIRROR!",288,72,'#ffe36b']});
// 2 OTS only salt
shot(1,t=>{hideAll();duo(-1.15,-1.15,0.35,-0.25,0.45,-0.25);idle(luna,t);idle(dario,t);face(dario,'smug');face(luna,'calm');
 holdProp(dario,saltChunk,0,1.08,0.52);holdProp(luna,dslr,0,1.22,0.55);
 camMove(t,1,V(0.55,1.35,4.15),V(0.4,1.45,3.45),V(0.15,1.5,-1.7),V(0.1,1.55,-2.0),43);shadowR=9;bangAt=headC(dario).add(V(0.35,0.5,0));cardAt=['ONLY SALT?',302,96,'#ffffff']});
// 3 ECU snap because
shot(2,t=>{hideAll();place(luna,-0.7,-0.5,0.55);idle(luna,t);face(luna,'grin');holdProp(luna,ruler,0,1.2,0.58);
 place(dario,0.85,-1.25,-0.7);idle(dario,t);face(dario,'wide');holdProp(dario,clipboard);
 camMove(t,2,V(1.15,2.0,4.1),V(0.85,1.9,3.2),V(-0.35,1.5,-2.2),V(-0.45,1.55,-2.6),42,0,33);shadowR=9;cardAt=['BECAUSE: THIN RAIN SHEET',288,70,'#7fe8d8']});
// 4 crane-down salar bolivia
shot(3,t=>{hideAll();duo(-1.5,0.85,1.35,0.35,0.3,-0.5);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(0,2.2,-8));holdProp(dario,clipboard);
 place(inti,2.6,-0.3,-0.5);idle(inti,t);face(inti,'calm');holdProp(inti,ruler,0,1.08,0.5);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.4+i*1.15,-0.15-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,3,V(0,4.4,7.6),V(0,2.5,5.6),V(0,1.9,-3.6),V(0,1.95,-4.1),50);shadowR=15;cardAt=['SALAR DE UYUNI, BOLIVIA',288,74,'#ffe36b']});
// 5 whip bigger than city
shot(4,t=>{hideAll();duo(-1.05,0.2,1.1,-0.4,0.55,-0.8);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'calm');wave(dario,t);
 whipCam(t,4,V(-2.6,1.7,3.6),V(2.1,1.65,3.3),V(-1.0,1.58,-1.9),V(0.8,1.58,-2.0));shadowR=10;bangAt=headC(dario).add(V(0.32,0.55,0));cardAt=['BIGGER THAN MY CITY?',290,80,'#ffe36b']});
// 6 hero low 10582
shot(5,t=>{hideAll();duo(-0.55,0.7,0.85,0.1,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,saltChunk,0,1.25,0.55);holdProp(dario,clipboard);
 place(inti,-2.3,-0.2,0.45);idle(inti,t);face(inti,'grin');holdProp(inti,ruler,0,1.08,0.5);
 camMove(t,5,V(0,1.08,4.75),V(0,1.26,3.95),V(0.05,1.6,-2.4),V(0.08,1.65,-2.7),46);shadowR=12;cardAt=['10,582 KM2 OF SALT',290,84,'#7fe8d8']});
// 7 OTS 100x bonneville narrator
shot(6,t=>{hideAll();duo(-1.3,-0.9,0.7,-0.2,0.5,-0.45);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(-4.6,1.6,-3.6));holdProp(dario,binoculars,0,1.35,0.5);
 place(inti,2.2,-0.9,-0.5);idle(inti,t);face(inti,'calm');holdProp(inti,clipboard);
 camMove(t,6,V(1.9,1.8,3.8),V(1.35,1.65,3.0),V(-0.3,1.55,-2.4),V(-0.4,1.58,-2.8),43);shadowR=10;cardAt=['100x BONNEVILLE!',294,88,'#ffe36b']});
// 8 whip where sky ends
shot(7,t=>{hideAll();duo(-1.1,-0.5,1.05,-0.9,0.5,-0.7);idle(luna,t);idle(dario,t);face(dario,'wide');face(luna,'calm');wave(dario,t);
 whipCam(t,7,V(-2.5,1.7,3.7),V(2.2,1.6,3.2),V(-1.0,1.58,-2.0),V(0.75,1.58,-2.1),-0.05);shadowR=10;bangAt=headC(dario).add(V(0.32,0.55,0));cardAt=['WHERE DOES THE SKY END?',288,72,'#ffffff']});
// 9 hero horizon disappears
shot(8,t=>{hideAll();duo(-0.6,0.45,0.8,-0.35,0.35,-0.55);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,dslr,0,1.1,0.6);pointAt(dario,V(0,1.2,-12),'Left');
 camMove(t,8,V(0,1.05,4.6),V(0,1.22,3.85),V(0.05,1.6,-2.3),V(0.08,1.65,-2.6),45);shadowR=11;cardAt=['THE HORIZON DISAPPEARS',288,74,'#7fe8d8']});
// 10 crane dec-apr shallow lake
shot(9,t=>{hideAll();duo(-1.5,0.7,1.3,0.2,0.35,-0.55);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(0,5,-10));holdProp(dario,clipboard);
 place(inti,2.55,-0.45,-0.5);idle(inti,t);face(inti,'calm');holdProp(inti,ruler,0,1.08,0.5);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.5+i*1.15,-0.3-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,9,V(0,4.2,7.4),V(0,2.4,5.4),V(0,1.7,-3.4),V(0,1.75,-3.9),50);shadowR=15;cardAt=['DECEMBER TO APRIL',292,84,'#ffe36b']});
// 11 OTS few centimetres
shot(10,t=>{hideAll();duo(-1.15,-1.1,0.35,-0.2,0.5,-0.25);idle(luna,t);idle(dario,t);face(dario,'wide');face(luna,'calm');
 holdProp(dario,ruler,0,0.95,0.55);holdProp(luna,clipboard);
 camMove(t,10,V(0.55,1.3,4.1),V(0.4,1.42,3.4),V(0.15,1.45,-1.7),V(0.1,1.5,-2.0),43);shadowR=9;cardAt=['A FEW CENTIMETRES?!',290,80,'#ffffff']});
// 12 ECU snap perfect reflection
shot(11,t=>{hideAll();place(luna,-0.65,-0.35,0.6);idle(luna,t);face(luna,'grin');holdProp(luna,dslr,0,1.1,0.6);
 place(dario,0.85,-1.1,-0.75);idle(dario,t);face(dario,'wide');
 camMove(t,11,V(1.1,1.95,3.95),V(0.82,1.86,3.05),V(-0.35,1.4,-1.9),V(-0.45,1.45,-2.2),40,0,31);shadowR=8;cardAt=['PERFECT REFLECTION',290,82,'#7fe8d8']});
// 13 crane 129 km narrator
shot(12,t=>{hideAll();duo(-1.6,0.6,1.45,0.05,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(3.9,2.7,-3.5));holdProp(dario,binoculars,0,1.35,0.5);
 place(inti,2.7,-0.6,-0.5);idle(inti,t);face(inti,'grin');wave(inti,t);
 camMove(t,12,V(0,4.3,7.5),V(0,2.45,5.5),V(0,1.75,-3.5),V(0,1.8,-4.0),50);shadowR=15;cardAt=['129 KM OF MIRROR',292,86,'#ffe36b']});
// 14 hero walking on clouds
shot(13,t=>{hideAll();duo(-1.25,-0.85,0.35,0.35,0.55,-0.15);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'grin');wave(dario,t);
 camMove(t,13,V(0.2,1.0,4.7),V(0.2,1.18,3.9),V(0.1,1.55,-2.2),V(0.12,1.6,-2.5),46);shadowR=11;bangAt=headC(dario).add(V(0.35,0.5,0));cardAt=['WALKING ON CLOUDS!',290,84,'#ffe36b']});
// 15 dolly-zoom dutch wind wrinkle
shot(14,t=>{hideAll();duo(-0.7,0.4,0.9,-0.5,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'shout');face(dario,'wide');
 holdProp(luna,ruler,0,1.15,0.55);wave(dario,t+0.4);
 place(inti,2.3,-1.0,-0.5);idle(inti,t);face(inti,'wide');holdProp(inti,clipboard);
 camMove(t,14,V(0,2.6,7.6),V(0,3.5,9.0),V(0.1,1.65,-3.2),V(0.1,1.6,-3.7),50,0.045,36);shadowR=14;cardAt=['WIND WRINKLES THE SKY!',288,74,'#ff8a6a']});
// 16 OTS less than one metre narrator (set D)
shot(15,t=>{hideAll();duo(78.8,-0.7,80.7,-1.2,0.55,-0.7);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,ruler,0,1.15,0.55);holdProp(dario,clipboard);
 place(inti,82.2,-0.6,-0.5);idle(inti,t);face(inti,'calm');pointAt(inti,V(83.4,2.0,-3.1));
 camMove(t,15,V(81.8,1.75,3.7),V(81.3,1.62,2.9),V(79.9,1.55,-2.5),V(79.85,1.58,-2.9),43);shadowR=10;cardAt=['LESS THAN ONE METRE',290,80,'#7fe8d8']});
// 17 whip doorstep
shot(16,t=>{hideAll();duo(78.95,0.15,81.1,-0.45,0.55,-0.8);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'calm');wave(dario,t);
 whipCam(t,16,V(77.5,1.7,3.7),V(82.2,1.62,3.3),V(79.0,1.58,-1.9),V(80.7,1.58,-2.0));shadowR=10;bangAt=headC(dario).add(V(0.32,0.55,0));cardAt=['LESS THAN MY DOORSTEP?',288,72,'#ffffff']});
// 18 crane ancient lakes set C
shot(17,t=>{hideAll();duo(38.6,0.6,41.3,0.05,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(40,4.4,-4.8));holdProp(dario,saltChunk,0,1.1,0.52);
 place(inti,42.5,-0.5,-0.5);idle(inti,t);face(inti,'calm');holdProp(inti,clipboard);
 crowd.slice(0,3).forEach((c,i)=>{place(c,36.7+i*1.15,-0.3-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,17,V(40,4.2,7.4),V(40,2.4,5.4),V(40,1.9,-3.6),V(40,1.95,-4.1),50);shadowR=15;cardAt=['ANCIENT LAKES DRIED HERE',288,70,'#ffe36b']});
// 19 hero hexagons set B narrator
shot(18,t=>{hideAll();duo(-41.3,-0.5,-38.9,-1.1,0.5,-0.65);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,saltChunk,0,1.22,0.55);holdProp(dario,dslr,0,1.1,0.6);
 place(inti,-37.6,-0.6,-0.5);idle(inti,t);face(inti,'calm');pointAt(inti,V(-36.2,0.4,-3.4));
 camMove(t,18,V(-40.1,1.08,4.65),V(-40.1,1.24,3.9),V(-40.05,1.6,-2.3),V(-40.05,1.65,-2.6),45);shadowR=11;cardAt=['HEXAGON SALT PATTERNS',288,74,'#7fe8d8']});
// 20 OTS summer hexagons rain mirror
shot(19,t=>{hideAll();duo(-41.15,-1.1,-39.65,-0.2,0.5,-0.25);idle(luna,t);idle(dario,t);face(dario,'grin');face(luna,'calm');
 holdProp(dario,dslr,0,1.1,0.6);holdProp(luna,saltChunk,0,1.15,0.52);
 camMove(t,19,V(-39.45,1.35,4.1),V(-39.6,1.45,3.4),V(-39.85,1.5,-1.7),V(-39.9,1.55,-2.0),43);shadowR=9;cardAt=['HEXAGONS OR MIRROR?',290,80,'#ffffff']});
// 21 hero flamingos set B
shot(20,t=>{hideAll();duo(-40.65,0.3,-39.15,-0.5,0.45,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(-42.6,1.2,-2.6));holdProp(dario,binoculars,0,1.35,0.5);
 place(inti,-38.0,-0.7,-0.5);idle(inti,t);face(inti,'grin');wave(inti,t);
 camMove(t,20,V(-39.95,1.05,4.6),V(-39.95,1.22,3.85),V(-39.9,1.6,-2.3),V(-39.9,1.65,-2.6),45);shadowR=11;cardAt=['FLAMINGOS BREED HERE',290,78,'#ff9ab8']});
// 22 crane satellites calibration set D narrator
shot(21,t=>{hideAll();duo(78.6,0.6,81.3,0.05,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(80,3.4,-5.6));holdProp(dario,clipboard);
 place(inti,82.5,-0.5,-0.5);idle(inti,t);face(inti,'calm');holdProp(inti,satModel,0,1.25,0.55);
 crowd.slice(0,3).forEach((c,i)=>{place(c,76.7+i*1.15,-0.3-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,21,V(80,4.2,7.4),V(80,2.4,5.4),V(80,1.9,-3.6),V(80,1.95,-4.1),50);shadowR=15;cardAt=['SATELLITES CALIBRATE HERE',288,70,'#ffe36b']});
// 23 whip satellites trust salt
shot(22,t=>{hideAll();duo(78.95,0.1,81.1,-0.5,0.55,-0.8);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'calm');wave(dario,t);
 whipCam(t,22,V(77.5,1.7,3.7),V(82.2,1.62,3.3),V(79.0,1.58,-1.9),V(80.7,1.58,-2.0),-0.05);shadowR=10;bangAt=headC(dario).add(V(0.32,0.55,0));cardAt=['SATELLITES TRUST SALT?',288,74,'#ffffff']});
// 24 hero NASA ESA
shot(23,t=>{hideAll();duo(79.4,0.45,80.9,-0.4,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,satModel,0,1.3,0.58);holdProp(dario,clipboard);
 place(inti,82.2,-0.8,-0.5);idle(inti,t);face(inti,'grin');holdProp(inti,ruler,0,1.08,0.5);
 camMove(t,23,V(80.1,1.08,4.65),V(80.1,1.24,3.9),V(80.15,1.6,-2.3),V(80.15,1.65,-2.6),45);shadowR=11;cardAt=['NASA + ESA MEASURE HERE',288,72,'#7fe8d8']});
// 25 ECU snap GPS centimetres
shot(24,t=>{hideAll();place(inti,79.3,-0.3,0.6);idle(inti,t);face(inti,'grin');holdProp(inti,clipboard,0,1.15,0.55);
 place(luna,80.7,-1.05,-0.75);idle(luna,t);face(luna,'grin');holdProp(luna,ruler,0,1.12,0.52);
 place(dario,81.9,-0.4,-0.55);idle(dario,t);face(dario,'wide');
 camMove(t,24,V(81.2,1.95,3.9),V(80.9,1.86,3.0),V(79.5,1.4,-1.9),V(79.4,1.45,-2.2),40,0,31);shadowR=8;cardAt=['MAPPED TO CENTIMETRES',288,74,'#ffe36b']});
// 26 hero giant ruler
shot(25,t=>{hideAll();duo(79.0,-0.7,80.45,0.3,0.55,-0.2);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'grin');
 holdProp(dario,ruler,0,1.25,0.55);holdProp(luna,satModel,0,1.25,0.55);
 camMove(t,25,V(80.15,1.05,4.6),V(80.15,1.22,3.85),V(80.1,1.6,-2.3),V(80.1,1.65,-2.6),45);shadowR=11;bangAt=headC(dario).add(V(0.35,0.5,0));cardAt=['A GIANT RULER!',296,92,'#ffe36b']});
// 27 dolly-zoom dutch lithium set C
shot(26,t=>{hideAll();duo(39.3,0.4,41.0,-0.4,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 pointAt(luna,V(40,1.9,-4.8));holdProp(dario,saltChunk,0,1.1,0.52);
 place(inti,42.3,-0.8,-0.5);idle(inti,t);face(inti,'wide');holdProp(inti,clipboard);
 camMove(t,26,V(40,2.7,7.7),V(40,3.6,9.1),V(40.1,1.7,-3.3),V(40.1,1.65,-3.8),50,0.045,36);shadowR=14;cardAt=['LITHIUM UNDER THE CRUST',288,72,'#7fe8d8']});
// 28 crane 22 percent narrator set C
shot(27,t=>{hideAll();duo(38.6,0.65,41.3,0.1,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,saltChunk,0,1.2,0.55);holdProp(dario,clipboard);
 place(inti,42.5,-0.5,-0.5);idle(inti,t);face(inti,'calm');pointAt(inti,V(40,1.9,-4.8));
 camMove(t,27,V(40,4.2,7.4),V(40,2.4,5.4),V(40,1.85,-3.6),V(40,1.9,-4.1),50);shadowR=15;cardAt=['22% OF KNOWN LITHIUM',290,80,'#ffe36b']});
// 29 whip treasure under boots set A
shot(28,t=>{hideAll();duo(-1.05,0.15,1.1,-0.45,0.55,-0.8);idle(luna,t);idle(dario,t);face(dario,'shout');face(luna,'grin');wave(dario,t);
 whipCam(t,28,V(-2.6,1.7,3.6),V(2.1,1.65,3.3),V(-1.0,1.58,-1.9),V(0.8,1.58,-2.0));shadowR=10;bangAt=headC(dario).add(V(0.32,0.55,0));cardAt=['TREASURE UNDER MY BOOTS?',288,70,'#ffe36b']});
// 30 hero salt hotels set B
shot(29,t=>{hideAll();duo(-40.6,0.4,-39.1,-0.4,0.4,-0.6);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'wide');
 holdProp(luna,saltChunk,0,1.22,0.55);pointAt(dario,V(-45.4,2.2,-6.2),'Left');
 place(inti,-37.9,-0.7,-0.5);idle(inti,t);face(inti,'grin');wave(inti,t);
 camMove(t,29,V(-39.9,1.08,4.65),V(-39.9,1.24,3.9),V(-39.85,1.6,-2.3),V(-39.85,1.65,-2.6),45);shadowR=11;cardAt=['HOTELS MADE OF SALT',290,80,'#7fe8d8']});
// 31 OTS thin air narrator set A
shot(30,t=>{hideAll();duo(-1.2,-0.8,0.6,-0.15,0.5,-0.4);idle(luna,t);idle(dario,t);face(luna,'calm');face(dario,'wide');
 holdProp(luna,clipboard);holdProp(dario,binoculars,0,1.3,0.5);
 place(inti,1.95,-0.85,-0.5);idle(inti,t);face(inti,'wide');wave(inti,t+0.5);
 camMove(t,30,V(1.7,1.75,3.75),V(1.2,1.62,2.95),V(-0.3,1.55,-2.4),V(-0.4,1.58,-2.8),43);shadowR=10;cardAt=['3,600 METRES UP',292,86,'#ffe36b']});
// 32 hero sky you can walk on
shot(31,t=>{hideAll();duo(-1.2,-0.75,0.4,0.35,0.55,-0.2);idle(luna,t);idle(dario,t);face(dario,'grin');face(luna,'grin');
 holdProp(dario,dslr,0,1.1,0.6);holdProp(luna,ruler,0,1.12,0.52);
 place(inti,1.7,-0.9,-0.45);idle(inti,t);face(inti,'grin');wave(inti,t);
 camMove(t,31,V(0.15,1.02,4.65),V(0.15,1.2,3.9),V(0.1,1.58,-2.25),V(0.12,1.62,-2.55),46);shadowR=11;cardAt=['A SKY YOU CAN WALK ON',288,76,'#ffe36b']});
// 33 hero close mirror returns
shot(32,t=>{hideAll();duo(-0.3,0.2,0.95,-0.7,0.3,-0.55);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'grin');
 holdProp(luna,dslr,0,1.1,0.6);holdProp(dario,saltChunk,0,1.12,0.52);
 place(inti,2.0,-1.0,-0.45);idle(inti,t);face(inti,'grin');wave(inti,t+0.3);
 camMove(t,32,V(0.2,1.02,3.6),V(0.05,1.18,2.95),V(0.05,1.66,-1.9),V(0.08,1.72,-2.15),45);shadowR=11;cardAt=['THE MIRROR RETURNS',290,84,'#7fe8d8']});
// 34 pull-back payoff crowd on mirror
shot(33,t=>{hideAll();duo(-0.85,0.5,0.95,0.0,0.2,-0.4);idle(luna,t);idle(dario,t);face(luna,'grin');face(dario,'grin');wave(luna,t);wave(dario,t);
 place(inti,2.2,-0.35,-0.3);idle(inti,t);face(inti,'grin');wave(inti,t+0.3);
 crowd.forEach((c,i)=>{place(c,-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,33,V(0,2.3,6.9),V(0,3.7,9.2),V(0,1.85,-3.2),V(0,1.78,-4.0),50,0,37);shadowR=15;cardAt=["EARTH'S BIGGEST MIRROR!",288,72,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['desert','biggest','mirror','salt','because','rain','thin','sheet','impossibly','flat','salar','uyuni','bolivia','largest','bigger','city','ten','thousand','eighty-two','square','kilometres','roughly','hundred','bonneville','sky','horizon','disappears','december','april','shallow','lake','few','centimetres','deep','exactly','still','water','white','perfect','reflection','stretch','twenty-nine','across','walking','clouds','careful','gust','wind','wrinkle','height','varies','less','metre','doorstep','natural','ancient','lakes','dried','metres','crust','hexagon','patterns','crack','dry','surface','summer','hexagons','flamingos','breed','returns','level','satellites','calibration','trust','measurements','nasa','europe','space','agency','measure','gps','surveys','mapped','within','giant','ruler','under','hides','brine','rich','lithium','holds','twenty-two','percent','known','resources','treasure','boots','hotels','blocks','furniture','three','six','air','thin','okay','earth','built','walk','every','rainy','season','subscribe']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.72);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}

// ===== ANTI-MONOTON v2 (Kondo 14 Des 2026 03:41, skill poin 15) =====
// Tabel variasi: dialog ecu/low/ots/dutch/side/medium/benda/high;
// narasi wide-walk/top/crane-env/side-walk/benda/low-env/orbit.
// Aksi fisik nyata: jalan (clip walk), lompat, swap, OTS punggung, tunjuk benda.
const AMPROPS=PROPS;
const AMD=['ecu','low','ots','dutch','side','medium','benda','high'];
const AMN=['wide-walk','top','crane-env','side-walk','benda','low-env','orbit'];
const AMMODE=[];{let d=0,n=0;for(let li=0;li<FL.length;li++){
 if(li===0)AMMODE.push('hook');else if(li===FL.length-1)AMMODE.push('payoff');
 else if(SPEAKER[li]==='narr')AMMODE.push(AMN[n++%AMN.length]);
 else AMMODE.push(AMD[d++%AMD.length]);}}
function amWalk(c,t,dir){SR.clipAt(c,'walk',t*1.25+c.phase*3);
 c.root.rotation.y='x'==='z'?0.15:(dir>0?1.22:-1.22);c.root.updateMatrixWorld(true)}
function amStage(t,li){const mode=AMMODE[li];window.__amMode=mode;
 window.__amFace={ecu:0.38,low:0.27,ots:0.26,dutch:0.30,side:0.22,medium:0.25,benda:0.17,high:0.20}[mode]||0.25;
 window.__amOff=(li%2?0.38:-0.38);
 if(mode==='hook'||mode==='payoff')return;
 const u=eio(prog(t,li)),vis=ALL.filter(c=>c.root.visible);if(!vis.length)return;
 const cx=vis.reduce((s,c)=>s+c.root.position.x,0)/vis.length;
 const cz=vis.reduce((s,c)=>s+c.root.position.z,0)/vis.length;
 const dir=li%4<2?1:-1,hideProps=()=>AMPROPS.forEach(p=>p.visible=false);
 const walkMove=(c,k,span)=>{if('x'==='z'){c.root.position.z+=(u-0.5)*span;c.root.position.x+=(k-1)*0.35}
   else{c.root.position.x+=(u-0.5)*dir*span;c.root.position.z+=(k-1)*0.55}amWalk(c,t+k*0.4,dir)};
 if(['wide-walk','side-walk','crane-env','top','orbit','low-env'].includes(mode)){
  hideProps();vis.slice(0,3).forEach((c,k)=>walkMove(c,k,2.7-k*0.55));
  if(mode==='wide-walk')look(V(cx-dir*1.3,2.0,8.8-u*1.3),V(cx,1.45,cz-2.8),50);
  else if(mode==='side-walk')look(V(cx+dir*4.7,1.7,cz+3.6-u*0.9),V(cx,1.4,cz-0.8),46);
  else if(mode==='crane-env')look(V(cx-dir*2.6,5.4-u*1.7,9.6-u*1.7),V(cx,1.25,cz-3.4),52);
  else if(mode==='top')look(V(cx+dir*1.5,8.4-u*1.1,cz+4.8),V(cx,0.5,cz-1.6),50);
  else if(mode==='low-env')look(V(cx-dir*0.9,0.42,7.0-u*1.1),V(cx,1.95,cz-2.6),52);
  else{const a=-0.75+u*1.5,R=6.4;look(V(cx+Math.sin(a)*R,2.7+u*0.9,cz+Math.cos(a)*R),V(cx,1.45,cz-1.4),48)}
  shadowR=16;return}
 let sp=vis[0];
 if(typeof CHARMAP!=='undefined'&&CHARMAP[SPEAKER[li]]&&CHARMAP[SPEAKER[li]].root.visible)sp=CHARMAP[SPEAKER[li]];
 else if(SPEAKER[li]===SPEAKER[1]&&ALL[1].root.visible)sp=ALL[1];else if(ALL[0].root.visible)sp=ALL[0]
 const other=vis.find(c=>c!==sp)||sp,head=headC(sp),sx=sp.root.position.x,sz=sp.root.position.z;
 if(mode==='ecu'){other.root.position.x+=dir*1.5;other.root.position.z-=1.3;other.root.updateMatrixWorld(true);
  look(V(head.x+dir*0.52,head.y+0.16,sz+2.15-u*0.38),V(head.x-dir*0.24,head.y-0.30,sz-1.2),42)}
 else if(mode==='low'){hideProps();sp.root.position.y+=Math.sin(u*Math.PI)*0.34;sp.root.updateMatrixWorld(true);wave(sp,t);
  look(V(sx-dir*0.75,0.45,sz+3.7-u*0.55),V(sx,1.85,sz-1.6),48)}
 else if(mode==='ots'){hideProps();other.root.position.set(cx-dir*1.08,0,cz+2.2);
  other.root.rotation.y=Math.PI+dir*0.28;other.root.updateMatrixWorld(true);idle(other,t);
  look(V(cx-dir*0.5,1.66,cz+4.3-u*0.55),V(head.x,head.y-0.32,sz-1.4),44)}
 else if(mode==='dutch'){look(V(sx+dir*1.55,1.9,sz+3.4-u*0.65),V(head.x-dir*0.2,head.y-0.38,sz-1.2),44,0.13)}
 else if(mode==='side'){hideProps();sp.root.position.x+=(u-0.5)*dir*1.8;
  SR.clipAt(sp,'walk',t*1.25+sp.phase*3);sp.root.rotation.y=dir*0.95;sp.root.updateMatrixWorld(true);
  look(V(cx+dir*3.5,1.62,cz+3.3-u*0.5),V(sx,1.42,sz-1.0),45)}
 else if(mode==='medium'){const hx=vis[0].root.position.x;vis[0].root.position.x=vis[1]?vis[1].root.position.x:hx;
  if(vis[1])vis[1].root.position.x=hx;vis.forEach(c=>c.root.updateMatrixWorld(true));
  look(V(cx-dir*0.95,1.52,cz+4.5-u*0.75),V(cx+dir*0.25,1.48,cz-2.2),45)}
 else if(mode==='benda'){const prop=AMPROPS.filter(p=>p.visible).sort((a,b)=>a.position.distanceTo(sp.root.position)-b.position.distanceTo(sp.root.position))[0];
  if(prop){arm(sp,'Right',Lw(sp,-0.62,1.92,0.3),dirW(sp,-1,-0.2,0.3));
   look(V(prop.position.x+dir*0.55,prop.position.y+0.42,prop.position.z+1.95-u*0.32),
        V(prop.position.x-dir*0.18,prop.position.y+0.30,prop.position.z-0.9),44)}
  else look(V(sx+dir*0.6,1.7,sz+3.2-u*0.5),V(head.x,head.y-0.35,sz-1.2),44)}
 else if(mode==='high'){look(V(cx+dir*1.9,3.7-u*0.55,cz+4.7-u*0.6),V(cx,1.15,cz-2.4),48)}
 shadowR=13}

function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='luna'&&luna.root.visible)face(luna,'talk');if(sp==='dario'&&dario.root.visible)face(dario,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 ripples.forEach(o=>{const u=((t*0.45+o.ph)%1);o.m.scale.setScalar(o.s*(0.6+u*1.5));o.m.material.opacity=0.5*(1-u)});
 brineGlows.forEach(g=>{g.material.emissiveIntensity=0.85+0.25*Math.sin(t*2.6)});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
