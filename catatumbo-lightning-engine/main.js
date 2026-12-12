
// Video 176 Catatumbo Lightning — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Luis vs doubter Bruno). TANPA Tommy/Raka.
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#4a6a8a');
scene.fog=new THREE.Fog('#93a9ba',30,110);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#cfe2f5','#8a7350',1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.9;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.05;
post.bloomPass.threshold=0.92;post.bloomPass.strength=0.3;
// faces deadpan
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
// cast gaya baru
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#7e3418',flatCloth:true,noodle:true,mitten:true};
const elias=SR.build({...base,jacket:'#12808a',jacket2:'#0a5560',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['stripes','#f2cf2c'],hat:'cap',hatCol:'#e07a1e'});
const cur=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#16304e'],hat:'beret',hatCol:'#16304e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[elias,cur,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
// bayangan kontak kaki wajib terlihat (mandat 13 Des 2026): blob gelap di bawah tiap karakter
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.36,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());


// materials — ref Fernando Flores: bolt bercabang putih, awan ungu-abu, garis pohon gelap, danau memantul; palafito tiang kayu atap seng
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=176;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texWater=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#38647f';g.fillRect(0,0,w,h);
 for(let i=0;i<300;i++){g.strokeStyle=['rgba(190,220,240,.45)','rgba(16,44,66,.65)','rgba(255,214,150,.35)','rgba(240,240,255,.3)'][i%4];g.lineWidth=2;g.beginPath();const y=rnd()*h;g.moveTo(rnd()*w,y);g.quadraticCurveTo(rnd()*w,y-7,rnd()*w,y);g.stroke()}},8,8);
const texWood=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#7a5230';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=42){g.fillStyle=['#8a5e36','#6e4826','#96683c'][y/42%3];g.fillRect(0,y,w,40);g.fillStyle='rgba(40,24,12,.7)';g.fillRect(0,y+40,w,2)}
 for(let i=0;i<500;i++){g.strokeStyle='rgba(60,38,18,.4)';g.beginPath();const y=rnd()*h;g.moveTo(rnd()*w,y);g.lineTo(rnd()*w,y+(rnd()-0.5)*6);g.stroke()}},3,2);
const texTin=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8e4a34';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=22){g.fillStyle=x%44?'#a05a3e':'#7c3e2a';g.fillRect(x,0,11,h)}
 for(let i=0;i<160;i++){g.fillStyle='rgba(70,36,20,.45)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*16,3+rnd()*8,0,0,7);g.fill()}},2,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={water:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.24,metalness:0.08,map:texWater}),
 wood:mat('#ffffff',0.92,0,texWood),wood2:mat('#96602f',0.9),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),
 cream:mat('#d8cdb2',0.85),tin:mat('#ffffff',0.65,0.35,texTin),red:mat('#a8321e',0.7,0.2),teal:mat('#12808a',0.7),
 metal:mat('#7a8288',0.45,0.7),glass:mat('#1a2c38',0.25,0.4),leaf:mat('#3e6e3c',1),leaf2:mat('#52864a',1),
 trunk:mat('#4a3420',1),cloud:new THREE.MeshStandardMaterial({color:'#7a7ea2',roughness:1,emissive:'#343a5c',emissiveIntensity:0.55}),cloud2:new THREE.MeshStandardMaterial({color:'#9a9ec0',roughness:1,emissive:'#454a6e',emissiveIntensity:0.55}),cloud3:new THREE.MeshStandardMaterial({color:'#62668c',roughness:1,emissive:'#2a2e4c',emissiveIntensity:0.55}),
 mount:mat('#3c4c5e',1),mount2:mat('#54687a',1),sand:mat('#b89a6a',1),rope:mat('#b89a62',1),
 wallA:mat('#c9a86a',0.9),wallB:mat('#7ea6a0',0.9),wallC:mat('#c97e5a',0.9),flag:mat('#d93a2b',0.8)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
