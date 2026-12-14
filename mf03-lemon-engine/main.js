// MF-03 MindFlipHack — Microwave a Lemon 20 Seconds, Get 2x the Juice!
// Rigged 3D white heads, pear bodies, noodle limbs, mitten hands, lit kitchen set,
// Anton word-by-word burned captions, hero vs doubter dialogue. No music (audio side).
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q=new URLSearchParams(location.search);
const WW=+(Q.get('w')||540),HH=+(Q.get('h')||960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);const c=x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;return 0.84*c+0.16*x};
const lerp=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z),vl=(a,b,k)=>a.clone().lerp(b,k);
{const f=new FontFace('Anton','url(./film/Anton.ttf)');await f.load();document.fonts.add(f);}
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'),LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,speaker:l.speaker,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06);if(i<0)i=FL.length-1;FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+0.85;
const SPEAKER=FL.map(l=>l.speaker);
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};

const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#f2d9ae');
scene.fog=new THREE.Fog('#e8d3ae',18,60);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,200);
const hemi=new THREE.HemisphereLight('#cfe4ff','#8a6a4a',1.05);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const fill=new THREE.PointLight('#ffe0b0',18,14,1.8);fill.position.set(0,3.4,2.5);scene.add(fill);
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.80;U.uSat.value=1.22;U.uCon.value=1.18;U.uWarm.value=0.09;U.uVig.value=0.5;U.uTeal.value=0.04;
post.bloomPass.threshold=0.95;post.bloomPass.strength=0.22;
if(post.addAO)try{await post.addAO({aoRadius:0.7,intensity:2.2})}catch(e){console.log('AO skip',e.message)}

// faces
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={calm:g=>{lidEyes(g);g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke()},
 talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},
 shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke()}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};

// cast: hero chef orange, doubter teal
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.22,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#4a3049',shoeCol:'#3a2b26',flatCloth:true,noodle:true,mitten:true};
const hero=SR.build({...base,jacket:'#f6efe0',jacket2:'#ee7a10',style:'tunic',details:['buttons','belt'],btn:'#c95f06',beltCol:'#e43a2a',pattern:['stripes','#f2c14e'],hat:'cap',hatCol:'#e43a2a'});
const doub=SR.build({...base,jacket:'#2fb3a6',jacket2:'#1f8379',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['dots','#ffffff'],hat:'beret',hatCol:'#1d6d8f'});
const ALL=[hero,doub];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.88);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
// chef hat puff on hero head
{const hm=new THREE.MeshStandardMaterial({color:'#fff6e8',roughness:0.85});
 const band=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.29,0.16,24),new THREE.MeshStandardMaterial({color:'#e43a2a',roughness:0.7}));
 band.position.y=0.30;hero.head.add(band);
 for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.17,18,14),hm);
  s.position.set(Math.cos(i/5*6.28)*0.13,0.46+((i%2)*0.05),Math.sin(i/5*6.28)*0.13);s.castShadow=true;hero.head.add(s);}
 const top=new THREE.Mesh(new THREE.SphereGeometry(0.20,18,14),hm);top.position.y=0.54;top.castShadow=true;hero.head.add(top);}
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P,spread=0.17){arm(c,'Left',P.clone().add(V(spread,0,0)),dirW(c,1,-0.5,0.2));arm(c,'Right',P.clone().add(V(-spread,0,0)),dirW(c,-1,-0.5,0.2))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());

// materials / textures
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texTile=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f4e8d2';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#f8efdc':'#eef3e4';g.fillRect(x*64+2,y*64+2,60,60);g.fillStyle='rgba(180,140,90,.25)';g.fillRect(x*64+2,y*64+54,60,8);}},6,3);
const texWood=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#a8723e';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=`rgba(${90+rnd()*60|0},${55+rnd()*35|0},25,${0.25+rnd()*0.3})`;g.lineWidth=1+rnd()*3;g.beginPath();g.moveTo(0,rnd()*h);g.bezierCurveTo(w*0.3,rnd()*h,w*0.7,rnd()*h,w,rnd()*h);g.stroke();}},2,1);
const texFloor=canvasTex(512,512,(g,w,h)=>{for(let y=0;y<6;y++){g.fillStyle=['#b98a58','#a87a4c','#c29464'][y%3];g.fillRect(0,y*86,w,84);for(let i=0;i<26;i++){g.strokeStyle='rgba(90,58,30,.3)';g.beginPath();const yy=y*86+rnd()*80;g.moveTo(0,yy);g.lineTo(w,yy+rnd()*6-3);g.stroke();}}},4,4);
const texLemon=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f7c948';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#eab308','#fde047','#f59e0b','#fef08a'][i%4];g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*2.4,0,7);g.fill();}},2,2);
const texHalf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f7c948';g.fillRect(0,0,w,h);g.fillStyle='#fef9c3';g.beginPath();g.arc(256,256,238,0,7);g.fill();
 g.fillStyle='#fde68a';g.beginPath();g.arc(256,256,218,0,7);g.fill();
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.save();g.translate(256,256);g.rotate(a);
  g.fillStyle='#fbbf24';g.beginPath();g.moveTo(18,0);g.quadraticCurveTo(120,-52,205,-18);g.quadraticCurveTo(215,0,205,18);g.quadraticCurveTo(120,52,18,0);g.fill();
  g.fillStyle='rgba(255,255,255,.55)';for(let j=0;j<14;j++){g.beginPath();g.ellipse(50+rnd()*140,(rnd()-0.5)*44,10+rnd()*16,4+rnd()*5,rnd(),0,7);g.fill();}g.restore();}
 g.fillStyle='#fef9c3';g.beginPath();g.arc(256,256,26,0,7);g.fill();});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={tile:mat('#ffffff',0.55,0,texTile),wood:mat('#ffffff',0.8,0,texWood),floor:mat('#ffffff',0.9,0,texFloor),
 lemon:mat('#ffffff',0.55,0,texLemon),lemonHalf:mat('#ffffff',0.35,0,texHalf),
 white:mat('#f8f4ec',0.5),cream:mat('#f2e2c4',0.8),teal:mat('#1f8379',0.7),orange:mat('#ee7a10',0.7),
 red:mat('#e43a2a',0.65),dark:mat('#2c2622',0.7),metal:mat('#b8bec4',0.32,0.85),steel:mat('#8a929a',0.4,0.8),
 leaf:mat('#4a9431',0.9),leaf2:mat('#6cc04a',0.9),juice:new THREE.MeshStandardMaterial({color:'#fbbf24',roughness:0.15,transparent:true,opacity:0.92,emissive:'#92600a',emissiveIntensity:0.25}),
 glass:new THREE.MeshPhysicalMaterial({color:'#dff3ff',roughness:0.08,metalness:0,transparent:true,opacity:0.32,side:THREE.DoubleSide})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=20)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,24,18),material,x,y,z,parent);

