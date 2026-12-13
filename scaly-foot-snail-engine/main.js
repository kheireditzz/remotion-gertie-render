// Video 198 Scaly-Foot Snail — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+shoes planted on sand/lab floor,
// iron-sulfide sclerite armor, three-layer shell, black smoker, Solitaire pale snail,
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
const SPEAKER=["lina", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr", "marco", "lina", "narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#14384a');
scene.fog=new THREE.Fog('#1d4a5a',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#8a7258',2.7);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.42;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#1c1c22',flatCloth:true,noodle:true,mitten:true};
const lina=SR.build({...base,jacket:'#0e7a7a',jacket2:'#0a5a5a',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#c2185b'});
const marco=SR.build({...base,jacket:'#f2b81e',jacket2:'#c98f08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#8e5a10'],hat:'cap',hatCol:'#a8321e'});
const nia=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'cap',hatCol:'#2a5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[lina,marco,nia,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=198;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// hexagon salt crust texture (ref hexagons-dry.jpg: pale plates, raised crystal ridges)
const texHex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b5ac9a';g.fillRect(0,0,w,h);
 const R=64,dx=R*1.5,dy=R*Math.sqrt(3);
 for(let row=-1;row<6;row++)for(let col=-1;col<6;col++){const cx=col*dx,cy=row*dy+(col%2?dy/2:0);
  g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;const px=cx+R*Math.cos(a),py=cy+R*Math.sin(a);k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
  g.fillStyle=['#c2b9a4','#b3a98f','#cbc2ac','#a89d84'][(row+col+12)%4];g.fill();
  g.strokeStyle='rgba(245,242,235,.95)';g.lineWidth=7;g.stroke();
  g.strokeStyle='rgba(120,108,88,.55)';g.lineWidth=2;g.stroke();}
 for(let i=0;i<900;i++){g.fillStyle=['rgba(255,255,255,.7)','rgba(150,138,115,.5)'][i%2];g.fillRect(rnd()*w,rnd()*h,3,3)}},9,9);
const texSaltBlock=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ddd2ba';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<3;x++){g.fillStyle=['#e6dbc2','#d5c8a8','#efe4c8'][(x+y)%3];g.fillRect(x*86+3,y*64+3,80,58)}
 g.strokeStyle='rgba(130,112,84,.8)';g.lineWidth=4;for(let y=0;y<=4;y++){g.beginPath();g.moveTo(0,y*64);g.lineTo(w,y*64);g.stroke()}
 for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(rnd()*w,rnd()*h,3,2)}},3,2);
const texThatch=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a6a38';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.strokeStyle=['rgba(190,150,80,.8)','rgba(110,82,42,.8)','rgba(220,180,105,.6)'][i%3];g.lineWidth=2;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+22);g.stroke()}},4,2);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={hex:mat('#ffffff',1,0,texHex),saltBlock:mat('#ffffff',0.95,0,texSaltBlock),thatch:mat('#ffffff',1,0,texThatch),
 pale:mat('#d8cfb8',0.85),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.6,0.35),orange:mat('#e07a1e',0.65,0.2),teal:mat('#0e7a7a',0.65),metal:mat('#8a9298',0.38,0.8),
 steel:mat('#5c646c',0.45,0.75),glass:new THREE.MeshStandardMaterial({color:'#9fc8d8',roughness:0.18,metalness:0.3,transparent:true,opacity:0.8}),
 winDark:mat('#22303c',0.35,0.4),snow:mat('#eef2f0',1),mud:mat('#5c4c38',1),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 leaf:mat('#2e5a3c',1),trunk:mat('#4a3826',1),pink:mat('#e86a92',0.8),mount:mat('#4a5a78',1),mount2:mat('#5c6a8a',1),
 gold:mat('#a87c22',0.45,0.8),solar:mat('#1c3a6e',0.35,0.6),
 brine:new THREE.MeshStandardMaterial({color:'#1e9a8a',emissive:'#0a6a5e',emissiveIntensity:0.9,roughness:0.3}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1d5a74');gr.addColorStop(0.45,'#2e7a8e');gr.addColorStop(0.78,'#9aa87e');gr.addColorStop(1,'#e8b878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
// ---- Scaly-foot snail world (ref: Chrysomallon Longqi photo) ----
const ANIM=[];
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e6154';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.fillStyle=['#5c5248','#3a332e','#6e5a42','#2e2a26'][i%4];
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*46,10+rnd()*30,rnd()*3,0,7);g.fill()}
 for(let i=0;i<1600;i++){g.fillStyle=['rgba(200,150,90,.5)','rgba(20,18,16,.6)','rgba(240,220,190,.35)'][i%3];g.fillRect(rnd()*w,rnd()*h,3,2)}},10,10);
