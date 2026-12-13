// Video 231 Helmeted Hornbill Solid Casque Sealed Nest — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["mara","theo","mara","narr","theo","mara","narr","theo","mara","narr","theo","mara","narr","theo","mara","narr","theo","mara","narr","mara","theo","mara","narr","theo","mara","narr","theo","mara","theo","mara","narr","theo","mara","narr","theo","mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#5e7a6a');
scene.fog=new THREE.Fog('#8aa88a',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.09;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a6e');gr.addColorStop(0.55,'#a8b89a');gr.addColorStop(1,'#f0c890');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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





// ===== Video 223 sets ref ref-photos/: tuatara olive jambul pucat mata besar ekor bersegmen hutan Aotearoa =====
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f2e6c8';g.fillRect(0,0,w,h);
 for(const [cx,solid] of [[140,1],[372,0]]){
  g.fillStyle='#2a2018';g.beginPath();g.ellipse(cx,300,78,95,0,0,7);g.fill();
  g.fillStyle='#f2b81c';g.beginPath();g.moveTo(cx-30,240);g.lineTo(cx+95,300);g.lineTo(cx-30,330);g.closePath();g.fill();
  if(solid){g.fillStyle='#c83a2e';g.beginPath();g.ellipse(cx+8,215,72,52,-0.25,0,7);g.fill();
   g.fillStyle='#e86a3a';g.beginPath();g.ellipse(cx+18,200,44,30,-0.25,0,7);g.fill()}
  else{g.strokeStyle='#c83a2e';g.lineWidth=16;g.beginPath();g.ellipse(cx+8,215,66,46,-0.25,0,7);g.stroke()}
  g.fillStyle='#17141a';g.beginPath();g.arc(cx-8,275,13,0,7);g.fill();
  g.fillStyle='#3a2e14';g.font='40px Anton, sans-serif';g.textAlign='center';
  g.fillText(solid?'SOLID':'HOLLOW',cx,445)}
 g.fillStyle='#3a2e14';g.font='44px Anton, sans-serif';g.textAlign='center';g.fillText('SOLID CASQUE',256,70)},1,1);
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e6e34';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#5e843e','#3e5c28','#74a04c','#8a7a44'][i%4];g.globalAlpha=0.6;
  g.fillRect(rnd()*w,rnd()*h,3,8+rnd()*16)}g.globalAlpha=1},8,8);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#6e5638','#463420','#82704a'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,0,3+rnd()*6,h)}g.globalAlpha=1},2,3);
const MM={feather:mat('#ffffff',0.92,0,texFeather),feather2:mat('#3a2c22',0.9),belly:mat('#f4ecd8',0.92),scale2:mat('#241a14',0.92),scale3:mat('#4a382a',0.88),snout:mat('#2e2119',0.9),crest:mat('#c83a2e',0.55),parietal:mat('#e86a3a',0.5),egg:mat('#f0e8d2',0.65),frost:mat('#a8c8d8',0.5),bill:mat('#f2b81c',0.5),throatM:mat('#c83a2e',0.7),throatF:mat('#a8c8d8',0.7),mud:mat('#8a6a44',0.98),fig:mat('#e8862a',0.6),tongue:mat('#e86a8a',0.45),mound:mat('#9a6a3c',0.98),mound2:mat('#7a5028',0.98),ant:mat('#2a1a10',0.7),claw:mat('#d8d0b8',0.55),
 face:mat('#d8c090',0.9),beak:mat('#e8e0c8',0.55),beakTip:mat('#9aa0a4',0.5),black:mat('#17141a',0.5),
 ground:mat('#ffffff',0.98,0,texGround),bark:mat('#ffffff',0.95,0,texBark),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),
 leaf:mat('#3e7a34',0.95),leaf2:mat('#5e9a44',0.95),leaf3:mat('#2e5c28',0.95),fern:mat('#4e9440',0.95),
 rock:mat('#8a8a7e',0.95),rock2:mat('#6e6e62',0.95),tan:mat('#a8905c',0.95),red:mat('#c83a2e',0.6),
 orange:mat('#e86a10',0.6),yellow:mat('#f2b81c',0.6),white:mat('#f8f2e4',0.65),grey:mat('#8a9094',0.8),
 gold:mat('#c9a227',0.35,0.7),steel:mat('#4a5258',0.4,0.75),dark:mat('#3a2a1c',0.9),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 scent:new THREE.MeshStandardMaterial({color:'#ffe8a8',transparent:true,opacity:0.32,roughness:1,emissive:'#cc9a20',emissiveIntensity:0.5}),
 lantern:new THREE.MeshStandardMaterial({color:'#ffd98a',roughness:0.4,emissive:'#ff9a20',emissiveIntensity:1.4}),
 moon:new THREE.MeshStandardMaterial({color:'#fdf6d8',roughness:0.6,emissive:'#e8d898',emissiveIntensity:0.9})};
