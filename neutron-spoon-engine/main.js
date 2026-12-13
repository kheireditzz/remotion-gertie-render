// Video 206 Neutron Spoon Billion Tons — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["nova", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "narr", "leo", "nova", "leo", "narr", "nova"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#26324e');
scene.fog=new THREE.Fog('#4a4258',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.02;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
// inga=pahlawan engineer oranye hi-vis+cap, bram=peragu kapten navy+beret
const nova=SR.build({...base,jacket:'#0f7a6e',jacket2:'#0a5a50',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#d9a441'});
const leo=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[nova,leo,...crowd];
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
let seed=206;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1c2a4a');gr.addColorStop(0.55,'#4a3a5e');gr.addColorStop(1,'#c87a4a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<0;i++){const cl=new THREE.Group();cl.position.set(-60+rnd()*120,17+rnd()*10,-55-rnd()*30);scene.add(cl);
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



// ===== Video 206 sets ref ref-photos/: sendok stainless oval, pulsar beam magenta, Everest salju, gula kristal =====
const texTile=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a7a68';g.fillRect(0,0,w,h);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#9a8872':'#7c6c5a';g.fillRect(i*w/4+3,j*h/4+3,w/4-6,h/4-6)}
 for(let i=0;i<700;i++){g.fillStyle=['#a8947c','#6e5e4c'][i%2];g.globalAlpha=0.3;g.fillRect(rnd()*w,rnd()*h,18,3)}g.globalAlpha=1},6,6);
const texWoodT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a4c28';g.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){g.fillStyle=i%2?'#86603a':'#6e4828';g.fillRect(0,i*h/8,w,h/8)}
 for(let i=0;i<600;i++){g.fillStyle=['#96683e','#5e3c20'][i%2];g.globalAlpha=0.35;g.fillRect(rnd()*w,rnd()*h,30,3)}g.globalAlpha=1},3,2);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e6068';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#767a82','#484a52','#8a8e96','#e8ecf2'][i%4];g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,10+rnd()*26,5+rnd()*12)}g.globalAlpha=1},3,3);
const texSugar=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f4f0e6';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.fillStyle=['#ffffff','#e2dcc8','#fff8e2'][i%3];g.globalAlpha=0.8;g.fillRect(rnd()*w,rnd()*h,3,3)}g.globalAlpha=1},2,2);
const texStar=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#141a30';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#ffffff','#bcd8ff','#ffe8b8'][i%3];g.globalAlpha=0.5+rnd()*0.5;g.fillRect(rnd()*w,rnd()*h,2,2)}g.globalAlpha=1},4,2);
const MM={tile:mat('#ffffff',0.95,0,texTile),wood:mat('#ffffff',0.9,0,texWoodT),rock:mat('#ffffff',0.98,0,texRock),
 sugar:mat('#ffffff',0.65,0,texSugar),starbg:mat('#ffffff',1,0,texStar),
 steel:new THREE.MeshStandardMaterial({color:'#d8dde2',roughness:0.16,metalness:0.95}),
 steelDark:new THREE.MeshStandardMaterial({color:'#8a929c',roughness:0.28,metalness:0.9}),
 glow:new THREE.MeshStandardMaterial({color:'#ffd9a0',emissive:'#ff9a3c',emissiveIntensity:2.2,roughness:0.35}),
 glowCyan:new THREE.MeshStandardMaterial({color:'#bdf2ff',emissive:'#37c8e8',emissiveIntensity:1.8,roughness:0.3}),
 beam:new THREE.MeshBasicMaterial({color:'#e83ae8',transparent:true,opacity:0.55}),
 field:new THREE.MeshBasicMaterial({color:'#3a9ae8',transparent:true,opacity:0.7}),
 wall:mat('#a87a52',0.95),wall2:mat('#7a5a72',0.95),cream:mat('#f0e2c8',0.8),white:mat('#f6f0e2',0.6),
 dark:mat('#2a2226',0.9),black:mat('#17141a',0.6),red:mat('#c81e1e',0.5),teal:mat('#0f7a6e',0.7),
 orange:mat('#e86a10',0.7),gold:mat('#c9a227',0.32,0.75),brass:mat('#b08a3a',0.35,0.8),
 snow:mat('#eef2f8',0.85),tea:mat('#8a4a1e',0.35),leaf:mat('#2e6e34',0.9),grey:mat('#6e7680',0.7,0.2),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.12})};
