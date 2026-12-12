// Video 182 Pufferfish Sand Art — GAYA BARU + MANDAT 13 Des + Harness2.
// Rigged 3D white deadpan heads, pear bodies, noodle limbs, mitten hands, two legs+dive boots planted on sand,
// realistic props from ref photos (radial sand circle+maze center, white-spotted pufferfish, underwater camera,
// dive slate, measuring tape, shells/coral), Anton word captions, dark-warm grade luma 100-130.
// Hero HANA vs doubter BEN. TANPA Tommy/Raka. Speaker besar jelas, kamera selalu bergerak.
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
const SPEAKER=['elias','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur','elias','narr','cur'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#1d5a6e');
scene.fog=new THREE.Fog('#1d4e62',28,105);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#bfe0e8','#6a5a3e',2.15);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe0b0',2.55);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.8,0.45).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.92;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.05;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#1c2c34',shoeCol:'#14202a',flatCloth:true,noodle:true,mitten:true};
// HANA hero marine biologist teal wetsuit + boonie; BEN doubter diver orange + cap
const elias=SR.build({...base,jacket:'#12808a',jacket2:'#0a5560',style:'tunic',details:['buttons','belt'],btn:'#f2cf2c',beltCol:'#14202a',pattern:['hstripes','#f6ead2'],hat:'cap',hatCol:'#f2cf2c',shoeCol:'#f2cf2c'});
const cur=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['collar','belt'],beltCol:'#14202a',pattern:['stripes','#1c3a5e'],hat:'cap',hatCol:'#1c3a5e',shoeCol:'#c83a2a'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#e58ab0','#b85a86',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#12808a','#8e1b22','#f2cf2c'][i%3]}));
const ALL=[elias,cur,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#0c2a30',transparent:true,opacity:0.38,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=182;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ae986e';g.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){g.fillStyle=['rgba(150,130,92,.4)','rgba(238,228,196,.45)','rgba(110,98,70,.3)'][i%3];g.fillRect(rnd()*w,rnd()*h,2+rnd()*5,2+rnd()*3)}
 for(let i=0;i<60;i++){g.strokeStyle='rgba(140,122,86,.35)';g.lineWidth=2;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*0.3,y-14,w*0.7,y+14,w,y);g.stroke()}},8,8);
const texFish=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#8a6a34';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['rgba(120,92,44,.5)','rgba(170,138,76,.45)'][i%2];g.fillRect(rnd()*w,rnd()*h,4,3)}
 for(let i=0;i<150;i++){g.fillStyle='rgba(255,252,240,.92)';g.beginPath();g.arc(rnd()*w,rnd()*h*0.72,3+rnd()*6,0,7);g.fill()}
 g.fillStyle='rgba(240,238,228,.95)';g.fillRect(0,h*0.78,w,h*0.22)});
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={sand:mat('#ffffff',1,0,texSand),sandPale:mat('#c4ae7e',1),sandDark:mat('#d8c49a',1,0,texSand),ridge:mat('#cbb586',1),
 rock:mat('#5e6a62',1),rock2:mat('#76827a',1),coral:mat('#e07a5a',0.9),coral2:mat('#e58ab0',0.9),coral3:mat('#f2a03c',0.9),
 weed:mat('#2e7a4a',0.95),weed2:mat('#4a9a5a',0.95),shell:mat('#f2e2c8',0.6),shell2:mat('#e8b48a',0.6),
 steel:mat('#6e767e',0.42,0.75),darkSteel:mat('#2c3438',0.5,0.6),black:mat('#1c2226',0.55,0.25),
 white:mat('#f4f1e6',0.8),yellow:mat('#f2cf2c',0.65),red:mat('#c83a2a',0.65),teal:mat('#12808a',0.65),
 glass:new THREE.MeshStandardMaterial({color:'#7fd8e8',roughness:0.12,metalness:0.3,emissive:'#2a7a92',emissiveIntensity:0.5}),
 fish:mat('#ffffff',0.75,0,texFish),fin:mat('#c8a86a',0.8),egg:new THREE.MeshStandardMaterial({color:'#ffe8b8',roughness:0.35,emissive:'#c89a4a',emissiveIntensity:0.35}),
 wood:mat('#7a5a36',0.9),star:mat('#e8842c',0.9)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5aa8bc');gr.addColorStop(0.35,'#2a7288');gr.addColorStop(0.75,'#17465c');gr.addColorStop(1,'#0f3044');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=14;scene.add(sky);
 const glow=sph(3.2,new THREE.MeshBasicMaterial({color:'#fff2c8',fog:false,transparent:true,opacity:0.85}),-28,52,-90,scene);glow.castShadow=false}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#0a5560';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#143e52';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.6,M.wood,-0.8*scale,-1.2*scale,-0.05,g);cyl(0.05,0.06,1.6,M.wood,0.8*scale,-1.2*scale,-0.05,g);return g}
