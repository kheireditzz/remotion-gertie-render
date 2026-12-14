// Video 256 Andean Condor — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const L=i=>FL[i].start,DUR=FL[FL.length-1].end+1.1; // tail callback hold >=90dtk
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc0d8');
scene.fog=new THREE.Fog('#c4d8c2',42,135);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#fff0d4','#6a7a54',2.4);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.805;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.2;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e7a6e',jacket2:'#0a564c',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#c83a2a'],hat:'boonie',hatCol:'#e8dcc0'});
const finn=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const guide=crowd[0];const ALL=[maya,finn,...crowd];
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
let seed=256;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4a8a9a');gr.addColorStop(0.5,'#8ab89a');gr.addColorStop(1,'#f0d0a0');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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















// ===== Video 256 sets ref ref-photos/: hitam, sayap lebar panel perak-putih, primer jari
// terpisah, ruff leher putih, kepala botak pink-coklat, karunkel jantan, paruh ujung gading =====
const texPuna=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#98986c';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){g.strokeStyle=['#cbb06a','#7a8a42','#dcc07e','#5f7a38','#a8a05c'][i%5];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*18);g.stroke()}g.globalAlpha=1},7,7);
const texBlackFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1c1a20';g.fillRect(0,0,w,h);
 for(let rI=0;rI<12;rI++)for(let cI=0;cI<9;cI++){const x=cI*58+(rI%2)*29,y=rI*44;
  g.fillStyle=['#26242c','#141218','#322e38','#1e1c24'][(rI+cI)%4];
  g.beginPath();g.ellipse(x,y,32,26,0,0,7);g.fill();
  g.strokeStyle='#454050';g.lineWidth=3;g.beginPath();g.ellipse(x,y,32,26,0,0.15,2.9);g.stroke()}},3,3);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a3967f';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){g.fillStyle=['#b3a68e','#8d7f6a','#c0b198','#7d6f5a','#a89478'][i%5];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*52,8+rnd()*26,rnd()*3,0,7);g.fill()}
 g.globalAlpha=0.55;g.strokeStyle='#4e463a';g.lineWidth=3;
 for(let i=0;i<26;i++){const y0=rnd()*h;g.beginPath();g.moveTo(-20,y0);
  g.lineTo(w*0.35,y0+(rnd()-0.5)*70);g.lineTo(w*0.7,y0+(rnd()-0.5)*90);g.lineTo(w+20,y0+(rnd()-0.5)*60);g.stroke()}
 g.globalAlpha=0.7;g.strokeStyle='#3f382e';g.lineWidth=2;
 for(let i=0;i<40;i++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);
  for(let k=0;k<4;k++){x+=(rnd()-0.5)*36;y+=18+rnd()*30;g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<420;i++){g.fillStyle=['#5f7a38','#7a8a42','#4e6a30'][i%3];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*9,2+rnd()*5,0,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f6ecd2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#17141a';
 // far wing (behind, up-left)
 g.beginPath();g.moveTo(230,320);g.quadraticCurveTo(180,190,84,120);g.quadraticCurveTo(150,240,196,336);g.closePath();g.fill();
 // near wing broad up-right with silver panel
 g.beginPath();g.moveTo(216,336);g.quadraticCurveTo(300,170,448,104);g.quadraticCurveTo(470,96,472,116);
 g.quadraticCurveTo(392,252,318,352);g.quadraticCurveTo(262,378,216,336);g.closePath();g.fill();
 g.fillStyle='#e8ecec';g.beginPath();g.ellipse(348,224,92,36,-0.78,0,7);g.fill();
 g.fillStyle='#17141a';
 for(let f=0;f<6;f++){g.save();g.translate(448+f*4,112+f*17);g.rotate(-0.72+f*0.23);
  g.fillRect(0,-8,82,16);g.restore()}
 // long body + wedge tail
 g.beginPath();g.moveTo(96,384);g.quadraticCurveTo(240,344,392,356);g.quadraticCurveTo(436,362,442,388);
 g.quadraticCurveTo(420,420,320,428);g.quadraticCurveTo(190,432,110,412);g.closePath();g.fill();
 g.beginPath();g.moveTo(116,392);g.lineTo(38,362);g.lineTo(58,404);g.lineTo(36,436);g.lineTo(122,418);g.closePath();g.fill();
 // white ruff + bald head profile + caruncle + hooked ivory beak
 g.fillStyle='#ffffff';g.beginPath();g.ellipse(420,382,32,44,0.3,0,7);g.fill();
 g.fillStyle='#8a5a4a';g.beginPath();g.ellipse(458,366,31,27,0.2,0,7);g.fill();
 g.fillStyle='#5c241c';g.beginPath();g.ellipse(450,338,27,13,-0.25,0,7);g.fill();
 g.fillStyle='#e8dcc0';g.beginPath();g.moveTo(476,354);g.quadraticCurveTo(504,366,498,392);
 g.quadraticCurveTo(494,412,476,402);g.quadraticCurveTo(484,384,470,374);g.closePath();g.fill();
 g.fillStyle='#4a2c14';g.beginPath();g.arc(464,360,7,0,7);g.fill();
 g.textAlign='center';g.font='54px Anton, sans-serif';g.fillStyle='#7a4c10';g.fillText('ANDEAN CONDOR',w/2,h*0.90);
 g.font='48px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('5 HOURS NO FLAP?!',w/2,h*0.97);});
const MM={feather:mat('#ffffff',0.95,0,texBlackFeather),black:mat('#17141a',0.85),blackSoft:mat('#26222a',0.95),
 white:mat('#ffffff',0.9),silver:mat('#b9c1c8',0.9),skin:mat('#8a5a4a',0.75),skin2:mat('#a87a62',0.75),
 caruncle:mat('#5c241c',0.65),beak:mat('#e8dcc0',0.45),beakBase:mat('#6a5a4a',0.5),
 eyeBrown:mat('#4a2c14',0.25),eyeRed:mat('#a8121e',0.25),eye:mat('#1a120c',0.25),
 legGrey:mat('#8a9298',0.7),claw:mat('#3a3430',0.5),chick:mat('#9a9290',0.98),egg:mat('#eef2ea',0.55),
 puna:mat('#ffffff',1,0,texPuna),rock:mat('#ffffff',0.95,0,texRock),rockD:mat('#7a6f5e',0.95),
 snow:mat('#f4f8fa',0.85),peak:mat('#8a97a4',0.95),dry:mat('#cbb06a',0.98),ichu:mat('#d8bc72',0.98),
 leaf:mat('#5a7038',0.98),leaf2:mat('#6d8142',0.98),wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),
 soil:mat('#8a7a52',0.98),soilD:mat('#6f7a44',0.98),adobe:mat('#c8a878',0.95),tile:mat('#a84e2e',0.85),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),red:mat('#c83a2a',0.6),
 yellow:mat('#f2cf2c',0.6),teal:mat('#0e7a6e',0.6),wool:mat('#e8dcc0',0.98),wool2:mat('#a87a52',0.98),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 thermal:new THREE.MeshStandardMaterial({color:'#ffe9a8',transparent:true,opacity:0.16,roughness:0.4,emissive:'#c89a1e',emissiveIntensity:0.1}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
function wingPlan(sd,material,scale=1){const sh=new THREE.Shape();
 sh.moveTo(0,0.58);sh.quadraticCurveTo(sd*1.5,0.62,sd*2.75,0.34);sh.quadraticCurveTo(sd*3.05,0.26,sd*3.02,0.02);
 sh.quadraticCurveTo(sd*2.5,-0.34,sd*1.9,-0.52);sh.quadraticCurveTo(sd*1.2,-0.78,sd*0.45,-0.8);
 sh.quadraticCurveTo(sd*0.08,-0.62,0,-0.2);sh.closePath();
 const geo=new THREE.ExtrudeGeometry(sh,{depth:0.07,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.04,bevelSegments:1,curveSegments:10});
 const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;
 m.rotation.x=-Math.PI/2;m.scale.setScalar(scale);return m}
function condor(parent,x,z,s=1,ry=0,mode='stand',y=0,sex='male'){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const soaring=(mode==='soar'||mode==='fly');
 const bodyY=soaring?0:(mode==='nest'?0.82:0.98);
 if(soaring){g.rotation.x=0.05;g.rotation.z=0.07}
 const body=sph(0.52,MM.feather,0,bodyY,0,g);body.scale.set(0.72,0.68,1.72);
 const breast=sph(0.4,MM.blackSoft,0,bodyY-0.1,0.42,g);breast.scale.set(0.6,0.78,0.85);
 const back=sph(0.42,MM.feather,0,bodyY+0.16,-0.18,g);back.scale.set(0.66,0.55,1.35);
 for(const sd of[-1,1]){
  const wg=new THREE.Group();wg.position.set(sd*0.26,bodyY+0.2,0.22);g.add(wg);
  if(soaring){
   wg.rotation.z=sd*0.13;
   const wing=wingPlan(sd,MM.feather);wg.add(wing);
   const panel=wingPlan(sd,MM.silver,0.62);panel.position.set(sd*0.18,0.075,-0.3);wg.add(panel);
   for(let f=0;f<6;f++){const prim=box(1.02,0.045,0.17,MM.black,sd*(3.28+f*0.045),0.05+f*0.014,-0.34+f*0.19,wg);
    prim.rotation.y=sd*(-0.55+f*0.21)}
  }else{
   const cov=sph(0.5,MM.feather,sd*0.34,-0.32,-0.42,wg);cov.scale.set(0.34,0.92,1.5);cov.rotation.x=0.34;
   const panel=sph(0.38,MM.silver,sd*0.44,-0.38,-0.56,wg);panel.scale.set(0.2,0.6,0.98);panel.rotation.x=0.34;
   for(let f=0;f<4;f++){const prim=box(0.1,0.04,0.95,MM.black,sd*(0.32+f*0.07),-0.72-f*0.05,-0.95-f*0.06,wg);prim.rotation.x=0.46}}}
 // short wedge tail
 for(let i=-2;i<=2;i++){const tf=box(0.19,0.04,0.66,MM.black,i*0.15,bodyY+(soaring?0.02:-0.24),-1.06,g);
  tf.rotation.y=i*0.13;if(!soaring)tf.rotation.x=0.5}
 // white ruff: flattened torus collar + small fluff, proportional to neck
 const ruffY=bodyY+(soaring?0.14:0.4),ruffZ=soaring?0.72:0.56;
 const ruff=mesh(new THREE.TorusGeometry(0.23,0.115,10,22),MM.white,0,ruffY,ruffZ,g);
 ruff.scale.set(0.92,1.08,0.8);
 for(let i=0;i<8;i++){const a=i/8*6.28;
  const fl=sph(0.068,MM.white,Math.cos(a)*0.24,ruffY+Math.sin(a)*0.26,ruffZ-0.02,g);fl.scale.set(0.9,0.9,0.7)}
 // bare neck + small bald head, held low/forward when soaring
 limbTube(g,[[0,bodyY+0.16,0.5],[0,ruffY+0.08,ruffZ+0.1],[0,ruffY+(soaring?0.16:0.3),ruffZ+0.22]],0.105,MM.skin2);
 const headG=new THREE.Group();headG.position.set(0,ruffY+(soaring?0.2:0.42),ruffZ+0.3);headG.scale.setScalar(0.82);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.23,MM.skin,0,0,0,headG);head.scale.set(0.72,0.92,1.12);
 const cheek=sph(0.17,MM.skin2,0,-0.09,0.1,headG);cheek.scale.set(0.7,0.85,0.85);
 if(sex==='male'){
  const car=sph(0.19,MM.caruncle,0,0.2,0.03,headG);car.scale.set(0.24,0.62,1.18);
  const car2=sph(0.15,MM.caruncle,0,0.3,-0.1,headG);car2.scale.set(0.22,0.55,0.95);
  limbTube(headG,[[0,-0.16,0.16],[0,-0.3,0.2],[0,-0.4,0.12]],0.055,MM.caruncle);
 }else{
  const crown=sph(0.18,MM.skin2,0,0.15,-0.03,headG);crown.scale.set(0.66,0.58,1.02)}
 limbTube(headG,[[0,0.1,0.2],[0,0.03,0.42],[0,-0.12,0.48],[0,-0.27,0.4]],0.062,MM.beak);
 const btip=mesh(new THREE.ConeGeometry(0.062,0.24,10),MM.beak,0,-0.34,0.38,headG);btip.rotation.x=2.9;
 limbTube(headG,[[0,-0.15,0.24],[0,-0.24,0.38],[0,-0.28,0.36]],0.042,MM.beakBase);
 for(const sd of[-1,1]){
  sph(0.047,sex==='male'?MM.eyeBrown:MM.eyeRed,sd*0.135,0.07,0.18,headG);
  sph(0.026,MM.eye,sd*0.145,0.07,0.215,headG);
  const hi=sph(0.01,MM.white,sd*0.145-0.012,0.1,0.24,headG);hi.castShadow=false}
 if(!soaring)for(const sd of[-1,1]){
  const thigh=sph(0.2,MM.blackSoft,sd*0.22,bodyY-0.42,0.05,g);thigh.scale.set(0.78,1.2,0.92);
  limbTube(g,[[sd*0.22,bodyY-0.6,0.08],[sd*0.23,0.3,0.1],[sd*0.23,0.06,0.12]],0.05,MM.legGrey);
  for(const [tx,tz,ta] of [[-0.11,0.16,0.45],[0.01,0.2,0],[0.12,0.15,-0.45],[0,-0.13,3.14]]){
   const toe=cyl(0.032,0.04,0.27,MM.legGrey,sd*0.23+tx,0.04,0.12+tz,g,8);
   toe.rotation.x=Math.PI/2;toe.rotation.y=ta;
   const cl=mesh(new THREE.ConeGeometry(0.03,0.12,7),MM.claw,sd*0.23+tx*1.8,0.04,0.12+tz*1.7,g);
   cl.rotation.x=Math.PI/2+(tz>0?0.5:-0.5+Math.PI)}}
 if(mode==='nest'){
  const chick=new THREE.Group();chick.position.set(1.0,0,0.62);chick.scale.setScalar(1.4);g.add(chick);
  const cb=sph(0.34,MM.chick,0,0.4,0,chick);cb.scale.set(0.88,0.92,1.08);
  sph(0.2,MM.chick,0,0.78,0.22,chick);
  const cr=sph(0.24,MM.wool2,0,0.62,0.1,chick);cr.scale.set(0.95,0.7,0.8);
  for(const sd of[-1,1]){const cw=sph(0.24,MM.chick,sd*0.3,0.42,-0.05,chick);cw.scale.set(0.4,0.8,1.1)}
  limbTube(chick,[[0,0.76,0.4],[0,0.66,0.56],[0,0.52,0.52]],0.055,MM.beakBase);
  for(const sd of[-1,1])sph(0.038,MM.eye,sd*0.11,0.84,0.36,chick);
  const egg=sph(0.24,MM.egg,-0.9,0.2,0.6,g);egg.scale.set(0.82,1.05,0.82)}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function alpaca(parent,x,z,s=1,ry=0,wool=MM.wool){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const b=sph(0.5,wool,0,0.95,0,g);b.scale.set(0.78,0.85,1.25);
 limbTube(g,[[0,1.15,0.5],[0,1.6,0.62],[0,1.95,0.66]],0.13,wool);
 const hd=sph(0.2,wool,0,2.05,0.72,g);hd.scale.set(0.72,0.9,1.05);
 for(const sd of[-1,1]){const ear=mesh(new THREE.ConeGeometry(0.06,0.24,7),wool,sd*0.13,2.28,0.62,g);ear.rotation.z=sd*-0.3;
  sph(0.03,MM.eye,sd*0.1,2.1,0.86,g)}
 for(const [lx,lz] of [[-0.24,0.34],[0.24,0.34],[-0.24,-0.36],[0.24,-0.36]])
  limbTube(g,[[lx,0.72,lz],[lx,0.34,lz],[lx,0.04,lz+0.03]],0.07,wool);
 const tail=sph(0.16,wool,0,1.18,-0.62,g);tail.scale.set(0.8,0.9,0.8);
 return g}
function thermal(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<5;i++){const ring=mesh(new THREE.TorusGeometry(1.5-i*0.16,0.042,8,36),MM.thermal,0,0.7+i*0.95,0,g);
  ring.rotation.x=Math.PI/2;ring.castShadow=false}
 for(let i=0;i<9;i++){const b=sph(0.05+rnd()*0.05,MM.glow,(rnd()-0.5)*2.2,0.6+rnd()*4.2,(rnd()-0.5)*2.2,g);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}
 return g}
