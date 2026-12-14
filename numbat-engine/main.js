// Video 264 Numbat — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#9cc4dc');
scene.fog=new THREE.Fog('#c4d4b8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.66;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const finn=SR.build({...base,jacket:'#b84a2a',jacket2:'#8a3418',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=264;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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












































// ===== Video 264 sets ref ref-photos/: numbat profil garis putih-hitam rump, moncong runcing,
// garis mata gelap, telinga tegak, ekor bottlebrush melengkung, lidah lengket ke galeri rayap =====
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b89a6e';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#c8aa7c','#a8885c','#d4bc90','#8a6e48','#6e7a42'][i%5];g.globalAlpha=0.6;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*16,2+rnd()*7,rnd()*3,0,7);g.fill()}g.globalAlpha=1},7,7);
const texLitter2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a5c38';g.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){g.fillStyle=['#8a6a42','#6a4e2e','#9a7a4a','#5a6a38','#a8885c'][i%5];g.globalAlpha=0.75;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,7+rnd()*22,3+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},6,6);
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a7a52';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){g.strokeStyle=['#8a6a44','#aa8a5e','#7a5c3a','#b89a6e','#6e5234'][i%5];g.globalAlpha=0.65;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+rnd()*18,y+(rnd()-0.5)*7);g.stroke()}g.globalAlpha=1},3,2);
const texBarkPale=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#cbb99a';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#b8a07e','#dcc8a8','#a8906c','#8a7452','#e4d4b4'][i%5];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*18,16+rnd()*52,0,0,7);g.fill()}g.globalAlpha=1},2,4);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ecd8';g.fillRect(0,0,w,h);g.strokeStyle='#1c2a3a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // ground + gallery
 g.fillStyle='#c8aa7c';g.fillRect(0,470,w,90);
 g.strokeStyle='#6e5234';g.lineWidth=10;g.beginPath();g.moveTo(330,470);g.quadraticCurveTo(400,520,470,512);g.stroke();
 for(let i=0;i<14;i++){g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(360+i*8,500+((i*29)%3)*9,7,4,0.4,0,7);g.fill()}
 // bushy tail curving up-left
 g.strokeStyle='#5a4630';g.lineCap='round';
 for(let i=0;i<9;i++){g.lineWidth=15-i;g.beginPath();g.moveTo(150,360);g.quadraticCurveTo(70,300-i*5,44,190-i*4);g.stroke()}
 g.strokeStyle='#c8b090';for(let i=0;i<6;i++){g.lineWidth=5;g.beginPath();g.moveTo(150,356);g.quadraticCurveTo(80,292-i*6,56,196-i*4);g.stroke()}
 // elongated body profile, reddish mid
 g.fillStyle='#a87a4a';g.strokeStyle='#2a1c10';g.lineWidth=6;
 g.beginPath();g.ellipse(262,356,150,76,-0.06,0,7);g.fill();g.stroke();
 // grey forequarters
 g.fillStyle='#9a8a72';g.beginPath();g.ellipse(356,344,76,64,-0.1,0,7);g.fill();
 // white+black rump bars (diagonal bands)
 for(let i=0;i<6;i++){const bx=138+i*30;
  g.strokeStyle='#1c1410';g.lineWidth=17;g.beginPath();g.moveTo(bx,292+i*3);g.quadraticCurveTo(bx-12,356,bx-4,424);g.stroke();
  g.strokeStyle='#ffffff';g.lineWidth=11;g.beginPath();g.moveTo(bx+13,294+i*3);g.quadraticCurveTo(bx+1,356,bx+9,422);g.stroke()}
 // legs pale + claws
 g.strokeStyle='#cbb490';g.lineWidth=20;
 for(const lx of[196,238,352,392]){g.beginPath();g.moveTo(lx,414);g.lineTo(lx-4,478);g.stroke();
  g.strokeStyle='#3a2a1a';g.lineWidth=5;for(const dx of[-10,0,10]){g.beginPath();g.moveTo(lx-4,480);g.lineTo(lx+dx,494);g.stroke()}
  g.strokeStyle='#cbb490';g.lineWidth=20}
 // pointed head + snout + eye stripe + erect ear
 g.fillStyle='#a8885e';g.strokeStyle='#2a1c10';g.lineWidth=6;
 g.beginPath();g.moveTo(392,300);g.quadraticCurveTo(452,308,500,348);g.quadraticCurveTo(452,372,404,384);
 g.quadraticCurveTo(376,344,392,300);g.fill();g.stroke();
 g.fillStyle='#8a6a44';g.beginPath();g.moveTo(404,302);g.lineTo(420,246);g.lineTo(448,300);g.closePath();g.fill();g.stroke();
 g.fillStyle='#e8c8a8';g.beginPath();g.moveTo(414,296);g.lineTo(422,262);g.lineTo(438,296);g.closePath();g.fill();
 g.strokeStyle='#1c1410';g.lineWidth=13;g.beginPath();g.moveTo(398,336);g.quadraticCurveTo(448,340,492,350);g.stroke();
 g.fillStyle='#14100c';g.beginPath();g.arc(428,330,9,0,7);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(431,327,3,0,7);g.fill();
 // sticky tongue to gallery
 g.strokeStyle='#d86a7a';g.lineWidth=9;g.beginPath();g.moveTo(498,354);g.quadraticCurveTo(486,430,430,492);g.stroke();
 g.textAlign='center';g.font='80px Anton, sans-serif';g.fillStyle='#14161a';g.fillText('NUMBAT',w/2,h*0.905);
 g.font='42px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('20,000 TERMITES?!',w/2,h*0.968);});