const bobLeaves=[],beetles=[],ripples=[],heatBalls=[];
function hornbill(parent,x,y,z,s=1,ry=0,mode='male'){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // dahan tenggeran tebal
 const br=cyl(0.13,0.16,3.4,MM.bark,0,-0.08,0,g,12);br.rotation.z=Math.PI/2;
 // badan gelap + perut putih
 const body=sph(0.58,MM.scale2,0,0.62,-0.18,g);body.scale.set(0.82,0.95,1.25);body.rotation.x=0.35;
 const belly=sph(0.44,MM.belly,0,0.42,0.18,g);belly.scale.set(0.7,0.8,0.95);
 // sayap terlipat gelap tepi putih
 for(const sd of[-1,1]){const wing=sph(0.5,MM.feather2,sd*0.42,0.72,-0.3,g);wing.scale.set(0.42,0.85,1.35);wing.rotation.x=0.3;
  for(let i=0;i<5;i++){const tip=box(0.1,0.05,0.34,MM.white,sd*0.52,0.42-i*0.02,-0.85+i*0.16,g);tip.rotation.x=0.35}}
 // kepala gelap + casque blok merah padat + paruh kuning panjang
 const head=sph(0.34,MM.snout,0,1.28,0.42,g);head.scale.set(0.85,0.9,1.05);
 const casque=sph(0.34,MM.crest,0,1.52,0.62,g);casque.scale.set(0.72,0.78,1.25);
 const casqueTop=sph(0.26,MM.parietal,0,1.66,0.55,g);casqueTop.scale.set(0.66,0.6,1.15);
 const bill=mesh(new THREE.ConeGeometry(0.19,1.15,14),MM.bill,0,1.22,1.18,g);bill.rotation.x=Math.PI/2.15;bill.scale.set(0.78,1,0.9);
 const billLow=mesh(new THREE.ConeGeometry(0.13,0.9,12),MM.bill,0,1.08,1.05,g);billLow.rotation.x=Math.PI/2.1;billLow.scale.set(0.7,1,0.8);
 // tenggorokan berkerut: jantan merah, betina biru pucat
 const throat=sph(0.26,mode==='female'?MM.throatF:MM.throatM,0,0.98,0.5,g);throat.scale.set(0.8,1.0,0.8);
 for(let i=0;i<4;i++){const wr=mesh(new THREE.TorusGeometry(0.2-i*0.02,0.022,8,20),mode==='female'?MM.frost:MM.parietal,0,1.1-i*0.13,0.56,g);wr.rotation.x=0.5}
 for(const sd of[-1,1]){const eye=sph(0.07,MM.black,sd*0.24,1.34,0.62,g);eye.scale.set(0.7,1,1);
  sph(0.024,MM.white,sd*0.27,1.39,0.68,g)}
 // ekor tengah putih sangat panjang pita hitam + ekor samping gelap
 for(const sd of[-0.14,0.14]){const tail=box(0.2,1.9,0.06,MM.white,sd,0.05,-1.05,g);tail.rotation.x=0.5;
  const band=box(0.22,0.34,0.08,MM.black,sd,-0.62,-1.5,g);band.rotation.x=0.5}
 for(const sd of[-1,1]){const tail=box(0.24,1.1,0.06,MM.scale2,sd*0.34,0.28,-0.95,g);tail.rotation.x=0.5}
 // kaki abu + jari mencengkeram dahan
 for(const sd of[-1,1]){cyl(0.07,0.08,0.4,MM.grey,sd*0.24,0.18,0.05,g,10);
  for(let cI=0;cI<3;cI++){const toe=cyl(0.03,0.035,0.34,MM.grey,sd*0.24+(cI-1)*0.1,0.02,0.16,g,8);toe.rotation.x=1.1;toe.rotation.y=(cI-1)*0.5}
  const back=cyl(0.03,0.035,0.3,MM.grey,sd*0.24,0.02,-0.14,g,8);back.rotation.x=-1.1}
 const sh=mesh(new THREE.CircleGeometry(1.15,28),new THREE.MeshBasicMaterial({color:'#14240e',transparent:true,opacity:0.35,depthWrite:false}),0,-0.75,-0.3,g);
 sh.rotation.x=-Math.PI/2;sh.castShadow=false;sh.scale.y=1.4;
 bobLeaves.push({g,y,ph:rnd()*6.28});return g}
function nestTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.85,1.25,11,MM.bark,0,5.5,0,g,18);
 for(let i=0;i<5;i++){const root=cyl(0.22,0.4,2.6,MM.bark,Math.cos(i*1.26)*1.1,0.7,Math.sin(i*1.26)*1.1,g,10);root.rotation.z=Math.cos(i*1.26)*0.7;root.rotation.x=-Math.sin(i*1.26)*0.7}
 for(let i=0;i<6;i++){const a=i*1.05+0.4,br=cyl(0.14,0.3,4.2,MM.bark,Math.cos(a)*1.9,8.6+i*0.35,Math.sin(a)*1.9,g,10);
  br.rotation.z=Math.cos(a)*1.05;br.rotation.x=-Math.sin(a)*1.05;
  const can=sph(1.7,i%2?MM.leaf3:MM.leaf,Math.cos(a)*3.6,9.6+i*0.3,Math.sin(a)*3.6,g);can.scale.set(1.3,0.6,1.3);
  for(let f=0;f<8;f++)sph(0.11,MM.fig,Math.cos(a)*3.6+(rnd()-0.5)*2.6,8.9+rnd()*0.8,Math.sin(a)*3.6+(rnd()-0.5)*2.6,g)}
 const top=sph(2.4,MM.leaf3,0,11.4,0,g);top.scale.set(1.25,0.65,1.25);
 // lubang sarang tersegel lumpur + celah vertikal sempit + kepala betina di celah
 const cavity=sph(0.62,MM.black,0,3.6,0.92,g);cavity.scale.set(0.85,1.25,0.4);
 const wall=sph(0.58,MM.mud,0,3.6,1.0,g);wall.scale.set(0.8,1.18,0.32);
 for(let i=0;i<16;i++){const a=rnd()*6.28;sph(0.06+rnd()*0.04,i%2?MM.mud:MM.tan,Math.cos(a)*0.46,3.6+Math.sin(a)*0.66,1.12,g)}
 box(0.16,1.05,0.12,MM.black,0,3.62,1.16,g);
 const fh=new THREE.Group();fh.position.set(0,3.9,1.22);fh.rotation.y=0.75;g.add(fh);
 const fhead=sph(0.3,MM.snout,0,0.05,0,fh);fhead.scale.set(0.85,0.9,1.0);
 const fcas=sph(0.3,MM.crest,0,0.3,0.16,fh);fcas.scale.set(0.7,0.75,1.2);
 const fbill=mesh(new THREE.ConeGeometry(0.16,0.95,14),MM.bill,0,-0.04,0.55,fh);fbill.rotation.x=Math.PI/2.15;fbill.scale.set(0.78,1,0.9);
 const fthr=sph(0.22,MM.throatF,0,-0.32,0.05,fh);fthr.scale.set(0.8,1.0,0.75);
 for(const sd of[-1,1])sph(0.06,MM.black,sd*0.21,0.1,0.2,fh);
 // dahan pijakan jantan di bawah lubang
 const perch=cyl(0.11,0.14,2.6,MM.bark,0,2.72,1.25,g,12);perch.rotation.z=Math.PI/2;
 return g}
function mound(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const main=mesh(new THREE.ConeGeometry(1.25,2.3,18),MM.mound,0,1.12,0,g);main.scale.z=0.85;
 mesh(new THREE.ConeGeometry(0.75,1.5,16),MM.mound2,0.95,0.72,0.35,g);
 mesh(new THREE.ConeGeometry(0.6,1.1,14),MM.mound,-0.95,0.52,0.3,g);
 for(let i=0;i<26;i++){const a=rnd()*6.28,r=0.35+rnd()*0.95;sph(0.05+rnd()*0.07,i%2?MM.mound2:MM.tan,Math.cos(a)*r,0.18+rnd()*1.5*(1-r/1.5),Math.sin(a)*r*0.85,g)}
 for(let i=0;i<30;i++){const a=i/30*6.28;sph(0.045,MM.ant,Math.cos(a)*(1.35+i*0.012),0.07,Math.sin(a)*1.1+0.4,g)}
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.283,fr=new THREE.Group();fr.rotation.y=a;g.add(fr);
  const leaf=box(1.15,0.035,0.3,i%2?MM.fern:MM.leaf2,0.55,0.42,0,fr);leaf.rotation.z=0.5;
  for(let j=0;j<6;j++){const lf=box(0.34,0.025,0.09,MM.leaf2,0.25+j*0.17,0.28+j*0.13,0.14,fr);lf.rotation.y=0.6;
   const rf=box(0.34,0.025,0.09,MM.fern,0.25+j*0.17,0.28+j*0.13,-0.14,fr);rf.rotation.y=-0.6}}
 return g}
