// Video 167 Oxford Electric Bell — GAYA BARU claude-3d-animated-shorts: rigged 3D white
// deadpan heads, pear bodies, noodle limbs, mitten hands, lit 3D lab corridor,
// cinematic darker warm grade, Anton word-by-word burned captions,
// story-first (stubborn Keeper vs doubter Student with screwdriver). TANPA Tommy/Raka.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const lerp=(a,b,k)=>a+(b-a)*k, V=(x,y,z)=>new THREE.Vector3(x,y,z), vl=(a,b,k)=>a.clone().lerp(b,k);
{ const f=new FontFace('Anton','url(./film/Anton.ttf)'); await f.load(); document.fonts.add(f); }
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'), LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06); if(i<0)i=FL.length-1; FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start, DUR=FL[FL.length-1].end+0.85;
const SPEAKER=['keeper','student','keeper','narr','student','keeper','narr','student','keeper','narr','student','keeper','narr','student','keeper','narr','student','keeper','narr','student','keeper','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};

// renderer / grade gaya baru gelap-hangat
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7a5a3c');
scene.fog=new THREE.Fog('#8a6a4a',30,90);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f8','#8a6a4a',1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.6);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.5;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.55;U.uTeal.value=0.05;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;

// ---------- faces deadpan ----------
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={
 calm:g=>{lidEyes(g);mFrownS(g)}, talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)}, shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},
};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};

// ---------- cast gaya baru ----------
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.45,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#3a2b26',flatCloth:true,noodle:true,mitten:true};
const keeper=SR.build({...base,jacket:'#e8a33a',jacket2:'#b87a1e',style:'tunic',details:['tie','vestBtn','belt'],tieCol:'#7a1f1f',beltCol:'#3a2416',pattern:['vest','#6e4520'],hat:'beret',hatCol:'#8e1b22'});
const student=SR.build({...base,jacket:'#1f9a94',jacket2:'#14706c',style:'tunic',details:['buttons','belt'],btn:'#0d4a47',beltCol:'#22303a',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#e43a2a'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#333','#8e1b22'][i%3]}));
const ALL=[keeper,student,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.88);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
const UP=V(0,1,0), Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());

// ---------- materials / textures ----------
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texWood=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e4a2c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.fillStyle=['#7a5232','#634226','#75502e'][((y/64)|0)%3];g.fillRect(0,y,w,62);g.strokeStyle='rgba(40,24,12,.6)';g.strokeRect(-2,y,w+4,64);for(let i=0;i<26;i++){g.strokeStyle=`rgba(50,32,16,${0.15+rnd()*0.25})`;g.beginPath();const yy=y+6+rnd()*52;g.moveTo(0,yy);g.bezierCurveTo(w*0.3,yy+rnd()*6-3,w*0.7,yy+rnd()*6-3,w,yy);g.stroke();}}},6,6);
const texWall=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a6a4c';g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){g.fillStyle=['#7d6044','#977550','#85664a'][i%3];g.fillRect(rnd()*w,rnd()*h,5,5);}g.fillStyle='rgba(90,62,38,.55)';for(let y=0;y<h;y+=128)g.fillRect(0,y,w,5);for(let x=0;x<w;x+=170)g.fillRect(x,0,5,h);},4,2);
const texRug=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#7a2430';g.fillRect(0,0,w,h);g.strokeStyle='#e8c88a';g.lineWidth=10;g.strokeRect(18,18,w-36,h-36);g.strokeStyle='#3a6d8f';g.lineWidth=6;g.strokeRect(44,44,w-88,h-88);for(let i=0;i<9;i++){g.fillStyle='#e8c88a';g.save();g.translate(70+i*48,h/2);g.rotate(Math.PI/4);g.fillRect(-13,-13,26,26);g.restore();}},1,1);
const texPaper=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f2e6c8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,90,50,.7)';for(let y=34;y<h-16;y+=24){g.beginPath();g.moveTo(22,y);g.lineTo(w-22-rnd()*50,y);g.stroke();}},1,1);
const texSulfur=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#f0e3c2';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#e6d5ac','#f7eed2','#dcc794','#efe0ba'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*14,5+rnd()*22,0,0,7);g.fill()}
 for(let i=0;i<26;i++){g.strokeStyle=`rgba(190,160,95,${0.25+rnd()*0.35})`;g.lineWidth=2+rnd()*4;g.beginPath();const x=rnd()*w;g.moveTo(x,rnd()*60);g.bezierCurveTo(x+rnd()*10-5,h*0.4,x-rnd()*10+5,h*0.7,x+rnd()*8-4,h-rnd()*40);g.stroke()}
 g.fillStyle='rgba(150,120,70,.5)';for(let y=0;y<h;y+=64)g.fillRect(0,y,w,3);},2,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={wood:mat('#ffffff',0.85,0,texWood),wall:mat('#ffffff',0.95,0,texWall),rug:mat('#ffffff',1,0,texRug),paper:mat('#ffffff',0.9,0,texPaper),
 darkWood:mat('#6e4a2c',0.85),midWood:mat('#96683e',0.85),cream:mat('#efe6d0',0.75),sulfur:mat('#ffffff',0.8,0,texSulfur),
 brass:mat('#e8b84a',0.38,0.45),brassDark:mat('#c08a30',0.42,0.45),steel:mat('#c8d0d8',0.35,0.5),
 dark:mat('#2e2420',0.9),white:mat('#f6f1e4',0.7),red:mat('#a52a2a',0.7),teal:mat('#1f7a76',0.7),
 glow:new THREE.MeshBasicMaterial({color:'#ffca7a'}),glowCool:new THREE.MeshBasicMaterial({color:'#bcd8f0'})};
const glassMat=new THREE.MeshPhysicalMaterial({color:'#cfe4ea',roughness:0.08,metalness:0,transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false});
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=18)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>30){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.darkWood,0,0,-0.05,g);cyl(0.05,0.06,1.5*scale,M.darkWood,-0.8*scale,-1.02*scale,-0.05,g);cyl(0.05,0.06,1.5*scale,M.darkWood,0.8*scale,-1.02*scale,-0.05,g);return g}
function bottle(x,y,z,col,parent,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const bm=new THREE.MeshStandardMaterial({color:col,roughness:0.25,transparent:true,opacity:0.9});
 cyl(0.09,0.1,0.42,bm,0,0.21,0,g,14);cyl(0.035,0.08,0.2,bm,0,0.52,0,g,12);cyl(0.04,0.04,0.05,M.brassDark,0,0.64,0,g,12);return g}