const spinStars=[],beams=[],glows=[],scaleBeams=[],blades=[],steams=[];
function spoon(parent,x,y,z,s=1,glow=true){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const handle=box(1.25,0.055,0.17,MM.steel,-0.42,0,0,g);handle.scale.z=1;
 const tip=sph(0.11,MM.steel,-1.05,0,0,g);tip.scale.set(1.5,0.28,0.95);
 const neck=box(0.34,0.05,0.13,MM.steel,0.28,0,0,g);
 const bowl=sph(0.34,MM.steel,0.66,-0.015,0,g);bowl.scale.set(1.28,0.24,0.92);
 const inner=sph(0.30,MM.steelDark,0.66,0.018,0,g);inner.scale.set(1.22,0.18,0.86);
 const rim=mesh(new THREE.TorusGeometry(0.335,0.028,10,36),MM.steel,0.66,0.035,0,g);rim.rotation.x=Math.PI/2;rim.scale.set(1.28,0.92,1);
 if(glow){const ball=sph(0.20,MM.glow,0.66,0.14,0,g);ball.scale.y=0.82;glows.push(ball);
  const halo=sph(0.30,MM.glowCyan,0.66,0.14,0,g);halo.material=MM.glowCyan;halo.scale.y=0.7;glows.push(halo)}
 return g}
function cup(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.30,0.23,0.42,MM.white,0,0,0,g,24);cyl(0.27,0.27,0.04,MM.tea,0,0.20,0,g,24);
 const h=mesh(new THREE.TorusGeometry(0.17,0.035,8,24,Math.PI),MM.white,0.32,0,0,g);h.rotation.z=-Math.PI/2;
 cyl(0.42,0.34,0.05,MM.cream,0,-0.26,0,g,24);return g}
function sugarCube(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const c=box(0.62,0.62,0.62,MM.sugar,0,0,0,g);c.rotation.set(0.12,0.5,0.08);
 for(let i=0;i<26;i++)sph(0.028,MM.white,(rnd()-0.5)*0.62,(rnd()-0.5)*0.62,0.33,g);
 return g}
function everest(parent,x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const peak=mesh(new THREE.ConeGeometry(2.5,4.4,5),MM.rock,0,2.2,0,g);peak.rotation.y=0.5;
 const cap=mesh(new THREE.ConeGeometry(1.05,1.9,5),MM.snow,0,3.55,0,g);cap.rotation.y=0.5;
 for(const sx of[-2.2,2.3]){const r=mesh(new THREE.ConeGeometry(1.5,2.4,5),MM.rock,sx,1.2,0.4,g);const rc=mesh(new THREE.ConeGeometry(0.62,1.05,5),MM.snow,sx,2.05,0.4,g)}
 for(let i=0;i<4;i++){const cl=sph(0.55+rnd()*0.4,MM.white,-1.6+i*1.05,4.15+rnd()*0.35,0.7,g);cl.scale.y=0.42;cl.castShadow=false}
 return g}
function neutronStar(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const core=sph(0.85,MM.glow,0,0,0,g);glows.push(core);spinStars.push(g);
 for(const sd of[-1,1]){const b=mesh(new THREE.ConeGeometry(0.42,4.6,20,1,true),MM.beam,sd*2.45,sd*1.25,0,g);
  b.rotation.z=sd>0?-1.12:1.12+Math.PI;b.castShadow=false;beams.push(b)}
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(1.45+i*0.38,0.035,8,48),MM.field,0,0,0,g);
  ring.rotation.set(0.7+i*0.45,0.4*i,0.9);ring.castShadow=false}
 return g}
