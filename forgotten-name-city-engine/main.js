// Video 309 Forgotten Name City — cerita absurd rasa film — GAYA KIT RICKS+OURS upgrade (ink/signs/parallax/caption besar) di pipeline rig bean-head — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#a8d4e8');
scene.fog=new THREE.Fog('#e8dcbc',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#fff0d0','#8a7a4a',1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.7);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.80;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e7a6a',jacket2:'#0a5a4e',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#f2cf2c'});
const finn=SR.build({...base,jacket:'#c85a1e',jacket2:'#9a4414',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#f2a03a'],hat:'cap',hatCol:'#c83a10'});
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
let seed=309;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a9ac8');gr.addColorStop(0.55,'#bfe0e8');gr.addColorStop(1,'#f7e4ae');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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












































// ===== Video 282 sets ref ref-photos/: marbled cat ramping blotch marmer tepi gelap, ekor sangat
// panjang tebal horizontal sepanjang badan, kepala/telinga bulat bar putih, hutan Asia penuh =====
const texCoat=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b09a78';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){g.strokeStyle=['#c2aa84','#9a8462','#d0bc96','#8a7452','#6e5a3e'][i%5];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*7,y+9+rnd()*15);g.stroke()}
 g.globalAlpha=0.28;g.strokeStyle='#5e4a30';g.lineWidth=7;
 for(let i=0;i<9;i++){g.beginPath();g.moveTo(i*64+20,0);g.quadraticCurveTo(i*64+34,h/2,i*64+18,h);g.stroke()}
 g.globalAlpha=1},2,1);
const texLeafFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a9484';g.fillRect(0,0,w,h);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=['#a89f8c','#8f8878','#b5ab96','#7e7868'][(x+y)%4];
  g.beginPath();g.ellipse(x*64+32+(y%2)*18,y*64+32,29,25,0,0,7);g.fill();
  g.strokeStyle='#6e6858';g.lineWidth=4;g.stroke()}
 for(let i=0;i<260;i++){g.strokeStyle=['#5c8c44','#7cae54'][i%2];g.globalAlpha=0.8;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*6,y-9-rnd()*13);g.stroke()}
 g.globalAlpha=1},7,7);
const texBark=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){g.strokeStyle=['#6e563c','#463622','#7d6547','#3a2e1e'][i%4];g.globalAlpha=0.8;g.lineWidth=3+rnd()*5;
  const x=rnd()*w;g.beginPath();g.moveTo(x,-10);g.bezierCurveTo(x+14-rnd()*28,h*0.35,x-14+rnd()*28,h*0.7,x+10-rnd()*20,h+10);g.stroke()}
 for(let i=0;i<220;i++){g.fillStyle=['#4e6e3a','#5e7d46','#3c5a2e'][i%3];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*14,3+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},2,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#fdf6e0';g.fillRect(0,0,w,h);g.strokeStyle='#5a3c1e';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#8a94a4';g.fillRect(0,520,w,120);
 g.fillStyle='#f2e2b8';g.fillRect(300,300,180,220);g.fillStyle='#c83a2a';
 g.beginPath();g.moveTo(285,300);g.lineTo(390,225);g.lineTo(495,300);g.closePath();g.fill();
 g.fillStyle='#2e7a8c';g.fillRect(330,380,52,140);g.fillStyle='#bfeaf4';g.fillRect(405,360,58,64);
 g.strokeStyle='#5a3c1e';g.lineWidth=6;g.strokeRect(405,360,58,64);
 for(let i=0;i<6;i++){g.fillStyle=i%2?'#ffffff':'#d83a4a';g.fillRect(318+i*27,330,27,26)}
 g.fillStyle='#5a3c1e';g.fillRect(150,180,20,350);
 const signs=[['TIO','#14503e',215,1],['DOGWOOD AVE','#c83a10',285,-1],['MAYOR ST','#2456a8',355,1],['GERALD','#7a3a8c',425,-1]];
 g.textAlign='center';
 for(const [txt,col,y,dir] of signs){g.fillStyle='#ffffff';g.strokeStyle=col;g.lineWidth=7;
  g.beginPath();g.moveTo(160,y);g.lineTo(160+dir*150,y);g.lineTo(160+dir*185,y+24);g.lineTo(160+dir*150,y+48);g.lineTo(160,y+48);g.closePath();g.fill();g.stroke();
  g.font='30px Anton, sans-serif';g.fillStyle=col;g.fillText(txt,160+dir*82,y+35)}
 g.font='58px Anton, sans-serif';g.fillStyle='#14503e';g.fillText('NAME RESCUE',w/2,h*0.105);
 g.font='50px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('FORGOTTEN NAMES?!',w/2,h*0.185);});
