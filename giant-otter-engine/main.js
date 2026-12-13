// Video 245 Giant Otter River Wolves — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, giant otter cokelat throat patch krem ekor pipih/sungai Amazon ref foto grip benar grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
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
const SPEAKER=["mara", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "mara", "mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#4e7a62');
scene.fog=new THREE.Fog('#9ab89a',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.94;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
// inga=pahlawan engineer oranye hi-vis+cap, theo=peragu kapten navy+beret
const mara=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const theo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[mara,theo,...crowd];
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
let seed=245;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a6e');gr.addColorStop(0.55,'#8ab89a');gr.addColorStop(1,'#f0c890');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<7;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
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









// ===== Video 245 sets ref ref-photos/: giant otter cokelat gelap sleek, kepala bulat pipih, telinga kecil bulat, throat patch krem unik, kumis, kaki berselaput, ekor tebal pipih wing-like =====
const texSkin=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3a2418';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.fillStyle=['#43301f','#35251a','#4c3624','#3a2a1c'][i%4];g.globalAlpha=0.5;
  g.fillRect(rnd()*w,rnd()*h,7+rnd()*13,1.5+rnd()*2.5)}g.globalAlpha=1},3,3);
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e6e3e';g.fillRect(0,0,w,h);
 for(let i=0;i<3000;i++){g.fillStyle=['#7a8e4e','#5e6e3e','#8ea65e','#6e5a3e','#a8b878'][i%5];g.globalAlpha=0.65;
  g.fillRect(rnd()*w,rnd()*h,3,9+rnd()*17)}g.globalAlpha=1},8,8);
const texTusk=canvasTex(512,384,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);
 g.strokeStyle='#7a4c26';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
 g.fillStyle='#144a6a';g.font='46px Anton, sans-serif';g.textAlign='center';g.fillText('THROAT ID CHART',256,56);
 for(let i=0;i<3;i++){const cx=110+i*145;g.fillStyle='#3a2418';g.beginPath();g.ellipse(cx,205,58,88,0,0,7);g.fill();
  g.fillStyle='#f2e4c4';g.beginPath();g.ellipse(cx,238,34-i*5,46,0.2*i,0,7);g.fill();
  g.fillStyle='#3a2418';for(let k=0;k<=i+1;k++){g.beginPath();g.ellipse(cx-16+k*16,222+k*13,7,10,0,0,7);g.fill()}
  g.fillStyle='#241a14';g.font='34px Anton, sans-serif';g.fillText('OTTER '+(i+1),cx,330)}
 g.fillStyle='#3a2e26';g.font='32px Anton, sans-serif';g.fillText('EVERY PATTERN UNIQUE',256,368)});
const MM={skin:mat('#ffffff',0.72,0,texSkin),skin2:mat('#2c1a10',0.8),belly:mat('#4a2e1e',0.85),cream:mat('#f2e4c4',0.85),
 snout:mat('#2c1a10',0.75),noseTip:mat('#120d0a',0.5),black:mat('#0a0808',0.35),ivory:mat('#f6ead2',0.5),
 ground:mat('#ffffff',0.98,0,texGround),mud:mat('#6e5236',0.65),sand:mat('#c8a878',0.95),water:mat('#2e7a7e',0.14,0.06),
 wood:mat('#6e4a2e',0.92),wood2:mat('#8a6238',0.9),leaf:mat('#2e7a3e',0.95),leaf2:mat('#4a9a4e',0.95),leaf3:mat('#1e5a2e',0.95),
 rock:mat('#9a9488',0.95),rock2:mat('#7a7468',0.95),fruit:mat('#f2cf2c',0.6),fruit2:mat('#e86a10',0.6),yellow:mat('#f2b81c',0.6),
 white:mat('#f8f2e4',0.8),grey:mat('#8a9094',0.8),gold:mat('#c9a227',0.35,0.7),steel:mat('#4a5258',0.4,0.75),
 dark:mat('#241a14',0.9),red:mat('#c83a2e',0.6),orange:mat('#e86a10',0.6),teal:mat('#1c7a7e',0.6),fish:mat('#9ab8c4',0.35,0.35),fish2:mat('#e86a10',0.5),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 mist:new THREE.MeshStandardMaterial({color:'#d8ecd8',transparent:true,opacity:0.15,roughness:1,emissive:'#6a9a6a',emissiveIntensity:0.3}),
 lantern:new THREE.MeshStandardMaterial({color:'#ffd98a',roughness:0.4,emissive:'#ff9a20',emissiveIntensity:1.2})};
