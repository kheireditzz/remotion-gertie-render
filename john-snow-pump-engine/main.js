// Video 168 John Snow Pump — GAYA BARU claude-3d-animated-shorts
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';
const Q=new URLSearchParams(location.search),WW=+(Q.get('w')||540),HH=+(Q.get('h')||960);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eio=x=>{x=clamp(x);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const lerp=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z),vl=(a,b,k)=>a.clone().lerp(b,k);
{const f=new FontFace('Anton','url(./film/Anton.ttf)');await f.load();document.fonts.add(f)}
const getJ=async u=>(await fetch(u)).json();
let WORDS=await getJ('./film/words.json'),LINES=await getJ('./film/lines.json');
const FL=LINES.map(l=>({start:l.start,end:l.end,text:l.text,words:[]}));
for(const w of WORDS){let i=FL.findIndex(l=>w.start>=l.start-0.06&&w.start<l.end+0.06);if(i<0)i=FL.length-1;FL[i].words.push({w:w.w,t:w.start,e:w.end})}
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+0.25;
const SPEAKER=['snow','off','snow','narr','off','snow','narr','off','snow','narr','off','snow','narr','off','snow','narr','off','snow','narr','off','snow','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#3a3f4a');scene.fog=new THREE.Fog('#4a4238',26,72);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,300);
scene.add(new THREE.HemisphereLight('#d6e4f5','#8a6d4a',1.55));
const sun=new THREE.DirectionalLight('#ffd29a',4.6);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.55,0.8,0.45).normalize();
const warm=new THREE.PointLight('#ffb36b',42,22,1.6);warm.position.set(0,4.8,2.0);scene.add(warm);
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH}),U=post.grade.uniforms;
renderer.toneMappingExposure=1.09;U.uSat.value=1.2;U.uCon.value=1.09;U.uWarm.value=0.07;U.uVig.value=0.55;U.uTeal.value=0.05;
post.bloomPass.threshold=0.95;post.bloomPass.strength=0.25;
const IK='#17141a',EX=82;
const lidEyes=g=>{for(const sd of[-1,1]){g.save();g.beginPath();g.rect(sd*EX-60,-78,120,120);g.clip();g.fillStyle=IK;g.beginPath();g.ellipse(sd*EX+3,-70,27,32,0,0,7);g.fill();g.restore();g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.moveTo(sd*EX-36,-78);g.quadraticCurveTo(sd*EX,-84,sd*EX+38,-76);g.stroke()}};
const ringEyes=g=>{for(const sd of[-1,1]){g.fillStyle='#fff';g.strokeStyle=IK;g.lineWidth=20;g.beginPath();g.ellipse(sd*EX,-6,68,82,0,0,7);g.fill();g.stroke();g.fillStyle=IK;g.beginPath();g.arc(sd*EX,0,20,0,7);g.fill()}};
const brows=(g,tilt=0,y=-100)=>{g.strokeStyle=IK;g.lineWidth=32;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*110,y+tilt*30);g.quadraticCurveTo(sd*180,y-14,sd*250,y-tilt*30);g.stroke()}};
const mFrown=g=>{g.strokeStyle=IK;g.lineWidth=15;g.beginPath();g.moveTo(-22,100);g.quadraticCurveTo(2,84,26,102);g.stroke()};
const mOpen=(g,w=52,h=62,y=195)=>{g.fillStyle='#5c1212';g.strokeStyle=IK;g.lineWidth=14;g.beginPath();g.ellipse(0,y,w*0.75,h*0.55,0,0,7);g.fill();g.stroke()};
const mO=g=>{g.strokeStyle=IK;g.lineWidth=24;g.beginPath();g.ellipse(0,225,26,32,0,0,7);g.stroke()};
const mSmile=g=>{g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-70,190);g.quadraticCurveTo(0,250,70,190);g.stroke()};
const FACES={calm:g=>{lidEyes(g);mFrown(g)},talk:g=>{lidEyes(g);brows(g,0.05,-92);mOpen(g)},wide:g=>{ringEyes(g);brows(g,-0.5,-150);mO(g)},shout:g=>{lidEyes(g);brows(g,0.7,-92);mOpen(g,80,95,180)},smug:g=>{lidEyes(g);brows(g,0.2,-86);g.strokeStyle=IK;g.lineWidth=26;g.beginPath();g.moveTo(-55,205);g.quadraticCurveTo(10,240,75,180);g.stroke()},grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},sleep:g=>{g.strokeStyle=IK;g.lineWidth=18;g.lineCap='round';for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*EX-38,-60);g.quadraticCurveTo(sd*EX,-42,sd*EX+38,-60);g.stroke()}mFrown(g)}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.09);f(g)};const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
// cast gaya baru TANPA Tommy/Raka: Snow pahlawan vs Official peragu + Resident
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17110d',flatCloth:true,noodle:true,mitten:true};
const snow=SR.build({...base,jacket:'#f6efe0',jacket2:'#33415e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e2f1c',beltCol:'#3a2416',pattern:['vest','#33415e'],hat:'beret',hatCol:'#26324a'});
const off=SR.build({...base,jacket:'#159a8c',jacket2:'#0d6e63',style:'tunic',details:['buttons','belt'],btn:'#083f39',beltCol:'#3a2416',pattern:['stripes','#e8f4f0'],hat:'cap',hatCol:'#e43a2a'});
const res=SR.build({...base,jacket:'#e8a33a',jacket2:'#b87a24',style:'tunic',details:['collar','buttons','belt'],btn:'#6a4a10',beltCol:'#3a2416',pattern:['hstripes','#8a5a1c'],hat:'boonie',hatCol:'#6b7a4a'});
const CROWDDEF=[['#e5483a','#b02e24'],['#9a6ad6','#6e46a6'],['#3f8de0','#2a65a8'],['#6cc04a','#4a9431']];
const crowd=CROWDDEF.map(([a,b],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:['buttons'],pattern:[['dots','#fff'],['plaid','#4a2a7a'],['pinstripe','#bcd8f7'],['zigzag','#e0a60f']][i],hat:i%2?'beret':'cap',hatCol:['#333','#8e1b22','#2a65a8','#333'][i]}));
const ALL=[snow,off,res,...crowd];ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});

