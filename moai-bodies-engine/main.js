// Video 169 Moai Bodies — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Mara vs doubter Ben). TANPA Tommy/Raka.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q=new URLSearchParams(location.search);
const WW=+(Q.get('w')||540),HH=+(Q.get('h')||960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const eio=x=>{x=clamp(x);const c=x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;return 0.84*c+0.16*x}; // anti-plateau 13Des02:38: turunan min 0.16, kamera tidak diam sedikit pun
const lerp=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z),vl=(a,b,k)=>a.clone().lerp(b,k);
{const f=new FontFace('Anton','url(./film/Anton.ttf)');await f.load();document.fonts.add(f);}
const getJ=async u=>{const r=await fetch(u);return r.json()};
let WORDS=await getJ('./film/words.json'),LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06);if(i<0)i=FL.length-1;FL[i].words.push({w:w.w,t:w.start,e:w.end});}
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+0.25;
const SPEAKER=['mara','ben','mara','narr','ben','mara','narr','ben','mara','narr','ben','mara','narr','ben','mara','narr','ben','mara','narr','ben','mara','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7fa6c4');
scene.fog=new THREE.Fog('#a8bfd0',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#cfe2f5','#7a6a44',1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.2);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.87;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.5;U.uTeal.value=0.05;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke();}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill();}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke();}};
const mFrownS=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke();};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke();};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke();};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke();};
const FACES={calm:g=>{lidEyes(g);mFrownS(g)},talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},
 wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},
 smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke();},
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.35,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17110d',flatCloth:true,noodle:true,mitten:true};
const mara=SR.build({...base,jacket:'#128a7d',jacket2:'#0b5f56',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['stripes','#e8f2e8'],hat:'cap',hatCol:'#d98a1c'});
const ben=SR.build({...base,jacket:'#f6efe0',jacket2:'#5a3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#43304e'],hat:'beret',hatCol:'#43304e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[mara,ben,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});

const blobs=ALL.map(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.48,24),new THREE.MeshBasicMaterial({color:'#140b06',transparent:true,opacity:0.36,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=2;scene.add(b);return b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texGrass=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#52702e';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.strokeStyle=['#4c6c2a','#719544','#86a84e','#a8a354'][i%4];const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*7,y-7-rnd()*10);g.stroke()}},12,12);
const texTuff=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8d7d68';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#84735e','#96866e','#7d6c58','#9e8f74','#868a76'][i%5];g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*26,3+rnd()*15,rnd()*3,0,7);g.fill()}for(let i=0;i<130;i++){g.fillStyle='rgba(205,200,170,.5)';g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*6,0,7);g.fill()}},2,2);
const texSoil=canvasTex(512,512,(g,w,h)=>{const cols=['#8a6c48','#97754e','#7a5f40','#a38056','#6e563c','#b08c5e'];for(let y=0,i=0;y<h;i++){const bh=34+rnd()*44;g.fillStyle=cols[i%6];g.fillRect(0,y,w,bh+2);y+=bh}for(let i=0;i<2600;i++){g.fillStyle=['#3f3022','#a8895e','#c2a878'][i%3];g.fillRect(rnd()*w,rnd()*h,4,3)}},3,1.4);
const texStone=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#77685a';g.fillRect(0,0,w,h);for(let y=0;y<6;y++)for(let x=0;x<5;x++){g.fillStyle=['#867663','#6a5c4e','#94826c'][(x+y)%3];g.fillRect(x*104+3,y*86+3,98,80)}},4,2);
const mat=(c,r=0.9,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={grass:mat('#ffffff',1,0,texGrass),tuff:mat('#ffffff',0.98,0,texTuff),tuff2:mat('#9a8a76',0.98),tuffD:mat('#6e5f4e',1),
 soil:mat('#ffffff',1,0,texSoil),stone:mat('#ffffff',0.98,0,texStone),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),
 dark:mat('#33261c',0.9),white:mat('#f6f1e4',0.7),leaf:mat('#3f7a3a',0.95),leaf2:mat('#5d9440',0.95),
 hill:mat('#6b7038',1),hill2:mat('#75603e',1),sea:mat('#1e6a8a',0.55),foam:mat('#eef6f8',0.7),red:mat('#a63a2a',0.95),metal:mat('#7a8288',0.45,0.7)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=18)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
