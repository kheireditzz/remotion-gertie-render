
// Video 165 Antikythera — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Elias vs doubter Curator). TANPA Tommy/Raka.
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
const SPEAKER=['elias','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#6f8fae');
scene.fog=new THREE.Fog('#93a9ba',30,110);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#cfe2f5','#8a7350',1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.42;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.05;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
// faces deadpan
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
// cast gaya baru
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.45,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#3a2b26',flatCloth:true,noodle:true,mitten:true};
const elias=SR.build({...base,jacket:'#128a7d',jacket2:'#0b5f56',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['stripes','#e8f2e8'],hat:'cap',hatCol:'#d98a1c'});
const cur=SR.build({...base,jacket:'#f6efe0',jacket2:'#5a3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#43304e'],hat:'beret',hatCol:'#43304e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[elias,cur,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.88);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
// materials
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a6a4c';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#967552':'#7d5f42';g.fillRect(x*64+2,y*64+2,60,60)}},6,6);
const texStone=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a89372';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=['#b8a37e','#98825e','#c4b08a'][i%3];g.beginPath();g.ellipse(rnd()*w,rnd()*h,24+rnd()*50,14+rnd()*26,rnd()*3,0,7);g.fill()}g.strokeStyle='rgba(80,60,35,.55)';for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}},4,2);
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a8a62';g.fillRect(0,0,w,h);for(let i=0;i<2200;i++){g.fillStyle=['#8a7a54','#aa9a70','#7a6c4c'][i%3];g.fillRect(rnd()*w,rnd()*h,4,3)}},10,10);
const texDial=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9973f';g.fillRect(0,0,w,h);const cx=256,cy=256;
 for(let r=238;r>36;r-=22){g.strokeStyle=r%44?'#7a5518':'#5e4010';g.lineWidth=r%44?3:6;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();
  const n=Math.floor(r*0.55);g.fillStyle='#4a3208';for(let i=0;i<n;i++){const a=i/n*6.283;g.save();g.translate(cx+Math.cos(a)*(r-9),cy+Math.sin(a)*(r-9));g.rotate(a+1.57);g.fillRect(-2,-5,4,10);g.restore()}}
 g.fillStyle='#8a5f16';g.beginPath();g.arc(cx,cy,34,0,7);g.fill();});
