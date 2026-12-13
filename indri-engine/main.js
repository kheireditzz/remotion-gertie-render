// Video 233 Indri Babakoto Duet Categorical Rhythm Vertical Leap — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["mara", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara", "narr", "narr", "theo", "mara", "theo", "mara", "narr", "theo", "mara", "narr", "theo", "mara"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#87a87e');
scene.fog=new THREE.Fog('#8aa88a',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.90;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#173a2e';g.fillRect(0,0,w,h);
 g.strokeStyle='#f2cf2c';g.lineWidth=10;g.strokeRect(14,14,w-28,h-28);
 g.fillStyle='#ffffff';g.font='64px Anton, sans-serif';g.textAlign='center';g.fillText('1 : 1',w/2,110);
 for(let i=0;i<4;i++){g.beginPath();g.arc(110+i*100,190,30,0,7);g.fillStyle='#ffe36b';g.fill()}
 g.fillStyle='#ffffff';g.fillText('1 : 2',w/2,330);
 [[90,420],[190,420],[390,420]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],30,0,7);g.fillStyle='#7ff2e2';g.fill()})},1,1);
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#46543a';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#5e843e','#3e5c28','#74a04c','#8a7a44'][i%4];g.globalAlpha=0.6;
  g.fillRect(rnd()*w,rnd()*h,3,8+rnd()*16)}g.globalAlpha=1},8,8);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#6e5638','#463420','#82704a'][i%3];g.globalAlpha=0.6;g.fillRect(rnd()*w,0,3+rnd()*6,h)}g.globalAlpha=1},2,3);
