// Video 259 Kagu — GAYA BARU+MANDAT+Harness²: rigged 3D white deadpan, pear, noodle, mitten,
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fc4b8');
scene.fog=new THREE.Fog('#a8c4a4',45,150);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#ffe8c8','#5a6a4a',1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',4.4);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.03;sun.shadow.radius=4;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.82;U.uSat.value=1.18;U.uCon.value=1.16;U.uWarm.value=0.09;U.uVig.value=0.30;U.uTeal.value=0.06;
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
const maya=SR.build({...base,jacket:'#0e6e8e',jacket2:'#0a4e66',style:'tunic',details:['buttons','belt'],btn:'#333333',beltCol:'#3a2416',pattern:['vest','#f2cf2c'],hat:'boonie',hatCol:'#e86a10'});
const finn=SR.build({...base,jacket:'#e86a10',jacket2:'#b84e08',style:'tunic',details:['collar','belt'],beltCol:'#3a2416',pattern:['stripes','#ffffff'],hat:'cap',hatCol:'#1c5a8e'});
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
let seed=259;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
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
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3e7a8e');gr.addColorStop(0.55,'#7fb8a8');gr.addColorStop(1,'#f2c898');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 for(let i=0;i<16;i++){const cl=new THREE.Group();cl.position.set(-25+rnd()*175,10+rnd()*7,-34-rnd()*22);scene.add(cl);
  for(let k=0;k<5;k++){const s=sph(1.6+rnd()*1.8,new THREE.MeshBasicMaterial({color:'#eef4f2',fog:false}),k*1.7-3.4,rnd()*0.7,rnd()*1.2,cl);s.scale.y=0.45;s.castShadow=false}}}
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











// ===== Video 259 sets ref ref-photos/: kagu abu hantu, jambul menjuntai, mata merah, paruh/kaki oranye, sayap bergaris =====
const texFeather=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b9c6c9';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.strokeStyle=['#a7b8bc','#ccd6d8','#97aab0','#d8e2e2'][i%4];g.globalAlpha=0.5;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*10,y+14+rnd()*22);g.stroke()}g.globalAlpha=1},2,2);
const texBarred=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e8ecec';g.fillRect(0,0,w,h);
 for(let i=0;i<9;i++){g.fillStyle='#1c2226';g.save();g.translate(0,i*62);g.rotate(-0.06);g.fillRect(-20,0,w+40,30);g.restore()}
 for(let i=0;i<900;i++){g.strokeStyle=i%2?'#c9d4d6':'#39444a';g.globalAlpha=0.35;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+16+rnd()*18);g.stroke()}g.globalAlpha=1},1,1);
const texLitter=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5e6b3e';g.fillRect(0,0,w,h);
 for(let i=0;i<1500;i++){g.fillStyle=['#6e7c46','#4e5c34','#7d8a50','#8a7a4a','#5a4a30'][i%5];g.globalAlpha=0.6;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*20,3+rnd()*7,rnd()*3,0,7);g.fill()}
 for(let i=0;i<500;i++){g.strokeStyle=['#93a85e','#77894c','#a8b878'][i%3];g.globalAlpha=0.6;g.lineWidth=2;
  const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*14,y-10-rnd()*18);g.stroke()}g.globalAlpha=1},6,6);
const texLeaf=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3f6e36';g.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){g.fillStyle=['#4f8442','#335c2c','#5f9a4e','#477a3a'][i%4];g.globalAlpha=0.65;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,16+rnd()*32,5+rnd()*10,rnd()*3,0,7);g.fill()}g.globalAlpha=1},4,4);
const texBark=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5c4630';g.fillRect(0,0,w,h);
 for(let i=0;i<240;i++){g.fillStyle=['#4a3826','#6e563c','#3e2f20','#7d6a4a'][i%4];g.globalAlpha=0.55;
  g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*24,44+rnd()*90,0,0,7);g.fill()}
 for(let i=0;i<160;i++){g.fillStyle='#5f7d42';g.globalAlpha=0.5;g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*18,5+rnd()*12,rnd()*3,0,7);g.fill()}g.globalAlpha=1},2,3);
const layerTex=canvasTex(512,640,(g,w,h)=>{
 g.fillStyle='#f2ead2';g.fillRect(0,0,w,h);g.strokeStyle='#2a1c10';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 // leaf litter + worm bottom
 g.fillStyle='#6e7c46';g.beginPath();g.ellipse(w/2,520,230,72,0,0,7);g.fill();
 g.strokeStyle='#c97a6a';g.lineWidth=13;g.lineCap='round';g.beginPath();
 g.moveTo(w*0.62,512);g.quadraticCurveTo(w*0.72,478,w*0.82,508);g.quadraticCurveTo(w*0.9,532,w*0.94,500);g.stroke();
 // kagu head profile: grey, crest strands back, red eye, orange bill, nasal corns
 g.strokeStyle='#5f767f';g.lineWidth=13;
 for(let i=0;i<9;i++){g.beginPath();g.moveTo(w*0.42,150+i*10);
  g.quadraticCurveTo(w*0.2,90+i*16,w*0.07,60+i*30);g.stroke()}
 g.fillStyle='#b9c6c9';g.strokeStyle='#2a1c10';g.lineWidth=7;
 g.beginPath();g.ellipse(w*0.44,270,118,128,-0.15,0,7);g.fill();g.stroke();
 g.fillStyle='#ccd6d8';g.beginPath();g.ellipse(w*0.4,340,86,80,-0.2,0,7);g.fill();
 g.fillStyle='#d43a2a';g.beginPath();g.arc(w*0.52,238,17,0,7);g.fill();
 g.fillStyle='#17100a';g.beginPath();g.arc(w*0.52,238,8,0,7);g.fill();
 g.fillStyle='#f2f6f6';g.beginPath();g.arc(w*0.52-5,232,4,0,7);g.fill();
 // long orange bill pointing down-right
 g.fillStyle='#e8641e';g.strokeStyle='#2a1c10';g.lineWidth=6;
 g.beginPath();g.moveTo(w*0.58,262);g.lineTo(w*0.94,430);g.lineTo(w*0.86,438);g.lineTo(w*0.52,300);g.closePath();g.fill();g.stroke();
 // nasal corns: two flaps at bill base, circled
 g.fillStyle='#f08a4a';
 g.beginPath();g.ellipse(w*0.585,278,26,15,0.7,0,7);g.fill();g.stroke();
 g.beginPath();g.ellipse(w*0.545,300,22,13,0.7,0,7);g.fill();g.stroke();
 g.strokeStyle='#f2cf2c';g.lineWidth=10;g.beginPath();g.arc(w*0.565,288,52,0,7);g.stroke();
 g.textAlign='center';g.font='56px Anton, sans-serif';g.fillStyle='#8a3a1e';g.fillText('NOSE COVERS?!',w/2,h*0.88);
 g.font='40px Anton, sans-serif';g.fillStyle='#1e5a2e';g.fillText('NASAL CORNS',w/2,h*0.955);});