const texPatina=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#4d6b52';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=['#3d5c46','#62826a','#7a5a30','#2f4a3a','#8a9a6a'][i%5];g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*18,3+rnd()*12,rnd()*3,0,7);g.fill()}},2,2);
const texWood=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a4c28';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=86){g.fillStyle=['#84552e','#6e4423','#7d502a'][((y/86)|0)%3];g.fillRect(0,y,w,84);
 g.strokeStyle='rgba(42,26,12,.65)';g.strokeRect(-2,y,w+4,86);for(let i=0;i<30;i++){g.strokeStyle=`rgba(50,32,16,${0.15+rnd()*0.3})`;g.beginPath();const yy=y+8+rnd()*70;g.moveTo(0,yy);g.bezierCurveTo(w*0.3,yy+rnd()*7-3,w*0.7,yy+rnd()*7-3,w,yy);g.stroke()}}},1,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={floor:mat('#ffffff',0.9,0,texFloor),stone:mat('#ffffff',0.95,0,texStone),sand:mat('#ffffff',1,0,texSand),
 dial:mat('#ffffff',0.38,0.75,texDial),patina:mat('#ffffff',0.95,0.15,texPatina),
 bronze:mat('#b5822e',0.35,0.85),bronze2:mat('#8a5f1c',0.42,0.8),gold:mat('#e0aa3e',0.3,0.9),
 wood:mat('#ffffff',0.9,0,texWood),wood2:mat('#a8743c',0.9,0,texWood),dark:mat('#33261c',0.9),white:mat('#f6f1e4',0.7),
 wall:mat('#a08a68',0.95),wall2:mat('#7d8f88',0.95),rock:mat('#6e7a6a',1),leaf:mat('#3f7a4a',0.95),
 clay:mat('#b56a44',0.95),clay2:mat('#c98a5a',0.95),sea:mat('#1e5a74',0.9),metal:mat('#7a8288',0.45,0.7)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a7aa8');gr.addColorStop(0.55,'#93b4cc');gr.addColorStop(1,'#f2d9ae');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5*scale,M.wood,-0.8*scale,-1.02*scale,-0.05,g);cyl(0.05,0.06,1.5*scale,M.wood,0.8*scale,-1.02*scale,-0.05,g);return g}
// gear berjeruji gigi segitiga (ref fragmen A)
const animGears=[],animPtr=[],bubbles=[],planets=[];
function gear(r,teeth,material,x,y,z,parent,speed=0.5,thick=0.09){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const rim=mesh(new THREE.TorusGeometry(r*0.82,thick,10,40),material,0,0,0,g);
 for(let i=0;i<teeth;i++){const a=i/teeth*Math.PI*2;const t=box(r*0.13,r*0.24,thick*1.25,material,Math.cos(a)*r,Math.sin(a)*r,0,g);t.rotation.z=a-Math.PI/2}
 for(let i=0;i<4;i++){const s=box(r*1.55,thick*1.5,thick*0.9,material,0,0,0,g);s.rotation.z=i*Math.PI/4}
 cyl(r*0.2,r*0.2,thick*2.2,material,0,0,0,g,14).rotation.x=Math.PI/2;
 animGears.push({g,speed});return g}
function dialFace(r,x,y,z,parent){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const d=cyl(r,r,0.06,M.dial,0,0,0,g,40);d.rotation.x=Math.PI/2;
 const ptr=box(r*1.55,0.055,0.05,M.dark,0,0,0.07,g);animPtr.push({g:ptr,speed:0.35});
 sph(0.09,M.gold,0,0,0.09,g);const moon=sph(r*0.17,mat('#e8e2d2',0.5),r*0.55,r*0.3,0.1,g);moon.scale.z=0.55;
 return g}
function device(x,y,z,parent,scale=1,open=true){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
 box(1.35,1.75,0.42,M.wood,0,0.88,0,g);box(1.48,0.1,0.52,M.wood2,0,1.8,0,g);box(1.48,0.12,0.52,M.wood2,0,0.02,0,g);
 box(1.18,1.58,0.06,M.bronze2,0,0.9,0.22,g);
 for(const rx of[-0.52,0.52])for(const ry of[0.18,0.9,1.62])sph(0.035,M.gold,rx,ry,0.27,g);
 box(1.3,0.07,0.5,M.bronze2,0,0.1,0,g);box(1.3,0.07,0.5,M.bronze2,0,1.72,0,g);
 dialFace(0.46,0,1.28,0.27,g);dialFace(0.4,0,0.48,0.27,g);
 gear(0.3,18,M.bronze,-0.42,0.95,0.3,g,0.9,0.05);gear(0.22,14,M.gold,0.45,0.92,0.3,g,-1.3,0.045);gear(0.17,12,M.bronze2,0.05,0.9,0.32,g,1.7,0.04);
 if(open){const door=new THREE.Group();door.position.set(-0.68,0.9,0.24);door.rotation.y=-1.95;g.add(door);
  box(1.3,1.72,0.06,M.wood,0.65,0,0,door);const ins=box(1.1,1.5,0.03,M.dial,0.65,0,0.05,door);}
 const crank=new THREE.Group();crank.position.set(0.74,0.62,0.1);g.add(crank);
 cyl(0.045,0.045,0.34,M.metal,0.14,0,0,crank,10).rotation.z=Math.PI/2;
 box(0.06,0.3,0.06,M.wood2,0.3,-0.12,0.04,crank);cyl(0.06,0.06,0.72,M.wood,0.3,-0.26,0.3,crank,12).rotation.x=Math.PI/2;
 animGears.push({g:crank,speed:1.4,axis:'x'});
 return g}
function lump(x,y,z,parent,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const a=mesh(new THREE.DodecahedronGeometry(0.42),M.patina,0,0.3,0,g);a.scale.set(1.15,0.85,0.8);a.rotation.set(0.4,0.7,0.2);
 const b=mesh(new THREE.DodecahedronGeometry(0.28),M.patina,0.38,0.2,0.18,g);b.rotation.set(1,0.3,0.5);
 gear(0.26,16,M.patina,-0.1,0.42,0.3,g,0.25,0.06);return g}
function amphora(x,z,parent,s=1,tilt=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.z=tilt;parent.add(g);
 const b=sph(0.34,M.clay,0,0.48,0,g);b.scale.set(0.85,1.25,0.85);cyl(0.11,0.17,0.34,M.clay2,0,1.02,0,g,14);
 const lip=mesh(new THREE.TorusGeometry(0.14,0.035,8,20),M.clay,0,1.2,0,g);lip.rotation.x=Math.PI/2;
 for(const sd of[-1,1]){const h=mesh(new THREE.TorusGeometry(0.2,0.035,8,18,Math.PI),M.clay,sd*0.3,0.82,0,g);h.rotation.z=sd>0?-0.5:Math.PI+0.5}
 cyl(0.13,0.09,0.16,M.clay2,0,0.08,0,g,12);return g}
function column(x,z,parent,h=4.6){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 box(0.85,0.32,0.85,M.stone,0,0.16,0,g);cyl(0.34,0.4,h,M.stone,0,h/2+0.3,0,g,18);
 for(let i=0;i<8;i++){const a=i/8*6.283;cyl(0.045,0.045,h,M.white,Math.cos(a)*0.37,h/2+0.3,Math.sin(a)*0.37,g,6)}
 box(0.9,0.34,0.9,M.stone,0,h+0.47,0,g);return g}
// SET A museum
const museum=new THREE.Group();scene.add(museum);
{const fl=mesh(new THREE.CircleGeometry(30,40),M.floor,0,-0.02,-3,museum);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(19,7.5,0.5,M.wall2,0,3.75,-9.2,museum);box(0.5,7.5,17,M.wall,-8.6,3.75,-2,museum);box(0.5,7.5,17,M.wall,8.6,3.75,-2,museum);
 for(let i=0;i<4;i++){const x=-6.3+i*4.2;box(2.4,4.4,0.14,mat('#cfe0ea',0.25,0.2),x,3.9,-8.9,museum);box(2.6,0.18,0.2,M.wood,x,6.18,-8.85,museum);box(0.14,4.4,0.18,M.wood,x,3.9,-8.85,museum)}
 column(-6.8,-6.5,museum);column(6.8,-6.5,museum);column(-6.8,1.5,museum,4.2);column(6.8,1.5,museum,4.2);
 // meja tengah + device hero + lump
 box(4.6,0.18,1.7,M.wood2,0,0.92,-2.1,museum);for(const sx of[-2,-0.7,0.7,2])box(0.16,0.92,1.4,M.wood,sx,0.46,-2.1,museum);
 const heroDev=device(-0.45,1.0,-2.3,museum,0.88);heroDev.rotation.y=-0.55;lump(1.45,1.0,-2.2,museum,0.85);
 gear(0.85,24,M.patina,-4.4,2.5,-7.6,museum,0.22,0.13);gear(0.55,18,M.bronze,4.5,2.9,-7.6,museum,-0.35,0.1);gear(0.42,16,M.gold,5.6,1.8,-7.6,museum,0.5,0.09);
 // vitrine fragmen
 for(let i=0;i<3;i++){const x=-4.6+i*4.6;box(1.7,0.9,0.9,M.wood,x,0.45,-5.6,museum);
  const glass=box(1.55,1.15,0.8,new THREE.MeshStandardMaterial({color:'#bcd8e8',transparent:true,opacity:0.28,roughness:0.15}),x,1.5,-5.6,museum);glass.castShadow=false;
  lump(x,0.95,-5.6,museum,0.62)}
 board('2,000 YEARS',-3.1,2.75,-6.4,0.14,1.0,museum,'SHIPWRECK COMPUTER');
 board('30 GEARS',3.4,2.6,-6.3,-0.14,0.95,museum,'BRONZE');
 board('ATHENS',0,3.4,-6.6,0,0.95,museum,'FRAGMENTS');
 board('ECLIPSE',6.9,2.4,-1.2,-0.9,0.9,museum,'PREDICTED');
 for(let i=0;i<10;i++)amphora(-7.4+rnd()*1.4,-6+rnd()*7,museum,0.75+rnd()*0.4);
 for(let i=0;i<8;i++){const sc=cyl(0.055,0.055,0.8,mat('#e8dcc0',0.9),3.6+rnd()*3.6,0.1,-0.5+rnd()*2.5,museum,10);sc.rotation.z=Math.PI/2;sc.rotation.y=rnd()*3}
 // gerhana di jendela tengah (setup D)
 const ecl=new THREE.Group();ecl.position.set(0,4.35,-8.75);museum.add(ecl);
 const sunD=sph(0.95,new THREE.MeshBasicMaterial({color:'#ffd76a'}),0,0,0,ecl);sunD.scale.z=0.12;sunD.castShadow=false;
 const corona=mesh(new THREE.TorusGeometry(1.02,0.09,10,44),new THREE.MeshBasicMaterial({color:'#fff0b0'}),0,0,0.03,ecl);corona.castShadow=false;
 const moonD=sph(0.88,mat('#1c1a24',1),0.28,0.1,0.09,ecl);moonD.scale.z=0.14;moonD.castShadow=false;
 window.__moon=moonD;
 // cincin CT lab
 const ct=new THREE.Group();ct.position.set(4.9,0,-3.4);ct.rotation.y=-0.5;museum.add(ct);
 box(1.9,0.85,1.1,mat('#b9c6cc',0.7),0,0.43,0,ct);const ring=mesh(new THREE.TorusGeometry(0.95,0.24,14,40),mat('#dfe8ee',0.5),0,1.85,0,ct);
 const ring2=mesh(new THREE.TorusGeometry(0.95,0.07,10,40),mat('#2fb3a6',0.4),0,1.85,0.22,ct);
 lump(4.9,0.9,-3.4,museum,0.55);
 box(1.5,1.05,0.08,M.dark,-5.1,2.2,-4.2,museum).rotation.y=0.45;
 const scr=box(1.34,0.9,0.04,new THREE.MeshBasicMaterial({color:'#173a4a'}),-5.06,2.2,-4.14,museum);scr.rotation.y=0.45;scr.castShadow=false;
 gear(0.34,16,new THREE.MeshBasicMaterial({color:'#7fe8d8'}),-5.02,2.2,-4.08,museum,0.8,0.04).rotation.y=0.45;
 // planet ghost rings (belum pasti)
 const pg=new THREE.Group();pg.position.set(-4.7,2.9,-3.2);museum.add(pg);window.__planets=pg;
 const pcols=['#c9a87a','#e8d9a8','#3f8de0','#e5483a','#d9b47a'];
 for(let i=0;i<5;i++){const r=0.42+i*0.3;const ringP=mesh(new THREE.TorusGeometry(r,0.022,8,44),new THREE.MeshStandardMaterial({color:pcols[i],transparent:true,opacity:0.65,roughness:0.4}),0,0,0,pg);ringP.rotation.x=1.15;ringP.castShadow=false;
  const b=sph(0.11+i*0.018,mat(pcols[i],0.45),r,0,0,pg);planets.push({b,r,sp:0.5-i*0.07,ph:i*1.3,parent:pg})}
 sph(0.2,new THREE.MeshBasicMaterial({color:'#ffd76a'}),0,0,0,pg);
}
// SET B dasar laut kapal karam x+40
const sea=new THREE.Group();sea.position.x=40;scene.add(sea);
{const fl=mesh(new THREE.CircleGeometry(32,40),M.sand,0,-0.05,0,sea);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(30,15,0.6,M.sea,0,6,-13,sea);
 for(let i=0;i<7;i++){const ray=box(1.1,13,0.05,new THREE.MeshBasicMaterial({color:'#bfe8f2',transparent:true,opacity:0.16,depthWrite:false}),-9+i*3,6.5,-9+i*0.4,sea);ray.rotation.z=0.32;ray.castShadow=false}
 // lambung kapal
 const hull=new THREE.Group();hull.position.set(0,0,-5.5);hull.rotation.z=0.1;sea.add(hull);
 for(let i=0;i<6;i++){const p=box(11-i*0.7,0.55,0.24,M.wood,0,0.5+i*0.52,0,hull);p.rotation.y=(i%2?0.05:-0.05)}
 for(let i=0;i<9;i++)box(0.3,3.4,0.3,M.wood2,-4.6+i*1.15,1.8,0.25,hull).rotation.z=(rnd()-0.5)*0.24;
 cyl(0.16,0.22,7.5,M.wood,1.8,4.6,-0.4,hull,12).rotation.z=0.34;
 box(4.6,0.16,0.16,M.wood2,0.4,6.9,-0.7,hull).rotation.z=0.18;
 const sail=box(3.6,2.6,0.05,mat('#d9c9a8',1),0.5,5.4,-0.75,hull);sail.rotation.z=0.16;
 lump(0.4,0.1,-2.6,sea,1.25);device(-3.4,0.05,-3.2,sea,0.9).rotation.z=0.5;
 for(let i=0;i<16;i++)amphora(-7+rnd()*14,-4.5+rnd()*5.5,sea,0.8+rnd()*0.55,(rnd()-0.5)*0.9);
 for(let i=0;i<22;i++){const r=mesh(new THREE.DodecahedronGeometry(0.25+rnd()*0.6),M.rock,-9+rnd()*18,0.25,-7+rnd()*10,sea);r.rotation.set(rnd()*3,rnd()*3,0)}
 for(let i=0;i<46;i++){const w=mesh(new THREE.ConeGeometry(0.11,1.1+rnd()*1.3,6),M.leaf,-9+rnd()*18,0.6,-7+rnd()*10,sea);w.rotation.z=(rnd()-0.5)*0.6}
 // patung perunggu karam
 const st=new THREE.Group();st.position.set(5.4,0,-3.6);st.rotation.z=0.55;sea.add(st);
 const torso=sph(0.55,M.patina,0,1.5,0,st);torso.scale.set(0.85,1.35,0.7);sph(0.34,M.patina,0,2.55,0,st);
 cyl(0.14,0.11,1.5,M.patina,-0.72,1.7,0,st,10).rotation.z=0.7;cyl(0.14,0.11,1.5,M.patina,0.72,1.9,0,st,10).rotation.z=-1.9;
 cyl(0.17,0.13,1.7,M.patina,-0.3,0.35,0,st,10);cyl(0.17,0.13,1.7,M.patina,0.32,0.3,0,st,10);
 board('1901',-4.8,2.5,-6.2,0.25,1.0,sea,'ANTIKYTHERA');
 for(let i=0;i<34;i++){const b=sph(0.05+rnd()*0.1,new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:0.55,roughness:0.1}),-7+rnd()*14,rnd()*6,-6+rnd()*8,sea);b.castShadow=false;bubbles.push({b,y0:b.position.y,sp:0.25+rnd()*0.5})}
}
// SET C workshop Yunani x-40
const shop=new THREE.Group();shop.position.x=-40;scene.add(shop);
{const fl=mesh(new THREE.CircleGeometry(30,40),M.stone,0,-0.02,-3,shop);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(19,7.5,0.5,M.stone,0,3.75,-9.2,shop);
 const ped=mesh(new THREE.ConeGeometry(7.6,2.2,4),M.clay2,0,8.4,-9.0,shop);ped.rotation.y=Math.PI/4;ped.scale.set(1.35,1,0.28);
 for(let i=0;i<5;i++)column(-7.2+i*3.6,-7.4,shop,5.2);
 column(-7.6,0.5,shop,4.4);column(7.6,0.5,shop,4.4);
 box(5.2,0.18,1.9,M.wood2,0,0.95,-2.4,shop);for(const sx of[-2.2,-0.8,0.8,2.2])box(0.18,0.95,1.5,M.wood,sx,0.48,-2.4,shop);
 device(0,1.04,-2.7,shop,1.15);
 gear(0.7,22,M.bronze,-3.6,1.5,-2.2,shop,0.45,0.11);gear(0.5,18,M.gold,3.7,1.35,-2.3,shop,-0.6,0.09);gear(0.38,16,M.bronze2,2.8,2.3,-2.6,shop,0.85,0.08);
 for(let i=0;i<12;i++)gear(0.16+rnd()*0.18,12+Math.floor(rnd()*8),i%2?M.bronze:M.gold,-4.6+rnd()*9.2,1.35+rnd()*0.5,-3.1+rnd()*0.7,shop,(rnd()-0.5)*1.6,0.05);
 for(let i=0;i<10;i++)amphora(-7.6+rnd()*2.2,-5.5+rnd()*6,shop,0.85+rnd()*0.4);
 for(let i=0;i<8;i++)amphora(5.8+rnd()*2.2,-5.5+rnd()*6,shop,0.85+rnd()*0.4);
 board('GREECE',-3.4,3.1,-6.5,0.15,1.0,shop,'2,000 YEARS AGO');
 board('223 MONTHS',3.6,2.9,-6.4,-0.15,0.95,shop,'ECLIPSE SPIRAL');
 for(let i=0;i<14;i++){const sc=cyl(0.055,0.055,0.85,mat('#e8dcc0',0.9),-4.5+rnd()*9,1.12,-1.8+rnd()*1.1,shop,10);sc.rotation.z=Math.PI/2;sc.rotation.y=rnd()*3}
 for(let i=0;i<16;i++){const t=box(0.5,0.06,0.16,M.metal,-4.8+rnd()*9.6,1.08,-1.9+rnd()*1.2,shop);t.rotation.y=rnd()*3}
}
// camera + shots
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){window.__roll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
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
  b.rotation.x = -Math.PI/2; b.position.y = 0.03; b.renderOrder = 2; scene.add(b); return b; });
