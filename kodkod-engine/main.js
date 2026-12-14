// Video 281 Kodkod — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9c9d6');
scene.fog=new THREE.Fog('#b9ccb2',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.72;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#14665a',jacket2:'#0d4a40',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#e07a1e'});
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
let seed=281;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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















































// ===== Video 281 sets ref ref-photos/: kodkod profil spot hitam rapat, telinga bulat,
// mata besar, ekor tebal pendek ber-ring, varian melanistik hitam, hutan Valdivian bambu/pakis =====
const texMoss=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e6e38';g.fillRect(0,0,w,h);
 for(let i=0;i<2800;i++){g.fillStyle=['#5f7f42','#3f5c2e','#6e8a4a','#7a9452','#5a4a30'][i%5];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*18,2+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},7,7);
const texSoil2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6e5638';g.fillRect(0,0,w,h);
 for(let i=0;i<1200;i++){g.fillStyle=['#7d6440','#5c4830','#8a7250','#4e6e38','#9a8460'][i%5];g.globalAlpha=0.75;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,7+rnd()*22,3+rnd()*8,rnd()*3,0,7);g.fill()}g.globalAlpha=1},6,6);
const texSpot=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a8885a';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.strokeStyle=['#8a6a42','#aa8a5a','#7d6038','#b89a68'][i%4];g.globalAlpha=0.55;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+7+rnd()*15,y+(rnd()-0.5)*6);g.stroke()}
 g.globalAlpha=0.92;g.fillStyle='#2a1c10';
 for(let i=0;i<560;i++){const x=rnd()*w,y=rnd()*h;g.beginPath();g.ellipse(x,y,6+rnd()*9,4+rnd()*6,rnd()*3,0,7);g.fill()}
 g.globalAlpha=1},3,2);
const texSpotDark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#26201c';g.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){g.strokeStyle=['#332a24','#1c1612','#3d322a'][i%3];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+7+rnd()*14,y+(rnd()-0.5)*6);g.stroke()}
 g.globalAlpha=0.5;g.fillStyle='#0e0a08';
 for(let i=0;i<300;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*7,3+rnd()*5,rnd()*3,0,7);g.fill()}
 g.globalAlpha=1},3,2);
const texBark2=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6b543a';g.fillRect(0,0,w,h);
 for(let i=0;i<800;i++){g.fillStyle=['#5c4830','#7d6444','#4e6e38','#8a7250'][i%4];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*16,18+rnd()*54,0,0,7);g.fill()}g.globalAlpha=1},2,4);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#eef2dc';g.fillRect(0,0,w,h);g.strokeStyle='#1c2a3a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#5f7f42';g.fillRect(0,470,w,90);
 for(let i=0;i<26;i++){g.strokeStyle='#3f5c2e';g.lineWidth=5;const x=18+i*19;
  g.beginPath();g.moveTo(x,540);g.quadraticCurveTo(x+8,492,x+20,468);g.stroke()}
 // thick ringed tail low behind
 g.lineCap='round';
 for(let i=0;i<7;i++){g.strokeStyle=i%2?'#2a1c10':'#9a7a4e';g.lineWidth=34;
  g.beginPath();g.moveTo(150-i*17,398+i*7);g.lineTo(132-i*17,404+i*7);g.stroke()}
 // compact spotted body profile
 g.fillStyle='#9a7a4e';g.strokeStyle='#2a1c10';g.lineWidth=6;
 g.beginPath();g.ellipse(272,356,142,82,-0.04,0,7);g.fill();g.stroke();
 g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(286,402,108,40,0,0,7);g.fill();
 g.fillStyle='#2a1c10';
 for(let i=0;i<90;i++){const x=150+((i*67)%250),y=292+((i*41)%112);
  g.beginPath();g.ellipse(x,y,7,5,(i%5)*0.6,0,7);g.fill()}
 // legs + paws
 g.strokeStyle='#9a7a4e';g.lineWidth=26;
 for(const lx of[196,238,352,392]){g.beginPath();g.moveTo(lx,414);g.lineTo(lx-2,478);g.stroke();
  g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(lx+4,484,20,10,0,0,7);g.fill();
  g.strokeStyle='#9a7a4e';g.lineWidth=26}
 // round head, round ears, big eye
 g.fillStyle='#a8885a';g.strokeStyle='#2a1c10';g.lineWidth=6;
 for(const ex of[398,452]){g.beginPath();g.arc(ex,272,30,0,7);g.fill();g.stroke();
  g.fillStyle='#3a2a1a';g.beginPath();g.arc(ex,272,17,0,7);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(ex,272,6,0,7);g.fill();g.fillStyle='#a8885a'}
 g.beginPath();g.arc(428,342,72,0,7);g.fill();g.stroke();
 g.fillStyle='#2a1c10';
 for(let i=0;i<26;i++){g.beginPath();g.ellipse(376+((i*53)%104),292+((i*37)%92),5,4,i,0,7);g.fill()}
 g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(470,378,34,24,0,0,7);g.fill();
 g.fillStyle='#8a4a3a';g.beginPath();g.ellipse(498,362,10,8,0,0,7);g.fill();
 g.fillStyle='#c89a3a';g.beginPath();g.arc(448,334,17,0,7);g.fill();
 g.fillStyle='#14100c';g.beginPath();g.arc(450,334,9,0,7);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(454,328,4,0,7);g.fill();
 g.strokeStyle='#ffffff';g.lineWidth=3;
 for(const dy of[-8,0,8]){g.beginPath();g.moveTo(492,374+dy);g.lineTo(512,368+dy*2);g.stroke()}
 g.textAlign='center';g.font='86px Anton, sans-serif';g.fillStyle='#14161a';g.fillText('KODKOD',w/2,h*0.905);
 g.font='44px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('SMALLEST CAT?!',w/2,h*0.968);});
