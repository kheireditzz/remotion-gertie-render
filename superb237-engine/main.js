// Video 237 Superb Bird-of-Paradise Super-Black Cape Oval — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["mara", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "theo", "mara", "narr", "theo", "mara", "mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#9ab894');
scene.fog=new THREE.Fog('#8aa88a',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.3;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
// inga=pahlawan engineer oranye hi-vis+cap, theo=peragu kapten navy+beret
const mara=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const theo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[mara,theo,...crowd];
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
let seed=199;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a6e');gr.addColorStop(0.55,'#a8b89a');gr.addColorStop(1,'#f0c890');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<7;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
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





// ===== Video 223 sets ref ref-photos/: pangolin sisik coklat tumpang-tindih, moncong pucat, ekor panjang, hutan =====
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#101014';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.strokeStyle=['#050507','#1c2a30','#0a3a44','#123a2e'][i%4];g.globalAlpha=0.7;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+6-rnd()*12,y+16+rnd()*22);g.stroke()}g.globalAlpha=1},2,2);
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a5c34';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#5e843e','#3e5c28','#74a04c','#8a7a44'][i%4];g.globalAlpha=0.6;
  g.fillRect(rnd()*w,rnd()*h,3,8+rnd()*16)}g.globalAlpha=1},8,8);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#6e5638','#463420','#82704a'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,0,3+rnd()*6,h)}g.globalAlpha=1},2,3);
const MM={feather:mat('#ffffff',0.92,0,texFeather),feather2:mat('#ffffff',0.98,0,texFeather),belly:mat('#6e5638',0.92),scale2:mat('#0a6a7a',0.35,0.55),scale3:mat('#12b8c8',0.3,0.6),snout:mat('#14100c',0.55),tongue:mat('#e86a8a',0.45),mound:mat('#5e7a3a',0.98),mound2:mat('#44602e',0.98),ant:mat('#050507',0.98),claw:mat('#2a2a30',0.6),bill:mat('#ffffff',0.95,0,texFeather),billDark:mat('#0c0c10',0.7),legDark:mat('#1c1c22',0.85),eyeY:mat('#0a0a0c',0.25),lung:mat('#7a5c38',0.92),lung2:mat('#c8a878',0.92),pap:mat('#3e7a34',0.95),pap2:mat('#5e9a44',0.95),water:mat('#2e5f5a',0.18),mud:mat('#4a5c34',0.98),chick:mat('#8a6a44',0.92),nest:mat('#7a6a44',0.98),pink:mat('#e8b8d8',0.7),lemurFace:mat('#f8f4ea',0.92),lemurDark:mat('#232026',0.9),tealGlow:new THREE.MeshStandardMaterial({color:'#0fb8c8',roughness:0.3,metalness:0.5,emissive:'#065a66',emissiveIntensity:0.55}),ray:new THREE.MeshStandardMaterial({color:'#ffe89a',roughness:0.4,emissive:'#cc9a20',emissiveIntensity:1.1,transparent:true,opacity:0.85}),
 face:mat('#d8c090',0.9),beak:mat('#e8e0c8',0.55),beakTip:mat('#9aa0a4',0.5),black:mat('#17141a',0.5),
 ground:mat('#ffffff',0.98,0,texGround),bark:mat('#ffffff',0.95,0,texBark),wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),
 leaf:mat('#3e7a34',0.95),leaf2:mat('#5e9a44',0.95),leaf3:mat('#2e5c28',0.95),fern:mat('#4e9440',0.95),
 rock:mat('#8a8a7e',0.95),rock2:mat('#6e6e62',0.95),tan:mat('#a8905c',0.95),red:mat('#c83a2e',0.6),
 orange:mat('#e86a10',0.6),yellow:mat('#f2b81c',0.6),white:mat('#f8f2e4',0.65),grey:mat('#8a9094',0.8),
 gold:mat('#c9a227',0.35,0.7),steel:mat('#4a5258',0.4,0.75),dark:mat('#3a2a1c',0.9),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 scent:new THREE.MeshStandardMaterial({color:'#ffe8a8',transparent:true,opacity:0.32,roughness:1,emissive:'#cc9a20',emissiveIntensity:0.5}),
 lantern:new THREE.MeshStandardMaterial({color:'#ffd98a',roughness:0.4,emissive:'#ff9a20',emissiveIntensity:1.4}),
 moon:new THREE.MeshStandardMaterial({color:'#fdf6d8',roughness:0.6,emissive:'#e8d898',emissiveIntensity:0.9})};