const MM={feather:mat('#ffffff',0.95,0,texFeather),grey:mat('#b9c6c9',0.95),grey2:mat('#97aab0',0.95),
 pale:mat('#eef2f2',0.95),crest:mat('#5d727b',0.95),crest2:mat('#465c64',0.95),dark:mat('#1c2226',0.95),
 pupil:mat('#120c08',0.25),redeye:mat('#d43a2a',0.3),orange:mat('#e8641e',0.55),orange2:mat('#f08a4a',0.6),
 leaf:mat('#ffffff',0.95,0,texLeaf),leaf2:mat('#4f8442',0.95),leaf3:mat('#335c2c',0.95),fern:mat('#5f9a4e',0.95),
 soil:mat('#ffffff',0.98,0,texLitter),wood:mat('#6e4a26',0.92),wood2:mat('#8a5e30',0.92),
 bark:mat('#ffffff',0.92,0,texBark),rock:mat('#7d8474',0.95),rock2:mat('#5f6b58',0.95),moss:mat('#5f7d42',0.98),
 worm:mat('#c97a6a',0.7),snail:mat('#a87a4a',0.6),snail2:mat('#7d5a34',0.6),lizard:mat('#6e9a4e',0.7),
 dog:mat('#6e563c',0.95),cat:mat('#4a4a52',0.95),
 water:new THREE.MeshStandardMaterial({color:'#3e7a8e',transparent:true,opacity:0.82,roughness:0.15,metalness:0.1}),
 steel:mat('#8a9298',0.35,0.8),alu:mat('#c8ccd0',0.3,0.85),black:mat('#17141a',0.6),white:mat('#f6f0e2',0.7),
 red:mat('#c83a2a',0.6),yellow:mat('#f2cf2c',0.6),teal:mat('#0e7a6e',0.6),
 glass:new THREE.MeshStandardMaterial({color:'#cfeaf2',transparent:true,opacity:0.3,roughness:0.08}),
 glow:new THREE.MeshStandardMaterial({color:'#ffe36b',emissive:'#c89a1e',emissiveIntensity:0.8,roughness:0.4}),
 ring:new THREE.MeshStandardMaterial({color:'#7ff2e2',emissive:'#1e8a7a',emissiveIntensity:0.9,transparent:true,opacity:0.9,roughness:0.3})};
const swimmers=[],bubbles=[],snowflakes=[],TARHEADS=[],LEAPERS=[],HOPPERS=[],WINGS=[];let glowLayer=null;
function limbTube(parent,pts,r,material){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
 const m=mesh(new THREE.TubeGeometry(curve,14,r,7),material,0,0,0,parent);return m}
function fern(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<9;i++){const a=i/9*6.28,fr=sph(0.55,i%2?MM.fern:MM.leaf2,Math.cos(a)*0.42,0.42+((i*37)%3)*0.12,Math.sin(a)*0.42,g);
  fr.scale.set(1.5,0.16,0.42);fr.rotation.y=-a;fr.rotation.z=Math.cos(a)*0.5;fr.rotation.x=-Math.sin(a)*0.5;fr.castShadow=false}
 return g}
function prey(parent,x,z,kind){const g=new THREE.Group();g.position.set(x,0.06,z);parent.add(g);
 if(kind==='worm'){limbTube(g,[[-0.4,0.05,0],[-0.12,0.16,0.14],[0.16,0.05,-0.08],[0.42,0.14,0.06]],0.055,MM.worm)}
 else if(kind==='snail'){const sh=sph(0.22,MM.snail,0,0.22,-0.05,g);sh.scale.set(1,1,0.72);
  const sh2=sph(0.13,MM.snail2,0.02,0.26,0.1,g);sh2.scale.set(1,1,0.6);
  const bd=sph(0.16,MM.worm,0,0.08,0.3,g);bd.scale.set(0.7,0.45,1.6);
  for(const sd of[-1,1]){cyl(0.016,0.016,0.3,MM.worm,sd*0.07,0.3,0.48,g,6);sph(0.035,MM.pupil,sd*0.07,0.46,0.48,g)}}
 else{const b=sph(0.2,MM.lizard,0,0.14,0,g);b.scale.set(0.65,0.55,1.5);
  sph(0.12,MM.lizard,0,0.18,0.36,g);
  limbTube(g,[[0,0.1,-0.28],[0.14,0.05,-0.6],[0.34,0.04,-0.82]],0.04,MM.lizard);
  for(const sd of[-1,1]){sph(0.035,MM.pupil,sd*0.08,0.26,0.42,g);
   cyl(0.03,0.035,0.2,MM.lizard,sd*0.18,0.08,0.16,g,7);cyl(0.03,0.035,0.2,MM.lizard,sd*0.18,0.08,-0.18,g,7)}}
 HOPPERS.push({g,x,y:0.06,ph:rnd()*6.28});return g}
