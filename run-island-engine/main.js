// Video 205 Run Island Nutmeg vs Manhattan — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["sari", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari", "narr", "bram", "sari"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8a6a4a');
scene.fog=new THREE.Fog('#c8a878',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.84;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const sari=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const bram=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[sari,bram,...crowd];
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
let seed=205;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e8ea8');gr.addColorStop(0.55,'#1e5e74');gr.addColorStop(1,'#8a6a42');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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



// ===== Video 205 sets ref ref-photos/: pala terbelah fuli merah, Run hijau, Fort Belgica, Castello Plan =====
const texParch=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e8d8ae';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#dcc494','#f2e4bc','#cbb27e'][i%3];g.globalAlpha=0.45;g.fillRect(rnd()*w,rnd()*h,14+rnd()*40,6+rnd()*16)}
 g.globalAlpha=0.8;g.strokeStyle='#8a6a3e';g.lineWidth=3;
 g.beginPath();g.ellipse(150,180,105,62,0.4,0,7);g.stroke();g.beginPath();g.ellipse(375,330,90,120,-0.3,0,7);g.stroke();
 g.beginPath();g.moveTo(60,430);for(let x=60;x<460;x+=40)g.lineTo(x,430+Math.sin(x*0.05)*16);g.stroke();g.globalAlpha=1},1,1);
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a5230';g.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){g.fillStyle=i%2?'#86603a':'#6e4828';g.fillRect(0,i*h/8,w,h/8);
  g.strokeStyle='#4e3018';g.lineWidth=4;g.beginPath();g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke()}
 for(let i=0;i<700;i++){g.fillStyle=['#96683e','#5e3c20'][i%2];g.globalAlpha=0.35;g.fillRect(rnd()*w,rnd()*h,26+rnd()*50,3)}g.globalAlpha=1},6,6);
const texSand2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#d8bc8a';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#e8d0a2','#c4a46e','#f0deb2'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,rnd()*h,4,3)}g.globalAlpha=1},8,8);
const texStone=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a948a';g.fillRect(0,0,w,h);
 for(let r=0;r<8;r++)for(let c=0;c<6;c++){g.fillStyle=['#a8a29a','#8a847c','#b2aca2'][(r+c)%3];
  g.fillRect(c*w/6+3,r*h/8+3,w/6-6,h/8-6)}},3,2);
const texSeed=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#5e3a22';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.strokeStyle=i%2?'#7a4e2e':'#46301c';g.lineWidth=3+rnd()*4;g.beginPath();
  g.moveTo(rnd()*w,0);g.bezierCurveTo(rnd()*w,h*0.33,rnd()*w,h*0.66,rnd()*w,h);g.stroke()}});
const MM={parch:mat('#ffffff',0.9,0,texParch),floor:mat('#ffffff',0.95,0,texFloor),sand:mat('#ffffff',0.97,0,texSand2),
 stone:mat('#ffffff',0.95,0,texStone),seed:mat('#ffffff',0.55,0,texSeed),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#3a2a1c',0.9),black:mat('#17141a',0.6),
 white:mat('#f6f0e2',0.7),cream:mat('#f0e2c8',0.8),red:mat('#c81e1e',0.45),mace:mat('#d92323',0.4),
 fruit:mat('#e8d88a',0.55),fruit2:mat('#d8c06a',0.6),leaf:mat('#2e6e34',0.85),leaf2:mat('#4a8a42',0.85),
 trunk:mat('#5a3a22',0.95),sea:mat('#1e5e74',0.25,0.05),sea2:mat('#2e7e96',0.25,0.05),
 marsh:mat('#6e7a4a',0.98),gold:mat('#c9a227',0.32,0.75),brass:mat('#b08a3a',0.35,0.8),
 roof:mat('#8e3a2a',0.85),roof2:mat('#5e4a3a',0.9),wall:mat('#e2d4b8',0.9),grey:mat('#6e7680',0.7,0.2)};
