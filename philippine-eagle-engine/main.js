// Video 254 Philippine Eagle — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8ab89a');
scene.fog=new THREE.Fog('#a8c8a0',38,125);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.04;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e6e8e',jacket2:'#0a4e66',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#e86a10'});
const finn=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=254;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a8a9a');gr.addColorStop(0.5,'#8ab89a');gr.addColorStop(1,'#f0d0a0');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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














// ===== Video 254 sets ref ref-photos/: jambul buff-coklat berduri, wajah/paruh abu-biru,
// mata biru-abu, sayap cokelat scallop tepi pucat, dada putih, kaki kuning cakar hitam =====
const texWingE=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4632';g.fillRect(0,0,w,h);
 for(let rI=0;rI<10;rI++)for(let cI=0;cI<8;cI++){const x=cI*64+(rI%2)*32,y=rI*52;
  g.fillStyle=['#6a543c','#4c3a28','#7a6248','#3e2f20'][(rI+cI)%4];
  g.beginPath();g.ellipse(x,y,36,30,0,0,7);g.fill();
  g.strokeStyle='#e8dcc4';g.lineWidth=5;g.beginPath();g.ellipse(x,y,36,30,0,0.15,2.9);g.stroke()}},4,4);
const texCrest=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c8a878';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.strokeStyle=['#8a6a42','#e0c898','#5c4630','#a8845c'][i%4];g.lineWidth=5;g.globalAlpha=0.8;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*24,y-34-rnd()*30);g.stroke()}g.globalAlpha=1},2,2);
const texMoss=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3e6a34';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.strokeStyle=['#4e7e3e','#2e5630','#6a9a4a','#87a85c'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*14,y-9-rnd()*16);g.stroke()}g.globalAlpha=1},6,6);
const texBarkE=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5c4630';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#4a3826','#6e563c','#7a8a5c','#3a2c1e'][i%4];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,7+rnd()*26,4+rnd()*13,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ead2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // crest spikes buff-brown around head
 g.strokeStyle='#8a6a42';g.lineCap='round';
 for(let i=0;i<26;i++){const a=Math.PI*(0.05+0.9*i/25),x=w*0.5+Math.cos(a)*118,y=252-Math.sin(a)*112;
  g.lineWidth=13;g.beginPath();g.moveTo(w*0.5+Math.cos(a)*72,252-Math.sin(a)*66);g.lineTo(x,y-26);g.stroke()}
 g.fillStyle='#e8dcc0';g.strokeStyle='#2a1c10';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.5,262,104,112,0,0,7);g.fill();g.stroke();
 g.fillStyle='#7a8a94';g.beginPath();g.ellipse(w*0.5,244,58,64,0,0,7);g.fill();
 // huge hooked bluish-grey beak
 g.fillStyle='#5c6e7a';g.beginPath();g.moveTo(w*0.5-34,214);g.quadraticCurveTo(w*0.5,196,w*0.5+34,214);
 g.quadraticCurveTo(w*0.5+26,300,w*0.5,352);g.quadraticCurveTo(w*0.5-26,300,w*0.5-34,214);g.fill();g.stroke();
 for(const sd of[-1,1]){g.fillStyle='#8fb4c4';g.beginPath();g.arc(w*0.5+sd*56,238,17,0,7);g.fill();g.stroke();
  g.fillStyle='#120c08';g.beginPath();g.arc(w*0.5+sd*56,238,8,0,7);g.fill()}
 g.fillStyle='#ffffff';g.beginPath();g.ellipse(w*0.5,420,86,58,0,0,7);g.fill();g.stroke();
 g.textAlign='center';g.font='64px Anton, sans-serif';g.fillStyle='#2e5630';g.fillText('PHILIPPINE EAGLE',w/2,h*0.86);
 g.font='54px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('ONE CHICK / 2 YEARS',w/2,h*0.94);});