// shell: spiral of shrinking spheres + lip
function shell(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<6;i++){const a=i*0.85,r=0.16-i*0.02;const b=sph(r,i%2?M.shell:M.shell2,Math.cos(a)*0.11,Math.sin(a)*0.05+0.05,i*0.035,g);b.scale.set(1,0.82,1.25)}
 const lip=sph(0.15,M.shell2,0.16,0.02,0.02,g);lip.scale.set(0.5,0.9,1.3);return g}
function coral(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const cm=[M.coral,M.coral2,M.coral3][Math.floor(rnd()*3)];
 function branch(px,py,pz,rx,rz,len,r,depth){const b=cyl(r*0.65,r,len,cm,px,py+len/2,pz,g,8);b.rotation.set(rx,0,rz);
  const tip=sph(r*0.85,cm,px+Math.sin(rz)*len*0.9,py+len*0.95,pz-Math.sin(rx)*len*0.9,g);
  if(depth>0){branch(px+Math.sin(rz)*len*0.7,py+len*0.8,pz,rx+0.45,rz+0.4,len*0.68,r*0.7,depth-1);
   branch(px+Math.sin(rz)*len*0.7,py+len*0.8,pz,rx-0.4,rz-0.5,len*0.62,r*0.7,depth-1)}}
 branch(0,0,0,0,0.12,0.85,0.1,2);return g}
function seaweed(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<6;i++){const h=0.9+rnd()*0.9;const b=mesh(new THREE.ConeGeometry(0.09,h,6),i%2?M.weed:M.weed2,(rnd()-0.5)*0.5,h/2,(rnd()-0.5)*0.5,g);
  b.scale.z=0.35;b.rotation.z=(rnd()-0.5)*0.4}return g}
function starfish(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0.05,z);g.rotation.y=ry;parent.add(g);
 sph(0.13,M.star,0,0.03,0,g).scale.y=0.45;
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const armM=mesh(new THREE.ConeGeometry(0.09,0.42,8),M.star,Math.cos(a)*0.22,0.02,Math.sin(a)*0.22,g);
  armM.rotation.set(Math.sin(a)*1.45,0,-Math.cos(a)*1.45);armM.scale.y=1}return g}
// THE SAND CIRCLE (ref Osaka): 28 radial ridges + dark ditches + maze center + shell/coral decoration
function sandCircle(parent,cx,cz,R=3.3,decorated=true,eggs=false){const g=new THREE.Group();g.position.set(cx,0,cz);parent.add(g);
 const disc=mesh(new THREE.CircleGeometry(R*1.12,44),M.sandPale,0,0.015,0,g);disc.rotation.x=-Math.PI/2;disc.castShadow=false;
 const center=mesh(new THREE.CircleGeometry(R*0.46,36),mat('#cdbb8c',1),0,0.05,0,g);center.rotation.x=-Math.PI/2;center.castShadow=false;
 // maze center: flattened torus arcs
 for(let i=0;i<42;i++){const a=rnd()*Math.PI*2,rr=0.18+rnd()*R*0.38;
  const arc=mesh(new THREE.TorusGeometry(0.16+rnd()*0.3,0.045,7,14,1.4+rnd()*1.8),M.ridge,Math.cos(a)*rr,0.07,Math.sin(a)*rr,g);
  arc.rotation.x=-Math.PI/2;arc.rotation.z=rnd()*Math.PI*2;arc.scale.y=1}
 // radial ridges + ditches
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2;
  const ridge=sph(0.5,M.ridge,Math.cos(a)*R*0.74,0.07,Math.sin(a)*R*0.74,g);
  ridge.scale.set(R*0.46,0.3,0.4);ridge.rotation.y=-a;
  const a2=a+Math.PI/28;
  const ditch=box(R*0.56,0.02,0.18,M.sandDark,Math.cos(a2)*R*0.74,0.02,Math.sin(a2)*R*0.74,g);ditch.rotation.y=-a2;
  if(decorated&&i%3===0)shell(g,Math.cos(a)*R*0.86,0.24,Math.sin(a)*R*0.86,0.55,rnd()*3);
  if(decorated&&i%7===2){const c=sph(0.13,i%2?M.coral:M.coral2,Math.cos(a)*R*0.62,0.3,Math.sin(a)*R*0.62,g);c.scale.y=0.7}}
 if(eggs)for(let i=0;i<70;i++){const a=rnd()*Math.PI*2,rr=rnd()*0.55;sph(0.045,M.egg,Math.cos(a)*rr,0.1,Math.sin(a)*rr,g)}
 return g}
