// Video 222 Aye-Aye Knocks For Dinner — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["miora", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora", "narr", "theo", "miora"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#5e7a6a');
scene.fog=new THREE.Fog('#4e6a5e',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.30;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const miora=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const theo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[miora,theo,...crowd];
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e4a52');gr.addColorStop(0.55,'#5e7a6a');gr.addColorStop(1,'#c8a878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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






// ===== Video 222 sets ref ref-photos/: aye-aye bulu gelap shaggy, wajah pucat, telinga raksasa inner pink, mata amber, ekor bushy panjang, jari tengah skeletal =====
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a3a28';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#5e4a30','#3c2e1e','#6e5838','#2e4a2c','#7a5c34'][i%5];g.globalAlpha=0.75;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*22,3+rnd()*8,rnd()*3,0,7);g.fill()}
 for(let i=0;i<500;i++){g.fillStyle='#24402a';g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,10,3)}g.globalAlpha=1},10,10);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e563e';g.fillRect(0,0,w,h);
 for(let i=0;i<110;i++){g.fillStyle=['#543e2a','#8a6e4e','#42301e','#a0845e'][i%4];g.globalAlpha=0.75;
  g.fillRect(rnd()*w,0,4+rnd()*16,h)}g.globalAlpha=1},2,3);
const texTap=canvasTex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#14302a');gr.addColorStop(1,'#0a1e1a');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<28;i++){const bh=40+Math.abs(Math.sin(i*1.7))*300;g.fillStyle=i%4?'#7ff2a2':'#ffe36b';
  g.fillRect(18+i*17,(h-bh)/2,10,bh)}
 g.fillStyle='#ffffff';g.font='bold 52px sans-serif';g.textAlign='center';g.fillText('TAP TAP',w/2,62);
 g.fillStyle='#ff3b30';g.beginPath();g.arc(w/2-150,46,18,0,7);g.fill()},1,1);
