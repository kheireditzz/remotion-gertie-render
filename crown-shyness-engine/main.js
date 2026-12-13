// Video 193 Crown Shyness — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+shoes planted on sand/lab floor,
// banded pistol shrimp giant claw plunger/socket, cavitation bubble flash (estimate not measured),
// watchman goby, realistic held props, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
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
const SPEAKER=["lina","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina","narr","bram","lina"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7fae8e');
scene.fog=new THREE.Fog('#8fb598',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#e8f2e2','#7a6248',2.15);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.34;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#3a2416',sole:'#241610',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#4a2e1a',flatCloth:true,noodle:true,mitten:true};
const lina=SR.build({...base,jacket:'#1e7a4a',jacket2:'#145a34',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'boonie',hatCol:'#e07a1e'});
const bram=SR.build({...base,jacket:'#b03a2a',jacket2:'#8e2a1e',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['plaid','#f2e2c8'],hat:'cap',hatCol:'#2a4a6e'});
const nia=SR.build({...base,jacket:'#2e6ea8',jacket2:'#1e4e7a',style:'tunic',details:['belt','buttons'],beltCol:'#3a2416',pattern:['dots','#ffffff'],hat:'cap',hatCol:'#f2cf2c'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[lina,bram,nia,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#160f0a',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=193;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const texBark=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#5c4630';g.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){const x=rnd()*w;g.strokeStyle=['rgba(40,26,16,.85)','rgba(140,110,76,.7)','rgba(90,66,42,.8)'][i%3];g.lineWidth=3+rnd()*6;
  g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+14,h*0.33,x-14,h*0.66,x+8,h);g.stroke()}
 for(let i=0;i<700;i++){g.fillStyle='rgba(30,20,12,.4)';g.fillRect(rnd()*w,rnd()*h,4,9)}},2,3);
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e5e34';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['rgba(110,140,70,.7)','rgba(62,82,40,.8)','rgba(150,130,80,.5)','rgba(44,60,30,.8)'][i%4];
  g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);g.fillRect(0,0,14,5);g.restore()}
 for(let i=0;i<260;i++){g.strokeStyle='rgba(140,175,90,.8)';g.lineWidth=2;const x=rnd()*w,y=rnd()*h;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y-16);g.stroke()}},10,10);
const texLeaf=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2e6e3e';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['rgba(90,160,80,.85)','rgba(34,92,46,.9)','rgba(150,195,95,.7)','rgba(22,66,34,.9)'][i%4];
  g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);g.beginPath();g.ellipse(0,0,13,6,0,0,7);g.fill();g.restore()}},3,3);
const M={bark:mat('#ffffff',1,0,texBark),floor:mat('#ffffff',1,0,texFloor),leaf:mat('#ffffff',1,0,texLeaf),
 leaf2:mat('#4ea85a',1),leaf3:mat('#357a48',1),pine:mat('#3a7a52',1),dark:mat('#24201e',0.85),
 white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),
 metal:mat('#8a9298',0.38,0.8),steel:mat('#5c646c',0.45,0.75),orange:mat('#e07a1e',0.65,0.1),
 red:mat('#c83a2a',0.6),gold:mat('#a87c22',0.45,0.8),rock:mat('#6e7a72',1),rock2:mat('#54645e',1),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,metalness:0.2,transparent:true,opacity:0.55}),
 farRed:new THREE.MeshBasicMaterial({color:'#ff5a3a',transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}),
 shaft:new THREE.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:0.10,side:THREE.DoubleSide,depthWrite:false}),
 eye:mat('#14100e',0.3,0.2)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a8d4e8');gr.addColorStop(0.5,'#cfe6d8');gr.addColorStop(0.82,'#f2dca8');gr.addColorStop(1,'#e8b878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,30,-95,scene);sunBall.castShadow=false;}
const ANIM=[];
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#1e5a34';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function tube(points,r,material,parent){const curve=new THREE.CatmullRomCurve3(points);
 return mesh(new THREE.TubeGeometry(curve,20,r,6),material,0,0,0,parent)}
function crown(parent,x,y,z,r,material=M.leaf,flat=0.42){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const main=sph(r,material,0,0,0,g);main.scale.set(1,flat,0.82);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2,b=sph(r*(0.34+rnd()*0.2),i%2?M.leaf2:M.leaf3,Math.cos(a)*r*0.72,(rnd()-0.5)*r*0.22,Math.sin(a)*r*0.55,g);
  b.scale.y=0.55}
 for(let i=0;i<14;i++){const a=rnd()*Math.PI*2,lf=sph(0.16+rnd()*0.14,i%3?M.leaf2:M.leaf3,Math.cos(a)*r*0.95,-r*0.18-rnd()*0.2,Math.sin(a)*r*0.7,g);lf.scale.set(1.4,0.4,0.9)}
 return g}
