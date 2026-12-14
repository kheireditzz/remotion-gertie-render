// Video 252 Vaquita Only 7-10 Seen — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, vaquita abu cincin mata/bibir gelap sirip dorsal segitiga/Teluk California utara ref foto grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#2e6a7e');
scene.fog=new THREE.Fog('#b8d0cc',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.72;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
post.bloomPass.threshold=0.8;post.bloomPass.strength=0.45;
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,31,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={calm:g=>{lidEyes(g);mFrownS(g)},talk:g=>{ringEyes(g);brows(g,0.05,-150);mOpen(g,72,88,198)},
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
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.7,24),new THREE.MeshBasicMaterial({color:'#0c1412',transparent:true,opacity:0.42,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=252;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1e5a72');gr.addColorStop(0.55,'#7eb8c2');gr.addColorStop(1,'#f6d8a0');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<7;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.6+rnd()*1.8,mat('#ffffff',1),k*1.7-3.4,rnd()*0.7,rnd()*1.2,cl);s.scale.y=0.45;s.castShadow=false}}}
const boards=[],bgAnimals=[];let heroVaqA=null;
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#144a6a';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);boards.push(g);return g}
const flags=[];
function tree(parent,x,z,s=1,y=0){const tr=new THREE.Group();tr.position.set(x,y,z);tr.scale.setScalar(s);parent.add(tr);
 cyl(0.09,0.14,1.5,M.trunk,0,0.75,0,tr,8);
 for(let q=0;q<5;q++){const c1=sph(0.5+rnd()*0.35,q%2?M.green:M.green2,(rnd()-0.5)*1.0,1.8+q*0.34,(rnd()-0.5)*0.8,tr);c1.scale.y=1.12}
 return tr}
function railing(parent,x0,x1,y,z){const len=x1-x0;for(const dy of[0,0.42]){const r=cyl(0.03,0.03,len,M.steel2,(x0+x1)/2,y+dy,z,parent,8);r.rotation.z=Math.PI/2}
 for(let x=x0;x<=x1+0.01;x+=1.1)cyl(0.025,0.025,0.85,M.steel,x,y-0.0,z,parent,6)}











// ===== Video 252 sets ref ref-photos/: vaquita abu countershaded, cincin mata+bercak bibir gelap, sirip dorsal segitiga tinggi, kepala tumpul =====
const texSkin=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7e8a92';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#8e9aa2','#6e7c86','#9aa6ac','#5e6e78'][i%4];g.globalAlpha=0.5;
  g.fillRect(rnd()*w,rnd()*h,10+rnd()*26,3+rnd()*6)}g.globalAlpha=1},2,2);
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#96754e';g.fillRect(0,0,w,h);
 for(let i=0;i<3000;i++){g.fillStyle=['#a8845c','#85643f','#b89468','#755631'][i%4];g.globalAlpha=0.6;
  g.fillRect(rnd()*w,rnd()*h,4+rnd()*9,3+rnd()*7)}g.globalAlpha=1},8,8);
const texSea=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#2e6e7e';g.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){g.fillStyle=['#3e8696','#245a6a','#9fd0d4','#e2f2ec'][i%4];g.globalAlpha=i%4>=2?0.45:0.4;
  g.fillRect(rnd()*w,rnd()*h,i%4>=2?5:22,2)}g.globalAlpha=1},7,7);
const texNet=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(230,238,240,0.9)';g.lineWidth=3;
 for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,h);g.stroke();g.beginPath();g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke()}
 g.strokeStyle='rgba(90,110,120,0.8)';g.lineWidth=1.5;
 for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(w,i*h/8);g.stroke();g.beginPath();g.moveTo(0,i*h/8);g.lineTo(i*w/8,h);g.stroke()}},4,2);
const texTusk=canvasTex(512,384,(g,w,h)=>{g.fillStyle='#eaf4f2';g.fillRect(0,0,w,h);
 g.strokeStyle='#14506a';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
 g.fillStyle='#7e8a92';g.beginPath();g.ellipse(256,215,150,92,0,0,7);g.fill();
 g.fillStyle='#5e6e78';g.beginPath();g.ellipse(256,178,150,58,0,Math.PI,0);g.fill();
 g.fillStyle='#e8ecec';g.beginPath();g.ellipse(256,262,128,48,0,0,7);g.fill();
 g.fillStyle='#4e5e68';g.beginPath();g.moveTo(238,132);g.lineTo(282,82);g.lineTo(322,134);g.closePath();g.fill();
 g.fillStyle='#7e8a92';g.beginPath();g.ellipse(150,215,62,66,0,0,7);g.fill();
 for(const sd of[-1,1]){g.fillStyle='#22262a';g.beginPath();g.ellipse(150+sd*34,198,21,25,0,0,7);g.fill();
  g.fillStyle='#10141a';g.beginPath();g.ellipse(150+sd*34,198,9,11,0,0,7);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(150+sd*30,192,4,0,7);g.fill()}
 g.fillStyle='#22262a';g.beginPath();g.ellipse(150,252,44,24,0,0,7);g.fill();
 g.strokeStyle='#3a444c';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(118,258);g.quadraticCurveTo(150,272,182,258);g.stroke();
 g.fillStyle='#14506a';g.font='48px Anton, sans-serif';g.textAlign='center';g.fillText('DARK EYE RINGS',256,52);
 g.fillStyle='#3a2e26';g.font='38px Anton, sans-serif';g.fillText('SMALLEST PORPOISE',256,356)});
