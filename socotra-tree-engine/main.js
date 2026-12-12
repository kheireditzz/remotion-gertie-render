// Video 190 Socotra dragon blood tree — GAYA BARU+MANDAT+Harness2: rigged 3D expressive
// white heads, pear bodies, noodle limbs, mitten hands, two legs+hiking shoes planted on
// limestone, realistic held props (resin vial, magnifier, umbrella, clipboard, fog net,
// seedling pot), dragon trees per ref photos (pale thick trunk, dichotomous tan branches,
// flat spiky green umbrella crown, red resin in natural crack), camera crane/hero/OTS/
// ECU-snap/whip/dolly-Dutch always moving. No music (audio side).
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
const SPEAKER=['layla','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr','omar','layla','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7fa8c4');
scene.fog=new THREE.Fog('#c9bda6',38,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#7a6248',2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.6);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.92;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#1c1c22',flatCloth:true,noodle:true,mitten:true};
const layla=SR.build({...base,jacket:'#0e7a7a',jacket2:'#0a5a5a',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#f2cf2c'});
const omar=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['vest','#8e5a10'],hat:'cap',hatCol:'#a8321e'});
const salim=SR.build({...base,jacket:'#2e7a4a',jacket2:'#1e5a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'beret',hatCol:'#2a3a6e'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[layla,omar,salim,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=190;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// limestone plateau texture (ref: tan cracked rock, scattered stones)
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a88a64';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.fillStyle=['#b89a72','#9a7c56','#c4a87e','#8e7050'][i%4];g.beginPath();
  const cx=rnd()*w,cy=rnd()*h,r=30+rnd()*70;for(let k=0;k<7;k++){const a=k/7*6.28,rr=r*(0.7+rnd()*0.5);k?g.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a)):g.moveTo(cx+rr,cy)}g.closePath();g.fill();
  g.strokeStyle='rgba(90,68,44,.65)';g.lineWidth=3;g.stroke();}
 for(let i=0;i<1600;i++){g.fillStyle=['rgba(230,214,182,.8)','rgba(110,86,58,.7)','rgba(70,54,36,.6)'][i%3];g.fillRect(rnd()*w,rnd()*h,4,3)}},10,10);
// pale cracked bark (ref resin-trunk: grey flaking scales)
const texBark=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b0a696';g.fillRect(0,0,w,h);
 for(let y=0;y<8;y++)for(let x=0;x<6;x++){g.fillStyle=['#b8ae9c','#aca08e','#bfb5a2','#a29682'][(x+y)%4];
  g.beginPath();g.ellipse(x*44+22,y*34+17,21,16,0.3,0,7);g.fill();g.strokeStyle='rgba(96,84,68,.45)';g.lineWidth=2;g.stroke();}
 for(let i=0;i<500;i++){g.fillStyle='rgba(90,76,60,.5)';g.fillRect(rnd()*w,rnd()*h,3,2)}},1,2);