function rimu(parent,x,z,s=1,fruit=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.34,0.55,9,MM.bark,0,4.5,0,g,14);
 for(let i=0;i<7;i++){const y=5.2+i*0.72,a=i*2.4,br=cyl(0.07,0.13,3.4,MM.bark,Math.cos(a)*1.35,y,Math.sin(a)*1.35,g,8);
  br.rotation.z=Math.cos(a)*1.15;br.rotation.x=-Math.sin(a)*1.15;
  const can=sph(1.25,i%2?MM.leaf3:MM.leaf,Math.cos(a)*2.5,y-0.55,Math.sin(a)*2.5,g);can.scale.set(1.25,0.55,1.25);
  const droop=sph(0.8,MM.leaf2,Math.cos(a)*3.1,y-1.25,Math.sin(a)*3.1,g);droop.scale.set(0.7,1.15,0.7);
  if(fruit)for(let f=0;f<9;f++)sph(0.09,f%2?MM.red:MM.orange,Math.cos(a)*2.5+(rnd()-0.5)*2,y-0.9-rnd()*0.7,Math.sin(a)*2.5+(rnd()-0.5)*2,g)}
 const top=sph(1.7,MM.leaf3,0,9.6,0,g);top.scale.set(1.2,0.65,1.2);return g}
function forest(parent,fruit=false){box(38,0.3,22,MM.ground,0,-0.16,-4,parent);
 const path=box(5.4,0.06,15,mat('#77683f',0.98),0,0.02,-2.5,parent);path.rotation.y=0.06;
 for(let i=0;i<10;i++)rimu(parent,-16+i*3.6,-12.5-(i%3)*2,0.95+rnd()*0.4,fruit);
 rimu(parent,-9.5,-7.5,0.8,fruit);rimu(parent,9.8,-7.8,0.85,fruit);
 fern(parent,-6.8,-2.6,1.5);fern(parent,7,-3,1.6);fern(parent,-8.6,-6,1.9);fern(parent,8.8,-6.4,1.8);
 fern(parent,-4.6,-8.6,1.4);fern(parent,5,-9,1.5);fern(parent,-11,-3.6,1.7);fern(parent,11.2,-4,1.7);
 for(const [lx,lz,lr] of [[-5.6,-5.4,0.4],[6.2,-5.8,-0.3],[-8,-9,0.2]]){const log=cyl(0.34,0.4,3.6,MM.bark,lx,0.34,lz,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=lr}
 for(let i=0;i<14;i++){const r=sph(0.24+rnd()*0.4,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.14,-1-rnd()*9,parent);r.scale.y=0.62}
 for(let i=0;i<70;i++){const t=cyl(0.015,0.03,0.5+rnd()*0.6,i%2?MM.leaf2:MM.fern,-11+rnd()*22,0.3,0.8-rnd()*11,parent,5);t.rotation.z=(rnd()-0.5)*0.4}
 for(const px of[-6.9,6.9]){cyl(0.06,0.07,2.4,MM.wood,px,1.2,0.9,parent,8);const la=sph(0.2,MM.lantern,px,2.55,0.9,parent);la.castShadow=false;
  mesh(new THREE.ConeGeometry(0.34,0.3,12),MM.dark,px,2.82,0.9,parent)}
 const moon=sph(0.85,MM.moon,7.5,8.6,-16,parent);moon.castShadow=false;
 for(let i=0;i<46;i++){const st=sph(0.045,MM.white,-15+rnd()*30,6.5+rnd()*5,-17,parent);st.castShadow=false}}
// SET A x0 hutan hujan + pohon sarang tersegel + rangkong hero
const setA=new THREE.Group();scene.add(setA);
{forest(setA,true);nestTree(setA,-2.6,-5.2,0.92);hornbill(setA,3.0,1.3,-3.1,1.55,-0.55,'male');
 hornbill(setA,-6.2,2.2,-7.6,0.85,0.5,'male');hornbill(setA,6.4,2.4,-7.8,0.8,-0.5,'female');
 board('SEALED IN A TREE!',-6.9,3.9,-3.8,0.2,0.95,setA,'FIVE MONTHS INSIDE');board('SOLID HELMET!',7.1,3.9,-3.8,-0.2,0.95,setA,'HELMETED HORNBILL');
 board('BORNEO + SUMATRA RAINFOREST',0,6.4,-10.6,0,1.05,setA,'RHINOPLAX VIGIL')}
// SET B x+40 celah sarang + jantan antar ara + casque
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB,true);nestTree(setB,0.4,-5.6,1.0);hornbill(setB,3.1,1.7,-3.9,1.3,-0.7,'male');
 hornbill(setB,-5.6,2.3,-7.4,0.85,0.55,'male');
 for(let i=0;i<18;i++)sph(0.13,MM.fig,-3.4+i*0.36,0.14,-2.5+Math.sin(i*0.9)*0.35,setB);
 board('ONE NARROW SLIT!',-6.7,3.9,-4,0.18,0.92,setB,'EVERY MEAL THROUGH IT');board('ONE CHICK ONLY',6.8,3.9,-4,-0.18,0.92,setB,'DAD DELIVERS FIGS');
 board('A TENTH OF HER BODY!',0,6.4,-10.6,0,1.0,setB,'SOLID KERATIN CASQUE')}