const texShell=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#241c16';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=18){g.fillStyle=['#8a6428','#c9973a','#5c421e','#e0b45a'][(x/18)%4|0];
  g.fillRect(x+((x*7)%9),0,5+((x*13)%7),h)}
 for(let i=0;i<900;i++){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(rnd()*w,rnd()*h,4,3)}},2,1);
const texLab=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7d9aa0';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#8aa8ad':'#74969c';g.fillRect(x*128+3,y*128+3,122,122)}
 g.strokeStyle='rgba(30,48,54,.8)';g.lineWidth=5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}
 for(let i=0;i<1200;i++){g.fillStyle='rgba(220,240,240,.25)';g.fillRect(rnd()*w,rnd()*h,3,2)}},8,8);
M.rockFloor=mat('#ffffff',1,0,texRock);M.shellTex=mat('#ffffff',0.55,0.35,texShell);M.lab=mat('#ffffff',0.7,0.1,texLab);
M.basalt=mat('#3a332e',1);M.basalt2=mat('#52463a',1);M.rust=mat('#9a5a28',0.9,0.15);M.rust2=mat('#c97e3a',0.85,0.2);
M.scaleA=mat('#a87c34',0.45,0.55);M.scaleB=mat('#e0aa44',0.4,0.6);M.scaleC=mat('#6e5226',0.5,0.5);
M.scalePale=mat('#e8dcc0',0.8,0.02);M.foot=mat('#a87c4a',0.75);M.sole=mat('#e8d8b8',0.85);
M.eye=mat('#14100e',0.3,0.2);M.worm=mat('#f0e8da',0.8);M.wormTip=mat('#d8232a',0.6);
M.mussel=mat('#2e3a4a',0.5,0.3);M.crab=mat('#b8a888',0.7);
M.smoke=new THREE.MeshStandardMaterial({color:'#2a2a2e',roughness:1,transparent:true,opacity:0.55});
M.glow=new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff7a1e',emissiveIntensity:2.2,roughness:0.4});
M.bacteria=new THREE.MeshStandardMaterial({color:'#b8f0c8',emissive:'#3ac86a',emissiveIntensity:1.6,roughness:0.4});
M.heart=mat('#c81e2e',0.5);
M.bubble=new THREE.MeshStandardMaterial({color:'#cfeef8',roughness:0.08,metalness:0.1,transparent:true,opacity:0.38});
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function tube(points,r,material,parent){const curve=new THREE.CatmullRomCurve3(points);
 return mesh(new THREE.TubeGeometry(curve,20,r,6),material,0,0,0,parent)}
