// Video 294 Black-Footed Cat — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#c98d5a');
scene.fog=new THREE.Fog('#d8b088',45,150);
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
let seed=294;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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



































// ===== Video 294 sets ref ref-photos/: black-footed cat profil, tawny spot hitam tegas,
// bar kaki hitam, sol hitam, ekor pendek ujung hitam, mata besar, telinga membulat tanpa tuft =====
const texGrassW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a88a4e';g.fillRect(0,0,w,h);
 for(let i=0;i<5200;i++){g.strokeStyle=['#c2a45e','#8a6e3a','#d8bc78','#77592e','#e2cc8e'][i%5];g.globalAlpha=0.65;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*20);g.stroke()}g.globalAlpha=1},7,7);
const texFur=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c09a62';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){g.strokeStyle=['#cfa96e','#b08850','#deb87e','#9a7440','#e8c88e'][i%5];g.globalAlpha=0.5;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+6+rnd()*14,y+(rnd()-0.5)*6);g.stroke()}g.globalAlpha=1},4,4);
const texBarkW=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a3420';g.fillRect(0,0,w,h);
 for(let i=0;i<800;i++){g.fillStyle=['#382612','#5a4228','#6a5232','#2a1a0c','#7a6a3a'][i%5];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*24,3+rnd()*11,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const texLitter=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9a7a4a';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#b08c54','#86663c','#c09c60','#caa96c','#77592e'][i%5];g.globalAlpha=0.7;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*20,4+rnd()*9,rnd()*3,0,7);g.fill()}g.globalAlpha=1},6,6);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f6ecd8';g.fillRect(0,0,w,h);g.strokeStyle='#2a1a0c';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // black-footed cat profile facing right: tawny, bold black spots, leg bars, black soles, short tail black tip
 g.fillStyle='#c09a62';g.strokeStyle='#3a2410';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.42,330,150,86,0,0,7);g.fill();g.stroke();
 g.fillStyle='#deb87e';g.beginPath();g.ellipse(w*0.44,362,114,48,0,0,7);g.fill();
 g.fillStyle='#fff6e8';g.beginPath();g.ellipse(w*0.5,390,82,28,0,0,7);g.fill();
 g.fillStyle='#1e140a';
 for(let i=0;i<30;i++){const x=w*0.17+(i%7)*46,y=282+((i/7)|0)*42;g.beginPath();g.ellipse(x,y,15,11,0.4,0,7);g.fill()}
 g.fillStyle='#c09a62';g.beginPath();g.arc(w*0.73,258,68,0,7);g.fill();g.stroke();
 // rounded ears, NO tufts, dark backs
 for(const dx of[-34,26]){g.beginPath();g.arc(w*0.73+dx,198,26,Math.PI,0);g.fill();g.stroke();
  g.fillStyle='#4a3018';g.beginPath();g.arc(w*0.73+dx,202,17,Math.PI,0);g.fill();g.fillStyle='#c09a62'}
 g.fillStyle='#e8a83a';g.beginPath();g.arc(w*0.78,250,17,0,7);g.fill();
 g.fillStyle='#1a120c';g.beginPath();g.ellipse(w*0.78,250,6,14,0,0,7);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(w*0.765,242,5,0,7);g.fill();
 g.fillStyle='#c86a7a';g.beginPath();g.moveTo(w*0.845,272);g.lineTo(w*0.878,284);g.lineTo(w*0.835,288);g.closePath();g.fill();
 g.strokeStyle='#2a1a0c';g.lineWidth=5;
 for(let i=0;i<3;i++){g.beginPath();g.moveTo(w*0.8,282+i*9);g.lineTo(w*0.94,276+i*13);g.stroke()}
 // short tail, black rings + black tip
 g.strokeStyle='#c09a62';g.lineWidth=34;g.lineCap='round';
 g.beginPath();g.moveTo(w*0.15,300);g.quadraticCurveTo(w*0.05,292,w*0.05,244);g.stroke();
 g.strokeStyle='#1e140a';g.lineWidth=32;
 g.beginPath();g.moveTo(w*0.052,268);g.lineTo(w*0.05,250);g.stroke();
 g.beginPath();g.moveTo(w*0.05,238);g.lineTo(w*0.05,218);g.stroke();
 // short legs, black bars, BLACK SOLES
 for(const dx of[-100,-60,62,100]){
  g.strokeStyle='#b08850';g.lineWidth=30;g.beginPath();g.moveTo(w*0.42+dx,388);g.lineTo(w*0.42+dx,498);g.stroke();
  g.strokeStyle='#1e140a';g.lineWidth=13;
  for(const yy of[428,462]){g.beginPath();g.moveTo(w*0.42+dx-14,yy);g.lineTo(w*0.42+dx+14,yy);g.stroke()}
  g.fillStyle='#14100c';g.beginPath();g.ellipse(w*0.42+dx+12,514,36,17,0,0,7);g.fill()}
 g.textAlign='center';g.font='50px Anton, sans-serif';g.fillStyle='#3a2410';g.fillText('BLACK-FOOTED CAT',w/2,h*0.90);
 g.font='48px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('MIERSHOOPTIER',w/2,h*0.97);});