const texLeaf=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2c5230';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.strokeStyle=['rgba(90,150,80,.9)','rgba(40,90,48,.9)','rgba(140,190,110,.7)'][i%3];g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h,a=rnd()*6.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+14*Math.cos(a),y+14*Math.sin(a));g.stroke()}},3,2);
const texAwning=canvasTex(256,128,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#a8321e':'#f2e4c8';g.fillRect(i*32,0,32,h)}},2,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={rock:mat('#ffffff',1,0,texRock),bark:mat('#ffffff',0.95,0,texBark),leafTex:mat('#ffffff',1,0,texLeaf),
 awning:mat('#ffffff',0.9,0,texAwning),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.6,0.2),orange:mat('#e07a1e',0.65,0.2),teal:mat('#0e7a7a',0.65),metal:mat('#8a9298',0.38,0.8),
 steel:mat('#5c646c',0.45,0.75),glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,metalness:0.2,transparent:true,opacity:0.45}),
 branch:mat('#8a6a48',0.95),branch2:mat('#75552f',0.95),leaf:mat('#2e5c34',1),leaf2:mat('#3f7a42',1),
 shrub:mat('#4a7a3a',1),stone:mat('#9a8a72',1),stone2:mat('#7e6e58',1),soil:mat('#6e5138',1),
 wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),terra:mat('#b85c38',0.9),mount:mat('#6a7a8e',1),mount2:mat('#7e8ca0',1),
 resin:new THREE.MeshStandardMaterial({color:'#7e0f14',emissive:'#5c060a',emissiveIntensity:0.55,roughness:0.25}),
 water:new THREE.MeshStandardMaterial({color:'#9fd4e8',emissive:'#4a90b8',emissiveIntensity:0.5,roughness:0.2,transparent:true,opacity:0.9}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#26507c');gr.addColorStop(0.45,'#5a84a4');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
function backdrop(parent){for(let i=0;i<9;i++){const cx=-26+i*6.5+(rnd()-0.5)*3,cy=11+rnd()*4.5,cz=-38-rnd()*16;
  for(let k=0;k<4;k++){const s=sph(1.3+rnd()*1.2,new THREE.MeshBasicMaterial({color:'#efe8d8',fog:false}),cx+k*1.5-2.2,cy+(rnd()-0.5)*0.6,cz,parent);s.scale.y=0.36;s.castShadow=false}}
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(7+rnd()*5,3.2+rnd()*2.2,5),i%2?M.mount:M.mount2,-30+i*10,1.2,-30-rnd()*6,parent);m.castShadow=false}}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e1b14';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function cylBetween(a,b,r,material,parent){const d=b.clone().sub(a),len=d.length();
 const m=mesh(new THREE.CylinderGeometry(r*0.78,r,len,9),material,0,0,0,parent);
 m.position.copy(a.clone().add(b).multiplyScalar(0.5));
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
// dragon blood tree per ref: pale thick trunk, dichotomous tan branches, flat spiky crown
function dragonTree(parent,x,z,s=1,hero=false){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=rnd()*6.28;parent.add(g);
 const trunkH=hero?2.7:2.4;
 const trunk=cyl(0.24,0.38,trunkH,M.bark,0,trunkH/2,0,g,14);trunk.rotation.z=0.04;
 for(let i=0;i<5;i++){const a=i/5*6.28;const root=mesh(new THREE.ConeGeometry(0.16,0.55,8),M.bark,Math.cos(a)*0.42,0.18,Math.sin(a)*0.42,g);root.rotation.z=Math.cos(a)*0.7;root.rotation.x=-Math.sin(a)*0.7}
 if(hero){ // natural crack with dark red resin (never wound on camera)
  const crack=box(0.24,0.55,0.10,mat('#3a2c22',1),0.08,1.15,0.33,g);crack.rotation.z=0.15;
  for(let i=0;i<6;i++){const d=sph(0.05+0.018*(i%3),M.resin,0.0+i*0.03,1.36-i*0.10,0.39,g);d.scale.y=1.5}}
 const tips=[];
 function branch(from,dir,len,r,depth){
  const to=from.clone().add(dir.clone().multiplyScalar(len));
  to.y=Math.min(to.y,trunkH+1.55);
  cylBetween(from,to,r,depth%2?M.branch:M.branch2,g);
  if(depth>=3||r<0.035){tips.push(to);return}
  const n=depth===0?4:2;
  for(let i=0;i<n;i++){
   const a=(i/n)*6.28+rnd()*0.9,spread=depth===0?0.85:0.55;
   const nd=V(dir.x+Math.cos(a)*spread,Math.max(0.35,dir.y-0.18*rnd()),dir.z+Math.sin(a)*spread).normalize();
   branch(to,nd,len*(0.72+rnd()*0.12),r*0.68,depth+1);
  }
 }
 branch(V(0,trunkH,0),V(0.05,1,0.02).normalize(),0.95,0.20,0);
 if(hero){
  for(const p of tips){
   const tuft=mesh(new THREE.IcosahedronGeometry(0.34,1),M.leafTex,p.x,p.y+0.10,p.z,g);
   tuft.scale.set(1.25,0.42,1.25);tuft.rotation.y=rnd()*3;
   const spike=mesh(new THREE.ConeGeometry(0.30,0.34,9),M.leaf2,p.x,p.y+0.24,p.z,g);spike.scale.y=0.8;
  }
 }else{
  let cx=0,cz=0,cy=0;for(const p of tips){cx+=p.x;cz+=p.z;cy=Math.max(cy,p.y)}cx/=tips.length;cz/=tips.length;
  const crown=sph(1.55,M.leafTex,cx,cy+0.12,cz,g);crown.scale.set(1.35,0.30,1.35);
  const crown2=sph(1.15,M.leaf2,cx,cy+0.30,cz,g);crown2.scale.set(1.3,0.26,1.3);
 }
 return g;
}
function bottleTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const b=sph(0.42,M.bark,0,0.62,0,g);b.scale.set(0.85,1.55,0.85);
 cyl(0.10,0.20,0.7,M.bark,0,1.45,0,g,10);
 for(let i=0;i<5;i++){const a=i/5*6.28;cylBetween(V(0,1.75,0),V(Math.cos(a)*0.55,2.15,Math.sin(a)*0.55),0.045,M.branch2,g);
  sph(0.09,M.leaf2,Math.cos(a)*0.55,2.18,Math.sin(a)*0.55,g)}
 return g}