const MM={fur:mat('#ffffff',0.98,0,texFur),furR:mat('#a87a4a',0.98),furG:mat('#9a8a72',0.98),
 dark:mat('#241812',0.95),white:mat('#ffffff',0.9),cream:mat('#e8dcc0',0.9),pale:mat('#cbb490',0.95),
 tongue:mat('#d86a7a',0.35),eye:mat('#0e0c0a',0.25),nose:mat('#2a1c14',0.4),
 sand:mat('#ffffff',1,0,texSand),litter:mat('#ffffff',1,0,texLitter2),barkP:mat('#ffffff',0.95,0,texBarkPale),barkD:mat('#5a4630',0.98),
 leaf:mat('#4e6e38',0.98),leaf2:mat('#5f7f42',0.98),leaf3:mat('#7a9452',0.98),dry:mat('#c2b078',0.98),
 wood:mat('#7a5630',0.95),wood2:mat('#966e3c',0.95),soil:mat('#8a6e48',0.98),soilD:mat('#5f4830',0.98),
 rock:mat('#9a8f7e',0.95),hill:mat('#5d7a48',0.98),hill2:mat('#6e8a54',0.98),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),red:mat('#d93a2b',0.6),
 termite:mat('#e8dcc0',0.7),termiteH:mat('#b89a6e',0.7),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,20,r,7),material,0,0,0,parent);return m}