// ---------- kitchen set ----------
const kitchen=new THREE.Group();scene.add(kitchen);
{const fl=mesh(new THREE.PlaneGeometry(16,14),M.floor,0,0,0.5,kitchen);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const wall=box(16,6.5,0.25,M.tile,0,3.25,-3.4,kitchen);wall.castShadow=false;
 box(0.25,6.5,14,M.cream,-5.2,3.25,0.5,kitchen);box(0.25,6.5,14,M.cream,5.2,3.25,0.5,kitchen);
 // window with warm daylight + frame + plant
 const win=new THREE.Group();win.position.set(-2.9,3.15,-3.22);kitchen.add(win);
 const skyM=new THREE.MeshBasicMaterial({color:'#bfe3ff'});const sky=mesh(new THREE.PlaneGeometry(2.3,2.2),skyM,0,0,0,win);sky.castShadow=false;
 const sunBall=mesh(new THREE.CircleGeometry(0.34,24),new THREE.MeshBasicMaterial({color:'#ffe9a8'}),-0.55,0.55,0.02,win);sunBall.castShadow=false;
 for(let i=0;i<4;i++){const cl=sph(0.24,mat('#ffffff',1),-0.7+i*0.45,-0.25+((i%2)*0.3),0.02,win);cl.scale.set(1.5,0.5,0.2);cl.castShadow=false}
 box(2.5,0.14,0.12,M.white,0,1.16,0.06,win);box(2.5,0.14,0.12,M.white,0,-1.16,0.06,win);
 box(0.14,2.4,0.12,M.white,-1.2,0,0.06,win);box(0.14,2.4,0.12,M.white,1.2,0,0.06,win);
 box(0.08,2.2,0.08,M.white,0,0,0.06,win);box(2.3,0.08,0.08,M.white,0,0,0.06,win);
 // cabinets + shelves right
 for(let i=0;i<3;i++){box(1.25,1.5,0.55,i%2?M.teal:mat('#2a9d8f',0.7),1.15+i*1.35,4.15,-3.05,kitchen);
  box(0.5,0.07,0.06,M.metal,1.15+i*1.35,3.62,-2.74,kitchen);}
 box(4.4,0.1,0.5,M.wood,2.4,3.28,-3.0,kitchen);
 // hanging pans + utensils
 for(let i=0;i<3;i++){const px=0.9+i*0.75;cyl(0.03,0.03,0.5,M.metal,px,2.95,-3.1,kitchen,8);
  const pan=cyl(0.30,0.26,0.07,i%2?M.dark:M.steel,px,2.55,-3.1,kitchen,24);pan.rotation.x=Math.PI/2;}
 // back counter run
 box(9.6,0.14,1.15,M.wood,0,1.02,-2.75,kitchen);
 for(let i=0;i<6;i++){box(1.45,0.95,1.0,i%2?M.teal:mat('#27867c',0.7),-3.9+i*1.56,0.5,-2.78,kitchen);
  box(0.55,0.06,0.05,M.metal,-3.9+i*1.56,0.86,-2.25,kitchen);}
 // stove + kettle left-center
 box(1.3,0.06,0.95,M.dark,-1.15,1.12,-2.75,kitchen);
 for(const [dx,dz] of [[-0.32,-0.22],[0.32,-0.22],[-0.32,0.24],[0.32,0.24]]){const b=cyl(0.17,0.17,0.03,M.steel,-1.15+dx,1.16,-2.75+dz,kitchen,20);}
 const ket=new THREE.Group();ket.position.set(-0.83,1.15,-2.52);kitchen.add(ket);
 cyl(0.20,0.24,0.34,M.red,0,0.17,0,ket,20);cyl(0.05,0.09,0.16,M.dark,0.24,0.28,0,ket,10).rotation.z=-0.7;
 const kh=mesh(new THREE.TorusGeometry(0.17,0.028,10,24,Math.PI),M.dark,0,0.36,0,ket);
 // sink + faucet
 box(1.25,0.1,0.8,M.steel,0.75,1.08,-2.75,kitchen);
 cyl(0.045,0.045,0.5,M.metal,0.75,1.35,-3.05,kitchen,10);
 const sp=cyl(0.04,0.04,0.55,M.metal,0.75,1.58,-2.82,kitchen,10);sp.rotation.x=Math.PI/2;
 // jars, bottles, plant, fruit bowl on counter/shelf
 const jarCols=['#f2cf2c','#e5483a','#6cc04a','#3f8de0','#f6efe0','#ee7a10'];
 jarCols.forEach((c,i)=>{const x=0.85+i*0.62;cyl(0.14,0.14,0.42,mat(c,0.35),x,3.55,-3.0,kitchen,16);cyl(0.15,0.15,0.07,M.wood,x,3.79,-3.0,kitchen,16);});
 for(let i=0;i<5;i++){cyl(0.09,0.11,0.5,mat(jarCols[i],0.3),-4.3+i*0.34,1.34,-2.95,kitchen,14);cyl(0.04,0.04,0.14,M.dark,-4.3+i*0.34,1.66,-2.95,kitchen,10);}
 const pot=cyl(0.22,0.16,0.34,M.red,-2.9,1.26,-2.2,kitchen,16);
 for(let i=0;i<7;i++){const lf=sph(0.16,i%2?M.leaf:M.leaf2,-2.9+(rnd()-0.5)*0.4,1.62+rnd()*0.3,-2.2+(rnd()-0.5)*0.3,kitchen);lf.scale.y=1.3;}
 // rug
 const rug=mesh(new THREE.CircleGeometry(2.5,36),mat('#c95f06',1),0,0.015,-0.2,kitchen);rug.rotation.x=-Math.PI/2;rug.scale.set(1.25,0.75,1);rug.castShadow=false;
 const rug2=mesh(new THREE.CircleGeometry(1.9,36),mat('#f2c14e',1),0,0.025,-0.2,kitchen);rug2.rotation.x=-Math.PI/2;rug2.scale.set(1.25,0.75,1);rug2.castShadow=false;
 // pendant lamps
 for(const px of [-2.2,0,2.2]){cyl(0.02,0.02,1.1,M.dark,px,5.6,-0.6,kitchen,8);
  const shade=cyl(0.12,0.42,0.42,M.orange,px,4.95,-0.6,kitchen,24);
  const bulb=sph(0.11,new THREE.MeshBasicMaterial({color:'#ffedb8'}),px,4.78,-0.6,kitchen);bulb.castShadow=false;}
}