const texFur=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3a322c';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.strokeStyle=['#554a40','#2a2320','#6e5f4e','#8a7a62'][i%4];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y+14+rnd()*22);g.stroke()}g.globalAlpha=1},3,3);
const MM={floor:mat('#ffffff',0.98,0,texFloor),bark:mat('#ffffff',0.95,0,texBark),wave:mat('#ffffff',0.6,0,texTap),
 fur:mat('#ffffff',0.98,0,texFur),fur2:mat('#4a3f36',0.98),face:mat('#c9b49a',0.9),chest:mat('#b89a72',0.95),
 ear:mat('#2e2622',0.9),earIn:mat('#c47a6a',0.85),amber:mat('#e8a018',0.35),black:mat('#17141a',0.6),
 nose:mat('#a86a5e',0.7),skin:mat('#6e5a4a',0.9),claw:mat('#d8cbb2',0.6),white:mat('#f6f0e2',0.7),
 soil:mat('#4c3a26',0.98),soil2:mat('#5e4830',0.98),cream:mat('#f0e2c8',0.8),larva:mat('#efe0bc',0.75),
 leaf:mat('#2e5e34',0.95),leaf2:mat('#3e7a42',0.95),leaf3:mat('#224a28',0.95),fern:mat('#3a7a48',0.95),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),paleWood:mat('#c8a878',0.9),steel:mat('#5a646c',0.35,0.8),steel2:mat('#aeb8c0',0.28,0.85),
 red:mat('#d92323',0.5),orange:mat('#e86a10',0.55),gold:mat('#c9a227',0.35,0.7),dark:mat('#3a2a1c',0.9),rock:mat('#8a7c6a',0.98),
 blue:mat('#2a6ec4',0.7),teal:mat('#1e8a7a',0.7),pink:mat('#e86a9a',0.7),fruit:mat('#e8b83a',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#d8f0f8',transparent:true,opacity:0.32,roughness:0.08})};
const animals=[],tails=[],rings=[],ferns=[],tappers=[];
function ayeaye(parent,x,z,s=1,ry=0,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const body=sph(0.62,MM.fur,0,0.92,0,g);body.scale.set(0.82,0.95,1.05);
 const chest=sph(0.44,MM.chest,0,0.95,0.42,g);chest.scale.set(0.62,0.8,0.55);
 for(const sd of[-1,1]){const sh=sph(0.4,MM.fur2,sd*0.48,1.05,-0.05,g);sh.scale.set(0.55,0.9,0.9)}
 const head=sph(0.42,MM.face,0,1.72,0.34,g);head.scale.set(0.92,0.95,0.9);
 const crown=sph(0.4,MM.fur2,0,1.9,0.18,g);crown.scale.set(0.95,0.65,0.9);
 for(const sd of[-1,1]){const ear=sph(0.43,MM.ear,sd*0.55,2.06,0.2,g);ear.scale.set(0.9,1.2,0.3);ear.rotation.z=-sd*0.35;
  const inner=sph(0.3,MM.earIn,sd*0.55,2.04,0.35,g);inner.scale.set(0.72,0.98,0.18);inner.rotation.z=-sd*0.35;
  const eye=sph(0.105,MM.amber,sd*0.17,1.8,0.68,g);sph(0.05,MM.black,sd*0.17,1.8,0.76,g);
  const ringM=mesh(new THREE.TorusGeometry(0.13,0.028,8,22),MM.dark,sd*0.17,1.8,0.7,g)}
 const muzzle=sph(0.22,MM.face,0,1.52,0.62,g);muzzle.scale.set(0.85,0.7,0.95);
 sph(0.075,MM.nose,0,1.58,0.82,g);
 for(const sd of[-1,1]){const tooth=box(0.05,0.13,0.04,MM.white,sd*0.035,1.38,0.72,g);tooth.rotation.x=0.12}
 // lengan kurus ke cabang depan + tangan jari panjang, jari tengah skeletal mengetuk
 for(const sd of[-1,1]){const arm=cyl(0.07,0.09,0.95,MM.fur2,sd*0.52,0.78,0.42,g,10);arm.rotation.x=0.5;arm.rotation.z=sd*0.25;
  const hand=new THREE.Group();hand.position.set(sd*0.62,0.38,0.72);g.add(hand);
  sph(0.13,MM.skin,0,0,0,hand).scale.set(1,0.6,1.2);
  for(let fi=-2;fi<=2;fi++){const len=fi===0?0.85:0.48-Math.abs(fi)*0.05;
   const fg=cyl(0.016,0.028,len,MM.skin,fi*0.09,-len*0.32,0.16,hand,6);
   fg.rotation.x=1.05;fg.rotation.z=fi*0.16;
   const cl=mesh(new THREE.ConeGeometry(0.025,0.16,6),MM.claw,fi*0.11,-len*0.62,0.34,hand);cl.rotation.x=2.2}
  if(sd>0)tappers.push({hand,ph:rnd()*6.28})}
 for(const sd of[-1,1]){const leg=cyl(0.09,0.11,0.8,MM.fur2,sd*0.42,0.42,0.05,g,10);leg.rotation.z=sd*0.3;
  const foot=sph(0.16,MM.skin,sd*0.55,0.08,0.3,g);foot.scale.set(0.8,0.45,1.5);
  for(let ti=-1;ti<=1;ti++){const toe=cyl(0.02,0.028,0.34,MM.skin,sd*0.55+ti*0.09,0.05,0.58,g,6);toe.rotation.x=Math.PI/2;toe.rotation.y=ti*0.4}}
 // ekor bushy sangat panjang melengkung ke atas belakang
 const tail=new THREE.Group();tail.position.set(0,0.85,-0.55);g.add(tail);
 for(let i=0;i<9;i++){const k=i/8;const seg=sph(0.3-k*0.1,MM.fur,Math.sin(k*2.2)*0.35,0.15+k*1.5,-0.25-k*0.85,tail);
  seg.scale.set(0.95,1.25,0.95)}
 const shadow=mesh(new THREE.CircleGeometry(1.15,26),new THREE.MeshBasicMaterial({color:'#141c12',transparent:true,opacity:0.34,depthWrite:false}),0,0.03,0,g);
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.1,1.3,1);shadow.castShadow=false;
 animals.push({g,y,ph:rnd()*6.28,head});tails.push({tail,base:0,ph:rnd()*6.28});return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const a=i/9*6.28;const fr=cyl(0.015,0.05,1.25,i%2?MM.fern:MM.leaf2,Math.cos(a)*0.42,0.5,Math.sin(a)*0.42,g,6);
  fr.rotation.z=Math.cos(a)*0.85;fr.rotation.x=-Math.sin(a)*0.85;
  const tip=sph(0.3,i%2?MM.leaf2:MM.fern,Math.cos(a)*0.85,0.78,Math.sin(a)*0.85,g);tip.scale.set(1,0.32,0.55);tip.rotation.y=-a}
 ferns.push({g,ph:rnd()*6.28});return g}
function rainTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.34,0.56,11,MM.bark,0,5.5,0,g,14);trunk.rotation.z=(rnd()-0.5)*0.07;
 for(let i=0;i<3;i++){const br=cyl(0.1,0.2,3.4,MM.bark,(i-1)*1.1,9.2+i*0.7,-0.3,g,8);br.rotation.z=(i-1)*0.75}
 for(let i=0;i<7;i++){const c=sph(1.7+rnd()*1.1,[MM.leaf,MM.leaf2,MM.leaf3][i%3],(rnd()-0.5)*4.6,8.2+rnd()*1.7,(rnd()-0.5)*2.4,g);c.scale.y=0.6}
 return g}
function forest(parent){box(38,0.5,19,MM.floor,0,-0.25,-2,parent);
 for(const[tx,tz,ts]of[[-11,-8.5,1.15],[-6.5,-9.5,1.3],[0,-10.5,1.2],[6.5,-9.5,1.35],[11.5,-8.5,1.1],[-13,-4.5,0.95],[13.5,-4.8,1.0],[-9,-11,1.4],[9.5,-11,1.45]])rainTree(parent,tx,tz,ts);
 for(let i=0;i<10;i++){const bush=sph(1.1+rnd()*0.9,[MM.leaf,MM.leaf2,MM.leaf3][i%3],-13+i*2.9,0.9+rnd()*0.6,-9.4-rnd()*1.2,parent);bush.scale.y=0.55}
 fern(parent,-7.6,-4.2,1.35);fern(parent,8.2,-4.6,1.5);fern(parent,-10.5,-1.8,1.1);fern(parent,11,-2.2,1.2);
 fern(parent,-4.6,-7.4,1.25);fern(parent,5.8,-7.6,1.35);fern(parent,-8.8,-6.8,0.95);fern(parent,9.6,-6.6,1.0);
 for(let i=0;i<30;i++){const p=sph(0.1+rnd()*0.34,i%3?MM.rock:MM.soil2,-14+rnd()*28,0.05,-7.5+rnd()*8.5,parent);p.scale.y=0.45}
 for(let i=0;i<14;i++){const log=cyl(0.09,0.13,1.4+rnd()*1.6,MM.wood,-12+rnd()*24,0.1,-7+rnd()*7,parent,8);
  log.rotation.z=Math.PI/2;log.rotation.y=rnd()*3}
 // kunang-kunang malam
 for(let i=0;i<26;i++){const f=sph(0.045,new THREE.MeshBasicMaterial({color:'#ffe98a'}),-12+rnd()*24,1+rnd()*4.5,-8+rnd()*7,parent);f.castShadow=false}}
function soundRings(parent,x,y,z){for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.42+i*0.3,0.035,8,36),
  new THREE.MeshBasicMaterial({color:i%2?'#ffe36b':'#7ff2a2',transparent:true,opacity:0.75}),x,y,z,parent);
  r.castShadow=false;rings.push({r,ph:i*0.33,x,y,z})}}