function bookRow(parent,x,y,z,n=9,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const cols=['#a52a2a','#2a5d8f','#3a7a44','#c9862a','#6e46a6','#8a5634','#1f7a76'];
 for(let i=0;i<n;i++){const h=0.42+rnd()*0.2;const b=box(0.09,h,0.3,mat(cols[i%7],0.85),i*0.105-n*0.052,h/2,0,g);b.rotation.z=(rnd()-0.5)*0.05;
  box(0.095,0.05,0.305,M.cream,i*0.105-n*0.052,h-0.07,0,g)}return g}

// ---------- APPARATUS persis ref foto ----------
const APP=new THREE.Group();APP.position.set(0.62,0.98,-1.95);APP.scale.setScalar(0.8);scene.add(APP);
let ballMesh,speckMesh,cutGroup,domeMesh,plusSign,minusSign;
{
 cyl(0.66,0.72,0.1,M.darkWood,0,0.05,0,APP,28);                       // alas kayu bundar
 cyl(0.58,0.62,0.05,M.midWood,0,0.12,0,APP,28);
 for(const sx of[-1,1]){
   const bellPts=[[0.02,0.2],[0.1,0.19],[0.16,0.15],[0.19,0.08],[0.2,0.0],[0.23,-0.09],[0.25,-0.13],[0.24,-0.16],[0.2,-0.16]].map(([r,y])=>new THREE.Vector2(r,y));
   const bell=mesh(new THREE.LatheGeometry(bellPts,28),M.brass,sx*0.29,0.36,0,APP); // lonceng kuningan bentuk asli
   const lip=mesh(new THREE.TorusGeometry(0.235,0.022,10,30),M.brassDark,sx*0.29,0.215,0,APP);lip.rotation.x=Math.PI/2;
   sph(0.05,M.brassDark,sx*0.29,0.17,0,APP); // clapper
   cyl(0.03,0.045,0.09,M.brassDark,sx*0.29,0.59,0,APP,12);
   cyl(0.016,0.016,0.34,M.steel,sx*0.29,0.62,0,APP,8);               // batang tipis
   const pile=cyl(0.165,0.175,0.78,M.sulfur,sx*0.29,1.16,0,APP,22);  // silinder dry-pile krem
   cyl(0.185,0.175,0.06,M.brassDark,sx*0.29,1.58,0,APP,22);
   cyl(0.175,0.185,0.06,M.brassDark,sx*0.29,0.74,0,APP,22);
   for(let i=0;i<5;i++){const drip=cyl(0.02,0.028,0.16+rnd()*0.2,M.cream,sx*0.29+(rnd()-0.5)*0.24,1.32-rnd()*0.4,0.15,APP,8)} // lelehan sulfur
   sph(0.045,M.brass,sx*0.29,1.66,0,APP);
 }
 const arch=mesh(new THREE.TorusGeometry(0.29,0.018,10,28,Math.PI),M.brass,0,1.66,0,APP); // lengkung kawat kuningan
 ballMesh=sph(0.062,M.steel,0,0.36,0.1,APP);                          // bola 4mm diperbesar agar terbaca
 speckMesh=sph(0.018,new THREE.MeshBasicMaterial({color:'#ffe14d'}),0,0.46,0.16,APP);
 const wire=cyl(0.006,0.006,0.62,M.dark,0,0.72,0.1,APP,6);            // benang gantung bola
 // tanda + / - melayang (shot charges)
 const signTex=s=>canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='104px Anton, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#000';g.strokeText(s,64,68);g.fillStyle='#ffe14d';g.fillText(s,64,68)});
 plusSign=mesh(new THREE.PlaneGeometry(0.3,0.3),new THREE.MeshBasicMaterial({map:signTex('+'),transparent:true,side:THREE.DoubleSide}),-0.29,0.78,0.34,APP);
 minusSign=mesh(new THREE.PlaneGeometry(0.3,0.3),new THREE.MeshBasicMaterial({map:signTex('−'),transparent:true,side:THREE.DoubleSide}),0.29,0.78,0.34,APP);
 plusSign.castShadow=minusSign.castShadow=false;plusSign.visible=minusSign.visible=false;
 // cutaway dugaan foil+paper (shot 19)
 cutGroup=new THREE.Group();cutGroup.position.set(0.29,1.16,0.02);APP.add(cutGroup);cutGroup.visible=false;
 for(let i=0;i<11;i++){cyl(0.15,0.15,0.028,i%2?M.paper:mat('#c8ccd2',0.35,0.8),0,-0.34+i*0.068,0,cutGroup,20)}
 // kubah kaca bell-jar + loop
 const domeGeo=new THREE.CylinderGeometry(0.62,0.66,1.62,30,1,true);
 domeMesh=mesh(domeGeo,glassMat,0,0.95,0,APP);domeMesh.castShadow=false;
 const cap=mesh(new THREE.SphereGeometry(0.62,30,16,0,Math.PI*2,0,Math.PI/2),glassMat,0,1.76,0,APP);cap.castShadow=false;cap.scale.y=0.72;
 const loop=mesh(new THREE.TorusGeometry(0.13,0.028,10,24),glassMat,0,2.32,0,APP);loop.castShadow=false;
 const rim=mesh(new THREE.TorusGeometry(0.66,0.025,10,36),M.brassDark,0,0.15,0,APP);rim.rotation.x=Math.PI/2;
 // label 1840
 const lab=board('SET UP IN 1840',0,-0.06,0.8,0,0.3,APP,'');lab.rotation.x=-0.18;
}
// pedestal meja vitrin
{box(1.7,0.1,1.3,M.darkWood,0.62,0.93,-1.95);for(const dx of[-0.72,0.72])for(const dz of[-0.52,0.52])box(0.12,0.9,0.12,M.darkWood,0.62+dx,0.45,-1.95+dz);
 box(1.5,0.08,1.1,M.midWood,0.62,0.18,-1.95);
 const vitFrame=box(1.74,0.07,1.34,M.brassDark,0.62,3.02,-1.95);}