function numbat(parent,x,z,s=1,ry=0,mode='forage',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // elongated low body, profile/diagonal (ref), head toward +Z
 const body=sph(0.5,MM.fur,0,0.62,-0.08,g);body.scale.set(0.64,0.68,1.38);
 const rump=sph(0.46,MM.furR,0,0.66,-0.52,g);rump.scale.set(0.66,0.68,0.95);
 const fore=sph(0.42,MM.furG,0,0.64,0.38,g);fore.scale.set(0.58,0.60,0.95);
 const belly=sph(0.42,MM.cream,0,0.42,0.02,g);belly.scale.set(0.52,0.42,1.35);
 // white+black rump bars: flattened torus arcs hugging rump
 for(let i=0;i<6;i++){const bz=-0.88+i*0.17,br=0.34-Math.abs(i-2.2)*0.018;
  const blk=mesh(new THREE.TorusGeometry(br,0.045,8,22,Math.PI*1.25),MM.dark,0,0.64,bz,g);
  blk.rotation.z=Math.PI*0.88;blk.scale.set(0.92,1.0,1);
  const wht=mesh(new THREE.TorusGeometry(br,0.034,8,22,Math.PI*1.25),MM.white,0,0.64,bz+0.075,g);
  wht.rotation.z=Math.PI*0.88;wht.scale.set(0.92,1.0,1)}
 // bushy bottlebrush tail curving up behind (layered tubes, not cone)
 for(let i=0;i<9;i++){const a=(i-4)*0.09;
  limbTube(g,[[a*0.4,0.72,-0.88],[a*1.1,0.98,-1.32],[a*1.5,1.38,-1.62]],0.042-Math.abs(i-4)*0.004,i%2?MM.barkD:MM.furR)}
 for(let i=0;i<7;i++){const tt=i/6,fx=Math.sin(tt*2.2)*0.05;
  const fl=sph(0.16-tt*0.03,i%2?MM.furR:MM.pale,fx,0.82+tt*0.58,-1.02-tt*0.58,g);fl.scale.set(0.85,1.15,1.25)}
 // legs short pale, feet+claws on ground
 for(const [lx,lz] of [[-0.24,0.48],[0.24,0.48],[-0.27,-0.58],[0.27,-0.58]]){
  limbTube(g,[[lx,0.5,lz],[lx*1.08,0.26,lz+0.03],[lx*1.08,0.07,lz+0.06]],0.11,MM.pale);
  const foot=sph(0.11,MM.pale,lx*1.08,0.055,lz+0.13,g);foot.scale.set(0.8,0.4,1.5);
  for(const dx of[-0.055,0,0.055]){const cl=mesh(new THREE.ConeGeometry(0.02,0.11,7),MM.dark,lx*1.08+dx,0.04,lz+0.27,g);cl.rotation.x=Math.PI/2.3}}
 // head: wedge + long pointed snout, eye stripe, erect ears
 const headG=new THREE.Group();headG.position.set(0,0.78,0.72);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(mode==='forage')headG.rotation.x=0.42;
 if(mode==='alert')headG.rotation.x=-0.12;
 const head=sph(0.34,MM.fur,0,0.02,0.02,headG);head.scale.set(0.64,0.70,1.05);
 const snout=mesh(new THREE.ConeGeometry(0.16,0.62,14),MM.furG,0,-0.05,0.42,headG);
 snout.rotation.x=Math.PI/2+0.16;snout.scale.set(0.72,1,0.8);
 sph(0.045,MM.nose,0,-0.10,0.72,headG);
 for(const sd of[-1,1]){
  const ear=mesh(new THREE.ConeGeometry(0.11,0.34,10),MM.furR,sd*0.15,0.30,-0.10,headG);
  ear.rotation.z=sd*-0.18;ear.scale.set(0.55,1,0.9);
  const inner=mesh(new THREE.ConeGeometry(0.06,0.22,8),MM.cream,sd*0.17,0.29,-0.04,headG);inner.rotation.z=sd*-0.18;
  sph(0.042,MM.eye,sd*0.165,0.07,0.20,headG);
  const hi=sph(0.014,MM.white,sd*0.165-0.012,0.10,0.235,headG);hi.castShadow=false;
  const stripe=sph(0.09,MM.dark,sd*0.175,0.03,0.34,headG);stripe.scale.set(0.22,0.34,2.1);stripe.rotation.x=0.15}
 // sticky tongue from snout tip down to gallery (forage) / short flick (alert)
 if(mode==='forage')limbTube(headG,[[0,-0.12,0.70],[0.02,-0.42,0.88],[0.05,-0.72,0.96]],0.028,MM.tongue);
 else limbTube(headG,[[0,-0.12,0.70],[0.03,-0.20,0.98]],0.026,MM.tongue);
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function termites(parent,x,z,n=16,s=1){const g=new THREE.Group();g.position.set(x,0.03,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<n;i++){const tx=(rnd()-0.5)*1.1,tz=(rnd()-0.5)*0.8,ry=rnd()*3.14;
  const b=sph(0.045,MM.termite,tx,0.03,tz,g);b.scale.set(0.7,0.55,1.6);b.rotation.y=ry;
  sph(0.032,MM.termiteH,tx+Math.sin(ry)*0.075,0.04,tz+Math.cos(ry)*0.075,g)}
 return g}
function gallery(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const mound=sph(0.72,MM.soil,0,0.02,0,g);mound.scale.set(1.2,0.42,0.95);
 const hole=cyl(0.34,0.42,0.1,MM.soilD,0,0.16,0.1,g,18);
 const rim=mesh(new THREE.TorusGeometry(0.36,0.07,8,20),MM.soil,0,0.18,0.1,g);rim.rotation.x=Math.PI/2;
 for(let i=0;i<7;i++){const r=sph(0.09+rnd()*0.09,MM.rock,(rnd()-0.5)*1.7,0.06,(rnd()-0.5)*1.2,g);r.scale.y=0.55}
 termites(g,0,0.12,18,1.15);
 return g}
function hollowLog(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const log=cyl(0.52,0.58,3.4,MM.barkD,0,0.52,0,g,18);log.rotation.z=Math.PI/2;
 const mouth=cyl(0.38,0.38,0.12,MM.dark,1.72,0.52,0,g,20);mouth.rotation.z=Math.PI/2;
 const rim=mesh(new THREE.TorusGeometry(0.42,0.09,9,22),MM.wood,1.74,0.52,0,g);rim.rotation.y=Math.PI/2;
 for(let i=0;i<6;i++){const br=limbTube(g,[[-1.4+i*0.55,0.85,0.2],[-1.2+i*0.55,1.35,0.55]],0.05,MM.barkD)}
 for(let i=0;i<8;i++){const lf=sph(0.17,[MM.leaf,MM.leaf2,MM.dry][i%3],-1.5+i*0.42,0.12,0.75+((i*37)%3)*0.22,g);lf.scale.set(1.25,0.3,0.8)}
 return g}
function gumTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 limbTube(g,[[0,0,0],[0.18,2.2,0.1],[0.42,4.4,0.16]],0.20,MM.barkP);
 limbTube(g,[[0.3,3.2,0.12],[-0.9,4.6,0.5],[-1.9,5.3,0.8]],0.09,MM.barkP);
 limbTube(g,[[0.38,3.9,0.15],[1.5,5.0,-0.3],[2.5,5.6,-0.6]],0.08,MM.barkP);
 for(let i=0;i<11;i++){const a=i/11*6.28;
  const c=sph(0.72,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.55+0.4,5.75+((i*37)%3)*0.24,Math.sin(a)*1.05,g);
  c.scale.set(1.25,0.42,0.95);c.rotation.y=a}
 const top=sph(0.95,MM.leaf2,0.4,6.25,0,g);top.scale.set(1.35,0.45,1.05);
 return g}
