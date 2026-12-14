// MF-01 MindFlipHack — This Boiled Potato Peels Itself?! Just Use Ice Water
// Rigged 3D white-head characters (hero chef vs skeptic), full kitchen set, Anton word captions,
// dissolve-dominant shot changes, camera always moving smooth. No music (audio = voice+SFX only).
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);const c=x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;return 0.84*c+0.16*x};
const lerp=(a,b,k)=>a+(b-a)*k, V=(x,y,z)=>new THREE.Vector3(x,y,z), vl=(a,b,k)=>a.clone().lerp(b,k);
{ const f=new FontFace('Anton','url(./film/Anton.ttf)'); await f.load(); document.fonts.add(f); }
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'), LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06); if(i<0)i=FL.length-1; FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start, DUR=FL[FL.length-1].end+0.35;
const SPEAKER=LINES.map(l=>l.speaker==='HERO'?'hero':'skep');
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};

const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2e2118');
scene.fog=new THREE.Fog('#3a2a1e',18,42);
const camera=new THREE.PerspectiveCamera(44,WW/HH,0.03,120);
const hemi=new THREE.HemisphereLight('#bcd2f0','#6b4a30',1.22);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.55).normalize();
const fill=new THREE.PointLight('#ffb36b',26,15,1.8);fill.position.set(0,3.1,1.6);scene.add(fill);
const cool=new THREE.PointLight('#9fd4ff',7,10,1.8);cool.position.set(3.4,2.4,0.6);scene.add(cool);
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.94;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.08;U.uVig.value=0.5;U.uTeal.value=0.05;
post.bloomPass.threshold=0.95;post.bloomPass.strength=0.22;
try{await post.addAO({aoRadius:0.7,intensity:2.0});}catch(e){console.log('AO skip',e.message)}

// ---------- faces ----------
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={
 calm:g=>{lidEyes(g);mFrownS(g)}, talk:g=>{ringEyes(g);brows(g,-0.35,-135);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)}, shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},
};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};

// ---------- cast ----------
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.22,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#4a3049',shoeCol:'#2e211c',flatCloth:true};
const hero=SR.build({...base,jacket:'#ee7a10',jacket2:'#b85a08',style:'tunic',details:['buttons','belt'],btn:'#6a3208',beltCol:'#3a2416',pattern:['plaid','#c95f06']});
const skep=SR.build({...base,jacket:'#1f8a8c',jacket2:'#14666b',style:'tunic',details:['buttons','belt'],btn:'#0d3d42',beltCol:'#3a2416',pattern:['plaid','#0f5257'],hat:'cap',hatCol:'#14666b'});
const ALL=[hero,skep];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.88);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
// chef hat merah/oranye on hero head + aprons
function chefHat(c){const g=new THREE.Group();c.head.add(g);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(0.335,0.35,0.24,28),new THREE.MeshStandardMaterial({color:'#d93a1e',roughness:0.75}));
 band.position.y=0.30;band.castShadow=true;g.add(band);
 const puffM=new THREE.MeshStandardMaterial({color:'#fff3e0',roughness:0.9});
 for(const [x,y,z,r] of [[0,0.58,0,0.34],[-0.22,0.5,0.05,0.26],[0.22,0.5,0.05,0.26],[0,0.52,-0.2,0.27],[0,0.5,0.22,0.25]]){
  const s=new THREE.Mesh(new THREE.SphereGeometry(r,22,16),puffM);s.position.set(x,y,z);s.scale.y=0.82;s.castShadow=true;g.add(s);}
 const stripe=new THREE.Mesh(new THREE.TorusGeometry(0.345,0.028,10,32),new THREE.MeshStandardMaterial({color:'#ee7a10',roughness:0.7}));
 stripe.rotation.x=Math.PI/2;stripe.position.y=0.42;g.add(stripe);}
chefHat(hero);
function apron(c,col){const m=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.78,0.05),new THREE.MeshStandardMaterial({color:col,roughness:0.92}));
 m.position.set(0,1.02,0.40);m.rotation.x=0.10;m.castShadow=true;c.root.add(m);
 const strap=new THREE.Mesh(new THREE.BoxGeometry(0.64,0.09,0.055),new THREE.MeshStandardMaterial({color:'#3a2416',roughness:0.9}));
 strap.position.set(0,1.38,0.40);c.root.add(strap);}
// apron kotak dihapus QA stills v1: menutupi badan/lengan/grip

const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());

// ---------- materials / textures ----------
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texFloor=canvasTex(512,512,(g,w,h)=>{const cols=['#c98d5a','#b87a48','#d69c66','#a96f3f'];for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=cols[(x+y)%4];g.fillRect(x*128,y*128,128,128);g.strokeStyle='rgba(80,45,20,.55)';g.lineWidth=5;g.strokeRect(x*128,y*128,128,128);
 for(let i=0;i<26;i++){g.strokeStyle=`rgba(90,50,20,${0.08+rnd()*0.12})`;g.beginPath();const yy=y*128+rnd()*128;g.moveTo(x*128,yy);g.bezierCurveTo(x*128+40,yy+6,x*128+90,yy-6,x*128+128,yy);g.stroke();}}},6,6);
const texTile=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#e8e2d2';g.fillRect(0,0,w,h);const cols=['#2f7f7a','#37938c','#2a716c','#3fa39b'];
 for(let y=0;y<4;y++)for(let x=0;x<8;x++){g.fillStyle=cols[(x*3+y)%4];const ox=(y%2)*32;g.fillRect(((x*64+ox)%w)+3,y*64+3,58,58);}},8,2);
