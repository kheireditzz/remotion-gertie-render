
// Video 170 Blood Falls — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Mara vs doubter Bram). TANPA Tommy/Raka.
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
renderer.toneMappingExposure=0.97;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.05;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17120e',flatCloth:true,noodle:true,mitten:true};
const elias=SR.build({...base,jacket:'#d93a2b',jacket2:'#a32418',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['vest','#7e1a0c'],hat:'cap',hatCol:'#e07a1e'});
const cur=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#16304e'],hat:'beret',hatCol:'#16304e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[elias,cur,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
// bayangan kontak kaki wajib terlihat (mandat 13 Des 2026): blob gelap di bawah tiap karakter
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.55,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.28,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
function holdBoth(c,P){arm(c,'Left',P.clone().add(V(0.09,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(V(-0.09,0,0)),dirW(c,-1,-0.5,0))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
// materials — Blood Falls ref: dinding es putih-biru bercrevasse, kerucut oranye-merah, moraine cokelat, danau beku abu-abu
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texIce=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c2d3dc';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.fillStyle=['#d4e2e8','#aec4d0','#9ab4c2','#e2ecf0'][i%4];const y=rnd()*h;g.fillRect(0,y,w,4+rnd()*16)}
 for(let i=0;i<22;i++){g.strokeStyle='rgba(52,86,116,.5)';g.lineWidth=2+rnd()*4;g.beginPath();let x=rnd()*w,y=rnd()*h*0.4;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-0.5)*60;y+=40+rnd()*50;g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<300;i++){g.fillStyle=['#ffffff','#7e97a8'][i%2];g.globalAlpha=0.25;g.fillRect(rnd()*w,rnd()*h,3+rnd()*14,2)}g.globalAlpha=1},3,1.4);
const texLake=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#77828a';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['#68747c','#87929a','#5d686f','#98a2a8'][i%4];g.fillRect(rnd()*w,rnd()*h,5,3)}
 g.strokeStyle='rgba(220,235,242,.5)';for(let i=0;i<26;i++){g.lineWidth=1.5;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-0.5)*130;y+=(rnd()-0.5)*130;g.lineTo(x,y)}g.stroke()}},8,8);
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e4a38';g.fillRect(0,0,w,h);
 for(let i=0;i<220;i++){g.fillStyle=['#6e5844','#4e3c2c','#7d6750','#3e3024'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,18+rnd()*46,10+rnd()*24,rnd()*3,0,7);g.fill()}},5,2);
const texStain=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a83218');gr.addColorStop(0.45,'#82220f');gr.addColorStop(1,'#571208');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){g.fillStyle=['#b84a22','#7e1e0c','#460e06','#c96a30'][i%4];g.globalAlpha=0.5;g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*16,6+rnd()*26,0,0,7);g.fill()}g.globalAlpha=1});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={ice:mat('#ffffff',0.62,0,texIce),ice2:mat('#9fb6c4',0.7),ice3:mat('#7e97a8',0.75),snow:mat('#c8d4da',0.9),
 lake:mat('#ffffff',0.55,0,texLake),rock:mat('#ffffff',1,0,texRock),rock2:mat('#4e3c2c',1),stain:mat('#ffffff',0.85,0,texStain),
 red:mat('#b02a12',0.6),red2:mat('#e85a1e',0.55),darkred:mat('#6e160a',0.7),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#2c2622',0.9),white:mat('#e8e2d4',0.7),
 tent:mat('#e07a1e',0.85),tent2:mat('#c9b896',0.95),teal:mat('#1e6a74',0.35),brine:new THREE.MeshStandardMaterial({color:'#2a9ab0',roughness:0.25,emissive:'#0e4a5a',emissiveIntensity:0.7}),
 metal:mat('#7a8288',0.45,0.7),glass:new THREE.MeshStandardMaterial({color:'#cfe8f2',transparent:true,opacity:0.35,roughness:0.12}),
 salt:mat('#f2ead8',0.5),flag:mat('#d93a2b',0.8)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#33587e');gr.addColorStop(0.55,'#6e94b2');gr.addColorStop(1,'#e8c9a0');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const droplets=[],microbes=[],flags=[];