// lemon builder (ref: oval, dimpled peel, nipple ends)
function makeLemon(s=1){
 const g=new THREE.Group();
 const body=sph(0.30,M.lemon,0,0,0,g);body.scale.set(1.18,0.92,0.92);
 for(const sd of[-1,1]){const nip=sph(0.085,M.lemon,sd*0.36,0,0,g);nip.scale.set(0.8,0.75,0.75);}
 const lf=sph(0.13,M.leaf,0.12,0.27,0,g);lf.scale.set(1.5,0.28,0.7);lf.rotation.z=-0.5;
 g.scale.setScalar(s);return g;
}
function makeHalfLemon(s=1){
 const g=new THREE.Group();
 const dome=mesh(new THREE.SphereGeometry(0.32,28,18,0,Math.PI*2,0,Math.PI/2),M.lemon,0,0,0,g);
 dome.rotation.x=Math.PI; // peel down
 const faceM=mesh(new THREE.CircleGeometry(0.315,32),M.lemonHalf,0,0.005,0,g);
 faceM.rotation.x=-Math.PI/2;
 const rim=mesh(new THREE.TorusGeometry(0.315,0.022,10,36),mat('#fef9c3',0.6),0,0.005,0,g);rim.rotation.x=Math.PI/2;
 g.scale.setScalar(s);return g;
}
// basket of lemons (setup A)
const basket=new THREE.Group();basket.position.set(-3.15,1.09,-2.55);kitchen.add(basket);
{const b=cyl(0.62,0.45,0.5,mat('#b07a3e',0.95),0,0.25,0,basket,18);
 for(let i=0;i<5;i++){const ring=mesh(new THREE.TorusGeometry(0.47+i*0.038,0.025,8,28),mat('#8a5a2c',0.95),0,0.08+i*0.11,0,basket);ring.rotation.x=Math.PI/2;}
 const pos=[[-0.3,0.52,-0.15],[0.28,0.52,-0.2],[0,0.55,0.25],[-0.15,0.78,0.05],[0.3,0.75,0.18]];
 pos.forEach((p,i)=>{const lm=makeLemon(0.82);lm.position.set(p[0],p[1],p[2]);lm.rotation.set(rnd(),rnd()*3,rnd());basket.add(lm);});}
// microwave (setup B, ref: white box, dark mesh door, right dials)
const micro=new THREE.Group();micro.position.set(3.05,1.09,-2.62);kitchen.add(micro);
let microLight,microDoor,timerTex,timerCtx;
{box(1.95,1.18,1.05,M.white,0,0.59,0,micro);
 box(2.0,0.08,1.1,M.cream,0,1.2,0,micro);
 microDoor=new THREE.Group();microDoor.position.set(-0.86,0.59,0.54);micro.add(microDoor);
 const door=box(1.32,0.94,0.07,mat('#3a3f45',0.35,0.4),0.66,0,0,microDoor);
 const winM=mesh(new THREE.PlaneGeometry(1.08,0.72),new THREE.MeshStandardMaterial({color:'#20242a',roughness:0.25,metalness:0.3,transparent:true,opacity:0.88}),0.66,0,0.045,microDoor);
 microLight=mesh(new THREE.PlaneGeometry(1.0,0.64),new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:0}),0.66,0,0.03,microDoor);
 const handle=cyl(0.035,0.035,0.8,M.metal,1.38,0,0.1,microDoor,10);
 // control panel dials + buttons + timer display
 box(0.42,0.94,0.05,M.cream,0.72,0.59,0.53,micro);
 const tc=document.createElement('canvas');tc.width=256;tc.height=110;timerCtx=tc.getContext('2d');
 timerTex=new THREE.CanvasTexture(tc);timerTex.colorSpace=THREE.SRGBColorSpace;
 const disp=mesh(new THREE.PlaneGeometry(0.34,0.15),new THREE.MeshBasicMaterial({map:timerTex}),0.72,0.92,0.565,micro);disp.castShadow=false;
 for(const dy of [0.58,0.22]){const dial=cyl(0.13,0.13,0.07,M.white,0.72,dy,0.57,micro,24);dial.rotation.x=Math.PI/2;
  box(0.03,0.1,0.03,M.red,0.72,dy+0.07,0.61,micro);}
 for(let i=0;i<3;i++)box(0.09,0.05,0.03,i?M.teal:M.orange,0.60+i*0.12,0.06,0.56,micro);
 // turntable + lemon inside (visible when door open / through glow)
 cyl(0.34,0.34,0.04,M.glass,-0.2,0.22,0,micro,24);
}
const microLemon=makeLemon(0.9);microLemon.position.set(2.85,1.55,-2.62);kitchen.add(microLemon);
function drawTimer(txt){const g=timerCtx;g.fillStyle='#101820';g.fillRect(0,0,256,110);
 g.font='72px Anton, monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#7fe8d8';g.fillText(txt,128,58);timerTex.needsUpdate=true;}
