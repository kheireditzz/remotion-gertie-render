// Video 255 Secretary Bird — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fc4d4');
scene.fog=new THREE.Fog('#cdd6ae',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.56;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#8a7a3e',jacket2:'#5e5228',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#0e7a6e'],hat:'boonie',hatCol:'#c8a84e'});
const finn=SR.build({...base,jacket:'#2a65a8',jacket2:'#1c4a7e',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=255;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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


























// ===== Video 255 sets ref ref-photos/: badan abu pucat, sayap+paha hitam, kaki pink-abu sangat
// panjang, wajah oranye-merah, paruh melengkung pucat, jambul bulu hitam kipas, ekor panjang =====
const texSav=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b89a58';g.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){g.strokeStyle=['#cbb06a','#a8873f','#dcc07e','#8f7a3a','#c2a15c'][i%5];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*12,y-10-rnd()*18);g.stroke()}g.globalAlpha=1},7,7);
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#aeb6ba';g.fillRect(0,0,w,h);
 for(let rI=0;rI<12;rI++)for(let cI=0;cI<9;cI++){const x=cI*58+(rI%2)*29,y=rI*44;
  g.fillStyle=['#c3cbce','#9aa4a8','#d2d8da','#8b959a'][(rI+cI)%4];
  g.beginPath();g.ellipse(x,y,32,26,0,0,7);g.fill();
  g.strokeStyle='#9aa4a8';g.lineWidth=3;g.beginPath();g.ellipse(x,y,32,26,0,0.15,2.9);g.stroke()}},3,3);
const texBarkS=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#6a4e30';g.fillRect(0,0,w,h);
 for(let i=0;i<800;i++){g.fillStyle=['#573e24','#7d5f3a','#8a7a4c','#463218'][i%4];g.globalAlpha=0.5;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*24,3+rnd()*11,rnd()*3,0,7);g.fill()}g.globalAlpha=1},3,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f6ecd2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // crest fan black paddles
 g.strokeStyle='#17141a';g.lineCap='round';
 for(let i=0;i<9;i++){const a=Math.PI*(0.08+0.84*i/8),x=w*0.5+Math.cos(a)*150,y=210-Math.sin(a)*130;
  g.lineWidth=11;g.beginPath();g.moveTo(w*0.5+Math.cos(a)*58,218-Math.sin(a)*52);g.lineTo(x,y);g.stroke();
  g.fillStyle='#17141a';g.beginPath();g.ellipse(x,y,17,26,a+Math.PI/2,0,7);g.fill()}
 g.fillStyle='#eef1f1';g.strokeStyle='#2a1c10';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.5,238,82,92,0,0,7);g.fill();g.stroke();
 g.fillStyle='#e8641e';g.beginPath();g.ellipse(w*0.5,224,52,58,0,0,7);g.fill();
 g.fillStyle='#d8dde0';g.beginPath();g.moveTo(w*0.5-26,206);g.quadraticCurveTo(w*0.5,192,w*0.5+26,206);
 g.quadraticCurveTo(w*0.5+20,272,w*0.5,312);g.quadraticCurveTo(w*0.5-20,272,w*0.5-26,206);g.fill();g.stroke();
 for(const sd of[-1,1]){g.fillStyle='#2a1c10';g.beginPath();g.arc(w*0.5+sd*44,220,13,0,7);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(w*0.5+sd*44-4,215,4,0,7);g.fill()}
 g.fillStyle='#cfd4d6';g.beginPath();g.ellipse(w*0.5,408,104,66,0,0,7);g.fill();g.stroke();
 g.fillStyle='#17141a';g.beginPath();g.ellipse(w*0.5-88,424,44,30,0.5,0,7);g.fill();
 g.beginPath();g.ellipse(w*0.5+88,424,44,30,-0.5,0,7);g.fill();
 g.strokeStyle='#c99a8a';g.lineWidth=13;
 for(const sd of[-1,1]){g.beginPath();g.moveTo(w*0.5+sd*36,462);g.lineTo(w*0.5+sd*44,548);g.stroke()}
 g.textAlign='center';g.font='54px Anton, sans-serif';g.fillStyle='#7a4c10';g.fillText('SECRETARY BIRD',w/2,h*0.90);
 g.font='48px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('KICKS SNAKES?!',w/2,h*0.97);});
const texWing=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#211e24';g.fillRect(0,0,w,h);
 for(let rI=0;rI<10;rI++)for(let cI=0;cI<8;cI++){const x=cI*66+(rI%2)*33,y=rI*54;
  g.fillStyle=['#322b3a','#292330','#3a3244','#231e2a'][(rI*2+cI)%4];
  g.beginPath();g.ellipse(x,y,38,32,0,0,7);g.fill();
  g.strokeStyle='#5d5468';g.lineWidth=3;g.beginPath();g.ellipse(x,y,38,32,0,0.25,2.9);g.stroke();
  g.strokeStyle='#151218';g.lineWidth=3;g.beginPath();g.moveTo(x,y-30);g.lineTo(x,y+28);g.stroke()}},3,3);
