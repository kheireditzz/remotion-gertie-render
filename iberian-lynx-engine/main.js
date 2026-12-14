// Video 289 Eurasian Lynx — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fb6c9');
scene.fog=new THREE.Fog('#b8c8b0',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.88;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#14665a',jacket2:'#0d4a40',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#c85a1e'});
const finn=SR.build({...base,jacket:'#b84a2a',jacket2:'#8a3418',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=290;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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


































// ===== Video 290 sets ref ref-photos/: lynx Eurasia profil, tuft telinga hitam panjang,
// punggung telinga hitam bintik putih, cheek ruff, ekor pendek ujung hitam, kaki panjang paw besar, spot abu-kemerahan =====
const texGrassW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e6e34';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.strokeStyle=['#5e7f3e','#3e5a2c','#74944c','#33502a','#8aa85e'][i%5];g.globalAlpha=0.65;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*20);g.stroke()}g.globalAlpha=1},7,7);
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a88a64';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){g.strokeStyle=['#aa9474','#8a7458','#baa482','#7a6448','#c8b492'][i%5];g.globalAlpha=0.5;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+6+rnd()*14,y+(rnd()-0.5)*6);g.stroke()}g.globalAlpha=1},4,4);
const texBarkW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a3826';g.fillRect(0,0,w,h);
 for(let i=0;i<800;i++){g.fillStyle=['#3a2a1a','#5a4630','#6a563c','#2c1e12','#4e6e34'][i%5];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*24,3+rnd()*11,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const texLitter=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#54402a';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#6a5232','#46341f','#7a6038','#86683e','#3e5a2c'][i%5];g.globalAlpha=0.7;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*20,4+rnd()*9,rnd()*3,0,7);g.fill()}g.globalAlpha=1},6,6);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#eef2e2';g.fillRect(0,0,w,h);g.strokeStyle='#1c2a3a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // lynx profile facing right: spotted body, cheek ruff, ear tufts, stub tail black tip, long legs big paws
 g.fillStyle='#a88a64';g.strokeStyle='#3a2a1a';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.42,330,158,92,0,0,7);g.fill();g.stroke();
 g.fillStyle='#c0a878';g.beginPath();g.ellipse(w*0.44,366,120,52,0,0,7);g.fill();
 g.fillStyle='#f2ead8';g.beginPath();g.ellipse(w*0.5,392,86,30,0,0,7);g.fill();
 g.fillStyle='#4a3826';
 for(let i=0;i<26;i++){const x=w*0.18+(i%7)*44,y=286+((i/7)|0)*44;g.beginPath();g.ellipse(x,y,13,9,0.4,0,7);g.fill()}
 g.fillStyle='#a88a64';g.beginPath();g.arc(w*0.74,252,66,0,7);g.fill();g.stroke();
 // cheek ruff spikes
 g.beginPath();g.moveTo(w*0.64,282);g.lineTo(w*0.58,348);g.lineTo(w*0.7,318);g.lineTo(w*0.72,372);g.lineTo(w*0.78,316);g.closePath();g.fill();g.stroke();
 // ear + long black tuft, black back white spot
 g.beginPath();g.moveTo(w*0.66,204);g.lineTo(w*0.64,140);g.lineTo(w*0.75,192);g.closePath();g.fill();g.stroke();
 g.strokeStyle='#1a120c';g.lineWidth=11;g.lineCap='round';
 g.beginPath();g.moveTo(w*0.645,146);g.lineTo(w*0.62,84);g.stroke();
 g.fillStyle='#22262a';g.beginPath();g.moveTo(w*0.665,196);g.lineTo(w*0.655,152);g.lineTo(w*0.72,188);g.closePath();g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(w*0.685,178,10,0,7);g.fill();
 g.fillStyle='#c8842a';g.beginPath();g.arc(w*0.78,244,13,0,7);g.fill();
 g.fillStyle='#1a120c';g.beginPath();g.ellipse(w*0.78,244,5,11,0,0,7);g.fill();
 g.fillStyle='#c86a7a';g.beginPath();g.moveTo(w*0.845,268);g.lineTo(w*0.875,280);g.lineTo(w*0.835,284);g.closePath();g.fill();
 // short stub tail, black tip
 g.strokeStyle='#9a8468';g.lineWidth=36;g.beginPath();g.moveTo(w*0.15,296);g.quadraticCurveTo(w*0.05,286,w*0.045,238);g.stroke();
 g.strokeStyle='#1a120c';g.lineWidth=34;g.beginPath();g.moveTo(w*0.047,252);g.lineTo(w*0.045,222);g.stroke();
 // long legs + big furry paws
 g.strokeStyle='#8a7458';g.lineWidth=30;
 for(const dx of[-104,-64,66,104]){g.beginPath();g.moveTo(w*0.42+dx,392);g.lineTo(w*0.42+dx,500);g.stroke();
  g.fillStyle='#7a6448';g.beginPath();g.ellipse(w*0.42+dx+12,512,36,17,0,0,7);g.fill()}
 g.textAlign='center';g.font='58px Anton, sans-serif';g.fillStyle='#3a2a1a';g.fillText('IBERIAN LYNX',w/2,h*0.90);
 g.font='52px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('LINCE IBERICO',w/2,h*0.97);});
const MM={fur:mat('#ffffff',0.95,0,texFur),gold:mat('#a88a64',0.95),goldD:mat('#7a6248',0.95),
 goldL:mat('#c0a878',0.95),cinnamon:mat('#a8764e',0.95),grey:mat('#8a8d90',0.95),greyD:mat('#62666a',0.95),
 black:mat('#2a2622',0.95),spotted:mat('#b09468',0.95),rosette:mat('#5a4630',0.95),
 cream:mat('#f2ead8',0.9),white:mat('#ffffff',0.85),dark:mat('#22262a',0.8),eye:mat('#c8842a',0.25),
 pupil:mat('#1a120c',0.25),nose:mat('#c86a7a',0.5),claw:mat('#3a2a24',0.5),
 grass:mat('#ffffff',1,0,texGrassW),litter:mat('#ffffff',1,0,texLitter),bark:mat('#ffffff',0.95,0,texBarkW),barkD:mat('#3a2a1a',0.95),
 leaf:mat('#2e5e2e',0.98),leaf2:mat('#3e7438',0.98),leaf3:mat('#5a8c44',0.98),dry:mat('#c8a85e',0.98),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),soil:mat('#7a6a4a',0.98),soilD:mat('#5e5038',0.98),
 rock:mat('#8a8f94',0.95),rockD:mat('#6e767e',0.95),hill:mat('#3e5e3a',0.98),hill2:mat('#4e6e44',0.98),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),asphalt:mat('#3c4044',0.95),
 yellow:mat('#f2cf2c',0.6),red:mat('#c83a2a',0.6),water:mat('#2a6e9e',0.25),water2:mat('#3a8ab8',0.25),
 snow:mat('#f4f8fa',0.9),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
const COATS={grey:[MM.fur,MM.goldD,MM.goldL],reddish:[MM.cinnamon,MM.goldD,MM.goldL],
 pale:[MM.grey,MM.greyD,MM.cream],yellowish:[MM.spotted,MM.goldD,MM.cream]};
function lynx(parent,x,z,s=1,ry=0,coat='grey',pose='stand',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const [bodyM,darkM,lightM]=COATS[coat]||COATS.grey;
 const sit=(pose==='sit'), bodyY=sit?0.66:0.92;
 const body=sph(0.58,bodyM,0,bodyY,0,g);body.scale.set(0.68,0.72,1.45);body.rotation.x=sit?-0.5:0.03;
 const chest=sph(0.44,lightM,0,bodyY-0.1,0.42,g);chest.scale.set(0.62,0.9,0.72);
 const belly=sph(0.46,MM.cream,0,bodyY-0.34,-0.05,g);belly.scale.set(0.58,0.5,1.1);
 const rump=sph(0.5,bodyM,0,bodyY+0.06,-0.52,g);rump.scale.set(0.72,0.82,0.85);
 // spots / rosettes on flanks (all coats)
 for(const sd of[-1,1])for(let i=0;i<24;i++){
  const zz=-0.62+(i%6)*0.24, yy=bodyY-0.22+((i/6)|0)*0.26;
  if(i%3===0){const ring=mesh(new THREE.TorusGeometry(0.04,0.016,6,14),MM.dark,sd*0.4,yy,zz,g);ring.rotation.y=Math.PI/2;ring.scale.set(1,1,0.5)}
  else{const sp=sph(0.042,MM.dark,sd*0.4,yy,zz,g);sp.scale.set(0.3,1,1.3)}}
 // short stub tail with black tip
 limbTube(g,[[0,bodyY+0.16,-0.8],[0.03,bodyY+0.28,-1.02],[0.03,bodyY+0.44,-1.06]],0.12,bodyM);
 limbTube(g,[[0.03,bodyY+0.4,-1.06],[0.03,bodyY+0.56,-1.05]],0.11,MM.black);
 limbTube(g,[[0,bodyY+0.22,0.52],[0,bodyY+0.46,0.74]],0.24,bodyM);
 const headG=new THREE.Group();headG.position.set(0,bodyY+0.54,0.8);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.36,bodyM,0,0,0,headG);head.scale.set(0.82,0.88,1.02);
 // cheek ruffs both sides
 for(const sd of[-1,1]){
  const ruff=mesh(new THREE.ConeGeometry(0.15,0.46,8),lightM,sd*0.3,-0.28,0.02,headG);
  ruff.rotation.x=Math.PI;ruff.rotation.z=sd*0.35;ruff.scale.set(0.55,1,0.9);
  const ruff2=mesh(new THREE.ConeGeometry(0.15,0.4,8),bodyM,sd*0.26,-0.2,0.14,headG);
  ruff2.rotation.x=Math.PI;ruff2.rotation.z=sd*0.2;ruff2.scale.set(0.5,1,0.85)}
 const muzzle=sph(0.19,lightM,0,-0.1,0.24,headG);muzzle.scale.set(0.78,0.66,0.9);
 const chin=sph(0.12,MM.cream,0,-0.22,0.22,headG);chin.scale.set(0.8,0.6,0.9);
 const nose=mesh(new THREE.ConeGeometry(0.055,0.09,8),MM.nose,0,-0.04,0.42,headG);nose.rotation.x=Math.PI/2+0.5;
 for(const sd of[-1,1]){
  // triangular ear, black back + white spot + LONG black tuft
  const ear=mesh(new THREE.ConeGeometry(0.15,0.34,8),bodyM,sd*0.17,0.34,-0.06,headG);
  ear.scale.set(0.75,1,0.45);ear.rotation.z=sd*-0.15;
  const earBack=mesh(new THREE.ConeGeometry(0.13,0.3,8),MM.dark,sd*0.17,0.34,-0.13,headG);
  earBack.scale.set(0.68,1,0.32);earBack.rotation.z=sd*-0.15;
  const spot=sph(0.055,MM.white,sd*0.17,0.32,-0.19,headG);spot.scale.set(0.85,1.05,0.3);
  limbTube(headG,[[sd*0.2,0.48,-0.07],[sd*0.23,0.72,-0.08],[sd*0.25,0.88,-0.08]],0.022,MM.black);
  const earIn=sph(0.08,MM.cream,sd*0.17,0.3,0.0,headG);earIn.scale.set(0.55,0.9,0.3);
  sph(0.055,MM.eye,sd*0.15,0.07,0.24,headG);
  const pup=sph(0.028,MM.pupil,sd*0.16,0.07,0.29,headG);pup.scale.set(0.55,1.2,0.5);
  const hi=sph(0.016,MM.white,sd*0.14,0.11,0.3,headG);hi.castShadow=false;
  for(let wi=0;wi<3;wi++)limbTube(headG,[[sd*0.1,-0.1+wi*0.04,0.34],[sd*0.44,-0.12+wi*0.07,0.44]],0.006,MM.white)}
 // long legs + BIG furry paws (snowshoe)
 for(const sd of[-1,1])for(const front of[1,-1]){
  const stride=(pose==='walk'?sd*front*0.3:0);
  const hipX=sd*0.26, hipZ=front*0.52, hipY=bodyY-0.34;
  const thigh=sph(0.22,bodyM,hipX,hipY-0.02,hipZ+stride*0.3,g);thigh.scale.set(0.62,1.2,0.95);
  if(sit&&front<0){limbTube(g,[[hipX,hipY,hipZ],[hipX*1.25,0.28,hipZ-0.18],[hipX*1.2,0.07,hipZ+0.34]],0.09,bodyM)}
  else limbTube(g,[[hipX,hipY-0.1,hipZ+stride*0.4],[hipX,(hipY+0.1)/2,hipZ+stride*0.8],[hipX,0.1,hipZ+stride]],0.1,bodyM);
  const pawZ=(sit&&front<0)?hipZ+0.42:hipZ+stride+0.06;
  const paw=sph(0.16,darkM,hipX*(sit&&front<0?1.2:1),0.08,pawZ,g);paw.scale.set(0.95,0.55,1.35);
  for(let toeI=-1;toeI<=1;toeI++){const cl=mesh(new THREE.ConeGeometry(0.022,0.09,6),MM.claw,hipX+toeI*0.08,0.05,pawZ+0.22,g);cl.rotation.x=Math.PI/2+0.4}}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function pineTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.14,0.3,3.2,MM.bark,0,1.6,0,g,9);
 for(let i=0;i<4;i++){const cone=mesh(new THREE.ConeGeometry(1.55-i*0.3,1.7,10),[MM.leaf,MM.leaf2,MM.leaf3][i%3],0,3.1+i*0.95,0,g);
  cone.scale.z=0.85}
 const snowTop=mesh(new THREE.ConeGeometry(0.42,0.6,9),MM.leaf3,0,6.35,0,g);snowTop.castShadow=false;
 return g}
function beechTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.18,0.38,3.6,MM.bark,0,1.8,0,g,10);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,3.3,0],[Math.cos(a)*1.0,4.2,Math.sin(a)*0.8],[Math.cos(a)*1.9,4.9,Math.sin(a)*1.4]],0.07,MM.barkD)}
 for(let i=0;i<10;i++){const a=i/10*6.28;
  const c=sph(0.85,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.35,5.3+((i*37)%3)*0.2,Math.sin(a)*1.05,g);
  c.scale.set(1.15,0.55,0.95)}
 const top=sph(1.1,MM.leaf2,0,5.9,0,g);top.scale.set(1.25,0.62,1.0);
 return g}
function shrub(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<7;i++){const a=i/7*6.28;
  const lf=sph(0.3,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*0.45,0.42,Math.sin(a)*0.45,g);
  lf.scale.set(1.1,0.6,0.9)}
 return g}
function euroForest(parent,kind='beech'){
 const ground=box(30,0.4,18,kind==='alpine'?MM.litter:MM.grass,0,-0.22,-3.5,parent);ground.castShadow=false;
 const path=box(2.2,0.06,15,MM.soil,1.4,0.01,-3.5,parent);path.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.034,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1700);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<260&&bi<1700;i++){const tx=-13.5+rnd()*27,tz=-9.5+rnd()*12.5;
   if(Math.abs(tx)<2.6&&tz>-1.6)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1700;b++){const hgt=0.42+rnd()*0.62;
    dummy.position.set(tx+(rnd()-0.5)*0.36,0,tz+(rnd()-0.5)*0.36);
    dummy.rotation.set((rnd()-0.5)*0.6,rnd()*3.14,(rnd()-0.5)*0.6);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#5e7f3e','#3e5a2c','#74944c','#33502a','#8aa85e'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<16;i++){const r=sph(0.18+rnd()*0.42,i%2?MM.rock:MM.rockD,-12+rnd()*24,0.08,-2.6-rnd()*6,parent);r.scale.y=0.55;
  const moss=sph(0.14+rnd()*0.2,MM.leaf2,r.position.x,0.22,-2.6-rnd()*6,parent);moss.scale.y=0.4}
 for(let i=0;i<10;i++)shrub(parent,(i<5?-11+i*2.0:4.0+(i-5)*2.0)+(rnd()-0.5),-8.2-rnd()*2.2,0.7+rnd()*0.4);
 shrub(parent,-5.6,-2.2,0.9);shrub(parent,6.2,-2.6,1.0);
 if(kind==='alpine'){pineTree(parent,-9.4,-9.2,1.2);pineTree(parent,10.0,-9.6,1.35);pineTree(parent,-13.2,-6.2,1.0);pineTree(parent,13.6,-6.6,1.05);
  pineTree(parent,-6.8,-11.5,1.45);pineTree(parent,6.4,-11.8,1.5);pineTree(parent,0,-12.5,1.3)}
 else{beechTree(parent,-9.4,-9.2,1.15);beechTree(parent,10.0,-9.6,1.3);pineTree(parent,-13.2,-6.2,0.95);beechTree(parent,13.6,-6.6,1.0);
  beechTree(parent,-6.8,-11.5,1.4);pineTree(parent,6.4,-11.8,1.35)}
 for(let i=0;i<5;i++){const px=-22+i*11,ph=(kind==='alpine'?9.5:6.5)+((i*53)%3);
  const hill=mesh(new THREE.ConeGeometry(8.2,ph*0.78,8),i%2?MM.hill:MM.hill2,px,ph*0.39-1.6,-24-i*1.3,parent);hill.castShadow=false;hill.scale.z=0.7;
  const cap=mesh(new THREE.ConeGeometry(2.6,ph*0.3,8),MM.hill2,px,ph*0.72-1.6,-24-i*1.3,parent);cap.castShadow=false;cap.scale.z=0.7;
  for(let k=0;k<4;k++){const c=sph(0.8+rnd()*0.5,MM.leaf2,px-2.4+k*1.6,ph*0.42+rnd()*0.8,-22.6-i*1.3,parent);c.scale.y=0.6;c.castShadow=false}}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,14.5+rnd()*3.5,-34-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.55;s.castShadow=false}}
 if(kind==='river'){
  const river=box(34,0.14,4.6,MM.water2,0,0.0,-8.6,parent);river.castShadow=false;
  for(let i=0;i<12;i++){const wv=sph(0.5,MM.white,-14+i*2.6,0.1,-7.6-((i*37)%3)*0.8,parent);wv.scale.set(1.6,0.16,0.4);wv.castShadow=false}
  const log=cyl(0.22,0.26,7,MM.bark,-1.5,0.3,-6.4,parent,10);log.rotation.z=Math.PI/2;log.rotation.y=0.15}
 if(kind==='alpine'){for(let i=0;i<9;i++){const sn=sph(0.9+rnd()*1.1,MM.snow,-11+i*2.8,0.06,-3.2-rnd()*5.5,parent);
   sn.scale.set(1.5,0.18,1.0);sn.castShadow=false}
  for(let i=0;i<5;i++){const mist=sph(1.6+rnd(),MM.white,-10+i*5,2.2+rnd()*1.6,-10.5-rnd()*2,parent);
   mist.scale.set(1.8,0.4,0.7);mist.castShadow=false;mist.material=MM.glass}}
 for(let i=0;i<10;i++){const lf=sph(0.06,kind==='alpine'?MM.snow:MM.dry,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.8,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function cameraTrap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.09,0.13,2.6,MM.bark,0,1.3,0,g,8);
 box(0.52,0.68,0.3,MM.dark,0,1.45,0.24,g);
 const lens=cyl(0.11,0.13,0.12,MM.steel,0,1.52,0.42,g,14);lens.rotation.x=Math.PI/2;
 const gl=cyl(0.08,0.08,0.04,MM.glass,0,1.52,0.48,g,14);gl.rotation.x=Math.PI/2;gl.castShadow=false;
 for(let i=0;i<6;i++)sph(0.035,MM.red,-0.16+(i%3)*0.16,1.78-((i/3)|0)*0.14,0.4,g);
 box(0.56,0.1,0.34,MM.wood2,0,1.84,0.24,g);
 const strap=mesh(new THREE.TorusGeometry(0.16,0.035,6,14),MM.dark,0,1.45,0.02,g);strap.rotation.x=Math.PI/2;
 return g}