function kagu(parent,x,z,s=1,ry=0,mode='walk',y=0){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;parent.add(g);
 const display=mode==='display',probe=mode==='probe',duet=mode==='duet',chick=mode==='chick';
 if(probe)g.rotation.x=0.34; if(duet)g.rotation.x=-0.16;
 const bodyY=chick?0.62:1.06;
 const body=sph(0.5,MM.feather,0,bodyY,-0.08,g);body.scale.set(0.78,0.82,1.22);
 const chest=sph(0.4,MM.pale,0,bodyY-0.02,0.42,g);chest.scale.set(0.76,0.86,0.8);
 const rump=sph(0.42,MM.feather,0,bodyY+0.06,-0.52,g);rump.scale.set(0.78,0.8,0.82);
 // short tail, darker tip, angled down-back
 for(let i=0;i<5;i++){const t=i/4,seg=sph(0.17-t*0.04,i>=3?MM.grey2:MM.feather,0,bodyY+0.02-t*0.34,-0.86-t*0.3,g);
  seg.scale.set(0.72,0.5,1.15)}
 // wings: folded grey sides, or DISPLAY spread barred fans
 for(const sd of[-1,1]){
  if(display){
   // Sayap display NYATA (ref: sayap lebar membulat, bulu primer bergaris hitam-putih):
   // grup sayap berporos di bahu, covert abu membulat + 8 bulu primer memancar,
   // tiap bulu bersegmen putih/hitam bergantian = barring melintang, ujung meruncing.
   const wg=new THREE.Group();wg.position.set(sd*0.3,bodyY+0.24,-0.16);g.add(wg);
   WINGS.push({g:wg,sd,ph:rnd()*6.28});
   const cov=sph(0.34,MM.feather,sd*0.22,0.1,-0.02,wg);cov.scale.set(1.25,0.72,0.34);cov.rotation.z=sd*0.35;
   const cov2=sph(0.26,MM.grey,sd*0.34,-0.08,-0.06,wg);cov2.scale.set(1.3,0.66,0.3);cov2.rotation.z=sd*0.12;
   for(let fI=0;fI<8;fI++){const k=fI/7,ang=sd*(0.68-k*1.32),len=0.95+Math.sin(k*Math.PI)*0.3-k*0.08;
    const fg=new THREE.Group();fg.position.set(sd*0.1,0.06-k*0.1,-0.05-k*0.03);fg.rotation.z=ang;wg.add(fg);
    for(let sI=0;sI<5;sI++){const t0=sI/5,seg=sph(0.09, sI%2?MM.dark:MM.pale, sd*len*(t0+0.1), 0, 0, fg);
     seg.scale.set(len*2.9,1.75-t0*0.75,0.45);seg.rotation.z=0}
    const tip=mesh(new THREE.ConeGeometry(0.055,0.2,9),MM.dark,sd*(len+0.05),0,0,fg);
    tip.rotation.z=sd*-Math.PI/2;tip.scale.z=0.4}
  }else{
   const w=sph(0.42,MM.feather,sd*0.4,bodyY+0.08,-0.14,g);w.scale.set(0.34,0.78,1.28);w.rotation.x=0.18;
   const wt=sph(0.28,MM.grey2,sd*0.43,bodyY-0.14,-0.44,g);wt.scale.set(0.24,0.55,1.05);wt.rotation.x=0.24;
  }}
 // neck + head
 const neckY=probe?bodyY+0.3:bodyY+0.52,neckZ=probe?0.66:0.52;
 const neck=cyl(0.16,0.24,0.62,MM.feather,0,neckY-0.18,neckZ-0.14,g,12);neck.rotation.x=probe?-0.85:-0.35;
 const headG=new THREE.Group();headG.position.set(0,neckY,neckZ);g.add(headG);TARHEADS.push({g:headG,ph:rnd()*6.28});
 if(probe)headG.rotation.x=0.85; if(duet)headG.rotation.x=-0.42;
 const head=sph(0.29,MM.feather,0,0,0,headG);head.scale.set(0.86,0.9,1.0);
 const cheek=sph(0.2,MM.pale,0,-0.1,0.14,headG);cheek.scale.set(0.85,0.75,0.9);
 // shaggy grey crest strands swept back (erect in display/duet)
 // Jambul NYATA (ref-1..4): abu-abu gelap, helai panjang menyapu ke BELAKANG kepala
 // mengikuti leher, bukan kipas putih tegak. Display/duet hanya sedikit terangkat.
 const lift=(display||duet)?0.16:0.04;
 const crestBase=sph(0.17,MM.crest,0,0.1,-0.18,headG);crestBase.scale.set(0.78,0.5,1.25);
 for(let i=0;i<13;i++){const a=(i/12-0.5)*0.7;
  limbTube(headG,[[Math.sin(a)*0.1,0.18,-0.08],[Math.sin(a)*0.26,0.28+lift,-0.5],[Math.sin(a)*0.36,0.02+lift*0.5,-0.95-Math.abs(a)*0.1]],0.05,i%2?MM.crest2:MM.crest);
  limbTube(headG,[[Math.sin(a)*0.08,0.24,-0.1],[Math.sin(a)*0.2,0.34+lift,-0.44],[Math.sin(a)*0.28,0.18+lift*0.5,-0.8]],0.022,i%2?MM.crest:MM.grey2)}
 // red eyes
 for(const sd of[-1,1]){sph(0.052,MM.redeye,sd*0.17,0.05,0.2,headG);
  sph(0.028,MM.pupil,sd*0.185,0.05,0.24,headG);
  const hi=sph(0.012,MM.white,sd*0.185-0.012,0.075,0.262,headG);hi.castShadow=false}
 // long orange bill + NASAL CORNS flaps at base
 const bill=mesh(new THREE.ConeGeometry(0.085,0.72,12),MM.orange,0,-0.08,0.55,headG);
 bill.rotation.x=Math.PI/2+0.22;bill.scale.set(0.72,1,1);
 const bill2=mesh(new THREE.ConeGeometry(0.06,0.6,10),MM.orange2,0,-0.14,0.5,headG);
 bill2.rotation.x=Math.PI/2+0.23;bill2.scale.set(0.7,1,1);
 for(const sd of[-1,1]){const corn=sph(0.06,MM.orange2,sd*0.07,0.02,0.3,headG);
  corn.scale.set(0.85,0.6,1.5);corn.rotation.x=0.35;
  const corn2=sph(0.055,MM.orange,sd*0.08,-0.03,0.36,headG);corn2.scale.set(0.8,0.55,1.3)}
 // long orange legs + toes on ground
 for(const sd of[-1,1]){
  const hipY=bodyY-0.34,footZ=sd<0?0.14:-0.1;
  limbTube(g,[[sd*0.2,hipY,0.02],[sd*0.23,(hipY+0.1)/2,footZ*0.5],[sd*0.22,0.1,footZ]],0.045,MM.orange);
  const foot=sph(0.09,MM.orange,sd*0.22,0.05,footZ+0.06,g);foot.scale.set(0.9,0.42,1.5);
  for(let tI=-1;tI<=1;tI++){const toe=cyl(0.02,0.028,0.26,MM.orange,sd*0.22+tI*0.07,0.035,footZ+0.24,g,7);
   toe.rotation.x=Math.PI/2;toe.rotation.y=tI*0.4;
   const claw=mesh(new THREE.ConeGeometry(0.022,0.11,7),MM.dark,sd*0.22+tI*0.1,0.03,footZ+0.4,g);claw.rotation.x=Math.PI/2}}
 if(duet){for(let rI=0;rI<3;rI++){const ring=mesh(new THREE.TorusGeometry(0.34+rI*0.24,0.022,8,36),MM.ring,0,neckY+0.34,neckZ+0.5+rI*0.3,g);
   ring.castShadow=false}}
 HOPPERS.push({g,x,y,ph:rnd()*6.28});
 return g}