function tree(parent,x,z,h=8,r=2.4,lean=0,pine=false){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.z=lean;parent.add(g);
 cyl(r*0.11,r*0.17,h,M.bark,0,h/2,0,g,12);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;tube([V(0,0.25,0),V(Math.cos(a)*0.8,0.08,Math.sin(a)*0.8),V(Math.cos(a)*1.25,0.02,Math.sin(a)*1.25)],0.09,M.bark,g)}
 for(let i=0;i<4;i++){const a=i*1.7+0.4;tube([V(0,h*0.72,0),V(Math.cos(a)*r*0.5,h*0.88,Math.sin(a)*r*0.4),V(Math.cos(a)*r*0.85,h*0.97,Math.sin(a)*r*0.65)],0.07,M.bark,g)}
 let cr;
 if(pine){cr=new THREE.Group();cr.position.set(0,h,0);g.add(cr);
  for(let i=0;i<4;i++){const cone=mesh(new THREE.ConeGeometry(r*(1-i*0.18),1.5,12),M.pine,0,i*0.62,0,cr);cone.scale.z=0.85}}
 else cr=crown(g,0,h+0.25,0,r);
 return {g,cr}}
function forestDecor(parent){for(let i=0;i<8;i++){const m=sph(6+rnd()*4,M.leaf3,-30+i*8.5,0.4,-28-rnd()*7,parent);m.castShadow=false;m.scale.set(1,0.42,0.55)}
 for(let i=0;i<18;i++){const x=-8.5+i*1.0+(rnd()-0.5)*0.7,z=-1.6-rnd()*4.2;
  if(i%3===0){const b=sph(0.42+rnd()*0.35,i%2?M.leaf2:M.leaf3,x,0.34,z,parent);b.scale.y=0.7}
  else if(i%3===1){for(let k=0;k<6;k++){const a=k/6*Math.PI*2;const fr=mesh(new THREE.ConeGeometry(0.09,0.85,5),M.leaf2,x+Math.cos(a)*0.22,0.36,z+Math.sin(a)*0.22,parent);
    fr.rotation.z=Math.cos(a)*0.65;fr.rotation.x=-Math.sin(a)*0.65;fr.scale.z=0.35}}
  else{const rk=mesh(new THREE.IcosahedronGeometry(0.26+rnd()*0.34,0),i%2?M.rock:M.rock2,x,0.15,z,parent);rk.scale.y=0.62;rk.rotation.set(rnd()*3,rnd()*3,rnd()*3)}}
 for(let i=0;i<26;i++){const gr=mesh(new THREE.ConeGeometry(0.05,0.55+rnd()*0.5,5),M.leaf2,-8+rnd()*16,0.26,-0.8-rnd()*4.6,parent);gr.scale.z=0.4;gr.castShadow=false}
 for(let i=0;i<5;i++){const x=-6+i*3.1,z=-1.2-(i%2)*1.3;cyl(0.06,0.09,0.3,M.cream,x,0.15,z,parent,8);
  const cap=mesh(new THREE.ConeGeometry(0.24,0.2,12),i%2?M.red:M.orange,x,0.38,z,parent)}
 const log=cyl(0.3,0.34,3.4,M.bark,-4.6,0.3,-2.6,parent,12);log.rotation.z=Math.PI/2;log.rotation.y=0.4;
 const leaves=[];
 for(let i=0;i<20;i++){const lf=sph(0.09,i%3?M.leaf2:mat('#d8a83a',0.9),-7+rnd()*14,1+rnd()*4,-1-rnd()*5,parent);
  lf.scale.set(1.5,0.25,0.9);lf.castShadow=false;leaves.push({m:lf,x:lf.position.x,z:lf.position.z,ph:rnd()*6,sp:0.22+rnd()*0.25})}
 ANIM.push(t=>{leaves.forEach(l=>{l.m.position.y=4.6-((t*l.sp+l.ph)%4.2);l.m.position.x=l.x+Math.sin(t*1.4+l.ph)*0.35;
  l.m.rotation.set(t*1.1+l.ph,t*0.8,0)})});
 for(let i=0;i<4;i++){const ray=mesh(new THREE.ConeGeometry(0.9,9,10,1,true),M.shaft,-5.5+i*3.6,4.6,-6.5,parent);
  ray.rotation.z=0.34;ray.castShadow=false;ray.receiveShadow=false}}