const movers=[];
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3f74a8');gr.addColorStop(0.55,'#8fb4cc');gr.addColorStop(1,'#f2d9ae');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(190,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=12;scene.add(sky);
 for(let i=0;i<16;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*180,17+rnd()*9,-55-rnd()*35);scene.add(cl);
  for(let j=0;j<5;j++){const s=sph(2.4+rnd()*2.6,new THREE.MeshBasicMaterial({color:'#f4f8fa'}),j*2.6-5,rnd()*1.2,0,cl);s.scale.y=0.42;s.castShadow=false}
  const x0=cl.position.x;movers.push(t=>{cl.position.x=x0+Math.sin(t*0.05+i)*2.5})}}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
// MOAI utuh: torso+lengan+tangan di perut, kepala memanjang hidung/telinga panjang (ref Rano Raraku)
function moai(x,y,z,parent,s=1,ry=0,pukao=false){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 box(1.7,0.32,1.05,M.tuffD,0,0.16,0,g);
 const torso=cyl(0.78,0.98,2.3,M.tuff,0,1.45,0,g,22);torso.scale.z=0.62;
 const sh=sph(0.85,M.tuff,0,2.55,0,g);sh.scale.set(1.05,0.55,0.62);
 for(const sd of[-1,1]){const a=cyl(0.17,0.13,1.85,M.tuff,sd*0.82,1.62,0.08,g,12);a.rotation.z=sd*0.1;a.scale.z=0.7;
  const hand=sph(0.3,M.tuff,sd*0.34,0.82,0.52,g);hand.scale.set(1.15,0.42,0.5);hand.rotation.z=sd*-0.35;
  for(let f=0;f<4;f++)box(0.045,0.26,0.04,M.tuffD,sd*(0.14+f*0.11),0.8,0.67,g).rotation.z=sd*-0.3;}
 const neck=cyl(0.5,0.62,0.5,M.tuff,0,2.85,0,g,18);neck.scale.z=0.7;
 const head=sph(0.62,M.tuff,0,3.98,0,g);head.scale.set(0.94,1.62,0.72);
 const jaw=sph(0.5,M.tuff,0,3.12,0.08,g);jaw.scale.set(0.88,0.72,0.68);
 const brow=cyl(0.05,0.05,0.78,M.tuff,0,4.48,0.42,g,12);brow.rotation.z=Math.PI/2;brow.scale.z=0.75;
 for(const sd of[-1,1]){const sock=sph(0.1,M.dark,sd*0.26,4.3,0.41,g);sock.scale.set(1.2,0.55,0.35);
  const ear=cyl(0.09,0.11,1.3,M.tuff,sd*0.6,3.82,0.02,g,12);ear.scale.z=1.7;ear.rotation.z=sd*0.04;
  const earIn=cyl(0.045,0.055,0.95,M.tuffD,sd*0.66,3.8,0.1,g,10);earIn.scale.z=1.4;}
 const nose=cyl(0.062,0.1,1.18,M.tuff2,0,3.86,0.46,g,12);nose.scale.z=0.8;nose.rotation.x=0.05;
 const noseBase=sph(0.2,M.tuff2,0,3.3,0.48,g);noseBase.scale.set(1.15,0.55,0.7);
 for(const sd of[-1,1]){const nos=sph(0.05,M.dark,sd*0.1,3.26,0.58,g);nos.scale.set(1,0.7,0.5)}
 const lips=cyl(0.045,0.045,0.4,M.tuffD,0,3.04,0.44,g,10);lips.rotation.z=Math.PI/2;
 const chin=sph(0.3,M.tuff,0,2.86,0.18,g);chin.scale.set(0.95,0.6,0.75);
 if(pukao){const p=cyl(0.52,0.62,0.72,M.red,0,5.45,0,g,20);p.scale.z=0.85;sph(0.52,M.red,0,5.82,0,g).scale.set(1,0.5,0.85)}
 return g}
function buried(x,z,parent,s=1,depth=0.62,ry=0){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 const mound=sph(1.55*s,M.grass,0,-0.25*s,0,g);mound.scale.set(1.25,0.42,1.05);
 moai(0,-5.15*s*depth,0,g,s,ry);return g}
function grassTufts(parent,n,spread,z0=-8,z1=3){for(let i=0;i<n;i++){const t=mesh(new THREE.ConeGeometry(0.045+rnd()*0.04,0.3+rnd()*0.3,5),i%2?M.leaf:M.leaf2,-spread+rnd()*spread*2,0.2,z0+rnd()*(z1-z0),parent);t.rotation.z=(rnd()-0.5)*0.5}}
function rocks(parent,n,spread){for(let i=0;i<n;i++){const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.3),i%3?M.tuffD:M.tuff2,-spread+rnd()*spread*2,0.13,-8.5+rnd()*6.5,parent);r.rotation.set(rnd()*3,rnd()*3,0);r.scale.y=0.65}}
function shrub(x,z,parent,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.09,0.14,1.1,M.wood,0,0.55,0,g,8);
 for(let i=0;i<6;i++){const b=sph(0.55+rnd()*0.35,i%2?M.leaf:M.leaf2,(rnd()-0.5)*1.3,1.35+rnd()*0.8,(rnd()-0.5)*1.1,g);b.scale.y=0.75}return g}