// screwdriver Student
const screw=new THREE.Group();scene.add(screw);
{const hd=cyl(0.052,0.06,0.34,M.red,0,0,0,screw,14);hd.rotation.z=Math.PI/2;
 for(let i=0;i<3;i++){const gr=mesh(new THREE.TorusGeometry(0.058,0.008,8,18),M.dark,-0.1+i*0.1,0,0,screw);gr.rotation.y=Math.PI/2}
 cyl(0.045,0.045,0.05,M.brassDark,0.19,0,0,screw,12).rotation.z=Math.PI/2;
 const shaft=cyl(0.019,0.019,0.46,M.steel,0.44,0,0,screw,10);shaft.rotation.z=Math.PI/2;
 box(0.1,0.045,0.014,M.steel,0.71,0,0,screw);screw.visible=false}

// ---------- SET A/D: koridor lab Clarendon ----------
const lab=new THREE.Group();scene.add(lab);
{
 const floor=box(22,0.1,16,M.wood,0,-0.05,-2,lab);floor.castShadow=false;
 const rug=box(7.5,0.04,4.6,M.rug,0,0.02,0.4,lab);rug.castShadow=false;
 box(22,7,0.4,M.wall,0,3.5,-6.4,lab);                                  // dinding belakang
 box(0.4,7,16,M.wall,-8.6,3.5,-2,lab);box(0.4,7,16,M.wall,8.6,3.5,-2,lab);
 box(22,0.4,16,mat('#5c4632',0.95),0,6.6,-2,lab);
 for(let i=0;i<6;i++)box(22,0.28,0.34,M.darkWood,0,6.35,-6+i*2.2,lab); // balok langit-langit
 // panel kayu bawah dinding
 box(22,1.5,0.16,M.darkWood,0,0.75,-6.15,lab);
 for(let i=0;i<9;i++)box(0.14,1.5,0.2,M.midWood,-8+i*2,0.75,-6.12,lab);
 // jendela lengkung bercahaya hangat
 for(const wx of[-5.6,-2.9,2.9,5.6]){
   const win=box(1.7,3.4,0.1,M.glow,wx,3.6,-6.16,lab);win.castShadow=false;
   const archTop=cyl(0.85,0.85,0.1,M.glow,wx,5.3,-6.16,lab,24);archTop.rotation.x=Math.PI/2;archTop.castShadow=false;
   box(1.9,0.16,0.18,M.darkWood,wx,1.86,-6.1,lab);box(0.12,3.4,0.14,M.darkWood,wx,3.6,-6.08,lab);
   box(1.7,0.12,0.14,M.darkWood,wx,3.6,-6.08,lab);box(0.14,3.6,0.16,M.darkWood,wx-0.9,3.6,-6.1,lab);box(0.14,3.6,0.16,M.darkWood,wx+0.9,3.6,-6.1,lab);
 }
 // kolom
 for(const cx of[-7.4,7.4]){cyl(0.34,0.4,6.4,M.midWood,cx,3.2,-4.6,lab,16);box(1.0,0.4,1.0,M.darkWood,cx,0.2,-4.6,lab);box(1.0,0.35,1.0,M.darkWood,cx,6.25,-4.6,lab)}
 // lampu gantung hangat
 for(const lx of[-4,0,4]){cyl(0.02,0.02,1.1,M.dark,lx,5.9,-2.4,lab,8);
   const shade=cyl(0.12,0.42,0.4,M.brassDark,lx,5.25,-2.4,lab,20);
   const bulb=sph(0.17,M.glow,lx,5.05,-2.4,lab);bulb.castShadow=false}
 // lemari vitrin instrumen kiri-kanan
 for(const sx of[-1,1]){
   box(2.6,3.6,0.8,M.darkWood,sx*6.4,1.8,-5.7,lab);
   const gl=box(2.3,3.1,0.06,glassMat,sx*6.4,1.95,-5.26,lab);gl.castShadow=false;
   for(let sh=0;sh<3;sh++){box(2.3,0.07,0.6,M.midWood,sx*6.4,0.85+sh*1.05,-5.65,lab);
     for(let b=0;b<4;b++)bottle(sx*6.4-0.8+b*0.52,0.9+sh*1.05,-5.65,['#2fb3a6','#e5483a','#f2cf2c','#3f8de0'][(b+sh)%4],lab,0.85)}
 }
 // rak buku + meja samping
 box(3.2,2.6,0.5,M.darkWood,-6.2,1.3,-1.2,lab).rotation.y=0.0;
 for(let sh=0;sh<3;sh++){box(3.0,0.07,0.44,M.midWood,-6.2,0.45+sh*0.8,-1.05,lab);bookRow(lab,-6.2,0.5+sh*0.8,-1.02,16)}
 box(2.4,0.1,1.1,M.midWood,5.6,0.92,-0.6,lab);
 for(const dx of[-1.05,1.05])for(const dz of[-0.42,0.42])box(0.1,0.9,0.1,M.darkWood,5.6+dx,0.45,-0.6+dz);
 bottle(5.0,0.97,-0.7,'#2fb3a6',lab,1.0);bottle(5.45,0.97,-0.45,'#e5483a',lab,0.85);
 bookRow(lab,6.25,0.97,-0.65,6);
 const globe=sph(0.34,mat('#7da3bc',0.6),-4.9,1.25,-0.4,lab);cyl(0.05,0.16,0.5,M.darkWood,-4.9,0.75,-0.4,lab,12);
 // papan tahun koridor (setup D kalender)
 board('SINCE 1840',-3.6,3.1,-5.9,0.08,0.95,lab,'STILL RINGING');
 board('10 BILLION',3.6,3.1,-5.9,-0.08,0.95,lab,'RINGS');
 board('DO NOT OPEN',-3.4,1.9,-3.4,0.35,0.8,lab,'KEEPER SAYS NO');
 // kalender tahun berbaris di dinding kanan
 const years=['1840','1900','1950','2000','TODAY'];
 years.forEach((y,i)=>{const p=box(0.72,0.9,0.05,M.paper,8.32,3.9-i*0.0,-4.6+i*1.15,lab);p.rotation.y=-Math.PI/2;
   const t=board(y,8.28,3.9,-4.6+i*1.15,-Math.PI/2,0.34,lab,'')});
 // tanaman pot + kursi
 for(const px of[-7.6,7.6]){cyl(0.34,0.26,0.55,mat('#a5522e',0.9),px,0.28,1.6,lab,16);
   for(let i=0;i<6;i++){const leaf=sph(0.34,mat(i%2?'#4a7a38':'#5d9044',0.95),px+(rnd()-0.5)*0.55,0.95+rnd()*0.5,1.6+(rnd()-0.5)*0.55,lab);leaf.scale.y=0.75}}
 for(const chx of[-5.4,5.9]){box(0.62,0.08,0.58,M.midWood,chx,0.55,0.9,lab);box(0.62,0.85,0.08,M.midWood,chx,1.05,1.16,lab);
   for(const dx of[-0.25,0.25])for(const dz of[-0.22,0.22])box(0.07,0.55,0.07,M.darkWood,chx+dx,0.27,0.9+dz)}
}
// kabut kelembapan (shot 16)
const fogPuffs=[];
for(let i=0;i<10;i++){const fm=new THREE.MeshStandardMaterial({color:'#d8e4ea',roughness:1,transparent:true,opacity:0});
 const p=sph(0.09+rnd()*0.09,fm,0.62+(rnd()-0.5)*1.5,1.6+rnd()*1.1,-1.95+(rnd()-0.5)*1.0,scene);p.castShadow=false;p.userData.x0=p.position.x;fogPuffs.push(p)}

