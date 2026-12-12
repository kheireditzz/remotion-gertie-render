
// Video 172 Aral Sea — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Dana vs doubter Oleg). TANPA Tommy/Raka.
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

// materials — ref Muynak: lambung karat/abu porthole wheelhouse, pasir garam krem, semak saxaul hijau
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=172;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#a8895a';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#c8ab76','#a8895a','#d6bf8e','#8f744c'][i%4];g.fillRect(rnd()*w,rnd()*h,4,2)}
 for(let i=0;i<60;i++){g.strokeStyle='rgba(90,70,45,.35)';g.lineWidth=1.5;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-0.5)*90;y+=(rnd()-0.5)*90;g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<40;i++){g.fillStyle='rgba(240,235,215,.5)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*40,5+rnd()*12,rnd()*3,0,7);g.fill()}},9,9);
const texRust=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#8a4a2c';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=['#a85a30','#6e3418','#c47a3e','#54260f','#7d7a6a'][i%5];g.globalAlpha=.55;g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*26,3+rnd()*14,0,0,7);g.fill()}
 g.globalAlpha=.8;g.strokeStyle='#4a2410';for(let x=20;x<w;x+=42){g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.lineTo(x-14,h);g.stroke()}g.globalAlpha=1},2,1);
const texHull=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#7e8a8a';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=['#93a0a0','#687474','#a85a30','#c9c2ae'][i%4];g.globalAlpha=.45;g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*30,3+rnd()*12,0,0,7);g.fill()}
 g.globalAlpha=1;g.fillStyle='#8e2f1c';g.fillRect(0,h-42,w,42)},2,1);
const texWater=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1e6a7e';g.fillRect(0,0,w,h);
 for(let i=0;i<220;i++){g.strokeStyle=['rgba(160,220,230,.5)','rgba(20,80,100,.6)','rgba(240,250,250,.35)'][i%3];g.lineWidth=2;g.beginPath();const y=rnd()*h;g.moveTo(rnd()*w,y);g.quadraticCurveTo(rnd()*w,y-8,rnd()*w,y);g.stroke()}},7,7);
const texField=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4e662c';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=64){g.fillStyle='#4a6428';g.fillRect(x,0,30,h)}
 for(let i=0;i<1600;i++){g.fillStyle=['#6e8c3e','#7fa04a','#3e5622'][i%3];g.fillRect(rnd()*w,rnd()*h,5,9)}},6,6);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={sand:mat('#ffffff',1,0,texSand),salt:mat('#e8e0c8',0.95),rust:mat('#ffffff',0.9,0.25,texRust),hull:mat('#ffffff',0.75,0.35,texHull),
 water:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.28,metalness:0.05,map:texWater}),field:mat('#ffffff',1,0,texField),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#24201e',0.85),white:mat('#e8e2d4',0.75),cream:mat('#d8cdb2',0.85),
 red:mat('#a8321e',0.7,0.2),teal:mat('#12808a',0.7),metal:mat('#7a8288',0.45,0.7),glass:mat('#1a2c38',0.25,0.4),
 scrub:mat('#4e6e3a',1),scrub2:mat('#67804a',1),dry:mat('#9a8a54',1),cotton:mat('#f6f2e6',0.95),stem:mat('#4a5e2e',1),
 concrete:mat('#9a958a',0.95),brick:mat('#9a5a44',0.95),roof:mat('#5e4a3a',0.9),flag:mat('#d93a2b',0.8),rope:mat('#b89a62',1)};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,13),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2e5a86');gr.addColorStop(0.55,'#7298b4');gr.addColorStop(1,'#e8cfa2');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3.2,new THREE.MeshBasicMaterial({color:'#ffe9b0',fog:false}),-38,26,-70,scene);sunBall.castShadow=false;}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e2f1c';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const flags=[],floaters=[],dusts=[],bolls=[];
function scrub(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 for(let i=0;i<7;i++){const b=sph(0.24+rnd()*0.18,i%2?M.scrub:M.scrub2,(rnd()-0.5)*1.0,0.16+rnd()*0.14,(rnd()-0.5)*0.8,g);b.scale.y=0.45}
 for(let i=0;i<9;i++){const st=cyl(0.015,0.025,0.55,M.dry,(rnd()-0.5)*1.1,0.3,(rnd()-0.5)*0.8,g,6);st.rotation.z=(rnd()-0.5)*0.7}
 return g}