function alpineHut(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.0,1.9,2.2,MM.wood,0,0.95,0,g);
 box(3.2,0.18,2.4,MM.wood2,0,1.95,0,g);
 const roof=mesh(new THREE.ConeGeometry(2.5,1.2,4),MM.barkD,0,2.65,0,g);roof.rotation.y=Math.PI/4;roof.scale.set(1.2,1,0.95);
 const snowRoof=mesh(new THREE.ConeGeometry(1.5,0.7,4),MM.snow,0,3.05,0,g);snowRoof.rotation.y=Math.PI/4;snowRoof.scale.set(1.2,1,0.95);snowRoof.castShadow=false;
 box(0.7,1.2,0.1,MM.barkD,-0.7,0.65,1.12,g);
 box(0.6,0.6,0.08,MM.glow,0.7,1.25,1.12,g);
 for(let i=0;i<5;i++)cyl(0.05,0.05,0.9,MM.wood,-2.2+i*0.55,0.45,1.7,g,7);
 cyl(0.04,0.04,2.4,MM.wood2,-1.1,0.78,1.7,g,7).rotation.z=Math.PI/2;
 return g}

function rabbit(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.3,MM.grey,0,0.34,0,g);body.scale.set(0.75,0.8,1.25);
 const belly=sph(0.24,MM.cream,0,0.24,0.08,g);belly.scale.set(0.65,0.55,1.0);
 const head=sph(0.2,MM.grey,0,0.55,0.34,g);head.scale.set(0.8,0.85,0.95);
 for(const sd of[-1,1]){const ear=mesh(new THREE.ConeGeometry(0.07,0.52,8),MM.greyD,sd*0.09,0.92,0.28,g);
  ear.scale.set(0.6,1,0.35);ear.rotation.z=sd*-0.18;ear.rotation.x=-0.15;
  const earIn=sph(0.045,MM.nose,sd*0.09,0.9,0.33,g);earIn.scale.set(0.5,2.2,0.3);
  sph(0.035,MM.pupil,sd*0.11,0.6,0.48,g);
  const hind=sph(0.16,MM.greyD,sd*0.2,0.16,-0.22,g);hind.scale.set(0.55,0.6,1.5);
  const foot=sph(0.09,MM.cream,sd*0.2,0.06,0.02,g);foot.scale.set(0.7,0.4,1.8);
  limbTube(g,[[sd*0.12,0.3,0.3],[sd*0.13,0.08,0.36]],0.045,MM.grey)}
 const nose2=mesh(new THREE.ConeGeometry(0.03,0.06,8),MM.nose,0,0.5,0.54,g);nose2.rotation.x=Math.PI/2+0.4;
 const tail=sph(0.1,MM.white,0,0.42,-0.38,g);tail.scale.set(0.8,0.8,0.7);
 HOPPERS.push({g,x,y:0,ph:rnd()*6.28});return g}
