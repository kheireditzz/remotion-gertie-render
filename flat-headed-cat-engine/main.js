// Video 283 Flat-Headed Cat — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc4d8');
scene.fog=new THREE.Fog('#b8d4b0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.12;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#8a5a12',jacket2:'#5e3c0a',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#2a4a3a'});
const finn=SR.build({...base,jacket:'#1c5a6e',jacket2:'#123e4c',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#f2a03a'],hat:'cap',hatCol:'#c83a10'});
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
let seed=283;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a7ca8');gr.addColorStop(0.55,'#9fc4d4');gr.addColorStop(1,'#ecd9a8');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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












































// ===== Video 283 sets ref: flat-headed cat kepala rata profil, ekor pendek
// panjang tebal horizontal sepanjang badan, kepala/telinga bulat bar putih, hutan Asia penuh =====
const texCoat=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e5138';g.fillRect(0,0,w,h);
 for(let i=0;i<7000;i++){g.strokeStyle=['#7d5f42','#5a4230','#8a6a4a','#4a3626'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*7,y+9+rnd()*15);g.stroke()}
 g.globalAlpha=1;
 for(let i=0;i<900;i++){g.fillStyle=i%2?'#3a2a1c':'#9a7a54';g.globalAlpha=0.5;g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*5,1+rnd()*3,rnd()*3,0,7);g.fill()}g.globalAlpha=1},2,1);
const texLeafFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#61743f';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#5e703e','#3e4e2a','#7a8a4a','#8a7a44','#2e4426'][i%5];g.globalAlpha=0.75;
  g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3.14);
  g.beginPath();g.ellipse(0,0,7+rnd()*15,3+rnd()*6,0,0,7);g.fill();g.restore()}
 for(let i=0;i<300;i++){g.fillStyle='#a88a54';g.globalAlpha=0.5;g.fillRect(rnd()*w,rnd()*h,3,3)}g.globalAlpha=1},7,7);
const texBark=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#5a4630';g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){g.strokeStyle=['#6e563c','#463622','#7d6547','#3a2e1e'][i%4];g.globalAlpha=0.8;g.lineWidth=3+rnd()*5;
  const x=rnd()*w;g.beginPath();g.moveTo(x,-10);g.bezierCurveTo(x+14-rnd()*28,h*0.35,x-14+rnd()*28,h*0.7,x+10-rnd()*20,h+10);g.stroke()}
 for(let i=0;i<220;i++){g.fillStyle=['#4e6e3a','#5e7d46','#3c5a2e'][i%3];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*14,3+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},2,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#eef2dc';g.fillRect(0,0,w,h);g.strokeStyle='#3c5a2e';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#3a7a8e';g.fillRect(0,500,w,140);g.fillStyle='#5e4630';g.fillRect(0,462,w,44);
 g.strokeStyle='#6e5138';g.lineWidth=30;g.lineCap='round';
 g.beginPath();g.moveTo(150,330);g.quadraticCurveTo(96,322,58,300);g.stroke();
 g.fillStyle='#6e5138';g.strokeStyle='#33261a';g.lineWidth=6;
 g.beginPath();g.ellipse(272,322,138,62,0,0,7);g.fill();g.stroke();
 g.fillStyle='#f2ead8';g.beginPath();g.ellipse(330,362,86,30,0,0,7);g.fill();
 g.fillStyle='#9a5a30';g.beginPath();g.ellipse(432,300,62,40,0.18,0,7);g.fill();g.stroke();
 g.fillStyle='#7a4522';g.beginPath();g.ellipse(404,262,17,19,-0.3,0,7);g.fill();
 g.beginPath();g.ellipse(448,260,17,19,0.3,0,7);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.ellipse(458,296,17,19,0,0,7);g.fill();
 g.fillStyle='#e8a33a';g.beginPath();g.ellipse(460,297,10,13,0,0,7);g.fill();
 g.fillStyle='#14161a';g.beginPath();g.ellipse(463,297,4,9,0,0,7);g.fill();
 g.fillStyle='#c46a6a';g.beginPath();g.ellipse(492,318,11,8,0,0,7);g.fill();
 g.strokeStyle='#5a4230';g.lineWidth=24;
 for(const xx of [190,240,340,392]){g.beginPath();g.moveTo(xx,372);g.lineTo(xx-3,448);g.stroke()}
 g.textAlign='center';g.font='62px Anton, sans-serif';g.fillStyle='#17301e';g.fillText('FLAT-HEADED CAT',w/2,h*0.13);
 g.font='64px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('HEAD UNDERWATER?!',w/2,h*0.23);});