function branchWithAye(parent,x,y,z,s,ry){const br=cyl(0.34,0.44,7.5,MM.bark,x,y,z,parent,16);br.rotation.z=Math.PI/2;br.rotation.y=0.12;
 const br2=cyl(0.14,0.2,3.2,MM.bark,x-2.6,y+0.7,z-0.4,parent,10);br2.rotation.z=1.32;
 for(let i=0;i<6;i++){const lf=sph(0.55,[MM.leaf,MM.leaf2][i%2],x-3.4+i*1.35,y+0.75+((i*37)%10)/14,z-0.7,parent);lf.scale.set(1.2,0.4,0.7)}
 ayeaye(parent,x+0.4,z+0.15,s,ry,y+0.32)}
// SET A x0 hutan malam cabang
const setA=new THREE.Group();scene.add(setA);
{forest(setA);branchWithAye(setA,1.3,1.35,-2.7,1.7,-0.25);
 branchWithAye(setA,-8.4,2.6,-6.8,0.75,0.55);branchWithAye(setA,9.6,2.9,-7.0,0.68,-0.65);
 const moon=sph(1.15,new THREE.MeshBasicMaterial({color:'#f4ecd2'}),-8.5,9.6,-13,setA);moon.castShadow=false;
 soundRings(setA,2.9,2.5,-2.3);
 board('KNOCKS FOR DINNER',-6.9,4.7,-4.6,0.2,0.95,setA,'HEARS THE TUNNEL');board('MADAGASCAR NIGHT',7.1,4.7,-4.6,-0.2,0.95,setA,'HUGE EARS');
 board('AYE-AYE',0,7.1,-10.6,0,1.05,setA,'DAUBENTONIA MADAGASCARIENSIS')}
// SET B x+40 cutaway tunnel larva + gigi
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB);
 const logG=new THREE.Group();logG.position.set(2.6,0,-4.4);logG.rotation.y=-0.18;setB.add(logG);
 const log=cyl(1.35,1.5,6.4,MM.bark,0,1.7,0,logG,22);log.rotation.z=Math.PI/2;
 const cut=cyl(1.28,1.28,0.22,MM.paleWood,-3.25,1.7,0,logG,26);cut.rotation.z=Math.PI/2;
 for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(0.3+i*0.26,0.035,8,30),MM.wood,-3.4,1.7,0,logG);ring.rotation.y=Math.PI/2}
 const tunnel=mesh(new THREE.TorusGeometry(0.62,0.24,10,26),MM.dark,-0.6,1.75,1.28,logG);
 const chamber=sph(0.72,MM.soil,-0.6,1.75,1.18,logG);chamber.scale.set(1,0.9,0.45);
 for(let i=0;i<5;i++){const seg=sph(0.3-i*0.025,MM.larva,-0.95+i*0.24,1.72+Math.sin(i*1.4)*0.1,1.5,logG);seg.scale.set(0.85,0.9,0.8)}
 sph(0.17,MM.wood2,0.32,1.78,1.52,logG);
 const hole=cyl(0.2,0.26,0.3,MM.black,1.55,2.35,1.05,logG,14);hole.rotation.x=1.1;
 for(let i=0;i<12;i++){const chip=box(0.16,0.05,0.3,MM.paleWood,1.2+rnd()*0.9,0.35+rnd()*0.2,1.3+rnd()*0.5,logG);chip.rotation.y=rnd()*3}
 ayeaye(setB,5.6,-2.6,1.25,-0.55,0.9);
 // model gigi depan terus tumbuh
 const toothG=new THREE.Group();toothG.position.set(-4.7,0,-2.9);toothG.scale.setScalar(1.15);setB.add(toothG);
 box(2.2,0.24,1.3,MM.wood,0,0.55,0,toothG);
 for(const lx of[-0.9,0.9])box(0.18,0.55,1.1,MM.wood2,lx,0.27,0,toothG);
 const gum=sph(0.85,MM.pink,0,2.15,0,toothG);gum.scale.set(1.15,0.62,0.8);
 for(const sd of[-1,1]){const t=box(0.42,1.65,0.3,MM.white,sd*0.26,1.25,0.18,toothG);t.rotation.x=0.1;
  const tip=mesh(new THREE.ConeGeometry(0.3,0.5,4),MM.cream,sd*0.26,0.32,0.24,toothG);tip.rotation.x=Math.PI;tip.scale.z=0.55}
 soundRings(setB,3.4,3.1,-3.8);
 board('INSIDE THE WOOD',-6.9,4.7,-4.8,0.18,0.95,setB,'LARVA TUNNEL');board('EVER-GROWING TEETH',7.0,4.7,-4.8,-0.18,0.9,setB,'NOT A RODENT');
 board('TAP LISTEN GNAW HOOK',0,7.1,-10.6,0,1.0,setB,'PERCUSSIVE FORAGING')}