let bottleLiquid=null,streamMesh=null,brinePocket=null;
function glacierWall(parent,cx=0,cz=-6.2,W=24,H=7.2){
 const g=new THREE.Group();g.position.set(cx,0,cz);parent.add(g);
 box(W,H,2.2,M.ice,0,H/2,0,g);
 for(let i=0;i<16;i++){const b=mesh(new THREE.DodecahedronGeometry(0.5+rnd()*0.9),i%2?M.ice2:M.snow,-W/2+rnd()*W,H+0.15,-0.4+rnd()*0.8,g);b.scale.y=0.55}
 // Blood Falls ASLI (ref-photos): kipas noda karat irregular melebar ke bawah dari celah es,
 // streak basah gelap merah-coklat di dinding es putih-biru — tekstur alpha, BUKAN kerucut/pohon.
 const stainTex=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);
  const cols=['#6e180a','#82220f','#571208','#93280f','#7e1e0c','#4a1006'];
  for(let i=0;i<90;i++){const spread=(i/89-0.5)*2,x0=w/2+spread*26,x1=w/2+spread*(150+rnd()*80);
   g.strokeStyle=cols[i%6];g.globalAlpha=0.5+rnd()*0.5;g.lineWidth=3+rnd()*13;g.lineCap='round';
   g.beginPath();g.moveTo(x0,-6);g.quadraticCurveTo((x0+x1)/2+(rnd()-0.5)*36,h*0.5,x1,h*(0.72+rnd()*0.28));g.stroke();}
  for(let i=0;i<260;i++){g.fillStyle=cols[i%6];g.globalAlpha=0.35+rnd()*0.5;
   const yy=rnd()*h,xx=w/2+(rnd()-0.5)*(60+yy*0.62);g.beginPath();g.ellipse(xx,yy,2+rnd()*9,4+rnd()*20,0,0,7);g.fill();}
  g.globalAlpha=1;});
 stainTex.wrapS=stainTex.wrapT=THREE.ClampToEdgeWrapping;
 const stainPlane=mesh(new THREE.PlaneGeometry(3.6,2.85),new THREE.MeshStandardMaterial({map:stainTex,transparent:true,roughness:0.3,metalness:0.05,polygonOffset:true,polygonOffsetFactor:-2}),0.9,1.32,1.13,g);
 stainPlane.castShadow=false;stainPlane.receiveShadow=false;
 const wet=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:0.18,metalness:0.05});
 [[0.9,0.035],[0.68,0.025],[1.14,0.028]].forEach(([x,r])=>{
   const rv=cyl(r,r*1.5,2.3,wet('#5e1408'),x,1.45,1.16,g,8);rv.scale.z=0.45;rv.castShadow=false;});
 for(let i=0;i<6;i++){const ic=mesh(new THREE.ConeGeometry(0.035+rnd()*0.03,0.26+rnd()*0.34,8),M.snow,0.4+rnd()*1.0,2.8,1.2,g);ic.rotation.x=Math.PI;ic.castShadow=false;}
 const pool=cyl(1.35,1.65,0.06,wet('#471106'),0.9,0.04,2.75,g,26);pool.scale.z=0.55;pool.castShadow=false;
 const pool2=cyl(0.85,1.05,0.06,wet('#5e1408'),1.7,0.045,3.65,g,22);pool2.scale.z=0.52;pool2.castShadow=false;
 const pool3=cyl(0.62,0.82,0.05,wet('#6e180a'),0.18,0.035,3.4,g,20);pool3.scale.z=0.48;pool3.castShadow=false;
 streamMesh=cyl(0.05,0.07,1.15,new THREE.MeshStandardMaterial({color:'#c22e12',roughness:0.3,emissive:'#5e1208',emissiveIntensity:0.5}),0.9,2.0,1.48,g,10);
 // celah es sumber tetes
 box(0.5,0.16,0.2,M.dark,0.9,2.62,1.3,g);
 for(let i=0;i<5;i++){const d=sph(0.05,new THREE.MeshStandardMaterial({color:'#e8a08a',roughness:0.15,emissive:'#7e1a0c',emissiveIntensity:0.08}),0.9,2.5,1.52,g);d.scale.y=1.5;droplets.push({d,ph:i/5})}
 // moraine cokelat di kaki
 for(let i=0;i<34;i++){const r=mesh(new THREE.DodecahedronGeometry(0.22+rnd()*0.55),i%3?M.rock:M.rock2,-W/2+0.5+rnd()*(W-1),0.22,1.7+rnd()*1.5,g);r.rotation.set(rnd()*3,rnd()*3,0);r.scale.y=0.7}
 return g}