function city(parent,x,z,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 box(5.6,0.22,1.8,MM.dark,0,0.1,0,g);
 for(let i=0;i<11;i++){const hgt=0.8+((i*37)%5)*0.42;box(0.42,hgt,0.55,i%2?MM.grey:MM.wall2,-2.5+i*0.5,hgt/2+0.2,(i%2?0.35:-0.3),g);
  box(0.3,0.16,0.04,MM.glow,-2.5+i*0.5,hgt*0.65+0.2,(i%2?0.65:0.0),g)}
 return g}
function scaleProp(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.09,0.17,2.0,MM.brass,0,1.0,0,g,14);sph(0.16,MM.gold,0,2.14,0,g);
 const beam=new THREE.Group();beam.position.y=1.96;g.add(beam);scaleBeams.push(beam);
 const bar=cyl(0.04,0.04,3.0,MM.brass,0,0,0,beam,10);bar.rotation.z=Math.PI/2;
 for(const sd of[-1,1]){for(const dz of[-0.32,0.32]){const str=cyl(0.016,0.016,0.78,MM.dark,sd*1.42,-0.39,dz,beam,5);str.rotation.x=dz>0?0.4:-0.4}
  cyl(0.52,0.34,0.13,MM.gold,sd*1.42,-0.82,0,beam,22)}
 spoon(beam,-1.42,-0.52,0,0.62,true);sugarCube(beam,1.42,-0.42,0,0.72);
 return g}
function blender(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 box(0.72,0.62,0.72,MM.red,0,0.31,0,g);cyl(0.16,0.16,0.1,MM.dark,0,0.36,0.38,g,18);
 const jar=cyl(0.34,0.26,0.95,MM.glass,0,1.1,0,g,20);jar.castShadow=false;
 cyl(0.36,0.36,0.1,MM.dark,0,1.62,0,g,20);
 const bl=box(0.52,0.05,0.12,MM.steel,0,0.72,0,g);blades.push(bl);
 const bl2=box(0.12,0.05,0.52,MM.steel,0,0.72,0,g);blades.push(bl2);
 return g}
function kitchen(parent,sink=false){box(30,0.5,17,MM.tile,0,-0.25,-2,parent);
 box(18,9,0.4,sink?MM.wall2:MM.wall,0,4.5,-9.8,parent);
 for(let i=0;i<4;i++){box(2.4,2.2,0.25,MM.wood,-6.4+i*4.3,6.7,-9.45,parent);box(0.5,0.08,0.08,MM.brass,-6.4+i*4.3,5.85,-9.25,parent)}
 const win=box(3.4,3.0,0.12,MM.starbg,6.9,4.6,-9.5,parent);win.castShadow=false;
 box(3.6,0.16,0.2,MM.cream,6.9,6.15,-9.42,parent);box(3.6,0.16,0.2,MM.cream,6.9,3.05,-9.42,parent);
 // meja retak tengah
 const tg=new THREE.Group();tg.position.set(0,0,-3.4);parent.add(tg);
 box(8.8,0.3,3.5,MM.wood,0,1.04,0,tg);
 for(const sx of[-4,4])for(const sz of[-1.45,1.45])box(0.32,1.0,0.32,MM.dark,sx,0.5,sz,tg);
 for(let i=0;i<7;i++){const cr=box(0.9-i*0.07,0.045,0.09,MM.black,-0.4+i*0.55,1.21,0.35-Math.abs(i-3)*0.22,tg);cr.rotation.y=(i%2?0.55:-0.45)}
 spoon(tg,0.55,1.34,-0.55,1.05,true).rotation.z=-0.1;
 cup(tg,-3.2,1.48,0.75,1.0);cup(tg,3.45,1.48,0.65,0.9);sugarCube(tg,-2.25,1.52,-0.75,0.85);
 blender(tg,3.9,1.19,-0.95,0.9);
 for(let i=0;i<5;i++){const plate=cyl(0.52,0.4,0.07,MM.white,-4.15,1.24+i*0.1,-0.7,tg,26)}
 if(sink){box(3.6,0.85,1.5,MM.steelDark,-5.6,0.95,-5.6,parent);box(3.1,0.25,1.1,MM.dark,-5.6,1.42,-5.6,parent);
  const faucet=cyl(0.07,0.07,1.15,MM.steel,-5.6,2.0,-6.15,parent,12);
  const spout=cyl(0.06,0.06,0.85,MM.steel,-5.6,2.55,-5.78,parent,12);spout.rotation.x=Math.PI/2;
  for(let i=0;i<6;i++){const st=sph(0.16,MM.white,-5.9+rnd()*0.7,1.75+i*0.28,-5.6,parent);st.castShadow=false;steams.push(st)}}
 board('1 BILLION TONS',-6.7,4.15,-4.6,0.18,0.95,parent,'ONE TEASPOON');
 board('DEAD STAR',6.7,4.15,-4.6,-0.18,0.95,parent,'NOT FOOD');
 board(sink?'YOU WASH THE DISHES':'HEAVIER THAN EVERY HUMAN',0,7.35,-9.3,0,1.02,parent,sink?'THEN...':'ALIVE!');
 return tg}