function seabedSet(parent,boards,opts={}){const fl=mesh(new THREE.CircleGeometry(46,44),M.sand,0,-0.06,-3,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 sandCircle(parent,0,-3.4,opts.R||3.3,opts.decorated!==false,!!opts.eggs);
 // rocks + coral + weed ring (dense, neat)
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2+0.2,rr=9+rnd()*4;
  const r=sph(0.6+rnd()*1.1,i%2?M.rock:M.rock2,Math.cos(a)*rr,0.1,-3.4+Math.sin(a)*rr*0.72,parent);r.scale.y=0.62}
 for(let i=0;i<9;i++){const x=-9+i*2.25+(rnd()-0.5);coral(parent,x,-8.6-rnd()*2.4,0.9+rnd()*0.8);seaweed(parent,x+1,-7.6-rnd()*2,1+rnd()*0.6)}
 coral(parent,-5.6,-1.2,1.25);coral(parent,5.8,-1.6,1.1);seaweed(parent,-4.9,0.9,1.2);seaweed(parent,5.0,0.7,1.1);
 starfish(parent,-3.4,1.5,0.6);starfish(parent,3.7,1.2,2.1);starfish(parent,-6.2,-3.8,1.2);
 for(let i=0;i<6;i++)shell(parent,-6+rnd()*12,0.08,-0.6-rnd()*1.2,0.45+rnd()*0.3,rnd()*3);
 // measuring tape across circle front edge
 const tape=box(6.6,0.035,0.14,M.yellow,0,0.24,-3.4,parent);
 for(let i=0;i<16;i++)box(0.025,0.045,0.1,M.black,-3.1+i*0.41,0.25,-3.4,parent);
 // light rays + bubbles + distant fish school
 for(let i=0;i<5;i++){const ray=mesh(new THREE.ConeGeometry(0.9,13,10,1,true),
   new THREE.MeshBasicMaterial({color:'#c8f0e8',transparent:true,opacity:0.045,depthWrite:false,side:THREE.DoubleSide}),-6+i*3,6.5,-8,parent);
  ray.rotation.z=0.32;ray.castShadow=false}
 for(let i=0;i<26;i++){const b=sph(0.05+rnd()*0.09,new THREE.MeshStandardMaterial({color:'#dff6fa',transparent:true,opacity:0.55,roughness:0.1}),
   -7+rnd()*14,0.6+rnd()*4.6,-6+rnd()*7,parent);b.castShadow=false}
 for(let i=0;i<12;i++){const f=sph(0.16,mat('#3a7a9a',0.7),-8+i*1.35,3.4+Math.sin(i*1.7)*0.4,-11.5,parent);f.scale.set(1.9,0.75,0.45);
  const tail=mesh(new THREE.ConeGeometry(0.14,0.3,6),mat('#2e6280',0.7),-8+i*1.35-0.42,3.4+Math.sin(i*1.7)*0.4,-11.5,parent);tail.rotation.z=1.57;tail.scale.z=0.35}
 boards.forEach(b=>board(b[0],b[1],b[2],b[3],b[4],b[5],parent,b[6]||''));}