const MM={coat:new THREE.MeshStandardMaterial({map:texCoat,roughness:0.92}),
 coatD:mat('#5a4230',0.95),red:mat('#9a5a30',0.92),redD:mat('#7a4522',0.95),mud:mat('#5e4630',1),peat:new THREE.MeshStandardMaterial({color:'#4a3a26',transparent:true,opacity:0.9,roughness:0.12}),cream:mat('#e8dcc0',0.92),dark:mat('#33261a',0.95),black:mat('#14161a',0.9),
 white:mat('#ffffff',0.85),pink:mat('#c46a6a',0.55),amber:new THREE.MeshStandardMaterial({color:'#e8a33a',emissive:'#7a4a08',emissiveIntensity:0.55,roughness:0.3}),
 fang:mat('#f6efdc',0.32),floor:mat('#ffffff',1,0,texLeafFloor),bark:mat('#ffffff',0.98,0,texBark),
 barkD:mat('#463622',0.98),leaf:mat('#4c8442',0.95),leaf2:mat('#689c54',0.95),leaf3:mat('#3c6c34',0.95),
 leafL:mat('#74a854',0.95),moss:mat('#4e6e3a',1),fern:mat('#3a7a44',0.95),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),rock:mat('#7a7d74',0.95),rockD:mat('#5c6058',0.95),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),red:mat('#e83a3a',0.6),
 water:new THREE.MeshStandardMaterial({color:'#3a7a8e',transparent:true,opacity:0.82,roughness:0.15}),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,18,r,8),material,0,0,0,parent);return m}