function groundRock(parent){const fl=mesh(new THREE.CircleGeometry(36,48),M.rockFloor,0,-0.02,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false}
function makeSmoker(parent,x,z,s=1,phase=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 let y=0;for(let i=0;i<6;i++){const r=1.05-i*0.13,h=0.85;const c=cyl(r*0.78,r,h,i%2?M.basalt:M.basalt2,(rnd()-0.5)*0.3,y+h/2,(rnd()-0.5)*0.3,g,9);c.rotation.z=(rnd()-0.5)*0.16;y+=h*0.82}
 for(let i=0;i<16;i++){const a=rnd()*6.28,yy=rnd()*3.6;const m=mesh(new THREE.IcosahedronGeometry(0.16+rnd()*0.22,0),i%3?M.rust:M.rust2,Math.cos(a)*(0.95-yy*0.12),yy,Math.sin(a)*(0.95-yy*0.12),g);m.scale.y=0.65}
 for(let i=0;i<7;i++){const gl=sph(0.09+rnd()*0.07,M.glow,(rnd()-0.5)*1.3,0.25+rnd()*1.4,(rnd()-0.5)*1.3,g);gl.castShadow=false}
 const puffs=[];for(let i=0;i<16;i++){const p=sph(0.32+rnd()*0.3,M.smoke.clone(),0,4.6,0,g);p.castShadow=false;puffs.push({m:p,ph:i/16,dx:(rnd()-0.5)*0.7})}
 ANIM.push(t=>{puffs.forEach(p=>{const u=(t*0.16+p.ph+phase)%1;p.m.position.set(p.dx*u*2.2,4.55+u*3.4,(rnd()-0.5)*0.02);p.m.scale.setScalar(0.7+u*1.9);p.m.material.opacity=0.6*(1-u)})});
 return g}
function ventDecor(parent){ // distant chimneys, rocks, tube worms, mussels, crabs, marine snow
 for(let i=0;i<6;i++){const m=mesh(new THREE.ConeGeometry(2.2+rnd()*1.8,6+rnd()*5,7),mat('#2e3a42',1),-26+i*10.5,2.2,-26-rnd()*6,parent);m.castShadow=false}
 for(let i=0;i<14;i++){const x=-8+i*1.25+(rnd()-0.5),z=-1.7-rnd()*3.8;
  const rock=mesh(new THREE.IcosahedronGeometry(0.3+rnd()*0.45,0),i%2?M.basalt:M.basalt2,x,0.17,z,parent);rock.scale.y=0.62;rock.rotation.set(rnd()*3,rnd()*3,rnd()*3);
  if(i%3===0)for(let k=0;k<7;k++){const wx=x+(rnd()-0.5)*0.8,wz=z+(rnd()-0.5)*0.6,wh=0.5+rnd()*0.55;
   const w=cyl(0.035,0.05,wh,M.worm,wx,wh/2,wz,parent,7);w.rotation.z=(rnd()-0.5)*0.35;
   sph(0.055,M.wormTip,wx+Math.sin(w.rotation.z)*-wh*0.5,wh+0.03,wz,parent)}
  if(i%4===1)for(let k=0;k<5;k++){const ms=sph(0.17,M.mussel,x+(rnd()-0.5)*1.1,0.1,z+(rnd()-0.5)*0.7,parent);ms.scale.set(1.5,0.55,0.7);ms.rotation.y=rnd()*3}}
 for(let i=0;i<3;i++){const cr=new THREE.Group();cr.position.set(-4.6+i*4.6,0.16,-1.6-i*0.7);parent.add(cr);
  sph(0.24,M.crab,0,0,0,cr).scale.set(1.35,0.55,1);
  for(const sd of[-1,1]){for(let k=0;k<3;k++)tube([V(sd*0.25,0,-0.14+k*0.14),V(sd*0.55,-0.08,-0.3+k*0.3)],0.028,M.crab,cr);
   sph(0.13,M.crab,sd*0.42,0.06,0.3,cr).scale.set(1.2,0.7,0.8)}
  sph(0.035,M.eye,-0.1,0.14,0.2,cr);sph(0.035,M.eye,0.1,0.14,0.2,cr)}
 const snow=[];for(let i=0;i<42;i++){const b=sph(0.025+rnd()*0.035,M.worm,-8+rnd()*16,0.4+rnd()*4,-1.5-rnd()*5,parent);b.castShadow=false;
  snow.push({m:b,x:b.position.x,ph:rnd()*6,sp:0.12+rnd()*0.18})}
 ANIM.push(t=>{snow.forEach(b=>{b.m.position.y=4.4-((t*b.sp+b.ph)%4.2);b.m.position.x=b.x+Math.sin(t*0.9+b.ph)*0.22})});
 for(let i=0;i<4;i++){const ray=mesh(new THREE.ConeGeometry(1.1,9,10,1,true),
   new THREE.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:0.05,side:THREE.DoubleSide,depthWrite:false}),
   -6+i*4,4.6,-7,parent);ray.rotation.z=0.32;ray.castShadow=false;ray.receiveShadow=false}
}
// Snail facing +x. Globose dark shell gold streaks, foot covered in overlapping sclerites (ref photo).
function makeSnail(parent,x,y,z,ry,s=1,pale=false,phase=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const foot=sph(0.85,pale?M.scalePale:M.foot,0,0.42,0,g);foot.scale.set(2.05,0.66,1.0);
 const sole=sph(0.8,M.sole,0,0.14,0,g);sole.scale.set(1.9,0.3,0.95);
 // sclerite plates: rows both sides, overlapping, tips pointing back-down
 const cols=pale?[M.scalePale,M.sole,M.scalePale]:[M.scaleA,M.scaleB,M.scaleC,M.scaleB];
 for(const sd of[-1,1])for(let row=0;row<4;row++)for(let col=0;col<13;col++){
  const px=1.25-col*0.21+(row%2)*0.09,py=0.78-row*0.17,pz=sd*(0.52+row*0.13);
  const pl=mesh(new THREE.ConeGeometry(0.19,0.6,7),cols[(col+row)%cols.length],px,py,pz,g);
  pl.scale.set(1,1,0.42);pl.rotation.z=1.15;pl.rotation.x=sd*0.55;}
 for(let col=0;col<11;col++){const pl=mesh(new THREE.ConeGeometry(0.19,0.62,7),cols[col%cols.length],1.05-col*0.22,0.95,0,g);
  pl.scale.set(1,1,0.5);pl.rotation.z=1.25}
 // shell: globose, dark with gold streaks (pale at Solitaire), spire whorls
 const shell=sph(0.82,pale?M.scalePale:M.shellTex,-0.55,1.32,0,g);shell.scale.set(1.02,0.95,0.9);shell.rotation.z=0.28;
 for(let i=0;i<3;i++){const wh=sph(0.42-i*0.1,pale?M.sole:M.shellTex,-0.95-i*0.24,1.72+i*0.13,0,g);wh.scale.set(1,0.85,0.85)}
 const lip=mesh(new THREE.TorusGeometry(0.62,0.09,8,24),pale?M.sole:M.scaleC,0.32,1.02,0,g);lip.rotation.y=Math.PI/2-0.35;lip.scale.set(1,1.15,1);
 // head + tentacles at front
 sph(0.34,pale?M.sole:M.foot,1.62,0.62,0,g).scale.set(1.15,0.85,0.85);
 for(const sd of[-1,1]){tube([V(1.82,0.78,sd*0.16),V(2.25,1.05,sd*0.34),V(2.55,0.92,sd*0.5)],0.045,pale?M.sole:M.foot,g);
  sph(0.05,M.eye,1.9,0.8,sd*0.2,g)}
 ANIM.push(t=>{g.position.x=x+Math.sin(t*0.45+phase)*0.16;sph;g.rotation.z=Math.sin(t*0.9+phase)*0.012});
 return g}
