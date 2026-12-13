// Video 202 Coelacanth — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+shoes planted on dock/museum/cave floor,
// steel-blue coelacanth thick scales white flecks lobe fins 3-lobe tail (ref photo),
// brown Sulawesi menadoensis, realistic held props, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch.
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fc0d8');
scene.fog=new THREE.Fog('#a8c8d4',36,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#eaf2f2','#6e5a42',1.88);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.14;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const lina=SR.build({...base,jacket:'#14707e',jacket2:'#0e525e',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['hstripes','#f2cf2c'],hat:'beret',hatCol:'#c83a2a'});
const bram=SR.build({...base,jacket:'#b03a2a',jacket2:'#8e2a1e',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['plaid','#f2e2c8'],hat:'boonie',hatCol:'#f2cf2c'});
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
let seed=202;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
 white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),wood:mat('#6b482a',0.92),wood2:mat('#7e542e',0.9),
 metal:mat('#8a9298',0.38,0.8),steel:mat('#5c646c',0.45,0.75),orange:mat('#e07a1e',0.65,0.1),
 red:mat('#c83a2a',0.6),gold:mat('#a87c22',0.45,0.8),rock:mat('#6e7a72',1),rock2:mat('#54645e',1),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,metalness:0.2,transparent:true,opacity:0.28}),
 farRed:new THREE.MeshBasicMaterial({color:'#ff5a3a',transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}),
 shaft:new THREE.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:0.10,side:THREE.DoubleSide,depthWrite:false}),
 eye:mat('#14100e',0.3,0.2)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6ea8cc');gr.addColorStop(0.5,'#b8d0cc');gr.addColorStop(0.82,'#e8c48c');gr.addColorStop(1,'#d89858');g.fillStyle=gr;g.fillRect(0,0,w,h)});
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
// ---- coelacanth builder (ref: steel-blue/brown, thick scales, white flecks, lobe fins, 3-lobe tail) ----
function coelacanth(parent,x,y,z,s=0.85,bodyCol='#2e4a72',fleckCol='#e8f0f2',finCol='#5a7a5e',ry=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const bodyM=mat(bodyCol,0.55,0.15),darkM=mat('#1c2c44',0.6,0.1),fleckM=mat(fleckCol,0.7),finM=mat(finCol,0.65,0.05);
 const body=sph(1,bodyM,0.15,0,0,g);body.scale.set(1.95,0.64,0.5);
 const belly=sph(1,mat('#3d5a66',0.7),0.2,-0.34,0,g);belly.scale.set(1.7,0.4,0.44);
 const head=sph(0.62,bodyM,-1.72,0.02,0,g);head.scale.set(1.25,0.92,0.78);
 const snout=sph(0.4,bodyM,-2.32,-0.08,0,g);snout.scale.set(1.1,0.62,0.66);
 const jaw=box(0.85,0.13,0.42,darkM,-2.25,-0.34,0,g);jaw.rotation.z=-0.16;
 for(let i=0;i<6;i++){const th=mesh(new THREE.ConeGeometry(0.035,0.13,6),M.white,-2.58+i*0.14,-0.24,0.14,g);th.rotation.x=Math.PI}
 const gill=mesh(new THREE.TorusGeometry(0.52,0.07,8,20),darkM,-1.28,0.02,0.3,g);gill.scale.set(0.55,1.05,0.5);
 for(const sd of[1,-1]){const eye=sph(0.13,M.white,-2.02,0.2,sd*0.42,g);eye.scale.z=0.55;
  const pup=sph(0.065,M.eye,-2.05,0.2,sd*0.5,g);pup.scale.z=0.5;
  for(let i=0;i<5;i++)sph(0.022,darkM,-2.55+i*0.09,0.1-i*0.03,sd*0.3,g)}
 // thick overlapping scales on both flanks
 for(const sd of[1,-1])for(let r=0;r<5;r++)for(let c=0;c<11;c++){
  const sx=-1.15+c*0.34+(r%2)*0.16,sy=0.42-r*0.21;
  const sz=sd*(0.47*Math.sqrt(Math.max(0.08,1-Math.pow(sx/2.05,2)-Math.pow(sy/0.72,2))));
  const sc=sph(0.135,(r+c)%3?bodyM:darkM,sx,sy,sz*0.92,g);sc.scale.set(1.2,0.95,0.22);sc.rotation.y=sd>0?0:Math.PI}
 for(let i=0;i<30;i++){const fx=-1.3+rnd()*3.3,fy=(rnd()-0.5)*0.95;
  const fz=0.48*Math.sqrt(Math.max(0.08,1-Math.pow(fx/2.05,2)-Math.pow(fy/0.72,2)));
  const fl=sph(0.028+rnd()*0.035,fleckM,fx,fy,fz*0.94+0.01,g);fl.scale.set(1.3,0.8,0.25)}
 const fins=[];
 function lobeFin(fx,fy,fz,rz,len=0.85,fan=0.5){const fg=new THREE.Group();fg.position.set(fx,fy,fz);fg.rotation.z=rz;g.add(fg);
  const armM=cyl(0.13,0.17,len,bodyM,0,-len/2,0,fg,10);
  const fanM=sph(fan*0.62,finM,0.05,-len-fan*0.34,0,fg);fanM.scale.set(1.3,0.9,0.14);
  for(let i=0;i<5;i++)tube([V(0,-len,0.04),V(-fan*0.5+i*fan*0.25,-len-fan*0.78,0.04)],0.014,darkM,fg);
  fins.push(fg);return fg}
 lobeFin(-1.05,-0.42,0.42,0.75,0.8,0.52);      // pectoral near
 lobeFin(-0.95,-0.45,-0.42,0.95,0.72,0.46);    // pectoral far
 lobeFin(0.45,-0.52,0.4,0.55,0.68,0.44);        // pelvic near
 lobeFin(0.55,-0.55,-0.4,0.8,0.6,0.4);          // pelvic far
 const d1=lobeFin(-0.15,0.58,0,Math.PI-0.35,0.42,0.55); // dorsal 1 tall fan
 const d2=lobeFin(1.25,0.5,0,Math.PI-0.2,0.5,0.42);     // dorsal 2 lobed
 const an=lobeFin(1.35,-0.48,0.1,0.35,0.5,0.42);        // anal
 const tail=new THREE.Group();tail.position.set(2.0,0,0);g.add(tail);
 const up=sph(0.62,bodyM,0.42,0.34,0,tail);up.scale.set(1.15,0.85,0.16);up.rotation.z=0.5;
 const lo=sph(0.62,bodyM,0.42,-0.34,0,tail);lo.scale.set(1.15,0.85,0.16);lo.rotation.z=-0.5;
 const mid=sph(0.3,finM,0.72,0,0,tail);mid.scale.set(1.2,0.55,0.18);
 for(let i=0;i<10;i++){const fl=sph(0.05,fleckM,0.25+rnd()*0.6,(rnd()-0.5)*0.9,0.11,tail);fl.scale.z=0.3}
 return {g,tail,fins,baseY:y,baseX:x};
}
function crate(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 box(1.15*s,0.72*s,0.85*s,M.wood,0,0,0,g);
 for(const dy of[-0.3,0,0.3])box(1.2*s,0.09*s,0.9*s,M.wood2,0,dy*s,0,g);
 for(const dx of[-0.52,0.52])box(0.09*s,0.76*s,0.9*s,M.wood2,dx*s,0,0,g);return g}