const MM={fur:mat('#ffffff',0.98,0,texSpot),furD:mat('#ffffff',0.98,0,texSpotDark),furP:mat('#a8885a',0.98),
 dark:mat('#241812',0.95),white:mat('#ffffff',0.9),cream:mat('#e8dcc0',0.9),pale:mat('#cbb490',0.95),
 eye:mat('#0e0c0a',0.25),iris:mat('#c89a3a',0.3),nose:mat('#8a4a3a',0.4),
 moss:mat('#ffffff',1,0,texMoss),soil:mat('#ffffff',1,0,texSoil2),bark:mat('#ffffff',0.95,0,texBark2),barkD:mat('#4a3826',0.98),
 leaf:mat('#3f6e34',0.98),leaf2:mat('#527f3e',0.98),leaf3:mat('#6e9a4e',0.98),fern:mat('#4e8a42',0.98),
 bamboo:mat('#7aa84e',0.85),bambooD:mat('#5c8a3a',0.85),
 wood:mat('#7a5630',0.95),wood2:mat('#966e3c',0.95),rock:mat('#8a8f88',0.95),hill:mat('#4e6e42',0.98),hill2:mat('#5d7f4c',0.98),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#eef2f4',0.32,0.45),yellow:mat('#f2cf2c',0.6),red:mat('#d93a2b',0.6),orange:mat('#e07a1e',0.6),
 water:new THREE.MeshStandardMaterial({color:'#3a7ca8',transparent:true,opacity:0.82,roughness:0.12,metalness:0.1}),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,20,r,7),material,0,0,0,parent);return m}