// SET A Kairei vent x0 — hook: giant armored snail + black smoker
const setA=new THREE.Group();scene.add(setA);
{groundRock(setA);ventDecor(setA);makeSmoker(setA,-3.4,-6.2,1.15,0);makeSmoker(setA,4.2,-7.5,0.85,0.4);
 makeSnail(setA,0.6,0.02,-4.8,0.32,1.25,false,0.3);
 makeSnail(setA,3.1,0.02,-3.1,-0.5,0.55,false,1.7);
 board('SCALY-FOOT SNAIL',-2.65,2.85,-3.9,0.32,0.8,setA,'REAL IRON ARMOR?');
 board('KAIREI VENT',2.65,2.8,-4.0,-0.3,0.8,setA,'FOUND 2001');}
// SET B shell lab x-40 — three-layer cutaway model
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{const fl=mesh(new THREE.CircleGeometry(36,48),M.lab,0,-0.02,-4,setB);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 ventDecor(setB);
 box(6.4,0.22,1.7,M.steel,0,0.95,-4.6,setB);
 for(const dx of[-2.9,2.9])box(0.22,0.95,1.4,M.dark,dx,0.47,-4.6,setB);
 cyl(0.09,0.13,0.8,M.dark,-0.5,1.42,-4.6,setB,10);
 const layers=[[1.05,M.shellTex,0],[0.88,mat('#d8b878',0.85),0.42],[0.7,M.white,0.8]];
 layers.forEach(([r,mt,dx],i)=>{const sh=sph(r,mt,-1.15+dx,2.62,-4.6,setB);sh.scale.set(0.72,1,0.92);sh.rotation.z=0.2});
 board('IRON SULFIDE',-2.65,3.1,-3.9,0.32,0.72,setB,'OUTER LAYER');
 board('ARAGONITE',2.65,3.1,-4.0,-0.3,0.72,setB,'INNER LAYER');
 for(let i=0;i<3;i++){cyl(0.3,0.3,0.85,M.glass,1.9+i*0.85,1.5,-4.9,setB,14);
  sph(0.2,i%2?M.scaleB:M.rust2,1.9+i*0.85,1.3,-4.9,setB).scale.y=0.7;
  cyl(0.32,0.32,0.09,M.metal,1.9+i*0.85,1.96,-4.9,setB,14)}
 makeSnail(setB,2.9,0.02,-2.6,-0.55,0.5,false,2.4);}
