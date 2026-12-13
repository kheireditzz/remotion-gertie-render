// Video 196 Q'eswachaka — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+dark shoes planted on cliff top,
// realistic held props (ichu grass bundle, thick braided cable, rope coil, deck mat,
// shears, clipboard), straw catenary bridge + dense hangers + stone anchors over
// Apurimac gorge per ref photos, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch
// always moving. No music. Quechua culture honoured, no sacred ritual mockery.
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
const SPEAKER=['master','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr','visitor','master','narr'];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#5a4632');
scene.fog=new THREE.Fog('#8a6a4a',34,120);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#8a7050',2.25);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.8);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=1.08;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const master=SR.build({...base,jacket:'#b02e24',jacket2:'#7c1e18',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['zigzag','#f2cf2c'],hat:'cap',hatCol:'#8e1b22'});
const visitor=SR.build({...base,jacket:'#0e5a6e',jacket2:'#0a4252',style:'tunic',details:['collar','buttons','belt'],beltCol:'#241a12',pattern:['pinstripe','#d8cdb2'],hat:'pith',hatCol:'#e8dcc0'});
const weaver=SR.build({...base,jacket:'#c2185b',jacket2:'#8e1040',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f6ead2'],hat:'boonie',hatCol:'#9a8f8a'});
const CROWDDEF=[['#e5483a','#b02e24',['belt']],['#f2cf2c','#c9a516',['collar']],['#6cc04a','#4a9431',['buttons']],['#9a6ad6','#6e46a6',['sash']],['#3f8de0','#2a65a8',['buttons']],['#ee7a10','#b85a08',['belt']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[master,visitor,weaver,...crowd];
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
let seed=196;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// cliff-top dry earth with stones + sparse grass flecks
const texGround=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a6a42';g.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){g.fillStyle=['rgba(120,90,55,.5)','rgba(165,130,80,.45)','rgba(95,70,45,.5)'][i%3];g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*46,8+rnd()*26,rnd()*3,0,7);g.fill()}
 for(let i=0;i<900;i++){g.fillStyle=i%3?'rgba(210,180,110,.5)':'rgba(90,110,55,.55)';g.fillRect(rnd()*w,rnd()*h,3,6)}
 for(let i=0;i<220;i++){g.fillStyle='rgba(70,58,48,.7)';g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*5,0,7);g.fill()}},7,5);
// layered dark gorge rock
const texRock=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a6650';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=34){g.fillStyle=['#86725a','#6e5c48','#918068','#5e4e3e'][(y/34)%4|0];g.fillRect(0,y,w,32);
  g.strokeStyle='rgba(30,22,16,.8)';g.lineWidth=3;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 for(let i=0;i<130;i++){g.strokeStyle=`rgba(35,26,18,${0.25+rnd()*0.4})`;g.lineWidth=2;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-0.5)*30,y+30+rnd()*70);g.stroke()}
 for(let i=0;i<500;i++){g.fillStyle='rgba(215,190,150,.28)';g.fillRect(rnd()*w,rnd()*h,4,3)}},3,2);