drawTimer('0:20');
// squeeze table (setup C) + foreground result table (setup D)
const table=new THREE.Group();table.position.set(-1.75,0,0.75);kitchen.add(table);
{box(2.3,0.14,1.15,M.wood,0,0.98,0,table);
 for(const [dx,dz] of [[-1.0,-0.45],[1.0,-0.45],[-1.0,0.45],[1.0,0.45]])box(0.14,0.98,0.14,M.dark,dx,0.49,dz,table);
 box(2.0,0.08,0.9,M.teal,0,0.22,0,table);
 // cutting board + knife
 box(1.05,0.06,0.75,mat('#d9b078',0.85),-0.95,1.08,0.05,table);
 const knife=new THREE.Group();knife.position.set(-0.55,1.14,0.28);knife.rotation.y=-0.5;table.add(knife);
 box(0.55,0.02,0.11,M.metal,0,0,0,knife);box(0.3,0.045,0.07,M.dark,0.42,0,0,knife);
 // small bowls, spoon, towel
 cyl(0.24,0.15,0.16,M.teal,1.25,1.13,-0.3,table,20);cyl(0.2,0.13,0.14,M.orange,1.3,1.12,0.28,table,20);
 box(0.55,0.03,0.4,mat('#f8f4ec',1),0.95,1.07,0.32,table);
}
// hinged squeezer (ref: two handles + bowl) center table
const squeezer=new THREE.Group();squeezer.position.set(1.35,1.02,0.85);squeezer.scale.setScalar(0.78);kitchen.add(squeezer);
let sqTop;
{const bowl=cyl(0.34,0.20,0.22,mat('#d7dde2',0.35,0.35),0,0.11,0,squeezer,24);
 const juiceIn=cyl(0.28,0.24,0.05,M.juice,0,0.20,0,squeezer,24);
 const h1=box(0.85,0.06,0.13,M.metal,0.62,0.10,0,squeezer);h1.rotation.z=-0.06;
 sqTop=new THREE.Group();sqTop.position.set(-0.32,0.24,0);squeezer.add(sqTop);
 const dome=sph(0.30,mat('#e8c33a',0.4,0.25),0.32,0.02,0,sqTop);dome.scale.set(1,0.55,1);
 const h2=box(0.9,0.06,0.13,M.steel,0.95,0.05,0,sqTop);
 cyl(0.05,0.05,0.2,M.dark,0,0,0,squeezer,10).rotation.x=Math.PI/2;}
const halfInSq=makeHalfLemon(0.85);halfInSq.position.set(1.35,1.24,0.85);halfInSq.scale.setScalar(0.72);halfInSq.rotation.x=0.25;kitchen.add(halfInSq);
// measuring glasses (setup D): cold little vs warm full
function makeGlass(x,z,label){
 const g=new THREE.Group();g.position.set(x,1.05,z);kitchen.add(g);
 const wall=cyl(0.30,0.24,0.78,M.glass,0,0.39,0,g,28);wall.castShadow=false;
 cyl(0.25,0.25,0.05,M.glass,0,0.03,0,g,28);
 const handle=mesh(new THREE.TorusGeometry(0.17,0.035,10,24,Math.PI),M.glass,0.32,0.42,0,g);handle.rotation.z=-Math.PI/2;
 for(let i=0;i<4;i++)box(0.12,0.018,0.01,M.dark,-0.16,0.18+i*0.16,0.275,g);
 const juice=cyl(0.265,0.225,0.7,M.juice,0,0.4,0,g,24);
 // label card
 const tex=canvasTex(256,110,(gg,w,h)=>{gg.fillStyle='#fff6e8';gg.fillRect(0,0,w,h);gg.strokeStyle='#8a5a2c';gg.lineWidth=8;gg.strokeRect(4,4,w-8,h-8);
  gg.fillStyle='#8e2f1c';gg.font='52px Anton, sans-serif';gg.textAlign='center';gg.textBaseline='middle';gg.fillText(label,w/2,h/2);});
 const card=mesh(new THREE.PlaneGeometry(0.52,0.22),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0.95,0.12,g);
 card.rotation.x=-0.25;
 return {g,juice};
}
const glassCold=makeGlass(-1.18,1.55,'COLD');glassCold.g.scale.setScalar(0.74);glassCold.g.position.y=0.62;
const glassWarm=makeGlass(1.18,1.55,'WARM');glassWarm.g.scale.setScalar(0.74);glassWarm.g.position.y=0.62;
function setJuice(gl,frac){const h=Math.max(0.02,0.7*frac);gl.juice.scale.y=h/0.7;gl.juice.position.y=0.05+h/2;}
setJuice(glassCold,0.28);setJuice(glassWarm,0.92);
for(const px of[-1.18,1.18]){cyl(0.34,0.42,0.62,M.teal,px,0.31,1.55,kitchen,20);cyl(0.44,0.44,0.07,M.wood,px,0.65,1.55,kitchen,20);}
// hero lemon prop (held / rolled / cut) + halves
const heroLemon=makeLemon(1.05);kitchen.add(heroLemon);
const halfA=makeHalfLemon(1.0);kitchen.add(halfA);
const halfB=makeHalfLemon(1.0);kitchen.add(halfB);
// giant cross-section for mechanism insert
const bigHalf=makeHalfLemon(2.6);bigHalf.position.set(0,2.05,-2.05);bigHalf.rotation.x=0.95;kitchen.add(bigHalf);
// juice stream + droplets + steam
const stream=cyl(0.03,0.045,0.55,new THREE.MeshStandardMaterial({color:'#fbbf24',roughness:0.1,transparent:true,opacity:0.85,emissive:'#92600a',emissiveIntensity:0.4}),0.15,0.95,0.62,kitchen,12);
const drops=[];
for(let i=0;i<26;i++){const d=sph(0.028+((i%3)*0.008),M.juice,0,0,0,kitchen);d.castShadow=false;drops.push(d);}
const steam=[];
for(let i=0;i<16;i++){const sm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,transparent:true,opacity:0.35});
 const s=sph(0.09,sm,0,0,0,kitchen);s.castShadow=false;steam.push(s);}