function updateBlobs(){ ALL.forEach((c,i)=>{ blobs[i].visible = c.root.visible;
  blobs[i].position.x = c.root.position.x + 0.07; blobs[i].position.z = c.root.position.z + 0.05; }); }
// director: establish crane-down 24-28mm -> hero low-angle 38mm push-in DOF -> OTS insert ->
// ECU snap-zoom aksi -> whip-pan 0,28dtk+roll antar reaksi -> dolly-zoom Dutch 'oh no'. Shot 2-3,5dtk.
const CRANE=[3, 6], SNAP=[2, 5, 8], WHIP=[1, 7, 13], DOLLY=10;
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
const CHARMAP={ elias:elias, cur:cur };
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

function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.95,-0.2,1.35,-1.3,0.35,-0.65);idle(elias,t);idle(cur,t);pointAt(elias,V(-0.55,1.9,-2.25));face(elias,'grin');face(cur,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.6+i*1.1,-2.8-i*0.6,-0.5);idle(c,t);face(c,'wide')});
 camMove(t,0,V(-0.15,1.3,4.35),V(-0.2,1.38,3.7),V(-0.25,1.4,-1.1),V(-0.3,1.45,-1.2),46);shadowR=11;cardAt=['2,000 YEARS',300,118,'#ffe36b']});