// SET A main circle x0 | B detail x-40 | C maze+eggs x+40 | D payoff x+80
const setA=new THREE.Group();scene.add(setA);
seabedSet(setA,[['2 METERS!',-4.6,2.9,-5.6,0.32,0.95,'10 CM ARTIST'],['AMAMI OSHIMA',4.7,2.9,-5.8,-0.3,0.9,'JAPAN']]);
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
seabedSet(setB,[['1995',-4.6,2.9,-5.6,0.32,0.95,'MYSTERY CIRCLES'],['7-9 DAYS',4.7,2.9,-5.8,-0.3,0.92,'ALMOST NONSTOP']],{R:3.0});
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
seabedSet(setC,[['FINE SAND',-4.6,2.9,-5.6,0.32,0.95,'EGGS HERE'],['USED ONCE!',4.7,2.9,-5.8,-0.3,0.92,'NEVER REUSED']],{eggs:true});
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
seabedSet(setD,[['GREATEST ARTIST',-4.6,2.9,-5.6,0.32,0.95,'NATURE WINS'],['2-METER ART!',4.7,2.9,-5.8,-0.3,0.95,'BY A 10 CM FISH']],{eggs:true});
// PUFFERFISH (ref: brown-yellow, white spots, silvery belly, small fins, fan tail, beak mouth, big eyes)
function pufferfish(female=false){const g=new THREE.Group();scene.add(g);
 const body=sph(0.3,M.fish,0,0,0,g);body.scale.set(0.92,0.88,1.35);
 const belly=sph(0.26,mat('#eef0e6',0.8),0,-0.13,0.05,g);belly.scale.set(0.85,0.7,1.25);
 const head=sph(0.24,M.fish,0,0.05,0.3,g);head.scale.set(0.95,0.92,0.95);
 for(const sd of[-1,1]){const eye=sph(0.075,mat('#14100c',0.35),sd*0.16,0.14,0.47,g);
  sph(0.026,new THREE.MeshBasicMaterial({color:'#ffffff'}),sd*0.19,0.19,0.53,g).castShadow=false;
  const brow=sph(0.09,M.fin,sd*0.16,0.23,0.44,g);brow.scale.set(1.15,0.45,0.8)}
 const mouth=mesh(new THREE.TorusGeometry(0.055,0.028,8,14),mat('#a86a4a',0.7),0,-0.05,0.53,g);
 const fins=[];
 for(const sd of[-1,1]){const fin=mesh(new THREE.ConeGeometry(0.13,0.3,8),M.fin,sd*0.3,-0.05,0.12,g);
  fin.scale.z=0.32;fin.rotation.z=sd*1.9;fins.push(fin)}
 const dorsal=mesh(new THREE.ConeGeometry(0.11,0.26,8),M.fin,0,0.3,-0.18,g);dorsal.scale.z=0.35;dorsal.rotation.x=-0.5;
 const anal=mesh(new THREE.ConeGeometry(0.1,0.24,8),M.fin,0,-0.3,-0.18,g);anal.scale.z=0.35;anal.rotation.x=0.6;fins.push(anal);
 const tail=mesh(new THREE.ConeGeometry(0.19,0.34,10),M.fin,0,0,-0.52,g);tail.scale.set(1.15,1,0.3);tail.rotation.x=-1.57;fins.push(tail);
 if(female)g.scale.setScalar(0.92);
 return {g,fins,body}}
const fish=pufferfish(),fishF=pufferfish(true);
// sand puff particles for digging
const puffs=new THREE.Group();scene.add(puffs);const puffBalls=[];
for(let i=0;i<16;i++){const b=sph(0.09,new THREE.MeshStandardMaterial({color:'#e8dcb4',transparent:true,opacity:0.6,roughness:1}),0,-10,0,puffs);b.castShadow=false;puffBalls.push(b)}
function placeFish(f,x,y,z,ry,t,flap=1,scale=1){f.g.visible=true;f.g.position.set(x,y+Math.sin(t*2.6)*0.045,z);
 f.g.rotation.set(Math.sin(t*3.1)*0.05,ry+Math.sin(t*4.2)*0.09,Math.sin(t*3.7)*0.05);
 const base=f===fishF?0.92:1;f.g.scale.setScalar(base*scale);
 f.fins.forEach((fin,i)=>{fin.rotation.x=Math.sin(t*17+i*1.9)*0.55*flap})}
function sandPuff(x,y,z,t){puffs.visible=true;puffBalls.forEach((b,i)=>{const ph=((t*0.9+i/16)%1);
 b.position.set(x+Math.sin(i*2.4)*0.34*ph,y+ph*0.5,z+Math.cos(i*2.4)*0.34*ph);
 const s=0.6+ph*1.5;b.scale.setScalar(s);b.material.opacity=0.6*(1-ph)})}
// held props: underwater camera housing / dive slate / shell
const camProp=new THREE.Group();scene.add(camProp);camProp.scale.setScalar(0.74);camProp.userData.hw=0.37;
{box(0.56,0.42,0.34,M.black,0,0,0,camProp);box(0.6,0.1,0.38,M.darkSteel,0,0.26,0,camProp);
 const port=cyl(0.16,0.18,0.16,M.darkSteel,0,0.02,0.24,camProp,20);port.rotation.x=Math.PI/2;
 const lens=cyl(0.125,0.125,0.03,M.glass,0,0.02,0.33,camProp,20);lens.rotation.x=Math.PI/2;
 sph(0.045,new THREE.MeshBasicMaterial({color:'#bdf2ff'}),0.05,0.08,0.35,camProp).castShadow=false;
 for(const sd of[-1,1]){const h=cyl(0.035,0.035,0.34,M.steel,sd*0.36,0,0.02,camProp,10);
  box(0.12,0.06,0.06,M.darkSteel,sd*0.31,0.18,0.02,camProp);box(0.12,0.06,0.06,M.darkSteel,sd*0.31,-0.18,0.02,camProp)}
 cyl(0.045,0.045,0.07,M.red,0.16,0.35,0.05,camProp,12);
 const scr=box(0.34,0.24,0.02,M.glass,0,0.02,-0.185,camProp);
 const tex=canvasTex(200,140,(g,w,h)=>{g.fillStyle='#1d6a7e';g.fillRect(0,0,w,h);g.strokeStyle='#e8dcb4';g.lineWidth=5;
  g.beginPath();g.arc(w/2,h/2,44,0,7);g.stroke();for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.beginPath();g.moveTo(w/2+Math.cos(a)*22,h/2+Math.sin(a)*22);g.lineTo(w/2+Math.cos(a)*44,h/2+Math.sin(a)*44);g.stroke()}
  g.fillStyle='#ffe14d';g.font='28px Anton, sans-serif';g.textAlign='center';g.fillText('REC',38,32)});
 mesh(new THREE.PlaneGeometry(0.32,0.22),new THREE.MeshStandardMaterial({map:tex,roughness:0.4,emissive:'#ffffff',emissiveIntensity:0.25,emissiveMap:tex}),0,0.02,-0.2,camProp).rotation.y=Math.PI}
