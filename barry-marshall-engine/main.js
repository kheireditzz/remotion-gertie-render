// Video 180 Barry Marshall — GAYA BARU+MANDAT: rigged 3D white deadpan, pear, noodle, mitten,
// dua kaki+sepatu, benda realistis grip benar, kamera crane/hero/OTS/ECU snap/whip/dolly Dutch. TANPA Tommy/Raka.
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
const SPEAKER=['marshall','senior','marshall','marshall','senior','marshall','narr','senior','warren','narr','senior','marshall','narr','senior','marshall','narr','warren','marshall','narr','senior','narr','senior','marshall','warren','narr','senior','marshall','narr','senior','marshall','narr','warren','marshall','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#4a4238');
scene.fog=new THREE.Fog('#6a5f4e',30,110);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a62',2.8);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.0);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const labLight=new THREE.PointLight('#ffb45e',22,18,1.7);labLight.position.set(0,4.4,1.5);scene.add(labLight);
const tealLight=new THREE.PointLight('#3fe8d8',14,20,1.6);tealLight.position.set(40,4.4,1);scene.add(tealLight);
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.30;U.uSat.value=1.2;U.uCon.value=1.2;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.06;
post.bloomPass.threshold=0.78;post.bloomPass.strength=0.45;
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
 grin:g=>{lidEyes(g);brows(g,-0.2,-120);mSmile(g)},sick:g=>{lidEyes(g);brows(g,0.45,-95);g.strokeStyle=IK;g.lineWidth=22;g.beginPath();g.moveTo(-45,215);g.quadraticCurveTo(0,185,45,215);g.stroke();}};
const big=f=>g=>{g.translate(0,-24);g.scale(1.42,1.22);f(g)};
const FT={};for(const k in FACES)FT[k]=SR.faceTex(big(FACES[k]),false,true);
const face=(c,m)=>{c.faceMesh.material.map=FT[m]||FT.calm};
const base={headCol:'#ffffff',headR:0.3,bodyW:0.82,headInk:0.004,headInkClean:true,capBack:true,inkPx:4.5,headLift:0.78,headFwd:0.55,flatHead:true,bodyInk:0.02,headShape:'rround',roundBottom:true,limbK:0.6,head:'ball',face:()=>{},rick:true,shoe:'#111',sole:'#111',armCol:'#3a2418',legCol:'#2b2230',shoeCol:'#17120e',flatCloth:true,noodle:true,mitten:true};
// marshall jas lab putih/teal, senior peragu navy, warren cokelat rekan penemu
const marshall=SR.build({...base,jacket:'#eef0ea',jacket2:'#c9d2cc',style:'tunic',details:['buttons','belt'],btn:'#14707a',beltCol:'#3a2416',pattern:['vest','#14707a']});
const senior=SR.build({...base,jacket:'#2a5a8e',jacket2:'#1c3a5e',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#16304e'],hat:'beret',hatCol:'#16304e'});
const warren=SR.build({...base,jacket:'#7a4c28',jacket2:'#5a3618',style:'tunic',details:['buttons','hanky','belt'],btn:'#2a1a08',beltCol:'#3a2416',pattern:['vest','#4a5a3a']});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':undefined,hatCol:['#2a65a8','#8e1b22','#333'][i%3]}));
const ALL=[marshall,senior,warren,...crowd];
ALL.forEach((c,i)=>{c.root.scale.setScalar(0.8);c.phase=i*0.37;c.root.rotation.order='YXZ';face(c,'calm')});
ALL.forEach(c=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.55,24),new THREE.MeshBasicMaterial({color:'#141008',transparent:true,opacity:0.34,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=0.02;b.renderOrder=1;c.root.add(b)});
const Lw=(c,x,y,z)=>{c.root.updateMatrixWorld(true);return c.root.localToWorld(V(x,y,z))};
const dirW=(c,x,y,z)=>V(x,y,z).applyQuaternion(c.root.quaternion).normalize();
const arm=(c,s,target,hint)=>SR.limb(c,s+'Arm',s+'ForeArm',s+'Hand',target,hint||dirW(c,(s==='Left'?1:-1)*0.7,-0.6,-0.3));
function place(c,x,z,ry=0,y=0){c.root.visible=true;c.root.rotation.set(0,ry,0);c.root.position.set(x,y,z);c.root.updateMatrixWorld(true)}
function idle(c,t){SR.clipAt(c,'idle',t+c.phase*3);const f=dirW(c,0,0,1);SR.rotWorld(c.bone('LeftArm'),f,0.5);SR.rotWorld(c.bone('RightArm'),f,-0.5);SR.rotWorld(c.bone('LeftForeArm'),f,-0.3);SR.rotWorld(c.bone('RightForeArm'),f,0.3)}
function pointAt(c,P,s='Right'){const sh=SR.wp(c.bone(s+'Arm'));arm(c,s,sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)),dirW(c,s==='Left'?1:-1,-0.3,0))}
function wave(c,t){const s=Math.sin(t*9);arm(c,'Right',Lw(c,-0.55+0.12*s,2.0,0.12),dirW(c,-1,-0.2,-0.3));arm(c,'Left',Lw(c,0.55-0.12*s,2.0,0.12),dirW(c,1,-0.2,-0.3))}
const headC=c=>c.head.getWorldPosition(new THREE.Vector3());
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=41;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texFloor=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a6a54';g.fillRect(0,0,w,h);
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#84745c':'#6e5f4a';g.fillRect(x*128+3,y*128+3,122,122)}
 for(let i=0;i<500;i++){g.fillStyle=['#5a4c3a','#9a8870'][i%2];g.globalAlpha=0.3;g.fillRect(rnd()*w,rnd()*h,4,3)}g.globalAlpha=1},5,5);
