// Video 197 Prince Rupert drop — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+dark shoes planted on lab floor,
// realistic held props (steel hammer wood handle, transparent tadpole glass drop long
// thin tail per ref, tweezers, safety goggles, beaker, glowing rod, clipboard),
// glass lab bench + quench tank + court 1660 + polarizer rainbow/powder, camera
// crane/hero/OTS/ECU-snap/whip/dolly-Dutch always moving. No music.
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
const SPEAKER=["glass", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr", "skeptic", "glass", "narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2e4038');
scene.fog=new THREE.Fog('#3a4a42',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#8a7050',2.25);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.8);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.27;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const glass=SR.build({...base,jacket:'#14666e',jacket2:'#0d4a52',style:'tunic',details:['collar','buttons','belt'],beltCol:'#3a2416',pattern:['pinstripe','#bfe8e2'],hat:'cap',hatCol:'#e86a10'});
const skeptic=SR.build({...base,jacket:'#d8a018',jacket2:'#a87a10',style:'tunic',details:['collar','buttons'],beltCol:'#241a12',pattern:['dots','#fff2c8'],hat:'beret',hatCol:'#7c1e3a'});
const assistant=SR.build({...base,jacket:'#c2185b',jacket2:'#8e1040',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f6ead2'],hat:'boonie',hatCol:'#2e7a4a'});
const CROWDDEF=[['#e8e2d4','#b8b0a0',['buttons']],['#3f8de0','#2a65a8',['collar']],['#6cc04a','#4a9431',['belt']],['#9a6ad6','#6e46a6',['sash']],['#e5483a','#b02e24',['buttons']],['#ee7a10','#b85a08',['collar']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[glass,skeptic,assistant,...crowd];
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
let seed=197;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// dark warm lab floor tiles + wall panels
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a3a2c';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=86)for(let x=0;x<w;x+=86){g.fillStyle=(x+y)%172?'#54422f':'#423324';g.fillRect(x+3,y+3,80,80)}
 for(let i=0;i<700;i++){g.fillStyle='rgba(230,200,150,.16)';g.fillRect(rnd()*w,rnd()*h,4,3)}},6,4);
const texWall=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#2e4038';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=128){g.fillStyle='#354a40';g.fillRect(x+4,0,120,h);g.fillStyle='rgba(255,210,150,.10)';g.fillRect(x+4,0,10,h)}
 for(let i=0;i<400;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(rnd()*w,rnd()*h,5,4)}},5,2);
const texWood=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7a5230';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=34){g.fillStyle=y%68?'#86603a':'#6e4a2a';g.fillRect(0,y,w,30)}
 for(let i=0;i<260;i++){g.strokeStyle=`rgba(50,32,18,${0.15+rnd()*0.3})`;g.lineWidth=2;const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(rnd()-0.5)*12);g.stroke()}},3,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={floor:mat('#ffffff',0.94,0,texFloor),wall:mat('#ffffff',0.95,0,texWall),wood:mat('#ffffff',0.9,0,texWood),
 woodDark:mat('#4e3520',0.9),dark:mat('#24201e',0.85),metal:mat('#9aa2a8',0.32,0.85),steel:mat('#5c646c',0.42,0.8),
 stone:mat('#8a7a66',0.95),white:mat('#f4efe2',0.7),cream:mat('#e8dcc0',0.85),red:mat('#a8321e',0.65),
 gold:mat('#c9a227',0.35,0.7),teal:mat('#14666e',0.7),orange:mat('#e86a10',0.65),
 water:new THREE.MeshStandardMaterial({color:'#2a7a9a',transparent:true,opacity:0.72,roughness:0.12,emissive:'#123c4e',emissiveIntensity:0.5}),
 glassMat:new THREE.MeshPhysicalMaterial({color:'#9fe0b8',transparent:true,opacity:0.52,roughness:0.06,metalness:0,clearcoat:1,clearcoatRoughness:0.08,emissive:'#2e7a52',emissiveIntensity:0.55}),
 glow:new THREE.MeshStandardMaterial({color:'#ff7a1a',emissive:'#ff5a00',emissiveIntensity:2.4,roughness:0.4}),
 lamp:new THREE.MeshBasicMaterial({color:'#ffe2a8'})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,14),material,x,y,z,parent);
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e1b14';g.textAlign='center';g.textBaseline='middle';let fs=82;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>26){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='40px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.woodDark,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.woodDark,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.woodDark,0.8*scale,-1.15*scale,-0.05,g);return g}
// Prince Rupert drop per ref: elongated teardrop head + very long thin curved tail
function makeDrop(scale=1,rainbow=false){const g=new THREE.Group();
 const head=sph(0.42,M.glassMat,-0.28,0,0,g);head.scale.set(1.45,0.92,0.92);
 const neck=sph(0.26,M.glassMat,0.22,0.02,0,g);neck.scale.set(1.5,0.62,0.62);
 let px=0.45,py=0.03;for(let i=0;i<16;i++){const u=i/16,r=0.085*(1-u)+0.012;
  const seg=sph(r,M.glassMat,px,py,0,g);seg.scale.set(2.2,0.8,0.8);
  px+=0.14;py+=Math.sin(u*2.4)*0.028-0.012;}
 const hi=sph(0.10,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.75}),-0.48,0.20,0.30,g);hi.scale.set(1.6,0.5,0.3);hi.castShadow=false;
 if(rainbow){const cols=['#ff4040','#ff9a1a','#ffe14d','#3fd65a','#2a9ae0','#8a4ae0'];
  cols.forEach((c,i)=>{const t=mesh(new THREE.TorusGeometry(0.34-i*0.045,0.028,8,28),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.85}),-0.28,0,0,g);
   t.rotation.y=Math.PI/2;t.scale.set(1,0.92,1);t.castShadow=false});}
 g.scale.setScalar(scale);return g}