const ships=[],scaleBeams=[],fruits=[],waves=[];
function nutmegFruit(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 for(const sd of[-1,1]){const half=sph(0.34,sd<0?MM.fruit:MM.fruit2,sd*0.17,0,0,g);half.scale.set(0.72,1.25,0.85);half.rotation.z=sd*0.38}
 const seed=sph(0.21,MM.seed,0,-0.02,0.1,g);seed.scale.set(0.85,1.2,0.8);
 for(let i=0;i<9;i++){const a=(i/8-0.5)*2.4;const lace=mesh(new THREE.TorusGeometry(0.16,0.035,8,20),MM.mace,Math.sin(a)*0.13,Math.cos(a)*0.16,0.2,g);
  lace.rotation.set(0.4,a,0.3);lace.scale.y=1.35}
 cyl(0.035,0.05,0.3,MM.trunk,0,0.52,0,g,8);fruits.push(g);return g}
function nutmegTree(parent,x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.13,0.22,2.4,MM.trunk,0,1.2,0,g,9);
 for(let i=0;i<6;i++){const c=sph(0.85+rnd()*0.4,i%2?MM.leaf:MM.leaf2,(rnd()-0.5)*1.7,2.9+rnd()*1.0,(rnd()-0.5)*1.2,g);c.scale.y=0.82}
 for(let i=0;i<7;i++)nutmegFruit(g,(rnd()-0.5)*2.0,2.2+rnd()*1.1,0.55+rnd()*0.5,0.55);
 return g}
function basket(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const body=cyl(0.42,0.3,0.5,MM.wood2,0,0,0,g,14);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.4-i*0.045,0.03,8,24),MM.wood,0,-0.16+i*0.17,0,g);ring.rotation.x=Math.PI/2}
 const handle=mesh(new THREE.TorusGeometry(0.4,0.035,8,24,Math.PI),MM.wood,0,0.24,0,g);
 for(let i=0;i<8;i++){const sd=sph(0.11,MM.seed,(rnd()-0.5)*0.5,0.3+rnd()*0.12,(rnd()-0.5)*0.5,g);sd.scale.y=1.25}
 return g}
function house(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(1.5,1.1,1.2,MM.wall,0,0.55,0,g);const roof=mesh(new THREE.ConeGeometry(1.25,0.75,4),MM.roof,0,1.48,0,g);roof.rotation.y=Math.PI/4;roof.scale.z=0.82;
 box(0.34,0.62,0.06,MM.dark,0,0.32,0.62,g);box(0.3,0.3,0.06,MM.cream,-0.45,0.72,0.62,g);box(0.3,0.3,0.06,MM.cream,0.45,0.72,0.62,g);return g}
function ship(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const hull=box(3.4,0.85,1.15,MM.wood,0,0.55,0,g);hull.scale.x=1;
 const bow=mesh(new THREE.ConeGeometry(0.58,1.5,4),MM.wood,2.35,0.55,0,g);bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;
 box(0.9,0.9,1.0,MM.wood2,-1.55,1.2,0,g);
 for(const mx of[-0.9,0.55]){cyl(0.06,0.08,3.6,MM.trunk,mx,2.6,0,g,8);
  const sail=box(0.06,1.7,1.55,MM.cream,mx,3.15,0,g);sail.rotation.y=0.12;
  const yard=cyl(0.035,0.035,1.8,MM.trunk,mx,4.02,0,g,7);yard.rotation.x=Math.PI/2}
 const flag=box(0.06,0.42,0.85,MM.red,0.55,4.62,0.42,g);flags.push(flag);
 ships.push({g,y:0,ph:rnd()*6.28});return g}
function scale(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.09,0.16,1.9,MM.brass,0,0.95,0,g,12);sph(0.15,MM.gold,0,2.02,0,g);
 const beam=new THREE.Group();beam.position.y=1.86;g.add(beam);scaleBeams.push(beam);
 const bar=cyl(0.04,0.04,2.7,MM.brass,0,0,0,beam,10);bar.rotation.z=Math.PI/2;
 for(const sd of[-1,1]){for(const dz of[-0.3,0.3]){const str=cyl(0.015,0.015,0.72,MM.dark,sd*1.28,-0.36,dz,beam,5);str.rotation.x=dz>0?0.4:-0.4}
  const pan=cyl(0.46,0.3,0.12,MM.gold,sd*1.28,-0.74,0,beam,20)}
 nutmegFruit(beam,-1.28,-0.38,0,0.72);
 house(beam,1.28,-0.72,0.42);return g}