const texWood=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#9a6536';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${60+rnd()*60|0},${32+rnd()*34|0},14,${0.15+rnd()*0.25})`;g.lineWidth=1+rnd()*3;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*0.3,y+8,w*0.7,y-8,w,y+4);g.stroke();}},2,1);
const texSkin=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b98a56';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.fillStyle=['#a67c4a','#c99a63','#8f6a3e','#d3ab74','#7d5a34'][i%5];g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*7,1.5+rnd()*4,rnd()*3,0,7);g.fill();}
 for(let i=0;i<70;i++){g.fillStyle='rgba(90,60,32,.75)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*6,3+rnd()*4,rnd()*3,0,7);g.fill();
  g.fillStyle='rgba(60,38,20,.9)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,2.4,1.6,0,0,7);g.fill();}},2,1);
const texFlesh=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f2dfae';g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){g.fillStyle=['#ecd49c','#f7e8bc','#e4c98c'][i%3];g.fillRect(rnd()*w,rnd()*h,3,2);}},2,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={floor:mat('#ffffff',0.8,0,texFloor),tile:mat('#ffffff',0.35,0,texTile),wood:mat('#ffffff',0.8,0,texWood),
 wall:mat('#e9d9bd',0.95),wall2:mat('#dcc49c',0.95),cab:mat('#7a4c26',0.8,0,texWood),counter:mat('#f0e6d2',0.4),
 steel:mat('#c8ccd0',0.28,0.9),steelD:mat('#8a9096',0.4,0.85),black:mat('#1c1a1a',0.5,0.3),dark:mat('#3a2e26',0.9),
 white:mat('#f6f1e4',0.6),red:mat('#c93a26',0.55),teal:mat('#1f8a8c',0.6),orange:mat('#ee7a10',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',roughness:0.08,metalness:0,transparent:true,opacity:0.38}),
 water:new THREE.MeshStandardMaterial({color:'#7fc4de',roughness:0.12,transparent:true,opacity:0.82}),
 ice:new THREE.MeshStandardMaterial({color:'#dff4ff',roughness:0.15,transparent:true,opacity:0.78,emissive:'#6fb6d8',emissiveIntensity:0.18}),
 skin:mat('#ffffff',0.92,0,texSkin),flesh:mat('#ffffff',0.75,0,texFlesh)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=20)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,22,16),material,x,y,z,parent);
function cylBetween(a,b,r,material,parent){const d=b.clone().sub(a),len=d.length();
 const m=mesh(new THREE.CylinderGeometry(r*0.85,r,len,10),material,0,0,0,parent);
 m.position.copy(a.clone().add(b).multiplyScalar(0.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}

// ---------- kitchen set ----------
const K=new THREE.Group();scene.add(K);
{const fl=mesh(new THREE.PlaneGeometry(16,12),M.floor,0,0,0.6,K);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(16,5.4,0.25,M.wall,0,2.7,-3.55,K);                       // back wall
 box(0.25,5.4,12,M.wall2,-5.6,2.7,0.4,K);box(0.25,5.4,12,M.wall2,5.6,2.7,0.4,K);
 box(16,1.35,0.08,M.tile,0,1.62,-3.40,K);                     // backsplash
 // back counter + cabinets
 box(10.6,0.92,0.95,M.cab,0,0.46,-2.95,K);box(10.8,0.09,1.05,M.counter,0,0.965,-2.95,K);
 for(let i=0;i<8;i++){box(1.14,0.72,0.05,M.wood,-4.6+i*1.32,0.48,-2.46,K);sph(0.035,M.steelD,-4.6+i*1.32+0.42,0.62,-2.42,K);}
 // upper cabinets + spice shelves
 for(const x of[-4.2,-2.9,2.9,4.2]){box(1.15,1.25,0.55,M.cab,x,3.35,-3.25,K);box(0.98,1.08,0.05,M.wood,x,3.35,-2.96,K);}
 const jarCols=['#e5483a','#f2cf2c','#6cc04a','#3f8de0','#9a6ad6','#ee7a10','#2fb3a6','#e8e2d2'];
 for(const sx of[-1.55,1.55])for(let sh=0;sh<2;sh++){box(1.7,0.06,0.34,M.wood,sx,2.55+sh*0.62,-3.28,K);
  for(let i=0;i<6;i++){const j=cyl(0.085,0.085,0.3,mat(jarCols[(i+sh*3)%8],0.4),sx-0.68+i*0.27,2.73+sh*0.62,-3.28,K,12);
   cyl(0.09,0.09,0.05,M.dark,sx-0.68+i*0.27,2.90+sh*0.62,-3.28,K,12);}}
 // window center with daylight + curtains
 box(2.3,1.9,0.1,M.white,0,3.15,-3.42,K);
 const win=mesh(new THREE.PlaneGeometry(2.0,1.62),new THREE.MeshBasicMaterial({color:'#bfe3f2'}),0,3.15,-3.36,K);win.castShadow=false;
 const sunDisc=mesh(new THREE.CircleGeometry(0.34,24),new THREE.MeshBasicMaterial({color:'#ffe9a8'}),-0.55,3.55,-3.35,K);sunDisc.castShadow=false;
 box(0.07,1.62,0.06,M.white,0,3.15,-3.34,K);box(2.0,0.07,0.06,M.white,0,3.15,-3.34,K);
 for(const sd of[-1,1]){const cur=box(0.42,2.0,0.09,mat('#d96a4a',0.9),sd*1.28,3.12,-3.30,K);cur.rotation.z=sd*0.05;}
 cyl(0.03,0.03,3.1,M.steelD,0,4.22,-3.28,K,10).rotation.z=Math.PI/2;
 // fridge right, tall stainless
 box(1.15,2.75,0.95,M.steel,4.95,1.375,-2.9,K);box(0.04,2.5,0.05,M.steelD,4.95,1.35,-2.41,K);
 cyl(0.028,0.028,0.85,M.steelD,4.82,1.75,-2.36,K,10);cyl(0.028,0.028,0.85,M.steelD,5.08,1.75,-2.36,K,10);
 for(let i=0;i<7;i++)sph(0.045,mat(jarCols[i],0.5),4.62+rnd()*0.62,1.15+rnd()*1.25,-2.40,K);
 // hanging pans left of window
 cyl(0.025,0.025,1.6,M.steelD,-2.35,2.42,-3.25,K,8).rotation.z=Math.PI/2;
 for(let i=0;i<3;i++){const x=-2.95+i*0.58;cyl(0.02,0.02,0.3,M.dark,x,2.26,-3.25,K,8);
  const pan=cyl(0.24-i*0.03,0.20-i*0.03,0.07,i===1?M.red:M.steelD,x,1.95,-3.25,K,22);pan.rotation.x=0.12;}
 // pendant lamps
 for(const x of[-2.4,0,2.4]){cyl(0.018,0.018,1.1,M.dark,x,4.35,-0.9,K,8);
  const shade=mesh(new THREE.ConeGeometry(0.34,0.36,24,1,true),mat('#c93a26',0.5,0.2),x,3.72,-0.9,K);shade.material.side=THREE.DoubleSide;
  const bulb=sph(0.10,new THREE.MeshBasicMaterial({color:'#ffd9a0'}),x,3.56,-0.9,K);bulb.castShadow=false;}
 // rug + stools foreground + plant
 const rug=mesh(new THREE.CircleGeometry(2.5,36),mat('#96502f',0.98),0,0.015,-0.5,K);rug.rotation.x=-Math.PI/2;rug.scale.set(1.5,0.75,1);rug.castShadow=false;
 const rug2=mesh(new THREE.CircleGeometry(2.15,36),mat('#b0663d',0.98),0,0.02,-0.5,K);rug2.rotation.x=-Math.PI/2;rug2.scale.set(1.5,0.75,1);rug2.castShadow=false;
 for(const x of[-4.5,4.5]){cyl(0.34,0.34,0.09,M.wood,x,0.78,1.7,K,20);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;
   cylBetween(V(x+Math.cos(a)*0.24,0.74,1.7+Math.sin(a)*0.24),V(x+Math.cos(a)*0.3,0,1.7+Math.sin(a)*0.3),0.035,M.dark,K);}}
 const potP=cyl(0.3,0.22,0.5,mat('#b85a38',0.9),-4.85,0.25,-1.9,K,16);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const leaf=sph(0.24,mat(i%2?'#4a8a44':'#5da352',0.95),-4.85+Math.cos(a)*0.3,0.95+((i*37)%5)*0.14,-1.9+Math.sin(a)*0.3,K);leaf.scale.set(0.55,1.25,0.55);leaf.rotation.z=Math.cos(a)*0.6;}
 // clock + poster
 const clock=cyl(0.34,0.34,0.06,M.white,-4.55,3.55,-3.38,K,28);clock.rotation.x=Math.PI/2;
 cylBetween(V(-4.55,3.55,-3.33),V(-4.42,3.72,-3.33),0.022,M.dark,K);cylBetween(V(-4.55,3.55,-3.33),V(-4.70,3.48,-3.33),0.022,M.dark,K);
 const posterTex=canvasTex(256,340,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#c93a26';g.lineWidth=14;g.strokeRect(8,8,w-16,h-16);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.font='58px Anton, sans-serif';g.fillText('PEELS',w/2,105);g.fillText('ITSELF?',w/2,170);
  g.fillStyle='#b98a56';g.beginPath();g.ellipse(w/2,258,72,46,0,0,7);g.fill();g.strokeStyle='#7d5a34';g.lineWidth=6;g.beginPath();g.moveTo(w/2,214);g.lineTo(w/2,302);g.stroke();});
 const poster=mesh(new THREE.PlaneGeometry(0.78,1.04),new THREE.MeshStandardMaterial({map:posterTex,roughness:0.85}),4.55,3.35,-3.40,K);poster.castShadow=false;
 // counter clutter: toaster, kettle, fruit bowl, utensil crock, boards
 box(0.52,0.34,0.34,M.steel,-3.85,1.18,-2.95,K);box(0.4,0.05,0.1,M.black,-3.85,1.37,-2.95,K);
 const kettle=cyl(0.17,0.21,0.36,M.steelD,3.75,1.19,-2.95,K,18);cylBetween(V(3.9,1.3,-2.95),V(4.08,1.42,-2.95),0.035,M.steelD,K);
 const fb=cyl(0.34,0.2,0.16,M.teal,-1.15,1.09,-2.9,K,20);
 for(let i=0;i<6;i++)sph(0.105,mat(['#e5483a','#f2a03c','#f2cf2c'][i%3],0.55),-1.15+(rnd()-0.5)*0.36,1.24+(i>3?0.13:0),-2.9+(rnd()-0.5)*0.3,K);
 cyl(0.14,0.12,0.3,M.red,1.2,1.16,-3.05,K,14);
 for(let i=0;i<4;i++)cylBetween(V(1.2,1.28,-3.05),V(1.08+i*0.09,1.72,-3.08),0.02,M.wood,K);
 box(0.55,0.75,0.05,M.wood,-0.55,1.38,-3.22,K).rotation.x=-0.16;
}
// station furniture: prep table (-2.4), stove (0), sink+ice (2.4), serve table (0.9 front-side)
const ST={prep:-2.4,stove:0,sink:2.4,serve:0.9};
function sideTable(x,z,w=1.5){const g=new THREE.Group();g.position.set(x,0,z);K.add(g);
 box(w,0.09,0.85,M.wood,0,0.92,0,g);for(const dx of[-w/2+0.1,w/2-0.1])for(const dz of[-0.32,0.32])box(0.09,0.92,0.09,M.cab,dx,0.46,dz,g);
 box(w-0.2,0.06,0.65,M.wood,0,0.28,0,g);return g}