function flatcat(parent,x,y,z,s=1,ry=0,mode='ground'){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const inner=new THREE.Group();g.add(inner);
 if(mode==='dunk'){inner.rotation.x=0.2;inner.position.y=0.12}
 if(mode==='grope'){inner.rotation.x=0.16}
 // compact dark-roan body along +z (head +z), short legs, white chest/belly (ref-1/3)
 const body=sph(0.56,MM.coat,0,0.58,-0.08,inner);body.scale.set(0.68,0.72,1.42);
 const chest=sph(0.45,MM.coat,0,0.6,0.55,inner);chest.scale.set(0.72,0.8,0.9);
 const hips=sph(0.47,MM.coat,0,0.62,-0.72,inner);hips.scale.set(0.74,0.82,0.9);
 const throat=sph(0.36,MM.white,0,0.42,0.78,inner);throat.scale.set(0.72,0.85,0.75);throat.castShadow=false;
 const belly=sph(0.44,MM.cream,0,0.34,0.0,inner);belly.scale.set(0.52,0.36,1.25);belly.castShadow=false;
 for(const sd of[-1,1])for(const [pz,py] of [[0.45,0.72],[-0.05,0.62],[-0.55,0.74]]){const fp=sph(0.2,MM.coatD,sd*0.38,py,pz,inner);fp.scale.set(0.18,0.7,1.2);fp.castShadow=false}
 for(let i=0;i<14;i++){const sp=sph(0.045,MM.dark,(i%2?0.2:-0.2),0.3,-0.7+i*0.1,inner);sp.scale.set(1,0.5,1);sp.castShadow=false}
 // LONG narrow head, flattened sloping forehead (profile signature), reddish (ref)
 const headG=new THREE.Group();headG.position.set(0,mode==='dunk'?0.62:0.78,1.18);inner.add(headG);
 if(mode==='dunk')headG.rotation.x=0.55;
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const skull=sph(0.4,MM.red,0,0,0.02,headG);skull.scale.set(0.82,0.74,1.5);
 const flatTop=sph(0.3,MM.redD,0,0.17,0.1,headG);flatTop.scale.set(0.72,0.34,1.5);flatTop.rotation.x=0.22;
 const slope=box(0.34,0.1,0.72,MM.red,0,0.1,0.42,headG);slope.rotation.x=0.42;slope.castShadow=false;
 const muzzle=sph(0.21,MM.cream,0,-0.15,0.52,headG);muzzle.scale.set(0.85,0.62,1.15);
 const nose=sph(0.075,MM.pink,0,-0.06,0.74,headG);nose.scale.set(1.2,0.7,0.6);
 for(const sd of[-1,1]){
  const ear=sph(0.13,MM.redD,sd*0.24,0.2,-0.3,headG);ear.scale.set(1.0,1.0,0.45);ear.rotation.z=sd*-0.25;
  const spot=sph(0.055,MM.white,sd*0.24,0.24,-0.38,headG);spot.scale.set(1,1,0.4);spot.castShadow=false;
  const earIn=sph(0.07,MM.cream,sd*0.24,0.19,-0.22,headG);earIn.scale.set(0.9,1,0.4);
  // close-set forward eyes with pale rings (ref-1)
  const ring=sph(0.13,MM.white,sd*0.14,0.06,0.44,headG);ring.scale.set(0.85,1.1,0.5);ring.castShadow=false;
  const eye=sph(0.09,MM.amber,sd*0.14,0.06,0.5,headG);eye.scale.set(0.8,1.15,0.55);
  const pupil=sph(0.032,MM.black,sd*0.13,0.05,0.52,headG);pupil.scale.set(0.6,1.6,0.4);
  const tear=box(0.035,0.3,0.03,MM.dark,sd*0.2,-0.14,0.42,headG);tear.rotation.z=sd*0.18;tear.castShadow=false;
  const fang=mesh(new THREE.ConeGeometry(0.028,0.16,8),MM.fang,sd*0.11,-0.3,0.58,headG);fang.rotation.x=Math.PI;
  for(let wi=0;wi<3;wi++)limbTube(headG,[[sd*0.13,-0.16+wi*0.05,0.62],[sd*0.5,-0.1+wi*0.09,0.82]],0.008,MM.white)}
 const jaw=sph(0.17,MM.white,0,-0.3,0.42,headG);jaw.scale.set(0.85,0.45,1.1);
 // short legs, long narrow paws, spread webbed toes, partly exposed claws
 const legPos=[[0.28,0.62],[-0.28,0.62],[0.3,-0.74],[-0.3,-0.74]];
 legPos.forEach(([lx,lz],i)=>{
  const hind=i>=2, fwd=(mode==='grope'&&!hind)?0.42:0;
  limbTube(inner,[[lx,0.48,lz],[lx*1.12,0.24,lz+fwd*0.5],[lx*1.08,0.08,lz+fwd+(hind?-0.08:0.06)]],hind?0.14:0.115,MM.coat);
  const paw=sph(0.15,MM.coatD,lx*1.08,0.055,lz+fwd+(hind?-0.12:0.14),inner);paw.scale.set(1.05,0.45,1.5);
  const web=sph(0.16,MM.coatD,lx*1.08,0.035,lz+fwd+(hind?-0.3:0.34),inner);web.scale.set(1.25,0.22,0.9);web.castShadow=false;
  for(let tI=0;tI<4;tI++){const tx=lx*1.08+(tI-1.5)*0.085;
   const toe=sph(0.048,MM.cream,tx,0.04,lz+fwd+(hind?-0.36:0.4),inner);toe.scale.set(1,0.55,1.5);
   const claw=mesh(new THREE.ConeGeometry(0.022,0.13,8),MM.fang,tx,0.035,lz+fwd+(hind?-0.48:0.52),inner);
   claw.rotation.x=hind?-Math.PI/2.1:Math.PI/2.1}});
 // SHORT thick heavily-furred tail (~1/4 body), dark tip
 limbTube(inner,[[0,0.66,-1.12],[0.04,0.6,-1.55],[0.06,0.5,-1.92]],0.15,MM.coat);
 for(let i=0;i<5;i++){const ring=sph(0.155-i*0.012,i%2?MM.dark:MM.coatD,0.02+i*0.01,0.63-i*0.035,-1.28-i*0.16,inner);ring.scale.set(1,1,0.65)}
 const tip=sph(0.11,MM.dark,0.06,0.47,-1.98,inner);tip.scale.set(1,1,1.15);
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function fish(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const b=sph(0.3,MM.alu,0,0,0,g);b.scale.set(0.45,0.75,1.7);
 const tail=mesh(new THREE.ConeGeometry(0.2,0.42,4),MM.water,0,0,-0.62,g);tail.rotation.x=-Math.PI/2;tail.scale.set(0.25,1,1);
 const eye=sph(0.045,MM.black,0.11,0.08,0.36,g);const eye2=sph(0.045,MM.black,-0.11,0.08,0.36,g);
 const fin=sph(0.16,MM.water,0,0.24,-0.05,g);fin.scale.set(0.2,0.7,1.1);
 HOPPERS.push({g,x,y,ph:rnd()*6.28});return g}
function frog(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const b=sph(0.26,MM.fern,0,0.2,0,g);b.scale.set(1.1,0.75,1.25);
 for(const sd of[-1,1]){const e=sph(0.09,MM.yellow,sd*0.15,0.42,0.2,g);const p=sph(0.045,MM.black,sd*0.15,0.46,0.27,g);
  limbTube(g,[[sd*0.24,0.18,-0.15],[sd*0.42,0.1,-0.42],[sd*0.34,0.04,-0.62]],0.07,MM.fern)}
 return g}
function shrimp(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 limbTube(g,[[0,0,0.3],[0.1,0.12,0],[0.05,0.2,-0.3],[-0.12,0.12,-0.5]],0.07,MM.pink);
 for(let i=0;i<4;i++)limbTube(g,[[0,0.05,0.25-i*0.16],[0.22,-0.12,0.1-i*0.16]],0.02,MM.pink);
 return g}
function bigTree(parent,x,z,s=1,lean=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.z=lean;parent.add(g);
 cyl(0.34,0.62,7.5,MM.bark,0,3.75,0,g,14);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,0.5,0],[Math.cos(a)*0.9,0.12,Math.sin(a)*0.7],[Math.cos(a)*1.6,0.02,Math.sin(a)*1.15]],0.17,MM.barkD)}
 for(let i=0;i<6;i++){const a=i/6*6.28+0.25;
  limbTube(g,[[0,5.6+i*0.28,0],[Math.cos(a)*1.7,6.7+((i*37)%3)*0.4,Math.sin(a)*1.25],[Math.cos(a)*3.1,7.5+((i*53)%3)*0.5,Math.sin(a)*2.2]],0.13,MM.bark)}
 for(let i=0;i<13;i++){const a=i/13*6.28;
  const c=sph(1.05+((i*41)%3)*0.3,[MM.leaf,MM.leaf2,MM.leaf3,MM.leafL][i%4],Math.cos(a)*(1.7+((i*29)%3)*0.75),7.6+((i*37)%4)*0.42,Math.sin(a)*(1.25+((i*29)%3)*0.55),g);
  c.scale.set(1.3,0.62,1.05)}
 const top=sph(1.7,MM.leaf2,0,8.7,0,g);top.scale.set(1.45,0.66,1.15);
 for(let i=0;i<4;i++)limbTube(g,[[-1.4+i*0.95,6.4,-0.6+(i%2)*1.1],[-1.25+i*0.95,4.4,-0.45+(i%2)*1.1],[-1.5+i*0.95,2.9,-0.6+(i%2)*1.1]],0.035,MM.moss);
 return g}