const bobLeaves=[],beetles=[],ripples=[],heatBalls=[];
// giant otter: badan panjang sleek horizontal, leher tebal, kepala bulat pipih, moncong pendek lebar, throat patch krem tak beraturan, ekor pipih lebar meruncing
function otter(parent,x,y,z,s=1,ry=0,pup=false){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const coat=MM.skin;
 const body=sph(0.52,coat,0,0.44,0,g);body.scale.set(0.58,0.5,2.35);
 const hips=sph(0.42,coat,0,0.43,-0.92,g);hips.scale.set(0.56,0.5,1.15);
 const chest=sph(0.38,coat,0,0.5,0.85,g);chest.scale.set(0.58,0.56,1.0);
 const neck=cyl(0.2,0.3,0.68,coat,0,0.72,1.18,g,14);neck.rotation.x=0.62;
 const head=sph(0.27,coat,0,0.96,1.48,g);head.scale.set(0.95,0.76,1.08);
 const throat=sph(0.23,MM.cream,0,0.7,1.42,g);throat.scale.set(0.78,1.25,0.5);throat.rotation.x=0.3;throat.castShadow=false;
 const bib=sph(0.2,MM.cream,0,0.42,1.18,g);bib.scale.set(0.72,1.05,0.42);bib.rotation.x=0.5;bib.castShadow=false;
 for(let i=0;i<5;i++){const spot=sph(0.035+rnd()*0.028,coat,(rnd()-0.5)*0.22,0.5+rnd()*0.42,1.52-rnd()*0.18,g);spot.scale.set(1,1.35,0.3);spot.castShadow=false}
 const muzzle=sph(0.17,MM.snout,0,0.88,1.68,g);muzzle.scale.set(1.05,0.68,0.95);
 const nose=sph(0.07,MM.noseTip,0,0.94,1.83,g);nose.scale.set(1.15,0.7,0.65);
 const mouth=box(0.16,0.018,0.02,MM.black,0,0.8,1.84,g);mouth.castShadow=false;
 for(const sd of[-1,1]){const nostril=sph(0.02,MM.black,sd*0.04,0.95,1.89,g);nostril.castShadow=false;
  const eye=sph(0.038,MM.black,sd*0.17,1.05,1.66,g);eye.castShadow=false;
  const ear=sph(0.065,coat,sd*0.24,1.1,1.36,g);ear.scale.set(0.42,0.75,0.65);ear.rotation.z=sd*0.35;
  const earIn=sph(0.04,MM.snout,sd*0.26,1.1,1.4,g);earIn.scale.set(0.3,0.6,0.5);earIn.castShadow=false;
  for(let wi=0;wi<6;wi++){const wh=cyl(0.0012,0.0022,0.3,MM.grey,sd*0.2,0.84+wi*0.022,1.8,g,5);
   wh.rotation.z=sd*(1.25-wi*0.07);wh.rotation.x=0.85;wh.castShadow=false}}
 for(const [lx,lz,front] of [[-0.26,0.62,1],[0.26,0.62,1],[-0.28,-0.72,0],[0.28,-0.72,0]]){
  const upper=cyl(front?0.085:0.11,0.06,0.36,coat,lx,0.26,lz,g,10);
  const paw=sph(0.11,coat,lx,0.06,lz+0.12,g);paw.scale.set(1.05,0.38,1.65);
  for(let ci=-1;ci<=1;ci++){const toe=cyl(0.012,0.02,0.13,coat,lx+ci*0.06,0.05,lz+0.28,g,6);toe.rotation.x=1.3;toe.castShadow=false;
   const claw=cyl(0.002,0.009,0.055,MM.snout,lx+ci*0.06,0.035,lz+0.34,g,6);claw.rotation.x=1.25;claw.castShadow=false}}
 const tailBase=cyl(0.05,0.17,1.15,coat,0,0.36,-1.75,g,12);tailBase.rotation.x=Math.PI/2.12;tailBase.scale.set(1.9,1,0.55);
 const tailTip=sph(0.28,coat,0,0.24,-2.55,g);tailTip.scale.set(0.62,0.2,1.9);
 const sh=mesh(new THREE.CircleGeometry(1.05,28),new THREE.MeshBasicMaterial({color:'#1e2a14',transparent:true,opacity:0.4,depthWrite:false}),0,0.02,-0.3,g);
 sh.rotation.x=-Math.PI/2;sh.scale.set(0.75,1.9,1);sh.castShadow=false;
 bobLeaves.push({g,y:y-0.012,ph:rnd()*6.28});return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<10;i++){const a=(i/10)*6.28,b=cyl(0.012,0.03,0.7+rnd()*0.5,i%3?MM.leaf:MM.leaf2,Math.cos(a)*0.18,0.32,Math.sin(a)*0.18,g,5);
  b.rotation.z=Math.cos(a)*0.65;b.rotation.x=-Math.sin(a)*0.65}return g}
function rainTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.2,0.45,5.0,MM.wood,0,2.5,0,g,12);
 for(let i=0;i<4;i++){const root=cyl(0.06,0.15,1.2,MM.wood2,Math.cos(i*1.7)*0.45,0.4,Math.sin(i*1.7)*0.45,g,6);root.rotation.z=Math.cos(i*1.7)*0.7;root.rotation.x=-Math.sin(i*1.7)*0.7}
 for(let q=0;q<8;q++){const c1=sph(0.95+rnd()*0.7,q%3===0?MM.leaf3:q%2?MM.leaf:MM.leaf2,(rnd()-0.5)*2.6,5.0+q*0.45,(rnd()-0.5)*1.8,g);c1.scale.y=0.8}
 for(let i=0;i<5;i++){const vine=cyl(0.015,0.025,1.6+rnd(),MM.leaf3,(rnd()-0.5)*2.2,3.6,(rnd()-0.5)*1.4,g,5);vine.castShadow=false}
 return g}
function riverForest(parent,waterZ=-6.8){box(40,0.3,24,MM.ground,0,-0.16,-4,parent);
 const bank=box(26,0.22,3.4,MM.sand,0,0.03,waterZ+2.6,parent);bank.rotation.y=0.03;
 const river=box(30,0.16,5.2,MM.water,0,0.05,waterZ,parent);river.castShadow=false;
 const log=cyl(0.22,0.28,5.5,MM.wood2,-3.4,0.3,waterZ+2.2,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=0.25;
 for(let i=0;i<7;i++)rainTree(parent,-13+i*4.4+(rnd()-0.5)*1.6,-12.5-(i%2)*2.2,1.05+rnd()*0.5);
 rainTree(parent,-10.5,-7.5,0.95);rainTree(parent,10.8,-8,1.0);rainTree(parent,-12,-3,0.8);rainTree(parent,12.2,-3.5,0.85);
 for(let i=0;i<44;i++)fern(parent,-12+rnd()*24,-0.6-rnd()*8,0.45+rnd()*0.5);
 for(let i=0;i<14;i++){const r=sph(0.2+rnd()*0.4,i%2?MM.rock:MM.rock2,-11+rnd()*22,0.12,-1-rnd()*8,parent);r.scale.y=0.6}
 for(let i=0;i<16;i++){const fr=sph(0.1+rnd()*0.07,i%3===0?MM.yellow:i%2?MM.fruit:MM.fruit2,-9+rnd()*18,0.2,-2-rnd()*6,parent);fr.castShadow=false}
 for(let i=0;i<6;i++){const hb=sph(0.35+rnd()*0.4,MM.mist,-8+rnd()*16,2.4+rnd()*2.2,-9-rnd()*4,parent);hb.castShadow=false;heatBalls.push({hb,x:hb.position.x,y:hb.position.y,ph:rnd()*6.28})}}
function fence(parent,x0,x1,z,gap=false){for(let x=x0;x<=x1;x+=1.6){if(gap&&x>-1&&x<1.4)continue;cyl(0.05,0.06,1.25,MM.wood,x,0.62,z,parent,8)}
 for(const fy of[0.55,1.05]){if(gap){for(const [a,b] of [[x0,-1.2],[1.6,x1]]){const w=cyl(0.016,0.016,b-a,MM.steel,(a+b)/2,fy,z,parent,6);w.rotation.z=Math.PI/2}}
  else{const w=cyl(0.016,0.016,x1-x0,MM.steel,(x0+x1)/2,fy,z,parent,6);w.rotation.z=Math.PI/2}}}
function fishProp(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.3,MM.fish,0,0,0,g);body.scale.set(0.42,0.75,1.7);
 const tail=sph(0.22,MM.fish2,0,0.02,-0.58,g);tail.scale.set(0.18,1.0,0.8);
 const fin=sph(0.16,MM.fish2,0,0.26,-0.05,g);fin.scale.set(0.15,0.7,1.2);
 for(const sd of[-1,1]){const eye=sph(0.035,MM.black,sd*0.11,0.08,0.38,g);eye.castShadow=false;
  const pf=sph(0.12,MM.fish2,sd*0.16,-0.1,0.12,g);pf.scale.set(0.2,0.7,0.9);pf.rotation.z=sd*0.6}
 beetles.push({g,x,y,z,ph:rnd()*6.28});return g}