// SET C x+80 identitas diet sarang
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC);branchWithAye(setC,0.8,1.5,-3.6,1.45,-0.25);
 // sarang daun bola di cabang kiri
 const nest=new THREE.Group();nest.position.set(-5.6,3.1,-5.4);setC.add(nest);
 const nbr=cyl(0.16,0.22,4.6,MM.bark,0,-0.85,0,nest,10);nbr.rotation.z=Math.PI/2.1;
 const ball=sph(1.15,MM.leaf3,0,0.35,0,nest);ball.scale.set(1.05,0.92,0.95);
 for(let i=0;i<16;i++){const a=i/16*6.28;const lf=sph(0.42,[MM.leaf,MM.leaf2,MM.fern][i%3],Math.cos(a)*1.02,0.35+Math.sin(a)*0.8,0.55,nest);lf.scale.set(1.15,0.4,0.6);lf.rotation.z=a}
 const nhole=sph(0.4,MM.black,0,0.3,1.02,nest);nhole.scale.set(0.85,1,0.4);
 // diet: buah, biji, jamur di tunggul kanan
 const stump=cyl(0.95,1.1,1.0,MM.bark,5.4,0.5,-3.2,setC,18);
 for(let i=0;i<4;i++){sph(0.34,i%2?MM.fruit:MM.orange,4.85+i*0.42,1.28,-3.2+((i*29)%10)/22,setC);
  cyl(0.03,0.04,0.3,MM.wood2,4.85+i*0.42,1.62,-3.2,setC,6)}
 for(let i=0;i<5;i++){const nut=sph(0.16,MM.wood2,4.7+i*0.34,1.12,-2.55,setC);nut.scale.y=1.3}
 for(let i=0;i<3;i++){cyl(0.09,0.13,0.42,MM.cream,6.15,1.2,-3.75+i*0.4,setC,10);
  const cap=mesh(new THREE.ConeGeometry(0.34,0.3,16),i%2?MM.red:MM.orange,6.15,1.52,-3.75+i*0.4,setC)}
 soundRings(setC,2.2,2.7,-3.2);
 board('NOT MONKEY OR OWL',-6.9,4.7,-4.8,0.15,0.9,setC,'A NOCTURNAL LEMUR');board('SEEDS FRUIT FUNGI',7.0,4.7,-4.8,-0.15,0.9,setC,'SNACK SCOOP');
 board('NO WOODPECKERS HERE',0,7.1,-10.6,0,0.98,setC,'IT FILLS THAT JOB')}
