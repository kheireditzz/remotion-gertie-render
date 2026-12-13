// Video 238 Southern Cassowary — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc8b0');
scene.fog=new THREE.Fog('#9cc8a8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.06;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
let seed=238;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e7a8e');gr.addColorStop(0.55,'#7fb8a8');gr.addColorStop(1,'#f2c898');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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







// ===== Video 238 sets ref ref-photos/: kasuari bulu hitam kasar, leher biru, wattle merah, casque =====
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1c1a20';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){g.strokeStyle=['#2c2830','#121014','#3a3440','#241f28'][i%4];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y+16+rnd()*26);g.stroke()}g.globalAlpha=1},2,2);
const texSoil=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e6a3e';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#5e6a3e','#75824c','#4c5832','#8a9458'][i%4];g.globalAlpha=0.5;
  g.fillRect(rnd()*w,rnd()*h,3+rnd()*9,2+rnd()*4)}
 for(let i=0;i<300;i++){g.strokeStyle='#3e7a34';g.globalAlpha=0.65;g.lineWidth=2;const x=rnd()*w,y=rnd()*h;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*16);g.stroke()}g.globalAlpha=1},6,6);
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3e7a34';g.fillRect(0,0,w,h);
 for(let i=0;i<1000;i++){g.fillStyle=['#52963e','#2e6226','#66aa4c','#407c32'][i%4];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,16+rnd()*34,7+rnd()*13,rnd()*3,0,7);g.fill()}g.globalAlpha=1},4,4);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e5c44';g.fillRect(0,0,w,h);
 for(let i=0;i<180;i++){g.strokeStyle=['#584832','#827052','#4a3c26','#94825e'][i%4];g.globalAlpha=0.6;g.lineWidth=3+rnd()*5;
  const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+(rnd()-0.5)*40,h/2,x+(rnd()-0.5)*24,h);g.stroke()}g.globalAlpha=1},2,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#eef2da';g.fillRect(0,0,w,h);g.strokeStyle='#1e2c14';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // cassowary silhouette: black body, blue neck, casque, red wattles, strong legs
 g.fillStyle='#1c1a20';g.beginPath();g.ellipse(w*0.46,h*0.5,120,88,-0.25,0,7);g.fill();
 g.strokeStyle='#1450c8';g.lineWidth=44;g.lineCap='round';
 g.beginPath();g.moveTo(w*0.6,h*0.44);g.quadraticCurveTo(w*0.72,h*0.3,w*0.7,h*0.2);g.stroke();
 g.fillStyle='#1450c8';g.beginPath();g.arc(w*0.7,h*0.18,34,0,7);g.fill();
 g.fillStyle='#7a6a4e';g.beginPath();g.moveTo(w*0.62,h*0.16);g.quadraticCurveTo(w*0.7,h*0.02,w*0.78,h*0.14);g.quadraticCurveTo(w*0.7,h*0.2,w*0.62,h*0.16);g.fill();
 g.fillStyle='#d8232a';for(const sx of[-1,1]){g.beginPath();g.ellipse(w*0.7+sx*16,h*0.3,11,30,0,0,7);g.fill()}
 g.strokeStyle='#8a8a7a';g.lineWidth=26;
 for(const sx of[-1,1]){g.beginPath();g.moveTo(w*0.46+sx*44,h*0.58);g.lineTo(w*0.46+sx*54,h*0.78);g.stroke()}
 g.textAlign='center';g.font='50px Anton, sans-serif';g.fillStyle='#1e5a2e';g.fillText('PLANTS FORESTS',w/2,h*0.88);
 g.font='42px Anton, sans-serif';g.fillStyle='#8a3a1e';g.fillText('CANNOT FLY',w/2,h*0.96);});
