// Video 179 Svalbard Doomsday Vault — GAYA BARU claude-3d-animated-shorts + MANDAT 13 Des + Harness2.
// Rigged 3D white deadpan heads, pear bodies, noodle limbs, mitten hands, two legs+boots planted,
// realistic props from ref photos (concrete wedge+teal prism, blue/orange racks, black seed boxes),
// Anton word captions, dark-warm grade luma 100-130. Hero MAYA vs doubter OTTO. TANPA Tommy/Raka.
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
const SPEAKER=['elias','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#3a4a6e');
scene.fog=new THREE.Fog('#7a86a0',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e4f5','#8a7350',2.6);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.22;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.05;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#1a1a22',flatCloth:true,noodle:true,mitten:true};
// MAYA hero seed scientist orange parka + boonie; OTTO doubter vault guard blue suit + beret
const elias=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['buttons','belt'],btn:'#3a2416',beltCol:'#3a2416',pattern:['stripes','#f6ead2'],hat:'boonie',hatCol:'#12808a',shoeCol:'#241a12'});
const cur=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#16304e'],hat:'beret',hatCol:'#16304e'});
const CROWDDEF=[['#12808a','#0a5560',['belt']],['#e5483a','#b02e24',['collar']],['#f2cf2c','#c9a516',['buttons']],['#6cc04a','#4a9431',['sash']],['#9a6ad6','#6e46a6',['buttons']],['#3f8de0','#2a65a8',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#e07a1e','#8e1b22','#12808a'][i%3]}));
const ALL=[elias,cur,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.36,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*5.2);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
// materials from ref photos
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=179;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texConcrete=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9c2b2';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['rgba(120,112,96,.35)','rgba(232,226,210,.4)','rgba(90,84,72,.3)'][i%3];g.fillRect(rnd()*w,rnd()*h,3+rnd()*9,2+rnd()*5)}
 g.strokeStyle='rgba(100,94,80,.65)';g.lineWidth=3;for(let x=0;x<=w;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=128){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.fillStyle='rgba(80,74,62,.8)';for(let x=64;x<w;x+=128)for(let y=64;y<h;y+=128){g.beginPath();g.arc(x,y,5,0,7);g.fill()}
 for(let i=0;i<26;i++){g.fillStyle='rgba(110,100,84,.28)';g.fillRect(rnd()*w,rnd()*h*0.5,5+rnd()*10,60+rnd()*160)}},3,2);
const texSnow=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e9edf2';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.strokeStyle=['rgba(180,196,216,.55)','rgba(255,255,255,.8)','rgba(140,158,182,.4)'][i%3];g.lineWidth=2;g.beginPath();const y=rnd()*h;g.moveTo(rnd()*w,y);g.quadraticCurveTo(rnd()*w,y-6,rnd()*w,y);g.stroke()}
 for(let i=0;i<180;i++){g.fillStyle='rgba(90,84,76,.5)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,2+rnd()*7,1+rnd()*4,0,0,7);g.fill()}},6,6);
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8d8a84';g.fillRect(0,0,w,h);
 for(let i=0;i<2000;i++){g.fillStyle=['rgba(70,68,64,.4)','rgba(180,176,168,.35)'][i%2];g.fillRect(rnd()*w,rnd()*h,3,3)}
 g.strokeStyle='rgba(60,58,54,.6)';g.lineWidth=3;for(let x=0;x<=w;x+=170){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}},4,8);