const MM={wingE:mat('#ffffff',0.95,0,texWingE),crest:mat('#ffffff',0.95,0,texCrest),
 darkBrown:mat('#3e2f20',0.95),midBrown:mat('#5c4630',0.95),buff:mat('#c8a878',0.95),
 white:mat('#f6f0e2',0.85),cream:mat('#e8dcc0',0.9),beak:mat('#5c6e7a',0.45),beakTip:mat('#2e3a42',0.4),
 eyeBlue:mat('#8fb4c4',0.25),pupil:mat('#120c08',0.25),legYellow:mat('#e8b81e',0.65),claw:mat('#17120e',0.45),
 moss:mat('#ffffff',0.98,0,texMoss),bark:mat('#ffffff',0.95,0,texBarkE),barkD:mat('#4a3826',0.95),
 leaf:mat('#2e6a34',0.98),leaf2:mat('#4e8a42',0.98),leaf3:mat('#6aa84e',0.98),fern:mat('#3e7e4a',0.98),
 wood:mat('#6e4a26',0.92),wood2:mat('#8a5e30',0.92),stump:mat('#9a7a52',0.95),
 black:mat('#17141a',0.6),steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),teal:mat('#0e7a6e',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 cloud:new THREE.MeshBasicMaterial({color:'#f4e9d2'}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function eagle(parent,x,z,s=1,ry=0,mode='perch',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.55,MM.wingE,0,0.78,-0.08,g);body.scale.set(0.85,0.95,1.15);
 const breast=sph(0.44,MM.white,0,0.6,0.3,g);breast.scale.set(0.62,0.92,0.62);
 const belly=sph(0.36,MM.white,0,0.34,0.24,g);belly.scale.set(0.56,0.72,0.56);
 const throat=sph(0.32,MM.white,0,1.04,0.36,g);throat.scale.set(0.7,0.88,0.62);
 for(const sd of[-1,1]){
  const spread=mode==='fly';
  const wg=new THREE.Group();wg.position.set(sd*0.42,1.05,0.05);g.add(wg);
  wg.rotation.z=spread?sd*-1.25:sd*0.1; if(spread)wg.rotation.y=sd*-0.25;
  const w1=sph(0.48,MM.wingE,sd*0.2,-0.3,-0.3,wg);w1.scale.set(0.42,1.1,1.3);w1.rotation.x=0.3;
  const under=sph(0.44,MM.white,sd*0.24,-0.34,-0.18,wg);under.scale.set(0.44,1.0,1.15);under.rotation.x=0.3;
  for(let rI=0;rI<3;rI++)for(let cI=0;cI<4;cI++){const sc=sph(0.17,(rI+cI)%2?MM.midBrown:MM.buff,sd*(0.36+cI*0.07),-0.08-rI*0.3,0.22-cI*0.24-rI*0.06,wg);
   sc.scale.set(0.45,0.75,1.15);sc.rotation.x=0.3}
  for(let f=0;f<5;f++){const prim=box(0.13,0.05,1.18,MM.darkBrown,sd*(0.28+f*0.1),-0.82-f*0.05,-0.8-f*0.1,wg);
   prim.rotation.x=0.42;prim.rotation.y=sd*f*0.09;
   const pt=box(0.13,0.055,0.22,MM.cream,sd*(0.28+f*0.1),-1.06-f*0.05,-1.3-f*0.1,wg);pt.rotation.x=0.42}}
 // long barred tail
 for(let i=-2;i<=2;i++){const tf=box(0.15,0.05,1.05,i%2?MM.midBrown:MM.darkBrown,i*0.13,0.58,-1.05,g);
  tf.rotation.x=0.3;tf.rotation.y=i*0.06;
  for(const [by,bz] of [[0.56,-1.08],[0.47,-1.32],[0.4,-1.52]]){const tb=box(0.15,0.055,0.17,MM.cream,i*0.14,by,bz,g);tb.rotation.x=0.3}}
 // head: buff crest spikes + grey-blue face + huge hooked beak + blue-grey eyes
 const headG=new THREE.Group();headG.position.set(0,1.32,0.48);headG.scale.setScalar(1.18);g.add(headG);TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(mode==='hunt')headG.rotation.x=0.35;
 const head=sph(0.34,MM.cream,0,0.02,0,headG);head.scale.set(0.9,0.95,0.95);
 const faceM=sph(0.22,MM.beak,0,0.02,0.14,headG);faceM.scale.set(0.55,0.72,0.55);
 for(let rI=0;rI<2;rI++)for(let i=0;i<16;i++){const a=Math.PI*(0.03+0.94*i/15),rr=0.37-rI*0.07;
  const spike=mesh(new THREE.ConeGeometry(0.042,0.44-rI*0.11,6),[MM.crest,MM.buff,MM.darkBrown][(i+rI)%3],
   Math.cos(a)*rr,0.08+Math.sin(a)*rr,-0.08-rI*0.1,headG);
  spike.rotation.z=a-Math.PI/2;spike.rotation.x=-0.58}
 for(const sd of[-1,1]){const ruff=sph(0.2,MM.cream,sd*0.27,-0.16,0.05,headG);ruff.scale.set(0.62,1.15,0.8)}
 for(let i=0;i<9;i++){const spike=mesh(new THREE.ConeGeometry(0.05,0.5,6),MM.buff,
   (i-4)*0.09,0.02-Math.abs(i-4)*0.04,-0.34,headG);spike.rotation.x=1.15;spike.rotation.z=(i-4)*0.16}
 const beakBase=sph(0.16,MM.beak,0,0.14,0.3,headG);beakBase.scale.set(0.72,0.95,0.9);
 limbTube(headG,[[0,0.22,0.28],[0,0.08,0.46],[0,-0.1,0.5],[0,-0.34,0.4]],0.095,MM.beak);
 const btip=mesh(new THREE.ConeGeometry(0.1,0.36,10),MM.beakTip,0,-0.44,0.37,headG);btip.rotation.x=2.85;
 limbTube(headG,[[0,-0.16,0.3],[0,-0.26,0.44],[0,-0.32,0.42]],0.065,MM.beakTip);
 for(const sd of[-1,1]){
  sph(0.078,MM.eyeBlue,sd*0.2,0.1,0.27,headG);
  sph(0.04,MM.pupil,sd*0.2,0.1,0.335,headG);
  const hi=sph(0.017,MM.white,sd*0.2-0.025,0.15,0.355,headG);hi.castShadow=false;
  const brow=box(0.24,0.07,0.1,MM.buff,sd*0.2,0.22,0.27,headG);brow.rotation.z=sd*-0.3;brow.rotation.x=-0.2}
 // powerful yellow legs + black talons gripping
 for(const sd of[-1,1]){
  const thigh=sph(0.2,MM.white,sd*0.24,0.34,0.18,g);thigh.scale.set(0.8,1.1,0.9);
  cyl(0.078,0.088,0.36,MM.legYellow,sd*0.24,0.16,0.2,g,10);
  for(const [tx,tz,ta] of [[-0.1,0.24,0.4],[0.02,0.3,0],[0.12,0.22,-0.4],[0,-0.18,3.14]]){
   const toe=cyl(0.047,0.056,0.37,MM.legYellow,sd*0.24+tx,0.04,0.2+tz,g,8);
   toe.rotation.x=Math.PI/2;toe.rotation.y=ta;
   const cl=mesh(new THREE.ConeGeometry(0.046,0.27,7),MM.claw,sd*0.24+tx*1.9,0.035,0.2+tz*1.75,g);
   cl.rotation.x=Math.PI/2+(tz>0?0.55:-0.55+Math.PI)}}
 if(mode==='nest'){
  const chick=new THREE.Group();chick.position.set(0.85,0,0.75);g.add(chick);
  const cb=sph(0.34,MM.white,0,0.34,0,chick);cb.scale.set(0.9,0.95,1.0);
  sph(0.24,MM.cream,0,0.72,0.22,chick);
  for(let i=0;i<10;i++){const a=Math.PI*i/9;const sp=mesh(new THREE.ConeGeometry(0.04,0.26,6),MM.buff,Math.cos(a)*0.22,0.82+Math.sin(a)*0.2,0.1,chick);sp.rotation.z=a-Math.PI/2}
  limbTube(chick,[[0,0.72,0.4],[0,0.62,0.56],[0,0.48,0.52]],0.06,MM.beak);
  for(const sd of[-1,1]){sph(0.045,MM.eyeBlue,sd*0.13,0.78,0.38,chick);sph(0.024,MM.pupil,sd*0.13,0.78,0.42,chick)}}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function rainTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.22,0.42,4.6,MM.bark,0,2.3,0,g,10);
 for(let i=0;i<4;i++){const br=cyl(0.07,0.13,2.2,MM.barkD,(i%2?1:-1)*0.8,3.6+i*0.4,(rnd()-0.5)*0.8,g,8);
  br.rotation.z=(i%2?-1:1)*1.05;br.rotation.y=rnd()*0.8}
 for(let i=0;i<8;i++){const c=sph(1.05-i*0.07,[MM.leaf,MM.leaf2,MM.leaf3][i%3],(rnd()-0.5)*1.7,4.6+i*0.42,(rnd()-0.5)*1.3,g);c.scale.y=0.68}
 for(let i=0;i<5;i++){const vine=cyl(0.025,0.025,2.4,MM.fern,(rnd()-0.5)*2.2,3.4,(rnd()-0.5)*1.4,g,6);vine.rotation.z=(rnd()-0.5)*0.2}
 return g}