// SET C mixing zone x+40 — smoker >300C, snail cool, bacteria + heart
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{groundRock(setC);ventDecor(setC);makeSmoker(setC,-3.2,-6.0,1.3,0.2);
 makeSnail(setC,0.4,0.02,-4.7,0.3,1.05,false,1.1);
 const heart=sph(0.34,M.heart,2.95,2.5,-4.9,setC);heart.scale.set(1,1.2,1);
 const bact=[];for(let i=0;i<22;i++){const b=sph(0.07+rnd()*0.06,M.bacteria,2.95+(rnd()-0.5)*1.5,1.55+(rnd()-0.5)*0.9,-4.9+(rnd()-0.5)*0.6,setC);b.castShadow=false;bact.push(b)}
 ANIM.push(t=>{heart.scale.setScalar(1+Math.sin(t*4.4)*0.13);bact.forEach((b,i)=>{b.position.y+=Math.sin(t*2.2+i)*0.0009})});
 board('300+ DEGREES',-2.65,2.9,-3.9,0.32,0.8,setC,'VENT FLUID ONLY');
 board('BACTERIA FARM',2.65,3.35,-4.0,-0.3,0.8,setC,'+ BIG HEART');}
// SET D Solitaire x+80 — pale unarmored vs dark armored, callback
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{groundRock(setD);ventDecor(setD);makeSmoker(setD,4.3,-7.2,0.8,0.6);
 makeSnail(setD,-1.9,0.02,-4.4,0.38,0.95,true,0.9);
 makeSnail(setD,1.9,0.02,-4.6,-0.32,0.95,false,2.0);
 board('SOLITAIRE: PALE',-2.65,2.85,-3.9,0.32,0.8,setD,'LOW IRON, NO ARMOR');
 board('KAIREI: ARMORED',2.65,2.8,-4.0,-0.3,0.8,setD,'IRON SULFIDE SCALES');}
// held props — mitten at prop sides (real grip)
const snailModel=new THREE.Group();scene.add(snailModel);snailModel.userData.hw=0.3;
{const inner=makeSnail(snailModel,0,-0.42,0,0.9,0.25,false,0.5);}
const magnet=new THREE.Group();scene.add(magnet);magnet.userData.hw=0.24;
{const arc=mesh(new THREE.TorusGeometry(0.24,0.085,9,24,Math.PI),mat('#d8232a',0.45,0.3),0,0.05,0,magnet);
 for(const sd of[-1,1]){box(0.16,0.3,0.16,mat('#d8232a',0.45,0.3),sd*0.24,-0.12,0,magnet);
  box(0.165,0.13,0.165,M.white,sd*0.24,-0.3,0,magnet)}}