function barrel(parent,x,z){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 cyl(0.34,0.34,0.95,M.wood2,0,0.48,0,g,14);
 for(const dy of[0.16,0.48,0.8]){const r=mesh(new THREE.TorusGeometry(0.35,0.028,7,22),M.steel,0,dy,0,g);r.rotation.x=Math.PI/2}return g}
function ropeCoil(parent,x,y,z,s=1){for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry((0.34-i*0.05)*s,0.055*s,8,26),mat('#a8895a',0.95),x,y+i*0.09*s,z,parent);r.rotation.x=Math.PI/2}}
function smallFish(parent,x,y,z,ry,col='#9ab4bc'){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const b=sph(0.3,mat(col,0.45,0.35),0,0,0,g);b.scale.set(1.7,0.55,0.32);
 const t=sph(0.2,mat(col,0.5,0.3),0.55,0,0,g);t.scale.set(0.8,1.0,0.14);
 sph(0.045,M.eye,-0.38,0.06,0.09,g);return g}
function dockDecor(parent,seaCol='#2e6e7e'){
 const sea=mesh(new THREE.PlaneGeometry(90,40),mat(seaCol,0.35,0.1),0,-0.62,-24,parent);sea.rotation.x=-Math.PI/2;sea.castShadow=false;
 for(let i=0;i<26;i++){const w=box(1.2+rnd()*2.2,0.03,0.09,mat('#bfe0e4',0.4),-16+rnd()*32,-0.55,-9-rnd()*16,parent);w.castShadow=false}
 const deck=box(19,0.22,10.5,M.wood,0,-0.11,-2.2,parent);
 for(let i=0;i<13;i++)box(19,0.035,0.07,M.wood2,0,0.015,-6.9+i*0.82,parent);
 for(let i=0;i<7;i++){cyl(0.13,0.15,1.5,M.wood,-8.4+i*2.8,-0.55,-6.9,parent,10);cyl(0.13,0.15,1.5,M.wood,-8.4+i*2.8,-0.55,2.6,parent,10)}
 // trawler behind
 const boat=new THREE.Group();boat.position.set(-4.6,0,-10.5);boat.rotation.y=0.22;parent.add(boat);
 const hull=box(7.6,1.5,2.1,mat('#33566e',0.7),0,0.35,0,boat);
 const bow=mesh(new THREE.ConeGeometry(1.05,2.4,4),mat('#33566e',0.7),4.9,0.35,0,boat);bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.z=0.95;
 box(7.8,0.22,2.25,M.wood2,0,1.18,0,boat);box(1.7,1.35,1.6,M.white,-2.2,1.95,0,boat);
 box(1.85,0.16,1.75,mat('#8e2a1e',0.7),-2.2,2.7,0,boat);
 for(const dx of[-0.45,0.45])box(0.5,0.5,0.06,M.glass,-2.2+dx,2.1,0.83,boat);
 cyl(0.07,0.09,5.6,M.wood,0.9,3.6,0,boat,9);cyl(0.05,0.06,3.4,M.wood,2.2,2.6,0,boat,8).rotation.z=0.95;
 tube([V(0.9,6.3,0),V(4.6,1.4,0)],0.02,M.dark,boat);tube([V(0.9,6.3,0),V(-3.6,1.4,0)],0.02,M.dark,boat);
 const net=mesh(new THREE.TorusGeometry(0.85,0.16,8,20),mat('#5a6e52',0.95),2.6,1.5,0.6,boat);net.scale.y=0.65;
 for(let i=0;i<6;i++)smallFish(boat,1.6+rnd()*2,1.42,-0.5+rnd(),rnd()*3);
 ANIM.push(t=>{boat.position.y=Math.sin(t*0.9)*0.07;boat.rotation.z=Math.sin(t*0.7)*0.012});
 crate(parent,-4.3,0.38,-3.4,1.15,0.25);crate(parent,-4.15,1.18,-3.45,0.95,-0.15);crate(parent,4.4,0.38,-3.6,1.1,-0.2);
 crate(parent,5.6,0.36,-2.2,0.9,0.4);crate(parent,-5.7,0.36,-1.9,0.9,-0.35);
 barrel(parent,3.55,-4.5);barrel(parent,-3.35,-4.7);barrel(parent,6.5,-3.9);
 ropeCoil(parent,-2.9,0.06,-1.7,1);ropeCoil(parent,3.1,0.06,-1.55,0.85);
 for(let i=0;i<9;i++)smallFish(parent,-4.3+(rnd()-0.5)*0.8,1.62,-3.45+(rnd()-0.5)*0.5,rnd()*3,i%3?'#9ab4bc':'#c8b88a');
 for(let i=0;i<7;i++)smallFish(parent,4.4+(rnd()-0.5)*0.8,0.82,-3.6+(rnd()-0.5)*0.5,rnd()*3);
 // gulls
 const gulls=[];
 for(let i=0;i<5;i++){const gu=new THREE.Group();gu.position.set(-8+i*4,5.6+(i%3)*0.8,-13-i);parent.add(gu);
  const bd=sph(0.22,M.white,0,0,0,gu);bd.scale.set(1.7,0.7,0.7);
  const w1=box(0.7,0.035,0.24,M.white,-0.05,0.1,0.38,gu),w2=box(0.7,0.035,0.24,M.white,-0.05,0.1,-0.38,gu);w1.rotation.x=0.5;w2.rotation.x=-0.5;
  sph(0.13,M.white,0.42,0.1,0,gu);const bk=mesh(new THREE.ConeGeometry(0.05,0.28,7),M.orange,0.66,0.08,0,gu);bk.rotation.z=-Math.PI/2;
  gulls.push({gu,w1,w2,ph:i*1.7,x:gu.position.x})}
 ANIM.push(t=>{gulls.forEach(o=>{o.gu.position.x=o.x+Math.sin(t*0.35+o.ph)*2.4;o.gu.position.y+=Math.sin(t*2+o.ph)*0.0016;
  const f=Math.sin(t*7+o.ph)*0.55;o.w1.rotation.x=f;o.w2.rotation.x=-f})});
}
// SET A East London dock Dec 1938 x0 — hook
const setA=new THREE.Group();scene.add(setA);
{dockDecor(setA);
 // measuring table with hero coelacanth centre-back
 box(4.6,0.16,1.5,M.wood2,0,0.92,-3.55,setA);
 for(const dx of[-2.05,2.05])for(const dz of[-0.6,0.6])box(0.14,0.92,0.14,M.wood,dx,0.46,-3.55+dz,setA);
 box(4.3,0.07,1.25,mat('#d8cdb2',0.9),0,1.03,-3.55,setA);
 const heroFish=coelacanth(setA,0.45,1.58,-3.55,0.78,'#2e4a72','#eef4f4','#3d6e66',0.06);
 ANIM.push(t=>{heroFish.tail.rotation.y=Math.sin(t*2.4)*0.14;heroFish.fins.forEach((f,i)=>{f.rotation.x=Math.sin(t*2.4+i*1.57)*0.13});
  heroFish.g.position.y=1.58+Math.sin(t*2.4)*0.018});
 board('EXTINCT?',-3.15,2.6,-4.6,0.3,0.82,setA,'DECEMBER 1938');
 board('ALIVE!',3.15,2.55,-4.7,-0.3,0.82,setA,'EAST LONDON DOCK');}