shot(1,t=>{hideAll();duo(-0.9,-1.2,0.85,-0.35,-0.5,2.3);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');pointAt(cur,V(1.55,1.4,-2),'Left');
 camMove(t,1,V(2.0,1.55,2.7),V(1.6,1.5,2.15),V(0.35,1.3,-1),V(0.25,1.3,-1.1),42);shadowR=9;bangAt=headC(cur).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(elias,-1.45,-0.65,0.6);idle(elias,t);face(elias,'grin');pointAt(elias,V(-0.55,1.9,-2.25));
 place(cur,1.25,-1.5,-0.75);idle(cur,t);face(cur,'wide');
 camMove(t,2,V(0.9,1.85,3.4),V(0.4,1.75,2.45),V(-0.7,1.75,-2.1),V(-0.72,1.8,-2.2),42);shadowR=8;cardAt=['30 GEARS',310,112,'#ffe36b']});
shot(3,t=>{hideAll();duo(38.6,0.9,40.9,0.1,0.55,-0.75);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40.4,0.6,-2.6));
 crowd.slice(0,3).forEach((c,i)=>{place(c,37.6+i*0.4,-1.8-i*1.2,0.45);SR.clipAt(c,'walk',t*1.2+i);face(c,'calm')});
 camMove(t,3,V(40.2,3.0,7.4),V(40.1,2.3,5.7),V(40,1.2,-2.4),V(40,1.25,-2.6),50);shadowR=14});