function trawler(parent,x,z,ry=0,s=1,rusty=true,floatY=0){const g=new THREE.Group();g.position.set(x,floatY,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 // hull: extruded side profile (pointed bow right, flat stern left), realistic trawler
 const sh=new THREE.Shape();sh.moveTo(-2.6,0.55);sh.lineTo(-2.6,1.55);sh.lineTo(1.7,1.55);sh.quadraticCurveTo(2.75,1.45,2.95,0.85);sh.quadraticCurveTo(2.2,0.18,1.2,0.05);sh.lineTo(-1.7,0.05);sh.quadraticCurveTo(-2.45,0.12,-2.6,0.55);
 const hull=mesh(new THREE.ExtrudeGeometry(sh,{depth:1.25,bevelEnabled:true,bevelThickness:0.16,bevelSize:0.14,bevelSegments:2}),rusty?M.rust:M.hull,0,0,-0.62,g);
 box(4.5,0.14,1.45,M.wood2,-0.25,1.62,0,g); // deck
 box(4.7,0.16,0.09,M.dark,-0.2,1.78,0.72,g);box(4.7,0.16,0.09,M.dark,-0.2,1.78,-0.72,g); // bulwark rails
 for(let i=0;i<7;i++){cyl(0.035,0.035,0.34,M.metal,-2.2+i*0.72,1.78,0.72,g,8);cyl(0.035,0.035,0.34,M.metal,-2.2+i*0.72,1.78,-0.72,g,8)}
 // portholes both sides
 for(let i=0;i<5;i++){for(const sz of[0.79,-0.79]){const p=cyl(0.11,0.11,0.05,M.dark,-1.9+i*0.85,0.95,sz,g,14);p.rotation.x=Math.PI/2;
  const rim=mesh(new THREE.TorusGeometry(0.11,0.025,8,18),M.metal,-1.9+i*0.85,0.95,sz*1.01,g)}}
 // wheelhouse with windows + roof
 box(1.35,1.05,1.15,M.cream,-1.55,2.22,0,g);box(1.55,0.13,1.32,M.roof,-1.55,2.82,0,g);
 for(let i=0;i<3;i++)box(0.3,0.42,0.05,M.glass,-1.95+i*0.42,2.42,0.6,g);
 box(0.05,0.42,0.55,M.glass,-0.86,2.42,0,g);box(0.5,0.8,0.05,M.dark,-1.55,2.05,0.6,g);
 cyl(0.14,0.17,0.85,M.dark,-2.25,2.55,-0.3,g,12);cyl(0.16,0.16,0.12,M.red,-2.25,3.0,-0.3,g,12); // funnel
 // mast + boom + rigging lines
 cyl(0.045,0.06,2.5,M.wood,0.75,2.9,0,g,10);
 const boom=cyl(0.035,0.045,2.1,M.wood,1.35,2.55,0,g,8);boom.rotation.z=1.05;
 const lineMat=new THREE.LineBasicMaterial({color:'#2c2622'});
 for(const [a,b] of [[[0.75,4.1,0],[2.75,1.7,0]],[[0.75,4.1,0],[-2.45,1.8,0]],[[0.75,4.1,0],[0.75,1.7,0.7]]]){
  const lg=new THREE.BufferGeometry().setFromPoints([V(...a),V(...b)]);g.add(new THREE.Line(lg,lineMat))}
 // winch, crates, barrels, anchor, net drum on deck
 cyl(0.3,0.3,0.7,M.metal,0.1,1.95,0,g,14).rotation.x=Math.PI/2;
 box(0.62,0.45,0.5,M.wood2,1.55,1.92,0.3,g);box(0.62,0.45,0.5,M.wood2,1.55,1.92,-0.32,g);
 cyl(0.2,0.2,0.55,M.teal,-0.55,1.97,0.42,g,12);
 const anch=mesh(new THREE.TorusGeometry(0.22,0.045,8,18),M.dark,2.55,1.15,0.55,g);
 const fl=box(0.5,0.32,0.03,M.flag,1.02,3.95,0,g);flags.push(fl);
 if(floatY>0)floaters.push({g,y0:floatY,ph:rnd()*6});
 return g}
function crate(parent,x,z,ry=0,s=1,y=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.78,0.58,0.58,M.wood2,0,0.29,0,g);box(0.84,0.09,0.64,M.wood,0,0.6,0,g);box(0.84,0.08,0.06,M.wood,0,0.3,0.31,g);return g}
function barrel(parent,x,z,col='#2a5a8e'){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 cyl(0.3,0.3,0.85,mat(col,0.6,0.3),0,0.43,0,g,16);
 for(const y of[0.68,0.2]){const r=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,y,0,g);r.rotation.x=Math.PI/2}return g}