const texHill=canvasTex(512,512,(g,w,h)=>{const bands=['#8d7460','#77604e','#9c8468','#6b5747','#a89172','#7f6a56'];
 for(let i=0;i<12;i++){g.fillStyle=bands[i%6];g.fillRect(0,i*h/12,w,h/12+2)}
 for(let i=0;i<2600;i++){g.fillStyle=bands[i%6];g.globalAlpha=0.45;g.fillRect(rnd()*w,rnd()*h,8+rnd()*30,3+rnd()*7)}g.globalAlpha=1},3,2);
const MM={skin:mat('#ffffff',0.55,0,texSkin),skin2:mat('#6e7c86',0.55),belly:mat('#dfe6e6',0.6),dark:mat('#22262a',0.7),
 black:mat('#10141a',0.35),sand:mat('#ffffff',0.98,0,texSand),sea:mat('#ffffff',0.22,0.05,texSea),
 rock:mat('#8d7a66',0.95),rock2:mat('#6e5c4a',0.95),hill:mat('#ffffff',0.98,0,texHill),hill2:mat('#cbb59a',0.98,0,texHill),
 wood:mat('#5e4026',0.92),wood2:mat('#755231',0.9),white:mat('#f4f0e6',0.6),teal:mat('#14707e',0.6),red:mat('#c83a2e',0.6),
 orange:mat('#e86a10',0.65),yellow:mat('#f2cf2c',0.65),steel:mat('#4a5258',0.4,0.75),gold:mat('#c9a227',0.35,0.7),
 cactus:mat('#2e7a4e',0.9),leaf:mat('#3e7a44',0.95),fish:mat('#aebac0',0.45,0.25),fish2:mat('#7e929c',0.5,0.2),
 net:new THREE.MeshStandardMaterial({map:texNet,transparent:true,opacity:0.85,roughness:0.8,side:THREE.DoubleSide,alphaTest:0.05}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 mist:new THREE.MeshStandardMaterial({color:'#eaf4f2',transparent:true,opacity:0.07,roughness:1,emissive:'#aebec2',emissiveIntensity:0.3}),
 lantern:new THREE.MeshStandardMaterial({color:'#ffd98a',roughness:0.4,emissive:'#ff9a20',emissiveIntensity:1.2})};
const bobLeaves=[],beetles=[],ripples=[],heatBalls=[];
// vaquita muncul di permukaan: badan robust abu, perut pucat, kepala tumpul cincin mata+bercak bibir gelap, dorsal segitiga tinggi, flipper, fluke
function vaquita(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.52,MM.skin,0,0.3,0,g);body.scale.set(0.72,0.68,1.55);
 const back=sph(0.5,MM.skin2,0,0.44,-0.08,g);back.scale.set(0.66,0.5,1.45);
 const belly=sph(0.44,MM.belly,0,0.15,0.05,g);belly.scale.set(0.62,0.5,1.35);belly.castShadow=false;
 const head=sph(0.3,MM.skin,0,0.4,0.78,g);head.scale.set(0.92,0.88,0.95);
 const forehead=sph(0.22,MM.skin2,0,0.53,0.8,g);forehead.scale.set(0.88,0.6,0.85);forehead.castShadow=false;
 const chin=sph(0.17,MM.belly,0,0.25,0.9,g);chin.scale.set(0.92,0.68,0.8);chin.castShadow=false;
 for(const sd of[-1,1]){
  const ring=mesh(new THREE.TorusGeometry(0.062,0.024,10,24),MM.dark,sd*0.155,0.48,1.02,g);
  ring.rotation.y=sd*0.38;ring.castShadow=false;
  const eye=sph(0.032,MM.black,sd*0.17,0.48,1.05,g);eye.castShadow=false;
  const glint=sph(0.011,MM.white,sd*0.182,0.51,1.08,g);glint.castShadow=false;
  const lip=sph(0.07,MM.dark,sd*0.07,0.3,1.05,g);lip.scale.set(1.05,0.68,0.45);lip.castShadow=false;
  const flip=sph(0.15,MM.skin2,sd*0.38,0.18,0.38,g);flip.scale.set(1.35,0.26,0.72);flip.rotation.z=sd*-0.38;flip.rotation.y=sd*0.3;
  const fluke=sph(0.19,MM.skin2,sd*0.2,0.27,-1.05,g);fluke.scale.set(1.5,0.24,0.58);fluke.rotation.y=sd*-0.45}
 const mouth=mesh(new THREE.TorusGeometry(0.058,0.011,8,20,Math.PI*0.8),MM.black,0,0.32,1.08,g);
 mouth.rotation.z=Math.PI*1.1;mouth.castShadow=false;
 const dShape=new THREE.Shape();dShape.moveTo(-0.26,0);dShape.quadraticCurveTo(-0.04,0.38,0.08,0.46);
 dShape.quadraticCurveTo(0.17,0.22,0.26,0);dShape.closePath();
 const dorsal=mesh(new THREE.ExtrudeGeometry(dShape,{depth:0.05,bevelEnabled:true,bevelThickness:0.018,bevelSize:0.018,bevelSegments:1}),MM.skin2,-0.03,0.62,-0.18,g);
 dorsal.rotation.y=Math.PI/2;
 const ped=cyl(0.085,0.13,0.46,MM.skin,0,0.31,-0.82,g,12);ped.rotation.x=Math.PI/2.15;
 const blow=sph(0.04,MM.dark,0,0.66,0.7,g);blow.scale.set(1,0.4,1.4);blow.castShadow=false;
 bobLeaves.push({g,y,ph:rnd()*6.28});return g}