function forestTree(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const tr=cyl(0.16,0.34,5.2,MM.bark,0,2.6,0,g,14);tr.rotation.z=(rnd()-0.5)*0.08;
 for(let i=0;i<4;i++){const a=i/4*6.28+0.5,br=cyl(0.05,0.1,2.1,MM.bark,Math.cos(a)*0.8,4.6,Math.sin(a)*0.8,g,8);
  br.rotation.z=Math.cos(a)*0.9;br.rotation.x=-Math.sin(a)*0.9}
 for(let i=0;i<7;i++){const a=i/7*6.28,lf=sph(1.05,i%2?MM.leaf:MM.leaf2,Math.cos(a)*1.2,5.5+(i%3)*0.4,Math.sin(a)*1.2,g);
  lf.scale.set(1.3,0.62,1.1)}
 const top=sph(1.6,MM.leaf,0,6.3,0,g);top.scale.set(1.45,0.72,1.3);
 return g}
function forest(parent,wet=false){
 const ground=box(26,0.4,16,MM.soil,0,-0.22,-3.5,parent);ground.castShadow=false;
 for(let i=0;i<22;i++)fern(parent,-11+rnd()*22,-2.6-rnd()*5.6,0.5+rnd()*0.55);
 for(let i=0;i<9;i++)fern(parent,(i%2?1:-1)*(5.4+rnd()*5),1.5+rnd()*1.8,0.45+rnd()*0.4);
 for(let i=0;i<12;i++){const r=sph(0.2+rnd()*0.42,i%2?MM.rock:MM.moss,-10+rnd()*20,0.1,-2-rnd()*5.5,parent);r.scale.y=0.6}
 forestTree(parent,-5.2,-11.5,1.15);forestTree(parent,5.6,-12,1.25);forestTree(parent,-11,-10.5,0.95);
 forestTree(parent,11.2,-11,1.0);forestTree(parent,0.2,-13,1.35);
 for(const [bx,bz] of [[-6.6,-3.6],[6.8,-3.8],[-9.2,-7],[9.3,-7.2]]){
  const b=sph(0.78,MM.leaf3,bx,0.55,bz,parent);b.scale.y=0.75;
  const b2=sph(0.54,MM.leaf2,bx+0.58,0.78,bz+0.2,parent);b2.scale.y=0.72}
 if(wet){
  const pond=sph(1,MM.water,3.0,0.03,-3.3,parent);pond.scale.set(3.2,0.1,1.45);pond.castShadow=false;
  for(let i=0;i<10;i++){const lp=sph(0.3,MM.leaf2,1.2+rnd()*3.8,0.09,-2.7-rnd()*1.1,parent);lp.scale.set(1.2,0.16,1);lp.castShadow=false}}
 const log=cyl(0.36,0.42,3.6,MM.bark,-5.8,0.38,-4.9,parent,16);log.rotation.z=Math.PI/2;log.rotation.y=0.25;
 for(let i=0;i<6;i++){const ms=sph(0.24,MM.moss,-7.2+i*0.55,0.72,-5.15+i*0.1,parent);ms.scale.y=0.45}
 for(const dx of[-6.7,-5.95]){box(0.72,0.72,0.72,MM.wood2,dx,0.38,-1.9,parent);box(0.76,0.1,0.76,MM.wood,dx,0.78,-1.9,parent)}
 for(const dx of[5.7,6.45]){cyl(0.3,0.3,0.85,dx<6?MM.teal:MM.orange,dx,0.45,-1.9,parent,18);cyl(0.32,0.32,0.09,MM.steel,dx,0.9,-1.9,parent,18)}
 for(let i=0;i<12;i++){const lf=sph(0.09,MM.pale,-7+rnd()*14,2.6+rnd()*3,-4.5+rnd()*4,parent);
  lf.scale.set(1.6,0.25,0.8);lf.castShadow=false;snowflakes.push({m:lf,ph:rnd()*6.28,y:lf.position.y,x:lf.position.x})}
 for(let i=0;i<9;i++){const b=sph(0.035+rnd()*0.04,MM.glow,-6+rnd()*12,0.7+rnd()*3.0,-4.2-rnd()*2.6,parent);
  b.castShadow=false;bubbles.push({m:b,y:b.position.y,ph:rnd()*6.28})}}