function shrub(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<8;i++){const a=i/8*6.28;
  limbTube(g,[[0,0.04,0],[Math.cos(a)*0.4,0.42,Math.sin(a)*0.4],[Math.cos(a)*0.72,0.66,Math.sin(a)*0.72]],0.032,MM.barkD);
  const lf=sph(0.24,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*0.66,0.72,Math.sin(a)*0.66,g);lf.scale.set(1.2,0.5,0.85)}
 return g}
function woodland(parent,kind='camp'){
 const ground=box(32,0.4,19,kind==='floor'?MM.litter:MM.sand,0,-0.22,-3.5,parent);ground.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.032,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1700);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<270&&bi<1700;i++){const tx=-14+rnd()*28,tz=-10+rnd()*13;
   if(Math.abs(tx)<2.7&&tz>-1.7)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1700;b++){const hgt=0.36+rnd()*0.58;
    dummy.position.set(tx+(rnd()-0.5)*0.38,0,tz+(rnd()-0.5)*0.38);
    dummy.rotation.set((rnd()-0.5)*0.65,rnd()*3.14,(rnd()-0.5)*0.65);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#8a9452','#6e7a42','#a8a05e','#5f7038','#c2b078'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<16;i++){const r=sph(0.16+rnd()*0.4,i%2?MM.rock:MM.soil,-12.5+rnd()*25,0.07,-2.8-rnd()*6.2,parent);r.scale.y=0.55}
 for(let i=0;i<9;i++)shrub(parent,(i<5?-11.5+i*2.1:4.4+(i-5)*2.1)+(rnd()-0.5),-8.4-rnd()*2.0,0.75+rnd()*0.45);
 shrub(parent,-5.8,-2.4,0.85);shrub(parent,6.4,-2.8,0.95);
 gumTree(parent,-9.6,-9.4,1.05);gumTree(parent,10.2,-9.8,1.2);gumTree(parent,-13.6,-6.0,0.9);gumTree(parent,13.8,-6.4,0.95);
 gumTree(parent,-6.6,-12.0,1.3);gumTree(parent,6.8,-12.2,1.35);
 for(let i=0;i<5;i++){const px=-24+i*12,ph=6+((i*53)%3);
  const hill=sph(9.5,i%2?MM.hill:MM.hill2,px,-3.4,-30-i*1.4,parent);hill.castShadow=false;hill.scale.set(1.25,ph/11,0.62);
  for(let k=0;k<4;k++){const c=sph(0.85+rnd()*0.5,MM.leaf2,px-2.6+k*1.7,ph*0.34+rnd()*0.8,-23.8-i*1.4,parent);c.scale.y=0.55;c.castShadow=false}}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-21+i*8.4+(rnd()-0.5)*3,14.5+rnd()*3.5,-35-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.52;s.castShadow=false}}
 for(let i=0;i<10;i++){const lf=sph(0.06,MM.dry,-7+rnd()*14,2.4+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.6,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function ausMap(parent,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const mapTex=canvasTex(640,640,(c,w,h)=>{c.fillStyle='#2a6e9e';c.fillRect(0,0,w,h);
  c.fillStyle='#c8a868';c.strokeStyle='#7a5c2e';c.lineWidth=6;
  c.beginPath();c.moveTo(120,300);c.quadraticCurveTo(130,170,250,140);c.quadraticCurveTo(330,90,400,150);
  c.quadraticCurveTo(500,120,530,230);c.quadraticCurveTo(590,330,520,430);c.quadraticCurveTo(470,520,370,500);
  c.quadraticCurveTo(300,545,240,500);c.quadraticCurveTo(150,480,120,300);c.fill();c.stroke();
  c.fillStyle='#e85a10';c.beginPath();c.ellipse(185,455,58,42,-0.4,0,7);c.fill();
  c.fillStyle='#ffffff';c.textAlign='center';c.font='52px Anton, sans-serif';c.fillText('AUSTRALIA',w/2,86);
  c.font='40px Anton, sans-serif';c.fillText('SOUTH-WEST HOME',w/2,592)});
 const map=mesh(new THREE.PlaneGeometry(3.3,3.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),0,0,0,g);map.castShadow=false;
 box(3.5,3.5,0.12,MM.wood,0,0,-0.18,g);
 return g}
function fence(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<7;i++)cyl(0.055,0.065,2.5,MM.steel,-4.5+i*1.5,1.25,0,g,9);
 for(const wy of[0.45,1.05,1.65,2.25]){const rail=cyl(0.022,0.022,9.2,MM.alu,0,wy,0,g,7);rail.rotation.z=Math.PI/2}
 for(let i=0;i<25;i++){const wire=cyl(0.008,0.008,2.1,MM.steel,-4.5+i*0.375,1.25,0.01,g,4);wire.castShadow=false}
 const skirt=box(9.2,0.3,0.05,MM.steel,0,0.16,0.28,g);skirt.rotation.x=0.5;
 return g}
function nestPanel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const tex=canvasTex(512,512,(c,w,h)=>{c.fillStyle='#f6ead2';c.fillRect(0,0,w,h);c.strokeStyle='#7a4c26';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#5a4630';c.beginPath();c.ellipse(256,300,190,120,0,0,7);c.fill();
  c.fillStyle='#2a1c10';c.beginPath();c.ellipse(256,300,120,72,0,0,7);c.fill();
  for(let i=0;i<4;i++){c.fillStyle='#e8b8a0';c.beginPath();c.ellipse(196+i*42,306,17,26,0.2,0,7);c.fill()}
  c.fillStyle='#14161a';c.textAlign='center';c.font='52px Anton, sans-serif';c.fillText('NO TRUE POUCH',256,92);
  c.font='38px Anton, sans-serif';c.fillStyle='#c83a10';c.fillText('YOUNG IN A NEST',256,452)});
 const p=mesh(new THREE.PlaneGeometry(2.0,2.0),new THREE.MeshStandardMaterial({map:tex,roughness:0.85,side:THREE.DoubleSide}),0,1.75,0,g);
 box(2.14,2.14,0.09,MM.wood,0,1.75,-0.08,g);
 cyl(0.05,0.06,1.0,MM.wood,-0.8,0.5,-0.05,g,8);cyl(0.05,0.06,1.0,MM.wood,0.8,0.5,-0.05,g,8);
 return g}