function denProp(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const mound=sph(1.5,MM.mud,0,0.1,0,g);mound.scale.set(1.5,0.62,1.0);
 for(const dx of[-1.15,0,1.15]){const hole=cyl(0.34,0.4,0.5,MM.dark,dx,0.42,0.95,g,14);hole.rotation.x=Math.PI/2.2;hole.castShadow=false;
  const rim=mesh(new THREE.TorusGeometry(0.38,0.07,8,22),MM.sand,dx,0.46,1.12,g);rim.castShadow=false}
 const log=cyl(0.16,0.2,3.6,MM.wood2,0,1.05,-0.3,g,10);log.rotation.z=Math.PI/2;return g}
function goldPan(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const pan=cyl(0.62,0.34,0.22,MM.dark,0,0,0,g,24);pan.rotation.x=0.35;
 const water=cyl(0.52,0.52,0.05,MM.grey,0,0.1,0.06,g,24);water.rotation.x=0.35;water.castShadow=false;
 for(let i=0;i<12;i++){const fl=sph(0.035,MM.gold,(rnd()-0.5)*0.7,0.16,(rnd()-0.5)*0.5,g);fl.castShadow=false}
 return g}
// SET A x0 tepi sungai Amazon + keluarga otter hero periscoping
const setA=new THREE.Group();scene.add(setA);
{riverForest(setA);
 otter(setA,-3.4,0.12,-4.2,1.7,1.35);otter(setA,3.5,-0.28,-6.6,1.15,-0.5);
 otter(setA,-6.1,-0.28,-7.2,0.95,0.65);otter(setA,6.2,-0.28,-8.2,0.9,-0.6);otter(setA,0.3,0,-8.9,0.62,0.2,true);
 fishProp(setA,1.9,0.35,-4.6,0.9,0.7);fishProp(setA,-5.2,0.3,-5.6,0.7,-0.5);
 for(let r=0;r<3;r++){const ring=mesh(new THREE.TorusGeometry(0.7+r*0.5,0.045,8,36),
  new THREE.MeshBasicMaterial({color:'#bfeef2',transparent:true,opacity:0.5,depthWrite:false}),3.5,0.16,-6.4,setA);
  ring.rotation.x=Math.PI/2;ring.castShadow=false;ripples.push({rip:ring,ph:r*1.1})}
 board('RIVER WOLVES!',-6.9,3.9,-3.8,0.2,0.95,setA,'GIANT OTTER FAMILY');board('LONGEST OTTER',7.1,3.9,-3.8,-0.2,0.95,setA,'UP TO 1.8 METRES');board('AMAZON + ORINOCO',0,6.4,-11.2,0,1.05,setA,'SLOW, CLEAR RIVERS')}
// SET B x+40 danau oxbow berburu ikan bersama
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{riverForest(setB,-5.6);
 otter(setB,-3.4,-0.2,-4.6,1.6,1.35);otter(setB,3.2,-0.28,-5.8,1.1,-0.55);
 otter(setB,-6.4,-0.28,-7.4,0.92,0.6);otter(setB,6.4,-0.28,-8.0,0.88,-0.55);otter(setB,0.2,0,-8.8,0.6,0.2,true);
 fishProp(setB,-1.2,0.4,-4.2,1.05,0.9);fishProp(setB,1.6,0.35,-4.9,0.85,-0.7);fishProp(setB,4.8,0.3,-4.4,0.7,0.4);fishProp(setB,-5.4,0.3,-5.8,0.75,-0.4);
 for(let r=0;r<3;r++){const ring=mesh(new THREE.TorusGeometry(0.8+r*0.55,0.045,8,36),
  new THREE.MeshBasicMaterial({color:'#bfeef2',transparent:true,opacity:0.5,depthWrite:false}),-1.2,0.16,-4.4,setB);
  ring.rotation.x=Math.PI/2;ring.castShadow=false;ripples.push({rip:ring,ph:r*1.1})}
 board('FAMILY OF 3 TO 8',-6.7,3.9,-4,0.18,0.92,setB,'PAIR + HELPERS');board('FISH, MOSTLY',6.8,3.9,-4,-0.18,0.92,setB,'CICHLIDS + CATFISH');board('ABOUT 3 KG A DAY',0,6.4,-11.2,0,1.0,setB,'PER ADULT')}
