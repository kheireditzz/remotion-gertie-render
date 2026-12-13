// Video 248 Fennec Fox — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#e8c898');
scene.fog=new THREE.Fog('#e8c8a0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.50;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
let seed=248;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5a8ab8');gr.addColorStop(0.55,'#e8b878');gr.addColorStop(1,'#f2d098');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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









// ===== Video 248 sets ref ref-photos/: fennec krem telinga raksasa pink-inner, dune Sahara =====
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a6238';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#d8b078','#b89058','#e8c898','#a87f4c'][i%4];g.globalAlpha=0.5;
  g.fillRect(rnd()*w,rnd()*h,3+rnd()*16,2)}g.globalAlpha=0.35;g.strokeStyle='#a87f4c';g.lineWidth=3;
 for(let r=0;r<9;r++){g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,r*60+Math.sin(x*0.03+r)*10);g.stroke()}g.globalAlpha=1},6,6);
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e0c090';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){g.strokeStyle=['#c8a068','#e8d0a8','#f2e2c0','#b89058'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y+16+rnd()*26);g.stroke()}g.globalAlpha=1},2,2);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#e8c898';g.beginPath();g.moveTo(0,h*0.62);g.quadraticCurveTo(w*0.4,h*0.48,w,h*0.6);g.lineTo(w,h*0.78);g.lineTo(0,h*0.78);g.fill();
 // fox face giant ears (ref)
 g.fillStyle='#e8c898';g.strokeStyle='#6e4a26';g.lineWidth=7;
 for(const sd of[-1,1]){g.beginPath();g.ellipse(w/2+sd*118,h*0.26,74,118,sd*0.32,0,7);g.fill();g.stroke();
  g.fillStyle='#e8a8a0';g.beginPath();g.ellipse(w/2+sd*118,h*0.27,44,82,sd*0.32,0,7);g.fill();g.fillStyle='#e8c898'}
 g.beginPath();g.ellipse(w/2,h*0.5,104,88,0,0,7);g.fill();g.stroke();
 g.fillStyle='#f2e2c0';g.beginPath();g.ellipse(w/2,h*0.6,52,36,0,0,7);g.fill();
 g.fillStyle='#17100a';g.beginPath();g.ellipse(w/2,h*0.57,15,11,0,0,7);g.fill();
 for(const sd of[-1,1]){g.beginPath();g.arc(w/2+sd*46,h*0.47,11,0,7);g.fill()}
 g.textAlign='center';g.font='62px Anton, sans-serif';g.fillStyle='#8a3a1e';g.fillText('GIANT EARS?!',w/2,h*0.87);
 g.font='42px Anton, sans-serif';g.fillStyle='#145a6e';g.fillText('SMALLEST FOX',w/2,h*0.95);});
const MM={fur:mat('#ffffff',0.92,0,texFur),furD:mat('#b89058',0.95),cream:mat('#f2e2c0',0.9),muzzle:mat('#e8d0a8',0.85),
 earIn:mat('#e8a8a0',0.75),earEdge:mat('#8a6238',0.9),pupil:mat('#120c08',0.25),nose:mat('#17100a',0.35),
 sand:mat('#ffffff',0.98,0,texSand),sand2:mat('#c8a068',0.98),sand3:mat('#b89058',0.98),darkHole:mat('#3a2818',1),
 grass:mat('#a89a4c',0.95),grass2:mat('#7a7a3a',0.95),shrub:mat('#6e7a3e',0.95),shrub2:mat('#8a9a4e',0.95),
 rock:mat('#9a8a72',0.95),rock2:mat('#7c6e58',0.95),beetle:mat('#2a2018',0.4,0.3),fruit:mat('#c86a2a',0.7),
 wood:mat('#6e4a26',0.92),wood2:mat('#8a5e30',0.92),steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),
 black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),
 orange:mat('#e86a10',0.65),teal:mat('#0e7a6e',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4}),
 heat:new THREE.MeshStandardMaterial({color:'#ff9a6a',emissive:'#c84a1e',emissiveIntensity:0.9,transparent:true,opacity:0.85,roughness:0.3}),
 ring:new THREE.MeshStandardMaterial({color:'#ffe8b8',emissive:'#c89a3a',emissiveIntensity:0.7,transparent:true,opacity:0.85,roughness:0.3})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function grassTuft(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const a=(i/9-0.5)*1.1,bl=cyl(0.005,0.012,0.55,i%2?MM.grass:MM.grass2,Math.sin(a)*0.16,0.3,(rnd()-0.5)*0.12,g,5);
  bl.rotation.z=a;bl.castShadow=false}
 const sh=sph(0.16,MM.shrub2,0,0.1,0,g);sh.scale.y=0.55;return g}
