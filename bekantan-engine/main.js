// Video 226 Bekantan Proboscis Monkey — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const SPEAKER=["maya", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya", "narr", "finn", "maya"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc4b8');
scene.fog=new THREE.Fog('#a8c8b0',45,150);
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
const maya=SR.build({...base,jacket:'#0e6e8e',jacket2:'#0a4e66',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#e86a10'});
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
let seed=226;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7fb2d8');gr.addColorStop(0.55,'#c8d8dc');gr.addColorStop(1,'#f2c898');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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




// ===== Video 226 sets ref ref-photos/: bekantan oranye-cokelat, perut pot krem, hidung jantan menjuntai, ekor panjang =====
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b06a34';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.strokeStyle=['#8a4e24','#c47c40','#9a5a2c','#d08c4e'][i%4];g.globalAlpha=0.5;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*8,y+14+rnd()*22);g.stroke()}g.globalAlpha=1},2,2);
const texPlank=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#7a5a34';g.fillRect(0,0,w,h);
 for(let r=0;r<4;r++){g.fillStyle=['#86643c','#6e502c','#94704a','#7d5c36'][r];g.fillRect(0,r*h/4,w,h/4-3);
  g.strokeStyle='rgba(50,32,14,0.55)';g.lineWidth=2;for(let i=0;i<22;i++){const y=r*h/4+rnd()*h/4;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(rnd()-0.5)*8);g.stroke()}}
 g.fillStyle='#33240f';for(let r=0;r<4;r++)for(let c=0;c<6;c++){g.beginPath();g.arc(30+c*92,r*h/4+h/8,4,0,7);g.fill()}},4,2);
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3e7a3a';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#4c8c44','#2e662e','#5da050','#386e34'][i%4];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,16+rnd()*34,7+rnd()*14,rnd()*3,0,7);g.fill()}g.globalAlpha=1},4,4);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ead2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 const cols=['#7ab648','#a8c85a','#d8b84a','#b06a34'];
 for(let i=0;i<4;i++){g.fillStyle=cols[i];g.beginPath();g.ellipse(w*(0.28+i*0.15),h*(0.36+(i%2)*0.1),78,105,0.3,0,7);g.fill();g.strokeStyle='#5a6e2a';g.lineWidth=5;g.stroke()}
 g.textAlign='center';g.font='50px Anton, sans-serif';g.fillStyle='#1e5a2e';g.fillText('LEAF FERMENTER',w/2,h*0.80);
 g.font='40px Anton, sans-serif';g.fillStyle='#8a4e24';g.fillText('CHAMBERED STOMACH',w/2,h*0.89);});
const MM={fur:mat('#ffffff',0.85,0,texFur),furD:mat('#7a4520',0.9),cream:mat('#e8d8b8',0.85),face:mat('#d89a6a',0.75),
 nose:mat('#a85a34',0.6),grey:mat('#9a948c',0.9),leaf:mat('#ffffff',0.95,0,texLeaf),leaf2:mat('#4c8c44',0.95),leaf3:mat('#2e662e',0.95),
 plank:mat('#a8895e',0.9,0,texPlank),wood:mat('#6e4a26',0.9),wood2:mat('#8a5e30',0.9),bark:mat('#5a4028',0.95),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),orange:mat('#e86a10',0.65),teal:mat('#0e7a6e',0.6),
 mud:mat('#6e5a3c',0.98),sand:mat('#c8b088',0.95),
 water:new THREE.MeshStandardMaterial({color:'#1e6e6a',roughness:0.12,metalness:0.25}),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#b8f28a',emissive:'#5a9a2e',emissiveIntensity:0.5,roughness:0.4}),
 ring:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.7,transparent:true,opacity:0.85,roughness:0.3})};