function scatter(parent,n=26){for(let i=0;i<n;i++){const x=-9+rnd()*18,z=-8+rnd()*9.5;
  if(Math.abs(x)<2.2&&z>-2.5)continue;
  const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.34),i%2?M.stone:M.stone2,x,0.10,z,parent);
  r.scale.y=0.65;r.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<16;i++){const x=-9+rnd()*18,z=-8+rnd()*9;
  if(Math.abs(x)<2.4&&z>-2.5)continue;
  const sh=sph(0.30+rnd()*0.30,M.shrub,x,0.22,z,parent);sh.scale.y=0.55}
 for(let i=0;i<20;i++){const x=-8+rnd()*16,z=-6+rnd()*8;
  const tuft=mesh(new THREE.ConeGeometry(0.09,0.26,7),M.shrub,x,0.12,z,parent);tuft.rotation.z=(rnd()-0.5)*0.4}}
const fogBanks=[],droplets=[];
function fogBank(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 for(let i=0;i<5;i++){const f=sph(0.9+rnd()*0.7,new THREE.MeshStandardMaterial({color:'#f2eee4',transparent:true,opacity:0.20,roughness:1,depthWrite:false}),i*1.1-2.2,(rnd()-0.5)*0.3,(rnd()-0.5)*0.8,g);
  f.scale.set(1.5,0.42,1);f.castShadow=false;f.renderOrder=5}
 g.scale.setScalar(s);fogBanks.push({g,x,ph:rnd()*6});return g}
function dripField(parent,cx,cz){for(let i=0;i<22;i++){const d=sph(0.035,M.water,cx+(rnd()-0.5)*3.4,2.6+rnd()*1.4,cz+(rnd()-0.5)*2.2,parent);
 d.scale.y=1.7;d.castShadow=false;droplets.push({m:d,y0:d.position.y,ph:rnd()})}}
