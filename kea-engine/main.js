// Video 249 Kea — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc3d8');
scene.fog=new THREE.Fog('#a8c8b8',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.92;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
let seed=249;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e7a8e');gr.addColorStop(0.55,'#7fb8a8');gr.addColorStop(1,'#f2c898');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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













// ===== Video 249 sets ref ref-photos/: kea olive scalloped, paruh atas panjang melengkung,
// bawah sayap oranye-merah, ekor biru-hijau ujung hitam, kaki abu zygodactyl =====
const texOlive=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e6a3a';g.fillRect(0,0,w,h);
 for(let rI=0;rI<16;rI++)for(let cI=0;cI<16;cI++){const x=cI*32+(rI%2)*16,y=rI*32;
  g.fillStyle=['#7a7440','#5e6034','#8a7a44','#4e5c30'][(rI+cI)%4];
  g.beginPath();g.ellipse(x,y,19,15,0,0,7);g.fill();
  g.strokeStyle='#2e2a18';g.lineWidth=3;g.beginPath();g.ellipse(x,y,19,15,0,0.15,2.9);g.stroke()}},2,2);
const texWing=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e6a34';g.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){g.strokeStyle=['#5e7e3e','#3e5c2a','#7a8a44','#2e4a26'][i%4];g.globalAlpha=0.7;g.lineWidth=7;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+30,y+60,x+8,y+130);g.stroke()}g.globalAlpha=1},2,2);
const texTussock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a7a4c';g.fillRect(0,0,w,h);
 for(let i=0;i<3000;i++){g.strokeStyle=['#8a8a54','#6a6e40','#9a945e','#5c6438'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*16,y-10-rnd()*18);g.stroke()}g.globalAlpha=1},6,6);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7d7f78';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#6e7068','#8c8e84','#5e6058','#9a9c90'][i%4];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*30,5+rnd()*16,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ead2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // kea head olive + long curved upper beak
 g.fillStyle='#6e6a3a';g.strokeStyle='#2a1c10';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.4,250,128,118,0,0,7);g.fill();g.stroke();
 for(let rI=0;rI<5;rI++)for(let cI=0;cI<6;cI++){g.strokeStyle='#3a341e';g.lineWidth=4;
  g.beginPath();g.ellipse(w*0.4-95+cI*38,185+rI*34,20,15,0,0.2,2.9);g.stroke()}
 g.fillStyle='#e8a83a';g.beginPath();g.ellipse(w*0.4+72,238,26,20,0,0,7);g.fill();
 g.strokeStyle='#4a4238';g.lineWidth=30;g.lineCap='round';
 g.beginPath();g.moveTo(w*0.4+88,246);g.quadraticCurveTo(w*0.4+150,300,w*0.4+128,392);g.stroke();
 g.strokeStyle='#6a5c4c';g.lineWidth=16;
 g.beginPath();g.moveTo(w*0.4+80,282);g.quadraticCurveTo(w*0.4+118,318,w*0.4+112,356);g.stroke();
 g.fillStyle='#17100a';g.beginPath();g.arc(w*0.4+34,232,14,0,7);g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(w*0.4+29,227,5,0,7);g.fill();
 // orange underwing flash
 g.fillStyle='#e85a10';g.strokeStyle='#2a1c10';g.lineWidth=6;
 g.beginPath();g.moveTo(60,430);g.quadraticCurveTo(200,370,330,430);g.quadraticCurveTo(200,486,60,430);g.fill();g.stroke();
 g.fillStyle='#c83a2a';g.beginPath();g.moveTo(90,432);g.quadraticCurveTo(200,392,300,432);g.quadraticCurveTo(200,466,90,432);g.fill();
 g.textAlign='center';g.font='56px Anton, sans-serif';g.fillStyle='#3e5c1e';g.fillText('ALPINE PARROT?!',w/2,h*0.86);
 g.font='42px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('ORANGE UNDERWINGS',w/2,h*0.94);});