const texWall=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a08a68';g.fillRect(0,0,w,h);
 for(let i=0;i<220;i++){g.fillStyle=['#b09a76','#8f7a5c','#7a8a7a'][i%3];g.globalAlpha=0.28;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*46,6+rnd()*22,rnd()*3,0,7);g.fill()}g.globalAlpha=1},4,2);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={wall:mat('#ffffff',0.95,0,texWall),floor:mat('#ffffff',0.6,0,texFloor),teal:mat('#14707a',0.8),teal2:mat('#0d4a52',0.85),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#23201e',0.55,0.25),steel:mat('#b8bcc0',0.32,0.85),
 brass:mat('#b08a3a',0.38,0.75),gold:mat('#e8b83a',0.3,0.9),white:mat('#f2ede2',0.7),cream:mat('#e8dcc2',0.85),
 glass:new THREE.MeshStandardMaterial({color:'#dff2ee',transparent:true,opacity:0.30,roughness:0.1}),
 broth:mat('#8a6a3a',0.35),agar:mat('#c96a5a',0.45),colony:mat('#f0e0c0',0.6),
 stomach:mat('#d98a7a',0.55),stomach2:mat('#c46a5e',0.6),inflamed:mat('#e5483a',0.5),mucus:mat('#f0c8b8',0.4),
 bacteria:mat('#3fae8a',0.45),bacteria2:mat('#2a8a6e',0.45),red:mat('#c93a2e',0.7),green:mat('#2e7a3e',0.9),
 screen:mat('#123a3e',0.35),amber:mat('#d98a2a',0.4)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=18)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a4a52');gr.addColorStop(0.55,'#7a6a52');gr.addColorStop(1,'#c9a878');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub='',col='#8e1b22'){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
// beaker kaca broth keruh — dipegang mitten Marshall melingkari gelas
const beaker=new THREE.Group();scene.add(beaker);let brothMesh=null;
{const gl=cyl(0.20,0.16,0.46,M.glass,0,0.23,0,beaker,22);gl.castShadow=false;
 brothMesh=cyl(0.175,0.15,0.30,M.broth,0,0.17,0,beaker,20);
 const rim=mesh(new THREE.TorusGeometry(0.20,0.018,8,26),M.steel,0,0.46,0,beaker);rim.rotation.x=Math.PI/2;
 const spout=box(0.10,0.03,0.08,M.glass,0.22,0.45,0,beaker);spout.rotation.z=-0.3;
 for(let i=0;i<4;i++)box(0.07,0.012,0.012,M.white,-0.10,0.12+i*0.08,0.175,beaker);}
function holdBeaker(c,lift=1.05,tilt=0){beaker.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.44).addScaledVector(sd,-0.18);P.y=lift;
 beaker.scale.setScalar(1.05);beaker.position.copy(P);beaker.rotation.set(tilt,c.root.rotation.y,tilt*0.4);
 arm(c,'Right',P.clone().add(V(0,0.17,0)),dirW(c,-1,-0.3,0.4));}
function petri(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 cyl(0.30,0.30,0.045,M.glass,0,0.02,0,g,24);cyl(0.27,0.27,0.03,M.agar,0,0.035,0,g,24);
 for(let i=0;i<16;i++){const a=rnd()*6.28,r=rnd()*0.20;sph(0.022+rnd()*0.02,M.colony,Math.cos(a)*r,0.06,Math.sin(a)*r,g)}
 const lid=cyl(0.315,0.315,0.03,M.glass,0.34,0.10,0.12,g,24);lid.rotation.z=0.5;return g}
// mikroskop compound: base, arm, stage, slide, nosepiece 3 objective, 2 eyepiece, knob
function microscope(parent,x,y,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.62,0.09,0.46,M.dark,0,0.045,0,g);box(0.16,0.78,0.18,M.dark,-0.20,0.48,-0.10,g);
 box(0.58,0.05,0.50,M.dark,0.02,0.52,0.02,g); // stage
 box(0.34,0.015,0.12,M.glass,0.05,0.555,0.02,g);box(0.10,0.02,0.08,M.red,0.05,0.565,0.02,g); // slide+specimen
 const tube=cyl(0.085,0.095,0.62,M.dark,0.08,0.98,-0.02,g,16);tube.rotation.z=0.42;
 for(const sd of[-1,1]){const ep=cyl(0.045,0.055,0.20,M.dark,-0.10,1.34,sd*0.11,g,12);ep.rotation.z=0.42;ep.rotation.x=sd*0.25;
  cyl(0.035,0.035,0.02,M.steel,-0.145,1.43,sd*0.135,g,12)}
 const nose=cyl(0.14,0.14,0.07,M.steel,0.22,0.72,0,g,18);
 for(let i=0;i<3;i++){const a=i/3*6.28;const ob=cyl(0.028,0.04,0.16,M.brass,0.22+Math.cos(a)*0.09,0.60,Math.sin(a)*0.09,g,10);ob.rotation.z=Math.cos(a)*0.35;ob.rotation.x=-Math.sin(a)*0.35}
 for(const sd of[-1,1]){const kn=cyl(0.11,0.11,0.06,M.dark,-0.20,0.42,sd*0.16,g,18);kn.rotation.x=Math.PI/2;
  const kn2=cyl(0.07,0.07,0.05,M.steel,-0.20,0.42,sd*0.21,g,14);kn2.rotation.x=Math.PI/2}
 sph(0.06,new THREE.MeshStandardMaterial({color:'#ffe8c0',emissive:'#ffb45e',emissiveIntensity:1.6}),0.05,0.42,0.02,g);
 return g}
// bakteri H. pylori S-spiral + 5-7 flagella polar (ref1 SEM)
function bacterium(parent,x,y,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const pts=[];for(let i=0;i<=28;i++){const u=i/28;pts.push(V(-0.55+u*1.1,Math.sin(u*Math.PI*2.2)*0.20,Math.cos(u*Math.PI*2.2)*0.07))}
 const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),36,0.085,10),M.bacteria,0,0,0,g);
 sph(0.09,M.bacteria2,-0.55,0,0,g);sph(0.085,M.bacteria,0.55,Math.sin(Math.PI*2.2)*0.20,0.07,g);
 for(let k=0;k<6;k++){const fp=[];for(let i=0;i<=14;i++){const u=i/14;fp.push(V(0.55+u*0.55,Math.sin(Math.PI*2.2)*0.20+(k-2.5)*0.07+Math.sin(u*9+k)*0.06,0.07+Math.cos(u*9+k)*0.05))}
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp),20,0.014,6),M.bacteria2,0,0,0,g)}
 return g}