const MM={fur:mat('#ffffff',0.95,0,texFur),gold:mat('#c09a62',0.95),goldD:mat('#9a7440',0.95),
 goldL:mat('#deb87e',0.95),cinnamon:mat('#b07a42',0.95),grey:mat('#a89880',0.95),greyD:mat('#7a6a52',0.95),
 black:mat('#14100c',0.95),spotted:mat('#cfa96e',0.95),rosette:mat('#8a6232',0.95),
 cream:mat('#fff6e8',0.9),white:mat('#ffffff',0.85),dark:mat('#1e140a',0.8),eye:mat('#e8a83a',0.25),
 pupil:mat('#1a120c',0.25),nose:mat('#c86a7a',0.5),claw:mat('#3a2a24',0.5),
 grass:mat('#ffffff',1,0,texGrassW),litter:mat('#ffffff',1,0,texLitter),bark:mat('#ffffff',0.95,0,texBarkW),barkD:mat('#382612',0.95),
 leaf:mat('#5a6e2e',0.98),leaf2:mat('#6e8438',0.98),leaf3:mat('#8a9c4a',0.98),dry:mat('#d8bc78',0.98),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),soil:mat('#b08c54',0.98),soilD:mat('#86663c',0.98),
 rock:mat('#9a8a76',0.95),rockD:mat('#776650',0.95),hill:mat('#8a6a44',0.98),hill2:mat('#9c7c50',0.98),
 steel:mat('#8a9298',0.3,0.85),alu:mat('#eef2f4',0.32,0.45),asphalt:mat('#3c4044',0.95),
 yellow:mat('#f2cf2c',0.6),red:mat('#c83a2a',0.6),water:mat('#2a6e9e',0.25),water2:mat('#3a8ab8',0.25),
 snow:mat('#f4e8d0',0.9),
 glass:new THREE.MeshStandardMaterial({color:'#ffe0b8',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
const COATS={tawny:[MM.fur,MM.goldD,MM.goldL],cinnamon:[MM.cinnamon,MM.goldD,MM.goldL],
 pale:[MM.grey,MM.greyD,MM.cream],buff:[MM.spotted,MM.goldD,MM.cream]};
function bfcat(parent,x,z,s=1,ry=0,coat='tawny',pose='stand',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const [bodyM,darkM,lightM]=COATS[coat]||COATS.tawny;
 const sit=(pose==='sit'), bodyY=sit?0.52:0.68;
 const body=sph(0.52,bodyM,0,bodyY,0,g);body.scale.set(0.72,0.78,1.4);body.rotation.x=sit?-0.5:0.03;
 const chest=sph(0.4,lightM,0,bodyY-0.08,0.38,g);chest.scale.set(0.66,0.92,0.74);
 const belly=sph(0.42,MM.cream,0,bodyY-0.3,-0.05,g);belly.scale.set(0.6,0.5,1.1);
 const rump=sph(0.46,bodyM,0,bodyY+0.05,-0.46,g);rump.scale.set(0.76,0.86,0.85);
 // BOLD black spots on flanks, merging toward legs
 for(const sd of[-1,1])for(let i=0;i<22;i++){
  const zz=-0.56+(i%6)*0.22, yy=bodyY-0.2+((i/6)|0)*0.24;
  const sp=sph(0.065,MM.dark,sd*0.37,yy,zz,g);sp.scale.set(0.3,1,1.35)}
 // short tail with black rings + black tip
 limbTube(g,[[0,bodyY+0.12,-0.72],[0.03,bodyY+0.2,-0.92],[0.03,bodyY+0.34,-0.96]],0.1,bodyM);
 limbTube(g,[[0.03,bodyY+0.26,-0.95],[0.03,bodyY+0.36,-0.96]],0.095,MM.black);
 limbTube(g,[[0.03,bodyY+0.42,-0.96],[0.03,bodyY+0.54,-0.94]],0.09,MM.black);
 limbTube(g,[[0,bodyY+0.18,0.46],[0,bodyY+0.38,0.66]],0.22,bodyM);
 const headG=new THREE.Group();headG.position.set(0,bodyY+0.46,0.72);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 const head=sph(0.34,bodyM,0,0,0,headG);head.scale.set(0.9,0.88,1.0);
 const muzzle=sph(0.18,lightM,0,-0.09,0.22,headG);muzzle.scale.set(0.8,0.66,0.9);
 const chin=sph(0.11,MM.cream,0,-0.2,0.2,headG);chin.scale.set(0.8,0.6,0.9);
 const nose=mesh(new THREE.ConeGeometry(0.05,0.08,8),MM.nose,0,-0.03,0.39,headG);nose.rotation.x=Math.PI/2+0.5;
 // dark tear lines from eyes
 for(const sd of[-1,1]){
  limbTube(headG,[[sd*0.13,-0.02,0.3],[sd*0.16,-0.18,0.3]],0.014,MM.dark);
  // rounded ear, dark back, NO tuft
  const ear=sph(0.14,bodyM,sd*0.17,0.3,-0.05,headG);ear.scale.set(0.85,1.0,0.45);ear.rotation.z=sd*-0.18;
  const earBack=sph(0.12,MM.dark,sd*0.17,0.3,-0.11,headG);earBack.scale.set(0.78,0.95,0.32);earBack.rotation.z=sd*-0.18;
  const earIn=sph(0.075,MM.cream,sd*0.17,0.28,0.01,headG);earIn.scale.set(0.6,0.9,0.3);
  // BIG amber eyes (nocturnal hunter)
  sph(0.07,MM.eye,sd*0.14,0.06,0.23,headG);
  const pup=sph(0.034,MM.pupil,sd*0.15,0.06,0.29,headG);pup.scale.set(0.55,1.25,0.5);
  const hi=sph(0.018,MM.white,sd*0.13,0.11,0.3,headG);hi.castShadow=false;
  for(let wi=0;wi<3;wi++)limbTube(headG,[[sd*0.09,-0.09+wi*0.04,0.32],[sd*0.44,-0.11+wi*0.07,0.42]],0.006,MM.white)}
 // short legs, BLACK BARS, BLACK SOLES/paws
 for(const sd of[-1,1])for(const front of[1,-1]){
  const stride=(pose==='walk'?sd*front*0.26:0);
  const hipX=sd*0.24, hipZ=front*0.46, hipY=bodyY-0.3;
  const thigh=sph(0.2,bodyM,hipX,hipY-0.02,hipZ+stride*0.3,g);thigh.scale.set(0.64,1.15,0.95);
  if(sit&&front<0){limbTube(g,[[hipX,hipY,hipZ],[hipX*1.25,0.22,hipZ-0.16],[hipX*1.2,0.06,hipZ+0.3]],0.085,bodyM)}
  else limbTube(g,[[hipX,hipY-0.08,hipZ+stride*0.4],[hipX,(hipY+0.08)/2,hipZ+stride*0.8],[hipX,0.09,hipZ+stride]],0.095,bodyM);
  // black leg bars
  for(const by of[0.3,0.18]){const bar=mesh(new THREE.TorusGeometry(0.1,0.032,6,14),MM.black,hipX,by,hipZ+stride*(by>0.2?0.65:0.9),g);bar.rotation.x=Math.PI/2}
  const pawZ=(sit&&front<0)?hipZ+0.38:hipZ+stride+0.05;
  const paw=sph(0.14,MM.black,hipX*(sit&&front<0?1.2:1),0.07,pawZ,g);paw.scale.set(0.95,0.55,1.35);
  for(let toeI=-1;toeI<=1;toeI++){const cl=mesh(new THREE.ConeGeometry(0.02,0.08,6),MM.claw,hipX+toeI*0.07,0.045,pawZ+0.2,g);cl.rotation.x=Math.PI/2+0.4}}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function acacia(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.13,0.3,2.8,MM.bark,0,1.4,0,g,9);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,2.7,0],[Math.cos(a)*1.1,3.5,Math.sin(a)*0.85],[Math.cos(a)*2.1,4.0,Math.sin(a)*1.5]],0.06,MM.barkD)}
 for(let i=0;i<9;i++){const a=i/9*6.28;
  const c=sph(0.8,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.55,4.25+((i*37)%3)*0.14,Math.sin(a)*1.15,g);
  c.scale.set(1.25,0.34,1.0)}
 const top=sph(1.15,MM.leaf2,0,4.55,0,g);top.scale.set(1.5,0.36,1.1);
 return g}