function branch(parent,x,y,z,len=7,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const b=cyl(0.2,0.3,len,MM.bark,0,0,0,g,12);b.rotation.z=Math.PI/2;b.rotation.y=0.06;
 for(let i=0;i<7;i++){const c=sph(0.44,[MM.leaf,MM.leaf2,MM.leafL][i%3],-len/2+0.6+i*(len-1.2)/6,0.5,-0.95+((i*37)%3)*0.45,g);c.scale.set(1.2,0.5,0.85)}
 limbTube(g,[[-len*0.32,-0.1,0.25],[-len*0.3,-1.3,0.4],[-len*0.36,-2.2,0.3]],0.03,MM.moss);
 limbTube(g,[[len*0.3,-0.1,-0.2],[len*0.34,-1.1,-0.35],[len*0.28,-1.9,-0.25]],0.03,MM.moss);
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<11;i++){const a=i/11*6.28;
  limbTube(g,[[0,0.05,0],[Math.cos(a)*0.55,0.62,Math.sin(a)*0.45],[Math.cos(a)*1.05,0.78+((i*37)%3)*0.14,Math.sin(a)*0.85]],0.032,i%2?MM.fern:MM.leaf2);
  const lf=sph(0.3,i%2?MM.leaf2:MM.leafL,Math.cos(a)*0.95,0.8+((i*37)%3)*0.14,Math.sin(a)*0.78,g);lf.scale.set(1.35,0.24,0.7);lf.rotation.y=-a}
 return g}