const slate=new THREE.Group();scene.add(slate);slate.userData.hw=0.2;
{box(0.38,0.5,0.035,M.white,0,0,0,slate);box(0.42,0.54,0.02,M.teal,0,0,-0.025,slate);
 const tex=canvasTex(220,290,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);g.fillStyle='#143e52';g.textAlign='center';
  g.font='44px Anton, sans-serif';g.fillText('2.0 m',w/2,62);g.strokeStyle='#12808a';g.lineWidth=6;g.beginPath();g.arc(w/2,165,62,0,7);g.stroke();
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.beginPath();g.moveTo(w/2+Math.cos(a)*30,165+Math.sin(a)*30);g.lineTo(w/2+Math.cos(a)*62,165+Math.sin(a)*62);g.stroke()}
  g.fillStyle='#8e2f1c';g.font='36px Anton, sans-serif';g.fillText('10 cm?!',w/2,262)});
 mesh(new THREE.PlaneGeometry(0.35,0.46),new THREE.MeshStandardMaterial({map:tex,roughness:0.7}),0,0,0.025,slate);
 const pencil=cyl(0.02,0.02,0.3,M.yellow,0.24,0.05,0.04,slate,8);pencil.rotation.z=0.25}
const heldShell=shell(scene,0,-10,0,1.0,0.4);heldShell.userData.hw=0.2;
function holdProp(c,prop,dx=0,dy=1.02,dz=0.58){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,0);
 const hw=prop.userData.hw||0.2;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4));}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<25?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=camU(t,li);look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;camProp.visible=false;slate.visible=false;heldShell.visible=false;fish.g.visible=false;fishF.g.visible=false;puffs.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const wr=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;const w=clamp(wr*0.88+0.12*camU(t,li));
 look(vl(pa,pb,w),vl(ta,tb,w),44,Math.sin(wr*Math.PI)*roll)}
const hero=(t,li,ox=0)=>camMove(t,li,V(ox+0.05,1.0,4.7),V(ox+0.05,1.22,3.9),V(ox+0.1,1.5,-1.8),V(ox+0.12,1.55,-2.1),46);
const crane=(t,li,ox=0)=>camMove(t,li,V(ox,4.6,8.6),V(ox,2.6,6.2),V(ox,1.7,-3.4),V(ox,1.75,-3.9),50);
const ots=(t,li,ox=0)=>camMove(t,li,V(ox+2.2,1.7,3.5),V(ox+1.6,1.6,2.6),V(ox-0.1,1.52,-2.6),V(ox-0.15,1.55,-3.0),43);
const ecu=(t,li,ox=0)=>camMove(t,li,V(ox+1.3,2.0,3.9),V(ox+0.95,1.9,3.0),V(ox-0.45,1.35,-1.7),V(ox-0.6,1.4,-2.0),40,0,31);
// 1 hero low push hook: Hana+kamera, lingkaran radial belakang, ikan di tengah
shot(0,t=>{hideAll();duo(-0.35,0.35,1.35,-1.7,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,-0.98,0.82,-0.85,2.7,t,1,1.35);
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.4+i*1.1,-0.9-i*0.5,-0.4);idle(c,t);face(c,'wide')});
 hero(t,0);shadowR=11;cardAt=['2-METER SAND ART!',300,92,'#ffe36b']});