const thermometer=new THREE.Group();scene.add(thermometer);thermometer.userData.hw=0.14;
{box(0.3,0.78,0.05,M.wood2,0,0,-0.04,thermometer);
 cyl(0.045,0.045,0.62,M.glass,0,0.08,0.02,thermometer,10);
 cyl(0.028,0.028,0.44,mat('#d8232a',0.4),0,-0.02,0.025,thermometer,8);
 sph(0.09,mat('#d8232a',0.4),0,-0.3,0.025,thermometer);
 for(let i=0;i<6;i++)box(0.09,0.018,0.012,M.dark,0.1,-0.16+i*0.11,0.0,thermometer);}
const magnifier=new THREE.Group();scene.add(magnifier);magnifier.userData.hw=0.23;
{const ring=mesh(new THREE.TorusGeometry(0.23,0.035,9,30),M.gold,0,0.14,0,magnifier);
 const lens=mesh(new THREE.CircleGeometry(0.22,28),M.glass,0,0.14,0,magnifier);lens.castShadow=false;
 cyl(0.04,0.05,0.42,M.wood,0,-0.32,0,magnifier,9);}
const ruler=new THREE.Group();scene.add(ruler);ruler.userData.hw=0.36;
{box(0.78,0.16,0.035,mat('#f2cf2c',0.55),0,0,0,ruler);
 for(let i=0;i<9;i++)box(0.02,i%2?0.06:0.1,0.012,M.dark,-0.34+i*0.085,0.03,0.025,ruler);}