// langit senja hangat-ungu (grade gelap-hangat, luma dijaga 100-130 bukan malam pekat)
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5a68a0');gr.addColorStop(0.45,'#a58ab4');gr.addColorStop(0.78,'#eab07c');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const moon=sph(2.4,new THREE.MeshBasicMaterial({color:'#ffeec9',fog:false}),44,38,-90,scene);moon.castShadow=false;}
scene.fog=new THREE.Fog('#8a7a92',34,120);
hemi.intensity=2.55;hemi.color.set('#d8dcf5');hemi.groundColor.set('#7a5c40');
sun.intensity=3.6;renderer.toneMappingExposure=1.28;
const flash=new THREE.PointLight('#cdd8ff',0,60,1.2);flash.position.set(0,14,-18);scene.add(flash);
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const flags=[],floaters=[],dusts=[],bolls=[],bolts=[],arrows=[],clouds=[];
// bolt bercabang realistis ref foto: inti putih + cabang tipis, opacity dibatasi (luminance jump <=40)
function bolt(parent,x,yTop,z,len=9,lean=0.6){const g=new THREE.Group();g.position.set(x,yTop,z);parent.add(g);
 const mats=[];const mk=(pts,r)=>{const m=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.9,fog:false});
  const curve=new THREE.CatmullRomCurve3(pts);const t=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,5),m);g.add(t);mats.push(m);return pts};
 let pts=[],px=0;for(let i=0;i<=7;i++){pts.push(V(px,-len*i/7,(rnd()-0.5)*0.3));px+=(rnd()-0.42)*lean}
 mk(pts,0.085);
 for(let b=0;b<4;b++){const s=pts[1+b];let bp=[s.clone()],bx=s.x,by=s.y;const dir=b%2?1:-1;
  for(let i=1;i<=4;i++){bx+=dir*(0.35+rnd()*0.4);by-=len*0.09+rnd()*0.5;bp.push(V(bx,by,(rnd()-0.5)*0.3))}mk(bp,0.034)}
 const glow=new THREE.Mesh(new THREE.SphereGeometry(0.42,14,10),new THREE.MeshBasicMaterial({color:'#dfe8ff',transparent:true,opacity:0.22,fog:false}));
 glow.position.copy(pts[0]);g.add(glow);mats.push(glow.material);
 bolts.push({g,mats});return g}
function cloudBank(parent,x,y,z,s=1,n=9){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<n;i++){const c=sph(1.1+rnd()*1.3,[M.cloud,M.cloud2,M.cloud3][i%3],(i-n/2)*1.35+(rnd()-0.5), (rnd()-0.5)*0.9,(rnd()-0.5)*1.4,g);c.scale.y=0.52;c.castShadow=false}
 g.userData.x0=x;clouds.push(g);return g}
function palafito(parent,x,z,ry=0,s=1,wall=M.wallA){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 for(const [px,pz] of [[-0.95,-0.7],[0.95,-0.7],[-0.95,0.7],[0.95,0.7],[0,-0.7],[0,0.7]])cyl(0.07,0.09,1.7,M.trunk,px,0.1,pz,g,8);
 box(2.5,0.14,1.9,M.wood,0,0.95,0,g);box(2.2,1.35,1.6,wall,0,1.7,0,g);
 const rf=box(2.7,0.1,1.15,M.tin,0,2.62,0.42,g);rf.rotation.x=0.42;const rf2=box(2.7,0.1,1.15,M.tin,0,2.62,-0.42,g);rf2.rotation.x=-0.42;
 box(0.52,0.95,0.06,M.dark,0,1.5,0.83,g);
 const win=box(0.48,0.48,0.06,new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.6,roughness:0.4}),-0.68,1.85,0.83,g);
 box(0.48,0.48,0.06,M.glass,0.68,1.85,0.83,g);
 box(2.5,0.08,0.5,M.wood,0,1.0,1.15,g);
 for(let i=0;i<6;i++)cyl(0.03,0.03,0.55,M.wood2,-1.1+i*0.44,1.3,1.36,g,7);
 box(2.5,0.06,0.06,M.wood2,0,1.58,1.36,g);return g}
function boat(parent,x,z,ry=0,s=1,floatY=-0.42){const g=new THREE.Group();g.position.set(x,floatY,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const sh=new THREE.Shape();sh.moveTo(-2.2,0.5);sh.lineTo(-2.2,1.15);sh.lineTo(1.45,1.15);sh.quadraticCurveTo(2.5,1.05,2.65,0.62);sh.quadraticCurveTo(1.9,0.14,1.0,0.02);sh.lineTo(-1.5,0.02);sh.quadraticCurveTo(-2.1,0.1,-2.2,0.5);
 mesh(new THREE.ExtrudeGeometry(sh,{depth:1.05,bevelEnabled:true,bevelThickness:0.13,bevelSize:0.11,bevelSegments:2}),M.teal,0,0,-0.52,g);
 box(3.9,0.12,1.2,M.wood,-0.15,1.2,0,g);
 for(let i=0;i<4;i++)box(0.34,0.08,1.05,M.wood2,-1.5+i*0.95,1.3,0,g);
 box(0.55,0.75,0.5,M.dark,-2.35,0.95,0,g);cyl(0.09,0.09,0.7,M.metal,-2.35,0.45,0,g,10); // mesin tempel
 cyl(0.04,0.055,2.3,M.wood,0.55,2.3,0,g,9);
 const fl=box(0.52,0.34,0.03,M.flag,0.86,3.25,0,g);flags.push(fl);
 cyl(0.2,0.2,0.55,M.red,-0.9,1.55,0.3,g,12);box(0.6,0.42,0.48,M.wood2,1.35,1.48,-0.25,g);
 floaters.push({g,y0:floatY,ph:rnd()*6});return g}
function mangrove(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,-0.5,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<5;i++){const r=cyl(0.035,0.06,1.15,M.trunk,(rnd()-0.5)*0.7,0.55,(rnd()-0.5)*0.7,g,7);r.rotation.z=(rnd()-0.5)*0.55;r.rotation.x=(rnd()-0.5)*0.55}
 cyl(0.09,0.14,1.3,M.trunk,0,1.55,0,g,9);
 for(let i=0;i<6;i++){const c=sph(0.62+rnd()*0.4,i%2?M.leaf:M.leaf2,(rnd()-0.5)*1.5,2.35+rnd()*0.7,(rnd()-0.5)*1.2,g);c.scale.y=0.72}
 return g}