function thornShrub(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<7;i++){const a=i/7*6.28;
  limbTube(g,[[0,0.05,0],[Math.cos(a)*0.4,0.5,Math.sin(a)*0.4],[Math.cos(a)*0.65,0.85,Math.sin(a)*0.65]],0.03,MM.barkD);
  const lf=sph(0.26,[MM.leaf,MM.leaf2,MM.dry][i%3],Math.cos(a)*0.6,0.9,Math.sin(a)*0.6,g);
  lf.scale.set(1.1,0.55,0.9)}
 return g}
function termiteMound(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const main=mesh(new THREE.ConeGeometry(0.85,2.1,9),MM.soilD,0,1.0,0,g);main.scale.z=0.8;
 const side=mesh(new THREE.ConeGeometry(0.5,1.3,8),MM.soil,0.62,0.62,0.2,g);side.scale.z=0.8;
 const side2=mesh(new THREE.ConeGeometry(0.38,0.95,8),MM.soilD,-0.58,0.45,-0.1,g);
 const hole=sph(0.2,MM.dark,0,0.32,0.62,g);hole.scale.set(1,1.25,0.4);
 return g}
function burrow(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const mound=sph(0.85,MM.soil,0,0.05,0,g);mound.scale.set(1.3,0.42,1.0);
 const hole=sph(0.3,MM.dark,0,0.22,0.62,g);hole.scale.set(1.15,0.85,0.45);
 for(let i=0;i<6;i++){const peb=sph(0.09+rnd()*0.08,MM.rock,-0.8+rnd()*1.6,0.06,0.7+rnd()*0.4,g);peb.scale.y=0.6}
 return g}