const prepT=sideTable(ST.prep-0.15,-1.75,1.9), serveT=sideTable(ST.serve,-1.85,1.9), iceT=sideTable(ST.sink-0.55,-1.7,1.25);
// cutting board + potato pile + peels on prep
box(0.95,0.05,0.62,M.wood,ST.prep-0.15,0.99,-1.72,K);
function rawPotato(x,y,z,s=1,parent=K){const p=sph(0.21,M.skin,x,y,z,parent);p.scale.set(1.45*s,1*s,1*s);p.rotation.y=rnd()*3;
 for(let i=0;i<5;i++){const e=sph(0.028,mat('#6e4c28',0.95),x+(rnd()-0.5)*0.4*s,y+0.15*s,z+(rnd()-0.5)*0.24*s,parent);e.scale.y=0.45;}return p}
rawPotato(ST.prep-0.72,1.06,-1.95,0.62);rawPotato(ST.prep+0.42,1.06,-1.98,0.58);rawPotato(ST.prep-0.55,1.06,-1.45,0.55);
rawPotato(ST.prep+0.55,0.40,-1.75,0.7);rawPotato(ST.prep+0.15,0.40,-1.6,0.62);
const peelPile=new THREE.Group();peelPile.position.set(ST.prep+0.62,1.0,-1.5);K.add(peelPile);
for(let i=0;i<9;i++){const p=mesh(new THREE.TorusGeometry(0.09+rnd()*0.05,0.022,8,18,Math.PI*1.3),M.skin,(rnd()-0.5)*0.3,0.03+i*0.016,(rnd()-0.5)*0.24,peelPile);
 p.rotation.set(rnd()*3,rnd()*3,rnd()*3);}