function forest(parent,kind='day'){
 const ground=box(34,0.4,20,MM.floor,0,-0.22,-3.5,parent);ground.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.035,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1600);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<280&&bi<1600;i++){const tx=-14+rnd()*28,tz=-10+rnd()*13;
   if(Math.abs(tx)<2.7&&tz>-1.8)continue;
   const nb=4+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1600;b++){const hgt=0.4+rnd()*0.85;
    dummy.position.set(tx+(rnd()-0.5)*0.45,0,tz+(rnd()-0.5)*0.45);
    dummy.rotation.set((rnd()-0.5)*0.75,rnd()*3.14,(rnd()-0.5)*0.75);
    dummy.scale.set(1.4,hgt,0.4);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#3e6e34','#548446','#74a854','#2e5628','#8aa854'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<15;i++){const r=sph(0.14+rnd()*0.4,i%2?MM.rock:MM.rockD,-12.5+rnd()*25,0.07,-2.6-rnd()*6.5,parent);r.scale.y=0.55}
 fern(parent,-5.4,-3.2,1.05);fern(parent,6.0,-3.6,1.15);fern(parent,-9.2,-6.2,1.3);fern(parent,9.6,-6.6,1.35);
 fern(parent,-3.6,-7.6,0.95);fern(parent,4.2,-8.0,1.0);fern(parent,-12,-4.4,1.2);fern(parent,12.4,-4.8,1.25);
 bigTree(parent,-10.5,-10.5,1.05);bigTree(parent,11,-11,1.18);bigTree(parent,-5.5,-13.5,1.25);bigTree(parent,5.8,-14,1.3);
 bigTree(parent,-15,-8,0.95);bigTree(parent,15.5,-8.5,1.0);
 for(let i=0;i<5;i++){const px=-24+i*12,ph=7+((i*53)%3);
  const hill=sph(8.5,i%2?MM.leaf3:MM.leaf,px,-ph*0.42,-27-i*1.4,parent);hill.castShadow=false;hill.scale.set(1.2,ph*0.2,0.5)}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,15+rnd()*3.5,-35-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.55;s.castShadow=false}}
 if(kind==='night'){const nb=box(46,18,0.3,new THREE.MeshBasicMaterial({color:'#46648a',fog:false}),0,8,-20,parent);nb.castShadow=false;nb.receiveShadow=false;
  const moon=sph(1.0,MM.cream,7.5,10,-19,parent);moon.castShadow=false;
  for(let i=0;i<26;i++){const st=sph(0.09,MM.white,-18+rnd()*36,9.5+rnd()*8,-33-rnd()*6,parent);st.castShadow=false}}
 for(let i=0;i<12;i++){const lf=sph(0.07,MM.leafL,-7+rnd()*14,1.4+rnd()*3.4,-4.5+rnd()*4,parent);
  lf.scale.set(1.7,0.3,0.85);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<6;i++){const b=sph(0.035+rnd()*0.03,MM.glow,-6+rnd()*12,0.9+rnd()*2.6,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function rulerModel(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.09,1.6,MM.steel,0,0.8,0,g,10);box(2.6,0.14,0.95,MM.wood,0,0.07,0,g);
 // body bar 45-62 vs tail bar 35-55 (scaled)
 box(2.1,0.34,0.3,MM.coatD,0,2.35,0,g);
 box(0.72,0.3,0.3,MM.dark,-0.69,1.82,0,g);
 const labelTex=canvasTex(640,200,(c,w,h)=>{c.fillStyle='#f6ead2';c.fillRect(0,0,w,h);c.strokeStyle='#3c5a2e';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#14161a';c.textAlign='center';c.font='50px Anton, sans-serif';c.fillText('BODY 45-52 CM',w/2,78);
  c.fillStyle='#c83a10';c.fillText('TAIL 13-17 CM',w/2,152)});
 mesh(new THREE.PlaneGeometry(2.5,0.78),new THREE.MeshStandardMaterial({map:labelTex,roughness:0.85}),0,0.85,0.4,g);
 return g}
function cameraTrap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.22,0.34,3.4,MM.bark,0,1.7,0,g,12);
 box(0.62,0.85,0.34,MM.leaf3,0.42,1.55,0.28,g);
 const lens=cyl(0.14,0.16,0.2,MM.black,0.42,1.72,0.52,g,16);lens.rotation.x=Math.PI/2;
 const flash=sph(0.07,MM.glow,0.62,1.95,0.48,g);flash.castShadow=false;
 box(0.7,0.12,0.1,MM.dark,0.2,1.55,0.1,g);
 return g}