// model lambung J cutaway: esofagus, fundus dome, body, pylorus, duodenum, rugae
function stomachModel(parent,x,y,z,s=1,inflamed=false){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const body=sph(1.05,inflamed?M.inflamed:M.stomach,-0.25,0,0,g);body.scale.set(1.05,1.25,0.72);
 const fundus=sph(0.62,M.stomach2,-0.85,0.85,0,g);fundus.scale.set(1,1.05,0.75);
 const eso=cyl(0.20,0.24,1.15,M.mucus,-0.35,1.45,0,g,16);eso.rotation.z=0.28;
 const pyl=cyl(0.30,0.22,0.95,M.stomach2,0.95,-0.72,0,g,16);pyl.rotation.z=1.15;
 const duo=cyl(0.21,0.21,0.85,M.mucus,1.55,-1.15,0,g,16);duo.rotation.z=0.5;
 const cut=sph(0.88,M.mucus,-0.22,0.02,0.42,g);cut.scale.set(0.92,1.08,0.42); // cutaway muka
 for(let i=0;i<7;i++){const r=mesh(new THREE.TorusGeometry(0.55-i*0.03,0.045,8,24,Math.PI*1.25),inflamed?M.red:M.stomach2,-0.22,-0.55+i*0.19,0.62,g);r.rotation.z=0.4;r.scale.set(1,0.55,1)}
 if(inflamed)for(let i=0;i<14;i++)sph(0.07+rnd()*0.06,M.red,-0.75+rnd()*1.05,-0.7+rnd()*1.4,0.72,g);
 return g}
function bench(parent,x,z,w=7){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 box(w,0.12,1.25,M.dark,0,1.02,0,g);box(w-0.3,0.85,1.05,M.teal2,0,0.5,0,g);
 for(let i=0;i<4;i++)box(1.25,0.62,0.05,M.teal,-w/2+1.05+i*1.65,0.52,0.55,g);
 for(let i=0;i<4;i++)sph(0.045,M.steel,-w/2+1.55+i*1.65,0.52,0.60,g);return g}
function room(parent,cx){const fl=mesh(new THREE.CircleGeometry(34,44),M.floor,0,-0.02,1,parent);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 box(24,9,0.6,M.wall,0,4.5,-6.8,parent);box(0.6,9,17,M.wall,-9.5,4.5,-1,parent);box(0.6,9,17,M.wall,9.5,4.5,-1,parent);
 box(24,0.5,17,M.cream,0,7.6,-1,parent);
 for(let i=0;i<3;i++){box(2.5,3.1,0.12,M.cream,-5.5+i*5.5,4.35,-6.45,parent);
  const win=box(2.15,2.75,0.06,new THREE.MeshStandardMaterial({color:'#ffd9a0',emissive:'#ff9a3a',emissiveIntensity:0.55}),-5.5+i*5.5,4.35,-6.38,parent);win.castShadow=false;
  box(0.08,2.75,0.08,M.wood,-5.5+i*5.5,4.35,-6.34,parent);box(2.15,0.08,0.08,M.wood,-5.5+i*5.5,4.35,-6.34,parent)}
 for(let i=0;i<3;i++){cyl(0.05,0.05,0.8,M.dark,-4+i*4,7.1,-2.5,parent,8);
  const lamp=cyl(0.42,0.16,0.3,M.teal,-4+i*4,6.62,-2.5,parent,16);
  sph(0.13,new THREE.MeshStandardMaterial({color:'#ffe8c0',emissive:'#ffb45e',emissiveIntensity:2.2}),-4+i*4,6.45,-2.5,parent)}}
// SET A lab
const lab=new THREE.Group();scene.add(lab);let scopeA=null;
{room(lab,0);bench(lab,0,-3.1,8.5);bench(lab,-5.8,0.8,4.5);
 scopeA=microscope(lab,2.35,1.08,-3.15,-0.35,1.05);microscope(lab,-3.4,1.08,-3.2,0.4,0.9);
 petri(lab,-1.5,1.09,-2.85,1.1);petri(lab,-0.55,1.09,-3.35,0.95);petri(lab,0.45,1.09,-2.8,1.0);petri(lab,3.7,1.09,-2.9,0.9);
 stomachModel(lab,-4.9,2.15,-3.6,0.78,false);cyl(0.07,0.09,1.15,M.dark,-4.9,0.58,-3.6,lab,10);cyl(0.42,0.48,0.08,M.dark,-4.9,0.04,-3.6,lab,18);
 board('STRESS!',4.9,3.25,-5.2,-0.18,1.0,lab,'ULCERS = STRESS?');
 board('PERTH 1984',-5.4,3.2,-5.2,0.2,0.95,lab,'AUSTRALIA','#0d5a62');
 board('H. PYLORI',0.2,5.65,-6.2,0,0.9,lab,'SPIRAL BACTERIA','#0d5a62');
 for(let i=0;i<10;i++){const bx=-3.9+i*0.42;const bt=cyl(0.09,0.09,0.42,[M.amber,M.teal,M.red,M.cream][i%4],bx,1.30,-3.62,lab,12);cyl(0.05,0.05,0.10,M.dark,bx,1.56,-3.62,lab,10)}
 for(let i=0;i<6;i++)box(0.55,0.75,0.4,[M.cream,M.teal,M.wood2][i%3],-7.6+i*0.05,0.38+i*0.0,-4.6+i*0.75,lab);
 for(let i=0;i<4;i++){const st=cyl(0.34,0.34,0.08,M.wood2,-7.2+i*4.8,0.62,-1.7,lab,16);cyl(0.05,0.05,0.58,M.steel,-7.2+i*4.8,0.3,-1.7,lab,8)}}