// SET C x+80 throat patch + panggilan + sarang tepi sungai
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{riverForest(setC);denProp(setC,4.6,-5.2,1.15);
 otter(setC,-3.4,0.1,-4.2,1.7,1.35);otter(setC,2.6,-0.28,-6.8,1.05,-0.5);
 otter(setC,-6.4,-0.28,-7.6,0.9,0.62);otter(setC,6.6,0,-7.8,0.85,-0.55);otter(setC,-0.6,0,-8.6,0.62,0.25,true);otter(setC,1.2,0,-8.2,0.58,-0.2,true);
 for(let r=0;r<3;r++){const ring=mesh(new THREE.TorusGeometry(0.5+r*0.42,0.04,8,36),
  new THREE.MeshBasicMaterial({color:'#ffe8a8',transparent:true,opacity:0.45,depthWrite:false}),-1.6,3.2,-2.8,setC);
  ring.castShadow=false;ripples.push({rip:ring,ph:r*0.9})}
 board('UNIQUE THROAT PATCH',-6.7,3.9,-4,0.18,0.92,setC,'LIKE A FINGERPRINT');board('22 ADULT CALLS',6.8,3.9,-4,-0.18,0.92,setC,'ONE STUDY');board('RIVERBANK DENS',0,6.4,-11.2,0,1.0,setC,'SEVERAL ENTRANCES')}
// SET D x+120 ancaman merkuri + sungai terlindungi
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{riverForest(setD);fence(setD,-11,11,-9.6,true);goldPan(setD,5.4,0.55,-4.6,1.25);
 const plume=box(7,0.1,2.6,mat('#8a7a5e',0.6),5.2,0.14,-7.2,setD);plume.castShadow=false;
 otter(setD,-3.4,0.12,-4.2,1.7,1.35);otter(setD,-1.2,0,-5.2,0.95,0.55);otter(setD,-2.2,0,-5.0,0.58,0.5,true);
 otter(setD,3.0,-0.28,-6.6,1.0,-0.45);otter(setD,-6.3,-0.28,-7.4,0.88,0.62);otter(setD,6.8,-0.28,-8.4,0.85,-0.55);otter(setD,0.4,0,-8.8,0.8,0.1);
 board('MERCURY POISONS FISH',-6.7,3.9,-4,0.18,0.92,setD,'GOLD MINING THREAT');board('NOT PETS, WILD',6.8,3.9,-4,-0.18,0.92,setD,'WATCH FROM AFAR');board('ENDANGERED',0,6.4,-11.2,0,1.0,setD,'PROTECT THE RIVERS')}