// SET C x+80 casque padat vs kopong + pohon tua raksasa
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC,true);nestTree(setC,-4.6,-6.4,1.05);hornbill(setC,2.6,1.6,-3.8,1.35,-0.4,'female');
 hornbill(setC,6.0,2.6,-7.6,0.85,-0.6,'male');hornbill(setC,-7.6,2.5,-8.2,0.8,0.5,'male');
 board('HOLLOW? NOT THIS ONE!',-6.7,3.9,-4,0.18,0.92,setC,'DENSE KERATIN');board('RED PREEN OIL PAINT',6.8,3.9,-4,-0.18,0.92,setC,'GOLDEN UNDERNEATH');
 board('NO GIANT TREE, NO NEST',0,6.4,-10.6,0,1.0,setC,'OLD-GROWTH HOLLOW NEEDED')}
// SET D x+120 penjaga sarang + hutan tua dilindungi
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,true);nestTree(setD,2.2,-5.8,0.98);hornbill(setD,-3.4,1.7,-4.0,1.3,0.45,'male');
 hornbill(setD,6.2,2.4,-7.8,0.82,-0.5,'female');
 for(let i=0;i<9;i++)cyl(0.05,0.06,1.5,MM.wood,-7+i*1.75,0.75,-8.6,setD,8);
 for(const wy of[0.55,1.05,1.45]){const wire=cyl(0.018,0.018,14,MM.steel2,0,wy,-8.6,setD,6);wire.rotation.z=Math.PI/2}
 box(1.1,0.6,0.8,MM.wood,-5.2,0.31,-3.7,setD);box(1.16,0.08,0.86,MM.wood2,-5.2,0.65,-3.7,setD);
 box(0.55,0.42,0.3,MM.black,5.2,0.95,-3.8,setD);cyl(0.05,0.06,0.95,MM.steel,5.2,0.48,-3.8,setD,8);
 const lens=cyl(0.13,0.13,0.12,MM.glass,5.2,0.98,-3.6,setD,16);lens.rotation.x=Math.PI/2;
 board('CRITICALLY ENDANGERED',-6.7,3.9,-4,0.18,0.92,setD,'SINCE TWENTY FIFTEEN');board('NEST GUARDIANS',6.8,3.9,-4,-0.18,0.92,setD,'PROTECT GIANT TREES');
 board('PROTECT THE OLD FOREST',0,6.4,-10.6,0,1.0,setD,'SHE SURVIVES')}