// ---------- SET C: meja Walker 1840 (x=-30) ----------
const deskRoom=new THREE.Group();deskRoom.position.x=-30;scene.add(deskRoom);
{
 const floor=box(18,0.1,14,M.wood,0,-0.05,-2,deskRoom);floor.castShadow=false;
 box(18,6.5,0.4,M.wall,0,3.25,-6,deskRoom);box(18,1.5,0.16,M.darkWood,0,0.75,-5.75,deskRoom);
 for(const wx of[-3.4,3.4]){const win=box(1.9,3.6,0.1,M.glow,wx,3.7,-5.76,deskRoom);win.castShadow=false;
   box(0.12,3.6,0.14,M.darkWood,wx,3.7,-5.68,deskRoom);box(1.9,0.12,0.14,M.darkWood,wx,3.7,-5.68,deskRoom)}
 board('1840',0,4.3,-5.6,0,1.05,deskRoom,'OXFORD, ENGLAND');
 box(3.6,0.12,1.5,M.darkWood,0,0.95,-2.6,deskRoom);
 for(const dx of[-1.6,1.6])for(const dz of[-0.6,0.6])box(0.12,0.95,0.12,M.darkWood,dx,0.47,-2.6+dz);
 bookRow(deskRoom,-1.15,1.01,-2.75,7);bottle(1.35,1.01,-2.8,'#2fb3a6',deskRoom,0.9);bottle(1.7,1.01,-2.45,'#f2cf2c',deskRoom,0.8);
 const paper1=box(0.8,0.02,1.05,M.paper,0.15,1.02,-2.35,deskRoom);paper1.rotation.y=0.25;
 cyl(0.02,0.02,1.0,M.dark,0,5.6,-2.4,deskRoom,8);cyl(0.12,0.42,0.4,M.brassDark,0,5.0,-2.4,deskRoom,20);
 const bulb=sph(0.17,M.glow,0,4.8,-2.4,deskRoom);bulb.castShadow=false;
 for(let sh=0;sh<3;sh++){box(3.4,0.07,0.44,M.midWood,-5.6,0.6+sh*0.85,-5.55,deskRoom);bookRow(deskRoom,-5.6,0.65+sh*0.85,-5.5,18)}
 const rug2=box(6.5,0.04,4.2,M.rug,0,0.02,0.2,deskRoom);rug2.castShadow=false;
}
// apparatus kedua di meja Walker (klon visual sederhana)
const appLight=new THREE.PointLight('#ffca7a',14,9,1.6);appLight.position.set(0.4,2.4,0.6);scene.add(appLight);
const APP2=APP.clone(true);APP2.position.set(-30.35,1.01,-2.7);APP2.scale.setScalar(0.82);scene.add(APP2);

// ---------- camera + shots (22, satu per baris) ----------
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null,EXP=1.56,ballAmp=1,showSigns=false,showCut=false,fogAmt=0;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}

// ---- PERBAIKAN 13 Des 2026: framing kaki + kamera persis skill (director layer) ----
// look(): target diturunkan + kamera mundur supaya dua kaki+sepatu masuk frame (bukan di tepi bawah).
const __lookOrig = look;
look = function(p, tg, fov=45, roll=0){
  const d0 = p.distanceTo(tg), ecu = d0 < 2.9 && tg.y > 1.12;
  const tg2 = tg.clone(); tg2.y -= ecu ? 0.04 : 0.27;
  const p2 = tg2.clone().add(p.clone().sub(tg).multiplyScalar(ecu ? 1.06 : 1.15));
  if(!ecu) p2.y -= 0.1;
  __lookOrig(p2, tg2, fov, roll);
};
// bayangan kontak blob di bawah tiap karakter (selalu terlihat menapak)
const blobMat = new THREE.MeshBasicMaterial({color:'#1a120c', transparent:true, opacity:0.32, depthWrite:false});
const blobs = ALL.map(()=>{ const b = new THREE.Mesh(new THREE.CircleGeometry(0.46,24), blobMat);
  b.rotation.x = -Math.PI/2; b.position.y = 0.055; b.renderOrder = 2; scene.add(b); return b; });
function updateBlobs(){ ALL.forEach((c,i)=>{ blobs[i].visible = c.root.visible;
  blobs[i].position.x = c.root.position.x + 0.07; blobs[i].position.z = c.root.position.z + 0.05; }); }