function mountain(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const m=mesh(new THREE.ConeGeometry(6.5,6.2,7),M.rock,0,3.1,0,g);m.scale.z=0.55;
 const cap=mesh(new THREE.ConeGeometry(2.2,2.1,7),M.snow,0,5.6,0,g);cap.scale.z=0.55;
 for(let i=0;i<10;i++){const r=mesh(new THREE.DodecahedronGeometry(0.5+rnd()*0.8),M.rock2,-4.5+rnd()*9,0.4,1.6+rnd()*1.2,g);r.scale.y=0.65}
 return g}
function tent(parent,x,z,ry=0,material=null,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const t=mesh(new THREE.ConeGeometry(1.25,1.5,4),material||M.tent,0,0.75,0,g);t.rotation.y=Math.PI/4;t.scale.z=0.82;
 box(0.52,0.78,0.06,M.dark,0,0.4,0.88,g);cyl(0.03,0.03,0.7,M.wood,0,1.75,0,g,8);
 const f=box(0.44,0.26,0.03,M.flag,0.24,1.95,0,g);flags.push(f);return g}
function crate(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.78,0.58,0.58,M.wood2,0,0.29,0,g);box(0.84,0.09,0.64,M.wood,0,0.6,0,g);
 box(0.84,0.08,0.06,M.wood,0,0.3,0.31,g);return g}
function barrel(parent,x,z,col='#2a5a8e'){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 cyl(0.3,0.3,0.85,mat(col,0.6,0.3),0,0.43,0,g,16);
 const r1=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,0.68,0,g);r1.rotation.x=Math.PI/2;
 const r2=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,0.2,0,g);r2.rotation.x=Math.PI/2;return g}
function bottle(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const body=cyl(0.16,0.17,0.52,M.glass,0,0.26,0,g,16);body.castShadow=false;
 bottleLiquid=cyl(0.135,0.145,0.4,new THREE.MeshStandardMaterial({color:'#cfe4ea',roughness:0.25}),0,0.22,0,g,14);
 cyl(0.07,0.1,0.16,M.glass,0,0.6,0,g,12);cyl(0.075,0.075,0.07,M.red,0,0.7,0,g,12);return g}
function sampleTable(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 box(2.6,0.14,1.1,M.wood2,0,0.92,0,g);for(const sx of[-1.1,-0.4,0.4,1.1])box(0.13,0.92,0.9,M.wood,sx,0.46,0,g);
 bottle(g,0.42,0.99,0.3,1.45);
 for(let i=0;i<3;i++){const b=cyl(0.09,0.1,0.34,M.glass,0.05+i*0.3,1.16,-0.22,g,12);
  cyl(0.075,0.08,0.24,mat(['#c22e12','#e85a1e','#7e1a0c'][i],0.4),0.05+i*0.3,1.12,-0.22,g,10)}
 // mikroskop
 // mikroskop compound asli: base tapal, stage+slide, arm, turret 3 objektif, tabung miring, eyepiece, knob fokus
 box(0.46,0.07,0.32,M.dark,-0.85,1.03,0.05,g);box(0.4,0.05,0.34,M.metal,-0.85,1.24,0.05,g);
 box(0.2,0.015,0.09,M.glass,-0.85,1.275,0.05,g);sph(0.028,new THREE.MeshStandardMaterial({color:'#7fe8a8',emissive:'#1e7a4a',emissiveIntensity:1.4}),-0.85,1.29,0.05,g);
 const armM=mesh(new THREE.TorusGeometry(0.3,0.045,8,18,Math.PI*0.85),M.dark,-0.68,1.42,0.05,g);armM.rotation.z=-0.5;
 cyl(0.05,0.06,0.34,M.metal,-0.85,1.12,0.05,g,10);
 const tur=cyl(0.11,0.11,0.06,M.metal,-0.85,1.44,0.05,g,14);
 for(let i=0;i<3;i++){const a=i/3*6.28;const ob=cyl(0.028,0.038,0.14,M.bronze||M.metal,-0.85+Math.cos(a)*0.07,1.36,0.05+Math.sin(a)*0.07,g,8);}
 const tube=cyl(0.065,0.085,0.6,M.dark,-0.95,1.72,0.05,g,12);tube.rotation.z=0.48;
 cyl(0.05,0.05,0.18,M.metal,-1.11,1.98,0.05,g,10).rotation.z=0.48;
 cyl(0.062,0.062,0.05,M.dark,-1.16,2.05,0.05,g,10).rotation.z=0.48;
 for(const sd of[-1,1]){const kb=cyl(0.06,0.06,0.04,M.dark,-0.66,1.3,0.05+sd*0.1,g,12);kb.rotation.x=Math.PI/2;}
 const dish=cyl(0.24,0.24,0.05,M.glass,0.35,1.02,0.32,g,18);
 for(let i=0;i<14;i++){const mb=sph(0.035,new THREE.MeshStandardMaterial({color:'#7fe8a8',emissive:'#1e7a4a',emissiveIntensity:1.2}),0.35+(rnd()-0.5)*0.34,1.07,0.32+(rnd()-0.5)*0.34,g);microbes.push({b:mb,ph:rnd()*6.28,y0:1.07})}
 return g}