const texPrism=canvasTex(256,384,(g,w,h)=>{g.fillStyle='#0e7d86';g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){const x=rnd()*w,y=rnd()*h,s=14+rnd()*38;g.fillStyle=['#19e0d8','#0fb8c8','#7ff5ea','#087a92','#c8fff8'][i%5];g.globalAlpha=0.75;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+s*0.5);g.lineTo(x+s*0.3,y+s);g.closePath();g.fill()}g.globalAlpha=1});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={concrete:mat('#b0a692',0.94,0,texConcrete),snow:mat('#aebdd2',0.96,0,texSnow),floor:mat('#ffffff',0.92,0,texFloor),
 prism:new THREE.MeshStandardMaterial({map:texPrism,roughness:0.25,metalness:0.2,emissive:'#0fb8c8',emissiveIntensity:0.85,emissiveMap:texPrism}),
 steel:mat('#6e767e',0.42,0.75),darkSteel:mat('#3c4248',0.5,0.7),blackBox:mat('#24262a',0.62,0.15),blackLid:mat('#33363c',0.55,0.2),
 blueRack:mat('#1c4fa0',0.5,0.45),orangeRail:mat('#d85418',0.5,0.35),white:mat('#f2eee2',0.8),yellow:mat('#f2cf2c',0.7),
 rock:mat('#5e5a54',1),rock2:mat('#76706a',1),wood:mat('#8a5e36',0.9),soil:mat('#6e4c2a',1),leaf:mat('#4a8a3c',1),
 wheat:mat('#d8a83a',0.9),wheat2:mat('#b8862a',0.9),red:mat('#a8321e',0.7,0.2),teal:mat('#12808a',0.7),glass:mat('#1a2c38',0.25,0.4)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e3a68');gr.addColorStop(0.45,'#6a5a92');gr.addColorStop(0.78,'#d89a72');gr.addColorStop(1,'#f2c98e');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const moon=sph(2.2,new THREE.MeshBasicMaterial({color:'#ffeec9',fog:false}),46,40,-95,scene);moon.castShadow=false;
 for(let i=0;i<160;i++){const s=sph(0.09,new THREE.MeshBasicMaterial({color:'#ffffff',fog:false}),(rnd()-0.5)*220,34+rnd()*55,-80-rnd()*50,scene);s.castShadow=false}}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const flags=[],floaters=[],dusts=[],bolls=[];
// seed box 60x40x28 black with lid ribs + white label (ref inside)
function seedBox(parent,x,y,z,ry=0,s=1,label='ICARDA'){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.92,0.62,0.66,M.blackBox,0,0,0,g);box(0.98,0.1,0.72,M.blackLid,0,0.36,0,g);
 for(let i=-2;i<=2;i++)box(0.06,0.5,0.68,M.blackLid,i*0.18,0,0,g);
 const tex=canvasTex(256,160,(gg,w,h)=>{gg.fillStyle='#f4f1e6';gg.fillRect(0,0,w,h);gg.fillStyle='#1c3a5e';gg.textAlign='center';
  gg.font='52px Anton, sans-serif';gg.fillText(label,w/2,58);gg.fillStyle='#3a3a3a';gg.font='30px Anton, sans-serif';gg.fillText('ALEPPO - SYRIA',w/2,102);
  gg.fillStyle='#111';for(let i=0;i<26;i++)gg.fillRect(28+i*8,122,(i%3)+2,26)});
 mesh(new THREE.PlaneGeometry(0.62,0.39),new THREE.MeshStandardMaterial({map:tex,roughness:0.7}),0,0.02,0.345,g);
 box(0.2,0.07,0.04,M.yellow,-0.3,0.3,0.35,g);return g}
// rack aisle: blue uprights + orange rails + black boxes + yellow numbers (ref inside)
function rack(parent,x,z,ry=0,len=11){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<=6;i++){const px=-len/2+i*len/6;box(0.14,4.6,0.14,M.blueRack,px,2.3,0.55,g);box(0.14,4.6,0.14,M.blueRack,px,2.3,-0.55,g)}
 for(const yy of[0.35,1.55,2.75,3.95]){box(len,0.14,0.1,M.orangeRail,0,yy,0.58,g);box(len,0.14,0.1,M.orangeRail,0,yy,-0.58,g);box(len,0.06,1.2,M.darkSteel,0,yy-0.08,0,g)}
 for(let lvl=0;lvl<4;lvl++)for(let i=0;i<10;i++){if(rnd()<0.12)continue;
   seedBox(g,-len/2+0.65+i*(len-1.3)/9,0.72+lvl*1.2,0,0,0.92,['ICARDA','WHEAT','BARLEY','LENTIL'][Math.floor(rnd()*4)])}
 for(let i=0;i<4;i++){const tex=canvasTex(96,128,(gg,w,h)=>{gg.fillStyle='#f2cf2c';gg.fillRect(0,0,w,h);gg.fillStyle='#111';gg.font='84px Anton, sans-serif';gg.textAlign='center';gg.fillText(String(2+i*3),w/2,92)});
  mesh(new THREE.PlaneGeometry(0.34,0.46),new THREE.MeshStandardMaterial({map:tex,roughness:0.7,side:THREE.DoubleSide}),-len/2+1.4+i*2.9,2.5,0.66,g)}
 return g}