function house(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(2.2,1.5,1.7,M.cream,0,0.75,0,g);const rf=mesh(new THREE.ConeGeometry(1.85,0.85,4),M.roof,0,1.92,0,g);rf.rotation.y=Math.PI/4;rf.scale.z=0.78;
 box(0.5,0.85,0.06,M.dark,0,0.45,0.88,g);box(0.45,0.45,0.06,M.glass,-0.65,0.95,0.88,g);box(0.45,0.45,0.06,M.glass,0.65,0.95,0.88,g);return g}
// SET A ship graveyard Muynak
const desert=new THREE.Group();scene.add(desert);
{const fl=mesh(new THREE.CircleGeometry(36,44),M.sand,0,-0.02,2,desert);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 trawler(desert,2.1,-4.9,-0.62,1.18,true,0.02);
 trawler(desert,-5.8,-5.6,0.55,0.92,false,0.02);
 trawler(desert,7.6,-7.2,0.25,0.8,true,0.02);
 trawler(desert,-8.6,-2.2,1.1,0.62,true,0.02);
 for(let i=0;i<26;i++)scrub(desert,-11+rnd()*22,-6.5+rnd()*9,0.7+rnd()*0.9);
 for(let i=0;i<18;i++){const p=cyl(0.6+rnd()*1.3,0.7+rnd()*1.3,0.035,M.salt,-10+rnd()*20,0.02,-5+rnd()*8,desert,18);p.scale.z=0.55;p.castShadow=false}
 // small remnant salt pool
 const pool=cyl(1.7,1.9,0.07,M.water,-4.1,0.04,-1.5,desert,26);pool.scale.z=0.55;
 for(let i=0;i<14;i++){const sc=mesh(new THREE.OctahedronGeometry(0.13+rnd()*0.18),M.salt,-5.4+rnd()*2.8,0.14,-2.5+rnd()*2,desert);sc.rotation.set(rnd()*3,rnd()*3,0)}
 board('SHIPS IN SAND!',-5.9,2.9,-4.4,0.3,0.9,desert,'MUYNAK');
 board('ARAL SEA',6.5,2.8,-4.9,-0.28,0.88,desert,'SHIP GRAVEYARD');
 house(desert,-8.2,-6.8,0.4,0.95);house(desert,9.3,-5.4,-0.5,0.85);
 crate(desert,-3.6,-1.2,0.4);crate(desert,4.3,-3.4,-0.3,0.9);barrel(desert,-4.4,-2.0,'#a8321e');barrel(desert,3.7,-2.7,'#12808a');
 for(let i=0;i<36;i++){const d=sph(0.05+rnd()*0.09,new THREE.MeshStandardMaterial({color:'#e8d9ae',transparent:true,opacity:0.55,roughness:1}),-9+rnd()*18,0.4+rnd()*2.4,-4+rnd()*6,desert);d.castShadow=false;dusts.push({d,x0:d.position.x,ph:rnd()*6})}
}
// SET B Muynak port 1960 x-40 (water)
const port=new THREE.Group();port.position.x=-40;scene.add(port);
{const fl=mesh(new THREE.CircleGeometry(36,44),M.water,0,-0.06,-2,port);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const shore=box(30,0.5,7,M.sand,0,0.1,4.6,port);
 trawler(port,2.4,-4.7,-0.55,1.1,false,0.32);
 trawler(port,-5.6,-5.8,0.45,0.9,true,0.3);
 trawler(port,8.2,-7.4,0.15,0.78,false,0.3);
 // dock planks + posts
 for(let i=0;i<12;i++)box(0.62,0.12,2.6,M.wood2,-4.2+i*0.68,0.62,-1.15,port);
 for(let i=0;i<7;i++){cyl(0.09,0.11,1.15,M.wood,-4.2+i*1.35,0.25,-2.25,port,9);cyl(0.09,0.11,1.15,M.wood,-4.2+i*1.35,0.25,-0.1,port,9)}
 house(port,-9.2,1.6,0.5,1.05);house(port,9.4,1.4,-0.55,1.0);house(port,-11, -1.5,0.8,0.9);house(port,11.2,-1.8,-0.8,0.9);
 // cannery
 box(4.6,2.2,2.2,M.brick,-8.8,1.35,-6.8,port);const cr=mesh(new THREE.ConeGeometry(3.4,1.1,4),M.roof,-8.8,3.0,-6.8,port);cr.rotation.y=Math.PI/4;cr.scale.z=0.5;
 cyl(0.28,0.36,2.6,M.brick,-7.1,3.2,-6.8,port,12);
 for(let i=0;i<4;i++)box(0.55,0.7,0.06,M.glass,-10.4+i*1.05,1.6,-5.68,port);
 board('1960',-6.4,3.1,-3.4,0.35,1.0,port,'4TH LARGEST LAKE');
 board('MUYNAK PORT',6.6,2.9,-3.2,-0.32,0.9,port,'FISHING FLEET');
 for(let i=0;i<8;i++)crate(port,(i<4?-5.6+i*0.95:3.4+(i-4)*0.95),-0.35,(rnd()-0.5)*0.5,0.8,0.35);
 barrel(port,4.9,0.4,'#12808a');barrel(port,5.6,0.7,'#a8321e');
 for(let i=0;i<14;i++)scrub(port,-11+rnd()*22,2.2+rnd()*2.5,0.6+rnd()*0.6);
}
// SET C cotton + canals x+40
const cotton=new THREE.Group();cotton.position.x=40;scene.add(cotton);
{const fl=mesh(new THREE.CircleGeometry(36,44),M.field,0,-0.02,0,cotton);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // canal blue diagonal + dry canal
 const canal=box(22,0.14,1.7,M.water,0,0.06,-3.6,cotton);canal.rotation.y=0.1;
 box(22,0.1,0.28,M.concrete,0,0.14,-4.55,cotton).rotation.y=0.1;box(22,0.1,0.28,M.concrete,0,0.14,-2.65,cotton).rotation.y=0.1;
 const dry=box(20,0.08,1.5,M.sand,0,0.04,3.9,cotton);dry.rotation.y=-0.08;
 // sluice gate
 box(0.35,2.0,0.35,M.concrete,-3.4,1.0,-3.6,cotton);box(0.35,2.0,0.35,M.concrete,-1.4,1.0,-3.6,cotton);
 box(2.3,0.3,0.4,M.metal,-2.4,2.05,-3.6,cotton);box(1.7,1.25,0.14,M.teal,-2.4,0.95,-3.6,cotton);
 const wheel=mesh(new THREE.TorusGeometry(0.42,0.06,9,22),M.red,-2.4,2.55,-3.35,cotton);
 for(let i=0;i<4;i++){const sp=box(0.8,0.07,0.06,M.red,-2.4,2.55,-3.35,cotton);sp.rotation.z=i*Math.PI/4}
 // cotton plants rows many
 for(let r=0;r<6;r++)for(let i=0;i<11;i++){const x=-8.5+i*1.7+(r%2)*0.5,z=-1.6+r*1.05;if(Math.abs(x)<2.2&&z>-1)continue;
  cyl(0.025,0.04,0.75,M.stem,x,0.38,z,cotton,7);
  for(let k=0;k<5;k++){const b=sph(0.13,M.cotton,x+(rnd()-0.5)*0.42,0.62+rnd()*0.34,z+(rnd()-0.5)*0.42,cotton);bolls.push({b,ph:rnd()*6,y0:b.position.y})}
  const lf=sph(0.24,M.scrub2,x,0.42,z,cotton);lf.scale.y=0.6}
 board('AMU + SYR',-6.6,2.9,-5.2,0.3,0.95,cotton,'TWO RIVERS');
 board('COTTON',6.7,2.85,-5.0,-0.3,0.95,cotton,'WHITE GOLD');
 board('RIVERS DIED',5.9,2.5,2.6,-0.7,0.85,cotton,'BY THE 1980s');
 house(cotton,-8.6,-6.4,0.45,0.9);house(cotton,9.0,-6.2,-0.45,0.9);
 crate(cotton,-5.2,1.8,0.4);barrel(cotton,5.0,1.6,'#2a5a8e');
 for(let i=0;i<12;i++)scrub(cotton,-11+rnd()*22,-6.8+rnd()*2,0.6+rnd()*0.6);
}
// SET D dam north vs south x+80
const dam=new THREE.Group();dam.position.x=80;scene.add(dam);
{const fl=mesh(new THREE.CircleGeometry(36,44),M.sand,0,-0.02,2,dam);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const north=box(15,0.16,9,M.water,-4.5,0.05,-4.5,dam);
 const south=box(13,0.1,9,M.salt,6.5,0.03,-4.5,dam);
 // dam wall across middle
 box(1.1,1.5,10.5,M.concrete,0.8,0.75,-4.5,dam);
 for(let i=0;i<8;i++)box(1.25,0.28,0.9,M.wood2,0.8,1.62,-8.8+i*1.25,dam);
 for(let i=0;i<6;i++)cyl(0.09,0.11,1.9,M.metal,0.8,0.95,-8.2+i*1.6,dam,9);
 trawler(dam,-5.2,-5.4,-0.3,0.9,false,0.34);
 trawler(dam,6.8,-5.2,0.4,0.95,true,0.1);
 board('NORTH',-6.2,3.0,-3.2,0.3,0.95,dam,'RECOVERING');
 board('SOUTH',6.6,2.9,-3.0,-0.3,0.95,dam,'STILL DRY');
 board('DAM 2005',0.8,3.4,-7.6,0,0.9,dam,'KOKARAL');
 for(let i=0;i<18;i++)scrub(dam,-11+rnd()*22,-1+rnd()*5,0.65+rnd()*0.8);
 house(dam,-8.8,1.8,0.4,0.9);house(dam,9.4,1.6,-0.45,0.9);
 crate(dam,-3.4,1.2,0.3);barrel(dam,4.2,1.0,'#a8321e');
}
// held props (genggaman benar: dua mitten di sisi prop)
const ropeCoil=new THREE.Group();scene.add(ropeCoil);
for(let i=0;i<3;i++){const t=mesh(new THREE.TorusGeometry(0.21-i*0.03,0.04,9,24),M.rope,0,i*0.1,0,ropeCoil);t.rotation.x=Math.PI/2}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const cottonBranch=new THREE.Group();scene.add(cottonBranch);
cyl(0.025,0.04,0.85,M.stem,0,0,0,cottonBranch,7);
for(let i=0;i<6;i++)sph(0.095,M.cotton,(rnd()-0.5)*0.32,0.16+rnd()*0.26,(rnd()-0.5)*0.22,cottonBranch);
function holdProp(c,prop,dx=0,dy=1.02,dz=0.48){prop.visible=true;const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,0);
 arm(c,'Left',P.clone().add(dirW(c,0.3,0,0)),dirW(c,1,-0.5,0));arm(c,'Right',P.clone().add(dirW(c,-0.3,0,0)),dirW(c,-1,-0.5,0))}