const bobLeaves=[],beetles=[],ripples=[],heatBalls=[];
function superb(parent,x,y,z,s=1,ry=0,mode='display'){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 // mode: display (black oval cape + blue shield), perch (male), female (brown barred)
 const female=mode==='female';
 if(mode==='display'){
  const cape=sph(0.78,MM.ant,0,0.78,0,g);cape.scale.set(1.18,1.02,0.52);
  const cape2=sph(0.7,MM.feather2,0,0.74,0.1,g);cape2.scale.set(1.12,0.96,0.5);
  // iridescent crown patch + breast shield crescent (the blue smile)
  const crown=sph(0.3,MM.tealGlow,0,1.28,0.34,g);crown.scale.set(1.05,0.3,0.48);
  const shield=sph(0.52,MM.tealGlow,0,0.52,0.36,g);shield.scale.set(1.02,0.44,0.4);
  const shield2=sph(0.4,MM.scale3,0,0.44,0.44,g);shield2.scale.set(1.0,0.5,0.36);
  sph(0.055,MM.eyeY,-0.17,1.12,0.42,g);sph(0.055,MM.eyeY,0.17,1.12,0.42,g);
  sph(0.018,MM.white,-0.15,1.16,0.47,g);sph(0.018,MM.white,0.19,1.16,0.47,g);
  const beak=mesh(new THREE.ConeGeometry(0.07,0.3,10),MM.snout,0,1.0,0.48,g);beak.rotation.x=Math.PI/2;
  // tail snapping behind, legs+feet gripping log
  for(let i=0;i<5;i++){const tf=box(0.09,0.02,0.85,MM.ant,(i-2)*0.09,0.3,-0.55,g);tf.rotation.x=0.5;tf.rotation.y=(i-2)*0.14}
  for(const sd of[-1,1]){cyl(0.035,0.045,0.42,MM.legDark,sd*0.22,0.12,0.12,g,8);
   for(let ti=-1;ti<=1;ti++){const toe=cyl(0.018,0.024,0.3,MM.legDark,sd*0.22+ti*0.09,-0.06,0.28,g,6);toe.rotation.x=Math.PI/2.3;toe.rotation.y=ti*0.45}}
 }else{
  const bodyG=new THREE.Group();bodyG.position.set(0,0.52,0);bodyG.rotation.x=-0.28;g.add(bodyG);
  const body=sph(0.46,female?MM.lung:MM.feather2,0,0,-0.05,bodyG);body.scale.set(0.8,0.88,1.5);
  if(female){for(let i=0;i<6;i++){const bar=box(0.52,0.05,0.09,MM.snout,0,-0.3+i*0.02,0.42-i*0.14,bodyG);bar.rotation.x=-0.5}
   const bellyF=sph(0.34,MM.lung2,0,-0.24,0.14,bodyG);bellyF.scale.set(0.72,0.62,1.25)}
  else{const shield=sph(0.36,MM.tealGlow,0,-0.08,0.52,bodyG);shield.scale.set(0.85,1.15,0.55);
   const shield2=sph(0.28,MM.scale3,0,-0.22,0.6,bodyG);shield2.scale.set(0.8,1.0,0.45)}
  for(const sd of[-1,1]){const wing=sph(0.34,female?MM.chick:MM.ant,sd*0.34,0.12,-0.28,bodyG);wing.scale.set(0.32,0.75,1.7);wing.rotation.z=sd*0.18}
  const headG=new THREE.Group();headG.position.set(0,0.52,0.66);bodyG.add(headG);
  const head=sph(0.27,female?MM.chick:MM.feather2,0,0,0,headG);head.scale.set(0.88,0.92,1.05);
  if(!female){const crown=sph(0.22,MM.tealGlow,0,0.17,0.08,headG);crown.scale.set(0.95,0.5,1.05)}
  const beak=mesh(new THREE.ConeGeometry(0.065,0.34,10),MM.snout,0,-0.02,0.36,headG);beak.rotation.x=Math.PI/2;
  for(const sd of[-1,1]){sph(0.045,MM.eyeY,sd*0.16,0.07,0.2,headG);sph(0.015,MM.white,sd*0.17,0.1,0.24,headG)}
  for(let i=0;i<5;i++){const tf=box(0.1,0.02,1.05,female?MM.chick:MM.ant,(i-2)*0.08,-0.12,-1.05,bodyG);tf.rotation.x=0.38;tf.rotation.y=(i-2)*0.1}
  for(const sd of[-1,1]){cyl(0.032,0.042,0.5,MM.legDark,sd*0.18,-0.62,0.22,bodyG,8);
   for(let ti=-1;ti<=1;ti++){const toe=cyl(0.016,0.022,0.28,MM.legDark,sd*0.18+ti*0.08,-0.88,0.36,bodyG,6);toe.rotation.x=Math.PI/2.3;toe.rotation.y=ti*0.45}}
 }
 const sh=mesh(new THREE.CircleGeometry(0.85,26),new THREE.MeshBasicMaterial({color:'#0e1c10',transparent:true,opacity:0.4,depthWrite:false}),0,-y+0.05,0,g);
 sh.rotation.x=-Math.PI/2;sh.castShadow=false;sh.scale.y=1.4;
 return g}