function totoaba(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.42,MM.fish,0,0.3,0,g);body.scale.set(0.62,0.85,1.7);
 const head=sph(0.3,MM.fish2,0,0.32,0.62,g);head.scale.set(0.78,0.85,0.9);
 for(const sd of[-1,1]){const eye=sph(0.04,MM.black,sd*0.17,0.4,0.78,g);eye.castShadow=false;
  const fin=sph(0.17,MM.fish2,sd*0.34,0.2,0.3,g);fin.scale.set(1.3,0.3,0.7);fin.rotation.z=sd*-0.5}
 const dorsal=box(0.05,0.3,0.85,MM.fish2,0,0.68,-0.1,g);dorsal.rotation.x=0.12;
 const tail=sph(0.3,MM.fish2,0,0.32,-0.85,g);tail.scale.set(0.18,1.05,0.85);
 for(let i=0;i<6;i++){const stripe=box(0.56,0.05,0.07,MM.fish2,0,0.34,0.45-i*0.2,g);stripe.castShadow=false}
 bobLeaves.push({g,y,ph:rnd()*6.28});return g}
function panga(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const hull=box(1.5,0.55,4.4,MM.white,0,0.42,0,g);
 const bow=sph(0.72,MM.white,0,0.42,2.55,g);bow.scale.set(1.02,0.42,1.15);
 box(1.58,0.14,4.5,MM.teal,0,0.74,0,g);box(1.3,0.1,4.1,MM.wood2,0,0.78,0,g);
 for(const bz of[-1.4,-0.2,1.1])box(1.25,0.12,0.42,MM.wood,0,0.92,bz,g);
 box(0.5,0.75,0.32,MM.dark,0,0.85,-2.35,g);cyl(0.07,0.09,0.7,MM.steel,0,0.4,-2.5,g,10);
 const buoy=sph(0.18,MM.orange,0.5,0.95,1.7,g);const buoy2=sph(0.15,MM.red,-0.48,0.95,-1.8,g);
 return g}
function cactus(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.16,0.2,2.4,MM.cactus,0,1.2,0,g,10);
 for(const sd of[-1,1]){const armH=cyl(0.09,0.1,0.7,MM.cactus,sd*0.42,1.35,0,g,8);armH.rotation.z=Math.PI/2;
  cyl(0.09,0.1,0.95,MM.cactus,sd*0.72,1.75,0,g,8)}
 return g}