function ground(parent,material){box(30,0.5,17,material,0,-0.25,-2,parent)}
const setA=new THREE.Group();scene.add(setA);kitchen(setA,false);
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{ground(setB,mat('#232038',1));const bg=box(24,11,0.3,MM.starbg,0,5.2,-10.2,setB);bg.castShadow=false;
 neutronStar(setB,0,4.15,-6.2,1.35);
 const giant=sph(2.15,mat('#e88a3a',0.75),-7.4,4.6,-7.6,setB);giant.material.emissive=new THREE.Color('#7a3408');giant.material.emissiveIntensity=0.8;glows.push(giant);
 for(let i=0;i<10;i++){const frag=mesh(new THREE.ConeGeometry(0.32,1.15,5),MM.orange,-6.2+rnd()*3.2,2.6+rnd()*4.2,-6.4,setB);frag.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 city(setB,5.9,-6.7,1.05,0.25);city(setB,-5.8,-3.4,0.72,0.1);
 for(let i=0;i<14;i++){const at=sph(0.22,i%2?MM.glowCyan:MM.red,-4.5+i*0.68,1.05+Math.sin(i)*0.24,-4.9,setB);at.castShadow=false}
 board('20 KM ACROSS',-6.7,4.3,-4.4,0.16,0.95,setB,'HEAVIER THAN SUN');
 board('SUPERNOVA',6.8,4.3,-4.4,-0.16,0.95,setB,'CORE COLLAPSES');
 board('CITY-SIZED CORPSE',0,7.5,-9.6,0,1.0,setB,'NEUTRON STAR')}
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{ground(setC,MM.tile);box(18,9,0.4,MM.wall2,0,4.5,-9.8,setC);
 everest(setC,-5.9,-7.4,1.12,0.1);sugarCube(setC,5.8,1.05,-6.2,2.5);
 scaleProp(setC,0,0.15,-5.4,1.28);
 blender(setC,6.9,0,-3.2,1.35);cup(setC,-6.8,0.62,-3.1,1.7);
 neutronStar(setC,0,6.55,-8.6,0.78);
 board('EVEREST',-6.7,4.5,-4.5,0.16,0.95,setC,'SQUEEZED');
 board('SUGAR CUBE',6.7,4.5,-4.5,-0.16,0.95,setC,'SAME DENSITY');
 board('1,000,000,000 TONS',0,7.6,-9.4,0,1.02,setC,'ONE TEASPOON')}
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);kitchen(setD,true);
// prop digenggam
const heldSpoon=new THREE.Group();scene.add(heldSpoon);spoon(heldSpoon,0,0,0,1,true);
function holdSpoon(c){heldSpoon.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.62).addScaledVector(sd,0.52);P.y=1.32;
 heldSpoon.scale.setScalar(0.62);heldSpoon.position.copy(P);heldSpoon.rotation.set(0.05,c.root.rotation.y-0.22,-0.14);
 const grip=P.clone().addScaledVector(sd,-0.52).add(V(0,-0.03,0));
 arm(c,'Left',grip,dirW(c,1,-0.45,0.3));return P}