// stove unit + pot
const stoveG=new THREE.Group();stoveG.position.set(ST.stove+1.18,0,-1.72);K.add(stoveG);
box(1.15,0.92,0.9,M.steelD,0,0.46,0,stoveG);box(1.2,0.07,0.95,M.black,0,0.955,0,stoveG);
box(0.92,0.62,0.05,M.black,0,0.44,0.46,stoveG);box(0.8,0.44,0.03,mat('#2c3844',0.25,0.4),0,0.44,0.49,stoveG);
cyl(0.03,0.03,0.95,M.steel,0,0.82,0.52,stoveG,10).rotation.z=Math.PI/2;
for(let i=0;i<4;i++){const kn=cyl(0.055,0.055,0.06,M.black,-0.42+i*0.28,0.86,0.47,stoveG,14);kn.rotation.x=Math.PI/2;}
const flames=[];
for(const [bx,bz,br] of [[-0.28,-0.2,0.2],[0.3,-0.2,0.16],[-0.28,0.24,0.15],[0.3,0.24,0.2]]){
 const ring=mesh(new THREE.TorusGeometry(br,0.028,8,26),M.black,bx,1.0,bz,stoveG);ring.rotation.x=Math.PI/2;
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const f=mesh(new THREE.ConeGeometry(0.035,0.13,8),
   new THREE.MeshBasicMaterial({color:i%2?'#4aa3ff':'#8fd0ff',transparent:true,opacity:0.9}),bx+Math.cos(a)*br,1.05,bz+Math.sin(a)*br,stoveG);
  f.castShadow=false;flames.push(f);}}
const potG=new THREE.Group();potG.position.set(ST.stove+0.90,0.99,-1.92);K.add(potG);
{const body=cyl(0.44,0.40,0.52,M.steel,0,0.26,0,potG,30);body.material=M.steel;
 const rim=mesh(new THREE.TorusGeometry(0.44,0.028,10,36),M.steel,0,0.52,0,potG);rim.rotation.x=Math.PI/2;
 const baseR=cyl(0.41,0.42,0.06,M.steelD,0,0.03,0,potG,30);
 for(const sd of[-1,1]){const h=mesh(new THREE.TorusGeometry(0.13,0.032,10,22,Math.PI),M.black,sd*0.47,0.38,0,potG);h.rotation.z=sd>0?-Math.PI/2:Math.PI/2;}
 const lid=cyl(0.42,0.44,0.05,M.steelD,0.62,0.05,0.42,potG,30);lid.rotation.z=0.1;
 const lh=mesh(new THREE.TorusGeometry(0.14,0.028,10,22,Math.PI),M.black,0.62,0.09,0.42,potG);}
const boilWater=cyl(0.415,0.415,0.05,new THREE.MeshStandardMaterial({color:'#eef6f2',roughness:0.35,transparent:true,opacity:0.94}),0,0.50,0,potG,30);
const bubbles=[];
for(let i=0;i<26;i++){const b=sph(0.028+rnd()*0.04,mat('#ffffff',0.3),0,0,0,potG);b.castShadow=false;
 bubbles.push({m:b,a:rnd()*Math.PI*2,r:rnd()*0.34,ph:rnd()*7});}
const steam=[];
for(let i=0;i<14;i++){const s=sph(0.09+rnd()*0.09,new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.34,roughness:1,depthWrite:false}),0,0,0,potG);
 s.castShadow=false;steam.push({m:s,ph:i/14,x:(rnd()-0.5)*0.5,z:(rnd()-0.5)*0.5});}
// sink unit + faucet
const sinkG=new THREE.Group();sinkG.position.set(ST.sink+0.85,0,-1.85);K.add(sinkG);
box(1.2,0.92,0.9,M.cab,0,0.46,0,sinkG);box(1.26,0.08,0.96,M.counter,0,0.96,0,sinkG);
box(0.92,0.1,0.62,M.steelD,0,0.99,0.02,sinkG);box(0.8,0.16,0.5,mat('#5c666e',0.4,0.7),0,0.94,0.02,sinkG);
cyl(0.035,0.045,0.42,M.steel,0,1.2,-0.36,sinkG,12);
const faucetArc=mesh(new THREE.TorusGeometry(0.24,0.032,10,24,Math.PI),M.steel,0,1.41,-0.24,sinkG);faucetArc.rotation.y=Math.PI/2;
cyl(0.032,0.038,0.16,M.steel,0,1.34,0.0,sinkG,12);
for(const sd of[-1,1]){cyl(0.03,0.03,0.12,M.steel,sd*0.3,1.06,-0.36,sinkG,10);box(0.16,0.035,0.05,M.steel,sd*0.3,1.14,-0.36,sinkG);}
const faucetWater=cyl(0.02,0.026,0.42,M.water,0,1.05,0.0,sinkG,10);faucetWater.castShadow=false;
// ice bowl on ice table
const bowlG=new THREE.Group();bowlG.position.set(ST.sink-0.55,0.965,-1.7);bowlG.scale.setScalar(1.14);K.add(bowlG);
{const bowl=mesh(new THREE.CylinderGeometry(0.46,0.30,0.34,30,1,true),new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,transparent:true,opacity:0.55,side:THREE.DoubleSide}),0,0.17,0,bowlG);
 const bot=cyl(0.30,0.32,0.05,M.glass,0,0.03,0,bowlG,30);
 const rim=mesh(new THREE.TorusGeometry(0.46,0.024,10,38),M.steel,0,0.34,0,bowlG);rim.rotation.x=Math.PI/2;
 const wat=cyl(0.43,0.40,0.2,M.water,0,0.20,0,bowlG,30);wat.castShadow=false;}
const iceCubes=[];
for(let i=0;i<13;i++){const c=box(0.13,0.13,0.13,M.ice,(rnd()-0.5)*0.6,0.30+rnd()*0.07,(rnd()-0.5)*0.6,bowlG);
 c.rotation.set(rnd(),rnd(),rnd());c.castShadow=false;iceCubes.push({m:c,ph:rnd()*7,y:c.position.y});}
// serve plates + peeled potatoes + salad bowl
for(const [px,pz] of [[ST.serve-0.55,-1.8],[ST.serve+0.55,-1.95]]){
 cyl(0.34,0.24,0.05,M.white,px,1.0,pz,K,26);
 const pp=sph(0.2,M.flesh,px,1.13,pz,K);pp.scale.set(1.4,0.95,1);}
cyl(0.4,0.27,0.2,M.red,ST.serve+0.05,1.07,-2.05,K,26);
for(let i=0;i<7;i++){const c=sph(0.11,M.flesh,ST.serve+0.05+(rnd()-0.5)*0.42,1.2,-2.05+(rnd()-0.5)*0.36,K);c.scale.set(1.2,0.8,1);}
for(let i=0;i<5;i++)sph(0.05,mat('#6cc04a',0.8),ST.serve+0.05+(rnd()-0.5)*0.5,1.26,-2.05+(rnd()-0.5)*0.4,K);