function shore(parent){box(46,0.3,15,MM.sand,0,-0.16,3.2,parent);
 const sea=box(46,0.18,20,MM.sea,0,-0.22,-12.5,parent);sea.castShadow=false;
 for(let i=0;i<8;i++){const foam=box(3.2+rnd()*3,0.05,0.32,MM.white,-14+i*4+(rnd()-0.5)*2,0.02,-2.9-(i%3)*0.55,parent);foam.castShadow=false}
 for(let i=0;i<7;i++){const px=-24+i*8+(rnd()-0.5)*3;
  const ridge=sph(1,i%2?MM.hill:MM.hill2,px,-0.55,-26-(i%2)*4.5,parent);
  ridge.scale.set(6.8+rnd()*3.2,2.5+rnd()*1.5,2.8);ridge.rotation.y=rnd()*0.7;ridge.castShadow=false;ridge.receiveShadow=false;
  const shoulder=sph(1,i%2?MM.hill2:MM.hill,px+2.6,-0.7,-20.5-(i%3)*2,parent);
  shoulder.scale.set(4.6+rnd()*2,1.55+rnd()*0.8,2.1);shoulder.rotation.y=rnd()*0.7;shoulder.castShadow=false;shoulder.receiveShadow=false}
 for(let i=0;i<12;i++){let rx=-13+i*2.35+(rnd()-0.5)*1.2;if(Math.abs(rx)<3.4)rx+=rx<0?-3.6:3.6;
  const rk=mesh(new THREE.DodecahedronGeometry(0.3+rnd()*0.38,0),i%2?MM.rock:MM.rock2,rx,0.1,-2.55-(i%3)*0.5,parent);
  rk.scale.y=0.55;rk.rotation.set(rnd()*0.6,rnd()*3,rnd()*0.4)}
 for(let i=0;i<22;i++){let sx=-14+rnd()*28,sz=2.6-rnd()*4.6;if(Math.abs(sx)<4.2&&sz>-2.6)sx=sx<0?-5-rnd()*3:5+rnd()*3;
  if(i%4===0)cactus(parent,sx,sz+2.2,0.7+rnd()*0.7);
  else if(i%4===1){const r=sph(0.22+rnd()*0.45,i%2?MM.rock:MM.rock2,sx,0.14,sz,parent);r.scale.y=0.62;r.rotation.y=rnd()*3}
  else if(i%4===2){for(let k=0;k<5;k++){const bl=mesh(new THREE.ConeGeometry(0.05,0.55,5),MM.leaf,sx+(rnd()-0.5)*0.5,0.24,sz+(rnd()-0.5)*0.5,parent);bl.rotation.z=(rnd()-0.5)*0.7}}
  else{const sh2=sph(0.34+rnd()*0.3,MM.leaf,sx,0.28,sz,parent);sh2.scale.y=0.62}}
 for(let i=0;i<5;i++){const hb=sph(0.4+rnd()*0.4,MM.mist,-9+rnd()*18,2.2+rnd()*1.8,-9-rnd()*4,parent);hb.castShadow=false;heatBalls.push({hb,x:hb.position.x,y:hb.position.y,ph:rnd()*6.28})}
 for(let r=0;r<4;r++){const ring=mesh(new THREE.TorusGeometry(0.5+r*0.4,0.03,8,36),
  new THREE.MeshBasicMaterial({color:'#eafaf2',transparent:true,opacity:0.4,depthWrite:false}),-0.72+(r%2)*3.6,0.06,-2.95-(r>1?2.7:0),parent);
  ring.rotation.x=Math.PI/2;ring.castShadow=false;ripples.push({rip:ring,ph:r*0.9})}}
function dock(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<7;i++)box(0.62,0.14,3.6,i%2?MM.wood:MM.wood2,-1.9+i*0.64,0.32,0,g);
 for(const px of[-1.9,0,1.9])for(const pz of[-1.5,1.5])cyl(0.09,0.1,0.75,MM.wood,px,0.05,pz,g,8);
 return g}
function netPanel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(const px of[-1.7,1.7])cyl(0.06,0.07,2.9,MM.wood,px,1.45,0,g,8);
 const top=cyl(0.04,0.04,3.6,MM.wood2,0,2.82,0,g,8);top.rotation.z=Math.PI/2;
 const net=mesh(new THREE.PlaneGeometry(3.3,2.2),MM.net,0,1.62,0,g);net.castShadow=false;
 for(let i=0;i<6;i++)sph(0.11,i%2?MM.orange:MM.white,-1.45+i*0.58,2.72,0.05,g);
 for(let i=0;i<6;i++){const w=cyl(0.05,0.05,0.18,MM.steel,-1.45+i*0.58,0.48,0.05,g,8)}
 const cut=sph(0.13,MM.red,1.55,0.62,0.12,g);cut.castShadow=false;return g}
function house(parent,x,z,ry=0,col=MM.white){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.4,2.2,2.6,col,0,1.1,0,g);
 for(const sd of[-1,1]){const roof=box(3.7,0.14,1.75,MM.red,0,2.62,sd*0.68,g);roof.rotation.x=sd*-0.62}
 box(0.8,1.5,0.09,MM.wood,0.6,0.78,1.34,g);
 for(const wx of[-1,1.15])box(0.7,0.7,0.09,MM.lantern,wx,1.45,1.34,g);
 return g}
