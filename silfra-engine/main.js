// Video 195 Silfra — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+boots on metal platform / fins
// in water, realistic held props (mask+snorkel, fins, thermometer, clipboard,
// bottle, mug), Silfra per ref photos (jagged brown-black lava walls, turquoise
// clear water, metal entry stairs+railings, black drysuits hood+mask), camera
// crane/hero/OTS/ECU-snap/whip/dolly-Dutch always moving. No music (audio side).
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
const SPEAKER=['freya','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr','leo','freya','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#6f9fc0');
scene.fog=new THREE.Fog('#b8c8c4',38,130);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#4a5a4a',2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.6);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.98;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:1.18,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#1c1c22',legCol:'#1c1c22',shoeCol:'#111116',flatCloth:true,noodle:true,mitten:true};
// drysuits: black body, coloured chest panel/pattern, hood-colour hat
const freya=SR.build({...base,jacket:'#23232c',jacket2:'#15151c',style:'tunic',details:['sash','belt'],beltCol:'#c2182e',pattern:['vest','#c2182e'],hat:'boonie',hatCol:'#c2182e'});
const leo=SR.build({...base,jacket:'#1c2a3a',jacket2:'#121c28',style:'tunic',details:['collar','belt'],beltCol:'#e8a812',pattern:['vest','#2a65a8'],hat:'cap',hatCol:'#e8a812'});
const ranger=SR.build({...base,jacket:'#2e5a3a',jacket2:'#1e4028',style:'tunic',details:['belt','collar'],beltCol:'#3a2416',pattern:['plaid','#f2cf2c'],hat:'beret',hatCol:'#2a3a6e'});
const CROWDDEF=[['#23232c','#15151c',['belt']],['#3a232c','#28151c',['collar']],['#1c2a3a','#121c28',['buttons']],['#2c2c1c','#1c1c12',['sash']],['#232c3a','#151c28',['buttons']],['#3a2c1c','#281c12',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['vest','#e5483a'],['vest','#f2cf2c'],['vest','#6cc04a'],['vest','#9a6ad6'],['vest','#3f8de0'],['vest','#ee7a10']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#e5483a','#f2cf2c','#2e7a4a'][i%3]}));
const ALL=[freya,leo,ranger,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.66,24),new THREE.MeshBasicMaterial({color:'#0a1418',transparent:true,opacity:0.30,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.03;b.renderOrder=3;c.root.add(b);c.blob=b});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.blob.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=195;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// jagged lava rock (ref: brown-black angular blocks, moss patches)
const texLava=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a3a2e';g.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){g.fillStyle=['#5a4636','#3c2e24','#6a5442','#2e241c','#54443a'][i%5];g.beginPath();
  const cx=rnd()*w,cy=rnd()*h,r=26+rnd()*64;for(let k=0;k<7;k++){const a=k/7*6.28,rr=r*(0.65+rnd()*0.55);k?g.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a)):g.moveTo(cx+rr,cy)}g.closePath();g.fill();
  g.strokeStyle='rgba(20,14,10,.7)';g.lineWidth=3;g.stroke();}
 for(let i=0;i<60;i++){g.fillStyle=['rgba(90,140,60,.55)','rgba(60,110,50,.5)','rgba(140,170,80,.4)'][i%3];
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*30,8+rnd()*16,rnd()*3,0,7);g.fill();}
 for(let i=0;i<1400;i++){g.fillStyle=['rgba(200,180,150,.5)','rgba(30,22,16,.6)'][i%2];g.fillRect(rnd()*w,rnd()*h,4,3)}},6,6);
const texMoss=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5a6e3e';g.fillRect(0,0,w,h);
 for(let i=0;i<120;i++){g.fillStyle=['#6a7e4a','#4a5e34','#7a8e54','#8a7a4a'][i%4];g.beginPath();
  g.ellipse(rnd()*w,rnd()*h,20+rnd()*46,12+rnd()*26,rnd()*3,0,7);g.fill();}
 for(let i=0;i<2000;i++){g.fillStyle=['rgba(160,190,110,.7)','rgba(50,70,36,.7)','rgba(190,170,120,.5)'][i%3];g.fillRect(rnd()*w,rnd()*h,3,4)}},10,10);
const texSand=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b8a888';g.fillRect(0,0,w,h);
 for(let i=0;i<1600;i++){g.fillStyle=['rgba(220,205,170,.8)','rgba(140,125,95,.7)','rgba(90,85,70,.6)'][i%3];g.fillRect(rnd()*w,rnd()*h,3,2)}},8,8);
const texWater=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#1a7a9e';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.strokeStyle=['rgba(160,230,240,.5)','rgba(90,200,225,.45)','rgba(230,250,255,.4)'][i%3];g.lineWidth=2+rnd()*3;
  g.beginPath();const y=rnd()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x*0.05+i)*7);g.stroke();}},3,6);