function hammerProp(){const g=new THREE.Group();
 const handle=cyl(0.045,0.055,0.95,M.wood,0,0,0,g,10);
 box(0.34,0.17,0.17,M.steel,0,0.52,0,g);box(0.10,0.20,0.19,M.metal,-0.20,0.52,0,g);
 const claw=box(0.22,0.07,0.15,M.steel,0.26,0.58,0,g);claw.rotation.z=-0.5;return g}
function tweezersProp(){const g=new THREE.Group();
 for(const sd of[-1,1]){const a=box(0.72,0.035,0.07,M.metal,0,sd*0.055,0,g);a.rotation.z=sd*0.07;
  const tip=box(0.18,0.025,0.05,M.steel,0.42,sd*0.018,0,g);tip.rotation.z=-sd*0.10}
 box(0.10,0.16,0.09,M.steel,-0.38,0,0,g);return g}
function gogglesProp(){const g=new THREE.Group();
 const lens=box(0.62,0.24,0.05,new THREE.MeshPhysicalMaterial({color:'#bfe0ea',transparent:true,opacity:0.45,roughness:0.08,clearcoat:1}),0,0,0,g);
 box(0.68,0.06,0.07,M.orange,0,0.15,0,g);box(0.68,0.05,0.07,M.orange,0,-0.15,0,g);
 for(const sd of[-1,1])box(0.06,0.30,0.07,M.orange,sd*0.34,0,0,g);
 const strap=mesh(new THREE.TorusGeometry(0.34,0.035,8,22),M.dark,0,0,-0.10,g);strap.scale.set(1.15,0.55,1);return g}
function beakerProp(){const g=new THREE.Group();
 const cup=cyl(0.30,0.26,0.62,M.glassMat,0,0,0,g,20);cup.castShadow=false;
 cyl(0.27,0.24,0.42,M.water,0,-0.07,0,g,18);
 const rim=mesh(new THREE.TorusGeometry(0.30,0.025,8,24),M.glassMat,0,0.31,0,g);rim.rotation.x=Math.PI/2;return g}