// SET D x+120 tunggul bibit perlindungan
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD);branchWithAye(setD,2.2,1.5,-3.8,1.35,-0.35);
 for(const[sx,sz,ss]of[[-5.8,-3.4,1.15],[-3.6,-5.2,0.9],[6.8,-5.6,1.0],[-8.2,-6.4,1.25]]){
  cyl(0.75*ss,0.92*ss,0.85*ss,MM.bark,sx,0.42*ss,sz,setD,18);
  const top=cyl(0.7*ss,0.7*ss,0.1,MM.paleWood,sx,0.88*ss,sz,setD,20);
  for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry((0.2+i*0.18)*ss,0.025,8,24),MM.wood,sx,0.94*ss,sz,setD);ring.rotation.x=Math.PI/2}}
 // bibit dilindungi pagar kecil
 const sap=new THREE.Group();sap.position.set(-4.7,0,-2.6);setD.add(sap);
 cyl(0.06,0.09,1.7,MM.wood2,0,0.85,0,sap,8);
 for(let i=0;i<7;i++){const lf=sph(0.42,[MM.leaf2,MM.fern][i%2],(rnd()-0.5)*1.1,1.7+rnd()*0.7,(rnd()-0.5)*0.7,sap);lf.scale.set(1.2,0.42,0.7)}
 for(let i=0;i<8;i++){const a=i/8*6.28;cyl(0.035,0.045,0.85,MM.wood,Math.cos(a)*1.05,0.42,Math.sin(a)*1.05,sap,6)}
 const rope=mesh(new THREE.TorusGeometry(1.05,0.03,8,36),MM.cream,0,0.78,0,sap);rope.rotation.x=Math.PI/2;
 // perisai perlindungan
 const shield=new THREE.Group();shield.position.set(6.4,0,-3.0);shield.rotation.y=-0.3;setD.add(shield);
 cyl(0.07,0.09,2.3,MM.wood,0,1.15,0,shield,8);
 const sh=sph(0.85,MM.teal,0,2.75,0,shield);sh.scale.set(0.95,1.1,0.28);
 const sh2=sph(0.68,MM.gold,0,2.75,0.14,shield);sh2.scale.set(0.95,1.1,0.24);
 const leafI=sph(0.34,MM.leaf2,0,2.8,0.34,shield);leafI.scale.set(0.6,1.25,0.3);leafI.rotation.z=0.5;
 soundRings(setD,3.6,2.7,-3.4);
 board('FOREST LOSS + HUNTING',-6.8,4.7,-4.8,0.15,0.88,setD,'ENDANGERED');board('PROTECTED BY LAW',7.0,4.7,-4.8,-0.15,0.92,setD,'RESPECT + PROTECT');
 board('SAVE THE NIGHT FOREST',0,7.1,-10.6,0,0.98,setD,'AYE-AYE')}