function dock(parent,x0=0){for(let i=0;i<14;i++)box(0.72,0.14,3.4,M.wood,x0-4.9+i*0.76,-0.07,-0.2,parent);
 for(let i=0;i<8;i++){cyl(0.09,0.11,1.25,M.trunk,x0-4.9+i*1.4,-0.65,-1.75,parent,8);cyl(0.09,0.11,1.25,M.trunk,x0-4.9+i*1.4,-0.65,1.35,parent,8)}
 box(10.4,0.09,0.12,M.wood2,x0,0.62,-1.82,parent);
 for(let i=0;i<9;i++)cyl(0.035,0.035,0.62,M.wood2,x0-4.8+i*1.2,0.31,-1.82,parent,7)}
function crate(parent,x,z,ry=0,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.78,0.58,0.58,M.wood2,0,0.29,0,g);box(0.84,0.09,0.64,M.wood,0,0.6,0,g);return g}
function barrel(parent,x,z,col='#2a5a8e',y=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 cyl(0.3,0.3,0.85,mat(col,0.6,0.3),0,0.43,0,g,16);
 for(const yy of[0.68,0.2]){const r=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,yy,0,g);r.rotation.x=Math.PI/2}return g}
function arrow(parent,x,y,z,ry,col='#7fe8d8'){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const m=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.55,roughness:0.5});
 const sh=cyl(0.09,0.09,1.25,m,0,0,0,g,10);sh.rotation.z=Math.PI/2;
 const hd=mesh(new THREE.ConeGeometry(0.3,0.65,14),m,0.95,0,0,g);hd.rotation.z=-Math.PI/2;
 g.userData.x0=x;g.userData.y0=y;arrows.push(g);return g}