function aisleSet(parent,boards){const fl=box(30,0.12,26,M.floor,0,-0.06,-3,parent);fl.castShadow=false;
 box(30,7,0.4,M.concrete,0,3.5,-11,parent);box(0.4,7,26,M.concrete,-9,3.5,-3,parent);box(0.4,7,26,M.concrete,9,3.5,-3,parent);
 box(30,0.35,26,M.rock2,0,6.4,-3,parent);
 rack(parent,-3.7,-4.5,Math.PI/2,13);rack(parent,3.7,-4.5,-Math.PI/2,13);
 rack(parent,-3.7,3.8,Math.PI/2,7);rack(parent,3.7,3.8,-Math.PI/2,7);
 for(let i=0;i<5;i++){const lamp=box(0.5,0.1,1.4,new THREE.MeshStandardMaterial({color:'#ffe6b0',emissive:'#ffb84d',emissiveIntensity:1.7,roughness:0.4}),0,5.9,3-i*3.4,parent);cyl(0.03,0.03,0.5,M.darkSteel,0,6.15,3-i*3.4,parent,8)}
 const pl=new THREE.PointLight('#ffd9a0',18,20,1.5);pl.position.set(0,4.6,0);parent.add(pl);
 boards.forEach(b=>board(b[0],b[1],b[2],b[3],b[4],b[5],parent,b[6]||''));}