// panel TAP digenggam Miora (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texTap,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.62);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.34);P.y=1.22;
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
function duo(x1,z1,x2,z2,ry1,ry2){place(miora,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["KNOCKS FOR DINNER?!", 285, 76, "#7ff2a2"], ["TREE OWES MONEY?!", 285, 80, "#ffffff"], ["HOLLOW TUNNELS", 285, 92, "#ffe36b"], ["WAKES AFTER DARK", 285, 80, "#7ff2e2"], ["SAUCER EYES?!", 300, 104, "#ffffff"], ["EARS CATCH ECHOES", 285, 80, "#ffe36b"], ["8 TAPS A SECOND", 285, 80, "#7ff2a2"], ["FINGER LIKE A TWIG?!", 285, 72, "#ffffff"], ["SKINNY MIDDLE FINGER", 285, 72, "#7ff2e2"], ["BEETLE LARVA TUNNEL", 285, 72, "#ffe36b"], ["INSIDE THE WOOD?!", 285, 80, "#ffffff"], ["CHAMBERS UNDER BARK", 285, 72, "#7ff2a2"], ["EVER-GROWING TEETH", 285, 72, "#7ff2e2"], ["LIKE A RODENT?", 285, 92, "#ffe36b"], ["A LEMUR, NOT RODENT", 285, 72, "#ffffff"], ["UNIQUE PRIMATE TEETH", 285, 72, "#7ff2a2"], ["MONKEY OR OWL?", 285, 92, "#ffe36b"], ["NOCTURNAL LEMUR", 285, 80, "#ffffff"], ["TAIL LONGER THAN BODY", 285, 64, "#7ff2e2"], ["FINGER FISHING?", 285, 92, "#ffe36b"], ["HOOKS THE GRUB OUT", 285, 72, "#7ff2a2"], ["PERCUSSIVE FORAGING", 285, 72, "#ffffff"], ["FOUR-STEP DRUM SOLO?", 285, 72, "#ffe36b"], ["NO WOODPECKERS HERE", 285, 72, "#7ff2e2"], ["SEEDS FRUIT FUNGI", 285, 80, "#ffffff"], ["SPOOKY SNACK SCOOP?", 285, 72, "#ffe36b"], ["SCOOPS HIDDEN FOOD", 285, 72, "#7ff2a2"], ["LEAFY NEST BY DAY", 285, 80, "#ffffff"], ["WHY ENDANGERED?", 285, 92, "#ffe36b"], ["FOREST LOSS + HUNTING", 285, 72, "#7ff2a2"], ["SOME LOCAL BELIEFS", 285, 72, "#7ff2e2"], ["UNFAIR FOR A LEMUR", 285, 72, "#ffffff"], ["RESPECT + PROTECT", 285, 80, "#ffe36b"], ["ENDANGERED, PROTECTED", 285, 72, "#7ff2a2"], ["EARS LIKE RADAR", 285, 92, "#7ff2e2"], ["LEMUR THAT KNOCKS", 285, 80, "#ffe36b"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "crane", "whip", "ots", "crane", "hero", "snap", "crane", "whip", "hero", "crane", "dolly", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "crane", "whip", "snap", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(miora,t);idle(theo,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(miora,sp==='miora'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(miora,t);face(miora,'grin');face(theo,'grin')}else{pointAt(miora,V(off+0.4,2.2,-4.5));}
  holdPanel(miora);if(li!==35)holdMagnifier(theo);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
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
const KEYWORDS=new Set(["lemur", "knocks", "trees", "dinner", "madagascar", "hollow", "tunnels", "aye-aye", "listens", "dark", "huge", "ears", "saucer", "eyes", "echoes", "taps", "eight", "second", "finger", "twig", "skinny", "middle", "hunting", "beetle", "larva", "inside", "wood", "larvae", "chambers", "bark", "ever-growing", "teeth", "gnaw", "rodent", "primate", "monkey", "owl", "neither", "nocturnal", "bushy", "tail", "longer", "body", "fishing", "hooks", "grub", "claw", "percussive", "foraging", "tap", "listen", "hook", "woodpeckers", "seeds", "fruit", "nectar", "fungi", "spooky", "scoops", "pulp", "hidden", "leafy", "nest", "endangered", "forest", "loss", "hunting", "danger", "beliefs", "omen", "unfair", "respecting", "protecting", "protected", "law", "radar", "subscribe"]);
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
const CHARMAP={miora,theo};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svmiorard-vault)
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
 if(talking(li,t)){if(sp==='miora'&&miora.root.visible)face(miora,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of animals){b.g.position.y=b.y+Math.abs(Math.sin(t*2.2+b.ph))*0.035;b.g.rotation.z=Math.sin(t*1.6+b.ph)*0.018;if(b.head)b.head.rotation.y=Math.sin(t*1.15+b.ph)*0.3}
 for(const tl of tails)tl.tail.rotation.z=Math.sin(t*1.9+tl.ph)*0.07;
 for(const tp of tappers)tp.hand.rotation.x=Math.sin(t*25+tp.ph)*0.16;
 for(const r of rings){const k=0.75+0.45*((t*0.7+r.ph)%1);r.r.scale.setScalar(k);r.r.material.opacity=0.8*(1-((t*0.7+r.ph)%1));r.r.rotation.y=Math.sin(t+r.ph)*0.2}
 for(const f of ferns)f.g.rotation.z=Math.sin(t*0.9+f.ph)*0.025;

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