function kalahari(parent,kind='grass'){
 const ground=box(30,0.4,18,kind==='pan'?MM.litter:MM.grass,0,-0.22,-3.5,parent);ground.castShadow=false;
 const path=box(2.2,0.06,15,MM.soil,1.4,0.01,-3.5,parent);path.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.034,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1700);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<260&&bi<1700;i++){const tx=-13.5+rnd()*27,tz=-9.5+rnd()*12.5;
   if(Math.abs(tx)<2.6&&tz>-1.6)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1700;b++){const hgt=0.4+rnd()*0.6;
    dummy.position.set(tx+(rnd()-0.5)*0.36,0,tz+(rnd()-0.5)*0.36);
    dummy.rotation.set((rnd()-0.5)*0.6,rnd()*3.14,(rnd()-0.5)*0.6);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#c2a45e','#8a6e3a','#d8bc78','#77592e','#e2cc8e'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<16;i++){const r=sph(0.18+rnd()*0.42,i%2?MM.rock:MM.rockD,-12+rnd()*24,0.08,-2.6-rnd()*6,parent);r.scale.y=0.55}
 for(let i=0;i<10;i++)thornShrub(parent,(i<5?-11+i*2.0:4.0+(i-5)*2.0)+(rnd()-0.5),-8.2-rnd()*2.2,0.7+rnd()*0.4);
 thornShrub(parent,-5.6,-2.2,0.9);thornShrub(parent,6.2,-2.6,1.0);
 acacia(parent,-9.4,-9.2,1.15);acacia(parent,10.0,-9.6,1.3);acacia(parent,-13.2,-6.2,0.95);acacia(parent,13.6,-6.6,1.0);
 acacia(parent,-6.8,-11.5,1.4);acacia(parent,6.4,-11.8,1.35);
 // distant red dunes / kopjes
 for(let i=0;i<5;i++){const px=-22+i*11,ph=5.5+((i*53)%3);
  const dune=sph(7.5,i%2?MM.hill:MM.hill2,px,-1.8,-24-i*1.3,parent);dune.castShadow=false;dune.scale.set(1.25,ph/7.5,0.55);
  for(let k=0;k<4;k++){const c=sph(0.7+rnd()*0.5,MM.leaf2,px-2.4+k*1.6,ph*0.32+rnd()*0.7,-22.6-i*1.3,parent);c.scale.y=0.5;c.castShadow=false}}
 // low dusk sun + warm clouds
 const sun=sph(1.7,MM.glow,-13,6.5,-32,parent);sun.castShadow=false;
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-20+i*8+(rnd()-0.5)*3,13.5+rnd()*3.5,-34-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s2=sph(1.0+rnd()*0.9,MM.cream,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s2.scale.y=0.5;s2.castShadow=false}}
 if(kind==='kopje'){for(let i=0;i<7;i++){const rk=sph(0.8+rnd()*0.9,i%2?MM.rock:MM.rockD,-7+i*2.2,0.5+rnd()*0.9,-9.6-rnd()*1.4,parent);
   rk.scale.set(1.2,0.85,0.9)}
  termiteMound(parent,-4.6,-5.2,0.9);burrow(parent,4.8,-4.6,-0.4)}
 if(kind==='pan'){const pan=box(26,0.1,5.2,MM.snow,0,0.0,-8.8,parent);pan.castShadow=false;
  for(let i=0;i<14;i++){const cr=box(0.9,0.03,0.09,MM.soilD,-12+i*1.85,0.07,-7.2-((i*37)%3)*0.9,parent);cr.rotation.y=rnd()*3;cr.castShadow=false}
  burrow(parent,-3.4,-4.2,0.5);burrow(parent,3.8,-5.0,-0.5);termiteMound(parent,6.4,-6.4,1.05)}
 if(kind==='grass'){termiteMound(parent,-4.4,-4.8,1.15);termiteMound(parent,5.6,-6.2,0.85);burrow(parent,3.4,-3.6,-0.3)}
 // drifting dust + fireflies (dusk)
 for(let i=0;i<10;i++){const lf=sph(0.045,MM.dry,-7+rnd()*14,2.4+rnd()*3,-4.5+rnd()*4,parent);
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
function rangerHut(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.0,1.9,2.2,MM.cream,0,0.95,0,g);
 box(3.2,0.18,2.4,MM.wood2,0,1.95,0,g);
 const roof=mesh(new THREE.ConeGeometry(2.5,1.2,4),MM.barkD,0,2.65,0,g);roof.rotation.y=Math.PI/4;roof.scale.set(1.2,1,0.95);
 box(0.7,1.2,0.1,MM.barkD,-0.7,0.65,1.12,g);
 box(0.6,0.6,0.08,MM.glow,0.7,1.25,1.12,g);
 for(let i=0;i<5;i++)cyl(0.05,0.05,0.9,MM.wood,-2.2+i*0.55,0.45,1.7,g,7);
 cyl(0.04,0.04,2.4,MM.wood2,-1.1,0.78,1.7,g,7).rotation.z=Math.PI/2;
 return g}