function trenchWalls(parent,cx){box(15,5.6,0.8,M.soil,cx,2.2,-6.4,parent);
 box(0.8,5.6,11,M.soil,cx-7.2,2.2,-1.5,parent);box(0.8,5.6,11,M.soil,cx+7.2,2.2,-1.5,parent);
 box(15.6,0.5,1.4,M.grass,cx,5.15,-6.4,parent);
 for(let i=0;i<9;i++)box(1.5,0.14,0.5,M.wood2,cx-5.6+i*1.4,0.08,2.9,parent);}
function digProps(parent,cx){for(let i=0;i<5;i++){const b=cyl(0.3,0.24,0.5,i%2?M.red:M.metal,cx-4.6+i*2.2,0.25,1.9+(i%2)*0.7,parent,14)}
 for(let i=0;i<4;i++){const sh=new THREE.Group();sh.position.set(cx-3.8+i*2.5,0.1,0.9);sh.rotation.set(-0.9,0,0.5-i*0.3);parent.add(sh);
  cyl(0.035,0.035,1.25,M.wood2,0,0.6,0,sh,8);box(0.3,0.42,0.05,M.metal,0,-0.15,0,sh)}
 for(let i=0;i<12;i++){const r=mesh(new THREE.DodecahedronGeometry(0.16+rnd()*0.3),M.soil,cx-6+rnd()*12,0.14,-4+rnd()*6.5,parent);r.scale.y=0.6}}