function macroFeather(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 // giant feather: shaft + tilted barbule spikes with deep cavities + light rays trapped
 const shaft=cyl(0.07,0.11,4.6,MM.snout,0,0,0,g,10);shaft.rotation.z=0.5;
 for(let i=0;i<26;i++){const u=i/25,px=-1.05+u*2.1,py=-1.9+u*3.8;
  for(const sd of[-1,1]){for(let j=0;j<3;j++){const barb=mesh(new THREE.ConeGeometry(0.055,0.95-j*0.14,7),MM.ant,px+sd*(0.42+j*0.3),py+0.18-j*0.1,-0.05+j*0.08,g);
   barb.rotation.z=sd*(1.05+j*0.16);barb.rotation.x=0.35}}}
 // light rays entering, bouncing, fading inside cavities
 for(let i=0;i<7;i++){const rx=-1.5+i*0.5;
  const ray=cyl(0.028,0.028,1.7,MM.ray,rx,2.6,0.55,g,6);ray.rotation.z=0.42;ray.castShadow=false;
  const bounce=cyl(0.02,0.02,0.8,MM.ray,rx+0.42,1.35,0.55,g,6);bounce.rotation.z=-0.7;bounce.castShadow=false;
  const dot=sph(0.07,MM.ray,rx+0.68,0.95,0.55,g);dot.castShadow=false}
 board('TILTED BARBULES = LIGHT TRAP',0,3.1,-0.6,0,0.95,g,'BOUNCE, ABSORB, VANISH');
 return g}
function hatProp(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.05,0.06,1.5,MM.wood,0,-0.75,0,g,8);
 const brim=cyl(0.85,0.9,0.07,MM.lung2,0,0.05,0,g,28);
 const crown=cyl(0.46,0.54,0.55,MM.lung2,0,0.36,0,g,24);
 cyl(0.56,0.56,0.14,MM.red,0,0.16,0,g,24);
 for(let i=0;i<7;i++){const a=-0.7+i*0.23,pl=box(0.09,1.15,0.02,i%2?MM.tealGlow:MM.ant,Math.sin(a)*0.62,0.85,Math.cos(a)*0.2-0.25,g);
  pl.rotation.z=-a*0.75;pl.rotation.x=-0.3}
 return g}