// SET A x0 Kalahari grassland termite mound dusk hook: cat profil utuh kanan
const setA=new THREE.Group();scene.add(setA);
{kalahari(setA,'grass');
 bfcat(setA,1.45,-3.55,1.12,-1.35,'tawny','stand',0);
 bfcat(setA,-5.2,-6.4,0.85,1.2,'cinnamon','walk',0);
 bfcat(setA,6.0,-6.8,0.8,-1.1,'buff','sit',0);
 cameraTrap(setA,-3.2,-4.4,0.5);cameraTrap(setA,4.6,-5.4,-0.6);
 board('DEADLIEST KITTEN?!',-6.9,5.4,-4.2,0.18,0.82,setA,'BLACK-FOOTED CAT');
 board('MIERSHOOPTIER',7.0,5.4,-4.2,-0.18,0.92,setA,'ANTHILL TIGER');
 board('60% HUNT SUCCESS',0,8.2,-11.0,0,0.95,setA,'HIGHEST OF ANY CAT')}
// SET B x+40 Namibian scrub kopje
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{kalahari(setB,'kopje');
 bfcat(setB,-2.0,-3.9,1.2,-1.05,'buff','stand',0);
 bfcat(setB,4.6,-5.6,0.9,1.2,'tawny','walk',0);
 bfcat(setB,-5.8,-6.6,0.8,-1.1,'cinnamon','stand',0);
 cameraTrap(setB,2.8,-4.6,-0.5);
 board('NAMIBIA SCRUB',-6.9,5.5,-4.2,0.18,0.9,setB,'DRY GRASSLAND HUNTER');
 board('BLACK SOLES',6.9,5.5,-4.2,-0.18,0.9,setB,'PURE BLACK PAWS');
 board('ONLY 1-2.5 KG',0,8.2,-11.0,0,0.88,setB,'AFRICAS SMALLEST CAT')}