// director: establish crane-down 24-28mm -> hero low-angle 38mm push-in DOF -> OTS insert ->
// ECU snap-zoom aksi -> whip-pan 0,28dtk+roll antar reaksi -> dolly-zoom Dutch 'oh no'. Shot 2-3,5dtk.
const CRANE=[3, 11], SNAP=[5, 6, 9], WHIP=[1, 2, 16], DOLLY=12;
function director(t, li){
  const u = prog(t, li), eu = eio(u);
  const dir = camera.position.clone().sub(focus);
  post.bokeh.enabled = false;
  const setCam = (pos, fov, roll=0)=>{ camera.position.copy(pos); camera.up.set(0,1,0);
    camera.lookAt(focus); if(roll) camera.rotateZ(roll); camera.fov = fov;
    camera.aspect = WW/HH; camera.updateProjectionMatrix(); };
  const dof = (pos, ap)=>{ post.bokeh.enabled = true;
    post.bokeh.uniforms.focus.value = pos.distanceTo(focus);
    post.bokeh.uniforms.aperture.value = ap; };
  if(CRANE.includes(li)){ // establish: crane-down sudut tinggi, 24-28mm (fov vert 52->46)
    const pos = camera.position.clone(); pos.y += (1-eu)*1.3; pos.x += (1-eu)*0.55;
    setCam(pos, lerp(52, 46, eu));
  } else if(li===0 || li===20){ // hero: low-angle 38mm push-in pelan + DOF dangkal
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.08, 0.93, eu)));
    pos.y = lerp(pos.y, 0.95, 0.62); setCam(pos, 40); dof(pos, 0.0016);
  } else if(SNAP.includes(li)){ // ECU snap-zoom pada aksi (expo-out, lalu creep)
    const snap = u<0.16 ? lerp(1.24, 0.84, 1-Math.pow(1-u/0.16,3))
                        : 0.84 + 0.05*eio((u-0.16)/0.84);
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.04, 0.95, eu)));
    setCam(pos, camera.fov*snap); dof(pos, 0.0013);
  } else if(WHIP.includes(li)){ // whip-pan antar reaksi: hold, whip 0,28dtk + roll, hold
    const dur = (li<21 ? L(li+1) : DUR) - L(li);
    const w0 = 0.46, w1 = w0 + 0.28/Math.max(dur, 0.5);
    const w = clamp((u-w0)/(w1-w0)), we = w*w*(3-2*w);
    setCam(camera.position.clone(), camera.fov, Math.sin(Math.PI*we)*0.045);
    camera.rotateY(-0.115*(1-we));
  } else if(li===DOLLY){ // dolly-zoom (vertigo) + dutch tilt momen 'oh no'
    const pos = focus.clone().add(dir.multiplyScalar(lerp(0.9, 1.24, eu)));
    setCam(pos, lerp(54, 37, eu), lerp(0, 0.065, eu));
  } else if(li===10 || li===11){ // OTS insert: push pelan + DOF
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.04, 0.96, eu)));
    setCam(pos, camera.fov); dof(pos, 0.0011);
  }
  updateBlobs();
}
function hideAll(){ALL.forEach(c=>c.root.visible=false);if(typeof screw!=='undefined')screw.visible=false;bangAt=null;cardAt=null;EXP=1.56;ballAmp=1;showSigns=false;showCut=false;fogAmt=0;screw.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(keeper,x1,z1,ry1);place(student,x2,z2,ry2)}
const APPP=V(0.62,1.7,-1.95);
function aimScrew(hp,roll=0){screw.visible=true;screw.position.copy(hp);
 const d=APPP.clone().sub(hp).normalize();screw.quaternion.setFromUnitVectors(V(1,0,0),d);
 if(roll)screw.rotateX(roll);}
// 1 HOOK
shot(0,t=>{hideAll();duo(-0.32,-0.3,1.85,-0.55,0.35,-0.55);idle(keeper,t);idle(student,t);pointAt(keeper,APPP);face(keeper,'grin');face(student,'calm');
 crowd.slice(0,3).forEach((c,i)=>{place(c,-2.7+i*0.3,-3.2-i*0.7,0.4);idle(c,t);face(c,'calm')});
 camMove(t,0,V(0.15,1.35,3.9),V(0.0,1.42,3.35),V(0.05,1.45,-1.2),V(0.05,1.48,-1.25),47);shadowR=11;cardAt=['SINCE 1840',295,128,'#ffe36b']});
// 2 Student obeng
shot(1,t=>{hideAll();duo(-0.85,-1.15,1.05,-0.15,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'smug');face(keeper,'calm');
 const hp=V(0.55,1.45,-0.35);arm(student,'Left',hp);aimScrew(hp);
 camMove(t,1,V(1.6,1.6,3.6),V(1.35,1.55,3.1),V(0.45,1.4,-0.9),V(0.42,1.4,-0.95),45);shadowR=10;bangAt=headC(student).add(V(0.3,0.5,0))});
// 3 Keeper tahan obeng (twist+because)
shot(2,t=>{hideAll();duo(-0.6,-0.1,1.0,-0.3,0.35,-0.55);idle(keeper,t);idle(student,t);face(keeper,'shout');face(student,'wide');
 const hp=V(0.68,1.38,-0.65);arm(student,'Left',hp);arm(keeper,'Right',hp.clone().add(V(-0.18,0.06,0.06)));
 aimScrew(hp,0.4);
 camMove(t,2,V(-2.1,1.6,3.6),V(-1.75,1.55,3.05),V(0.3,1.45,-1.1),V(0.32,1.45,-1.15),45,0.02);shadowR=10;cardAt=['DO NOT OPEN!',310,105,'#ff7a5c']});
// 4 Walker 1840 meja
shot(3,t=>{hideAll();EXP=1.58;place(keeper,-29.45,-1.15,0.4);idle(keeper,t);face(keeper,'grin');pointAt(keeper,V(-30.35,1.9,-2.7));
 crowd.slice(0,2).forEach((c,i)=>{place(c,-31.9+i*0.4,-1.5-i*0.6,0.7);idle(c,t);face(c,'calm')});
 camMove(t,3,V(-29.7,2.6,3.4),V(-29.85,2.15,2.4),V(-30.1,1.5,-2.2),V(-30.15,1.55,-2.3),48);shadowR=12;cardAt=['1840',300,140,'#ffe36b']});
// 5 ECU dua lonceng
shot(4,t=>{hideAll();EXP=1.28;place(student,1.95,-0.35,-0.55);idle(student,t);face(student,'wide');pointAt(student,V(0.62,1.3,-1.95),'Left');
 place(keeper,-0.75,-0.5,0.4);idle(keeper,t);face(keeper,'calm');
 camMove(t,4,V(1.9,1.7,1.5),V(1.65,1.62,1.0),V(0.62,1.32,-1.95),V(0.62,1.3,-1.95),43);shadowR=8;bangAt=headC(student).add(V(0.3,0.5,0))});
// 6 ECU bola 4mm
shot(5,t=>{hideAll();EXP=1.28;place(keeper,-0.7,-0.45,0.4);idle(keeper,t);face(keeper,'grin');pointAt(keeper,V(0.62,1.3,-1.9));
 camMove(t,5,V(0.62,1.55,1.15),V(0.62,1.48,0.65),V(0.62,1.32,-1.95),V(0.62,1.3,-1.95),41);shadowR=8;cardAt=['4 MM • 2x / SEC',320,92,'#ffe36b']});