// camera + shots — mandat kamera: crane-down -> hero low push -> OTS -> ECU snap -> whip -> dolly-zoom dutch, selalu bergerak
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
let curRoll=0;function look(p,tg,fov=45,roll=0){curRoll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;ropeCoil.visible=false;clipboard.visible=false;cottonBranch.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.5,0.35,0.75,-0.9,0.32,-0.5);idle(elias,t);idle(cur,t);pointAt(elias,V(1.9,2.1,-4.4));face(elias,'grin');face(cur,'wide');
 holdProp(cur,clipboard,0,0.98,0.46);
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.9+i*1.15,-2.7-i*0.5,-0.5);idle(c,t);face(c,'wide')});
 camMove(t,0,V(0.05,1.02,4.7),V(0.05,1.22,3.9),V(0.1,1.45,-1.6),V(0.12,1.5,-1.9),46);shadowR=11;cardAt=['SHIPS IN SAND!',300,104,'#ffe36b']});
shot(1,t=>{hideAll();duo(-1.0,-1.0,0.8,-0.25,-0.5,2.35);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');pointAt(cur,V(1.9,1.9,-4.4),'Left');holdProp(elias,ropeCoil,0,0.95,0.48);
 camMove(t,1,V(2.25,1.65,3.0),V(1.75,1.55,2.35),V(0.3,1.42,-1.5),V(0.2,1.42,-1.8),42);shadowR=9;bangAt=headC(cur).add(V(0.3,0.5,0))});