const texIce=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#cfe4ee';g.fillRect(0,0,w,h);
 for(let i=0;i<50;i++){g.fillStyle=['rgba(255,255,255,.8)','rgba(160,200,225,.6)','rgba(120,175,210,.5)'][i%3];g.beginPath();
  const cx=rnd()*w,cy=rnd()*h,r=18+rnd()*44;for(let k=0;k<6;k++){const a=k/6*6.28;k?g.lineTo(cx+r*Math.cos(a),cy+r*0.6*Math.sin(a)):g.moveTo(cx+r,cy)}g.closePath();g.fill();}
 for(let i=0;i<40;i++){g.strokeStyle='rgba(90,150,190,.6)';g.lineWidth=2;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+30-rnd()*60,y+40+rnd()*60);g.stroke();}},3,3);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={lava:mat('#ffffff',1,0,texLava),moss:mat('#ffffff',1,0,texMoss),sand:mat('#ffffff',1,0,texSand),
 ice:mat('#ffffff',0.55,0,texIce),dark:mat('#1c1c22',0.8),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#c2182e',0.6,0.15),orange:mat('#ee7a10',0.6,0.15),yellow:mat('#f2cf2c',0.6,0.15),teal:mat('#0e7a8a',0.65),
 metal:mat('#9aa4aa',0.38,0.8),steel:mat('#6a747c',0.45,0.75),grate:mat('#7a848c',0.6,0.6),
 glass:new THREE.MeshStandardMaterial({color:'#bfe0ea',roughness:0.12,metalness:0.2,transparent:true,opacity:0.45}),
 rock:mat('#4a3a2e',1),rock2:mat('#5d4a38',1),rock3:mat('#362a20',1),mossRock:mat('#55663e',1),
 wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),mount:mat('#5a6e7e',1),mount2:mat('#6e8296',1),
 algae:mat('#3f9e3a',0.9),algae2:mat('#6cc04a',0.9),
 water:new THREE.MeshStandardMaterial({color:'#ffffff',map:texWater,roughness:0.18,metalness:0.1,transparent:true,opacity:0.88,emissive:'#0a4a66',emissiveIntensity:0.35}),
 deep:new THREE.MeshStandardMaterial({color:'#0e5a7e',roughness:0.3,transparent:true,opacity:0.92,emissive:'#083a56',emissiveIntensity:0.5}),
 bubble:new THREE.MeshStandardMaterial({color:'#dff4ff',roughness:0.1,transparent:true,opacity:0.55,emissive:'#9fd4e8',emissiveIntensity:0.4}),
 drop:new THREE.MeshStandardMaterial({color:'#9fd4e8',emissive:'#4a90b8',emissiveIntensity:0.7,roughness:0.2,transparent:true,opacity:0.95}),
 lamp:new THREE.MeshStandardMaterial({color:'#ffca6a',emissive:'#ff9a2a',emissiveIntensity:1.7,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
let skyMesh,sunMesh;{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#26507c');gr.addColorStop(0.45,'#5a84a4');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 skyMesh=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));skyMesh.position.y=10;scene.add(skyMesh);
 sunMesh=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunMesh.castShadow=false;}
function backdrop(parent){for(let i=0;i<9;i++){const cx=-26+i*6.5+(rnd()-0.5)*3,cy=11+rnd()*4.5,cz=-38-rnd()*16;
  for(let k=0;k<4;k++){const s=sph(1.3+rnd()*1.2,new THREE.MeshBasicMaterial({color:'#efe8d8',fog:false}),cx+k*1.5-2.2,cy+(rnd()-0.5)*0.6,cz,parent);s.scale.y=0.36;s.castShadow=false}}
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(7+rnd()*5,3.2+rnd()*2.2,5),i%2?M.mount:M.mount2,-30+i*10,1.2,-30-rnd()*6,parent);m.castShadow=false}}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#274a5e';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#0e5a7e';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function cylBetween(a,b,r,material,parent){const d=b.clone().sub(a),len=d.length();
 const m=mesh(new THREE.CylinderGeometry(r*0.85,r,len,9),material,0,0,0,parent);
 m.position.copy(a.clone().add(b).multiplyScalar(0.5));
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
// jagged lava wall along channel (ref cathedral/entry): stacked angular boulders
function lavaWall(parent,side,z0=-14,z1=-1.6,h=3.4){
 for(let z=z0;z<z1;z+=0.85){
  const rows=Math.max(2,Math.round(h/0.85));
  for(let r=0;r<rows;r++){
   const s=0.55+rnd()*0.5;
   const b=mesh(new THREE.DodecahedronGeometry(s),[M.rock,M.rock2,M.rock3,M.lava][Math.floor(rnd()*4)],
     side*(2.75+rnd()*0.55+r*0.16),-0.5+r*0.82+rnd()*0.2,z+(rnd()-0.5)*0.4,parent);
   b.scale.set(1.15,0.85,1.05);b.rotation.set(rnd()*3,rnd()*3,rnd()*3);
   if(r===rows-1&&rnd()<0.7){const mo=sph(0.34+rnd()*0.25,M.mossRock,b.position.x,b.position.y+s*0.72,b.position.z,parent);mo.scale.y=0.4}
  }
 }
}
function channelWater(parent,y=0.02,w=4.9,zc=-7.5,len=13,material=null){
 const p=mesh(new THREE.PlaneGeometry(w,len),material||M.water,0,y,zc,parent);
 p.rotation.x=-Math.PI/2;p.castShadow=false;return p}
function stairs(parent,x=2.05,z=-1.2,ry=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
 for(let i=0;i<6;i++){box(1.15,0.07,0.42,M.grate,0,0.62-i*0.24,-i*0.44,g);
  for(let k=0;k<5;k++)box(0.06,0.09,0.4,M.steel,-0.48+k*0.24,0.63-i*0.24,-i*0.44,g)}
 for(const sd of[-1,1]){
  cylBetween(V(sd*0.62,1.55,0.25),V(sd*0.62,0.15,-2.5),0.035,M.metal,g);
  cylBetween(V(sd*0.62,1.05,0.25),V(sd*0.62,-0.3,-2.5),0.028,M.metal,g);
  for(let i=0;i<4;i++)cyl(0.03,0.03,0.95,M.metal,sd*0.62,1.05-i*0.36,0.1-i*0.78,g,8);
 }
 return g}