// ---------- hero potato prop ----------
const potato=new THREE.Group();scene.add(potato);
const flesh=sph(0.205,M.flesh,0,0,0,potato);flesh.scale.set(1.45,1,1);
function skinHalf(side){const g=new THREE.Group();potato.add(g);
 const geo=new THREE.SphereGeometry(0.218,30,22,0,Math.PI);
 const m=mesh(geo,new THREE.MeshStandardMaterial({map:texSkin,roughness:0.92,side:THREE.DoubleSide}),0,0,0,g);
 m.scale.set(1,1.45,1);m.rotation.z=side>0?-Math.PI/2:Math.PI/2; // long axis -> x, half toward side
 for(let i=0;i<6;i++){const a=rnd()*Math.PI*2,xx=side*(0.05+rnd()*0.20);
  const e=sph(0.018,mat('#5c3d20',0.95),xx,Math.cos(a)*0.165,Math.sin(a)*0.165,g);e.scale.set(0.7,0.45,0.7);}
 return g}
const skinL=skinHalf(-1),skinR=skinHalf(1);
const ringCut=mesh(new THREE.TorusGeometry(0.215,0.008,8,40),mat('#7d5a34',0.9),0,0,0,potato);ringCut.rotation.y=Math.PI/2;
function setPotato(pos,scale,peel,ry=0,rz=0){potato.visible=true;potato.position.copy(pos);potato.scale.setScalar(scale);
 potato.rotation.set(0,ry,rz);const p=clamp(peel);
 skinL.position.set(-0.235*p,-0.10*p*p,0.03*p);skinL.rotation.z=0.30*p;skinL.rotation.y=-0.18*p;
 skinR.position.set(0.235*p,-0.10*p*p,-0.03*p);skinR.rotation.z=-0.30*p;skinR.rotation.y=0.18*p;
 flesh.visible=p>0.04;ringCut.visible=p<0.55;}
// hand props: knife, peeler, fork, slotted spoon
function makeKnife(){const g=new THREE.Group();scene.add(g);
 const blade=box(0.42,0.085,0.018,M.steel,0.28,0,0,g);blade.geometry.translate(0,0,0);
 const tip=mesh(new THREE.ConeGeometry(0.045,0.16,4),M.steel,0.55,0,0,g);tip.rotation.z=-Math.PI/2;tip.scale.z=0.25;
 const hd=cyl(0.032,0.038,0.3,mat('#5c3a20',0.85),-0.1,0,0,g,12);hd.rotation.z=Math.PI/2;return g}
function makePeeler(){const g=new THREE.Group();scene.add(g);
 const hd=cyl(0.035,0.04,0.3,M.red,0,0,0,g,12);hd.rotation.z=Math.PI/2;
 box(0.2,0.05,0.1,M.steelD,0.24,0.02,0,g);box(0.16,0.02,0.06,M.black,0.24,0.05,0,g);return g}
function makeFork(){const g=new THREE.Group();scene.add(g);
 const hd=cyl(0.026,0.032,0.34,M.steel,0,0,0,g,10);hd.rotation.z=Math.PI/2;
 box(0.14,0.02,0.09,M.steel,0.24,0,0,g);
 for(let i=0;i<4;i++)box(0.13,0.014,0.018,M.steel,0.37,0,-0.033+i*0.022,g);return g}
function makeSpoon(){const g=new THREE.Group();scene.add(g);
 const hd=cyl(0.028,0.034,0.55,mat('#7a4c26',0.85),0,0,0,g,12);hd.rotation.z=Math.PI/2;
 const bowl=sph(0.17,mat('#8a5a44',0.7),0.42,0,0,g);bowl.scale.set(1.15,0.28,1);
 for(let i=0;i<9;i++){const hx=0.34+(i%3)*0.09,hz=-0.07+Math.floor(i/3)*0.07;
  const hole=cyl(0.02,0.02,0.02,M.dark,hx,0.045,hz,g,10);}return g}
const knife=makeKnife(),peeler=makePeeler(),fork=makeFork(),spoon=makeSpoon();
const HANDPROPS=[knife,peeler,fork,spoon];
function setProp(g,pos,rx=0,ry=0,rz=0,s=1){g.visible=true;g.position.copy(pos);g.rotation.set(rx,ry,rz);g.scale.setScalar(s)}

// ---------- camera / shots ----------
let focus=V(0,1.3,-0.8),shadowR=9,bangAt=null,cardAt=null,EXP=0.94,HEMI=1.22;
function lookRaw(p,tg,fov=44,roll=0,yaw=0){window.__roll=roll;camera.position.copy(p);camera.up.set(0,1,0);
 camera.lookAt(tg);if(yaw)camera.rotateY(yaw);if(roll)camera.rotateZ(roll);
 camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
// framing: target turun + kamera mundur dikit supaya kaki+sepatu masuk, caption di bawah kaki
function look(p,tg,fov=44,roll=0,yaw=0){const d0=p.distanceTo(tg),ecu=d0<3.1&&tg.y>1.05;
 const tg2=tg.clone();tg2.y-=ecu?0.03:0.20;
 const p2=tg2.clone().add(p.clone().sub(tg).multiplyScalar(ecu?1.04:1.10));if(!ecu)p2.y-=0.06;
 lookRaw(p2,tg2,fov,roll,yaw);}
const blobMat=new THREE.MeshBasicMaterial({color:'#1a120c',transparent:true,opacity:0.34,depthWrite:false});
const blobs=ALL.map(()=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.46,24),blobMat);
 b.rotation.x=-Math.PI/2;b.position.y=0.035;b.renderOrder=2;scene.add(b);return b;});
function updateBlobs(){ALL.forEach((c,i)=>{blobs[i].visible=c.root.visible;
 blobs[i].position.x=c.root.position.x+0.07;blobs[i].position.z=c.root.position.z+0.05;});}
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<FL.length-1?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}