// SET C x+80 Botswana pan + burrows
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{kalahari(setC,'pan');
 bfcat(setC,0.9,-3.6,1.18,-1.1,'tawny','stand',0);
 bfcat(setC,4.4,-5.2,0.88,1.15,'buff','walk',0);
 bfcat(setC,-4.0,-5.4,0.78,-0.9,'cinnamon','sit',0);
 cameraTrap(setC,-2.6,-3.4,0.6);
 board('BOTSWANA PAN',-6.9,5.5,-4.2,0.18,0.9,setC,'BURROWS + MOUNDS');
 board('10-14 A NIGHT',6.9,5.5,-4.2,-0.18,0.88,setC,'RODENTS + SMALL BIRDS');
 board('8-16 KM A NIGHT',0,8.4,-11.0,0,0.88,setC,'TINY LEGS, HUGE SHIFT')}
// SET D x+120 ranger station map southern Africa + Vulnerable
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{kalahari(setD,'grass');
 bfcat(setD,2.2,-4.4,1.05,-1.15,'tawny','stand',0);
 bfcat(setD,-4.9,-6.2,0.85,1.2,'buff','walk',0);
 rangerHut(setD,5.8,-6.4,-0.4);cameraTrap(setD,-2.4,-3.2,0.5);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2a6e9e';g.fillRect(0,0,w,h);
  g.fillStyle='#d8bc78';
  g.beginPath();g.moveTo(210,120);g.quadraticCurveTo(420,90,470,230);g.quadraticCurveTo(500,380,430,500);
  g.quadraticCurveTo(390,620,320,660);g.quadraticCurveTo(250,610,215,480);g.quadraticCurveTo(165,340,180,220);
  g.quadraticCurveTo(190,150,210,120);g.fill();
  g.fillStyle='#c83a10';g.beginPath();g.ellipse(320,500,105,88,0,0,7);g.fill();
  g.fillStyle='#ffffff';g.textAlign='center';g.font='50px Anton, sans-serif';g.fillText('SOUTHERN AFRICA',w/2,720);
  g.font='38px Anton, sans-serif';g.fillText('SA - BOTSWANA - NAMIBIA',w/2,66)});
 const map=mesh(new THREE.PlaneGeometry(3.1,3.7),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.6,3.7,-8.9,setD);map.castShadow=false;
 box(3.3,3.9,0.12,MM.wood,-6.6,3.7,-9.08,setD);
 board('VULNERABLE',6.9,5.7,-4.2,-0.15,0.85,setD,'FEWER THAN 10000 LEFT');
 board('RESPECT TRACKERS',-6.9,6.1,-4.2,0.15,0.88,setD,'LOCAL KNOWLEDGE LEADS');
 board('PROTECT GRASSLAND',0,8.4,-11.0,0,0.95,setD,'SLOW DOWN AT NIGHT')}