function platform(parent){
 box(6.4,0.14,3.4,M.grate,0,-0.07,0.55,parent);
 for(let i=0;i<13;i++)box(0.09,0.17,3.3,M.steel,-3+i*0.5,-0.06,0.55,parent);
 for(const [px,pz] of [[-3,1.9],[3,1.9],[-3,-0.8],[3,-0.8]])cyl(0.06,0.07,1.1,M.steel,px,-0.6,pz,parent,8);
 for(const sd of[-1,1]){cylBetween(V(sd*3.15,0.95,2.1),V(sd*3.15,0.95,-1.0),0.035,M.metal,parent);
  for(let i=0;i<4;i++)cyl(0.03,0.03,0.95,M.metal,sd*3.15,0.48,1.9-i*0.95,parent,8)}
}
function scatter(parent,n=22){for(let i=0;i<n;i++){const x=-9+rnd()*18,z=-8+rnd()*9.5;
  if(Math.abs(x)<3.4&&z>-3)continue;
  const r=mesh(new THREE.DodecahedronGeometry(0.14+rnd()*0.36),i%3?M.rock2:M.mossRock,x,0.10,z,parent);
  r.scale.y=0.65;r.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 for(let i=0;i<18;i++){const x=-9+rnd()*18,z=-7+rnd()*8;
  if(Math.abs(x)<3.4&&z>-3)continue;
  const sh=sph(0.26+rnd()*0.3,M.mossRock,x,0.18,z,parent);sh.scale.y=0.5}}
function ground(parent,material=null){const fl=mesh(new THREE.CircleGeometry(36,48),material||M.moss,0,-0.16,-4,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;return fl}
const bubbles=[],algaeStrands=[],flowDrops=[];
// SET A entry platform x0
const setA=new THREE.Group();scene.add(setA);
{backdrop(setA);ground(setA);platform(setA);stairs(setA,2.05,-1.15);stairs(setA,-2.35,-1.15);
 channelWater(setA);lavaWall(setA,-1);lavaWall(setA,1);
 board('SILFRA',-2.3,2.9,-1.3,0.4,0.72,setA,'THINGVELLIR, ICELAND');
 board('2 CONTINENTS',2.35,2.85,-1.4,-0.4,0.72,setA,'ONE CRACK');
 // distant snorkelers floating in channel (heads+hoods above water)
 for(let i=0;i<4;i++){const hx=(i%2?0.9:-0.9)+(rnd()-0.5)*0.4,hz=-5.2-i*1.7;
  const hd=sph(0.21,M.dark,hx,0.14,hz,setA);hd.scale.y=0.9;
  const mk=box(0.3,0.16,0.1,M.teal,hx,0.16,hz+0.17,setA);
  const bd=sph(0.34,M.dark,hx,0.02,hz-0.45,setA);bd.scale.set(0.9,0.45,1.5)}
 scatter(setA,24);
}
// SET B cathedral underwater x-40
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
{const floor=mesh(new THREE.PlaneGeometry(16,20),M.sand,0,-1.95,-7,setB);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const backB=mesh(new THREE.PlaneGeometry(22,14),new THREE.MeshBasicMaterial({color:'#1d759e'}),0,1.5,-14.5,setB);backB.castShadow=false;
 for(const sd of[-1,1]){const sideB=mesh(new THREE.PlaneGeometry(20,14),new THREE.MeshBasicMaterial({color:'#125a7c'}),sd*6.5,1.5,-7,setB);sideB.rotation.y=sd*-Math.PI/2;sideB.castShadow=false}
 lavaWall(setB,-1,-15,-0.5,5.2);lavaWall(setB,1,-15,-0.5,5.2);
 const surf=channelWater(setB,2.75,5.4,-7.5,15);surf.material=M.water;
 const glow=mesh(new THREE.PlaneGeometry(5.2,15),new THREE.MeshBasicMaterial({color:'#bfe8f4',transparent:true,opacity:0.35}),0,2.72,-7.5,setB);
 glow.rotation.x=Math.PI/2;glow.castShadow=false;
 for(let i=0;i<5;i++){const ray=mesh(new THREE.ConeGeometry(0.55+i*0.14,5.2,10,1,true),
   new THREE.MeshBasicMaterial({color:'#cfeef8',transparent:true,opacity:0.10,side:THREE.DoubleSide,depthWrite:false}),
   -1.4+i*0.75,0.2,-4.5-i*1.5,setB);ray.rotation.z=0.22;ray.castShadow=false;ray.renderOrder=4}
 for(let i=0;i<26;i++){const b=sph(0.035+rnd()*0.06,M.bubble,(rnd()-0.5)*3.6,-2+rnd()*4.4,-2-rnd()*9,setB);
  b.castShadow=false;bubbles.push({m:b,y0:b.position.y,ph:rnd()})}
 for(let i=0;i<20;i++){const sd=i%2?1:-1;
  const a=cyl(0.02,0.045,0.7+rnd()*0.6,i%3?M.algae:M.algae2,sd*(2.15+rnd()*0.4),-1.85+rnd()*0.5,-2-rnd()*10,setB,6);
  a.rotation.z=sd*0.35;algaeStrands.push({m:a,ph:rnd()*6})}
 for(let i=0;i<14;i++){const r=mesh(new THREE.DodecahedronGeometry(0.2+rnd()*0.4),i%2?M.rock2:M.mossRock,(rnd()-0.5)*4.4,-2.15,-2-rnd()*11,setB);
  r.scale.y=0.6;r.rotation.set(rnd()*3,rnd()*3,rnd()*3)}
 board('SILFRA CATHEDRAL',0,2.1,-11.5,0,0.85,setB,'VISIBILITY 100 M');
}
// SET C glacier -> lava filter x+40
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
{backdrop(setC);ground(setC);
 // glacier ice wall left
 for(let i=0;i<9;i++){const b=box(1.5+rnd()*0.8,1.1+rnd()*0.9,1.3,M.ice,-5.6+(i%3)*1.35,0.55+Math.floor(i/3)*1.05,-5.6-rnd()*1.4,setC);
  b.rotation.set((rnd()-0.5)*0.25,rnd()*0.8,(rnd()-0.5)*0.25)}
 for(let i=0;i<5;i++){const c=mesh(new THREE.ConeGeometry(0.55+rnd()*0.4,1.8+rnd(),7),M.ice,-6.4+i*1.25,0.9,-4.1,setC);c.rotation.z=(rnd()-0.5)*0.3}
 // porous lava layers centre (cross-section slabs with pore dots)
 for(let r=0;r<4;r++){const slab=box(4.2,0.55,1.4,r%2?M.lava:M.rock2,0.4,0.28+r*0.57,-7.6,setC);slab.rotation.y=(rnd()-0.5)*0.06;
  for(let i=0;i<16;i++){const p=sph(0.07+rnd()*0.06,M.rock3,-1.4+rnd()*3.8,0.28+r*0.57+(rnd()-0.5)*0.32,-6.85,setC);p.scale.z=0.4}}
 // spring pool right
 const pool=cyl(1.7,1.85,0.32,M.water,4.4,0.02,-5.6,setC,26);pool.castShadow=false;
 for(let i=0;i<9;i++){const a=i/9*6.28;const r=mesh(new THREE.DodecahedronGeometry(0.32+rnd()*0.2),M.rock2,4.4+Math.cos(a)*1.85,0.16,-5.6+Math.sin(a)*1.85,setC);r.scale.y=0.65}
 // flow droplets glacier -> lava -> spring
 for(let i=0;i<16;i++){const d=sph(0.07,M.drop,0,0,0,setC);d.scale.y=1.6;d.castShadow=false;flowDrops.push({m:d,ph:i/16})}
 board('LANGJOKULL',-2.9,2.95,-3.5,0.35,0.78,setC,'50 KM AWAY');
 board('LAVA FILTER',2.95,2.9,-3.6,-0.35,0.78,setC,'30-100 YEARS');
 scatter(setC,22);
}
// SET D lagoon exit x+80
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
{backdrop(setD);ground(setD);platform(setD);stairs(setD,2.05,-1.15);
 const lag=channelWater(setD,0.02,7.5,-6.5,11);lavaWall(setD,-1,-12,-2.2,2.6);lavaWall(setD,1,-12,-2.2,2.6);
 const sandBed=mesh(new THREE.PlaneGeometry(7.2,10.5),M.sand,0,-0.55,-6.5,setD);sandBed.rotation.x=-Math.PI/2;sandBed.castShadow=false;
 for(let i=0;i<16;i++){const sd=i%2?1:-1;
  const a=cyl(0.02,0.05,0.6+rnd()*0.5,i%3?M.algae:M.algae2,sd*(1.6+rnd()*1.4),-0.25,-3-rnd()*7,setD,6);
  a.rotation.z=sd*0.3;algaeStrands.push({m:a,ph:rnd()*6})}
 board('SILFRA LAGOON',-2.3,2.9,-1.3,0.4,0.72,setD,'GUIDED ROUTE');
 board('PROTECT SILFRA',2.35,2.85,-1.4,-0.4,0.72,setD,'LEAVE NO TRACE');
 scatter(setD,22);
}
// held props — mitten at prop sides (real grip)
const maskProp=new THREE.Group();scene.add(maskProp);
{box(0.54,0.32,0.16,M.red,0,0,0,maskProp);
 const lensMat=new THREE.MeshStandardMaterial({color:'#37c8dc',emissive:'#0e7a9e',emissiveIntensity:0.75,roughness:0.15});
 const lensL=box(0.21,0.21,0.05,lensMat,-0.13,0,0.09,maskProp),lensR=box(0.21,0.21,0.05,lensMat,0.13,0,0.09,maskProp);
 box(0.56,0.07,0.05,M.red,0,0.17,0.02,maskProp);
 const strap=mesh(new THREE.TorusGeometry(0.3,0.035,8,20,Math.PI),M.red,0,0,-0.05,maskProp);strap.rotation.set(0,Math.PI/2,0);
 cylBetween(V(0.3,0.1,0.05),V(0.42,0.52,0.05),0.045,M.yellow,maskProp);
 cylBetween(V(0.42,0.52,0.05),V(0.3,0.66,0.05),0.045,M.yellow,maskProp);
 box(0.16,0.08,0.12,M.dark,0,-0.22,0.08,maskProp);}
const finsProp=new THREE.Group();scene.add(finsProp);
for(const sd of[-1,1]){const fin=new THREE.Group();fin.position.x=sd*0.17;fin.rotation.z=sd*0.14;finsProp.add(fin);
 const blade=box(0.26,0.8,0.05,sd<0?M.orange:M.yellow,0,0.42,0,fin);
 box(0.3,0.1,0.06,M.dark,0,0.8,0,fin);
 box(0.24,0.3,0.16,M.dark,0,-0.12,0,fin);
 box(0.26,0.08,0.18,M.steel,0,-0.3,0,fin);}
const thermo=new THREE.Group();scene.add(thermo);
{cyl(0.09,0.09,0.85,M.glass,0,0,0,thermo,14);
 cyl(0.045,0.045,0.5,mat('#1a7ae0',0.3),0,-0.14,0,thermo,10);
 sph(0.11,mat('#1a7ae0',0.3),0,-0.46,0,thermo);
 box(0.2,0.9,0.04,M.cream,0,0,-0.09,thermo);
 for(let i=0;i<6;i++)box(i%2?0.09:0.14,0.025,0.02,M.dark,0.02,-0.32+i*0.15,-0.06,thermo);
 cyl(0.1,0.1,0.08,M.red,0,0.47,0,thermo,12);}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.4,0.55,0.04,M.wood2,0,0,0,clipboard);box(0.34,0.48,0.02,M.white,0,0,0.032,clipboard);box(0.16,0.06,0.05,M.metal,0,0.3,0.03,clipboard);
{const route=canvasTex(128,192,(g,w,h)=>{g.fillStyle='#eaf4f8';g.fillRect(0,0,w,h);g.strokeStyle='#0e7a9e';g.lineWidth=13;
 g.beginPath();g.moveTo(64,180);g.bezierCurveTo(30,130,98,105,64,62);g.bezierCurveTo(44,38,70,22,64,8);g.stroke();
 g.fillStyle='#c2182e';for(const y of[168,118,66,16]){g.beginPath();g.arc(64,y,8,0,7);g.fill()}});
 const rp=mesh(new THREE.PlaneGeometry(0.3,0.44),new THREE.MeshStandardMaterial({map:route,roughness:0.85}),0,0,0.045,clipboard);rp.castShadow=false;}
const bottle=new THREE.Group();scene.add(bottle);
{cyl(0.14,0.16,0.55,M.glass,0,0,0,bottle,16);
 cyl(0.125,0.145,0.44,M.water,0,-0.04,0,bottle,14);
 cyl(0.07,0.12,0.16,M.glass,0,0.35,0,bottle,14);
 cyl(0.075,0.075,0.09,M.teal,0,0.47,0,bottle,14);
 box(0.15,0.17,0.02,M.cream,0,-0.08,0.155,bottle);}
const mug=new THREE.Group();scene.add(mug);
{cyl(0.2,0.16,0.34,M.red,0,0,0,mug,18);
 cyl(0.17,0.17,0.03,mat('#4a2a16',0.5),0,0.16,0,mug,18);
 const handle=mesh(new THREE.TorusGeometry(0.14,0.04,8,18,Math.PI),M.red,0.21,0,0,mug);handle.rotation.z=-Math.PI/2;
 for(let i=0;i<3;i++){const st=sph(0.05,M.white,-0.07+i*0.07,0.32+i*0.05,0,mug);st.scale.y=1.8;st.material=M.bubble}}
const PROPS=[maskProp,finsProp,thermo,clipboard,bottle,mug];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;
 prop.scale.setScalar(prop===maskProp?0.72:prop===finsProp?0.72:prop===thermo?0.8:prop===mug?0.85:prop===bottle?0.6:0.9);
 const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===maskProp?0.32:prop===finsProp?0.34:prop===thermo?0.14:prop===mug?0.24:prop===bottle?0.18:0.24;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
// fins worn on feet while floating (setup B)
const footFins=[];
for(const c of[freya,leo])for(const sd of[-1,1]){
 const fin=new THREE.Group();scene.add(fin);
 box(0.3,0.06,1.0,sd<0?M.orange:M.yellow,0,0,-0.42,fin);
 box(0.26,0.07,0.12,M.dark,0,0,-0.72,fin);
 box(0.22,0.16,0.3,M.dark,0,0.05,0.05,fin);
 fin.visible=false;footFins.push({fin,c,sd});}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false);footFins.forEach(f=>f.fin.visible=false)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['SWIM BETWEEN CONTINENTS!','NO SWIMMING POOLS?','BECAUSE: PLATES PULL APART','SILFRA, THINGVELLIR','GROUND TEARING OPEN?!','2 CM EVERY YEAR','N. AMERICA vs EURASIA','FASTER THAN FINGERNAILS!','GEOLOGY NEVER STOPS','5 KM RIFT ZONE','NOT TWO WHOLE CONTINENTS?','INSIDE THE BOUNDARY ZONE','EARTHQUAKES OPENED IT','WHY SO BLUE?','BECAUSE: LAVA FILTER','LANGJOKULL 50 KM','NATURES WATER FILTER!','30-100 YEARS UNDERGROUND','VISIBILITY 100 M','BARELY SEE MY FINS!','CATHEDRAL WALLS FLOAT','BIG CRACK TO LAGOON','PLEASE SAY TROPICAL','2-4 DEGREES CELSIUS','DRYSUIT + HOOD + GLOVES','PENGUIN SUPERHERO!','ONLY YOUR FACE IS COLD','GUIDED ROUTE ONLY','DRINK THE CONTINENTS?','PURE GLACIAL WATER','TROLL-HAIR ALGAE','I JUST FLOAT?','PROTECT SILFRA','SWIM BETWEEN CONTINENTS'];