// SET A dermaga palafito danau malam
const lake=new THREE.Group();scene.add(lake);
{const fl=mesh(new THREE.CircleGeometry(40,44),M.water,0,-0.55,-4,lake);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 dock(lake,0);
 palafito(lake,-4.9,-3.3,0.35,1.05,M.wallA);palafito(lake,5.2,-3.5,-0.38,1.0,M.wallB);
 palafito(lake,-9.6,-7.6,0.55,0.9,M.wallC);palafito(lake,9.9,-7.9,-0.55,0.9,M.wallA);
 boat(lake,3.6,-4.6,-0.5,0.85);boat(lake,-3.9,-4.9,0.55,0.72);
 for(let i=0;i<12;i++)mangrove(lake,-11+i*2.0+(rnd()-0.5),-10.5-rnd()*2.2,0.75+rnd()*0.55);
 mangrove(lake,-5.4,-1.9,0.75);mangrove(lake,5.8,-2.1,0.8);
 cloudBank(lake,-3.5,9.6,-13,1.25,10);cloudBank(lake,4.5,10.6,-15,1.4,10);cloudBank(lake,0,12,-18,1.6,11);
 bolt(lake,-2.2,8.6,-10.5,8.8,0.7);bolt(lake,3.4,9.4,-12,9.6,0.6);bolt(lake,-6.5,10,-14,10.2,0.8);
 board('300 NIGHTS!',-4.7,2.75,-2.7,0.32,0.85,lake,'LAKE MARACAIBO');
 board('CATATUMBO',4.9,2.7,-2.8,-0.3,0.85,lake,'VENEZUELA');
 crate(lake,-3.5,-0.9,0.4);crate(lake,4.4,-1.0,-0.3,0.9);barrel(lake,-4.3,-1.2,'#a8321e');barrel(lake,3.7,-1.35,'#12808a');
 for(let i=0;i<10;i++){const p=cyl(0.05,0.07,1.5,M.trunk,-5+i*1.1,0.2,-2.35,lake,7)}
}
// SET B basin gunung x-40
const basin=new THREE.Group();basin.position.x=-40;scene.add(basin);
{const fl=mesh(new THREE.CircleGeometry(38,44),M.water,0,-0.55,-3,basin);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 dock(basin,0);
 // gunung 3 sisi: kerucut berlapis Perija kiri, Merida kanan+belakang, celah utara tengah-belakang
 const ridge=(x,z,s,m)=>{const c=mesh(new THREE.ConeGeometry(4.6*s,7.5*s,7),m,x,2.6*s,z,basin);c.scale.z=0.72;
  const cap=mesh(new THREE.ConeGeometry(1.7*s,2.6*s,7),M.white,x,5.4*s,z,basin);cap.scale.z=0.72};
 ridge(-10.5,-9,1.25,M.mount);ridge(-6.8,-12.5,1.5,M.mount2);ridge(10.5,-9,1.25,M.mount2);ridge(6.8,-12.5,1.5,M.mount);
 ridge(-13,-4,0.95,M.mount2);ridge(13,-4,0.95,M.mount);
 // sungai Catatumbo masuk dari kiri
 const river=box(11,0.1,1.5,M.water,-6.5,-0.42,-5.6,basin);river.rotation.y=0.32;
 palafito(basin,-6.2,-4.2,0.35,0.95,M.wallB);palafito(basin,6.5,-4.5,-0.38,0.95,M.wallC);
 boat(basin,3.2,-3.2,-0.45,0.85);
 for(let i=0;i<9;i++)mangrove(basin,-9+i*2.2,-9.6-rnd()*1.6,0.7+rnd()*0.5);
 cloudBank(basin,0,10.4,-14,1.45,11);
 bolt(basin,0.8,10,-13.5,10.2,0.65);bolt(basin,-5.5,10.6,-15,10.8,0.7);
 arrow(basin,-3.6,3.4,-6.5,0.5);arrow(basin,3.6,3.4,-6.5,Math.PI-0.5);arrow(basin,0,4.6,-8.5,Math.PI/2,'#ffd29a');
 board('297 NIGHTS',-5.9,3.05,-3.4,0.32,0.95,basin,'NASA COUNTED');
 board('233 / KM2',6.2,2.95,-3.6,-0.3,0.95,basin,'EVERY YEAR');
 crate(basin,-3.6,-0.9,0.4);barrel(basin,4.2,-1.1,'#2a5a8e');
}
// SET C awan konvergensi x+40
const storm=new THREE.Group();storm.position.x=40;scene.add(storm);
{const fl=mesh(new THREE.CircleGeometry(38,44),M.water,0,-0.55,-3,storm);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 dock(storm,0);
 palafito(storm,-6.6,-4.8,0.38,0.95,M.wallC);palafito(storm,6.8,-5.0,-0.4,0.95,M.wallA);
 boat(storm,-3.6,-3.4,0.5,0.8);boat(storm,4.0,-3.6,-0.55,0.72);
 for(let i=0;i<10;i++)mangrove(storm,-10+i*2.1,-10.4-rnd()*2,0.72+rnd()*0.5);
 cloudBank(storm,-4,8.6,-12,1.35,10);cloudBank(storm,4.2,9.6,-14,1.5,10);cloudBank(storm,0,11.4,-17,1.65,11);
 bolt(storm,-1.8,8.4,-11.5,8.6,0.65);bolt(storm,4.6,9.4,-13.5,9.6,0.6);bolt(storm,-7,10,-15,10.2,0.75);
 arrow(storm,-4.2,2.8,-5.5,0.35);arrow(storm,4.2,2.8,-5.5,Math.PI-0.35);arrow(storm,0,5.2,-7.5,Math.PI/2,'#ffe36b');
 board('28 / MINUTE',-5.9,3.0,-3.5,0.32,0.95,storm,'FLASHES');
 board('9 HOURS',6.2,2.9,-3.7,-0.3,0.92,storm,'SOME NIGHTS');
 crate(storm,4.3,-0.95,-0.3,0.9);barrel(storm,-4.2,-1.15,'#a8321e');
}
// SET D perahu beacon x+80
const beacon=new THREE.Group();beacon.position.x=80;scene.add(beacon);
{const fl=mesh(new THREE.CircleGeometry(38,44),M.water,0,-0.55,-3,beacon);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 dock(beacon,0);
 boat(beacon,2.9,-3.4,-0.42,1.12);boat(beacon,-4.6,-4.0,0.6,0.8);
 palafito(beacon,-7.0,-6.2,0.42,0.95,M.wallB);palafito(beacon,7.4,-6.5,-0.45,0.95,M.wallA);
 for(let i=0;i<10;i++)mangrove(beacon,-10+i*2.15,-10.8-rnd()*2,0.72+rnd()*0.5);
 cloudBank(beacon,0,10.2,-14.5,1.5,11);cloudBank(beacon,-6,9.0,-12,1.2,9);
 bolt(beacon,1.6,9.8,-13.8,10,0.65);bolt(beacon,-6.2,8.8,-11.8,9,0.7);
 // tiang lentera dermaga
 cyl(0.06,0.08,2.5,M.trunk,-3.3,1.25,-1.55,beacon,9);
 const lamp=sph(0.21,new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:2.2,roughness:0.35}),-3.3,2.62,-1.55,beacon);
 cyl(0.3,0.36,0.16,M.dark,-3.3,2.88,-1.55,beacon,12);
 board('THE BEACON',-5.9,3.0,-3.6,0.32,0.92,beacon,'SAILORS STEERED');
 board('LIGHTHOUSE?',6.2,2.9,-3.8,-0.3,0.9,beacon,'NO — GEOGRAPHY');
 crate(beacon,-3.8,-0.85,0.35);barrel(beacon,4.4,-1.05,'#12808a');
}
// held props — genggaman benar dua mitten di sisi prop
const lantern=new THREE.Group();lantern.scale.setScalar(0.58);scene.add(lantern);
{box(0.34,0.07,0.34,M.dark,0,-0.26,0,lantern);box(0.34,0.07,0.34,M.dark,0,0.26,0,lantern);
 const glass=cyl(0.13,0.15,0.44,new THREE.MeshStandardMaterial({color:'#ffd98a',emissive:'#ffab2e',emissiveIntensity:1.9,roughness:0.3,transparent:true,opacity:0.92}),0,0,0,lantern,16);
 for(const [px,pz] of [[-0.16,-0.16],[0.16,-0.16],[-0.16,0.16],[0.16,0.16]])cyl(0.022,0.022,0.56,M.dark,px,0,pz,lantern,7);
 const hd=mesh(new THREE.TorusGeometry(0.17,0.028,8,20,Math.PI),M.dark,0,0.3,0,lantern);
 cyl(0.05,0.09,0.12,M.metal,0,0.36,0,lantern,10);}