function burrow(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const mound=sph(0.85,MM.sand2,0,0.05,-0.25,g);mound.scale.set(1.25,0.52,0.95);
 const hole=sph(0.34,MM.darkHole,0,0.22,0.42,g);hole.scale.set(1.05,0.78,0.42);hole.castShadow=false;
 const rim=mesh(new THREE.TorusGeometry(0.36,0.07,8,24),MM.sand3,0,0.24,0.5,g);rim.scale.set(1.05,0.8,1);
 for(let i=0;i<7;i++){const p=sph(0.09+rnd()*0.08,MM.sand3,(rnd()-0.5)*1.5,0.05,0.55+rnd()*0.5,g);p.scale.y=0.5}
 grassTuft(g,-0.85,0.25,0.9);grassTuft(g,0.9,0.1,0.75);return g}
function fox(parent,x,z,s=1,ry=0,mode='hero'){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const low=mode==='sleep'?0.55:1;
 // body cream horizontal, chest, belly pale (ref side/front)
 const body=sph(0.5,MM.fur,0,0.62*low,-0.08,g);body.scale.set(0.74,0.62,1.28);
 const chest=sph(0.4,MM.cream,0,0.58*low,0.34,g);chest.scale.set(0.7,0.66,0.85);
 // bushy tail behind, black tip
 limbTube(g,[[0,0.66*low,-0.62],[0.22,0.5*low,-1.05],[0.38,0.34*low,-1.42]],0.15,MM.fur);
 const tip=sph(0.16,MM.black,0.42,0.3*low,-1.52,g);tip.scale.set(0.85,0.8,1.25);
 const tailMid=sph(0.2,MM.fur,0.24,0.46*low,-1.14,g);tailMid.scale.set(0.85,0.85,1.35);
 // head + GIANT ears (signature)
 const headG=new THREE.Group();headG.position.set(0,(mode==='dig'?0.62:0.98)*low,0.68);g.add(headG);TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(mode==='listen')headG.rotation.z=0.22;
 const head=sph(0.32,MM.fur,0,0,0,headG);head.scale.set(0.92,0.86,0.9);
 const muz=sph(0.16,MM.muzzle,0,-0.11,0.32,headG);muz.scale.set(0.66,0.55,1.55);
 sph(0.05,MM.nose,0,-0.07,0.57,headG);
 for(const sd of[-1,1]){
  const ear=sph(0.36,MM.fur,sd*0.32,0.5,-0.04,headG);ear.scale.set(0.95,1.3,0.28);ear.rotation.z=-sd*0.42;
  const inner=sph(0.24,MM.earIn,sd*0.34,0.48,0.04,headG);inner.scale.set(0.55,1.05,0.14);inner.rotation.z=-sd*0.42;
  const tuft=sph(0.08,MM.white,sd*0.33,0.36,0.07,headG);tuft.scale.set(0.6,0.9,0.25);tuft.rotation.z=-sd*0.4;
  if(mode==='sleep'){const eye=box(0.11,0.018,0.02,MM.pupil,sd*0.15,0.03,0.29,headG);eye.rotation.z=sd*0.15}
  else{sph(0.058,MM.pupil,sd*0.15,0.05,0.28,headG);
   const hi=sph(0.017,MM.white,sd*0.15-0.016,0.085,0.31,headG);hi.castShadow=false}}
 // slender legs + furry paws on sand (contact)
 for(const [lx,lz] of [[-0.24,0.38],[0.24,0.38],[-0.26,-0.42],[0.26,-0.42]]){
  limbTube(g,[[lx,0.52*low,lz],[lx*1.08,0.28,lz+0.03],[lx*1.1,0.07,lz+0.06]],0.062,MM.fur);
  const paw=sph(0.11,MM.cream,lx*1.1,0.055,lz+0.13,g);paw.scale.set(0.85,0.42,1.35)}
 if(mode==='dig'){ // sand spray + beetle prey
  for(let i=0;i<16;i++){const p=sph(0.035+rnd()*0.05,MM.sand3,(rnd()-0.5)*0.9,0.12+rnd()*0.55,1.0+rnd()*0.5,g);p.castShadow=false;
   bubbles.push({m:p,y:p.position.y,ph:rnd()*6.28})}
  const bt=sph(0.11,MM.beetle,0.42,0.09,1.25,g);bt.scale.set(0.85,0.55,1.25);
  for(const sd of[-1,1])for(let li=0;li<3;li++){const leg=cyl(0.012,0.012,0.2,MM.beetle,0.42+sd*0.13,0.05,1.14+li*0.11,g,5);leg.rotation.z=sd*1.1}}
 if(mode==='listen'){ // sound rings from buried prey mound
  const mound=sph(0.3,MM.sand3,0.75,0.04,1.15,g);mound.scale.y=0.45;
  for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.2+i*0.17,0.022,8,36),MM.ring,0.75,0.16+i*0.05,1.15,g);
   r.rotation.x=Math.PI/2-0.35;r.castShadow=false;if(i===1)glowLayer=r}}
 if(mode==='heat'){ // radiator rings around ears
  for(const sd of[-1,1])for(let i=0;i<2;i++){const r=mesh(new THREE.TorusGeometry(0.42+i*0.16,0.028,8,36),MM.heat,sd*0.3,1.5,0.62,g);
   r.rotation.z=-sd*0.34;r.castShadow=false;if(sd===1&&i===0)glowLayer=r}}
 if(mode==='family'){ // two kits beside
  fox(g,-0.95,0.55,0.52,0.35,'hero');fox(g,0.95,0.35,0.46,-0.3,'listen')}
 if(mode==='fruit'){ // roots + desert fruit at paws
  for(let i=0;i<4;i++){const fr=sph(0.1,MM.fruit,-0.45+i*0.28,0.09,1.05,g);fr.scale.y=0.85}
  limbTube(g,[[-0.55,0.05,1.25],[-0.25,0.14,1.35],[0.1,0.05,1.28]],0.035,MM.wood2)}
 HOPPERS.push({g,x,ph:rnd()*6.28});
 return g}