// PLAN per baris: [station, mode, potatoState, action]  action: idle/point/wave/shake/agree/walk/sad/hold/knife/spoon/fork/peeler/pinch
const PLAN=[
 ['sink','ecu','peelHold','hold'],      //1 hook kulit meluncur
 ['sink','whip','peelHold','shake'],    //2
 ['sink','snap','peelHold','point'],    //3 because
 ['prep','ots','board','peeler'],       //4
 ['prep','hero','board','knifeUp'],     //5
 ['prep','close2','board','peeler'],    //6
 ['prep','work','score','knife'],       //7 score ring
 ['prep','insert','score','point'],     //8
 ['prep','heroR','holdH','hold'],       //9 escape hatch
 ['prep','dutch','holdH','shake'],      //10 submarine
 ['stove','work','potDrop','spoon'],    //11 drop in pot
 ['stove','whip','pot','shake'],        //12
 ['stove','insert','pot','fork'],       //13 fork test
 ['stove','close2','pot','shake'],      //14
 ['sink','crane','bowl','point'],       //15 ice bowl wide
 ['sink','ots','bowl','shake'],         //16
 ['sink','profile','air','spoon'],      //17 lift to bowl
 ['sink','dutch','bowl','shake'],       //18 eyebrows
 ['sink','snap','bowl','point'],        //19 watch ring
 ['sink','ecu','bowlPeel','holdS'],     //20 wrinkling
 ['sink','close2','pinch','pinch'],     //21 pinch pull
 ['sink','hero','peelHold','hold'],     //22 payoff slid off
 ['serve','orbit','plate','point'],     //23 no peeler
 ['serve','ots','plate','shake'],       //24 explain
 ['stove','insert','pot','point'],      //25 mechanism heat/cold
 ['sink','close2','bowl','point'],      //26 two halves
 ['sink','snap','peelHold','hold'],     //27 jackets
 ['stove','wide','pot','point'],        //28 whole pot
 ['prep','heroR','board','knifeUp'],    //29 recipe recap
 ['serve','ecu','plate','holdS'],       //30 fluffy taste
 ['serve','orbit','plate','point'],     //31 salad/mash/hash
 ['serve','whip','plate','agree'],      //32 surrender
 ['serve','hero','holdH','hold'],       //33 never peel
 ['sink','close2','bowl','point'],      //34 one more time
 ['sink','ecu','peelHold','hold'],      //35 loop slide
 ['sink','payoff','peelHold','wave'],   //36 CTA
];
const CARDS=['PEELS ITSELF?!','NO WAY!','ONE RING CUT','MY WHOLE LIFE!','STOP PEELING','EVERY SUNDAY...','SCORE A RING','JUST THE SKIN?','ESCAPE HATCH','A SUBMARINE?!','INTO BOILING WATER','FOREVER?!','FORK TEST','MAGIC TRICK?','ICE BATH READY','SHOCKING IT?','STRAIGHT INTO ICE','MY EYEBROWS!','WATCH THE RING','IT IS MOVING!','PINCH + PULL','IT SLID OFF!','NO PEELER!','EXPLAIN IT!','HEAT + COLD','TWO HALVES','SKIN JACKETS','WHOLE POT!','SCORE BOIL ICE PULL','SO FLUFFY!','SALAD MASH HASH','I SURRENDER','NEVER PEEL AGAIN','ONE MORE TIME!','THERE IT GOES!','ONE HACK A DAY!'];
window.__variasi=PLAN.map((p,i)=>({line:i+1,station:p[0],mode:p[1],potato:p[2],action:p[3]}));

function vAct(c,act,t){if(act==='walk')SR.clipAt(c,'walk',t*1.55+c.phase*2);
 else if(act==='agree')SR.clipAt(c,'agree',t*0.9+c.phase);
 else if(act==='shake')SR.clipAt(c,'headShake',t*0.9+c.phase);
 else if(act==='sad')SR.clipAt(c,'sad_pose',0.5);
 else idle(c,t);
 if(act==='wave')wave(c,t);}