const clipboard=new THREE.Group();scene.add(clipboard);clipboard.userData.hw=0.2;
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const PROPS=[snailModel,magnet,thermometer,magnifier,ruler,clipboard];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop.userData.hw||0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(lina,x1,z1,ry1);place(marco,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// Shot plan: types cycle hero/OTS/ECU-snap/crane/whip/dolly-Dutch per mandat; sets A0 B-40 C40 D80
const SETOFF=[0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,-40,-40,40,40,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80];
const CARDS=[["REAL IRON ARMOR!",80,"#ffe36b"],
 ["SOFT AND SQUISHY?",76,"#ffffff"],
 ["BECAUSE: IRON + SULFUR!",64,"#7fe8d8"],
 ["SCALY-FOOT SNAIL",78,"#ffe36b"],
 ["METAL PLATES?!",84,"#ffffff"],
 ["HUNDREDS OF SCALES!",70,"#7fe8d8"],
 ["ONLY KNOWN ANIMAL",76,"#ffe36b"],
 ["A KNIGHT SUIT?!",82,"#ffffff"],
 ["IRON-SULFIDE SHELL",74,"#7fe8d8"],
 ["SPRINGY MIDDLE LAYER",64,"#ffe36b"],
 ["AND UNDER THAT?",80,"#ffffff"],
 ["HARD ARAGONITE",80,"#7fe8d8"],
 ["THREE LAYERS!",88,"#ffe36b"],
 ["CRAB CLAW BOUNCE?",76,"#ffffff"],
 ["RESISTS PUNCTURES",76,"#7fe8d8"],
 ["KAIREI, 2001",88,"#ffe36b"],
 ["HOW DEEP?",92,"#ffffff"],
 ["2,500 METRES DOWN",74,"#7fe8d8"],
 ["300+ DEGREES!",84,"#ff8a6a"],
 ["BOILED ALIVE?!",84,"#ffffff"],
 ["NO: COOL MIXING ZONE",66,"#7fe8d8"],
 ["GOLDEN-HAIRED SCALE-BEARER",52,"#ffe36b"],
 ["IT LOOKS BLACK!",80,"#ffffff"],
 ["FOOL'S GOLD = PYRITE",66,"#7fe8d8"],
 ["BACTERIA FARM INSIDE",64,"#ffe36b"],
 ["TINY FARM?",88,"#ffffff"],
 ["HUGE GLAND, BIG HEART",62,"#7fe8d8"],
 ["SOLITAIRE: PALE SCALES",62,"#ffe36b"],
 ["NO IRON SUIT?",84,"#ffffff"],
 ["ARMOR NEEDS IRON",76,"#7fe8d8"],
 ["DRESSED BY CHEMISTRY",64,"#ffe36b"],
 ["TINY KNIGHT?!",86,"#ffffff"],
 ["NATURE FORGED IT",78,"#7fe8d8"],
 ["THE IRON-ARMOR SNAIL",64,"#ffe36b"]];
const TYPES=["hero", "ots", "ecu", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "ecu", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "dolly", "hero", "ots", "ecu", "whip", "hero", "ots", "crane", "whip", "hero", "ots", "ecu", "crane", "whip", "pullback"];
const PROPPLAN=[[snailModel,clipboard],
 [clipboard,snailModel],
 [snailModel,magnet],
 [ruler,clipboard],
 [clipboard,magnifier],
 [snailModel,clipboard],
 [magnet,clipboard],
 [clipboard,snailModel],
 [snailModel,magnifier],
 [clipboard,snailModel],
 [magnifier,clipboard],
 [snailModel,clipboard],
 [snailModel,magnet],
 [clipboard,snailModel],
 [snailModel,clipboard],
 [ruler,clipboard],
 [clipboard,ruler],
 [ruler,clipboard],
 [thermometer,clipboard],
 [clipboard,thermometer],
 [thermometer,snailModel],
 [snailModel,clipboard],
 [clipboard,snailModel],
 [magnet,clipboard],
 [snailModel,magnifier],
 [clipboard,snailModel],
 [snailModel,clipboard],
 [snailModel,clipboard],
 [clipboard,snailModel],
 [snailModel,magnet],
 [snailModel,clipboard],
 [clipboard,snailModel],
 [snailModel,magnet],
 [snailModel,clipboard]];
for(let li=0;li<34;li++){
 shot(li,t=>{hideAll();const off=SETOFF[li],type=TYPES[li],sp=SPEAKER[li];
  const sway=Math.sin(t*1.7+li)*0.06;
  if(type==='crane'||type==='pullback'){
   duo(off-1.5,0.85,off+1.35,0.35,0.3,-0.5);
   place(nia,off+2.9,-0.7,-0.5);idle(nia,t);face(nia,li===33?'grin':'calm');
   crowd.slice(0,li===33?6:3).forEach((c,i)=>{place(c,off-4.1+i*1.35,-0.7-(i%2)*0.9,0.3);idle(c,t);face(c,li===33?'grin':'calm');if(li===33)wave(c,t+i*0.22)});
  }else if(type==='ots'){
   duo(off-1.2,-1.05,off+0.4,-0.2,0.5,-0.25);
   place(nia,off+2.1,-0.95,-0.55);idle(nia,t);face(nia,'calm');
  }else if(type==='ecu'){
   duo(off-0.55,-0.4,off+0.8,-1.05,0.55,-0.7);
   place(nia,off+2.2,-0.7,-0.5);idle(nia,t);face(nia,'wide');
  }else if(type==='whip'){
   duo(off-1.05,0.2,off+1.1,-0.4,0.55,-0.8);
   place(nia,off+2.3,-1.1,-0.5);idle(nia,t);face(nia,'wide');
  }else{
   duo(off-0.12+sway,0.55,off+1.05,-0.35,0.38,-0.55);
   place(nia,off+2.05,-1.05,-0.5);idle(nia,t);face(nia,li%5===0?'wide':'calm');
  }
  idle(lina,t);idle(marco,t);
  face(lina,sp==='lina'?'grin':'calm');face(marco,sp==='marco'?'shout':'wide');
  if(li===14||li===20)face(lina,'shout');
  const [pa,pb]=PROPPLAN[li];
  holdProp(lina,pa,-0.18,0.92,0.52);holdProp(marco,pb,0.22,0.9,0.5);
  if(type==='whip'&&sp==='marco')wave(marco,t);
  if(li===33){wave(lina,t);wave(nia,t+0.3)}
  if(sp==='marco'&&(type==='whip'||type==='ots'))bangAt=headC(marco).add(V(0.34,0.55,0));
  shadowR=type==='crane'||type==='pullback'?15:10;
  cardAt=[CARDS[li][0],290,CARDS[li][1],CARDS[li][2]];
  if(type==='hero')camMove(t,li,V(off+0.1,0.98,4.65),V(off+0.1,1.16,3.95),V(off+0.1,1.5,-2.1),V(off+0.12,1.56,-2.4),46);
  else if(type==='ots')camMove(t,li,V(off+1.85,1.78,3.8),V(off+1.3,1.64,3.0),V(off-0.35,1.56,-2.4),V(off-0.45,1.6,-2.8),43);
  else if(type==='ecu')camMove(t,li,V(off+1.1,2.0,4.05),V(off+0.8,1.88,3.15),V(off-0.4,1.52,-2.3),V(off-0.5,1.58,-2.7),42,0,33);
  else if(type==='crane')camMove(t,li,V(off,3.9,6.6),V(off,2.3,5.1),V(off,1.85,-3.2),V(off,1.9,-3.7),48);
  else if(type==='whip')whipCam(t,li,V(off-2.55,1.72,3.65),V(off+2.15,1.62,3.3),V(off-1.0,1.6,-2.0),V(off+0.8,1.6,-2.1),li%2?0.05:-0.05);
  else if(type==='dolly')camMove(t,li,V(off,2.55,7.4),V(off,3.45,8.9),V(off+0.1,1.68,-3.2),V(off+0.1,1.62,-3.7),50,0.05,36);
  else camMove(t,li,V(off,2.3,6.9),V(off,3.7,9.2),V(off,1.9,-3.4),V(off,1.82,-4.2),50,0,37);
 });
}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["snail", "wears", "real", "iron", "armor", "foot", "soft", "squishy", "because", "vent", "water", "brings", "sulfur", "body", "builds", "iron-sulfide", "scales", "scaly-foot", "tiny", "armored", "grazer", "deep", "indian", "ocean", "hydrothermal", "vents", "wait", "covered", "metal", "plates", "hundreds", "hard", "overlapping", "layered", "chainmail", "tiles", "knight", "only", "known", "living", "animal", "skeleton", "suit", "round", "shell", "outer", "layer", "underneath", "thick", "springy", "organic", "bend", "snapping", "under", "aragonite", "tough", "mineral", "ordinary", "seashells", "together", "three", "layers", "spread", "force", "absorb", "energy", "stop", "cracks", "crab", "claw", "bounces", "magic", "laboratory", "tests", "resists", "punctures", "bending", "better", "scientists", "first", "found", "clustered", "kairei", "field", "two", "thousand", "one", "how", "metres", "below", "surface", "nearby", "black", "smokers", "blast", "mineral-rich", "fluid", "hotter", "degrees", "celsius", "boiled", "alive", "lives", "mixes", "cooler", "few", "scientific", "name", "means", "golden-haired", "scale-bearer", "fool's-gold", "minerals", "golden", "hair", "looks", "dark", "pyrite", "inside", "sulfur-eating", "bacteria", "turn", "chemicals", "food", "carries", "farm", "housed", "huge", "gland", "supplied", "unusually", "large", "heart", "size", "solitaire", "low", "paler", "unarmored", "same", "exactly", "depends", "world", "slow", "dressed", "head", "chemistry", "knight", "deep-sea", "nature", "forged", "wears", "subscribe", "share"]);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.72);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='lina'&&lina.root.visible)face(lina,'talk');if(sp==='marco'&&marco.root.visible)face(marco,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 ANIM.forEach(fn=>fn(t));
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