function dogCat(parent,x,z,s,kind){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const M=kind==='dog'?MM.dog:MM.cat;
 const b=sph(0.42,M,0,0.62,0,g);b.scale.set(0.72,0.72,1.3);
 const hd=sph(0.26,M,0,0.92,0.52,g);hd.scale.set(0.85,0.85,0.95);
 const sn=sph(0.15,M,0,0.84,0.76,g);sn.scale.set(0.75,0.65,1.1);
 sph(0.045,MM.pupil,0,0.88,0.9,g);
 for(const sd of[-1,1]){sph(0.04,MM.pupil,sd*0.11,0.98,0.72,g);
  if(kind==='dog'){const e=sph(0.14,M,sd*0.2,0.82,0.44,g);e.scale.set(0.45,1.25,0.7);e.rotation.z=sd*0.25}
  else{const e=mesh(new THREE.ConeGeometry(0.11,0.3,8),M,sd*0.15,1.2,0.48,g);e.rotation.z=-sd*0.18}
  cyl(0.07,0.08,0.55,M,sd*0.2,0.28,0.34,g,9);cyl(0.07,0.08,0.55,M,sd*0.2,0.28,-0.36,g,9)}
 limbTube(g,[[0,0.78,-0.52],[0.12,1.05,-0.85],[0.3,1.25,-1.05]],kind==='cat'?0.045:0.06,M);
 return g}
// SET A x0 dawn forest, hero kagu DISPLAY barred wings
const setA=new THREE.Group();scene.add(setA);
{forest(setA,false);
 kagu(setA,-0.45,-3.45,0.96,0.12,'display');
 kagu(setA,3.4,-4.8,0.66,-0.28,'walk');
 prey(setA,-0.4,-2.1,'worm');
 board('BARKS AT DAWN?!',-6.9,5.2,-4.2,0.18,0.95,setA,'GHOST-GREY BIRD');
 board('NOT A DOG',7.0,5.2,-4.2,-0.18,0.92,setA,'A REAL BIRD');
 board('KAGU',0,7.9,-10.8,0,1.02,setA,'RHYNOCHETOS JUBATUS')}
// SET B x+40 leaf litter probing, nasal corns, diet
const setB=new THREE.Group();setB.position.x=40;scene.add(setB);
{forest(setB,true);
 kagu(setB,-0.25,-3.1,0.92,0.3,'probe');
 kagu(setB,3.9,-5.1,0.62,-0.3,'walk');
 prey(setB,-0.9,-1.9,'worm');prey(setB,1.1,-2.3,'snail');prey(setB,4.9,-3.6,'lizard');
 board('NOSE COVERS?!',-6.9,5.3,-4.2,0.18,0.92,setB,'NASAL CORNS');
 board('PROBES LEAF LITTER',6.9,5.3,-4.2,-0.18,0.9,setB,'WORMS + SNAILS');
 board('NO OTHER BIRD',0,7.9,-10.8,0,1.0,setB,'HAS THESE FLAPS')}
// SET C x+80 dawn duet pair + chick territory
const setC=new THREE.Group();setC.position.x=80;scene.add(setC);
{forest(setC,false);
 kagu(setC,-1.35,-3.3,0.86,0.38,'duet');
 kagu(setC,1.45,-3.9,0.78,-0.36,'duet');
 kagu(setC,3.1,-2.9,0.5,-0.2,'chick');
 prey(setC,-0.2,-2.0,'snail');
 board('DAWN DUET!',-6.9,5.3,-4.2,0.18,0.92,setC,'PAIRS BARK');
 board('ONE TERRITORY',6.9,5.3,-4.2,-0.18,0.92,setC,'FAMILY GROUND');
 board('LIFELONG PAIR',0,7.9,-10.8,0,1.0,setC,'SINGLE CHICK')}
// SET D x+120 Grande Terre map + introduced threats + Endangered
const setD=new THREE.Group();setD.position.x=120;scene.add(setD);
{forest(setD,true);
 kagu(setD,-0.15,-3.7,0.9,0.05,'display');
 kagu(setD,-3.8,-5.6,0.6,-0.1,'walk');
 dogCat(setD,6.3,-6.6,0.95,'dog');dogCat(setD,7.6,-5.6,0.72,'cat');
 for(let i=0;i<7;i++){cyl(0.045,0.055,1.25,MM.wood,4.9+i*0.62,0.62,-4.55,setD,8)}
 for(const fy of[0.55,1.05]){const rail=cyl(0.035,0.035,4.1,MM.wood2,6.75,fy,-4.55,setD,8);rail.rotation.z=Math.PI/2}
 const mapTex=canvasTex(640,768,(g,w,h)=>{g.fillStyle='#2e7aa8';g.fillRect(0,0,w,h);
  g.fillStyle='#7fae56';g.beginPath();
  g.moveTo(120,150);g.quadraticCurveTo(280,110,400,230);g.quadraticCurveTo(520,350,540,500);
  g.quadraticCurveTo(545,600,470,650);g.quadraticCurveTo(400,690,330,580);
  g.quadraticCurveTo(240,440,160,320);g.quadraticCurveTo(95,225,120,150);g.fill();
  g.fillStyle='#4f8442';g.beginPath();g.ellipse(330,390,120,190,0.6,0,7);g.fill();
  g.fillStyle='#c83a2a';for(let i=0;i<12;i++){g.beginPath();g.arc(210+rnd()*250,220+rnd()*360,12,0,7);g.fill()}
  g.fillStyle='#ffffff';g.textAlign='center';g.font='50px Anton, sans-serif';g.fillText('GRANDE TERRE',w/2,712);
  g.font='40px Anton, sans-serif';g.fillText('NEW CALEDONIA',w/2,752)});
 const map=mesh(new THREE.PlaneGeometry(3.5,4.2),new THREE.MeshStandardMaterial({map:mapTex,roughness:0.85}),-3.8,4.0,-8.9,setD);map.castShadow=false;
 box(3.7,4.4,0.12,MM.wood,-3.8,3.8,-9.08,setD);
 board('ENDANGERED',-6.9,5.6,-4.2,0.15,0.92,setD,'IUCN RED LIST');
 board('DOGS + CATS',7.0,5.6,-4.2,-0.15,0.9,setD,'INTRODUCED THREAT');
 board('PROTECT THE FOREST',0,8.0,-11.0,0,0.98,setD,'RESPECT LOCAL PEOPLE')}