const swimmers=[],bubbles=[],snowflakes=[];let glowLayer=null;
function bekantan(parent,x,y,z,s=1,ry=0,male=true,swim=false){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.62,MM.fur,0,0,0,g);body.scale.set(0.95,1.15,0.85);
 const belly=sph(0.5,MM.cream,0,-0.18,0.34,g);belly.scale.set(0.78,0.92,0.62); // pot belly
 const chest=sph(0.42,MM.grey,0,0.42,0.3,g);chest.scale.set(0.95,0.8,0.6);
 const head=sph(0.34,MM.face,0,0.98,0.08,g);head.scale.set(0.9,1.05,0.92);
 const mane=sph(0.38,MM.furD,0,1.02,-0.1,g);mane.scale.set(1.05,1.1,0.7);
 for(const sd of[-1,1]){const eye=sph(0.05,MM.black,sd*0.13,1.06,0.36,g);eye.castShadow=false;
  const ear=sph(0.09,MM.face,sd*0.32,1.02,0.02,g);ear.scale.set(0.45,1,0.8)}
 if(male){const nose=sph(0.2,MM.nose,0,0.8,0.44,g);nose.scale.set(1.05,2.3,0.95);nose.rotation.x=0.18;
  const tip=sph(0.15,MM.nose,0,0.52,0.5,g);tip.scale.set(1.05,0.8,0.9)}
 else{const nose=sph(0.11,MM.nose,0,0.95,0.4,g);nose.scale.set(0.9,1.0,0.85);nose.rotation.x=-0.5}
 const mouth=box(0.16,0.03,0.04,MM.furD,0,0.68,0.38,g);
 for(const sd of[-1,1]){
  const armU=cyl(0.09,0.075,0.85,MM.grey,sd*0.62,0.25,0.12,g,12);armU.rotation.z=sd*(swim?0.9:0.35);armU.rotation.x=swim?-0.5:0.15;
  const hand=sph(0.11,MM.furD,sd*(swim?0.95:0.78),swim?0.05:-0.18,swim?0.42:0.2,g);hand.scale.set(0.8,1.25,0.55);
  const leg=cyl(0.11,0.085,0.9,MM.grey,sd*0.3,-0.85,0.1,g,12);leg.rotation.z=sd*0.18;leg.rotation.x=swim?0.65:0.1;
  const foot=sph(0.16,MM.furD,sd*0.42,-1.32,swim?-0.25:0.28,g);foot.scale.set(0.85,0.38,1.7); // webbed paddle foot
  for(let toe=-1;toe<=1;toe++){const t=sph(0.05,MM.furD,sd*0.42+toe*0.09,-1.34,(swim?-0.5:0.55),g);t.scale.set(0.8,0.4,1.6)}}
 const tailPts=[V(0,-0.35,-0.45),V(0.25,-0.9,-0.85),V(0.15,-1.55,-0.7),V(-0.2,-1.95,-0.35)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts),24,0.055,8),MM.cream,0,0,0,g);
 swimmers.push({g,y,ph:rnd()*6.28});return g}
function mangrove(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<7;i++){const a=i/7*6.28;const r=cyl(0.05,0.08,1.5,MM.bark,Math.cos(a)*0.55,0.55,Math.sin(a)*0.55,g,8);
  r.rotation.z=Math.cos(a)*0.55;r.rotation.x=-Math.sin(a)*0.55}
 const trunk=cyl(0.22,0.34,3.4,MM.bark,0,2.4,0,g,14);trunk.rotation.z=0.06;
 for(const [dx,dy,dz,r] of [[0,4.6,0,1.7],[-1.2,4.0,0.3,1.25],[1.25,4.15,-0.2,1.35],[0.2,5.4,-0.4,1.15]]){
  const c=sph(r,MM.leaf,dx,dy,dz,g);c.scale.y=0.78}
 return g}