shot(2,t=>{hideAll();place(elias,39.15,-0.7,0.6);idle(elias,t);face(elias,'grin');pointAt(elias,V(37.6,1.7,-3.6));
 place(cur,40.45,-1.4,-0.75);idle(cur,t);face(cur,'wide');holdProp(cur,cottonBranch,0,0.82,0.52);
 camMove(t,2,V(40.3,2.1,4.3),V(40.05,1.95,3.4),V(39.85,1.6,-2.8),V(39.85,1.65,-3.3),42,0,34);shadowR=9;cardAt=['FOR COTTON!',308,108,'#ffe36b']});
shot(3,t=>{hideAll();duo(-41.7,0.85,-38.7,0.35,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-37.8,2.2,-4.4));holdProp(elias,ropeCoil,0,0.95,0.48);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-43.6+i*1.15,0.1-i*0.35,0.35);idle(c,t);face(c,'calm')});
 camMove(t,3,V(-40,4.6,8.6),V(-40,2.6,6.2),V(-40,1.65,-3.2),V(-40,1.7,-3.7),50);shadowR=15;cardAt=['4TH LARGEST LAKE',292,84,'#7fe8d8']});
shot(4,t=>{hideAll();duo(-41.4,0.2,-38.9,-0.4,0.55,-0.8);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 const u=prog(t,4);const whip=Math.min(1,0.14*(0.35*u+0.65*eio(u))+0.86*ease((u-0.38)/0.13)); // whip 0,28dtk TANPA hold
 look(vl(V(-42.6,1.7,3.6),V(-37.9,1.65,3.3),whip),vl(V(-41,1.55,-1.8),V(-39.2,1.55,-1.9),whip),44,whip>0&&whip<1?0.05:0);shadowR=10;bangAt=headC(cur).add(V(0.32,0.55,0))});