// SET A aisle x0
const aisle=new THREE.Group();scene.add(aisle);
aisleSet(aisle,[['7 YEARS!',-3.1,3.6,-7.5,0.3,0.95,'OPENED EARLY'],['-18 C',3.1,3.6,-7.5,-0.3,0.95,'SEEDS SLEEP'],['38,000',0,4.4,-10.6,0,1.05,'SAMPLES OUT FIRST']]);
// wedge exterior (ref entrance2): sloped concrete wedge, teal prism, louver, steel door, truss bridge, snow
function wedgeSet(parent,boards){const fl=mesh(new THREE.CircleGeometry(42,44),M.snow,0,-0.08,-3,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // mountain behind
 const mt=mesh(new THREE.ConeGeometry(24,17,7),M.rock,-4,5.5,-24,parent);mt.scale.z=0.7;
 const mt2=mesh(new THREE.ConeGeometry(17,12,7),M.rock2,15,3.8,-22,parent);mt2.scale.z=0.7;
 const cap=mesh(new THREE.ConeGeometry(8.5,6,7),M.snow,-4,11.4,-24,parent);cap.scale.z=0.7;
 for(let i=0;i<14;i++){const r=sph(0.5+rnd()*1.1,i%2?M.snow:M.rock,-13+i*2+(rnd()-0.5),0.05,-8-rnd()*5,parent);r.scale.y=0.45}
 // wedge body: extruded triangle profile
 const sh=new THREE.Shape();sh.moveTo(-1.6,0);sh.lineTo(-1.6,5.9);sh.lineTo(6.2,0);sh.closePath();
 const wedge=mesh(new THREE.ExtrudeGeometry(sh,{depth:3.2,bevelEnabled:false}),M.concrete,0.1,0,-6.4,parent);
 // prism panel top front + louver + steel door on front face (z=-2.75)
 box(1.45,1.9,0.16,M.prism,-1.25,4.85,-3.12,parent);
 box(1.6,2.05,0.08,M.darkSteel,-1.25,4.85,-3.22,parent);
 for(let i=0;i<7;i++){const lv=box(1.4,0.09,0.1,M.darkSteel,-1.25,3.65-i*0.2,-3.1,parent);lv.rotation.x=0.5}
 box(1.35,2.2,0.14,M.steel,-1.25,1.1,-3.12,parent);
 box(0.05,1.1,0.08,M.darkSteel,-0.9,1.1,-3.02,parent);
 const dot=sph(0.07,new THREE.MeshStandardMaterial({color:'#ff5a3a',emissive:'#ff2a1a',emissiveIntensity:2}),-0.45,1.5,-3.06,parent);
 // logo text plate on side
 const tex=canvasTex(512,160,(g,w,h)=>{g.fillStyle='#c9c2b2';g.fillRect(0,0,w,h);g.fillStyle='#1c2c3c';g.beginPath();g.arc(70,80,46,0,7);g.fill();
  g.fillStyle='#19b8a8';g.beginPath();g.arc(86,96,30,0,7);g.fill();g.fillStyle='#1c2c3c';g.font='44px Anton, sans-serif';g.fillText('Svalbard',140,72);g.font='52px Anton, sans-serif';g.fillText('Global Seed Vault',140,126)});
 const plate=mesh(new THREE.PlaneGeometry(3.0,0.94),new THREE.MeshStandardMaterial({map:tex,roughness:0.85}),2.2,1.9,-3.16,parent);
 // truss bridge to door
 const bridge=new THREE.Group();bridge.position.set(-1.25,0,0.4);parent.add(bridge);
 box(1.7,0.12,6.4,M.darkSteel,0,0.28,-1.4,bridge);
 for(const sx of[-0.8,0.8]){box(0.07,0.07,6.4,M.steel,sx,1.05,-1.4,bridge);box(0.07,0.07,6.4,M.steel,sx,0.35,-1.4,bridge);
  for(let i=0;i<6;i++){const d=box(0.06,0.95,0.06,M.steel,sx,0.7,-4.2+i*1.12,bridge);d.rotation.x=(i%2?0.65:-0.65)}}
 for(let i=0;i<5;i++){const p=cyl(0.06,0.07,1.6,M.steel,-3.6+i*0.55,0.8,2.6,parent,8)}
 // snow drifts + crates + sled
 for(let i=0;i<8;i++){const r=sph(0.7+rnd(),M.snow,-7+i*1.9,0.02,1.8+(rnd()-0.5)*2,parent);r.scale.y=0.4}
 seedBox(parent,3.6,0.35,-1.6,-0.3,1,'ICARDA');seedBox(parent,4.6,0.35,-2.2,0.25,1,'WHEAT');seedBox(parent,4.05,1.05,-1.9,0.1,1,'BARLEY');
 boards.forEach(b=>board(b[0],b[1],b[2],b[3],b[4],b[5],parent,b[6]||''));}
// SET B exterior x-40
const ext=new THREE.Group();ext.position.x=-40;scene.add(ext);
wedgeSet(ext,[['SVALBARD',-6.4,3.1,-3.4,0.32,0.95,'NORWAY 2008'],['DOOMSDAY?',6.6,3.0,-3.6,-0.3,0.92,'OR BACKUP?']]);
// SET C regeneration field x+40 (Lebanon/Morocco rows)
const field=new THREE.Group();field.position.x=40;scene.add(field);
{const fl=mesh(new THREE.CircleGeometry(40,44),mat('#7a9a4a',1),0,-0.08,-3,field);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 for(let r=0;r<9;r++){box(22,0.22,0.85,M.soil,0,0.02,-9+r*1.55,field);
  for(let i=0;i<26;i++){const x=-10+i*0.82+(rnd()-0.5)*0.3,z=-9+r*1.55+(rnd()-0.5)*0.4;
   cyl(0.022,0.03,0.95,M.wheat2,x,0.55,z,field,6);
   const head=sph(0.11,i%2?M.wheat:M.wheat2,x,1.08,z,field);head.scale.set(0.7,1.7,0.7)}}
 for(let i=0;i<10;i++){const tr=new THREE.Group();tr.position.set(-13+i*2.9,0,-13-rnd()*3);field.add(tr);
  cyl(0.12,0.18,1.7,mat('#5e4028',1),0,0.85,0,tr,8);
  for(let k=0;k<5;k++){const c=sph(0.75+rnd()*0.4,k%2?M.leaf:mat('#5e9a4a',1),(rnd()-0.5)*1.3,2.1+rnd()*0.7,(rnd()-0.5),tr);c.scale.y=0.75}}
 const hill=mesh(new THREE.ConeGeometry(20,9,7),mat('#6e8a52',1),-6,2.4,-26,field);hill.scale.z=0.65;
 const hill2=mesh(new THREE.ConeGeometry(15,7,7),mat('#7e9a5e',1),14,1.8,-24,field);hill2.scale.z=0.65;
 // farm shed + crates + sacks
 box(3.2,2.1,2.2,M.white,-6.8,1.05,-6.5,field);
 const rf=box(3.6,0.12,1.5,M.red,-6.8,2.45,-5.95,field);rf.rotation.x=0.42;const rf2=box(3.6,0.12,1.5,M.red,-6.8,2.45,-7.05,field);rf2.rotation.x=-0.42;
 box(0.8,1.4,0.08,M.wood,-6.8,0.7,-5.38,field);
 seedBox(field,4.2,0.35,-2.2,-0.3,1,'ICARDA');seedBox(field,5.2,0.35,-2.7,0.2,1,'LENTIL');
 for(let i=0;i<4;i++){const sack=sph(0.42,mat('#c9b48a',1),-3.8+i*0.75,0.3,-2.4,field);sack.scale.y=0.8;cyl(0.14,0.2,0.24,mat('#b89a6a',1),-3.8+i*0.75,0.72,-2.4,field,10)}
 board('LEBANON + MOROCCO',-6.2,3.2,-4.2,0.3,1.0,field,'PLANTED AGAIN');
 board('NEW HARVEST',6.4,3.1,-4.4,-0.3,0.95,field,'DUPLICATES RETURN');}
// SET D payoff exterior x+80
const payoff=new THREE.Group();payoff.position.x=80;scene.add(payoff);
wedgeSet(payoff,[['BACKUP WORKS!',-6.4,3.2,-3.4,0.32,1.0,'OPENED EARLY'],['4.5 MILLION',6.6,3.1,-3.6,-0.3,0.95,'SAMPLE SPACES']]);
// held props
const heldBox=seedBox(scene,0,-10,0,0,0.68,'ICARDA');
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.steel,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.darkSteel,0,0.13-i*0.1,0.045,clipboard);
// trolley: steel frame, 4 wheels, handle, stacked seed boxes
const trolley=new THREE.Group();scene.add(trolley);
{box(1.25,0.09,0.85,M.darkSteel,0,0.42,0,trolley);
 for(const [px,pz] of [[-0.55,-0.35],[0.55,-0.35],[-0.55,0.35],[0.55,0.35]]){
  const wh=cyl(0.17,0.17,0.09,M.blackBox,px,0.17,pz,trolley,18);wh.rotation.x=Math.PI/2;
  const hub=cyl(0.06,0.06,0.11,M.steel,px,0.17,pz,trolley,12);hub.rotation.x=Math.PI/2;
  cyl(0.035,0.035,0.3,M.steel,px,0.32,pz,trolley,8)}
 for(const sx of[-0.58,0.58]){const post=cyl(0.035,0.035,1.05,M.steel,sx,0.95,0.42,trolley,9);post.rotation.x=0.18}
 const handle=cyl(0.04,0.04,1.24,M.red,0,1.48,0.52,trolley,10);handle.rotation.z=Math.PI/2;
 seedBox(trolley,-0.28,0.82,-0.05,0.06,0.92,'ICARDA');seedBox(trolley,0.34,0.82,0.08,-0.08,0.92,'WHEAT');
 seedBox(trolley,0.02,1.52,0,0.03,0.92,'BARLEY');}