const MM={coat:new THREE.MeshStandardMaterial({map:texCoat,roughness:0.92}),
 coatD:mat('#8a6a3c',0.95),cream:mat('#f6f0e2',0.92),dark:mat('#2e2418',0.95),snow:mat('#d8bc84',0.96),spruce:mat('#4c7c4c',0.95),spruce2:mat('#5c8c54',0.95),black:mat('#14161a',0.9),
 white:mat('#ffffff',0.85),pink:mat('#c46a6a',0.55),amber:new THREE.MeshStandardMaterial({color:'#e8a33a',emissive:'#7a4a08',emissiveIntensity:0.55,roughness:0.3}),
 fang:mat('#f6efdc',0.32),floor:mat('#ffffff',1,0,texLeafFloor),bark:mat('#ffffff',0.98,0,texBark),
 barkD:mat('#463622',0.98),leaf:mat('#5c8c4c',0.95),leaf2:mat('#7cae5c',0.95),leaf3:mat('#3c6c34',0.95),
 leafL:mat('#4c8464',0.95),moss:mat('#e8eff4',1),fern:mat('#2e5a46',0.95),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),rock:mat('#7a7d74',0.95),rockD:mat('#5c6058',0.95),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),red:mat('#e83a3a',0.6),
 water:new THREE.MeshStandardMaterial({color:'#3a7a8e',transparent:true,opacity:0.82,roughness:0.15}),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[],CERATA=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,18,r,8),material,0,0,0,parent);return m}
function signPlank(parent,x,y,z,ry,col,len=1.7){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const plank=mesh(new THREE.BoxGeometry(len,0.34,0.07),MM.white,len/2-0.1,0,0,g);plank.castShadow=true;
 const edge=mesh(new THREE.BoxGeometry(len,0.09,0.085),mat(col,0.7),len/2-0.1,0.16,0,g);
 const tip=mesh(new THREE.ConeGeometry(0.24,0.42,4),mat(col,0.7),len+0.02,0,0,g);
 tip.rotation.z=-Math.PI/2;tip.rotation.y=Math.PI/4;tip.scale.z=0.32;
 for(const dx of[0.25,len*0.55]){const bolt=sph(0.035,MM.black,dx,0,0.055,g);bolt.castShadow=false}
 CERATA.push({g,ph:rnd()*6.28,rz:0});return g}