// woven straw deck mat
const texStraw=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#c8a45e';g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=16){g.fillStyle=x%32?'#d8b46e':'#b8924e';g.fillRect(x,0,13,h)}
 for(let y=0;y<h;y+=22){g.fillStyle='rgba(120,90,45,.55)';g.fillRect(0,y,w,5)}
 for(let i=0;i<700;i++){g.strokeStyle=`rgba(240,215,150,${0.2+rnd()*0.35})`;g.lineWidth=2;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+18+rnd()*22);g.stroke()}},3,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={ground:mat('#ffffff',0.96,0,texGround),rock:mat('#ffffff',0.95,0,texRock),rock2:mat('#6e5a46',0.95),
 straw:mat('#ffffff',0.92,0,texStraw),strawDark:mat('#a87f42',0.92),strawLight:mat('#dcbc7a',0.9),
 wood:mat('#7a5230',0.92),wood2:mat('#96602f',0.9),woodDark:mat('#4e3520',0.9),
 stone:mat('#8a7a66',0.95),stoneDark:mat('#5e5042',0.95),white:mat('#f4efe2',0.7),cream:mat('#e8dcc0',0.85),
 dark:mat('#24201e',0.85),metal:mat('#8a9298',0.38,0.8),steel:mat('#5c646c',0.45,0.75),
 grass:mat('#7a8a3a',0.95),grassDry:mat('#c2a452',0.95),bush:mat('#3e6030',0.95),bush2:mat('#557a38',0.95),
 mount:mat('#6a5a4e',0.95),mount2:mat('#7d6a58',0.95),red:mat('#a8321e',0.65),
 river:new THREE.MeshStandardMaterial({color:'#4a7a72',emissive:'#2a5a52',emissiveIntensity:0.5,roughness:0.18}),
 foam:new THREE.MeshStandardMaterial({color:'#eef4ea',emissive:'#c8d8c8',emissiveIntensity:0.55,roughness:0.4})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,16,12),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a4a6e');gr.addColorStop(0.45,'#6a86a0');gr.addColorStop(0.78,'#e8a86a');gr.addColorStop(1,'#f7d29a');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);
 const sunBall=sph(3,new THREE.MeshBasicMaterial({color:'#ffe9b8',fog:false}),-48,26,-95,scene);sunBall.castShadow=false;}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e1b14';g.textAlign='center';g.textBaseline='middle';let fs=82;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>26){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='40px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
function cylBetween(a,b,r,material,parent){const d=b.clone().sub(a),len=d.length();
 const m=mesh(new THREE.CylinderGeometry(r,r,len,8),material,0,0,0,parent);
 m.position.copy(a.clone().add(b).multiplyScalar(0.5));
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
const droplets=[];
function grassTufts(parent,cx,cz,n=46){for(let i=0;i<n;i++){const x=cx+(rnd()-0.5)*11,z=cz+(rnd()-0.5)*3.4;
 if(Math.abs(x-cx)<1.7&&z>cz-1.2)continue;
 const h=0.32+rnd()*0.4;const c=mesh(new THREE.ConeGeometry(0.09+rnd()*0.07,h,6),rnd()>0.45?M.grassDry:M.grass,x,h/2,z,parent);
 c.rotation.z=(rnd()-0.5)*0.35;c.castShadow=false}}
function rocks(parent,cx,cz,n=16){for(let i=0;i<n;i++){const x=cx+(rnd()-0.5)*12,z=cz+(rnd()-0.5)*3.6;
 if(Math.abs(x-cx)<1.6&&z>cz-1.2)continue;
 const r=0.14+rnd()*0.34;const m=mesh(new THREE.DodecahedronGeometry(r,0),rnd()>0.5?M.stone:M.stoneDark,x,r*0.45,z,parent);
 m.rotation.set(rnd()*3,rnd()*3,rnd()*3)}}
function bridge(parent,yOff=0,zOff=-4.6,tilt=0){const g=new THREE.Group();g.position.set(0,yOff,zOff);g.rotation.z=tilt;parent.add(g);
 const pts=[];for(let i=0;i<=24;i++){const u=i/24,x=-6.6+13.2*u,y=1.75-1.05*Math.sin(u*Math.PI);pts.push(V(x,y,0))}
 // deck segments (woven mat + cross sticks)
 for(let i=0;i<24;i++){const a=pts[i],b=pts[i+1],mid=a.clone().add(b).multiplyScalar(0.5);
  const seg=box(0.60,0.10,1.02,M.straw,mid.x,mid.y,0,g);seg.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);
  const stick=cyl(0.035,0.035,1.0,M.wood2,mid.x,mid.y+0.07,0,g,7);stick.rotation.x=Math.PI/2}
 // main cables under deck + handrails (tubes along catenary)
 for(const dz of[-0.42,0.42]){
  const under=pts.map(p=>V(p.x,p.y-0.16,dz));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(under),40,0.10,8),M.strawDark,0,0,0,g);
  const rail=pts.map(p=>V(p.x,p.y+0.88,dz));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),40,0.07,8),M.strawLight,0,0,0,g);
  const mid=pts.map(p=>V(p.x,p.y+0.45,dz));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mid),40,0.032,7),M.strawDark,0,0,0,g);
  // dense vertical hangers per ref
  for(let i=0;i<=24;i++){const p=pts[i];cylBetween(V(p.x,p.y-0.05,dz),V(p.x,p.y+0.88,dz),0.042,i%2?M.strawLight:M.strawDark,g)}
 }
 // stone anchor platforms both ends
 for(const sx of[-1,1]){const ax=sx*7.15;
  box(1.7,0.55,1.9,M.stoneDark,ax,1.15,0,g);box(1.45,0.5,1.65,M.stone,ax,1.62,0,g);box(1.2,0.42,1.4,M.stoneDark,ax,2.05,0,g);
  for(let i=0;i<7;i++){const r=mesh(new THREE.DodecahedronGeometry(0.17+rnd()*0.13,0),i%2?M.stone:M.stoneDark,ax+(rnd()-0.5)*1.3,0.95+rnd()*1.1,(rnd()-0.5)*1.5,g);r.rotation.set(rnd()*3,rnd()*3,0)}
  for(const dz of[-0.42,0.42]){const wrap=mesh(new THREE.TorusGeometry(0.30,0.09,8,18),M.strawDark,ax-sx*0.35,1.95,dz,g);wrap.rotation.y=Math.PI/2}
 }
 return g}