function binoculars(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<3;i++){const leg=cyl(0.035,0.045,1.7,MM.steel,Math.cos(i*2.1)*0.42,0.8,Math.sin(i*2.1)*0.42,g,8);
  leg.rotation.z=Math.cos(i*2.1)*0.42;leg.rotation.x=-Math.sin(i*2.1)*0.42}
 box(0.85,0.34,0.55,MM.dark,0,1.78,0,g);
 for(const sd of[-1,1]){const tube=cyl(0.13,0.16,0.72,MM.black,sd*0.2,1.82,0.18,g,14);tube.rotation.x=Math.PI/2;
  const lens=cyl(0.12,0.12,0.05,MM.glass,sd*0.2,1.82,0.55,g,14);lens.rotation.x=Math.PI/2;lens.castShadow=false}
 return g}
function crate(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(1.05,0.62,0.75,MM.teal,0,0.31,0,g);box(1.12,0.1,0.82,MM.wood2,0,0.66,0,g);
 for(let i=0;i<5;i++){const sh3=sph(0.09,MM.orange,-0.35+i*0.18,0.76,(rnd()-0.5)*0.4,g);sh3.scale.set(1.4,0.6,0.8)}
 return g}
// SET A x0 pantai Teluk utara + vaquita hero muncul + panga
const setA=new THREE.Group();scene.add(setA);
{shore(setA);dock(setA,0,-1.4,0);panga(setA,6.4,-5.4,0.5);panga(setA,-8.6,-7.6,-0.4);
 heroVaqA=vaquita(setA,-0.82,0.18,-2.5,1.36,0.32);bgAnimals.push(vaquita(setA,2.9,-0.08,-5.8,1.05,-0.4));
 board('DARK EYE RINGS!',-2.65,2.45,-5,0.14,0.72,setA,'VAQUITA');board('NORTHERN GULF',2.65,2.45,-5,-0.14,0.72,setA,'CALIFORNIA, MEXICO');
 board('SMALLEST PORPOISE',0,4.25,-11,0,0.95,setA,'ONLY HERE')}
// SET B x40 jaring insang ilegal diangkat/dipotong + totoaba (tanpa jeratan grafis)
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{shore(setB);dock(setB,0,-1.4,0);netPanel(setB,-3.4,-3.4,0.35);netPanel(setB,4.8,-4.6,-0.3);
 bgAnimals.push(totoaba(setB,2.75,-0.08,-4.6,1.25,-0.45));vaquita(setB,-0.3,0.1,-3.1,1.24,0.36);
 for(let i=0;i<5;i++)sph(0.16,i%2?MM.orange:MM.white,-5+i*2.4,0.1,-3.1-(i%2)*0.7,setB);
 board('ILLEGAL GILLNETS',-2.65,2.45,-5,0.14,0.72,setB,'SET FOR TOTOABA');board('NOBODY HUNTS VAQUITA',2.65,2.45,-5,-0.14,0.72,setB,'BYCATCH KILLS');
 board('SURFACE TO BREATHE',0,4.25,-11,0,0.95,setB,'ENTANGLED = DROWNS')}
// SET C x80 survei: binokular, hydrophone, vaquita+anak, angka hati-hati
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{shore(setC);dock(setC,0,-1.4,0);binoculars(setC,3.1,-1.8,-0.4);binoculars(setC,-4.6,-2.4,0.35);
 panga(setC,7.2,-6.2,0.45);
 vaquita(setC,-0.32,0.1,-3.05,1.26,0.36);vaquita(setC,0.62,-0.09,-3.95,0.78,0.42);bgAnimals.push(vaquita(setC,2.95,-0.08,-6.0,1.0,-0.42));
 const cable=cyl(0.03,0.03,3.4,MM.dark,1.8,0.7,-3.4,setC,8);cable.rotation.x=0.9;cable.rotation.z=0.35;
 cyl(0.14,0.14,0.55,MM.yellow,2.5,0.12,-4.7,setC,12);
 board('SEPT 2025 SURVEY',-2.65,2.45,-5,0.14,0.72,setC,'LIKELY 7-10 SEEN');board('NOT AN EXACT COUNT',2.65,2.45,-5,-0.14,0.72,setC,'PART OF RANGE');
 board('AT LEAST ONE CALF',0,4.25,-11,0,0.95,setC,'HOPE, NOT PROOF')}
// SET D x120 desa nelayan lokal + alat aman + larangan/zona lindung
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{shore(setD);dock(setD,0,-1.4,0);house(setD,-7.4,-1.5,0.3,MM.white);house(setD,7.6,-2.2,-0.3,MM.yellow);house(setD,-4.2,3.4,0.15,MM.teal);
 crate(setD,-3.2,-2.2,0.3);crate(setD,3.6,-2.4,-0.25);crate(setD,5.2,-1.2,0.5);
 netPanel(setD,5.9,-5.2,-0.35);panga(setD,-6.8,-6,0.4);
 vaquita(setD,0.32,0.1,-3.1,1.24,-0.36);vaquita(setD,-0.62,-0.09,-4.0,0.8,-0.4);
 board('SUPPORT LOCAL FISHERS',-2.65,2.45,-5,0.14,0.72,setD,'SAFE LEGAL GEAR');board('STOP TRAFFICKING',2.65,2.45,-5,-0.14,0.72,setD,'NOT EVERY FAMILY');
 board('CRITICALLY ENDANGERED',0,4.25,-11,0,0.95,setD,'RECOVER WITHOUT NETS')}