const MM={olive:mat('#ffffff',0.95,0,texOlive),wing:mat('#ffffff',0.95,0,texWing),
 oliveD:mat('#4e522c',0.95),beak:mat('#5c5148',0.55),beakTip:mat('#3e362e',0.5),cere:mat('#e8a83a',0.7),
 orange:mat('#e85a10',0.8),orangeR:mat('#d83a18',0.8),tail:mat('#2e6a5c',0.9),tailTip:mat('#1c2a24',0.9),
 legGrey:mat('#6a6e72',0.8),claw:mat('#2e2a26',0.5),pupil:mat('#120c08',0.25),white:mat('#f6f0e2',0.7),
 tussock:mat('#ffffff',0.98,0,texTussock),straw:mat('#9a945e',0.98),straw2:mat('#7a7e4c',0.98),
 rock:mat('#ffffff',0.95,0,texRock),rock2:mat('#5e6458',0.95),snow:mat('#f2f6f8',0.85),
 beech:mat('#3e6a3a',0.98),beech2:mat('#2e5630',0.98),bark:mat('#5c4632',0.92),
 wood:mat('#6e4a26',0.92),wood2:mat('#8a5e30',0.92),carPaint:mat('#b83a2a',0.32,0.55),
 carPaint2:mat('#8e2a1e',0.38,0.5),tyre:mat('#1a1a1c',0.95),hub:mat('#c8ccd0',0.3,0.85),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),black:mat('#17141a',0.6),
 rubber:mat('#242426',0.95),lead:mat('#7a8288',0.55,0.6),red:mat('#c83a2a',0.6),
 yellow:mat('#f2cf2c',0.6),teal:mat('#0e7a6e',0.6),berry:mat('#c83a4a',0.45),
 wool:mat('#e8e2d2',0.98),sheepFace:mat('#4a4038',0.9),stoat:mat('#7a4a26',0.95),
 cream:mat('#e8d8b8',0.95),pink:mat('#e88ab0',0.8),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function kea(parent,x,z,s=1,ry=0,mode='walk',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const body=sph(0.55,MM.olive,0,0.72,-0.05,g);body.scale.set(0.82,0.8,1.15);
 const breast=sph(0.46,MM.olive,0,0.62,0.28,g);breast.scale.set(0.78,0.85,0.8);
 // folded wings olive-green with dark tips; flash/fly raises wing showing orange underwing
 for(const sd of[-1,1]){
  const raised=(mode==='flash'&&sd===1)||mode==='fly';
  const wg=new THREE.Group();wg.position.set(sd*0.4,0.92,0.12);g.add(wg);
  if(raised)wg.rotation.z=sd*-2.65;else wg.rotation.z=sd*0.18;
  const w1=sph(0.42,MM.wing,sd*0.16,-0.18,-0.28,wg);w1.scale.set(0.42,0.95,1.25);w1.rotation.x=0.35;
  const under=sph(0.42,MM.orange,sd*0.16,-0.22,-0.2,wg);under.scale.set(0.42,0.95,1.2);under.rotation.x=0.35;
  const under2=sph(0.28,MM.orangeR,sd*0.08,-0.3,-0.42,wg);under2.scale.set(0.28,0.7,0.9);
  const tip=sph(0.3,MM.tailTip,sd*0.14,-0.52,-0.62,wg);tip.scale.set(0.36,0.7,0.9);tip.rotation.x=0.4;}
 // tail blue-green black tip + orange rump hint
 const rump=sph(0.34,MM.orangeR,0,0.78,-0.62,g);rump.scale.set(0.8,0.55,0.6);
 for(let i=-2;i<=2;i++){const tf=box(0.13,0.05,0.85,i%2?MM.tail:MM.oliveD,i*0.12,0.62,-1.0,g);
  tf.rotation.x=0.28;tf.rotation.y=i*0.07;
  const tt=box(0.13,0.055,0.22,MM.tailTip,i*0.14,0.5,-1.38,g);tt.rotation.x=0.28}
 // head + long curved upper beak
 const headG=new THREE.Group();headG.position.set(0,1.08,0.52);g.add(headG);TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(mode==='probe'||mode==='car')headG.rotation.x=0.62;
 const head=sph(0.34,MM.olive,0,0.05,0,headG);head.scale.set(0.88,0.92,0.95);
 const crown=sph(0.3,MM.oliveD,0,0.18,-0.06,headG);crown.scale.set(0.85,0.6,0.9);
 sph(0.09,MM.cere,0,0.02,0.3,headG).scale.set(1.1,0.7,0.7);
 limbTube(headG,[[0,0.06,0.3],[0,-0.02,0.55],[0,-0.22,0.68],[0,-0.48,0.62]],0.085,MM.beak);
 const btip=mesh(new THREE.ConeGeometry(0.07,0.3,10),MM.beakTip,0,-0.58,0.6,headG);btip.rotation.x=2.7;
 limbTube(headG,[[0,-0.14,0.28],[0,-0.24,0.44],[0,-0.34,0.5]],0.06,MM.beakTip);
 for(const sd of[-1,1]){
  sph(0.052,MM.pupil,sd*0.2,0.1,0.24,headG);
  const hi=sph(0.016,MM.white,sd*0.2-0.015,0.13,0.285,headG);hi.castShadow=false;
  const ring=mesh(new THREE.TorusGeometry(0.07,0.014,8,18),MM.cere,sd*0.21,0.1,0.23,headG);ring.rotation.y=sd*0.7}
 // grey legs, zygodactyl toes 2 forward 2 back + claws
 for(const sd of[-1,1]){
  cyl(0.055,0.065,0.42,MM.legGrey,sd*0.22,0.24,0.12,g,10);
  for(const [tx,tz,ta] of [[-0.09,0.3,0.35],[0.09,0.3,-0.35],[-0.1,-0.14,2.7],[0.1,-0.14,-2.7]]){
   const toe=cyl(0.032,0.04,0.3,MM.legGrey,sd*0.22+tx,0.045,0.12+tz,g,8);
   toe.rotation.x=Math.PI/2;toe.rotation.y=ta;
   const cl=mesh(new THREE.ConeGeometry(0.03,0.15,7),MM.claw,sd*0.22+tx*1.7,0.04,0.12+tz*1.55,g);
   cl.rotation.x=Math.PI/2+(tz>0?0.5:-0.5+Math.PI)}}
 if(mode==='puzzle'){
  box(0.7,0.5,0.7,MM.wood2,0.85,0.25,0.75,g);box(0.74,0.1,0.74,MM.wood,0.85,0.54,0.75,g);
  sph(0.13,MM.berry,0.85,0.68,0.75,g);
  const blk=box(0.34,0.34,0.34,MM.teal,0.25,0.17,1.05,g);blk.rotation.y=0.4;
  const blk2=box(0.3,0.3,0.3,MM.yellow,-0.35,0.15,1.0,g);blk2.rotation.y=-0.3}
 if(mode==='probe'){
  for(let i=0;i<6;i++){const rt=cyl(0.03,0.05,0.7,MM.bark,-0.5+i*0.2,0.1,1.0,g,7);rt.rotation.z=1.2;rt.rotation.y=i*0.4}
  sph(0.11,MM.berry,0.55,0.1,1.15,g);sph(0.09,MM.pink,-0.6,0.16,1.1,g)}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function beechTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.14,0.26,2.4,MM.bark,0,1.2,0,g,10);
 for(let i=0;i<5;i++){const c=sph(0.95-i*0.1,i%2?MM.beech:MM.beech2,(rnd()-0.5)*0.7,2.7+i*0.55,(rnd()-0.5)*0.6,g);c.scale.y=0.72}
 return g}