function ground(parent){const fl=mesh(new THREE.CircleGeometry(36,48),M.rock,0,-0.02,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;return fl}
// SET A hero plateau x0
const setA=new THREE.Group();scene.add(setA);
{backdrop(setA);ground(setA);
 dragonTree(setA,2.7,-6.8,1.25,true);dragonTree(setA,-3.2,-7.6,1.1,true);
 dragonTree(setA,-5.6,-6.4,1.15);dragonTree(setA,5.8,-6.8,1.25);dragonTree(setA,-8.6,-9.5,1.4);dragonTree(setA,8.8,-10,1.5);
 bottleTree(setA,-3.4,-3.2,0.9);bottleTree(setA,3.8,-2.8,0.75);bottleTree(setA,-6.8,-4.4,1.1);bottleTree(setA,7.0,-4.8,1.0);
 board('DRAGON BLOOD TREE',-3.7,2.6,-3.2,0.32,0.8,setA,'SOCOTRA, YEMEN');
 board('GROWS NOWHERE ELSE',3.9,2.55,-3.3,-0.3,0.8,setA,'ENDEMIC');
 scatter(setA,30);fogBank(setA,-3,4.2,-8.5,0.9);fogBank(setA,4.5,3.8,-8,0.7);dripField(setA,2.7,-6.6);
}
// SET B fog ridge + endemic count x-40
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{backdrop(setB);ground(setB);
 dragonTree(setB,-3.9,-6.8,1.2,true);dragonTree(setB,3.8,-7.2,1.15,true);dragonTree(setB,-8,-8.5,1.5);dragonTree(setB,8.2,-9,1.55);dragonTree(setB,0.4,-9.5,1.2);
 bottleTree(setB,-6.2,-3.4,1.0);bottleTree(setB,6.4,-3.6,0.9);bottleTree(setB,1.8,-3.0,0.7);
 board('825 PLANT SPECIES',-4.4,2.8,-3.5,0.3,0.9,setB,'ON SOCOTRA');
 board('307 NOWHERE ELSE',4.5,2.75,-3.6,-0.3,0.9,setB,'37% ENDEMIC');
 // fog collector frame (real mesh net)
 const fc=new THREE.Group();fc.position.set(2.7,0,-2.2);fc.rotation.y=-0.35;setB.add(fc);
 for(const sd of[-1,1])cyl(0.045,0.055,2.3,M.steel,sd*0.85,1.15,0,fc,8);
 cyl(0.04,0.04,1.8,M.steel,0,2.28,0,fc,8).rotation.z=Math.PI/2;
 const net=mesh(new THREE.PlaneGeometry(1.65,1.7),new THREE.MeshStandardMaterial({color:'#cfd8dc',transparent:true,opacity:0.4,side:THREE.DoubleSide,roughness:0.6}),0,1.42,0,fc);net.castShadow=false;
 box(1.2,0.16,0.3,M.teal,0,0.45,0.1,fc);
 scatter(setB,28);fogBank(setB,0,4.3,-8.5,1.1);fogBank(setB,-5.5,3.9,-8,0.8);fogBank(setB,5.5,4.0,-8.2,0.85);dripField(setB,-3.9,-6.6);dripField(setB,3.8,-7.0);
}
// SET C ancient resin stall x+40
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{backdrop(setC);ground(setC);
 dragonTree(setC,-5.8,-6.6,1.35);dragonTree(setC,6.0,-7.0,1.45);dragonTree(setC,0,-10.5,1.6);
 bottleTree(setC,-3.6,-3.4,0.85);bottleTree(setC,4.2,-3.2,0.95);
 const stall=new THREE.Group();stall.position.set(0,0,-4.4);setC.add(stall);
 box(4.6,0.16,1.5,M.wood2,0,1.05,0,stall);
 for(const [px,pz] of [[-2.1,0.6],[2.1,0.6],[-2.1,-0.6],[2.1,-0.6]])cyl(0.06,0.07,2.9,M.wood,px,1.45,pz,stall,8);
 const awn=box(5.0,0.09,2.1,M.awning,0,2.95,0,stall);awn.rotation.x=0.16;
 for(let i=0;i<7;i++){const jx=-1.8+i*0.6;
  cyl(0.17,0.19,0.52,M.glass,jx,1.4,0.25,stall,12);
  cyl(0.14,0.16,0.34,M.resin,jx,1.31,0.25,stall,12);
  cyl(0.18,0.18,0.09,M.wood,jx,1.71,0.25,stall,12)}
 for(let i=0;i<5;i++){const b=sph(0.16,M.resin,-1.4+i*0.7,1.22,-0.35,stall);b.scale.y=0.75}
 box(0.9,0.6,0.7,M.wood,-2.9,0.3,0.4,stall);box(0.9,0.6,0.7,M.wood2,2.9,0.3,0.4,stall);
 board('DRAGON BLOOD',-4.6,2.8,-3.4,0.3,0.9,setC,'TRADED SINCE ANTIQUITY');
 board('DYE - VARNISH',4.6,2.75,-3.5,-0.3,0.9,setC,'TRADITIONAL MEDICINE');
 scatter(setC,26);fogBank(setC,-4.5,4.1,-8.5,0.8);
}
// SET D seedling nursery payoff x+80
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
function seedling(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.30,0.22,0.42,M.terra,0,0.21,0,g,12);cyl(0.33,0.33,0.09,M.terra,0,0.45,0,g,12);
 cyl(0.27,0.27,0.05,M.soil,0,0.48,0,g,12);
 cyl(0.035,0.055,0.55,M.branch2,0,0.75,0,g,8);
 for(let i=0;i<7;i++){const a=i/7*6.28;const lf=mesh(new THREE.ConeGeometry(0.07,0.5,6),M.leaf2,Math.cos(a)*0.16,1.12,Math.sin(a)*0.16,g);
  lf.rotation.z=Math.cos(a)*0.75;lf.rotation.x=-Math.sin(a)*0.75}
 const guard=cyl(0.52,0.52,1.05,new THREE.MeshStandardMaterial({color:'#b8c4c8',transparent:true,opacity:0.22,side:THREE.DoubleSide,roughness:0.5,metalness:0.6}),0,0.55,0,g,14);
 guard.castShadow=false;
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.52,0.018,6,22),M.steel,0,0.18+i*0.38,0,g);ring.rotation.x=Math.PI/2}
 return g}
{backdrop(setD);ground(setD);
 dragonTree(setD,2.9,-7.6,1.3,true);dragonTree(setD,-3.4,-8.0,1.15,true);dragonTree(setD,-7,-8.5,1.4);dragonTree(setD,7.2,-8.8,1.5);
 bottleTree(setD,-4.4,-4.2,0.9);bottleTree(setD,4.8,-4.4,1.0);
 seedling(setD,-2.6,-2.4,1.0);seedling(setD,-1.3,-2.9,0.85);seedling(setD,1.5,-2.7,0.95);seedling(setD,2.8,-2.3,0.8);seedling(setD,0.2,-3.4,1.1);
 for(let i=0;i<7;i++)cyl(0.05,0.06,1.15,M.wood,-4.5+i*1.5,0.57,-1.55,setD,8);
 cyl(0.02,0.02,9.2,M.steel,0,1.02,-1.55,setD,6).rotation.z=Math.PI/2;
 cyl(0.02,0.02,9.2,M.steel,0,0.62,-1.55,setD,6).rotation.z=Math.PI/2;
 board('PROTECT SEEDLINGS',-4.5,2.8,-3.5,0.3,0.9,setD,'GOATS - DROUGHT - CYCLONES');
 board('VULNERABLE',4.6,2.75,-3.6,-0.3,0.9,setD,'IUCN RED LIST');
 scatter(setD,26);fogBank(setD,3.5,4.2,-8.5,0.85);dripField(setD,2.9,-7.4);
}
// held props — mitten at prop sides (real grip)
const vial=new THREE.Group();scene.add(vial);
{cyl(0.13,0.15,0.52,M.glass,0,0,0,vial,16);
 cyl(0.105,0.125,0.34,M.resin,0,-0.07,0,vial,14);
 cyl(0.14,0.14,0.10,M.wood,0,0.31,0,vial,14);
 box(0.13,0.15,0.02,M.cream,0,-0.08,0.145,vial);}