shot(4,t=>{hideAll();duo(-1.3,-0.9,0.75,-0.4,0.55,-0.85);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camMove(t,4,V(-2.4,1.7,3.4),V(-1.9,1.6,2.8),V(0,1.45,-1.4),V(-0.1,1.45,-1.5),44);shadowR=10});
shot(5,t=>{hideAll();place(elias,0.45,-1.15,-2.2);idle(elias,t);face(elias,'grin');
 const a=t*1.4,gy=-0.26*Math.cos(a)-0.3*Math.sin(a),gz=-0.26*Math.sin(a)+0.3*Math.cos(a);
 const cp=V(1.04,0.62+gy,0.1+gz).multiplyScalar(0.88).applyAxisAngle(V(0,1,0),-0.55).add(V(-0.45,1.0,-2.3));
 arm(elias,'Right',cp.clone().add(V(0.12,0.16,-0.12)),dirW(elias,-1,-0.4,0.2)); /*overshoot: mitten mendarat di gagang*/arm(elias,'Left',V(0.45,1.12,-1.25));
 place(cur,-1.9,-1.3,0.7);idle(cur,t);face(cur,'wide');
 camMove(t,5,V(3.1,2.0,0.9),V(2.8,1.95,0.45),V(0.15,1.3,-1.55),V(0.1,1.32,-1.58),44);shadowR=8});