// SET B museum fossil x-40
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{const fl=mesh(new THREE.CircleGeometry(36,48),mat('#8a7a62',0.95),0,-0.02,-4,setB);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(20,11,0.5,mat('#c9b48e',0.92),0,4.5,-8.2,setB);
 for(const dx of[-7.5,-2.5,2.5,7.5]){cyl(0.42,0.48,8.6,mat('#e2d4b4',0.85),dx,4.3,-7.4,setB,14);
  box(1.15,0.4,1.15,mat('#b89a6e',0.9),dx,8.75,-7.4,setB);box(1.15,0.4,1.15,mat('#b89a6e',0.9),dx,0.2,-7.4,setB)}
 // fossil slab with grey coelacanth imprint
 const slab=box(6.4,3.1,0.35,mat('#7a6a52',1),0,3.35,-6.9,setB);slab.rotation.x=-0.06;
 const fossil=coelacanth(setB,0,3.35,-6.55,0.78,'#5e5240','#a89878','#6e604a',0);
 fossil.g.scale.z=0.35;
 for(let i=0;i<26;i++){const rk=mesh(new THREE.IcosahedronGeometry(0.12+rnd()*0.2,0),mat('#6e5e46',1),-7+rnd()*14,0.1,-1-rnd()*4.5,setB);rk.scale.y=0.6;rk.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 crate(setB,-4.5,0.38,-3.2,1.1,0.3);crate(setB,4.6,0.38,-3.3,1.05,-0.25);barrel(setB,5.9,-2.4);
 // glass vitrine with blue specimen
 box(3.6,0.14,1.3,M.wood2,0,0.75,-3.7,setB);
 for(const dx of[-1.65,1.65])box(0.13,0.75,1.1,M.wood,dx,0.37,-3.7,setB);
 const vit=box(3.5,1.25,1.15,M.glass,0,1.45,-3.7,setB);vit.castShadow=false;
 const spec=coelacanth(setB,0,1.42,-3.7,0.52,'#2e4a72','#eef4f4','#3d6e66',0.05);
 ANIM.push(t=>{spec.tail.rotation.y=Math.sin(t*1.6)*0.08});
 board('420M YEARS',-3.15,2.6,-4.6,0.3,0.82,setB,'FIRST FOSSILS');
 board('66M GONE',3.15,2.55,-4.7,-0.3,0.82,setB,'WITH THE DINOSAURS');}
// SET C deep lava cave Comoros x+40
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{const caveLight=new THREE.PointLight('#bfe0ea',260,34,1.55);caveLight.position.set(0,5.2,-2.5);setC.add(caveLight);
 const caveWarm=new THREE.PointLight('#ffd29a',120,22,1.6);caveWarm.position.set(-2.5,2.2,1.5);setC.add(caveWarm);}
{const fl=mesh(new THREE.CircleGeometry(36,48),mat('#5a707c',1),0,-0.02,-4,setC);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(22,12,0.6,mat('#46657e',1),0,4.6,-10.5,setC);
 for(let i=0;i<34;i++){const a=(i/34)*Math.PI;const rx=Math.cos(a)*9.5,ry2=Math.sin(a)*6.4+0.4;
  const rk=mesh(new THREE.IcosahedronGeometry(1.1+rnd()*1.3,0),i%2?mat('#527288',1):mat('#64849c',1),rx,ry2,-7.6-rnd()*1.6,setC);
  rk.scale.y=0.82;rk.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<20;i++){const rk=mesh(new THREE.IcosahedronGeometry(0.35+rnd()*0.7,0),i%2?mat('#5e7c92',1):mat('#4c687e',1),-8.5+rnd()*17,0.16,-1.2-rnd()*5.4,setC);
  rk.scale.y=0.62;rk.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<9;i++){const cor=sph(0.22+rnd()*0.2,i%3?mat('#c86a4a',0.9):mat('#d8a83a',0.9),-7.5+i*1.85,0.24,-2.2-(i%3)*1.5,setC);cor.scale.y=0.7;
  cyl(0.05,0.09,0.55,mat('#a85438',0.9),-7.5+i*1.85,0.55,-2.2-(i%3)*1.5,setC,7)}
 const swimmers=[];
 [[-1.6,3.15,-5.6,0.72],[2.6,4.15,-6.6,0.6],[-4.6,4.5,-7.2,0.5]].forEach(([x,y,z,s],i)=>{
  const f=coelacanth(setC,x,y,z,s,'#2e4a72','#eef4f4','#3d6e66',i===1?Math.PI-0.15:0.12);swimmers.push({...f,ph:i*2.1})});
 const bubbles=[];
 for(let i=0;i<36;i++){const b=sph(0.035+rnd()*0.07,new THREE.MeshStandardMaterial({color:'#cfeaf2',roughness:0.1,transparent:true,opacity:0.55}),-8+rnd()*16,rnd()*6,-2-rnd()*6,setC);
  b.castShadow=false;bubbles.push({m:b,ph:rnd()*9,sp:0.35+rnd()*0.5})}
 ANIM.push(t=>{swimmers.forEach(f=>{f.g.position.x=f.baseX+Math.sin(t*0.32+f.ph)*0.85;f.g.position.y=f.baseY+Math.sin(t*0.8+f.ph)*0.14;
   f.tail.rotation.y=Math.sin(t*2.1+f.ph)*0.22;f.fins.forEach((fn,i)=>{fn.rotation.x=Math.sin(t*2.1+f.ph+i*1.57)*0.2})});
  bubbles.forEach(b=>{b.m.position.y=0.3+((t*b.sp+b.ph)%6.2);b.m.position.x+=Math.sin(t*2+b.ph)*0.0012})});
 for(let i=0;i<3;i++){const ray=mesh(new THREE.ConeGeometry(1.15,9.5,10,1,true),new THREE.MeshBasicMaterial({color:'#9fd4e8',transparent:true,opacity:0.17,side:THREE.DoubleSide,depthWrite:false}),-4.5+i*4.5,4.9,-6.8,setC);
  ray.rotation.z=0.22;ray.castShadow=false;ray.receiveShadow=false}
 crate(setC,-4.4,0.38,-3.1,1.05,0.3);crate(setC,4.5,0.38,-3.2,1.0,-0.25);ropeCoil(setC,3.0,0.06,-1.6,0.9);
 board('DEEP CAVES',-3.15,2.6,-4.6,0.3,0.82,setC,'150-240 METRES');
 board('GOMBESSA',3.15,2.55,-4.7,-0.3,0.82,setC,'KNOWN ALL ALONG');}
// SET D Sulawesi market 1997 x+80
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{dockDecor(setD,'#2e7e8e');
 const volcano=mesh(new THREE.ConeGeometry(7.5,7.2,20),mat('#3e6e4e',1),6.5,2.9,-21,setD);volcano.castShadow=false;
 const crater=mesh(new THREE.ConeGeometry(1.7,1.1,14),mat('#5e4a3a',1),6.5,6.35,-21,setD);crater.castShadow=false;
 const hill=mesh(new THREE.ConeGeometry(6,4.6,18),mat('#4e7e56',1),-8.5,1.7,-20,setD);hill.castShadow=false;
 // market stalls
 for(const sx of[-5.4,5.4]){for(const dx of[-1.5,1.5])cyl(0.07,0.08,2.9,M.wood,sx+dx,1.45,-5.6,setD,8);
  const can=box(3.7,0.12,2.0,sx<0?mat('#c83a2a',0.85):mat('#1e7a6e',0.85),sx,3.0,-5.6,setD);can.rotation.x=0.16;
  for(let i=0;i<5;i++)box(0.36,0.13,2.02,M.white,sx-1.45+i*0.72,3.01,-5.6,setD).rotation.x=0.16;
  box(3.2,0.14,1.25,M.wood2,sx,1.02,-5.5,setD);
  for(let i=0;i<6;i++)smallFish(setD,sx-1.25+(i%3)*1.15,1.22,-5.75+Math.floor(i/3)*0.55,rnd()*0.8-0.4,i%2?'#c8a85a':'#8ab4c4');
  for(let i=0;i<4;i++){cyl(0.3,0.24,0.42,mat('#a8895a',0.95),sx-1.2+i*0.8,0.21,-4.35,setD,11);
   sph(0.24,i%2?mat('#e07a1e',0.8):mat('#6cc04a',0.8),sx-1.2+i*0.8,0.48,-4.35,setD).scale.y=0.65}}
 box(4.6,0.16,1.5,M.wood2,0,0.92,-3.55,setD);
 for(const dx of[-2.05,2.05])for(const dz of[-0.6,0.6])box(0.14,0.92,0.14,M.wood,dx,0.46,-3.55+dz,setD);
 box(4.3,0.07,1.25,mat('#e8dcc0',0.9),0,1.03,-3.55,setD);
 const brownFish=coelacanth(setD,0.45,1.58,-3.55,0.78,'#5e4a34','#e8dcc0','#7a6a44',0.06);
 ANIM.push(t=>{brownFish.tail.rotation.y=Math.sin(t*2.2)*0.13;brownFish.fins.forEach((f,i)=>{f.rotation.x=Math.sin(t*2.2+i*1.57)*0.12})});
 board('SULAWESI 1997',-3.15,2.6,-4.6,0.3,0.82,setD,'BROWN COELACANTH');
 board('RAJA LAUT',3.15,2.55,-4.7,-0.3,0.82,setD,'KING OF THE SEA');}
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
const lantern=new THREE.Group();scene.add(lantern);lantern.userData.hw=0.16;
{cyl(0.16,0.19,0.1,M.steel,0,-0.28,0,lantern,12);cyl(0.13,0.16,0.42,M.glass,0,0,0,lantern,12);
 const flame=sph(0.085,new THREE.MeshBasicMaterial({color:'#ffcf7a'}),0,-0.02,0,lantern);flame.scale.y=1.5;flame.castShadow=false;
 cyl(0.05,0.17,0.16,M.steel,0,0.29,0,lantern,12);
 const handle=mesh(new THREE.TorusGeometry(0.17,0.025,7,20),M.steel,0,0.42,0,lantern);
 ANIM.push(t=>{flame.scale.set(1+Math.sin(t*11)*0.12,1.5+Math.sin(t*13)*0.18,1)})}
const ropeProp=new THREE.Group();scene.add(ropeProp);ropeProp.userData.hw=0.26;
{for(let i=0;i<3;i++){const coil=mesh(new THREE.TorusGeometry(0.24-i*0.035,0.045,8,26),mat('#a8895a',0.95),0,i*0.07,0,ropeProp);coil.rotation.x=Math.PI/2}
 tube([V(0.2,0,0),V(0.45,-0.3,0.1),V(0.35,-0.62,0.16)],0.04,mat('#a8895a',0.95),ropeProp)}
const magnifier=new THREE.Group();scene.add(magnifier);magnifier.userData.hw=0.23;
{const ring=mesh(new THREE.TorusGeometry(0.23,0.035,9,30),M.gold,0,0.14,0,magnifier);
 const lens=mesh(new THREE.CircleGeometry(0.22,28),M.glass,0,0.14,0,magnifier);lens.castShadow=false;
 cyl(0.04,0.05,0.42,M.wood,0,-0.32,0,magnifier,9)}
const scaleProp=new THREE.Group();scene.add(scaleProp);scaleProp.userData.hw=0.2;
{const sc=sph(0.2,mat('#2e4a72',0.5,0.2),0,0.14,0,scaleProp);sc.scale.set(1.15,1.0,0.22);
 const sc2=sph(0.16,mat('#3d5f8a',0.5,0.2),0.14,0.02,0.03,scaleProp);sc2.scale.set(1.15,1.0,0.22);
 sph(0.045,M.white,-0.05,0.22,0.05,scaleProp).scale.z=0.4;
 cyl(0.03,0.04,0.34,M.wood,-0.1,-0.28,0,scaleProp,8).rotation.z=0.25}
const ruler=new THREE.Group();scene.add(ruler);ruler.userData.hw=0.36;
{box(0.78,0.16,0.035,mat('#f2cf2c',0.55),0,0,0,ruler);
 for(let i=0;i<9;i++)box(0.02,i%2?0.06:0.1,0.012,M.dark,-0.34+i*0.085,0.03,0.025,ruler)}
const PROPS=[binoculars,clipboard,lantern,ropeProp,magnifier,scaleProp,ruler];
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
const SETOFF=[0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,0,0,0,0,0,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,0,0,0];
const CARDS=[['EXTINCT... ALIVE?!',76,'#ffe36b'],
 ['EXTINCT FISH DO NOT FLOP!',56,'#ffffff'],
 ['BECAUSE: FISHERMEN KNEW!',62,'#a8e8e0'],
 ['DECEMBER 1938',80,'#ffe36b'],
 ['A WEIRD BLUE FISH?',68,'#ffffff'],
 ['FINS LIKE LITTLE LEGS!',62,'#a8e8e0'],
 ['STEEL BLUE, WHITE FLECKS',60,'#ffe36b'],
 ['FISH DO NOT HAVE LEGS!',62,'#ffffff'],
 ['LOBE FINS, BONE INSIDE',62,'#a8e8e0'],
 ['420 MILLION YEARS AGO',64,'#ffe36b'],
 ['VANISHED WITH DINOSAURS?',60,'#ffffff'],
 ['66 MILLION YEARS AGO',66,'#a8e8e0'],
 ['COMPLETELY GONE?',72,'#ffe36b'],
 ['CASE CLOSED? A FAKE?',64,'#ffffff'],
 ['NOT SO FAST!',88,'#ff8a6a'],
 ['A TRUE COELACANTH!',68,'#ffe36b'],
 ['ONE FISH PROVES NOTHING?',58,'#ffffff'],
 ['LATIMERIA CHALUMNAE',66,'#a8e8e0'],
 ['SECOND ONE: 1952!',72,'#ffe36b'],
 ['A VERY SHY FISH',72,'#ffffff'],
 ['GOMBESSA: KNOWN ALREADY',60,'#a8e8e0'],
 ['DEEP LAVA CAVES',76,'#ffe36b'],
 ['200 METRES DOWN?',72,'#ffffff'],
 ['NIGHT HUNTER',80,'#a8e8e0'],
 ['FINS LIKE FOUR LEGS',68,'#ffe36b'],
 ['IT WALKS UNDERWATER?',64,'#ffffff'],
 ['IT SWIMS, OTTO!',76,'#a8e8e0'],
 ['SULAWESI MARKET, 1997',62,'#ffe36b'],
 ['10,000 KILOMETRES AWAY!',60,'#ffffff'],
 ['A SEPARATE SPECIES!',66,'#a8e8e0'],
 ['RAJA LAUT: KING OF THE SEA',52,'#ffe36b'],
 ['TWO LIVING SPECIES?',66,'#ffffff'],
 ['RARE AND PROTECTED',68,'#a8e8e0'],
 ['THEY KEPT EVOLVING',68,'#ffe36b'],
 ['EXTINCT ON PAPER!',72,'#ffffff'],
 ['REFUSED TO DISAPPEAR',64,'#ffe36b']];
const TYPES=['hero','ots','ecu','crane','whip','hero','ots','whip','hero','crane','ots','ecu','crane','whip','dolly','ots','whip','hero','crane','ots','ecu','crane','whip','hero','ots','ecu','hero','crane','dolly','ots','whip','hero','crane','ots','whip','pullback'];
const PROPPLAN=[[clipboard,ruler],
 [ruler,clipboard],
 [clipboard,scaleProp],
 [ruler,clipboard],
 [clipboard,magnifier],
 [magnifier,clipboard],
 [ruler,magnifier],
 [magnifier,ruler],
 [scaleProp,clipboard],
 [clipboard,scaleProp],
 [clipboard,binoculars],
 [binoculars,clipboard],
 [clipboard,magnifier],
 [clipboard,ruler],
 [scaleProp,clipboard],
 [clipboard,scaleProp],
 [ruler,clipboard],
 [clipboard,ruler],
 [binoculars,clipboard],
 [clipboard,binoculars],
 [lantern,ropeProp],
 [lantern,clipboard],
 [ropeProp,lantern],
 [lantern,ropeProp],
 [magnifier,lantern],
 [ropeProp,clipboard],
 [lantern,magnifier],
 [clipboard,ruler],
 [ruler,clipboard],
 [clipboard,scaleProp],
 [scaleProp,clipboard],
 [clipboard,ruler],
 [ruler,clipboard],
 [magnifier,clipboard],
 [clipboard,binoculars],
 [clipboard,ruler]];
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
const KEYWORDS=new Set(["fish", "declared", "extinct", "showed", "alive", "flop", "docks", "because", "comoro", "fishermen", "already", "knew", "science", "looked", "december", "1938", "trawler", "east", "london", "south", "africa", "weird", "blue", "curator", "marjorie", "courtenay-latimer", "fins", "little", "legs", "metres", "steel", "white", "flecks", "lobe", "fleshy", "supported", "bone", "inside", "coelacanths", "fossils", "four", "hundred", "twenty", "million", "years", "vanished", "dinosaurs", "scientists", "thought", "sixty-six", "younger", "known", "group", "completely", "gone", "case", "closed", "fake", "fast", "sketched", "sent", "scales", "smith", "february", "1939", "recognized", "true", "coelacanth", "proves", "nothing", "stray", "named", "latimeria", "chalumnae", "latimer", "chalumna", "river", "waited", "second", "living", "specimen", "appeared", "1952", "fourteen", "shy", "comoros", "called", "gombessa", "deep", "lava", "caves", "rocky", "canyons", "hiding", "two", "down", "wonder", "nobody", "night", "drift", "slowly", "hunting", "squid", "small", "paired", "move", "pattern", "four-legged", "animal", "walks", "underwater", "swims", "otto", "echo", "distant", "ancestors", "1997", "brown", "sulawesi", "market", "almost", "ten", "thousand", "kilometres", "away", "1998", "indonesian", "confirmed", "separate", "species", "menadoensis", "raja", "laut", "king", "sea", "rare", "protected", "still", "danger", "fossil", "nickname", "kept", "evolving", "paper", "got", "subscribe", "refused", "disappear"]);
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