// panel casque digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texFeather,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.56);P.y=0.92;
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
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["SEALED IN A TREE!", 285, 72, "#ffe36b"], ["SOLID?! OTHERS HOLLOW!", 285, 64, "#ffffff"], ["DENSE KERATIN CASQUE", 285, 64, "#7ff2e2"], ["HELMETED HORNBILL!", 285, 68, "#ffe36b"], ["BRICKS HERSELF IN?!", 285, 68, "#ffffff"], ["ONE NARROW SLIT", 285, 80, "#7ff2e2"], ["USUALLY ONE CHICK", 285, 72, "#ffe36b"], ["TRAPPED HOW LONG?!", 285, 72, "#ffffff"], ["ABOUT FIVE MONTHS!", 285, 72, "#7ff2e2"], ["DAD DELIVERS EVERY MEAL", 285, 60, "#ffe36b"], ["THROUGH THAT SLIT?!", 285, 72, "#ffffff"], ["FIGS, BEAK TO BEAK", 285, 72, "#7ff2e2"], ["A TENTH OF HER BODY!", 285, 64, "#ffe36b"], ["MALES RAM MID-AIR?!", 285, 68, "#ffffff"], ["REPORTED, NOT DAILY", 285, 72, "#7ff2e2"], ["RED FROM PREEN OIL", 285, 72, "#ffe36b"], ["SHE PAINTS IT RED?!", 285, 72, "#ffffff"], ["GOLDEN UNDERNEATH", 285, 72, "#7ff2e2"], ["WHITE TAIL, BLACK BANDS", 285, 64, "#ffe36b"], ["RED MALE, BLUE FEMALE", 285, 64, "#ffffff"], ["BILL MOSTLY HELMET?", 285, 68, "#7ff2e2"], ["SOLID BLOCK ON TOP", 285, 72, "#ffe36b"], ["HUGE OLD HOLLOW TREE", 285, 64, "#ffffff"], ["PLANTATION WONT DO?", 285, 68, "#7ff2e2"], ["NO GIANT TREE, NO NEST", 285, 64, "#ffe36b"], ["CRITICALLY ENDANGERED!", 285, 60, "#ffffff"], ["ONE SINGLE JUMP?!", 285, 80, "#7ff2e2"], ["HUNTED FOR CASQUE", 285, 72, "#ffe36b"], ["ILLEGAL FOR DECADES?", 285, 68, "#ffffff"], ["STILL HUNTED TODAY", 285, 72, "#7ff2e2"], ["LOSE DAD, FAMILY STARVES", 285, 60, "#ffe36b"], ["CANNOT BREAK OUT?!", 285, 72, "#ffffff"], ["NEST GUARDIANS HELP!", 285, 64, "#7ff2e2"], ["PROTECT OLD FOREST!", 285, 68, "#ffe36b"], ["ONE DEVOTED DAD!", 285, 80, "#ffffff"], ["RAINFOREST RESCUE!", 285, 72, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]