function bigTree(parent,x,z,s=1,lean=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.z=lean;parent.add(g);
 const trunk=cyl(0.42,0.72,7.5,MM.bark,0,3.75,0,g,14);
 for(let i=0;i<5;i++){const a=i/5*6.28,root=box(0.22,1.7,1.15,MM.bark,Math.cos(a)*0.75,0.65,Math.sin(a)*0.75,g);root.rotation.y=-a;root.rotation.x=Math.sin(a)*0.35;root.rotation.z=-Math.cos(a)*0.35}
 for(let i=0;i<4;i++){const a=i*1.7+0.6,br=cyl(0.13,0.24,3.4,MM.bark,Math.cos(a)*1.35,6.1+i*0.45,Math.sin(a)*1.35,g,10);
  br.rotation.z=Math.cos(a)*1.05;br.rotation.x=-Math.sin(a)*1.05}
 for(let i=0;i<9;i++){const a=rnd()*6.28,r=1.2+rnd()*2.2,leaf=sph(1.05+rnd()*0.85,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*r,7.0+rnd()*1.7,Math.sin(a)*r,g);leaf.scale.y=0.72}
 for(let i=0;i<5;i++){const moss=sph(0.5+rnd()*0.5,MM.mound,(rnd()-0.5)*1.2,1+rnd()*4.5,0.55,g);moss.scale.set(0.7,1.1,0.35)}
 for(let i=0;i<4;i++){const vx=(rnd()-0.5)*3.6,vz=(rnd()-0.5)*3.6,vine=cyl(0.03,0.045,3.6,MM.pap,vx,5.2,vz,g,6);vine.rotation.z=(rnd()-0.5)*0.16;
  for(let j=0;j<5;j++){const lf=sph(0.17,j%2?MM.leaf2:MM.fern,vx+(rnd()-0.5)*0.4,3.8+j*0.65,vz+(rnd()-0.5)*0.4,g);lf.scale.set(1.3,0.4,0.8)}}
 return g}
function displayLog(parent,x,y,z,len=6,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const log=cyl(0.42,0.5,len,MM.bark,0,0,0,g,16);log.rotation.z=Math.PI/2;
 for(let i=0;i<16;i++){const moss=sph(0.3+rnd()*0.4,i%2?MM.mound:MM.mound2,-len/2+0.4+rnd()*(len-0.8),0.34,(rnd()-0.5)*0.6,g);moss.scale.set(1.3,0.4,0.9)}
 for(let i=0;i<6;i++){const orch=sph(0.11,MM.pink,-len/2+0.8+i*(len-1.6)/5,0.55,0.42,g);orch.scale.set(1.2,0.6,0.6)}
 return g}
function rainforest(parent){box(40,0.3,24,MM.ground,0,-0.16,-4,parent);
 for(let i=0;i<14;i++){const litter=sph(0.55+rnd()*0.9,i%2?MM.mud:MM.mound,-11+rnd()*22,0.02,0.6-rnd()*11,parent);litter.scale.y=0.18}
 bigTree(parent,-7.6,-8.6,1.25,0.03);bigTree(parent,7.8,-9.0,1.3,-0.03);bigTree(parent,0.4,-12.4,1.45,0.02);
 bigTree(parent,-12.5,-5.5,1.05,0.05);bigTree(parent,12.6,-5.8,1.08,-0.05);bigTree(parent,-4.4,-11.2,1.15,-0.02);bigTree(parent,4.8,-11.4,1.18,0.02);
 for(let i=0;i<16;i++){const fx=-11+rnd()*22,fz=0.8-rnd()*10.5;
  for(let j=0;j<6;j++){const a=j/6*6.28,fr=cyl(0.016,0.036,0.65+rnd()*0.35,j%2?MM.fern:MM.pap2,fx+Math.cos(a)*0.32,0.42,fz+Math.sin(a)*0.32,parent,5);
   fr.rotation.z=Math.cos(a)*0.85;fr.rotation.x=-Math.sin(a)*0.85}}
 for(let i=0;i<110;i++){const t=cyl(0.01,0.022,0.32+rnd()*0.45,i%2?MM.pap2:MM.fern,-11.5+rnd()*23,0.34,1.0-rnd()*11.5,parent,5);t.rotation.z=(rnd()-0.5)*0.4}
 for(let i=0;i<12;i++){const r=sph(0.24+rnd()*0.4,i%2?MM.rock:MM.rock2,-10.5+rnd()*21,0.13,-0.8-rnd()*9.5,parent);r.scale.y=0.62}
 for(const px of[-6.9,6.9]){cyl(0.06,0.07,2.4,MM.wood,px,1.2,0.9,parent,8);const la=sph(0.2,MM.lantern,px,2.55,0.9,parent);la.castShadow=false;
  mesh(new THREE.ConeGeometry(0.34,0.3,12),MM.dark,px,2.82,0.9,parent)}}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.283,fr=new THREE.Group();fr.rotation.y=a;g.add(fr);
  const leaf=box(1.15,0.035,0.3,i%2?MM.fern:MM.leaf2,0.55,0.42,0,fr);leaf.rotation.z=0.5;
  for(let j=0;j<6;j++){const lf=box(0.34,0.025,0.09,MM.leaf2,0.25+j*0.17,0.28+j*0.13,0.14,fr);lf.rotation.y=0.6;
   const rf=box(0.34,0.025,0.09,MM.fern,0.25+j*0.17,0.28+j*0.13,-0.14,fr);rf.rotation.y=-0.6}}
 return g}