// SET A lereng Rano Raraku
const slope=new THREE.Group();scene.add(slope);
{const fl=mesh(new THREE.CircleGeometry(34,40),M.grass,0,-0.03,-3,slope);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const hill=sph(15,M.hill,0,-4.5,-21,slope);hill.scale.set(1.25,0.62,0.8);
 const hill2=sph(11,M.hill2,-13,-3.5,-18,slope);hill2.scale.set(1.1,0.55,0.8);
 const crater=cyl(4.6,5.6,1.6,M.hill2,3.5,4.6,-20.5,slope,26);crater.scale.z=0.7;
 buried(1.15,-3.1,slope,1.06,0.6,0.08); // hero head
 buried(-3.4,-4.6,slope,0.92,0.68,-0.14);buried(4.9,-5.2,slope,0.85,0.55,0.2);buried(-6.6,-6.4,slope,0.8,0.72,0.1);
 buried(7.6,-7.2,slope,0.78,0.6,-0.2);buried(-1.6,-7.6,slope,0.72,0.66,0.16);buried(2.8,-8.8,slope,0.68,0.58,-0.1);
 for(let i=0;i<14;i++)buried(-11+rnd()*22,-10.5-rnd()*4.5,slope,0.5+rnd()*0.3,0.55+rnd()*0.25,(rnd()-0.5)*0.5);
 const fallen=moai(-5.6,0.75,-1.4,slope,0.72,0.7);fallen.rotation.z=1.42;fallen.rotation.y=0.5;
 board('RANO RARAKU',-6.1,2.3,-6.4,0.22,0.95,slope,'RAPA NUI');
 board('150 MOAI',7.0,2.2,-6.8,-0.22,0.9,slope,'BURIED');
 grassTufts(slope,95,13);rocks(slope,36,12);
 shrub(-8.2,-2.5,slope,1.15);shrub(8.6,-3.2,slope,1.3);shrub(-9.6,-6.5,slope,1.5);shrub(10,-7,slope,1.4);
 for(let i=0;i<9;i++)box(1.3,0.1,0.62,M.wood2,-3.6+i*0.95,0.05,2.75,slope).rotation.y=(rnd()-0.5)*0.14;
 // bola tanah meluncur (shot 7)
 window.__soilballs=[];
 for(let i=0;i<16;i++){const b=sph(0.17+rnd()*0.2,M.soil,-6+rnd()*12,4,-9,slope);b.scale.y=0.75;
  const x0=b.position.x,ph=rnd();window.__soilballs.push({b,x0,ph})}
}
// SET B parit galian torso utuh x+40
const dig=new THREE.Group();dig.position.x=40;scene.add(dig);
{const fl=mesh(new THREE.CircleGeometry(30,40),M.soil,0,-0.03,-2,dig);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 trenchWalls(dig,0);moai(0.4,0,-3.4,dig,1.02,0.06);moai(-4.9,0,-4.3,dig,0.78,-0.18);
 buried(5.1,-4.6,dig,0.8,0.62,0.15);
 board('1914',-4.4,2.6,-5.6,0.2,0.95,dig,'TORSOS FOUND');
 board('7 METERS',4.8,2.7,-5.7,-0.2,0.95,dig,'EXCAVATED');
 digProps(dig,0);grassTufts(dig,50,10,-6,3);rocks(dig,20,9);
 // penggaris ukur
 box(0.16,5.4,0.08,M.white,2.35,2.7,-3.2,dig);
 for(let i=0;i<11;i++)box(i%5===0?0.5:0.3,0.06,0.09,M.dark,2.35,0.25+i*0.5,-3.14,dig);
}
// SET C ahu pesisir x-40
const ahu=new THREE.Group();ahu.position.x=-40;scene.add(ahu);
{const fl=mesh(new THREE.CircleGeometry(32,40),M.grass,0,-0.03,-2,ahu);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const seaP=box(46,0.24,17,M.sea,0,0.4,-17.5,ahu);seaP.castShadow=false;
 for(let i=0;i<7;i++){const f=box(5+rnd()*7,0.09,0.34,M.foam,-15+rnd()*30,0.58,-11.5-i*1.7,ahu);f.castShadow=false;
  const x0=f.position.x;movers.push(t=>{f.position.x=x0+Math.sin(t*0.7+i*1.7)*0.8})}
 box(17,1.15,3.4,M.stone,0,0.58,-6.2,ahu);box(18,0.4,4.1,M.stone,0,0.2,-6.2,ahu);
 for(let i=0;i<5;i++)moai(-6.4+i*3.2,1.15,-6.2,ahu,0.92,0,i%2===0);
 board('AHU',-5.6,2.1,-3.4,0.25,0.9,ahu,'FULL BODIES');
 grassTufts(ahu,110,13);rocks(ahu,26,12);shrub(-9,-2,ahu,1.3);shrub(9.4,-2.6,ahu,1.2);
}
// SET D punggung petroglyph x+80
const back=new THREE.Group();back.position.x=80;scene.add(back);
{const fl=mesh(new THREE.CircleGeometry(30,40),M.soil,0,-0.03,-2,back);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 trenchWalls(back,0);
 const hero=moai(0.2,0,-3.6,back,1.05,Math.PI); // punggung ke kamera
 const petTex=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#ffe9a8';g.lineWidth=13;g.lineCap='round';
  // kano vaka: lambung bulan sabit + tiang + layar
  g.beginPath();g.moveTo(70,330);g.quadraticCurveTo(256,445,442,330);g.quadraticCurveTo(256,392,70,330);g.stroke();
  g.beginPath();g.moveTo(256,360);g.lineTo(256,150);g.stroke();
  g.beginPath();g.moveTo(256,150);g.quadraticCurveTo(360,220,330,330);g.lineTo(256,330);g.stroke();
  for(const [x,y,r] of [[130,190,42],[382,180,34],[256,95,26]]){g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.beginPath();g.arc(x,y,r*0.45,0,7);g.stroke()}
  for(let i=0;i<7;i++){g.beginPath();g.arc(95+i*54,455,17,Math.PI,0);g.stroke()}});
 const pet=mesh(new THREE.PlaneGeometry(1.55,1.9),new THREE.MeshBasicMaterial({map:petTex,transparent:true,opacity:0.95}),0.2,1.85,-2.86,back);
 pet.castShadow=false;window.__pet=pet;
 board('VAKA',4.7,2.6,-5.7,-0.2,0.95,back,'CANOE CARVING');
 digProps(back,0);grassTufts(back,44,10,-6,3);rocks(back,18,9);
}
for(const fx of[40,80]){const pl=new THREE.PointLight('#ffd9a8',90,22,1.8);pl.position.set(fx,4.5,3.5);scene.add(pl)}
const camProp=new THREE.Group();scene.add(camProp);
box(0.34,0.22,0.16,M.dark,0,0,0,camProp);cyl(0.075,0.09,0.14,M.metal,0,0,0.14,camProp,16).rotation.x=Math.PI/2;
sph(0.045,new THREE.MeshBasicMaterial({color:'#7fd4ff'}),0,0,0.22,camProp);box(0.1,0.05,0.05,M.metal,-0.1,0.14,0,camProp);
const shovelProp=new THREE.Group();scene.add(shovelProp);
cyl(0.035,0.035,1.3,M.wood2,0,0,0,shovelProp,10);const bl=cyl(0.02,0.19,0.46,M.metal,0,-0.84,0,shovelProp,4);bl.scale.z=0.16;bl.rotation.y=Math.PI/4;box(0.3,0.07,0.06,M.metal,0,-0.63,0,shovelProp);
const gripBar=mesh(new THREE.TorusGeometry(0.11,0.03,8,18),M.wood,0,0.68,0,shovelProp);
let focus=V(0,1,0),shadowR=11,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){window.__roll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}