const blobs=ALL.map(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.48,24),new THREE.MeshBasicMaterial({color:'#140b06',transparent:true,opacity:0.36,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=2;scene.add(b);return b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texCobble=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6a625a';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=['#7a7268','#5f574e','#847a6c'][(x+y)%3];g.beginPath();g.ellipse(x*64+32+(y%2)*18,y*64+32,29,25,0,0,7);g.fill();g.strokeStyle='rgba(30,24,18,.55)';g.stroke()}},7,7);
const texBrick=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a5a44';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=42)for(let x=-60;x<w;x+=104){g.fillStyle=['#96644a','#7d4f3a','#a06a4e'][((x+y)/42|0)%3<0?0:((x+y)/42|0)%3];g.fillRect(x+(y%84?52:0),y,100,38);g.strokeStyle='rgba(60,38,26,.6)';g.strokeRect(x+(y%84?52:0),y,100,38)}},3,2);
const texMap=canvasTex(1024,768,(g,w,h)=>{g.fillStyle='#f2e6cc';g.fillRect(0,0,w,h);g.strokeStyle='#8a7a5c';g.lineWidth=7;
 for(let i=0;i<9;i++){g.beginPath();g.moveTo(0,70+i*82);g.lineTo(w,40+i*88);g.stroke();g.beginPath();g.moveTo(70+i*112,0);g.lineTo(30+i*118,h);g.stroke()}
 g.fillStyle='#241d18';let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<150;i++){const a=r()*6.28,d=Math.pow(r(),0.55)*300,x=512+Math.cos(a)*d,y=384+Math.sin(a)*d*0.72;g.fillRect(x,y,26,9)}
 g.fillStyle='#b03a2a';g.beginPath();g.arc(512,384,26,0,7);g.fill();g.fillStyle='#fff';g.font='44px Anton';g.textAlign='center';g.fillText('PUMP',512,398);
 g.fillStyle='#3a2e26';g.font='52px Anton';g.fillText('BROAD STREET',512,64)});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={cobble:mat('#fff',0.95,0,texCobble),brick:mat('#fff',0.95,0,texBrick),brick2:mat('#c9a87a',0.95),wood:mat('#6e4a2c',0.85),wood2:mat('#8a6238',0.85),dark:mat('#2c2118',0.9),iron:mat('#1c1e22',0.42,0.65),metal:mat('#8a9298',0.35,0.8),brass:mat('#b08a3e',0.35,0.75),cream:mat('#f2e6cc',0.85),stone:mat('#9a9284',0.95),red:mat('#b03a2a',0.8),green:mat('#3f7a4a',0.9),water:new THREE.MeshStandardMaterial({color:'#7ac4e8',roughness:0.12,transparent:true,opacity:0.85})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=20)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,22,16),material,x,y,z,parent);
