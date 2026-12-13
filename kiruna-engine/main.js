// Video 208 Kiruna church move — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+dark shoes on snow, red A-frame wooden
// church on SPMT trailers (ref LKAB photo), bell tower, crack, houses on trailers, new centre,
// camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch always moving. No music.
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
const SPEAKER=["builder","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr","skeptic","builder","narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#46586e');
scene.fog=new THREE.Fog('#5a6c82',40,140);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e8f8','#6a5a48',2.35);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.02;U.uSat.value=1.18;U.uCon.value=1.22;U.uWarm.value=0.09;U.uVig.value=0.42;U.uTeal.value=0.05;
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
const builder=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','buttons','belt'],beltCol:'#3a2416',pattern:['hstripes','#ffe14d'],hat:'cap',hatCol:'#f2c018'});
const skeptic=SR.build({...base,jacket:'#14666e',jacket2:'#0d4a52',style:'tunic',details:['collar','buttons'],beltCol:'#241a12',pattern:['dots','#fff2c8'],hat:'beret',hatCol:'#7c1e3a'});
const worker=SR.build({...base,jacket:'#d8a018',jacket2:'#a87a10',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f6ead2'],hat:'boonie',hatCol:'#2e7a4a'});
const CROWDDEF=[['#e8e2d4','#b8b0a0',['buttons']],['#3f8de0','#2a65a8',['collar']],['#6cc04a','#4a9431',['belt']],['#9a6ad6','#6e46a6',['sash']],['#e5483a','#b02e24',['buttons']],['#ee7a10','#b85a08',['collar']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[builder,skeptic,worker,...crowd];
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
let seed=208;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texSnow=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#93a7bc';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(${200+rnd()*55|0},${215+rnd()*40|0},235,${0.2+rnd()*0.4})`;g.fillRect(rnd()*w,rnd()*h,6,3)}
 for(let i=0;i<500;i++){g.fillStyle='rgba(70,90,115,.28)';g.fillRect(rnd()*w,rnd()*h,7,4)}},7,5);
const texPlank=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a3a28';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=42){g.fillStyle=(x/42)%2?'#a5402c':'#8c3222';g.fillRect(x+2,0,38,h)}
 for(let i=0;i<700;i++){g.fillStyle='rgba(40,14,10,.25)';g.fillRect(rnd()*w,rnd()*h,4,14)}},3,2);
const texGrid=canvasTex(256,384,(g,w,h)=>{g.fillStyle='#e8e2d2';g.fillRect(0,0,w,h);
 g.fillStyle='#3a4a5e';for(let y=8;y<h-8;y+=42)for(let x=8;x<w-8;x+=42)g.fillRect(x,y,34,34);
 g.strokeStyle='#f4efe2';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={snow:mat('#ffffff',0.95,0,texSnow),plank:mat('#ffffff',0.9,0,texPlank),redDark:mat('#5e1f18',0.9),
 grid:mat('#ffffff',0.4,0,texGrid),wood:mat('#7a5230',0.9),woodDark:mat('#4e3520',0.9),dark:mat('#24201e',0.85),
 metal:mat('#9aa2a8',0.32,0.85),steel:mat('#5c646c',0.42,0.8),stone:mat('#6e7a86',0.95),
 white:mat('#e8eef4',0.8),cream:mat('#e8dcc0',0.85),red:mat('#a8321e',0.65),gold:mat('#c9a227',0.35,0.7),
 teal:mat('#14666e',0.7),orange:mat('#e86a10',0.65),yellow:mat('#f2c018',0.65),pine:mat('#2c5238',0.95),
 rock:mat('#5e6a76',0.98),road:mat('#3c4249',0.95),tire:mat('#191b1e',0.9),
 glass:new THREE.MeshStandardMaterial({color:'#ffe2a8',emissive:'#c98a2e',emissiveIntensity:0.85,roughness:0.3}),
 sky:new THREE.MeshBasicMaterial({color:'#93a8c0'}),lamp:new THREE.MeshBasicMaterial({color:'#ffe2a8'})};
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
const sparkles=[];
// Kiruna Church per LKAB ref: steep red A-frame, huge white grid gable window, gold finials,
// separate bell tower with onion spire, terraced mine mountain behind, snow + birch/pine.
function prism(w,h,d,material,x,y,z,parent){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});geo.translate(0,0,-d/2);
 return mesh(geo,material,x,y,z,parent)}
function spmt(g,x,z,w=5.6){const p=new THREE.Group();p.position.set(x,0,z);g.add(p);
 box(w,0.32,2.5,M.steel,0,0.78,0,p);box(w,0.16,2.7,M.yellow,0,0.60,0,p);
 for(let i=0;i<9;i++)for(const sd of[-1,1]){const wh=cyl(0.34,0.34,0.24,M.tire,-w/2+0.45+i*(w-0.9)/8,0.34,sd*1.18,p,18);wh.rotation.x=Math.PI/2;
  const hub=cyl(0.13,0.13,0.27,M.metal,-w/2+0.45+i*(w-0.9)/8,0.34,sd*1.18,p,12);hub.rotation.x=Math.PI/2}
 for(let i=0;i<5;i++)box(0.22,0.5,2.3,M.dark,-w/2+0.6+i*(w-1.2)/4,1.18,0,p);
 return p}
function church(g,x,z,s=1,onTrailer=true){const c=new THREE.Group();c.position.set(x,0,z);c.scale.setScalar(s);g.add(c);
 const baseY=onTrailer?1.45:0.35;
 if(onTrailer)spmt(c,0,0,6.2);
 else box(6.4,0.4,3.6,M.stone,0,0.2,0,c);
 // main A-frame body + lower skirt wings
 prism(4.6,4.3,3.4,M.plank,0,baseY,0,c);
 box(5.6,1.15,3.8,M.plank,0,baseY+0.55,0,c);
 const skirtL=box(2.2,0.14,3.9,M.redDark,-2.45,baseY+1.35,0,c);skirtL.rotation.z=0.42;
 const skirtR=box(2.2,0.14,3.9,M.redDark,2.45,baseY+1.35,0,c);skirtR.rotation.z=-0.42;
 // giant white grid gable window (front)
 const win=mesh(new THREE.PlaneGeometry(1.35,2.35),M.grid,0,baseY+1.95,1.73,c);win.castShadow=false;
 const win2=mesh(new THREE.PlaneGeometry(0.75,1.15),M.grid,-1.6,baseY+1.35,1.73,c);win2.castShadow=false;
 const win3=mesh(new THREE.PlaneGeometry(0.75,1.15),M.grid,1.6,baseY+1.35,1.73,c);win3.castShadow=false;
 // snow strips on roof + gold dormer finials
 for(let i=0;i<5;i++){sph(0.09,M.gold,-1.6+i*0.8,baseY+1.28,1.95,c);cyl(0.02,0.02,0.3,M.gold,-1.6+i*0.8,baseY+1.05,1.95,c,6)}
 // central spire + gold ball
 cyl(0.05,0.30,1.15,M.redDark,0,baseY+4.85,0,c,10);sph(0.11,M.gold,0,baseY+5.55,0,c);
 cyl(0.015,0.015,0.55,M.gold,0,baseY+5.85,0,c,6);
 for(const sd of[-1,1]){sph(0.08,M.gold,sd*2.25,baseY+1.55,1.7,c)}
 // door
 box(0.8,1.3,0.1,M.dark,0,baseY+0.65,1.93,c);
 return c}
function bellTower(g,x,z,s=1,onTrailer=false){const b=new THREE.Group();b.position.set(x,0,z);b.scale.setScalar(s);g.add(b);
 const baseY=onTrailer?1.45:0.25;
 if(onTrailer)spmt(b,0,0,2.6);else box(1.9,0.35,1.9,M.stone,0,0.17,0,b);
 const body=cyl(0.62,0.95,2.7,M.plank,0,baseY+1.35,0,b,4);body.rotation.y=Math.PI/4;
 box(1.55,0.18,1.55,M.redDark,0,baseY+2.78,0,b);
 const onion=sph(0.62,M.redDark,0,baseY+3.45,0,b);onion.scale.set(1,1.45,1);
 cyl(0.02,0.16,0.95,M.redDark,0,baseY+4.65,0,b,10);sph(0.08,M.gold,0,baseY+5.2,0,b);
 const bw=mesh(new THREE.PlaneGeometry(0.55,0.85),M.grid,0,baseY+1.9,0.72,b);bw.castShadow=false;
 return b}
function pine(g,x,z,s=1){const p=new THREE.Group();p.position.set(x,0,z);p.scale.setScalar(s);g.add(p);
 cyl(0.09,0.13,0.9,M.woodDark,0,0.45,0,p,8);
 for(let i=0;i<3;i++){cyl(0.04,0.85-i*0.2,1.25,M.pine,0,1.25+i*0.75,0,p,12);
  const sn=cyl(0.04,0.6-i*0.15,0.5,M.white,0,1.62+i*0.75,0,p,12);sn.castShadow=false}
 return p}
function house(g,x,z,col='#c8a028',s=1,onTrailer=false,tilt=0){const h=new THREE.Group();h.position.set(x,0,z);h.scale.setScalar(s);h.rotation.z=tilt;g.add(h);
 const baseY=onTrailer?1.35:0.1;
 if(onTrailer)spmt(h,0,0,3.4);
 box(2.7,1.7,2.1,mat(col,0.9),0,baseY+0.85,0,h);
 prism(3.05,1.25,2.35,M.redDark,0,baseY+1.7,0,h);
 for(const wx of[-0.8,0,0.8]){const w=box(0.42,0.55,0.06,M.glass,wx,baseY+0.95,1.07,h);w.castShadow=false}
 box(0.55,1.05,0.07,M.dark,0.55,baseY+0.52,1.07,h);
 cyl(0.11,0.11,0.7,M.stone,-0.85,baseY+2.45,0,h,8);
 return h}
function mineMountain(g,x,z){const m=new THREE.Group();m.position.set(x,0,z);g.add(m);
 for(let i=0;i<6;i++){const r=9.5-i*1.25;const terr=cyl(r-0.9,r,0.85,i%2?M.rock:M.snow,0,0.42+i*0.82,0,m,26);terr.scale.z=0.55}
 box(0.28,2.6,0.28,M.dark,2.6,5.6,0,m);box(1.1,0.5,0.6,M.steel,2.6,6.9,0,m);
 const smoke=sph(0.55,new THREE.MeshBasicMaterial({color:'#e8eef4',transparent:true,opacity:0.75}),2.6,7.7,0,m);smoke.castShadow=false;sparkles.push({m:smoke,y0:7.7,ph:0.3});
 return m}
function crack(g,x,z){const c=new THREE.Group();c.position.set(x,0.04,z);g.add(c);
 let px=-4.2,pz=0;for(let i=0;i<9;i++){const seg=box(1.05,0.07,0.34,M.dark,px,0,pz,c);seg.rotation.y=(i%2?0.5:-0.42);px+=0.95;pz+=(i%2?0.38:-0.34)}
 for(let i=0;i<14;i++){const r=sph(0.14+rnd()*0.16,M.rock,-4+rnd()*8,0.1,(rnd()-0.5)*1.6,c);r.scale.y=0.55}
 for(const cx of[-3.2,0.2,3.4]){cyl(0.03,0.30,0.62,M.orange,cx,0.31,1.05,c,12);box(0.34,0.14,0.34,M.white,cx,0.36,1.05,c)}
 return c}
function kirunaSet(parent,boards,variant){const g=new THREE.Group();parent.add(g);
 const fl=mesh(new THREE.PlaneGeometry(34,16),M.snow,0,0,1.8,g);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const road=box(20,0.06,3.4,M.road,0,0.03,-2.6,g);road.castShadow=false;
 for(let i=0;i<10;i++){const dash=box(0.85,0.075,0.16,M.white,-8.5+i*1.9,0.045,-2.6,g);dash.castShadow=false}
 const sky=box(36,13,0.4,M.sky,0,5.2,-10.5,g);sky.castShadow=false;
 const sunD=sph(1.0,new THREE.MeshBasicMaterial({color:'#ffe9b0'}),6.4,7.9,-10.1,g);sunD.castShadow=false;
 for(let i=0;i<5;i++){const cl=sph(0.7,M.white,-8+i*4.2,7.2+(i%2)*0.9,-10.0,g);cl.scale.set(2.2,0.5,0.5);cl.castShadow=false}
 mineMountain(g,-6.8,-8.6);
 for(let i=0;i<7;i++)pine(g,-8.6+i*2.9,-6.2-(i%2)*0.7,0.85+(i%3)*0.18);
 pine(g,-5.4,-1.4,0.75);pine(g,5.6,-1.2,0.8);
 for(let i=0;i<20;i++){const r=sph(0.10+rnd()*0.15,M.rock,(rnd()-0.5)*15,0.07,-0.6+rnd()*3.2,g);r.scale.y=0.6}
 for(let i=0;i<26;i++){const sp=sph(0.035,new THREE.MeshBasicMaterial({color:'#ffffff'}),(rnd()-0.5)*14,0.4+rnd()*2.6,-3.5+rnd()*4,g);sp.castShadow=false;sparkles.push({m:sp,y0:sp.position.y,ph:rnd()})}
 if(variant==='church'){
  church(g,0.6,-5.4,0.82,true);
  bellTower(g,5.6,-5.6,0.66,true);
  house(g,-5.6,-4.4,'#c8a028',0.85);house(g,-7.9,-3.9,'#a8321e',0.75);
  for(let i=0;i<5;i++){cyl(0.03,0.28,0.58,M.orange,-4.6+i*2.3,0.29,-0.55,g,12);box(0.32,0.13,0.32,M.white,-4.6+i*2.3,0.34,-0.55,g)}
 }
 if(variant==='crack'){
  crack(g,0,-1.7);
  house(g,-4.3,-4.3,'#c8a028',0.95,false,0.07);house(g,4.4,-4.4,'#3f8de0',0.9,false,-0.06);
  church(g,0.2,-5.6,0.62,false);
  bellTower(g,-6.4,-5.0,0.6,false);
  // mine headframe + ore truck
  box(0.22,3.6,0.22,M.dark,6.9,1.8,-5.4,g);box(0.22,3.6,0.22,M.dark,7.9,1.8,-5.4,g);box(1.5,0.3,0.4,M.steel,7.4,3.65,-5.4,g);
  cyl(0.55,0.55,0.18,M.metal,7.4,3.1,-5.15,g,18).rotation.x=Math.PI/2;
 }
 if(variant==='houses'){
  house(g,-4.2,-4.6,'#c8a028',0.9,true);house(g,2.2,-4.9,'#a8321e',0.84,true);
  house(g,6.2,-4.2,'#3f8de0',0.8,false);
  // new round city hall (Crystal) right-back
  const hall=cyl(1.65,1.85,2.5,M.glass,6.6,1.25,-6.4,g,22);hall.castShadow=false;
  cyl(1.75,1.75,0.28,M.steel,6.6,2.62,-6.4,g,22);
  const craneM=cyl(0.09,0.11,4.6,M.yellow,-6.9,2.3,-5.2,g,8);
  const jib=box(3.6,0.16,0.16,M.yellow,-5.4,4.55,-5.2,g);
  cyl(0.02,0.02,1.5,M.dark,-3.9,3.8,-5.2,g,6);box(0.7,0.5,0.7,M.stone,-3.9,2.85,-5.2,g);
 }
 if(variant==='payoff'){
  church(g,0.5,-5.6,0.85,false);
  bellTower(g,5.6,-5.8,0.72,false);
  house(g,-5.8,-4.4,'#c8a028',0.85);house(g,-8.0,-3.9,'#3f8de0',0.72);
  for(let i=0;i<6;i++){box(0.42,0.75,0.12,M.stone,-4.6+i*0.85,0.38,-0.9,g);sph(0.16,M.white,-4.6+i*0.85,0.82,-0.9,g)}
  for(let i=0;i<4;i++){cyl(0.035,0.035,2.3,M.metal,3.4+i*1.1,1.15,-0.8,g,8);
   const flag=box(0.72,0.42,0.03,i%2?M.yellow:mat('#2a65a8',0.7),3.78+i*1.1,2.05,-0.8,g)}
 }
 board(boards[0],-3.6,3.5,-5.0,0.30,0.78,g,boards[1]);
 board(boards[2],3.7,3.45,-5.0,-0.30,0.78,g,boards[3]);
 return g}
const setA=new THREE.Group();scene.add(setA);
kirunaSet(setA,['KIRUNA CHURCH','672 TONNES','5 KILOMETRES','19-20 AUG 2025'],'church');
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
kirunaSet(setB,['GROUND CRACKING','IRON MINE BELOW','OLD CENTRE','MUST MOVE EAST'],'crack');
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
kirunaSet(setC,['HOUSES ON TRAILERS','HISTORIC = WHOLE','NEW CENTRE','EAST'],'houses');
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
kirunaSet(setD,['NEW HOME','NOT ONE WALL','KIRUNA','CHURCH THAT DROVE'],'payoff');
// held props — mitten at prop sides (real grip)
const model=new THREE.Group();scene.add(model);
church(model,0,-0.62,0.20,true);
const remote=new THREE.Group();scene.add(remote);
box(0.52,0.36,0.14,M.dark,0,0,0,remote);box(0.4,0.2,0.03,M.glass,0,0.05,0.085,remote);
cyl(0.025,0.025,0.4,M.metal,0.2,0.34,0,remote,8);sph(0.05,M.red,-0.14,-0.1,0.09,remote);sph(0.05,M.yellow,0.05,-0.1,0.09,remote);
const level=new THREE.Group();scene.add(level);
box(0.95,0.13,0.09,M.yellow,0,0,0,level);box(0.3,0.07,0.1,M.glass,0,0,0.01,level);sph(0.045,M.teal,0,0,0.07,level);
const megaphone=new THREE.Group();scene.add(megaphone);
const cone=cyl(0.34,0.09,0.62,M.red,0.1,0,0,megaphone,18);cone.rotation.z=Math.PI/2;
box(0.09,0.34,0.09,M.dark,-0.22,-0.18,0,megaphone);
const flagProp=new THREE.Group();scene.add(flagProp);
cyl(0.03,0.03,1.0,M.woodDark,0,0,0,flagProp,8);box(0.62,0.38,0.03,M.yellow,0.33,0.32,0,flagProp);box(0.62,0.13,0.035,mat('#2a65a8',0.7),0.33,0.32,0,flagProp);
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const PROPS=[model,remote,level,megaphone,flagProp,clipboard];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;prop.scale.setScalar(prop===model?0.85:prop===remote?0.95:prop===level?0.9:0.95);const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===model?0.42:prop===level?0.44:prop===megaphone?0.30:prop===flagProp?0.12:0.28;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=12,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(builder,x1,z1,ry1);place(skeptic,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['672-TONNE CHURCH ON WHEELS?!','A CHURCH ON WHEELS?','BECAUSE: GROUND CRACKING','KIRUNA, SWEDEN','THE WHOLE TOWN LEFT?','BUILDING BY BUILDING, EAST','2004: OLD CENTRE MUST GO','MOVE A TOWN CENTRE?!','CRACKS KEPT SPREADING','HISTORIC ONES TRAVELLED WHOLE','HOUSES ON TRAILERS?','EVEN THE FOUNDER HOUSE','KIRUNA CHURCH 1909-1912','GIANT RED WOODEN CHURCH','40 METRES WIDE','5 KM: 19-20 AUG 2025','AT WHAT SPEED?','0.5 KM/H: SLOWER THAN WALKING','TWO 28-AXLE TRANSPORTERS','IT DID NOT CRACK?!','KEPT PERFECTLY LEVEL','24-METRE ROUTE, A YEAR','BELL TOWER FOLLOWED?','TURNED 180 DEGREES','CROWDS WATCHED IT ROLL','THE MINE WON?','LKAB PAYS: BOTH SURVIVE','THOUSANDS OF HOMES','THAT IS A MIGRATION!','NEW HOMES EAST','BETWEEN CEMETERY + CENTRE','NEVER CAME APART?','NOT ONE WALL','THE CHURCH THAT DROVE AWAY'];
const SETOFF=[0,0,0,-40,-40,0,-40,-40,-40,40,40,40,0,0,0,0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,80,80,80,80];
const KINDS=['hero','whip','ecu','crane','whip','hero','crane','whip','hero','ots','whip','hero','crane','whip','hero','ots','whip','ecu','hero','whip','crane','ots','whip','ecu','hero','whip','dolly','ecu','whip','hero','crane','whip','hero','payoff'];
function makeShot(li){
 const off=SETOFF[li],sp=SPEAKER[li],kind=KINDS[li];
 return t=>{hideAll();
  const heroFirst=sp!=='skeptic';
  duo(off+(heroFirst?-0.28:0.68),heroFirst?0.35:-0.5,off+(heroFirst?0.68:-0.28),heroFirst?-0.6:0.35,0.3,-0.45);
  idle(builder,t);idle(skeptic,t);place(worker,off-1.75,-1.2,0.4);idle(worker,t);face(worker,li>=24?'grin':'calm');holdProp(worker,li>=24?flagProp:remote,0,1.0,0.52);
  face(builder,sp==='builder'?'grin':'calm');face(skeptic,sp==='skeptic'?'shout':'wide');
  const props=[model,model,model,clipboard,clipboard,model,clipboard,clipboard,level,model,model,model,model,model,level,model,remote,remote,remote,level,level,clipboard,model,model,flagProp,clipboard,model,clipboard,clipboard,model,model,model,model,model];
  holdProp(builder,props[li],0,1.0,0.58,props[li]===level?-0.06:0);
  if(li%3!==2)holdProp(skeptic,li%2?megaphone:clipboard,0,0.95,0.52);else wave(skeptic,t);
  if(kind==='crane'||kind==='payoff'){
   place(worker,off+2.3,-0.6,-0.45);idle(worker,t);face(worker,'grin');holdProp(worker,flagProp,0,1.05,0.52);
   crowd.slice(0,3).forEach((c,i)=>{place(c,off-3.5+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
  }
  if(kind==='payoff'){wave(builder,t);wave(skeptic,t);
   place(worker,off+2.2,-0.35,-0.3);idle(worker,t);face(worker,'grin');wave(worker,t+0.3);
   crowd.forEach((c,i)=>{place(c,off-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
  }
  const C=(x,y,z)=>V(off+x,y,z);
  if(kind==='hero')camMove(t,li,C(0.1,1.05,3.85),C(0.1,1.2,3.3),C(0.1,1.42,-2.0),C(0.12,1.46,-2.3),46);
  else if(kind==='ots')camMove(t,li,C(1.25,1.5,3.5),C(0.95,1.42,2.95),C(-0.25,1.5,-2.2),C(-0.35,1.53,-2.6),43);
  else if(kind==='ecu')camMove(t,li,C(-0.02,1.74,4.75),C(-0.10,1.68,4.10),C(-0.16,1.36,-1.6),C(-0.20,1.40,-1.9),44,0,39); // speaker selalu di x=-0.28,z=0.35: ECU dipusatkan ke speaker, mundur agar kepala+badan+kaki utuh, tidak terpotong tepi
  else if(kind==='crane')camMove(t,li,C(0,3.6,6.2),C(0,2.15,4.6),C(0,1.7,-3.4),C(0,1.7,-3.8),50);
  else if(kind==='whip')whipCam(t,li,C(sp==='skeptic'?0.55:-0.55,1.55,3.8),C(sp==='skeptic'?-0.55:0.55,1.5,3.65),C(sp==='skeptic'?0.12:-0.12,1.5,-2.0),C(sp==='skeptic'?-0.1:0.1,1.5,-2.1),li%2?0.05:-0.05);
  else if(kind==='dolly')camMove(t,li,C(0,2.3,6.4),C(0,3.0,7.6),C(0.1,1.6,-3.2),C(0.1,1.55,-3.7),50,0.045,38);
  else camMove(t,li,C(0,2.0,5.9),C(0,3.1,7.4),C(0,1.75,-3.2),C(0,1.7,-4.0),50,0,39);
  shadowR=kind==='crane'||kind==='payoff'||kind==='dolly'?16:12;
  if(sp==='skeptic')bangAt=headC(skeptic).add(V(0.34,0.52,0));
  cardAt=[CARDS[li],li===0?288:292,CARDS[li].length>22?58:li===0?88:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 };
}
for(let li=0;li<34;li++)shot(li,makeShot(li));
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['church','tonne','tonnes','road','wheels','because','iron','mine','cracking','kiruna','sweden','lkab','underground','town','decades','building','east','warned','centre','deeper','mining','deformed','ground','cracks','demolished','rebuilt','historic','travelled','whole','houses','trailers','fire','station','founder','prize','built','giant','red','wooden','forty','metres','wide','largest','august','rolled','five','kilometres','half','kilometre','hour','walking','axle','transporters','piece','crack','steel','beams','hydraulics','sensors','level','route','bell','tower','separately','turned','degrees','crowds','new','pays','survive','thousands','homes','migration','parkland','cemetery','wall','soul','subscribe']);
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
// Exposure normalization per shot-kind + transisi bertahap antar set (akar luma jump ECU gelap -> wide salju terang):
// ECU dinaikkan, wide/crane diturunkan sedikit, dan nilai di-blend smoothstep +-0,7dtk di tiap batas shot (tanpa langkah).
const EXPO={ecu:1.20,crane:0.93,dolly:0.94,payoff:0.95,ots:0.98,whip:1.00,hero:0.97};
function expoAt(t,i){let e=EXPO[KINDS[i]]||1;
 const tb=i+1<SHOTS.length?SHOTS[i+1].t0:null,ta=SHOTS[i].t0;
 if(tb!==null&&tb-t<0.7&&tb-t>=-0.0)e=lerp(e,EXPO[KINDS[i+1]]||1,ease((0.7-(tb-t))/1.4));
 else if(i>0&&t-ta<0.7)e=lerp(EXPO[KINDS[i-1]]||1,e,ease((t-ta+0.7)/1.4));
 return e}
const CLEAN=Q.get('clean')==='1';
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 renderer.toneMappingExposure=1.02*expoAt(t,i);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='builder'&&builder.root.visible)face(builder,'talk');if(sp==='skeptic'&&skeptic.root.visible)face(skeptic,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 sparkles.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*1.7+o.ph*6.28)*0.05});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 if(!CLEAN){cardDraw(t);bangDraw(t);caption(t);} // clean=1: frame thumbnail tanpa kata caption/kartu
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