const MM={feather:mat('#ffffff',0.95,0,texFeather),wing:mat('#ffffff',0.92,0,texWing),
 wingA:mat('#332c3a',0.92),wingB:mat('#28222e',0.92),wingC:mat('#403847',0.9),grey:mat('#a7b0b4',0.95),pale:mat('#eef1f1',0.9),
 black:mat('#17141a',0.85),blackSoft:mat('#26222a',0.95),face:mat('#e8641e',0.7),face2:mat('#f08a3a',0.7),
 beak:mat('#d8dde0',0.45),beakTip:mat('#4a5054',0.4),eye:mat('#1a120c',0.25),white:mat('#ffffff',0.85),
 legPink:mat('#c99a8a',0.7),legGrey:mat('#a89a92',0.75),claw:mat('#3a3430',0.5),
 sav:mat('#ffffff',1,0,texSav),bark:mat('#ffffff',0.95,0,texBarkS),barkD:mat('#573e24',0.95),
 leaf:mat('#6a7a34',0.98),leaf2:mat('#7f9040',0.98),leaf3:mat('#97a84e',0.98),dry:mat('#cbb06a',0.98),
 wood:mat('#7a5630',0.92),wood2:mat('#966e3c',0.92),soil:mat('#9a7a4a',0.98),soilD:mat('#7d5f36',0.98),
 rock:mat('#9a8f80',0.95),steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),teal:mat('#0e7a6e',0.6),olive:mat('#6a7a3a',0.85),
 snake:mat('#5e6428',0.8),snakeD:mat('#2e3316',0.8),snakeB:mat('#cbb98a',0.85),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:0.32,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,16,r,7),material,0,0,0,parent);return m}