// SET A x0 woodland hook: numbat diagonal tongue to gallery
const setA=new THREE.Group();scene.add(setA);
{woodland(setA,'camp');
 numbat(setA,1.28,-3.3,1.18,-0.85,'forage',0);
 gallery(setA,0.55,-1.95,0.4);
 hollowLog(setA,-4.4,-5.6,0.5,1.0);
 numbat(setA,-4.9,-6.8,1.0,0.55,'alert',0);
 numbat(setA,6.0,-7.2,0.92,-0.9,'forage',0);
 gallery(setA,5.2,-5.9,-0.3);
 board('20,000 TERMITES A DAY?!',-3.9,4.6,-5.4,0.18,0.95,setA,'NUMBAT');
 board('AWAKE BY DAY!',4.0,4.6,-5.4,-0.18,1.0,setA,'DIURNAL MARSUPIAL');
 board('STRIPED + POINTY',0,8.4,-11.0,0,0.95,setA,'BOTTLEBRUSH TAIL')}
// SET B x+40 gallery close + hollow log
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{woodland(setB,'floor');
 numbat(setB,-1.5,-3.6,1.15,-0.9,'forage',0);
 gallery(setB,-2.55,-2.05,0.2);
 gallery(setB,2.8,-4.6,-0.5);
 hollowLog(setB,4.8,-6.4,-0.4,1.1);
 numbat(setB,3.6,-7.4,0.95,0.55,'alert',0);
 termites(setB,0.6,-2.6,20,1.4);
 board('STICKY TONGUE FISHING',-3.9,4.6,-5.4,0.18,0.85,setB,'SHALLOW GALLERIES');
 board('50-52 TINY TEETH',4.0,4.6,-5.4,-0.18,0.85,setB,'LITTLE CHEWING');
 board('HOW LONG? REPORTS VARY',0,8.4,-11.0,0,0.9,setB,'5 CM CONFIRMED, ~10 REPORTED')}