function camFov(t,li,pa,pb,ta,tb,fa,fb,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(fa,fb,u),roll)}
function whipMove(t,li,pa,pb,ta,tb,fov){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d,eu=eio(prog(t,li));const w=s<0.55?0:s<0.83?eio((s-0.55)/0.28):1;const k=0.22*eu+0.78*w;look(vl(pa,pb,k),vl(ta,tb,k),fov*lerp(1.03,0.97,eu),Math.sin(w*Math.PI)*0.07+lerp(-0.012,0.012,eu))} // creep sebelum/sesudah whip, tanpa hold statis
function snapMove(t,li,pa,pb,ta,tb){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d,eu=eio(prog(t,li));const u=s<0.38?eio(s/0.38):1;const k=0.18*eu+0.82*u;look(vl(pa,pb,k),vl(ta,tb,k),lerp(54,34,k))} // creep push/FOV terus sesudah snap
function dollyZoom(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(52,36,u),lerp(0,0.075,u))}

// ---- PERBAIKAN 13 Des 2026 02:38 WIB: pembicara dialog BESAR/JELAS medium-closeup + kamera gerak terus ----
// Shot plan asli tetap (arah kamera, urutan skill crane/hero/OTS/ECU snap/whip/dolly dipertahankan);
// layer ini hanya menempatkan kamera pada jarak medium-closeup pembicara di sepanjang arah shot itu,
// target 82% pembicara + 18% fokus asli (konteks/prop tetap masuk), push-in creeping sepanjang shot.
const CHARMAP={ mara:mara, ben:ben };
function dialogueFrame(t, li){
  const sp = SPEAKER[li]; if(sp==='narr') return;
  const c = CHARMAP[sp]; if(!c || !c.root.visible) return;
  const u = prog(t, li), eu = eio(u);
  const center = V(c.root.position.x, 1.62*0.52, c.root.position.z);
  const dir = camera.position.clone().sub(center);
  if(dir.lengthSq() < 0.01) dir.set(0, 0.25, 1);
  dir.normalize();
  // condongkan ke arah hadap pembicara: wajah + lip-sync terbaca (bukan profil/punggung), sisi shot tetap terasa
  const front = dirW(c, 0, 0, 1); front.y = 0; front.normalize();
  dir.multiplyScalar(0.52).add(front.multiplyScalar(0.72)); dir.normalize();
  // jaga sudut vertikal wajar (low-angle hero tetap, crane tidak jadi top-down saat dialog)
  dir.y = Math.max(-0.22, Math.min(0.42, dir.y)); dir.normalize();
  const fov = camera.fov;
  const dist = (1.62 / (0.60 * 2 * Math.tan(fov*Math.PI/360))) * lerp(1.05, 0.94, eu);
  const pos = center.clone().add(dir.multiplyScalar(dist));
  pos.y = Math.max(0.72, pos.y);
  const tg = center.clone().lerp(focus, 0.12); tg.y = center.y + (focus.y-center.y)*0.12;
  const off = tg.clone().sub(center); off.y = 0;
  if(off.length() > 0.32){ off.setLength(0.32); tg.x = center.x + off.x; tg.z = center.z + off.z; } // wajah tidak terdorong ke tepi
  const roll = window.__roll || 0;
  look(pos, tg, fov, roll);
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

function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;camProp.visible=false;shovelProp.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(ben,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.5,-0.15,1.35,-1.15,0.35,-0.7);idle(mara,t);idle(ben,t);pointAt(mara,V(1.15,2.6,-3.1));face(mara,'grin');face(ben,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,3.1+i*1.15,-2.2-i*0.7,-0.5);idle(c,t);face(c,'wide')});
 camFov(t,0,V(0.1,1.12,5.7),V(0.05,1.28,4.85),V(0.25,1.6,-1.6),V(0.3,1.68,-1.8),42,38);shadowR=12;cardAt=['NOT HEADS!',305,116,'#ffe36b']});