function duneFloor(parent){
 const sand=box(30,0.4,20,MM.sand,0,-0.22,-3,parent);sand.castShadow=false;
 for(const [dx,dz,ds] of [[-10,-13,1.4],[9,-14,1.6],[0,-17,2.0],[-14,-8,1.0],[14,-8,1.1]]){
  const dune=sph(4.4,MM.sand2,dx,0.1,dz,parent);dune.scale.set(1.5*ds,0.42*ds,0.75);dune.castShadow=false;
  const crest=sph(3.2,MM.sand3,dx+1.2,0.85*ds,dz+0.6,parent);crest.scale.set(1.4*ds,0.2*ds,0.5);crest.castShadow=false}
 for(let i=0;i<22;i++)grassTuft(parent,-11+rnd()*22,-1.5-rnd()*8,0.75+rnd()*0.7);
 for(let i=0;i<10;i++){const r=sph(0.18+rnd()*0.3,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.05,-2-rnd()*7,parent);r.scale.y=0.6}
 for(let i=0;i<8;i++){const sh=sph(0.32+rnd()*0.25,i%2?MM.shrub:MM.shrub2,-10+rnd()*20,0.22,-3.5-rnd()*6,parent);sh.scale.y=0.62}
 // camp crates + water bottle (research camp, grip-scale props)
 for(const dx of[-6.4,-5.6]){box(0.72,0.72,0.72,MM.wood2,dx,0.38,-0.7,parent);box(0.76,0.1,0.76,MM.wood,dx,0.78,-0.7,parent)}
 for(const dx of[5.9,6.6]){cyl(0.16,0.16,0.72,MM.teal,dx,0.38,-0.7,parent,16);cyl(0.09,0.09,0.14,MM.alu,dx,0.8,-0.7,parent,12)}
 for(let i=0;i<10;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-7+rnd()*14,0.5+rnd()*2.4,-3-rnd()*4,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 hero fox giant ears
const setA=new THREE.Group();scene.add(setA);
{duneFloor(setA);
 fox(setA,3.15,-4.4,1.65,-0.22,'hero');
 fox(setA,-4.1,-5.6,1.0,0.25,'listen');
 burrow(setA,6.3,-3.6,1.05,-0.3);
 board('GIANT EARS?!',-6.9,5.2,-4.2,0.18,0.95,setA,'SMALLEST FOX');
 board('HEARS UNDER SAND',7.0,5.2,-4.2,-0.18,0.9,setA,'THEN DIGS FAST');
 board('FENNEC FOX',0,7.9,-10.8,0,1.02,setA,'SAHARA DESERT')}
// SET B x+40 radiator ears, furry soles, burrow
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{duneFloor(setB);
 fox(setB,-0.9,-4.2,1.5,0.12,'heat');
 fox(setB,3.7,-5.4,1.1,-0.2,'dig');
 burrow(setB,-5.6,-3.4,1.2,0.25);burrow(setB,6.4,-3.8,0.95,-0.35);
 // magnified furry paw prop on stand
 const pawBig=sph(0.55,MM.cream,-4.7,1.05,-2.4,setB);pawBig.scale.set(0.9,0.5,1.35);pawBig.rotation.y=0.3;
 for(let i=0;i<4;i++){const toe=sph(0.16,MM.cream,-5.05+i*0.24,0.88,-1.72,setB);toe.scale.set(0.8,0.5,1.2)}
 cyl(0.06,0.08,0.85,MM.wood,-4.7,0.42,-2.4,setB,10);
 board('EAR RADIATORS',-6.9,5.3,-4.2,0.18,0.92,setB,'HEAT ESCAPES');
 board('FURRY SOLES',6.9,5.3,-4.2,-0.18,0.92,setB,'HOT SAND GRIP');
 board('WATER FROM FOOD',0,7.9,-10.8,0,0.98,setB,'NOT NEVER DRINKS')}
// SET C x+80 family, kits, not a pet
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{duneFloor(setC);
 fox(setC,2.7,-3.9,1.5,0.05,'family');
 fox(setC,-3.9,-5.2,1.05,0.3,'sleep');
 burrow(setC,-6.2,-3.5,1.25,0.2);burrow(setC,6.5,-3.7,1.0,-0.3);burrow(setC,0.2,-8.5,1.35,0);
 board('FAMILY BURROW',-6.9,5.3,-4.2,0.18,0.92,setC,'PAIRS + KITS');
 board('NOT A PET!',6.9,5.3,-4.2,-0.18,0.95,setC,'WILD + NOCTURNAL');
 board('LEAST CONCERN',0,7.9,-10.8,0,1.0,setC,'GLOBALLY, IUCN')}
// SET D x+120 Sahara map, threats, keep distance
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{duneFloor(setD);
 fox(setD,3.4,-4.2,1.45,0.05,'fruit');
 fox(setD,-3.9,-5.8,0.95,-0.15,'listen');
 burrow(setD,6.6,-3.6,1.0,-0.3);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#8a6238';g.fillRect(0,0,w,h);
  g.fillStyle='#e8c898';g.beginPath();g.ellipse(w*0.5,h*0.42,w*0.42,h*0.3,0,0,7);g.fill();
  g.strokeStyle='#8a6238';g.lineWidth=6;g.stroke();
  g.fillStyle='#7ab85a';for(const [x,y] of [[150,300],[300,240],[450,320],[360,420]]){g.beginPath();g.arc(x,y,24,0,7);g.fill()}
  g.fillStyle='#e86a10';for(const [x,y] of [[220,380],[500,250]]){g.beginPath();g.arc(x,y,20,0,7);g.fill()}
  g.fillStyle='#5a3a1e';g.textAlign='center';g.font='84px Anton, sans-serif';g.fillText('SAHARA',w/2,690);
  g.font='34px Anton, sans-serif';g.fillText('HUGE RANGE',w/2,90)});
 const map=mesh(new THREE.PlaneGeometry(4.4,5.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-3.8,4.0,-8.9,setD);map.castShadow=false;
 box(4.6,5.5,0.12,MM.wood,-3.8,4.0,-9.08,setD);
 const scope=new THREE.Group();scope.position.set(5.4,0,-1.9);setD.add(scope);
 const tube=cyl(0.14,0.17,1.15,MM.teal,0,1.45,0,scope,16);tube.rotation.x=Math.PI/2-0.22;
 cyl(0.1,0.1,0.08,MM.glass,0,1.58,-0.55,scope,16).rotation.x=Math.PI/2-0.22;
 for(let i=0;i<3;i++){const a=i/3*6.28,leg=cyl(0.035,0.035,1.5,MM.steel,Math.cos(a)*0.34,0.72,Math.sin(a)*0.34,scope,8);
  leg.rotation.z=Math.cos(a)*0.42;leg.rotation.x=-Math.sin(a)*0.42}
 board('LOCAL THREATS',-6.9,5.6,-4.2,0.15,0.9,setD,'PET TRAPPING HURTS');
 board('LEAVE FOXES WILD',7.0,5.6,-4.2,-0.15,0.88,setD,'ADMIRE, DO NOT BUY');
 board('NUMBERS UNKNOWN',0,8.0,-11.0,0,0.98,setD,'HUGE RANGE HELPS')}
// panel fox digenggam Amara
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.34);P.y=0.98;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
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
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.28,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur pemandu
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
const CARDS=[["GIANT EARS?!", 285, 76, "#ffe36b"], ["REAL EARS?!", 285, 72, "#ffffff"], ["BECAUSE: SMALLEST FOX!", 285, 60, "#7ff2e2"], ["SAHARA DESERT", 285, 70, "#ffe36b"], ["HEAR UNDER SAND?", 285, 64, "#ffffff"], ["DIGS WITH 4 FEET!", 285, 66, "#7ff2e2"], ["BUGS, ROOTS, FRUIT", 285, 64, "#ffe36b"], ["DRINKING WATER?", 285, 68, "#ffffff"], ["WATER FROM FOOD", 285, 68, "#7ff2e2"], ["NOT NEVER DRINKS", 285, 66, "#ffe36b"], ["EAR RADIATORS?!", 285, 68, "#ffffff"], ["HEAT ESCAPES!", 285, 72, "#ff9a7a"], ["PALE SAND FUR", 285, 70, "#ffe36b"], ["SCORCHING SAND?!", 285, 68, "#ffffff"], ["FURRY SOLES!", 285, 74, "#7ff2e2"], ["COOL BURROWS", 285, 72, "#ffe36b"], ["FOX FAMILIES?", 285, 70, "#ffffff"], ["PAIRS + GROUPS", 285, 68, "#7ff2e2"], ["MANY ENTRANCES", 285, 68, "#ffe36b"], ["BOTH PARENTS?", 285, 70, "#ffffff"], ["OLDER YOUNG HELP", 285, 64, "#7ff2e2"], ["2 TO 5 KITS", 285, 74, "#ffe36b"], ["KEEP AS PET?", 285, 72, "#ffffff"], ["NO! WILD + NOCTURNAL", 285, 58, "#ff9a7a"], ["LEAST CONCERN", 285, 70, "#ffe36b"], ["SAFE EVERYWHERE?", 285, 64, "#ffffff"], ["PET TRAPPING HURTS", 285, 62, "#ff9a7a"], ["ROADS + DOGS", 285, 72, "#ffe36b"], ["HUGE SAHARA!", 285, 72, "#ffffff"], ["NUMBERS UNKNOWN", 285, 66, "#7ff2e2"], ["CITES TRADE RULES", 285, 62, "#ffe36b"], ["ADMIRE, DON'T BUY", 285, 64, "#ffffff"], ["LEAVE FOXES WILD", 285, 66, "#7ff2e2"], ["EARS AT DUSK", 285, 72, "#ffe36b"], ["DESERT GENIUS!", 285, 72, "#ffffff"], ["SUBSCRIBE + SHARE!", 300, 80, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80,80,80,120,120,120,120,120,120,120,120,0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdPanel(maya);if(li!==35)holdMagnifier(finn);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["tiny", "fox", "ears", "giant", "satellite", "enormous", "because", "fennec", "smallest", "earth", "sahara", "hear", "dinner", "sand", "digs", "insects", "rodents", "lizards", "eggs", "roots", "fruit", "drinking", "water", "food", "never", "radiators", "headphones", "blood-rich", "heat", "pale", "sandy", "fur", "sunlight", "dunes", "scorching", "furry", "soles", "protect", "grip", "loose", "families", "burrow", "pairs", "groups", "entrances", "parents", "kits", "cute", "pet", "wild", "nocturnal", "noisy", "dig", "globally", "least", "concern", "iucn", "safe", "trapping", "pets", "local", "roads", "settlements", "dogs", "habitat", "huge", "range", "numbers", "unknown", "cites", "trade", "admire", "buying", "protect", "burrows", "leave", "dusk", "genius", "subscribe", "share", "giant-eared", "desert"]);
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.3;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){const k=(Math.sin(t*0.9+lp.ph)+1)/2;lp.g.position.x=lp.x+(k-0.5)*2.2;lp.g.position.y=lp.y+Math.sin(k*Math.PI)*0.6;lp.g.rotation.z=(k-0.5)*-0.4}
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.22;hp.g.position.y=Math.abs(Math.sin(t*2.2+hp.ph))*0.035;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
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