function lynx(parent,x,y,z,s=1,ry=0,mode='ground'){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // cobblestone corner + curb + puddle
 const corner=mesh(new THREE.BoxGeometry(7.6,0.14,3.4),mat('#8f8878',0.95),0,0.07,-0.7,g);corner.receiveShadow=true;
 const curb=mesh(new THREE.BoxGeometry(7.6,0.2,0.34),mat('#c8c0aa',0.9),0,0.12,1.05,g);
 const puddle=mesh(new THREE.CircleGeometry(0.62,24),new THREE.MeshStandardMaterial({color:'#7ab8cc',roughness:0.12}),-2.2,0.16,0.35,g);
 puddle.rotation.x=-Math.PI/2;puddle.scale.set(1.5,0.7,1);
 // shop building behind: walls, roof, awning, door, window, chimney
 const shop=new THREE.Group();shop.position.set(1.9,0,-2.6);g.add(shop);
 const walls=mesh(new THREE.BoxGeometry(3.4,2.9,0.5),mat('#f2e2b8',0.9),0,1.45,0,shop);walls.castShadow=true;walls.receiveShadow=true;
 const roof=mesh(new THREE.ConeGeometry(2.75,1.25,4),mat('#c83a2a',0.85),0,3.5,0,shop);
 roof.rotation.y=Math.PI/4;roof.scale.set(1.05,1,0.42);roof.castShadow=true;
 const chimney=mesh(new THREE.BoxGeometry(0.42,0.9,0.42),mat('#9a5a44',0.9),1.15,3.85,-0.05,shop);
 const door=mesh(new THREE.BoxGeometry(0.78,1.7,0.1),mat('#2e7a8c',0.7),-0.85,0.85,0.3,shop);
 const knob=sph(0.06,mat('#f2cf2c',0.4),-0.55,0.85,0.38,shop);
 const win=mesh(new THREE.BoxGeometry(1.15,1.0,0.1),new THREE.MeshStandardMaterial({color:'#bfeaf4',roughness:0.15}),0.75,1.55,0.3,shop);
 const winFrame=mesh(new THREE.BoxGeometry(1.3,0.1,0.12),mat('#5a3c1e',0.85),0.75,2.08,0.31,shop);
 const winFrame2=mesh(new THREE.BoxGeometry(0.1,1.1,0.12),mat('#5a3c1e',0.85),0.75,1.55,0.31,shop);
 for(let i=0;i<7;i++){const stripe=mesh(new THREE.BoxGeometry(0.42,0.07,0.85),mat(i%2?'#ffffff':'#d83a4a',0.8),-1.25+i*0.42,2.32,0.62,shop);
  stripe.rotation.x=0.42;stripe.castShadow=true}
 for(let i=0;i<5;i++){const pot=sph(0.17,mat('#b85a34',0.9),-1.5+i*0.75,0.17,0.72,shop);pot.scale.y=0.85;
  const bush=sph(0.24,[MM.leaf,MM.leaf2][i%2],-1.5+i*0.75,0.42,0.72,shop);bush.scale.y=0.8}
 // giant signpost: pole + layered arrow signs + lamp
 const post=new THREE.Group();post.position.set(-1.15,0,-0.55);g.add(post);
 limbTube(post,[[0,0,0],[0,4.35,0]],0.11,mat('#5a3c1e',0.9));
 const base=sph(0.42,MM.rock,0,0.16,0,post);base.scale.set(1.2,0.55,1.2);
 signPlank(post,0,3.95,0,0.12,'#14503e',1.95);
 signPlank(post,0,3.42,0,Math.PI-0.18,'#c83a10',1.8);
 signPlank(post,0,2.9,0,-0.1,'#2456a8',1.7);
 signPlank(post,0,2.4,0,Math.PI+0.22,'#7a3a8c',1.55);
 signPlank(post,0,1.92,0,0.3,'#d88a1e',1.4);
 const lampArm=limbTube(post,[[0,4.3,0],[0.75,4.45,0.25]],0.045,MM.black);
 const lamp=sph(0.17,new THREE.MeshStandardMaterial({color:'#ffe9a8',emissive:'#ffca4a',emissiveIntensity:0.9,roughness:0.4}),0.82,4.32,0.28,post);
 const lampCap=mesh(new THREE.ConeGeometry(0.26,0.22,12),MM.black,0.82,4.52,0.28,post);
 // mailbox + crates + notebooks stack
 const mail=mesh(new THREE.BoxGeometry(0.62,0.5,0.45),mat('#c83a2a',0.7),-2.85,0.72,0.25,g);mail.castShadow=true;
 limbTube(g,[[-2.85,0,0.25],[-2.85,0.5,0.25]],0.06,mat('#5a3c1e',0.9));
 for(let i=0;i<3;i++){const crate=mesh(new THREE.BoxGeometry(0.62,0.42,0.62),mat(['#b8895a','#a87a4e','#c89868'][i],0.92),3.15,0.22+i*0.44,-0.7,g);
  crate.rotation.y=i*0.24;crate.castShadow=true}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function hare(parent,x,y,z,s=1,ry=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const yard=sph(0.95,mat('#6cae54',0.95),0,0.08,0.15,g);yard.scale.set(1.7,0.16,1.1);
 const house=new THREE.Group();house.position.set(-0.75,0,-0.75);g.add(house);
 const walls=mesh(new THREE.BoxGeometry(2.3,2.0,0.45),mat('#f6d8c8',0.9),0,1.0,0,house);walls.castShadow=true;
 const roof=mesh(new THREE.ConeGeometry(1.95,0.95,4),mat('#2456a8',0.85),0,2.45,0,house);
 roof.rotation.y=Math.PI/4;roof.scale.set(1.05,1,0.45);roof.castShadow=true;
 const door=mesh(new THREE.BoxGeometry(0.6,1.25,0.09),mat('#7a3a8c',0.7),-0.5,0.63,0.27,house);
 const win=mesh(new THREE.BoxGeometry(0.72,0.72,0.09),new THREE.MeshStandardMaterial({color:'#ffe9a8',emissive:'#ffca4a',emissiveIntensity:0.35,roughness:0.3}),0.55,1.25,0.27,house);
 // small signpost
 const post=new THREE.Group();post.position.set(0.95,0,-0.15);g.add(post);
 limbTube(post,[[0,0,0],[0,2.5,0]],0.08,mat('#5a3c1e',0.9));
 signPlank(post,0,2.28,0,0.15,'#14503e',1.25);
 signPlank(post,0,1.82,0,Math.PI-0.2,'#c83a10',1.1);
 // stall table with teapot Gerald + notebooks + ribbons
 const table=mesh(new THREE.BoxGeometry(1.5,0.12,0.8),mat('#8a6a44',0.9),0.75,0.78,0.72,g);table.castShadow=true;
 for(const dx of[-0.62,0.62])for(const dz of[-0.3,0.3])
  limbTube(g,[[0.75+dx,0,0.72+dz],[0.75+dx,0.74,0.72+dz]],0.04,mat('#5a3c1e',0.9));
 const teapot=new THREE.Group();teapot.position.set(0.45,0.98,0.72);g.add(teapot);CERATA.push({g:teapot,ph:rnd()*6.28,rz:0});
 const potBody=sph(0.27,mat('#2e9a8c',0.35),0,0,0,teapot);potBody.scale.set(1.1,0.85,1.1);
 const lid=sph(0.11,mat('#f2cf2c',0.4),0,0.22,0,teapot);
 limbTube(teapot,[[0.24,0.05,0],[0.48,0.22,0]],0.055,mat('#2e9a8c',0.35));
 limbTube(teapot,[[-0.26,0.1,0],[-0.44,0.28,0],[-0.3,0.02,0]],0.04,mat('#1e6a5e',0.4));
 const label=mesh(new THREE.BoxGeometry(0.3,0.17,0.03),MM.white,0,-0.02,0.29,teapot);
 for(let i=0;i<3;i++){const book=mesh(new THREE.BoxGeometry(0.42,0.09,0.55),mat(['#c83a2a','#2456a8','#f2cf2c'][i],0.8),1.15,0.9+i*0.1,0.72,g);
  book.rotation.y=i*0.3;book.castShadow=true}
 for(let i=0;i<5;i++){const rib=mesh(new THREE.BoxGeometry(0.07,0.5,0.03),mat(['#d83a4a','#f28c1e','#12a8b8','#7a3a8c','#2e9a4c'][i],0.7),0.15+i*0.3,0.5,1.14,g);
  rib.rotation.z=(i-2)*0.12}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function drift(parent,x,z,s=1){const d=sph(1,MM.snow,x,0.02,z,parent);d.scale.set(1.6*s,0.34*s,1.0*s);d.castShadow=false;return d}
function tracks(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0.03,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<6;i++){const p=sph(0.2,mat('#a8844e',1),(i%2?0.32:-0.32),0,-i*0.78,g);p.scale.set(1.1,0.1,1.4);p.castShadow=false}
 return g}
function bigTree(parent,x,z,s=1,lean=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.z=lean;parent.add(g);
 const trunkMat=mat('#e2d4b8',0.9),patchMat=mat('#b89a78',0.92);
 limbTube(g,[[0,0,0],[0.18,2.6,0.1],[-0.12,5.2,-0.1],[0.3,7.4,0.15]],0.34,trunkMat);
 for(let i=0;i<7;i++){const p=sph(0.3,patchMat,(i%2?0.3:-0.28),0.9+i*0.95,0.22,g);p.scale.set(0.55,1.5,0.35)}
 for(const sd of[-1,0,1]){
  limbTube(g,[[0.1,5.6,0],[sd*1.5,6.9,0.3],[sd*2.5,7.9,-0.2]],0.13,trunkMat);
  for(let i=0;i<7;i++){const lf=sph(0.55,[MM.leaf,MM.leaf2,MM.spruce2][i%3],sd*2.1+(i%3-1)*0.75,7.5+((i*37)%3)*0.55,(i%2?0.6:-0.5),g);
   lf.scale.set(1.6,0.42,0.8);lf.rotation.set(0.25,i*0.85,sd*0.5)}}
 for(let i=0;i<5;i++){const cone=sph(0.16,mat('#c85a1e',0.85),-1.4+i*0.7,6.4+((i*29)%2)*0.5,0.75,g);cone.scale.set(0.8,1.5,0.8)}
 const rock=sph(0.7,MM.rock,0.7,0.25,0.6,g);rock.scale.set(1.25,0.6,1);
 return g}
function branch(parent,x,y,z,len=7,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const b=cyl(0.2,0.3,len,MM.bark,0,0,0,g,12);b.rotation.z=Math.PI/2;b.rotation.y=0.06;
 for(let i=0;i<7;i++){const c=sph(0.44,[MM.leaf,MM.leaf2,MM.leafL][i%3],-len/2+0.6+i*(len-1.2)/6,0.5,-0.95+((i*37)%3)*0.45,g);c.scale.set(1.2,0.5,0.85)}
 limbTube(g,[[-len*0.32,-0.1,0.25],[-len*0.3,-1.3,0.4],[-len*0.36,-2.2,0.3]],0.03,MM.moss);
 limbTube(g,[[len*0.3,-0.1,-0.2],[len*0.34,-1.1,-0.35],[len*0.28,-1.9,-0.25]],0.03,MM.moss);
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.28;
  limbTube(g,[[0,0.05,0],[Math.cos(a)*0.55,0.62,Math.sin(a)*0.45],[Math.cos(a)*1.05,0.78+((i*37)%3)*0.14,Math.sin(a)*0.85]],0.032,i%2?MM.fern:MM.leaf2);
  const lf=sph(0.3,i%2?MM.leaf2:MM.leafL,Math.cos(a)*0.95,0.8+((i*37)%3)*0.14,Math.sin(a)*0.78,g);lf.scale.set(1.35,0.24,0.7);lf.rotation.y=-a}
 return g}