function ground(parent){const fl=mesh(new THREE.CircleGeometry(36,48),M.floor,0,-0.02,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false}
// SET A camphor jigsaw canopy x0 — hook (ref Malay camphor: straight trunks, river gaps)
const setA=new THREE.Group();scene.add(setA);
{ground(setA);forestDecor(setA);
 const crownsA=[];
 [[-5.6,-8.5,2.9],[-1.9,-9.2,3.1],[1.9,-9.0,3.0],[5.6,-8.4,2.8],[-3.8,-6.2,2.3],[0,-6.6,2.5],[3.8,-6.1,2.3],[-7.4,-5.4,2.0],[7.4,-5.4,2.0]]
  .forEach(([x,z,r],i)=>{const tr=tree(setA,x,z,4.7+(i%3)*0.55,r*1.08,(rnd()-0.5)*0.05);crownsA.push(tr.cr)});
 ANIM.push(t=>{crownsA.forEach((c,i)=>{c.rotation.z=Math.sin(t*0.8+i*1.3)*0.018;c.position.y=(4.95+(i%3)*0.55)+Math.sin(t*0.9+i)*0.05})});
 board('CROWN SHYNESS',-2.95,2.55,-4.3,0.28,0.8,setA,'TREES NEVER TOUCH?');
 board('RIVER GAPS',2.95,2.5,-4.4,-0.28,0.8,setA,'GREEN JIGSAW');}
// SET B wind abrasion x-40 — two crowns collide, broken twigs
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{ground(setB);forestDecor(setB);
 const t1=tree(setB,-2.7,-7.6,5.0,3.1,0.03),t2=tree(setB,2.7,-7.6,5.0,3.1,-0.03);
 tree(setB,-6.8,-8.6,5.6,2.7,0.02);tree(setB,6.8,-8.6,5.6,2.7,-0.02);tree(setB,0,-10.5,6.0,3.3,0);
 ANIM.push(t=>{const s=Math.sin(t*1.5);t1.cr.rotation.z=s*0.055;t2.cr.rotation.z=-s*0.055;
  t1.cr.position.x=s*0.22;t2.cr.position.x=-s*0.22});
 // broken twigs + damaged buds at gap edge (ECU evidence)
 for(let i=0;i<10;i++){const tw=cyl(0.025,0.04,0.65,M.bark,(rnd()-0.5)*1.1,3.1+rnd()*1.6,-4.6-rnd()*0.8,setB,6);
  tw.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<7;i++)sph(0.09,M.cream,(rnd()-0.5)*1.4,3.3+rnd()*1.3,-4.7,setB).scale.y=1.4;
 const gusts=[];
 for(let i=0;i<16;i++){const lf=sph(0.1,i%2?M.leaf2:mat('#c8d86a',0.9),-7+rnd()*14,1.2+rnd()*3.6,-2-rnd()*4,setB);
  lf.scale.set(1.6,0.25,0.9);lf.castShadow=false;gusts.push({m:lf,ph:rnd()*9,sp:1.4+rnd()})}
 ANIM.push(t=>{gusts.forEach(l=>{l.m.position.x=-8+((t*l.sp+l.ph)%16);l.m.position.y=2.6+Math.sin(t*2.2+l.ph)*1.1;
  l.m.rotation.set(t*2+l.ph,t*1.6,0)})});
 board('SUSPECT: WIND',-2.95,2.55,-4.3,0.28,0.8,setB,'BRANCHES COLLIDE');
 board('BROKEN BUDS',2.95,2.5,-4.4,-0.28,0.8,setB,'EDGE PRUNED');}
// SET C far-red sensing x+40 — giant leaves, red reflection signal
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{ground(setC);forestDecor(setC);
 tree(setC,-5.8,-8.4,5.5,2.8,0.02);tree(setC,5.8,-8.4,5.5,2.8,-0.02);tree(setC,0,-10.6,6.0,3.2,0);
 function bigLeaf(x,y,z,ry,rz){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(0,ry,rz);setC.add(g);
  const lf=sph(1.15,M.leaf,0,0,0,g);lf.scale.set(1.5,0.85,0.14);
  tube([V(-1.6,0,0.1),V(0,0.08,0.14),V(1.65,0,0.1)],0.035,M.leaf3,g);
  for(let i=-3;i<=3;i++)tube([V(i*0.42,0,0.12),V(i*0.42+0.3,0.55,0.1)],0.016,M.leaf3,g);
  cyl(0.05,0.07,1.6,M.wood,-1.9,-0.7,-0.1,g,8).rotation.z=0.7;return g}
 const leafL=bigLeaf(-2.6,3.9,-5.6,0.35,0.25),leafR=bigLeaf(2.6,4.1,-5.6,-0.35,-0.25);leafL.scale.setScalar(0.78);leafR.scale.setScalar(0.78);
 const beams=[];
 for(let i=0;i<3;i++){const bm=mesh(new THREE.ConeGeometry(0.34,3.4,10,1,true),M.farRed.clone(),0,3.25+i*0.35,-5.0,setC);
  bm.rotation.z=Math.PI/2+(i-1)*0.13;bm.castShadow=false;bm.receiveShadow=false;beams.push(bm)}
 ANIM.push(t=>{leafL.rotation.z=0.25+Math.sin(t*1.1)*0.045;leafR.rotation.z=-0.25-Math.sin(t*1.1+0.6)*0.045;
  beams.forEach((b,i)=>{b.material.opacity=0.10+0.13*(0.5+0.5*Math.sin(t*2.6-i*0.9))})});
 board('FAR-RED LIGHT',-2.95,2.55,-4.3,0.28,0.8,setC,'NEIGHBOUR NEAR!');
 board('SHADE WARNING',2.95,2.5,-4.4,-0.28,0.8,setC,'STOP GROWING?');}
// SET D lodgepole webbing Alberta x+80 — orange straps, gaps closing
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{ground(setD);forestDecor(setD);
 const pines=[];
 [[-4.6,-8.2],[-1.6,-8.8],[1.6,-8.8],[4.6,-8.2],[-7.2,-7.2],[7.2,-7.2],[0,-11]].forEach(([x,z],i)=>{
  pines.push(tree(setD,x,z,5.6+(i%3)*0.45,2.25,(rnd()-0.5)*0.04,true))});
 // webbing straps between trunks at height + collars
 const strapPts=[[-4.6,-8.2],[-1.6,-8.8],[1.6,-8.8],[4.6,-8.2]];
 for(let i=0;i<strapPts.length-1;i++){const [x1,z1]=strapPts[i],[x2,z2]=strapPts[i+1];
  tube([V(x1,4.9,z1),V((x1+x2)/2,4.62,(z1+z2)/2),V(x2,4.9,z2)],0.055,M.orange,setD);
  tube([V(x1,4.35,z1),V((x1+x2)/2,4.12,(z1+z2)/2),V(x2,4.35,z2)],0.045,M.orange,setD)}
 strapPts.forEach(([x,z])=>{const col=mesh(new THREE.TorusGeometry(0.34,0.07,8,20),M.orange,x,4.9,z,setD);col.rotation.x=Math.PI/2;
  box(0.2,0.26,0.1,M.metal,x,4.9,z+0.36,setD)});
 ANIM.push(t=>{const sway=Math.sin(t*1.2)*0.02;pines.forEach((p,i)=>{p.cr.rotation.z=sway*(i<4?1:0.5);
   const close=1+0.05*(0.5+0.5*Math.sin(t*0.45));p.cr.scale.set(close,1,close)})});
 board('WEBBED PINES',-2.95,2.55,-4.3,0.28,0.82,setD,'ALBERTA, CANADA');
 board('14.4% vs 2.1%',2.95,2.5,-4.4,-0.28,0.82,setD,'SIX YEARS');}
// held props — mitten at prop sides (real grip)
const binoculars=new THREE.Group();scene.add(binoculars);binoculars.userData.hw=0.19;binoculars.scale.setScalar(0.8);
{for(const dx of[-0.14,0.14]){cyl(0.1,0.115,0.42,M.dark,dx,0,0,binoculars,14).rotation.x=Math.PI/2;
  cyl(0.115,0.115,0.07,M.metal,dx,0,0.2,binoculars,14).rotation.x=Math.PI/2;
  const lens=mesh(new THREE.CircleGeometry(0.09,18),M.glass,dx,0,0.24,binoculars);lens.castShadow=false;
  cyl(0.07,0.08,0.1,M.dark,dx,0,-0.24,binoculars,12).rotation.x=Math.PI/2}
 box(0.16,0.09,0.2,M.dark,0,0.02,0,binoculars);cyl(0.045,0.045,0.07,M.metal,0,0.1,0,binoculars,10);
 const strap=mesh(new THREE.TorusGeometry(0.3,0.025,7,24),M.wood,0,-0.3,-0.05,binoculars);strap.rotation.x=0.4}
const clipboard=new THREE.Group();scene.add(clipboard);clipboard.userData.hw=0.2;
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const anemometer=new THREE.Group();scene.add(anemometer);anemometer.userData.hw=0.13;
{cyl(0.035,0.045,0.5,M.dark,0,-0.18,0,anemometer,9);box(0.13,0.2,0.06,M.orange,0,-0.34,0,anemometer);
 const rotor=new THREE.Group();rotor.position.y=0.16;anemometer.add(rotor);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const armM=cyl(0.016,0.016,0.3,M.metal,Math.cos(a)*0.15,0,Math.sin(a)*0.15,rotor,6);
   armM.rotation.z=Math.PI/2;armM.rotation.y=-a;
  const cup=sph(0.085,M.red,Math.cos(a)*0.3,0,Math.sin(a)*0.3,rotor);cup.scale.set(1,0.75,1)}
 ANIM.push(t=>{rotor.rotation.y=t*7})}