function secBird(parent,x,z,s=1,ry=0,mode='stand',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const bodyY=mode==='nest'?0.95:1.62;
 const body=sph(0.52,MM.feather,0,bodyY,0,g);body.scale.set(0.68,0.74,1.38);body.rotation.x=0.18;
 const breast=sph(0.4,MM.pale,0,bodyY-0.14,0.34,g);breast.scale.set(0.54,0.82,0.66);
 // wings: grey coverts + black primaries
 for(const sd of[-1,1]){
  const spread=(mode==='kick'||mode==='fly'||(mode==='hookkick'&&sd===1));
  const wg=new THREE.Group();wg.position.set(sd*0.36,bodyY+0.24,0.12);g.add(wg);
  wg.rotation.z=spread?sd*-0.72:sd*0.08; if(spread)wg.rotation.y=sd*-0.2;
  const cov=sph(0.5,MM.wing,sd*0.17,-0.3,-0.38,wg);cov.scale.set(0.36,1.0,1.55);cov.rotation.x=0.35;
  // baris bulu scallop timbul di permukaan luar sayap: tepi terang bergantian, bukan massa gelap
  for(let rI=0;rI<3;rI++)for(let cI=0;cI<5;cI++){
   const sc=sph(0.13,[MM.wingA,MM.wingB,MM.wingC][(rI+cI)%3],sd*(0.3+rI*0.045),-0.02-rI*0.3,-0.08-cI*0.27+(rI%2)*0.12,wg);
   sc.scale.set(0.32,0.95,1.25);sc.rotation.x=0.35}
  for(let f=0;f<6;f++){const prim=box(0.19,0.045,1.3,f%2?MM.wingA:MM.wingB,sd*(0.24+f*0.1),-0.66-f*0.06,-0.84-f*0.07,wg);
   prim.rotation.x=0.45;prim.rotation.y=sd*f*0.1;
   const shaft=box(0.035,0.055,1.24,MM.wingC,sd*(0.24+f*0.1),-0.645-f*0.06,-0.84-f*0.07,wg);
   shaft.rotation.x=0.45;shaft.rotation.y=sd*f*0.1}}
 // long tail black with white streamers
 for(let i=-2;i<=2;i++){for(let bI=0;bI<4;bI++){
   const seg=box(0.13,0.04,0.42,[MM.grey,MM.black,MM.white,MM.black][bI],i*0.11,bodyY-0.1-bI*0.19,-0.78-bI*0.34,g);
   seg.rotation.x=0.5;seg.rotation.y=i*0.05}}
 // neck + head
 limbTube(g,[[0,bodyY+0.16,0.4],[0,bodyY+0.44,0.52],[0,bodyY+0.7,0.58]],0.155,MM.pale);
 const headG=new THREE.Group();headG.position.set(0,bodyY+0.84,0.62);headG.scale.setScalar(1.22);g.add(headG);
 TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(mode==='kick'||mode==='hookkick')headG.rotation.x=0.4;
 const head=sph(0.24,MM.pale,0,0.02,-0.04,headG);head.scale.set(0.68,0.8,1.45);
 const crown=sph(0.2,MM.grey,0,0.13,-0.12,headG);crown.scale.set(0.64,0.58,1.3);
 // kulit wajah oranye-merah telanjang memanjang dari mata ke paruh, pipih mengikuti tengkorak elang
 for(const sd of[-1,1]){
  const patch=sph(0.17,MM.face,sd*0.105,0.03,0.17,headG);patch.scale.set(0.34,0.68,1.35);patch.rotation.y=sd*0.18;patch.rotation.x=-0.12;
  const lore=sph(0.1,MM.face2,sd*0.085,0.1,0.3,headG);lore.scale.set(0.36,0.55,1.1);lore.rotation.x=-0.25;
  const browRidge=sph(0.09,MM.face,sd*0.12,0.16,0.16,headG);browRidge.scale.set(0.4,0.32,1.5);browRidge.rotation.x=-0.3}
 const forehead=sph(0.11,MM.face2,0,0.14,0.24,headG);forehead.scale.set(0.62,0.5,1.0);forehead.rotation.x=-0.35;
 // crest: black paddle feathers fanning behind head
 for(let i=0;i<11;i++){const a=Math.PI*(0.16+0.68*i/10);
  const cx=Math.cos(a)*0.42,cy=0.04+Math.sin(a)*0.44;
  limbTube(headG,[[Math.cos(a)*0.09,0.03+Math.sin(a)*0.09,-0.2],[cx*0.72,cy*0.72,-0.36],[cx,cy,-0.44]],0.02,MM.black);
  const pad=sph(0.065,MM.black,cx,cy,-0.44,headG);pad.scale.set(0.6,1.7,0.35);pad.rotation.z=a-Math.PI/2}
 const cere=sph(0.09,MM.face2,0,0.09,0.3,headG);cere.scale.set(0.85,0.7,0.9);
 const upper=mesh(new THREE.ConeGeometry(0.09,0.5,12),MM.beak,0,0.03,0.44,headG);
 upper.rotation.x=Math.PI/2+0.42;upper.scale.set(0.78,1,1.12);
 const hook=mesh(new THREE.ConeGeometry(0.058,0.34,10),MM.beakTip,0,-0.18,0.58,headG);hook.rotation.x=2.8;
 limbTube(headG,[[0,-0.1,0.26],[0,-0.16,0.44],[0,-0.2,0.52]],0.05,MM.beakTip);
 for(const sd of[-1,1]){
  sph(0.07,MM.face2,sd*0.145,0.08,0.2,headG);
  sph(0.048,MM.eye,sd*0.155,0.08,0.24,headG);
  const hi=sph(0.016,MM.white,sd*0.155-0.018,0.115,0.275,headG);hi.castShadow=false}
 // legs: black feathered thighs + very long pink-grey lower legs + short blunt toes
 for(const sd of[-1,1]){
  const kicking=((mode==='kick'||mode==='hookkick')&&sd===1), stride=(mode==='walk'?sd*0.34:0);
  const hipY=bodyY-0.34;
  if(kicking){
   const thigh=sph(0.19,MM.blackSoft,sd*0.2,hipY-0.18,0.3,g);thigh.scale.set(0.75,1.25,0.9);thigh.rotation.x=-0.7;
   limbTube(g,[[sd*0.2,hipY-0.34,0.48],[sd*0.22,0.72,0.78],[sd*0.22,0.34,1.02]],0.05,MM.legPink);
   for(let rI=0;rI<6;rI++){const k=rI/5,ring=mesh(new THREE.TorusGeometry(0.055,0.016,6,12),MM.legGrey,sd*0.215,0.92-k*0.52,0.62+k*0.36,g);ring.rotation.x=1.05}
   for(const [tx,tz,ta] of [[-0.09,0.16,0.4],[0.01,0.2,0],[0.1,0.15,-0.4]]){
    const toe=cyl(0.03,0.038,0.24,MM.legGrey,sd*0.22+tx,0.3,1.02+tz,g,8);
    toe.rotation.x=Math.PI/2.3;toe.rotation.y=ta;
    const cl=mesh(new THREE.ConeGeometry(0.03,0.13,7),MM.claw,sd*0.22+tx*1.7,0.24,1.02+tz*1.7,g);cl.rotation.x=2.2}
  }else{
   const footZ=stride+(mode==='nest'?0.05:0), footY=mode==='fly'?0.55:0.04;
   const thigh=sph(0.19,MM.blackSoft,sd*0.2,hipY-0.22,stride*0.4,g);thigh.scale.set(0.75,1.35,0.9);
   limbTube(g,[[sd*0.2,hipY-0.42,stride*0.5],[sd*0.21,(hipY+footY)/2,footZ*0.8],[sd*0.21,footY+0.05,footZ]],0.05,MM.legPink);
   for(let rI=0;rI<7;rI++){const k=rI/6,ring=mesh(new THREE.TorusGeometry(0.055,0.016,6,12),MM.legGrey,sd*0.21,hipY-0.5-k*(hipY-0.55-footY),stride*0.55+k*(footZ-stride*0.55),g);ring.rotation.x=Math.PI/2}
   for(const [tx,tz,ta] of [[-0.1,0.15,0.45],[0.01,0.19,0],[0.11,0.14,-0.45],[0,-0.13,3.14]]){
    const toe=cyl(0.03,0.038,0.26,MM.legGrey,sd*0.21+tx,footY+0.03,footZ+tz,g,8);
    toe.rotation.x=Math.PI/2;toe.rotation.y=ta;
    const cl=mesh(new THREE.ConeGeometry(0.03,0.13,7),MM.claw,sd*0.21+tx*1.8,footY+0.03,footZ+tz*1.7,g);
    cl.rotation.x=Math.PI/2+(tz>0?0.5:-0.5+Math.PI)}}}
 if(mode==='nest'){
  const chickBird=(cx,cz,cs,cry)=>{
   const ck=new THREE.Group();ck.position.set(cx,0,cz);ck.scale.setScalar(cs);ck.rotation.y=cry;g.add(ck);
   const cb=sph(0.34,MM.feather,0,0.52,0,ck);cb.scale.set(0.72,0.78,1.3);cb.rotation.x=0.15;
   const cbreast=sph(0.26,MM.pale,0,0.42,0.24,ck);cbreast.scale.set(0.58,0.85,0.7);
   for(const sd of[-1,1]){const cw=sph(0.3,MM.wing,sd*0.24,0.58,-0.14,ck);cw.scale.set(0.3,0.85,1.5);cw.rotation.x=0.3;
    for(let rI=0;rI<2;rI++)for(let cI=0;cI<3;cI++){
     const sc=sph(0.11,[MM.wingA,MM.wingC,MM.wingB][(rI+cI)%3],sd*0.31,0.72-rI*0.22,0.02-cI*0.2,ck);
     sc.scale.set(0.3,0.9,1.2);sc.rotation.x=0.3}}
   for(let bI=0;bI<3;bI++){const seg=box(0.16,0.035,0.34,[MM.grey,MM.black,MM.white][bI],0,0.5-bI*0.13,-0.5-bI*0.26,ck);seg.rotation.x=0.5}
   limbTube(ck,[[0,0.66,0.3],[0,0.88,0.4],[0,1.06,0.44]],0.1,MM.pale);
   const ch=new THREE.Group();ch.position.set(0,1.16,0.48);ck.add(ch);TARHEADS.push({g:ch,ph:rnd()*6.28});
   const chead=sph(0.17,MM.pale,0,0.01,-0.02,ch);chead.scale.set(0.68,0.8,1.4);
   const ccrown=sph(0.14,MM.grey,0,0.09,-0.08,ch);ccrown.scale.set(0.64,0.58,1.25);
   for(const sd of[-1,1]){
    const patch=sph(0.12,MM.face,sd*0.075,0.02,0.12,ch);patch.scale.set(0.34,0.78,1.3);patch.rotation.y=sd*0.18;
    sph(0.045,MM.face2,sd*0.105,0.06,0.15,ch);
    sph(0.034,MM.eye,sd*0.112,0.06,0.18,ch);
    const hi=sph(0.012,MM.white,sd*0.112-0.013,0.085,0.205,ch);hi.castShadow=false}
   for(let i=0;i<9;i++){const a=Math.PI*(0.06+0.88*i/8);
    const px=Math.cos(a)*0.3,py=0.03+Math.sin(a)*0.32;
    limbTube(ch,[[Math.cos(a)*0.06,0.02+Math.sin(a)*0.06,-0.12],[px*0.7,py*0.7,-0.22],[px,py,-0.27]],0.015,MM.black);
    const pad=sph(0.048,MM.black,px,py,-0.27,ch);pad.scale.set(0.6,1.7,0.35);pad.rotation.z=a-Math.PI/2}
   const cere=sph(0.06,MM.face2,0,0.06,0.22,ch);cere.scale.set(0.85,0.7,0.9);
   const cup=mesh(new THREE.ConeGeometry(0.065,0.34,10),MM.beak,0,0.01,0.32,ch);
   cup.rotation.x=Math.PI/2+0.42;cup.scale.set(0.78,1,1.1);
   const chook=mesh(new THREE.ConeGeometry(0.042,0.24,8),MM.beakTip,0,-0.13,0.42,ch);chook.rotation.x=2.8;
   for(const sd of[-1,1]){
    const thigh=sph(0.13,MM.blackSoft,sd*0.14,0.3,0.05,ck);thigh.scale.set(0.75,1.3,0.9);
    limbTube(ck,[[sd*0.14,0.2,0.06],[sd*0.15,0.02,0.1]],0.035,MM.legPink);
    for(const [tx,tz,ta] of [[-0.07,0.11,0.45],[0.01,0.14,0],[0.08,0.1,-0.45]]){
     const toe=cyl(0.022,0.028,0.19,MM.legGrey,sd*0.15+tx,0.015,0.1+tz,ck,7);
     toe.rotation.x=Math.PI/2;toe.rotation.y=ta;
     const cl=mesh(new THREE.ConeGeometry(0.022,0.1,6),MM.claw,sd*0.15+tx*1.8,0.015,0.1+tz*1.7,ck);
     cl.rotation.x=Math.PI/2+0.5}}
   return ck};
  chickBird(0.15,1.2,1.38,0.95);
  chickBird(1.4,0.5,1.12,0.3);}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function snake(parent,x,z,s=1,ry=0,rubber=false){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const mBody=rubber?MM.olive:MM.snake, mBand=rubber?MM.snakeD:MM.snakeD;
 for(let ring=0;ring<2;ring++){
  const tor=mesh(new THREE.TorusGeometry(0.52-ring*0.16,0.13,10,28),ring?mBand:mBody,0,0.13+ring*0.16,0,g);
  tor.rotation.x=Math.PI/2}
 limbTube(g,[[0.4,0.2,0.2],[0.62,0.5,0.34],[0.58,0.86,0.42]],0.1,mBody);
 const hd=sph(0.17,mBody,0.58,0.95,0.46,g);hd.scale.set(0.85,0.7,1.25);
 for(const sd of[-1,1]){sph(0.035,MM.eye,0.58+sd*0.09,1.02,0.58,g)}
 if(!rubber)for(const sd of[-1,1]){const tg=box(0.025,0.012,0.24,MM.red,0.58+sd*0.045,0.9,0.78,g);tg.rotation.y=sd*0.35}
 for(let i=0;i<7;i++){const a=i/7*6.28;const band=sph(0.14,mBand,Math.cos(a)*0.52,0.16,Math.sin(a)*0.52,g);band.scale.set(0.7,0.55,0.7)}
 return g}
function acacia(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.16,0.3,2.6,MM.bark,0,1.3,0,g,10);
 for(let i=0;i<5;i++){const a=i/5*6.28+0.4;
  limbTube(g,[[0,2.4,0],[Math.cos(a)*0.9,3.3,Math.sin(a)*0.7],[Math.cos(a)*1.9,3.9,Math.sin(a)*1.4]],0.07,MM.barkD)}
 for(let i=0;i<9;i++){const a=i/9*6.28;
  const c=sph(1.05,[MM.leaf,MM.leaf2,MM.leaf3][i%3],Math.cos(a)*1.55,4.15+((i*37)%3)*0.12,Math.sin(a)*1.15,g);
  c.scale.set(1.25,0.32,1.0)}
 const top=sph(1.5,MM.leaf2,0,4.35,0,g);top.scale.set(1.5,0.3,1.15);
 return g}
