// Video 200 Arctic Tern — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+shoes planted on sand/lab floor,
// banded pistol shrimp giant claw plunger/socket, cavitation bubble flash (estimate not measured),
// watchman goby, realistic held props, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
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
const SPEAKER=["sanna","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna","narr","milo","sanna"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#46687c');
scene.fog=new THREE.Fog('#7fa3b5',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#dfeef5','#4a5a66',1.12);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',2.2);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.70;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#3a2416',sole:'#241610',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#4a2e1a',flatCloth:true,noodle:true,mitten:true};
const sanna=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#e07a1e'});
const milo=SR.build({...base,jacket:'#b03a2a',jacket2:'#8e2a1e',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['plaid','#f2e2c8'],hat:'cap',hatCol:'#2a4a6e'});
const nia=SR.build({...base,jacket:'#2e6ea8',jacket2:'#1e4e7a',style:'tunic',details:['belt','buttons'],beltCol:'#3a2416',pattern:['dots','#ffffff'],hat:'cap',hatCol:'#f2cf2c'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[sanna,milo,nia,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=200;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});

const texSnow=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#cfdde6';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['rgba(255,255,255,.75)','rgba(165,190,205,.7)','rgba(120,150,170,.55)','rgba(230,240,245,.8)'][i%4];
  g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);g.fillRect(0,0,16,5);g.restore()}
 for(let i=0;i<220;i++){g.strokeStyle='rgba(140,175,200,.8)';g.lineWidth=2;const x=rnd()*w,y=rnd()*h;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+18,y+4);g.stroke()}},10,10);
const texSea=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1d4e63';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.strokeStyle=['rgba(90,170,200,.55)','rgba(40,110,140,.7)','rgba(180,225,240,.5)'][i%3];g.lineWidth=2+rnd()*3;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+22,y-7,x+48,y);g.stroke()}},8,8);
const texGlobe=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#2478a8';g.fillRect(0,0,w,h);
 g.fillStyle='#eef4f6';g.fillRect(0,0,w,26);g.fillRect(0,h-30,w,30);
 const land=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0.4,0,7);g.fill()};
 land(95,72,58,34,'#4a9a58');land(130,145,34,52,'#57a04a');land(262,66,66,36,'#c9a85a');
 land(278,128,42,50,'#d8b96a');land(392,78,72,38,'#6aa85a');land(430,168,42,28,'#c98a4a');
 land(205,42,34,20,'#eef4f6');});
const M={snow:mat('#ffffff',0.95,0,texSnow),sea:mat('#ffffff',0.55,0.05,texSea),ice:mat('#dcebf2',0.7),
 iceBlue:mat('#9fc8dc',0.6),rock:mat('#5c666e',1),rock2:mat('#424c54',1),dark:mat('#24201e',0.85),
 white:mat('#f4f6f6',0.8),cream:mat('#e8e2d4',0.85),grey:mat('#b9c4c9',0.9),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 metal:mat('#8a9298',0.38,0.8),steel:mat('#5c646c',0.45,0.75),orange:mat('#e07a1e',0.65,0.1),
 red:mat('#d8261c',0.55),black:mat('#14161a',0.7),gold:mat('#a87c22',0.45,0.8),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,metalness:0.2,transparent:true,opacity:0.55}),
 route:new THREE.MeshBasicMaterial({color:'#ffb02e'}),eye:mat('#14100e',0.3,0.2),
 globe:mat('#ffffff',0.65,0,texGlobe),krill:mat('#e86a3a',0.7),teal:mat('#1e7a8a',0.7)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6f9db8');gr.addColorStop(0.5,'#a8c8d4');gr.addColorStop(0.82,'#f2dca8');gr.addColorStop(1,'#e8b878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
const ANIM=[];
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#14506e';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function tube(points,r,material,parent){const curve=new THREE.CatmullRomCurve3(points);
 return mesh(new THREE.TubeGeometry(curve,32,r,6),material,0,0,0,parent)}