// SET A kaki gletser + Lake Bonney
const glacier=new THREE.Group();scene.add(glacier);
{const fl=mesh(new THREE.CircleGeometry(34,44),M.lake,0,-0.02,2,glacier);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 glacierWall(glacier,0,-6.2);
 mountain(glacier,-14.5,-11,1.25,0.4);mountain(glacier,14.5,-11.5,1.4,-0.35);mountain(glacier,-19,-6,0.95,0.7);mountain(glacier,19.5,-5,1.0,-0.7);
 tent(glacier,-5.6,-1.6,0.5);tent(glacier,-7.1,-3.2,0.9,M.tent2,0.9);tent(glacier,6.4,-2.2,-0.6,M.tent,0.95);
 crate(glacier,-4.2,-0.6,0.4);crate(glacier,-3.5,-1.1,-0.3,0.85);crate(glacier,5.2,-0.9,0.2);
 barrel(glacier,4.5,-1.7,'#d93a2b');barrel(glacier,5.15,-2.0,'#2a5a8e');barrel(glacier,-6.3,-0.4,'#e07a1e');
 sampleTable(glacier,-3.9,-3.4,0.35);
 board('NOT BLOOD!',6.1,3.05,-4.7,-0.16,0.88,glacier,'BLOOD FALLS');
 board('TAYLOR GLACIER',-6.6,2.9,-5.1,0.22,0.82,glacier,'LAKE BONNEY');
 board('ALGAE?',6.8,2.2,-0.8,-0.85,0.85,glacier,'OR RUST?');
 board('IRON OXIDES',-6.9,2.3,-0.9,0.85,0.9,glacier,'PROVED');
 for(let i=0;i<8;i++){const fx=i<4?-7.6+i*0.85:5.2+(i-4)*0.85;cyl(0.04,0.04,1.0,M.wood,fx,0.5,1.9,glacier,7);
  const f=box(0.3,0.19,0.025,i%2?M.flag:mat('#f2cf2c',0.8),fx+0.16,0.92,1.9,glacier);flags.push(f)}
 for(let i=0;i<40;i++){let rx=-10+rnd()*20,rz=-3.4+rnd()*7;if(Math.abs(rx)<2.6&&rz>-1.6)rz=-1.6-rnd()*1.8;const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.4),i%3?M.rock:M.ice2,rx,0.14,rz,glacier);r.scale.y=0.6;r.rotation.y=rnd()*3}
 // sled sampel
 const sled=new THREE.Group();sled.position.set(3.4,0,0.9);sled.rotation.y=-0.5;glacier.add(sled);
 box(1.7,0.09,0.62,M.wood2,0,0.3,0,sled);for(const sz of[-0.26,0.26])box(1.95,0.07,0.09,M.metal,0,0.1,sz,sled);
 crate(sled,-0.4,0,0.1,0.8);barrel(sled,0.45,0,'#2a5a8e');}