const MM={feather:mat('#ffffff',0.92,0,texFeather),feather2:mat('#7e93a8',0.88),belly:mat('#aebfca',0.9),scale2:mat('#5d7288',0.88),scale3:mat('#93a9bc',0.85),snout:mat('#c9a68e',0.6),tongue:mat('#e86a8a',0.45),mound:mat('#6e5a3a',0.98),mound2:mat('#54432a',0.98),ant:mat('#2a1a10',0.7),claw:mat('#3a3f45',0.55),bill:mat('#ffffff',0.55,0,texFeather),billDark:mat('#6e5a4a',0.55),legDark:mat('#2e3138',0.8),eyeY:mat('#e8c33a',0.35),lung:mat('#6e5a44',0.65),lung2:mat('#8a7355',0.65),pap:mat('#5e8a3e',0.95),pap2:mat('#7aa84e',0.95),water:mat('#2e5f5a',0.18),mud:mat('#5a4a34',0.98),chick:mat('#9a8a76',0.95),nest:mat('#7a6a44',0.98),indriBlack:mat('#1c1a1e',0.95),indriWhite:mat('#f2efe6',0.95),indriGrey:mat('#c9c9c2',0.95),eyePale:mat('#e8e08a',0.3),moss:mat('#4e7a34',1),stump:mat('#8a6a44',0.98),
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
function indri(parent,x,y,z,s=1,ry=0,mode='cling'){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const young=mode==='young', sing=mode==='sing', leap=mode==='leap';
 const bodyG=new THREE.Group();bodyG.position.set(0,0,0);bodyG.rotation.x=leap?-0.12:0.06;g.add(bodyG);
 // torso tegak: perut putih-abu, cape punggung/bahu hitam
 const torso=sph(0.62,MM.indriWhite,0,0,0,bodyG);torso.scale.set(0.92,1.25,0.85);
 const cape=sph(0.6,MM.indriBlack,0,0.34,-0.16,bodyG);cape.scale.set(1.0,0.95,0.8);
 const chest=sph(0.44,MM.indriGrey,0,-0.08,0.34,bodyG);chest.scale.set(0.85,1.15,0.6);
 for(const sd of[-1,1]){const sh=sph(0.3,MM.indriBlack,sd*0.5,0.48,0.05,bodyG);sh.scale.set(0.75,1.1,0.8)}
 // ekor tunggul kecil
 const stub=sph(0.17,MM.stump,0,-0.78,-0.28,bodyG);stub.scale.set(0.8,0.9,0.8);
 // kepala hitam, mahkota putih, telinga bulat berumbai, mata pucat, moncong
 const headG=new THREE.Group();headG.position.set(0,1.02,0.14);headG.rotation.x=sing?-0.38:0.05;bodyG.add(headG);
 const head=sph(0.4,MM.indriBlack,0,0,0,headG);head.scale.set(0.95,0.92,0.9);
 const crown=sph(0.34,MM.indriWhite,0,0.24,-0.04,headG);crown.scale.set(0.85,0.5,0.85);
 for(const sd of[-1,1]){const ear=sph(0.21,MM.indriBlack,sd*0.42,0.16,-0.02,headG);ear.scale.set(0.55,1.05,0.9);
  for(let i=0;i<6;i++){const tu=sph(0.07,MM.indriBlack,sd*(0.5+Math.sin(i*1.1)*0.05),0.34-i*0.07,-0.02,headG);tu.scale.set(0.5,1.3,0.6)}
  const cheek=sph(0.16,MM.indriWhite,sd*0.3,-0.24,0.16,headG);cheek.scale.set(0.55,1.0,0.7);
  sph(0.062,MM.eyePale,sd*0.16,0.06,0.34,headG);sph(0.032,MM.black,sd*0.16,0.06,0.4,headG)}
 const muzzle=sph(0.19,MM.indriBlack,0,-0.16,0.3,headG);muzzle.scale.set(0.85,0.7,0.85);
 sph(0.05,MM.black,0,-0.08,0.47,headG);
 const mouth=mesh(new THREE.TorusGeometry(sing?0.1:0.06,0.028,8,18),sing?MM.tongue:MM.black,0,-0.26,0.42,headG);
 if(sing){const throat=sph(0.2,MM.indriWhite,0,-0.42,0.22,headG);throat.scale.set(0.8,0.9,0.6)}
 // lengan putih, tangan hitam menggenggam batang di belakang / terangkat saat leap
 for(const sd of[-1,1]){
  const up=cyl(0.11,0.13,0.78,MM.indriWhite,sd*0.58,0.28,leap?0.1:-0.05,bodyG,10);
  up.rotation.z=sd*(leap?2.45:0.55);up.rotation.x=leap?0:-0.35;
  const fore=cyl(0.09,0.11,0.66,MM.indriGrey,sd*(leap?0.85:0.72),leap?0.95:-0.05,leap?0.15:-0.3,bodyG,10);
  fore.rotation.z=sd*(leap?2.7:0.25);fore.rotation.x=leap?0:-0.5;
  const hand=sph(0.13,MM.indriBlack,sd*(leap?1.02:0.66),leap?1.28:-0.38,leap?0.18:-0.52,bodyG);hand.scale.set(0.75,1.25,0.75);
  for(let f=0;f<3;f++){const fg=cyl(0.028,0.035,0.3,MM.indriBlack,sd*(leap?1.02:0.66)+(f-1)*0.07,(leap?1.45:-0.52),leap?0.18:-0.55,bodyG,6);fg.rotation.x=leap?0:0.7}}
 // kaki belakang panjang: paha putih besar, betis abu, kaki hitam genggam
 for(const sd of[-1,1]){
  const thigh=sph(0.34,MM.indriWhite,sd*0.42,-0.62,0.18,bodyG);thigh.scale.set(0.72,1.45,0.85);thigh.rotation.x=leap?0.5:-0.25;
  const shin=cyl(0.1,0.12,0.85,MM.indriGrey,sd*0.46,leap?-1.35:-1.05,leap?-0.05:-0.18,bodyG,10);
  shin.rotation.x=leap?0.25:-0.3;
  const foot=sph(0.14,MM.indriBlack,sd*0.46,leap?-1.82:-1.42,leap?-0.18:-0.42,bodyG);foot.scale.set(0.7,1.35,0.8);
  for(let f=0;f<3;f++){const toe=cyl(0.026,0.033,0.28,MM.indriBlack,sd*0.46+(f-1)*0.07,(leap?-1.98:-1.56),leap?-0.2:-0.48,bodyG,6);toe.rotation.x=0.6}}
 const sh=mesh(new THREE.CircleGeometry(0.95,28),new THREE.MeshBasicMaterial({color:'#0e1c12',transparent:true,opacity:0.35,depthWrite:false}),0,-1.95-y/s,0.1,g);
 sh.rotation.x=-Math.PI/2;sh.castShadow=false;
 return g}
function rainTrunk(parent,x,z,r=0.42,h=11,canopy=true){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 cyl(r*0.82,r,h,MM.bark,0,h/2,0,g,14);
 for(let i=0;i<7;i++){const mo=sph(r*0.55,MM.moss,(rnd()-0.5)*r*1.4,0.8+i*h/8,(rnd()-0.5)*r*1.4,g);mo.scale.set(0.8,1.3,0.5)}
 for(let i=0;i<4;i++){const a=i*1.7+rnd(),y=h*0.62+i*h*0.1,br=cyl(0.06,0.12,3.2,MM.bark,Math.cos(a)*1.4,y,Math.sin(a)*1.4,g,8);
  br.rotation.z=Math.cos(a)*1.1;br.rotation.x=-Math.sin(a)*1.1;
  if(canopy){const can=sph(1.35,i%2?MM.leaf3:MM.leaf,Math.cos(a)*2.7,y+0.5,Math.sin(a)*2.7,g);can.scale.set(1.3,0.55,1.3);
   const can2=sph(0.9,MM.leaf2,Math.cos(a)*3.3,y-0.15,Math.sin(a)*3.3,g);can2.scale.set(0.85,0.8,0.85)}}
 // liana menggantung
 for(let i=0;i<3;i++){const vx=(rnd()-0.5)*2.4,vz=(rnd()-0.5)*2.4;
  cyl(0.025,0.035,3.6,MM.leaf3,vx,h*0.72,vz,g,6);
  for(let j=0;j<6;j++){const lf=sph(0.13,MM.leaf2,vx+(rnd()-0.5)*0.4,h*0.72+1.5-j*0.55,vz+(rnd()-0.5)*0.4,g);lf.scale.set(1.2,0.4,0.7)}}
 return g}
function rainforest(parent,cleared=false){box(40,0.3,24,MM.ground,0,-0.16,-4,parent);
 const path=box(5.2,0.06,15,mat('#6e5c3a',0.98),0,0.02,-2.5,parent);path.rotation.y=0.05;
 for(let i=0;i<11;i++)rainTrunk(parent,-16+i*3.3,-12-(i%3)*1.9,0.4+rnd()*0.25,10.5+rnd()*2.5,!cleared||i%3!==0);
 rainTrunk(parent,-9.8,-7.2,0.5,11);rainTrunk(parent,10,-7.6,0.52,11.4);
 rainTrunk(parent,-7.4,-4.6,0.36,9.5);rainTrunk(parent,7.8,-4.9,0.38,9.8);
 fern(parent,-6.6,-2.4,1.5);fern(parent,6.9,-2.8,1.6);fern(parent,-8.8,-6,1.9);fern(parent,9,-6.4,1.8);
 fern(parent,-4.8,-8.8,1.4);fern(parent,5.2,-9.2,1.5);fern(parent,-11.2,-3.4,1.7);fern(parent,11.4,-3.8,1.7);
 for(let i=0;i<16;i++){const r=sph(0.24+rnd()*0.4,i%2?MM.rock:MM.rock2,-10+rnd()*20,0.14,-1-rnd()*9,parent);r.scale.y=0.62}
 for(let i=0;i<90;i++){const tb=cyl(0.015,0.03,0.5+rnd()*0.7,i%2?MM.leaf2:MM.fern,-11+rnd()*22,0.32,0.8-rnd()*11,parent,5);tb.rotation.z=(rnd()-0.5)*0.4}
 for(let i=0;i<26;i++){const lf=sph(0.2+rnd()*0.22,i%2?MM.leaf:MM.leaf2,-11+rnd()*22,0.06,0.6-rnd()*10,parent);lf.scale.set(1.3,0.16,0.8)}
 if(cleared){for(const [sx,sz] of [[-6.2,-5.2],[6.4,-5.6],[-8.6,-8.4],[8.8,-8.8]]){
   cyl(0.42,0.52,0.85,MM.bark,sx,0.42,sz,parent,14);cyl(0.4,0.4,0.08,MM.stump,sx,0.88,sz,parent,14)}
  for(const [lx,lz,lr] of [[-5.4,-3.4,0.4],[5.8,-3.8,-0.3]]){const log=cyl(0.3,0.36,3.8,MM.bark,lx,0.3,lz,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=lr}}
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
// SET A x0 hutan hujan indri pair cling batang hero
const setA=new THREE.Group();scene.add(setA);
{rainforest(setA);rainTrunk(setA,-2.6,-4.6,0.5,11);rainTrunk(setA,3.4,-5.8,0.44,10.5);
 indri(setA,-2.35,3.15,-3.95,1.28,0.32,'sing');indri(setA,3.15,2.75,-5.25,1.02,-0.4,'cling');
 indri(setA,-5.9,3.6,-7.6,0.72,0.5,'young');
 board('SINGS IN RHYTHM!',-6.9,3.9,-3.8,0.2,0.95,setA,'DUETS 1:1 AND 1:2');board('BABAKOTO',7.1,3.9,-3.8,-0.2,0.95,setA,'LARGEST LIVING LEMUR');
 board('EASTERN MADAGASCAR',0,6.6,-10.6,0,1.05,setA,'RAINFOREST CANOPY')}
// SET B x+40 lompat vertikal antar batang + ekor tunggul
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{rainforest(setB);rainTrunk(setB,-3.6,-5.2,0.5,11);rainTrunk(setB,3.8,-5.4,0.5,11);
 indri(setB,-3.35,3.3,-4.55,1.15,0.4,'cling');indri(setB,0.3,4.15,-4.4,1.22,0.15,'leap');indri(setB,3.55,3.1,-4.75,1.05,-0.45,'cling');
 board('VERTICAL LEAP!',-6.7,3.9,-4,0.18,0.92,setB,'TRUNK TO TRUNK');board('TINY STUMP TAIL!',6.8,3.9,-4,-0.18,0.92,setB,'ALMOST NO TAIL');
 board('LONG HIND LEGS',0,6.6,-10.6,0,1.0,setB,'RARELY TOUCHES GROUND')}
// SET C x+80 keluarga choir + ritme
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{rainforest(setC);rainTrunk(setC,-3.4,-5.4,0.5,11);rainTrunk(setC,0.4,-6.4,0.46,10.5);rainTrunk(setC,4.2,-5.6,0.48,11);
 indri(setC,-3.15,3.25,-4.75,1.2,0.35,'sing');indri(setC,0.65,3.7,-5.75,1.05,-0.15,'sing');
 indri(setC,3.95,3.15,-4.95,1.12,-0.4,'sing');indri(setC,-0.9,2.5,-4.6,0.66,0.3,'young');
 board('636 SONGS STUDIED!',-6.7,3.9,-4,0.18,0.92,setC,'39 ADULTS, 20 GROUPS');board('1:1 AND 1:2!',6.8,3.9,-4,-0.18,0.92,setC,'CATEGORICAL RHYTHM');
 board('RHYTHM, NOT LANGUAGE',0,6.6,-10.6,0,1.0,setC,'TEMPO DIFFERS, PATTERN STAYS')}
// SET D x+120 koridor kanopi perlindungan
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{rainforest(setD,true);rainTrunk(setD,2.4,-5.2,0.52,11.4);rainTrunk(setD,-3.9,-6.2,0.46,10.8);
 indri(setD,2.65,3.35,-4.55,1.24,-0.3,'sing');indri(setD,-3.65,3.0,-5.55,1.0,0.45,'cling');
 box(1.5,1.0,0.09,MM.wood,-4.8,1.15,-3.7,setD);cyl(0.06,0.07,1.5,MM.wood2,-4.8,0.5,-3.75,setD,8);
 box(0.55,0.42,0.3,MM.black,4.9,0.95,-3.8,setD);cyl(0.05,0.06,0.95,MM.steel,4.9,0.48,-3.8,setD,8);
 const lens=cyl(0.13,0.13,0.12,MM.glass,4.9,0.98,-3.6,setD,16);lens.rotation.x=Math.PI/2;
 board('CRITICALLY ENDANGERED',-6.7,3.9,-4,0.18,0.92,setD,'RAINFOREST DISAPPEARING');board('CLEARING + HUNTING',6.8,3.9,-4,-0.18,0.92,setD,'FRAGMENTED CANOPY');
 board('PROTECT CONNECTED CANOPY',0,6.6,-10.6,0,1.0,setD,'LET THE DUETS CONTINUE')}

// panel paruh digenggam Nia (grip mitten tepi panel) digenggam Maya (grip mitten tepi panel)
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
const CARDS=[["SINGS IN RHYTHM!", 285, 72, "#ffe36b"], ["MICROPHONE NEXT?!", 285, 68, "#ffffff"], ["1:1 AND 1:2 PATTERNS!", 285, 58, "#7ff2e2"], ["MEET THE INDRI!", 285, 76, "#ffe36b"], ["WHERE IS THE TAIL?!", 285, 64, "#ffffff"], ["JUST A TINY STUMP!", 285, 64, "#7ff2e2"], ["CLINGS UPRIGHT!", 285, 76, "#ffe36b"], ["HUGGING GIANT TREES?!", 285, 60, "#ffffff"], ["LAUNCH BETWEEN TRUNKS!", 285, 58, "#7ff2e2"], ["VERTICAL LEAPING!", 285, 68, "#ffe36b"], ["FLYING HUGS?!", 285, 80, "#ffffff"], ["LONG HIND LEGS!", 285, 76, "#7ff2e2"], ["FAMILY DUETS + CHORUS!", 285, 58, "#ffe36b"], ["TREETOP CHOIR?!", 285, 72, "#ffffff"], ["NEIGHBOURS ANSWER!", 285, 64, "#7ff2e2"], ["SONGS CARRY 2 KM!", 285, 64, "#ffe36b"], ["FOREST LOUDSPEAKER?!", 285, 60, "#ffffff"], ["CLAIM TERRITORY!", 285, 68, "#7ff2e2"], ["636 SONGS ANALYSED!", 285, 60, "#ffe36b"], ["CHECK THE BEAT?!", 285, 68, "#ffffff"], ["39 ADULTS, 20 GROUPS!", 285, 58, "#7ff2e2"], ["EQUAL / DOUBLED GAPS!", 285, 60, "#ffe36b"], ["SHORT, SHORT, LONG!", 285, 64, "#ffffff"], ["RHYTHM, NOT LANGUAGE!", 285, 58, "#7ff2e2"], ["DIFFERENT TEMPOS!", 285, 68, "#ffe36b"], ["MUSICAL RITARDANDO!", 285, 62, "#ffffff"], ["SLOWS ON PURPOSE?!", 285, 64, "#7ff2e2"], ["NOT COMPOSING LIKE US!", 285, 58, "#ffe36b"], ["NOT TINY HUMANS!", 285, 68, "#ffffff"], ["BABAKOTO!", 285, 84, "#7ff2e2"], ["CRITICALLY ENDANGERED!", 285, 54, "#ffe36b"], ["LOSING ITS HALL?!", 285, 68, "#ffffff"], ["CLEARING + HUNTING!", 285, 62, "#7ff2e2"], ["PROTECT THE CANOPY!", 285, 62, "#ffe36b"], ["KEEPING TIME ABOVE!", 285, 62, "#ffffff"], ["SINGING BABAKOTO!", 285, 66, "#7ff2e2"]];
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(mara,t);idle(theo,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(mara,sp==='mara'?'grin':'wide');face(theo,sp==='theo'?'wide':'calm');
  if(li===35){wave(mara,t);face(mara,'grin');face(theo,'grin')}else{pointAt(mara,V(off+0.4,2.2,-4.5));}
  holdPanel(mara);if(li!==35)holdMagnifier(theo);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='theo')bangAt=headC(theo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["sings", "duets", "human-like", "rhythm", "because", "one-to-one", "one-to-two", "indri", "largest", "lemurs", "tail", "stump", "upright", "rainforests", "launch", "trunks", "vertical", "leaping", "canopy", "legs", "family", "choruses", "neighbours", "kilometres", "territory", "636", "thirty-six", "twenty", "thirty-nine", "equal", "doubled", "metronome", "language", "tempos", "categories", "ritardando", "pattern", "babakoto", "ancestor", "critically", "endangered", "clearing", "fragmentation", "hunting", "protect", "connected", "subscribe"]);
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