shot(5,t=>{hideAll();duo(-41.5,0.75,-38.8,0.15,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-37.8,2.1,-4.4));holdProp(cur,clipboard,0,0.98,0.46);
 crowd.slice(0,4).forEach((c,i)=>{place(c,-43.8+i*1.35,1.15-(i%2)*0.6,0.2);idle(c,t);face(c,'grin')});
 camMove(t,5,V(-40,3.1,7.6),V(-40,2.3,5.7),V(-40,1.6,-2.8),V(-40,1.65,-3.3),50);shadowR=14;cardAt=['MUYNAK PORT',300,102,'#ffe36b']});
shot(6,t=>{hideAll();duo(38.5,-0.45,40.95,-1.15,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(37.6,1.6,-3.6));
 camMove(t,6,V(42.2,1.7,3.5),V(41.6,1.6,2.6),V(39.9,1.5,-2.4),V(39.85,1.52,-2.8),43);shadowR=10;cardAt=['AMU + SYR RIVERS',295,84,'#7fe8d8']});
shot(7,t=>{hideAll();duo(38.7,-0.55,40.75,-1.2,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');holdProp(cur,cottonBranch,0,0.82,0.52);
 camMove(t,7,V(39.7,1.1,4.6),V(39.7,1.25,3.85),V(39.75,1.55,-2.0),V(39.75,1.6,-2.3),45);shadowR=10;cardAt=['COTTON!',318,116,'#ffffff']});
shot(8,t=>{hideAll();place(elias,-2.55,-0.1,0.65);idle(elias,t);face(elias,'grin');pointAt(elias,V(-4.1,0.7,-1.5));
 place(cur,-1.15,-0.95,-0.8);idle(cur,t);face(cur,'wide');
 camMove(t,8,V(-0.6,2.0,3.9),V(-0.95,1.9,3.0),V(-2.4,1.3,-1.5),V(-2.55,1.35,-1.8),40,0,31);shadowR=8;cardAt=['EVAPORATION',300,96,'#ffe36b']});
shot(9,t=>{hideAll();duo(38.65,1.15,40.85,0.55,0.45,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,0.5,3.9));
 camMove(t,9,V(40,4.4,8.4),V(40,2.55,6.0),V(40,1.45,0.6),V(40,1.5,0.2),50);shadowR=14;cardAt=['RIVERS DIED',302,104,'#ffe36b']});
shot(10,t=>{hideAll();duo(-1.35,-0.65,0.95,-1.15,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 const u=prog(t,10);const whip=Math.min(1,0.14*(0.35*u+0.65*eio(u))+0.86*ease((u-0.38)/0.13)); // whip 0,28dtk TANPA hold
 look(vl(V(-2.7,1.75,3.7),V(2.1,1.65,3.3),whip),vl(V(-0.7,1.55,-2.0),V(0.2,1.55,-2.1),whip),44,whip>0&&whip<1?-0.05:0);shadowR=10});
shot(11,t=>{hideAll();place(elias,-2.5,-0.15,0.65);idle(elias,t);face(elias,'grin');pointAt(elias,V(-4.1,0.45,-1.5));
 place(cur,-1.1,-1.0,-0.8);idle(cur,t);face(cur,'wide');
 camMove(t,11,V(-0.5,1.9,3.8),V(-0.85,1.82,2.9),V(-2.35,1.28,-1.5),V(-2.5,1.33,-1.8),40,0,31);shadowR=8;cardAt=['SALT STAYED',302,104,'#ffffff']});
shot(12,t=>{hideAll();duo(-1.55,0.55,1.25,0.05,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-4.1,0.6,-1.5));holdProp(cur,clipboard,0,0.98,0.46);
 camMove(t,12,V(0,3.0,8.2),V(0,4.1,9.8),V(0.4,1.65,-3.2),V(0.4,1.6,-3.7),50,0,36);shadowR=15;cardAt=['ONLY 10% LEFT',296,96,'#ffe36b']});