// SET B ECU lambung x+40
const ecu=new THREE.Group();ecu.position.x=40;scene.add(ecu);const bacteria=[];
{room(ecu,40);bench(ecu,0,-3.4,8);
 stomachModel(ecu,0,2.35,-3.3,1.22,true);
 cyl(0.09,0.12,1.35,M.dark,0,0.68,-3.5,ecu,10);cyl(0.6,0.68,0.09,M.dark,0,0.05,-3.5,ecu,20);
 for(let i=0;i<9;i++){const b=bacterium(ecu,-1.0+rnd()*2.0,1.55+rnd()*1.5,-2.3+rnd()*0.4,0.5+rnd()*0.28,rnd()*0.8-0.4);b.userData={x:b.position.x,y:b.position.y,ph:rnd()*6.28};bacteria.push(b)}
 board('GASTRITIS',-5.2,3.3,-5.2,0.2,0.95,ecu,'INFLAMED LINING');
 board('NOT ULCERED',5.3,3.3,-5.2,-0.2,0.9,ecu,'NO INSTANT ULCER','#0d5a62');
 petri(ecu,-3.6,1.09,-3.1,1.1);microscope(ecu,3.8,1.08,-3.3,-0.4,0.95);
 for(let i=0;i<7;i++)cyl(0.09,0.09,0.42,[M.amber,M.teal,M.red][i%3],-2.2+i*0.42,1.30,-3.75,ecu,12)}
// SET C ruang periksa x-40
const exam=new THREE.Group();exam.position.x=-40;scene.add(exam);let medal=null;
{room(exam,-40);
 box(4.6,0.28,1.5,M.white,-2.8,0.95,-3.2,exam);box(4.6,0.75,1.35,M.teal2,-2.8,0.42,-3.2,exam);
 box(1.1,0.22,1.1,M.cream,-4.6,1.2,-3.2,exam);box(2.8,0.10,1.45,M.teal,-1.9,1.13,-3.2,exam);
 const mon=box(2.3,1.55,0.16,M.dark,2.9,3.15,-4.6,exam);
 const scr=box(2.0,1.28,0.05,M.screen,2.9,3.15,-4.5,exam);scr.castShadow=false;
 stomachModel(exam,2.9,3.12,-4.35,0.42,false);
 cyl(0.07,0.09,2.2,M.steel,2.9,1.15,-4.6,exam,10);
 const tubePts=[V(1.7,2.5,-4.4),V(0.7,2.1,-3.8),V(-0.4,1.65,-3.3),V(-1.6,1.35,-3.2)];
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tubePts),28,0.045,8),M.dark,0,0,0,exam);
 board('CLEAN',-5.3,3.3,-5.2,0.2,0.95,exam,'BASELINE ENDOSCOPY','#0d5a62');
 board('NOBEL 2005',5.4,3.35,-5.2,-0.2,0.95,exam,'MARSHALL + WARREN','#8a6a10');
 bench(exam,4.6,-3.0,3.6);petri(exam,3.9,1.09,-2.8,1.0);
 for(let i=0;i<5;i++){cyl(0.10,0.10,0.46,M.amber,5.0+i*0.34,1.32,-3.3,exam,12);cyl(0.11,0.11,0.08,M.white,5.0+i*0.34,1.59,-3.3,exam,12)}
 medal=new THREE.Group();medal.position.set(0,2.5,-4.9);exam.add(medal);
 const disc=cyl(0.52,0.52,0.09,M.gold,0,0,0,medal,28);disc.rotation.x=Math.PI/2;
 const ring=mesh(new THREE.TorusGeometry(0.52,0.045,10,32),M.brass,0,0,0.05,medal);
 sph(0.20,M.brass,0,0,0.08,medal);
 const rib1=box(0.24,0.85,0.04,M.red,-0.18,0.82,-0.02,medal);rib1.rotation.z=0.22;
 const rib2=box(0.24,0.85,0.04,M.teal,0.18,0.82,-0.02,medal);rib2.rotation.z=-0.22;}
let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camCrane(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,camU(t,li)),vl(ta,tb,camU(t,li)),lerp(52,33,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w*0.9+0.1*camU(t,li));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;beaker.visible=false}
function trio(x1,z1,x2,z2,x3,z3){place(marshall,x1,z1,0.25);place(senior,x2,z2,-0.25);place(warren,x3,z3,0.15)}
shot(0,t=>{hideAll();trio(-0.25,0.55,1.35,-1.0,-2.2,-1.2);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'wide');face(warren,'calm');holdBeaker(marshall,1.22);
 camHero(t,0,V(-0.05,0.95,3.9),V(-0.08,1.05,3.45),V(0.0,1.55,-1.4),V(0.02,1.62,-1.7));shadowR=11;cardAt=['DRANK BACTERIA!',300,104,'#ffe36b']});
shot(1,t=>{hideAll();trio(-1.5,-0.8,0.85,-0.2,-2.6,-1.4);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'smug');face(marshall,'calm');pointAt(senior,V(4.9,3.3,-5.2),'Left');
 camOTS(t,1,V(2.05,1.6,2.8),V(1.8,1.55,2.2),V(-0.5,1.35,-2.2),V(-0.55,1.4,-2.5));shadowR=9;bangAt=headC(senior).add(V(0.3,0.5,0));cardAt=['STRESS, NOT GERMS!',290,84,'#ffffff']});
shot(2,t=>{hideAll();trio(-1.35,-0.3,1.6,-1.2,0.55,-1.55);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(warren,'calm');face(senior,'wide');pointAt(marshall,V(2.35,1.9,-3.15));
 arm(warren,'Right',V(2.15,1.55,-2.95),dirW(warren,-1,-0.3,0.3));
 camSnap(t,2,V(1.2,2.0,5.4),V(0.7,1.95,4.2),V(0.2,2.0,-3.2),V(0.25,2.05,-3.5));shadowR=9;cardAt=['SPIRAL BACTERIA',295,92,'#7ff2e2']});