function rimu(parent,x,z,s=1,fruit=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const trunk=cyl(0.34,0.55,9,MM.bark,0,4.5,0,g,14);
 for(let i=0;i<7;i++){const y=5.2+i*0.72,a=i*2.4,br=cyl(0.07,0.13,3.4,MM.bark,Math.cos(a)*1.35,y,Math.sin(a)*1.35,g,8);
  br.rotation.z=Math.cos(a)*1.15;br.rotation.x=-Math.sin(a)*1.15;
  const can=sph(1.25,i%2?MM.leaf3:MM.leaf,Math.cos(a)*2.5,y-0.55,Math.sin(a)*2.5,g);can.scale.set(1.25,0.55,1.25);
  const droop=sph(0.8,MM.leaf2,Math.cos(a)*3.1,y-1.25,Math.sin(a)*3.1,g);droop.scale.set(0.7,1.15,0.7);
  if(fruit)for(let f=0;f<9;f++)sph(0.09,f%2?MM.red:MM.orange,Math.cos(a)*2.5+(rnd()-0.5)*2,y-0.9-rnd()*0.7,Math.sin(a)*2.5+(rnd()-0.5)*2,g)}
 const top=sph(1.7,MM.leaf3,0,9.6,0,g);top.scale.set(1.2,0.65,1.2);return g}
