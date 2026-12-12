// Video 164 Nek Chand — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Nek vs doubter Rao).
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);const c=x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;return 0.84*c+0.16*x}; // anti-plateau 13Des02:38: turunan min 0.16, kamera tidak diam sedikit pun
const lerp=(a,b,k)=>a+(b-a)*k, V=(x,y,z)=>new THREE.Vector3(x,y,z), vl=(a,b,k)=>a.clone().lerp(b,k);
{ const f=new FontFace('Anton','url(./film/Anton.ttf)'); await f.load(); document.fonts.add(f); }
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'), LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06); if(i<0)i=FL.length-1; FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start, DUR=FL[FL.length-1].end+0.25;
const SPEAKER=['nek','rao','nek','narr','rao','nek','narr','rao','nek','narr','rao','nek','narr','rao','nek','narr','rao','nek','narr','rao','nek','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};

// renderer / grade gaya baru: exposure .42 sat 1.2 con 1.22 warm .07 vig .55, sun #ffd29a, cool hemi
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#87b5d9');
scene.fog=new THREE.Fog('#a8c4d8',26,95);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#bcd2f0','#7d8a5c',0.95);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.6);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.88;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.55;U.uTeal.value=0.05;
post.bloomPass.threshold=0.95;post.bloomPass.strength=0.25;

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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.22,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#4a3049',shoeCol:'#3a2b26',flatCloth:true,noodle:true,mitten:true};
const nek=SR.build({...base,jacket:'#ee7a10',jacket2:'#b85a08',style:'tunic',details:['buttons','belt'],btn:'#6a3208',beltCol:'#3a2416',pattern:['plaid','#c95f06'],hat:'cap',hatCol:'#e43a2a'});
const rao=SR.build({...base,jacket:'#f6efe0',jacket2:'#8a5634',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#1d3c8f',beltCol:'#3a2416',pattern:['vest','#5e3a22'],hat:'boonie',hatCol:'#6b7a4a'});
const CROWDDEF=[['#2fb3a6','#1f8379',['buttons']],['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['stripes','#ffffff'],['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[nek,rao,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.88);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
const UP=V(0,1,0), Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
const yawTo=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());

// ---------- materials / textures ----------
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const MOSAIC_COLS=['#f4efe2','#e8dfca','#ffffff','#d9c9a8','#c95f06','#2fb3a6','#e5483a','#f2cf2c','#3f8de0','#6cc04a'];
function mosaicDraw(palette){return(g,w,h)=>{g.fillStyle='#4a3a2c';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=palette[Math.floor(rnd()*palette.length)];const x=rnd()*w,y=rnd()*h,s=8+rnd()*22;g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+rnd()*6-3);g.lineTo(x+s*0.7,y+s*0.8);g.lineTo(x+rnd()*6,y+s);g.closePath();g.fill();}}}
const texShard=canvasTex(512,512,mosaicDraw(['#f4efe2','#e8dfca','#ffffff','#d9c9a8','#cfc0a0']),3,2);
const texBangle=canvasTex(512,512,mosaicDraw(MOSAIC_COLS),2,2);
const texStone=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a5a3c';g.fillRect(0,0,w,h);for(let i=0;i<140;i++){g.fillStyle=['#9a6a44','#7a4c30','#a87a52','#6e4230'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*55,12+rnd()*30,rnd()*3,0,7);g.fill();}g.strokeStyle='rgba(60,35,20,.5)';for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}},4,2);
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7d8a52';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#6d7d44','#8d9a5e','#5d6d3c','#9aa86a'][i%4];g.fillRect(rnd()*w,rnd()*h,3,7+rnd()*9);}},14,14);
const texRoad=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#4c4a48';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#5a5855','#403e3c','#66635f'][i%3];g.fillRect(rnd()*w,rnd()*h,4,4);}g.fillStyle='#f2e6c8';for(let y=10;y<h;y+=90)g.fillRect(w/2-5,y,10,48);},1,6);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={shard:mat('#ffffff',0.8,0,texShard),bangle:mat('#ffffff',0.65,0,texBangle),stone:mat('#ffffff',0.95,0,texStone),
 ground:mat('#ffffff',1,0,texGround),road:mat('#ffffff',0.95,0,texRoad),trunk:mat('#5d4028',1),
 leaf:mat('#5d9044',0.95),leaf2:mat('#74a856',0.95),leaf3:mat('#4a7a38',0.95),rock:mat('#8a7a68',1),
 concrete:mat('#b8a894',0.95),dark:mat('#3a2e26',0.9),white:mat('#f6f1e4',0.7),metal:mat('#7a8288',0.45,0.7)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,14),material,x,y,z,parent);

// sky dome gradient + sun glow
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d94c4');gr.addColorStop(0.55,'#a8cbe4');gr.addColorStop(1,'#f2d9ae');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);}
// clouds
for(let i=0;i<14;i++){const g=new THREE.Group();const cm=mat('#ffffff',1);cm.transparent=true;cm.opacity=0.88;
 for(let j=0;j<4;j++){const s=sph(1.4+rnd()*1.6,cm,j*1.7-2.4,rnd()*0.5,rnd()*0.8,g);s.scale.y=0.45;s.castShadow=false}
 g.position.set(-70+rnd()*140,24+rnd()*14,-60+rnd()*70);scene.add(g)}

function tree(x,z,s=1,parent=scene){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 const tr=cyl(0.13*s,0.2*s,2.2*s,M.trunk,0,1.1*s,0,g);tr.rotation.z=(rnd()-0.5)*0.12;
 const cols=[M.leaf,M.leaf2,M.leaf3];
 for(let i=0;i<5;i++){const c=sph((1.05-i*0.13)*s,cols[i%3],(rnd()-0.5)*1.1*s,(2.5+i*0.55)*s,(rnd()-0.5)*1.1*s,g);c.scale.y=0.82}
 return g}