const lanternGlow=new THREE.PointLight('#ffb84d',5,7,1.6);scene.add(lanternGlow);
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const phone=new THREE.Group();scene.add(phone);
box(0.24,0.46,0.045,M.dark,0,0,0,phone);
box(0.2,0.4,0.012,new THREE.MeshStandardMaterial({color:'#9adcf5',emissive:'#4a9ac5',emissiveIntensity:0.9,roughness:0.3}),0,0,0.03,phone);
cyl(0.028,0.028,0.02,M.glass,0,0.17,0.04,phone,10).rotation.x=Math.PI/2;
const ropeCoil=new THREE.Group();scene.add(ropeCoil);
for(let i=0;i<3;i++){const t=mesh(new THREE.TorusGeometry(0.21-i*0.03,0.04,9,24),M.rope,0,i*0.1,0,ropeCoil);t.rotation.x=Math.PI/2}
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,0);
 const hw=prop===lantern?0.13:prop===phone?0.13:prop===ropeCoil?0.22:0.2;arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4));
 if(prop===lantern)lanternGlow.position.copy(P)}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=camU(t,li);look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;lantern.visible=false;clipboard.visible=false;phone.visible=false;ropeCoil.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const wr=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;const w=clamp(wr*0.88+0.12*camU(t,li));
 look(vl(pa,pb,w),vl(ta,tb,w),44,Math.sin(wr*Math.PI)*roll)}
// 1 hero low push hook
shot(0,t=>{hideAll();duo(-0.55,0.35,0.8,-0.95,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,lantern);holdProp(cur,clipboard);
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.9+i*1.15,-1.15-i*0.4,-0.45);idle(c,t);face(c,'wide')});
 camMove(t,0,V(0.05,1.0,4.7),V(0.05,1.22,3.9),V(0.1,1.5,-1.8),V(0.12,1.55,-2.1),46);shadowR=11;cardAt=['300 NIGHTS!',300,112,'#ffe36b']});
// 2 OTS doubter
shot(1,t=>{hideAll();duo(-1.05,-1.0,0.8,-0.2,-0.5,-0.35);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 pointAt(cur,V(-2.6,5.5,-12),'Left');holdProp(elias,lantern);
 camMove(t,1,V(2.25,1.65,3.0),V(1.75,1.55,2.35),V(0.3,1.45,-1.6),V(0.2,1.45,-1.9),42);shadowR=9;bangAt=headC(cur).add(V(0.3,0.5,0))});