function forest(parent,fruit=false){box(38,0.3,22,MM.ground,0,-0.16,-4,parent);
 const path=box(5.4,0.06,15,mat('#77683f',0.98),0,0.02,-2.5,parent);path.rotation.y=0.06;
 for(let i=0;i<10;i++)rimu(parent,-16+i*3.6,-12.5-(i%3)*2,0.95+rnd()*0.4,fruit);
 rimu(parent,-9.5,-7.5,0.8,fruit);rimu(parent,9.8,-7.8,0.85,fruit);
 fern(parent,-6.8,-2.6,1.5);fern(parent,7,-3,1.6);fern(parent,-8.6,-6,1.9);fern(parent,8.8,-6.4,1.8);
 fern(parent,-4.6,-8.6,1.4);fern(parent,5,-9,1.5);fern(parent,-11,-3.6,1.7);fern(parent,11.2,-4,1.7);
 for(const [lx,lz,lr] of [[-5.6,-5.4,0.4],[6.2,-5.8,-0.3],[-8,-9,0.2]]){const log=cyl(0.34,0.4,3.6,MM.bark,lx,0.34,lz,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=lr}
 for(let i=0;i<14;i++){const r=sph(0.24+rnd()*0.4,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.14,-1-rnd()*9,parent);r.scale.y=0.62}
 for(let i=0;i<70;i++){const t=cyl(0.015,0.03,0.5+rnd()*0.6,i%2?MM.leaf2:MM.fern,-11+rnd()*22,0.3,0.8-rnd()*11,parent,5);t.rotation.z=(rnd()-0.5)*0.4}
 for(const px of[-6.9,6.9]){cyl(0.06,0.07,2.4,MM.wood,px,1.2,0.9,parent,8);const la=sph(0.2,MM.lantern,px,2.55,0.9,parent);la.castShadow=false;
  mesh(new THREE.ConeGeometry(0.34,0.3,12),MM.dark,px,2.82,0.9,parent)}
 const moon=sph(0.85,MM.moon,7.5,8.6,-16,parent);moon.castShadow=false;
 for(let i=0;i<46;i++){const st=sph(0.045,MM.white,-15+rnd()*30,6.5+rnd()*5,-17,parent);st.castShadow=false}}
// SET A x0 log display hutan pegunungan Papua jantan oval + betina
const setA=new THREE.Group();scene.add(setA);
{rainforest(setA);
 displayLog(setA,0.4,1.55,-4.6,7.2,0.06);
 superb(setA,-1.5,1.95,-4.5,1.02,0.12,'display');
 superb(setA,2.7,2.05,-4.6,1.35,-0.85,'female');
 superb(setA,-4.6,2.2,-5.0,0.95,0.7,'perch');
 board('SWALLOWS 99.95% LIGHT?!',-6.9,4.1,-3.8,0.2,0.95,setA,'SUPER-BLACK CAPE');board('SUPERB BIRD-OF-PARADISE',7.1,4.1,-3.8,-0.2,0.95,setA,'LOPHORINA SUPERBA');
 board('SHE CHOOSES. HE DANCES.',0,6.6,-10.6,0,1.05,setA,'DISPLAY LOG, MOUNTAIN FOREST')}
// SET B x+40 makro bulu barbule rongga cahaya
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{rainforest(setB);
 macroFeather(setB,0.9,2.35,-6.1,0.82);
 displayLog(setB,-3.6,1.3,-4.4,4.6,0.15);
 superb(setB,-3.7,1.8,-4.35,0.92,0.2,'display');
 superb(setB,4.6,2.0,-4.8,0.9,-0.7,'perch');
 board('REFLECTS 0.05-0.31%',-6.7,4.1,-4,0.18,0.92,setB,'FIVE SPECIES MEASURED 2018');board('BLUE NOT BRIGHTER!',6.8,4.1,-4,-0.18,0.92,setB,'YOUR EYES ARE FOOLED');
 board('DARKEST FROM HER VIEW',0,6.6,-10.6,0,1.0,setB,'EVOLVED OPTICAL ILLUSION')}
// SET C x+80 budaya + perdagangan bulu mode
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{rainforest(setC);
 displayLog(setC,-2.8,1.45,-4.6,5.6,0.05);
 superb(setC,-3.1,1.92,-4.5,1.0,0.15,'display');
 superb(setC,0.6,2.0,-4.7,1.28,-0.8,'female');
 hatProp(setC,3.9,1.65,-4.3,1.25);
 board('DEEP CULTURAL VALUE',-6.7,4.1,-4,0.18,0.92,setC,'INDIGENOUS PAPUAN COMMUNITIES');board('PLUME TRADE HARMED THEM',6.8,4.1,-4,-0.18,0.92,setC,'OVERSEAS FASHION, 1900s');
 board('BANS + PROTECTION FOLLOWED',0,6.6,-10.6,0,1.0,setC,'HABITAT LOSS STILL THREATENS SOME')}
// SET D x+120 hutan terlindungi display lagi
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{rainforest(setD);
 displayLog(setD,0.6,1.55,-4.6,7.4,-0.05);
 superb(setD,-0.6,1.95,-4.5,1.05,0.1,'display');
 superb(setD,3.4,2.05,-4.65,1.35,-0.85,'female');
 superb(setD,-4.2,2.2,-5.0,0.9,0.65,'perch');
 board('PROTECT DISPLAY FORESTS',-6.7,4.1,-4,0.18,0.92,setD,'LOCAL GUIDES + COMMUNITIES');board('THE BLUE SMILE',6.8,4.1,-4,-0.18,0.92,setD,'SHADOW THAT SWALLOWS LIGHT');
 board('ONE JUDGE. ONE DANCE.',0,6.6,-10.6,0,1.0,setD,'SUPERB BIRD-OF-PARADISE')}

// panel bulu digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.15,0.85),new THREE.MeshStandardMaterial({map:texFeather,roughness:0.95,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.24,0.94,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.52,0.52])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.58,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.56);P.y=0.92;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.08,0)),dirW(c,1,-0.4,0.3))}
// kaca pembesar digenggam Finn
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.34,0.045,10,36),MM.gold,0,0.18,0,magnifier);
 const lens=cyl(0.32,0.32,0.03,MM.glass,0,0.18,0,magnifier,28);lens.rotation.x=Math.PI/2;lens.castShadow=false;
 const handle=cyl(0.045,0.055,0.62,MM.wood,0,-0.42,0,magnifier,10)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.34);P.y=1.22;
 magnifier.scale.setScalar(0.72);magnifier.position.copy(P);magnifier.rotation.set(-0.1,c.root.rotation.y,-0.15);
 arm(c,'Right',P.clone().add(V(0,-0.34,0)),dirW(c,-1,-0.3,0.4))}