function runModel(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const isle=sph(1,MM.leaf,0,0.18,0,g);isle.scale.set(1.9,0.55,0.85);
 const sand=sph(1,MM.sand,0,0.02,0,g);sand.scale.set(2.05,0.3,0.98);
 for(let i=0;i<9;i++)nutmegTree(g,-1.45+i*0.36,0.12-Math.abs(i-4)*0.05,0.34,0.42);
 return g}
function manhattanModel(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const isle=sph(1,MM.marsh,0,0.12,0,g);isle.scale.set(1.75,0.42,0.8);
 box(2.9,0.08,0.34,MM.sea2,0,0.34,0.28,g);
 for(let i=0;i<7;i++)house(g,-1.25+i*0.4,-0.18+(i%2)*0.34,0.34,(rnd()-0.5)*0.3);
 const fort=cyl(0.34,0.4,0.62,MM.stone,-1.45,0.55,-0.1,g,4);fort.rotation.y=Math.PI/4;
 for(let i=0;i<6;i++)tree(g,0.5+rnd()*1.2,-0.4+rnd()*0.7,0.5,0.3);
 return g}
function mapTable(parent,x,z){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 box(8.6,0.28,3.4,MM.wood,0,1.02,0,g);
 const top=mesh(new THREE.PlaneGeometry(8.2,3.0),MM.parch,0,1.17,0,g);top.rotation.x=-Math.PI/2;top.receiveShadow=true;
 for(const sx of[-3.9,3.9])for(const sz of[-1.4,1.4])box(0.3,1.0,0.3,MM.dark,sx,0.5,sz,g);
 runModel(g,-2.45,1.28,-0.35,0.92);manhattanModel(g,2.45,1.28,-0.35,0.92);
 scale(g,0,1.16,0.55,0.78);
 basket(g,-3.7,1.42,0.95,0.8);basket(g,3.7,1.42,0.95,0.8);
 return g}
function ground(parent,material){box(30,0.5,17,material,0,-0.25,-2,parent)}
// SET A x0 ruang peta
const setA=new THREE.Group();scene.add(setA);
{ground(setA,MM.floor);mapTable(setA,0,-3.1);
 box(17,8.5,0.4,mat('#6e4e30',0.95),0,4.2,-9.6,setA);
 const bigMap=mesh(new THREE.PlaneGeometry(11,5.4),MM.parch,0,4.5,-9.35,setA);bigMap.castShadow=false;
 board('NUTMEG ISLAND',-6.6,3.9,-4.4,0.2,0.95,setA,'RUN');board('MANHATTAN',6.6,3.9,-4.4,-0.2,0.95,setA,'1667');
 board('SETTLED AGAINST?',0,6.7,-9.2,0,1.05,setA,'NOT SO SIMPLE')}
function seaCoast(parent){box(30,0.45,7.5,MM.sea,0,-0.12,-8.6,parent);
 for(let i=0;i<12;i++){const w=box(1.1+rnd()*1.4,0.07,0.16,MM.white,-11+rnd()*22,0.14,-6.2-rnd()*4.4,parent);w.castShadow=false;waves.push({w,x:w.position.x,ph:rnd()*6.28})}}