shot(13,t=>{hideAll();duo(-1.2,-0.75,0.75,-0.4,-0.55,2.55);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camMove(t,13,V(2.05,1.6,2.75),V(1.65,1.55,2.05),V(-0.1,1.5,-1.7),V(-0.2,1.5,-1.9),41,0.028);shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['A PUDDLE?!',308,106,'#ffe36b']});
shot(14,t=>{hideAll();duo(-1.45,-0.45,1.15,-1.1,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(1.9,2.0,-4.4));holdProp(elias,ropeCoil,0,0.95,0.48);
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.8+i*1.2,-2.5-i*0.5,0.4);idle(c,t);face(c,'wide')});
 camMove(t,14,V(0.3,2.5,7.8),V(0.15,1.95,5.6),V(0,1.65,-3.0),V(0,1.68,-3.5),50);shadowR=14;cardAt=['SALT DUST STORMS',292,84,'#ffe36b']});
shot(15,t=>{hideAll();duo(78.55,0.45,80.95,-0.25,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(80.8,1.8,-4.5));
 camMove(t,15,V(80,4.5,8.6),V(80,2.6,6.1),V(80,1.6,-3.4),V(80,1.65,-3.9),50);shadowR=15;cardAt=['NORTH | SOUTH',296,94,'#7fe8d8']});
shot(16,t=>{hideAll();duo(78.7,0.55,79.95,0.0,0.55,-0.65);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 const u=prog(t,16);const whip=Math.min(1,0.14*(0.35*u+0.65*eio(u))+0.86*ease((u-0.38)/0.13)); // whip 0,28dtk TANPA hold
 look(vl(V(78.2,1.8,4.6),V(79.9,1.7,4.3),whip),vl(V(79.0,1.55,-1.6),V(79.9,1.55,-1.7),whip),44,whip>0&&whip<1?0.05:0);shadowR=10;cardAt=['RAIN FIXED IT?',300,96,'#ffffff']});
shot(17,t=>{hideAll();duo(78.55,0.85,79.85,0.25,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(74.8,1.2,-5.4));holdProp(cur,clipboard,0,0.98,0.46);
 camMove(t,17,V(79.2,1.2,5.9),V(79.2,1.35,5.1),V(79.2,1.55,-1.6),V(79.2,1.6,-1.9),45);shadowR=11;cardAt=['DAM HELPED NORTH',294,86,'#7fe8a8']});
shot(18,t=>{hideAll();duo(78.6,0.7,79.85,0.1,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(86.8,1.9,-5.2));
 camMove(t,18,V(79.2,1.75,5.6),V(79.2,1.65,4.8),V(79.3,1.55,-1.8),V(79.3,1.55,-2.1),43);shadowR=10;cardAt=['SOUTH STAYED DRY',294,86,'#ffe36b']});
shot(19,t=>{hideAll();duo(-1.15,-0.45,0.95,-0.95,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(1.9,2.0,-4.4),'Left');
 camMove(t,19,V(-2.0,1.7,3.6),V(-1.65,1.62,2.9),V(0.1,1.58,-2.0),V(0,1.58,-2.2),44);shadowR=10;cardAt=['SHIP GRAVEYARD',296,92,'#ffe36b']});