function andes(parent,village=false){
 const ground=box(30,0.4,18,MM.puna,0,-0.22,-3.5,parent);ground.castShadow=false;
 for(let i=0;i<110;i++){const tx=-13+rnd()*26,tz=-9+rnd()*11.5;
  if(Math.abs(tx)<3.8&&tz>-3.0)continue;
  const tu=mesh(new THREE.ConeGeometry(0.24+rnd()*0.2,0.5+rnd()*0.55,7),i%3?MM.ichu:MM.dry,tx,0.24,tz,parent);
  tu.rotation.z=(rnd()-0.5)*0.4}
 for(let i=0;i<18;i++){const r=sph(0.16+rnd()*0.42,i%2?MM.rock:MM.rockD,-12+rnd()*24,0.08,-2.6-rnd()*6,parent);r.scale.y=0.55}
 // Andes canyon wall (Colca-like): rock face + angled buttresses + strata ledges with
 // vegetation sitting ON ledges + snow peaks above + clouds
 const wall=box(38,11,2.4,MM.rock,0,3.4,-14.5,parent);wall.rotation.z=0.012;
 for(let i=0;i<7;i++){const bx=-15+i*5.0;
  const but=box(2.6,8.6-((i*29)%3)*1.1,2.6,i%2?MM.rockD:MM.rock,bx,2.9,-12.9-(i%2)*0.7,parent);
  but.rotation.y=(i%2?1:-1)*0.3;but.rotation.z=(i%2?1:-1)*0.045;
  for(let lI=0;lI<3;lI++){const ly=1.5+lI*2.1+((i+lI)%2)*0.5;
   const led=box(2.9-lI*0.45,0.32,1.25,lI%2?MM.rockD:MM.rock,bx+(lI-1)*0.5,ly,-11.55-(i%2)*0.6,parent);
   led.rotation.y=(lI-1)*0.18;led.rotation.z=(lI%2?1:-1)*0.05;
   for(let vI=0;vI<3;vI++){const veg=sph(0.34-vI*0.05,(vI+lI)%2?MM.leaf:MM.leaf2,
     bx+(lI-1)*0.5-0.85+vI*0.85,ly+0.3,-11.5-(i%2)*0.6,parent);
    veg.scale.set(1.25,0.62,0.85)}}}
 for(let i=0;i<5;i++){const pk=mesh(new THREE.ConeGeometry(6.5+i*1.1,9.5+i*1.3,8),MM.peak,-20+i*10.5,6.4,-24-i*1.6,parent);
  pk.scale.z=0.5;pk.castShadow=false;
  const cap=mesh(new THREE.ConeGeometry(2.5+i*0.35,3.8+i*0.45,8),MM.snow,-20+i*10.5,10.4+i*1.15,-24-i*1.6,parent);
  cap.scale.z=0.5;cap.castShadow=false}
 for(let i=0;i<4;i++){const cl=new THREE.Group();cl.position.set(-11+i*7.2,9.2+(i%2)*1.2,-18-i*1.4);parent.add(cl);
  for(let k=0;k<5;k++){const pu=sph(0.8+((k*29)%3)*0.28,MM.snow,k*0.9-1.8,((k*17)%3)*0.2,0,cl);
   pu.scale.set(1.35,0.46,0.8);pu.castShadow=false}}
 // dry stone wall + terraces
 for(let i=0;i<13;i++){const st=sph(0.34+((i*23)%3)*0.1,i%2?MM.rock:MM.rockD,-8.8+i*0.92,0.24,-6.4,parent);st.scale.set(1.25,0.72,0.8);st.rotation.y=i*0.6}
 for(let tI=0;tI<3;tI++){box(7.5-tI*1.3,0.42,1.5,tI%2?MM.soilD:MM.leaf,8.6,0.21+tI*0.42,-8.6-tI*0.9,parent);
  for(let i=0;i<7;i++){const tu=mesh(new THREE.ConeGeometry(0.2,0.5,7),MM.leaf2,5.6+i*0.95,0.66+tI*0.42,-8.6-tI*0.9,parent)}}
 const shrub=(x,z,s)=>{for(let i=0;i<4;i++){const c=sph(0.42*s,i%2?MM.leaf:MM.leaf2,x+(rnd()-0.5)*0.7,0.36*s,z+(rnd()-0.5)*0.5,parent);c.scale.y=0.66}};
 shrub(-7.8,-5.2,1.1);shrub(7.4,-4.8,0.95);shrub(-10.5,-8,1.3);shrub(11,-7.6,1.2);
 if(village){
  for(const [hx,hz,hs] of [[-8.8,-9.2,1],[-5.6,-10.2,0.85],[6.2,-10,0.95],[9.4,-9,0.8]]){
   box(2.3*hs,1.5*hs,1.9*hs,MM.adobe,hx,0.75*hs,hz,parent);
   const roof=mesh(new THREE.ConeGeometry(1.95*hs,0.95*hs,4),MM.tile,hx,1.95*hs,hz,parent);roof.rotation.y=Math.PI/4;
   box(0.5*hs,0.85*hs,0.08,MM.wood,hx,0.44*hs,hz+0.98*hs,parent);
   box(0.42*hs,0.42*hs,0.08,MM.glass,hx+0.62*hs,0.95*hs,hz+0.98*hs,parent)}}
 for(let i=0;i<10;i++){const lf=sph(0.06,MM.ichu,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.8,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 canyon thermal hook
const setA=new THREE.Group();scene.add(setA);
{andes(setA);
 thermal(setA,2.6,-6.2,1.15);
 condor(setA,0.2,-7.8,0.62,0.42,'soar',3.95,'male');
 const hookRock=sph(1.15,MM.rock,1.15,0.14,-2.75,setA);hookRock.scale.set(1.35,0.58,0.95);
 condor(setA,0.8,-2.9,0.88,0.65,'stand',0.62,'female');
 condor(setA,-3.7,-4.9,1.02,1.08,'stand',0,'female');
 alpaca(setA,5.6,-6.8,0.9,-0.5);alpaca(setA,6.9,-7.6,0.75,0.4,MM.wool2);
 board('5 HOURS NO FLAP?!',-6.9,5.4,-4.2,0.18,0.95,setA,'RISING AIR CARRIES IT');
 board('ANDEAN CONDOR',7.0,5.4,-4.2,-0.18,0.95,setA,'WINGS ABOUT 3 METRES');
 board('THERMALS + RIDGE WIND',0,8.4,-11.0,0,1.02,setA,'SOAR, DO NOT FLAP')}
// SET B x+40 flight recorder gauge + map
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{andes(setB);
 thermal(setB,-3.4,-6.4,1.0);
 condor(setB,-0.4,-4.4,1.08,-1.08,'soar',3.3,'female');
 condor(setB,-3.8,-4.8,1.02,-1.05,'stand',0,'male');
 const gaugeTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f6ecd2';g.fillRect(0,0,w,h);
  g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
  g.strokeStyle='#7a4c10';g.lineWidth=16;g.beginPath();g.arc(w/2,300,170,Math.PI,0);g.stroke();
  for(let i=0;i<=10;i++){const a=Math.PI+i/10*Math.PI;
   g.strokeStyle=i<1?'#c83a10':'#2a1c10';g.lineWidth=8;g.beginPath();
   g.moveTo(w/2+Math.cos(a)*138,300+Math.sin(a)*138);g.lineTo(w/2+Math.cos(a)*170,300+Math.sin(a)*170);g.stroke()}
  g.strokeStyle='#c83a10';g.lineWidth=14;g.beginPath();g.moveTo(w/2,300);g.lineTo(w/2-164,300-44);g.stroke();
  g.fillStyle='#2a1c10';g.beginPath();g.arc(w/2,300,22,0,7);g.fill();
  g.textAlign='center';g.font='84px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('1% FLAPPING',w/2,120);
  g.font='58px Anton, sans-serif';g.fillStyle='#7a4c10';g.fillText('99% SOARING',w/2,452);});
 const gauge=mesh(new THREE.PlaneGeometry(2.7,2.7),new THREE.MeshStandardMaterial({map:gaugeTex,roughness:0.8,side:THREE.DoubleSide}),5.6,3.1,-7.6,setB);
 box(2.85,2.85,0.1,MM.wood,5.6,3.1,-7.72,setB);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#cbb06a';g.beginPath();
  g.moveTo(240,90);g.quadraticCurveTo(420,80,480,200);g.quadraticCurveTo(520,340,440,500);
  g.quadraticCurveTo(390,640,330,710);g.quadraticCurveTo(290,640,270,470);
  g.quadraticCurveTo(230,300,220,180);g.quadraticCurveTo(218,110,240,90);g.fill();
  g.strokeStyle='#7a4c10';g.lineWidth=17;g.beginPath();g.moveTo(262,130);
  g.quadraticCurveTo(300,320,318,520);g.quadraticCurveTo(326,620,332,690);g.stroke();
  g.strokeStyle='#c83a10';g.lineWidth=9;g.setLineDash([18,14]);g.beginPath();
  g.moveTo(262,180);g.quadraticCurveTo(430,300,392,470);g.stroke();g.setLineDash([]);
  g.fillStyle='#c83a10';for(const [x,y] of [[262,180],[392,470]]){g.beginPath();g.arc(x,y,16,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='52px Anton, sans-serif';g.fillText('172 KM, NO FLAP',w/2,726);
  g.font='36px Anton, sans-serif';g.fillText('THE ANDES',w/2,58)});
 const map=mesh(new THREE.PlaneGeometry(3.0,3.6),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.7,3.7,-8.8,setB);map.castShadow=false;
 box(3.2,3.8,0.12,MM.wood,-6.7,3.7,-8.98,setB);
 board('FLIGHT RECORDERS',-6.9,6.1,-4.2,0.18,0.88,setB,'EVERY WINGBEAT COUNTED');
 board('TAKEOFF IS COSTLY',6.9,5.5,-4.2,-0.18,0.92,setB,'LANDING DECISIONS MATTER');
 board('READING MOUNTAIN WIND',0,8.4,-11.0,0,1.0,setB,'PHYSICS + PATIENCE')}
// SET C x+80 cliff nest, male vs female
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{andes(setC);
 const ledge=sph(2.4,MM.rock,0.7,2.05,-5.1,setC);ledge.scale.set(1.5,0.58,0.85);
 const ledgeBase=sph(2.6,MM.rockD,0.7,0.55,-5.7,setC);ledgeBase.scale.set(1.35,0.85,0.7);
 for(let i=0;i<14;i++){const tw=cyl(0.035,0.045,1.5,i%2?MM.wood:MM.wood2,0.1+((i*31)%10)*0.22-0.6,2.78,-4.55+((i*17)%5)*0.16,setC,6);
  tw.rotation.z=Math.PI/2;tw.rotation.y=i*0.45}
 condor(setC,-0.5,-4.75,1.42,1.08,'nest',2.72,'female');
 condor(setC,3.9,-4.6,1.05,-1.02,'stand',0,'male');
 condor(setC,-4.0,-5.2,0.98,1.1,'stand',0,'female');
 board('MALE: CARUNCLE',-6.9,5.5,-4.2,0.18,0.92,setC,'BROWN EYES');
 board('FEMALE: RED EYES',6.9,5.5,-4.2,-0.18,0.92,setC,'NO COMB');
 board('ONE CHICK, TWO YEARS',0,8.6,-11.0,0,1.0,setC,'WHITE RUFF, BARE HEAD')}
// SET D x+120 village, poison/lead warning, protection
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{andes(setD,true);
 condor(setD,0.4,-4.5,1.08,1.18,'soar',3.35,'male');
 condor(setD,-3.7,-4.9,1.02,1.05,'stand',0,'female');
 alpaca(setD,5.8,-6.4,0.85,-0.4,MM.wool2);
 const warnTex=canvasTex(512,640,(g,w,h)=>{g.fillStyle='#f6ecd2';g.fillRect(0,0,w,h);
  g.strokeStyle='#c83a10';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);
  g.fillStyle='#c83a10';g.beginPath();g.moveTo(w/2,70);g.lineTo(w/2+120,280);g.lineTo(w/2-120,280);g.closePath();g.fill();
  g.fillStyle='#ffffff';g.textAlign='center';g.font='150px Anton, sans-serif';g.fillText('!',w/2,262);
  g.fillStyle='#2a1c10';g.font='62px Anton, sans-serif';g.fillText('NO POISON',w/2,390);
  g.font='54px Anton, sans-serif';g.fillText('NO LEAD BAIT',w/2,462);
  g.fillStyle='#0e7a6e';g.font='50px Anton, sans-serif';g.fillText('SAFE CARRION',w/2,548);});
 const warn=mesh(new THREE.PlaneGeometry(2.2,2.75),new THREE.MeshStandardMaterial({map:warnTex,roughness:0.85,side:THREE.DoubleSide}),-6.4,2.9,-7.4,setD);
 box(2.35,2.9,0.1,MM.wood,-6.4,2.9,-7.55,setD);
 cyl(0.06,0.08,1.6,MM.wood,-6.4,0.8,-7.55,setD,8);
 board('VULNERABLE',6.9,5.7,-4.2,-0.15,0.92,setD,'IUCN RED LIST');
 board('POISON + LEAD KILL',-6.9,6.1,-4.2,0.15,0.88,setD,'PERSECUTION TOO');
 board('RESPECT FROM AFAR',0,8.4,-11.0,0,1.0,setD,'ANDEAN COMMUNITIES LEAD')}