shot(6,t=>{hideAll();duo(-41.7,-0.7,-38.6,-1.1,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-40,2.2,-2.7));
 crowd.slice(0,4).forEach((c,i)=>{place(c,-43.2+i*1.6,-4.6-(i%2)*0.7,0.25);idle(c,t);face(c,'calm')});
 camMove(t,6,V(-40,2.9,7.2),V(-40,2.3,5.6),V(-40,1.5,-2.4),V(-40,1.55,-2.6),50);shadowR=14});
shot(7,t=>{hideAll();duo(-1.15,-1.2,0.65,-0.45,-0.55,2.55);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camMove(t,7,V(1.9,1.55,2.5),V(1.5,1.5,1.9),V(0,1.4,-1),V(-0.1,1.4,-1.1),41,0.025);shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0))});
shot(8,t=>{hideAll();place(elias,-43.9,-0.9,0.8);idle(elias,t);face(elias,'grin');pointAt(elias,V(-43.6,1.5,-2.2));
 place(cur,-38.3,-1.2,-0.85);idle(cur,t);face(cur,'wide');
 camMove(t,8,V(-41.4,1.8,2.8),V(-42.2,1.7,1.7),V(-43.2,1.45,-1.9),V(-43.5,1.5,-2.1),42);shadowR=9});