// panel bulu digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texTusk,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 const gripBar=cyl(0.05,0.05,0.78,MM.wood2,-0.66,0,0.1,panel,10);gripBar.castShadow=true}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.62);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.3).addScaledVector(f,0.09).add(V(0,-0.02,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.52);P.y=1.22;
 magnifier.scale.setScalar(0.72);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15);
 arm(c,'Right',P.clone().addScaledVector(f,0.09).add(V(0,-0.32,0)),dirW(c,-1,-0.3,0.4))}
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
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["RIVER WOLVES?!", 285, 68, "#ffe36b"], ["WOLVES IN THE AMAZON?", 285, 58, "#ffffff"], ["FISH TOGETHER!", 285, 66, "#7ff2e2"], ["WORLD'S LONGEST OTTER", 285, 54, "#ffe36b"], ["LONGER THAN ME?", 285, 66, "#ffffff"], ["ALMOST SIX FEET", 285, 66, "#7ff2e2"], ["UNIQUE THROAT PATCH", 285, 58, "#ffe36b"], ["NECK FINGERPRINT?", 285, 62, "#ffffff"], ["PHOTO ID WORKS", 285, 68, "#7ff2e2"], ["FAMILY OF 3 TO 8", 285, 62, "#ffe36b"], ["EVERYONE FISHING?", 285, 62, "#ffffff"], ["PAIR LEADS, YOUNG HELP", 285, 54, "#7ff2e2"], ["DAY HUNTERS", 285, 72, "#ffe36b"], ["WHAT FISH DARE?", 285, 66, "#ffffff"], ["CICHLIDS + CATFISH", 285, 58, "#7ff2e2"], ["ABOUT 3 KG DAILY", 285, 62, "#ffe36b"], ["SERIOUS LUNCH!", 285, 68, "#ffffff"], ["WING-LIKE TAIL", 285, 66, "#7ff2e2"], ["WEBBED FEET", 285, 72, "#ffe36b"], ["SHOUTING AT US?", 285, 66, "#ffffff"], ["PERISCOPING WARNING", 285, 58, "#7ff2e2"], ["22 ADULT CALLS", 285, 66, "#ffe36b"], ["BACK OFF, 22 WAYS?", 285, 60, "#ffffff"], ["HUMS, BARKS, SCREAMS", 285, 56, "#7ff2e2"], ["RIVERBANK DENS", 285, 66, "#ffe36b"], ["WHOLE FAMILY INSIDE?", 285, 56, "#ffffff"], ["SEVERAL ENTRANCES", 285, 60, "#7ff2e2"], ["SIBLINGS HELP RAISE PUPS", 285, 48, "#ffe36b"], ["FRIENDLY PETS?", 285, 66, "#ffffff"], ["WILD + TERRITORIAL", 285, 58, "#7ff2e2"], ["LOCAL KNOWLEDGE PROTECTS", 300, 48, "#ffe36b"], ["WHAT THREATENS THEM?", 300, 58, "#ffffff"], ["MERCURY POISONS FISH", 300, 56, "#7ff2e2"], ["HABITAT LOSS TOO", 300, 64, "#ffe36b"], ["STILL ENDANGERED", 300, 64, "#ffffff"], ["PROTECT THE RIVERS", 300, 66, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "hero", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "hero", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  const PAT=[[-0.68,0.45,0.1,0.82,-0.35,-0.16],[0.75,0.35,-0.35,-0.85,-0.2,0.3],[-1.25,-0.35,0.45,0.35,0.55,-0.4],[0.15,0.75,-0.1,1.35,-0.55,-0.5],[-0.35,0.1,0.55,-1.45,-0.6,0.15],[1.15,0.5,-0.55,-0.15,-0.45,0.45]];
  const pp=li===0||li===35?PAT[0]:PAT[li%6];
  duo(off+pp[0],pp[1],off+pp[3],pp[4],pp[2],pp[5]);idle(mara,t);idle(theo,t);
  scene.background.set(['#4e7a62','#3f6e5e','#5a7a52','#466a68'][off/40]||'#4e7a62');
  if(off===120||off===80||li%4===2){place(guide,off+(li%2?3.3:-3.4),0.25,li%2?-0.45:0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}else{pointAt(mara,V(off+0.4,2.2,-4.5));}
  holdPanel(mara);if(li!==35)holdMagnifier(theo);
  if(li===30||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,6.4),V(off-0.12,1.08,5.6),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["otter", "family", "hunts", "wolf", "wolves", "amazon", "because", "giant", "fish", "together", "longest", "eight", "metres", "longer", "six", "feet", "throat", "unique", "cream", "fingerprint", "identify", "three", "breeding", "pair", "chase", "clear", "cichlids", "characins", "catfish", "kilograms", "wing-like", "tail", "webbed", "dense", "shouting", "periscoping", "snorting", "twenty-two", "call", "hums", "barks", "screams", "dens", "entrances", "chambers", "pups", "siblings", "wild", "territorial", "indigenous", "knowledge", "mercury", "poisons", "habitat", "conflict", "endangered", "subscribe", "share", "river"]);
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
const CHARMAP={mara,theo};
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
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of bobLeaves)b.g.position.y=b.y+Math.sin(t*1.25+b.ph)*0.045;
 for(const b of beetles){b.g.position.x=b.x+Math.sin(t*1.7+b.ph)*0.34;b.g.position.y=b.y+Math.sin(t*6.5+b.ph)*0.09;b.g.position.z=b.z+Math.cos(t*1.35+b.ph)*0.22;b.g.rotation.y=Math.sin(t*1.7+b.ph)*0.65;b.g.rotation.z=Math.sin(t*6.5+b.ph)*0.08}
 for(const r of ripples){const k=1+0.05*Math.sin(t*1.6+r.ph);r.rip.scale.set(k,k,1);r.rip.material.opacity=0.26+0.14*Math.sin(t*1.6+r.ph)}
 for(const h of heatBalls){const u=((t*0.22+h.ph)%1);h.hb.position.y=h.y+u*1.5;h.hb.position.x=h.x+Math.sin(t*2.4+h.ph)*0.16;const sc=0.75+u*0.9;h.hb.scale.set(sc,sc*1.25,sc);h.hb.material.opacity=0.16}

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