// botol sampel DIPEGANG dua mitten Mara (shot 5 & 14) — kontak gagang, ikut tangan
const heldBottle=bottle(glacier,0,0,0,0.68);heldBottle.visible=false;window.__heldBottle=heldBottle;
function holdBottle(c){heldBottle.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.48);P.y=0.6;
 heldBottle.position.copy(P);heldBottle.rotation.y=c.root.rotation.y;
 arm(c,'Left',P.clone().addScaledVector(sd,0.16).add(V(0,0.3,0)),dirW(c,1,-0.4,0.3));
 arm(c,'Right',P.clone().addScaledVector(sd,-0.16).add(V(0,0.3,0)),dirW(c,-1,-0.4,0.3));}
// SET B cutaway bawah es x+40 (ref3 skema NSF)
const under=new THREE.Group();under.position.x=40;scene.add(under);
{const pl=new THREE.PointLight('#ffd9a8',17,34,1.6);pl.position.set(40,4.5,1.5);scene.add(pl)}
{const fl=mesh(new THREE.CircleGeometry(32,40),mat('#8a7358',1),0,-0.05,0,under);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(19,4.6,2.4,M.ice,0,5.6,-6.4,under);
 box(19,1.7,2.6,M.rock,0,0.85,-6.4,under);
 for(let i=0;i<16;i++){const r=mesh(new THREE.DodecahedronGeometry(0.18+rnd()*0.35),M.rock2,-9+rnd()*18,1.72,-5.6+rnd()*0.6,under);r.scale.y=0.6}
 brinePocket=sph(2.6,M.brine,0,2.35,-6.0,under);brinePocket.scale.set(1.55,0.44,0.5);
 const bp2=sph(1.4,M.brine,-4.4,2.25,-6.0,under);bp2.scale.set(1.3,0.4,0.5);
 const conduit=cyl(0.17,0.24,3.4,M.red2,3.4,3.9,-5.5,under,12);conduit.rotation.z=-0.42;
 const stainB=mesh(new THREE.ConeGeometry(0.85,2.4,20),M.stain,4.55,5.1,-5.15,under);stainB.scale.z=0.14;stainB.castShadow=false;
 for(let i=0;i<44;i++){const mb=sph(0.1+rnd()*0.08,new THREE.MeshStandardMaterial({color:i%3?'#7fe8a8':'#ffe36b',emissive:i%3?'#1e7a4a':'#8a6a10',emissiveIntensity:1.3}) ,-4.2+rnd()*8.4,1.95+rnd()*0.8,-4.65+rnd()*0.4,under);microbes.push({b:mb,ph:rnd()*6.28,y0:mb.position.y})}
 for(let i=0;i<20;i++){const sc=mesh(new THREE.OctahedronGeometry(0.16+rnd()*0.2),M.salt,-7.5+rnd()*15,0.25,-3.6+rnd()*2.6,under);sc.rotation.set(rnd()*3,rnd()*3,0)}
 board('400 METRES',-4.7,3.1,-4.2,0.18,1.0,under,'OF ICE');
 board('ANCIENT SEA',4.9,2.9,-4.1,-0.18,0.95,under,'TRAPPED');
 board('Fe + S',-5.9,1.05,-3.7,0.3,0.72,under,'MICROBE ENERGY');
 for(let i=0;i<30;i++){const r=mesh(new THREE.DodecahedronGeometry(0.13+rnd()*0.34),i%3?M.rock:M.ice2,-9+rnd()*18,0.13,-2.8+rnd()*5.5,under);r.scale.y=0.6}
 tent(under,-7.6,-1.4,0.6,M.tent,0.9);crate(under,7.4,-1.6,-0.4);barrel(under,6.6,-2.2,'#d93a2b');
 mountain(under,-13.5,-10,1.1,0.4);mountain(under,13.5,-10.5,1.2,-0.4);}