shot(9,t=>{hideAll();duo(-1.45,-0.7,1.05,-1.15,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-0.55,1.5,-2.25));
 camMove(t,9,V(0.6,2.05,4.0),V(0.2,1.95,3.1),V(-0.68,1.6,-2.1),V(-0.7,1.6,-2.2),45);shadowR=9;cardAt=['223 MONTHS',305,104,'#ffe36b']});
shot(10,t=>{hideAll();duo(-1.2,-0.5,0.95,-0.9,0.35,-0.55);idle(elias,t);idle(cur,t);face(cur,'wide');face(elias,'calm');pointAt(cur,V(0,4.35,-8.7),'Left');
 camMove(t,10,V(0.2,1.5,4.6),V(0,1.75,3.7),V(0,2.1,-3),V(0,2.35,-3.6),48);shadowR=12;bangAt=headC(cur).add(V(0.3,0.55,0))});
shot(11,t=>{hideAll();place(elias,-1.75,-0.85,0.65);idle(elias,t);face(elias,'grin');pointAt(elias,V(-0.55,1.45,-2.25));
 place(cur,1.15,-1.35,-0.75);idle(cur,t);face(cur,'wide');
 const a=lerp(-0.5,0.4,eio(prog(t,11)));look(V(Math.sin(a)*5.4,1.95,Math.cos(a)*5.4-0.6),V(-0.3,1.6,-2),44);shadowR=10});
shot(12,t=>{hideAll();duo(3.4,-1.6,5.9,-1.9,0.7,-0.8);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(4.9,1.9,-3.4));
 camMove(t,12,V(4.6,2.2,3.6),V(4.65,2.0,2.6),V(4.8,1.6,-2.8),V(4.85,1.65,-3.1),46);shadowR=11;cardAt=['X-RAY',315,118,'#7fe8d8']});
shot(13,t=>{hideAll();duo(-3.4,-1.0,-1.4,-1.7,0.55,-0.65);idle(elias,t);idle(cur,t);face(cur,'wide');face(elias,'calm');pointAt(cur,V(-4.7,2.9,-3.2),'Left');
 camMove(t,13,V(-1.8,2.0,3.4),V(-2.2,2.0,2.6),V(-3.6,2.0,-2.6),V(-3.9,2.1,-2.9),45);shadowR=10;bangAt=headC(cur).add(V(0.3,0.55,0));cardAt=['5 PLANETS?',300,100,'#ffe36b']});
shot(14,t=>{hideAll();duo(-3.2,-0.75,-1.25,-1.55,0.5,-0.7);idle(elias,t);idle(cur,t);face(elias,'calm');face(cur,'calm');wave(elias,t);
 camMove(t,14,V(-0.7,1.7,3.2),V(-1.1,1.7,2.5),V(-3.1,1.9,-2.4),V(-3.4,2.0,-2.7),44);shadowR=10;cardAt=['PROBABLY',315,104,'#ffffff']});
