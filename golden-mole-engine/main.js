// Video 267 Golden Mole — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#7fb6d9');
scene.fog=new THREE.Fog('#e8c9a0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.58;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#14665a',jacket2:'#0d4a40',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#2a4a3a'});
const finn=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c4268',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#f2a03a'],hat:'cap',hatCol:'#c83a10'});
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
let seed=267;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a7ca8');gr.addColorStop(0.55,'#9fc4d4');gr.addColorStop(1,'#ecd9a8');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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












































// ===== Video 267 sets ref ref-photos/: mole domed pucat emas kilau perak, kepala turun ke pasir
// oranye-merah, ridge wake; gumuk Namib, rumput gumuk, interdune =====
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c47a3e';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.strokeStyle=['#d89454','#a85f2c','#e8aa66','#96501f','#f0bc7e'][i%5];g.globalAlpha=0.5;g.lineWidth=3;
  const y=rnd()*h;g.beginPath();g.moveTo(-20,y);g.bezierCurveTo(w*0.3,y-14+rnd()*28,w*0.7,y+14-rnd()*28,w+20,y-8+rnd()*16);g.stroke()}
 for(let i=0;i<5000;i++){g.fillStyle=['#e8aa66','#8a4a1e','#f4cc92'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,2,2)}g.globalAlpha=1},7,7);
const texFurG=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b98d4e';g.fillRect(0,0,w,h);
 for(let i=0;i<8000;i++){g.strokeStyle=['#c9a86a','#8a6a3c','#d8bc82','#e8d4a2','#6e5228','#e2e8dc'][i%6];g.globalAlpha=0.7;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*8,y+10+rnd()*18);g.stroke()}g.globalAlpha=1},4,4);