// panel kucing digenggam Thandi
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.55);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Right',P.clone().addScaledVector(sd,-0.08).addScaledVector(f,0.16).add(V(0,-0.3,0)),dirW(c,-1,-0.4,0.3))}
// kamera digenggam Ben (var magnifier)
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
const CARDS=[["DEADLIEST KITTEN?!", 294, 64, "#ffe36b"], ["SHOEBOX CAT?!", 294, 68, "#ffffff"], ["BECAUSE: 60% SUCCESS!", 294, 56, "#7ff2e2"], ["AFRICAS SMALLEST CAT!", 294, 54, "#ffe36b"], ["HOUSE CAT SIZE?", 294, 62, "#ffffff"], ["1-2.5 KG - 20 CM", 294, 62, "#ff9a5a"], ["SPOTS + BLACK BARS", 294, 58, "#ffe36b"], ["SHOW ME THE SOCKS!", 294, 56, "#ffffff"], ["PURE BLACK SOLES", 294, 62, "#7ff2e2"], ["MIERSHOOPTIER", 294, 66, "#ffe36b"], ["ANTHILL TIGER?!", 294, 64, "#ffffff"], ["BURROWS + MOUNDS", 294, 60, "#7ff2e2"], ["ONLY 3 COUNTRIES", 294, 60, "#ffe36b"], ["ONE TINY CAT?", 294, 64, "#ffffff"], ["KALAHARI NIGHTS", 294, 64, "#7ff2e2"], ["8-16 KM A NIGHT", 294, 62, "#ffe36b"], ["TINY LEGS?!", 294, 72, "#ffffff"], ["ALMOST NON-STOP", 294, 62, "#ff9a5a"], ["10-14 A NIGHT!", 294, 64, "#ffe36b"], ["LEOPARD COMPARISON?", 294, 56, "#ffffff"], ["ONE NIGHT. TWIST!", 294, 62, "#7ff2e2"], ["FAST METABOLISM", 294, 62, "#ffe36b"], ["ALWAYS HUNGRY?", 294, 64, "#ffffff"], ["MICE BIRDS INSECTS", 294, 56, "#7ff2e2"], ["LIONS MISS MORE", 294, 62, "#ffe36b"], ["LION EMBARRASSED", 294, 60, "#ffffff"], ["TIMING BEATS SIZE", 294, 60, "#7ff2e2"], ["UNDER 10000 LEFT", 294, 60, "#ff9a7a"], ["DISAPPEARING?!", 294, 64, "#ffffff"], ["IUCN: VULNERABLE", 294, 60, "#ff9a7a"], ["ROADS + FARMLAND", 294, 60, "#ffe36b"], ["NEEDS HELP", 294, 72, "#ffffff"], ["RESPECT TRACKERS", 294, 60, "#7ff2e2"], ["DARK QUIET NIGHTS", 294, 58, "#ffe36b"], ["TERRIFYING SCORECARD", 294, 54, "#ffffff"], ["ANTHILL TIGER", 294, 66, "#ffe36b"]]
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
  if(li===0){place(maya,-0.12,2.95,0.14);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.55,1.15,-3.55));panel.visible=false;camHero(t,li,V(0.05,1.0,7.2),V(0.1,1.08,6.5),V(0.35,1.35,-2.6),V(0.4,1.4,-2.8))}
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
const KEYWORDS=new Set(["deadliest", "shoebox", "sixty", "smallest", "kilograms", "spots", "socks", "soles", "miershooptier", "anthill", "burrows", "botswana", "namibia", "kalahari", "kilometres", "fourteen", "leopard", "twist", "metabolism", "hungry", "insects", "lions", "embarrassed", "timing", "thousand", "disappearing", "vulnerable", "roads", "farmland", "trackers", "grassland", "endures", "scorecard", "subscribe", "share"]);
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