// foil pouch + wheat grains
const pouch=new THREE.Group();scene.add(pouch);
{const foil=mat('#c8ccd2',0.35,0.85);box(0.34,0.46,0.07,foil,0,0,0,pouch);box(0.34,0.08,0.08,M.darkSteel,0,0.25,0,pouch);
 const tex=canvasTex(160,200,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);g.fillStyle='#1c3a5e';g.font='40px Anton, sans-serif';g.textAlign='center';g.fillText('WHEAT',w/2,66);g.fillStyle='#8e2f1c';g.font='30px Anton, sans-serif';g.fillText('ALEPPO',w/2,112)});
 mesh(new THREE.PlaneGeometry(0.26,0.32),new THREE.MeshStandardMaterial({map:tex,roughness:0.6}),0,-0.02,0.045,pouch);
 for(let i=0;i<14;i++){const gr=sph(0.035,M.wheat,(rnd()-0.5)*0.3,-0.32-rnd()*0.12,0.12+rnd()*0.1,pouch);gr.scale.set(0.7,1.6,0.7);gr.rotation.z=rnd()}}
function holdProp(c,prop,dx=0,dy=1.02,dz=0.58){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,0);
 const hw=prop===heldBox?0.34:prop===pouch?0.18:0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4));}
function pushTrolley(c,x,z,ry){trolley.visible=true;trolley.position.set(x,0,z);trolley.rotation.y=ry;
 const h1=new THREE.Vector3(-0.42,1.48,0.52).applyAxisAngle(V(0,1,0),ry).add(trolley.position);
 const h2=new THREE.Vector3(0.42,1.48,0.52).applyAxisAngle(V(0,1,0),ry).add(trolley.position);
 arm(c,'Left',h1,dirW(c,0.5,-0.6,0.4));arm(c,'Right',h2,dirW(c,-0.5,-0.6,0.4));}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