function kodkod(parent,x,z,s=1,ry=0,mode='alert',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const black=mode==='black'||mode==='blackstalk';
 const FUR=black?MM.furD:MM.fur, PLAIN=black?mat('#2a221e',0.98):MM.furP;
 const stalk=(mode==='stalk'||mode==='blackstalk');
 const by=stalk?0.48:0.58;
 const body=sph(0.5,FUR,0,by,-0.05,g);body.scale.set(0.64,0.64,1.28);
 const chest=sph(0.42,FUR,0,by+0.02,0.42,g);chest.scale.set(0.60,0.62,0.9);
 const belly=sph(0.4,black?PLAIN:MM.cream,0,by-0.20,0.05,g);belly.scale.set(0.52,0.40,1.25);
 // thick short ringed tail, low curve, dark tip (ref: ~half body)
 limbTube(g,[[0,by+0.02,-0.62],[0.06,by-0.14,-1.02],[0.10,0.30,-1.34],[0.12,0.20,-1.56]],0.115,FUR);
 for(let i=0;i<5;i++){const tt=i/4;
  const ring=mesh(new THREE.TorusGeometry(0.118-tt*0.012,0.028,8,18),MM.dark,0.05+tt*0.07,by-0.10-tt*0.30,-0.92-tt*0.56,g);
  ring.rotation.x=1.15-tt*0.35}
 const tip=sph(0.105,MM.dark,0.12,0.19,-1.58,g);tip.scale.set(0.9,0.9,1.25);
 // legs short, paws flat on ground, toe separations
 for(const [lx,lz] of [[-0.23,0.46],[0.23,0.46],[-0.26,-0.52],[0.26,-0.52]]){
  limbTube(g,[[lx,by-0.08,lz],[lx*1.06,0.27,lz+0.02],[lx*1.06,0.08,lz+0.05]],0.105,FUR);
  const paw=sph(0.105,black?PLAIN:MM.cream,lx*1.06,0.05,lz+0.13,g);paw.scale.set(0.85,0.42,1.45);
  for(const dx of[-0.045,0.045]){const toe=box(0.014,0.02,0.09,MM.dark,lx*1.06+dx,0.045,lz+0.24,g);toe.castShadow=false}}
 // round head + muzzle + round ears (white spot on dark back) + big eyes
 const headG=new THREE.Group();headG.position.set(0,by+0.24,0.78);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(stalk)headG.rotation.x=0.30;
 const head=sph(0.32,FUR,0,0,0,headG);head.scale.set(0.88,0.86,0.92);
 for(const sd of[-1,1]){
  const cheek=sph(0.13,black?PLAIN:MM.cream,sd*0.10,-0.13,0.22,headG);cheek.scale.set(0.9,0.75,0.9);
  const ear=sph(0.125,PLAIN,sd*0.19,0.27,-0.06,headG);ear.scale.set(1,1,0.45);ear.rotation.z=sd*-0.15;
  const earBack=sph(0.10,MM.dark,sd*0.19,0.27,-0.13,headG);earBack.scale.set(1,1,0.3);
  const spot=sph(0.038,MM.white,sd*0.19,0.27,-0.17,headG);spot.scale.set(1,1,0.35);spot.castShadow=false;
  const inner=sph(0.07,black?PLAIN:MM.cream,sd*0.19,0.26,0.005,headG);inner.scale.set(0.85,0.9,0.3);
  sph(0.062,MM.iris,sd*0.135,0.045,0.255,headG);
  sph(0.036,MM.eye,sd*0.135,0.045,0.30,headG);
  const hi=sph(0.015,MM.white,sd*0.135-0.014,0.075,0.33,headG);hi.castShadow=false;
  for(let k=0;k<3;k++)limbTube(headG,[[sd*0.14,-0.10+k*0.035,0.30],[sd*0.42,-0.13+k*0.07,0.44]],0.006,MM.white)}
 const nose=sph(0.045,MM.nose,0,-0.075,0.335,headG);nose.scale.set(1.25,0.7,0.6);
 for(let i=0;i<4;i++){const st=box(0.03,0.012,0.13,MM.dark,-0.09+i*0.06,0.245,0.14,headG);st.rotation.x=-0.5;st.castShadow=false}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function bambooClump(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const a=i/9*6.28,bx=Math.cos(a)*0.42,bz=Math.sin(a)*0.42,hh=3.4+((i*37)%3)*0.7;
  const culm=cyl(0.045,0.06,hh,i%2?MM.bamboo:MM.bambooD,bx,hh/2,bz,g,8);
  culm.rotation.z=Math.cos(a)*0.10;culm.rotation.x=-Math.sin(a)*0.10;
  for(let k=0;k<4;k++){const lf=sph(0.20,[MM.leaf,MM.leaf2,MM.fern][(i+k)%3],bx+Math.cos(a+k)*0.34,hh-0.5-k*0.55,bz+Math.sin(a+k)*0.3,g);
   lf.scale.set(1.5,0.28,0.6);lf.rotation.y=a+k}}
 return g}
function beechTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 limbTube(g,[[0,0,0],[0.16,2.4,0.08],[0.4,4.6,0.14]],0.24,MM.bark);
 limbTube(g,[[0.28,3.4,0.1],[-1.0,4.8,0.5],[-2.0,5.5,0.8]],0.10,MM.bark);
 limbTube(g,[[0.36,4.0,0.13],[1.6,5.2,-0.3],[2.6,5.8,-0.6]],0.09,MM.bark);
 for(let i=0;i<12;i++){const a=i/12*6.28;
  const c=sph(0.78,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.7+0.4,6.0+((i*37)%3)*0.26,Math.sin(a)*1.15,g);
  c.scale.set(1.3,0.48,0.95);c.rotation.y=a}
 const top=sph(1.0,MM.leaf2,0.4,6.55,0,g);top.scale.set(1.4,0.5,1.1);
 return g}