// SET C kamp ekspedisi 1911 x-40
const camp=new THREE.Group();camp.position.x=-40;scene.add(camp);
{const fl=mesh(new THREE.CircleGeometry(32,40),M.lake,0,-0.02,2,camp);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 glacierWall(camp,0,-6.8,22,6.6);
 mountain(camp,-14,-11,1.2,0.4);mountain(camp,14,-11,1.3,-0.35);
 tent(camp,-4.8,-1.8,0.5,M.tent2,1.15);tent(camp,-6.8,-3.4,0.9,M.tent2,1.0);tent(camp,5.6,-2.4,-0.6,M.tent2,1.05);tent(camp,7.3,-0.8,-0.9,M.tent,0.9);
 crate(camp,-3.4,-0.7,0.4);crate(camp,-2.7,-1.3,-0.2,0.9);crate(camp,4.2,-1.0,0.3);crate(camp,4.9,-0.4,-0.4,0.8);
 barrel(camp,3.4,-1.9,'#7a4c28');barrel(camp,-5.9,-0.5,'#4e3c2c');
 board('1911',-3.8,2.8,-4.8,0.16,1.05,camp,'GRIFFITH TAYLOR');
 board('RED ALGAE?',4.4,2.6,-4.8,-0.16,0.95,camp,'FIRST GUESS');
 const sled=new THREE.Group();sled.position.set(0.6,0,0.8);sled.rotation.y=0.35;camp.add(sled);
 box(2.1,0.09,0.7,M.wood2,0,0.32,0,sled);for(const sz of[-0.3,0.3])box(2.4,0.07,0.09,M.wood,0,0.1,sz,sled);
 crate(sled,-0.55,0,0.1,0.85);crate(sled,0.35,0,-0.15,0.75);
 cyl(0.04,0.04,2.6,M.wood,-1.6,1.3,-2.2,camp,8);
 const uf=box(0.95,0.58,0.03,mat('#2a3a6e',0.85),-1.1,2.3,-2.2,camp);flags.push(uf);
 for(let i=0;i<30;i++){const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.38),i%3?M.rock:M.ice2,-10+rnd()*20,0.14,-3.2+rnd()*6.5,camp);r.scale.y=0.6}}
// camera + shots (elias=Mara hero, cur=Bram doubter)
let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg)}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0){const u=eio(prog(t,li));dofAp=fov>=50?0.0022:0.005;look(vl(pa,pb,u),vl(ta,tb,u),fov,roll)}
// KAMERA PERSIS SKILL claude-3d-animated-shorts (mandat Kondo 13 Des 2026): crane-down 24-28mm,
// hero low-angle 38mm push-in DOF dangkal, OTS insert, ECU snap-zoom, whip-pan 0,28dtk+roll, dolly-zoom Dutch.
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camCrane(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,eio(u)),vl(ta,tb,eio(u)),lerp(52,33,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w+0.06*eio(u));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;if(window.__heldBottle)window.__heldBottle.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.3,0.35,1.65,-1.45,0.35,-0.65);idle(elias,t);idle(cur,t);pointAt(elias,V(0.9,2.2,-4.6));face(elias,'grin');face(cur,'calm');
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.7+i*1.1,-2.6-i*0.6,-0.5);idle(c,t);face(c,'wide')});
 camHero(t,0,V(-0.02,1.02,4.4),V(-0.05,1.12,3.85),V(0.02,1.3,-1.4),V(0.05,1.35,-1.6));shadowR=11;cardAt=['NOT BLOOD!',300,116,'#ffe36b']});
shot(1,t=>{hideAll();duo(-0.9,-1.1,0.85,-0.3,-0.5,2.3);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');pointAt(cur,V(0.9,2.0,-4.6),'Left');
 camOTS(t,1,V(2.0,1.6,2.7),V(1.75,1.55,2.15),V(-0.55,1.22,-2.2),V(-0.6,1.25,-2.5));shadowR=9;bangAt=headC(cur).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(elias,-1.35,-0.55,0.6);idle(elias,t);face(elias,'grin');pointAt(elias,V(0.9,3.1,-4.6));
 place(cur,1.05,-0.95,-0.75);idle(cur,t);face(cur,'wide');
 camSnap(t,2,V(1.2,1.9,5.2),V(0.75,1.82,4.1),V(0.35,1.6,-3.2),V(0.45,1.65,-3.6));shadowR=8;cardAt=['IT RUSTS!',310,112,'#ffe36b']});
shot(3,t=>{hideAll();duo(-1.5,0.7,1.2,0.2,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(0.9,2.4,-5));
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.4+i*0.5,-2.2-i*0.9,0.4);idle(c,t);face(c,'calm')});
 camCrane(t,3,V(0.4,5.4,10.8),V(0.1,2.9,7.0),V(0,1.55,-3.4),V(0,1.65,-3.8));shadowR=15});