// ROOT GETAR fix: updateMatrixWorld(true) agar project() tidak pakai matrixWorldInverse basi frame sebelumnya (osilasi wide/close)
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone();window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=camU(t,li);look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;heldBox.visible=false;clipboard.visible=false;trolley.visible=false;pouch.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const wr=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;const w=clamp(wr*0.88+0.12*camU(t,li));
 look(vl(pa,pb,w),vl(ta,tb,w),44,Math.sin(wr*Math.PI)*roll)}
// 1 hero low push hook aisle
shot(0,t=>{hideAll();duo(-0.55,0.35,0.85,-1.0,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,heldBox);holdProp(cur,clipboard);
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.4+i*1.1,-1.6-i*0.5,-0.4);idle(c,t);face(c,'wide')});
 camMove(t,0,V(0.05,1.0,4.7),V(0.05,1.22,3.9),V(0.1,1.5,-1.8),V(0.12,1.55,-2.1),46);shadowR=11;cardAt=['OPENED IN 7 YEARS!',300,104,'#ffe36b']});
// 2 OTS doubter exterior
shot(1,t=>{hideAll();duo(-41.05,-0.6,-39.2,-0.2,-0.5,2.4);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 pointAt(cur,V(-42.6,6.2,-3),'Left');holdProp(elias,heldBox);
 camMove(t,1,V(-37.75,1.65,3.4),V(-38.25,1.55,2.7),V(-39.7,1.45,-1.6),V(-39.8,1.45,-1.9),42);shadowR=10;bangAt=headC(cur).add(V(0.3,0.5,0))});
// 3 ECU snap-zoom because label
shot(2,t=>{hideAll();place(elias,-0.85,-0.65,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,heldBox,0,1.08,0.6);
 place(cur,0.75,-1.35,-0.75);idle(cur,t);face(cur,'wide');holdProp(cur,clipboard);
 camMove(t,2,V(0.3,2.1,4.3),V(0.05,1.95,3.3),V(-0.15,1.62,-2.9),V(-0.15,1.68,-3.4),42,0,33);shadowR=9;cardAt=['SYRIA SEED BANK CUT OFF',286,68,'#7fe8d8']});
// 4 crane-down aisle 2015 trolley
shot(3,t=>{hideAll();duo(-1.7,0.85,1.3,0.35,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pushTrolley(elias,-1.7,-0.15,0);holdProp(cur,clipboard);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.2+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,3,V(0,4.6,8.6),V(0,2.6,6.2),V(0,1.7,-3.4),V(0,1.75,-3.9),50);shadowR=14;cardAt=['2015: FIRST WITHDRAWAL',290,80,'#ffe36b']});
// 5 whip refunds
shot(4,t=>{hideAll();duo(-1.4,0.2,1.1,-0.4,0.55,-0.8);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);holdProp(elias,heldBox);
 whipCam(t,4,V(-2.6,1.7,3.6),V(2.1,1.65,3.3),V(-1,1.58,-1.9),V(0.8,1.58,-2.0));shadowR=10;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['REFUNDS?!',302,104,'#ffe36b']});
// 6 crane-down exterior 2008
shot(5,t=>{hideAll();duo(-40.55,0.9,-39.15,0.3,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(-42.6,6.2,-3));holdProp(cur,clipboard);
 crowd.slice(0,4).forEach((c,i)=>{place(c,-44.3+i*1.3,-0.6-(i%2)*0.4,0.2);idle(c,t);face(c,'grin')});
 camMove(t,5,V(-40,3.4,8.2),V(-40,2.4,6.0),V(-40,1.8,-3.2),V(-40,1.85,-3.7),50);shadowR=15;cardAt=['NORWAY 2008',298,96,'#7fe8d8']});