function forest(parent,kind='day'){
 const ground=box(34,0.4,20,MM.floor,0,-0.22,-3.5,parent);ground.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.035,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1600);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<280&&bi<1600;i++){const tx=-14+rnd()*28,tz=-10+rnd()*13;
   if(Math.abs(tx)<2.7&&tz>-1.8)continue;
   const nb=4+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1600;b++){const hgt=0.4+rnd()*0.85;
    dummy.position.set(tx+(rnd()-0.5)*0.45,0,tz+(rnd()-0.5)*0.45);
    dummy.rotation.set((rnd()-0.5)*0.75,rnd()*3.14,(rnd()-0.5)*0.75);
    dummy.scale.set(1.4,hgt,0.4);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#b89a68','#8aa858','#c8a86e','#6e8c44','#d8bc84'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<15;i++){const r=sph(0.14+rnd()*0.4,i%2?MM.rock:MM.rockD,-12.5+rnd()*25,0.07,-2.6-rnd()*6.5,parent);r.scale.y=0.55}
 fern(parent,-5.4,-3.2,1.05);fern(parent,6.0,-3.6,1.15);fern(parent,-9.2,-6.2,1.3);fern(parent,9.6,-6.6,1.35);
 fern(parent,-3.6,-7.6,0.95);fern(parent,4.2,-8.0,1.0);fern(parent,-12,-4.4,1.2);fern(parent,12.4,-4.8,1.25);
 bigTree(parent,-10.5,-10.5,1.05);bigTree(parent,11,-11,1.18);bigTree(parent,-5.5,-13.5,1.25);bigTree(parent,5.8,-14,1.3);
 bigTree(parent,-15,-8,0.95);bigTree(parent,15.5,-8.5,1.0);
 for(let i=0;i<5;i++){const px=-24+i*12,ph=7+((i*53)%3);
  const hill=sph(8.5,i%2?MM.leaf3:MM.leaf,px,-ph*0.55,-30-i*1.4,parent);hill.castShadow=false;hill.scale.set(1.2,ph*0.16,0.5)}
 for(let i=0;i<0;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,15+rnd()*3.5,-35-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.55;s.castShadow=false}}
 if(kind==='night'){const nb=box(46,18,0.3,new THREE.MeshBasicMaterial({color:'#8a6a3c',fog:false}),0,8,-20,parent);nb.castShadow=false;nb.receiveShadow=false;
  const moon=sph(1.0,MM.cream,7.5,10,-19,parent);moon.castShadow=false;
  for(let i=0;i<26;i++){const st=sph(0.09,MM.white,-18+rnd()*36,9.5+rnd()*8,-33-rnd()*6,parent);st.castShadow=false}}
 for(let i=0;i<12;i++){const lf=sph(0.045,MM.glow,-7+rnd()*14,1.4+rnd()*3.4,-4.5+rnd()*4,parent);
  lf.scale.set(1,1,1);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<6;i++){const b=sph(0.035+rnd()*0.03,MM.glow,-6+rnd()*12,0.9+rnd()*2.6,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function rulerModel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.09,1.6,MM.steel,0,0.8,0,g,10);box(2.6,0.14,0.95,MM.wood,0,0.07,0,g);
 // body bar 45-62 vs tail bar 35-55 (scaled)
 box(2.1,0.34,0.3,MM.white,0,2.35,0,g);
 box(1.85,0.3,0.3,MM.dark,-0.12,1.82,0,g);
 const labelTex=canvasTex(640,200,(c,w,h)=>{c.fillStyle='#f6ead2';c.fillRect(0,0,w,h);c.strokeStyle='#3c5a2e';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#14161a';c.textAlign='center';c.font='50px Anton, sans-serif';c.fillText('SIGN: 3 METRES',w/2,78);
  c.fillStyle='#c83a10';c.fillText('NAME RESCUE',w/2,152)});
 mesh(new THREE.PlaneGeometry(2.5,0.78),new THREE.MeshStandardMaterial({map:labelTex,roughness:0.85}),0,0.85,0.4,g);
 return g}