// SET C x+80 nest log + names map
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{woodland(setC,'camp');
 hollowLog(setC,1.1,-3.9,0.35,1.25);
 numbat(setC,1.15,-2.55,1.05,0.5,'alert',0);
 nestPanel(setC,-4.7,-5.4,0.3);
 ausMap(setC,6.4,3.6,-8.8,-0.15);
 numbat(setC,-4.0,-7.2,0.92,-0.9,'forage',0);
 gallery(setC,-3.1,-5.9,0.3);
 board('NO TRUE POUCH',-3.9,4.6,-5.4,0.18,0.9,setC,'YOUNG WAIT IN NEST');
 board('NOOMBAT + WALPURTI',4.0,4.6,-5.4,-0.18,0.85,setC,'RESPECT THE NAMES');
 board('NEVER HANDLE OR DISTURB',0,8.5,-11.0,0,0.9,setC,'ADMIRE FROM FAR')}
// SET D x+120 predator fence recovery
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{woodland(setD,'camp');
 fence(setD,0.6,-6.6,0.06);
 numbat(setD,-1.7,-3.5,1.1,-0.9,'forage',0);
 gallery(setD,-2.7,-2.0,0.25);
 hollowLog(setD,4.6,-4.8,-0.5,1.0);
 numbat(setD,5.4,-7.4,0.9,0.55,'alert',0);
 board('FOXES + FERAL CATS',-3.9,4.6,-5.4,0.18,0.85,setD,'INTRODUCED PREDATORS');
 board('NEAR THREATENED 2026',4.0,4.6,-5.4,-0.18,0.82,setD,'IUCN RECOVERY');
 board('STILL ENDANGERED IN AUSTRALIA',0,8.5,-11.0,0,0.82,setD,'RECOVERY NOT FINISHED')}