shot(4,t=>{hideAll();duo(-1.3,-0.8,0.8,-0.35,0.55,-0.85);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camWhip(t,4,V(-2.7,1.5,3.9),V(2.0,1.5,3.7),V(-1.15,1.3,-1.2),V(0.7,1.3,-1.2));shadowR=10});
shot(5,t=>{hideAll();place(elias,-2.6,-2.2,0.65);idle(elias,t);face(elias,'grin');holdBottle(elias);
 place(cur,-1.15,-1.7,-0.8);idle(cur,t);face(cur,'wide');
 camSnap(t,5,V(-0.35,1.8,2.1),V(-0.95,1.7,1.05),V(-2.7,1.2,-2.4),V(-2.85,1.25,-2.6));shadowR=8;cardAt=['CLEAR → RED',305,100,'#ffe36b']});
shot(6,t=>{hideAll();duo(-41.6,-0.6,-38.7,-1.0,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-39.1,2.2,-5.4));
 crowd.slice(0,4).forEach((c,i)=>{place(c,-43.4+i*1.6,-3.9-(i%2)*0.8,0.25);idle(c,t);face(c,'calm')});
 camCrane(t,6,V(-39.6,5.2,10.4),V(-40,2.7,6.8),V(-40,1.5,-3),V(-40,1.6,-3.4));shadowR=14});
shot(7,t=>{hideAll();duo(-1.15,-1.1,0.7,-0.4,-0.55,2.55);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camDollyZoom(t,7,V(1.85,1.45,2.7),V(2.35,1.6,4.1),V(0,1.22,-1.6),V(-0.1,1.25,-1.8));shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['IRON OXIDES',300,100,'#ffe36b']});
shot(8,t=>{hideAll();place(elias,-1.2,-0.6,0.55);idle(elias,t);face(elias,'grin');pointAt(elias,V(0.9,3.2,-4.6));
 place(cur,1.25,-1.3,-0.75);idle(cur,t);face(cur,'wide');
 camOTS(t,8,V(2.15,1.7,2.3),V(1.85,1.65,1.75),V(-0.65,1.45,-2.6),V(-0.55,1.5,-2.9));shadowR=9});
shot(9,t=>{hideAll();duo(38.5,0.6,40.9,0.0,0.55,-0.75);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,2.5,-5.2));
 camCrane(t,9,V(40.4,5.2,10.6),V(40.1,2.8,6.8),V(40,1.9,-3.6),V(40,1.95,-4.0));shadowR=14;cardAt=['400 METRES',300,104,'#7fe8d8']});
shot(10,t=>{hideAll();duo(38.8,-0.7,40.6,-1.2,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camWhip(t,10,V(37.6,1.6,3.9),V(42.2,1.6,3.7),V(38.7,1.45,-1.4),V(40.5,1.45,-1.4));shadowR=10;bangAt=headC(cur).add(V(0.3,0.55,0))});
shot(11,t=>{hideAll();duo(38.6,-0.5,40.8,-1.1,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,2.45,-5));
 camSnap(t,11,V(39.0,2.2,5.2),V(39.4,2.05,3.9),V(40,1.9,-3.4),V(40,1.95,-3.8));shadowR=11;cardAt=['2–3× SEAWATER',295,92,'#ffe36b']});
shot(12,t=>{hideAll();duo(38.7,0.4,40.8,-0.2,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,2.45,-5.2));
 crowd.slice(0,2).forEach((c,i)=>{place(c,42.6+i*1.1,-2.4-i*0.7,-0.6);idle(c,t);face(c,'wide')});
 camCrane(t,12,V(40,2.4,7.2),V(40,4.6,10.8),V(40,1.9,-3.8),V(40,1.85,-4.2));shadowR=15;cardAt=['MILLIONS OF YEARS',290,84,'#ffe36b']});
shot(13,t=>{hideAll();duo(38.9,-0.8,40.7,-1.3,0.55,-0.75);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camWhip(t,13,V(37.7,1.7,4.0),V(42.3,1.7,3.8),V(38.8,1.5,-1.5),V(40.6,1.5,-1.5));shadowR=10});
shot(14,t=>{hideAll();place(elias,-2.7,-2.1,0.65);idle(elias,t);face(elias,'grin');holdBottle(elias);
 place(cur,-1.2,-1.6,-0.8);idle(cur,t);face(cur,'wide');
 camSnap(t,14,V(-0.45,1.85,2.2),V(-1.05,1.75,1.15),V(-2.8,1.2,-2.4),V(-2.95,1.25,-2.6));shadowR=8;cardAt=['MICROBES!',310,108,'#7fe8a8']});
