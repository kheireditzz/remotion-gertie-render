// Video 184 Kola Borehole — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+boots planted, realistic held props
// (core sample, valve wheel, clipboard, microphone HOAX, metal plate), camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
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
const SPEAKER=['mira','lev','mira','narr','lev','mira','narr','lev','mira','narr','lev','mira','narr','lev','mira','narr','lev','mira','narr','lev','mira','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fb6c9');
scene.fog=new THREE.Fog('#b8c4bc',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#6a5638',2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.7);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.85;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const mira=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#c2185b'});
const lev=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#16304e'],hat:'beret',hatCol:'#16304e'});
const pavel=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'cap',hatCol:'#f2cf2c'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[mira,lev,pavel,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.36,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=184;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texTundra=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a8a72';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.fillStyle=['rgba(240,244,240,.85)','rgba(110,115,85,.8)','rgba(90,80,60,.7)','rgba(200,205,195,.8)'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,18+rnd()*60,8+rnd()*22,rnd()*3,0,7);g.fill()}
 for(let i=0;i<700;i++){g.fillStyle='rgba(60,55,45,.5)';g.fillRect(rnd()*w,rnd()*h,3,3)}},7,7);
const texConcrete=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b8b0a0';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['rgba(140,132,115,.6)','rgba(205,198,180,.6)','rgba(110,100,85,.5)'][i%3];g.fillRect(rnd()*w,rnd()*h,4,3)}
 g.strokeStyle='rgba(90,82,68,.7)';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4)},3,3);
const texRust=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7a4a30';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['rgba(180,95,45,.75)','rgba(110,60,32,.8)','rgba(200,130,70,.6)','rgba(70,45,30,.7)'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*22,3+rnd()*12,rnd()*3,0,7);g.fill()}},2,2);
const texGranite=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#a8a49c';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#2c2c30','#e8e4da','#7a6a58','#c8c0b0','#4a4038'][i%5];g.fillRect(rnd()*w,rnd()*h,3+rnd()*5,3+rnd()*5)}},2,1);
const texRock=canvasTex(512,512,(g,w,h)=>{const bands=['#8a7a62','#6e5f4c','#96866c','#5c5042','#84745c','#4e4438','#7a6a52','#3e362e'];
 bands.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/8,w,h/8)});
 for(let i=0;i<1800;i++){g.fillStyle=['rgba(230,220,195,.35)','rgba(30,26,20,.45)','rgba(160,130,95,.4)'][i%3];g.fillRect(rnd()*w,rnd()*h,3+rnd()*8,2+rnd()*4)}},1,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={tundra:mat('#ffffff',1,0,texTundra),concrete:mat('#ffffff',0.95,0,texConcrete),rust:mat('#ffffff',0.85,0.35,texRust),
 granite:mat('#ffffff',0.95,0,texGranite),rock:mat('#ffffff',1,0,texRock),
 pale:mat('#d8cfb8',0.85),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.6,0.35),orange:mat('#e07a1e',0.65,0.2),teal:mat('#0e7a7a',0.65),metal:mat('#8a9298',0.38,0.8),
 steel:mat('#5c646c',0.45,0.75),glass:new THREE.MeshStandardMaterial({color:'#9fc8d8',roughness:0.18,metalness:0.3,transparent:true,opacity:0.8}),
 winDark:mat('#22303c',0.35,0.4),snow:mat('#eef2f0',1),mud:mat('#5c4c38',1),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 leaf:mat('#2e5a3c',1),trunk:mat('#4a3826',1),glow:new THREE.MeshStandardMaterial({color:'#ff7a26',emissive:'#ff5a00',emissiveIntensity:1.6,roughness:0.6}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a86');gr.addColorStop(0.45,'#5a86a8');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
const flags=[],glows=[],squeeze=[];
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
// menara headframe Uralmash pucat (ref rig-tower.jpg)
function rigTower(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 box(2.6,7.6,2.2,M.pale,0,3.8,0,g);
 box(2.9,0.5,2.5,M.concrete,0,0.25,0,g);
 const roof=mesh(new THREE.ConeGeometry(2.05,1.25,4),M.rust,0,8.2,0,g);roof.rotation.y=Math.PI/4;
 cyl(0.035,0.035,1.1,M.steel,0,9.25,0,g,8);sph(0.09,M.lamp,0,9.85,0,g);
 for(let i=0;i<6;i++){box(0.42,0.85,0.08,M.winDark,-0.62,1.25+i*1.12,1.13,g);box(0.42,0.85,0.08,i%2?M.lamp:M.winDark,0.62,1.25+i*1.12,1.13,g)}
 box(0.9,1.7,0.1,M.dark,0,0.95,1.13,g);
 board('SG-3',0,6.95,1.18,0,0.62,g,'12.26 KM');
 // pipa bor vertikal di depan + kabel
 cyl(0.11,0.11,6.4,M.steel,1.75,3.2,0.6,g,14);
 cyl(0.16,0.16,0.5,M.red,1.75,0.55,0.6,g,14);
 const fl=box(0.62,0.4,0.03,M.red,0.36,9.55,0,g);flags.push(fl);
 return g}
function lowBuilding(parent,x,z,ry=0,w=4.2,h=1.7,wall=M.concrete){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(w,h,2.0,wall,0,h/2,0,g);box(w+0.35,0.16,2.35,M.rust,0,h+0.08,0,g);
 const n=Math.max(2,Math.floor(w/1.1));
 for(let i=0;i<n;i++)box(0.55,0.62,0.07,i%2?M.lamp:M.winDark,-w/2+0.7+i*(w-1.4)/Math.max(1,n-1),h*0.58,1.03,g);
 box(0.62,1.15,0.08,M.dark,w/2-0.55,0.58,1.03,g);return g}
function pipeStack(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const p=cyl(0.16,0.16,3.4,M.steel,(i-(3-r)/2)*0.35,0.17+r*0.29,0,g,14);p.rotation.z=Math.PI/2}
 box(1.7,0.12,0.5,M.wood,0,0.02,0.9,g);box(1.7,0.12,0.5,M.wood,0,0.02,-0.9,g);return g}