function riverFloor(parent){
 const water=box(36,0.3,13,MM.water,0,-0.55,-6.4,parent);water.castShadow=false;
 const deck=box(13,0.24,5.2,MM.plank,0,0.1,0.5,parent);deck.castShadow=false;
 for(let i=0;i<8;i++)cyl(0.11,0.13,1.1,MM.bark,-5.6+i*1.6,-0.35,2.6,parent,10);
 box(16,0.45,3.6,MM.mud,0,-0.25,3.9,parent);
 for(let i=0;i<18;i++){const f=sph(0.4+rnd()*0.9,MM.leaf2,-13+rnd()*26,0.05,3.2+rnd()*1.6,parent);f.scale.y=0.55}
 for(let i=0;i<22;i++){const p=sph(0.16+rnd()*0.3,i%2?MM.leaf2:MM.leaf3,-7+rnd()*14,0.28,2.4+rnd()*1.4,parent);p.scale.y=0.6}
 mangrove(parent,-8.6,-6.5,1.15);mangrove(parent,8.8,-6.8,1.3);mangrove(parent,-3.5,-10.5,1.5);mangrove(parent,4.2,-11,1.6);mangrove(parent,0,-13,1.8);
 // branch over river + crates/barrels samping
 const br=cyl(0.13,0.18,7.5,MM.bark,2.8,3.15,-4.9,parent,12);br.rotation.z=Math.PI/2-0.08;
 for(const dx of[-5.2,-4.45]){box(0.72,0.72,0.72,MM.wood2,dx,0.58,-1.7,parent);box(0.76,0.1,0.76,MM.wood,dx,0.98,-1.7,parent)}
 for(const dx of[4.7,5.45]){cyl(0.3,0.3,0.85,dx<5?MM.teal:MM.orange,dx,0.65,-1.7,parent,18);cyl(0.32,0.32,0.09,MM.steel,dx,1.1,-1.7,parent,18)}
 for(let i=0;i<16;i++){const lf=sph(0.09,MM.leaf2,-7+rnd()*14,2.8+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.6,0.25,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<12;i++){const b=sph(0.05+rnd()*0.06,MM.glass,-6+rnd()*12,0.2+rnd()*1.8,-4.8-rnd()*2.4,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 hero: jantan berenang + jantan di dahan + betina
const setA=new THREE.Group();scene.add(setA);
{riverFloor(setA);
 bekantan(setA,2.85,1.3,-4.2,1.35,0.1,true,true);
 bekantan(setA,0.6,4.15,-4.9,1.0,0.1,true,false);
 bekantan(setA,-4.2,1.5,-5.6,0.9,0.2,false,true);
 bekantan(setA,-6.3,3.4,-5.6,0.6,0.7,false,false);
 board('HEARD BY HIS NOSE?!',-6.9,5.2,-4.0,0.18,0.95,setA,'NOT A JOKE');
 board('WEBBED TOES!',7.0,5.2,-4.0,-0.18,0.95,setA,'STRONG SWIMMER');
 board('PROBOSCIS MONKEY',0,7.6,-10.6,0,1.02,setA,'BORNEO RIVER FOREST')}
// SET B x+40 sinyal honk
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{riverFloor(setB);
 bekantan(setB,-2.4,2.0,-4.6,1.3,0.1,true,false);
 bekantan(setB,3.4,1.7,-5.0,0.95,-0.15,false,false);
 bekantan(setB,6.0,2.4,-5.8,0.85,-0.2,false,false);
 for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.4+i*0.38,0.04,8,40),MM.ring,-2.35,3.05,-3.95,setB);r.rotation.y=0.5;r.castShadow=false}
 board('STATUS SIGNAL',-6.9,5.2,-4.0,0.18,0.95,setB,'VISUAL + ACOUSTIC');
 board('HONKS CARRY FAR',6.9,5.2,-4.0,-0.18,0.92,setB,'THROUGH DENSE FOREST');
 board('NOT A SNORKEL',0,7.6,-10.6,0,1.0,setB,'RESEARCH SUPPORTED')}
// SET C x+80 lambung fermentasi
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{riverFloor(setC);
 bekantan(setC,3.7,1.9,-4.5,1.3,-0.1,true,false);
 const cs=new THREE.Group();cs.position.set(-4.2,2.6,-5.2);setC.add(cs);
 const cols=[0x7ab648,0xa8c85a,0xd8b84a,0xb06a34];
 for(let i=0;i<4;i++){const m=new THREE.MeshStandardMaterial({color:cols[i],roughness:0.55,emissive:cols[i],emissiveIntensity:0.12});
  const c=sph(0.72,m,-0.95+i*0.63,(i%2)*0.42-0.2,0,cs);c.scale.set(0.82,1.15,0.7);if(i===1)glowLayer=c}
 for(let i=0;i<14;i++){const lf=sph(0.22,i%2?MM.leaf2:MM.glow,-5.8+rnd()*3.4,0.7+rnd()*0.8,-3.8-rnd()*0.8,setC);lf.scale.set(1.7,0.3,0.9)}
 // tumpukan daun muda + buah belum matang samping
 box(3.2,0.2,1.4,MM.wood,4.8,0.5,-3.4,setC);
 for(let i=0;i<10;i++){const lf=sph(0.3,MM.leaf2,3.6+rnd()*2.4,0.85+rnd()*0.5,-3.4+(rnd()-0.5)*0.8,setC);lf.scale.set(1.6,0.35,0.9)}
 for(let i=0;i<5;i++)sph(0.17,mat('#8ab84a',0.6),3.9+i*0.45,1.25,-2.9,setC);
 board('MICROBES FERMENT',-6.9,5.3,-4.0,0.18,0.95,setC,'TOUGH LEAVES');
 board('YOUNG LEAVES + SEEDS',6.9,5.3,-4.0,-0.18,0.9,setC,'UNRIPE FRUIT');
 board('POT BELLY FACTORY',0,7.6,-10.6,0,1.0,setC,'CHAMBERED STOMACH')}
// SET D x+120 peta Borneo + habitat
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{riverFloor(setD);
 bekantan(setD,-3.5,1.8,-4.6,1.25,0.15,true,true);
 bekantan(setD,5.8,2.3,-5.4,0.9,-0.15,false,false);
 const mapTex=canvasTex(768,640,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#4c8c44';g.beginPath();g.moveTo(150,470);g.quadraticCurveTo(180,190,400,130);g.quadraticCurveTo(640,110,650,330);
  g.quadraticCurveTo(630,540,400,560);g.quadraticCurveTo(190,570,150,470);g.closePath();g.fill();
  g.strokeStyle='#7fd8e8';g.lineWidth=16;for(let i=0;i<4;i++){g.beginPath();g.moveTo(210+i*110,520);g.quadraticCurveTo(260+i*100,340,230+i*110,180);g.stroke()}
  g.fillStyle='#e8d84a';g.beginPath();g.arc(400,330,26,0,7);g.fill();
  g.fillStyle='#ffffff';g.textAlign='center';g.font='62px Anton, sans-serif';g.fillText('BORNEO',400,455);
  g.font='40px Anton, sans-serif';g.fillText('KALIMANTAN RIVERS',400,510)});
 const map=mesh(new THREE.PlaneGeometry(5.4,4.5),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),3.9,3.9,-8.8,setD);map.castShadow=false;
 box(5.6,4.7,0.12,MM.wood,3.9,3.9,-8.98,setD);
 for(let i=0;i<6;i++){const sd=cyl(0.05,0.07,0.8,MM.bark,-6.2+i*0.75,0.6,-2.6,setD,8);
  const lf=sph(0.34,MM.leaf2,-6.2+i*0.75,1.25,-2.6,setD);lf.scale.y=0.75}
 board('ENDANGERED',-6.9,5.3,-4.0,0.15,0.98,setD,'HABITAT SHRINKING');
 board('CONNECTED FOREST',6.9,5.3,-4.0,-0.15,0.92,setD,'SAFE RIVERS');
 board('PROTECT MANGROVES',0,7.7,-10.8,0,1.0,setD,'PROTECT HIS HOME')}