function araucaria(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.16,0.30,5.6,MM.bark,0,2.8,0,g,12);
 for(let tier=0;tier<3;tier++){const ty=4.3+tier*0.85,tr=2.3-tier*0.55;
  for(let i=0;i<8;i++){const a=i/8*6.28+tier*0.4;
   limbTube(g,[[0,ty,0],[Math.cos(a)*tr*0.6,ty+0.32,Math.sin(a)*tr*0.6],[Math.cos(a)*tr,ty+0.55,Math.sin(a)*tr]],0.05,MM.barkD);
   const pad=sph(0.42,tier%2?MM.leaf:MM.leaf2,Math.cos(a)*tr,ty+0.62,Math.sin(a)*tr,g);pad.scale.set(1.25,0.32,1.0)}}
 const crown=sph(0.7,MM.leaf2,0,6.9,0,g);crown.scale.set(1.3,0.42,1.3);
 return g}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const a=i/9*6.28;
  const fr=sph(0.34,i%2?MM.fern:MM.leaf2,Math.cos(a)*0.38,0.30,Math.sin(a)*0.38,g);
  fr.scale.set(1.6,0.16,0.5);fr.rotation.y=-a;fr.rotation.z=Math.cos(a)*0.35}
 return g}
function shrub2(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<8;i++){const a=i/8*6.28;
  limbTube(g,[[0,0.04,0],[Math.cos(a)*0.4,0.44,Math.sin(a)*0.4],[Math.cos(a)*0.74,0.7,Math.sin(a)*0.74]],0.032,MM.barkD);
  const lf=sph(0.26,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*0.68,0.76,Math.sin(a)*0.68,g);lf.scale.set(1.2,0.55,0.85)}
 return g}
function logMoss(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const log=cyl(0.46,0.52,3.6,MM.bark,0,0.46,0,g,18);log.rotation.z=Math.PI/2;
 const mouth=cyl(0.33,0.33,0.12,MM.dark,1.82,0.46,0,g,20);mouth.rotation.z=Math.PI/2;
 const rim=mesh(new THREE.TorusGeometry(0.37,0.08,9,22),MM.wood,1.84,0.46,0,g);rim.rotation.y=Math.PI/2;
 for(let i=0;i<9;i++){const ms=sph(0.20,MM.leaf2,-1.6+i*0.4,0.88,0.16,g);ms.scale.set(1.25,0.32,0.9)}
 for(let i=0;i<6;i++)fern(g,-1.5+i*0.62,0.85,0.8);
 return g}