shot(3,t=>{hideAll();place(marshall,-41.2,0.3,0.4);place(warren,-38.7,-0.3,-0.55);idle(marshall,t);idle(warren,t);face(marshall,'grin');face(warren,'calm');pointAt(marshall,V(-37.1,3.15,-4.5));
 camCrane(t,3,V(-39.6,4.4,8.6),V(-40,2.4,6.0),V(-40,1.9,-3.4),V(-40,1.95,-3.8));shadowR=14;cardAt=['STOMACH: CLEAN',300,96,'#7ff2e2']});
shot(4,t=>{hideAll();trio(-1.3,-0.4,0.95,-0.5,-2.4,-1.3);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'wide');face(marshall,'grin');holdBeaker(marshall,1.02);
 camWhip(t,4,V(-2.7,1.5,4.0),V(2.05,1.5,3.8),V(-1.15,1.35,-1.2),V(0.7,1.35,-1.2));shadowR=10;bangAt=headC(senior).add(V(0.3,0.55,0));cardAt=["PATIENT'S BACTERIA?!",285,80,'#ffe36b']});
shot(5,t=>{hideAll();trio(-0.55,0.35,1.25,-0.9,-2.1,-1.1);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'wide');face(warren,'wide');
 const u=prog(t,5);holdBeaker(marshall,lerp(1.02,1.38,ease(clamp(u*1.6))),lerp(0,-0.85,ease(clamp((u-0.35)/0.5))));
 camHero(t,5,V(0.15,1.0,4.9),V(0.02,1.12,4.3),V(0,1.7,-1.7),V(0.05,1.78,-2.0));shadowR=11;cardAt=['DOWN IT WENT',310,104,'#ffe36b']});
shot(6,t=>{hideAll();trio(-1.5,0.5,1.25,0.0,-2.9,-1.0);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'smug');pointAt(marshall,V(-5.4,3.2,-5.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,2.9+i*1.05,-1.8-i*0.5,-0.5);idle(c,t);face(c,'calm')});
 camCrane(t,6,V(0.4,4.4,8.6),V(0.1,2.4,6.0),V(0,2.0,-3.6),V(0,2.05,-4));shadowR=15;cardAt=['PERTH, 1984',315,108,'#ffffff']});
shot(7,t=>{hideAll();trio(-1.6,-0.7,0.75,-0.2,-2.9,-1.4);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'shout');face(marshall,'calm');face(warren,'calm');
 camDollyZoom(t,7,V(1.9,1.45,2.8),V(2.4,1.6,4.2),V(0,1.3,-1.6),V(-0.1,1.35,-1.8));shadowR=9;cardAt=['STERILE STOMACH!',295,92,'#ffffff']});
shot(8,t=>{hideAll();place(warren,38.7,-0.3,0.5);place(marshall,41.1,-0.8,-0.6);idle(warren,t);idle(marshall,t);face(warren,'grin');face(marshall,'grin');pointAt(warren,V(40,2.9,-3.0));
 camSnap(t,8,V(40.6,2.4,5.4),V(40.2,2.3,4.1),V(40,2.6,-3.3),V(40,2.65,-3.6));shadowR=11;cardAt=['CORKSCREWS!',315,108,'#7ff2e2']});
shot(9,t=>{hideAll();trio(-1.6,-0.8,1.5,-1.2,0.55,-0.35);idle(marshall,t);idle(senior,t);idle(warren,t);face(warren,'calm');face(senior,'wide');pointAt(warren,V(-4.9,2.2,-3.6));
 arm(warren,'Left',Lw(warren,0.48,1.35,0.35),dirW(warren,1,-0.3,0.3));
 camOTS(t,9,V(2.05,1.6,2.8),V(1.8,1.55,2.2),V(-0.5,1.35,-2.2),V(-0.55,1.4,-2.5));shadowR=9;cardAt=['GASTRITIS',320,112,'#7ff2e2']});
shot(10,t=>{hideAll();trio(-1.3,-0.5,0.9,-0.6,-2.5,-1.3);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'smug');face(marshall,'calm');
 camWhip(t,10,V(-2.8,1.55,4.0),V(2.1,1.55,3.8),V(-1.15,1.4,-1.3),V(0.8,1.4,-1.3));shadowR=10;cardAt=['PIGLETS: HEALTHY',295,88,'#ffffff']});
shot(11,t=>{hideAll();trio(-0.55,0.35,1.3,-0.9,-2.1,-1.1);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'wide');pointAt(marshall,headC(marshall).add(V(0,-0.7,0.3)));
 camHero(t,11,V(0.15,1.0,4.9),V(0.02,1.12,4.3),V(0,1.65,-1.7),V(0.05,1.72,-2.0));shadowR=11;cardAt=['THE EXPERIMENT: ME',290,88,'#ffe36b']});
shot(12,t=>{hideAll();place(marshall,-40.7,0.3,0.3);place(senior,-38.9,-0.5,-0.6);idle(marshall,t);idle(senior,t);face(marshall,'sick');face(senior,'wide');
 arm(marshall,'Right',Lw(marshall,-0.15,0.95,0.42),dirW(marshall,-1,-0.4,0.3));arm(marshall,'Left',Lw(marshall,0.15,0.95,0.42),dirW(marshall,1,-0.4,0.3));
 camCrane(t,12,V(-39.6,4.3,8.4),V(-40,2.4,5.9),V(-40,1.9,-3.4),V(-40,1.95,-3.8));shadowR=14;cardAt=['DAYS LATER...',310,104,'#ffe36b']});
shot(13,t=>{hideAll();place(marshall,-41.1,-0.4,0.5);place(senior,-39.1,-0.25,-0.35);idle(marshall,t);idle(senior,t);face(marshall,'sick');face(senior,'wide');
 arm(marshall,'Right',Lw(marshall,-0.15,0.95,0.42),dirW(marshall,-1,-0.4,0.3));
 camOTS(t,13,V(-37.9,1.6,2.8),V(-38.2,1.55,2.2),V(-40.5,1.35,-2.2),V(-40.55,1.4,-2.5));shadowR=9;cardAt=['YOU LOOK AWFUL',300,96,'#ffffff']});