const magnifier=new THREE.Group();scene.add(magnifier);
{const ring=mesh(new THREE.TorusGeometry(0.26,0.045,10,28),M.metal,0,0.14,0,magnifier);
 const lens=cyl(0.24,0.24,0.02,new THREE.MeshStandardMaterial({color:'#cfe8f2',transparent:true,opacity:0.22,roughness:0.1}),0,0.14,0,magnifier,24);lens.rotation.x=Math.PI/2;
 const handle=cyl(0.045,0.055,0.5,M.wood,0,-0.32,0,magnifier,10);}
const umbrella=new THREE.Group();scene.add(umbrella);
{const canopy=mesh(new THREE.ConeGeometry(0.85,0.42,12,1,true),new THREE.MeshStandardMaterial({color:'#c2182e',roughness:0.7,side:THREE.DoubleSide}),0,0.62,0,umbrella);
 for(let i=0;i<8;i++){const a=i/8*6.28;cylBetween(V(0,0.82,0),V(Math.cos(a)*0.85,0.42,Math.sin(a)*0.85),0.016,M.steel,umbrella)}
 cyl(0.03,0.03,1.25,M.dark,0,0.05,0,umbrella,8);
 const hook=mesh(new THREE.TorusGeometry(0.13,0.032,8,16,Math.PI),M.wood,0.13,-0.58,0,umbrella);hook.rotation.z=Math.PI;
 sph(0.05,M.red,0,0.88,0,umbrella);}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const fogNet=new THREE.Group();scene.add(fogNet);
{for(const sd of[-1,1])cyl(0.03,0.035,0.95,M.steel,sd*0.42,0,0,fogNet,8);
 cyl(0.025,0.025,0.9,M.steel,0,0.47,0,fogNet,8).rotation.z=Math.PI/2;
 const net=mesh(new THREE.PlaneGeometry(0.8,0.85),new THREE.MeshStandardMaterial({color:'#d8e4e8',transparent:true,opacity:0.45,side:THREE.DoubleSide,roughness:0.6}),0,0.02,0,fogNet);net.castShadow=false;
 box(0.55,0.09,0.16,M.teal,0,-0.52,0.04,fogNet);
 for(let i=0;i<5;i++)sph(0.035,M.water,-0.3+i*0.15,-0.3,0.06,fogNet);}