shot(1,t=>{hideAll();duo(-1.5,-1.2,0.7,-0.3,-0.5,2.35);idle(mara,t);idle(ben,t);face(ben,'smug');face(mara,'calm');
 arm(ben,'Left',Lw(ben,0.19,1.5,0.5));arm(ben,'Right',Lw(ben,-0.19,1.5,0.5));camProp.visible=true;camProp.position.copy(Lw(ben,0,1.52,0.5));camProp.rotation.y=ben.root.rotation.y;
 camMove(t,1,V(2.3,1.6,2.8),V(1.9,1.55,2.2),V(0.3,1.55,-1.2),V(0.2,1.6,-1.4),42);shadowR=10;bangAt=headC(ben).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(mara,-1.55,-0.6,0.6);idle(mara,t);face(mara,'grin');pointAt(mara,V(1.15,0.4,-3.1));
 place(ben,2.9,-1.5,-0.8);idle(ben,t);face(ben,'wide');
 camMove(t,2,V(0.7,2.0,4.2),V(0.45,1.7,3.2),V(0.7,1.5,-2.2),V(0.8,1.25,-2.6),44);shadowR=11;cardAt=['BURIED!',320,124,'#ffe36b']});
shot(3,t=>{hideAll();duo(-2.2,0.9,1.9,0.2,0.4,-0.6);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'wide');pointAt(mara,V(0,2.5,-8));
 crowd.slice(0,3).forEach((c,i)=>{place(c,-4.2+i*0.9,-1.6-i*1.1,0.4);idle(c,t);face(c,'calm')});
 camFov(t,3,V(0,6.2,10.5),V(0,2.6,7.6),V(0,1.4,-4.5),V(0,1.6,-4),56,50);shadowR=16;cardAt=['150 MOAI',300,110,'#ffe36b']});
shot(4,t=>{hideAll();duo(-1.7,-0.9,1.15,-0.45,0.55,-0.85);idle(mara,t);idle(ben,t);face(ben,'smug');face(mara,'calm');wave(ben,t);
 camMove(t,4,V(-2.7,1.7,3.5),V(-2.2,1.6,2.9),V(0,1.55,-1.6),V(-0.1,1.6,-1.8),44);shadowR=11});
shot(5,t=>{hideAll();duo(38.78,-1.18,41.9,-1.3,0.6,-0.8);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'wide');
 shovelProp.visible=true;shovelProp.position.set(39.25,1.05+Math.sin(t*6)*0.16,-1.75);shovelProp.rotation.set(0.55+Math.sin(t*6)*0.22,0,0.35);shovelProp.updateMatrixWorld(true);arm(mara,'Right',shovelProp.localToWorld(V(0,0.68,0)));arm(mara,'Left',shovelProp.localToWorld(V(0,0.05,0)));pointAt(ben,V(40.4,2.2,-3.4),'Left');
 camMove(t,5,V(39.7,2.2,6.2),V(39.65,1.95,5.0),V(39.95,1.85,-2.6),V(40.05,1.95,-3),47);shadowR=13;cardAt=['A TORSO!',315,112,'#ffe36b']});
shot(6,t=>{hideAll();duo(-2.4,0.7,2.3,0.0,0.4,-0.6);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'wide');pointAt(mara,V(0,3.5,-9));
 camMove(t,6,V(0.4,2.6,7.6),V(0.2,2.1,6.0),V(0,1.9,-4.5),V(0,1.8,-5),49);shadowR=15;cardAt=['CENTURIES OF SOIL',295,84,'#ffe36b']});
shot(7,t=>{hideAll();duo(-1.9,-0.8,1.5,-1.0,0.5,-0.7);idle(mara,t);idle(ben,t);face(ben,'shout');face(mara,'calm');wave(ben,t);
 camMove(t,7,V(2.5,1.6,3.1),V(2.0,1.55,2.4),V(0.4,1.9,-1.8),V(0.4,2.0,-2.1),43,0.025);shadowR=11;bangAt=headC(ben).add(V(0.32,0.55,0))});
shot(8,t=>{hideAll();place(mara,38.6,-1.1,0.75);idle(mara,t);face(mara,'grin');pointAt(mara,V(40.4,0.9,-3.0));
 place(ben,42.3,-1.4,-0.85);idle(ben,t);face(ben,'wide');
 {const u=prog(t,8),eu=eio(u),snap=u<0.35?eio(u/0.35):1,k=0.18*eu+0.82*snap;look(vl(V(41.9,1.75,2.9),V(41.15,1.55,1.25),k),vl(V(40.3,1.25,-3.05),V(40.35,1.3,-3.1),eu),lerp(54,34,k));}shadowR=10;cardAt=['ARMS + HANDS',305,96,'#ffe36b']});