// SET B x+40 kebun pala Banda
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{ground(setB,MM.sand);seaCoast(setB);
 nutmegTree(setB,-4.6,-4.6,1.5);nutmegTree(setB,4.9,-5.0,1.65);nutmegTree(setB,-8.2,-3.4,1.15);nutmegTree(setB,8.4,-3.2,1.2);nutmegTree(setB,0.2,-6.4,1.35);
 nutmegFruit(setB,0.1,2.65,-3.6,1.55);
 basket(setB,-2.9,0.32,-2.2,1.15);basket(setB,3.1,0.32,-2.4,1.05);
 ship(setB,6.8,-9.6,1.05,0.25);ship(setB,-7.4,-10.4,0.85,-0.2);
 house(setB,-6.4,-2.6,0.9,0.2);house(setB,6.6,-2.4,0.85,-0.2);
 board('ONLY SOURCE',-6.7,4.3,-4.2,0.16,0.92,setB,'NUTMEG + MACE');board('BANDA',6.8,4.3,-4.2,-0.16,0.92,setB,'ONE FRUIT, TWO SPICES');
 board('RED LACE = MACE',0,6.5,-9.8,0,1.0,setB,'DARK SEED = NUTMEG')}
// SET C x+80 benteng VOC muram
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{ground(setC,mat('#5e7a3e',1));seaCoast(setC);
 box(15,3.1,1.1,MM.stone,0,1.55,-7.6,setC);
 for(const sx of[-5.6,5.6]){cyl(1.15,1.3,4.4,MM.stone,sx,2.2,-7.6,setC,20);cyl(1.3,1.3,0.4,MM.stone,sx,4.55,-7.6,setC,20)}
 box(2.0,2.5,0.35,MM.dark,0,1.25,-6.98,setC);
 for(let i=0;i<9;i++)box(0.75,0.62,0.5,MM.stone,-6.4+i*1.6,3.42,-7.6,setC);
 house(setC,-5.4,-3.6,1.0,0.25);house(setC,5.5,-3.8,0.95,-0.2);house(setC,-8.3,-2.8,0.8,0.4);
 for(let i=0;i<6;i++){const b=cyl(0.34,0.38,0.85,MM.wood2,-3.4+i*0.82,0.43,-2.9,setC,13);
  const ring=mesh(new THREE.TorusGeometry(0.37,0.03,8,20),MM.dark,-3.4+i*0.82,0.68,-2.9,setC);ring.rotation.x=Math.PI/2}
 nutmegTree(setC,-8.6,-5.2,1.2);nutmegTree(setC,8.7,-5.0,1.25);
 ship(setC,7.2,-10.2,1.0,0.2);
 board('1621',-6.5,4.6,-4.6,0.15,0.95,setC,'REMEMBER');board('VOC MONOPOLY',6.6,4.6,-4.6,-0.15,0.92,setC,'BUILT WITH VIOLENCE');
 board('MOST BANDANESE',0,6.8,-10.0,0,1.0,setC,'KILLED, ENSLAVED, EXPELLED')}
// SET D x+120 meja Breda + callback skyline
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{ground(setD,MM.floor);
 box(17,8.5,0.4,mat('#9a7a52',0.95),0,4.2,-9.8,setD);
 // skyline Manhattan kanan, Run hijau kiri (callback)
 for(let i=0;i<9;i++){const hgt=2.2+((i*37)%5)*0.85;box(0.85,hgt+1.2,0.7,i%2?MM.grey:mat('#4a5560',0.7),4.6+i*0.95,(hgt+1.2)/2+0.4,-8.6,setD)}
 runModel(setD,-5.6,0.55,-8.6,1.25);nutmegTree(setD,-8.3,-6.8,1.25);nutmegTree(setD,-3.4,-7.0,1.05);
 const g=new THREE.Group();g.position.set(0,0,-3.2);setD.add(g);
 box(7.6,0.28,3.0,MM.wood,0,1.02,0,g);
 const parch=mesh(new THREE.PlaneGeometry(3.6,2.2),MM.parch,0,1.17,0,g);parch.rotation.x=-Math.PI/2;
 for(const sx of[-3.4,3.4])for(const sz of[-1.2,1.2])box(0.3,1.0,0.3,MM.dark,sx,0.5,sz,g);
 scale(g,-2.7,1.16,0.3,0.72);basket(g,2.8,1.42,0.6,0.85);
 const quill=cyl(0.02,0.045,1.15,MM.white,1.15,1.32,0.45,g,8);quill.rotation.z=1.05;quill.rotation.x=0.4;
 const seal=sph(0.19,MM.red,0.95,1.22,-0.55,g);seal.scale.y=0.38;
 board('UTI POSSIDETIS',-6.4,4.5,-4.6,0.15,0.95,setD,'KEEP WHAT YOU HOLD');board('BREDA 1667',6.5,4.5,-4.6,-0.15,0.95,setD,'31 JULY');
 board('BOTH THOUGHT THEY WON',0,6.9,-9.4,0,1.0,setD,'FOR NUTMEG, RUN WAS THE PRIZE')}