const seedPot=new THREE.Group();scene.add(seedPot);
{cyl(0.24,0.17,0.36,M.terra,0,-0.1,0,seedPot,14);cyl(0.27,0.27,0.08,M.terra,0,0.1,0,seedPot,14);
 cyl(0.21,0.21,0.04,M.soil,0,0.13,0,seedPot,14);
 cyl(0.03,0.045,0.42,M.branch2,0,0.36,0,seedPot,8);
 for(let i=0;i<7;i++){const a=i/7*6.28;const lf=mesh(new THREE.ConeGeometry(0.055,0.4,6),M.leaf2,Math.cos(a)*0.13,0.66,Math.sin(a)*0.13,seedPot);
  lf.rotation.z=Math.cos(a)*0.75;lf.rotation.x=-Math.sin(a)*0.75}}
const PROPS=[vial,magnifier,umbrella,clipboard,fogNet,seedPot];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;prop.scale.setScalar(prop===vial?0.78:prop===magnifier?0.68:prop===seedPot?0.68:prop===umbrella?0.85:prop===fogNet?0.8:0.9);const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===vial?0.17:prop===magnifier?0.10:prop===umbrella?0.08:prop===fogNet?0.46:prop===seedPot?0.28:0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(layla,x1,z1,ry1);place(omar,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['TREE BLEEDS RED!','TREES DO NOT BLEED?','BECAUSE: RED RESIN','SOCOTRA, YEMEN','INSIDE-OUT UMBRELLA!','SURVIVAL MACHINE','ONLY ON THIS ISLAND','ONE FOREST NEXT DOOR?','NOWHERE ELSE ON EARTH','825 PLANT SPECIES','ALL PERFECTLY NORMAL?','307 NOWHERE ELSE','37% ENDEMIC','WHY AN UMBRELLA?','BECAUSE: HARVEST FOG','MIST OVER HIGHLANDS','CATCH WHOLE CLOUDS?','DROPLETS RUN DOWN','DRIPS TO THE ROOTS','SHADES + STEALS CLOUDS','BOTH JOBS, EVERY MORNING','BRANCHES FORK + FORK','REAL DRAGON BLOOD?','TRADED SINCE ANCIENT TIMES','DYE - VARNISH - MEDICINE','NOT PROVEN MAGIC','NEVER WOUND IT','VULNERABLE IN THE WILD','GIANTS LOOK UNSTOPPABLE!','GOATS - DROUGHT - CYCLONES','SEEDLINGS STRUGGLE','BODYGUARDS FOR BABIES?','PROTECT THE SEEDLINGS','THE TREE THAT BLEEDS RED'];
const SETOFF=[0,0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,-40,-40,-40,-40,-40,-40,-40,40,40,40,40,40,80,80,80,80,80,80,0];
// generic shot builder: camera pattern cycles mandat order, speaker large in frame
function makeShot(li){
 const off=SETOFF[li],sp=SPEAKER[li];
 const kind=li===0?'hero':li===2||li===14?'ecu':li===27?'dolly':[3,6,9,15,18,21,30].includes(li)?'crane':[4,7,10,13,19,22,25,28,31].includes(li)?'whip':[1,12,16,24].includes(li)?'ots':li===33?'payoff':'hero';
 return t=>{hideAll();
  const heroFirst=sp!=='omar';
  duo(off+(heroFirst?-0.35:0.85),heroFirst?0.35:-0.55,off+(heroFirst?0.85:-0.35),heroFirst?-0.65:0.35,0.3,-0.45);
  idle(layla,t);idle(omar,t);
  face(layla,sp==='layla'?'grin':'calm');face(omar,sp==='omar'?'shout':'wide');
  const props=[vial,magnifier,vial,clipboard,umbrella,umbrella,clipboard,magnifier,vial,clipboard,magnifier,clipboard,clipboard,umbrella,fogNet,fogNet,fogNet,vial,fogNet,umbrella,vial,clipboard,vial,vial,clipboard,magnifier,vial,clipboard,magnifier,seedPot,seedPot,seedPot,seedPot,vial];
  if(props[li]===umbrella){holdProp(omar,umbrella,0,1.05,0.55);holdProp(layla,clipboard,0,1.0,0.55)}else holdProp(layla,props[li],0,1.0,0.58);
  if(props[li]!==umbrella){if(li%3!==2)holdProp(omar,li%2?clipboard:magnifier,0,0.95,0.52);else wave(omar,t)}
  if(kind==='crane'||kind==='payoff'){
   place(salim,off+2.3,-0.6,-0.45);idle(salim,t);face(salim,'grin');holdProp(salim,seedPot,0,1.05,0.52);
   crowd.slice(0,3).forEach((c,i)=>{place(c,off-3.5+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
  }
  if(kind==='payoff'){wave(layla,t);wave(omar,t);
   place(salim,off+2.2,-0.35,-0.3);idle(salim,t);face(salim,'grin');wave(salim,t+0.3);
   crowd.forEach((c,i)=>{place(c,off-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
  }
  const C=(x,y,z)=>V(off+x,y,z);
  if(kind==='hero')camMove(t,li,C(0.1,0.98,4.65),C(0.1,1.16,3.92),C(0.1,1.5,-2.0),C(0.12,1.55,-2.3),46);
  else if(kind==='ots')camMove(t,li,C(1.55,1.55,3.9),C(1.15,1.45,3.05),C(-0.3,1.55,-2.2),C(-0.4,1.58,-2.6),43);
  else if(kind==='ecu')camMove(t,li,C(1.1,1.95,4.0),C(0.82,1.86,3.05),C(-0.35,1.45,-2.0),C(-0.45,1.5,-2.3),42,0,33);
  else if(kind==='crane')camMove(t,li,C(0,3.7,6.4),C(0,2.25,4.9),C(0,1.7,-3.2),C(0,1.75,-3.6),50);
  else if(kind==='whip')whipCam(t,li,C(-1.35,1.65,3.9),C(1.35,1.6,3.7),C(-0.35,1.55,-2.0),C(0.3,1.55,-2.1),li%2?0.05:-0.05);
  else if(kind==='dolly')camMove(t,li,C(0,2.6,7.6),C(0,3.5,9.0),C(0.1,1.65,-3.2),C(0.1,1.6,-3.7),50,0.045,36);
  else camMove(t,li,C(0,2.3,6.9),C(0,3.7,9.2),C(0,1.85,-3.2),C(0,1.78,-4.0),50,0,37);
  shadowR=kind==='crane'||kind==='payoff'||kind==='dolly'?15:11;
  if(sp==='omar')bangAt=headC(omar).add(V(0.34,0.52,0));
  cardAt=[CARDS[li],li===0?288:292,li===0?84:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 };
}
for(let li=0;li<34;li++)shot(li,makeShot(li));
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['bleeds','red','nowhere','earth','because','bark','seals','wounds','dark','resin','socotra','yemen','dragon','blood','misty','limestone','umbrella','inside','survival','machine','dracaena','cinnabari','only','island','forest','eight','hundred','twenty-five','species','normal','three','seven','thirty-seven','percent','endemic','evolution','rain','scarce','harvests','fog','mist','highlands','sword-shaped','leaves','catch','clouds','net','droplets','merge','branches','trunk','drips','shaded','root','shades','steals','both','jobs','morning','forks','dense','crown','ancient','dye','varnish','traditional','medicine','proven','magic','never','wound','vulnerable','wild','giants','unstoppable','goats','seedlings','drought','cyclones','struggle','replace','bodyguards','protect','living','subscribe']);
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
function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='layla'&&layla.root.visible)face(layla,'talk');if(sp==='omar'&&omar.root.visible)face(omar,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 fogBanks.forEach(o=>{o.g.position.x=o.x+Math.sin(t*0.22+o.ph)*0.9});
 droplets.forEach(o=>{const u=(t*0.35+o.ph)%1;o.m.position.y=o.y0-u*2.2;o.m.material.opacity=0.9*(1-u*0.5)});
 M.resin.emissiveIntensity=0.5+0.22*Math.sin(t*2.6);
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