// contact shadow blobs
const blobTex=canvasTex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(40,20,10,0.55)');gr.addColorStop(1,'rgba(40,20,10,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
const blobs=ALL.map(()=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));
 b.rotation.x=-Math.PI/2;b.position.y=0.035;b.renderOrder=2;scene.add(b);return b;});
function updateBlobs(){ALL.forEach((c,i)=>{blobs[i].visible=c.root.visible;blobs[i].position.x=c.root.position.x;blobs[i].position.z=c.root.position.z;});}

// camera / shots
let focus=V(0,1.4,0),shadowR=9,cardAt=null,bangAt=null;
function look(p,tg,fov=45,roll=0){window.__roll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);
 if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone();}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<FL.length-1?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}

const CARDS=['2x JUICE?!','NO WAY!','BECAUSE...','COLD TEST','SAD PUDDLE','WHOLE SOUL!','ROLL IT!','LEMON BOWLING?','JUICE POCKETS','COOKING IT?','20 SECONDS','SET A TIMER!','HOT + BITTER','DING! SOFT!','CAREFUL: HOT!','REST A MOMENT','CUT IT OPEN','JUICIER?!','SOFT MEMBRANES','JUICE FLOWS','LEMON RAIN!','EVERY DROP','NOT TIRED!','COMPARE!','ALMOST 2x!','UP TO 2x','STUBBORN LEMONS','A LITTLE LESS','NEVER 5 MIN!','WARM, NOT HOT','LEMONADE!','DOUBLE DRAMA','I DRINK FIRST','ONE HACK A DAY!'];
// mode per line: [mode]
const MODES=['hook','ots','ecu','squeezeCold','glassInsert','close2','roll','profile','lemonInsert','micro','timer','dutch','timerECU','ding','steam','rest','cut','glossy','mechanism','flow','squeezeWarm','twist','close2b','compare','payoff','honest','basket','roomtemp','safety','timer2','lemonade','callback','drink','cta'];