// 2 OTS Ben: pita ukur vs ikan kecil
shot(1,t=>{hideAll();duo(-1.5,0.2,0.75,-0.5,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 holdProp(cur,slate,0,1.02,0.48);pointAt(cur,V(0,0.2,0.05),'Left');holdProp(elias,camProp);
 placeFish(fish,-0.4,0.4,-2.6,2.4,t,1,1.1);
 ots(t,1);shadowR=10;bangAt=headC(cur).add(V(0.3,0.5,0));cardAt=['ONLY 10 CM?!',302,100,'#ffe36b']});
// 3 ECU snap because: betina menilai
shot(2,t=>{hideAll();place(elias,-0.85,-0.1,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,camProp,0,1.08,0.6);
 place(cur,0.85,-0.9,-0.75);idle(cur,t);face(cur,'wide');holdProp(cur,slate);
 placeFish(fish,0,0.42,-3.4,2.8,t,1.4,1.3);placeFish(fishF,1.7,0.65,-3.0,-2.2,t,0.8,1.15);
 ecu(t,2);shadowR=9;cardAt=['SHE JUDGES THE ART',290,80,'#7fe8d8']});
// 4 crane-down 1995 Amami (set B)
shot(3,t=>{hideAll();duo(-41.4,0.85,-38.9,0.35,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,-40,0.42,-3.4,2.7,t,1,1.2);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-43.4+i*1.15,0.1-i*0.3,0.35);idle(c,t);face(c,'calm')});
 crane(t,3,-40);shadowR=14;cardAt=['1995: MYSTERY CIRCLES',288,72,'#ffe36b']});
// 5 whip aliens
shot(4,t=>{hideAll();duo(-41.4,0.2,-38.9,-0.4,0.55,-0.8);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);holdProp(elias,camProp);
 placeFish(fish,-40.2,0.42,-3.2,2.6,t,1.2,1.2);
 whipCam(t,4,V(-42.6,1.7,3.6),V(-37.9,1.65,3.3),V(-41,1.58,-1.9),V(-39.2,1.58,-2.0));shadowR=10;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['ALIENS?!',302,104,'#ffe36b']});