// panel bulu digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texTusk,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c,side=1,dist=0.4,sc=0.38){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,dist*side);P.y=0.98;
 panel.scale.setScalar(sc);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05*side);
 arm(c,side>0?'Left':'Right',P.clone().addScaledVector(sd,-0.52*sc*side).addScaledVector(f,0.1).add(V(0,-0.58*sc,0)),dirW(c,side,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c,side=-1){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,0.62*side);P.y=1.06;
 magnifier.scale.setScalar(0.54);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15*side);
 arm(c,side>0?'Left':'Right',P.clone().addScaledVector(f,0.09).add(V(0,-0.28,0)),dirW(c,side,-0.3,0.4))}
// tongkat penunjuk peneliti ketiga
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.wood,0,0,0,stick,10);sph(0.075,MM.wood2,0,1.28,0,stick);cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.55);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().add(V(0,0.02,0)),dirW(c,1,-0.4,0.3))}

let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camCrane(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camWide(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.004;look(vl(pa,pb,u),vl(ta,tb,u),lerp(46,43,u))}
function camOTS(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,camU(t,li)),vl(ta,tb,camU(t,li)),lerp(52,40,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w*0.9+0.1*camU(t,li));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;panel.visible=false;magnifier.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["DARK EYE RINGS?!", 285, 72, "#ffe36b"], ["THAT SMALL?!", 285, 82, "#ffffff"], ["SMALLEST PORPOISE", 285, 68, "#7ff2e2"], ["NORTHERN GULF ONLY", 285, 64, "#ffe36b"], ["HUNTED?", 285, 86, "#ffffff"], ["NOBODY HUNTS THEM", 285, 66, "#7ff2e2"], ["ILLEGAL GILLNETS", 285, 68, "#ffe36b"], ["NET FOR TOTOABA?", 285, 66, "#ffffff"], ["SURFACE + BREATHE", 285, 66, "#7ff2e2"], ["ONLY 1.5 METRES", 285, 68, "#ffe36b"], ["DARK LIPS?", 285, 80, "#ffffff"], ["EYE RINGS + LIP PATCH", 285, 58, "#7ff2e2"], ["TRIANGULAR DORSAL FIN", 285, 56, "#ffe36b"], ["ALMOST NEVER SEEN?", 285, 60, "#ffffff"], ["SHY + RARE", 285, 80, "#7ff2e2"], ["SHALLOW MURKY HOME", 285, 62, "#ffe36b"], ["IN 1997?", 285, 82, "#ffffff"], ["ABOUT 567 THEN", 285, 72, "#7ff2e2"], ["HEARTBREAKINGLY FEW", 285, 60, "#ffe36b"], ["EXACT NUMBER?", 285, 74, "#ffffff"], ["NO EXACT COUNT", 285, 70, "#7ff2e2"], ["SEPT 2025: 7-10 SEEN", 285, 58, "#ffe36b"], ["SEEN, NOT ALL ALIVE?", 285, 58, "#ffffff"], ["PART OF THEIR RANGE", 285, 62, "#7ff2e2"], ["AT LEAST ONE CALF", 285, 64, "#ffe36b"], ["RECOVERING ALREADY?", 285, 60, "#ffffff"], ["HOPE, NOT PROOF", 285, 70, "#7ff2e2"], ["BANS + PROTECTED ZONES", 285, 54, "#ffe36b"], ["WHY NETS STILL?", 285, 72, "#ffffff"], ["ORGANIZED TRAFFICKING", 285, 58, "#7ff2e2"], ["LOCAL FISHERS MATTER", 300, 60, "#ffe36b"], ["BLAME EVERY FAMILY? NO", 300, 54, "#ffffff"], ["VAQUITA-SAFE FISHING", 300, 58, "#7ff2e2"], ["CRITICALLY ENDANGERED", 300, 56, "#ffe36b"], ["REMOVE THE NETS", 300, 70, "#ffffff"], ["", 300, 60, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 120, 0]
const TYPES=["hero", "whip", "snap", "crane", "hero", "dolly", "hero", "snap", "ots", "crane", "hero", "snap", "dolly", "ots", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "hero", "hero", "snap", "whip", "dolly", "crane", "hero", "crane"]
// ===== ANTI-MONOTON VARIASI (Kondo 14 Des 2026 03:41 WIB) — SHOT-PLAN-TEMPLATE.md =====
// Lokasi: anchor OFFS + excursion insert sub-lokasi lain tiap shot ke-3 (set sama <=2 berurutan, 4 sub-lokasi tersebar).
// Staging 6 berputar + mirror, aksi fisik 8 berputar (walk/run/sneak/agree/headShake/sad + point/wave/hold), insert hewan/benda, kamera TYPES tanpa label sama berurutan + mirror x.
const STAGE=[[-0.62,0.45,0.62,0.05,0.14,-0.16],[0.62,0.4,-0.62,0.0,-0.15,0.16],[-0.68,0.15,0.58,-0.3,0.22,-0.2],[-0.55,0.65,0.66,0.15,0.1,-0.12],[-0.66,-0.2,0.56,0.45,0.18,-0.1],[-0.52,0.1,0.64,0.32,0.12,-0.18]];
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
  if(ak===3)x1+=(1-eu)*-0.5*mx;
  if(ak===4)x2+=(1-eio(Math.min(1,u*1.8)))*0.55*mx;
  if(ak===5)z1-=eu*0.55;
  if(li===0){x1=off+0.16;z1=0.55;x2=off+1.3;z2=-0.2}
  if(heroVaqA){heroVaqA.position.x=li===0?-0.82:-0.3;heroVaqA.position.z=li===0?-2.5:-3.15}
  duo(x1,z1,x2,z2,li===0?0.1:mx*s[4],li===0?-0.18:mx*s[5]);if(li===0)theo.root.visible=false;
  idle(mara,t);idle(theo,t);
  if(ak===3)SR.clipAt(mara,'walk',t*1.5);
  if(ak===4&&u<0.55)SR.clipAt(theo,'run',t*1.8);
  if(ak===5)SR.clipAt(mara,'sneak_pose',0.4+eu*0.8);
  if(ak===2){SR.clipAt(theo,'headShake',t);SR.clipAt(mara,'agree',t)}
  if(ak===7){SR.clipAt(mara,'agree',t);SR.clipAt(theo,'sad_pose',0.5)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}
  else if(ak===1){wave(mara,t);pointAt(theo,V(off-mx*0.4,2.2,-4.5))}
  else if(ak===6){pointAt(mara,V(off+mx*0.4,2.4,-4.5));pointAt(theo,V(off-mx*1.2,1.6,-4.2),'Left')}
  else if(ak===0||ak===5)pointAt(mara,V(off-mx*2.6,1.3,-4.2));
  else pointAt(mara,V(off+mx*0.4,2.2,-4.5));
  if(ak!==1&&li!==35)holdPanel(mara,li===0?1:(x1<off?1:-1),li===0?0.34:0.4,li===0?0.34:0.38);
  if(li!==35&&li!==0&&ak!==6)holdMagnifier(theo,x2<off?1:-1);
  const duoShot=sp==='narr'||type==='crane'||type==='whip'||excursion||li===35;
  if(!duoShot){if(sp==='mara'){theo.root.visible=false;magnifier.visible=false}else if(sp==='theo'){mara.root.visible=false;panel.visible=false}}
  boards.forEach(b=>b.visible=type==='crane');bgAnimals.forEach(b=>b.visible=type==='crane');
  if(li===35){place(guide,off+1.95,-0.15,-0.22);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  else if(type==='crane'||sp==='narr'){place(guide,off+(li%8<4?-1.12:1.12),-0.95,li%8<4?0.22:-0.22);idle(guide,t);face(guide,'calm');holdStick(guide)}
  if(li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-1.56+i*0.78,-1.0-(i%2)*0.4,0.1);idle(c,t);face(c,'grin');wave(c,t+i*0.22)})}
  const spX=sp==='mara'?x1:sp==='theo'?x2:off,spZ=sp==='mara'?z1:sp==='theo'?z2:0.2;
  const otX=sp==='mara'?x2:x1;
  const axX=off+(spX-off)*0.38;
  if(li===0)camHero(t,li,V(off+0.1,1.0,4.62),V(off+0.16,1.1,4.2),V(off-0.02,1.0,-0.4),V(off+0.02,1.04,-0.5));
  else if(type==='crane'&&li===35)camCrane(t,li,V(off,3.6,8.8),V(off,2.7,7.6),V(off,1.05,-0.6),V(off,1.05,-0.7));
  else if(type==='crane')camCrane(t,li,V(off+mx*1.0,4.6,9.2),V(off+mx*0.45,3.0,7.4),V(off,1.12,-2.0),V(off+mx*0.1,1.08,-2.2));
  else if(sp==='narr')camWide(t,li,V(off-mx*0.7,type==='dolly'?1.35:1.7,7.35),V(off-mx*0.45,type==='dolly'?1.45:1.55,6.9),V(off,1.05,-0.6),V(off,1.05,-0.7));
  else if(excursion)camSnap(t,li,V(axX-mx*0.85,1.58,6.35),V(axX-mx*0.6,1.46,5.85),V(axX+mx*0.12,1.02,-1.0),V(axX+mx*0.1,1.04,-1.15));
  else if(type==='hero')camHero(t,li,V(spX-mx*0.5,0.86,5.55),V(spX-mx*0.34,0.98,5.05),V(spX,1.02,-0.3),V(spX,1.05,-0.4));
  else if(type==='ots')camOTS(t,li,V(spX+mx*1.55,1.55,4.35),V(spX+mx*1.32,1.5,4.05),V(spX-mx*0.12,1.04,-0.4),V(spX-mx*0.14,1.06,-0.5));
  else if(type==='snap')camSnap(t,li,V(spX+mx*0.95,1.95,5.9),V(spX+mx*0.65,1.75,5.15),V(spX,1.02,-0.4),V(spX,1.05,-0.5));
  else if(type==='whip')camWhip(t,li,V(otX*0.65+spX*0.35-mx*0.2,1.4,5.95),V(spX*0.65+otX*0.35+mx*0.15,1.34,5.75),V(otX*0.65+spX*0.35,1.05,-0.35),V(spX*0.65+otX*0.35,1.05,-0.4));
  else camDollyZoom(t,li,V(spX+mx*1.35,1.25,4.35),V(spX+mx*1.85,1.45,5.45),V(spX,1.04,-0.35),V(spX,1.06,-0.45));
  shadowR=type==='crane'?16:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