const heldCup=new THREE.Group();scene.add(heldCup);cup(heldCup,0,0,0,0.85);
function holdCup(c){heldCup.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,-0.38);P.y=1.12;
 heldCup.scale.setScalar(0.72);heldCup.position.copy(P);heldCup.rotation.set(0.04,c.root.rotation.y,0.05);
 arm(c,'Right',P.clone().add(V(0,-0.18,0)),dirW(c,-1,-0.35,0.35))}
const heldDish=new THREE.Group();scene.add(heldDish);
{cyl(0.52,0.4,0.07,MM.white,0,0,0,heldDish,26);cyl(0.42,0.34,0.06,MM.cream,0,0.09,0,heldDish,26);spoon(heldDish,0,0.2,0,0.5,false)}
function holdDish(c){heldDish.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.55).addScaledVector(sd,0.28);P.y=1.0;
 heldDish.scale.setScalar(0.85);heldDish.position.copy(P);heldDish.rotation.set(0.1,c.root.rotation.y,0.04);
 arm(c,'Left',P.clone().add(V(0,-0.12,0)),dirW(c,1,-0.4,0.3))}
let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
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
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;heldSpoon.visible=false;heldCup.visible=false;heldDish.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(nova,x1,z1,ry1);place(leo,x2,z2,ry2)}