function crate(parent,x,z,ry=0,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.78,0.58,0.58,M.wood2,0,0.29,0,g);box(0.84,0.09,0.64,M.wood,0,0.6,0,g);return g}
function barrel(parent,x,z,col='#2a5a8e',y=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 cyl(0.3,0.3,0.85,mat(col,0.6,0.35),0,0.43,0,g,16);
 for(const yy of[0.68,0.2]){const r=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,yy,0,g);r.rotation.x=Math.PI/2}return g}
function pine(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.07,0.12,1.1,M.trunk,0,0.55,0,g,8);
 for(let i=0;i<3;i++){const c=mesh(new THREE.ConeGeometry(0.85-i*0.2,1.25,10),M.leaf,0,1.35+i*0.62,0,g)}
 const sn=mesh(new THREE.ConeGeometry(0.32,0.55,10),M.snow,0,2.85,0,g);return g}
function ground(parent,r=19){const fl=mesh(new THREE.CircleGeometry(r,44),M.tundra,0,-0.02,-3,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(11,0.1,4.6,M.concrete,0,0.0,-0.6,parent); // platform beton tempat kaki menapak
 for(let i=0;i<9;i++){const p=sph(0.35+rnd()*0.7,M.snow,-9+i*2.2+(rnd()-0.5),0.02,-4.5-rnd()*3,parent);p.scale.y=0.22;p.castShadow=false}}
// SET A platform menara bor
const rig=new THREE.Group();scene.add(rig);
{ground(rig);rigTower(rig,0,-6.4,1.0);
 lowBuilding(rig,-5.6,-5.4,0.3,4.6,1.8);lowBuilding(rig,5.8,-5.6,-0.32,4.2,1.65,M.pale);
 pipeStack(rig,-4.3,-2.2,0.35);pipeStack(rig,4.6,-2.4,-0.3);
 board('12 KM DOWN!',-3.6,2.85,-3.2,0.32,0.9,rig,'ROCK FLOWING?');
 board('KOLA SG-3',3.8,2.8,-3.3,-0.3,0.9,rig,'EST. 1970');
 crate(rig,-3.4,-0.9,0.4);crate(rig,4.3,-1.0,-0.3,0.9);barrel(rig,-4.2,-1.2,'#a8321e');barrel(rig,3.6,-1.35,'#0e7a7a');
 pine(rig,-7.6,-3.4,1.05);pine(rig,7.9,-3.6,1.15);pine(rig,-10,-6,1.3);pine(rig,10.4,-6.4,1.25);
 for(let i=0;i<6;i++)sph(0.12,M.lamp,-4.5+i*1.8,1.05,-2.05,rig);
}
// SET B cutaway kerak x-40
const cut=new THREE.Group();cut.position.x=-40;scene.add(cut);
{ground(cut);
 const wall=box(17,9.5,1.1,M.rock,0,3.6,-4.6,cut);
 // lubang sempit vertikal + panas di dasar
 box(0.34,8.6,0.24,M.dark,0,3.4,-3.98,cut);
 const glowCol=box(0.22,3.4,0.16,M.glow,0,0.85,-3.9,cut);glows.push(glowCol);
 const bulb=sph(0.62,M.glow,0,0.15,-3.85,cut);bulb.scale.y=0.55;glows.push(bulb);
 // dinding menyempit (squeeze) dua blok batu bergerak pelan
 const sl=box(1.15,2.6,0.5,M.rock,-0.95,1.35,-3.85,cut);const sr=box(1.15,2.6,0.5,M.rock,0.95,1.35,-3.85,cut);
 squeeze.push({m:sl,x0:-0.95,dir:1},{m:sr,x0:0.95,dir:-1});
 // penanda kedalaman
 board('0 KM',-4.6,6.9,-3.7,0.25,0.72,cut,'SURFACE');
 board('12.26 KM',4.6,1.15,-3.7,-0.25,0.72,cut,'180 C');
 board('23 CM WIDE',-4.7,3.4,-3.7,0.25,0.72,cut,'NO PERSON');
 // mata bor di lubang
 const bit=mesh(new THREE.ConeGeometry(0.3,0.85,12),M.metal,0,4.6,-3.8,cut);bit.rotation.x=Math.PI;
 cyl(0.09,0.09,3.4,M.steel,0,6.7,-3.8,cut,12);
 crate(cut,-3.6,-0.9,0.35);barrel(cut,3.8,-1.1,'#a8321e');pipeStack(cut,5.2,-2.3,-0.3);
 pine(cut,-7.8,-3.2,1.0);pine(cut,8.0,-3.4,1.1);
}
// SET C lab core x+40
const lab=new THREE.Group();lab.position.x=40;scene.add(lab);
let mercury=null;
{ground(lab);
 box(15,6.4,0.7,M.concrete,0,3.2,-5.2,lab);
 for(let i=0;i<5;i++)box(1.5,1.25,0.1,i%2?M.lamp:M.winDark,-5.2+i*2.6,4.35,-4.8,lab);
 rigTower(lab,-8.6,-7.5,0.72);lowBuilding(lab,7.6,-5.8,-0.3,4.0,1.6,M.pale);
 // meja core: silinder granit berbaris di rak kayu
 box(3.6,0.12,1.15,M.wood,0,0.92,-1.9,lab);
 for(const [lx,lz] of [[-1.65,-2.3],[1.65,-2.3],[-1.65,-1.5],[1.65,-1.5]])cyl(0.05,0.06,0.92,M.trunk,lx,0.46,lz,lab,8);
 for(let i=0;i<5;i++){const c=cyl(0.13,0.13,1.15,M.granite,-1.3+i*0.65,1.13,-1.9,lab,14);c.rotation.x=Math.PI/2;
  const cap=cyl(0.135,0.135,0.04,M.white,-1.3+i*0.65,1.13,-1.31,lab,14);cap.rotation.x=Math.PI/2}
 // termometer raksasa
 const th=new THREE.Group();th.position.set(2.25,0,-2.6);lab.add(th);
 box(0.72,3.3,0.22,M.white,0,1.85,0,th);box(0.82,3.45,0.14,M.wood,0,1.85,-0.09,th);
 mercury=cyl(0.09,0.09,2.15,M.red,0,1.55,0.16,th,12);sph(0.21,M.red,0,0.42,0.16,th);
 for(let i=0;i<6;i++)box(0.3,0.045,0.03,M.dark,0.24,0.75+i*0.48,0.15,th);
 board('180 C',2.25,3.95,-2.55,0,0.66,lab,'EXPECTED 100');
 board('CORE SAMPLES',-3.7,2.9,-3.3,0.32,0.9,lab,'ANCIENT ROCK');
 crate(lab,4.6,-0.9,-0.3,0.9);barrel(lab,-4.0,-1.1,'#2a5a8e');pipeStack(lab,-5.4,-2.4,0.3);
 pine(lab,-7.4,-3.0,1.0);pine(lab,7.8,-3.2,1.05);
}
// SET D pelat logam situs ditinggalkan x+80
const capSet=new THREE.Group();capSet.position.x=80;scene.add(capSet);
function capPlate(parent,x,z,s=1,y=0.12){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.95,1.02,0.24,M.rust,0,0,0,g,28);
 cyl(0.8,0.8,0.1,M.rust,0,0.15,0,g,28);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const b=cyl(0.11,0.11,0.17,M.steel,Math.cos(a)*0.82,0.16,Math.sin(a)*0.82,g,6)}
 const tex=canvasTex(256,256,(gg,w,h)=>{gg.clearRect(0,0,w,h);gg.fillStyle='rgba(245,242,235,.95)';gg.textAlign='center';gg.font='58px Anton, sans-serif';gg.fillText('12 226',w/2,105);gg.font='40px Anton, sans-serif';gg.fillText('METRES',w/2,165)});
 const label=mesh(new THREE.CircleGeometry(0.62,28),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:0.8}),0,0.21,0,g);label.rotation.x=-Math.PI/2;
 return g}
{ground(capSet);rigTower(capSet,-7.8,-7.6,0.8);
 lowBuilding(capSet,6.4,-5.6,-0.35,4.4,1.7,M.pale);lowBuilding(capSet,-5.4,-5.2,0.3,3.8,1.5);
 lowBuilding(capSet,0.6,-6.2,0,5.2,2.0,M.concrete);rigTower(capSet,7.6,-7.8,0.85);capPlate(capSet,0,-2.15,1.05);
 const puddle=mesh(new THREE.CircleGeometry(2.1,28),new THREE.MeshStandardMaterial({color:'#4a5c60',roughness:0.15,metalness:0.35}),0,0.045,-2.15,capSet);puddle.rotation.x=-Math.PI/2;puddle.castShadow=false;
 for(let i=0;i<7;i++){const pl=box(1.5,0.07,0.34,M.wood,-2.4+i*0.8,0.08,-3.5+(i%3)*0.55,capSet);pl.rotation.y=(rnd()-0.5)*0.9}
 board('HOAX!',-3.8,2.85,-3.3,0.32,0.95,capSet,'NO SCREAMS');
 board('DEEPEST HOLE',4.0,2.8,-3.4,-0.3,0.9,capSet,'12.26 KM');
 crate(capSet,-3.5,-0.85,0.35);barrel(capSet,4.2,-1.05,'#a8321e');pipeStack(capSet,5.4,-2.4,-0.3);
 pine(capSet,-7.2,-3.2,1.05);pine(capSet,7.6,-3.4,1.1);
 for(let i=0;i<6;i++)sph(0.12,M.lamp,-4.5+i*1.8,1.05,-2.0,capSet);
}
// held props — mitten di sisi prop (grip nyata)
const core=new THREE.Group();scene.add(core);
{const c=cyl(0.13,0.13,0.68,M.granite,0,0,0,core,18);c.rotation.z=Math.PI/2;
 for(const sd of[-1,1]){const cap=cyl(0.135,0.135,0.05,M.white,sd*0.36,0,0,core,18);cap.rotation.z=Math.PI/2}
 const band=cyl(0.145,0.145,0.08,M.red,0.12,0,0,core,18);band.rotation.z=Math.PI/2;}