// panel nasal corns digenggam Maya
const panel=new THREE.Group();scene.add(panel);let panelFace=null;
{panelFace=mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshStandardMaterial({map:layerTex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,panel);
 box(1.1,1.35,0.06,MM.wood,0,0,-0.05,panel);
 for(const sx of[-0.44,0.44])cyl(0.035,0.035,0.3,MM.wood2,sx,-0.8,-0.02,panel,8)}
function holdPanel(c){panel.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.52).addScaledVector(sd,0.3);P.y=1.0;
 panel.scale.setScalar(0.42);panel.position.copy(P);panel.rotation.set(0.05,c.root.rotation.y,0.05);
 arm(c,'Left',P.clone().addScaledVector(sd,-0.29).addScaledVector(f,0.1).add(V(0,-0.3,0)),dirW(c,1,-0.4,0.3))}
// kamera digenggam Finn (var magnifier)
const magnifier=new THREE.Group();scene.add(magnifier);
{box(0.78,0.52,0.34,MM.black,0,0.05,0,magnifier);
 const lens=cyl(0.2,0.23,0.34,MM.steel,0,0.05,0.3,magnifier,20);lens.rotation.x=Math.PI/2;
 const glass=cyl(0.16,0.16,0.04,MM.glass,0,0.05,0.48,magnifier,20);glass.rotation.x=Math.PI/2;glass.castShadow=false;
 box(0.3,0.14,0.2,MM.black,0,0.38,0,magnifier);
 cyl(0.055,0.055,0.06,MM.red,0.28,0.34,0.1,magnifier,12);
 box(0.2,0.34,0.26,MM.wood2,0.44,-0.12,0,magnifier);
 cyl(0.09,0.11,0.3,MM.wood2,0,-0.42,0,magnifier,12)}
function holdMagnifier(c){magnifier.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.5).addScaledVector(sd,-0.3);P.y=1.05;
 magnifier.scale.setScalar(0.52);magnifier.position.copy(P);magnifier.rotation.set(-0.15,c.root.rotation.y,-0.1);
 arm(c,'Right',P.clone().addScaledVector(sd,0.2).addScaledVector(f,0.06).add(V(0,-0.2,0)),dirW(c,-1,-0.3,0.4))}
// tongkat ukur ranger
const stick=new THREE.Group();scene.add(stick);
{cyl(0.035,0.045,2.5,MM.alu,0,0,0,stick,10);sph(0.075,MM.red,0,1.28,0,stick);
 for(let i=0;i<5;i++)box(0.22,0.06,0.06,i===2?MM.red:MM.white,0,0.9-i*0.45,0.05,stick);
 cyl(0.05,0.06,0.3,MM.black,0,-1.28,0,stick,8)}
function holdStick(c){stick.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.4).addScaledVector(sd,0.42);P.y=1.1;
 stick.scale.setScalar(0.6);stick.position.copy(P);stick.rotation.set(0.1,c.root.rotation.y,0.14);
 arm(c,'Left',P.clone().add(V(0,0.16,0)),dirW(c,1,-0.4,0.3))}

let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg);window.__cam={p:p.toArray(),tg:tg.toArray(),fov,roll}}
const SHOTS=[];const shot=(t0,fn)=>SHOTS.push({t0,fn});
// Batas shot v2: gabung baris pendek + belah baris narator panjang di tengah kalimat,
// target tiap shot 2.0-3.5 dtk median >=2.5 (v1 median 2.28 = potongan per baris).
const BOUNDS=[0];{let t0=0;const starts=FL.slice(1).map(l=>l.start-0.08);
 while(DUR-t0>3.5){const target=t0+2.7;let best=target,bd=9;
  for(const s of starts){if(s>=t0+2.0&&s<=t0+3.5&&Math.abs(s-target)<bd){bd=Math.abs(s-target);best=s}}
  if(DUR-best<1.8)best=t0+(DUR-t0)/2;
  BOUNDS.push(+best.toFixed(3));t0=best}}