const texSoilG=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a86a38';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=56){g.fillStyle=['#ba7c44','#96602e','#c98c50','#7d4e24'][(y/56)%4];g.globalAlpha=0.6;g.fillRect(0,y,w,28)}
 for(let i=0;i<1300;i++){g.fillStyle=['#5e3a1a','#d8a868','#7d4e24'][i%3];g.globalAlpha=0.6;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*12,2+rnd()*5,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2e2c4';g.fillRect(0,0,w,h);g.strokeStyle='#5e3a1a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // sand + ridge wake
 g.fillStyle='#c47a3e';g.fillRect(0,430,w,210);
 g.strokeStyle='#96501f';g.lineWidth=7;
 for(let i=0;i<4;i++){g.beginPath();g.moveTo(20,470+i*38);g.bezierCurveTo(170,440+i*38,340,500+i*38,500,465+i*38);g.stroke()}
 g.fillStyle='#a85f2c';g.beginPath();g.ellipse(330,445,190,42,0,Math.PI,0);g.fill();
 // mole profile: domed body, head down left, NO eyes/ears/tail
 const grad=g.createLinearGradient(90,240,430,470);grad.addColorStop(0,'#e8d4a2');grad.addColorStop(0.55,'#c9a86a');grad.addColorStop(1,'#96754e');
 g.fillStyle=grad;g.strokeStyle='#5e4526';g.lineWidth=7;
 g.beginPath();g.moveTo(105,430);g.quadraticCurveTo(95,300,230,262);g.quadraticCurveTo(400,225,448,350);g.quadraticCurveTo(462,432,390,452);g.lineTo(150,452);g.quadraticCurveTo(108,450,105,430);g.fill();g.stroke();
 g.strokeStyle='rgba(242,230,196,0.85)';g.lineWidth=6;
 for(let i=0;i<14;i++){g.beginPath();g.moveTo(150+i*21,300+((i*37)%4)*16);g.lineTo(142+i*21,420);g.stroke()}
 // leathery nose pad at sand
 g.fillStyle='#8a6a52';g.strokeStyle='#5e4526';g.lineWidth=5;
 g.beginPath();g.ellipse(112,438,34,22,0.5,0,7);g.fill();g.stroke();
 // foreclaw paddle
 g.fillStyle='#d8bc82';g.beginPath();g.ellipse(205,462,46,26,0.3,0,7);g.fill();g.stroke();
 g.strokeStyle='#f2e6c4';g.lineWidth=9;g.lineCap='round';
 for(let i=0;i<4;i++){g.beginPath();g.moveTo(168+i*24,478);g.lineTo(156+i*24,512);g.stroke()}
 g.textAlign='center';g.font='74px Anton, sans-serif';g.fillStyle='#14161a';g.fillText('GOLDEN MOLE',w/2,h*0.16);
 g.font='62px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('SWIMS SAND?!',w/2,h*0.255);});
const MM={fur:new THREE.MeshStandardMaterial({map:texFurG,roughness:0.62,metalness:0.28,emissive:'#6a521e',emissiveIntensity:0.35}),
 furD:mat('#96754e',0.9),nose:mat('#8a6a52',0.55),claw:mat('#f2e6c4',0.35),paw:mat('#c9a86a',0.8),
 black:mat('#14161a',0.9),white:mat('#ffffff',0.85),cream:mat('#f2e2c4',0.9),red:mat('#e83a3a',0.6),
 sand:mat('#ffffff',1,0,texSand),sandD:mat('#a85f2c',1),sandL:mat('#e0a05e',1),
 soil:new THREE.MeshStandardMaterial({map:texSoilG,roughness:0.98,emissive:'#4a2c10',emissiveIntensity:1.1}),soilD:mat('#5e3a1a',0.98),
 bark:mat('#4e3a28',0.95),dry:mat('#b8a05e',0.98),dry2:mat('#cdb46e',0.98),shrub:mat('#7a7a44',0.98),shrub2:mat('#5e6e38',0.98),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),rock:mat('#8a7a68',0.95),rockD:mat('#6e5c4a',0.95),
 dune:mat('#c47a3e',1),dune2:mat('#d89454',1),duneD:mat('#a85f2c',1),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),
 termite:mat('#e8dcc0',0.6),termiteD:mat('#c9a86a',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
function gmole(parent,x,z,s=1,ry=0,mode='swim',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // sand ridge wake behind/under (ref: raised ridge, collapsed sand)
 const ridge=sph(0.85,MM.sandD,0,0.02,-0.9,g);ridge.scale.set(0.85,0.28,1.7);ridge.castShadow=false;
 const ridge2=sph(0.7,MM.sandL,0.25,0.04,-1.7,g);ridge2.scale.set(0.7,0.22,1.3);ridge2.castShadow=false;
 // domed fusiform body, head +z down into sand; NO eyes, NO ears, NO tail
 const body=sph(0.62,MM.fur,0,0.46,-0.18,g);body.scale.set(0.74,0.72,1.32);
 const rump=sph(0.54,MM.fur,0,0.48,-0.82,g);rump.scale.set(0.86,0.8,0.9);
 const sheen=sph(0.42,MM.cream,0.16,0.68,-0.35,g);sheen.scale.set(0.42,0.18,0.95);sheen.castShadow=false;
 const headG=new THREE.Group();headG.position.set(0,0.42,0.72);headG.rotation.x=0.38;g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.42,MM.fur,0,0,0,headG);head.scale.set(0.78,0.7,1.1);
 const wedge=sph(0.3,MM.fur,0,-0.1,0.42,headG);wedge.scale.set(0.72,0.55,1.0);
 // leathery nose pad, smooth fur where eyes would be (sealed)
 const pad=sph(0.21,MM.nose,0,-0.18,0.74,headG);pad.scale.set(1.0,0.66,0.75);
 for(const sd of[-1,1]){const seal=sph(0.13,MM.furD,sd*0.26,0.12,0.3,headG);seal.scale.set(0.5,0.75,0.9);seal.castShadow=false}
 // strong forelegs + digging claws (3 prominent + smaller 4th)
 for(const sd of[-1,1]){
  limbTube(g,[[sd*0.36,0.4,0.42],[sd*0.56,0.18,0.6],[sd*0.62,0.08,0.78]],0.14,MM.furD);
  const palm=sph(0.2,MM.paw,sd*0.58,0.1,0.8,g);palm.scale.set(0.9,0.45,1.15);palm.rotation.y=sd*0.35;
  for(let f=0;f<4;f++){const len=f===3?0.3:0.56;
   const claw=mesh(new THREE.ConeGeometry(0.05,len,8),MM.claw,sd*0.66+(f-1.5)*0.13,0.06,1.16,g);
   claw.rotation.x=Math.PI/2.25;claw.rotation.y=(f-1.5)*0.18}}
 // small hind feet, no tail
 for(const sd of[-1,1]){
  const foot=sph(0.16,MM.paw,sd*0.44,0.08,-0.92,g);foot.scale.set(0.75,0.32,1.25);foot.rotation.y=sd*0.45;
  for(let f=0;f<3;f++){const claw=mesh(new THREE.ConeGeometry(0.03,0.18,8),MM.claw,sd*0.52+(f-1)*0.07,0.05,-1.18,g);
   claw.rotation.x=-Math.PI/2.3}}
 if(mode==='dip'){headG.rotation.x=0.85;g.position.y=y-0.08}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function grassTuft(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const mound=sph(0.55,MM.sandD,0,0.02,0,g);mound.scale.set(1.2,0.3,1.0);mound.castShadow=false;
 for(let i=0;i<16;i++){const a=i/16*6.28,lean=0.35+((i*37)%4)*0.22;
  limbTube(g,[[0,0.05,0],[Math.cos(a)*lean*0.6,0.75,Math.sin(a)*lean*0.6],[Math.cos(a)*lean*1.5,1.25+((i*53)%3)*0.3,Math.sin(a)*lean*1.5]],0.028,i%2?MM.dry:MM.dry2)}
 for(let i=0;i<5;i++){const sd=sph(0.07,MM.dry2,(rnd()-0.5)*1.4,1.35+rnd()*0.4,(rnd()-0.5)*1.0,g);sd.scale.set(0.7,1.6,0.7)}
 return g}
function shrub(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<6;i++){const a=i/6*6.28+0.3;
  limbTube(g,[[0,0,0],[Math.cos(a)*0.5,0.55,Math.sin(a)*0.4],[Math.cos(a)*1.05,0.95,Math.sin(a)*0.8]],0.045,MM.bark)}
 for(let i=0;i<9;i++){const a=i/9*6.28;
  const c=sph(0.42,i%2?MM.shrub:MM.shrub2,Math.cos(a)*0.85,1.05+((i*37)%3)*0.16,Math.sin(a)*0.65,g);c.scale.set(1.15,0.55,0.95)}
 const top=sph(0.6,MM.shrub2,0,1.35,0,g);top.scale.set(1.3,0.55,1.0);
 return g}