const valve=new THREE.Group();scene.add(valve);
{const rim=mesh(new THREE.TorusGeometry(0.34,0.05,10,28),M.red,0,0,0,valve);
 for(let i=0;i<3;i++){const sp=box(0.64,0.07,0.07,M.red,0,0,0,valve);sp.rotation.z=i*Math.PI/3}
 cyl(0.1,0.1,0.22,M.steel,0,0,-0.08,valve,14).rotation.x=Math.PI/2;}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const mic=new THREE.Group();mic.scale.setScalar(0.82);scene.add(mic);
{cyl(0.045,0.055,0.62,M.dark,0,-0.18,0,mic,12);
 sph(0.19,mat('#3a3f46',1),0,0.28,0,mic);
 const ring=mesh(new THREE.TorusGeometry(0.19,0.03,8,24),M.red,0,0.28,0,mic);ring.rotation.x=Math.PI/2;
 box(0.34,0.2,0.04,M.red,0,-0.02,0.09,mic);}
const plate=new THREE.Group();scene.add(plate);
{cyl(0.33,0.36,0.11,M.rust,0,0,0,plate,26);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cyl(0.055,0.055,0.1,M.steel,Math.cos(a)*0.26,0.08,Math.sin(a)*0.26,plate,6)}}
const drillBit=new THREE.Group();drillBit.scale.setScalar(0.72);scene.add(drillBit);
{const cone=mesh(new THREE.ConeGeometry(0.24,0.7,14),M.metal,0,-0.3,0,drillBit);cone.rotation.x=Math.PI;
 cyl(0.11,0.11,0.65,M.steel,0,0.32,0,drillBit,14);
 for(let i=0;i<4;i++){const tooth=box(0.1,0.16,0.1,M.dark,Math.cos(i*1.57)*0.2,-0.52,Math.sin(i*1.57)*0.2,drillBit)}}