shot(15,t=>{hideAll();duo(-0.7,0.6,0.85,0.15,0.25,-0.45);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(0,3.2,-7));
 crowd.forEach((c,i)=>{place(c,-3.8+i*1.25,-0.9-(i%2)*1.1,0.12);idle(c,t);face(c,i%2?'grin':'wide')});
 camMove(t,15,V(0,2.5,8.4),V(0,4.3,10.6),V(0,1.6,-3),V(0,1.5,-3.8),50);shadowR=15;cardAt=['1,000 YEARS',300,104,'#ffe36b']});
shot(16,t=>{hideAll();duo(-1.15,-0.85,0.8,-0.55,0.6,-0.8);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(-0.55,1.9,-2.25),'Left');
 camMove(t,16,V(1.95,1.55,3.2),V(1.55,1.5,2.55),V(-0.1,1.45,-1.3),V(-0.2,1.45,-1.4),43);shadowR=10});
shot(17,t=>{hideAll();duo(-0.85,-0.55,1.05,-1.35,0.35,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(0,4.2,-8.7));
 camMove(t,17,V(0.25,0.95,3.2),V(0.05,1.1,2.65),V(-0.35,1.65,-1.4),V(-0.4,1.75,-1.6),45);shadowR=11;cardAt=['SKY IN A BOX',300,96,'#ffe36b']});
shot(18,t=>{hideAll();duo(-1.5,-2.6,1.5,-2.7,0.5,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.2+i*0.5,-4.2-i*0.4,0.4);idle(c,t);face(c,'calm')});
 camMove(t,18,V(0,2.4,5.2),V(0,3.3,7.0),V(0,1.5,-4.2),V(0,1.45,-4.6),49);shadowR=13});
shot(19,t=>{hideAll();duo(-1.6,-0.6,1.1,-1.1,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(1.55,1.4,-2),'Left');
 camMove(t,19,V(-2.2,1.6,3.3),V(-1.75,1.55,2.65),V(0.1,1.45,-1.5),V(0,1.45,-1.6),44);shadowR=10});
shot(20,t=>{hideAll();duo(-0.75,-0.65,1.0,-1.5,0.3,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(-0.55,1.9,-2.25));
 camMove(t,20,V(0.2,1.05,3.15),V(0.02,1.18,2.6),V(-0.4,1.5,-1.2),V(-0.45,1.55,-1.3),45);shadowR=11});
shot(21,t=>{hideAll();duo(-0.8,0.35,0.9,-0.15,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-0.9-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.0,6.6),V(0,3.4,9.4),V(0,1.6,-2.4),V(0,1.55,-3.2),50);shadowR=14;cardAt=['SHIPWRECK COMPUTER',295,82,'#ffe36b']});
// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['computer','lump','because','thirty','gears','eclipses','sponge','divers','antikythera','shoebox','crank','sun','moon','greek','craftsmen','precise','teeth','spiral','twenty-three','vanish','solar','lunar','glyphs','x-ray','inscriptions','planets','probably','reconstructed','thousand','analog','bronze','electricity','sky','athens','eclipse','machine','genius','waiting','subscribe','shipwreck']);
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
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);director(t,i);if(i!==5)dialogueFrame(t,i); /*PERBAIKAN 13Des: shot engkol ECU aksi, bukan closeup dialog*/if(window.__auditOnly){window.__lastAudit=auditState(t,i);return ''}
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='elias'&&elias.root.visible)face(elias,'talk');if(sp==='cur'&&cur.root.visible)face(cur,'talk')}
 ALL.forEach(c=>SR.updateLimbs(c)); /*PERBAIKAN 13Des: noodle tube karakter tersembunyi harus ikut hilang*/
 animGears.forEach(o=>{if(o.axis==='x')o.g.rotation.x=t*o.speed;else o.g.rotation.z=t*o.speed});
 animPtr.forEach(o=>{o.g.rotation.z=-t*o.speed});
 bubbles.forEach(o=>{o.b.position.y=0.3+((o.y0+t*o.sp)%6.2)});
 planets.forEach(o=>{const a=t*o.sp+o.ph;o.b.position.set(Math.cos(a)*o.r,Math.sin(a)*o.r*0.32,Math.sin(a)*o.r*0.55)});
 if(window.__moon)window.__moon.position.x=0.28+Math.sin(t*0.45)*0.22;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