function forest(parent,kind='stream'){
 const ground=box(32,0.4,19,kind==='farm'?MM.moss:MM.soil,0,-0.22,-3.5,parent);ground.castShadow=false;
 const mossTop=box(32,0.08,19,MM.moss,0,-0.03,-3.5,parent);mossTop.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.034,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1600);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<260&&bi<1600;i++){const tx=-14+rnd()*28,tz=-10+rnd()*13;
   if(Math.abs(tx)<2.7&&tz>-1.7)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1600;b++){const hgt=0.34+rnd()*0.56;
    dummy.position.set(tx+(rnd()-0.5)*0.38,0,tz+(rnd()-0.5)*0.38);
    dummy.rotation.set((rnd()-0.5)*0.65,rnd()*3.14,(rnd()-0.5)*0.65);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#4e8a42','#3f6e34','#6e9a4e','#527f3e','#7aa84e'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<14;i++){const r=sph(0.16+rnd()*0.38,i%2?MM.rock:MM.soil,-12.5+rnd()*25,0.07,-2.8-rnd()*6.2,parent);r.scale.y=0.55}
 for(let i=0;i<8;i++)fern(parent,-11+i*3.1+(rnd()-0.5),-7.6-rnd()*2.2,0.9+rnd()*0.5);
 fern(parent,-5.6,-2.2,1.0);fern(parent,6.2,-2.6,1.1);fern(parent,-7.8,-4.6,1.2);fern(parent,8.4,-5.0,1.0);
 for(let i=0;i<6;i++)shrub2(parent,(i<3?-11+i*2.4:6.2+(i-3)*2.4)+(rnd()-0.5),-8.8-rnd()*1.8,0.8+rnd()*0.4);
 if(kind==='araucaria'){araucaria(parent,-9.8,-9.6,1.1);araucaria(parent,10.4,-10.0,1.25);beechTree(parent,-13.8,-6.2,0.95);beechTree(parent,13.8,-6.4,1.0);araucaria(parent,0,-13.5,1.4)}
 else{beechTree(parent,-9.6,-9.4,1.05);beechTree(parent,10.2,-9.8,1.2);beechTree(parent,-13.6,-6.0,0.9);beechTree(parent,13.8,-6.4,0.95);beechTree(parent,-6.6,-12.2,1.3);beechTree(parent,6.8,-12.4,1.35)}
 bambooClump(parent,-8.6,-5.4,1.0);bambooClump(parent,8.8,-5.8,1.1);bambooClump(parent,-12.2,-3.4,0.85);bambooClump(parent,12.4,-3.6,0.9);
 if(kind==='stream'||kind==='trap'){
  const stream=box(15,0.07,1.7,MM.water,0,0.045,-7.9,parent);stream.castShadow=false;
  for(let i=0;i<12;i++){const r=sph(0.22+rnd()*0.24,MM.rock,-7+i*1.3,0.10,-7.0-((i*37)%2)*1.7,parent);r.scale.y=0.55}}
 for(let i=0;i<5;i++){const px=-24+i*12,ph=6+((i*53)%3);
  const hill=sph(9.5,i%2?MM.hill:MM.hill2,px,-3.4,-30-i*1.4,parent);hill.castShadow=false;hill.scale.set(1.25,ph/11,0.62);
  for(let k=0;k<4;k++){const c=sph(0.85+rnd()*0.5,MM.leaf2,px-2.6+k*1.7,ph*0.34+rnd()*0.8,-23.8-i*1.4,parent);c.scale.y=0.55;c.castShadow=false}}
 for(let i=0;i<6;i++){const cl=new THREE.Group();cl.position.set(-21+i*8.4+(rnd()-0.5)*3,14.5+rnd()*3.5,-35-rnd()*8);parent.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.0+rnd()*0.9,MM.white,k*1.2-2.4,rnd()*0.7,rnd()*1.0,cl);s.scale.y=0.52;s.castShadow=false}}
 for(let i=0;i<10;i++){const lf=sph(0.06,MM.leaf3,-7+rnd()*14,2.4+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.6,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function chicken(parent,x,z,ry=0,colr=null){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 const body=sph(0.30,colr||MM.white,0,0.42,0,g);body.scale.set(0.85,0.9,1.2);
 const head=sph(0.16,colr||MM.white,0,0.78,0.30,g);
 const comb=sph(0.09,MM.red,0,0.94,0.30,g);comb.scale.set(0.45,1,1.1);
 const beak=mesh(new THREE.ConeGeometry(0.07,0.22,9),MM.orange,0,0.76,0.52,g);beak.rotation.x=Math.PI/2;
 for(const sd of[-1,1])sph(0.028,MM.eye,sd*0.11,0.82,0.40,g);
 for(let i=0;i<3;i++){const tail=mesh(new THREE.ConeGeometry(0.09,0.5,8),colr||MM.white,(i-1)*0.1,0.72,-0.38,g);tail.rotation.x=-0.8;tail.rotation.z=(i-1)*0.3}
 for(const sd of[-1,1]){cyl(0.02,0.02,0.3,MM.orange,sd*0.11,0.15,0.05,g,6);
  const foot=sph(0.07,MM.orange,sd*0.11,0.03,0.12,g);foot.scale.set(0.9,0.35,1.5)}
 return g}
function coop(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(3.4,1.7,1.9,MM.wood,0,1.15,-0.5,g);
 const roof=box(3.8,0.16,2.5,MM.red,0,2.18,-0.4,g);roof.rotation.x=0.22;
 box(0.9,1.1,0.1,MM.dark,-0.9,1.0,0.48,g);
 const ramp=box(0.8,0.09,1.7,MM.wood2,-0.9,0.42,1.25,g);ramp.rotation.x=-0.5;
 // secure wire run in front: frame + grid (protects chickens AND kodkod)
 for(const px of[-2.3,2.3])cyl(0.05,0.05,1.9,MM.steel,px,0.95,1.9,g,8);
 for(const py of[0.25,1.0,1.82]){const rail=cyl(0.025,0.025,4.7,MM.alu,0,py,1.9,g,7);rail.rotation.z=Math.PI/2}
 for(let i=0;i<17;i++){const wire=cyl(0.009,0.009,1.7,MM.steel,-2.3+i*0.2875,1.0,1.91,g,4);wire.castShadow=false}
 const skirt=box(4.7,0.28,0.05,MM.steel,0,0.15,2.15,g);skirt.rotation.x=0.5;
 chicken(g,0.8,1.15,0.5);chicken(g,1.7,0.75,-0.6,mat('#c89a68',0.95));chicken(g,-0.1,1.35,1.2);
 return g}
function cameraTrap(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 cyl(0.07,0.09,1.7,MM.barkD,0,0.85,0,g,10);
 box(0.55,0.75,0.34,mat('#3a4438',0.8),0,1.45,0.22,g);
 const lens=cyl(0.13,0.13,0.1,MM.glass,0,1.55,0.43,g,18);lens.rotation.x=Math.PI/2;
 const ring=mesh(new THREE.TorusGeometry(0.14,0.03,8,20),MM.dark,0,1.55,0.46,g);
 const dot=sph(0.045,MM.red,0.17,1.78,0.41,g);dot.castShadow=false;
 box(0.4,0.12,0.05,MM.yellow,0,1.12,0.41,g);
 return g}
function chileMap(parent,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const mapTex=canvasTex(640,640,(c,w,h)=>{c.fillStyle='#2a6e9e';c.fillRect(0,0,w,h);
  c.fillStyle='#c8a868';c.strokeStyle='#7a5c2e';c.lineWidth=6;
  c.beginPath();c.moveTo(250,60);c.quadraticCurveTo(430,80,470,210);c.quadraticCurveTo(500,360,430,520);
  c.quadraticCurveTo(390,600,330,585);c.quadraticCurveTo(290,430,275,260);c.quadraticCurveTo(262,140,250,60);c.fill();c.stroke();
  c.fillStyle='#e85a10';c.beginPath();c.ellipse(302,380,26,150,0.06,0,7);c.fill();
  c.fillStyle='#f2cf2c';c.beginPath();c.ellipse(345,395,20,120,0.05,0,7);c.fill();
  c.fillStyle='#ffffff';c.textAlign='center';c.font='50px Anton, sans-serif';c.fillText('CHILE + ARGENTINA',w/2,86);
  c.font='40px Anton, sans-serif';c.fillText('ONE SMALL FOREST HOME',w/2,592)});
 const map=mesh(new THREE.PlaneGeometry(3.3,3.3),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),0,0,0,g);map.castShadow=false;
 box(3.5,3.5,0.12,MM.wood,0,0,-0.18,g);
 return g}
// SET A x0 Valdivian stream+bamboo hook: kodkod diagonal alert
const setA=new THREE.Group();scene.add(setA);
{forest(setA,'stream');
 kodkod(setA,1.18,-3.05,1.30,-0.85,'alert',0);
 logMoss(setA,-4.5,-5.8,0.5,1.0);
 kodkod(setA,-4.9,-6.9,0.95,0.55,'stalk',0);
 kodkod(setA,6.1,-7.0,0.9,-0.9,'alert',0);
 bambooClump(setA,4.6,-4.2,0.85);
 board('SMALLER THAN A HOUSE CAT?!',-3.9,4.6,-5.4,0.18,0.88,setA,'KODKOD - LEOPARDUS GUIGNA');
 board('SMALLEST CAT IN THE AMERICAS',4.0,4.6,-5.4,-0.18,0.82,setA,'ABOUT TWO KILOS');
 board('VALDIVIAN RAINFOREST',0,8.4,-11.0,0,0.95,setA,'BAMBOO + SOUTHERN BEECH')}
// SET B x+40 araucaria ravine, melanistic kodkod + climber on log
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB,'araucaria');
 kodkod(setB,-1.6,-3.6,1.18,-0.9,'blackstalk',0);
 logMoss(setB,3.4,-5.2,-0.4,1.15);
 kodkod(setB,3.2,-5.1,0.95,0.6,'alert',0.92);
 kodkod(setB,-5.6,-7.2,0.9,0.5,'alert',0);
 for(let i=0;i<7;i++){const r=sph(0.4+rnd()*0.35,MM.rock,-3.5+i*1.15,0.22,-8.6, setB);r.scale.y=0.7}
 board('SOME ARE ALMOST BLACK',-3.9,4.6,-5.4,0.18,0.85,setB,'MELANISTIC SOUTH');
 board('CLIMBS, THEN HUNTS ON GROUND',4.0,4.6,-5.4,-0.18,0.78,setB,'RODENTS, BIRDS, LIZARDS');
 board('COOL, WET, NOT A DESERT',0,8.4,-11.0,0,0.9,setB,'TEMPERATE RAINFOREST')}