function makeTern(scale=1){const g=new THREE.Group();g.scale.setScalar(scale);
 const body=sph(0.34,M.white,0,0,0,g);body.scale.set(0.78,0.72,1.55);
 const mantle=sph(0.32,M.grey,0,0.1,-0.08,g);mantle.scale.set(0.72,0.5,1.35);
 const head=sph(0.2,M.white,0,0.24,0.48,g);
 const cap=sph(0.205,M.black,0,0.32,0.44,g);cap.scale.set(0.95,0.62,1.0);
 const beak=mesh(new THREE.ConeGeometry(0.055,0.34,10),M.red,0,0.2,0.78,g);beak.rotation.x=Math.PI/2;
 sph(0.035,M.eye,-0.13,0.28,0.6,g);sph(0.035,M.eye,0.13,0.28,0.6,g);
 const wings=[];
 for(const sd of[-1,1]){const wg=new THREE.Group();wg.position.set(sd*0.2,0.16,0.05);g.add(wg);
  const w=sph(0.5,M.white,sd*0.62,0,-0.05,wg);w.scale.set(1.55,0.1,0.42);w.rotation.y=sd*-0.18;
  const tip=sph(0.34,M.grey,sd*1.28,0,-0.2,wg);tip.scale.set(1.3,0.08,0.3);tip.rotation.y=sd*-0.3;
  wings.push({wg,sd})}
 for(const sd of[-1,1]){const tail=mesh(new THREE.ConeGeometry(0.07,0.72,8),M.white,sd*0.13,0.02,-0.78,g);
  tail.rotation.x=-Math.PI/2+0.12;tail.rotation.z=sd*0.22;tail.scale.z=0.4}
 for(const sd of[-1,1]){cyl(0.022,0.022,0.3,M.red,sd*0.1,-0.34,0.08,g,7);
  const foot=mesh(new THREE.ConeGeometry(0.09,0.22,8),M.red,sd*0.1,-0.5,0.16,g);foot.rotation.x=Math.PI/2;foot.scale.y=1;foot.scale.x=1.2}
 const ring=mesh(new THREE.TorusGeometry(0.045,0.016,7,16),mat('#2456c8',0.5),0.1,-0.42,0.08,g);ring.rotation.x=Math.PI/2;
 box(0.07,0.1,0.045,M.black,0.16,-0.4,0.08,g);
 g.userData.wings=wings;return g}
function flock(parent,n=7,y=5.2){const birds=[];
 for(let i=0;i<n;i++){const b=makeTern(0.55+rnd()*0.25);parent.add(b);birds.push({b,ph:rnd()*6.28,r:5.5+rnd()*4,h:y+rnd()*1.6,sp:0.25+rnd()*0.15})}
 ANIM.push(t=>{birds.forEach(o=>{const a=t*o.sp+o.ph;o.b.position.set(Math.cos(a)*o.r,o.h+Math.sin(t*1.3+o.ph)*0.35,-6+Math.sin(a)*o.r*0.45);
  o.b.rotation.y=-a;o.b.userData.wings.forEach(w=>{w.wg.rotation.z=w.sd*Math.sin(t*7+o.ph)*0.55})})})}
function iceberg(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 const main=mesh(new THREE.IcosahedronGeometry(1.6*s,0),M.ice,0,0.9*s,0,g);main.scale.set(1.3,0.95,0.9);main.rotation.set(0.2,rnd()*3,0.15);
 const blue=mesh(new THREE.IcosahedronGeometry(1.0*s,0),M.iceBlue,1.1*s,0.5*s,0.4*s,g);blue.scale.set(1.1,0.7,0.8);
 const top=mesh(new THREE.ConeGeometry(0.9*s,1.5*s,7),M.white,-0.7*s,1.9*s,-0.2*s,g);top.rotation.z=0.18;return g}