shot(9,t=>{hideAll();duo(38.2,-0.7,42.1,-1.2,0.55,-0.75);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'wide');pointAt(mara,V(35.6,2.6,-5.6));
 crowd.slice(0,4).forEach((c,i)=>{place(c,37.2+i*1.7,-4.9-(i%2)*0.7,0.25);idle(c,t);face(c,'calm')});
 camMove(t,9,V(40,2.9,7.4),V(40,2.4,5.8),V(40,1.8,-3.2),V(40,1.85,-3.6),50);shadowR=15;cardAt=['SINCE 1914',305,108,'#ffe36b']});
shot(10,t=>{hideAll();duo(-1.4,-0.7,1.0,-1.2,0.55,-0.75);idle(mara,t);idle(ben,t);face(ben,'wide');face(mara,'calm');pointAt(ben,V(1.15,2.6,-3.1),'Left');
 whipMove(t,10,V(2.6,1.65,3.4),V(1.7,1.55,2.55),V(1.3,1.8,-2.4),V(-0.15,1.65,-1.7),43);shadowR=11;bangAt=headC(ben).add(V(0.3,0.55,0))});
shot(11,t=>{hideAll();duo(78.4,-0.8,81.9,-1.4,0.6,-0.8);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'calm');pointAt(mara,V(80.2,1.9,-3.2));
 camMove(t,11,V(80.1,2.1,4.6),V(80.05,1.95,3.6),V(80.1,1.9,-2.8),V(80.15,1.95,-3.2),46);shadowR=12;cardAt=['PROTECTED',310,104,'#7fe8d8']});
shot(12,t=>{hideAll();place(mara,78.7,-1.2,0.7);idle(mara,t);face(mara,'grin');pointAt(mara,V(80.2,1.9,-3.0));
 place(ben,82.2,-1.5,-0.85);idle(ben,t);face(ben,'wide');
 crowd.slice(0,1).forEach(c=>{place(c,81.3,-0.7,-0.45);idle(c,t);face(c,'grin');pointAt(c,V(80.2,1.8,-3.0),'Left')});
 camMove(t,12,V(81.6,1.95,2.2),V(81.1,1.9,1.35),V(80.1,1.85,-3.0),V(80.15,1.9,-3.2),42);shadowR=10;cardAt=['CANOE CARVINGS',300,88,'#ffe36b']});
shot(13,t=>{hideAll();duo(78.6,-0.9,81.6,-1.3,0.55,-0.75);idle(mara,t);idle(ben,t);face(ben,'wide');face(mara,'calm');pointAt(ben,V(80.2,1.9,-3.0),'Left');
 camMove(t,13,V(79.0,1.75,3.6),V(79.3,1.75,2.8),V(80.1,1.85,-2.7),V(80.15,1.9,-3.0),44);shadowR=11;bangAt=headC(ben).add(V(0.3,0.55,0));cardAt=['BOATS?',325,118,'#ffe36b']});
shot(14,t=>{hideAll();duo(78.5,-0.75,81.8,-1.45,0.5,-0.7);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'grin');wave(mara,t);
 crowd.slice(0,2).forEach((c,i)=>{place(c,79.3+i*2.6,-2.1,0.3-i*0.6);idle(c,t);face(c,'grin');pointAt(c,V(80.2,1.8,-3.0),i?'Left':'Right')});
 camMove(t,14,V(82.6,2.0,3.8),V(82.1,1.95,3.0),V(80.3,1.9,-2.7),V(80.3,1.95,-3.0),45);shadowR=12});
shot(15,t=>{hideAll();duo(38.0,0.5,42.2,0.0,0.35,-0.55);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'wide');pointAt(mara,V(42.35,4.8,-3.2));
 camMove(t,15,V(40.1,2.4,8.2),V(40.1,3.6,10.2),V(40.2,2.2,-3.4),V(40.2,2.3,-3.8),50);shadowR=16;cardAt=['7 METERS TALL',300,100,'#ffe36b']});