function rangeMap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.4,2.5,0.16,MM.wood,0,2.15,0,g);
 const mapTex=canvasTex(640,480,(c,w,h)=>{c.fillStyle='#cfe4c8';c.fillRect(0,0,w,h);
  c.fillStyle='#8fc4d8';c.fillRect(0,330,w,150);c.fillRect(430,0,210,480);
  c.fillStyle='#548446';c.beginPath();c.moveTo(60,90);c.lineTo(300,50);c.lineTo(430,130);c.lineTo(400,300);c.lineTo(300,430);c.lineTo(255,300);c.lineTo(120,320);c.lineTo(70,200);c.closePath();c.fill();
  c.fillStyle='#2e5628';c.beginPath();c.ellipse(255,215,125,105,0.4,0,7);c.fill();
  c.fillStyle='#f2cf2c';c.beginPath();c.ellipse(270,230,62,50,0.4,0,7);c.fill();
  c.fillStyle='#17301e';c.textAlign='center';c.font='46px Anton, sans-serif';c.fillText('SUMATRA BORNEO MALAYA',w/2,58);
  c.font='40px Anton, sans-serif';c.fillText('PEAT SWAMP RIVERS',w/2,448)});
 mesh(new THREE.PlaneGeometry(3.15,2.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),0,2.15,0.1,g);
 cyl(0.06,0.07,1.2,MM.wood,-1.3,0.6,0,g,8);cyl(0.06,0.07,1.2,MM.wood,1.3,0.6,0,g,8);
 return g}
// SET A x0 cabang kanopi profil ekor horizontal hook
const setA=new THREE.Group();scene.add(setA);
{forest(setA,'day');
 bigTree(setA,4.6,-5.6,0.92);
 branch(setA,1.2,0.55,-4.9,8.5,0.1);const pondA=box(15,0.1,3.4,MM.peat,0.6,0.04,-5.4,setA);pondA.castShadow=false;fish(setA,3.1,0.2,-3.4,0.8,0.7);fish(setA,0.2,0.18,-6.0,0.7,-0.5);shrimp(setA,3.8,0.14,-5.8,0.7);frog(setA,-3.4,-4.4,0.9);
 flatcat(setA,1.55,0.5,-3.55,1.18,1.57,'dunk');
 flatcat(setA,-4.8,0.02,-6.4,0.8,1.3,'grope');
 board('HEAD UNDERWATER?!',-6.9,5.4,-4.2,0.18,0.85,setA,'FLAT-HEADED CAT');
 board('BORNEO PEAT SWAMP',7.0,5.4,-4.2,-0.18,0.8,setA,'HUNTS FISH');
 board('PRIONAILURUS PLANICEPS',0,8.4,-11.0,0,0.8,setA,'LOWLAND WETLANDS')}