function cameraTrap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.22,0.34,3.4,MM.bark,0,1.7,0,g,12);
 box(0.62,0.85,0.34,MM.leaf3,0.42,1.55,0.28,g);
 const lens=cyl(0.14,0.16,0.2,MM.black,0.42,1.72,0.52,g,16);lens.rotation.x=Math.PI/2;
 const flash=sph(0.07,MM.glow,0.62,1.95,0.48,g);flash.castShadow=false;
 box(0.7,0.12,0.1,MM.dark,0.2,1.55,0.1,g);
 return g}
function rangeMap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.4,2.5,0.16,MM.wood,0,2.15,0,g);
 const mapTex=canvasTex(640,480,(c,w,h)=>{c.fillStyle='#f2e8d0';c.fillRect(0,0,w,h);
  c.fillStyle='#8fc4d8';c.fillRect(0,330,w,150);c.fillRect(430,0,210,480);
  c.fillStyle='#a8a868';c.beginPath();c.moveTo(60,90);c.lineTo(300,50);c.lineTo(430,130);c.lineTo(400,300);c.lineTo(300,430);c.lineTo(255,300);c.lineTo(120,320);c.lineTo(70,200);c.closePath();c.fill();
  c.fillStyle='#7c8448';c.beginPath();c.ellipse(255,215,125,105,0.4,0,7);c.fill();
  c.fillStyle='#f2cf2c';c.beginPath();c.ellipse(270,230,62,50,0.4,0,7);c.fill();
  c.fillStyle='#17301e';c.textAlign='center';c.font='46px Anton, sans-serif';c.fillText('BRAMBLEWICK',w/2,58);
  c.font='40px Anton, sans-serif';c.fillText('FORGOTTEN NAMES',w/2,448)});
 mesh(new THREE.PlaneGeometry(3.15,2.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),0,2.15,0.1,g);
 cyl(0.06,0.07,1.2,MM.wood,-1.3,0.6,0,g,8);cyl(0.06,0.07,1.2,MM.wood,1.3,0.6,0,g,8);
 return g}