function alpineFloor(parent){
 const ground=box(28,0.4,17,MM.tussock,0,-0.22,-3.5,parent);ground.castShadow=false;
 // tussock tufts straw cones
 for(let i=0;i<46;i++){const tx=-12+rnd()*24,tz=-8+rnd()*10.5;
  if(Math.abs(tx)<3.4&&tz>-2.6)continue;
  const tu=mesh(new THREE.ConeGeometry(0.32+rnd()*0.22,0.55+rnd()*0.4,9),i%2?MM.straw:MM.straw2,tx,0.24,tz,parent);
  tu.rotation.z=(rnd()-0.5)*0.25}
 for(let i=0;i<16;i++){const r=sph(0.22+rnd()*0.5,i%2?MM.rock:MM.rock2,-11+rnd()*22,0.1,-2-rnd()*6,parent);r.scale.y=0.62}
 for(let i=0;i<7;i++){const sn=sph(0.7+rnd()*0.8,MM.snow,-10+rnd()*20,0.05,-3-rnd()*5,parent);sn.scale.set(1.4,0.14,1)}
 // snow peaks background
 for(const [px,pz,ps] of [[-11,-17,1.25],[-3.5,-19,1.55],[4.5,-18,1.4],[12,-16.5,1.15]]){
  const pk=mesh(new THREE.ConeGeometry(4.6*ps,8.5*ps,7),MM.rock2,px,3.4*ps,pz,parent);pk.castShadow=false;
  const cap=mesh(new THREE.ConeGeometry(1.9*ps,3.4*ps,7),MM.snow,px,6.6*ps,pz,parent);cap.castShadow=false}
 beechTree(parent,-8.6,-8.5,1.15);beechTree(parent,9.2,-9,1.25);beechTree(parent,-12,-6,0.95);beechTree(parent,12.4,-6.5,1.0);
 for(let i=0;i<12;i++){const lf=sph(0.07,MM.snow,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.2,0.35,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.035+rnd()*0.04,MM.glow,-6+rnd()*12,0.7+rnd()*3.0,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function hatchback(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const body=box(3.9,0.85,1.85,MM.carPaint,0,0.78,0,g);
 const nose=box(0.9,0.55,1.8,MM.carPaint2,2.15,0.68,0,g);nose.rotation.z=-0.12;
 const cabin=box(2.1,0.85,1.7,MM.glass,-0.25,1.58,0,g);cabin.castShadow=false;
 box(2.25,0.12,1.78,MM.carPaint,-0.25,2.04,0,g);
 for(const px of[-1.28,0.78])for(const pz of[-0.82,0.82])box(0.12,0.85,0.12,MM.carPaint2,px,1.58,pz,g);
 // windscreen + wiper kea strips
 const ws=box(0.06,0.95,1.6,MM.glass,0.95,1.55,0,g);ws.rotation.z=-0.42;ws.castShadow=false;
 const wiper=cyl(0.025,0.025,1.15,MM.black,1.18,1.28,0.35,g,8);wiper.rotation.x=1.15;wiper.rotation.z=0.35;
 box(0.07,0.09,0.95,MM.rubber,1.24,1.42,0.42,g).rotation.x=0.25;
 const seal=box(0.08,0.1,1.66,MM.rubber,0.72,1.14,0,g);
 for(const [wx,wz] of [[-1.35,-0.95],[1.45,-0.95],[-1.35,0.95],[1.45,0.95]]){
  const wh=cyl(0.42,0.42,0.3,MM.tyre,wx,0.42,wz,g,20);wh.rotation.x=Math.PI/2;
  const hb=cyl(0.2,0.2,0.32,MM.hub,wx,0.42,wz,g,14);hb.rotation.x=Math.PI/2}
 for(const hz of[-0.6,0.6]){const hl=sph(0.16,MM.glow,2.62,0.78,hz,g);hl.scale.set(0.5,0.8,1.1)}
 box(0.18,0.3,1.9,MM.black,2.55,0.42,0,g);box(0.18,0.3,1.9,MM.black,-2.0,0.42,0,g);
 for(const mz of[-1.02,1.02])box(0.3,0.18,0.08,MM.black,0.72,1.72,mz,g);
 return g}
// SET A x0 car park alpine kea di mobil
const setA=new THREE.Group();scene.add(setA);
{alpineFloor(setA);
 hatchback(setA,2.3,-4.4,-0.32);
 kea(setA,3.2,-3.4,1.55,-0.5,'car',2.1);
 kea(setA,-2.5,-3.3,1.4,0.45,'walk');
 board('UNSCREWS CARS?!',-6.9,5.2,-4.2,0.18,0.95,setA,'WIPERS + SEALS');
 board('ALPINE PARROT',7.0,5.2,-4.2,-0.18,0.95,setA,'WORLDS ONLY ONE');
 board('SOUTH ISLAND AOTEAROA',0,8.0,-11.0,0,1.02,setA,'ENDEMIC KEA')}
// SET B x+40 puzzle + menu + underwing
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{alpineFloor(setB);
 kea(setB,-2.2,-4.0,1.5,0.35,'flash');
 kea(setB,2.9,-4.4,1.35,-0.3,'puzzle');
 kea(setB,5.6,-5.6,0.95,-0.5,'probe');
 for(let i=0;i<8;i++)sph(0.11,MM.berry,-4.6+rnd()*1.6,0.35+rnd()*0.6,-3.2,setB);
 for(let i=0;i<6;i++){cyl(0.03,0.04,0.8,MM.beech,-5.2+i*0.35,0.4,-3.4,setB,7);sph(0.12,MM.pink,-5.2+i*0.35,0.86,-3.4,setB)}
 board('ORANGE UNDERWINGS',-6.9,5.3,-4.2,0.18,0.95,setB,'FLASHED IN FLIGHT');
 board('PUZZLE SOLVER',6.9,5.3,-4.2,-0.18,0.92,setB,'PUSH PULL COOPERATE');
 board('CURIOSITY = SURVIVAL',0,8.0,-11.0,0,1.0,setB,'NOT NAUGHTY')}
// SET C x+80 sheep nuansa + bounty + protection
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{alpineFloor(setC);
 kea(setC,-2.8,-4.2,1.45,0.3,'walk');
 kea(setC,4.9,-5.4,1.0,-0.35,'probe');
 for(let i=0;i<7;i++){cyl(0.06,0.07,1.15,MM.wood,-6+i*2.0,0.58,-6.8,setC,8)}
 for(const fy of[0.55,0.95]){const rail=cyl(0.035,0.035,12.4,MM.wood2,0,fy,-6.8,setC,8);rail.rotation.z=Math.PI/2}
 for(const [sx,sz,ss] of [[3.2,-8.6,1],[5.6,-9.3,0.9],[-4.8,-9.0,0.95]]){
  const sh=new THREE.Group();sh.position.set(sx,0,sz);sh.scale.setScalar(ss);setC.add(sh);
  const bd=sph(0.62,MM.wool,0,0.78,0,sh);bd.scale.set(1.15,0.85,0.85);
  for(let i=0;i<9;i++){const puff=sph(0.26,MM.wool,(rnd()-0.5)*1.0,0.95+rnd()*0.3,(rnd()-0.5)*0.7,sh)}
  sph(0.24,MM.sheepFace,0.78,0.82,0,sh).scale.set(1.1,0.85,0.8);
  for(const [lx,lz] of [[-0.4,-0.3],[0.4,-0.3],[-0.4,0.3],[0.4,0.3]])cyl(0.06,0.07,0.6,MM.sheepFace,lx,0.3,lz,sh,8)}
 board('RARE + HISTORICAL',-6.9,5.3,-4.2,0.18,0.95,setC,'SHEEP FAT STORIES');
 board('150,000 KILLED',6.9,5.3,-4.2,-0.18,0.92,setC,'BOUNTY ERA ESTIMATE');
 board('PROTECTED 1986',0,8.0,-11.0,0,1.0,setC,'ABSOLUTE PROTECTION')}
// SET D x+120 hut lead + predator + no feed + map
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{alpineFloor(setD);
 kea(setD,3.1,-4.1,1.45,-0.1,'flash');
 kea(setD,-4.6,-5.2,0.95,0.3,'walk');
 const hut=new THREE.Group();hut.position.set(-3.4,0,-7.6);setD.add(hut);
 box(3.6,2.2,2.6,MM.wood2,0,1.1,0,hut);
 const roof=box(4.0,0.16,3.1,MM.lead,0,2.55,0,hut);roof.rotation.z=0.16;
 box(4.0,0.22,0.3,MM.lead,0,2.32,1.45,hut);
 for(let i=0;i<6;i++)sph(0.07,MM.lead,-1.6+i*0.65,2.18,1.62,hut);
 box(0.8,1.5,0.1,MM.wood,0.9,0.85,1.32,hut);box(0.8,0.8,0.08,MM.glass,-0.9,1.4,1.32,hut).castShadow=false;
 // stoat small distant
 const st=new THREE.Group();st.position.set(6.3,0,-6.4);st.rotation.y=-0.7;setD.add(st);
 const stb=sph(0.34,MM.stoat,0,0.32,0,st);stb.scale.set(1.6,0.62,0.62);
 sph(0.17,MM.stoat,0.58,0.42,0,st);sph(0.13,MM.cream,0.62,0.3,0,st);
 limbTube(st,[[-0.5,0.35,0],[-0.95,0.42,0.1],[-1.25,0.3,0.2]],0.06,MM.stoat);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#5e9440';g.beginPath();g.ellipse(330,470,150,250,0.5,0,7);g.fill();
  g.fillStyle='#7aa84e';g.beginPath();g.ellipse(430,190,105,150,0.55,0,7);g.fill();
  g.strokeStyle='#f2f6f8';g.lineCap='round';g.lineWidth=30;
  g.beginPath();g.moveTo(250,640);g.quadraticCurveTo(330,470,420,320);g.stroke();
  g.fillStyle='#e85a10';for(let i=0;i<10;i++){g.beginPath();g.arc(265+i*17,620-i*32,12,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='52px Anton, sans-serif';g.fillText('SOUTH ISLAND',w/2,716);
  g.font='38px Anton, sans-serif';g.fillText('AOTEAROA',430,120)});
 const map=mesh(new THREE.PlaneGeometry(3.6,4.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),6.6,3.9,-8.9,setD);map.castShadow=false;
 box(3.8,4.5,0.12,MM.wood,6.6,3.9,-9.08,setD);
 board('ENDANGERED',-6.9,5.6,-4.2,0.15,0.9,setD,'IUCN RED LIST');
 board('NEVER FEED KEA',7.0,5.6,-4.2,-0.15,0.9,setD,'KEEP THEM WILD');
 board('REMOVE THE LEAD',0,8.1,-11.0,0,1.0,setD,'SAVE THE KEA')}
// panel kea digenggam Hana
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.34);P.y=0.98;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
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
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().add(V(0,-0.28,0)),dirW(c,-1,-0.3,0.4))}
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
const CARDS=[["UNSCREWS CARS?!", 285, 76, "#ffe36b"], ["PARROT IN SNOW?!", 285, 76, "#ffffff"], ["BECAUSE: ALPINE PARROT", 285, 62, "#7ff2e2"], ["SOUTH ISLAND ONLY", 285, 76, "#ffe36b"], ["STRIPPING THE WIPER?", 285, 62, "#ffffff"], ["CURIOSITY, NOT CRIME", 285, 62, "#7ff2e2"], ["ORANGE UNDERWINGS!", 285, 62, "#ff9a5a"], ["JUST NAUGHTY?", 285, 76, "#ffffff"], ["EXPLORING = FOOD", 285, 76, "#7ff2e2"], ["OMNIVORE MENU", 285, 76, "#ffe36b"], ["SOLVES PUZZLES?!", 285, 76, "#ffffff"], ["PUSH PULL COOPERATE", 285, 62, "#7ff2e2"], ["MULTI-STEP PUZZLES", 285, 62, "#ffe36b"], ["STICK TOOL?!", 285, 76, "#ffffff"], ["CAPTIVE TOOLMAKERS", 285, 62, "#7ff2e2"], ["WILD: PROBE + DIG", 285, 76, "#ffe36b"], ["SHEEP STORIES?", 285, 76, "#ffffff"], ["RARE + HISTORICAL", 285, 76, "#ff9a7a"], ["SHEEP FAT, SOMETIMES", 285, 62, "#ffe36b"], ["A BOUNTY?!", 285, 76, "#ffffff"], ["150,000 KILLED", 285, 76, "#ff9a7a"], ["PROTECTED 1986", 285, 76, "#7ff2e2"], ["SAFE NOW?", 285, 76, "#ffffff"], ["IUCN: ENDANGERED", 285, 76, "#ff9a7a"], ["ONLY A FEW THOUSAND", 285, 62, "#ffe36b"], ["THREATENED BY WHAT?", 285, 62, "#ffffff"], ["STOATS + FERAL CATS", 285, 62, "#ff9a7a"], ["CHEWING LEAD?!", 285, 76, "#ffe36b"], ["LEAD POISONS KEA", 285, 76, "#ffffff"], ["REMOVE LEAD, SAVE KEA", 285, 62, "#7ff2e2"], ["BEGGING AT CARS", 285, 76, "#ffe36b"], ["FEEDING HELPS?", 285, 76, "#ffffff"], ["NEVER FEED KEA", 285, 76, "#7ff2e2"], ["KEEP THEM WILD", 285, 76, "#ffe36b"], ["NOT NAUGHTY!", 285, 76, "#ffffff"], ["SUBSCRIBE + SHARE!", 285, 62, "#ffe36b"]]
const OFFS=[0,0,0,0,0,0,0,0,0,40,40,40,40,40,40,40,80,80,80,80,80,80,120,120,120,120,120,120,120,120,120,120,120,120,0,0]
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
  if(li===30||li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(excursion)camSnap(t,li,V(off-mx*0.6,1.9,3.4),V(off-mx*0.9,1.7,2.6),V(off-mx*2.2,1.3,-3.6),V(off-mx*2.3,1.25,-3.8));
  else if(type==='hero')camHero(t,li,V(off-mx*0.1,0.95,5.4),V(off-mx*0.12,1.08,4.7),V(off+mx*0.1,1.95,-2),V(off+mx*0.12,2.05,-2.3));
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
const KEYWORDS=new Set(["parrot", "unscrews", "car", "snow", "because", "kea", "alpine", "endemic", "aotearoa", "south", "island", "treeline", "stripping", "windscreen", "wiper", "curiosity", "curved", "beak", "investigates", "olive-green", "orange-red", "underwings", "naughty", "exploring", "harsh", "roots", "leaves", "berries", "nectar", "insects", "carrion", "opportunistic", "omnivore", "puzzles", "push", "pull", "cooperate", "tools", "experiments", "multi-step", "stick", "captive", "wild", "probe", "sheep", "rare", "historical", "fat", "injuring", "bounty", "150,000", "killed", "protection", "1986", "endangered", "thousand", "estimates", "threatens", "introduced", "stoats", "feral", "cats", "lead", "flashing", "poison", "removing", "beg", "feeding", "never", "secure", "predators", "survive", "subscribe", "share", "curious"]);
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