// 7 tilt lonceng->dry pile
shot(6,t=>{hideAll();EXP=0.97;place(keeper,-0.85,-0.7,0.4);idle(keeper,t);face(keeper,'calm');
 camMove(t,6,V(2.0,1.4,1.3),V(1.85,2.05,1.1),V(0.62,1.35,-1.95),V(0.62,2.0,-1.95),44);shadowR=9});
// 8 Student candle batteries
shot(7,t=>{hideAll();duo(-0.75,-0.55,1.7,-0.45,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'smug');face(keeper,'calm');pointAt(student,V(0.62,2.05,-1.95),'Left');
 camMove(t,7,V(0.2,1.6,4.1),V(0.1,1.55,3.55),V(0.35,1.55,-1.3),V(0.35,1.57,-1.35),46);shadowR=11;bangAt=headC(student).add(V(0.3,0.5,0))});
// 9 charges attract/repel
shot(8,t=>{hideAll();EXP=1.28;showSigns=true;place(keeper,-0.8,-0.5,0.4);idle(keeper,t);face(keeper,'grin');pointAt(keeper,V(0.62,1.35,-1.9));
 camMove(t,8,V(-0.7,1.7,1.1),V(0.0,1.62,0.8),V(0.62,1.42,-1.95),V(0.62,1.4,-1.95),43);shadowR=8});
// 10 speck of charge
shot(9,t=>{hideAll();EXP=1.28;place(student,1.9,-0.5,-0.55);idle(student,t);face(student,'wide');
 camMove(t,9,V(0.62,1.6,1.0),V(0.62,1.52,0.55),V(0.62,1.38,-1.95),V(0.62,1.36,-1.95),41);shadowR=8;cardAt=['ONE SPECK',320,105,'#ffe36b']});
// 11 drain almost nothing
shot(10,t=>{hideAll();duo(-0.7,-0.5,1.65,-0.4,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'wide');face(keeper,'calm');
 camMove(t,10,V(2.5,1.65,3.6),V(2.2,1.6,3.1),V(0.3,1.5,-1.2),V(0.3,1.5,-1.25),45);shadowR=10;bangAt=headC(student).add(V(0.3,0.5,0))});
// 12 ten billion pull-back kalender
shot(11,t=>{hideAll();EXP=1.54;duo(-0.65,-0.2,1.6,-0.35,0.35,-0.55);idle(keeper,t);idle(student,t);face(keeper,'grin');face(student,'wide');pointAt(keeper,V(3.6,3.1,-5.9));
 crowd.forEach((c,i)=>{place(c,-3.6+i*1.25,-3.4-(i%2)*0.8,0.15);idle(c,t);face(c,i%2?'grin':'wide')});
 camMove(t,11,V(0.2,1.95,5.0),V(0.2,2.5,6.2),V(0.3,1.65,-1.8),V(0.3,1.72,-2.1),49);shadowR=14;cardAt=['10 BILLION RINGS',295,105,'#ffe36b']});
// 13 dua lapis kaca sunyi
shot(12,t=>{hideAll();EXP=1.28;place(student,1.75,-0.55,-0.55);idle(student,t);face(student,'calm');
 const hp=V(1.55,1.72,-0.95);arm(student,'Left',hp);
 place(keeper,-0.8,-0.6,0.4);idle(keeper,t);face(keeper,'calm');
 camMove(t,12,V(2.6,1.8,2.4),V(2.3,1.72,1.9),V(0.85,1.6,-1.7),V(0.82,1.58,-1.75),44);shadowR=9});
// 14 hear nothing
shot(13,t=>{hideAll();duo(-0.85,-0.75,1.05,-0.2,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'wide');face(keeper,'calm');
 const hp=Lw(student,0.42,1.78,0.1);arm(student,'Left',hp);
 camMove(t,13,V(2.3,1.6,3.3),V(2.0,1.55,2.8),V(0.35,1.48,-1.1),V(0.32,1.48,-1.15),44);shadowR=10;bangAt=headC(student).add(V(0.32,0.55,0));cardAt=['SILENCE?',320,110,'#bcd8f0']});
// 15 watch the ball
shot(14,t=>{hideAll();EXP=1.28;place(keeper,-0.65,-0.4,0.4);idle(keeper,t);face(keeper,'grin');pointAt(keeper,V(0.62,1.3,-1.9));
 place(student,1.85,-0.5,-0.55);idle(student,t);face(student,'wide');
 camMove(t,14,V(-1.1,1.6,1.9),V(-0.6,1.52,1.3),V(0.5,1.36,-1.9),V(0.58,1.34,-1.95),43);shadowR=9});
// 16 humidity pause-restart
shot(15,t=>{hideAll();EXP=1.28;fogAmt=Math.sin(Math.PI*prog(t,15));ballAmp=1-0.85*Math.sin(Math.PI*prog(t,15));
 duo(-0.75,-0.5,1.7,-0.45,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'wide');face(keeper,'calm');
 camMove(t,15,V(0.15,1.75,4.2),V(0.1,1.7,3.7),V(0.35,1.6,-1.35),V(0.35,1.6,-1.4),46);shadowR=11;cardAt=['HUMIDITY PAUSE',315,92,'#bcd8f0']});
// 17 perpetual motion?!
shot(16,t=>{hideAll();duo(-0.7,-0.55,1.15,-0.3,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'shout');face(keeper,'calm');wave(student,t);
 camMove(t,16,V(2.4,1.65,3.7),V(2.1,1.6,3.15),V(0.3,1.5,-1.2),V(0.3,1.5,-1.25),45,0.025);shadowR=10;bangAt=headC(student).add(V(0.32,0.55,0));cardAt=['PERPETUAL?!',315,110,'#ff7a5c']});
// 18 charge run out
shot(17,t=>{hideAll();EXP=1.28;ballAmp=lerp(1,0.45,eio(prog(t,17)));place(keeper,-0.7,-0.45,0.4);idle(keeper,t);face(keeper,'calm');pointAt(keeper,V(0.85,2.0,-1.95));
 place(student,1.85,-0.55,-0.55);idle(student,t);face(student,'wide');
 camMove(t,17,V(1.9,1.95,1.6),V(1.65,1.9,1.1),V(0.7,1.85,-1.95),V(0.72,1.82,-1.95),43);shadowR=9});