const PROPS=[core,valve,clipboard,mic,plate,drillBit];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===core?0.34:prop===valve?0.36:prop===plate?0.35:prop===mic?0.14:prop===drillBit?0.2:0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false);hemi.intensity=2.1}
function duo(x1,z1,x2,z2,ry1,ry2){place(mira,x1,z1,ry1);place(lev,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=ease(clamp(u*3.4));
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// 1 hero low hook
shot(0,t=>{hideAll();duo(-0.45,0.35,0.5,-0.7,0.3,-0.5);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 holdProp(mira,core,0,1.3,0.55);holdProp(lev,clipboard,0.1,1.0,0.5);
 place(pavel,1.3,-1.15,-0.45);idle(pavel,t);face(pavel,'grin');holdProp(pavel,valve,0,1.12,0.52);
 camMove(t,0,V(0.1,0.95,4.95),V(0.1,1.15,4.2),V(0.1,1.45,-1.8),V(0.12,1.5,-2.1),46);shadowR=11;cardAt=['12 KM DOWN!',292,96,'#ffe36b']});
// 2 OTS soup
shot(1,t=>{hideAll();duo(-1.15,-1.15,0.35,-0.25,0.45,-0.25);idle(mira,t);idle(lev,t);face(lev,'smug');face(mira,'calm');
 holdProp(lev,clipboard,0,1.05,0.5);holdProp(mira,core,0,1.22,0.55);
 camMove(t,1,V(0.55,1.35,4.15),V(0.4,1.45,3.45),V(0.15,1.5,-1.7),V(0.1,1.55,-2.0),43);shadowR=9;bangAt=headC(lev).add(V(0.35,0.5,0));cardAt=['ROCK SOUP?',304,92,'#ffffff']});
// 3 ECU snap because
shot(2,t=>{hideAll();place(mira,-0.7,-0.5,0.55);idle(mira,t);face(mira,'grin');holdProp(mira,core,0,1.25,0.6);
 place(lev,0.85,-1.25,-0.7);idle(lev,t);face(lev,'wide');holdProp(lev,clipboard);
 camMove(t,2,V(1.15,2.0,4.1),V(0.85,1.9,3.2),V(-0.35,1.5,-2.2),V(-0.45,1.55,-2.6),42,0,33);shadowR=9;cardAt=['BECAUSE: HEAT + PRESSURE',288,70,'#7fe8d8']});
// 4 crane-down 1970
shot(3,t=>{hideAll();duo(-1.5,0.85,1.35,0.35,0.3,-0.5);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 pointAt(mira,V(0,6.2,-6.4));holdProp(lev,clipboard);
 place(pavel,2.6,-0.3,-0.5);idle(pavel,t);face(pavel,'calm');holdProp(pavel,valve,0,1.1,0.52);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.4+i*1.15,-0.15-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,3,V(0,3.9,6.4),V(0,2.3,4.9),V(0,1.9,-3.6),V(0,1.95,-4.1),50);shadowR=15;cardAt=['KOLA, 1970',300,96,'#ffe36b']});
// 5 whip 15km easy
shot(4,t=>{hideAll();duo(-1.05,0.2,1.1,-0.4,0.55,-0.8);idle(mira,t);idle(lev,t);face(lev,'shout');face(mira,'calm');wave(lev,t);
 whipCam(t,4,V(-2.6,1.7,3.6),V(2.1,1.65,3.3),V(-1.0,1.58,-1.9),V(0.8,1.58,-2.0));shadowR=10;bangAt=headC(lev).add(V(0.32,0.55,0));cardAt=['15 KM, EASY!',298,92,'#ffe36b']});
// 6 hero low 12.26
shot(5,t=>{hideAll();duo(-0.55,0.7,0.85,0.1,0.4,-0.6);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 holdProp(mira,drillBit,0,1.25,0.55);holdProp(lev,clipboard);
 place(pavel,-2.3,-0.2,0.45);idle(pavel,t);face(pavel,'grin');holdProp(pavel,valve,0,1.1,0.52);
 camMove(t,5,V(0,1.08,4.75),V(0,1.26,3.95),V(0.05,1.6,-2.4),V(0.08,1.65,-2.7),46);shadowR=12;cardAt=['12.26 KM DEEP',294,92,'#7fe8d8']});
// 7 OTS cutaway Everest/23cm (narrator)
shot(6,t=>{hideAll();hemi.intensity=3.2;duo(-41.4,-0.45,-38.9,-1.15,0.55,-0.7);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 holdProp(lev,clipboard,0,1.02,0.48);pointAt(mira,V(-40,2.2,-3.9));
 camMove(t,6,V(-37.8,1.8,3.6),V(-38.4,1.65,2.7),V(-40.1,1.55,-2.7),V(-40.15,1.58,-3.1),43);shadowR=10;cardAt=['DEEPER THAN EVEREST',290,78,'#ffe36b']});
// 8 hero low dinner-plate
shot(7,t=>{hideAll();hemi.intensity=3.2;duo(-41.2,-0.55,-39.25,-1.2,0.5,-0.7);idle(mira,t);idle(lev,t);face(lev,'shout');face(mira,'calm');
 holdProp(lev,plate,0,1.15,0.55);
 camMove(t,7,V(-40.3,1.08,4.6),V(-40.3,1.24,3.85),V(-40.25,1.58,-2.2),V(-40.25,1.62,-2.5),45);shadowR=10;cardAt=['ONLY 23 CM WIDE!',292,86,'#ffffff']});
// 9 ECU snap no person
shot(8,t=>{hideAll();hemi.intensity=3.2;place(mira,-40.6,-0.1,0.6);idle(mira,t);face(mira,'grin');holdProp(mira,core,0,1.25,0.6);
 place(lev,-39.2,-0.95,-0.8);idle(lev,t);face(lev,'wide');
 camMove(t,8,V(-38.65,2.0,3.9),V(-39.0,1.9,3.0),V(-40.45,1.35,-1.7),V(-40.6,1.4,-2.0),40,0,31);shadowR=8;cardAt=['NO PERSON INSIDE',294,84,'#ffe36b']});
// 10 crane expected 100 (lab)
shot(9,t=>{hideAll();hemi.intensity=1.8;duo(38.5,0.6,41.2,0.05,0.4,-0.6);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 pointAt(mira,V(42.25,2.6,-2.6));holdProp(lev,clipboard);
 place(pavel,42.5,-0.4,-0.5);idle(pavel,t);face(pavel,'calm');holdProp(pavel,core,0,1.2,0.55);
 crowd.slice(0,3).forEach((c,i)=>{place(c,36.6+i*1.15,-0.3-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,9,V(40,3.8,6.3),V(40,2.25,4.8),V(40,1.7,-3.4),V(40,1.75,-3.9),50);shadowR=15;cardAt=['EXPECTED: 100 C',294,88,'#7fe8d8']});
// 11 whip warm basement
shot(10,t=>{hideAll();hemi.intensity=1.8;duo(38.9,-0.5,41.05,-1.1,0.55,-0.7);idle(mira,t);idle(lev,t);face(lev,'smug');face(mira,'calm');wave(lev,t);
 whipCam(t,10,V(37.4,1.75,3.7),V(42.1,1.65,3.3),V(39.3,1.58,-2.1),V(40.2,1.58,-2.2),-0.05);shadowR=10;cardAt=['WARM BASEMENT?',294,86,'#ffffff']});
// 12 ECU snap 180
shot(11,t=>{hideAll();hemi.intensity=1.8;place(mira,39.4,-0.1,0.6);idle(mira,t);face(mira,'grin');pointAt(mira,V(42.25,2.8,-2.6));
 place(lev,40.85,-0.95,-0.8);idle(lev,t);face(lev,'wide');holdProp(lev,clipboard);
 camMove(t,11,V(41.4,1.95,3.85),V(41.05,1.86,2.95),V(39.55,1.35,-1.7),V(39.4,1.4,-2.0),40,0,31);shadowR=8;cardAt=['180 C! HOTTER THAN AN OVEN',286,66,'#ffe36b']});
// 13 crane plastic rock cutaway (narrator)
shot(12,t=>{hideAll();hemi.intensity=3.2;duo(-41.4,0.6,-39.0,0.05,0.45,-0.65);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 pointAt(mira,V(-40,1.2,-3.85));holdProp(lev,clipboard);
 place(pavel,-37.6,-0.4,-0.5);idle(pavel,t);face(pavel,'wide');holdProp(pavel,valve,0,1.1,0.52);
 camMove(t,12,V(-40,3.7,6.2),V(-40,2.2,4.7),V(-40,1.65,-3.5),V(-40,1.7,-4.0),50);shadowR=15;cardAt=['ROCK LIKE WARM PLASTIC',288,72,'#7fe8d8']});
// 14 OTS squeezed
shot(13,t=>{hideAll();hemi.intensity=3.2;duo(-41.15,-1.15,-39.65,-0.25,0.5,-0.25);idle(mira,t);idle(lev,t);face(lev,'wide');face(mira,'calm');wave(lev,t);
 camMove(t,13,V(-39.45,1.35,4.1),V(-39.6,1.45,3.4),V(-39.85,1.5,-1.7),V(-39.9,1.55,-2.0),43);shadowR=9;bangAt=headC(lev).add(V(0.35,0.5,0));cardAt=['SQUEEZED SHUT?',296,88,'#ffffff']});
// 15 hero low tools stuck
shot(14,t=>{hideAll();hemi.intensity=3.2;duo(-40.65,-0.45,-39.1,-1.1,0.5,-0.65);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 holdProp(mira,drillBit,0,1.22,0.55);holdProp(lev,clipboard);
 camMove(t,14,V(-39.9,1.08,4.65),V(-39.9,1.24,3.9),V(-39.85,1.6,-2.3),V(-39.85,1.65,-2.6),45);shadowR=10;cardAt=['TOOLS STUCK!',300,96,'#ffe36b']});
// 16 dolly-zoom dutch stopped
shot(15,t=>{hideAll();duo(-1.25,0.5,1.05,0.0,0.35,-0.55);idle(mira,t);idle(lev,t);face(mira,'calm');face(lev,'wide');
 holdProp(mira,core,0,1.2,0.58);pointAt(lev,V(0,6.2,-6.4),'Left');
 place(pavel,2.5,-0.4,-0.5);idle(pavel,t);face(pavel,'calm');holdProp(pavel,valve,0,1.1,0.52);
 camMove(t,15,V(0,2.6,6.6),V(0,3.4,8.0),V(0.1,1.7,-3.4),V(0.1,1.65,-3.9),50,0.045,36);shadowR=15;cardAt=['DRILLING STOPPED',292,84,'#7fe8d8']});
// 17 whip microphone
shot(16,t=>{hideAll();duo(79.15,-0.45,80.75,-1.05,0.5,-0.7);idle(mira,t);idle(lev,t);face(lev,'smug');face(mira,'calm');
 holdProp(lev,mic,0,1.05,0.46);
 whipCam(t,16,V(78.0,1.75,3.8),V(81.9,1.65,3.4),V(79.4,1.55,-2.0),V(80.3,1.55,-2.1));shadowR=10;cardAt=['SCREAMING MICROPHONE?',288,74,'#ffe36b']});
// 18 hero low HOAX label
shot(17,t=>{hideAll();duo(79.35,-0.45,80.9,-1.1,0.5,-0.65);idle(mira,t);idle(lev,t);face(mira,'shout');face(lev,'wide');
 holdProp(mira,mic,0,1.1,0.5);holdProp(lev,clipboard);
 place(pavel,78.0,-0.6,0.5);idle(pavel,t);face(pavel,'calm');holdProp(pavel,plate,0,1.1,0.52);
 camMove(t,17,V(80.1,1.08,4.65),V(80.1,1.24,3.9),V(80.15,1.6,-2.3),V(80.15,1.65,-2.6),45);shadowR=11;cardAt=['HOAX! NO SCREAMS',294,88,'#ff5a4a']});
// 19 crane legend no chamber (narrator)
shot(18,t=>{hideAll();duo(78.7,0.65,80.95,0.1,0.45,-0.65);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'wide');
 holdProp(mira,core,0,1.2,0.55);holdProp(lev,clipboard);
 camMove(t,18,V(80,3.7,6.2),V(80,2.25,4.8),V(80,1.7,-3.6),V(80,1.75,-4.1),50);shadowR=15;cardAt=['NO CHAMBER. NO SCREAMS.',288,72,'#7fe8d8']});
// 20 OTS what remains
shot(19,t=>{hideAll();duo(78.85,-1.1,80.35,-0.25,0.5,-0.25);idle(mira,t);idle(lev,t);face(lev,'grin');face(mira,'calm');
 holdProp(mira,plate,0,1.15,0.52);holdProp(lev,mic,0,1.05,0.46);
 camMove(t,19,V(80.55,1.35,4.15),V(80.4,1.45,3.45),V(80.15,1.5,-1.7),V(80.1,1.55,-2.0),43);shadowR=10;cardAt=['WHAT REMAINS?',296,90,'#ffffff']});
// 21 hero close metal plate
shot(20,t=>{hideAll();duo(79.5,-0.35,80.85,-1.25,0.3,-0.55);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'grin');
 holdProp(mira,plate,0,1.18,0.55);holdProp(lev,clipboard);
 place(pavel,82.1,-0.5,-0.45);idle(pavel,t);face(pavel,'grin');holdProp(pavel,valve,0,1.1,0.52);
 camMove(t,20,V(80.2,1.05,3.5),V(80.05,1.2,2.85),V(80.05,1.68,-1.9),V(80.08,1.74,-2.15),45);shadowR=11;cardAt=['DEEPEST VERTICAL HOLE',288,72,'#ffe36b']});
// 22 pull-back payoff
shot(21,t=>{hideAll();duo(79.15,0.5,80.95,0.0,0.2,-0.4);idle(mira,t);idle(lev,t);face(mira,'grin');face(lev,'grin');wave(mira,t);wave(lev,t);
 place(pavel,82.2,-0.35,-0.3);idle(pavel,t);face(pavel,'grin');wave(pavel,t+0.3);
 crowd.forEach((c,i)=>{place(c,76.1+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(80,2.1,5.9),V(80,3.2,7.8),V(80,1.85,-3.2),V(80,1.78,-4.0),50,0,37);shadowR=15;cardAt=['ROCK STARTED FLOWING!',288,74,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['twelve','kilometres','rock','flowing','because','heat','pressure','creep','shut','kola','peninsula','drilling','seventy','fifteen','eighty-nine','s-g-three','point','six','deeper','everest','twenty-three','centimetres','wide','dinner-plate','narrow','person','climb','inside','expected','hundred','degrees','bottom','eighty','celsius','hotter','oven','immense','solid','deformed','warm','plastic','squeezed','closed','tools','stuck','walls','inward','stopped','nineties','funding','vanished','screaming','microphone','hoax','screams','recorded','legend','chamber','remains','metal','plate','deepest','vertical','hole','subscribe']);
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
 if(talking(li,t)){if(sp==='mira'&&mira.root.visible)face(mira,'talk');if(sp==='lev'&&lev.root.visible)face(lev,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.32});
 glows.forEach((g,k)=>{g.material.emissiveIntensity=1.45+0.35*Math.sin(t*3.1+k)});
 squeeze.forEach(o=>{o.m.position.x=o.x0+o.dir*(0.16+0.13*Math.sin(t*0.9))});
 if(mercury)mercury.scale.y=0.92+0.08*Math.sin(t*1.4);
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