// 7 OTS -18
shot(6,t=>{hideAll();duo(-1.5,-0.45,1.1,-1.15,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(cur,clipboard,0,1.02,0.48);pointAt(elias,V(3.1,3.6,-7.5));
 camMove(t,6,V(2.2,1.7,3.5),V(1.6,1.6,2.6),V(-0.1,1.52,-2.6),V(-0.15,1.55,-3.0),43);shadowR=10;cardAt=['MINUS 18 CELSIUS',290,84,'#7fe8d8']});
// 8 hero low freezer
shot(7,t=>{hideAll();duo(-1.3,-0.55,0.75,-1.2,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);holdProp(elias,heldBox);
 camMove(t,7,V(-0.3,1.08,4.6),V(-0.3,1.24,3.85),V(-0.25,1.58,-2.2),V(-0.25,1.62,-2.5),45);shadowR=10;cardAt=['MY FREEZER RESIGNED',290,78,'#ffffff']});
// 9 ECU snap black box
shot(8,t=>{hideAll();place(elias,-0.6,-0.1,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,heldBox,0,1.1,0.62);
 place(cur,0.85,-0.95,-0.8);idle(cur,t);face(cur,'wide');
 camMove(t,8,V(1.3,2.0,3.9),V(0.95,1.9,3.0),V(-0.45,1.35,-1.7),V(-0.6,1.4,-2.0),40,0,31);shadowR=8;cardAt=['STILL THEIRS',296,96,'#ffe36b']});
// 10 crane racks crops
shot(9,t=>{hideAll();duo(-1.35,1.1,1.15,0.5,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,pouch);holdProp(cur,clipboard);
 camMove(t,9,V(0,4.5,8.5),V(0,2.6,6.1),V(0,1.65,-3.6),V(0,1.7,-4.1),50);shadowR=14;cardAt=['WHEAT BARLEY LENTILS',288,74,'#7fe8d8']});
// 11 whip Aleppo
shot(10,t=>{hideAll();duo(-1.35,-0.6,1.05,-1.1,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);holdProp(elias,heldBox);
 whipCam(t,10,V(-2.7,1.75,3.7),V(2.1,1.65,3.3),V(-0.7,1.58,-2.1),V(0.2,1.58,-2.2),-0.05);shadowR=10;cardAt=['HIDING HERE?',296,92,'#ffffff']});
// 12 hero low 38,000 lift
shot(11,t=>{hideAll();duo(-0.7,-0.5,0.95,-1.15,0.5,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 const lift=1.0+0.18*Math.sin(prog(t,11)*Math.PI);holdProp(elias,heldBox,0,lift,0.6);
 camMove(t,11,V(0.05,1.1,4.65),V(0.05,1.26,3.9),V(0.1,1.6,-2.3),V(0.1,1.65,-2.6),45);shadowR=10;cardAt=['38,000 SAMPLES OUT',290,82,'#ffe36b']});
// 13 crane field
shot(12,t=>{hideAll();duo(38.6,0.6,41.0,0.05,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,pouch);holdProp(cur,clipboard);
 crowd.slice(0,3).forEach((c,i)=>{place(c,36.6+i*1.2,-0.4-i*0.35,0.35);idle(c,t);face(c,'wide')});
 camMove(t,12,V(40,4.4,8.5),V(40,2.55,6.0),V(40,1.65,-3.5),V(40,1.7,-4.0),50);shadowR=15;cardAt=['PLANTED AGAIN',298,92,'#ffe36b']});
// 14 OTS harvest
shot(13,t=>{hideAll();duo(39.2,-0.7,40.8,-0.35,-0.55,2.55);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);holdProp(elias,pouch);
 camMove(t,13,V(42.05,1.6,2.75),V(41.65,1.55,2.05),V(39.9,1.52,-1.9),V(39.8,1.52,-2.1),41);shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0))});