// 19 cutaway foil+paper probably
shot(18,t=>{hideAll();EXP=1.28;showCut=true;place(keeper,-0.85,-0.6,0.4);idle(keeper,t);face(keeper,'calm');
 camMove(t,18,V(1.95,2.15,1.35),V(1.7,2.08,0.9),V(0.8,2.0,-1.95),V(0.82,1.98,-1.95),43);shadowR=9;cardAt=['PROBABLY: FOIL + PAPER',330,78,'#ffe36b']});
// 20 obeng turun
shot(19,t=>{hideAll();duo(-0.65,-0.45,1.3,-0.35,0.35,-0.55);idle(keeper,t);idle(student,t);face(student,'calm');face(keeper,'calm');
 const u=eio(prog(t,19)),hp=V(lerp(0.8,1.05,u),lerp(1.35,0.9,u),-0.6);arm(student,'Left',hp);
 aimScrew(hp,lerp(0.2,1.1,u));
 camMove(t,19,V(-2.1,1.6,3.8),V(-1.75,1.55,3.25),V(0.3,1.48,-1.15),V(0.32,1.48,-1.2),45);shadowR=10});
// 21 hero callback
shot(20,t=>{hideAll();duo(-0.55,-0.3,1.7,-0.5,0.35,-0.55);idle(keeper,t);idle(student,t);face(keeper,'grin');face(student,'grin');pointAt(keeper,APPP);
 camMove(t,20,V(0.05,1.15,3.85),V(-0.05,1.28,3.3),V(0.1,1.5,-1.25),V(0.05,1.54,-1.3),47);shadowR=11;cardAt=['WHEN IT STOPS…',310,100,'#ffe36b']});
// 22 payoff CTA
shot(21,t=>{hideAll();EXP=1.54;duo(-0.65,0.15,1.55,-0.1,0.35,-0.55);idle(keeper,t);idle(student,t);face(keeper,'grin');face(student,'grin');wave(keeper,t);wave(student,t);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.3,-2.6-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0.2,1.95,5.4),V(0.2,2.55,6.8),V(0.3,1.6,-1.9),V(0.3,1.68,-2.2),49);shadowR=14;cardAt=['THE BELL NOBODY OPENS',300,84,'#ffe36b']});