const MM={feather:mat('#ffffff',0.94,0,texFeather),featherD:mat('#2c2830',0.94),blue:mat('#1450c8',0.55),blueD:mat('#0e3a96',0.55),
 casque:mat('#5a4a38',0.7),wattle:mat('#d8232a',0.5),beak:mat('#3a3630',0.45),
 eye:new THREE.MeshStandardMaterial({color:'#c83a1e',roughness:0.12,metalness:0.1,emissive:'#5a1406',emissiveIntensity:0.4}),
 pupil:mat('#120c08',0.25),leg:mat('#8a8a7a',0.85),claw:mat('#d8d2c2',0.4),
 leaf:mat('#ffffff',0.95,0,texLeaf),leaf2:mat('#52963e',0.95),leaf3:mat('#2e6226',0.95),fern:mat('#3e8a3a',0.95),
 soil:mat('#ffffff',0.98,0,texSoil),wood:mat('#6e4a26',0.9),wood2:mat('#8a5e30',0.9),bark:mat('#ffffff',0.96,0,texBark),
 rock:mat('#8a7a68',0.95),rock2:mat('#6e6050',0.95),dung:mat('#5a4630',0.98),seed:mat('#c8a86a',0.7),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),orange:mat('#e86a10',0.6),teal:mat('#0e7a6e',0.6),fruit:mat('#d84a6a',0.55),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4}),
 ring:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.9,transparent:true,opacity:0.9,roughness:0.3})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function cassowary(parent,x,y,z,s=1,ry=0,mode='stand'){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.62,MM.feather,0,0,0,g);body.scale.set(0.9,0.92,1.32);body.rotation.x=0.18;
 const rump=sph(0.5,MM.featherD,0,0.16,-0.55,g);rump.scale.set(0.9,0.95,0.9);
 // wing stubs with stiff quills
 for(const sd of[-1,1]){const ws=sph(0.3,MM.featherD,sd*0.52,0.05,-0.1,g);ws.scale.set(0.35,0.85,1.15);
  for(let k=0;k<4;k++){const q=cyl(0.012,0.02,0.62,MM.black,sd*0.62,-0.28-k*0.05,-0.42+k*0.16,g,6);q.rotation.x=0.7;q.rotation.z=sd*0.25}}
 // long blue neck + head group (peck/bob)
 const neckG=new THREE.Group();neckG.position.set(0,0.42,0.52);neckG.rotation.x=0.32;g.add(neckG);TARHEADS.push({g:neckG,ph:rnd()*6.28,mode});
 limbTube(neckG,[[0,0,0],[0,0.42,0.14],[0,0.82,0.2]],0.17,MM.blue);
 const throat=sph(0.2,MM.blueD,0,0.3,0.16,neckG);throat.scale.set(0.8,1.3,0.8);
 for(const sd of[-1,1]){const wt=sph(0.09,MM.wattle,sd*0.13,0.52,0.3,neckG);wt.scale.set(0.65,2.1,0.65)}
 const headG=new THREE.Group();headG.position.set(0,0.98,0.22);neckG.add(headG);
 const head=sph(0.21,mat('#8fc4e8',0.55),0,0,0,headG);head.scale.set(0.82,0.95,1.05);
 // tall casque: flattened helmet
 const cas=sph(0.29,MM.casque,0,0.34,-0.04,headG);cas.scale.set(0.44,1.5,1.1);cas.rotation.x=-0.18;
 const casTip=sph(0.13,MM.casque,0,0.58,-0.12,headG);casTip.scale.set(0.4,1.0,0.9);
 const beak=mesh(new THREE.ConeGeometry(0.11,0.42,12),MM.beak,0,-0.06,0.34,headG);beak.rotation.x=Math.PI/2+0.35;beak.scale.x=0.75;
 for(const sd of[-1,1]){
  const eye=sph(0.052,MM.eye,sd*0.13,0.05,0.15,headG);eye.scale.set(0.6,1,1);
  sph(0.028,MM.pupil,sd*0.16,0.05,0.17,headG);
  const hi=sph(0.014,MM.white,sd*0.17,0.09,0.19,headG);hi.castShadow=false}
 // powerful legs, pivoted at hip; 3 toes + dagger inner claw
 const legs=[];
 for(const sd of[-1,1]){
  const hip=new THREE.Group();hip.position.set(sd*0.3,-0.5,0.12);g.add(hip);legs.push(hip);
  const thigh=sph(0.24,MM.featherD,0,-0.16,0,hip);thigh.scale.set(0.8,1.25,0.95);
  limbTube(hip,[[0,-0.34,0.02],[sd*0.03,-0.78,0.06],[sd*0.03,-1.16,0.08]],0.095,MM.leg);
  for(let k=0;k<5;k++){const sc=cyl(0.105,0.105,0.045,MM.rock2,sd*0.03,-0.55-k*0.15,0.07,hip,12)}
  const foot=new THREE.Group();foot.position.set(sd*0.03,-1.22,0.1);hip.add(foot);
  for(const ta of[-0.55,0,0.55]){const toe=sph(0.085,MM.leg,Math.sin(ta)*0.24,-0.02,0.2+Math.cos(ta)*0.12,foot);
   toe.scale.set(0.62,0.42,1.9);toe.rotation.y=ta;
   const cl=mesh(new THREE.ConeGeometry(0.035,0.2,8),MM.claw,Math.sin(ta)*0.34,-0.03,0.42+Math.cos(ta)*0.1,foot);
   cl.rotation.x=Math.PI/2+0.25;cl.rotation.y=ta}
  // dagger inner claw (long, straight)
  const dag=mesh(new THREE.ConeGeometry(0.045,0.44,9),MM.claw,-sd*0.3,-0.02,0.34,foot);
  dag.rotation.x=Math.PI/2+0.18;dag.rotation.y=-sd*0.5}
 if(mode==='walk')LEAPERS.push({g,x,y,ph:rnd()*6.28,legs});
 else if(mode==='peck')HOPPERS.push({g,x,y,ph:rnd()*6.28,neckG});
 else swimmers.push({g,y,ph:rnd()*6.28,fish:false,legs});
 return g}
function rainTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.34,0.55,7.8,MM.bark,0,3.9,0,g,14);
 for(let i=0;i<5;i++){const a=i/5*6.28,br=cyl(0.07,0.14,2.8,MM.bark,Math.cos(a)*1.1,7.4,Math.sin(a)*1.1,g,8);
  br.rotation.z=Math.cos(a)*0.95;br.rotation.x=-Math.sin(a)*0.95;
  const lf=sph(1.05,MM.leaf,Math.cos(a)*2.1,8.3,Math.sin(a)*2.1,g);lf.scale.y=0.62}
 const top=sph(1.5,MM.leaf,0,8.7,0,g);top.scale.y=0.65;
 for(let i=0;i<6;i++){const v=cyl(0.025,0.025,3.4,MM.fern,(rnd()-0.5)*3.4,5.6,(rnd()-0.5)*3.4,g,6);v.castShadow=false}
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<7;i++){const a=i/7*6.28,lf=sph(0.42,i%2?MM.fern:MM.leaf2,Math.cos(a)*0.42,0.34,Math.sin(a)*0.42,g);
  lf.scale.set(1.7,0.16,0.55);lf.rotation.y=-a;lf.rotation.z=Math.cos(a)*0.35}
 return g}
function bigLeaf(parent,x,y,z,s,ry){const lf=sph(0.6,MM.leaf2,x,y,z,parent);lf.scale.set(1.9*s,0.1,0.85*s);lf.rotation.y=ry;lf.rotation.z=0.25;return lf}
function rainFloor(parent){
 const ground=box(26,0.4,16,MM.soil,0,-0.22,-3.5,parent);ground.castShadow=false;
 for(let i=0;i<36;i++){const t=sph(0.16+rnd()*0.3,i%2?MM.leaf3:MM.fern,-11+rnd()*22,0.06,-1.5-rnd()*6,parent);t.scale.y=0.5}
 for(let i=0;i<22;i++){const t=sph(0.12+rnd()*0.22,i%2?MM.fern:MM.leaf2,-8+rnd()*16,0.05,2.2+rnd()*1.6,parent);t.scale.y=0.5}
 for(let i=0;i<10;i++){const r=sph(0.2+rnd()*0.4,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.1,-2-rnd()*5.5,parent);r.scale.y=0.62}
 rainTree(parent,-8.6,-7.2,1.1);rainTree(parent,8.8,-7.4,1.25);rainTree(parent,-3.8,-11,1.45);rainTree(parent,4.8,-11.5,1.55);
 rainTree(parent,0.2,-14.5,1.7);
 fern(parent,-5.8,-3.4,1.2);fern(parent,6.2,-3.8,1.35);fern(parent,-2.2,-6.4,1.0);fern(parent,3.4,-6.8,1.1);fern(parent,7.8,-1.8,0.9);fern(parent,-7.6,-1.6,0.95);
 bigLeaf(parent,-6.8,1.5,-2.6,1.2,0.5);bigLeaf(parent,7.0,1.7,-2.8,1.3,-0.5);bigLeaf(parent,-4.6,2.3,-5.4,1.1,0.3);bigLeaf(parent,5.2,2.5,-5.8,1.15,-0.3);
 for(const dx of[-5.6,-4.85]){box(0.72,0.72,0.72,MM.wood2,dx,0.38,-1.9,parent);box(0.76,0.1,0.76,MM.wood,dx,0.78,-1.9,parent)}
 for(const dx of[5.0,5.75]){cyl(0.3,0.3,0.85,dx<5.4?MM.teal:MM.orange,dx,0.45,-1.9,parent,18);cyl(0.32,0.32,0.09,MM.steel,dx,0.9,-1.9,parent,18)}
 // fallen rainforest fruit
 for(let i=0;i<12;i++){const f=sph(0.15+rnd()*0.1,[MM.orange,MM.fruit,MM.yellow][i%3],-6.5+rnd()*13,0.16,-2.4-rnd()*3.4,parent);f.scale.y=0.88}
 for(let i=0;i<14;i++){const lf=sph(0.09,MM.leaf2,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.6,0.25,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<10;i++){const b=sph(0.035+rnd()*0.04,MM.glow,-6+rnd()*12,0.7+rnd()*3.0,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 hero cassowary + huge fruit
const setA=new THREE.Group();scene.add(setA);
{rainFloor(setA);
 cassowary(setA,2.0,1.89,-3.6,1.1,0.55,'walk');
 cassowary(setA,-3.4,1.72,-5.2,1.0,-0.3,'peck');
 const bigFruit=sph(0.52,MM.fruit,0.6,0.5,-2.9,setA);bigFruit.scale.y=0.92;
 sph(0.16,MM.leaf2,0.6,1.05,-2.9,setA).scale.set(1.6,0.3,0.8);
 board('PLANTS RAINFORESTS?!',-6.9,5.2,-4.2,0.18,0.92,setA,'A FLIGHTLESS BIRD');
 board('CANNOT FLY',7.0,5.2,-4.2,-0.18,0.95,setA,'UP TO 2 METERS');
 board('SOUTHERN CASSOWARY',0,7.9,-10.8,0,0.98,setA,'NEW GUINEA + AUSTRALIA')}
// SET B x+40 casque mystery + legs/claw
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{rainFloor(setB);
 cassowary(setB,0.6,2.07,-4.6,1.2,0.4,'stand');
 cassowary(setB,-4.4,1.72,-5.8,1.0,0.6,'walk');
 for(let i=0;i<4;i++){const r=mesh(new THREE.TorusGeometry(0.34+i*0.28,0.028,8,40),MM.ring,0.4,4.15,-3.7,setB);r.rotation.x=0.25;r.castShadow=false;if(i===1)glowLayer=r}
 board('CASQUE = HELMET?',-6.9,5.3,-4.2,0.18,0.92,setB,'STILL DEBATED');
 board('CLAW UP TO 12 CM',6.9,5.3,-4.2,-0.18,0.92,setB,'NEVER CORNER IT');
 board('POWERFUL LEGS',0,7.9,-10.8,0,1.0,setB,'RUNS + JUMPS')}
// SET C x+80 seeds / gardener
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{rainFloor(setC);
 cassowary(setC,2.8,1.89,-4.2,1.1,-0.35,'peck');
 cassowary(setC,-3.8,1.72,-5.6,1.0,0.5,'walk');
 // dung mound with intact seeds + sprout (tasteful)
 const mound=sph(0.62,MM.dung,-0.6,0.22,-2.7,setC);mound.scale.set(1.25,0.5,1.0);
 for(let i=0;i<7;i++){const sd=sph(0.11,MM.seed,-1.05+rnd()*0.95,0.48,-3.0+rnd()*0.6,setC);sd.scale.set(0.8,0.65,1.25)}
 cyl(0.035,0.05,0.85,MM.fern,-0.6,0.85,-2.7,setC,8);
 for(const sd of[-1,1]){const lf=sph(0.3,MM.leaf2,-0.6+sd*0.3,1.32,-2.7,setC);lf.scale.set(1.7,0.18,0.7);lf.rotation.z=sd*0.5}
 for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.45+i*0.28,0.028,8,40),MM.ring,-0.6,1.1,-2.35,setC);r.rotation.x=0.3;r.castShadow=false;if(i===1)glowLayer=r}
 for(let i=0;i<8;i++){const f=sph(0.17,[MM.orange,MM.fruit,MM.yellow][i%3],-4.5+i*1.2,0.18,-2.2,setC);f.scale.y=0.88}
 board('238+ FRUIT SPECIES',-6.9,5.3,-4.2,0.18,0.9,setC,'A WALKING ORCHARD');
 board('SEEDS PASS INTACT',6.9,5.3,-4.2,-0.18,0.92,setC,'DUNG = FERTILIZER');
 board('RAINFOREST GARDENER',0,7.9,-10.8,0,0.98,setC,'70+ TREES RELY ON IT')}
// SET D x+120 map Papua-Australia + status
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{rainFloor(setD);
 cassowary(setD,3.2,1.98,-4.6,1.15,0.45,'stand');
 cassowary(setD,-3.6,1.72,-5.8,1.0,-0.35,'walk');
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#5e9440';g.strokeStyle='#5e9440';g.lineCap='round';
  // New Guinea island (top) + NE Australia (bottom), stylised
  g.beginPath();g.moveTo(90,180);g.quadraticCurveTo(240,90,430,120);g.quadraticCurveTo(560,145,545,215);
  g.quadraticCurveTo(430,275,250,265);g.quadraticCurveTo(120,255,90,180);g.fill();
  g.beginPath();g.moveTo(180,430);g.quadraticCurveTo(330,380,470,440);g.quadraticCurveTo(520,560,430,680);
  g.quadraticCurveTo(300,720,205,640);g.quadraticCurveTo(150,530,180,430);g.fill();
  g.fillStyle='#e8a83a';g.beginPath();g.ellipse(455,470,42,80,0.3,0,7);g.fill();
  g.fillStyle='#ffffff';g.textAlign='center';g.font='46px Anton, sans-serif';g.fillText('NEW GUINEA',w/2,205);
  g.font='42px Anton, sans-serif';g.fillText('NE AUSTRALIA',330,585);g.font='34px Anton, sans-serif';g.fillText('RAINFOREST',455,480)});
 const map=mesh(new THREE.PlaneGeometry(4.4,5.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-3.8,4.0,-8.9,setD);map.castShadow=false;
 box(4.6,5.5,0.12,MM.wood,-3.8,4.0,-9.08,setD);
 // cassowary road sign
 cyl(0.05,0.05,2.2,MM.steel,6.3,1.1,-2.9,setD,10);
 box(1.15,1.15,0.07,MM.yellow,6.3,2.65,-2.9,setD);
 const signBird=sph(0.3,MM.black,6.3,2.6,-2.83,setD);signBird.scale.set(1.15,0.85,0.25);
 cyl(0.05,0.05,0.55,MM.black,6.55,3.05,-2.83,setD,8);
 for(let i=0;i<6;i++){cyl(0.05,0.07,0.8,MM.bark,-6.4+i*0.75,0.4,-2.6,setD,8);
  const lf=sph(0.34,MM.leaf2,-6.4+i*0.75,1.05,-2.6,setD);lf.scale.y=0.75}
 board('STATUS DIFFERS',-6.9,5.6,-4.2,0.15,0.92,setD,'SPECIES + PLACE');
 board('AUSTRALIA: ENDANGERED',7.0,5.6,-4.2,-0.15,0.86,setD,'SOUTHERN POPULATION');
 board('PROTECT RAINFOREST',0,8.0,-11.0,0,0.98,setD,'KEEP IT CONNECTED')}