// 3 ECU snap-zoom because
shot(2,t=>{hideAll();place(elias,-40.85,-0.65,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,lantern);
 place(cur,-39.55,-1.35,-0.75);idle(cur,t);face(cur,'wide');holdProp(cur,clipboard);
 camMove(t,2,V(-39.7,2.1,4.3),V(-39.95,1.95,3.35),V(-40.15,1.62,-2.9),V(-40.15,1.68,-3.4),42,0,33);shadowR=9;cardAt=['WARM AIR x MOUNTAINS',288,72,'#7fe8d8']});
// 4 crane-down 297
shot(3,t=>{hideAll();duo(-41.7,0.85,-38.7,0.35,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(-39.2,6,-13));holdProp(cur,clipboard);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-43.6+i*1.15,-0.15-i*0.3,0.35);idle(c,t);face(c,'calm')});
 camMove(t,3,V(-40,4.6,8.6),V(-40,2.6,6.2),V(-40,1.7,-3.4),V(-40,1.75,-3.9),50);shadowR=15;cardAt=['297 STORM NIGHTS',292,88,'#ffe36b']});
// 5 whip schedule
shot(4,t=>{hideAll();duo(-41.4,0.2,-38.9,-0.4,0.55,-0.8);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 whipCam(t,4,V(-42.6,1.7,3.6),V(-37.9,1.65,3.3),V(-41,1.58,-1.9),V(-39.2,1.58,-2.0));shadowR=10;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['A SCHEDULE?!',302,100,'#ffe36b']});
// 6 crane-down river mouth
shot(5,t=>{hideAll();duo(-0.55,0.7,0.85,0.1,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(-2.6,5,-12));holdProp(cur,clipboard);
 crowd.slice(0,4).forEach((c,i)=>{place(c,-4.3+i*1.3,-1.25-(i%2)*0.4,0.2);idle(c,t);face(c,'grin')});
 camMove(t,5,V(0,3.2,7.7),V(0,2.35,5.8),V(0,1.65,-3.0),V(0,1.7,-3.5),50);shadowR=14;cardAt=['LAKE MARACAIBO',296,92,'#7fe8d8']});