function savanna(parent,edge=false){
 const ground=box(30,0.4,18,MM.sav,0,-0.22,-3.5,parent);ground.castShadow=false;
 {const bladeGeo=new THREE.ConeGeometry(0.032,1,5);bladeGeo.translate(0,0.5,0);
  const blades=new THREE.InstancedMesh(bladeGeo,new THREE.MeshStandardMaterial({roughness:0.98}),1500);
  const dummy=new THREE.Object3D(),col=new THREE.Color();let bi=0;
  for(let i=0;i<230&&bi<1500;i++){const tx=-13.5+rnd()*27,tz=-9.5+rnd()*12.5;
   if(Math.abs(tx)<2.6&&tz>-1.6)continue;
   const nb=5+(rnd()*4|0);
   for(let b=0;b<nb&&bi<1500;b++){const hgt=0.42+rnd()*0.62;
    dummy.position.set(tx+(rnd()-0.5)*0.34,0,tz+(rnd()-0.5)*0.34);
    dummy.rotation.set((rnd()-0.5)*0.55,rnd()*3.14,(rnd()-0.5)*0.55);
    dummy.scale.set(1,hgt,0.42);dummy.updateMatrix();
    blades.setMatrixAt(bi,dummy.matrix);
    blades.setColorAt(bi,col.set(['#cbb06a','#a8873f','#dcc07e','#7f9040','#97a84e'][bi%5]));bi++}}
  blades.count=bi;blades.castShadow=true;blades.receiveShadow=true;parent.add(blades)}
 for(let i=0;i<16;i++){const r=sph(0.18+rnd()*0.4,i%2?MM.rock:MM.soil,-12+rnd()*24,0.08,-2.6-rnd()*6,parent);r.scale.y=0.55}
 for(let i=0;i<7;i++){const sh=sph(0.5+rnd()*0.5,i%2?MM.leaf:MM.leaf2,-11+i*3.7+(rnd()-0.5),0.4,-8.6-rnd()*2.2,parent);sh.scale.y=0.62}
 const mound=mesh(new THREE.ConeGeometry(0.85,1.7,12),MM.soilD,-6.4,0.85,-6.8,parent);mound.rotation.z=0.06;
 const mound2=mesh(new THREE.ConeGeometry(0.55,1.05,12),MM.soil,7.6,0.52,-7.4,parent);
 acacia(parent,-9.2,-9.4,1.15);acacia(parent,9.8,-10,1.3);acacia(parent,-13,-6.4,0.95);acacia(parent,13.4,-6.8,1.0);
 for(let i=0;i<4;i++){const hill=sph(6+i*1.6,MM.leaf,-16+i*10.5,-1.6,-17-i*1.5,parent);hill.scale.y=0.32;hill.castShadow=false}
 if(edge){
  for(let i=0;i<4;i++){const strip=box(5.6,0.1,1.7,i%2?MM.soilD:MM.soil,-8.4+i*5.6,0.03,-7.9,parent);strip.castShadow=false;
   for(let rI=0;rI<5;rI++)box(5.6,0.06,0.16,MM.soilD,-8.4+i*5.6,0.09,-8.5+rI*0.32,parent)}
  for(let i=0;i<9;i++){cyl(0.045,0.055,1.05,MM.wood,-9.6+i*2.4,0.52,-5.6,parent,8)}
  for(const wy of[0.92,0.58]){const wire=cyl(0.014,0.014,19.6,MM.black,0,wy,-5.6,parent,6);wire.rotation.z=Math.PI/2}}
 for(let i=0;i<10;i++){const lf=sph(0.06,MM.dry,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.3,0.3,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<8;i++){const b=sph(0.03+rnd()*0.035,MM.glow,-6+rnd()*12,0.7+rnd()*2.8,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
// SET A x0 savanna kick hook
const setA=new THREE.Group();scene.add(setA);let hookBird=null,hookSnake=null,hookFg=null;const setAHide=[];
{savanna(setA);
 setAHide.push(secBird(setA,-1.55,-4.7,1.22,1.18,'kick',0));
 setAHide.push(snake(setA,1.05,-2.75,1.3,0.9));
 // HOOK v3 tableau kedalaman: burung midground kanan diagonal, ular tepat di bawah kaki tendang
 hookBird=secBird(setA,1.68,-1.2,1.13,0.58,'hookkick',0);
 hookSnake=snake(setA,2.08,0.12,1.0,-1.25);
 hookFg=new THREE.Group();setA.add(hookFg);
 for(let i=0;i<26;i++){const gx=-2.4+rnd()*5.6,gz=3.6+rnd()*1.7;
  if(Math.abs(gx+0.14)<0.55)continue;
  const bl=mesh(new THREE.ConeGeometry(0.035,0.75+rnd()*0.6,5),i%3?MM.dry:MM.leaf3,gx,0.36,gz,hookFg);
  bl.rotation.set((rnd()-0.5)*0.5,rnd()*3,(rnd()-0.5)*0.5);bl.scale.z=0.45}
 const fgRock=sph(0.34,MM.rock,2.55,0.1,4.35,hookFg);fgRock.scale.y=0.55;
 setAHide.push(secBird(setA,-5.0,-6.2,1.0,1.25,'walk',0));
 setAHide.push(secBird(setA,5.6,-7.0,0.85,-1.15,'stand',0));
 setAHide.push(board('KICKS SNAKES?!',-6.9,5.4,-4.2,0.18,0.95,setA,'ON FOOT!'));
 setAHide.push(board('SECRETARY BIRD',7.0,5.4,-4.2,-0.18,0.95,setA,'SAVANNA RAPTOR'));
 setAHide.push(board('EXTREMELY LONG LEGS',0,8.2,-11.0,0,1.02,setA,'CREST FANNED'))}
// SET B x+40 force plate research
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{savanna(setB);
 const plate=box(2.6,0.16,2.0,MM.steel,1.15,0.08,-3.7,setB);
 box(2.3,0.06,1.7,MM.alu,1.15,0.19,-3.7,setB);
 for(const [px,pz] of [[0.05,-4.5],[2.25,-4.5],[0.05,-2.9],[2.25,-2.9]])cyl(0.07,0.07,0.1,MM.red,px,0.24,pz,setB,10);
 snake(setB,0.95,-4.0,1.05,0.9,true);
 secBird(setB,-1.35,-4.55,1.28,1.18,'kick',0);
 secBird(setB,-5.2,-6.6,0.95,1.2,'stand',0);
 const gaugeTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f6ecd2';g.fillRect(0,0,w,h);
  g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
  g.strokeStyle='#7a4c10';g.lineWidth=16;g.beginPath();g.arc(w/2,300,170,Math.PI,0);g.stroke();
  for(let i=0;i<=10;i++){const a=Math.PI+i/10*Math.PI;
   g.strokeStyle=i>7?'#c83a10':'#2a1c10';g.lineWidth=8;g.beginPath();
   g.moveTo(w/2+Math.cos(a)*138,300+Math.sin(a)*138);g.lineTo(w/2+Math.cos(a)*170,300+Math.sin(a)*170);g.stroke()}
  g.strokeStyle='#c83a10';g.lineWidth=14;g.beginPath();g.moveTo(w/2,300);g.lineTo(w/2+128,300-108);g.stroke();
  g.fillStyle='#2a1c10';g.beginPath();g.arc(w/2,300,22,0,7);g.fill();
  g.textAlign='center';g.font='84px Anton, sans-serif';g.fillStyle='#c83a10';g.fillText('195 N',w/2,120);
  g.font='58px Anton, sans-serif';g.fillStyle='#7a4c10';g.fillText('15 MILLISECONDS',w/2,452);});
 const gauge=mesh(new THREE.PlaneGeometry(2.7,2.7),new THREE.MeshStandardMaterial({map:gaugeTex,roughness:0.8,side:THREE.DoubleSide}),5.6,3.1,-7.6,setB);
 box(2.85,2.85,0.1,MM.wood,5.6,3.1,-7.72,setB);
 board('RUBBER SNAKE TEST',-6.9,5.5,-4.2,0.18,0.92,setB,'HIDDEN FORCE PLATE');
 board('ONE CAPTIVE BIRD',6.9,5.5,-4.2,-0.18,0.92,setB,'WILD KICKS MAY DIFFER');
 board('5x BODY WEIGHT',0,8.2,-11.0,0,1.0,setB,'MEASURED, NOT MYTH')}
// SET C x+80 acacia nest
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{savanna(setC);
 acacia(setC,1.35,-5.4,1.5);
 const nest=new THREE.Group();nest.position.set(1.35,7.05,-5.4);setC.add(nest);
 for(let i=0;i<34;i++){const tw=cyl(0.05,0.07,4.4,MM.wood2,(rnd()-0.5)*1.1,(i%4)*0.11,(rnd()-0.5)*1.1,nest,7);
  tw.rotation.z=Math.PI/2+(rnd()-0.5)*0.3;tw.rotation.y=rnd()*3.14}
 cyl(2.05,1.35,0.55,MM.wood,0,-0.1,0,nest,20);
 for(let i=0;i<16;i++){const a=i/16*6.28;const rim=cyl(0.045,0.06,1.5,MM.wood2,Math.cos(a)*1.85,0.32,Math.sin(a)*1.85,nest,7);
  rim.rotation.z=Math.PI/2;rim.rotation.y=-a}
 secBird(setC,0.85,-5.05,1.6,1.05,'nest',7.25);
 secBird(setC,-4.4,-5.2,1.05,1.2,'walk',0);
 snake(setC,4.9,-3.6,0.8,-0.6);
 board('NEST ATOP ACACIA',-6.9,5.5,-4.2,0.18,0.92,setC,'FLAT-CROWNED TREE');
 board('STICK PLATFORM',6.9,5.5,-4.2,-0.18,0.92,setC,'GROWS OVER YEARS');
 board('TREETOP NURSERY',0,8.6,-11.0,0,1.0,setC,'ABOVE GROUND PREDATORS')}
// SET D x+120 power lines + farmland edge
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{savanna(setD,true);
 for(const px of[-7.5,0,7.5]){
  cyl(0.13,0.19,6.4,MM.barkD,px,3.2,-8.6,setD,10);
  const cross=box(2.6,0.14,0.14,MM.wood,px,6.05,-8.6,setD);
  for(const ix of[-1.05,0,1.05])cyl(0.06,0.08,0.24,MM.glass,px+ix,6.24,-8.6,setD,8)}
 for(const [cx0,cx1] of [[-7.5,0],[0,7.5]])for(const ix of[-1.05,0,1.05]){
  limbTube(setD,[[cx0+ix,6.36,-8.6],[(cx0+cx1)/2+ix,5.72,-8.6],[cx1+ix,6.36,-8.6]],0.022,MM.black)}
 secBird(setD,2.7,-4.4,1.25,1.15,'walk',0);
 secBird(setD,-4.9,-6.2,0.95,1.2,'stand',0);
 acacia(setD,-9.6,-7.6,0.9);
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#cbb06a';g.beginPath();
  g.moveTo(150,150);g.quadraticCurveTo(330,70,470,150);g.quadraticCurveTo(540,230,470,330);
  g.quadraticCurveTo(430,470,370,620);g.quadraticCurveTo(320,700,270,600);
  g.quadraticCurveTo(210,450,170,320);g.quadraticCurveTo(110,230,150,150);g.fill();
  g.fillStyle='#7f9040';g.beginPath();g.ellipse(320,330,150,105,0.2,0,7);g.fill();
  g.fillStyle='#e85a10';for(const [x,y] of [[250,300],[370,350],[320,470],[420,260]]){g.beginPath();g.arc(x,y,15,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='52px Anton, sans-serif';g.fillText('AFRICA SAVANNAS',w/2,726);
  g.font='36px Anton, sans-serif';g.fillText('OPEN GRASSLAND',w/2,66)});
 const map=mesh(new THREE.PlaneGeometry(3.2,3.85),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-6.6,3.7,-8.9,setD);map.castShadow=false;
 box(3.4,4.05,0.12,MM.wood,-6.6,3.7,-9.08,setD);
 board('ENDANGERED',6.9,5.7,-4.2,-0.15,0.92,setD,'IUCN RED LIST');
 board('POWER LINES + FENCES',-6.9,6.1,-4.2,0.15,0.85,setD,'COLLISIONS KILL');
 board('PROTECT GRASSLAND',0,8.4,-11.0,0,1.0,setD,'NEST TREES + PEOPLE')}

// panel secretary digenggam Zuri
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8);cyl(0.045,0.045,1.15,MM.wood2,-0.56,0,0.1,panel,10);cyl(0.045,0.045,1.15,MM.wood2,0.56,0,0.1,panel,10)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.42).addScaledVector(sd,0.5);P.y=0.95;
 panel.scale.setScalar(0.4);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.24).addScaledVector(f,0.09).add(V(0,-0.02,0)),dirW(c,1,-0.4,0.3))}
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
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.33);P.y=1.05;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().addScaledVector(sd,-0.2).addScaledVector(f,0.14).add(V(0,-0.16,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().addScaledVector(f,0.1).add(V(0,0.16,0)),dirW(c,1,-0.4,0.3))}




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
const CARDS=[["KICKS SNAKES?!", 285, 76, "#ffe36b"], ["DIVE FROM SKY?!", 285, 76, "#ffffff"], ["BECAUSE: ON FOOT!", 285, 72, "#7ff2e2"], ["SAVANNA STALKER", 285, 72, "#ffe36b"], ["LEGS LIKE STILTS?", 285, 72, "#ffffff"], ["FOOT = HAMMER!", 285, 76, "#ff9a5a"], ["REPEATED BLOWS", 285, 76, "#ffe36b"], ["EVERY SNAKE DIES?", 285, 72, "#ffffff"], ["NO. PREY ESCAPES!", 285, 72, "#7ff2e2"], ["FORCE PLATE TEST", 285, 72, "#ffe36b"], ["RUBBER SNAKE?!", 285, 76, "#ffffff"], ["195 NEWTONS!", 285, 80, "#ff9a5a"], ["15 MILLISECONDS", 285, 72, "#7ff2e2"], ["FASTER THAN BLINK?", 285, 66, "#ffffff"], ["10x A BLINK!", 285, 80, "#ffe36b"], ["WINGS AS SHIELD", 285, 72, "#7ff2e2"], ["HUGE TALONS?", 285, 76, "#ffffff"], ["SHORT BLUNT TOES", 285, 72, "#ffe36b"], ["WALKS KILOMETRES", 285, 72, "#7ff2e2"], ["SLEEPS ON GROUND?", 285, 72, "#ffffff"], ["NESTS IN ACACIAS", 285, 72, "#ffe36b"], ["STICK PLATFORM", 285, 76, "#7ff2e2"], ["TREETOP HOME?!", 285, 76, "#ffffff"], ["LOSE TREES = LOSE NEST", 285, 58, "#ff9a7a"], ["ENDANGERED", 285, 84, "#ff9a7a"], ["SAVANNA LOOKS HUGE?", 285, 66, "#ffffff"], ["OPEN GROUND SHRINKS", 285, 66, "#ff9a7a"], ["HABITAT PRESSURE", 285, 72, "#ffe36b"], ["POWER LINES?", 285, 80, "#ffffff"], ["CABLES + FENCES KILL", 285, 62, "#ff9a7a"], ["PROTECT + PEOPLE", 285, 72, "#7ff2e2"], ["WRITING LETTERS?", 285, 72, "#ffffff"], ["MARCHING TO SURVIVE", 285, 66, "#ffe36b"], ["RESPECT FROM AFAR", 285, 72, "#7ff2e2"], ["I BELIEVE IT!", 285, 80, "#ffffff"], ["SECRETARY BIRD", 285, 76, "#ffe36b"]]
const OFFS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40, 40, 40, 40, 40, 40, 40, 0, 80, 80, 80, 80, 80, 120, 120, 120, 120, 120, 120, 120, 0, 0, 120, 0, 0]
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
 shot(li,t=>{hideAll();if(hookBird){hookBird.visible=li===0;hookSnake.visible=li===0;hookFg.visible=li===0;setAHide.forEach(o=>o.visible=li!==0)}const sp=SPEAKER[li];const u=prog(t,li),eu=eio(u);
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
  if(li===0){place(maya,-0.22,5.44,0.22);idle(maya,t);face(maya,'grin');finn.root.visible=false;pointAt(maya,V(2.0,0.75,0.1));panel.visible=false;magnifier.visible=false;
   const hu=camU(t,li);dofAp=0.0035;look(vl(V(0.04,1.04,8.28),V(0.15,0.84,7.94),hu),vl(V(0.3,2.04,-2),V(0.33,1.99,-2),hu),lerp(59.5,57.6,hu))}
  else if(li===21){camCrane(t,li,V(off-1.6,8.6,5.4),V(off-0.9,8.1,4.0),V(off+1.25,7.2,-5.25),V(off+1.3,7.35,-5.3))}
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
const KEYWORDS=new Set(["eagle", "hunts", "snakes", "kicking", "because", "walking", "secretary", "savannas", "extremely", "crest", "stilts", "hammer", "stamps", "kicks", "lizards", "rodents", "insects", "repeated", "escape", "deadly", "measured", "captive", "rubber", "force", "195", "newtons", "five", "fifteen", "milliseconds", "blink", "ten", "fangs", "wings", "shield", "talons", "shorter", "blunter", "stamping", "kilometres", "grass", "acacias", "platform", "thorny", "treetop", "nursery", "iucn", "endangered", "declines", "farms", "grazing", "habitat", "disturbance", "hunting", "capture", "power", "collisions", "cables", "fences", "protecting", "grassland", "communities", "marching", "distance", "astonishing", "subscribe", "share"]);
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