// ---- PERBAIKAN 13 Des 2026 02:38 WIB: pembicara besar/jelas + kamera skill tanpa diam ----
// Urutan persis skill berulang tiap 6 shot: crane-down -> hero low push -> OTS insert ->
// ECU snap-zoom -> whip-pan 0,28dtk+roll -> dolly-zoom Dutch. Fase gerak selalu punya
// komponen linear (contPh) + creep sebelum/sesudah whip/snap: TIDAK ada plateau/hold statis.
// Dialog: medium-closeup pembicara (target badan pembicara, azimuth dikunci ke arah wajah
// maks ~49deg supaya wajah+lip-sync terbaca, tidak terpotong). Narator: komposisi asli
// dipertahankan (prop/reveal/CTA), hanya aksen tipe kamera + drift kontinu.
const CAMSEQ0238=['crane-down','hero-low-push','ots-insert','ecu-snap','whip-pan','dolly-dutch'];
const SPEAKER_OBJ0238={keeper,student};
const DISTK0238=0.97;
const contPh0238=u=>0.18*u+0.82*eio(u);
let __roll0238=0;
function lookRaw0238(p,tg,fov,roll){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();__roll0238=roll||0}
function director0238(t,li){
 const type=CAMSEQ0238[li%6],u=prog(t,li),ph=contPh0238(u);
 const dur=Math.max(0.5,(li<21?L(li+1):DUR)-L(li)),s=u*dur;
 const origPos=camera.position.clone(),origTg=focus.clone(),origFov=camera.fov;
 const spName=SPEAKER[li],sp=SPEAKER_OBJ0238[spName];
 if(sp&&!sp.root.visible){place(sp,origTg.x-0.65,origTg.z+1.15,0.25);idle(sp,t)}
 if(sp){
  sp.root.updateMatrixWorld(true);
  const root=sp.root.position.clone();
  const tg=V(lerp(root.x,origTg.x,0.07),lerp(0.88,0.97,ph),lerp(root.z,origTg.z,0.07));
  tg.x+=0.02*Math.sin(ph*Math.PI*2+li*1.3);
  const faceAz=sp.root.rotation.y;
  let rel=Math.atan2(origPos.x-root.x,origPos.z-root.z)-faceAz;
  rel=((rel+Math.PI*3)%(Math.PI*2))-Math.PI; rel=clamp(rel,-0.38,0.38);
  let az=faceAz+rel,dist=3.95,camY=1.36,fov=44,roll=0.012*Math.sin(ph*Math.PI);
  if(type==='crane-down'){az+=lerp(-0.22,0.08,ph);dist=lerp(3.95,3.72,ph);camY=lerp(2.28,1.44,ph);fov=lerp(46,43,ph)}
  else if(type==='hero-low-push'){az+=lerp(-0.13,0.07,ph);dist=lerp(4.28,4.02,ph);camY=lerp(0.72,1.00,ph);fov=lerp(42,38,ph)}
  else if(type==='ots-insert'){az+=(rel>=0?1:-1)*lerp(0.30,0.12,ph);dist=lerp(4.10,3.86,ph);camY=lerp(1.58,1.38,ph);fov=lerp(45,41,ph)}
  else if(type==='ecu-snap'){const sn=clamp(s/0.38),se=1-Math.pow(1-sn,3);az+=lerp(-0.15,0.05,ph);dist=lerp(4.35,3.85,se)-0.12*ph;camY=lerp(1.62,1.36,ph);fov=lerp(50,40,se)-1.4*ph}
  else if(type==='whip-pan'){const w0=Math.max(0.45,dur*0.34),w=clamp((s-w0)/0.28),we=w*w*(3-2*w);
   az+=lerp(-0.40,0.32,we)+0.08*ph;dist=lerp(4.06,3.84,ph);camY=lerp(1.52,1.34,ph);fov=lerp(46,42,ph);roll=Math.sin(we*Math.PI)*0.07+0.01*ph}
  else{dist=lerp(3.58,4.56,ph);fov=lerp(50,37,ph);camY=lerp(1.18,1.46,ph);az+=lerp(-0.09,0.13,ph);roll=lerp(0,0.075,ph)}
  dist*=DISTK0238;
  const pos=V(tg.x+Math.sin(az)*dist,camY,tg.z+Math.cos(az)*dist);
  lookRaw0238(pos,tg,fov,roll);
 }else{
  let pos=origPos.clone(),tg=origTg.clone(),fov=origFov,roll=0.011*Math.sin(ph*Math.PI);
  const dir=pos.clone().sub(tg),d=Math.max(0.1,dir.length());dir.normalize();
  if(type==='crane-down'){pos.y+=lerp(0.95,0,ph);pos.addScaledVector(dir,lerp(0.42,-0.22,ph));fov=lerp(Math.min(56,origFov+5),origFov,ph)}
  else if(type==='ecu-snap'){const sn=clamp(s/0.38),se=1-Math.pow(1-sn,3);
   pos=tg.clone().addScaledVector(dir,d*(lerp(1.14,0.99,se)-0.07*ph));pos.y+=0.08*ph;
   fov=lerp(origFov+6,Math.max(36,origFov-3),se)-1.4*ph}
  else if(type==='whip-pan'){const w0=Math.max(0.45,dur*0.34),w=clamp((s-w0)/0.28),we=w*w*(3-2*w);
   pos.x+=lerp(-0.55,0.55,we)+0.18*ph;pos.addScaledVector(dir,lerp(0.18,-0.22,ph));fov=origFov-2.5*ph;roll=Math.sin(we*Math.PI)*0.07+0.01*ph}
  else if(type==='dolly-dutch'){pos.addScaledVector(dir,lerp(-0.35,0.75,ph));fov=lerp(Math.min(54,origFov+4),37,ph);roll=lerp(0,0.075,ph)}
  else{pos.addScaledVector(dir,lerp(0.28,-0.30,ph));pos.y+=type==='hero-low-push'?lerp(-0.35,0,ph):lerp(0.22,0,ph);fov=origFov-2.5*ph}
  pos.x+=0.055*Math.sin(ph*Math.PI*2+li*1.7);pos.y+=0.035*ph;
  tg.x+=0.03*Math.sin(ph*Math.PI+li);tg.y+=0.02*ph;
  lookRaw0238(pos,tg,fov,roll);
 }
 if(sp)EXP=Math.min(1.74,EXP*1.10);else if(type==='ecu-snap')EXP*=0.78; // EXP0238 anti-flash: dialog terang, ECU speck tidak meledak
 if(post&&post.bokeh){const shallow=['hero-low-push','ots-insert','ecu-snap'].includes(type);
  post.bokeh.enabled=shallow;
  if(shallow){post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=0.0012}}
 // audit terukur: proyeksi badan/wajah pembicara + state kamera (dibaca probe, bukan render)
 let spAudit=null;
 if(sp){sp.root.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const head=headC(sp),hr=0.3*sp.root.scale.x;
  const right=V(camera.matrixWorld.elements[0],camera.matrixWorld.elements[1],camera.matrixWorld.elements[2]).normalize();
  const proj=p=>{const q=p.clone().project(camera);return[(q.x+1)/2,(1-q.y)/2,q.z]};
  const feet=proj(V(sp.root.position.x,sp.root.position.y,sp.root.position.z));
  const top=proj(V(head.x,head.y+hr*1.18,head.z));
  const hl=proj(head.clone().addScaledVector(right,-hr)),hrr=proj(head.clone().addScaledVector(right,hr));
  const ht=proj(V(head.x,head.y+hr,head.z)),hb=proj(V(head.x,head.y-hr,head.z));
  spAudit={visible:!!sp.root.visible,root:sp.root.position.toArray(),head:head.toArray(),headR:hr,
   bodyFrac:Math.min(feet[1],1)-Math.max(top[1],0),bodyFull:feet[1]-top[1],
   faceFrac:Math.abs(hrr[0]-hl[0]),
   headBox:{left:Math.min(hl[0],hrr[0]),right:Math.max(hl[0],hrr[0]),top:ht[1],bottom:hb[1]},
   feetY:feet[1],topY:top[1]}}
 window.__audit0238={t,li,type,speaker:spName,camera:camera.position.toArray(),
  target:focus.toArray(),fov:camera.fov,roll:__roll0238,sp:spAudit};
}
window.__camSeq0238=CAMSEQ0238;
window.__probe0238=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;
 SHOTS[i].fn(t);director0238(t,SHOTS[i].li);
 const li=lineAt(t),sp=SPEAKER_OBJ0238[SPEAKER[li]];
 if(sp&&sp.root.visible&&talking(li,t))face(sp,'talk');
 return window.__audit0238};


// ---------- overlay caption Anton ----------
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['mystery','battery','bells','eighteen','forty','open','inside','because','opening','kill','experiment','forever','oxford','walker','brass','tiny','four','millimetres','twice','second','dry-pile','candle-shaped','opposite','charges','attract','repel','speck','charge','drain','nothing','exactly','ten','billion','rings','glass','silently','hear','watch','never','stops','humidity','pauses','restarts','perpetual','motion','free','energy','finally','run','out','probably','foil','paper','sulfur','secret','stops','answer','unlocked','subscribe']);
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
 S.fn(t);director0238(t,S.li);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='keeper'&&keeper.root.visible)face(keeper,'talk');if(sp==='student'&&student.root.visible)face(student,'talk')}
 ALL.forEach(c=>SR.updateLimbs(c)); /*PERBAIKAN 13Des: noodle tube karakter tersembunyi harus ikut hilang*/
 // bola berayun 2Hz antar lonceng + speck charge ikut
 const bx=Math.sin(t*Math.PI*4)*0.23*ballAmp;
 ballMesh.position.x=bx;ballMesh.position.y=0.36-Math.abs(Math.cos(t*Math.PI*4))*0.015*ballAmp;
 speckMesh.position.x=bx;speckMesh.visible=ballAmp>0.2;
 plusSign.visible=minusSign.visible=showSigns;
 cutGroup.visible=showCut;
 fogPuffs.forEach((p,j)=>{p.material.opacity=0.13*fogAmt;p.position.x=p.userData.x0+Math.sin(t*0.7+j)*0.05});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 renderer.toneMappingExposure=EXP;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