// panel lambung digenggam Rani
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.34);P.y=0.98;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// jar sampel daun digenggam Ben
const magnifier=new THREE.Group();scene.add(magnifier);
{const jar=cyl(0.3,0.34,0.85,MM.glass,0,0.1,0,magnifier,20);jar.castShadow=false;
 cyl(0.32,0.32,0.14,MM.teal,0,0.6,0,magnifier,20);
 for(let i=0;i<5;i++){const lf=sph(0.17,MM.leaf2,(rnd()-0.5)*0.3,-0.05+i*0.13,(rnd()-0.5)*0.3,magnifier);lf.scale.set(1.6,0.3,0.9)}
 cyl(0.1,0.12,0.34,MM.wood2,0,-0.5,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.28,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur pemandu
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
const CARDS=[["HEARD BY HIS NOSE?!", 285, 70, "#ffe36b"], ["HANGS OVER HIS MOUTH?!", 285, 62, "#ffffff"], ["BECAUSE RESONANCE", 285, 72, "#7ff2e2"], ["ONLY IN BORNEO", 285, 80, "#ffe36b"], ["SWIMMING THE RIVER?!", 285, 68, "#ffffff"], ["PARTLY WEBBED TOES", 285, 70, "#7ff2e2"], ["MOST AQUATIC PRIMATES", 285, 64, "#ffe36b"], ["A SNORKEL?", 285, 86, "#ffffff"], ["VISUAL + ACOUSTIC SIGNAL", 285, 56, "#ff9a7a"], ["LARGER NOSE, MORE FEMALES", 285, 56, "#ffe36b"], ["STATUS BILLBOARD?!", 285, 72, "#ffffff"], ["HONKS CARRY FAR", 285, 76, "#7ff2e2"], ["NASAL ROARS WARN", 285, 74, "#ffe36b"], ["WHY SO ROUND?", 285, 84, "#ffffff"], ["MICROBES FERMENT LEAVES", 285, 60, "#7ff2e2"], ["LEAF FACTORY BELLY", 285, 70, "#ffe36b"], ["LIKE A COW?!", 285, 86, "#ffffff"], ["BACTERIA BREAK LEAVES", 285, 64, "#7ff2e2"], ["YOUNG LEAVES + SEEDS", 285, 66, "#ffffff"], ["SWEET RIPE FRUIT?", 285, 74, "#ffe36b"], ["SUGAR UPSETS FERMENTATION", 285, 54, "#ff9a7a"], ["DETOXIFY PLANT CHEMICALS", 285, 56, "#7ff2e2"], ["FEMALES: SMALLER NOSES?", 285, 62, "#ffffff"], ["SMALL UPTURNED NOSES", 285, 66, "#ffe36b"], ["RIVERSIDE AT NIGHT", 285, 72, "#7ff2e2"], ["LEAP AND SWIM?!", 285, 80, "#ffffff"], ["EVEN UNDERWATER!", 285, 78, "#ffe36b"], ["WEIGHT ON SOFT MUD", 285, 70, "#7ff2e2"], ["NOSE + BELLY + PADDLES", 285, 62, "#ffffff"], ["SIGNAL, FERMENT, SWIM", 285, 64, "#ffe36b"], ["FORESTS SHRINKING", 285, 74, "#ff9a7a"], ["PLANTATIONS + LOGGING?", 285, 64, "#ffffff"], ["ENDANGERED: CONNECT FOREST", 285, 56, "#7ff2e2"], ["PROTECT RIVERS + MANGROVES", 285, 54, "#ffe36b"], ["NEVER JUST FUNNY AGAIN", 285, 62, "#ffffff"], ["SUBSCRIBE + SHARE!", 300, 80, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,40,40,40,40,40,40,80,80,80,80,80,80,80,120,120,120,120,120,120,120,120,120,120,120,120,120,120,120,0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "snap", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]

// ===== ANTI-MONOTON 14 Des 2026 (Kondo 03:41, skill poin 15) =====
// Akar lama: duo posisi sama tiap shot + dialogueFrame menarik semua ke medium sama.
// Baru: 10 mode kamera bicara + 6 mode fokus-hewan (narator), zona sub-lokasi bergilir
// (kiri/tengah/kanan x 4 set habitat), karakter jalan/berbalik/menunjuk, hewan ECU/insert/wide.
const ANIMALF={0:V(2.85,2.1,-4.2),40:V(-2.4,2.8,-4.6),80:V(3.7,2.7,-4.5),120:V(-3.5,2.6,-4.6)};
const ZONES=[-3.1,0.1,3.1,-1.7,1.8,-2.4,2.5,0.0];
function walkClip(c,t){SR.clipAt(c,'walk',t*1.35+c.phase*3)}
for(let li=0;li<36;li++){const off=OFFS[li];
 shot(li,t=>{hideAll();const sp=SPEAKER[li];const u=prog(t,li);
  const A=ANIMALF[off].clone();A.x+=off;
  const zx=off+ZONES[li%ZONES.length];
  const S=sp==='finn'?finn:maya;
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
    const sx=sp==='maya'?zx-0.6:zx+0.7;
    duo(zx-0.6,0.35,zx+0.85,-0.55,sp==='maya'?0.35:Math.PI-0.3,sp==='finn'?-0.35:Math.PI+0.3);
    camOTS(t,li,V(sx+(sp==='maya'?-2.5:2.5),1.85,3.3),V(sx+(sp==='maya'?-2.1:2.1),1.75,2.7),V(A.x*0.55+sx*0.45,1.9,-2.6),V(A.x*0.55+sx*0.45,1.95,-2.9));}
  else if(sm===3){mode='crane tinggi duo berjalan berpisah';window.__keepWide=true;walkA=walkB=true;props=false;
    ax=zx-1.4-(u-0.5)*2.2;az=-0.5;ary=-1.25;bx=zx+1.5+(u-0.5)*2.2;bz=-1.1;bry=1.25;duo(ax,az,bx,bz,ary,bry);
    camCrane(t,li,V(zx+0.6,6.4,8.6),V(zx+0.2,4.8,7.2),V(zx+0.2,1.1,-2.8),V(zx+0.3,1.2,-3.2));}
  else if(sm===4){mode='ground-low mendongak';duo(ax,az-0.4,bx,bz-0.4,ary,bry);
    camHero(t,li,V(zx+1.6,0.32,4.9),V(zx+1.25,0.45,4.1),V(zx+0.1,2.15,-2.2),V(zx+0.1,2.25,-2.5));}
  else if(sm===5){mode='ECU pembicara kiri hewan blur';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
    duo(ax,az,bx,bz,ary,bry);
    camSnap(t,li,V(sx-1.55,1.95,sz+3.5),V(sx-1.25,1.85,sz+2.8),V(sx+0.25,1.72,sz-0.6),V(sx+0.28,1.76,sz-0.8));}
  else if(sm===6){mode='dutch-close pembicara kanan';props=false;
    const sx=sp==='maya'?zx-0.9:zx+1.05,sz=sp==='maya'?0.45:-0.35;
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
  if(walkA)walkClip(maya,t);else idle(maya,t);
  if(walkB)walkClip(finn,t);else idle(finn,t);
  if((off===120||off===80)&&li!==35&&li%3===0){place(guide,zx-3.3,0.25,0.5);idle(guide,t);face(guide,'calm');holdStick(guide)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}
  else if(props){pointAt(maya,A);holdPanel(maya);holdMagnifier(finn)}
  else if(!walkA&&!walkB){pointAt(S,A)}
  shadowR=(mode.includes('WIDE')||mode.includes('crane')||mode.includes('TOP'))?17:11;
  if(sp==='finn')bangAt=headC(finn).add(V(0.32,0.55,0));
  cardAt=CARDS[li];window.__shotMode=mode;});}

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["huge", "nose", "heard", "forest", "hangs", "mouth", "because", "bigger", "male", "resonance", "loud", "proboscis", "borneo", "mangrove", "river", "swimming", "webbed", "toes", "paddle", "aquatic", "primates", "snorkel", "visual", "acoustic", "signal", "females", "status", "billboard", "honks", "nasal", "roars", "belly", "round", "microbes", "ferment", "leaves", "chambered", "stomach", "pot", "factory", "cow", "bacteria", "tough", "young", "seeds", "unripe", "sweet", "sugar", "upset", "detoxify", "smaller", "upturned", "night", "leap", "dawn", "underwater", "mud", "paddles", "endangered", "shrinking", "plantations", "logging", "connected", "protecting", "subscribe", "share"]);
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
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.35+0.2*Math.sin(t*1.8);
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