// panel condor digenggam Sofia
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.53,0.53]){const hd=cyl(0.045,0.045,0.62,MM.wood2,sx,-0.42,0.1,panel,10)}}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.66);P.y=1.12;
 panel.scale.setScalar(0.54);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y-0.14,0.05);
 arm(c,'Right',P.clone().addScaledVector(sd,-0.3).add(V(0,-0.2,0)).addScaledVector(f,0.14),dirW(c,1,-0.4,0.3))}
// kamera digenggam Leo (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.62);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.36,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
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
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["5 HOURS NO FLAP?!", 285, 72, "#ffe36b"], ["BIRDS MUST FLAP?!", 285, 72, "#ffffff"], ["BECAUSE: RISING AIR!", 285, 66, "#7ff2e2"], ["ANDEAN CONDOR", 285, 76, "#ffe36b"], ["WIDER THAN A DOORWAY?!", 285, 58, "#ffffff"], ["CIRCLES IN RISING AIR", 285, 62, "#7ff2e2"], ["THERMALS + RIDGE WIND", 285, 62, "#ffe36b"], ["NEVER FLAPS, EVER?", 285, 66, "#ffffff"], ["TAKEOFF IS COSTLY!", 285, 66, "#ff9a5a"], ["ONLY 1% FLAPPING", 285, 72, "#ffe36b"], ["THE OTHER 99%?", 285, 76, "#ffffff"], ["SOARING + GLIDING", 285, 72, "#7ff2e2"], ["172 KM, NO FLAP!", 285, 72, "#ff9a5a"], ["CHEATING GRAVITY?!", 285, 66, "#ffffff"], ["PHYSICS + PATIENCE", 285, 66, "#ffe36b"], ["SEPARATED TIP FEATHERS", 285, 54, "#7ff2e2"], ["HUNTS LIVE PREY?", 285, 72, "#ffffff"], ["CARRION SPECIALIST", 285, 66, "#ffe36b"], ["MOUNTAIN CLEANER", 285, 72, "#7ff2e2"], ["MALE OR FEMALE?", 285, 72, "#ffffff"], ["MALE: CARUNCLE COMB", 285, 62, "#ffe36b"], ["FEMALE: RED EYES", 285, 72, "#ff9a7a"], ["FLUFFY WHITE COLLAR?!", 285, 60, "#ffffff"], ["WHITE NECK RUFF", 285, 76, "#7ff2e2"], ["ONE CHICK, TWO YEARS", 285, 60, "#ffe36b"], ["THAT IS SLOW!", 285, 80, "#ffffff"], ["ADULTS HARD TO REPLACE", 285, 54, "#ff9a7a"], ["VULNERABLE", 285, 84, "#ff9a7a"], ["POISON A CLEANER?!", 285, 66, "#ffffff"], ["POISON + LEAD KILL", 285, 66, "#ff9a7a"], ["PROTECT + COMMUNITIES", 285, 58, "#7ff2e2"], ["SACRED TO PEOPLE?", 285, 66, "#ffffff"], ["DEEPLY RESPECTED", 285, 72, "#ffe36b"], ["RESPECT FROM AFAR", 285, 66, "#7ff2e2"], ["I BELIEVE IT NOW!", 285, 72, "#ffffff"], ["ANDEAN CONDOR", 285, 76, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 0, 0, 0, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "snap", "ots", "crane", "hero", "snap", "dolly", "ots", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
// ===== ANTI-MONOTON VARIASI (Kondo 14 Des 2026 03:41 WIB) — SHOT-PLAN-TEMPLATE.md =====
// Lokasi: anchor OFFS + excursion insert sub-lokasi lain tiap shot ke-3 (set sama <=2 berurutan, 4 sub-lokasi tersebar).
// Staging 6 berputar + mirror, aksi fisik 8 berputar (walk/run/sneak/agree/headShake/sad + point/wave/hold), insert hewan/benda, kamera TYPES tanpa label sama berurutan + mirror x.
const STAGE=[[-0.95,0.45,1.1,-0.35,0.1,-0.16],[1.05,0.3,-1.15,-0.5,-0.12,0.18],[-1.45,-0.4,1.3,-0.9,0.45,-0.4],[-1.25,0.55,1.4,-0.9,0.15,-0.1],[-1.55,-0.9,1.25,0.55,0.1,-0.15],[-0.7,-1.1,0.85,-1.4,0.35,-0.35]];
const AKSI=['point-hewan','wave-kaget','geleng-setuju','jalan-masuk','lari-masuk','sneak-hewan','berdua-point','setuju-kalah'];
const VARIASI=[];
for(let li=0;li<36;li++){const anchor=OFFS[li],type=TYPES[li];
 const excursion=li%3===2&&li!==35;
 const off=excursion?(anchor+40*(1+((li/3|0)%3)))%160:anchor;
 const st=li%6,ak=li%8,mx=li%2?-1:1;
 const fokus=li===0?'karakter+hewan-hook':excursion?'hewan/benda-insert':(type==='crane'?'lingkungan-wide':(type==='ots'||type==='snap')?'benda/hewan':'karakter');
 VARIASI.push({shot:li+1,lokasi:off,sudut:excursion?'ECU-insert':type,staging:st,aksi:AKSI[ak],fokus});
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li),eu=eio(u);
  const s=STAGE[st];let x1=off+mx*s[0],z1=s[1],x2=off+mx*s[2],z2=s[3];
  if(ak===3)x1+=(1-eu)*-2.6*mx;
  if(ak===4)x2+=(1-eio(Math.min(1,u*1.8)))*2.8*mx;
  if(ak===5)z1-=eu*1.1;
  duo(x1,z1,x2,z2,mx*s[4],mx*s[5]);
  if(li===0){place(maya,-0.52,1.55,0.1);finn.root.visible=false}
  idle(maya,t);idle(finn,t);
  if(ak===3)SR.clipAt(maya,'walk',t*1.5);
  if(ak===4&&u<0.55)SR.clipAt(finn,'run',t*1.8);
  if(ak===5)SR.clipAt(maya,'sneak_pose',0.4+eu*0.8);
  if(ak===2){SR.clipAt(finn,'headShake',t);SR.clipAt(maya,'agree',t)}
  if(ak===7){SR.clipAt(maya,'agree',t);SR.clipAt(finn,'sad_pose',0.5)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}
  else if(ak===1){wave(maya,t);pointAt(finn,V(off-mx*0.4,2.2,-4.5))}
  else if(ak===6){pointAt(maya,V(off+mx*0.4,2.4,-4.5));pointAt(finn,V(off-mx*1.2,1.6,-4.2),'Left')}
  else if(ak===0||ak===5)pointAt(maya,V(off-mx*2.6,1.3,-4.2),'Left');
  else pointAt(maya,V(off+mx*0.4,2.2,-4.5),'Left');
  if(ak!==1&&li!==35)holdPanel(maya);
  if(li!==35&&li!==0&&ak!==6)holdMagnifier(finn);
  if(off===120||off===80||li%4===1){place(guide,off+(li%8<4?-3.4:3.4),0.25,li%8<4?0.45:-0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0)camHero(t,li,V(-0.25,1.24,5.75),V(-0.16,1.34,5.35),V(0.0,1.02,-2),V(0.06,1.1,-2.2));
  else if(excursion)camSnap(t,li,V(off-mx*0.3,2.35,5.6),V(off-mx*0.5,2.2,4.7),V(off-mx*0.7,2.15,-3.8),V(off-mx*0.8,2.1,-4.0));
  else if(type==='hero')camHero(t,li,V(off-mx*0.1,0.95,4.7),V(off-mx*0.12,1.08,4.15),V(off+mx*0.1,1.95,-2),V(off+mx*0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,li,V(off+mx*2.1,1.6,2.9),V(off+mx*1.85,1.55,2.25),V(off-mx*0.5,1.5,-2.2),V(off-mx*0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,li,V(off+mx*1.0,2.5,5.8),V(off+mx*0.7,2.35,4.4),V(off+mx*0.3,2.7,-3.2),V(off+mx*0.32,2.75,-3.5));
  else if(type==='crane')camCrane(t,li,V(off+mx*0.5,4.2,8.2),V(off+mx*0.1,2.7,6.1),V(off+mx*0.3,1.65,-3.2),V(off+mx*0.4,1.6,-3.6));
  else if(type==='whip')camWhip(t,li,V(off-mx*2.7,1.6,4.1),V(off+mx*2.1,1.6,3.9),V(off-mx*1.1,1.5,-1.4),V(off+mx*0.8,1.5,-1.4));
  else camDollyZoom(t,li,V(off+mx*1.9,1.45,2.9),V(off+mx*2.5,1.6,4.4),V(off,1.4,-1.6),V(off-mx*0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];});}
window.__variasi=VARIASI;
for(let i=1;i<VARIASI.length;i++){const a=VARIASI[i-1],b=VARIASI[i];const sama=(a.lokasi===b.lokasi)+(a.sudut===b.sudut)+(a.aksi===b.aksi)+(a.fokus===b.fokus);if(sama>1)console.warn('ANTI-MONOTON baris mirip',i,i+1,sama)}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["giant", "five", "hours", "flapping", "because", "rising", "condor", "andes", "three", "metres", "carrion", "circles", "thermals", "ridge", "winds", "takeoff", "costly", "recorders", "percent", "soaring", "gliding", "172", "kilometres", "gravity", "physics", "enormous", "wings", "separated", "feathers", "specialises", "cleaning", "carcasses", "nutrients", "disease", "males", "females", "caruncle", "brown", "red", "eyes", "collar", "ruff", "chick", "two", "years", "losing", "adults", "iucn", "vulnerable", "poisoning", "persecution", "poisoned", "lead", "protecting", "ammunition", "communities", "sacred", "indigenous", "respected", "distance", "never", "subscribe", "share"]);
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
const CHARMAP={maya,finn};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.66/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.42)/0.3);
 let w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92*[0.65,0.95,0.55,1,0.8][li%5];
 if(li===0)w=0;
 if(li%3===2)w=Math.max(w*0.45,0.35);
 if(TYPES[li]==='crane')w=Math.max(w*0.45,0.4);
 if(Math.abs(hn0.x)>0.72)w=Math.max(w,0.88); // speaker terpotong tepi wajib ditarik utuh
 const need=w>0.02;
 if(need){const distK=[1.12,0.92,1.3,0.85,1.05][li%5];
  const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed)*distK);pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=[0.18,0.42,0.3,0.12,0.36][li%5];
  const right0=V(1,0,0).applyQuaternion(camera.quaternion);
  upper.addScaledVector(right0,[-0.55,0.5,0,-0.75,0.65][li%5]*0.35);
  look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.3;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){const k=(Math.sin(t*0.9+lp.ph)+1)/2;lp.g.position.x=lp.x+(k-0.5)*2.2;lp.g.position.y=lp.y+Math.sin(k*Math.PI)*0.6;lp.g.rotation.z=(k-0.5)*-0.4}
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.22;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.2+hp.ph))*0.035;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
 for(const lf of snowflakes){lf.m.position.y=lf.y-((t*0.32+lf.ph)%2.6);lf.m.position.x=lf.x+Math.sin(t*1.3+lf.ph)*0.35}
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