// buah pala digenggam Sari (grip mitten)
const heldFruit=new THREE.Group();scene.add(heldFruit);nutmegFruit(heldFruit,0,0,0,0.85);
function holdFruit(c){heldFruit.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.42);P.y=1.02;
 heldFruit.scale.setScalar(0.44);heldFruit.position.copy(P);heldFruit.rotation.set(0.08,c.root.rotation.y,0.1);
 arm(c,'Left',P.clone().add(V(0,-0.16,0)),dirW(c,1,-0.4,0.3))}
// gulungan peta digenggam Bram
const scroll=new THREE.Group();scene.add(scroll);
{const roll=cyl(0.13,0.13,1.25,MM.parch,0,0,0,scroll,16);roll.rotation.z=0.5;
 cyl(0.05,0.05,0.22,MM.wood,0.32,0.52,0,scroll,8);cyl(0.05,0.05,0.22,MM.wood,-0.32,-0.52,0,scroll,8);
 const band=mesh(new THREE.TorusGeometry(0.14,0.03,8,20),MM.red,0,0,0,scroll);band.rotation.y=Math.PI/2;band.rotation.z=0.5}
function holdScroll(c){scroll.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48).addScaledVector(sd,-0.32);P.y=1.18;
 scroll.scale.setScalar(0.5);scroll.position.copy(P);scroll.rotation.set(-0.08,c.root.rotation.y,-0.12);
 arm(c,'Right',P.clone().add(V(0,-0.2,0)),dirW(c,-1,-0.3,0.4))}
// keranjang pala pedagang ketiga
const heldBasket=new THREE.Group();scene.add(heldBasket);basket(heldBasket,0,0,0,0.9);
function holdBasket(c){heldBasket.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.3);P.y=0.92;
 heldBasket.scale.setScalar(0.72);heldBasket.position.copy(P);heldBasket.rotation.set(0.05,c.root.rotation.y,0.04);
 arm(c,'Left',P.clone().add(V(0,0.3,0)),dirW(c,1,-0.4,0.3))}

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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;heldFruit.visible=false;scroll.visible=false;heldBasket.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(sari,x1,z1,ry1);place(bram,x2,z2,ry2)}