function acacia(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.14,0.26,2.6,MM.bark,0,1.3,0,g,10);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,2.5,0],[Math.cos(a)*1.0,3.3,Math.sin(a)*0.8],[Math.cos(a)*2.0,3.8,Math.sin(a)*1.5]],0.06,MM.bark)}
 for(let i=0;i<8;i++){const a=i/8*6.28;
  const c=sph(0.85,i%2?MM.shrub:MM.shrub2,Math.cos(a)*1.6,4.05+((i*37)%3)*0.14,Math.sin(a)*1.2,g);c.scale.set(1.3,0.34,1.0)}
 return g}
function termite(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const ab=sph(0.16,MM.termite,0,0.12,-0.22,g);ab.scale.set(0.8,0.7,1.5);
 const th=sph(0.11,MM.termiteD,0,0.13,0.08,g);th.scale.set(0.85,0.8,1.1);
 const hd=sph(0.12,MM.termiteD,0,0.15,0.32,g);hd.scale.set(0.9,0.85,1.0);
 for(const sd of[-1,1])for(let i=0;i<3;i++)
  limbTube(g,[[sd*0.09,0.1,0.16-i*0.16],[sd*0.24,0.02,0.22-i*0.18]],0.018,MM.termiteD);
 limbTube(g,[[0.05,0.24,0.4],[0.16,0.38,0.55]],0.014,MM.termiteD);
 limbTube(g,[[-0.05,0.24,0.4],[-0.16,0.38,0.55]],0.014,MM.termiteD);
 return g}