shot(16,t=>{hideAll();duo(38.9,-0.7,41.7,-1.1,0.5,-0.7);idle(mara,t);idle(ben,t);face(ben,'wide');face(mara,'calm');pointAt(ben,V(40.4,4.9,-3.4),'Left');
 {const u=eio(prog(t,16));look(vl(V(40.2,1.15,3.3),V(40.15,1.5,5.6),u),V(40.25,2.7,-3.1),lerp(52,36,u),0.075*u);}shadowR=13;bangAt=headC(ben).add(V(0.3,0.55,0))});
shot(17,t=>{hideAll();duo(-0.55,-0.5,1.4,-1.35,0.35,-0.65);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'grin');pointAt(mara,V(1.15,0.3,-3.1));
 camMove(t,17,V(0.25,1.0,4.5),V(0.1,1.15,3.85),V(0.1,1.9,-1.7),V(0.15,2.0,-1.9),45);shadowR=12;cardAt=['MORE THAN HALF!',300,96,'#ffe36b']});
shot(18,t=>{hideAll();duo(38.85,-1.28,42.0,-1.3,0.55,-0.75);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'calm');
 shovelProp.visible=true;shovelProp.position.set(39.35,1.05+Math.sin(t*5)*0.15,-1.85);shovelProp.rotation.set(0.55+Math.sin(t*5)*0.2,0,0.35);shovelProp.updateMatrixWorld(true);arm(mara,'Right',shovelProp.localToWorld(V(0,0.68,0)));arm(mara,'Left',shovelProp.localToWorld(V(0,0.05,0)));
 crowd.slice(0,3).forEach((c,i)=>{place(c,37.6+i*0.6,-2.6-i*0.9,0.45);idle(c,t);face(c,'calm')});
 camMove(t,18,V(39.8,2.5,6.8),V(39.9,3.1,8.2),V(40.0,1.9,-3.2),V(40.1,1.85,-3.6),49);shadowR=15;cardAt=['COVERED AGAIN',300,96,'#7fe8d8']});
shot(19,t=>{hideAll();duo(-0.5,-0.15,1.35,-1.15,0.35,-0.7);idle(mara,t);idle(ben,t);face(ben,'grin');face(mara,'calm');pointAt(ben,V(1.15,2.6,-3.1),'Left');
 camMove(t,19,V(-2.5,1.65,3.6),V(-2.05,1.6,2.9),V(0.1,1.7,-1.7),V(0.15,1.75,-1.9),44);shadowR=12});
shot(20,t=>{hideAll();duo(-0.5,-0.45,1.3,-1.3,0.3,-0.6);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'grin');pointAt(mara,V(1.15,2.6,-3.1));
 camMove(t,20,V(0.2,1.1,4.3),V(0.1,1.25,3.65),V(0,1.75,-1.5),V(0.05,1.85,-1.7),45);shadowR=12;cardAt=['THEIR SECRET',310,104,'#ffe36b']});
shot(21,t=>{hideAll();duo(-1.0,0.45,1.1,-0.05,0.2,-0.4);idle(mara,t);idle(ben,t);face(mara,'grin');face(ben,'grin');wave(mara,t);wave(ben,t);
 crowd.forEach((c,i)=>{place(c,-4.1+i*1.35,-1.0-(i%2)*1.05,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.2,7.4),V(0,3.8,10.4),V(0,1.8,-2.8),V(0,1.7,-3.6),50);shadowR=16;cardAt=['HEADS WITH BODIES',295,82,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['heads','easter','island','giant','head','because','buried','underground','rapa','nui','fifty','moai','quarry','grass','dig','torso','centuries','soil','rubble','chins','hundreds','arms','hands','hidden','archaeologists','torsos','fourteen','discovery','surprise','protected','canoe','petroglyphs','boats','shielded','wind','weather','seven','meters','half','documenting','covered','protection','surface','secret','subscribe','bodies']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.895);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);dialogueFrame(t,i);if(window.__auditOnly){window.__lastAudit=auditState(t,i);return ''}
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='ben'&&ben.root.visible)face(ben,'talk')}
 ALL.forEach(c=>SR.updateLimbs(c));
 movers.forEach(f=>f(t));
 if(window.__soilballs)window.__soilballs.forEach(o=>{const u=((t*0.14+o.ph)%1);o.b.position.set(o.x0+u*1.2,4.2-u*4.0,-9.5+u*5.5);o.b.visible=(i===6)});
 if(window.__pet)window.__pet.material.opacity=0.78+0.22*Math.sin(t*3.2);
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 ALL.forEach((c,i)=>{blobs[i].visible=c.root.visible;blobs[i].position.set(c.root.position.x,c.root.position.y+0.02,c.root.position.z)});post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=[0,1,8,12].includes(i)?0.013:0.0045;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