// SET C x+80 farm edge, secure coop
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC,'farm');
 coop(setC,2.6,-6.2,-0.12);
 kodkod(setC,-2.2,-3.4,1.1,0.85,'stalk',0);
 chicken(setC,-4.6,-4.4,0.8);chicken(setC,6.4,-3.8,-0.9,mat('#c89a68',0.95));
 kodkod(setC,-5.8,-7.0,0.9,-0.6,'alert',0);
 board('SECURE COOPS PROTECT BOTH',-3.9,4.6,-5.4,0.18,0.82,setC,'CHICKENS AND KODKOD');
 board('NEVER HANDLE OR FEED',4.0,4.6,-5.4,-0.18,0.88,setC,'ADMIRE FROM FAR');
 board('LOCAL PEOPLE ARE PARTNERS',0,8.5,-11.0,0,0.88,setC,'NOT VILLAINS')}
// SET D x+120 camera trap + map + status boards
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,'trap');
 cameraTrap(setD,-3.4,-4.6,0.35);
 chileMap(setD,6.2,3.4,-8.6,-0.15);
 kodkod(setD,0.9,-3.5,1.15,-0.85,'alert',0);
 kodkod(setD,-5.9,-7.1,0.9,0.55,'black',0);
 logMoss(setD,4.9,-4.9,-0.5,0.95);
 board('GLOBAL: LEAST CONCERN NOW',-3.9,4.6,-5.4,0.18,0.8,setD,'FORMERLY VULNERABLE');
 board('ARGENTINA: VULNERABLE',4.0,4.6,-5.4,-0.18,0.85,setD,'NORTHERN CHILE TOO');
 board('GUIÑA + WIÑEFE',0,8.5,-11.0,0,0.95,setD,'RESPECT THE NAMES')}