function stage(li){return t=>{
 const mode=MODES[li],sp=SPEAKER[li],u=prog(t,li),eu=eio(u);
 const S=sp==='hero'?hero:doub,O=sp==='hero'?doub:hero;
 // defaults: speaker left-front big, other right-back; table center
 let sx=-0.62,sz=0.18,sry=0.30,ox=0.95,oz=-0.55,ory=-0.42;
 let pa=[-0.25,1.55,4.35],pb=[-0.3,1.65,3.7],ta=[-0.3,1.5,-0.8],tb=[-0.32,1.52,-0.9],fov=44,roll=0;
 let sAct='idle',oAct='idle';
 // prop defaults
 heroLemon.visible=false;halfA.visible=false;halfB.visible=false;bigHalf.visible=false;
 halfInSq.visible=false;stream.visible=false;microLemon.visible=false;
 microDoor.rotation.y=0;microLight.material.opacity=0;
 drops.forEach(d=>d.visible=false);steam.forEach(s=>s.visible=false);
 sqTop.rotation.z=0.5;setJuice(glassCold,0.28);setJuice(glassWarm,0.92);
 drawTimer('0:20');
 const squeezeFx=(cx,cz,strength)=>{
   stream.visible=true;stream.position.set(cx,0.78,cz);stream.scale.set(strength,1,strength);
   drops.forEach((d,i)=>{d.visible=true;const ph=((t*1.7+i*0.37)%1);
     d.position.set(cx+Math.sin(i*7.3)*0.16*strength,1.28-ph*0.85,cz+Math.cos(i*5.1)*0.13*strength);
     d.scale.set(1,1.5,1);});
 };
 const steamFx=(cx,cy,cz)=>{
   steam.forEach((s,i)=>{s.visible=true;const ph=((t*0.45+i*0.19)%1);
     s.position.set(cx+Math.sin(i*3.7+t*2)*0.14,cy+ph*0.85,cz+Math.cos(i*2.9)*0.1);
     const sc=0.6+ph*1.5;s.scale.set(sc,sc*1.25,sc);s.material.opacity=0.38*(1-ph);});
 };
 if(mode==='hook'){ // two glasses foreground + hero shocked big 60-70%
   sx=0.05;sz=0.05;sry=0.08;ox=1.45;oz=-1.35;ory=-0.5;oAct='shake';
   pa=[0,1.45,4.15];pb=[0.05,1.55,3.55];ta=[0,1.35,-0.2];tb=[0.02,1.38,-0.3];fov=46;
   heroLemon.visible=true;heroLemon.position.set(-0.68,1.66,0.55);heroLemon.rotation.z=0.4+Math.sin(t*3)*0.08;
   setJuice(glassCold,0.24);setJuice(glassWarm,0.95);
 }else if(mode==='ots'){ox=1.05;oz=1.15;ory=2.85;sx=-0.62;sz=-0.15;sry=0.35;sAct='point';
   pa=[0.5,1.95,4.1];pb=[0.32,1.85,3.5];ta=[-0.5,1.5,-1.1];tb=[-0.55,1.52,-1.2];fov=42;
 }else if(mode==='ecu'){sx=0.45;sz=0.25;sry=-0.25;ox=-1.5;oz=-1.45;ory=0.6;oAct='shake';
   pa=[1.0,1.85,3.4];pb=[0.78,1.78,2.85];ta=[0.28,1.55,-0.7];tb=[0.3,1.57,-0.85];fov=40;
   heroLemon.visible=true;heroLemon.position.set(-0.15,1.62,0.15);heroLemon.rotation.y=t*0.8;
 }else if(mode==='squeezeCold'||mode==='squeezeWarm'){
   const warm=mode==='squeezeWarm';
   sx=-0.55;sz=0.22;sry=0.42;ox=1.05;oz=-0.95;ory=-0.45;oAct='point';
   pa=[-1.55,1.75,3.9];pb=[-1.25,1.85,3.25];ta=[-0.1,1.25,-0.2];tb=[-0.05,1.28,-0.3];fov=43;
   halfInSq.visible=true;sqTop.rotation.z=0.12+Math.abs(Math.sin(t*5.2))*(warm?0.34:0.16);
   squeezeFx(1.35,0.85,warm?1.25:0.45);
   if(!warm)setJuice(glassCold,0.10+u*0.16);else setJuice(glassWarm,0.35+u*0.58);
   sAct='squeeze';
 }else if(mode==='glassInsert'){sx=-1.25;sz=0.0;sry=0.65;sAct='point';ox=1.25;oz=-0.85;ory=-0.6;
   pa=[0.55,1.55,3.7];pb=[0.4,1.5,3.05];ta=[-0.35,1.15,0.35];tb=[-0.4,1.18,0.3];fov=42;
 }else if(mode==='close2'||mode==='close2b'){sx=-0.58;sz=0.22;sry=0.48;ox=0.66;oz=-0.42;ory=-0.55;oAct='shake';
   pa=[0,1.78,3.95];pb=[0,1.72,3.35];ta=[0,1.55,-0.6];tb=[0,1.57,-0.7];fov=44;
   if(mode==='close2b'){pa=[0.15,1.6,4.1];pb=[0.1,1.68,3.45];}
 }else if(mode==='roll'){sx=-0.85;sz=0.15;sry=0.55;ox=1.0;oz=-1.0;ory=-0.45;
   pa=[-1.9,1.9,3.8];pb=[-1.55,1.95,3.15];ta=[-0.55,1.15,-0.1];tb=[-0.5,1.18,-0.2];fov=43;
   heroLemon.visible=true;const rx=-1.15+Math.sin(u*Math.PI*2.2)*0.42;
   heroLemon.position.set(rx,1.38,0.55);heroLemon.rotation.z=-Math.sin(u*Math.PI*2.2)*2.4;heroLemon.rotation.x=0.2;
   sAct='roll';
 }else if(mode==='profile'){sx=-1.85+u*2.0;sz=0.05;sry=1.3;sAct='walk';ox=-3.0+u*2.0;oz=-1.6;ory=1.3;oAct='walk';
   pa=[-1.55+u*2.0,1.6,4.5];pb=[-1.35+u*2.0,1.55,3.95];ta=[sx+0.2,1.45,-0.9];tb=[sx+0.35,1.47,-1.0];fov=44;
 }else if(mode==='lemonInsert'){sx=-1.05;sz=0.1;sry=0.75;sAct='point';ox=1.35;oz=-0.9;ory=-0.75;oAct='shake';
   pa=[0.65,1.7,3.6];pb=[0.5,1.62,2.95];ta=[0.05,1.35,0.1];tb=[0.02,1.37,0.0];fov=42;
   halfA.visible=true;halfA.position.set(0.1,1.32,0.55);halfA.rotation.x=-0.9;halfA.rotation.z=Math.sin(t*2)*0.1;
   squeezeFx(0.1,0.55,0.55);
 }else if(mode==='micro'||mode==='timer'||mode==='dutch'||mode==='timerECU'||mode==='timer2'||mode==='safety'){
   sx=1.55;sz=-0.1;sry=-0.35;ox=-0.75;oz=-1.15;ory=0.45;oAct='point';
   pa=[1.65,1.95,3.9];pb=[1.5,2.0,3.25];ta=[1.85,1.55,-1.6];tb=[1.9,1.57,-1.7];fov=43;
   microLemon.visible=true;
   if(mode==='micro'){microDoor.rotation.y=-1.9*(1-eu);microLemon.position.set(lerp(1.9,2.85,eu),lerp(1.7,1.55,eu),-2.35);}
   else{microLight.material.opacity=0.75;microLemon.rotation.y=t*1.6;
     const remain=Math.max(0,Math.round(20-u*20));drawTimer('0:'+String(remain).padStart(2,'0'));}
   if(mode==='dutch'){roll=0.10;pa=[0.9,1.6,4.2];pb=[1.05,1.7,3.5];}
   if(mode==='timerECU'){pa=[2.6,2.1,0.6];pb=[2.45,2.05,0.05];ta=[3.55,1.95,-2.1];tb=[3.6,1.97,-2.15];fov=38;}
   if(mode==='safety'){sAct='shake';drawTimer('5:00');microLight.material.opacity=0.9;}
   if(mode==='timer2'){drawTimer('0:20');}
 }else if(mode==='ding'){sx=1.5;sz=-0.05;sry=-0.3;ox=-0.7;oz=-1.1;ory=0.42;
   pa=[1.5,1.9,3.85];pb=[1.35,1.98,3.2];ta=[1.8,1.55,-1.5];tb=[1.85,1.57,-1.6];fov=43;
   microDoor.rotation.y=-1.9*eu;microLemon.visible=true;
   microLemon.position.set(lerp(2.85,2.05,eu),lerp(1.55,1.75,eu),lerp(-2.62,-1.55,eu));
   steamFx(2.05,1.95,-1.55);
 }else if(mode==='steam'||mode==='rest'){sx=-0.65;sz=0.15;sry=0.38;ox=1.0;oz=-1.0;ory=-0.45;oAct='shake';
   pa=[-1.45,1.8,3.85];pb=[-1.2,1.88,3.2];ta=[-0.25,1.4,-0.35];tb=[-0.2,1.42,-0.45];fov=43;
   heroLemon.visible=true;heroLemon.position.set(0.05,1.42,0.55);heroLemon.rotation.y=t*0.5;
   steamFx(0.05,1.62,0.55);
 }else if(mode==='cut'){sx=-0.85;sz=0.15;sry=0.5;ox=1.0;oz=-0.95;ory=-0.45;
   pa=[-1.7,2.15,3.7];pb=[-1.4,2.05,3.05];ta=[-0.6,1.2,0.0];tb=[-0.55,1.22,-0.1];fov=43;
   halfA.visible=true;halfB.visible=true;
   halfA.position.set(-0.95-u*0.22,1.28,0.6);halfA.rotation.z=0.5+u*0.5;halfA.rotation.x=-0.6;
   halfB.position.set(-0.95+u*0.22,1.28,0.6);halfB.rotation.z=-0.5-u*0.5;halfB.rotation.x=-0.6;
   sAct='cut';
 }else if(mode==='glossy'){sx=0.5;sz=0.22;sry=-0.3;ox=-1.45;oz=-1.3;ory=0.58;
   pa=[1.05,1.8,3.3];pb=[0.85,1.74,2.75];ta=[0.25,1.5,-0.6];tb=[0.27,1.52,-0.72];fov=40;
   halfA.visible=true;halfA.position.set(-0.12,1.58,0.18);halfA.rotation.x=-1.05;halfA.rotation.y=Math.sin(t*1.8)*0.25;
   steamFx(-0.12,1.78,0.18);
 }else if(mode==='mechanism'){sx=-1.35;sz=-0.1;sry=0.62;sAct='point';ox=1.45;oz=-1.05;ory=-0.6;oAct='shake';
   pa=[0,2.15,4.35];pb=[0.08,2.05,3.65];ta=[0,1.8,-1.2];tb=[0.02,1.82,-1.3];fov=44;
   bigHalf.visible=true;bigHalf.rotation.z=Math.sin(t*1.4)*0.07;
   squeezeFx(0,-1.15,0.8);
 }else if(mode==='flow'){sx=-0.7;sz=0.15;sry=0.4;sAct='point';ox=1.05;oz=-0.95;ory=-0.45;
   pa=[-1.6,1.65,3.8];pb=[-1.32,1.72,3.15];ta=[-0.15,1.3,-0.25];tb=[-0.1,1.32,-0.35];fov=43;
   halfInSq.visible=true;sqTop.rotation.z=0.18;squeezeFx(1.35,0.85,1.0);
 }else if(mode==='twist'){sx=-0.5;sz=0.22;sry=0.45;ox=1.0;oz=-0.9;ory=-0.42;oAct='point';
   pa=[1.55,1.85,3.8];pb=[1.3,1.9,3.15];ta=[0.15,1.3,-0.3];tb=[0.12,1.32,-0.4];fov=43;
   halfInSq.visible=true;halfInSq.rotation.y=t*3.2;sqTop.rotation.z=0.14+Math.abs(Math.sin(t*6))*0.3;
   squeezeFx(1.35,0.85,1.15);sAct='squeeze';
 }else if(mode==='compare'||mode==='payoff'){sx=-0.95;sz=0.05;sry=0.5;sAct='point';ox=1.25;oz=-0.85;ory=-0.55;
   pa=[0,1.65,4.55];pb=[0.05,1.75,3.85];ta=[0,1.35,-0.3];tb=[0.02,1.37,-0.4];fov=46;
   if(mode==='payoff'){sAct='wave';oAct='wave';}
 }else if(mode==='honest'){sx=0.55;sz=0.2;sry=-0.32;ox=-1.35;oz=-1.2;ory=0.55;
   pa=[1.15,1.7,3.75];pb=[0.95,1.76,3.1];ta=[0.35,1.5,-0.7];tb=[0.37,1.52,-0.8];fov=42;
   heroLemon.visible=true;heroLemon.position.set(-0.05,1.6,0.12);
 }else if(mode==='basket'){sx=-2.0;sz=-0.15;sry=0.55;ox=0.4;oz=-1.25;ory=-0.3;oAct='point';
   pa=[-2.15,2.2,3.9];pb=[-1.9,2.1,3.25];ta=[-2.3,1.45,-1.5];tb=[-2.32,1.47,-1.6];fov=44;
 }else if(mode==='roomtemp'){sx=-0.65;sz=0.15;sry=0.38;ox=1.05;oz=-1.0;ory=-0.45;
   pa=[-0.35,2.5,4.3];pb=[-0.15,2.25,3.65];ta=[-0.2,1.35,-0.7];tb=[-0.18,1.38,-0.8];fov=45;
   heroLemon.visible=true;heroLemon.position.set(0.35,1.42,0.55);
 }else if(mode==='lemonade'||mode==='drink'){sx=-0.55;sz=0.2;sry=0.42;ox=0.95;oz=-0.85;ory=-0.48;
   pa=[-1.35,1.75,3.95];pb=[-1.1,1.82,3.3];ta=[-0.15,1.45,-0.5];tb=[-0.12,1.47,-0.6];fov=43;
   sAct='drink';
 }else if(mode==='callback'){sx=0.05;sz=0.05;sry=0.08;ox=1.45;oz=-1.35;ory=-0.5;oAct='wave';
   pa=[0,1.5,4.6];pb=[0.05,1.62,3.95];ta=[0,1.42,-0.6];tb=[0.02,1.45,-0.7];fov=46;
   heroLemon.visible=true;heroLemon.position.set(-0.62,1.72,0.05);heroLemon.rotation.z=0.4;
 }else if(mode==='cta'){sx=-0.6;sz=0.2;sry=0.3;sAct='wave';ox=0.85;oz=-0.7;ory=-0.45;oAct='wave';
   pa=[0,1.85,4.35];pb=[0,2.35,5.15];ta=[0,1.5,-0.7];tb=[0,1.45,-0.9];fov=47;
 }
 place(S,sx,sz,sry);place(O,ox,oz,ory);
 const act=(c,a)=>{
   if(a==='walk')SR.clipAt(c,'walk',t*1.55+c.phase*2);
   else if(a==='shake')SR.clipAt(c,'headShake',t*0.9+c.phase);
   else idle(c,t);
   if(a==='wave')wave(c,t);
   else if(a==='point')pointAt(c,V(0.1,1.35,0.55));
   else if(a==='squeeze'){const bob=Math.abs(Math.sin(t*5.2))*0.14;
     arm(c,'Left',V(1.55,1.30-bob,0.85),dirW(c,1,-0.4,0.2));
     arm(c,'Right',V(1.85,1.28-bob,0.85),dirW(c,-1,-0.4,0.2));}
   else if(a==='roll'){arm(c,'Left',V(-1.15+Math.sin(u*Math.PI*2.2)*0.42,1.62,0.55),dirW(c,1,-0.5,0.2));
     arm(c,'Right',V(-0.85+Math.sin(u*Math.PI*2.2)*0.42,1.55,0.5),dirW(c,-1,-0.5,0.2));}
   else if(a==='cut'){arm(c,'Left',V(-1.15,1.35,0.6),dirW(c,1,-0.5,0.2));
     arm(c,'Right',V(-0.72,1.55-Math.abs(Math.sin(t*4))*0.22,0.6),dirW(c,-1,-0.5,0.2));}
   else if(a==='drink'){arm(c,'Right',Lw(c,-0.28,1.78,0.42),dirW(c,-1,-0.2,0.3));
     arm(c,'Left',Lw(c,0.42,1.05,0.3),dirW(c,1,-0.6,0.2));}
 };
 act(S,sAct);act(O,oAct);
 // hero holds lemon when visible near him and not rolling
 if(heroLemon.visible&&mode!=='roll'&&sp==='hero')holdBoth(hero,heroLemon.position.clone(),0.30);
 face(hero,sp==='hero'?'grin':'calm');
 face(doub,sp==='doubter'?'shout':'wide');
 if(mode==='hook'||mode==='callback')face(hero,'wide');
 if(mode==='payoff'||mode==='lemonade')face(doub,'grin');
 look(vl(V(...pa),V(...pb),eu),vl(V(...ta),V(...tb),eu),fov,roll);
 shadowR=10;
 bangAt=(sp==='doubter')?headC(doub).add(V(0.34,0.58,0)):null;
 cardAt=[CARDS[li],li===0?250:285,li===0?128:92,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
}}
for(let li=0;li<FL.length;li++)shot(li,stage(li));

// overlay captions Anton word-by-word
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['double','twenty','seconds','because','warm','microwave','cold','roll','juice','timer','hot','ding','soft','membranes','flows','compare','up','lemon','subscribe','hack','never','careful','rest','glossy','raining']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.895);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,920/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}

function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;const S=SHOTS[i];
 S.fn(t);updateBlobs();
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='hero')face(hero,'talk');if(sp==='doubter')face(doub,'talk');}
 if(MODES[li]==='hook'&&t<1.2)face(hero,'wide');
 ALL.forEach(c=>SR.updateLimbs(c));
 const f=focus.clone();const texel=(2*shadowR)/4096;
 f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel;
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,40);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=90;sc.updateProjectionMatrix();
 // dissolve-dip transition (Ricks dominant dissolve): brief fade at shot change
 const dt=t-S.t0;U.uFade.value=(i>0&&dt<0.16)?0.38*Math.sin(Math.PI*dt/0.16):0;
 renderer.toneMappingExposure=0.80;hemi.intensity=1.05;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