// SET A x0 sudut jalan Bramblewick hook papan nama
const setA=new THREE.Group();scene.add(setA);
{forest(setA,'day');
 bigTree(setA,5.6,-7.0,0.85);bigTree(setA,-5.8,-7.4,0.78);
 drift(setA,1.4,-4.4,1.5);drift(setA,-3.4,-3.4,1.1);drift(setA,-3.6,1.9,1.25);drift(setA,4.2,1.6,1.0);
 lynx(setA,1.55,0,-3.4,0.92,-0.18,'ground');
 hare(setA,-2.6,0,-3.9,0.85,0.45);
 tracks(setA,2.9,-1.4,0.5);
 board('FORGOTTEN NAMES?!',-3.0,5.6,-4.2,0.18,0.9,setA,'BECOME STREET SIGNS');
 board('BRAMBLEWICK LANE',3.0,5.6,-4.2,-0.18,0.85,setA,'MY TOWN, MY MISTAKES');
 board('TIO STREET?!',0,7.1,-11.0,0,0.9,setA,'I FORGOT MY OWN NAME')}
// SET B x+40 toko Name Rescue + teapot Gerald
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB,'day');
 cameraTrap(setB,-3.6,-4.2,0.4);
 rulerModel(setB,4.6,-3.6,-0.35);
 bigTree(setB,0.6,-6.8,0.95);bigTree(setB,-5.4,-7.2,0.85);
 drift(setB,-0.6,-4.4,1.3);drift(setB,3.4,1.7,1.1);
 lynx(setB,-0.9,0,-4.2,0.95,0.16,'ground');
 hare(setB,2.3,0,-4.6,1.0,-0.4);
 tracks(setB,-2.4,-1.4,-0.4);
 board('NAME RESCUE OPEN',-3.0,5.7,-4.2,0.18,0.9,setB,'NAMES REMEMBERED, SMALL FEE');
 board('TEAPOT = GERALD',3.0,5.7,-4.2,-0.18,0.9,setB,'LABELS ON EVERYTHING');
 board('WRITE IT ALL DOWN',0,7.1,-11.0,0,0.85,setB,'RIBBONS + NOTEBOOKS')}