function stage(t,li){
 const [station,mode,pstate,act]=PLAN[li];
 const cx=ST[station],sp=SPEAKER[li],S=sp==='hero'?hero:skep,O=sp==='hero'?skep:hero;
 const u=prog(t,li),eu=eio(u);
 HANDPROPS.forEach(p=>p.visible=false);potato.visible=false;
 let sx=cx-0.58,sz=-0.62,sry=0.30,ox=cx+0.98,oz=-1.18,ory=-0.48;
 let sAct='idle',oAct='idle';
 if(mode==='heroR'||mode==='orbit'){sx=cx+0.58;sry=-0.30;ox=cx-1.0;ory=0.48;}
 if(mode==='close2'||mode==='payoff'){sx=cx-0.56;sz=-0.58;ox=cx+0.58;oz=-0.62;ory=-0.34;}
 if(mode==='wide'||mode==='crane'){sx=cx-1.15;sz=-0.95;sry=0.5;sAct='walk';ox=cx+1.2;oz=-1.25;ory=-0.55;oAct='walk';}
 if(mode==='work'){sx=cx-0.18;sz=-0.85;sry=0.72;ox=cx+1.05;oz=-0.75;ory=-0.6;}
 if(mode==='profile'){sx=cx-0.9+u*1.5;sz=-0.7;sry=1.05;sAct='walk';ox=cx+1.15;oz=-1.2;}
 if(mode==='ecu'||mode==='snap'){sx=cx-0.42;sz=-0.5;sry=0.24;ox=cx+1.05;oz=-1.3;}
 if(mode==='insert'){sx=cx-0.45;sz=-0.62;sry=0.5;ox=cx+1.3;oz=-1.55;}
 if(mode==='ots'){ox=cx+1.38;oz=-1.72;}
 if(act==='shake')sAct='shake'; if(act==='agree')sAct='agree'; if(act==='wave'){sAct='wave';oAct='wave';}
 if(li%3===2&&oAct==='idle')oAct='shake';
 place(S,sx,sz,sry);place(O,ox,oz,ory);
 vAct(S,sAct,t);vAct(O,oAct,t);
 // faces: pembicara talk via lip-sync di render(); non-pembicara emosi
 face(hero,sp==='hero'?'grin':(li>=21?'grin':'calm'));
 face(skep,sp==='skep'?'shout':(li<10?'smug':li<21?'wide':'wide'));
 // ---- potato state + grip ----
 const holdPos=(c,dy=1.14)=>Lw(c,0,dy,0.60);
 const gripSides=(c,pos,s)=>{arm(c,'Left',pos.clone().add(V(0.33*s,-0.04*s,0.20*s)),dirW(c,1,-0.5,0.2));
   arm(c,'Right',pos.clone().add(V(-0.33*s,-0.04*s,0.20*s)),dirW(c,-1,-0.5,0.2));};
 if(pstate==='peelHold'||pstate==='holdH'){
   const c=pstate==='holdH'?hero:S;const pos=holdPos(c,1.16);
   const peel=pstate==='holdH'?0:(li===0?0.45+0.55*eu:li===2?0.35+0.3*eu:li===21?0.55+0.45*eu:li===26?0.15+0.85*eu:li===34?0.05+0.92*eu:1);
   setPotato(pos,1.06,peel,c.root.rotation.y*0.4,Math.sin(t*2.2)*0.05);gripSides(c,pos,1.06);
   if(c!==S)pointAt(S,pos); else if(O.root.visible&&li!==35)pointAt(O,pos,'Left');
 }else if(pstate==='holdS'){
   const pos=holdPos(skep,1.14);setPotato(pos,1.0,li===19?0.18+0.3*eu:1,skep.root.rotation.y*0.4);
   gripSides(skep,pos,1.0);pointAt(hero,pos);
 }else if(pstate==='board'||pstate==='score'){
   const pos=V(ST.prep-0.15,1.13,-1.72);setPotato(pos,1.05,0,0.25);
   ringCut.visible=pstate==='score'||li>=6;
   if(act==='knife'){const kp=V(pos.x+0.05,pos.y+0.30,pos.z+0.10);
     setProp(knife,kp,0,0.5,-0.5+Math.sin(u*Math.PI*4)*0.22,1.05);
     arm(hero,'Right',kp.clone().add(V(-0.10,0.02,0.05)),dirW(hero,-1,-0.4,0.3));
     arm(hero,'Left',pos.clone().add(V(-0.24,0.10,0.06)),dirW(hero,1,-0.6,0.2));}
   else if(act==='knifeUp'){const kp=holdPos(hero,1.3).add(V(0.34,0.12,0));
     setProp(knife,kp,0,0.2,0.7,1.1);arm(hero,'Right',kp.clone().add(V(-0.08,0,0.03)),dirW(hero,-1,-0.3,0.3));
     pointAt(hero,pos,'Left');}
   else if(act==='peeler'){const pp=holdPos(skep,1.22).add(V(0.3,0.05,0));
     setProp(peeler,pp,0,-0.3,0.4+Math.sin(t*7)*0.12,1.1);
     arm(skep,'Right',pp.clone().add(V(-0.06,0,0.03)),dirW(skep,-1,-0.3,0.3));}
   else pointAt(S,pos);
 }else if(pstate==='pot'||pstate==='potDrop'){
   const drop=pstate==='potDrop'?ease(clamp(u*1.6)):1;
   const pos=V(ST.stove+0.90,lerp(2.05,1.52,drop),-1.92);
   setPotato(pos,0.98,0,0.4);ringCut.visible=true;
   if(act==='spoon'){const sp2=V(pos.x-0.52,1.78,-1.78);setProp(spoon,sp2,0,0.55,-0.95,1.05);
     arm(hero,'Right',sp2.clone().add(V(-0.24,0.05,0.1)),dirW(hero,-1,-0.3,0.3));}
   else if(act==='fork'){const fp=V(pos.x-0.42,1.86,-1.8);setProp(fork,fp,0,0.5,-0.62+Math.sin(u*Math.PI*2)*0.1,1.45);
     arm(hero,'Right',fp.clone().add(V(-0.16,0.04,0.08)),dirW(hero,-1,-0.3,0.3));}
   else pointAt(S,pos);
 }else if(pstate==='bowl'||pstate==='bowlPeel'||pstate==='pinch'||pstate==='air'){
   const bowlPos=V(ST.sink-0.55,1.40,-1.7);
   let pos=bowlPos.clone(),peel=pstate==='bowlPeel'?0.15+0.35*eu:pstate==='pinch'?0.2+0.55*eu:0;
   if(pstate==='air'){const a=ease(u);pos=V(lerp(ST.stove+0.90,bowlPos.x,a),1.85+Math.sin(a*Math.PI)*0.45,lerp(-1.92,bowlPos.z,a));}
   if(pstate==='pinch'){pos=holdPos(hero,1.18);}
   setPotato(pos,pstate==='pinch'?1.06:0.98,peel,0.3);ringCut.visible=peel<0.5;
   if(act==='spoon'){const sp2=pos.clone().add(V(-0.55,0.28,0.22));setProp(spoon,sp2,0,0.4,-0.85,1.05);
     arm(hero,'Right',sp2.clone().add(V(-0.24,0.05,0.08)),dirW(hero,-1,-0.3,0.3));}
   else if(act==='pinch'){gripSides(hero,pos,1.06);pointAt(skep,pos,'Left');}
   else pointAt(S,pos);
 }else if(pstate==='plate'){
   const pos=V(ST.serve-0.55,1.16,-1.8);setPotato(pos,1.05,1,0.3);
   if(act==='point')pointAt(S,pos);
 }
 if(act==='point'&&pstate!=='plate')pointAt(S,potato.position);
 if(act==='wave'){wave(hero,t);wave(skep,t+0.4);
   setPotato(V(ST.sink-0.55,1.40,-1.7),0.98,1,0.2);}
 // ---- animated set dressing (deterministik dari t) ----
 flames.forEach((f,i)=>{f.scale.set(1,0.85+0.3*Math.sin(t*17+i*1.7),1);f.visible=li>=10&&li<=28;});
 bubbles.forEach(b=>{const yy=0.50+0.02*Math.sin(t*6+b.ph);
   b.m.position.set(Math.cos(b.a)*b.r,yy,Math.sin(b.a)*b.r);const s=0.8+0.35*Math.sin(t*7+b.ph);b.m.scale.setScalar(s);});
 boilWater.position.y=0.50+0.008*Math.sin(t*5);
 steam.forEach(s=>{const ph=(t*0.22+s.ph)%1;s.m.position.set(s.x+Math.sin(t*1.6+s.ph*9)*0.09,0.62+ph*1.05,s.z);
   s.m.scale.setScalar(0.7+ph*1.5);s.m.material.opacity=0.36*(1-ph)*(li>=10?1:0.25);});
 iceCubes.forEach(c=>{c.m.position.y=c.y+0.016*Math.sin(t*2.4+c.ph);c.m.rotation.y+=0;});
 faucetWater.visible=(li===14||li===15);
 // ---- camera per mode (selalu bergerak, easing anti-plateau) ----
 let pa,pb,ta,tb,fov=44,fovB=null,roll=0,yaw=0;
 const C=a=>V(cx+a[0],a[1],a[2]);
 if(mode==='ecu'){pa=[-0.15,1.62,2.75];pb=[-0.02,1.52,2.28];ta=[-0.28,1.32,-0.65];tb=[-0.2,1.3,-0.65];fov=40;}
 else if(mode==='snap'){pa=[0.55,1.7,3.3];pb=[0.38,1.58,2.7];ta=[-0.25,1.34,-0.7];tb=[-0.2,1.32,-0.7];
   const snap=u<0.16?lerp(1.22,0.84,1-Math.pow(1-u/0.16,3)):0.84+0.05*eu;fov=44*snap;}
 else if(mode==='whip'){pa=[-0.38,1.66,4.05];pb=[-0.3,1.58,3.5];ta=[-0.48,1.38,-0.7];tb=[-0.44,1.36,-0.7];fov=43;
   const w=clamp((u-0.42)/0.16);yaw=-0.16*(1-eio(w))-0.03*(1-eu);roll=Math.sin(Math.PI*eio(w))*0.04;}
 else if(mode==='hero'){pa=[-0.55,0.78,3.6];pb=[-0.42,0.92,3.05];ta=[-0.35,1.45,-0.75];tb=[-0.3,1.42,-0.75];fov=42;}
 else if(mode==='heroR'){pa=[0.55,0.78,3.6];pb=[0.42,0.92,3.05];ta=[0.35,1.45,-0.75];tb=[0.3,1.42,-0.75];fov=42;}
 else if(mode==='ots'){pa=[1.05,1.85,2.95];pb=[0.88,1.76,2.5];ta=[-0.5,1.4,-0.85];tb=[-0.48,1.38,-0.85];fov=42;}
 else if(mode==='close2'){pa=[0,1.7,4.0];pb=[0.06,1.62,3.42];ta=[0,1.4,-0.7];tb=[0,1.38,-0.7];fov=44;}
 else if(mode==='work'){pa=[-1.65,1.62,3.15];pb=[-1.42,1.52,2.75];ta=[-0.3,1.26,-1.05];tb=[-0.25,1.24,-1.1];fov=44;}
 else if(mode==='insert'){pa=[1.25,1.98,2.95];pb=[1.05,1.86,2.5];ta=[-0.2,1.3,-1.0];tb=[-0.22,1.28,-1.05];fov=42;}
 else if(mode==='dutch'){pa=[0.35,1.55,4.15];pb=[0.48,1.42,3.35];ta=[-0.2,1.4,-0.75];tb=[-0.15,1.38,-0.75];fov=52;fovB=40;roll=0.085;}
 else if(mode==='crane'||mode==='wide'){pa=[-0.4,4.7,7.0];pb=[-0.15,3.15,5.7];ta=[0,1.05,-1.3];tb=[0,1.15,-1.25];fov=50;}
 else if(mode==='orbit'){const a=lerp(-0.72,0.58,eu);pa=[Math.sin(a)*4.35,1.85,Math.cos(a)*4.35-0.7];pb=pa;ta=[0.25,1.32,-1.0];tb=ta;fov=44;}
 else if(mode==='profile'){pa=[-1.7+u*1.5,1.5,3.6];pb=[-1.45+u*1.5,1.42,3.25];ta=[sx-cx+0.25,1.35,-0.9];tb=[sx-cx+0.4,1.33,-0.95];fov=44;}
 else if(mode==='payoff'){pa=[0,1.85,4.7];pb=[0,2.75,6.4];ta=[0,1.35,-0.9];tb=[0,1.25,-1.1];fov=48;}
 else{pa=[-0.3,1.6,3.9];pb=[-0.2,1.52,3.35];ta=[-0.3,1.4,-0.75];tb=[-0.25,1.38,-0.75];}
 look(vl(C(pa),C(pb),eu),vl(C(ta),C(tb),eu),fovB===null?fov:lerp(fov,fovB,eu),roll,yaw);
 post.bokeh.enabled=['ecu','snap','hero','heroR','insert'].includes(mode);
 if(post.bokeh.enabled){post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=0.0012;}
 shadowR=(mode==='wide'||mode==='crane'||mode==='payoff')?13:9;
 bangAt=(sp==='skep')?headC(skep).add(V(0.36,0.62,0)):null;
 cardAt=[CARDS[li],li===0?128:118,li===0?112:86,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 updateBlobs();
}

// ---------- overlay caption Anton ----------
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const prevC=document.createElement('canvas');prevC.width=WW;prevC.height=HH;const pg=prevC.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['watch','peels','itself','ice','because','ring','cut','skin','slide','escape','hatch','boiling','fork','twenty','shocking','icy','eyebrows','moving','pinch','pull','whoa','slid','clean','peeler','explain','heat','cold','contract','jackets','seconds','recipe','fluffy','crispy','surrender','never','subscribe','kitchen','hack','every','day']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.905);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,920/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}