shot(14,t=>{hideAll();place(marshall,38.7,-0.3,0.5);place(warren,41.1,-0.8,-0.6);idle(marshall,t);idle(warren,t);face(marshall,'grin');face(warren,'calm');pointAt(marshall,V(40,2.9,-3.0));
 camSnap(t,14,V(40.6,2.4,5.4),V(40.2,2.3,4.1),V(40,2.6,-3.3),V(40,2.65,-3.6));shadowR=11;cardAt=['INFLAMED, NOT ULCERED',280,76,'#ffe36b']});
shot(15,t=>{hideAll();place(marshall,38.8,-0.5,0.55);place(senior,40.9,-0.9,-0.7);idle(marshall,t);idle(senior,t);face(marshall,'grin');face(senior,'wide');pointAt(marshall,V(40,3.1,-2.6));
 camWhip(t,15,V(37.7,1.8,4.1),V(42.3,1.8,3.9),V(38.8,1.7,-1.6),V(40.6,1.7,-1.6));shadowR=10;cardAt=['H. PYLORI FOUND!',300,96,'#7ff2e2']});
shot(16,t=>{hideAll();place(warren,39.2,-0.2,0.4);place(marshall,41.0,-0.8,-0.6);idle(warren,t);idle(marshall,t);face(warren,'grin');face(marshall,'grin');pointAt(warren,V(40,2.9,-3.0));
 camHero(t,16,V(40.1,1.0,4.6),V(40,1.12,4.0),V(40,1.7,-1.9),V(40,1.75,-2.2));shadowR=11;bangAt=headC(warren).add(V(0.3,0.55,0));cardAt=['PROOF!',335,128,'#7ff2e2']});
shot(17,t=>{hideAll();place(marshall,-40.8,-0.2,0.45);place(warren,-39.0,-0.7,-0.5);idle(marshall,t);idle(warren,t);face(marshall,'grin');face(warren,'calm');pointAt(marshall,V(-34.6,1.5,-3.3));
 camOTS(t,17,V(-37.9,1.6,2.8),V(-38.2,1.55,2.2),V(-40.5,1.35,-2.2),V(-40.55,1.4,-2.5));shadowR=9;cardAt=['NEVER TRY THIS!',300,96,'#ffe36b']});
shot(18,t=>{hideAll();trio(-1.5,0.5,1.25,0.0,-2.9,-1.0);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'wide');pointAt(marshall,V(4.9,3.3,-5.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,3.0+i*1.0,-2.0-i*0.5,-0.5);idle(c,t);face(c,'grin')});
 camCrane(t,18,V(0.2,2.3,6.2),V(0.3,4.3,8.6),V(0,2.0,-3.8),V(0,2.0,-4.2));shadowR=15;cardAt=['AN INFECTION!',305,100,'#7ff2e2']});
shot(19,t=>{hideAll();trio(-1.6,-0.7,0.85,-0.25,-2.9,-1.3);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'grin');face(marshall,'grin');
 camHero(t,19,V(0.15,1.0,4.7),V(0.02,1.12,4.1),V(0.05,1.55,-1.9),V(0.08,1.6,-2.2));shadowR=11;cardAt=['NOT JUST STRESS',300,96,'#ffffff']});

shot(20,t=>{hideAll();trio(-1.5,0.5,1.25,0.0,-2.9,-1.0);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'calm');face(senior,'smug');pointAt(senior,V(4.9,3.3,-5.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,2.9+i*1.05,-1.8-i*0.5,-0.5);idle(c,t);face(c,'calm')});
 camCrane(t,20,V(0.4,4.4,8.6),V(0.1,2.4,6.0),V(0,2.0,-3.6),V(0,2.05,-4));shadowR=15;cardAt=['ACID BLOCKERS + SURGERY',290,76,'#ffffff']});
shot(21,t=>{hideAll();trio(-1.3,-0.4,0.95,-0.5,-2.4,-1.3);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'wide');face(marshall,'calm');
 camWhip(t,21,V(-2.7,1.5,4.0),V(2.05,1.5,3.8),V(-1.15,1.35,-1.2),V(0.7,1.35,-1.2));shadowR=10;bangAt=headC(senior).add(V(0.3,0.55,0));cardAt=['PAIN CAME BACK',300,96,'#ffe36b']});
shot(22,t=>{hideAll();place(marshall,38.7,-0.3,0.5);place(warren,41.1,-0.8,-0.6);idle(marshall,t);idle(warren,t);face(marshall,'grin');pointAt(marshall,V(40,2.9,-3.0));
 camSnap(t,22,V(40.6,2.4,5.4),V(40.2,2.3,4.1),V(40,2.6,-3.3),V(40,2.65,-3.6));shadowR=11;cardAt=['STILL LIVING INSIDE',292,84,'#7ff2e2']});
shot(23,t=>{hideAll();place(warren,38.7,-0.3,0.5);place(marshall,41.1,-0.8,-0.6);idle(warren,t);idle(marshall,t);face(warren,'grin');pointAt(warren,V(40,2.9,-3.0));
 camSnap(t,23,V(40.6,2.4,5.4),V(40.2,2.3,4.1),V(40,2.6,-3.3),V(40,2.65,-3.6));shadowR=11;cardAt=['TINY CORKSCREWS',300,96,'#7ff2e2']});
shot(24,t=>{hideAll();place(marshall,38.8,-0.5,0.55);place(senior,40.9,-0.9,-0.7);idle(marshall,t);idle(senior,t);face(marshall,'grin');face(senior,'wide');pointAt(marshall,V(40,3.1,-2.6));
 camCrane(t,24,V(40.4,4.4,8.6),V(40.1,2.4,6.0),V(40,2.0,-3.6),V(40,2.05,-4));shadowR=15;cardAt=['BURROW THROUGH MUCUS',290,80,'#ffffff']});
shot(25,t=>{hideAll();trio(-1.6,-0.7,0.75,-0.2,-2.9,-1.4);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'shout');face(marshall,'grin');holdBeaker(marshall,1.02);
 camDollyZoom(t,25,V(1.9,1.45,2.8),V(2.4,1.6,4.2),V(0,1.3,-1.6),V(-0.1,1.35,-1.8));shadowR=9;bangAt=headC(senior).add(V(0.3,0.5,0));cardAt=['ACID COULD NOT KILL THEM?',282,72,'#ffe36b']});