// 7 OTS 233
shot(6,t=>{hideAll();duo(-41.5,-0.45,-38.9,-1.15,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(cur,clipboard,0,1.02,0.48);pointAt(elias,V(-39.2,6,-13));
 camMove(t,6,V(-37.8,1.7,3.5),V(-38.4,1.6,2.6),V(-40.1,1.52,-2.6),V(-40.15,1.55,-3.0),43);shadowR=10;cardAt=['233 FLASHES / KM2',290,80,'#ffe36b']});
// 8 hero low doubter
shot(7,t=>{hideAll();duo(-41.3,-0.55,-39.25,-1.2,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camMove(t,7,V(-40.3,1.08,4.6),V(-40.3,1.24,3.85),V(-40.25,1.58,-2.2),V(-40.25,1.62,-2.5),45);shadowR=10;cardAt=['ANYWHERE ON EARTH?',290,80,'#ffffff']});
// 9 ECU snap highest
shot(8,t=>{hideAll();place(elias,-0.6,-0.1,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,lantern);
 place(cur,0.75,-0.95,-0.8);idle(cur,t);face(cur,'wide');
 camMove(t,8,V(1.3,2.0,3.9),V(0.95,1.9,3.0),V(-0.45,1.35,-1.7),V(-0.6,1.4,-2.0),40,0,31);shadowR=8;cardAt=['HIGHEST DENSITY!',294,86,'#ffe36b']});
// 10 crane basin mountains
shot(9,t=>{hideAll();duo(-41.35,1.1,-38.85,0.5,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(-48,5,-10));holdProp(cur,clipboard);
 camMove(t,9,V(-40,4.5,8.5),V(-40,2.6,6.1),V(-40,1.65,-3.6),V(-40,1.7,-4.1),50);shadowR=15;cardAt=['WALLED 3 SIDES',298,94,'#7fe8d8']});
// 11 whip soup
shot(10,t=>{hideAll();duo(-41.35,-0.6,-38.95,-1.1,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 whipCam(t,10,V(-42.7,1.75,3.7),V(-37.9,1.65,3.3),V(-40.7,1.58,-2.1),V(-39.8,1.58,-2.2),-0.05);shadowR=10;cardAt=['TRAPPED LIKE SOUP?',292,82,'#ffffff']});
// 12 hero low funnel
shot(11,t=>{hideAll();duo(39.3,-0.5,40.85,-1.15,0.5,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(40,5.2,-8));holdProp(elias,ropeCoil);
 camMove(t,11,V(40.05,1.1,4.65),V(40.05,1.26,3.9),V(40.1,1.6,-2.3),V(40.1,1.65,-2.6),45);shadowR=10;cardAt=['CARIBBEAN AIR IN',296,90,'#7fe8d8']});
// 13 crane converge
shot(12,t=>{hideAll();duo(38.6,0.6,41.0,0.05,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(40,6,-12));holdProp(cur,clipboard);
 crowd.slice(0,3).forEach((c,i)=>{place(c,36.6+i*1.2,-0.4-i*0.35,0.35);idle(c,t);face(c,'wide')});
 camMove(t,12,V(40,4.4,8.5),V(40,2.55,6.0),V(40,1.65,-3.5),V(40,1.7,-4.0),50);shadowR=15;cardAt=['WINDS CONVERGE',298,94,'#ffe36b']});
// 14 OTS arguing
shot(13,t=>{hideAll();duo(39.2,-0.7,40.8,-0.35,-0.55,-0.3);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camMove(t,13,V(42.05,1.6,2.75),V(41.65,1.55,2.05),V(39.9,1.52,-1.9),V(39.8,1.52,-2.1),41);shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0))});
// 15 ECU snap 28/min
shot(14,t=>{hideAll();place(elias,39.4,-0.15,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,lantern);
 place(cur,40.8,-1.0,-0.8);idle(cur,t);face(cur,'wide');
 camMove(t,14,V(41.4,1.95,3.85),V(41.05,1.86,2.95),V(39.55,1.32,-1.7),V(39.4,1.38,-2.0),40,0,31);shadowR=8;cardAt=['28 FLASHES / MINUTE',290,80,'#ffe36b']});
// 16 dolly-zoom dutch 9 hours
shot(15,t=>{hideAll();duo(38.75,0.5,41.05,0.0,0.35,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,lantern);pointAt(cur,V(44.6,6,-13),'Left');
 camMove(t,15,V(40,2.9,7.9),V(40,3.9,9.4),V(40.1,1.7,-3.4),V(40.1,1.65,-3.9),50,0.045,36);shadowR=15;cardAt=['9 HOURS!',310,110,'#ffe36b']});
// 17 whip phone
shot(16,t=>{hideAll();duo(39.15,-0.45,40.75,-1.05,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 holdProp(cur,phone,0,1.0,0.46);
 whipCam(t,16,V(38.0,1.75,3.8),V(41.9,1.65,3.4),V(39.4,1.55,-2.0),V(40.3,1.55,-2.1));shadowR=10;cardAt=['MY PHONE DIES FASTER',290,76,'#ffffff']});
// 18 hero low beacon
shot(17,t=>{hideAll();duo(79.35,-0.45,80.9,-1.1,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,lantern);pointAt(cur,V(81.6,6,-13),'Left');
 camMove(t,17,V(80.1,1.08,4.65),V(80.1,1.24,3.9),V(80.15,1.6,-2.3),V(80.15,1.65,-2.6),45);shadowR=11;cardAt=['THE SAILORS BEACON',292,84,'#ffe36b']});
// 19 crane cloud-to-cloud
shot(18,t=>{hideAll();duo(78.7,0.65,80.95,0.1,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(81.6,7,-13));holdProp(cur,clipboard);
 camMove(t,18,V(80,4.5,8.6),V(80,2.6,6.1),V(80,1.7,-3.6),V(80,1.75,-4.1),50);shadowR=15;cardAt=['CLOUD TO CLOUD',298,94,'#7fe8d8']});
// 20 OTS lighthouse
shot(19,t=>{hideAll();duo(79.15,-0.4,80.85,-0.95,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');
 pointAt(cur,V(81.6,6,-13),'Left');holdProp(elias,lantern);
 camMove(t,19,V(78.0,1.7,3.6),V(78.35,1.62,2.9),V(80.1,1.58,-2.2),V(80.0,1.58,-2.4),44);shadowR=10;cardAt=['ITS OWN LIGHTHOUSE?',290,80,'#ffffff']});
// 21 hero close callback
shot(20,t=>{hideAll();duo(-0.5,-0.35,0.85,-1.25,0.3,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,lantern);
 camMove(t,20,V(0.2,1.05,3.5),V(0.05,1.2,2.85),V(0.05,1.68,-1.9),V(0.08,1.74,-2.15),45);shadowR=11;cardAt=['GEOGRAPHY RELOADS IT',290,80,'#ffe36b']});
// 22 pull-back payoff crowd
shot(21,t=>{hideAll();duo(-0.85,0.5,0.95,0.0,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.3,6.9),V(0,3.7,9.2),V(0,1.85,-3.2),V(0,1.78,-4.0),50,0,37);shadowR=15;cardAt=['300 NIGHTS!',300,104,'#ffe36b']});
// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['lake','flashes','lightning','hundred','nights','storms','appointments','because','warm','crashes','mountain','winds','nasa','ninety-seven','storm','schedule','maracaibo','catatumbo','river','satellites','thirty-three','flashes','square','kilometer','anywhere','earth','highest','density','measured','mountains','basin','trapped','soup','caribbean','funnels','rises','converge','clouds','arguing','twenty-eight','minute','nine','hours','phone','sailors','beacon','cloud','lighthouse','magic','geography','reloads','nightly','subscribe']);
function caption(t){let w=null,i=-1;for(let k=0;k<ALLW.length;k++)if(t>=ALLW[k].t-0.02){w=ALLW[k];i=k}
 if(!w)return;const nx=ALLW[i+1],end=nx?Math.min(nx.t-0.02,w.e+0.35):w.e+0.35;if(t>end)return;
 const txt=w.w.replace(/["“”]/g,'');const S=WW/1080,p=backOut((t-w.t+0.02)/0.12);
 og.save();og.translate(WW/2,HH*0.72);og.scale(S*(0.82+0.18*p),S*(0.82+0.18*p));
 og.font='104px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';
 const k=Math.min(1,840/og.measureText(txt).width);og.scale(k,k);og.lineWidth=22;og.strokeStyle='#000';og.strokeText(txt,0,0);
 og.fillStyle=KEYWORDS.has(txt.toLowerCase().replace(/[^a-z-]/g,''))?'#ffe14d':'#ffffff';og.fillText(txt,0,0);og.restore()}
function cardDraw(t){if(!cardAt)return;const[text,y,sz,colr]=cardAt;const S=WW/1080;og.save();og.translate(WW/2,y*S);og.scale(S,S);og.rotate(-0.03);
 og.font=`${sz}px Anton, sans-serif`;og.textAlign='center';og.textBaseline='middle';og.lineJoin='round';og.lineWidth=sz*0.2;og.strokeStyle='#000';og.strokeText(text,0,0);og.fillStyle=colr;og.fillText(text,0,0);og.restore()}
function bangDraw(t){if(!bangAt)return;const p=bangAt.clone().project(camera);if(p.z>1)return;const x=(p.x+1)/2*WW,y=(1-p.y)/2*HH,S=WW/1080,s=1+0.08*Math.sin(t*30);
 og.save();og.translate(x,y);og.scale(S*s,S*s);og.font='120px Anton, sans-serif';og.textAlign='center';og.textBaseline='middle';og.lineWidth=18;og.strokeStyle='#000';og.strokeText('!',0,0);og.fillStyle='#ffe14d';og.fillText('!',0,0);og.restore()}

// Gerbang dialog 02:38: pembicara medium-closeup (wajah >=18% lebar / badan >=55%), wajah utuh margin aman.
const CHARMAP={elias,cur};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 const need=dist>dNeed||Math.abs(hn0.x)>0.58||hn0.y>0.72||hn0.y<-0.35;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.30;look(pos,upper,fov,(window.__cam&&window.__cam.roll)||0)}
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
 if(talking(li,t)){if(sp==='elias'&&elias.root.visible)face(elias,'talk');if(sp==='cur'&&cur.root.visible)face(cur,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.32});
 bolts.forEach((b,k)=>{const cyc=(t*0.9+k*0.37)%1;const on=cyc<0.34||(cyc>0.44&&cyc<0.58);const fade=on?1:0;b.g.visible=fade>0.03;b.mats.forEach(m=>m.opacity=0.25+0.75*Math.max(0,fade))});
 flash.intensity=bolts.reduce((s,b)=>s+(b.g.visible?2.2:0),0);
 lanternGlow.intensity=5+Math.sin(t*11)*0.7;
 arrows.forEach((a,k)=>{a.position.x=a.userData.x0+Math.sin(t*1.7+k)*0.22;a.position.y=a.userData.y0+Math.sin(t*2.3+k*1.4)*0.08});
 clouds.forEach((c,k)=>{c.position.x=c.userData.x0+Math.sin(t*0.35+k*1.1)*0.35});
 floaters.forEach(o=>{o.g.position.y=o.y0+Math.sin(t*1.6+o.ph)*0.055;o.g.rotation.z=Math.sin(t*1.3+o.ph)*0.012});
 dusts.forEach(o=>{o.d.position.x=o.x0+Math.sin(t*0.9+o.ph)*1.4;o.d.position.y+=Math.sin(t*2.2+o.ph)*0.0015});
 bolls.forEach(o=>{o.b.position.y=o.y0+Math.sin(t*2.0+o.ph)*0.018});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