// ===== ANTI-MONOTON VARIETY DIRECTOR (14 Des 2026, poin 15 skill) =====
try{dialogueFrame=function(t,li){window.__speaker=null}}catch(e){}
try{director=function(t,li){if(typeof updateBlobs==='function')updateBlobs()}}catch(e){}
function vPoint(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function vAct(c,act,t,off){if(act==='walk')SR.clipAt(c,'walk',t*1.55+c.phase*2);
 else if(act==='run')SR.clipAt(c,'run',t*1.7+c.phase*2);
 else if(act==='sneak')SR.clipAt(c,'sneak_pose',0.45+Math.sin(t*2.2+c.phase)*0.12);
 else if(act==='agree')SR.clipAt(c,'agree',t*0.9+c.phase);
 else if(act==='shake')SR.clipAt(c,'headShake',t*0.9+c.phase);
 else if(act==='sad')SR.clipAt(c,'sad_pose',0.5);
 else idle(c,t);
 if(act==='wave')wave(c,t);
 if(act==='point')vPoint(c,V(off+0.6,2.35,-4.6));
 if(act==='pointL')vPoint(c,V(off-2.6,2.1,-4.2),'Left');}
const VPLAN=[[0,'hero'],[0,'dutch'],[-40,'swim'],[0,'wide'],[-40,'ots'],[-40,'ecu'],[-40,'high'],[0,'low'],[40,'profile'],[-40,'wide'],[-40,'insert'],[-40,'orbit'],[-40,'high'],[80,'ots'],[40,'ecu'],[40,'wide'],[40,'climb'],[40,'work'],[-40,'swim'],[-40,'dutch'],[-40,'insert'],[80,'profile'],[80,'low'],[80,'ecu'],[0,'crowd'],[0,'dutch'],[0,'close2'],[80,'crowd'],[80,'work'],[80,'ecu'],[80,'insert'],[80,'float'],[80,'hero'],[80,'payoff']];
function vStage(li){return t=>{hideAll();
 const off=VPLAN[li][0],mode=VPLAN[li][1],sp=SPEAKER[li];
 const H=freya,D=leo,S=(sp==='leo')?D:H,O=(S===H)?D:H;
 const u=prog(t,li),eu=eio(u);
 let sx=-0.55,sz=0.45,sry=0.3,sy=0,srx=0,ox=1.05,oz=-0.7,ory=-0.5,oy=0,orx=0;
 let pa=[-0.2,0.85,4.3],pb=[-0.25,1.0,3.6],ta=[-0.35,1.45,-1],tb=[-0.4,1.5,-1.2],fov=44,fovB=null,roll=0;
 let sAct='idle',oAct='idle',crowdN=0,crowdWave=false;
 if(mode==='heroR'){sx=0.6;sry=-0.32;ox=-1.1;oz=-0.75;ory=0.55;pa=[0.25,0.85,4.3];pb=[0.3,1.0,3.6];ta=[0.4,1.45,-1];tb=[0.45,1.5,-1.2]}
 else if(mode==='ecu'){sx=0.6;sz=0.35;sry=-0.28;ox=-1.7;oz=-1.5;ory=0.65;oAct='shake';pa=[1.55,1.78,2.75];pb=[1.2,1.66,2.12];ta=[0.5,1.38,-0.6];tb=[0.52,1.42,-0.8];fov=38}
 else if(mode==='wide'){sx=-1.9;sz=-1.7;sry=0.55;sAct='walk';ox=1.7;oz=-2.4;ory=-0.6;oAct='walk';crowdN=4;pa=[0,5.4,9.0];pb=[0,3.5,7.0];ta=[0,1.15,-3.4];tb=[0,1.25,-3.8];fov=52}
 else if(mode==='ots'){ox=1.0;oz=1.78;ory=2.95;sx=-0.6;sz=-0.95;sry=0.35;sAct='point';pa=[0.42,1.82,4.05];pb=[0.26,1.7,3.42];ta=[-0.55,1.42,-1.3];tb=[-0.6,1.45,-1.5];fov=42}
 else if(mode==='profile'){sx=-1.95+u*2.3;sz=-0.55;sry=1.35;sAct='walk';ox=-3.2+u*2.3;oz=-1.65;ory=1.35;oAct='walk';pa=[-1.65+u*2.3,1.42,4.75];pb=[-1.45+u*2.3,1.36,4.35];ta=[sx+0.15,1.35,-1];tb=[sx+0.3,1.38,-1.2];fov=44}
 else if(mode==='high'){sx=0.78;sz=-1.3;sry=-0.3;sAct='pointL';ox=-1.42;oz=-2.6;ory=0.7;oAct='walk';pa=[0.35,6.7,3.3];pb=[-0.45,5.6,4.5];ta=[0,0.45,-2.1];tb=[-0.1,0.6,-2.3];fov=50}
 else if(mode==='low'){sx=-0.45;sz=0.28;sry=0.28;ox=1.5;oz=-1.85;ory=-0.7;oAct='shake';pa=[-1.05,0.3,3.55];pb=[-0.72,0.44,2.92];ta=[-0.25,1.66,-1];tb=[-0.3,1.7,-1.2];fov=46}
 else if(mode==='orbit'){sx=0;sz=-0.85;sry=0.18;sAct='point';ox=1.95;oz=-2.1;ory=-0.85;oy=-0.36;oAct='sneak';const a=lerp(-0.78,0.62,eu);pa=[Math.sin(a)*4.55,1.98,Math.cos(a)*4.55-0.8];pb=pa;ta=[0,1.35,-1.25];tb=ta;fov=44}
 else if(mode==='dutch'){sx=0.92;sz=0.35;sry=-0.36;sAct='shake';ox=-1.55;oz=-1.25;ory=0.65;oAct='point';pa=[0.28,1.55,4.12];pb=[0.42,1.4,3.36];ta=[0.56,1.45,-1];tb=[0.6,1.48,-1.2];fov=42;roll=0.1}
 else if(mode==='insert'){sx=-1.78;sz=-0.3;sry=0.95;sAct='point';ox=1.88;oz=-0.72;ory=-0.9;oAct='shake';pa=[0.98,1.22,2.35];pb=[0.76,1.1,1.52];ta=[0.55,1.16,-3.4];tb=[0.5,1.12,-3.6];fov=40}
 else if(mode==='climb'){sx=-1.18;sz=-1.72;sry=0.45;sy=1.18;sAct='point';ox=1.02;oz=0.22;ory=-0.55;oAct='shake';pa=[-0.25,0.68,4.25];pb=[-0.45,0.85,3.6];ta=[-0.72,2.05,-1.65];tb=[-0.78,2.1,-1.8];fov=45}
 else if(mode==='work'){sx=-0.78;sz=-0.35;sry=0.42;sy=-0.36;sAct='sneak';ox=1.18;oz=-0.92;ory=-0.62;oAct='pointL';pa=[-1.95,0.88,3.45];pb=[-1.6,0.98,2.9];ta=[-0.42,0.95,-0.85];tb=[-0.46,1.0,-1.05];fov=44}
 else if(mode==='crowd'){sx=-0.65;sz=0.5;sry=0.3;ox=0.95;oz=-0.45;ory=-0.55;oAct='walk';crowdN=6;pa=[3.95,2.75,5.75];pb=[3.05,2.32,4.95];ta=[-0.4,1.3,-1.7];tb=[-0.45,1.35,-1.9];fov=48}
 else if(mode==='payoff'){sx=-0.65;sz=0.42;sry=0.25;sAct='wave';ox=0.88;oz=-0.2;ory=-0.45;oAct='wave';crowdN=6;crowdWave=true;pa=[0,2.0,6.6];pb=[0,3.45,9.45];ta=[0,1.45,-2.4];tb=[0,1.4,-3.1];fov=50}
 else if(mode==='close2'){sx=-0.92;sz=0.55;sry=0.55;ox=1.02;oz=0.4;ory=-0.62;oAct='shake';pa=[0,1.64,3.22];pb=[0,1.58,2.66];ta=[0,1.46,-0.5];tb=[0,1.48,-0.7];fov=40}
 else if(mode==='swim'){if(sp==='narr'){sx=-0.75;sz=-0.7;sy=0.42;srx=-1.16;sry=0.12;ox=0.95;oz=-2.3;oy=0.42;orx=-1.16;ory=-0.1}
   else{sx=-0.55;sz=-0.25;sy=-0.58;sry=0.3;ox=1.12;oz=-2.15;oy=0.42;orx=-1.16;ory=-0.12}
   pa=[-1.75,0.78,3.65];pb=[-1.25,0.92,2.95];ta=[-0.15,0.92,-1.45];tb=[-0.2,0.95,-1.65];fov=46}
 else if(mode==='float'){sx=-0.55;sz=-0.85;sy=0.12;srx=-1.24;sry=0.15;ox=1.35;oz=-0.5;ory=-0.6;oAct='pointL';pa=[-1.85,1.05,3.5];pb=[-1.45,1.18,2.9];ta=[-0.2,0.72,-1.5];tb=[-0.25,0.75,-1.7];fov=45}
 else if(mode==='waist'){sx=-0.72;sz=-0.55;sry=0.42;sy=-0.8;sAct='sneak';ox=1.25;oz=-1.15;ory=-0.62;oy=-0.55;pa=[-1.95,0.95,3.5];pb=[-1.6,1.05,2.95];ta=[-0.4,0.82,-0.95];tb=[-0.44,0.86,-1.15];fov=44}
 else if(mode==='back'){sx=-0.42;sz=-0.35-u*1.7;sry=3.02;sAct='walk';ox=1.28;oz=0.32;ory=-0.52;oAct='shake';pa=[0.35,1.92,4.85];pb=[0.12,2.24,4.25];ta=[-0.32,1.3,-2.1];tb=[-0.36,1.32,-2.5];fov=46}
 else if(mode==='sideL'){sx=-3.72;sz=0.5;sry=0.42;ox=-1.72;oz=-0.92;ory=0.62;oAct='point';pa=[-2.68,1.52,4.65];pb=[-2.92,1.42,3.85];ta=[-3.5,1.26,-0.65];tb=[-3.55,1.3,-0.85];fov=44}
 else if(mode==='sideR'){sx=3.72;sz=0.5;sry=-0.42;ox=1.72;oz=-0.92;ory=-0.62;oAct='pointL';pa=[2.68,1.52,4.65];pb=[2.92,1.42,3.85];ta=[3.5,1.26,-0.65];tb=[3.55,1.3,-0.85];fov=44}
 place(S,off+sx,sz,sry,sy);place(O,off+ox,oz,ory,oy);
 if(srx)S.root.rotation.x=srx;if(orx)O.root.rotation.x=orx;
 S.root.updateMatrixWorld(true);O.root.updateMatrixWorld(true);
 vAct(S,sAct,t,off);vAct(O,oAct,t,off);
 face(H,sp==='freya'?'grin':(sp==='narr'?'grin':'calm'));
 face(D,sp==='leo'?'shout':'wide');
 const vprops=[maskProp,clipboard,maskProp,clipboard,maskProp,clipboard,clipboard,clipboard,maskProp,clipboard,maskProp,clipboard,clipboard,bottle,bottle,clipboard,bottle,bottle,maskProp,clipboard,maskProp,clipboard,thermo,thermo,maskProp,clipboard,maskProp,clipboard,bottle,bottle,maskProp,maskProp,mug,maskProp];
 if(!['payoff','insert','float','swim'].includes(mode))holdProp(S,vprops[li],0,1.0,0.58);
 if(!['payoff','ots','swim','float'].includes(mode))holdProp(O,li%2?clipboard:bottle,0,0.95,0.52);
 if(crowdN)crowd.slice(0,crowdN).forEach((c,i)=>{place(c,off-3.7+i*1.18,-1.35-(i%2)*1.05,0.28);face(c,i%2?'grin':'calm');
   if(crowdWave)wave(c,t+i*0.22);else SR.clipAt(c,'walk',t*1.45+i*0.8)});
 if(off===-40||mode==='swim'||mode==='float')for(const f of footFins){if(!f.c.root.visible)continue;f.fin.visible=true;
   const bp=f.c.root.position;f.fin.position.set(bp.x+f.sd*0.24,bp.y+0.07+Math.sin(t*3.2+f.sd)*0.05,bp.z-0.12);
   f.fin.rotation.set(Math.sin(t*3.2+f.sd)*0.35,f.c.root.rotation.y,0)}
 if(mode==='crowd'||mode==='payoff'||mode==='wide'){place(ranger,off+2.45,-0.75,-0.5);idle(ranger,t);face(ranger,'grin');
   if(mode==='payoff')wave(ranger,t+0.3);else holdProp(ranger,clipboard,0,1.05,0.52)}
 const C=a=>V(off+a[0],a[1],a[2]);
 look(vl(C(pa),C(pb),eu),vl(C(ta),C(tb),eu),fovB===null?fov:lerp(fov,fovB,eu),roll);
 shadowR=(mode==='wide'||mode==='payoff'||mode==='high')?16:11;
 if(sp==='leo')bangAt=headC(D).add(V(0.34,0.54,0));
 cardAt=[CARDS[li],li===0?288:292,li===0?84:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
}}
for(let li=0;li<VPLAN.length;li++)shot(li,vStage(li));

const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['swim','between','two','continents','because','crack','tectonic','plates','pull','apart','iceland','thingvellir','silfra','fissure','glacial','ground','tearing','open','slowly','centimetres','every','year','north','american','eurasian','drift','rift','fingernails','faster','geology','never','stops','one','five-kilometre-wide','zone','hands','touching','whole','exactly','float','inside','widening','boundary','earthquakes','tension','underground','blue','glacier','filtered','porous','lava','decades','meltwater','langjokull','fifty','kilometres','filter','thirty','hundred','years','particle','visibility','metres','underwater','fins','cathedral','walls','air','big','hall','lagoon','route','temperature','tropical','four','degrees','celsius','sealed','drysuit','hood','gloves','warm','buoyant','penguin','superhero','face','cold','licensed','guides','alone','drink','pure','spring','green','troll-hair','algae','shallows','protect','earth','story','subscribe']);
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
 if(talking(li,t)){if(sp==='freya'&&freya.root.visible)face(freya,'talk');if(sp==='leo'&&leo.root.visible)face(leo,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 const under=VPLAN[li][0]===-40;
 scene.background.set(under?'#0e4a6e':'#6f9fc0');skyMesh.visible=!under;sunMesh.visible=!under;
 scene.fog.color.set(under?'#145a7e':'#b8c8c4');scene.fog.near=under?14:38;scene.fog.far=under?60:130;
 texWater.offset.set((t*0.015)%1,(t*0.03)%1);
 bubbles.forEach(o=>{const u=(t*0.14+o.ph)%1;o.m.position.y=-2.1+u*4.6;o.m.position.x+=Math.sin(t*2+o.ph*9)*0.0006});
 algaeStrands.forEach(o=>{o.m.rotation.x=Math.sin(t*1.6+o.ph)*0.14});
 flowDrops.forEach(o=>{const u=(t*0.07+o.ph)%1;
  const x=lerp(-4.6,4.6,u),y=u<0.35?lerp(2.4,1.2,u/0.35):u<0.8?lerp(1.2,0.5,(u-0.35)/0.45):lerp(0.5,0.35,(u-0.8)/0.2);
  o.m.position.set(x,y,-4.35-Math.sin(u*Math.PI)*0.5)});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