const CARDS=[["NUTMEG ISLAND vs MANHATTAN!", 285, 60, "#ffe36b"], ["MANHATTAN?! FOR SPICE?", 285, 72, "#ffffff"], ["RUN CONTROLLED A FORTUNE", 285, 72, "#7ff2e2"], ["RUN: 3 KM LONG", 300, 88, "#ffe36b"], ["THAT SPECK vs NYC?", 300, 88, "#ffffff"], ["1667: MUDDY TRADING POST", 285, 72, "#7ff2e2"], ["NEW AMSTERDAM, 1664", 300, 80, "#ffe36b"], ["WHY FIGHT FOR TREES?", 300, 80, "#ffffff"], ["RED LACE OUTSIDE", 300, 88, "#ff8a7a"], ["NUTMEG + MACE", 300, 96, "#ffe36b"], ["TWO SPICES, ONE FRUIT?!", 285, 72, "#ffffff"], ["ONLY KNOWN SOURCE", 300, 84, "#7ff2e2"], ["TRADED FOR CENTURIES", 300, 80, "#ffe36b"], ["MONOPOLY PROFITS", 300, 88, "#ffffff"], ["EXCLUSIVE CONTRACTS", 300, 84, "#ff8a7a"], ["THEY KEPT SELLING", 300, 88, "#ffe36b"], ["ENGLAND'S LOOPHOLE?", 300, 84, "#ffffff"], ["1616: ENGLISH PROTECTION", 285, 68, "#7ff2e2"], ["ONE FOOTHOLD CRACKS IT", 285, 72, "#ffe36b"], ["WORTH A WAR?", 300, 96, "#ffffff"], ["BUILT WITH VIOLENCE", 300, 84, "#ff8a7a"], ["1621: MOST BANDANESE", 300, 80, "#ffffff"], ["THAT IS DEVASTATION", 300, 84, "#ff8a7a"], ["FAMILIES SHATTERED", 300, 88, "#ffffff"], ["RUN EMPTIED, TREES CUT", 285, 72, "#ff8a7a"], ["WHY CLAIM IT STILL?", 300, 84, "#ffffff"], ["THE CLAIM THREATENED CONTROL", 285, 60, "#7ff2e2"], ["ENGLAND: MANHATTAN / DUTCH: RUN", 285, 56, "#ffe36b"], ["SIMPLY SWAPPED?", 300, 92, "#ffffff"], ["UTI POSSIDETIS", 300, 96, "#7ff2e2"], ["31 JULY 1667", 300, 100, "#ffe36b"], ["BOTH THOUGHT THEY WON?", 285, 72, "#ffffff"], ["RUN LOOKED LIKE VICTORY", 285, 72, "#7ff2e2"], ["SEEDLINGS ESCAPED", 300, 88, "#ffe36b"], ["MANHATTAN TOWERS, RUN QUIET", 285, 64, "#ffffff"], ["TINY ISLAND, HUGE STORY", 285, 72, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "snap", "hero", "crane", "ots", "whip", "hero", "snap", "ots", "dolly", "crane", "whip", "dolly", "crane", "whip", "ots", "hero", "snap", "hero", "whip", "ots", "dolly", "crane", "whip", "hero", "snap", "ots", "hero"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(sari,t);idle(bram,t);
  if(off>=40){place(guide,off-2.65,0.25,0.45);idle(guide,t);face(guide,li>=20&&li<=24?'calm':'grin');holdBasket(guide)}
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t)}
  const somber=li>=20&&li<=24;
  face(sari,sp==='sari'?(somber?'calm':'grin'):(somber?'calm':'wide'));
  face(bram,sp==='bram'?(somber?'calm':'wide'):'calm');
  if(li===35){wave(sari,t);face(sari,'grin');face(bram,'grin')}
  else pointAt(sari,V(off+0.4,2.4,-4.2));
  holdFruit(sari);if(li!==35)holdScroll(bram);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='bram'&&!somber)bangAt=headC(bram).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["nutmeg", "island", "manhattan", "because", "fortune", "run", "banda", "muddy", "amsterdam", "1664", "fruit", "seed", "red", "lace", "mace", "spices", "only", "source", "centuries", "monopoly", "voc", "exclusive", "loophole", "1616", "protection", "foothold", "violence", "1621", "killed", "enslaved", "expelled", "devastation", "shattered", "removed", "destroyed", "claim", "breda", "uti", "possidetis", "1667", "victory", "seedlings", "escaped", "cracked", "towers", "quiet", "subscribe"]);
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
const CHARMAP={sari,bram};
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
 if(talking(li,t)){if(sp==='sari'&&sari.root.visible)face(sari,'talk');if(sp==='bram'&&bram.root.visible)face(bram,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of scaleBeams)b.rotation.z=-0.16+Math.sin(t*1.7)*0.035;
 for(const s of ships){s.g.position.y=Math.sin(t*0.9+s.ph)*0.09;s.g.rotation.z=Math.sin(t*0.7+s.ph)*0.022}
 for(const w of waves)w.w.position.x=w.x+Math.sin(t*1.3+w.ph)*0.35;
 for(const f of flags)f.rotation.y=Math.sin(t*3.2)*0.28;
 heldFruit.rotation.y+=0;heldFruit.rotation.z=0.1+Math.sin(t*2.0)*0.05;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