shot(20,t=>{hideAll();duo(-0.45,-0.4,0.85,-1.3,0.3,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');holdProp(elias,ropeCoil,0,0.97,0.48);
 camMove(t,20,V(0.2,1.05,3.45),V(0.05,1.2,2.8),V(0.05,1.66,-1.8),V(0.08,1.72,-2.05),45);shadowR=11;cardAt=['DRAINED FOR COTTON',290,80,'#ffe36b']});
shot(21,t=>{hideAll();duo(-0.85,0.55,0.95,0.05,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,-3.7+i*1.25,-0.75-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camMove(t,21,V(0,2.3,6.9),V(0,3.7,9.2),V(0,1.8,-3.0),V(0,1.72,-3.8),50,0,37);shadowR=15;cardAt=['SHIPS IN SAND!',298,100,'#ffe36b']});
// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['ships','stranded','desert','sand','dumped','because','diverted','rivers','cotton','sixty','aral','fourth-largest','lake','vanish','muynak','port','trawlers','amu','syr','darya','evaporation','eighties','died','shoreline','salt','salty','seven','ten','percent','puddle','fish','collapsed','dust','storms','eighty-nine','split','northern','southern','rain','dam','north','recover','five','south','dry','eastern','graveyard','drained','subscribe','big','sea','water']);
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

// ===== MANDAT 13Des 02:38 (Kondo): pembicara BESAR medium-closeup wajah/lip-sync utuh +
// kamera bergerak terus tanpa diam sedikit pun; whip/snap TANPA hold. Lapisan akhir kamera:
// dialog -> reframe ke pembicara (push-in/orbit/whip-orbit/snap-zoom, wajah ke kamera);
// narator -> gerakan desain shot (crane/ECU/dolly) + drift kontinu anti-plateau.
const CHARMAP={elias:elias,cur:cur},WHIPLI=[4, 10, 16],SNAPLI=[2, 8, 11];
function applyMandate(t,li){
 const u=prog(t,li),eu=0.35*u+0.65*eio(u),sp=SPEAKER[li];
 if(sp!=='narr'&&CHARMAP[sp]&&CHARMAP[sp].root.visible){
  const c=CHARMAP[sp];c.root.updateMatrixWorld(true);
  const p=c.root.position.clone(),head=headC(c);
  const dir=camera.position.clone().sub(p);dir.y=0;
  if(dir.lengthSq()<0.01)dir.set(0,0,1);dir.normalize();
  let az=Math.atan2(dir.x,dir.z);const side=(li%2?1:-1);
  az+=side*0.10*(eu-0.5);
  let roll=0.012*Math.sin(u*Math.PI*2+li);
  const el=t-(li===0?0:L(li)-0.08);
  if(WHIPLI.includes(li)){const dur=(li<21?L(li+1)-0.08:DUR)-(li===0?0:L(li)-0.08);
   const w=ease((el-dur*0.38)/0.28);az+=side*0.85*(w-0.5);roll+=0.05*Math.sin(w*Math.PI);}
  let D=lerp(4.15,3.75,eu),fov=lerp(44,41.5,eu);
  if(SNAPLI.includes(li)){const s=ease(el/0.25);fov=lerp(52,39,s)-2.5*eu;D=lerp(4.35,3.85,eu);}
  const ty=p.y+(head.y-p.y)*0.62;
  const target=V(p.x,ty,p.z);
  const camY=lerp(p.y+1.15,p.y+1.32,eu);
  const pos=V(p.x+Math.sin(az)*D,camY,p.z+Math.cos(az)*D);
  c.root.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);c.root.updateMatrixWorld(true);
  look(pos,target,fov,roll);
 }else{
  const right=V(1,0,0).applyQuaternion(camera.quaternion);right.y=0;
  if(right.lengthSq()<0.01)right.set(1,0,0);right.normalize();
  const drift=right.multiplyScalar(0.14*(eu-0.5));drift.y=0.05*(eu-0.5);
  const pos=camera.position.clone().add(drift);
  const tg=focus.clone().add(drift.clone().multiplyScalar(0.55));
  look(pos,tg,Math.max(28,camera.fov-1.2*eu),curRoll+0.008*Math.sin(u*Math.PI*2+li));
 }
}
window.__audit=t=>{let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;
 SHOTS[i].fn(t);applyMandate(t,i);
 camera.updateMatrixWorld(true);const li=i,sp=SPEAKER[li];let spk=null;
 if(sp!=='narr'&&CHARMAP[sp]&&CHARMAP[sp].root.visible){const c=CHARMAP[sp];c.root.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(c.root),pts=[];
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){
   const v=V(x,y,z).project(camera);pts.push([(v.x+1)/2,(1-v.y)/2]);}
  const head=headC(c),hr=0.3*c.root.scale.x;
  const right=V(1,0,0).applyQuaternion(camera.quaternion);
  const hp=[head.clone().addScaledVector(right,-hr),head.clone().addScaledVector(right,hr),
   head.clone().add(V(0,hr,0)),head.clone().add(V(0,-hr,0))].map(v=>{const q=v.project(camera);return[(q.x+1)/2,(1-q.y)/2];});
  spk={body_h:Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1])),
   body_y:[Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[1]))],
   face_w:Math.abs(hp[1][0]-hp[0][0]),
   face_x:[Math.min(hp[0][0],hp[1][0]),Math.max(hp[0][0],hp[1][0])],
   face_y:[Math.min(hp[2][1],hp[3][1]),Math.max(hp[2][1],hp[3][1])],
   head_y:head.y,box_h:box.max.y-box.min.y,head_pos:head.toArray(),root_pos:c.root.position.toArray(),root_ry:c.root.rotation.y,head_dir:c.head.getWorldDirection(new THREE.Vector3()).toArray()};}
 return{t,li,sp,pos:camera.position.toArray(),target:focus.toArray(),fov:camera.fov,roll:curRoll,spk};};

function render(t){
 let i=0;for(let k=0;k<SHOTS.length;k++)if(t>=SHOTS[k].t0)i=k;SHOTS[i].fn(t);applyMandate(t,i);
 const li=lineAt(t),sp=SPEAKER[li];
 if(talking(li,t)){if(sp==='elias'&&elias.root.visible)face(elias,'talk');if(sp==='cur'&&cur.root.visible)face(cur,'talk')}
 ALL.forEach(c=>{if(c.root.visible)SR.updateLimbs(c)});
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.32});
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