// ===== ANTI-MONOTON 14 Des 2026 (Kondo 03:41, skill poin 15) =====
// Akar lama: duo posisi sama tiap shot + dialogueFrame menarik semua ke medium sama.
// Baru: 10 mode kamera bicara + 6 mode fokus-hewan (narator), zona sub-lokasi bergilir
// (kiri/tengah/kanan x 4 set habitat), karakter jalan/berbalik/menunjuk, hewan ECU/insert/wide.
const ANIMALF={0:V(3.0,2.2,-3.1),40:V(3.1,2.6,-3.9),80:V(2.6,2.5,-3.8),120:V(-3.4,2.6,-4.0)};
const ZONES=[-3.1,0.1,3.1,-1.7,1.8,-2.4,2.5,0.0];
function walkClip(c,t){SR.clipAt(c,'walk',t*1.35+c.phase*3)}
for(let li=0;li<36;li++){const off=OFFS[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li);
  const A=ANIMALF[off].clone();A.x+=off;
  const zx=off+ZONES[li%ZONES.length];
  const S=sp==='theo'?theo:mara;
  window.__keepWide=false;
  let mode='';
  const narr=sp==='narr';
  const nm=Math.floor(li/4)%6, sm=li%10;
  let ax=zx-0.95,az=0.45,ary=0.12,bx=zx+1.1,bz=-0.35,bry=-0.18,walkA=false,walkB=false,props=true;
  if(li===0){mode='HOOK hero-low hewan di belakang';
    duo(off-0.7,0.7,off+1.25,-0.5,0.08,-0.2);camHero(t,li,V(off-0.15,0.82,5.0),V(off-0.2,0.95,4.35),V(off+0.05,1.75,-1.6),V(off+0.1,1.85,-1.9));}
  else if(li===35){mode='CTA crane-wide kerumunan melambai';window.__keepWide=true;
    duo(off-1.2,0.3,off+1.2,-0.2,0.1,-0.12);
    crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
    place(guide,off+2.9,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4);
    camCrane(t,li,V(off+0.4,4.6,9.0),V(off,3.0,7.2),V(off+0.2,1.5,-2.6),V(off+0.3,1.5,-3.0));}
  else if(narr&&nm===0){mode='ECU hewan insert';window.__keepWide=true;props=false;
    duo(A.x-2.6,-0.6,A.x+2.7,-0.9,2.75,-2.75);
    camSnap(t,li,V(A.x+1.9,A.y+0.7,A.z+4.4),V(A.x+1.25,A.y+0.35,A.z+3.1),A.clone(),A.clone());}
  else if(narr&&nm===1){mode='WIDE habitat crane tinggi';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-2.2+(u-0.5)*2.4;az=-0.8;ary=1.35;bx=zx+2.3-(u-0.5)*2.4;bz=-1.5;bry=-1.35;
    duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(off-1.5,7.2,9.5),V(off+0.8,5.6,8.2),V(off+0.2,1.2,-3.4),V(off+0.3,1.3,-3.8));}
  else if(narr&&nm===2){mode='INSERT tanah rendah kaki-cakar-paruh';window.__keepWide=true;props=false;
    duo(A.x-3.0,0.2,A.x+3.1,-0.3,2.6,-2.6);
    const low=V(A.x,Math.max(0.45,A.y-1.15),A.z);
    camHero(t,li,V(A.x-2.3,0.38,A.z+4.6),V(A.x-1.7,0.5,A.z+3.6),low,low.clone());}
  else if(narr&&nm===3){mode='OTS punggung duo ke hewan';window.__keepWide=true;props=false;
    duo(A.x-1.15,1.15,A.x+1.2,0.95,Math.PI-0.25,Math.PI+0.25);
    camOTS(t,li,V(A.x+0.3,2.15,3.6),V(A.x+0.15,2.0,2.9),A.clone(),A.clone());}
  else if(narr&&nm===4){mode='TOP crane turun hewan+duo';window.__keepWide=true;walkA=true;props=false;
    ax=zx-1.6+(u-0.5)*2.0;az=-1.2;ary=1.2;bx=zx+1.7;bz=-0.4;bry=-0.5;
    duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(off+0.6,9.0,2.2),V(off+0.3,7.0,3.4),V(A.x*0.4+off*0.6,0.8,-2.8),V(A.x*0.4+off*0.6,0.9,-3.1));}
  else if(narr){mode='SIDE tracking hewan profil';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-2.4+(u-0.5)*2.6;az=-1.9;ary=1.45;bx=zx+2.5-(u-0.5)*2.6;bz=-2.3;bry=-1.45;
    duo(ax,az,bx,bz,ary,bry);
    camWhip(t,li,V(A.x+6.2,A.y+0.5,A.z+1.6),V(A.x+5.4,A.y+0.3,A.z+2.4),A.clone(),A.clone());}
  else if(sm===0){mode='hero-low zona';duo(ax,az,bx,bz,ary,bry);
    camHero(t,li,V(zx-0.1,0.85,5.4),V(zx-0.15,1.0,4.65),V(zx+0.1,1.9,-2.0),V(zx+0.12,2.0,-2.3));}
  else if(sm===1){mode='side profil dua arah';window.__keepWide=true;props=false;
    ax=zx-1.9;az=-0.7;ary=1.05;bx=zx+1.9;bz=-0.9;bry=-1.05;duo(ax,az,bx,bz,ary,bry);
    camOTS(t,li,V(zx+5.9,1.75,2.6),V(zx+5.2,1.65,2.0),V(zx,1.45,-1.1),V(zx,1.5,-1.3));}
  else if(sm===2){mode='OTS non-pembicara ke hewan';window.__keepWide=true;
    const sx=sp==='mara'?zx-0.6:zx+0.7;
    duo(zx-0.6,0.35,zx+0.85,-0.55,sp==='mara'?0.35:Math.PI-0.3,sp==='theo'?-0.35:Math.PI+0.3);
    camOTS(t,li,V(sx+(sp==='mara'?-2.5:2.5),1.85,3.3),V(sx+(sp==='mara'?-2.1:2.1),1.75,2.7),V(A.x*0.55+sx*0.45,1.9,-2.6),V(A.x*0.55+sx*0.45,1.95,-2.9));}
  else if(sm===3){mode='crane tinggi duo berjalan berpisah';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.4-(u-0.5)*2.2;az=-0.5;ary=-1.25;bx=zx+1.5+(u-0.5)*2.2;bz=-1.1;bry=1.25;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx+0.6,6.4,8.6),V(zx+0.2,4.8,7.2),V(zx+0.2,1.1,-2.8),V(zx+0.3,1.2,-3.2));}
  else if(sm===4){mode='ground-low mendongak';duo(ax,az-0.4,bx,bz-0.4,ary,bry);
    camHero(t,li,V(zx+1.6,0.32,4.9),V(zx+1.25,0.45,4.1),V(zx+0.1,2.15,-2.2),V(zx+0.1,2.25,-2.5));}
  else if(sm===5){mode='ECU pembicara kiri hewan blur';props=false;
    const sx=sp==='mara'?zx-0.9:zx+1.05,sz=sp==='mara'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camSnap(t,li,V(sx-1.55,1.95,sz+3.5),V(sx-1.25,1.85,sz+2.8),V(sx+0.25,1.72,sz-0.6),V(sx+0.28,1.76,sz-0.8));}
  else if(sm===6){mode='dutch-close pembicara kanan';props=false;
    const sx=sp==='mara'?zx-0.9:zx+1.05,sz=sp==='mara'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camDollyZoom(t,li,V(sx+1.7,1.35,sz+3.1),V(sx+2.15,1.55,sz+4.0),V(sx-0.15,1.62,sz-0.7),V(sx-0.2,1.66,sz-0.9));}
  else if(sm===7){mode='wide duo jalan mendekat kamera';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.15;az=-1.7+u*2.1;ary=0.22;bx=zx+1.25;bz=-2.0+u*2.1;bry=-0.22;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx-0.8,3.4,8.8),V(zx-0.4,2.7,7.6),V(zx+0.15,1.25,-1.6),V(zx+0.2,1.35,-1.9));}
  else if(sm===8){mode='reverse dari sisi hewan';window.__keepWide=true;
    duo(ax,az,bx,bz,ary+0.35,bry-0.35);
    const cx=A.x+(A.x>off?-2.6:2.6);
    camOTS(t,li,V(cx,A.y+0.55,A.z+3.0),V(cx*0.96+off*0.04,A.y+0.4,A.z+2.5),V(zx+0.1,1.55,0.2),V(zx+0.1,1.6,0.0));}
  else{mode='whip hewan ke reaksi duo';props=false;
    duo(ax,az,bx,bz,ary,bry);
    camWhip(t,li,V(A.x-1.2,A.y+0.4,A.z+4.2),V(zx+2.4,1.65,4.0),A.clone(),V(zx-0.7,1.55,-0.9));}
  if(walkA)walkClip(mara,t);else idle(mara,t);
  if(walkB)walkClip(theo,t);else idle(theo,t);
  if((off===120||off===80)&&li!==35&&li%3===0){place(guide,zx-3.3,0.25,0.5);idle(guide,t);face(guide,'calm');holdStick(guide)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}
  else if(props){pointAt(mara,A);holdPanel(mara);holdMagnifier(theo)}
  else if(!walkA&&!walkB){pointAt(S,A)}
  shadowR=(mode.includes('WIDE')||mode.includes('crane')||mode.includes('TOP'))?17:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];window.__shotMode=mode;});}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["solid", "helmet", "seals", "tree", "hollow", "because", "casque", "keratin", "hornbill", "borneo", "sumatra", "bricks", "mud", "slit", "chick", "trapped", "months", "moulting", "delivers", "meal", "figs", "tenth", "body", "ram", "jousting", "reported", "oil", "paints", "golden", "tail", "black", "throat", "bill", "huge", "cavity", "critically", "endangered", "hunted", "ivory", "illegal", "starve", "guardians", "protect", "subscribe"]);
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
 const w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92*(window.__keepWide?0.15:1); // anti-monoton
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
 for(const h of heatBalls){const u=((t*0.22+h.ph)%1);h.hb.position.y=h.y+u*1.5;h.hb.position.x=h.x+Math.sin(t*2.4+h.ph)*0.16;const sc=0.75+u*0.9;h.hb.scale.set(sc,sc*1.25,sc);h.hb.material.opacity=0.4}

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