function desert(parent,kind='day'){
 const ground=box(32,0.4,19,MM.sand,0,-0.22,-3.5,parent);ground.castShadow=false;
 // dune crest ridge diagonal midground + slip face shadow band
 const crest=sph(7.5,MM.dune2,-3,-3.4,-13.5,parent);crest.scale.set(1.5,0.62,0.5);crest.castShadow=false;
 const crest2=sph(6.5,MM.dune,7.5,-3.0,-15.5,parent);crest2.scale.set(1.6,0.66,0.5);crest2.castShadow=false;
 const slip=sph(6.0,MM.duneD,2.5,-3.6,-12.2,parent);slip.scale.set(1.35,0.55,0.42);slip.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.03,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1500);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<240&&bi<1500;i++){const tx=-13.5+rnd()*27,tz=-9.5+rnd()*12.5;
   if(Math.abs(tx)<2.6&&tz>-1.6)continue;
   const nb=4+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1500;b++){const hgt=0.4+rnd()*0.8;
    dummy.position.set(tx+(rnd()-0.5)*0.4,0,tz+(rnd()-0.5)*0.4);
    dummy.rotation.set((rnd()-0.5)*0.7,rnd()*3.14,(rnd()-0.5)*0.7);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#b8a05e','#cdb46e','#9a8a4c','#d8c488','#7a7a44'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<16;i++){const r=sph(0.12+rnd()*0.36,i%2?MM.rock:MM.rockD,-12+rnd()*24,0.06,-2.4-rnd()*6.5,parent);r.scale.y=0.55}
 grassTuft(parent,-5.6,-3.6,1.0);grassTuft(parent,6.2,-4.0,1.1);grassTuft(parent,-9.4,-6.6,1.25);grassTuft(parent,9.8,-7.0,1.3);
 grassTuft(parent,-3.8,-7.8,0.9);grassTuft(parent,4.3,-8.2,0.95);
 shrub(parent,-7.6,-5.2,1.0);shrub(parent,8.2,-5.6,1.1);shrub(parent,-12,-8.6,1.25);shrub(parent,12.6,-9.0,1.35);
 acacia(parent,-11.5,-11.5,1.1);acacia(parent,12.2,-12,1.25);
 for(let i=0;i<5;i++){const px=-24+i*12,ph=6+((i*53)%3);
  const hill=sph(8.5,i%2?MM.dune:MM.dune2,px,-ph*0.5,-26-i*1.4,parent);hill.castShadow=false;hill.scale.set(1.15,ph*0.17,0.5);
  const hillB=sph(5.8,i%2?MM.duneD:MM.dune,px+3.8,-ph*0.46,-24.6-i*1.4,parent);hillB.castShadow=false;hillB.scale.set(1.1,ph*0.15,0.46)}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,14.5+rnd()*3.5,-34-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.55;s.castShadow=false}}
 if(kind==='night'){const nb=box(44,17,0.3,new THREE.MeshBasicMaterial({color:'#5a6c96',fog:false}),0,7.5,-19,parent);nb.castShadow=false;nb.receiveShadow=false;const moon=sph(1.0,MM.cream,7.5,9.5,-18.2,parent);moon.castShadow=false;
  for(let i=0;i<26;i++){const st=sph(0.09,MM.white,-18+rnd()*36,9+rnd()*8,-32-rnd()*6,parent);st.castShadow=false}}
 for(let i=0;i<12;i++){const lf=sph(0.045,MM.sandL,-7+rnd()*14,1.2+rnd()*3.2,-4.5+rnd()*4,parent);
  lf.scale.set(1.6,0.35,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<6;i++){const b=sph(0.03+rnd()*0.03,MM.glow,-6+rnd()*12,0.8+rnd()*2.6,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function sandWall(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(9.5,4.6,0.7,MM.soil,0,2.3,0,g);
 for(const [hx,hy,hr] of [[-3.2,1.1,0.6],[-0.6,2.0,0.76],[2.4,1.25,0.64],[3.6,3.0,0.5],[-2.2,3.4,0.52]]){
  const hole=cyl(hr,hr,0.24,MM.black,hx,hy,0.42,g,20);hole.rotation.x=Math.PI/2;
  const rim=mesh(new THREE.TorusGeometry(hr,0.09,8,22),MM.soilD,hx,hy,0.5,g)}
 for(let i=0;i<14;i++){limbTube(g,[[-4.4+i*0.68,4.6,0.45],[-4.3+i*0.68,3.9,0.55],[-4.5+i*0.68,3.35,0.5]],0.028,MM.dry)}
 termite(g,-2.6,0.5,0.9,1.5,0.5);termite(g,2.9,0.45,0.9,1.25,-0.6);termite(g,0.4,0.4,0.95,1.1,0.2);
 return g}
function malleusModel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.09,1.7,MM.steel,0,0.85,0,g,10);
 box(1.5,0.14,0.9,MM.wood,0,0.07,0,g);
 // enlarged malleus: big rounded head + handle, bone cream
 const head=sph(0.52,MM.cream,0,2.35,0.2,g);head.scale.set(0.95,1.05,0.8);
 limbTube(g,[[0,2.0,0.2],[0.14,1.55,0.26],[0.3,1.2,0.3]],0.11,MM.cream);
 const knob=sph(0.17,MM.cream,0.32,1.16,0.3,g);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.58+i*0.2,0.025,8,36),MM.yellow,0,2.2,0.55,g);ring.castShadow=false}
 const labelTex=canvasTex(512,160,(c,w,h)=>{c.fillStyle='#f6ead2';c.fillRect(0,0,w,h);c.strokeStyle='#7a4c26';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#14161a';c.textAlign='center';c.font='58px Anton, sans-serif';c.fillText('HUGE EAR BONE',w/2,102)});
 mesh(new THREE.PlaneGeometry(1.9,0.6),new THREE.MeshStandardMaterial({map:labelTex,roughness:0.85}),0,0.62,0.35,g);
 return g}
function vibRings(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(0.55+i*0.5,0.04,8,40),MM.yellow,0,0.06,0,g);
  ring.rotation.x=Math.PI/2;ring.castShadow=false}
 return g}