function warren(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const mound=sph(1.1,MM.soil,0,0.05,0,g);mound.scale.set(1.5,0.42,1.0);
 for(let i=0;i<5;i++){const hole=sph(0.2,MM.dark,-0.9+i*0.45,0.22,0.55-((i*37)%3)*0.18,g);hole.scale.set(1,0.75,0.4)}
 for(let i=0;i<8;i++){const tuft=mesh(new THREE.ConeGeometry(0.09,0.5,6),MM.dry,-1.3+i*0.38,0.25,-0.4+((i*53)%3)*0.3,g);tuft.rotation.z=(rnd()-0.5)*0.5}
 return g}
// SET A Sierra Morena semak+warren hook
const setA=new THREE.Group();scene.add(setA);
{euroForest(setA,'beech');
 lynx(setA,1.55,-3.95,1.35,-1.25,'grey','stand',0);
 lynx(setA,-5.2,-6.4,0.95,1.2,'reddish','walk',0);
 lynx(setA,6.0,-6.8,0.9,-1.1,'yellowish','sit',0);
 warren(setA,4.9,-3.2,1.1);rabbit(setA,4.2,-2.7,1.15,-0.7);rabbit(setA,5.6,-3.6,0.95,0.9);rabbit(setA,-4.4,-3.4,1.0,1.1);cameraTrap(setA,-3.2,-4.4,0.5);cameraTrap(setA,4.6,-5.4,-0.6);
 board('ONE MENU MIRACLE?!',-6.9,5.4,-4.2,0.18,0.82,setA,'IBERIAN LYNX');
 board('LINCE IBERICO',7.0,5.4,-4.2,-0.18,0.92,setA,'SIERRA MORENA SCRUB');
 board('RABBITS = LIFE',0,8.2,-11.0,0,0.95,setA,'ONE A DAY - MOTHER THREE')}