// 6 hero low misteri bertahun-tahun
shot(5,t=>{hideAll();duo(-40.55,0.9,-39.15,0.3,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 pointAt(elias,V(-40,0.4,-3.4));holdProp(cur,slate);placeFish(fish,-40,0.42,-3.4,2.7,t,1,1.2);
 hero(t,5,-40);shadowR=11;cardAt=['BUILDER: UNKNOWN',292,84,'#7fe8d8']});
// 7 crane peneliti menangkap basah 2011
shot(6,t=>{hideAll();duo(-1.4,0.85,1.15,0.35,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);
 const p=prog(t,6);placeFish(fish,lerp(-1.8,0.6,p),0.42,lerp(-5.2,-2.4,p),2.75,t,1.6,1.35);sandPuff(lerp(-1.8,0.6,p),0.25,lerp(-5.2,-2.4,p),t);
 crane(t,6);shadowR=14;cardAt=['2011: CAUGHT BUILDING!',288,74,'#ffe36b']});
// 8 whip potato
shot(7,t=>{hideAll();duo(-1.35,-0.2,1.05,-0.8,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);holdProp(elias,camProp);
 placeFish(fish,0,0.55,-2.2,2.9,t,0.7,1.5);
 whipCam(t,7,V(-2.7,1.75,3.7),V(2.1,1.65,3.3),V(-0.7,1.58,-2.1),V(0.2,1.58,-2.2),-0.05);shadowR=10;cardAt=['A POTATO ARTIST?',292,82,'#ffffff']});
// 9 ECU snap perut menekan pasir
shot(8,t=>{hideAll();place(elias,-0.7,0.1,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,camProp,0,1.1,0.62);
 place(cur,0.9,-0.7,-0.8);idle(cur,t);face(cur,'wide');holdProp(cur,slate);
 placeFish(fish,0.1,0.3,-2.6,2.8,t,1.8,1.6);sandPuff(0.1,0.18,-2.6,t);
 ecu(t,8);shadowR=8;cardAt=['BELLY FIRST',296,96,'#ffe36b']});
// 10 OTS parit radial luar-ke-dalam (set B)
shot(9,t=>{hideAll();duo(-41.5,0.4,-38.9,-0.2,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);pointAt(cur,V(-40,0.3,-3.4),'Left');
 const p=prog(t,9);placeFish(fish,-40+Math.cos(2.2)*lerp(3.0,1.2,p),0.42,-3.4+Math.sin(2.2)*lerp(3.0,1.2,p),-2.2+Math.PI,t,1.8,1.3);
 sandPuff(fish.g.position.x,0.2,fish.g.position.z,t);
 ots(t,9,-40);shadowR=10;cardAt=['OUTSIDE TO INSIDE',290,80,'#7fe8d8']});
// 11 whip ribuan kayuhan
shot(10,t=>{hideAll();duo(-41.35,-0.2,-38.95,-0.8,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);holdProp(elias,camProp);
 placeFish(fish,-40,0.42,-2.8,2.7,t,2.2,1.4);sandPuff(-40,0.2,-2.8,t);
 whipCam(t,10,V(-42.7,1.75,3.7),V(-37.9,1.65,3.3),V(-40.7,1.58,-2.1),V(-39.8,1.58,-2.2));shadowR=10;cardAt=['THOUSANDS OF STROKES',286,70,'#ffffff']});
// 12 hero low 7-9 hari
shot(11,t=>{hideAll();duo(-40.7,0.3,-39.05,-0.4,0.5,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,-40.1,0.42,-3.1,2.7,t,1.6,1.3);sandPuff(-40.1,0.2,-3.1,t);
 hero(t,11,-40);shadowR=10;cardAt=['7 TO 9 DAYS!',298,96,'#ffe36b']});
// 13 crane 25-30 punggungan maze
shot(12,t=>{hideAll();duo(-1.35,1.1,1.15,0.5,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,0,0.42,-3.4,2.7,t,1.2,1.25);
 crane(t,12);shadowR=14;cardAt=['25-30 RIDGES',296,92,'#7fe8d8']});
// 14 OTS dekorasi?
shot(13,t=>{hideAll();duo(-1.3,0.1,0.85,-0.5,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 holdProp(cur,slate,0,1.0,0.46);holdProp(elias,heldShell,0,1.05,0.55);
 placeFish(fish,0.3,0.42,-2.9,2.6,t,1.2,1.25);
 ots(t,13);shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['HE DECORATES TOO?',290,78,'#ffffff']});
// 15 ECU snap kerang/koral di punggungan
shot(14,t=>{hideAll();place(elias,-0.7,0.15,0.6);idle(elias,t);face(elias,'grin');holdProp(elias,heldShell,0,1.12,0.58);
 place(cur,0.9,-0.65,-0.8);idle(cur,t);face(cur,'wide');holdProp(cur,slate);
 placeFish(fish,0.2,0.45,-2.7,2.7,t,1.3,1.4);
 ecu(t,14);shadowR=8;cardAt=['SHELLS + CORAL',294,88,'#ffe36b']});
// 16 crane pasir halus ke tengah (set C)
shot(15,t=>{hideAll();duo(38.65,1.1,41.15,0.5,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,40,0.42,-3.4,2.7,t,1.5,1.25);sandPuff(40,0.25,-3.4,t);
 crane(t,15,40);shadowR=14;cardAt=['FINE SAND FUNNEL',292,82,'#7fe8d8']});
// 17 whip plumbing
shot(16,t=>{hideAll();duo(39.15,0.0,40.85,-0.6,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');
 holdProp(cur,slate,0,1.0,0.46);holdProp(elias,camProp);placeFish(fish,40.1,0.42,-3.0,2.7,t,1.2,1.25);
 whipCam(t,16,V(38.0,1.75,3.8),V(41.9,1.65,3.4),V(39.4,1.55,-2.0),V(40.3,1.55,-2.1));shadowR=10;cardAt=['ART = PLUMBING?',294,86,'#ffffff']});
// 18 hero low telur pasir halus
shot(17,t=>{hideAll();duo(39.35,0.5,40.95,-0.3,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,camProp);pointAt(cur,V(40,0.3,-3.4),'Left');
 placeFish(fish,39.7,0.42,-3.2,2.7,t,1,1.25);placeFish(fishF,40.5,0.5,-3.5,-2.4,t,0.8,1.15);
 hero(t,17,40);shadowR=11;cardAt=['EGGS ON FINE SAND',290,80,'#ffe36b']});
// 19 OTS betina masuk tengah
shot(18,t=>{hideAll();duo(38.7,0.6,41.1,0.0,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);
 const p=prog(t,18);placeFish(fishF,lerp(43.2,40.4,p),lerp(0.9,0.5,p),lerp(-4.6,-3.5,p),-2.5,t,1,1.2);
 placeFish(fish,39.6,0.45,-3.2,2.6,t,1.6,1.25);
 ots(t,18,40);shadowR=10;cardAt=['SHE APPROVES!',296,92,'#7fe8d8']});
// 20 whip kalau ditolak
shot(19,t=>{hideAll();duo(39.15,0.0,40.85,-0.6,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'wide');face(elias,'calm');wave(cur,t);holdProp(elias,camProp);
 placeFish(fish,40,0.42,-3.1,2.7,t,1,1.25);placeFish(fishF,42.6,0.8,-4.4,-1.8,t,0.9,1.1);
 whipCam(t,19,V(38.0,1.7,3.6),V(41.9,1.62,3.3),V(39.4,1.58,-2.2),V(40.3,1.58,-2.3),-0.05);shadowR=10;cardAt=['IF SHE SAYS NO?',294,84,'#ffffff']});
// 21 hero low lingkaran baru (set B)
shot(20,t=>{hideAll();duo(-40.7,0.4,-39.05,-0.4,0.5,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);
 const p=prog(t,20);placeFish(fish,lerp(-41.6,-39.2,p),0.42,lerp(-4.8,-2.6,p),2.6,t,1.7,1.3);sandPuff(fish.g.position.x,0.2,fish.g.position.z,t);
 hero(t,20,-40);shadowR=10;cardAt=['BRAND-NEW CIRCLE',292,84,'#ffe36b']});
// 22 dolly-zoom Dutch tidak pernah dipakai ulang
shot(21,t=>{hideAll();duo(-41.25,0.5,-38.95,0.0,0.35,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);pointAt(cur,V(-40,0.3,-3.4),'Left');placeFish(fish,-40,0.42,-3.4,2.7,t,1.2,1.25);
 camMove(t,21,V(-40,2.9,7.9),V(-40,3.9,9.4),V(-39.9,1.7,-3.4),V(-39.9,1.65,-3.9),50,0.045,36);shadowR=14;cardAt=['NEVER REUSED',294,90,'#ffe36b']});
// 23 whip used once
shot(22,t=>{hideAll();duo(-40.85,0.0,-39.15,-0.6,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);holdProp(elias,camProp);
 placeFish(fish,-40,0.42,-3.0,2.7,t,1,1.25);
 whipCam(t,22,V(-42.0,1.7,3.6),V(-38.1,1.62,3.3),V(-40.6,1.58,-2.2),V(-39.7,1.58,-2.3));shadowR=10;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['USED ONCE?!',300,100,'#ffe36b']});
// 24 hero close jaga telur (set C)
shot(23,t=>{hideAll();duo(39.5,0.2,40.9,-0.6,0.35,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');
 holdProp(elias,camProp);placeFish(fish,40,0.45,-3.3,2.8,t,1.8,1.35);
 camMove(t,23,V(40.2,1.05,3.6),V(40.05,1.2,2.95),V(40.05,1.68,-1.9),V(40.08,1.74,-2.15),45);shadowR=11;cardAt=['HE GUARDS THE EGGS',290,78,'#7fe8d8']});
// 25 crane sarang paling teratur (set D)
shot(24,t=>{hideAll();duo(78.65,1.1,81.15,0.5,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');
 holdProp(elias,camProp);holdProp(cur,slate);placeFish(fish,80,0.42,-3.4,2.7,t,1.2,1.25);
 crowd.slice(0,3).forEach((c,i)=>{place(c,76.9+i*1.2,0.0-i*0.35,0.35);idle(c,t);face(c,'wide')});
 crane(t,24,80);shadowR=15;cardAt=['MOST ORDERED NEST',292,82,'#ffe36b']});
// 26 pull-back payoff crowd + CTA
shot(25,t=>{hideAll();duo(79.15,0.5,80.95,0.0,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 placeFish(fish,80,0.5,-3.2,2.8,t,1.4,1.35);placeFish(fishF,80.8,0.55,-3.6,-2.4,t,1,1.2);
 crowd.forEach((c,i)=>{place(c,76.3+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,25,V(80,2.3,6.9),V(80,3.7,9.2),V(80,1.85,-3.2),V(80,1.78,-4.0),50,0,37);shadowR=15;cardAt=['GREATEST ARTIST!',298,88,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['tiny','fish','builds','two-meter','sand','masterpiece','meters','ten','centimeters','because','females','judge','circle','choosing','divers','amami','oshima','circles','nineteen','ninety-five','aliens','innocent','builder','mystery','years','eleven','researchers','caught','white-spotted','pufferfish','building','artist','potato','starts','pressing','belly','digs','radial','ditches','swimming','outside','inward','thousands','fin','strokes','date','seven','nine','days','nonstop','twenty-five','thirty','ridges','maze-like','center','decorates','shells','coral','pieces','grooves','funnel','ultra-fine','middle','art','plumbing','exactly','prefer','laying','eggs','fine','approves','enters','spawns','brand-new','males','never','reuse','nest','huge','cost','once','guards','hatch','simple','repeated','digging','ordered','greatest','wins','subscribe','share']);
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
const CHARMAP={elias,cur};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.25*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 const hn0=head.clone().project(camera);
 const need=dist>dNeed||Math.abs(hn0.x)>0.58||hn0.y>0.72||hn0.y<-0.35;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.38;look(pos,upper.lerp(focus,0.18),fov,(window.__cam&&window.__cam.roll)||0)}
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
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