// SET B x+40 kamera trap lantai hutan + penggaris ukur + turun kepala-dulu
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB,'day');
 cameraTrap(setB,-3.6,-4.2,0.4);
 rulerModel(setB,4.6,-3.6,-0.35);
 bigTree(setB,0.6,-6.0,0.85);
 flatcat(setB,0.9,0.02,-5.0,1.05,-1.5,'grope');fish(setB,2.2,0.2,-4.4,0.85,0.6);
 flatcat(setB,-1.8,0.02,-4.6,1.0,-1.55,'dunk');
 board('BODY 45-52 CM',-6.9,5.5,-4.2,0.18,0.9,setB,'ABOUT 2 KILOS');
 board('TAIL 13-17 CM',6.9,5.5,-4.2,-0.18,0.9,setB,'SHORT + THICK');
 board('WEBBED TOES',0,8.4,-11.0,0,0.9,setB,'CLAWS SHOW')}
// SET C x+80 aliran rawa gambut profil + cabang mangsa
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC,'night');
 bigTree(setC,-4.8,-7.5,1.0);bigTree(setC,5.2,-8,1.08);
 branch(setC,-2.6,0.6,-6.2,7,0.08);frog(setC,3.4,-4.8,1.0);shrimp(setC,-0.6,0.16,-5.2,1.0);fish(setC,1.2,0.2,-6.4,0.9,-0.6);
 flatcat(setC,-2.4,0.78,-6.2,0.9,1.5,'dunk');
 flatcat(setC,1.9,0.02,-4.3,1.12,-1.55,'grope');
 const stream=box(13,0.08,1.5,MM.water,0,0.03,-7.8,setC);stream.castShadow=false;
 board('FISH FROGS SHRIMP',-6.9,5.9,-4.2,0.18,0.8,setC,'MOSTLY FISH');
 board('SELDOM SEEN',6.9,5.5,-4.2,-0.18,0.9,setC,'MOSTLY NOCTURNAL');
 board('KINABATANGAN',0,8.6,-11.0,0,0.9,setC,'FEW PHOTOS')}
// SET D x+120 koridor hutan terhubung + peta rentang
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,'day');
 rangeMap(setD,3.9,-5.2,-0.22);
 branch(setD,-2.2,0.65,-5.4,8,-0.08);const pondD=box(14,0.1,3.0,MM.peat,-1,0.04,-5.9,setD);pondD.castShadow=false;fish(setD,-0.4,0.2,-5.0,0.85,0.5);
 flatcat(setD,-1.9,0.83,-5.4,0.95,1.5,'grope');
 flatcat(setD,-5.2,0.02,-4.6,0.82,1.35,'dunk');
 board('ENDANGERED',6.9,5.7,-4.2,-0.15,0.9,setD,'UNDER 2500 ADULTS?');
 board('CONNECTED WETLANDS',-6.9,6.1,-4.2,0.15,0.75,setD,'DAYAK + LOCAL LEAD');
 board('NEVER HANDLE ONE',0,8.6,-11.0,0,0.92,setD,'WATCH QUIETLY')}