function rodProp(){const g=new THREE.Group();
 const rod=cyl(0.035,0.035,1.15,M.glassMat,-0.25,0,0,g,10);rod.rotation.z=Math.PI/2;
 const blob=sph(0.12,M.glow,0.42,-0.06,0,g);blob.scale.set(1.2,1.35,1.2);
 const drip=sph(0.07,M.glow,0.42,-0.34,0,g);drip.scale.set(0.8,1.6,0.8);return g}
const droplets=[];
function lab(parent,boards,variant){const g=new THREE.Group();parent.add(g);
 const fl=mesh(new THREE.PlaneGeometry(28,12),M.floor,0,0,1.6,g);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const wall=box(28,9,0.5,M.wall,0,4.5,-6.2,g);wall.castShadow=false;
 // warm windows + hanging lamps
 for(let i=0;i<4;i++){const x=-6.6+i*4.4;
  box(2.6,3.4,0.12,M.woodDark,x,4.6,-5.9,g);
  const win=box(2.3,3.1,0.06,new THREE.MeshBasicMaterial({color:i%2?'#f7c98a':'#e8a86a'}),x,4.6,-5.82,g);win.castShadow=false;
  box(0.08,3.1,0.08,M.woodDark,x,4.6,-5.76,g);box(2.3,0.08,0.08,M.woodDark,x,4.6,-5.76,g)}
 for(let i=0;i<3;i++){const x=-3.6+i*3.6;cyl(0.03,0.03,1.6,M.dark,x,6.6,-2.6,g,7);
  const shade=cyl(0.16,0.55,0.5,M.teal,x,5.65,-2.6,g,16);
  const bulb=sph(0.17,M.lamp,x,5.42,-2.6,g);bulb.castShadow=false}
 // shelves with glass bottles (dense, neat)
 for(const sx of[-1,1])for(let s=0;s<3;s++){const y=2.0+s*1.05;
  box(3.4,0.10,0.55,M.wood,sx*5.4,y,-5.55,g);
  for(let i=0;i<6;i++){const bx=sx*5.4-1.4+i*0.56,bh=0.42+((i+s)%3)*0.16;
   const bot=cyl(0.13,0.15,bh,new THREE.MeshPhysicalMaterial({color:['#7ac8a8','#e8a86a','#7ab8e0','#c88ae0','#a8d86a','#e07a7a'][(i+s)%6],transparent:true,opacity:0.65,roughness:0.1,clearcoat:1}),bx,y+bh/2+0.05,-5.55,g,12);
   cyl(0.05,0.07,0.18,M.glassMat,bx,y+bh+0.13,-5.55,g,9)}}
 // main bench behind characters + giant drop on stand
 box(7.6,0.22,1.7,M.wood,0,1.02,-2.55,g);box(7.6,0.14,1.5,M.woodDark,0,0.28,-2.55,g);
 for(const sx of[-1,1])for(const sz of[-1,1])box(0.18,1.0,0.18,M.steel,sx*3.55,0.5,-2.55+sz*0.68,g);
 const stand=cyl(0.34,0.42,0.16,M.dark,-0.1,1.21,-2.55,g,18);
 const bigDrop=makeDrop(1.28,variant==='polar');bigDrop.position.set(-0.65,1.72,-2.55);bigDrop.rotation.z=0.10;g.add(bigDrop);
 if(variant==='polar'){const panel=box(4.6,2.7,0.10,new THREE.MeshBasicMaterial({color:'#2c4a3e'}),0,3.15,-4.6,g);panel.castShadow=false;
  for(let i=0;i<26;i++){const sh=mesh(new THREE.TetrahedronGeometry(0.035+rnd()*0.06),M.glassMat,(rnd()-0.5)*3.2,1.22+rnd()*0.75,-2.2+(rnd()-0.5)*0.9,g);
   sh.rotation.set(rnd()*3,rnd()*3,rnd()*3);droplets.push({m:sh,y0:sh.position.y,ph:rnd()})}
  const pile=sph(0.55,M.white,1.9,1.16,-2.45,g);pile.scale.set(1.4,0.32,1)}
 if(variant==='quench'){
  const tank=cyl(0.95,0.85,1.7,M.glassMat,2.55,1.95,-2.7,g,24);tank.castShadow=false;
  cyl(0.88,0.80,1.35,M.water,2.55,1.80,-2.7,g,22);
  for(let i=0;i<18;i++){const b=sph(0.045+rnd()*0.05,M.white,2.55+(rnd()-0.5)*1.3,1.35+rnd()*1.15,-2.7+(rnd()-0.5)*1.1,g);
   b.castShadow=false;droplets.push({m:b,y0:b.position.y,ph:rnd()})}
  box(1.7,2.3,1.5,M.dark,-3.15,1.15,-2.8,g);
  const mouth=box(1.05,1.15,0.12,M.glow,-3.15,1.25,-2.02,g);mouth.castShadow=false;
  cyl(0.30,0.38,1.5,M.steel,-3.15,3.0,-2.8,g,14);
  const rod=rodProp();rod.position.set(1.55,3.35,-2.7);rod.rotation.z=-0.25;g.add(rod)}
 if(variant==='court'){
  for(const sx of[-1,1]){cyl(0.34,0.42,6.4,M.cream,sx*4.6,3.2,-4.4,g,16);box(1.05,0.4,1.05,M.gold,sx*4.6,6.55,-4.4,g);box(1.05,0.4,1.05,M.gold,sx*4.6,0.2,-4.4,g)}
  box(2.2,2.6,0.14,M.red,0,4.5,-5.75,g);box(1.9,2.3,0.16,M.gold,0,4.5,-5.70,g);box(1.6,2.0,0.18,M.red,0,4.5,-5.65,g);const emb=makeDrop(0.55,false);emb.position.set(-0.35,4.5,-5.5);g.add(emb);
  const crown=cyl(0.42,0.52,0.42,M.gold,2.7,1.45,-2.55,g,14);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const spike=cyl(0.01,0.09,0.34,M.gold,2.7+Math.cos(a)*0.42,1.82,-2.55+Math.sin(a)*0.42,g,7)}
  for(const sx of[-1,1]){cyl(0.07,0.09,0.85,M.cream,sx*3.3,1.55,-2.5,g,10);
   const fl2=sph(0.09,M.glow,sx*3.3,2.08,-2.5,g);fl2.scale.y=1.7;fl2.castShadow=false}}
 // bench clutter: small drops, jars, hammer resting, books
 for(let i=0;i<4;i++){const d=makeDrop(0.42,false);d.position.set(-3.1+i*0.85,1.38,-3.05);d.rotation.y=0.4-i*0.2;g.add(d)}
 for(let i=0;i<3;i++){box(0.62,0.13,0.45,[M.red,M.teal,M.gold][i],3.05,1.20+i*0.14,-3.0,g)}
 const restHammer=hammerProp();restHammer.position.set(2.45,1.30,-2.15);restHammer.rotation.set(Math.PI/2,0,0.7);g.add(restHammer);
 board(boards[0],-3.35,3.15,-4.7,0.30,0.80,g,boards[1]);
 board(boards[2],3.35,3.1,-4.7,-0.30,0.80,g,boards[3]);
 return g}