const shotAt=t=>{let i=0;BOUNDS.forEach((b,k)=>{if(t>=b)i=k});return i};
function prog(t,si){const a=BOUNDS[si],b=si+1<BOUNDS.length?BOUNDS[si+1]:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function lineProg(t,li){const a=li===0?0:L(li)-0.08,b=li<35?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
const camU=(t,li)=>{const p=prog(t,li);return 0.18*p+0.82*eio(p)};
function camCrane(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(56,50,u))}
function camHero(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function shotDur(si){const a=BOUNDS[si],b=si+1<BOUNDS.length?BOUNDS[si+1]:DUR;return Math.max(0.5,b-a)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,camU(t,li)),vl(ta,tb,camU(t,li)),lerp(52,33,s))}
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,w*0.9+0.1*camU(t,li));dofAp=0.006;look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=camU(t,li);dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;stick.visible=false;panel.visible=false;magnifier.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(maya,x1,z1,ry1);place(finn,x2,z2,ry2)}
const CARDS=[["BARKS AT DAWN?!", 285, 64, "#ffe36b"], ["BARKING LIKE A DOG?!", 285, 58, "#ffffff"], ["BECAUSE: THE KAGU", 285, 62, "#7ff2e2"], ["ONLY IN NEW CALEDONIA", 285, 56, "#ffe36b"], ["IT FLIES AWAY?", 285, 66, "#ffffff"], ["BARELY. IT WALKS!", 285, 64, "#7ff2e2"], ["ALMOST FLIGHTLESS", 285, 62, "#ffe36b"], ["STRIPED WINGS WHY?", 285, 60, "#ffffff"], ["DISPLAY FLAG!", 285, 70, "#7ff2e2"], ["BLACK-AND-WHITE BARRING", 285, 52, "#ffe36b"], ["ORANGE BEAK?!", 285, 68, "#ffffff"], ["RED EYES, ORANGE LEGS", 285, 56, "#7ff2e2"], ["FREEZE, LISTEN, STAB!", 285, 56, "#ffe36b"], ["DIRT ALL DAY?", 285, 68, "#ffffff"], ["NOSTRILS WEAR COVERS!", 285, 56, "#7ff2e2"], ["NASAL CORNS: UNIQUE", 285, 58, "#ffe36b"], ["TINY NOSE LIDS?!", 285, 64, "#ffffff"], ["PROBABLY KEEPS SOIL OUT", 285, 52, "#7ff2e2"], ["THINK, NOT PROVE", 285, 64, "#ff9a7a"], ["JUST SHOWING OFF?", 285, 62, "#ffffff"], ["PAIRS DUET AT DAWN", 285, 58, "#7ff2e2"], ["BARKING DUET CARRIES", 285, 56, "#ffe36b"], ["EVEN THE CHICK HELPS?", 285, 56, "#ffffff"], ["FAMILY TERRITORY", 285, 64, "#7ff2e2"], ["SINGLE CHICK", 285, 70, "#ffe36b"], ["NO PREDATORS?", 285, 66, "#ffffff"], ["THEN DOGS ARRIVED", 285, 62, "#ff9a7a"], ["NO LAND MAMMALS BEFORE", 285, 54, "#ffe36b"], ["INTRODUCED PREDATORS?!", 285, 54, "#ffffff"], ["DOGS, CATS, RATS", 285, 64, "#ff9a7a"], ["HABITAT LOSS TOO", 285, 62, "#ffe36b"], ["DISAPPEARING?", 285, 70, "#ffffff"], ["ENDANGERED, PROTECTED", 285, 56, "#7ff2e2"], ["RESPECT KANAK + LOCAL", 285, 56, "#ffe36b"], ["BARKING GHOST BIRD!", 285, 60, "#ffffff"], ["SUBSCRIBE + SHARE!", 300, 80, "#ffe36b"]]
const OFFS=[0, 0, 40, 0, 0, 80, 0, 80, 80, 40, 0, 40, 40, 0, 40, 40, 0, 80, 40, 80, 80, 0, 80, 80, 40, 120, 120, 0, 120, 120, 40, 120, 0, 120, 0, 0]
const TYPES=["hero", "whip", "snap", "crane", "ots", "dolly", "hero", "whip", "ots", "crane", "hero", "snap", "dolly", "whip", "hero", "crane", "whip", "snap", "crane", "hero", "ots", "crane", "whip", "hero", "ots", "whip", "hero", "crane", "ots", "hero", "crane", "whip", "dolly", "crane", "hero", "crane"]
const TYPES2=["hero","whip","snap","crane","ots","dolly","hero","ots","whip","crane","snap","hero","dolly","whip","crane","ots"];
for(let si=0;si<BOUNDS.length;si++){const li=lineAt(BOUNDS[si]+0.02),off=OFFS[li],type=si===0?"hero":TYPES2[si%TYPES2.length],vx=(si%2?0.38:-0.38);
 shot(BOUNDS[si],t=>{hideAll();const sp=SPEAKER[lineAt(t)];
  duo(off-0.95+vx,0.45,off+1.1+vx,-0.35,0.1,-0.16);if(li===15)duo(off-0.6,0.3,off+0.66,-0.05,0.08,-0.12);if(li===0)duo(off-0.72,0.15,off+1.12,-0.95,0.1,-0.16);if(li===35)duo(off-1.25,0.25,off+0.95,-0.45,0.1,-0.16);idle(maya,t);idle(finn,t);if(off===120||off===80){place(guide,off-3.4,0.25,0.45);idle(guide,t);face(guide,'calm');holdStick(guide)}else if(li===35){place(guide,off+2.55,0.15,-0.5);idle(guide,t);face(guide,'grin');wave(guide,t+0.4)}
  face(maya,sp==='maya'?'grin':'wide');face(finn,sp==='finn'?'wide':'calm');
  if(li===35){wave(maya,t);face(maya,'grin');face(finn,'grin')}else{pointAt(maya,V(off+0.4,2.2,-4.5));}
  holdPanel(maya);if(li!==35)holdMagnifier(finn);
  if(li===33||li===35){crowd.slice(1).forEach((c,i)=>{place(c,off-3.9+i*1.35,-0.9-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');if(li===35)wave(c,t+i*0.22)})}
  if(li===35)camCrane(t,si,V(off+0.3,3.2,7.2),V(off-0.1,2.5,6.2),V(off-0.2,1.5,-2.2),V(off-0.25,1.55,-2.5));
  else if(si===0)camHero(t,si,V(off-0.15,1.15,6.6),V(off-0.18,1.25,5.8),V(off-0.25,1.75,-2.6),V(off-0.28,1.82,-2.9));
  else if(type==='hero')camHero(t,si,V(off-0.1,0.95,5.4),V(off-0.12,1.08,4.7),V(off+0.1,1.95,-2),V(off+0.12,2.05,-2.3));
  else if(type==='ots')camOTS(t,si,V(off+2.1,1.6,2.9),V(off+1.85,1.55,2.25),V(off-0.5,1.5,-2.2),V(off-0.55,1.55,-2.5));
  else if(type==='snap')camSnap(t,si,V(off+1.0,2.2,5.8),V(off+0.7,2.05,4.4),V(off+0.1,1.85,-3.2),V(off+0.12,1.9,-3.5));
  else if(type==='crane'&&li===15)camCrane(t,si,V(off+0.12,2.45,5.7),V(off-0.1,1.9,4.85),V(off+0.02,1.45,-1.1),V(off-0.02,1.42,-1.35));
  else if(type==='crane')camCrane(t,si,V(off+0.45,3.5,6.6),V(off+0.05,2.35,5.1),V(off+0.1,1.55,-1.7),V(off+0.2,1.5,-2.0));
  else if(type==='whip')camWhip(t,si,V(off-2.7,1.6,4.1),V(off+2.1,1.6,3.9),V(off-1.1,1.5,-1.4),V(off+0.8,1.5,-1.4));
  else camDollyZoom(t,si,V(off+1.9,1.45,2.9),V(off+2.5,1.6,4.4),V(off,1.4,-1.6),V(off-0.1,1.45,-1.8));
  shadowR=type==='crane'?16:11;});}
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(["ghost-grey", "bird", "barks", "dawn", "wait", "barking", "like", "dog", "because", "kagu", "guards", "forest", "home", "rhynochetos", "jubatus", "lives", "only", "new", "caledonia", "mountain", "forests", "grande", "terre", "wings", "flies", "away", "right", "barely", "mostly", "walks", "floor", "almost", "flightless", "fifty-five", "centimetre", "glide", "flutter", "truly", "fly", "striped", "display", "fans", "warning", "flag", "spread", "flash", "bold", "black-and-white", "barring", "shaggy", "grey", "crest", "rises", "orange", "beak", "serious", "red", "eyes", "bill", "legs", "unmistakable", "freezes", "listens", "stabs", "leaf", "litter", "worms", "snails", "lizards", "stabbing", "dirt", "messy", "exactly", "nostrils", "wear", "covers", "nasal", "corns", "flaps", "feature", "other", "shares", "nose", "tiny", "lids", "probably", "keep", "soil", "probing", "scientists", "think", "prove", "likely", "shield", "feeding", "showing", "pairs", "duet", "claim", "territory", "loud", "carry", "dense", "announcing", "lifelong", "chick", "helps", "families", "defend", "together", "raise", "single", "older", "young", "guard", "ground", "safe", "predators", "before", "dogs", "cats", "arrived", "land", "mammals", "except", "bats", "evolved", "without", "introduced", "hunt", "kill", "adults", "rats", "threaten", "chicks", "habitat", "loss", "mining", "forestry", "fire", "pressure", "small", "scattered", "populations", "disappearing", "endangered", "protection", "respect", "kanak", "local", "communities", "guard", "control", "never", "reveal", "sensitive", "nests", "nose-covered", "ghost", "believe", "subscribe", "share"]);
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
function dialogueFrame(t){const li=lineAt(t),sp=SPEAKER[li],c=CHARMAP[sp];window.__speaker=null;if(!c||!c.root.visible||li===0||li===35)return; // hook+CTA: framing hero utuh Maya+kagu/grup, jangan zoom dialog
 c.root.updateMatrixWorld(true);const head=headC(c);const cam0=camera.position.clone(),fov=camera.fov;
 const tanF=Math.tan(fov*Math.PI/360),dNeed=0.48/(0.20*2*tanF*(WW/HH));
 const dir=cam0.clone().sub(head);const dist=dir.length();dir.normalize();dir.y=clamp(dir.y,-0.12,0.42);dir.normalize();
 camera.updateMatrixWorld(true);const hn0=head.clone().project(camera);
 // NO-GETAR (Kondo 13 Des 2026): boolean threshold reframe snapped wide<->close on alternate
 // frames. Continuous seek-safe blend instead: weight eases in over the line and scales
 // with how far the shot camera is from dialogue distance. No snap. (pola svalbard-vault)
 const excess=clamp((dist-dNeed*0.75)/(dNeed*0.35));
 const edge=clamp((Math.max(Math.abs(hn0.x),Math.abs(hn0.y))-0.3)/0.3);
 const w=eio(clamp(lineProg(t,li)/0.22))*clamp(Math.max(excess,edge));
 const need=w>0.02;
 if(need){const pos=head.clone().addScaledVector(dir,Math.min(dist,dNeed));pos.y=Math.max(pos.y,head.y-0.55);
  const upper=head.clone();upper.y-=0.52;look(vl(cam0,pos,w),vl(focus,upper,w),fov,(window.__cam&&window.__cam.roll)||0)}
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
 cardAt=li===35?null:CARDS[li];bangAt=(sp==='finn'&&finn.root.visible)?headC(finn).add(V(0.32,0.55,0)):null;
 if(talking(li,t)){if(sp==='maya'&&maya.root.visible)face(maya,'talk');if(sp==='finn'&&finn.root.visible)face(finn,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 for(const s of swimmers){s.g.position.y=s.y+Math.sin(t*0.8+s.ph)*(s.fish?0.07:0.11);s.g.rotation.z=Math.sin(t*0.6+s.ph)*0.03}
 for(const b of bubbles){b.m.position.y=b.y+((t*0.22+b.ph)%1.6)}
 if(glowLayer)glowLayer.material.emissiveIntensity=0.6+0.3*Math.sin(t*1.8);
 for(const h of TARHEADS){h.g.rotation.y=Math.sin(t*0.55+h.ph)*0.3;h.g.rotation.z=Math.sin(t*0.8+h.ph)*0.06}
 for(const lp of LEAPERS){const k=(Math.sin(t*0.9+lp.ph)+1)/2;lp.g.position.x=lp.x+(k-0.5)*2.2;lp.g.position.y=lp.y+Math.sin(k*Math.PI)*0.6;lp.g.rotation.z=(k-0.5)*-0.4}
 for(const wg of WINGS){wg.g.rotation.z=wg.sd*(0.05+0.07*Math.sin(t*1.7+wg.ph));wg.g.rotation.y=-wg.sd*0.08*Math.sin(t*1.7+wg.ph+0.6)}
 for(const hp of HOPPERS){hp.g.position.x=hp.x+Math.sin(t*0.7+hp.ph)*0.1;hp.g.position.y=hp.y+Math.abs(Math.sin(t*2.2+hp.ph))*0.035;hp.g.rotation.z=Math.sin(t*2.2+hp.ph)*0.02}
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