function canyon(parent,boards,variant){const g=new THREE.Group();parent.add(g);
 // foreground cliff top where characters stand
 const fl=mesh(new THREE.PlaneGeometry(28,11),M.ground,0,0,1.8,g);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // cliff face dropping to gorge
 const face1=box(28,5.2,0.6,M.rock,0,-2.6,-3.55,g);face1.castShadow=false;
 // far cliff + side walls
 const far=box(34,6.0,1.2,M.rock,0,-1.1,-10.5,g);far.castShadow=false;
 for(const sx of[-1,1]){const side=box(7,5.6,9,M.rock,sx*10.5,-1.9,-6.5,g);side.rotation.y=sx*0.28;side.castShadow=false;
  const top=box(7.5,0.5,8,M.ground,sx*10.2,1.05,-6.2,g);top.rotation.y=sx*0.28}
 // river below with foam streaks
 const river=mesh(new THREE.PlaneGeometry(30,6.5),M.river,0,-4.35,-6.8,g);river.rotation.x=-Math.PI/2;river.castShadow=false;
 for(let i=0;i<26;i++){const f=box(0.7+rnd()*1.7,0.05,0.16+rnd()*0.2,M.foam,(rnd()-0.5)*22,-4.28,-5.2-rnd()*3.4,g);f.castShadow=false;droplets.push({m:f,y0:f.position.x,ph:rnd()})}
 for(let i=0;i<14;i++){const r=mesh(new THREE.DodecahedronGeometry(0.3+rnd()*0.55,0),M.stoneDark,(rnd()-0.5)*24,-4.05,-5.4-rnd()*3,g);r.rotation.set(rnd()*3,rnd()*3,0)}
 bridge(g,0.62,-3.7,0);
 // mountains + clouds backdrop
 for(let i=0;i<7;i++){const m=mesh(new THREE.ConeGeometry(7+rnd()*5,4.5+rnd()*3,5),i%2?M.mount:M.mount2,-32+i*10.5,4.6,-30-rnd()*8,g);m.castShadow=false}
 for(let i=0;i<8;i++){const cx=-26+i*7+(rnd()-0.5)*3,cy=11+rnd()*4,cz=-36-rnd()*14;
  for(let k=0;k<4;k++){const s=sph(1.3+rnd()*1.2,new THREE.MeshBasicMaterial({color:'#efe8d8',fog:false}),cx+k*1.5-2.2,cy+(rnd()-0.5)*0.6,cz,g);s.scale.y=0.36;s.castShadow=false}}
 // bushes + tufts + rocks on cliff top (dense, neat)
 for(let i=0;i<12;i++){const x=-8.5+i*1.55+(rnd()-0.5)*0.8;if(Math.abs(x)<2.2)continue;
  const b=sph(0.34+rnd()*0.3,i%2?M.bush:M.bush2,x,0.32,-2.55+(rnd()-0.5)*0.7,g);b.scale.y=0.72}
 grassTufts(g,0,0.4,60);rocks(g,0,0.2,18);
 if(variant==='metal'){ // distant metal truss bridge (set B)
  const mg=new THREE.Group();mg.position.set(0,2.6,-12.5);g.add(mg);
  box(17,0.22,1.1,M.steel,0,0,0,mg);box(17,0.16,0.16,M.metal,0,1.15,0.5,mg);box(17,0.16,0.16,M.metal,0,1.15,-0.5,mg);
  for(let i=0;i<=10;i++){const x=-8+i*1.6;cylBetween(V(x,0,0.5),V(x,1.15,0.5),0.05,M.metal,mg);cylBetween(V(x,0,-0.5),V(x,1.15,-0.5),0.05,M.metal,mg);
   if(i<10)cylBetween(V(x,0,0.5),V(x+1.6,1.15,0.5),0.04,M.steel,mg)}
 }
 if(variant==='ropes'){ // rope-making yard: coils + bundles (set C)
  for(const [x,z] of [[-3.6,-1.4],[3.7,-1.5],[-2.7,-2.2],[2.8,-2.3]]){
   for(let k=0;k<3;k++){const t=mesh(new THREE.TorusGeometry(0.52-k*0.07,0.11,9,24),k%2?M.strawLight:M.strawDark,x,0.13+k*0.2,z,g);t.rotation.x=Math.PI/2}
   for(let k=0;k<6;k++){const s=cyl(0.025,0.04,1.5,M.strawLight,x+0.75+(rnd()-0.5)*0.3,0.7,z+(rnd()-0.5)*0.3,g,6);s.rotation.z=0.42+(rnd()-0.5)*0.2}
  }
 }
 if(variant==='old'){ // old bridge fallen in river (set D)
  bridge(g,-5.55,-6.4,0.10);
 }
 return g}