shot(26,t=>{hideAll();trio(-0.55,0.35,1.25,-0.9,-2.1,-1.1);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'wide');pointAt(marshall,V(2.35,1.9,-3.15));
 camHero(t,26,V(0.15,1.0,4.9),V(0.02,1.12,4.3),V(0,1.7,-1.7),V(0.05,1.78,-2.0));shadowR=11;cardAt=['AMMONIA SHIELD',300,100,'#7ff2e2']});
shot(27,t=>{hideAll();place(marshall,-40.7,0.3,0.3);place(senior,-38.9,-0.5,-0.6);idle(marshall,t);idle(senior,t);face(marshall,'grin');face(senior,'wide');wave(marshall,t);
 camCrane(t,27,V(-39.6,4.3,8.4),V(-40,2.4,5.9),V(-40,1.9,-3.4),V(-40,1.95,-3.8));shadowR=14;cardAt=['ANTIBIOTICS HEALED IT',290,80,'#ffe36b']});
shot(28,t=>{hideAll();trio(-1.6,-0.7,0.85,-0.25,-2.9,-1.3);idle(marshall,t);idle(senior,t);idle(warren,t);face(senior,'grin');face(marshall,'grin');
 camDollyZoom(t,28,V(1.9,1.45,2.8),V(2.4,1.6,4.2),V(0,1.3,-1.6),V(-0.1,1.35,-1.8));shadowR=9;cardAt=['NOT CALMER NERVES',295,88,'#ffffff']});
shot(29,t=>{hideAll();trio(-0.55,0.35,1.3,-0.9,-2.1,-1.1);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'grin');wave(marshall,t);
 camHero(t,29,V(0.15,1.0,4.9),V(0.02,1.12,4.3),V(0,1.65,-1.7),V(0.05,1.72,-2.0));shadowR=11;cardAt=['TEST. TREAT. DONE.',300,96,'#7ff2e2']});
shot(30,t=>{hideAll();trio(-1.5,0.5,1.25,0.0,-2.9,-1.0);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');pointAt(marshall,V(4.9,3.3,-5.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,3.0+i*1.0,-2.0-i*0.5,-0.5);idle(c,t);face(c,'grin')});
 camCrane(t,30,V(0.2,2.3,6.2),V(0.3,4.3,8.6),V(0,2.0,-3.8),V(0,2.0,-4.2));shadowR=15;cardAt=['RULEBOOK REWRITTEN',295,88,'#ffffff']});
shot(31,t=>{hideAll();place(warren,-40.9,-0.2,0.4);place(marshall,-39.2,-0.5,-0.45);idle(warren,t);idle(marshall,t);face(warren,'grin');face(marshall,'grin');wave(warren,t);
 camHero(t,31,V(-39.9,1.0,4.4),V(-40.05,1.12,3.8),V(-40,1.75,-2.0),V(-40,1.8,-2.3));shadowR=11;cardAt=['STOCKHOLM CALLED',300,96,'#ffe36b']});
shot(32,t=>{hideAll();place(marshall,-40.9,-0.2,0.4);place(warren,-39.2,-0.5,-0.45);idle(marshall,t);idle(warren,t);face(marshall,'grin');face(warren,'grin');wave(marshall,t);
 camHero(t,32,V(-39.9,1.0,4.4),V(-40.05,1.12,3.8),V(-40,1.75,-2.0),V(-40,1.8,-2.3));shadowR=11;cardAt=['NOBEL PRIZE 2005',295,92,'#ffe36b']});
shot(33,t=>{hideAll();trio(-0.85,0.5,0.95,0.0,-2.2,-0.7);idle(marshall,t);idle(senior,t);idle(warren,t);face(marshall,'grin');face(senior,'grin');face(warren,'grin');wave(marshall,t);holdBeaker(marshall,1.02);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-1.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camCrane(t,33,V(0,2.0,5.8),V(0,3.6,8.2),V(0,2.0,-3.2),V(0,1.95,-4));shadowR=15;cardAt=['THE BACTERIA DRINK',295,88,'#ffe36b']});
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['drank','bacteria','prove','stress','germs','because','warren','spiral','inflamed','endoscopy','clean','patient','culture','broth','perth','eighty-four','acid','sterile','silver-stained','corkscrews','gastritis','ulcers','piglets','experiment','nausea','bloating','awful','lining','ulcered','pylori','colonizing','inflammation','proof','antibiotics','never','infections','curable','nobel','subscribe']);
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
// Gerbang dialog: pembicara medium-closeup, wajah utuh margin aman.
const CHARMAP={marshall,senior,warren};
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible)return;
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/((window.__amFace||0.25)*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.abs(hn0.x)-0.42)/0.3);
 const w=eio(clamp(prog(t,li)/0.22))*clamp(Math.max(excess,edge))*0.92;
 const need=w>0.02;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.30;upper.x+=(window.__amOff||0);look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
 camera.updateMatrixWorld(true);const right=V(1,0,0).applyQuaternion(camera.quaternion);
 const a=head.clone().addScaledVector(right,-0.24).project(camera),bb=head.clone().addScaledVector(right,0.24).project(camera);
 const top=head.clone();top.y+=0.26;const tp=top.project(camera),fp=c.root.position.clone().project(camera),hn=head.clone().project(camera);
 const toCam=camera.position.clone().sub(head).normalize();
 window.__speaker={li,sp,faceWidthPct:+(Math.abs(bb.x-a.x)/2*100).toFixed(1),bodyHeightPct:+(Math.abs(tp.y-fp.y)/2*100).toFixed(1),
  headNdc:[+hn.x.toFixed(3),+hn.y.toFixed(3)],dist:+camera.position.distanceTo(head).toFixed(2),
  facingDot:+dirW(c,0,0,1).dot(toCam).toFixed(2),reframed:need}}