// SET C x+80 Mayor Square + antrean
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC,'night');
 bigTree(setC,-5.2,-8.0,0.85);bigTree(setC,5.6,-8.4,0.9);
 drift(setC,0.4,-4.6,1.6);drift(setC,-4.0,-3.6,1.0);drift(setC,3.8,1.8,1.15);
 lynx(setC,1.8,0,-4.2,0.92,-0.2,'ground');
 hare(setC,-2.1,0,-4.4,0.9,0.35);hare(setC,-4.0,0,-5.6,0.75,-0.3);
 board('MAYOR ST x MAYOR SQ',-3.0,6.0,-4.2,0.18,0.85,setC,'HE FORGOT HIMSELF, TWICE');
 board('DOGWOOD AVENUE',3.0,5.7,-4.2,-0.18,0.9,setC,'FORGET A DOG, GET A STREET');
 board('TOWN QUEUED OUTSIDE',0,7.2,-11.0,0,0.9,setC,'BIRTHDAYS, DOGS, GRANDMOTHERS')}
// SET D x+120 gerbang kota papan raksasa callback
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,'day');
 rangeMap(setD,3.9,-5.2,-0.22);
 bigTree(setD,-5.8,-7.0,0.85);
 drift(setD,-1.9,-4.5,1.4);drift(setD,-3.8,1.8,1.1);
 lynx(setD,-1.8,0,-4.3,0.95,0.14,'ground');
 hare(setD,-4.5,0,-4.3,0.8,0.4);
 board('NAME RESCUE: 3 METRES',3.0,5.9,-4.2,-0.15,0.85,setD,'FREE ADVERTISING?!');
 board('I FORGET, TOWN REMEMBERS',-3.0,6.2,-4.2,0.15,0.8,setD,'STREETS CLEARED AGAIN');
 board('BRAMBLEWICK',0,7.2,-11.0,0,0.9,setD,'FORGOTTEN NAMES LIVE HERE')}