// SET B x+40 Alpine conifer snow
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{euroForest(setB,'beech');
 lynx(setB,-2.0,-3.9,1.4,-1.05,'yellowish','stand',0);
 lynx(setB,4.6,-5.6,1.05,1.2,'grey','walk',0);
 lynx(setB,-5.8,-6.6,0.9,-1.1,'reddish','stand',0);
 warren(setB,-4.8,-3.3,1.0);rabbit(setB,-4.1,-2.8,1.1,0.8);rabbit(setB,5.2,-3.8,0.95,-1.0);cameraTrap(setB,2.8,-4.6,-0.5);
 board('DONANA MARSH',-6.9,5.5,-4.2,0.18,0.9,setB,'SPAIN ONLY - WITH PORTUGAL');
 board('BEARD + TUFTS',6.9,5.5,-4.2,-0.18,0.9,setB,'BOLD SPOTS TAWNY COAT');
 board('UNDER 100 IN 2002',0,8.2,-11.0,0,0.88,setB,'RABBIT DISEASE CRASH')}
// SET C x+80 Carpathian river
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{euroForest(setC,'river');
 lynx(setC,0.9,-3.6,1.35,-1.1,'yellowish','stand',0);
 lynx(setC,4.4,-5.2,1.0,1.15,'grey','walk',0);
 lynx(setC,-4.0,-5.4,0.85,-0.9,'reddish','sit',0);
 warren(setC,5.0,-3.1,1.15);rabbit(setC,4.3,-2.6,1.15,-0.8);rabbit(setC,-4.6,-3.9,1.0,1.0);cameraTrap(setC,-2.6,-3.4,0.6);
 board('GUADIANA PORTUGAL',-6.9,5.5,-4.2,0.18,0.9,setC,'DEHESA OAKS + PASTURE');
 board('RABBIT WARRENS',6.9,5.5,-4.2,-0.18,0.88,setC,'SAVE THE LUNCH');
 board('RELEASED CAREFULLY',0,8.4,-11.0,0,0.88,setC,'LITTLE HUMAN CONTACT')}