// tongkat penunjuk peneliti ketiga
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.wood,0,0,0,stick,10);sph(0.075,MM.wood2,0,1.28,0,stick);cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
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
function duo(x1,z1,x2,z2,ry1,ry2){place(mara,x1,z1,ry1);place(theo,x2,z2,ry2)}
const CARDS=[["SWALLOWS 99.95% LIGHT?!", 285, 58, "#ffe36b"], ["JUST A BLACK BIRD?!", 285, 64, "#ffffff"], ["SUPER-BLACK FEATHERS!", 285, 60, "#7ff2e2"], ["SUPERB BIRD-OF-PARADISE!", 285, 54, "#ffe36b"], ["SHADOW WITH A BLUE BIB?!", 285, 56, "#ffffff"], ["FEMALE ON THE LOG!", 285, 64, "#7ff2e2"], ["CAPE INTO AN OVAL!", 285, 64, "#ffe36b"], ["FLOATING SMILEY FACE?!", 285, 58, "#ffffff"], ["BLUE-GREEN GLOW!", 285, 72, "#7ff2e2"], ["HOPS, SNAPS, CLICKS!", 285, 64, "#ffe36b"], ["SHE IS UNIMPRESSED!", 285, 64, "#ffffff"], ["SHE CHOOSES!", 285, 84, "#7ff2e2"], ["FIVE SPECIES MEASURED!", 285, 58, "#ffe36b"], ["DARKNESS RULER?!", 285, 72, "#ffffff"], ["0.05 TO 0.31 PERCENT!", 285, 58, "#7ff2e2"], ["10-100x MORE REFLECTIVE!", 285, 52, "#ffe36b"], ["A LIGHT TRAP!", 285, 84, "#ffffff"], ["TILTED BARBULES!", 285, 72, "#7ff2e2"], ["BOUNCE AND ABSORB!", 285, 64, "#ffe36b"], ["FOREST OF BLACK HOLES?!", 285, 56, "#ffffff"], ["STRUCTURE TRAPS LIGHT!", 285, 58, "#7ff2e2"], ["BLUE NOT BRIGHTER!", 285, 64, "#ffe36b"], ["OPTICAL ILLUSION!", 285, 72, "#ffffff"], ["DARKEST FROM HER VIEW!", 285, 56, "#7ff2e2"], ["EVERY SPECIES DIFFERS!", 285, 58, "#ffe36b"], ["FAMOUS PLUMES?!", 285, 76, "#ffffff"], ["DEEP CULTURAL VALUE!", 285, 60, "#7ff2e2"], ["PLUME TRADE, 1900s!", 285, 64, "#ffe36b"], ["HATS DID THAT?!", 285, 80, "#ffffff"], ["BANS + PROTECTION!", 285, 64, "#7ff2e2"], ["FOREST MUST STAND!", 285, 68, "#ffe36b"], ["PROTECT THE SHOW!", 285, 72, "#ffffff"], ["SHADOW DANCING!", 285, 80, "#7ff2e2"], ["STILL UNBELIEVABLE!", 285, 64, "#ffe36b"], ["LOOK FOR THE BLUE SMILE!", 285, 54, "#ffffff"], ["LIGHT-SWALLOWING DANCER!", 285, 54, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]

// ===== ANTI-MONOTON 14 Des 2026 (Kondo 03:41, skill poin 15) =====
// Akar lama: duo posisi sama tiap shot + dialogueFrame menarik semua ke medium sama.
// Baru: 10 mode kamera bicara + 6 mode fokus-hewan (narator), zona sub-lokasi bergilir
// (kiri/tengah/kanan x 4 set habitat), karakter jalan/berbalik/menunjuk, hewan ECU/insert/wide.
const ANIMALF={0:V(-1.5,2.6,-4.5),40:V(-3.7,2.4,-4.35),80:V(-3.1,2.5,-4.5),120:V(-0.6,2.6,-4.5)};
const ZONES=[-3.1,0.1,3.1,-1.7,1.8,-2.4,2.5,0.0];
function walkClip(c,t){SR.clipAt(c,'walk',t*1.35+c.phase*3)}
for(let li=0;li<36;li++){const off=OFFS[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li);
  const A=ANIMALF[off].clone();A.x+=off;
  const zx=off+ZONES[li%ZONES.length];
  const S=sp==='theo'?theo:mara;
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
    const sx=sp==='mara'?zx-0.6:zx+0.7;
    duo(zx-0.6,0.35,zx+0.85,-0.55,sp==='mara'?0.35:Math.PI-0.3,sp==='theo'?-0.35:Math.PI+0.3);
    camOTS(t,li,V(sx+(sp==='mara'?-2.5:2.5),1.85,3.3),V(sx+(sp==='mara'?-2.1:2.1),1.75,2.7),V(A.x*0.55+sx*0.45,1.9,-2.6),V(A.x*0.55+sx*0.45,1.95,-2.9));}
  else if(sm===3){mode='crane tinggi duo berjalan berpisah';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.4-(u-0.5)*2.2;az=-0.5;ary=-1.25;bx=zx+1.5+(u-0.5)*2.2;bz=-1.1;bry=1.25;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx+0.6,6.4,8.6),V(zx+0.2,4.8,7.2),V(zx+0.2,1.1,-2.8),V(zx+0.3,1.2,-3.2));}
  else if(sm===4){mode='ground-low mendongak';duo(ax,az-0.4,bx,bz-0.4,ary,bry);
    camHero(t,li,V(zx+1.6,0.32,4.9),V(zx+1.25,0.45,4.1),V(zx+0.1,2.15,-2.2),V(zx+0.1,2.25,-2.5));}
  else if(sm===5){mode='ECU pembicara kiri hewan blur';props=false;
    const sx=sp==='mara'?zx-0.9:zx+1.05,sz=sp==='mara'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camSnap(t,li,V(sx-1.55,1.95,sz+3.5),V(sx-1.25,1.85,sz+2.8),V(sx+0.25,1.72,sz-0.6),V(sx+0.28,1.76,sz-0.8));}
  else if(sm===6){mode='dutch-close pembicara kanan';props=false;
    const sx=sp==='mara'?zx-0.9:zx+1.05,sz=sp==='mara'?0.45:-0.35;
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
  if(walkA)walkClip(mara,t);else idle(mara,t);
  if(walkB)walkClip(theo,t);else idle(theo,t);
  if((off===120||off===80)&&li!==35&&li%3===0){place(guide,zx-3.3,0.25,0.5);idle(guide,t);face(guide,'calm');holdStick(guide)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}
  else if(props){pointAt(mara,A);holdPanel(mara);holdMagnifier(theo)}
  else if(!walkA&&!walkB){pointAt(S,A)}
  shadowR=(mode.includes('WIDE')||mode.includes('crane')||mode.includes('TOP'))?17:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];window.__shotMode=mode;});}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["swallows", "ninety-nine", "percent", "light", "black", "because", "super-black", "feathers", "trap", "cavities", "superb", "bird-of-paradise", "lophorina", "superba", "shadow", "blue", "female", "display", "cape", "oval", "smiley", "glow", "darkness", "hops", "snapping", "clicking", "dancing", "chooses", "judge", "measured", "five", "species", "spectrophotometers", "reflected", "normal", "barbules", "tilted", "bounces", "absorbed", "structure", "pigment", "brighter", "vanishes", "illusion", "darkest", "different", "plumes", "indigenous", "papuan", "cultural", "fashion", "plume", "trade", "hats", "bans", "protection", "habitat", "forest", "protect", "subscribe"]);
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
const CHARMAP={mara,theo};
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
 if(talking(li,t)){if(sp==='mara'&&mara.root.visible)face(mara,'talk');if(sp==='theo'&&theo.root.visible)face(theo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const b of bobLeaves)b.g.position.y=b.y+Math.sin(t*1.25+b.ph)*0.045;
 for(const b of beetles){b.g.position.x=b.x+Math.sin(t*1.7+b.ph)*0.34;b.g.position.y=b.y+Math.sin(t*6.5+b.ph)*0.09;b.g.position.z=b.z+Math.cos(t*1.35+b.ph)*0.22;b.g.rotation.y=Math.sin(t*1.7+b.ph)*0.65;b.g.rotation.z=Math.sin(t*6.5+b.ph)*0.08}
 for(const r of ripples){const k=1+0.05*Math.sin(t*1.6+r.ph);r.rip.scale.set(k,k,1);r.rip.material.opacity=0.26+0.14*Math.sin(t*1.6+r.ph)}
 for(const h of heatBalls){const u=((t*0.22+h.ph)%1);h.hb.position.y=h.y+u*1.5;h.hb.position.x=h.x+Math.sin(t*2.4+h.ph)*0.16;const sc=0.75+u*0.9;h.hb.scale.set(sc,sc*1.25,sc);h.hb.material.opacity=0.4}

 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