const setA=new THREE.Group();scene.add(setA);
lab(setA,['PRINCE RUPERT DROP','SURVIVES A HAMMER','BATAVIAN TEAR','TAIL = DANGER'],'bench');
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
lab(setB,['QUENCHING','MOLTEN INTO COLD','SHELL FREEZES FIRST','CORE PULLS INSIDE'],'quench');
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
lab(setC,['ENGLAND 1660','FIVE GLASS DROPS','ROYAL SOCIETY','400 YEAR RIDDLE'],'court');
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
lab(setD,['400-700 MPa','LIKE STEEL','RAINBOW STRESS','EXPLODES TO POWDER'],'polar');
// held props — mitten at prop sides (real grip)
const hammer=hammerProp();scene.add(hammer);
const dropHeld=makeDrop(0.85,false);scene.add(dropHeld);
const dropHeld2=makeDrop(0.7,true);scene.add(dropHeld2);
const tweezers=tweezersProp();scene.add(tweezers);
const goggles=gogglesProp();scene.add(goggles);
const beaker=beakerProp();scene.add(beaker);
const rodHeld=rodProp();scene.add(rodHeld);
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const PROPS=[hammer,dropHeld,dropHeld2,tweezers,goggles,beaker,rodHeld,clipboard];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;prop.scale.setScalar(prop===hammer?0.9:prop===tweezers?0.9:prop===beaker?0.72:1);const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===hammer?0.10:prop===tweezers?0.34:(prop===dropHeld||prop===dropHeld2)?0.42:prop===beaker?0.30:prop===goggles?0.34:0.20;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(glass,x1,z1,ry1);place(skeptic,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['SURVIVES A HAMMER?!','ONE TAP SHOULD SHATTER!','BECAUSE: QUENCHING','PRINCE RUPERT DROP','A FROZEN TEAR?','BATAVIAN TEARS','MOLTEN INTO COLD','STRONGER? BACKWARDS!','SHELL HARDENS FIRST','CORE SHRINKS, PULLS','SQUEEZED + STRETCHED?','INVISIBLE ARGUMENT','ENGLAND, 1660','GLASS TEARS FOR A KING?','ROYAL SOCIETY','HAMMER BLOWS: NO BREAK','HIT IT HARDER!','15,000 NEWTONS','400-700 MEGAPASCALS','50 TONS, LIKE STEEL!','CRACKS PUSHED SHUT','RAINBOW STRESS','WHERE IS WEAKNESS?','THE THREAD TAIL','BREAK THE TAIL','ONE TINY SNIP?','GOGGLES ON. STAND BACK','4,000 MILES PER HOUR','EXPLODED TO POWDER!','MICROSECONDS!','400 YEAR RIDDLE','MAPPED IN 2016?','DESTRUCTION INSIDE','HAMMER COULD NOT BREAK'];
const SETOFF=[0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,40,40,40,0,0,0,0,0,0,80,80,80,80,80,80,80,80,80,40,40,0,0];
const KINDS=['hero','whip','ecu','crane','whip','hero','crane','whip','hero','ots','whip','hero','crane','whip','hero','ots','whip','ecu','hero','whip','crane','ots','whip','ecu','hero','whip','dolly','ecu','whip','hero','crane','whip','hero','payoff'];
function makeShot(li){
 const off=SETOFF[li],sp=SPEAKER[li],kind=KINDS[li];
 return t=>{hideAll();
  const heroFirst=sp!=='skeptic';
  duo(off+(heroFirst?-0.28:0.68),heroFirst?0.35:-0.5,off+(heroFirst?0.68:-0.28),heroFirst?-0.6:0.35,0.3,-0.45);
  idle(glass,t);idle(skeptic,t);place(assistant,off-1.75,-1.2,0.4);idle(assistant,t);face(assistant,li>=26?'wide':'calm');holdProp(assistant,li>=23?tweezers:goggles,0,1.0,0.52);
  face(glass,sp==='glass'?'grin':'calm');face(skeptic,sp==='skeptic'?'shout':'wide');
  const props=[hammer,dropHeld,dropHeld,dropHeld,dropHeld,dropHeld,rodHeld,beaker,beaker,dropHeld,dropHeld,dropHeld,dropHeld,clipboard,dropHeld,hammer,hammer,hammer,clipboard,clipboard,dropHeld,dropHeld2,dropHeld2,tweezers,tweezers,tweezers,goggles,tweezers,dropHeld,dropHeld,clipboard,clipboard,hammer,hammer];
  holdProp(glass,props[li],props[li]===hammer?-0.42:0,props[li]===hammer?0.88:1.0,0.58,props[li]===hammer?-0.85:0);
  if(li%3!==2)holdProp(skeptic,li%2?clipboard:beaker,0,0.95,0.52);else wave(skeptic,t);
  if(kind==='crane'||kind==='payoff'){
   place(assistant,off+2.3,-0.6,-0.45);idle(assistant,t);face(assistant,'grin');holdProp(assistant,goggles,0,1.05,0.52);
   crowd.slice(0,3).forEach((c,i)=>{place(c,off-3.5+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
  }
  if(kind==='payoff'){wave(glass,t);wave(skeptic,t);
   place(assistant,off+2.2,-0.35,-0.3);idle(assistant,t);face(assistant,'grin');wave(assistant,t+0.3);
   crowd.forEach((c,i)=>{place(c,off-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
  }
  const C=(x,y,z)=>V(off+x,y,z);
  if(kind==='hero')camMove(t,li,C(0.1,1.05,3.85),C(0.1,1.2,3.3),C(0.1,1.42,-2.0),C(0.12,1.46,-2.3),46);
  else if(kind==='ots')camMove(t,li,C(1.25,1.5,3.5),C(0.95,1.42,2.95),C(-0.25,1.5,-2.2),C(-0.35,1.53,-2.6),43);
  else if(kind==='ecu')camMove(t,li,C(0.95,1.85,3.6),C(0.72,1.78,2.85),C(-0.3,1.42,-2.0),C(-0.4,1.46,-2.3),42,0,34);
  else if(kind==='crane')camMove(t,li,C(0,3.15,5.5),C(0,2.05,4.35),C(0,1.6,-3.2),C(0,1.65,-3.6),50);
  else if(kind==='whip')whipCam(t,li,C(sp==='skeptic'?0.55:-0.55,1.55,3.8),C(sp==='skeptic'?-0.55:0.55,1.5,3.65),C(sp==='skeptic'?0.12:-0.12,1.5,-2.0),C(sp==='skeptic'?-0.1:0.1,1.5,-2.1),li%2?0.05:-0.05);
  else if(kind==='dolly')camMove(t,li,C(0,2.3,6.4),C(0,3.0,7.6),C(0.1,1.6,-3.2),C(0.1,1.55,-3.7),50,0.045,38);
  else camMove(t,li,C(0,2.0,5.9),C(0,3.1,7.4),C(0,1.75,-3.2),C(0,1.7,-4.0),50,0,39);
  shadowR=kind==='crane'||kind==='payoff'||kind==='dolly'?15:11;
  if(sp==='skeptic')bangAt=headC(skeptic).add(V(0.34,0.52,0));
  cardAt=[CARDS[li],li===0?288:292,CARDS[li].length>22?58:li===0?88:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 };
}
for(let li=0;li<34;li++)shot(li,makeShot(li));
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['glass','survives','hammer','explodes','fingertip','because','quenching','squeezing','stress','prince','rupert','drop','tadpole','batavian','tears','molten','cold','water','freezes','shell','hardens','shrinks','squeezed','stretched','secret','five','england','sixty','king','charles','royal','society','blows','harder','fifteen','thousand','newtons','four','hundred','seven','megapascals','fifty','tons','steel','cracks','rainbow','weakness','tail','thread','break','snip','goggles','stand','back','faster','miles','hour','exploded','powder','microseconds','riddle','sixteen','mapped','strongest','destruction','subscribe']);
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
 if(talking(li,t)){if(sp==='glass'&&glass.root.visible)face(glass,'talk');if(sp==='skeptic'&&skeptic.root.visible)face(skeptic,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 droplets.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*1.7+o.ph*6.28)*0.06;o.m.rotation.y+=0.002});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