function grassPatch(cx,cz,n,spread,parent=scene){const geo=new THREE.ConeGeometry(0.045,0.34,5);const im=new THREE.InstancedMesh(geo,M.leaf2,n);const d=new THREE.Object3D();
 for(let i=0;i<n;i++){d.position.set(cx+(rnd()-0.5)*spread,0.15,cz+(rnd()-0.5)*spread);d.rotation.set((rnd()-0.5)*0.5,rnd()*3,(rnd()-0.5)*0.5);const s=0.7+rnd()*1.1;d.scale.set(s,s,s);d.updateMatrix();im.setMatrixAt(i,d.matrix)}
 im.receiveShadow=true;parent.add(im);return im}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=92;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>30){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='44px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const p=mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.trunk,0,0,-0.05,g);cyl(0.05,0.06,1.5*scale,M.trunk,-0.8*scale,-1.02*scale,-0.05,g);cyl(0.05,0.06,1.5*scale,M.trunk,0.8*scale,-1.02*scale,-0.05,g);return g}

// statue mosaic (dancer/musician/animal) mengikuti ref: badan pear mosaik, kepala, lengan
function statue(x,z,ry=0,s=1,kind=0,parent=scene){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const bodyMat=kind%3===0?M.shard:M.bangle;
 cyl(0.42,0.52,0.22,M.stone,0,0.11,0,g,18); // pedestal batu
 if(kind===4){ // peacock mosaik gelang
   const tail=mesh(new THREE.CircleGeometry(0.85,28),new THREE.MeshStandardMaterial({map:texBangle,roughness:0.7,side:THREE.DoubleSide}),0,1.25,-0.32,g);tail.scale.set(1,1.25,1);
   const trim=mesh(new THREE.TorusGeometry(0.85,0.045,10,36),M.bangle,0,1.25,-0.3,g);trim.scale.set(1,1.25,1);
   for(let i=0;i<9;i++){const a=(i/8-0.5)*2.2,ex=Math.sin(a)*0.62,ey=1.25+Math.cos(a)*0.78;
     const eye=sph(0.11,mat('#1d6d8f',0.45),ex,ey,-0.26,g);eye.scale.set(0.8,1.15,0.4);
     const core=sph(0.055,mat('#e8a33a',0.4),ex,ey,-0.21,g);core.scale.set(0.8,1.1,0.4)}
   const b=sph(0.34,bodyMat,0,0.85,0,g);b.scale.set(0.85,0.8,1.5);
   const neck=cyl(0.09,0.13,0.75,bodyMat,0,1.35,0.42,g);neck.rotation.x=-0.25;
   sph(0.17,bodyMat,0,1.78,0.55,g);const beak=mesh(new THREE.ConeGeometry(0.06,0.24,8),mat('#e8a33a',0.6),0,1.76,0.78,g);beak.rotation.x=Math.PI/2;
   for(let i=-1;i<=1;i++){cyl(0.015,0.015,0.3,M.metal,i*0.08,2.02,0.5,g,6);sph(0.045,mat('#2fb3a6',0.5),i*0.1,2.2,0.5,g)}
   cyl(0.05,0.05,0.55,M.dark,-0.14,0.45,0,g,8);cyl(0.05,0.05,0.55,M.dark,0.14,0.45,0,g,8);return g}
 const skirt=cyl(0.24,0.5,0.85,bodyMat,0,0.65,0,g,18);
 const torso=sph(0.34,bodyMat,0,1.28,0,g);torso.scale.set(0.95,1.15,0.8);
 sph(0.24,kind%2?M.bangle:M.shard,0,1.92,0,g);
 cyl(0.16,0.2,0.16,bodyMat,0,2.16,0,g,12); // mahkota mosaik
 const armL=cyl(0.095,0.08,0.78,bodyMat,-0.48,1.42,0.08,g,10);armL.rotation.z=kind===1?2.4:0.85;armL.rotation.x=kind===2?-0.9:0;
 const armR=cyl(0.095,0.08,0.78,bodyMat,0.48,1.42,0.08,g,10);armR.rotation.z=kind===1?-0.7:-2.35;armR.rotation.x=kind===2?-0.9:0;
 if(kind===2){const drum=cyl(0.3,0.3,0.34,M.bangle,0,1.05,0.42,g,16);drum.rotation.x=Math.PI/2}
 if(kind===3){const horn=cyl(0.05,0.16,0.7,mat('#d9a83a',0.4,0.6),0.25,1.8,0.4,g,12);horn.rotation.x=1.1}
 return g}
function bottle(x,y,z,col,parent=scene,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const bm=new THREE.MeshStandardMaterial({color:col,roughness:0.25,metalness:0.1,transparent:true,opacity:0.88});
 cyl(0.09,0.1,0.42,bm,0,0.21,0,g,12);cyl(0.035,0.08,0.2,bm,0,0.52,0,g,10);cyl(0.04,0.04,0.05,M.metal,0,0.64,0,g,10);return g}
function bangleRing(x,y,z,col,parent=scene,s=1){const m=mesh(new THREE.TorusGeometry(0.16,0.028,10,28),new THREE.MeshStandardMaterial({color:col,roughness:0.2,metalness:0.15}),x,y,z,parent);m.scale.setScalar(s);return m}

// ---------- SET A/D: kerajaan mosaik ----------
const kingdom=new THREE.Group();scene.add(kingdom);
{const gnd=mesh(new THREE.CircleGeometry(34,40),M.ground,0,-0.02,-4,kingdom);gnd.rotation.x=-Math.PI/2;gnd.castShadow=false;
 const court=box(15,0.12,11,mat('#dec9a2',1),0,0.04,-3.4,kingdom);court.castShadow=false;
 // dinding belakang mosaik pecahan + lengkung
 box(16,3.4,0.5,M.shard,0,1.7,-8.6,kingdom);
 for(let i=0;i<7;i++){const x=-6.6+i*2.2;const arch=mesh(new THREE.TorusGeometry(0.78,0.16,10,22,Math.PI),M.stone,x,1.55,-8.3,kingdom);
   box(0.3,1.6,0.3,M.stone,x-0.78,0.8,-8.3,kingdom);box(0.3,1.6,0.3,M.stone,x+0.78,0.8,-8.3,kingdom);
   box(1.25,1.5,0.12,M.dark,x,0.78,-8.42,kingdom);}
 // dinding rusuk samping (ref entrance)
 for(const sx of[-1,1])for(let i=0;i<9;i++){const rib=cyl(0.34,0.38,2.7,M.concrete,sx*7.6,1.35,-7.6+i*1.05,kingdom,12)}
 box(0.4,2.9,9.5,M.stone,-7.9,1.45,-3.6,kingdom);box(0.4,2.9,9.5,M.stone,7.9,1.45,-3.6,kingdom);
 // teras batu + patung berbaris (ref Chand2)
 for(let r=0;r<3;r++){box(13-r*1.6,0.34,1.5,M.stone,0,0.17+r*0.34,-6.9+r*0.0,kingdom).position.z=-7.3+r*1.05;
   for(let i=0;i<7-r;i++)statue(-5.4+i*1.8+r*0.9,-7.3+r*1.05,0,0.82,(i+r)%4,kingdom).position.y=0.34+r*0.34}
 // barisan patung courtyard
 for(let i=0;i<6;i++){statue(-5.6+i*0.15,-4.6+i*0.02,0.35,0.95,i%4,kingdom).position.x=-5.8;statue(5.8,-4.6+i*0.02,-0.35,0.95,(i+2)%4,kingdom)}
 for(let i=0;i<5;i++){statue(-4.4+i*2.2,-5.6,0,1.0,i%4,kingdom)}
 statue(-3.4,-2.2,0.5,1.15,4,kingdom);statue(6.4,-3.2,-0.7,1.1,4,kingdom); // peacocks
 statue(-1.9,-3.6,0.2,1.05,1,kingdom);statue(2.0,-3.7,-0.2,1.05,2,kingdom);
 // amfiteater tangga batu (ref)
 for(let i=0;i<4;i++){const st=box(7-i*0.9,0.3,0.85,M.shard,-4.6,0.15+i*0.3,1.8-i*0.8,kingdom)}
 // air terjun mosaik
 const cliff=box(3.6,4.6,1.1,M.stone,5.2,2.3,-7.6,kingdom);cliff.rotation.z=0.04;
 for(let i=0;i<7;i++){const r=mesh(new THREE.DodecahedronGeometry(0.42+rnd()*0.4),M.rock,3.9+rnd()*2.7,0.5+rnd()*3.8,-7.0,kingdom);r.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 const pool=cyl(1.55,1.7,0.22,new THREE.MeshStandardMaterial({color:'#3a8ab5',roughness:0.15,metalness:0.1,transparent:true,opacity:0.9}),5.2,0.12,-5.9,kingdom,26);
 board('18 YEARS',-2.6,2.5,-6.2,0.12,1.05,kingdom,'SECRET KINGDOM');
 board('12 ACRES',3.1,2.35,-6.0,-0.15,0.95,kingdom,'HIDDEN!');
 board('1976',0,2.7,-6.4,0,1.0,kingdom,'OPEN TO ALL');
 board('SECRET KINGDOM',6.9,2.3,1.4,-0.85,0.95,kingdom,'FROM TRASH');
 for(let i=0;i<16;i++)tree(-13+rnd()*26,-11+rnd()*5,0.9+rnd()*0.9,kingdom);
 tree(-8.6,-1,1.25,kingdom);tree(8.8,-0.5,1.2,kingdom);tree(-9.5,3.5,1.05,kingdom);tree(9.6,3.8,1.1,kingdom);
 grassPatch(0,-1,260,17,kingdom);grassPatch(-6,2.5,140,7,kingdom);grassPatch(6,2.5,140,7,kingdom);
 for(let i=0;i<22;i++){const r=mesh(new THREE.DodecahedronGeometry(0.16+rnd()*0.3),M.rock,-7+rnd()*14,0.14,1.6+rnd()*3.4,kingdom);r.rotation.set(rnd()*3,rnd()*3,0)}
 // gelang + tile berserakan berwarna
 const cols=['#e5483a','#2fb3a6','#f2cf2c','#3f8de0','#9a6ad6','#ee7a10'];
 for(let i=0;i<26;i++){const b=bangleRing(-5.5+rnd()*11,0.16,-1.6+rnd()*3.4,cols[i%6],kingdom,0.8+rnd()*0.7);b.rotation.x=Math.PI/2+(rnd()-0.5)*0.7}
 for(let i=0;i<20;i++){const t=box(0.34,0.045,0.34,mat(cols[i%6],0.55),-5.5+rnd()*11,0.13,-1.8+rnd()*3.6,kingdom);t.rotation.y=rnd()*3}
}
const waterfallMats=[];
{const wtex=canvasTex(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(210,240,255,${0.35+rnd()*0.5})`;g.fillRect(rnd()*w,rnd()*h,3+rnd()*5,40+rnd()*110)}},1,2);
 for(let i=0;i<3;i++){const wm=new THREE.MeshBasicMaterial({map:wtex.clone(),transparent:true,opacity:0.82,side:THREE.DoubleSide,depthWrite:false});
   wm.map.needsUpdate=true;waterfallMats.push(wm);
   const fall=mesh(new THREE.PlaneGeometry(0.95,4.1),wm,4.45+i*0.78,2.15,-6.88,kingdom);fall.castShadow=false}
 for(let i=0;i<12;i++){const f=sph(0.13+rnd()*0.12,M.white,4.4+rnd()*1.7,0.28,-6.2+rnd()*0.5,kingdom);f.scale.y=0.55}}

// ---------- SET B: jalan kota / demolition (x=+40) ----------
const city=new THREE.Group();city.position.x=40;scene.add(city);
{const gnd=mesh(new THREE.CircleGeometry(30,36),M.ground,0,-0.02,0,city);gnd.rotation.x=-Math.PI/2;gnd.castShadow=false;
 const road=box(5.4,0.08,26,M.road,0,0.02,-2,city);road.castShadow=false;
 box(2.2,0.14,26,M.concrete,-3.8,0.05,-2,city);box(2.2,0.14,26,M.concrete,3.8,0.05,-2,city);
 const bcols=['#c9a87a','#b58a62','#d9c29a','#a87a58','#c4b49a'];
 for(let i=0;i<8;i++){const sx=i%2?1:-1,z=-11+Math.floor(i/2)*6.4,h=4.5+rnd()*4;
   box(4.6,h,5,mat(bcols[i%5],0.95),sx*7.1,h/2,z,city);
   for(let wy=0;wy<Math.floor(h/1.3);wy++)for(let wx=0;wx<3;wx++)box(0.72,0.9,0.08,mat('#7da3bc',0.3,0.3),sx*4.76,1.1+wy*1.3,z-1.5+wx*1.5,city);
   box(5.0,0.3,5.4,M.dark,sx*7.1,h+0.15,z,city)}
 // tumpukan puing demolition
 for(let i=0;i<34;i++){const r=mesh(new THREE.DodecahedronGeometry(0.2+rnd()*0.42),i%3?M.rock:M.concrete,-4.6+rnd()*3.2,0.2+rnd()*0.75,-1.6+rnd()*3.0,city);r.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<10;i++)box(0.62,0.24,0.3,mat('#b56a44',0.95),-4.8+rnd()*3.4,0.16+rnd()*0.6,-1.8+rnd()*3.4,city).rotation.y=rnd()*3;
 // sink + botol + keramik
 const sink=new THREE.Group();sink.position.set(2.9,0,0.9);sink.rotation.y=-0.5;city.add(sink);
 box(1.05,0.16,0.78,M.white,0,0.82,0,sink);box(0.82,0.3,0.56,mat('#dfe8ea',0.5),0,0.66,0,sink);
 cyl(0.16,0.13,0.62,M.white,0,0.31,0,sink,12);const faucet=cyl(0.035,0.035,0.42,M.metal,0,1.08,-0.3,sink,8);faucet.rotation.x=0.5;
 const cols=['#2fb3a6','#e5483a','#f2cf2c','#3f8de0','#6cc04a','#9a6ad6'];
 for(let i=0;i<12;i++)bottle(-3.4+rnd()*6.8,0.1,-2.4+rnd()*4.6,cols[i%6],city,0.5+rnd()*0.25);
 for(let i=0;i<16;i++){const t=box(0.4,0.05,0.4,mat(cols[i%6],0.5),-3.6+rnd()*7.2,0.12,-2.6+rnd()*5,city);t.rotation.y=rnd()*3}
 for(let i=0;i<8;i++)tree((i%2?1:-1)*(5.6+rnd()),-10+i*2.9,0.85+rnd()*0.5,city);
 grassPatch(0,4.5,160,13,city);
 board('CHANDIGARH',0,2.6,-8.6,0,1.0,city,'INDIA');
 // karung puing
 const sack=sph(0.52,mat('#a8895c',1),1.7,0.42,-0.7,city);sack.scale.set(1,0.85,1);
 cyl(0.2,0.3,0.3,mat('#8a6d44',1),1.7,0.88,-0.7,city,12);
 bottle(1.55,0.95,-0.75,'#2fb3a6',city,0.9);bottle(1.88,0.92,-0.6,'#e5483a',city,0.85);
}
// sepeda (dipakai shot hutan)
function bicycle(parent){const g=new THREE.Group();parent.add(g);const fm=mat('#2a6d8f',0.4,0.6);
 for(const wx of[-0.62,0.62]){const w=mesh(new THREE.TorusGeometry(0.42,0.035,10,30),M.dark,wx,0.42,0,g);
   for(let i=0;i<6;i++){const sp=cyl(0.012,0.012,0.8,M.metal,wx,0.42,0,g,6);sp.rotation.z=i*Math.PI/6}
   sph(0.06,M.metal,wx,0.42,0,g)}
 const tube=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);const t=cyl(0.03,0.03,len,fm,(x1+x2)/2,(y1+y2)/2,0,g,8);t.rotation.z=Math.atan2(dy,dx)-Math.PI/2};
 tube(-0.62,0.42,-0.12,1.02);tube(-0.12,1.02,0.5,0.98);tube(0.5,0.98,0.62,0.42);tube(0.5,0.98,0.02,0.45);tube(0.02,0.45,-0.12,1.02);tube(0.02,0.45,-0.62,0.42);
 box(0.34,0.07,0.2,M.dark,-0.16,1.08,0,g);const hb=cyl(0.025,0.025,0.55,M.metal,0.54,1.14,0,g,8);hb.rotation.x=Math.PI/2;
 const sack=sph(0.44,mat('#a8895c',1),-0.78,0.95,0,g);sack.scale.set(1,0.9,1.05);
 bottle(-0.9,1.28,0.1,'#f2cf2c',g,0.85);bottle(-0.62,1.3,-0.12,'#2fb3a6',g,0.8);
 const cols=['#e5483a','#3f8de0','#6cc04a'];for(let i=0;i<5;i++){const b=bangleRing(-0.78+(rnd()-0.5)*0.4,1.32,-0.2+i*0.1,cols[i%3],g,0.75);b.rotation.x=0.6}
 return g}
const bikeCity=bicycle(city);bikeCity.position.set(-1.9,0.06,1.7);bikeCity.rotation.y=0.5;

// ---------- SET C: hutan gorge + danau (x=-40) ----------
const forest=new THREE.Group();forest.position.x=-40;scene.add(forest);
{const gnd=mesh(new THREE.CircleGeometry(32,36),M.ground,0,-0.02,0,forest);gnd.rotation.x=-Math.PI/2;gnd.castShadow=false;
 const path=box(2.6,0.07,24,mat('#a8895c',1),0,0.02,-2,forest);path.castShadow=false;
 const lake=cyl(6.5,6.5,0.14,new THREE.MeshStandardMaterial({color:'#4a96c4',roughness:0.15,transparent:true,opacity:0.92}),-10.5,0.05,-9,forest,30);
 for(let i=0;i<30;i++){const sd=rnd()<0.5?-1:1;const x=sd<0?-(3.4+rnd()*9):(5.6+rnd()*7),z=-13+rnd()*22;tree(x,z,1.0+rnd()*1.1,forest)}
 tree(-3.2,-6,1.5,forest);tree(5.4,-5,1.45,forest);tree(-3.6,2.5,1.3,forest);tree(5.8,4.5,1.35,forest);
 grassPatch(0,0,340,17,forest);
 for(let i=0;i<20;i++){const r=mesh(new THREE.DodecahedronGeometry(0.2+rnd()*0.45),M.rock,(rnd()<0.5?-1:1)*(2.2+rnd()*6),0.2,-10+rnd()*18,forest);r.rotation.set(rnd()*3,rnd()*3,0)}
 // dinding awal kerajaan di gorge + patung pertama
 box(5.2,2.1,0.45,M.shard,2.9,1.05,-6.4,forest).rotation.y=-0.28;
 statue(1.2,-5.4,0.4,0.95,1,forest);statue(3.4,-5.2,0.1,0.9,4,forest);statue(5.2,-5.6,-0.3,0.92,2,forest);
 board('SUKHNA LAKE',-4.6,2.2,-4.6,0.5,0.9,forest,'FOREST');
 const cols=['#e5483a','#2fb3a6','#f2cf2c','#3f8de0'];
 for(let i=0;i<14;i++){const t=box(0.36,0.05,0.36,mat(cols[i%4],0.5),1.4+rnd()*4.4,0.12,-4.6+rnd()*1.8,forest);t.rotation.y=rnd()*3}
}
const bikeForest=bicycle(forest);

// ---------- camera + shots (22, satu per baris) ----------
let focus=V(0,1,0),shadowR=10,dofOn=null,bangAt=null,cardAt=null,EXP=0.78,HEMI=0.95;
function look(p,tg,fov=45,roll=0){window.__roll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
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
  b.rotation.x = -Math.PI/2; b.position.y = 0.13; b.renderOrder = 2; scene.add(b); return b; });
function updateBlobs(){ ALL.forEach((c,i)=>{ blobs[i].visible = c.root.visible;
  blobs[i].position.x = c.root.position.x + 0.07; blobs[i].position.z = c.root.position.z + 0.05; }); }
// director: establish crane-down 24-28mm -> hero low-angle 38mm push-in DOF -> OTS insert ->
// ECU snap-zoom aksi -> whip-pan 0,28dtk+roll antar reaksi -> dolly-zoom Dutch 'oh no'. Shot 2-3,5dtk.
const CRANE=[3, 6], SNAP=[2, 8, 11], WHIP=[1, 7, 13], DOLLY=12;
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
                        : 0.84 + 0.05*eu;
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.04, 0.95, eu)));
    setCam(pos, camera.fov*snap); dof(pos, 0.0013);
  } else if(WHIP.includes(li)){ // whip-pan antar reaksi: creep push/orbit, whip 0,28dtk + roll, creep (TANPA hold statis)
    const dur = (li<21 ? L(li+1) : DUR) - L(li);
    const w0 = 0.46, w1 = w0 + 0.28/Math.max(dur, 0.5);
    const w = clamp((u-w0)/(w1-w0)), we = eio(w);
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.07, 0.93, eu)));
    pos.x += Math.sin(eu*Math.PI)*0.14; pos.y += eu*0.08;
    setCam(pos, camera.fov*lerp(1.03, 0.97, eu), Math.sin(Math.PI*we)*0.045 + lerp(-0.012, 0.012, eu));
    camera.rotateY(-0.115*(1-we) - 0.04*(1-eu));
  } else if(li===DOLLY){ // dolly-zoom (vertigo) + dutch tilt momen 'oh no'
    const pos = focus.clone().add(dir.multiplyScalar(lerp(0.9, 1.24, eu)));
    setCam(pos, lerp(54, 37, eu), lerp(0, 0.065, eu));
  } else if(li===10 || li===11){ // OTS insert: push pelan + DOF
    const pos = focus.clone().add(dir.multiplyScalar(lerp(1.04, 0.96, eu)));
    setCam(pos, camera.fov); dof(pos, 0.0011);
  }
  updateBlobs();
}

// ---- PERBAIKAN 13 Des 2026 02:38 WIB: pembicara dialog BESAR/JELAS medium-closeup + kamera gerak terus ----
// Shot plan asli tetap (arah kamera, urutan skill crane/hero/OTS/ECU snap/whip/dolly dipertahankan);
// layer ini hanya menempatkan kamera pada jarak medium-closeup pembicara di sepanjang arah shot itu,
// target 82% pembicara + 18% fokus asli (konteks/prop tetap masuk), push-in creeping sepanjang shot.
const CHARMAP={ nek:nek, rao:rao };
function dialogueFrame(t, li){
  const sp = SPEAKER[li]; if(sp==='narr') return;
  const c = CHARMAP[sp]; if(!c || !c.root.visible) return;
  const u = prog(t, li), eu = eio(u);
  const center = V(c.root.position.x, 1.78*0.52, c.root.position.z);
  const dir = camera.position.clone().sub(center);
  if(dir.lengthSq() < 0.01) dir.set(0, 0.25, 1);
  dir.normalize();
  // condongkan ke arah hadap pembicara: wajah + lip-sync terbaca (bukan profil/punggung), sisi shot tetap terasa
  const front = dirW(c, 0, 0, 1); front.y = 0; front.normalize();
  dir.multiplyScalar(0.52).add(front.multiplyScalar(0.72)); dir.normalize();
  // jaga sudut vertikal wajar (low-angle hero tetap, crane tidak jadi top-down saat dialog)
  dir.y = Math.max(-0.22, Math.min(0.42, dir.y)); dir.normalize();
  const fov = camera.fov;
  const dist = (1.78 / (0.60 * 2 * Math.tan(fov*Math.PI/360))) * lerp(1.05, 0.94, eu);
  const pos = center.clone().add(dir.multiplyScalar(dist));
  pos.y = Math.max(0.72, pos.y);
  const tg = center.clone().lerp(focus, 0.12); tg.y = center.y + (focus.y-center.y)*0.12;
  const off = tg.clone().sub(center); off.y = 0;
  if(off.length() > 0.32){ off.setLength(0.32); tg.x = center.x + off.x; tg.z = center.z + off.z; } // wajah tidak terdorong ke tepi
  const roll = window.__roll || 0;
  __lookOrig(pos, tg, fov, roll);
  if(post.bokeh.enabled) post.bokeh.uniforms.focus.value = pos.distanceTo(tg);
}
// audit gerbang ukur: profil kamera + ukuran pembicara terproyeksi (dipakai probe, bukan render)
function auditState(t, li){
  camera.updateMatrixWorld(true);
  const sp = SPEAKER[li], c = CHARMAP[sp];
  let speaker = null;
  if(c && c.root.visible){
    c.root.updateMatrixWorld(true);
    const hb = new THREE.Box3().setFromObject(c.head);
    const hc = hb.getCenter(new THREE.Vector3());
    const radius = Math.min(0.34, (hb.max.x-hb.min.x)/2) * c.root.scale.x / 0.88;
    const right = V(1,0,0).applyQuaternion(camera.quaternion);
    const up = V(0,1,0).applyQuaternion(camera.quaternion);
    const corners = [hc.clone().addScaledVector(right,-radius), hc.clone().addScaledVector(right,radius),
                     hc.clone().addScaledVector(up,-radius), hc.clone().addScaledVector(up,radius)]
                    .map(p=>p.project(camera));
    const xs = corners.map(p=>p.x), ys = corners.map(p=>p.y);
    const headTop = V(c.root.position.x, hb.max.y, c.root.position.z).project(camera);
    const feet = V(c.root.position.x, c.root.position.y, c.root.position.z).project(camera);
    speaker = { name: sp,
      body_pct: Math.abs(feet.y-headTop.y)/2*100,
      face_width_pct: (Math.max(...xs)-Math.min(...xs))/2*100,
      head_ndc: {x_min:Math.min(...xs), x_max:Math.max(...xs), y_min:Math.min(...ys), y_max:Math.max(...ys)},
      feet_ndc_y: feet.y };
  }
  return { t, li, speaker_name: sp, speaker,
    cam: camera.position.toArray(), focus: focus.toArray(), fov: camera.fov,
    quat: camera.quaternion.toArray(), roll: window.__roll || 0 };
}

function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;HEMI=0.95;EXP=0.78}
function duo(x1,z1,x2,z2,ry1,ry2){place(nek,x1,z1,ry1);place(rao,x2,z2,ry2)}
// 1 HOOK kerajaan
shot(0,t=>{hideAll();place(nek,-0.55,-0.45,0.25);idle(nek,t);pointAt(nek,V(-2.6,2.4,-6));face(nek,'grin');
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.4+i*0.2,-3.4-i*1.1,0.4);idle(c,t);face(c,'calm')});
 camMove(t,0,V(0.25,1.1,3.15),V(0.05,1.22,2.65),V(-0.3,1.3,-0.8),V(-0.35,1.35,-0.9),46);shadowR=11;cardAt=['18 YEARS',300,120,'#ffe36b']});
// 2 Rao mengejek OTS
shot(1,t=>{hideAll();duo(-0.7,-1.3,0.55,-0.35,-0.45,2.15);idle(nek,t);idle(rao,t);face(rao,'smug');face(nek,'calm');pointAt(rao,V(-0.7,1.2,-1.3),'Left');
 camMove(t,1,V(1.7,1.5,2.6),V(1.35,1.45,2.1),V(0.1,1.3,-0.8),V(0,1.3,-0.9),42);shadowR=9;bangAt=headC(rao).add(V(0.3,0.5,0))});
// 3 ECU gelang -> penari
shot(2,t=>{hideAll();place(nek,-0.35,-0.7,0.35);idle(nek,t);face(nek,'grin');
 const hp=Lw(nek,-0.34,1.18,0.68);arm(nek,'Right',hp.clone().add(V(0,-0.13,0.02)),dirW(nek,-1,-0.4,0.2));pointAt(nek,V(-1.9,1.6,-3.6),'Left');
 if(!window.__bangles){window.__bangles=[];const cols=['#e5483a','#2fb3a6','#f2cf2c','#3f8de0','#9a6ad6'];
  for(let i=0;i<6;i++){const b=bangleRing(0,0,0,cols[i%5],scene,0.68);b.rotation.set(0.18+i*0.13,i*0.22,0.12);window.__bangles.push(b)}}
 window.__bangles.forEach((b,i)=>{b.visible=true;b.position.copy(hp).add(V(Math.sin(i*2.1)*0.045,Math.cos(i*1.7)*0.04+Math.sin(t*3+i)*0.012,0.018*i))});
 place(rao,2.6,-3.2,-0.7);idle(rao,t);face(rao,'wide');
 camMove(t,2,V(0.9,1.6,2.5),V(0.45,1.55,1.65),V(-0.3,1.45,-0.7),V(-0.33,1.5,-0.7),40);shadowR=8;});
// 4 kota jalan inspeksi
shot(3,t=>{hideAll();EXP=1.35;HEMI=1.55;if(window.__bangles)window.__bangles.forEach(b=>b.visible=false);
 duo(39.3,1.3,40.8,0.2,0.5,-0.8);idle(nek,t);idle(rao,t);face(nek,'calm');face(rao,'calm');pointAt(nek,V(40,0.1,-6));
 crowd.slice(0,3).forEach((c,i)=>{place(c,38.35+i*0.25,-2.2-i*1.7,0.3);idle(c,t);face(c,'calm')});
 camMove(t,3,V(40.3,3.0,8.4),V(40.15,2.3,6.4),V(40,1.15,-1),V(40,1.2,-1.2),50);shadowR=13});
// 5 Rao tanya rubble
shot(4,t=>{hideAll();EXP=1.35;HEMI=1.55;duo(38.9,-0.5,40.15,0.55,0.75,-2.55);idle(nek,t);idle(rao,t);face(rao,'wide');face(nek,'calm');pointAt(rao,V(36,0.6,-0.5),'Left');
 camMove(t,4,V(42.2,1.7,3.4),V(41.8,1.6,2.8),V(39.6,1.25,-0.2),V(39.5,1.25,-0.3),44);shadowR=10;bangAt=headC(rao).add(V(0.3,0.5,0))});
// 6 puing botol sink
shot(5,t=>{hideAll();EXP=1.3;HEMI=1.5;place(nek,39.3,0.9,0.9);idle(nek,t);face(nek,'grin');pointAt(nek,V(42.9,0.9,0.9));
 place(rao,40.7,-0.9,-1.15);idle(rao,t);face(rao,'calm');
 camMove(t,5,V(40.6,1.35,4.4),V(40.3,1.3,3.5),V(40.1,1.05,-0.4),V(40.2,1.0,-0.5),46);shadowR=10});
// 7 sepeda hutan
shot(6,t=>{hideAll();EXP=1.6;HEMI=1.9;const u=eio(prog(t,6));const bx=lerp(-41.3,-39.6,u),bz=lerp(2.6,-1.4,u);
 // bikeForest child forest(x=-40): posisi lokal = dunia+40. Arah jalan dir=(0.39,-0.92).
 bikeForest.position.set(bx+40,0.06,bz);bikeForest.rotation.y=1.17;
 place(nek,bx+0.62,bz+0.3,2.74);SR.clipAt(nek,'walk',t*1.6);face(nek,'calm');
 const hb=V(bx+0.24,1.06,bz-0.57); // stang sepeda (depan), dua mitten menutup grip stang
 arm(nek,'Left',hb.clone().add(V(0.17,0,0.07)),dirW(nek,1,-0.4,0));arm(nek,'Right',hb.clone().add(V(-0.17,0,-0.07)),dirW(nek,-1,-0.4,0));
 camMove(t,6,V(-35.7,2.0,5.9),V(-35.5,2.1,2.1),V(-40.6,1.1,2.2),V(-39.7,1.1,-0.9),48);shadowR=12});
// 8 Rao panik hutan whip
shot(7,t=>{hideAll();EXP=1.55;HEMI=1.85;duo(-38.6,-3.6,-37.2,-2.2,0.9,-2.3);idle(nek,t);idle(rao,t);face(rao,'shout');face(nek,'calm');wave(rao,t);
 camMove(t,7,V(-35.2,1.8,1.6),V(-35.7,1.65,0.6),V(-38.2,1.3,-3.2),V(-38.0,1.3,-3.1),44,0.03);shadowR=10;bangAt=headC(rao).add(V(0.3,0.55,0))});
// 9 Nek menyusun tile
shot(8,t=>{hideAll();EXP=1.45;HEMI=1.7;place(nek,-37.15,-4.9,0.55);idle(nek,t);face(nek,'grin');
 const tp=V(-36.72,1.22+Math.sin(t*4)*0.04,-4.5);
 arm(nek,'Left',tp.clone().add(V(0.17,-0.1,0.06)),dirW(nek,1,-0.5,0));arm(nek,'Right',tp.clone().add(V(-0.17,-0.1,0.06)),dirW(nek,-1,-0.5,0));
 if(!window.__tile){window.__tile=box(0.42,0.05,0.42,mat('#2fb3a6',0.45),0,0,0,scene)}
 window.__tile.visible=true;window.__tile.position.copy(tp).add(V(0,0.09,-0.04));window.__tile.rotation.set(0.4,0.5,0.1);
 place(rao,-39.3,-2.6,1.15);idle(rao,t);face(rao,'calm');
 camMove(t,8,V(-34.2,2.0,-0.9),V(-34.7,1.9,-1.8),V(-37.2,1.2,-4.95),V(-37.15,1.25,-5.0),42);shadowR=10});
// 10 reveal courtyard crane
shot(9,t=>{hideAll();EXP=0.66;if(window.__tile)window.__tile.visible=false;duo(-0.6,0.7,0.8,0.2,0.2,-0.4);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'wide');pointAt(nek,V(0,2.2,-7));
 camMove(t,9,V(0,2.2,8.6),V(0,5.2,10.5),V(0,1.3,-3.4),V(0,1.2,-4.2),50);shadowR=15});
// 11 Rao orbit patung
shot(10,t=>{hideAll();EXP=0.68;duo(-1.5,-1.8,0.65,-0.9,0.7,-0.9);idle(nek,t);idle(rao,t);face(rao,'wide');face(nek,'calm');
 const a=lerp(-0.55,0.35,eio(prog(t,10)));look(V(Math.sin(a)*5.2,2.0,Math.cos(a)*5.2-0.8),V(0,1.35,-2.2),46);shadowR=12;bangAt=headC(rao).add(V(0.3,0.5,0))});
// 12 peacock push-in
shot(11,t=>{hideAll();EXP=1.05;HEMI=1.15;place(nek,-1.65,-0.9,0.65);idle(nek,t);face(nek,'grin');pointAt(nek,V(-3.4,1.7,-2.2));
 place(rao,0.9,-1.6,-0.8);idle(rao,t);face(rao,'wide');
 camMove(t,11,V(-0.4,1.7,3.2),V(-1.1,1.65,1.7),V(-2.2,1.45,-1.8),V(-2.9,1.5,-2.1),44);shadowR=10;});
// 13 discovery dolly-zoom
shot(12,t=>{hideAll();EXP=0.6;duo(-1.7,-1.2,0.7,-0.5,0.8,-0.85);idle(nek,t);idle(rao,t);face(rao,'wide');face(nek,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,1.9+i*0.85,-1.9-i*0.5,-0.7);idle(c,t);face(c,'wide')});
 const u=eio(prog(t,12));look(V(lerp(0.2,0.1,u),lerp(1.7,1.55,u),lerp(5.4,3.6,u)),V(0.1,1.35,-1),lerp(38,52,u),lerp(0,0.045,u));shadowR=11;cardAt=['12 ACRES',300,125,'#ffe36b']});
// 14 Rao shout ECU
shot(13,t=>{hideAll();EXP=0.62;duo(-0.95,-1.5,0.5,-0.45,-0.55,2.7);idle(nek,t);idle(rao,t);face(rao,'shout');face(nek,'calm');pointAt(rao,V(-0.95,1.3,-1.5),'Left');
 camMove(t,13,V(1.85,1.55,2.3),V(1.45,1.5,1.75),V(0.05,1.35,-0.9),V(-0.05,1.35,-1),40,0.02);shadowR=9;bangAt=headC(rao).add(V(0.32,0.55,0));cardAt=['DEMOLISH?!',320,105,'#ff7a5c']});
// 15 air terjun tilt
shot(14,t=>{hideAll();EXP=1.45;HEMI=1.45;place(nek,2.7,-3.1,0.75);idle(nek,t);face(nek,'grin');pointAt(nek,V(5.2,2.6,-6.9));
 place(rao,1.15,-2.2,-0.9);idle(rao,t);face(rao,'wide');
 camMove(t,14,V(0.7,3.2,2.9),V(1.2,1.6,2.4),V(4.4,2.6,-6.4),V(3.9,1.6,-4.8),48);shadowR=12});
// 16 publik amfiteater
shot(15,t=>{hideAll();EXP=0.52;HEMI=0.9;duo(0.4,-0.8,1.7,-1.5,-0.3,-0.8);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'wide');wave(nek,t);
 crowd.forEach((c,i)=>{place(c,-5.9+i*0.95,0.65-(i%2)*0.75,0.15);idle(c,t);face(c,i%2?'grin':'wide');wave(c,t+i*0.2)});
 camMove(t,15,V(-0.6,2.4,7.8),V(-0.2,3.4,9.6),V(-1.2,1.2,-1.6),V(-0.8,1.2,-2.2),50);shadowR=14});
// 17 fifty workers?
shot(16,t=>{hideAll();EXP=0.66;duo(-0.65,-1.0,0.75,-0.55,0.55,-0.75);idle(nek,t);idle(rao,t);face(rao,'wide');face(nek,'calm');
 crowd.slice(0,4).forEach((c,i)=>{place(c,-3.2+i*0.75,-3.9-(i%2)*0.8,0.3);SR.clipAt(c,'walk',t*1.3+i);face(c,'calm')});
 camMove(t,16,V(0.4,1.6,4.3),V(0.25,1.55,3.5),V(0,1.35,-1),V(0,1.35,-1.1),44);shadowR=11;bangAt=headC(rao).add(V(0.3,0.5,0))});
// 18 permission pekerja bawa tile
shot(17,t=>{hideAll();EXP=0.66;duo(-0.55,-0.7,0.85,-1.35,0.35,-0.6);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'calm');wave(nek,t);
 crowd.slice(0,4).forEach((c,i)=>{place(c,-2.9+i*0.8,-3.3-(i%2)*0.7,0.25);idle(c,t);face(c,'grin');const hp=Lw(c,0,1.45,0.55);holdBoth(c,hp)});
 camMove(t,17,V(-1.8,1.75,4.0),V(-1.25,1.65,3.2),V(0.1,1.35,-1.4),V(0.05,1.35,-1.5),45);shadowR=11});
// 19 1976 gerbang wide golden
shot(18,t=>{hideAll();EXP=0.7;HEMI=0.9;duo(-0.7,0.5,0.75,0.1,0.25,-0.45);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'grin');wave(nek,t);wave(rao,t);
 crowd.forEach((c,i)=>{place(c,-3.4+i*1.15,-0.6-(i%2)*1.1,0.1);idle(c,t);face(c,'grin');wave(c,t+i*0.25)});
 camMove(t,18,V(0,2.6,8.2),V(0,4.4,10.8),V(0,1.5,-3),V(0,1.4,-3.8),50);shadowR=15;cardAt=['1976',300,135,'#ffe36b']});
// 20 Rao lunak callback gelang
shot(19,t=>{hideAll();duo(-0.6,-0.9,0.7,-0.6,0.6,-0.8);idle(nek,t);idle(rao,t);face(rao,'grin');face(nek,'calm');pointAt(rao,V(-3.4,1.7,-2.2),'Left');
 camMove(t,19,V(1.9,1.5,3.1),V(1.45,1.5,2.5),V(0,1.35,-1),V(-0.1,1.35,-1.1),43);shadowR=10});
// 21 hero low-angle kingdom waiting
shot(20,t=>{hideAll();duo(-0.45,-0.75,0.95,-1.6,0.3,-0.55);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'grin');pointAt(nek,V(0,2.6,-7));
 camMove(t,20,V(0.2,0.95,3.1),V(0.05,1.08,2.6),V(-0.3,1.45,-0.9),V(-0.35,1.5,-1),45);shadowR=11});
// 22 payoff CTA pull-back
shot(21,t=>{hideAll();EXP=0.72;HEMI=0.9;duo(-0.65,0.35,0.8,-0.15,0.2,-0.4);idle(nek,t);idle(rao,t);face(nek,'grin');face(rao,'grin');wave(nek,t);wave(rao,t);
 crowd.forEach((c,i)=>{place(c,-3.6+i*1.2,-0.9-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,1.9,6.4),V(0,3.2,9.2),V(0,1.4,-2.2),V(0,1.35,-3),50);shadowR=14;cardAt=['SECRET KINGDOM',300,92,'#ffe36b']});

// ---------- overlay caption Anton ----------
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['eighteen','kingdom','trash','garbage','because','bangles','dancers','inspector','rubble','bottles','sinks','forbidden','forest','demolish','faster','mosaic','hundreds','statues','peacocks','twelve-acre','illegal','waterfalls','public','rallied','survived','fifty','workers','permission','seventy-six','garden','waiting','subscribe']);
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
 dofOn=null;S.fn(t);director(t,S.li);dialogueFrame(t,S.li);if(window.__auditOnly){window.__lastAudit=auditState(t,S.li);return ''}
 // lip-sync: pembicara baris aktif mulut bergerak
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='nek'&&nek.root.visible)face(nek,'talk');if(sp==='rao'&&rao.root.visible)face(rao,'talk')}
 ALL.forEach(c=>SR.updateLimbs(c)); /*PERBAIKAN 13Des: noodle tube karakter tersembunyi harus ikut hilang*/
 waterfallMats.forEach((m,j)=>{m.map.offset.y=-(t*(0.55+j*0.13))%1});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 // DOF diatur director() per shot
 renderer.toneMappingExposure=EXP;hemi.intensity=HEMI;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