const setA=new THREE.Group();scene.add(setA);
canyon(setA,['QESWACHAKA','LAST INCA ROPE BRIDGE','28 METRES','BARELY 1 METRE WIDE'],'bridge');
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
canyon(setB,['FOUR COMMUNITIES','HUINCHIRI + CHAUPB.','METAL NEARBY','THIS CARRIES MEMORY'],'metal');
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
canyon(setC,['ICHU GRASS','TWISTED BY HAND','70 METRE ROPES','SIX GREAT CABLES'],'ropes');
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
canyon(setD,['STONE ANCHORS','ANCIENT BASES','OLD BRIDGE FALLS','GRASS RETURNS'],'old');

// held props — mitten at prop sides (real grip)
const bundle=new THREE.Group();scene.add(bundle);
{for(let i=0;i<22;i++){const a=(i/22-0.5)*0.75;const s=cyl(0.016,0.028,1.15,i%3?M.strawLight:M.grassDry,Math.sin(a)*0.30,0,Math.cos(a)*0.10-0.05,bundle,5);s.rotation.z=a;s.rotation.x=(rnd()-0.5)*0.25}
 const tie=mesh(new THREE.TorusGeometry(0.17,0.045,8,18),M.red,0,-0.32,0,bundle);tie.rotation.x=Math.PI/2}
const cableSeg=new THREE.Group();scene.add(cableSeg);
{const core=cyl(0.15,0.15,1.15,M.strawDark,0,0,0,cableSeg,14);core.rotation.z=Math.PI/2;
 for(let i=0;i<9;i++){const t=mesh(new THREE.TorusGeometry(0.155,0.026,8,18),i%2?M.strawLight:M.strawDark,-0.52+i*0.13,0,0,cableSeg);t.rotation.y=Math.PI/2;t.rotation.x=0.5}
 for(const sx of[-1,1])for(let k=0;k<7;k++){const s=cyl(0.02,0.035,0.34,M.strawLight,sx*0.72,(rnd()-0.5)*0.24,(rnd()-0.5)*0.24,cableSeg,5);s.rotation.z=sx*(Math.PI/2+(rnd()-0.5)*0.5)}}