// SET A x0 crest gumuk siang hook: mole diagonal besar kanan ridge pasir
const setA=new THREE.Group();scene.add(setA);
{desert(setA,'day');
 gmole(setA,2.0,-3.0,1.45,-0.8,'swim',0.1);
 gmole(setA,-4.9,-6.4,0.85,1.15,'swim',0.08);
 grassTuft(setA,3.6,-2.4,0.85);
 board('SWIMS THROUGH SAND?!',-6.9,5.4,-4.2,0.18,0.85,setA,'GRANT GOLDEN MOLE');
 board('EYES SEALED SHUT',7.0,5.4,-4.2,-0.18,0.9,setA,'NO EARS, NO TAIL');
 board('NAMIB COASTAL DUNES',0,8.2,-11.0,0,0.95,setA,'EREMITALPA GRANTI')}
// SET B x+40 interdune rumput + penampang rayap + malleus ECU
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{desert(setB,'day');
 sandWall(setB,0,-8.6,0);
 malleusModel(setB,3.7,-3.9,-0.35);
 gmole(setB,-2.3,-3.8,1.2,-1.0,'swim',0.1);
 grassTuft(setB,-0.3,-2.5,1.15);
 termite(setB,0.9,0.05,-2.7,1.7,0.6);
 board('SAND TERMITES',-6.9,5.5,-4.2,0.18,0.85,setB,'PSAMMOTERMES');
 board('FEELS VIBRATIONS',6.9,5.5,-4.2,-0.18,0.88,setB,'HUGE MALLEUS');
 board('15 TO 32 GRAMS',0,8.2,-11.0,0,0.92,setB,'SMALLEST GOLDEN MOLE')}
// SET C x+80 gumuk malam head-dip + cincin getaran
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{desert(setC,'night');
 gmole(setC,1.4,-4.2,1.3,-1.05,'dip',0.14);
 vibRings(setC,0.2,0.05,-3.0);
 gmole(setC,-4.7,-6.6,0.82,1.2,'swim',0.08);
 grassTuft(setC,3.8,-3.2,1.2);grassTuft(setC,-6.2,-3.4,1.0);
 termite(setC,3.0,0.05,-2.6,1.5,-0.5);
 board('LISTENS TO SAND?!',-6.9,5.9,-4.2,0.18,0.85,setC,'HEAD DIPS AT NIGHT');
 board('WIND SHAKES GRASS',6.9,5.5,-4.2,-0.18,0.9,setC,'SEISMIC CLUES');
 board('DUNE SHARK',0,8.4,-11.0,0,0.95,setC,'GENTLE + HARMLESS')}
// SET D x+120 konservasi: gumuk utuh + tambang jauh teras + papan
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{desert(setD,'day');
 gmole(setD,-1.9,-4.0,1.25,-1.05,'swim',0.1);
 malleusModel(setD,4.3,-4.5,0.3);
 grassTuft(setD,0.7,-2.7,1.1);
 for(let i=0;i<4;i++)box(7-i*1.1,0.55,1.6,i%2?MM.rockD:MM.rock,-8.6,0.28+i*0.55,-10.5-i*0.5,setD);
 board('IUCN LEAST CONCERN',6.9,5.7,-4.2,-0.15,0.85,setD,'SPECIES OVERALL');
 board('MINING FRAGMENTS DUNES',-6.9,6.1,-4.2,0.15,0.8,setD,'LOCAL THREAT');
 board('NEVER DIG ONE UP',0,8.4,-11.0,0,0.92,setD,'RESPECT NAMIBIA')}