function skyFill(parent){
 // bukit hutan jauh (lapisan belakang, bukan langit kosong)
 for(const [hx,hr,hm] of [[-10,10,MM.leaf],[2,12,MM.fern],[13,9,MM.leaf]]){
  const hill=sph(hr,hm,hx,-1.2,-21,parent);hill.scale.set(1.35,0.52,0.55);hill.castShadow=false;hill.receiveShadow=false}
 // ridge kanopi menyambung horizon
 for(let i=0;i<14;i++){const c=sph(1.75,[MM.leaf,MM.leaf2,MM.leaf3][i%3],-14.5+i*2.2,3.1+((i*37)%3)*0.55,-14.8-(i%2)*1.1,parent);
  c.scale.y=0.72;c.castShadow=false}
 // kanopi tengah sisi kiri/kanan
 for(const sd of[-1,1])for(let i=0;i<4;i++){const c=sph(1.25-i*0.12,[MM.leaf2,MM.leaf,MM.leaf3][i%3],sd*(7.6-i*0.5),4.9+i*0.5,-7.5-i*0.8,parent);c.scale.y=0.7;c.castShadow=false}
 // awan berlapis krem (3 kedalaman)
 for(const [cx,cy,cz,cs] of [[-8,9.6,-19,1.25],[0.5,11.2,-21,1.5],[8.5,9.2,-19,1.2],[-5,7.9,-15.5,0.95],[5.5,8.5,-16.5,1.0],[-11,7.2,-14.5,0.85],[11,7.6,-14.5,0.85],[0,8.8,-17,0.9]]){
  const cl=new THREE.Group();cl.position.set(cx,cy,cz);cl.scale.setScalar(cs);parent.add(cl);
  for(let k=0;k<6;k++){const b=sph(0.85+((k*29)%3)*0.3,MM.cloud,k*0.95-2.4,((k*41)%3)*0.28-0.25,((k*17)%3)*0.4-0.4,cl);
   b.scale.set(1.25,0.42,0.8);b.castShadow=false;b.receiveShadow=false}
  const shade=sph(1.5,MM.cloud,0,-0.42,0.2,cl);shade.scale.set(1.7,0.3,0.8);shade.castShadow=false;shade.receiveShadow=false}
 // burung jauh siluet V
 for(let i=0;i<6;i++){const bg=new THREE.Group();bg.position.set(-8+i*3.1,6.4+((i*53)%3)*0.8,-13.5-(i%2)*1.6);parent.add(bg);
  for(const sd of[-1,1]){const w=box(0.62,0.045,0.16,MM.darkBrown,sd*0.3,0.08,0,bg);w.rotation.z=sd*0.42;w.castShadow=false}
  const bd=sph(0.11,MM.darkBrown,0,0,0,bg);bd.scale.set(0.7,0.7,1.6);bd.castShadow=false;
  LEAPERS.push({g:bg,x:bg.position.x,y:bg.position.y,ph:i*1.7})}
 // daun framing pojok atas (foreground, tidak menutup tengah)
 for(const sd of[-1,1])for(let i=0;i<3;i++){const c=sph(0.95-i*0.16,[MM.leaf2,MM.leaf3,MM.leaf][i],sd*(5.4-i*0.75),5.9-i*0.45,-2.6-i*0.5,parent);c.scale.y=0.62;c.castShadow=false}
}
function forestFloor(parent,edge=false){
 skyFill(parent);
 const ground=box(28,0.4,17,MM.moss,0,-0.22,-3.5,parent);ground.castShadow=false;
 for(let i=0;i<52;i++){const tx=-12+rnd()*24,tz=-8+rnd()*10.5;
  if(Math.abs(tx)<3.6&&tz>-2.8)continue;
  const tu=mesh(new THREE.ConeGeometry(0.3+rnd()*0.24,0.6+rnd()*0.5,8),i%2?MM.fern:MM.leaf2,tx,0.26,tz,parent);
  tu.rotation.z=(rnd()-0.5)*0.3}
 for(let i=0;i<14;i++){const r=sph(0.2+rnd()*0.42,i%2?MM.bark:MM.stump,-11+rnd()*22,0.09,-2.4-rnd()*5.5,parent);r.scale.y=0.6}
 rainTree(parent,-8.8,-8.6,1.25);rainTree(parent,9.4,-9.2,1.35);rainTree(parent,-12.2,-6,1.0);
 rainTree(parent,12.6,-6.4,1.05);rainTree(parent,-4.6,-11.5,1.5);rainTree(parent,5.2,-12,1.55);
 if(edge){for(let i=0;i<6;i++){const st=cyl(0.42,0.55,0.55,MM.stump,-7.5+i*2.9,0.28,-7.6-(i%2)*1.1,parent,12);
   cyl(0.4,0.4,0.06,MM.cream,-7.5+i*2.9,0.58,-7.6-(i%2)*1.1,parent,12)}
  const log=cyl(0.34,0.4,5.2,MM.bark,4.8,0.36,-5.9,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=0.3}
 for(let i=0;i<10;i++){const lf=sph(0.07,MM.leaf3,-7+rnd()*14,2.8+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.035+rnd()*0.04,MM.glow,-6+rnd()*12,0.7+rnd()*3.0,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function perchBranch(parent,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const br=cyl(0.14,0.2,4.6,MM.bark,0,0,0,g,10);br.rotation.z=Math.PI/2;
 for(let i=0;i<7;i++){const lf=sph(0.34,[MM.leaf,MM.leaf2,MM.leaf3][i%3],-2+i*0.65,0.24,(rnd()-0.5)*0.7,g);lf.scale.y=0.55}
 return g}
// SET A x0 rainforest perch hook
const setA=new THREE.Group();scene.add(setA);
{forestFloor(setA);
 perchBranch(setA,0.38,1.15,-4.4,-0.1);
 eagle(setA,0.38,-4.4,1.5,-0.15,'perch',1.32);
 eagle(setA,-4.9,-6.2,0.95,0.5,'perch',0.85);
 perchBranch(setA,-4.9,0.68,-6.2,0.4);
 board('ONE CHICK / 2 YEARS?!',-5.7,4.7,-4.2,0.16,1.3,setA,'BOTH PARENTS ALL-IN');
 board('PHILIPPINE EAGLE',5.7,4.7,-4.2,-0.16,1.3,setA,'NATIONAL BIRD');
 board('ENDEMIC FORESTS',0,6.9,-11.0,0,1.35,setA,'ONLY THE PHILIPPINES')}
// SET B x+40 canopy hunt
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forestFloor(setB);
 eagle(setB,0.4,-4.6,1.45,-0.15,'fly',1.9);
 eagle(setB,-4.6,-5.8,1.0,0.45,'hunt',0.95);
 perchBranch(setB,-4.6,0.78,-5.8,0.3);
 for(let i=0;i<5;i++){const prey=new THREE.Group();prey.position.set(4.6+i*0.85,2.6+((i*37)%3)*0.55,-6.4-i*0.4);setB.add(prey);
  const pb=sph(0.2,i%2?MM.teal:MM.yellow,0,0,0,prey);pb.scale.set(0.8,0.75,1.25);
  sph(0.13,MM.white,0,0.14,0.24,prey);
  for(const sd of[-1,1]){const pw=box(0.55,0.04,0.3,MM.darkBrown,sd*0.32,0.12,-0.05,prey);pw.rotation.z=sd*-0.45}
  LEAPERS.push({g:prey,x:prey.position.x,y:prey.position.y,ph:i*1.3})}
 board('NOT ONLY MONKEYS',-5.7,4.7,-4.2,0.16,1.3,setB,'VARIED FOREST PREY');
 board('BROAD WINGS',5.7,4.7,-4.2,-0.16,1.3,setB,'BETWEEN THE TREES');
 board('PERCH, THEN LAUNCH',0,6.9,-11.0,0,1.35,setB,'CANOPY HUNTER')}
// SET C x+80 nest family generic (bukan lokasi asli)
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forestFloor(setC);
 const nest=new THREE.Group();nest.position.set(1.6,0,-5.2);setC.add(nest);
 cyl(0.3,0.5,2.2,MM.bark,0,1.1,0,nest,10);
 for(let i=0;i<16;i++){const tw=cyl(0.045,0.06,2.6,MM.wood2,(rnd()-0.5)*0.7,2.32+(i%3)*0.09,(rnd()-0.5)*0.7,nest,7);
  tw.rotation.z=Math.PI/2+(rnd()-0.5)*0.35;tw.rotation.y=rnd()*3.14}
 const bowl=cyl(1.25,0.8,0.42,MM.wood,0,2.28,0,nest,18);
 eagle(setC,1.1,-5.0,1.4,-0.3,'nest',2.52);
 eagle(setC,-3.9,-5.6,1.1,0.45,'perch',1.05);
 perchBranch(setC,-3.9,0.88,-5.6,0.35);
 board('MONOGAMOUS PAIR',-5.7,4.7,-4.2,0.16,1.3,setC,'LONG-TERM BOND');
 board('YEAR 1 ... YEAR 2',5.7,4.7,-4.2,-0.16,1.3,setC,'ONE OFFSPRING');
 board('FLEDGE 4-5 MONTHS',0,6.9,-11.0,0,1.35,setC,'THEN 1.5 YEARS NEARBY')}
// SET D x+120 forest edge + estimates + guards
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forestFloor(setD,true);
 eagle(setD,3.2,-4.2,1.35,-0.2,'perch',1.15);
 perchBranch(setD,3.2,0.98,-4.2,-0.2);
 eagle(setD,-5.2,-6.4,0.9,0.5,'fly',2.0);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#5e9440';
  g.beginPath();g.ellipse(360,180,72,150,0.35,0,7);g.fill();
  g.beginPath();g.ellipse(430,420,58,66,0.4,0,7);g.fill();
  g.beginPath();g.ellipse(500,500,46,54,-0.3,0,7);g.fill();
  g.beginPath();g.ellipse(330,620,150,92,0.15,0,7);g.fill();
  g.fillStyle='#e85a10';for(const [x,y] of [[360,180],[430,420],[500,500],[330,620]]){g.beginPath();g.arc(x,y,15,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='50px Anton, sans-serif';g.fillText('PHILIPPINES',w/2,716);
  g.font='34px Anton, sans-serif';g.fillText('LUZON SAMAR LEYTE MINDANAO',w/2,66)});
 const map=mesh(new THREE.PlaneGeometry(3.4,4.1),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.4,3.8,-8.9,setD);map.castShadow=false;
 box(3.6,4.3,0.12,MM.wood,-6.4,3.8,-9.08,setD);
 board('CRITICALLY ENDANGERED',5.7,4.7,-4.2,-0.16,1.3,setD,'IUCN RED LIST');
 board('2018: 180-500 ADULTS',-5.7,4.7,-4.2,0.16,1.3,setD,'IUCN ASSESSMENT');
 board('2023 MODEL: ~392 PAIRS',0,6.9,-11.0,0,1.35,setD,'ESTIMATES DIFFER')}

// panel elang digenggam Lina
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48).addScaledVector(sd,0.34);P.y=1.0;
 panel.scale.setScalar(0.5);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.22).add(V(0,-0.4,0)),dirW(c,1,-0.4,0.3))}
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
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.62);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.36,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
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
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["ONE CHICK, TWO YEARS?!", 285, 72, "#ffe36b"], ["TWO WHOLE YEARS?!", 285, 76, "#ffffff"], ["BECAUSE: ALL-IN PARENTS", 285, 60, "#7ff2e2"], ["NOT ONLY MONKEYS!", 285, 76, "#ffe36b"], ["A LION MANE?!", 285, 76, "#ffffff"], ["SHAGGY CREST, BLUE EYES", 285, 60, "#7ff2e2"], ["HUGE HOOKED BEAK", 285, 76, "#ff9a5a"], ["SOAR OVER PLAINS?", 285, 76, "#ffffff"], ["BETWEEN RAINFOREST TREES", 285, 60, "#7ff2e2"], ["PERCH, THEN LAUNCH!", 285, 76, "#ffe36b"], ["ONE MATE FOR LIFE?", 285, 76, "#ffffff"], ["MONOGAMOUS PAIR", 285, 76, "#7ff2e2"], ["ONE OFFSPRING", 285, 76, "#ffe36b"], ["TEENAGER WITH WINGS?!", 285, 66, "#ffffff"], ["FLEDGE: 4-5 MONTHS", 285, 76, "#7ff2e2"], ["1.5 MORE YEARS NEARBY", 285, 66, "#ffe36b"], ["LOSE ONE ADULT?!", 285, 76, "#ff9a7a"], ["REPLACEMENT IS SLOW", 285, 72, "#ffffff"], ["CRITICALLY ENDANGERED", 285, 66, "#ff9a7a"], ["HOW MANY LEFT?", 285, 76, "#ffffff"], ["ESTIMATES DIFFER!", 285, 76, "#7ff2e2"], ["2018: 180-500 ADULTS", 285, 66, "#ffe36b"], ["ALMOST GONE?!", 285, 76, "#ffffff"], ["2023: ~392 PAIRS", 285, 76, "#7ff2e2"], ["~784 MATURE BIRDS", 285, 76, "#ffe36b"], ["FOREST DISAPPEARING?", 285, 72, "#ffffff"], ["LOGGING + FARMS", 285, 76, "#ff9a7a"], ["CONFLICT RISK RISES", 285, 72, "#ffe36b"], ["STILL SHOT?!", 285, 76, "#ffffff"], ["SHOOTING + TRAPPING", 285, 72, "#ff9a7a"], ["LOCAL GUARDS PROTECT", 285, 66, "#7ff2e2"], ["THE FOREST IS THE CROWN", 285, 60, "#ffe36b"], ["PROTECT OLD-GROWTH FOREST", 285, 56, "#7ff2e2"], ["ONE FOREST MUST STAND", 285, 66, "#ffe36b"], ["I BELIEVE IT NOW!", 285, 76, "#ffffff"], ["ONE CHICK, TWO YEARS", 285, 72, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,40,80,80,80,80,80,80,120,120,120,120,120,120,120,120,120,120,120,120,0,0]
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
  if(li===0){place(maya,-0.38,1.05,0.08);finn.root.visible=false}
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
  if(li!==35&&li!==0&&ak!==6)holdMagnifier(finn);
  if(off===120||off===80||li%4===1){place(guide,off+(li%8<4?-3.4:3.4),0.25,li%8<4?0.45:-0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0)camHero(t,li,V(-0.1,1.4,5.3),V(0,1.5,4.85),V(0,1.2,-2),V(0.02,1.27,-2.2));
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
const KEYWORDS=new Set(["eagle", "chick", "two", "years", "because", "parents", "endemic", "philippine", "monkey-eating", "monkeys", "prey", "lion", "mane", "crown", "shaggy", "crest", "blue-grey", "eyes", "massive", "beak", "yellow", "legs", "broad", "wings", "maneuver", "rainforest", "perch", "launches", "canopy", "partner", "monogamous", "territories", "single", "offspring", "breeding", "teenager", "fledges", "months", "disaster", "replacement", "slow", "iucn", "critically", "endangered", "estimates", "2018", "180", "500", "2023", "392", "784", "logging", "farms", "forest", "conflict", "shot", "shooting", "trapping", "guards", "communities", "protect", "old-growth", "national", "subscribe", "share"]);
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
 const edge=clamp((Math.abs(hn0.x)-0.42)/0.3);
 let w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92*[0.65,0.95,0.55,1,0.8][li%5];
 if(li===0)w=0;
 if(li%3===2)w=Math.max(w*0.45,0.35);
 if(TYPES[li]==='crane')w=Math.max(w*0.45,0.4);
 if(Math.abs(hn0.x)>0.72)w=Math.max(w,0.88); // speaker terpotong tepi wajib ditarik utuh
 const need=w>0.02;
 if(need){const distK=[1.12,0.92,1.3,0.85,1.05][li%5];
  const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed)*distK);pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=[0.18,0.42,0.3,0.12,0.36][li%5];
  const right0=V(1,0,0).applyQuaternion(camera.quaternion);
  upper.addScaledVector(right0,[-0.55,0.5,0,-0.75,0.65][li%5]*0.35);
  look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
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
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.3;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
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