const coil=new THREE.Group();scene.add(coil);
{for(let k=0;k<3;k++){const t=mesh(new THREE.TorusGeometry(0.36-k*0.05,0.068,9,24),k%2?M.strawLight:M.strawDark,0,-0.16+k*0.17,0,coil);t.rotation.x=Math.PI/2}
 const tail=cyl(0.045,0.045,0.8,M.strawDark,0.48,-0.28,0.15,coil,7);tail.rotation.z=1.1}
const deckMat=new THREE.Group();scene.add(deckMat);
{box(1.05,0.10,0.72,M.straw,0,0,0,deckMat);
 for(let i=0;i<6;i++){const s=cyl(0.032,0.032,0.82,M.wood2,-0.44+i*0.18,0.08,0,deckMat,7);s.rotation.x=Math.PI/2}
 for(const dz of[-0.30,0.30]){const r=cyl(0.04,0.04,1.05,M.strawDark,0,-0.09,dz,deckMat,7);r.rotation.z=Math.PI/2}}
const shears=new THREE.Group();scene.add(shears);
{for(const sd of[-1,1]){const bl=box(0.55,0.035,0.09,M.steel,0.22,sd*0.055,0,shears);bl.rotation.z=sd*0.16;
 const hd=mesh(new THREE.TorusGeometry(0.13,0.035,8,16),M.woodDark,-0.28,sd*0.13,0,shears)}
 sph(0.055,M.metal,-0.02,0,0,shears)}
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood2,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const bundle2=bundle.clone(true);scene.add(bundle2);
const coil2=coil.clone(true);scene.add(coil2);
const PROPS=[bundle,bundle2,cableSeg,coil,coil2,deckMat,shears,clipboard];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;prop.scale.setScalar(prop===cableSeg?0.72:(prop===bundle||prop===bundle2)?0.85:prop===deckMat?0.82:(prop===coil||prop===coil2)?0.85:0.9);const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===cableSeg?0.46:prop===deckMat?0.44:(prop===bundle||prop===bundle2)?0.24:(prop===coil||prop===coil2)?0.36:0.20;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=10,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(master,x1,z1,ry1);place(visitor,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['CUT IT DOWN?!','ONLY WAY ACROSS!','BECAUSE: FRESH GRASS','QESWACHAKA, PERU','HAY AND STRING?','CABLES THICK AS THIGHS','28 METRES, 1 WIDE','ABOVE THAT RIVER?','REBUILT EVERY JUNE','FOUR COMMUNITIES','BUILD METAL ONCE?','THIS CARRIES MEMORY','OVER FIVE CENTURIES','CUTTING IT DOWN?','KNOWLEDGE NEVER DIES','TWIST THE STRAW','THIN ROPES?','70 METRES LONG','TWO MASTER BUILDERS','GRASS TO CABLE?','SIX GREAT CABLES','120 THINNER ROPES','NO NAILS? NO MACHINES?','GRASS, STONE, COURAGE','ANCIENT STONE BASES','CUT IT LOOSE?','RIVER CARRIES IT','IT DECOMPOSES','FLOOR OVER AIR?','MEET IN THE MIDDLE','UNESCO, 2013','COLLAPSED IN 2021','WOVEN AGAIN','REBUILT FROM GRASS'];
const SETOFF=[0,0,0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,40,40,40,40,40,40,40,40,40,80,80,80,80,80,80,80,80,80,0];
const KINDS=['hero','whip','ecu','crane','whip','hero','ots','whip','hero','crane','whip','hero','crane','whip','hero','crane','whip','ecu','hero','whip','hero','crane','whip','ecu','crane','whip','hero','dolly','whip','hero','crane','whip','hero','payoff'];
function makeShot(li){
 const off=SETOFF[li],sp=SPEAKER[li],kind=KINDS[li];
 return t=>{hideAll();
  const heroFirst=sp!=='visitor';
  duo(off+(heroFirst?-0.28:0.68),heroFirst?0.35:-0.5,off+(heroFirst?0.68:-0.28),heroFirst?-0.6:0.35,0.3,-0.45);
  idle(master,t);idle(visitor,t);place(weaver,off-1.75,-1.2,0.4);idle(weaver,t);face(weaver,'calm');holdProp(weaver,bundle2,0,1.0,0.52);
  face(master,sp==='master'?'grin':'calm');face(visitor,sp==='visitor'?'shout':'wide');
  const props=[cableSeg,clipboard,bundle,coil,clipboard,cableSeg,coil,clipboard,cableSeg,coil,clipboard,cableSeg,coil,clipboard,cableSeg,bundle,bundle,coil,coil,cableSeg,cableSeg,coil,clipboard,cableSeg,coil,shears,shears,coil,deckMat,deckMat,coil,clipboard,cableSeg,cableSeg];
  holdProp(master,props[li],0,1.0,0.58);
  if(li%3!==2)holdProp(visitor,li%2?clipboard:coil2,0,0.95,0.52);else wave(visitor,t);
  if(kind==='crane'||kind==='payoff'){
   place(weaver,off+2.3,-0.6,-0.45);idle(weaver,t);face(weaver,'grin');holdProp(weaver,bundle2,0,1.05,0.52);
   crowd.slice(0,3).forEach((c,i)=>{place(c,off-3.5+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
  }
  if(kind==='payoff'){wave(master,t);wave(visitor,t);
   place(weaver,off+2.2,-0.35,-0.3);idle(weaver,t);face(weaver,'grin');wave(weaver,t+0.3);
   crowd.forEach((c,i)=>{place(c,off-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
  }
  const C=(x,y,z)=>V(off+x,y,z);
  if(kind==='hero')camMove(t,li,C(0.1,1.05,3.85),C(0.1,1.2,3.3),C(0.1,1.42,-2.0),C(0.12,1.46,-2.3),46);
  else if(kind==='ots')camMove(t,li,C(0.85,1.5,3.7),C(0.65,1.42,3.15),C(-0.05,1.5,-2.2),C(-0.12,1.53,-2.6),43);
  else if(kind==='ecu')camMove(t,li,C(0.95,1.85,3.6),C(0.72,1.78,2.85),C(-0.3,1.42,-2.0),C(-0.4,1.46,-2.3),42,0,34);
  else if(kind==='crane')camMove(t,li,C(0,3.15,5.5),C(0,2.05,4.35),C(0,1.6,-3.2),C(0,1.65,-3.6),50);
  else if(kind==='whip')whipCam(t,li,C(sp==='visitor'?0.55:-0.55,1.55,3.8),C(sp==='visitor'?-0.55:0.55,1.5,3.65),C(sp==='visitor'?0.12:-0.12,1.5,-2.0),C(sp==='visitor'?-0.1:0.1,1.5,-2.1),li%2?0.05:-0.05);
  else if(kind==='dolly')camMove(t,li,C(0,2.3,6.4),C(0,3.0,7.6),C(0.1,1.6,-3.2),C(0.1,1.55,-3.7),50,0.045,38);
  else camMove(t,li,C(0,2.0,5.9),C(0,3.1,7.4),C(0,1.75,-3.2),C(0,1.7,-4.0),50,0,39);
  shadowR=kind==='crane'||kind==='payoff'||kind==='dolly'?15:11;
  if(sp==='visitor')bangAt=headC(visitor).add(V(0.34,0.52,0));
  cardAt=[CARDS[li],li===0?288:292,CARDS[li].length>22?58:li===0?88:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 };
}
for(let li=0;li<34;li++)shot(li,makeShot(li));
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['cut','bridge','every','year','purpose','because','fresh','grass','stronger','peru','andes','qeswachaka','apurimac','river','gorge','hay','string','ichu','braided','cables','thick','thigh','twenty-eight','metres','one','wide','roaring','four','quechua','communities','rebuild','june','metal','memory','identity','five','centuries','knowledge','twist','straw','ropes','seventy','master','builders','cable','six','great','hundred','twenty','nails','machines','modern','tools','stone','anchors','courage','ancient','loose','carries','decomposes','floor','empty','air','opposite','middle','unesco','collapsed','again','weeks','subscribe','rebuilt']);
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
 if(talking(li,t)){if(sp==='master'&&master.root.visible)face(master,'talk');if(sp==='visitor'&&visitor.root.visible)face(visitor,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 droplets.forEach(o=>{o.m.position.x=o.y0+Math.sin(t*0.9+o.ph*6.28)*0.35});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