shot(15,t=>{hideAll();duo(38.6,-0.4,40.8,-1.0,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,2.4,-4.9));
 camOTS(t,15,V(42.3,1.8,2.6),V(41.9,1.75,2.0),V(39.3,1.6,-2.8),V(39.4,1.65,-3.1));shadowR=11;cardAt=['Fe + S ENERGY',295,92,'#ffe36b']});
shot(16,t=>{hideAll();duo(-1.35,-0.7,0.95,-1.1,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(0.9,2.1,-4.6),'Left');
 camWhip(t,16,V(-2.8,1.55,4.0),V(2.1,1.55,3.8),V(-1.2,1.35,-1.3),V(0.85,1.35,-1.3));shadowR=10;cardAt=['ALIVE?',315,112,'#7fe8a8']});
shot(17,t=>{hideAll();duo(-0.55,-0.35,0.95,-1.15,0.35,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(0.9,2.6,-4.8));
 camHero(t,17,V(0.2,0.95,5.2),V(0.05,1.08,4.6),V(0.05,1.42,-2),V(0.08,1.48,-2.3));shadowR=11;cardAt=['ANCIENT SEA',300,104,'#ffe36b']});
shot(18,t=>{hideAll();duo(-1.5,-0.6,1.35,-1.2,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(0.9,2.9,-4.6));
 camSnap(t,18,V(1.35,2.15,5.2),V(0.85,2.0,3.9),V(0.35,1.9,-3.4),V(0.45,1.95,-3.8));shadowR=10;cardAt=['SEEPS SOMETIMES',295,88,'#ffffff']});
shot(19,t=>{hideAll();duo(-1.15,-0.5,0.95,-1.0,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(0.9,2.1,-4.6),'Left');
 camOTS(t,19,V(-2.5,1.65,2.4),V(-2.15,1.6,1.85),V(0.55,1.4,-2.6),V(0.45,1.45,-2.9));shadowR=10});
shot(20,t=>{hideAll();duo(-0.8,-0.55,1.05,-1.4,0.3,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(0.9,2.2,-4.6));
 camHero(t,20,V(0.2,1.0,4.1),V(0.02,1.12,3.5),V(0,1.5,-1.8),V(0.05,1.55,-2.0));shadowR=11;cardAt=['LIFE IN DARKNESS',295,86,'#7fe8a8']});
shot(21,t=>{hideAll();duo(-0.85,0.5,0.95,0.0,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-0.7-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camCrane(t,21,V(0,2.2,6.4),V(0,4.3,10.2),V(0,1.65,-3),V(0,1.6,-3.8));shadowR=15;cardAt=['BLEEDING GLACIER',295,88,'#ffe36b']});
// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['bleeds','blood','algae','because','iron-rich','rusts','taylor','glacier','bonney','rust','clear','red','bottle','eleven','oxides','ancient','hundred','liquid','salt','seawater','millions','microbes','oxygen','sunlight','iron','sulfur','alive','sea','seeps','waterfall','living','life','darkness','subscribe','bleeding','antarctica','brine','air','water','hide','energy','proof']);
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
const cClear=new THREE.Color('#cfe4ea'),cRed=new THREE.Color('#b02a12');
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='elias'&&elias.root.visible)face(elias,'talk');if(sp==='cur'&&cur.root.visible)face(cur,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 droplets.forEach(o=>{const u=(t*0.55+o.ph)%1;o.d.position.y=2.52-u*1.2;o.d.material.emissiveIntensity=0.05+u*0.35;o.d.scale.set(1-u*0.25,1.5,1-u*0.25)});
 microbes.forEach(o=>{o.b.position.y=o.y0+Math.sin(t*2.4+o.ph)*0.035;const s=1+0.22*Math.sin(t*3.1+o.ph);o.b.scale.setScalar(s)});
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.32});
 if(streamMesh)streamMesh.scale.x=streamMesh.scale.z=0.82+0.28*Math.sin(t*4.3);
 if(brinePocket)brinePocket.scale.y=0.44+0.024*Math.sin(t*1.7);
 if(bottleLiquid){const u=li===5?ease(prog(t,5)):li>5?1:0;bottleLiquid.material.color.copy(cClear).lerp(cRed,u)}
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