// SET D x+120 village/ranger map Europe + status paradox
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{euroForest(setD,'beech');
 lynx(setD,2.2,-4.4,1.2,-1.15,'grey','stand',0);
 lynx(setD,-4.9,-6.2,0.95,1.2,'yellowish','walk',0);
 warren(setD,-4.7,-3.2,1.0);rabbit(setD,-4.0,-2.7,1.05,0.9);alpineHut(setD,5.8,-6.4,-0.4);cameraTrap(setD,-2.4,-3.2,0.5);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2a6e9e';g.fillRect(0,0,w,h);
  g.fillStyle='#7a9a52';
  g.beginPath();g.moveTo(150,300);g.quadraticCurveTo(180,170,300,150);g.quadraticCurveTo(360,90,430,130);
  g.quadraticCurveTo(540,170,530,300);g.quadraticCurveTo(500,400,430,430);g.quadraticCurveTo(450,520,400,580);
  g.quadraticCurveTo(350,540,330,470);g.quadraticCurveTo(260,500,220,450);g.quadraticCurveTo(150,430,140,360);
  g.quadraticCurveTo(110,330,150,300);g.fill();
  g.beginPath();g.moveTo(120,470);g.quadraticCurveTo(190,450,210,500);g.quadraticCurveTo(180,560,120,540);
  g.quadraticCurveTo(90,500,120,470);g.fill();
  g.fillStyle='#e85a10';for(const [x,y] of [[300,300],[370,360],[430,320],[340,440],[260,380],[460,430]]){g.beginPath();g.arc(x,y,15,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='54px Anton, sans-serif';g.fillText('IBERIA',w/2,720);
  g.font='40px Anton, sans-serif';g.fillText('2401 IN 2024',w/2,66)});
 const map=mesh(new THREE.PlaneGeometry(3.1,3.7),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.6,3.7,-8.9,setD);map.castShadow=false;
 box(3.3,3.9,0.12,MM.wood,-6.6,3.7,-9.08,setD);
 board('VULNERABLE 2024',6.9,5.7,-4.2,-0.15,0.85,setD,'RECOVERY NOT FINISHED');
 board('LOCAL PEOPLE LEAD',-6.9,6.1,-4.2,0.15,0.88,setD,'FARMERS RANGERS VILLAGES');
 board('SAFER CROSSINGS',0,8.4,-11.0,0,0.95,setD,'ROADS STILL KILL')}