function polarDecor(parent,sea=true){const fl=mesh(new THREE.CircleGeometry(36,48),M.snow,0,-0.02,-2,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 if(sea){const seaM=mesh(new THREE.PlaneGeometry(70,26),M.sea,0,0.02,-19,parent);seaM.rotation.x=-Math.PI/2;seaM.castShadow=false;
  ANIM.push(t=>{seaM.position.y=0.02+Math.sin(t*0.9)*0.03})}
 for(let i=0;i<7;i++){const m=sph(5+rnd()*4,M.iceBlue,-32+i*10,0.2,-27-rnd()*6,parent);m.castShadow=false;m.scale.set(1,0.38,0.5)}
 iceberg(parent,-8.5,-11,1.15);iceberg(parent,8.6,-12,1.35);iceberg(parent,-5.5,-15,0.8);iceberg(parent,5.2,-16,0.9);
 for(let i=0;i<20;i++){const x=-9+i*0.95+(rnd()-0.5)*0.6,z=-1.4-rnd()*4.5;
  if(i%3===0){const f=cyl(0.5+rnd()*0.5,0.65+rnd()*0.5,0.22,M.ice,x,0.08,z,parent,9);f.scale.z=0.75}
  else if(i%3===1){const rk=mesh(new THREE.IcosahedronGeometry(0.26+rnd()*0.36,0),i%2?M.rock:M.rock2,x,0.16,z,parent);rk.scale.y=0.65;rk.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
  else{const sn=sph(0.42+rnd()*0.3,M.white,x,0.18,z,parent);sn.scale.y=0.5}}
 for(let i=0;i<14;i++){const egg=sph(0.11,M.cream,-6+rnd()*12,0.09,-2.2-rnd()*2.5,parent);egg.scale.y=1.25}
 const flakes=[];
 for(let i=0;i<26;i++){const f=sph(0.045,M.white,-8+rnd()*16,1+rnd()*5,-1-rnd()*6,parent);f.castShadow=false;
  flakes.push({m:f,x:f.position.x,z:f.position.z,ph:rnd()*6,sp:0.35+rnd()*0.3})}
 ANIM.push(t=>{flakes.forEach(f=>{f.m.position.y=5.6-((t*f.sp+f.ph)%5.4);f.m.position.x=f.x+Math.sin(t*1.2+f.ph)*0.4})})}
function bigGlobe(parent,x,y,z,r=2.1){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const ball=sph(r,M.globe,0,0,0,g);ball.rotation.y=-0.7;
 tube([V(-0.5,r*0.92,r*0.35),V(0.55,r*0.45,r*0.92),V(-0.45,0,r*1.0),V(0.5,-r*0.5,r*0.9),V(-0.2,-r*0.92,r*0.4)],0.045,M.route,g);
 sph(0.11,M.red,-0.5,r*0.92,r*0.38,g);sph(0.11,M.red,-0.2,-r*0.92,r*0.43,g);
 const axis=cyl(0.045,0.045,r*2.5,M.metal,0,0,0,g,9);axis.rotation.z=0.41;
 cyl(0.09,0.13,1.4,M.wood,0,-r-0.65,0,g,10);cyl(0.75,0.9,0.22,M.wood,0,-r-1.35,0,g,18);
 ANIM.push(t=>{ball.rotation.y=-0.7+Math.sin(t*0.35)*0.14});return g}
// SET A Arctic Greenland x0 — hook, colony, globe route
const setA=new THREE.Group();scene.add(setA);
{polarDecor(setA);flock(setA,8,5.4);bigGlobe(setA,0,4.35,-8.6,2.05);
 board('ARCTIC TERN',-3.0,2.55,-3.7,0.28,0.68,setA,'TWO SUMMERS?');
 board('70,900 KM',3.0,2.5,-5.3,-0.28,0.68,setA,'TRACKED AVERAGE');}
// SET B North Atlantic pit stop x-40 — waves, krill, fish, diving terns
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{polarDecor(setB);flock(setB,10,4.6);
 for(let i=0;i<12;i++){const wv=mesh(new THREE.TorusGeometry(0.7+rnd()*0.7,0.09,7,18,Math.PI),M.iceBlue,-7+i*1.25,0.12,-3.4-(i%3)*1.5,setB);
  wv.rotation.x=Math.PI/2;wv.castShadow=false}
 const krill=[];
 for(let i=0;i<22;i++){const k=sph(0.09,M.krill,-6.5+rnd()*13,0.22,-2.6-rnd()*3.5,setB);k.scale.set(0.7,0.6,1.7);
  krill.push({m:k,ph:rnd()*6})}
 ANIM.push(t=>{krill.forEach(k=>{k.m.position.y=0.22+Math.abs(Math.sin(t*2.4+k.ph))*0.22;k.m.rotation.y=Math.sin(t+k.ph)})});
 for(let i=0;i<8;i++){const fish=sph(0.16,M.teal,-5.5+i*1.55,0.35,-4.6-(i%2),setB);fish.scale.set(0.55,0.7,1.9);
  const tailF=mesh(new THREE.ConeGeometry(0.13,0.3,7),M.teal,fish.position.x,0.35,fish.position.z-0.42,setB);tailF.rotation.x=-Math.PI/2}
 board('PIT STOP',-3.0,2.55,-3.7,0.28,0.68,setB,'NORTH ATLANTIC');
 board('KRILL FEAST',3.0,2.5,-5.3,-0.28,0.68,setB,'WEEKS OF FOOD');}
// SET C Weddell Sea x+40 — Antarctic summer
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{polarDecor(setC);flock(setC,8,5.0);iceberg(setC,0,-13.5,1.7);
 for(let i=0;i<16;i++){const k=sph(0.1,M.krill,-6+rnd()*12,0.2,-2.8-rnd()*3,setC);k.scale.set(0.7,0.6,1.7)}
 board('WEDDELL SEA',-3.0,2.55,-3.7,0.28,0.68,setC,'ANTARCTICA');
 board('SUMMER AGAIN!',3.0,2.5,-5.3,-0.28,0.68,setC,'ENDLESS LIGHT');}
// SET D route/wind lab x+80 — S route, wind arrows, moon estimate
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{polarDecor(setD);flock(setD,6,5.6);bigGlobe(setD,0,4.5,-8.8,2.2);
 for(let i=0;i<5;i++){const ar=new THREE.Group();ar.position.set(-4.5+i*2.2,3.1+(i%2)*0.9,-5.6);setD.add(ar);
  cyl(0.05,0.05,1.15,M.route,0,0,0,ar,8).rotation.z=Math.PI/2;
  const hd=mesh(new THREE.ConeGeometry(0.17,0.45,10),M.route,0.78,0,0,ar);hd.rotation.z=-Math.PI/2;
  ANIM.push(t=>{ar.position.x=-4.5+i*2.2+Math.sin(t*1.6+i)*0.28})}
 const moon=sph(0.85,mat('#d8d8dc',0.95),5.6,6.4,-10,setD);moon.castShadow=false;
 board('GIANT S ROUTE',-3.0,2.55,-3.7,0.28,0.68,setD,'RIDE THE WIND');
 board('MOON x3?',3.0,2.5,-5.3,-0.28,0.68,setD,'ESTIMATE');}
// held props — mitten at prop sides (real grip)
const ternProp=makeTern(0.72);scene.add(ternProp);ternProp.userData.hw=0.34;ternProp.rotation.y=0.5;
ANIM.push(t=>{ternProp.userData.wings.forEach(w=>{w.wg.rotation.z=w.sd*(0.12+Math.sin(t*6)*0.16)})});
const clipboard=new THREE.Group();scene.add(clipboard);clipboard.userData.hw=0.2;
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const binoculars=new THREE.Group();scene.add(binoculars);binoculars.userData.hw=0.19;binoculars.scale.setScalar(0.8);
{for(const dx of[-0.14,0.14]){cyl(0.1,0.115,0.42,M.dark,dx,0,0,binoculars,14).rotation.x=Math.PI/2;
  cyl(0.115,0.115,0.07,M.metal,dx,0,0.2,binoculars,14).rotation.x=Math.PI/2;
  const lens=mesh(new THREE.CircleGeometry(0.09,18),M.glass,dx,0,0.24,binoculars);lens.castShadow=false;
  cyl(0.07,0.08,0.1,M.dark,dx,0,-0.24,binoculars,12).rotation.x=Math.PI/2}
 box(0.16,0.09,0.2,M.dark,0,0.02,0,binoculars);cyl(0.045,0.045,0.07,M.metal,0,0.1,0,binoculars,10)}
const phone=new THREE.Group();scene.add(phone);phone.userData.hw=0.14;phone.scale.setScalar(0.78);
{box(0.32,0.62,0.045,M.black,0,0,0,phone);
 const scr=box(0.27,0.54,0.012,new THREE.MeshBasicMaterial({color:'#7fd4f2'}),0,0,0.03,phone);scr.castShadow=false;
 box(0.2,0.07,0.014,M.white,0,0.16,0.04,phone);box(0.2,0.07,0.014,M.orange,0,0.02,0.04,phone);box(0.2,0.07,0.014,M.teal,0,-0.12,0.04,phone)}
const ropeS=new THREE.Group();scene.add(ropeS);ropeS.userData.hw=0.2;ropeS.scale.setScalar(0.62);
{tube([V(-0.1,0.55,0),V(0.32,0.28,0.03),V(-0.32,0,0.05),V(0.3,-0.3,0.03),V(-0.08,-0.58,0)],0.045,M.route,ropeS);
 sph(0.08,M.red,-0.1,0.58,0,ropeS);sph(0.08,M.red,-0.08,-0.6,0,ropeS)}
const globeProp=new THREE.Group();scene.add(globeProp);globeProp.userData.hw=0.34;
{sph(0.36,M.globe,0,0.08,0,globeProp).rotation.y=-0.7;
 tube([V(-0.08,0.4,0.18),V(0.16,0.18,0.33),V(-0.14,-0.02,0.34),V(0.1,-0.24,0.28)],0.022,M.route,globeProp);
 cyl(0.04,0.06,0.34,M.wood,0,-0.42,0,globeProp,9);cyl(0.24,0.28,0.07,M.wood,0,-0.6,0,globeProp,14)}
const geoProp=new THREE.Group();scene.add(geoProp);geoProp.userData.hw=0.24;
{box(0.2,0.3,0.12,M.black,0,0.05,0,geoProp);box(0.13,0.13,0.03,M.glass,0,0.13,0.07,geoProp);
 const r1=mesh(new THREE.TorusGeometry(0.19,0.035,8,22),mat('#2456c8',0.5),0,-0.32,0,geoProp);
 const r2=mesh(new THREE.TorusGeometry(0.15,0.03,8,22),M.metal,0,-0.32,0.05,geoProp);
 box(0.3,0.09,0.03,M.white,0,-0.55,0,geoProp)}
const krillJar=new THREE.Group();scene.add(krillJar);krillJar.userData.hw=0.2;
{cyl(0.2,0.22,0.52,M.glass,0,0,0,krillJar,16);cyl(0.21,0.21,0.08,M.metal,0,0.3,0,krillJar,16);
 for(let i=0;i<9;i++){const k=sph(0.055,M.krill,(rnd()-0.5)*0.24,-0.16+rnd()*0.34,(rnd()-0.5)*0.24,krillJar);k.scale.set(0.7,0.6,1.8)}}
const PROPS=[ternProp,clipboard,binoculars,phone,ropeS,globeProp,geoProp,krillJar];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop.userData.hw||0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(sanna,x1,z1,ry1);place(milo,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// Shot plan: types cycle hero/OTS/ECU-snap/crane/whip/dolly-Dutch per mandat; sets A0 B-40 C40 D80 A0
const SETOFF=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,40,40,40,40,40,80,80,80,80,80,80,80,80,0,0];
const CARDS=[['TWO SUMMERS?!',72,'#ffe36b'],
['NOBODY GETS TWO!',72,'#ffffff'],
['BECAUSE: POLE TO POLE!',58,'#a8e8f0'],
['LIGHTER THAN YOUR PHONE!',58,'#ffe36b'],
['A SHORT EASY LOOP?',58,'#ffffff'],
['70,900 KM A YEAR!',72,'#ffe36b'],
['TWICE AROUND EARTH!',58,'#a8e8f0'],
['IT WOULD FALL APART!',58,'#ffffff'],
['11 TINY GEOLOCATORS',58,'#ffe36b'],
['ONLY 1.4 GRAMS!',72,'#a8e8f0'],
['SMALLER THAN A PAPERCLIP?',58,'#ffffff'],
['SUNRISE + SUNSET = MAP',58,'#ffe36b'],
['ARCTIC SUMMER',72,'#a8e8f0'],
['ESCAPE SOUTH!',72,'#ffffff'],
['NOT A STRAIGHT LINE!',58,'#ffe36b'],
['WEEKS IN THE ATLANTIC',58,'#a8e8f0'],
['OCEAN PIT STOP?',72,'#ffffff'],
['WHERE WATERS MIX...',58,'#ffe36b'],
['KRILL FEAST!',72,'#a8e8f0'],
['THE SMART DETOUR!',72,'#ffffff'],
['AFRICA OR S. AMERICA',58,'#ffe36b'],
['WEDDELL SEA!',72,'#a8e8f0'],
['SUMMER THERE TOO?!',58,'#ffffff'],
['ANTARCTIC SUMMER!',72,'#ffe36b'],
['NORTH FROZE DARK',72,'#a8e8f0'],
['WINTER NEVER CATCHES?',58,'#ffffff'],
['A GIANT S!',72,'#ffe36b'],
['CROSS AT THE EQUATOR',58,'#a8e8f0'],
['RIDE THE WIND!',72,'#ffffff'],
['OVER 80,000 KM!',72,'#ffe36b'],
['30 YEARS = ?',72,'#a8e8f0'],
['TO THE MOON?',72,'#ffffff'],
['2.4 MILLION KM!',72,'#ffe36b'],
['NEVER NONSTOP',72,'#ff8a6a'],
['ZERO WINTER. RESPECT.',58,'#ffffff'],
['WINTER CANNOT CATCH IT',58,'#ffe36b']];
const TYPES=['hero','ots','ecu','crane','whip','dolly','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','ecu','hero','crane','dolly','ots','whip','hero','crane','ots','whip','pullback'];
const PROPPLAN=[[ternProp,phone],[phone,clipboard],[globeProp,clipboard],[phone,ternProp],[clipboard,phone],[globeProp,clipboard],[globeProp,binoculars],[ternProp,clipboard],[geoProp,clipboard],[geoProp,phone],[geoProp,clipboard],[clipboard,binoculars],[binoculars,clipboard],[globeProp,clipboard],[ternProp,globeProp],[binoculars,krillJar],[clipboard,krillJar],[krillJar,clipboard],[krillJar,binoculars],[globeProp,clipboard],[globeProp,clipboard],[binoculars,clipboard],[ternProp,phone],[ternProp,binoculars],[binoculars,clipboard],[ternProp,clipboard],[ternProp,globeProp],[globeProp,clipboard],[ternProp,binoculars],[globeProp,clipboard],[clipboard,phone],[phone,clipboard],[globeProp,clipboard],[krillJar,clipboard],[ternProp,clipboard],[ternProp,clipboard]];
for(let li=0;li<36;li++){
 shot(li,t=>{hideAll();const off=SETOFF[li],type=TYPES[li],sp=SPEAKER[li];
  const sway=Math.sin(t*1.7+li)*0.06;
  if(type==='crane'||type==='pullback'){
   duo(off-1.5,0.85,off+1.35,0.35,0.3,-0.5);
   place(nia,off+2.9,-0.7,-0.5);idle(nia,t);face(nia,li===35?'grin':'calm');
   crowd.slice(0,li===35?6:3).forEach((c,i)=>{place(c,off-4.1+i*1.35,-0.7-(i%2)*0.9,0.3);idle(c,t);face(c,li===35?'grin':'calm');if(li===35)wave(c,t+i*0.22)});
  }else if(type==='ots'){
   duo(off-1.2,-1.05,off+0.4,-0.2,0.5,-0.25);
   place(nia,off+2.1,-0.95,-0.55);idle(nia,t);face(nia,'calm');
  }else if(type==='ecu'){
   duo(off-0.55,-0.4,off+0.8,-1.05,0.55,-0.7);
   place(nia,off+2.2,-0.7,-0.5);idle(nia,t);face(nia,'wide');
  }else if(type==='whip'){
   duo(off-1.05,0.2,off+1.1,-0.4,0.55,-0.8);
   place(nia,off+2.3,-1.1,-0.5);idle(nia,t);face(nia,'wide');
  }else{
   duo(off-0.42+sway,0.55,off+0.95,-0.35,0.38,-0.55);
   place(nia,off+2.05,-1.05,-0.5);idle(nia,t);face(nia,li%5===0?'wide':'calm');
  }
  idle(sanna,t);idle(milo,t);
  face(sanna,sp==='sanna'?'grin':'calm');face(milo,sp==='milo'?'shout':'wide');
  if(li===5||li===14||li===29)face(sanna,'shout');
  const [pa,pb]=PROPPLAN[li];
  holdProp(sanna,pa,-0.14,1.04,0.52);holdProp(milo,pb,0.18,1.02,0.5);if(pa===ternProp)ternProp.rotation.y+=0.75;if(pb===ternProp)ternProp.rotation.y+=0.75;
  if(type==='whip'&&sp==='milo')wave(milo,t);
  if(li===35){wave(sanna,t);wave(nia,t+0.3)}
  if(sp==='milo'&&(type==='whip'||type==='ots'))bangAt=headC(milo).add(V(0.34,0.55,0));
  shadowR=type==='crane'||type==='pullback'?15:10;
  cardAt=[CARDS[li][0],290,CARDS[li][1],CARDS[li][2]];
  if(type==='hero')camMove(t,li,V(off+0.1,0.98,4.65),V(off+0.1,1.16,3.95),V(off+0.1,1.5,-2.1),V(off+0.12,1.56,-2.4),46);
  else if(type==='ots')camMove(t,li,V(off+1.85,1.78,3.8),V(off+1.3,1.64,3.0),V(off-0.35,1.56,-2.4),V(off-0.45,1.6,-2.8),43);
  else if(type==='ecu')camMove(t,li,V(off+1.1,2.0,4.05),V(off+0.8,1.88,3.15),V(off-0.4,1.52,-2.3),V(off-0.5,1.58,-2.7),42,0,33);
  else if(type==='crane')camMove(t,li,V(off,3.9,6.6),V(off,2.3,5.1),V(off,1.85,-3.2),V(off,1.9,-3.7),48);
  else if(type==='whip')whipCam(t,li,V(off-2.55,1.72,3.65),V(off+2.15,1.62,3.3),V(off-1.0,1.6,-2.0),V(off+0.8,1.6,-2.1),li%2?0.05:-0.05);
  else if(type==='dolly')camMove(t,li,V(off,2.55,7.4),V(off,3.45,8.9),V(off+0.1,1.68,-3.2),V(off+0.1,1.62,-3.7),50,0.05,36);
  else camMove(t,li,V(off,2.3,6.9),V(off,3.7,9.2),V(off,1.9,-3.4),V(off,1.82,-4.2),50,0,37);
 });
}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['tiny','bird','two','summers','because','pole','winds','phone','grams','tracked','averaged','seventy','thousand','nine','hundred','kilometres','twice','earth','geolocators','gram','paperclip','sunrise','sunset','arctic','antarctica','atlantic','pit','krill','feast','africa','america','december','weddell','endless','light','winter','giant','equator','prevailing','energy','eighty','estimate','moon','million','roughly','feed','never','nonstop','subscribe','catch']);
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
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='sanna'&&sanna.root.visible)face(sanna,'talk');if(sp==='milo'&&milo.root.visible)face(milo,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 ANIM.forEach(fn=>fn(t));
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