const webbing=new THREE.Group();scene.add(webbing);webbing.userData.hw=0.26;
{for(let i=0;i<3;i++){const coil=mesh(new THREE.TorusGeometry(0.24-i*0.035,0.045,8,26),M.orange,0,i*0.07,0,webbing);coil.rotation.x=Math.PI/2}
 box(0.18,0.22,0.08,M.metal,0.26,0.05,0.08,webbing);
 tube([V(0.2,0,0),V(0.45,-0.3,0.1),V(0.35,-0.62,0.16)],0.04,M.orange,webbing)}
const magnifier=new THREE.Group();scene.add(magnifier);magnifier.userData.hw=0.23;
{const ring=mesh(new THREE.TorusGeometry(0.23,0.035,9,30),M.gold,0,0.14,0,magnifier);
 const lens=mesh(new THREE.CircleGeometry(0.22,28),M.glass,0,0.14,0,magnifier);lens.castShadow=false;
 cyl(0.04,0.05,0.42,M.wood,0,-0.32,0,magnifier,9)}
const leafProp=new THREE.Group();scene.add(leafProp);leafProp.userData.hw=0.2;
{const lf=sph(0.13,M.leaf,0,0.16,0,leafProp);lf.scale.set(1.25,0.8,0.16);lf.rotation.z=0.5;
 tube([V(-0.48,0.12,0.05),V(0,0.16,0.07),V(0.5,0.12,0.05)],0.02,M.leaf3,leafProp);
 cyl(0.025,0.035,0.4,M.wood,-0.55,-0.12,0,leafProp,8).rotation.z=0.8}