// panel numbat digenggam Mia
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Leo (var magnifier)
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
const CARDS=[["20,000 TERMITES A DAY?!", 285, 56, "#ffe36b"], ["TINY SQUIRREL LYING?!", 285, 62, "#ffffff"], ["BECAUSE: STICKY TONGUE!", 285, 62, "#7ff2e2"], ["DIURNAL MARSUPIAL!", 285, 68, "#ffe36b"], ["NIGHT SHIFT?!", 285, 84, "#ffffff"], ["SUNLIGHT = FOOD MOVES", 285, 62, "#ff9a5a"], ["WHITE BARS + BUSHY TAIL", 285, 58, "#ffe36b"], ["BOTTLEBRUSH TAIL!", 285, 68, "#ffffff"], ["NOT A SQUIRREL!", 285, 76, "#7ff2e2"], ["ONLY LIVING MEMBER!", 285, 62, "#ffe36b"], ["A WHOLE FAMILY?", 285, 76, "#ffffff"], ["TERMITES = THE MENU", 285, 68, "#ff9a5a"], ["SNIFF, SCRATCH, FLICK!", 285, 62, "#ffe36b"], ["HOW LONG?", 285, 88, "#ffffff"], ["ABOUT 10 CM REPORTED", 285, 58, "#7ff2e2"], ["5 CM CONFIRMED", 285, 72, "#ffe36b"], ["NOT GOSPEL?!", 285, 80, "#ffffff"], ["HONEST NUMBERS!", 285, 72, "#7ff2e2"], ["15,000-20,000 DAILY", 285, 62, "#ffe36b"], ["MANY TEETH CHEW?", 285, 68, "#ffffff"], ["50-52 TINY TEETH", 285, 68, "#ff9a5a"], ["PALATE SCRAPES THEM", 285, 62, "#7ff2e2"], ["BARELY CHEWING?!", 285, 72, "#ffffff"], ["NO TRUE POUCH!", 285, 76, "#ffe36b"], ["YOUNG WAIT IN A NEST", 285, 62, "#ff9a7a"], ["ANYTHING NORMAL?", 285, 72, "#ffffff"], ["NOOMBAT + WALPURTI", 285, 62, "#7ff2e2"], ["RESPECT, NEVER HANDLE", 285, 58, "#ffe36b"], ["ADMIRE FROM FAR?", 285, 68, "#ffffff"], ["SHELTER, NOT SOUVENIRS", 285, 58, "#ff9a5a"], ["FOXES + FERAL CATS", 285, 68, "#ff9a7a"], ["IMPROVED RECENTLY?", 285, 68, "#ffffff"], ["NEAR THREATENED 2026", 285, 62, "#7ff2e2"], ["STILL ENDANGERED HERE", 285, 62, "#ffe36b"], ["RECOVERY NOT FINISHED", 285, 62, "#ffffff"], ["NUMBAT OF THE SOUTH-WEST", 285, 52, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0, 120, 0, 0]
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
 shot(li,t=>{hideAll();maya.root.scale.setScalar(li===0?0.94:0.8);const sp=SPEAKER[li];const u=prog(t,li),eu=eio(u);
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
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.28,2.45,0.18);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.28,0.8,-3.3));panel.visible=false;camHero(t,li,V(-0.10,1.0,6.5),V(-0.05,1.05,6.05),V(0.12,1.10,-2.6),V(0.16,1.12,-2.8))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){place(maya,off-1.35,1.25,0.30);idle(maya,t);face(maya,'wide');pointAt(maya,V(off-1.5,0.9,-3.6));holdPanel(maya);place(finn,off+1.35,0.75,-0.30);idle(finn,t);face(finn,'wide');holdMagnifier(finn);camSnap(t,li,V(off-0.15,1.62,5.6),V(off-0.30,1.55,4.8),V(off-0.85,1.02,-3.3),V(off-0.90,1.05,-3.5))}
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
const KEYWORDS=new Set(["striped", "marsupial", "thousand", "termites", "because", "sticky", "tongue", "diurnal", "daylight", "sunlight", "white", "bars", "stripes", "pointy", "bottlebrush", "squirrel", "anteater", "fasciatus", "family", "menu", "galleries", "scratches", "flicks", "ten", "centimetres", "five", "honest", "teeth", "fifty", "palate", "chewing", "pouch", "young", "nest", "noombat", "nyungar", "walpurti", "pitjantjatjara", "respect", "never", "handle", "shelter", "foxes", "feral", "cats", "habitat", "collapse", "iucn", "threatened", "recovery", "endangered", "subscribe", "share", "numbat"]);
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
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.03;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.2+hp.ph))*0.008;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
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