function boardSign(text,x,y,z,ry=0,scale=1,sub='',col='#8e2f1c'){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton`;while(g.measureText(text).width>w-46&&fs>28){fs-=6;g.font=`${fs}px Anton`}g.fillText(text,w/2,sub?h/2-36:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton';g.fillText(sub,w/2,h/2+60)}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);mesh(new THREE.PlaneGeometry(2.0*scale,1.0*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);box(2.1*scale,1.1*scale,0.07,M.wood,0,0,-0.05,g);return g}
// ---------- SOHO STREET SET ----------
{const fl=mesh(new THREE.PlaneGeometry(30,26),M.cobble,0,0,-2);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // terraced brick houses back + sides, sash windows, doors, chimneys
 function house(x,z,ry,w2,col){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(w2,7.2,0.6,col?mat(col,0.95):M.brick,0,3.6,0,g);box(w2+0.3,0.35,0.9,M.dark,0,7.35,0,g);
  box(0.7,1.4,0.7,M.brick,-w2/3,8.0,-0.1,g);box(0.7,1.2,0.7,M.brick,w2/3,7.9,-0.1,g);
  for(let f=0;f<3;f++)for(let i=0;i<3;i++){const wx=-w2/2+0.9+i*(w2-1.8)/2,wy=2.2+f*1.95;
   box(0.92,1.45,0.1,M.cream,wx,wy,0.34,g);box(0.76,1.28,0.12,mat(f===0?'#ffd9a0':'#a8c4d4',0.35),wx,wy,0.36,g);
   box(0.07,1.28,0.14,M.cream,wx,wy,0.38,g);box(0.76,0.07,0.14,M.cream,wx,wy,0.38,g)}
  box(1.05,2.1,0.14,mat('#2e4a3a',0.8),0,1.05,0.36,g);sph(0.07,M.brass,0.36,1.05,0.46,g);
  box(w2,0.5,0.75,M.stone,0,0.25,0.1,g);return g}
 house(-5.6,-7.0,0,5.2);house(0,-7.3,0,5.6,'#9a7a5c');house(5.6,-7.0,0,5.2);
 house(-8.6,-2.5,Math.PI/2,6.0,'#8a6a52');house(8.6,-2.5,-Math.PI/2,6.0);
 // pub corner right-back fascia JOHN SNOW (ikut ref)
 const pub=house(6.4,-5.2,-0.35,4.6,'#b59a72');
 const fascia=boardSign('JOHN SNOW',6.15,2.85,-4.55,-0.35,1.15,'PUBLIC HOUSE','#3a2416');fascia.position.y=2.85;
 // gas lamps
 for(const [x,z] of[[-4.6,-3.4],[4.6,-3.6],[-5.2,2.2],[5.4,2.0]]){cyl(0.06,0.09,3.4,M.iron,x,1.7,z,scene,10);
  box(0.42,0.55,0.42,mat('#ffe2a8',0.4),x,3.65,z);cyl(0.05,0.34,0.3,M.iron,x,4.05,z,scene,4)}
 // barrels, crates, sacks, cart
 for(const [x,z] of[[-4.2,-5.2],[-3.5,-5.5],[4.0,-5.4]]){cyl(0.42,0.36,0.95,M.wood2,x,0.48,z,scene,16);
  const t1=mesh(new THREE.TorusGeometry(0.42,0.035,8,24),M.iron,x,0.78,z);t1.rotation.x=Math.PI/2;const t2=mesh(new THREE.TorusGeometry(0.40,0.035,8,24),M.iron,x,0.22,z);t2.rotation.x=Math.PI/2}
 for(let i=0;i<5;i++){const c=box(0.8,0.8,0.8,M.wood2,-6.2+(i%3)*0.85,0.4+Math.floor(i/3)*0.82,-4.6);c.rotation.y=rnd()*0.4}
 for(let i=0;i<4;i++){const s=sph(0.42,mat('#c9b18c',1),5.9+i*0.55,0.32,-4.9+(i%2)*0.5);s.scale.y=0.78}
 // iron railings front houses
 for(let i=0;i<26;i++){const x=-7.5+i*0.6;if(Math.abs(x)<1.6)continue;cyl(0.025,0.025,1.05,M.iron,x,0.52,-5.9,scene,6)}
 box(16,0.06,0.06,M.iron,0,1.05,-5.9);
 // smoke wisps chimneys (soft spheres)
 for(const [x,y,z] of[[-6.8,9.0,-7.1],[1.8,9.1,-7.4],[6.9,8.9,-7.1]]){const sm=sph(0.65,new THREE.MeshStandardMaterial({color:'#cfc8bc',transparent:true,opacity:0.35,roughness:1}),x,y,z);sm.castShadow=false;sm.scale.set(1.4,0.7,1)}
 boardSign('BROAD STREET',-5.4,3.4,-6.6,0,0.95,'SOHO 1854');boardSign('BREWERY',-6.9,2.6,-3.2,0.9,0.85,'OWN WELL','#2e6d3a');boardSign('WORKHOUSE',7.0,2.6,-3.0,-0.9,0.85,'OWN WELL','#2e6d3a');
}
// map table beside pump
const mapTable=new THREE.Group();mapTable.position.set(-2.35,0,-1.7);mapTable.rotation.y=0.35;scene.add(mapTable);
let pinGroup;
{box(2.5,0.14,1.8,M.wood2,0,1.0,0,mapTable);
 for(const dx of[-1.05,1.05])for(const dz of[-0.7,0.7])box(0.14,1.0,0.14,M.wood,dx,0.5,dz,mapTable);
 const mp=mesh(new THREE.PlaneGeometry(2.25,1.55),new THREE.MeshStandardMaterial({map:texMap,roughness:0.9}),0,1.09,0,mapTable);mp.rotation.x=-Math.PI/2;mp.castShadow=false;
 pinGroup=new THREE.Group();mapTable.add(pinGroup);
 let s=23;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<42;i++){const a=r()*6.28,d=Math.pow(r(),0.6)*0.78;const px=Math.cos(a)*d,pz=Math.sin(a)*d*0.62;
  cyl(0.012,0.012,0.16,M.metal,px,1.17,pz,pinGroup,6);sph(0.032,mat('#b03a2a',0.5),px,1.26,pz,pinGroup)}
 sph(0.09,M.brass,0,1.16,0,pinGroup);
 // papers + ink
 for(let i=0;i<3;i++){const p=box(0.5,0.025,0.68,M.cream,0.85-i*0.2,1.1,0.62,mapTable);p.rotation.y=rnd()*0.6}
 cyl(0.09,0.11,0.16,M.dark,-0.95,1.15,0.65,mapTable,12);
}
// ---------- PUMP ikut ref ----------
const pump=new THREE.Group();pump.position.set(0.65,0,-1.85);scene.add(pump);
let handleGroup,waterStream;
{ // stone pedestal steps
 cyl(1.05,1.15,0.22,M.stone,0,0.11,0,pump,28);cyl(0.78,0.88,0.22,M.stone,0,0.32,0,pump,28);
 cyl(0.34,0.42,0.22,M.iron,0,0.52,0,pump,24); // flange
 cyl(0.17,0.21,1.55,M.iron,0,1.35,0,pump,22); // column
 const collar=mesh(new THREE.TorusGeometry(0.20,0.055,10,26),M.iron,0,1.95,0,pump);collar.rotation.x=Math.PI/2;
 const chamber=sph(0.42,M.iron,0,2.42,0,pump);chamber.scale.set(1,1.18,1); // bulbous chamber
 cyl(0.30,0.40,0.34,M.iron,0,2.05,0,pump,22);
 cyl(0.10,0.20,0.34,M.iron,0,2.98,0,pump,18);sph(0.15,M.iron,0,3.24,0,pump);sph(0.07,M.iron,0,3.42,0,pump); // finial
 // spout horizontal toward camera-left
 const sp=cyl(0.085,0.11,0.72,M.iron,-0.52,2.28,0.18,pump,16);sp.rotation.z=Math.PI/2;sp.rotation.y=-0.3;
 const lip=cyl(0.11,0.085,0.22,M.iron,-0.86,2.18,0.28,pump,16);
 waterStream=cyl(0.035,0.05,0.95,M.water,-0.86,1.62,0.28,pump,10);waterStream.castShadow=false;
 // handle: long curved lever on right side, pivot at chamber
 handleGroup=new THREE.Group();handleGroup.position.set(0.34,2.55,0);pump.add(handleGroup);
 sph(0.13,M.brass,0,0,0,handleGroup);
 const lever=cyl(0.045,0.055,1.55,M.iron,0.72,0.28,0,handleGroup,12);lever.rotation.z=-1.35;
 sph(0.10,M.wood2,1.38,0.62,0,handleGroup);const grip=cyl(0.065,0.065,0.42,M.wood2,1.22,0.53,0,handleGroup,12);grip.rotation.z=-1.35;
 const link=cyl(0.03,0.03,0.55,M.metal,0.18,-0.25,0,handleGroup,8);link.rotation.z=0.5;
 // bucket under spout
 cyl(0.34,0.27,0.5,M.metal,-0.86,0.68,0.28,pump,20);cyl(0.31,0.31,0.04,M.water,-0.86,0.92,0.28,pump,20);
}
// props dinamis
const bucket=new THREE.Group();scene.add(bucket);
{cyl(0.30,0.24,0.46,M.metal,0,0,0,bucket,20);cyl(0.27,0.27,0.04,M.water,0,0.22,0,bucket,20);
 const hd=mesh(new THREE.TorusGeometry(0.28,0.025,8,24,Math.PI),M.iron,0,0.23,0,bucket)}
const listPaper=new THREE.Group();scene.add(listPaper);
{box(0.62,0.84,0.03,M.cream,0,0,0,listPaper);for(let i=0;i<6;i++)box(0.46,0.045,0.04,M.dark,0,0.28-i*0.12,0.01,listPaper)}
const graphBoard=boardSign('143 -> 12',-4.9,2.7,-4.4,0.45,1.0,'CASES FALLING','#8e2f1c');
const cesspit=new THREE.Group();cesspit.position.set(3.35,0,0.15);cesspit.scale.setScalar(0.8);scene.add(cesspit);
{box(2.6,1.5,0.5,mat('#7a5c3e',1),0,0.75,-0.4,cesspit); // soil cutaway
 box(0.85,0.95,0.55,mat('#5c4a36',1),-0.7,0.62,0,cesspit); // cesspit chamber
 cyl(0.16,0.16,1.1,M.stone,0.75,0.55,0,cesspit,16); // well shaft
 const leak=cyl(0.045,0.045,1.05,mat('#8a6d3a',0.4),0.05,0.72,0.05,cesspit,8);leak.rotation.z=Math.PI/2-0.18;
 window.__cs=boardSign('CESSPIT',3.35,1.85,0.45,0.2,0.62,'LEAK -> WELL','#8e2f1c')}
cesspit.visible=false;const cesspitSign=window.__cs;cesspitSign.visible=false;
function hideProps(){bucket.visible=listPaper.visible=false;cesspit.visible=false;cesspitSign.visible=false;graphBoard.visible=false;waterStream.visible=true;handleGroup.visible=true;handleGroup.position.set(0.34,2.55,0);handleGroup.rotation.set(0,0,0)}
let focus=V(0,1.6,-1),shadowR=12,bangAt=null,cardAt=null,EXP=1.09;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}

function camFov(t,li,pa,pb,ta,tb,fa,fb,roll=0){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(fa,fb,u),roll)}
function whipMove(t,li,pa,pb,ta,tb,fov){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d;const w=s<0.55?0:s<0.83?eio((s-0.55)/0.28):1;look(vl(pa,pb,w),vl(ta,tb,w),fov,Math.sin(w*Math.PI)*0.07)}
function snapMove(t,li,pa,pb,ta,tb){const d=(li<21?L(li+1):DUR)-L(li);const s=prog(t,li)*d;const u=s<0.38?eio(s/0.38):1;const creep=u>=1?0.05*eio(clamp((s-0.38)/Math.max(0.1,d-0.38))):0;look(vl(pa,pb,Math.min(1,u+creep)),vl(ta,tb,u),lerp(54,34,u))}
function dollyZoom(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),lerp(52,36,u),lerp(0,0.075,u))}
function hideAll(){ALL.forEach(c=>c.root.visible=false);hideProps();bangAt=null;cardAt=null;EXP=1.09;pinGroup.visible=true;cesspitSign.visible=false;graphBoard.visible=false}
const PUMP=V(0.65,2.3,-1.85),MAP=V(-2.35,1.25,-1.7);
shot(0,t=>{hideAll();place(snow,-0.35,1.45,0.25);place(off,1.9,-0.1,-0.6);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'calm');pointAt(snow,PUMP);
 camFov(t,0,V(0.0,1.12,5.9),V(-0.1,1.28,5.05),V(-0.15,1.55,-0.9),V(-0.2,1.62,-1.1),42,38);cardAt=['LONDON 1854',300,116,'#ffe36b']});
shot(1,t=>{hideAll();place(off,0.8,0.55,-0.35);place(snow,-1.6,-0.4,0.7);idle(off,t);idle(snow,t);face(off,'smug');face(snow,'calm');pointAt(off,V(-2,5.2,-6),'Left');
 camMove(t,1,V(2.0,1.75,3.6),V(1.6,1.7,2.9),V(0,1.95,-1),V(-0.1,2.0,-1.1),44);cardAt=['BAD AIR?',320,122,'#ffe36b'];bangAt=headC(off).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(snow,-1.15,0.15,0.55);place(off,1.75,-0.3,-0.7);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'wide');pointAt(snow,MAP);
 whipMove(t,2,V(2.6,2.4,3.2),V(-2.9,2.5,2.6),V(0.2,1.9,-1.6),V(-2.1,1.35,-1.7),50);cardAt=['BECAUSE: CLUSTER!',320,92,'#ffe36b']});
shot(3,t=>{hideAll();place(snow,-1.8,-0.2,0.7);place(res,2.1,-0.3,-0.7);idle(snow,t);idle(res,t);face(snow,'calm');face(res,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,-3.8+i*0.5,-3.4-i*0.6,0.4);idle(c,t);face(c,'calm')});
 camFov(t,3,V(0,4.3,7.6),V(0,2.6,5.5),V(0,2.0,-1.8),V(0,2.0,-1.9),56,50);shadowR=14;cardAt=['BROAD STREET',320,104,'#ffe36b']});
shot(4,t=>{hideAll();place(res,-0.35,0.55,0.25);place(off,1.85,-0.4,-0.7);idle(res,t);idle(off,t);face(res,'grin');face(off,'smug');
 bucket.visible=true;const bp=Lw(res,0.15,1.35,0.45);bucket.position.copy(bp);arm(res,'Left',bp.clone().add(V(0.1,0.48,0)));arm(res,'Right',bp.clone().add(V(-0.1,0.48,0)));
 camMove(t,4,V(-2.3,1.9,4.3),V(-1.8,1.95,3.5),V(0.3,2.0,-1.4),V(0.4,2.05,-1.5),51);cardAt=['PERFECTLY CLEAR!',320,94,'#ffe36b']});
shot(5,t=>{hideAll();place(snow,-1.35,0.3,0.55);place(res,1.75,-0.5,-0.75);idle(snow,t);idle(res,t);face(snow,'grin');face(res,'wide');
 listPaper.visible=true;const lp=Lw(snow,-0.5,1.45,0.4);listPaper.position.copy(lp);listPaper.rotation.y=0.4;arm(snow,'Right',lp.clone().add(V(-0.3,-0.32,0.06)));arm(snow,'Left',lp.clone().add(V(0.28,-0.34,0.02)));
 camMove(t,5,V(-2.5,2.0,4.2),V(-1.95,2.05,3.4),V(0.1,2.0,-1.4),V(0.2,2.05,-1.5),51);cardAt=['ASK EVERY FAMILY',320,94,'#ffe36b']});
shot(6,t=>{hideAll();place(snow,-1.15,0.85,-0.5);idle(snow,t);face(snow,'calm');pointAt(snow,MAP);
 camMove(t,6,V(-0.2,3.0,3.4),V(-0.9,2.7,2.4),V(-2.2,1.3,-1.65),V(-2.32,1.09,-1.7),47);cardAt=['DOOR BY DOOR',320,108,'#ffe36b']});
shot(7,t=>{hideAll();place(off,0.55,0.7,-0.25);place(snow,-1.75,-0.5,0.8);idle(off,t);idle(snow,t);face(off,'shout');face(snow,'calm');wave(off,t);
 camMove(t,7,V(2.0,1.7,3.7),V(1.6,1.65,3.0),V(0,1.95,-1),V(-0.1,1.95,-1.1),50,0.025);cardAt=['A LIST?!',320,128,'#ff7a5c'];bangAt=headC(off).add(V(0.32,0.55,0))});
shot(8,t=>{hideAll();place(snow,-1.15,0.85,-0.5);place(off,0.35,0.9,0.2);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'wide');pointAt(snow,MAP);
 const u=eio(prog(t,8));pinGroup.children.forEach((p,i)=>{p.visible=i<Math.floor(u*pinGroup.children.length)+1});
 camMove(t,8,V(0.0,3.2,3.6),V(-0.8,2.85,2.6),V(-2.25,1.3,-1.65),V(-2.33,1.09,-1.7),48);cardAt=['PIN AFTER PIN',320,104,'#ffe36b']});
shot(9,t=>{hideAll();place(snow,-2.2,0.1,0.6);place(res,-4.3,-1.6,0.9);idle(snow,t);idle(res,t);face(snow,'grin');face(res,'grin');pointAt(snow,V(-6.9,2.2,-3.2));
 camMove(t,9,V(0.4,2.3,5.6),V(-0.6,2.2,4.7),V(-2.4,2.0,-2.2),V(-3.0,2.0,-2.6),54);cardAt=['BREWERY: NOBODY',320,96,'#a8e8b8']});
shot(10,t=>{hideAll();place(off,2.3,0.25,-0.55);place(snow,-0.9,-0.3,0.55);idle(off,t);idle(snow,t);face(off,'wide');face(snow,'calm');pointAt(off,V(7,2.2,-3),'Left');
 camMove(t,10,V(-0.6,2.3,5.6),V(0.5,2.2,4.7),V(2.2,2.0,-2.2),V(2.9,2.0,-2.6),54);cardAt=['5 OF 535',320,122,'#ffe36b']});
shot(11,t=>{hideAll();place(snow,-0.8,0.45,0.35);place(off,1.85,-0.35,-0.7);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'wide');pointAt(snow,PUMP);
 camMove(t,11,V(0.15,1.7,4.7),V(0.0,1.8,4.0),V(-0.05,2.05,-1.5),V(-0.05,2.1,-1.6),52);cardAt=['EXCEPTIONS POINT HOME',320,82,'#ffe36b']});
shot(12,t=>{hideAll();place(snow,-1.5,0.1,0.6);place(off,1.7,-0.2,-0.65);place(res,2.7,-1.3,-0.85);idle(snow,t);idle(off,t);idle(res,t);face(snow,'calm');face(off,'calm');face(res,'calm');
 listPaper.visible=true;const lp=Lw(snow,-0.5,1.5,0.4);listPaper.position.copy(lp);arm(snow,'Right',lp.clone().add(V(-0.3,-0.32,0.06)));arm(snow,'Left',lp.clone().add(V(0.28,-0.34,0.02)));
 camMove(t,12,V(-2.4,2.1,4.6),V(-1.9,2.1,3.8),V(0.3,2.05,-1.4),V(0.35,2.1,-1.5),52);cardAt=['7 SEPTEMBER',320,108,'#ffe36b']});
shot(13,t=>{hideAll();place(off,0.45,0.75,-0.2);place(snow,-1.7,-0.4,0.75);idle(off,t);idle(snow,t);face(off,'shout');face(snow,'calm');wave(off,t);
 camMove(t,13,V(2.1,1.75,3.9),V(1.7,1.7,3.1),V(0.15,2.05,-1.2),V(0.05,2.05,-1.3),50,-0.025);cardAt=['CLEANEST PUMP?!',320,100,'#ff7a5c'];bangAt=headC(off).add(V(0.32,0.55,0))});
shot(14,t=>{hideAll();place(snow,-0.95,0.2,0.6);place(off,2.0,-0.5,-0.75);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'wide');
 const u=eio(prog(t,14));handleGroup.position.set(0.34+u*0.55,2.55-u*0.75,0.25*u);handleGroup.rotation.z=-u*0.9;waterStream.visible=u<0.55;
 arm(snow,'Right',V(0.65+0.34+u*0.55+1.15,2.55-u*0.75+0.5,-1.85+0.25*u));
 snapMove(t,14,V(3.1,2.8,2.6),V(2.45,2.6,1.6),V(0.8,2.5,-1.8),V(0.85,2.4,-1.85));cardAt=['8 SEP: HANDLE OFF',320,94,'#ffe36b']});
shot(15,t=>{hideAll();place(snow,-1.6,-0.2,0.7);place(off,1.8,-0.4,-0.7);idle(snow,t);idle(off,t);face(snow,'calm');face(off,'wide');
 handleGroup.position.set(0.95,1.8,0.25);handleGroup.rotation.z=-0.9;waterStream.visible=false;
 camMove(t,15,V(-0.8,2.6,6.0),V(-1.5,2.45,5.0),V(-1.2,2.2,-2.4),V(-1.9,2.2,-2.9),54);graphBoard.visible=true;cardAt=['ALREADY FALLING',320,100,'#ffe36b']});
shot(16,t=>{hideAll();place(off,0.6,0.7,-0.25);place(snow,-1.75,-0.5,0.8);idle(off,t);idle(snow,t);face(off,'shout');face(snow,'calm');wave(off,t);
 handleGroup.position.set(0.95,1.8,0.25);handleGroup.rotation.z=-0.9;waterStream.visible=false;
 dollyZoom(t,16,V(1.6,1.65,3.0),V(2.3,1.85,4.4),V(0.1,2.0,-1.1),V(0.0,2.0,-1.2));graphBoard.visible=true;cardAt=['143 -> 12?!',320,118,'#ff7a5c'];bangAt=headC(off).add(V(0.32,0.55,0))});
shot(17,t=>{hideAll();place(snow,-0.85,0.5,0.35);place(off,1.8,-0.4,-0.7);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'calm');
 handleGroup.position.set(0.95,1.8,0.25);handleGroup.rotation.z=-0.9;waterStream.visible=false;pointAt(snow,V(1.6,2.0,-1.6));
 camMove(t,17,V(0.1,1.65,4.6),V(-0.05,1.75,3.9),V(-0.05,2.05,-1.4),V(-0.1,2.1,-1.5),52);cardAt=['NO MORE DRINKS',320,102,'#ffe36b']});
shot(18,t=>{hideAll();cesspit.visible=true;cesspitSign.visible=true;place(snow,1.15,0.75,0.15);place(off,-1.4,-0.2,0.65);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'wide');pointAt(snow,V(2.9,0.9,-0.6));
 handleGroup.position.set(0.95,1.8,0.25);handleGroup.rotation.z=-0.9;waterStream.visible=false;
 camMove(t,18,V(-0.4,2.4,6.2),V(0.5,2.25,5.2),V(1.3,1.7,-1.2),V(1.7,1.55,-1.0),54);cardAt=['CESSPIT LEAK',320,112,'#ffe36b']});
shot(19,t=>{hideAll();place(off,-1.2,0.45,0.45);place(snow,1.65,-0.45,-0.7);idle(off,t);idle(snow,t);face(off,'wide');face(snow,'calm');pointAt(off,MAP,'Left');
 handleGroup.position.set(0.95,1.8,0.25);handleGroup.rotation.z=-0.9;waterStream.visible=false;
 camMove(t,19,V(-2.5,2.1,4.5),V(-1.95,2.15,3.7),V(0.2,2.1,-1.5),V(0.3,2.15,-1.6),52);cardAt=['PATTERN > HANDLE',320,94,'#ffe36b']});
shot(20,t=>{hideAll();place(snow,-0.9,0.55,0.3);place(off,1.75,-0.35,-0.65);idle(snow,t);idle(off,t);face(snow,'grin');face(off,'grin');pointAt(snow,PUMP);
 handleGroup.visible=false;waterStream.visible=false;
 camMove(t,20,V(0.2,1.35,4.6),V(0.05,1.5,3.95),V(-0.1,2.1,-1.4),V(-0.15,2.15,-1.5),53);cardAt=['REPLICA: NO HANDLE',320,92,'#a8e8b8']});
shot(21,t=>{hideAll();place(snow,-1.2,0.4,0.35);place(off,1.4,0.3,-0.45);place(res,2.6,-0.8,-0.8);idle(snow,t);idle(off,t);idle(res,t);face(snow,'grin');face(off,'grin');face(res,'grin');wave(snow,t);wave(off,t);wave(res,t+0.3);
 handleGroup.visible=false;waterStream.visible=false;
 crowd.forEach((c,i)=>{place(c,-3.6+i*1.05,-2.9-(i%2)*0.8,0.2);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.2,7.0),V(0,3.1,8.8),V(0.2,2.2,-1.9),V(0.2,2.1,-2.3),56);shadowR=14;cardAt=['THE PUMP WITHOUT HANDLE',320,80,'#ffe36b']});
// caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['hundreds','pump','bad','air','soho','because','clustered','london','cholera','broad','clear','suspected','family','door','household','list','snow','pattern','pin','brewery','nobody','well','workhouse','five','exceptions','september','parish','disable','cleanest','handle','honesty','falling','forty-three','twelve','leak','cesspit','feet','replica','subscribe']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,''),S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.74);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,920/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(){if(!cardAt)return;const[text,y,sz,colr]=cardAt,S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
function render(t){let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='snow'&&snow.root.visible)face(snow,'talk');if(sp==='off'&&off.root.visible)face(off,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(SUNDIR,40);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=100;sc.updateProjectionMatrix();
 ALL.forEach((c,i)=>{blobs[i].visible=c.root.visible;blobs[i].position.set(c.root.position.x,c.root.position.y+0.02,c.root.position.z)});post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camera.position.distanceTo(focus);post.bokeh.uniforms.aperture.value=[0,1,8,14].includes(i)?0.013:0.0045;renderer.toneMappingExposure=EXP;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);cardDraw();bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92)}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