const ruler=new THREE.Group();scene.add(ruler);ruler.userData.hw=0.36;
{box(0.78,0.16,0.035,mat('#f2cf2c',0.55),0,0,0,ruler);
 for(let i=0;i<9;i++)box(0.02,i%2?0.06:0.1,0.012,M.dark,-0.34+i*0.085,0.03,0.025,ruler)}
const PROPS=[binoculars,clipboard,anemometer,webbing,magnifier,leafProp,ruler];
function holdProp(c,prop,dx=0,dy=1.18,dz=0.58,rz=0){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop.userData.hw||0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(lina,x1,z1,ry1);place(bram,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
// Shot plan: types cycle hero/OTS/ECU-snap/crane/whip/dolly-Dutch per mandat; sets A0 B-40 C40 D80 A0
const SETOFF=[0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,-40,-40,-40,40,40,40,40,40,40,80,80,80,80,80,80,80,80,0,0,0,0,0,0];
const CARDS=[["TREES THAT NEVER TOUCH!",72,'#ffe36b'],['TREES CANNOT BE SHY!',72,'#ffffff'],
 ['BECAUSE: RIVER GAPS!',80,'#a8e8a0'],['CROWN SHYNESS',88,'#ffe36b'],
 ['SOCIAL DISTANCING?',76,'#ffffff'],['NO SINGLE REASON!',80,'#a8e8a0'],
 ['GREEN JIGSAW PUZZLE',72,'#ffe36b'],['TOO PERFECT?',88,'#ffffff'],
 ['FIRST SUSPECT: WIND',76,'#a8e8a0'],['RUBBING BREAKS BUDS',76,'#ffe36b'],
 ['PUNCHING EACH OTHER BALD?',60,'#ffffff'],['EACH HIT PRUNES THE EDGE',64,'#a8e8a0'],
 ['WIDER GAPS, FARTHER SWAY',64,'#ffe36b'],['CASE CLOSED?',88,'#ffffff'],
 ['NOT SO FAST!',88,'#ff8a6a'],['LITTLE SIGN OF ABRASION',64,'#ffe36b'],
 ['SENSING EACH OTHER?',72,'#ffffff'],['FAR-RED LIGHT SIGNAL',72,'#ff9a7a'],
 ['NEIGHBOUR CLOSE, SHADE COMING',54,'#ffe36b'],['STOP GROWING THAT WAY?',64,'#ffffff'],
 ['LIGHT ALONE? NOT ENOUGH',64,'#a8e8a0'],['TIED PINES IN ALBERTA',68,'#ffe36b'],
 ['A GIANT FOREST WEB?',72,'#ffffff'],['SWAY TOGETHER, NO COLLISIONS',54,'#a8e8a0'],
 ['14.4 PERCENT!',88,'#ffe36b'],['AND THE UNTIED TREES?',68,'#ffffff'],
 ['ONLY 2.1 PERCENT',80,'#a8e8a0'],['ABRASION, IN THOSE PINES',64,'#ffe36b'],
 ['WIND WINS AFTER ALL?',68,'#ffffff'],['DIFFERENT SPECIES, DIFFERENT TRICKS',48,'#a8e8a0'],
 ['A MOAT FOR INSECTS?',72,'#ffe36b'],['A MOAT OF EMPTY SKY!',72,'#ffffff'],
 ['SUNLIGHT SLIPS THROUGH',68,'#ffe36b'],['SEVERAL MECHANISMS',76,'#a8e8a0'],
 ['SHY TREES, WINDY FISTS',68,'#ffffff'],['THE FOREST THAT NEVER TOUCHES',54,'#ffe36b']];
const TYPES=['hero','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','crane','whip','dolly','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','ecu','hero','crane','dolly','ots','whip','hero','crane','ots','whip','pullback'];
const PROPPLAN=[[binoculars,clipboard],[clipboard,binoculars],[binoculars,anemometer],[ruler,clipboard],[clipboard,magnifier],
 [binoculars,clipboard],[ruler,magnifier],[magnifier,ruler],[anemometer,clipboard],[clipboard,anemometer],
 [anemometer,clipboard],[binoculars,anemometer],[clipboard,anemometer],[clipboard,binoculars],[binoculars,clipboard],
 [magnifier,clipboard],[clipboard,magnifier],[leafProp,magnifier],[leafProp,clipboard],[clipboard,leafProp],
 [magnifier,leafProp],[webbing,clipboard],[clipboard,webbing],[webbing,ruler],[ruler,clipboard],
 [clipboard,ruler],[webbing,clipboard],[ruler,webbing],[clipboard,webbing],[webbing,clipboard],
 [binoculars,clipboard],[clipboard,binoculars],[binoculars,magnifier],[ruler,clipboard],[binoculars,clipboard],
 [binoculars,clipboard]];
for(let li=0;li<36;li++){
 shot(li,t=>{hideAll();const off=SETOFF[li],type=TYPES[li],sp=SPEAKER[li];
  const sway=Math.sin(t*1.7+li)*0.06;
  if(type==='crane'||type==='pullback'){
   duo(off-1.5,0.85,off+1.35,0.35,0.3,-0.5);
   place(nia,off+2.9,-0.7,-0.5);idle(nia,t);face(nia,li===35?'grin':'calm');
   crowd.slice(0,li===35?6:3).forEach((c,i)=>{place(c,off-4.1+i*1.35,-0.7-(i%2)*0.9,0.3);idle(c,t);face(c,li===35?'grin':'calm');if(li===35)wave(c,t+i*0.22)});
  }else if(type==='ots'){
   duo(off-1.2,-1.05,off+0.4,-0.2,0.5,-0.25);
   place(nia,off+2.1,-0.95,-0.55);idle(nia,t);face(nia,'calm');
  }else if(type==='ecu'){
   duo(off-0.55,-0.4,off+0.8,-1.05,0.55,-0.7);
   place(nia,off+2.2,-0.7,-0.5);idle(nia,t);face(nia,'wide');
  }else if(type==='whip'){
   duo(off-1.05,0.2,off+1.1,-0.4,0.55,-0.8);
   place(nia,off+2.3,-1.1,-0.5);idle(nia,t);face(nia,'wide');
  }else{
   duo(off-0.42+sway,0.55,off+0.95,-0.35,0.38,-0.55);
   place(nia,off+2.05,-1.05,-0.5);idle(nia,t);face(nia,li%5===0?'wide':'calm');
  }
  idle(lina,t);idle(bram,t);
  face(lina,sp==='lina'?'grin':'calm');face(bram,sp==='bram'?'shout':'wide');
  if(li===5||li===14||li===29)face(lina,'shout');
  const [pa,pb]=PROPPLAN[li];
  holdProp(lina,pa,-0.14,1.04,0.52);holdProp(bram,pb,0.18,1.02,0.5);
  if(type==='whip'&&sp==='bram')wave(bram,t);
  if(li===35){wave(lina,t);wave(nia,t+0.3)}
  if(sp==='bram'&&(type==='whip'||type==='ots'))bangAt=headC(bram).add(V(0.34,0.55,0));
  shadowR=type==='crane'||type==='pullback'?15:10;
  cardAt=[CARDS[li][0],290,CARDS[li][1],CARDS[li][2]];
  if(type==='hero')camMove(t,li,V(off+0.1,0.98,4.65),V(off+0.1,1.16,3.95),V(off+0.1,1.5,-2.1),V(off+0.12,1.56,-2.4),46);
  else if(type==='ots')camMove(t,li,V(off+1.85,1.78,3.8),V(off+1.3,1.64,3.0),V(off-0.35,1.56,-2.4),V(off-0.45,1.6,-2.8),43);
  else if(type==='ecu')camMove(t,li,V(off+1.1,2.0,4.05),V(off+0.8,1.88,3.15),V(off-0.4,1.52,-2.3),V(off-0.5,1.58,-2.7),42,0,33);
  else if(type==='crane')camMove(t,li,V(off,3.9,6.6),V(off,2.3,5.1),V(off,1.85,-3.2),V(off,1.9,-3.7),48);
  else if(type==='whip')whipCam(t,li,V(off-2.55,1.72,3.65),V(off+2.15,1.62,3.3),V(off-1.0,1.6,-2.0),V(off+0.8,1.6,-2.1),li%2?0.05:-0.05);
  else if(type==='dolly')camMove(t,li,V(off,2.55,7.4),V(off,3.45,8.9),V(off+0.1,1.68,-3.2),V(off+0.1,1.62,-3.7),50,0.05,36);
  else camMove(t,li,V(off,2.3,6.9),V(off,3.7,9.2),V(off,1.9,-3.4),V(off,1.82,-4.2),50,0,37);
 });
}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['trees','refuse','touch','shy','because','crowns','glowing','river-like','gaps','crowded','forest','crown','shyness','eucalypts','pines','mangroves','camphor','social','distancing','nobody','single','reason','outlined','green','jigsaw','puzzle','perfect','accident','suspect','wind','neighbouring','branches','sway','collide','rubbing','break','buds','twigs','growing','tips','punching','bald','collision','prunes','edge','costa','rica','wider','farther','case','closed','sheltered','forests','researchers','abrasion','sensing','leaves','detect','far-red','light','reflected','nearby','signal','warn','neighbour','shade','stop','competition','sometimes','alone','explain','scientists','tied','lodgepole','alberta','canada','giant','web','ten','metres','together','colliding','six','years','cover','rose','fourteen','point','four','percent','untied','two','one','closing','strongly','supports','wins','species','different','tricks','slow','leaf-eating','insects','crown','moat','empty','sky','sunlight','slips','plants','below','probably','several','mechanisms','mystery','switch','windy','fists','signals','subscribe','never','touches']);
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

// ===== ANTI-MONOTON v2 (Kondo 14 Des 2026 03:41, skill poin 15) =====
// Tabel variasi: dialog ecu/low/ots/dutch/side/medium/benda/high;
// narasi wide-walk/top/crane-env/side-walk/benda/low-env/orbit.
// Aksi fisik nyata: jalan (clip walk), lompat, swap, OTS punggung, tunjuk benda.
const AMPROPS=PROPS;
const AMD=['ecu','low','ots','dutch','side','medium','benda','high'];
const AMN=['wide-walk','top','crane-env','side-walk','benda','low-env','orbit'];
const AMMODE=[];{let d=0,n=0;for(let li=0;li<FL.length;li++){
 if(li===0)AMMODE.push('hook');else if(li===FL.length-1)AMMODE.push('payoff');
 else if(SPEAKER[li]==='narr')AMMODE.push(AMN[n++%AMN.length]);
 else AMMODE.push(AMD[d++%AMD.length]);}}
function amWalk(c,t,dir){SR.clipAt(c,'walk',t*1.25+c.phase*3);
 c.root.rotation.y='x'==='z'?0.15:(dir>0?1.22:-1.22);c.root.updateMatrixWorld(true)}
function amStage(t,li){const mode=AMMODE[li];window.__amMode=mode;
 window.__amFace={ecu:0.38,low:0.27,ots:0.26,dutch:0.30,side:0.22,medium:0.25,benda:0.17,high:0.20}[mode]||0.25;
 window.__amOff=(li%2?0.38:-0.38);
 if(mode==='hook'||mode==='payoff')return;
 const u=eio(prog(t,li)),vis=ALL.filter(c=>c.root.visible);if(!vis.length)return;
 const cx=vis.reduce((s,c)=>s+c.root.position.x,0)/vis.length;
 const cz=vis.reduce((s,c)=>s+c.root.position.z,0)/vis.length;
 const dir=li%4<2?1:-1,hideProps=()=>AMPROPS.forEach(p=>p.visible=false);
 const walkMove=(c,k,span)=>{if('x'==='z'){c.root.position.z+=(u-0.5)*span;c.root.position.x+=(k-1)*0.35}
   else{c.root.position.x+=(u-0.5)*dir*span;c.root.position.z+=(k-1)*0.55}amWalk(c,t+k*0.4,dir)};
 if(['wide-walk','side-walk','crane-env','top','orbit','low-env'].includes(mode)){
  hideProps();vis.slice(0,3).forEach((c,k)=>walkMove(c,k,2.7-k*0.55));
  if(mode==='wide-walk')look(V(cx-dir*1.3,2.0,8.8-u*1.3),V(cx,1.45,cz-2.8),50);
  else if(mode==='side-walk')look(V(cx+dir*4.7,1.7,cz+3.6-u*0.9),V(cx,1.4,cz-0.8),46);
  else if(mode==='crane-env')look(V(cx-dir*2.6,5.4-u*1.7,9.6-u*1.7),V(cx,1.25,cz-3.4),52);
  else if(mode==='top')look(V(cx+dir*1.5,8.4-u*1.1,cz+4.8),V(cx,0.5,cz-1.6),50);
  else if(mode==='low-env')look(V(cx-dir*0.9,0.42,7.0-u*1.1),V(cx,1.95,cz-2.6),52);
  else{const a=-0.75+u*1.5,R=6.4;look(V(cx+Math.sin(a)*R,2.7+u*0.9,cz+Math.cos(a)*R),V(cx,1.45,cz-1.4),48)}
  shadowR=16;return}
 let sp=vis[0];
 if(typeof CHARMAP!=='undefined'&&CHARMAP[SPEAKER[li]]&&CHARMAP[SPEAKER[li]].root.visible)sp=CHARMAP[SPEAKER[li]];
 else if(SPEAKER[li]===SPEAKER[1]&&ALL[1].root.visible)sp=ALL[1];else if(ALL[0].root.visible)sp=ALL[0]
 const other=vis.find(c=>c!==sp)||sp,head=headC(sp),sx=sp.root.position.x,sz=sp.root.position.z;
 if(mode==='ecu'){other.root.position.x+=dir*1.5;other.root.position.z-=1.3;other.root.updateMatrixWorld(true);
  look(V(head.x+dir*0.52,head.y+0.16,sz+2.15-u*0.38),V(head.x-dir*0.24,head.y-0.30,sz-1.2),42)}
 else if(mode==='low'){hideProps();sp.root.position.y+=Math.sin(u*Math.PI)*0.34;sp.root.updateMatrixWorld(true);wave(sp,t);
  look(V(sx-dir*0.75,0.45,sz+3.7-u*0.55),V(sx,1.85,sz-1.6),48)}
 else if(mode==='ots'){hideProps();other.root.position.set(cx-dir*1.08,0,cz+2.2);
  other.root.rotation.y=Math.PI+dir*0.28;other.root.updateMatrixWorld(true);idle(other,t);
  look(V(cx-dir*0.5,1.66,cz+4.3-u*0.55),V(head.x,head.y-0.32,sz-1.4),44)}
 else if(mode==='dutch'){look(V(sx+dir*1.55,1.9,sz+3.4-u*0.65),V(head.x-dir*0.2,head.y-0.38,sz-1.2),44,0.13)}
 else if(mode==='side'){hideProps();sp.root.position.x+=(u-0.5)*dir*1.8;
  SR.clipAt(sp,'walk',t*1.25+sp.phase*3);sp.root.rotation.y=dir*0.95;sp.root.updateMatrixWorld(true);
  look(V(cx+dir*3.5,1.62,cz+3.3-u*0.5),V(sx,1.42,sz-1.0),45)}
 else if(mode==='medium'){const hx=vis[0].root.position.x;vis[0].root.position.x=vis[1]?vis[1].root.position.x:hx;
  if(vis[1])vis[1].root.position.x=hx;vis.forEach(c=>c.root.updateMatrixWorld(true));
  look(V(cx-dir*0.95,1.52,cz+4.5-u*0.75),V(cx+dir*0.25,1.48,cz-2.2),45)}
 else if(mode==='benda'){const prop=AMPROPS.filter(p=>p.visible).sort((a,b)=>a.position.distanceTo(sp.root.position)-b.position.distanceTo(sp.root.position))[0];
  if(prop){arm(sp,'Right',Lw(sp,-0.62,1.92,0.3),dirW(sp,-1,-0.2,0.3));
   look(V(prop.position.x+dir*0.55,prop.position.y+0.42,prop.position.z+1.95-u*0.32),
        V(prop.position.x-dir*0.18,prop.position.y+0.30,prop.position.z-0.9),44)}
  else look(V(sx+dir*0.6,1.7,sz+3.2-u*0.5),V(head.x,head.y-0.35,sz-1.2),44)}
 else if(mode==='high'){look(V(cx+dir*1.9,3.7-u*0.55,cz+4.7-u*0.6),V(cx,1.15,cz-2.4),48)}
 shadowR=13}

function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='lina'&&lina.root.visible)face(lina,'talk');if(sp==='bram'&&bram.root.visible)face(bram,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 ANIM.forEach(fn=>fn(t));
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