// panel forgotten-name-city digenggam Nadia
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Marco (var magnifier)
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
const CARDS=[["FORGOTTEN NAMES = SIGNS?!",285,52,"#ffe36b"],["STREET SIGNS = FAKE?!",285,60,"#ffffff"],["BECAUSE NAMES NEED A HOME",285,56,"#7ff2e2"],["TWIST: MY NAME APPEARED",285,58,"#ffe36b"],["ON A CORNER SIGN?!",285,62,"#ffffff"],["FORGOT IT AT BREAKFAST",285,58,"#ff9a5a"],["THREE SIGNS BY LUNCH",285,60,"#ffe36b"],["WHO PAINTS THEM OVERNIGHT?!",285,52,"#ffffff"],["THEY SPROUT LIKE MUSHROOMS",285,52,"#7ff2e2"],["FORGET A DOG: DOGWOOD AVE",285,50,"#ffe36b"],["STRANGELY USEFUL?!",285,62,"#ffffff"],["TOURISTS FOLLOW MY MISTAKES",285,50,"#7ff2e2"],["MAYOR FORGOT THE MAYOR",285,56,"#ff9a7a"],["TWO SIGNS, ONE MAYOR?!",285,56,"#ffffff"],["MAYOR ST MEETS MAYOR SQ",285,52,"#7ff2e2"],["DRIVERS CIRCLED SIX HOURS",285,54,"#ffe36b"],["FOLLOWING FORGOTTEN NAMES?!",285,50,"#ffffff"],["I OPENED NAME RESCUE",285,60,"#7ff2e2"],["NAMES REMEMBERED, SMALL FEE",285,52,"#ffe36b"],["MOST FORGETFUL MAN EVER?!",285,52,"#ffffff"],["I WRITE EVERYTHING DOWN",285,56,"#ff9a5a"],["RIBBONS, NOTEBOOKS, LABELS",285,52,"#ffe36b"],["LABELS ON TEAPOTS?!",285,60,"#ffffff"],["TEAPOT IS GERALD NOW",285,60,"#7ff2e2"],["WHOLE TOWN QUEUED OUTSIDE",285,50,"#ffe36b"],["TRUSTED WITH THEIR NAMES?!",285,50,"#ffffff"],["BIRTHDAYS, DOGS, GRANDMOTHERS",285,48,"#7ff2e2"],["SIGNS STOPPED SPROUTING",285,56,"#ffe36b"],["SILLY SHOP ACTUALLY WORKED?!",285,48,"#ffffff"],["ONE PROBLEM REMAINED",285,60,"#ff9a5a"],["FORGOT MY SHOP'S NAME",285,58,"#ffe36b"],["GIANT SIGN TOMORROW?!",285,60,"#ffffff"],["RIGHT ABOVE MY DOOR",285,62,"#7ff2e2"],["NAME RESCUE: 3 METRES TALL",285,50,"#ffe36b"],["FREE ADVERTISING?!",285,64,"#ffffff"],["I FORGET, TOWN REMEMBERS",285,54,"#7ff2e2"]]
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
  if(li===0){place(maya,0.02,3.15,0.16);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.55,1.7,-3.2));panel.visible=false;camHero(t,li,V(0.18,1.18,7.0),V(0.22,1.24,6.55),V(0.28,1.28,-2.2),V(0.32,1.32,-2.4))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===6){camCrane(t,li,V(off-1.6,3.6,7.6),V(off-0.8,2.9,6.2),V(off+0.4,1.3,-3.6),V(off+0.5,1.35,-3.8))}
  else if(li===15){camHero(t,li,V(off-0.4,1.95,5.4),V(off-0.2,1.85,4.8),V(off-0.7,1.35,-3.6),V(off-0.75,1.3,-3.8))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-1.1,2.6,0.6),V(off-1.4,2.45,-0.6),V(off-1.8,1.1,-4.6),V(off-1.9,1.05,-4.8))}
  else if(excursion)camSnap(t,li,V(off-mx*0.4,2.0,4.8),V(off-mx*0.6,1.85,4.0),V(off-mx*1.1,1.35,-3.4),V(off-mx*1.15,1.3,-3.6));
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
const KEYWORDS=new Set(["forgotten","names","street","signs","fake","because","twist","appeared","corner","exactly","breakfast","bramblewick","overnight","sprout","mushrooms","dogwood","useful","tourists","mistakes","mayor","precisely","delivery","hours","rescue","fee","forgetful","write","ribbons","notebooks","labels","teapots","gerald","queued","trusted","birthdays","grandmothers","cleared","worked","problem","forgot","giant","above","metres","advertising","subscribe","share","remembers"]);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.79);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='118px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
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
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.82/(0.25*2*tanF*(WW/HH));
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
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.9+hp.ph)*0.14;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.4+hp.ph))*0.04;hp.g.rotation.z=Math.sin(t*2.4+hp.ph)*0.02}
 for(const ce of CERATA){ce.g.rotation.z=ce.rz+Math.sin(t*2.6+ce.ph)*0.09}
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