// panel golden-mole digenggam Nia
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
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
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,-0.36);P.y=1.08;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().addScaledVector(sd,0.25).addScaledVector(f,0.05).add(V(0,-0.06,0)),dirW(c,-1,-0.3,0.4));
 arm(c,'Left',P.clone().addScaledVector(sd,-0.16).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().addScaledVector(f,0.08).add(V(0,0.2,0)),dirW(c,1,-0.4,0.3))}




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
const CARDS=[["SWIMS THROUGH SAND?!", 285, 64, "#ffe36b"], ["NO WATER HERE?!", 285, 72, "#ffffff"], ["BECAUSE: SAND COLLAPSES", 285, 60, "#7ff2e2"], ["EYES SEALED SHUT!", 285, 68, "#ffe36b"], ["NO EARS, NO TAIL?", 285, 68, "#ffffff"], ["LEATHERY NOSE PAD", 285, 64, "#ff9a5a"], ["NAMIB COASTAL DUNES", 285, 62, "#ffe36b"], ["OWN SUBSPECIES?", 285, 68, "#ffffff"], ["NAMIBENSIS!", 285, 80, "#7ff2e2"], ["SMALLEST GOLDEN MOLE", 285, 60, "#ffe36b"], ["ALMOST NOTHING?!", 285, 68, "#ffffff"], ["15 TO 32 GRAMS", 285, 72, "#7ff2e2"], ["IRIDESCENT SHEEN", 285, 66, "#ffe36b"], ["REAL GOLD FUR?", 285, 72, "#ffffff"], ["LIGHT TRICKS!", 285, 76, "#ff9a5a"], ["NO PERMANENT TUNNELS", 285, 58, "#ff9a7a"], ["SLEEPS WHERE?!", 285, 76, "#ffffff"], ["DAYTIME TORPOR", 285, 68, "#ff9a5a"], ["HEAD DIPS AT NIGHT", 285, 62, "#7ff2e2"], ["LISTENING FOREHEAD?!", 285, 62, "#ffffff"], ["HUGE EAR BONE!", 285, 72, "#ffe36b"], ["WIND SHAKES GRASS", 285, 64, "#7ff2e2"], ["HEARS GRASS?!", 285, 76, "#ffffff"], ["SEISMIC CLUES", 285, 72, "#ff9a5a"], ["SAND TERMITES RULE", 285, 62, "#ffe36b"], ["ONLY TERMITES?", 285, 72, "#ffffff"], ["SKINKS + GECKOS TOO", 285, 62, "#7ff2e2"], ["FORECLAWS PADDLE", 285, 66, "#ffe36b"], ["TINY DUNE SHARK?", 285, 66, "#ffffff"], ["GENTLE + HARMLESS", 285, 64, "#7ff2e2"], ["IUCN LEAST CONCERN", 285, 64, "#ffe36b"], ["SAFE EVERYWHERE?", 285, 68, "#ffffff"], ["REGIONALLY VULNERABLE", 285, 58, "#ff9a5a"], ["MINING FRAGMENTS DUNES", 285, 56, "#ff9a7a"], ["NEVER DIG ONE UP", 285, 68, "#7ff2e2"], ["GOLDEN MOLE", 285, 80, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0]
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
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.18,2.15,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(0.6,1.0,-1.2));panel.visible=false;camHero(t,li,V(0.0,1.15,6.0),V(0.05,1.22,5.4),V(0.4,1.45,-2.7),V(0.45,1.5,-2.9))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.55,1.6,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-3.8,1.85,2.6),V(off-3.5,1.75,2.1),V(off-2.0,0.9,-3.9),V(off-1.95,0.95,-4.0))}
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
const KEYWORDS=new Set(["blind", "swims", "sand", "because", "collapses", "sealed", "eyes", "leathery", "eremitalpa", "granti", "namibia", "namibensis", "smallest", "grams", "iridescent", "silvery", "tunnels", "torpor", "night", "vibrations", "malleus", "seismic", "termites", "skinks", "geckos", "foreclaws", "paddle", "shark", "harmless", "iucn", "concern", "vulnerable", "diamond", "mining", "respect", "protect", "subscribe", "share"]);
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
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.66/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.28)/0.24);
 const w=(li===0?0:1)*eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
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