window.__variasi=VARIASI;
for(let i=1;i<VARIASI.length;i++){const a=VARIASI[i-1],b=VARIASI[i];const sama=(a.lokasi===b.lokasi)+(a.sudut===b.sudut)+(a.aksi===b.aksi)+(a.fokus===b.fokus);if(sama>1)console.warn('ANTI-MONOTON baris mirip',i,i+1,sama)}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["tiny", "porpoise", "dark", "rings", "eyes", "smallest", "vaquitas", "alive", "northern", "gulf", "california", "hunting", "nobody", "hunts", "food", "trade", "illegal", "gillnets", "totoaba", "trap", "net", "fish", "surface", "breathe", "drown", "entangled", "metres", "lips", "natural", "markings", "eye", "lip", "patches", "identify", "triangular", "dorsal", "fin", "calm", "water", "never", "shy", "rare", "avoid", "boats", "shallow", "murky", "home", "ninety-seven", "surveys", "estimated", "five", "hundred", "sixty-seven", "twenty", "twenty-five", "sightings", "exact", "count", "honesty", "september", "seven", "ten", "seen", "survey", "range", "calf", "observed", "babies", "recovering", "hope", "proof", "bans", "protected", "zones", "mexico", "nets", "organized", "trafficking", "local", "fishers", "safe", "legal", "livelihoods", "blame", "family", "support", "vaquita-safe", "fishing", "critically", "endangered", "recover", "without", "remove", "swim", "subscribe", "share", "protect", "vaquita"]);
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
 c.root.updateMatrixWorld(true);const head=headC(c);
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],dist:+camera.position.distanceTo(head).toFixed(2),
  facingDot:+dirW(c,0,0,1).dot(toCam).toFixed(2),reframed:false}}
window.__auditAt=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);dialogueFrame(t);return{shot:i,cam:window.__cam,speaker:window.__speaker}};
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);dialogueFrame(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of bobLeaves)b.g.position.y=b.y+Math.sin(t*1.25+b.ph)*0.045;
 for(const b of beetles){b.g.position.x=b.x+Math.sin(t*1.7+b.ph)*0.34;b.g.position.y=b.y+Math.sin(t*6.5+b.ph)*0.09;b.g.position.z=b.z+Math.cos(t*1.35+b.ph)*0.22;b.g.rotation.y=Math.sin(t*1.7+b.ph)*0.65;b.g.rotation.z=Math.sin(t*6.5+b.ph)*0.08}
 for(const r of ripples){const k=1+0.05*Math.sin(t*1.6+r.ph);r.rip.scale.set(k,k,1);r.rip.material.opacity=0.26+0.14*Math.sin(t*1.6+r.ph)}
 for(const h of heatBalls){const u=((t*0.22+h.ph)%1);h.hb.position.y=h.y+u*1.5;h.hb.position.x=h.x+Math.sin(t*2.4+h.ph)*0.16;const sc=0.75+u*0.9;h.hb.scale.set(sc,sc*1.25,sc);h.hb.material.opacity=0.08}

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