// panel kodkod digenggam Mia
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.04,0.04,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.06,0.06,1.2,MM.wood2,-0.58,0,0.14,panel,10);cyl(0.06,0.06,1.2,MM.wood2,0.58,0,0.14,panel,10);const ph=cyl(0.055,0.055,1.16,MM.wood2,0,-0.66,0.16,panel,10);ph.rotation.z=Math.PI/2}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.62);P.y=1.0;
 panel.scale.setScalar(0.46);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.27).addScaledVector(f,0.13).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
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
const CARDS=[["SMALLER THAN A HOUSE CAT?!", 285, 50, "#ffe36b"], ["SPOTTED KITTEN LYING?!", 285, 58, "#ffffff"], ["BECAUSE: ABOUT TWO KILOS!", 285, 56, "#7ff2e2"], ["SMALLEST IN THE AMERICAS!", 285, 56, "#ffe36b"], ["SMALLER THAN AN OCELOT?", 285, 58, "#ffffff"], ["37-56 CM OF CAT", 285, 72, "#ff9a5a"], ["PLUS A CHUNKY TAIL", 285, 66, "#ffe36b"], ["TINY BODY, CHUNKY TAIL", 285, 60, "#ffffff"], ["SPOTS, ROUND EARS, BIG EYES", 285, 52, "#7ff2e2"], ["VALDIVIAN RAINFOREST", 285, 62, "#ffe36b"], ["DESERT CAT?!", 285, 84, "#ffffff"], ["TWIST: COOL WET FOREST!", 285, 60, "#ff9a5a"], ["CLIMBS, THEN GROUND HUNTS", 285, 54, "#ffe36b"], ["PICK ONE?!", 285, 88, "#ffffff"], ["RODENTS, BIRDS, LIZARDS", 285, 60, "#7ff2e2"], ["CHUCAO + THRUSH + LAPWING", 285, 52, "#ffe36b"], ["NAMES BIGGER THAN THE CAT", 285, 54, "#ffffff"], ["STEALTH BEATS SIZE", 285, 68, "#7ff2e2"], ["OPEN GROUND = DARKNESS", 285, 60, "#ff9a5a"], ["TINY FOREST GHOST?", 285, 66, "#ffffff"], ["SOME ARE ALMOST BLACK", 285, 62, "#ffe36b"], ["MELANISTIC SOUTH", 285, 72, "#7ff2e2"], ["BLACK MINI LEOPARD?", 285, 64, "#ffffff"], ["NOT A LEOPARD. NEVER A PET.", 285, 52, "#ff9a7a"], ["GUIÑA + WIÑEFE", 285, 78, "#ffe36b"], ["RESPECT, NOT A COSTUME", 285, 60, "#ffffff"], ["PARTNERS, NOT VILLAINS", 285, 60, "#7ff2e2"], ["SECURE COOPS PROTECT BOTH", 285, 54, "#ffe36b"], ["BLAME THE COOP GAP", 285, 66, "#ffffff"], ["NEVER HANDLE OR FEED", 285, 62, "#ff9a7a"], ["GLOBAL: LEAST CONCERN NOW", 285, 54, "#7ff2e2"], ["TOTALLY SAFE NOW?", 285, 70, "#ffffff"], ["ARGENTINA: VULNERABLE", 285, 62, "#ffe36b"], ["LOCAL POPULATIONS AT RISK", 285, 54, "#ff9a7a"], ["TINY CAT, BIG NUANCE", 285, 64, "#ffffff"], ["KODKOD OF THE WET FOREST", 285, 54, "#ffe36b"]]
const OFFS=[0, 0, 40, 0, 80, 40, 0, 120, 40, 80, 0, 40, 120, 80, 40, 0, 80, 120, 40, 0, 80, 40, 120, 0, 80, 120, 40, 80, 0, 120, 80, 40, 0, 80, 0, 0]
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
 shot(li,t=>{hideAll();maya.root.scale.setScalar(li===0?0.94:0.8);const sp=SPEAKER[li];const u=prog(t,li),eu=eio(u);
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
  if(li===0){place(maya,-0.28,2.45,0.18);idle(maya,t);face(maya,'grin');finn.root.visible=false;magnifier.visible=false;stick.visible=false;pointAt(maya,V(1.18,0.9,-3.05));panel.visible=false;camHero(t,li,V(-0.10,1.0,6.5),V(-0.05,1.05,6.05),V(0.12,1.10,-2.6),V(0.16,1.12,-2.8))}
  else if(li===21){camCrane(t,li,V(off-2.2,5.2,7.2),V(off-1.2,4.2,5.2),V(off+0.9,1.2,-4.6),V(off+1.1,1.3,-4.9))}
  else if(li===15){place(maya,off-1.35,1.25,0.30);idle(maya,t);face(maya,'wide');pointAt(maya,V(off-1.5,0.9,-3.6));holdPanel(maya);place(finn,off+1.35,0.75,-0.30);idle(finn,t);face(finn,'wide');holdMagnifier(finn);camSnap(t,li,V(off-0.15,1.62,5.6),V(off-0.30,1.55,4.8),V(off-0.85,1.02,-3.3),V(off-0.90,1.05,-3.5))}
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
const KEYWORDS=new Set(["smaller", "house", "kodkod", "because", "kilos", "smallest", "americas", "ocelot", "centimetres", "tail", "chunky", "spots", "round", "guigna", "valdivian", "rainforest", "bamboo", "twist", "beech", "climbs", "rodents", "birds", "lizards", "chucao", "stealth", "ravines", "darkness", "ghost", "black", "melanistic", "leopard", "never", "pet", "güiña", "wiñefe", "mapudungun", "mapuche", "respectfully", "partners", "chickens", "secure", "coops", "handle", "globally", "least", "concern", "vulnerable", "argentina", "chile", "habitat", "persecution", "nuance", "subscribe", "share"]);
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
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.025;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.2+hp.ph))*0.008;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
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