// 15 hero low duplicates return trolley
shot(14,t=>{hideAll();place(elias,-1.15,0.55,0.25);place(cur,1.05,-0.75,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 pushTrolley(elias,-1.15,-0.45,0);holdProp(cur,clipboard);
 camMove(t,14,V(0.05,1.1,4.7),V(0.05,1.26,3.95),V(0.05,1.6,-2.3),V(0.08,1.65,-2.6),45);shadowR=11;cardAt=['DUPLICATES RETURNED',288,76,'#7fe8d8']});
// 16 crane 4.5 million
shot(15,t=>{hideAll();duo(-1.25,0.5,1.05,0.0,0.35,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,heldBox);pointAt(cur,V(3.5,4,-8),'Left');
 camMove(t,15,V(0,2.9,7.9),V(0,3.9,9.4),V(0.1,1.7,-3.4),V(0.1,1.65,-3.9),50,0.02,38);shadowR=14;cardAt=['4.5 MILLION SPACES',290,82,'#ffe36b']});
// 17 whip pantry
shot(16,t=>{hideAll();duo(-0.85,-0.45,0.85,-1.05,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 holdProp(cur,clipboard,0,1.0,0.46);holdProp(elias,heldBox);
 whipCam(t,16,V(-2.0,1.75,3.8),V(1.9,1.65,3.4),V(-0.6,1.55,-2.0),V(0.3,1.55,-2.1));shadowR=10;cardAt=['SERIOUS PANTRY',294,88,'#ffffff']});
// 18 hero low insures
shot(17,t=>{hideAll();duo(-40.65,-0.45,-39.1,-1.1,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,heldBox);pointAt(cur,V(-42.6,6.2,-3),'Left');
 camMove(t,17,V(-39.9,1.08,4.65),V(-39.9,1.24,3.9),V(-39.85,1.6,-2.3),V(-39.85,1.65,-2.6),45);shadowR=11;cardAt=['CROP INSURANCE',294,90,'#ffe36b']});
// 19 dolly-zoom Dutch withdrawal
shot(18,t=>{hideAll();duo(-1.25,0.5,1.05,0.0,0.35,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,heldBox);pointAt(cur,V(3.5,4,-8),'Left');
 camMove(t,18,V(0,2.9,7.9),V(0,3.9,9.4),V(0.1,1.7,-3.4),V(0.1,1.65,-3.9),50,0.045,36);shadowR=14;cardAt=['FIRST WITHDRAWAL',292,86,'#ffe36b']});
// 20 whip lab coat
shot(19,t=>{hideAll();duo(-0.85,-0.4,0.85,-0.95,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');
 pointAt(cur,V(3.5,4,-8),'Left');holdProp(elias,heldBox);
 whipCam(t,19,V(-2.0,1.7,3.6),V(1.9,1.62,3.3),V(-0.6,1.58,-2.2),V(0.3,1.58,-2.3));shadowR=10;cardAt=['LAB COAT DOOMSDAY?',288,76,'#ffffff']});
// 21 hero close callback
shot(20,t=>{hideAll();duo(79.5,-0.35,80.85,-1.25,0.3,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,heldBox);
 camMove(t,20,V(80.2,1.05,3.5),V(80.05,1.2,2.85),V(80.05,1.68,-1.9),V(80.08,1.74,-2.15),45);shadowR=11;cardAt=['BACKUP PROVED IT',292,86,'#ffe36b']});
// 22 pull-back payoff crowd
shot(21,t=>{hideAll();duo(79.15,0.5,80.95,0.0,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,76.3+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(80,2.3,6.9),V(80,3.7,9.2),V(80,1.85,-3.2),V(80,1.78,-4.0),50,0,37);shadowR=15;cardAt=['OPENED EARLY!',300,104,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['doomsday','vault','opened','seven','years','quietly','because','war','syrian','seed','bank','icarda','backup','refunds','svalbard','norway','eight','arctic','mountain','minus','eighteen','celsius','freezer','resigned','black','box','belongs','depositor','wheat','barley','lentils','chickpeas','aleppo','harvest','hiding','thirty-eight','thousand','samples','planted','lebanon','morocco','escaped','grew','duplicates','returned','million','pantry','insures','crops','genebanks','apocalypses','withdrawal','mattered','lab','coat','otto','proved','worked','subscribe','early']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.72);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.05*Math.sin(t*10);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}
const CHARMAP={elias,cur};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames (diff ~56/frame at t=1-2.5s). Continuous seek-safe blend instead: weight eases in
 // over the line and scales with how far the shot camera is from dialogue distance. No snap.
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.42)/0.3);
 const w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
 const need=w>0.02;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.38;const tg=upper.lerp(focus,0.18);
  look(vl(cam0,pos,w),vl(focus,tg,w),fov,(window.__cam&&window.__cam.roll)||0)}
 const right=V(1,0,0).applyQuaternion(camera.quaternion);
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
 if(talking(li,t)){if(sp==='elias'&&elias.root.visible)face(elias,'talk');if(sp==='cur'&&cur.root.visible)face(cur,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