// panel kasuari digenggam Wati
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.34);P.y=0.98;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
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
const CARDS=[["PLANTS RAINFORESTS?!", 285, 64, "#ffe36b"], ["A TINY SHOVEL?!", 285, 72, "#ffffff"], ["BECAUSE SEEDS TRAVEL FAR", 285, 58, "#7ff2e2"], ["NEW GUINEA + AUSTRALIA", 285, 60, "#ffe36b"], ["CANNOT FLY AT ALL?!", 285, 64, "#ffffff"], ["UP TO 2 METERS TALL", 285, 64, "#7ff2e2"], ["BLUE NECK, RED WATTLES", 285, 62, "#ffe36b"], ["HELMET FOR SMASHING?", 285, 64, "#ffffff"], ["CASQUE: STILL DEBATED", 285, 64, "#ff9a7a"], ["SOUND, DISPLAY, HEAT?", 285, 64, "#ffe36b"], ["NO PROVEN JOB YET?", 285, 68, "#ffffff"], ["HONESTLY: DEBATED", 285, 68, "#7ff2e2"], ["WINGS ARE TINY STUBS", 285, 64, "#ffe36b"], ["ESCAPE THICK FOREST?", 285, 64, "#ffffff"], ["POWERFUL LEGS!", 285, 76, "#7ff2e2"], ["THREE TOES, DAGGER CLAW", 285, 60, "#ffe36b"], ["HOW LONG IS IT?", 285, 72, "#ffffff"], ["UP TO 12 CENTIMETERS", 285, 64, "#ff9a7a"], ["NOT TYPICALLY AGGRESSIVE", 285, 56, "#ffe36b"], ["WARNING ATTACHED?", 285, 68, "#ffffff"], ["GIVE SPACE, NEVER FEED", 285, 62, "#7ff2e2"], ["238+ FRUIT SPECIES", 285, 68, "#ffe36b"], ["A WALKING ORCHARD?!", 285, 64, "#ffffff"], ["SEEDS TOO LARGE FOR OTHERS", 285, 56, "#7ff2e2"], ["70+ TREES RELY ON IT", 285, 64, "#ffe36b"], ["SEEDS SURVIVE THE GUT?", 285, 62, "#ffffff"], ["INTACT + FERTILIZED", 285, 68, "#7ff2e2"], ["RAINFOREST GARDENER", 285, 68, "#ffe36b"], ["ALL IN SAME DANGER?", 285, 68, "#ffffff"], ["STATUS DIFFERS", 285, 76, "#ff9a7a"], ["AUSTRALIA: ENDANGERED", 285, 62, "#ffe36b"], ["HABITAT LOSS + CARS?", 285, 64, "#ffffff"], ["DOGS + FEEDING + ROADS", 285, 62, "#7ff2e2"], ["PROTECT CONNECTED FOREST", 285, 58, "#ffe36b"], ["FLIGHTLESS FOREST PLANTER!", 285, 58, "#ffffff"], ["SUBSCRIBE + SHARE!", 300, 80, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80,80,80,120,120,120,120,120,120,120,120,0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]

// ===== ANTI-MONOTON 14 Des 2026 (Kondo 03:41, skill poin 15) =====
// Akar lama: duo posisi sama tiap shot + dialogueFrame menarik semua ke medium sama.
// Baru: 10 mode kamera bicara + 6 mode fokus-hewan (narator), zona sub-lokasi bergilir
// (kiri/tengah/kanan x 4 set habitat), karakter jalan/berbalik/menunjuk, hewan ECU/insert/wide.
const ANIMALF={0:V(2.0,2.7,-3.6),40:V(0.6,3.0,-4.6),80:V(2.8,2.7,-4.2),120:V(3.2,2.9,-4.6)};
const ZONES=[-3.1,0.1,3.1,-1.7,1.8,-2.4,2.5,0.0];
function walkClip(c,t){SR.clipAt(c,'walk',t*1.35+c.phase*3)}
for(let li=0;li<36;li++){const off=OFFS[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li);
  const A=ANIMALF[off].clone();A.x+=off;
  const zx=off+ZONES[li%ZONES.length];
  const S=sp==='finn'?finn:maya;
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
    const sx=sp==='maya'?zx-0.6:zx+0.7;
    duo(zx-0.6,0.35,zx+0.85,-0.55,sp==='maya'?0.35:Math.PI-0.3,sp==='finn'?-0.35:Math.PI+0.3);
    camOTS(t,li,V(sx+(sp==='maya'?-2.5:2.5),1.85,3.3),V(sx+(sp==='maya'?-2.1:2.1),1.75,2.7),V(A.x*0.55+sx*0.45,1.9,-2.6),V(A.x*0.55+sx*0.45,1.95,-2.9));}
  else if(sm===3){mode='crane tinggi duo berjalan berpisah';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.4-(u-0.5)*2.2;az=-0.5;ary=-1.25;bx=zx+1.5+(u-0.5)*2.2;bz=-1.1;bry=1.25;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx+0.6,6.4,8.6),V(zx+0.2,4.8,7.2),V(zx+0.2,1.1,-2.8),V(zx+0.3,1.2,-3.2));}
  else if(sm===4){mode='ground-low mendongak';duo(ax,az-0.4,bx,bz-0.4,ary,bry);
    camHero(t,li,V(zx+1.6,0.32,4.9),V(zx+1.25,0.45,4.1),V(zx+0.1,2.15,-2.2),V(zx+0.1,2.25,-2.5));}
  else if(sm===5){mode='ECU pembicara kiri hewan blur';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camSnap(t,li,V(sx-1.55,1.95,sz+3.5),V(sx-1.25,1.85,sz+2.8),V(sx+0.25,1.72,sz-0.6),V(sx+0.28,1.76,sz-0.8));}
  else if(sm===6){mode='dutch-close pembicara kanan';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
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
  if(walkA)walkClip(maya,t);else idle(maya,t);
  if(walkB)walkClip(finn,t);else idle(finn,t);
  if((off===120||off===80)&&li!==35&&li%3===0){place(guide,zx-3.3,0.25,0.5);idle(guide,t);face(guide,'calm');holdStick(guide)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}
  else if(props){pointAt(maya,A);holdPanel(maya);holdMagnifier(finn)}
  else if(!walkA&&!walkB){pointAt(S,A)}
  shadowR=(mode.includes('WIDE')||mode.includes('crane')||mode.includes('TOP'))?17:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];window.__shotMode=mode;});}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["flightless", "bird", "plants", "whole", "rainforests", "shovel", "because", "swallows", "huge", "fruit", "drops", "seeds", "far", "away", "southern", "cassowaries", "live", "new", "guinea", "northeast", "australia", "tall", "cannot", "fly", "adults", "stand", "two", "meters", "blue", "neck", "red", "wattles", "coarse", "black", "feathers", "helmet", "casque", "smashing", "trees", "maybe", "scientists", "debate", "does", "ideas", "include", "sound", "display", "releasing", "body", "heat", "nobody", "claim", "proven", "job", "exactly", "honest", "debated", "wings", "tiny", "stubs", "long", "stiff", "quills", "escape", "danger", "thick", "forest", "powerful", "legs", "runs", "jumps", "undergrowth", "each", "foot", "three", "toes", "dagger", "inner", "claw", "twelve", "centimeters", "never", "corner", "typically", "aggressive", "unless", "provoked", "reputation", "warning", "attached", "give", "space", "feed", "back", "calmly", "eats", "over", "hundred", "thirty-eight", "plant", "species", "walking", "orchard", "large", "other", "animals", "seventy", "rainforest", "rely", "dispersal", "survive", "trip", "gut", "many", "pass", "intact", "landing", "dung", "fertilizes", "people", "call", "gardener", "all", "species", "same", "danger", "places", "different", "conservation", "status", "australia", "lists", "southern", "population", "endangered", "habitat", "loss", "cars", "dogs", "feeding", "draws", "roads", "protect", "connected", "keeps", "planting", "helmeted", "believe", "subscribe", "share"]);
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.38;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){lp.g.position.x=lp.x+Math.sin(t*0.55+lp.ph)*0.55;lp.g.position.y=lp.y+Math.abs(Math.sin(t*2.6+lp.ph))*0.07;lp.g.rotation.z=Math.sin(t*2.6+lp.ph)*0.035;if(lp.legs){lp.legs[0].rotation.x=Math.sin(t*2.6+lp.ph)*0.42;lp.legs[1].rotation.x=Math.sin(t*2.6+lp.ph+Math.PI)*0.42}}
 for(const hp of HOPPERS){hp.g.position.y=hp.y+Math.sin(t*1.4+hp.ph)*0.04;if(hp.neckG)hp.neckG.rotation.x=0.55+Math.sin(t*1.9+hp.ph)*0.5}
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