function renderScene(t,li){
 stage(t,li);
 const sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='hero')face(hero,'talk');else face(skep,'talk');}
 ALL.forEach(c=>SR.updateLimbs(c));
 const f=focus.clone();const texel=(2*shadowR)/4096;
 f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel;
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,40);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=90;sc.updateProjectionMatrix();
 renderer.toneMappingExposure=EXP;hemi.intensity=HEMI;U.uTime.value=t;post.render();
}
function auditState(t,li){camera.updateMatrixWorld(true);
 const sp=SPEAKER[li],c=sp==='hero'?hero:skep;let speaker=null;
 if(c.root.visible){c.root.updateMatrixWorld(true);
  const hb=new THREE.Box3().setFromObject(c.head);const hc=hb.getCenter(new THREE.Vector3());
  const radius=Math.min(0.34,(hb.max.x-hb.min.x)/2);
  const right=V(1,0,0).applyQuaternion(camera.quaternion),up=V(0,1,0).applyQuaternion(camera.quaternion);
  const corners=[hc.clone().addScaledVector(right,-radius),hc.clone().addScaledVector(right,radius),
    hc.clone().addScaledVector(up,-radius),hc.clone().addScaledVector(up,radius)].map(p=>p.project(camera));
  const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y);
  const headTop=V(c.root.position.x,hb.max.y+0.55,c.root.position.z).project(camera);
  const feet=V(c.root.position.x,0,c.root.position.z).project(camera);
  speaker={name:sp,body_pct:Math.abs(feet.y-headTop.y)/2*100,face_width_pct:(Math.max(...xs)-Math.min(...xs))/2*100,
   head_ndc:{x_min:Math.min(...xs),x_max:Math.max(...xs),y_min:Math.min(...ys),y_max:Math.max(...ys)},feet_ndc_y:feet.y};}
 return {t,li,speaker,cam:camera.position.toArray(),focus:focus.toArray(),fov:camera.fov};}
function render(t){
 let li=lineAt(t);if(t<L(0))li=0;
 const a=li===0?0:L(li)-0.08,dt=t-a,DISS=0.18;
 if(li>0&&dt<DISS&&dt>=0){ // dissolve dominan antar shot
   renderScene(a-0.02,li-1);pg.clearRect(0,0,WW,HH);pg.drawImage(canvas,0,0);
   renderScene(t,li);
   og.clearRect(0,0,WW,HH);og.globalAlpha=1;og.drawImage(prevC,0,0);
   og.globalAlpha=clamp(dt/DISS);og.drawImage(canvas,0,0);og.globalAlpha=1;
 }else{
   renderScene(t,li);
   og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 }
 cardDraw();bangDraw(t);caption(t);
 window.__lastAudit=auditState(t,li);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.__audit=(t)=>{const li=lineAt(t);stage(t,li);return auditState(t,li)};
window.ready=true;