// panel lynx digenggam Carmen
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.55);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Right',P.clone().addScaledVector(sd,-0.08).addScaledVector(f,0.16).add(V(0,-0.3,0)),dirW(c,-1,-0.4,0.3))}
// kamera digenggam Diego (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.54);P.y=0.98;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Left',P.clone().addScaledVector(sd,0.22).addScaledVector(f,0.06).add(V(0,-0.1,0)),dirW(c,1,-0.3,0.4));
 arm(c,'Right',P.clone().addScaledVector(sd,-0.18).addScaledVector(f,0.1).add(V(0,-0.22,0)),dirW(c,-1,-0.4,0.3))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Right',P.clone().addScaledVector(f,0.05).add(V(0,0.12,0)),dirW(c,-1,-0.4,0.3))}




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
const CARDS=[["ONE MENU MIRACLE?!", 290, 60, "#ffe36b"], ["ONE MENU ONLY?!", 290, 64, "#ffffff"], ["BECAUSE: ONE PREY!", 290, 62, "#7ff2e2"], ["ONLY SPAIN + PORTUGAL", 290, 54, "#ffe36b"], ["NOWHERE ELSE?!", 290, 68, "#ffffff"], ["LINCE IBERICO", 290, 70, "#ff9a5a"], ["BOLD SPOTS + BEARD", 290, 60, "#ffe36b"], ["TINY LION?!", 290, 72, "#ffffff"], ["TUFTS - STUB TAIL", 290, 62, "#7ff2e2"], ["RABBITS = MOST FOOD", 290, 58, "#ffe36b"], ["ONE A DAY?", 290, 72, "#ffffff"], ["MOTHER NEEDS THREE", 290, 58, "#ff9a5a"], ["RABBIT DISEASE CRASH", 290, 56, "#ff9a7a"], ["CAT CRASHED TOO?", 290, 62, "#ffffff"], ["UNDER 100 LEFT!", 290, 66, "#ff9a7a"], ["MOST ENDANGERED CAT", 290, 56, "#ffe36b"], ["GAME OVER?", 290, 72, "#ffffff"], ["REBUILD ALL THREE", 290, 60, "#7ff2e2"], ["FIRST CUBS 2005", 290, 64, "#ffe36b"], ["ZOO TO WILD?", 290, 72, "#ffffff"], ["RAISED WILD - RELEASED", 290, 54, "#7ff2e2"], ["ANDALUSIA TO GUADIANA", 290, 54, "#ffe36b"], ["HOW MANY NOW?", 290, 68, "#ffffff"], ["2401 COUNTED 2024!", 290, 60, "#ffe36b"], ["ENDANGERED > VULNERABLE", 290, 50, "#7ff2e2"], ["STILL DANGER?", 290, 68, "#ffffff"], ["REAL - NOT FINISHED", 290, 58, "#ff9a5a"], ["NEEDS THOUSANDS MORE", 290, 54, "#ffe36b"], ["WHAT KILLS NOW?", 290, 64, "#ffffff"], ["ROADS + POACHING", 290, 62, "#ff9a7a"], ["WARRENS KEEP IT ALIVE", 290, 54, "#7ff2e2"], ["SAVE ITS LUNCH", 290, 66, "#ffe36b"], ["RESPECT LOCAL PEOPLE", 290, 54, "#7ff2e2"], ["IBERIA KEEPS ITS CAT", 290, 54, "#ffe36b"], ["ONE MIRACLE - FRAGILE", 290, 56, "#ffffff"], ["LYNX COMEBACK", 290, 68, "#ffe36b"]]
const OFFS=[0, 0, 40, 0, 0, 80, 40, 40, 120, 40, 40, 0, 80, 80, 120, 80, 80, 40, 120, 120, 0, 120, 120, 80, 0, 0, 120, 40, 40, 0, 80, 80, 120, 120, 0, 0]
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
  // speaker besar menghadap/3-4 ke kamera, wajah+lip-sync terbaca (bukan profil)
  if(sp==='maya'){maya.root.rotation.y=0.16*mx;finn.root.rotation.y*=0.45}
  else if(sp==='finn'){finn.root.rotation.y=-0.16*mx;maya.root.rotation.y*=0.45}
  else{maya.root.rotation.y*=0.45;finn.root.rotation.y*=0.45}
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
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===0){place(maya,-0.18,2.55,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.55,1.15,-3.55));panel.visible=false;camHero(t,li,V(0.05,1.0,7.2),V(0.1,1.08,6.5),V(0.35,1.35,-2.6),V(0.4,1.4,-2.8))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){camSnap(t,li,V(off-5.7,2.9,4.7),V(off-5.2,2.6,3.9),V(off-1.9,0.8,-3.9),V(off-1.85,0.85,-4.0))}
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
const KEYWORDS=new Set(["rabbits", "menu", "because", "only", "spain", "portugal", "bearded", "spots", "beard", "tufts", "food", "one", "three", "diseases", "crashed", "hundred", "endangered", "rebuild", "breeding", "wild", "released", "guadiana", "many", "thousand", "vulnerable", "danger", "recovery", "thousands", "kills", "roads", "poaching", "crossings", "lunch", "respect", "connected", "fragile", "subscribe", "share"]);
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
 const tanF=Math.tan(fov*Math.PI/360);
 // fit head-top..feet (tinggi ~2,1 unit) dengan margin: kaki+sepatu wajib terlihat
 const dFit=1.18/tanF;
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.05,0.38);dir.normalize();
 camera.updateMatrixWorld(true);
 const hn0=head.clone().project(camera);
 const feet0=c.root.position.clone().project(camera);
 const top0=head.clone();top0.y+=0.3;const tp0=top0.project(camera);
 const crop=clamp(Math.max((Math.abs(hn0.x)-0.4)/0.3,(-0.8-feet0.y)/0.35,(tp0.y-0.86)/0.3));
 const excess=clamp((dist-dFit*1.55)/(dFit*0.8));
 const w=(li===0?0:1)*eio(clamp(prog(t,li)/0.22))*clamp(Math.max(crop,excess))*0.94;
 const need=w>0.02;
 if(need){const mid=head.clone();mid.y-=0.78;
  const pos=mid.clone().addScaledVector(dir,Math.max(Math.min(dist,dFit*1.35),dFit));pos.y=Math.max(pos.y,mid.y+0.15);
  look(vl(cam0,pos,w),vl(focus,mid,w),fov,(window.__cam&&window.__cam.roll)||0)}
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],feetNdcY:+fp.y.toFixed(3),dist:+camera.position.distanceTo(head).toFixed(2),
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