// panel flat-headed-cat digenggam Sari
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Marco (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,-0.36);P.y=1.08;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().addScaledVector(sd,0.25).addScaledVector(f,0.05).add(V(0,-0.06,0)),dirW(c,-1,-0.3,0.4));
 arm(c,'Left',P.clone().addScaledVector(sd,-0.16).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().addScaledVector(f,0.08).add(V(0,0.2,0)),dirW(c,1,-0.4,0.3))}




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
const CARDS=[["HEAD UNDERWATER?!", 285, 64, "#ffe36b"], ["CATS HATE WATER?!", 285, 68, "#ffffff"], ["BECAUSE: PEAT SWAMP FISH", 285, 56, "#7ff2e2"], ["FLAT HEAD, CLOSE EYES", 285, 60, "#ffe36b"], ["FISHING CAT?", 285, 76, "#ffffff"], ["SMALLER, RARER, DIFFERENT", 285, 54, "#ff9a5a"], ["SUMATRA BORNEO MALAYA", 285, 56, "#ffe36b"], ["LOW WET FORESTS?", 285, 64, "#ffffff"], ["PEAT SWAMPS + RIVERS", 285, 58, "#7ff2e2"], ["BODY 45-52 CM", 285, 72, "#ffe36b"], ["STUBBY TAIL?", 285, 72, "#ffffff"], ["TAIL 13-17 CM", 285, 72, "#7ff2e2"], ["ABOUT 2 KILOS", 285, 72, "#ffe36b"], ["TINY CAT, BIG APPETITE?", 285, 54, "#ffffff"], ["FISH FROGS CRUSTACEANS", 285, 54, "#ff9a5a"], ["WEBBED TOES, CLAWS SHOW", 285, 54, "#ff9a7a"], ["CLAWS NEVER HIDE?", 285, 64, "#ffffff"], ["SHARP TEETH LIKE HOOKS", 285, 56, "#ff9a5a"], ["GROPING THE BOTTOM", 285, 60, "#7ff2e2"], ["RACCOON WASHING DINNER?", 285, 52, "#ffffff"], ["WILD LIFE LITTLE KNOWN", 285, 54, "#ffe36b"], ["SOLITARY + NOCTURNAL", 285, 58, "#ffe36b"], ["HUNDREDS OF TRAPS?!", 285, 60, "#ffffff"], ["KINABATANGAN: FEW PHOTOS", 285, 52, "#ff9a5a"], ["ENDANGERED: UNDER 2500?", 285, 54, "#ffe36b"], ["UNDER 2500?!", 285, 76, "#ffffff"], ["STILL DECREASING", 285, 68, "#ff9a5a"], ["DRAINING + OIL PALM", 285, 60, "#ffe36b"], ["NO SWAMP, NO FISH?", 285, 60, "#ffffff"], ["NO SWAMP, NO CAT", 285, 68, "#7ff2e2"], ["OVER 70% HABITAT LOST?", 285, 54, "#ffe36b"], ["THAT FAST?!", 285, 76, "#ffffff"], ["DAYAK + LOCAL LEAD", 285, 60, "#7ff2e2"], ["RESPECT LOCAL PEOPLE", 285, 56, "#ffe36b"], ["NEVER HANDLE ONE", 285, 64, "#7ff2e2"], ["FLAT-HEADED CAT", 285, 68, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0]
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
  else if(ak===0||ak===5)pointAt(maya,V(off-mx*2.6,1.3,-4.2));
  else pointAt(maya,V(off+mx*0.4,2.2,-4.5));
  if(ak!==1&&li!==35)holdPanel(maya);
  if(li!==35&&ak!==6)holdMagnifier(finn);
  if(off===120||off===80||li%4===1){place(guide,off+(li%8<4?-3.4:3.4),0.25,li%8<4?0.45:-0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}
  else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  if(li===30||li===33){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.05,2.6,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.4,0.9,-4.7));panel.visible=false;camHero(t,li,V(0.35,1.35,7.1),V(0.4,1.42,6.5),V(0.55,1.55,-2.9),V(0.6,1.6,-3.1))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===35){place(maya,-0.3,2.1,0.12);idle(maya,t);wave(maya,t);face(maya,'grin');place(finn,0.95,0.9,-0.15);idle(finn,t);face(finn,'grin');holdMagnifier(finn);place(guide,2.1,0.2,-0.4);idle(guide,t);wave(guide,t+0.4);panel.visible=false;stick.visible=false;camHero(t,li,V(0.1,1.25,6.2),V(0.15,1.32,5.6),V(0.25,1.5,-2.4),V(0.3,1.55,-2.6))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-1.1,2.6,0.6),V(off-1.4,2.45,-0.6),V(off-1.8,1.1,-4.6),V(off-1.9,1.05,-4.8))}
  else if(excursion)camSnap(t,li,V(off-mx*0.6,1.9,3.4),V(off-mx*0.9,1.7,2.6),V(off-mx*2.2,1.3,-3.6),V(off-mx*2.3,1.25,-3.8));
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
const KEYWORDS=new Set(["underwater", "because", "flat-headed", "borneo", "swamps", "flat", "close-set", "fishing", "smaller", "prionailurus", "planiceps", "sumatra", "malay", "peat", "centimetres", "stubby", "thick", "kilos", "fish", "frogs", "crustaceans", "webbed", "claws", "sharp", "grope", "raccoon", "wild", "nocturnal", "hundreds", "kinabatangan", "endangered", "decreasing", "draining", "swamp", "seventy", "dayak", "respect", "local", "never", "subscribe", "share"]);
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
 const edge=clamp((Math.abs(hn0.x)-0.28)/0.24);
 const w=(li===0?0:1)*eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.13;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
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