const CARDS=[["HEAVIER THAN EVERY HUMAN!", 285, 60, "#ffe36b"], ["IT'S A TEASPOON?!", 300, 88, "#ffffff"], ["NOT FOOD. DEAD STAR.", 300, 84, "#7ff2e2"], ["CITY-SIZED, SUN-HEAVY", 285, 72, "#ffe36b"], ["SQUEEZED INTO A CITY?!", 285, 72, "#ffffff"], ["20 KM, HEAVIER THAN SUN", 285, 72, "#7ff2e2"], ["GIANT STAR, NO FUEL", 300, 84, "#ffe36b"], ["SWITCHES OFF QUIETLY?", 285, 72, "#ffffff"], ["CORE COLLAPSES. BOOM.", 285, 76, "#ff8a7a"], ["SUPERNOVA!", 300, 110, "#ffe36b"], ["DIES BUT HEAVIER?", 300, 88, "#ffffff"], ["SAME MASS, LESS SPACE", 285, 76, "#7ff2e2"], ["PROTONS + ELECTRONS", 300, 80, "#ffe36b"], ["ATOMS ARE EMPTY?", 300, 88, "#ffffff"], ["REMOVE THE SPACE!", 300, 88, "#7ff2e2"], ["1 BILLION TONS", 300, 96, "#ffe36b"], ["ON THIS TINY SPOON?!", 285, 76, "#ffffff"], ["MORE THAN ALL HUMANS", 285, 76, "#7ff2e2"], ["EVEREST IN A SUGAR CUBE", 285, 68, "#ffe36b"], ["EVEREST IN MY TEA?!", 300, 84, "#ffffff"], ["DENSITY, NOT A RECIPE", 285, 76, "#7ff2e2"], ["HUNDREDS OF SPINS / SEC", 285, 68, "#ffe36b"], ["FASTER THAN A BLENDER?!", 285, 72, "#ffffff"], ["COSMIC LIGHTHOUSES", 300, 84, "#7ff2e2"], ["BILLIONS OF TIMES GRAVITY", 285, 64, "#ff8a7a"], ["PUNCH THROUGH THE TABLE?", 285, 68, "#ffffff"], ["TABLE. FLOOR. DOWN.", 300, 88, "#ff8a7a"], ["NOBODY COULD SCOOP IT", 285, 72, "#ffe36b"], ["THOUGHT EXPERIMENT?", 300, 84, "#ffffff"], ["NUMBERS REAL, SPOON IMAGINED", 285, 60, "#7ff2e2"], ["NICER MEASURES THEM", 300, 80, "#ffe36b"], ["BILLION-TON SPOON...", 300, 84, "#ffffff"], ["WASHING UP WAS HARD?", 285, 76, "#7ff2e2"], ["YOU WASH THE DISHES!", 285, 76, "#ffe36b"], ["ONE IMPOSSIBLE WEIGHT", 285, 76, "#ffffff"], ["DON'T DROP IT AGAIN!", 300, 84, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "crane", "whip", "snap", "dolly", "hero", "ots", "hero", "whip", "snap", "crane", "ots", "dolly", "crane", "whip", "hero", "snap", "ots", "dolly", "hero", "whip", "snap", "ots", "hero", "crane", "ots", "whip", "hero", "dolly", "crane", "hero"]
for(let li=0;li<36;li++){const off=OFFS[li],type=TYPES[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];
  duo(off-0.95,0.45,off+1.1,-0.35,0.1,-0.16);idle(nova,t);idle(leo,t);
  if(li===1){leo.root.position.y=-0.16;leo.root.rotation.z=0.1}
  if(off>=80){place(guide,off-2.75,0.2,0.42);idle(guide,t);face(guide,li>=33?'grin':'wide');holdDish(guide)}
  face(nova,sp==='nova'?'grin':'wide');face(leo,sp==='leo'?'wide':'calm');
  const spoonP=holdSpoon(nova);
  if(li===1)arm(leo,'Right',spoonP.clone().add(V(-0.25,-0.18,0)),dirW(leo,-1,-0.3,0.3));
  else if(li===35){wave(nova,t);wave(leo,t+0.2);face(nova,'grin');face(leo,'grin')}
  else {pointAt(nova,V(off+0.3,2.7,-4.6));holdCup(leo)}
  if(li===34||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.95-(i%2)*0.85,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(type==='hero')camHero(t,li,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+1.0,2.5,5.8),V(off+0.7,2.35,4.4),V(off+0.3,2.7,-3.2),V(off+0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+0.5,4.2,8.2),V(off+0.1,2.7,6.1),V(off+0.3,1.65,-3.2),V(off+0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='leo')bangAt=headC(leo).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["spoon", "heavier", "human", "alive", "teaspoon", "because", "food", "dead", "star", "neutron", "city-sized", "sun", "twenty", "kilometres", "giant", "fuel", "core", "collapses", "explode", "supernova", "mass", "space", "gravity", "protons", "electrons", "neutrons", "atoms", "empty", "dense", "nasa", "billion", "tons", "everest", "sugar", "cube", "density", "spin", "hundreds", "second", "blender", "pulsars", "beams", "lighthouses", "billions", "table", "floor", "sinking", "scoop", "thought", "experiment", "numbers", "real", "imagination", "nicer", "dishes", "impossible", "weight", "subscribe"]);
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
const CHARMAP={nova,leo};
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
 if(talking(li,t)){if(sp==='nova'&&nova.root.visible)face(nova,'talk');if(sp==='leo'&&leo.root.visible)face(leo,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of spinStars)s.rotation.y=t*1.9;
 beams.forEach((b,i)=>{const k=1+Math.sin(t*5+i*2)*0.08;b.scale.set(k,1,k)});
 glows.forEach((g,i)=>{const k=1+Math.sin(t*3.4+i)*0.045;g.scale.x*=1;g.rotation.y=t*0.8+i});
 for(const b of scaleBeams)b.rotation.z=-0.13+Math.sin(t*1.7)*0.03;
 for(const b of blades)b.rotation.y=t*22;
 steams.forEach((s,i)=>{s.position.y=1.75+((t*0.35+i*0.17)%1.4);s.position.x+=Math.sin(t*2+i)*0.0006});
 heldSpoon.rotation.z=-0.14+Math.sin(t*2.0)*0.025;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