window.__auditAt=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);dialogueFrame(t);return{shot:i,cam:window.__cam,speaker:window.__speaker}};

// ===== ANTI-MONOTON v2 (Kondo 14 Des 2026 03:41, skill poin 15) =====
// Tabel variasi: dialog ecu/low/ots/dutch/side/medium/benda/high;
// narasi wide-walk/top/crane-env/side-walk/benda/low-env/orbit.
// Aksi fisik nyata: jalan (clip walk), lompat, swap, OTS punggung, tunjuk benda.
const AMPROPS=[beaker];
const AMD=['ecu','low','ots','dutch','side','medium','benda','high'];
const AMN=['wide-walk','low-env','side-walk','benda','orbit','medium'];
const AMMODE=[];{let d=0,n=0;for(let li=0;li<FL.length;li++){
 if(li===0)AMMODE.push('hook');else if(li===FL.length-1)AMMODE.push('payoff');
 else if(SPEAKER[li]==='narr')AMMODE.push(AMN[n++%AMN.length]);
 else AMMODE.push(AMD[d++%AMD.length]);}}
function amWalk(c,t,dir){SR.clipAt(c,'walk',t*1.25+c.phase*3);
 c.root.rotation.y='x'==='z'?0.15:(dir>0?1.22:-1.22);c.root.updateMatrixWorld(true)}
function amStage(t,li){const mode=AMMODE[li];window.__amMode=mode;
 window.__amFace={ecu:0.30,low:0.27,ots:0.26,dutch:0.30,side:0.22,medium:0.25,benda:0.17,high:0.20}[mode]||0.25;
 window.__amOff=(li%2?0.38:-0.38);
 if(mode==='hook'||mode==='payoff'){window.__amFace=0.10;return}
 const u=eio(prog(t,li)),vis=ALL.filter(c=>c.root.visible);if(!vis.length)return;
 const cx=vis.reduce((s,c)=>s+c.root.position.x,0)/vis.length;
 const cz=vis.reduce((s,c)=>s+c.root.position.z,0)/vis.length;
 const dir=li%4<2?1:-1,hideProps=()=>AMPROPS.forEach(p=>p.visible=false);
 const walkMove=(c,k,span)=>{if('x'==='z'){c.root.position.z+=(u-0.5)*span;c.root.position.x+=(k-1)*0.35}
   else{c.root.position.x+=(u-0.5)*dir*span;c.root.position.z+=(k-1)*0.55}amWalk(c,t+k*0.4,dir)};
 if(['wide-walk','side-walk','crane-env','top','orbit','low-env'].includes(mode)){
  hideProps();vis.slice(0,3).forEach((c,k)=>walkMove(c,k,2.7-k*0.55));
  if(mode==='wide-walk')look(V(cx-dir*1.0,1.85,5.3-u*0.7),V(cx,1.45,cz-2.2),50);
  else if(mode==='side-walk')look(V(cx+dir*3.6,1.7,cz+3.2-u*0.7),V(cx,1.4,cz-0.8),46);
  else if(mode==='crane-env')look(V(cx-dir*2.6,5.4-u*1.7,9.6-u*1.7),V(cx,1.25,cz-3.4),52);
  else if(mode==='top')look(V(cx+dir*1.5,8.4-u*1.1,cz+4.8),V(cx,0.5,cz-1.6),50);
  else if(mode==='low-env')look(V(cx-dir*0.7,0.42,4.7-u*0.6),V(cx,1.95,cz-2.2),52);
  else{const a=-0.75+u*1.5,R=4.6;look(V(cx+Math.sin(a)*R,2.7+u*0.9,cz+Math.cos(a)*R),V(cx,1.45,cz-1.4),48)}
  shadowR=16;return}
 let sp=vis[0];
 if(typeof CHARMAP!=='undefined'&&CHARMAP[SPEAKER[li]]&&CHARMAP[SPEAKER[li]].root.visible)sp=CHARMAP[SPEAKER[li]];
 else if(SPEAKER[li]===SPEAKER[1]&&ALL[1].root.visible)sp=ALL[1];else if(ALL[0].root.visible)sp=ALL[0]
 const other=vis.find(c=>c!==sp)||sp,head=headC(sp),sx=sp.root.position.x,sz=sp.root.position.z;
 if(mode==='ecu'){other.root.position.x+=dir*1.5;other.root.position.z-=1.3;other.root.updateMatrixWorld(true);
  look(V(head.x+dir*0.52,head.y+0.16,sz+2.15-u*0.38),V(head.x-dir*0.24,head.y-0.30,sz-1.2),42)}
 else if(mode==='low'){hideProps();sp.root.position.y+=Math.sin(u*Math.PI)*0.34;sp.root.updateMatrixWorld(true);wave(sp,t);
  look(V(sx-dir*0.75,0.45,sz+3.7-u*0.55),V(sx,1.85,sz-1.6),48)}
 else if(mode==='ots'){hideProps();other.root.position.set(cx-dir*1.3,0,cz+1.65);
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
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);amStage(t,i);dialogueFrame(t);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)&&CHARMAP[sp]&&CHARMAP[sp].root.visible)face(CHARMAP[sp],'talk');
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 bacteria.forEach((b,k)=>{b.position.x=b.userData.x+Math.sin(t*1.4+b.userData.ph)*0.22;b.position.y=b.userData.y+Math.sin(t*2.1+b.userData.ph*2)*0.13;b.rotation.z=Math.sin(t*1.8+b.userData.ph)*0.25});
 if(medal)medal.rotation.y=Math.sin(t*1.2)*0.35;
 if(brothMesh&&li===5)brothMesh.scale.y=1-0.55*ease(clamp((prog(t,5)-0.4)/0.55));else if(brothMesh)brothMesh.scale.y=1;
 const f=focus.clone();const texel=(2*shadowR)/4096;f.x=Math.round(f.x/texel)*texel;f.y=Math.round(f.y/texel)*texel;f.z=Math.round(f.z/texel)*texel; // texel snap: shadow edges must not crawl
 sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
