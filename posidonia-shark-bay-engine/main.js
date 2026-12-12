
// Video 175 Posidonia Shark Bay — GAYA BARU claude-3d-animated-shorts: rigged 3D white deadpan heads,
// pear bodies, noodle limbs, mitten hands, lit 3D sets, cinematic darker warm grade,
// Anton word-by-word burned captions, story-first (hero Jane vs doubter Leo). TANPA Tommy/Raka.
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
const scene=new THREE.Scene();scene.background=new THREE.Color('#2e5a6e');
scene.fog=new THREE.Fog('#7fa8b4',30,110);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#cfe2f5','#8a7350',1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.74;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.5;U.uTeal.value=0.05;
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
const elias=SR.build({...base,jacket:'#128a7a',jacket2:'#0b5e52',style:'tunic',details:['buttons','belt'],btn:'#5a3a10',beltCol:'#3a2416',pattern:['stripes','#e8f2d8'],hat:'cap',hatCol:'#f2cf2c'});
const cur=SR.build({...base,jacket:'#e07a1e',jacket2:'#b85a08',style:'tunic',details:['tie','vestBtn','hanky','belt'],tieCol:'#8e1b22',beltCol:'#3a2416',pattern:['vest','#7a3c08'],hat:'beret',hatCol:'#5e2e08'});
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
// materials — Posidonia ref: daun pita hijau terang 11-20mm, pasir putih, rimpang coklat, buah hijau lonjong
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
let seed=175;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c9b088';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=['#b89a6e','#dcc49c','#a8895e','#e8d8b4'][i%4];g.fillRect(rnd()*w,rnd()*h,4,3)}
 for(let i=0;i<40;i++){g.strokeStyle='rgba(120,92,58,.35)';g.lineWidth=2;g.beginPath();g.arc(rnd()*w,rnd()*h,18+rnd()*40,0,3);g.stroke()}},8,8);
const texSea=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1e7a86';g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){g.strokeStyle=['rgba(140,220,214,.5)','rgba(20,90,104,.55)','rgba(220,245,235,.4)'][i%3];g.lineWidth=2+rnd()*3;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+40,y-8,x+90+rnd()*70,y);g.stroke()}
 for(let i=0;i<60;i++){g.fillStyle='rgba(24,92,52,.4)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,16+rnd()*38,7+rnd()*14,rnd()*3,0,7);g.fill()}},6,3);
const texRed=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8a4a30';g.fillRect(0,0,w,h);
 for(let i=0;i<220;i++){g.fillStyle=['#9a5a38','#743c26','#a86a42','#5e3020'][i%4];g.beginPath();g.ellipse(rnd()*w,rnd()*h,18+rnd()*46,10+rnd()*22,rnd()*3,0,7);g.fill()}},5,2);
const texMap=canvasTex(1024,640,(g,w,h)=>{g.fillStyle='#e8dcc0';g.fillRect(0,0,w,h);
 g.fillStyle='#7fc4c8';g.beginPath();g.ellipse(330,330,215,270,0.15,0,7);g.fill();
 g.beginPath();g.ellipse(700,320,190,255,-0.1,0,7);g.fill();
 g.fillStyle='#d9b078';g.beginPath();g.moveTo(500,40);g.lineTo(590,60);g.lineTo(565,600);g.lineTo(475,600);g.closePath();g.fill();
 g.fillStyle='#c99858';for(let i=0;i<50;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,14+rnd()*30,6+rnd()*12,0,0,7);g.fill()}
 g.fillStyle='rgba(28,122,62,.85)';
 const patches=[[250,180],[320,300],[260,450],[410,520],[610,500],[700,390],[760,250],[660,140],[430,210],[540,600]];
 patches.forEach(([x,y],i)=>{g.beginPath();g.ellipse(x,y,52,30,rnd(),0,7);g.fill();
  g.fillStyle=i===9?'#8a8a8a':'#d93a2b';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText(String(i+1),x,y+7);g.fillStyle='rgba(28,122,62,.85)'});
 g.strokeStyle='#d93a2b';g.lineWidth=9;g.setLineDash([22,14]);g.beginPath();g.moveTo(250,180);g.quadraticCurveTo(520,430,760,250);g.stroke();g.setLineDash([]);
 g.fillStyle='#3a2e26';g.font='54px Anton, sans-serif';g.textAlign='center';g.fillText('SHARK BAY · GATHAAGUDU',w/2,58);
 g.font='40px Anton, sans-serif';g.fillStyle='#b02a12';g.fillText('180 km — ONE CLONE',w/2,h-28);});
texMap.wrapS=texMap.wrapT=THREE.ClampToEdgeWrapping;
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={sand:mat('#c8b498',1,0,texSand),sea:mat('#ffffff',0.32,0,texSea),red:mat('#ffffff',1,0,texRed),
 leaf:mat('#2e9a44',0.62),leaf2:mat('#1e7a34',0.65),leaf3:mat('#57b84e',0.6),leafOld:mat('#8a6a30',0.85),
 rhiz:mat('#6e4a26',0.95),root:mat('#a8895e',1),fruit:mat('#7ac74e',0.5),
 wood:mat('#7a4c28',0.9),wood2:mat('#96602f',0.9),dark:mat('#2c2622',0.9),white:mat('#e8e2d4',0.7),
 tent:mat('#128a7a',0.85),tent2:mat('#e8dcc0',0.95),metal:mat('#7a8288',0.45,0.7),
 glass:new THREE.MeshStandardMaterial({color:'#cfe8f2',transparent:true,opacity:0.35,roughness:0.12}),
 hull:mat('#e8e2d4',0.55),hullStripe:mat('#128a7a',0.55),flag:mat('#d93a2b',0.8),stone:mat('#c9b088',0.95)};
M.leaf.side=M.leaf2.side=M.leaf3.side=M.leafOld.side=THREE.DoubleSide;
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=16)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,20,15),material,x,y,z,parent);
{const skyTex=canvasTex(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1e4a66');gr.addColorStop(0.55,'#4a8296');gr.addColorStop(1,'#c89868');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false}));sky.position.y=10;scene.add(sky);}
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#0b5e52';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#0b5e52';g.textAlign='center';g.textBaseline='middle';let fs=88;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>28){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='42px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.wood,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.wood,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.wood,0.8*scale,-1.15*scale,-0.05,g);return g}
const flags=[],swayGroups=[],fishes=[];
// daun pita Posidonia: blade plane melengkung, berkelompok, hijau terang + tua coklat (ref4/5)
const bladeGeo=(()=>{const g=new THREE.PlaneGeometry(0.09,1.15,1,6);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),u=(y+0.575)/1.15;p.setX(i,p.getX(i)*(1-u*0.45));p.setZ(i,Math.sin(u*2.2)*0.16*u)}g.computeVertexNormals();return g})();
function meadow(parent,cx,cz,W,D,n=260,hScale=1,brown=0){
 const g=new THREE.Group();g.position.set(cx,0,cz);parent.add(g);swayGroups.push(g);
 const mats=[M.leaf,M.leaf2,M.leaf3];
 const counts=[0,0,0,0];const items=[];
 for(let i=0;i<n;i++){const cl=Math.floor(rnd()*Math.max(6,n/14));
  const bx=(rnd()-0.5)*W,bz=(rnd()-0.5)*D;
  const mi=rnd()<brown?3:Math.floor(rnd()*3);counts[mi]++;
  items.push({x:bx,z:bz,mi,s:(0.65+rnd()*0.75)*hScale,ry:rnd()*6.28,tilt:(rnd()-0.5)*0.5})}
 [M.leaf,M.leaf2,M.leaf3,M.leafOld].forEach((mm,mi)=>{
  if(!counts[mi])return;const im=new THREE.InstancedMesh(bladeGeo,mm,counts[mi]);
  const d=new THREE.Object3D();let k=0;
  items.filter(it=>it.mi===mi).forEach(it=>{d.position.set(it.x,0.52*it.s,it.z);d.rotation.set(it.tilt,it.ry,it.tilt*0.6);d.scale.setScalar(it.s);d.updateMatrix();im.setMatrixAt(k++,d.matrix)});
  im.castShadow=true;im.receiveShadow=true;g.add(im)});
 return g}
function rhizomeRun(parent,x,y,z,len=7,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 const tube=cyl(0.09,0.09,len,M.rhiz,0,0,0,g,10);tube.rotation.z=Math.PI/2;
 for(let i=0;i<Math.floor(len*3);i++){const rx=-len/2+0.3+i*0.33;
  const ring=mesh(new THREE.TorusGeometry(0.095,0.022,6,12),M.root,rx,0,0,g);ring.rotation.y=Math.PI/2;
  for(let j=0;j<3;j++){const r=cyl(0.012,0.02,0.42,M.root,rx+(rnd()-0.5)*0.14,-0.2,(rnd()-0.5)*0.16,g,5);r.rotation.z=(rnd()-0.5)*0.7;r.rotation.x=(rnd()-0.5)*0.7}
  if(i%4===1){const sh=cyl(0.05,0.07,0.5,M.leaf2,rx,0.28,0,g,8)}}
 return g}
function mapTable(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(3.4,0.13,2.15,M.wood2,0,0.94,0,g);for(const sx of[-1.5,1.5])for(const sz of[-0.9,0.9])box(0.14,0.94,0.14,M.wood,sx,0.47,sz,g);
 const mp=mesh(new THREE.PlaneGeometry(3.25,2.0),new THREE.MeshStandardMaterial({map:texMap,roughness:0.75}),0,1.015,0,g);mp.rotation.x=-Math.PI/2;mp.castShadow=false;
 for(let i=0;i<9;i++){const px=-1.25+i*0.31,pz=-0.62+((i*37)%10)/10*1.15;
  cyl(0.018,0.018,0.22,M.metal,px,1.12,pz,g,6);sph(0.055,mat('#d93a2b',0.4),px,1.26,pz,g)}
 const rope=cyl(0.022,0.022,3.1,mat('#d93a2b',0.7),0,1.06,0.28,g,8);rope.rotation.z=Math.PI/2;rope.rotation.y=0.18;
 return g}
function sampleJar(parent,x,y,z,s=1,fill='#2e9a44'){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 const b=cyl(0.15,0.16,0.5,M.glass,0,0.25,0,g,16);b.castShadow=false;
 cyl(0.125,0.135,0.38,mat(fill,0.55),0,0.21,0,g,12);
 for(let i=0;i<5;i++){const bl=mesh(bladeGeo,i%2?M.leaf:M.leaf3,(rnd()-0.5)*0.12,0.42,(rnd()-0.5)*0.12,g);bl.scale.setScalar(0.42);bl.rotation.y=rnd()*6.28}
 cyl(0.16,0.16,0.07,mat('#d93a2b',0.55),0,0.54,0,g,16);return g}
function microscope(parent,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 box(0.46,0.07,0.32,M.dark,0,0.04,0,g);box(0.4,0.05,0.34,M.metal,0,0.25,0,g);
 box(0.2,0.015,0.09,M.glass,0,0.285,0,g);sph(0.028,new THREE.MeshStandardMaterial({color:'#7fe8a8',emissive:'#1e7a4a',emissiveIntensity:1.4}),0,0.3,0,g);
 const armM=mesh(new THREE.TorusGeometry(0.3,0.045,8,18,Math.PI*0.85),M.dark,0.17,0.43,0,g);armM.rotation.z=-0.5;
 cyl(0.05,0.06,0.34,M.metal,0,0.13,0,g,10);cyl(0.11,0.11,0.06,M.metal,0,0.45,0,g,14);
 for(let i=0;i<3;i++){const a=i/3*6.28;cyl(0.028,0.038,0.14,M.metal,Math.cos(a)*0.07,0.37,Math.sin(a)*0.07,g,8)}
 const tube=cyl(0.065,0.085,0.6,M.dark,-0.1,0.73,0,g,12);tube.rotation.z=0.48;
 cyl(0.05,0.05,0.18,M.metal,-0.26,0.99,0,g,10).rotation.z=0.48;
 for(const sd of[-1,1]){const kb=cyl(0.06,0.06,0.04,M.dark,0.19,0.31,sd*0.1,g,12);kb.rotation.x=Math.PI/2}
 return g}
function boat(parent,x,z,ry=0){const g=new THREE.Group();g.position.set(x,0.12,z);g.rotation.y=ry;parent.add(g);
 const hull=box(3.6,0.72,1.35,M.hull,0,0.36,0,g);hull.scale.set(1,1,1);
 const bow=mesh(new THREE.ConeGeometry(0.68,1.15,4),M.hull,2.32,0.36,0,g);bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.set(1,1,0.55);
 box(3.65,0.16,1.4,M.hullStripe,0,0.68,0,g);box(3.2,0.08,1.05,M.wood2,0,0.78,0,g);
 box(0.5,0.42,0.9,M.white,-0.7,1.0,0,g);box(0.54,0.1,0.94,M.hullStripe,-0.7,1.26,0,g);
 cyl(0.035,0.045,2.0,M.metal,0.75,1.75,0,g,8);
 const f=box(0.52,0.3,0.03,M.flag,1.03,2.55,0,g);flags.push(f);
 box(0.34,0.62,0.44,M.dark,-1.98,0.62,0,g);box(0.1,0.55,0.12,M.metal,-1.98,0.12,0,g);
 cyl(0.16,0.16,0.06,M.dark,-1.98,-0.12,0,g,12).rotation.x=Math.PI/2;
 sampleJar(g,0.15,0.82,0.32,0.85);sampleJar(g,0.55,0.82,-0.3,0.85,'#57b84e');
 return g}
function tent(parent,x,z,ry=0,material=null,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const t=mesh(new THREE.ConeGeometry(1.35,1.6,4),material||M.tent,0,0.8,0,g);t.rotation.y=Math.PI/4;t.scale.z=0.82;
 box(0.55,0.82,0.06,M.dark,0,0.42,0.94,g);cyl(0.03,0.03,0.7,M.wood,0,1.85,0,g,8);
 const f=box(0.46,0.27,0.03,M.flag,0.25,2.05,0,g);flags.push(f);return g}
function crate(parent,x,z,ry=0,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 box(0.78,0.58,0.58,M.wood2,0,0.29,0,g);box(0.84,0.09,0.64,M.wood,0,0.6,0,g);box(0.84,0.08,0.06,M.wood,0,0.3,0.31,g);return g}
function barrel(parent,x,z,col='#128a7a'){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
 cyl(0.3,0.3,0.85,mat(col,0.6,0.3),0,0.43,0,g,16);
 for(const y of[0.68,0.2]){const r=mesh(new THREE.TorusGeometry(0.31,0.03,8,20),M.metal,0,y,0,g);r.rotation.x=Math.PI/2}return g}
function hill(parent,x,z,s=1,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
 const m=mesh(new THREE.ConeGeometry(6.5,4.6,9),M.red,0,2.3,0,g);m.scale.z=0.55;
 for(let i=0;i<12;i++){const r=mesh(new THREE.DodecahedronGeometry(0.35+rnd()*0.6),M.red,-4.5+rnd()*9,0.3,1.5+rnd()*1.3,g);r.scale.y=0.6}
 for(let i=0;i<16;i++){const tuft=mesh(new THREE.ConeGeometry(0.22,0.55,7),mat('#7a8a3a',1),-5+rnd()*10,0.28,1.2+rnd()*2.2,g)}
 return g}
function pyramid(parent,x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const p=mesh(new THREE.ConeGeometry(1.7,1.55,4),M.stone,0,0.78,0,g);p.rotation.y=Math.PI/4;
 for(let i=0;i<5;i++)box(2.15-i*0.36,0.1,2.15-i*0.36,M.wood2,0,0.06+i*0.29,0,g);
 return g}
// SET A stasiun pantai Shark Bay
const shore=new THREE.Group();scene.add(shore);
{const fl=mesh(new THREE.CircleGeometry(34,44),M.sand,0,-0.02,3,shore);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const sea=mesh(new THREE.PlaneGeometry(52,17),M.sea,0,0.06,-11.5,shore);sea.rotation.x=-Math.PI/2;sea.castShadow=false;
 const foam=box(52,0.05,0.5,M.white,0,0.07,-3.15,shore);foam.castShadow=false;
 hill(shore,-15,-9,1.25,0.4);hill(shore,15.5,-9.5,1.4,-0.35);hill(shore,-20,-3,0.9,0.7);hill(shore,20.5,-2,0.95,-0.7);
 mapTable(shore,0,-3.3,0,0.82);
 boat(shore,6.1,-3.6,-0.35);
 tent(shore,-6.2,-1.8,0.55);tent(shore,-7.8,-3.6,0.9,M.tent2,0.9);
 crate(shore,-4.4,-0.7,0.4);crate(shore,-3.7,-1.2,-0.3,0.85);crate(shore,4.6,-0.8,0.2);
 barrel(shore,5.3,-1.6,'#d93a2b');barrel(shore,-5.5,-0.3,'#128a7a');
 board('ONE PLANT!',-6.4,2.95,-4.9,0.2,0.92,shore,'180 KM LONG');
 board('SHARK BAY',6.7,2.9,-5.2,-0.2,0.88,shore,'GATHAAGUDU');
 board('9 OF 10 SAME',-7.0,2.25,-0.7,0.85,0.88,shore,'DNA MATCH');
 board('4,500 YEARS',7.1,2.25,-0.6,-0.85,0.88,shore,'ABOUT');
 meadow(shore,-4.6,1.9,5.5,2.2,220,0.8);meadow(shore,4.8,2.0,5.5,2.2,220,0.8);
 meadow(shore,0,-4.6,13,2.6,340,0.95);
 for(let i=0;i<26;i++){let rx=-10+rnd()*20,rz=-2.8+rnd()*6;if(Math.abs(rx)<2.8&&rz>-1.8)rz=2.6+rnd();
  const r=mesh(new THREE.DodecahedronGeometry(0.13+rnd()*0.36),M.red,rx,0.13,rz,shore);r.scale.y=0.6;r.rotation.y=rnd()*3}
 for(let i=0;i<7;i++){const fx=-7.4+i*0.0;const px=i<4?-7.6+i*0.85:5.4+(i-4)*0.85;
  cyl(0.04,0.04,1.0,M.wood,px,0.5,2.5,shore,7);
  const f=box(0.3,0.19,0.025,i%2?M.flag:mat('#f2cf2c',0.8),px+0.16,0.92,2.5,shore);flags.push(f)}}
// ikat lamun DIPEGANG dua mitten Jane — pangkal ikat kontak mitten, daun pita ke atas
const heldBundle=new THREE.Group();heldBundle.visible=false;scene.add(heldBundle);
{const wrap=cyl(0.085,0.105,0.3,M.rhiz,0,0.15,0,heldBundle,10);
 const band=mesh(new THREE.TorusGeometry(0.1,0.025,6,14),mat('#d93a2b',0.6),0,0.24,0,heldBundle);band.rotation.x=Math.PI/2;
 for(let i=0;i<15;i++){const bl=mesh(bladeGeo,[M.leaf,M.leaf2,M.leaf3][i%3],(rnd()-0.5)*0.13,0.78,(rnd()-0.5)*0.13,heldBundle);
  bl.scale.set(1.15,1.05+rnd()*0.35,1.15);bl.rotation.y=rnd()*6.28;bl.rotation.z=(rnd()-0.5)*0.45}
 for(let i=0;i<6;i++){const r=cyl(0.012,0.02,0.34,M.root,(rnd()-0.5)*0.12,-0.14,(rnd()-0.5)*0.12,heldBundle,5);r.rotation.z=(rnd()-0.5)*0.6}
 const fr=sph(0.09,M.fruit,0.16,0.52,0.05,heldBundle);fr.scale.set(0.75,1.5,0.6);fr.rotation.z=0.5;}
function holdBundle(c){heldBundle.visible=true;const f=dirW(c,0,0,1),sd=dirW(c,1,0,0);
 const P=c.root.position.clone().addScaledVector(f,0.46).addScaledVector(sd,0.22);P.y=0.34;heldBundle.scale.setScalar(0.62);
 heldBundle.position.copy(P);heldBundle.rotation.y=c.root.rotation.y;
 arm(c,'Left',P.clone().addScaledVector(sd,0.13).add(V(0,0.2,0)),dirW(c,1,-0.4,0.3));
 arm(c,'Right',P.clone().addScaledVector(sd,-0.13).add(V(0,0.2,0)),dirW(c,-1,-0.4,0.3));}
// SET B bawah air + cutaway rimpang x+40
const under=new THREE.Group();under.position.x=40;scene.add(under);
{const pl=new THREE.PointLight('#d8f2e2',34,38,1.35);pl.position.set(40,4.5,1.5);scene.add(pl)}
{const fl=mesh(new THREE.CircleGeometry(32,40),M.sand,0,-0.05,0,under);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const back=box(24,8,0.6,mat('#3a8a96',0.9),0,4,-8.2,under);back.castShadow=false;
 meadow(under,0,-4.4,17,4.6,650,1.25);meadow(under,-5.5,1.6,6,2.4,240,0.95);meadow(under,5.8,1.7,6,2.4,240,0.95);
 meadow(under,6.8,-1.2,4.5,3,180,1.05,0.55);
 // dinding cutaway pasir depan: rimpang horizontal terlihat menyambung antar rumpun
 box(15,0.95,0.5,mat('#b89a6e',1),0,0.42,-2.55,under);
 rhizomeRun(under,0,0.62,-2.22,13.5,0);rhizomeRun(under,-3.4,0.3,-2.2,6,0.06);rhizomeRun(under,3.8,0.32,-2.2,6.4,-0.05);
 board('RHIZOMES',-5.2,2.9,-4.6,0.18,0.95,under,'UNDERGROUND');
 board('ONE CLONE',5.4,2.9,-4.6,-0.18,0.95,under,'180 KM');
 board('40 CHROMOSOMES',0,3.35,-5.4,0,0.9,under,'DOUBLE');
 for(let i=0;i<22;i++){const r=mesh(new THREE.DodecahedronGeometry(0.13+rnd()*0.34),M.red,-9+rnd()*18,0.13,-1.8+rnd()*5,under);r.scale.y=0.6}
 for(let i=0;i<9;i++){const fg=new THREE.Group();fg.position.set(-7+i*1.7,2.1+((i*29)%10)/10*1.3,-5.6-((i*17)%10)/10);under.add(fg);
  const body=sph(0.17,mat(i%2?'#f2cf2c':'#57b8d8',0.5),0,0,0,fg);body.scale.set(1.7,0.75,0.45);
  const tail=mesh(new THREE.ConeGeometry(0.13,0.3,4),mat(i%2?'#e0a60f':'#2a8ab0',0.5),-0.36,0,0,fg);tail.rotation.z=Math.PI/2;tail.scale.z=0.3;
  fishes.push({g:fg,x0:fg.position.x,ph:i*0.8})}
 tent(under,-8.2,-0.6,0.6,M.tent,0.85);crate(under,8.1,-1.2,-0.4);barrel(under,7.3,-2.0,'#d93a2b');}
// SET C lab tenda x-40
const camp=new THREE.Group();camp.position.x=-40;scene.add(camp);
{const fl=mesh(new THREE.CircleGeometry(32,40),M.sand,0,-0.02,2,camp);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const sea=mesh(new THREE.PlaneGeometry(46,13),M.sea,0,0.05,-10,camp);sea.rotation.x=-Math.PI/2;sea.castShadow=false;
 hill(camp,-14,-8,1.15,0.4);hill(camp,14.5,-8.5,1.25,-0.35);
 mapTable(camp,3.1,-3.2,-0.22,0.8);
 const table=new THREE.Group();table.position.set(-2.9,0,-2.2);table.rotation.y=0.25;camp.add(table);
 box(3.1,0.14,1.25,M.wood2,0,0.92,0,table);for(const sx of[-1.35,-0.45,0.45,1.35])box(0.13,0.92,0.95,M.wood,sx,0.46,0,table);
 microscope(table,-0.95,0.99,0.05,0.3);
 for(let i=0;i<5;i++)sampleJar(table,0.05+i*0.34,0.99,i%2?0.28:-0.24,0.92,i===4?'#8a8a7a':'#2e9a44');
 pyramid(camp,-6.3,-3.4,1.15);
 tent(camp,-7.6,-0.8,0.7,M.tent2,1.05);tent(camp,7.2,-1.6,-0.7,M.tent,0.95);
 crate(camp,-4.6,-0.6,0.4);crate(camp,5.4,-0.7,-0.3);barrel(camp,6.2,-1.8,'#128a7a');
 board('18,000 MARKERS',-3.6,2.95,-4.9,0.16,0.95,camp,'DNA FINGERPRINT');
 board('JUST ONE!',4.6,2.9,-4.9,-0.16,0.95,camp,'ONE CLONE');
 meadow(camp,-5.2,1.9,5,2.2,200,0.8);meadow(camp,5.4,2.0,5,2.2,200,0.8);
 for(let i=0;i<24;i++){const r=mesh(new THREE.DodecahedronGeometry(0.13+rnd()*0.34),M.red,-10+rnd()*20,0.13,-2.6+rnd()*6,camp);r.scale.y=0.6}}
// camera + shots (elias=Jane hero, cur=Leo doubter)
let focus=V(0,1,0),dofAp=0.004,camDist=5,shadowR=10,bangAt=null,cardAt=null;
let curRoll=0;function look(p,tg,fov=45,roll=0){curRoll=roll;camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();focus=tg.clone();camDist=p.distanceTo(tg)}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function shotDur(li){const a=li===0?0:L(li)-0.08,b=li<21?L(li+1)-0.08:DUR;return Math.max(0.5,b-a)}
function camCrane(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.0022;look(vl(pa,pb,u),vl(ta,tb,u),lerp(60,54,u))}
function camHero(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.0075;look(vl(pa,pb,u),vl(ta,tb,u),40)}
function camOTS(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.008;look(vl(pa,pb,u),vl(ta,tb,u),42)}
function camSnap(t,li,pa,pb,ta,tb){const u=prog(t,li),s=1-Math.pow(1-clamp(u/0.22),3);dofAp=0.009;look(vl(pa,pb,eio(u)),vl(ta,tb,eio(u)),lerp(52,33,s)-2.5*eio(u))} // snap TANPA hold
function camWhip(t,li,pa,pb,ta,tb){const u=prog(t,li),w0=0.40,w1=w0+0.28/shotDur(li);let w=clamp((u-w0)/(w1-w0));w=w*w*(3-2*w);const k=Math.min(1,0.86*w+0.14*(0.35*u+0.65*eio(u)));dofAp=0.006; // whip TANPA hold
look(vl(pa,pb,k),vl(ta,tb,k),43,Math.sin(w*Math.PI)*0.05)}
function camDollyZoom(t,li,pa,pb,ta,tb){const u=eio(prog(t,li));dofAp=0.007;look(vl(pa,pb,u),vl(ta,tb,u),lerp(47,32,u),0.055)}
function hideAll(){ALL.forEach(c=>c.root.visible=false);bangAt=null;cardAt=null;heldBundle.visible=false}
function duo(x1,z1,x2,z2,ry1,ry2){place(elias,x1,z1,ry1);place(cur,x2,z2,ry2)}
shot(0,t=>{hideAll();duo(-0.45,0.3,1.35,-1.15,0.12,-0.55);idle(elias,t);idle(cur,t);holdBundle(elias);face(elias,'grin');face(cur,'wide');
 crowd.slice(0,2).forEach((c,i)=>{place(c,2.8+i*1.1,-2.5-i*0.5,-0.5);idle(c,t);face(c,'wide')});
 camHero(t,0,V(-0.02,1.02,4.5),V(-0.05,1.12,3.95),V(0.02,1.3,-1.4),V(0.05,1.35,-1.6));shadowR=11;cardAt=['ONE PLANT!',300,118,'#7fe8a8']});
shot(1,t=>{hideAll();duo(-0.95,-1.1,0.85,-0.3,-0.5,2.3);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');pointAt(cur,V(0,1.2,-4.4),'Left');
 camOTS(t,1,V(2.0,1.6,2.7),V(1.75,1.55,2.15),V(-0.4,1.25,-1.1),V(-0.45,1.28,-1.3));shadowR=9;bangAt=headC(cur).add(V(0.3,0.5,0));cardAt=['THOUSANDS?',305,100,'#ffe36b']});
shot(2,t=>{hideAll();duo(38.6,-0.5,40.8,-1.1,0.55,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,0.7,-2.3));
 camSnap(t,2,V(39.2,2.1,5.2),V(39.5,1.95,4.0),V(40,1.35,-2.6),V(40,1.4,-2.9));shadowR=11;cardAt=['IT CLONED ITSELF',292,84,'#7fe8a8']});
shot(3,t=>{hideAll();duo(-1.5,0.7,1.25,0.2,0.3,-0.5);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(0,1.1,-2.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,-3.5+i*0.55,-2.4-i*0.8,0.4);idle(c,t);face(c,'calm')});
 camCrane(t,3,V(0.4,5.4,10.8),V(0.1,2.9,7.0),V(0,1.5,-3.2),V(0,1.6,-3.6));shadowR=15;cardAt=['200 km²',312,104,'#7fe8d8']});
shot(4,t=>{hideAll();duo(-1.35,-0.8,0.85,-0.35,0.55,-0.85);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camWhip(t,4,V(-2.8,1.5,3.9),V(2.05,1.5,3.7),V(-1.2,1.3,-1.2),V(0.75,1.3,-1.2));shadowR=10});
shot(5,t=>{hideAll();duo(-41.4,-0.5,-39.9,-1.2,0.55,-0.75);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-40.2,1.25,-2.3));
 camSnap(t,5,V(-39.2,1.95,3.4),V(-39.7,1.85,2.3),V(-40.5,1.25,-1.2),V(-40.55,1.3,-1.4));shadowR=10;cardAt=['9 OF 10 MATCHED',292,84,'#7fe8a8']});
shot(6,t=>{hideAll();duo(-41.6,-0.6,-38.8,-1.0,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-42.9,1.3,-2.2));
 crowd.slice(0,3).forEach((c,i)=>{place(c,-43.6+i*1.5,-3.7-(i%2)*0.7,0.25);idle(c,t);face(c,'calm')});
 camCrane(t,6,V(-39.6,5.2,10.4),V(-40,2.7,6.8),V(-40,1.5,-3),V(-40,1.6,-3.4));shadowR=14;cardAt=['18,000 MARKERS',292,88,'#ffe36b']});
shot(7,t=>{hideAll();duo(-41.2,-1.0,-39.6,-0.4,-0.55,2.55);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camDollyZoom(t,7,V(-38.3,1.45,2.7),V(-37.8,1.6,4.1),V(-40.1,1.22,-1.6),V(-40.2,1.25,-1.8));shadowR=9;bangAt=headC(cur).add(V(0.32,0.55,0));cardAt=['JUST ONE CLONE?!',292,88,'#ffe36b']});
shot(8,t=>{hideAll();duo(-0.55,-0.45,1.3,-1.25,0.2,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');holdBundle(elias);
 camOTS(t,8,V(2.2,1.7,2.4),V(1.9,1.65,1.85),V(-0.35,1.35,-1.2),V(-0.3,1.4,-1.4));shadowR=9;cardAt=['ONE SEEDLING',300,96,'#7fe8a8']});
shot(9,t=>{hideAll();duo(-41.5,0.5,-39.2,0.0,0.45,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(-46.3,1.6,-3.4));
 camCrane(t,9,V(-39.7,5.2,10.6),V(-40.1,2.8,6.9),V(-40.4,1.7,-3.4),V(-40.5,1.75,-3.8));shadowR=14;cardAt=['4,500 YEARS',300,100,'#ffe36b']});
shot(10,t=>{hideAll();duo(38.8,-0.7,40.7,-1.2,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'shout');face(elias,'calm');wave(cur,t);
 camWhip(t,10,V(37.6,1.6,3.9),V(42.3,1.6,3.7),V(38.7,1.4,-1.4),V(40.6,1.4,-1.4));shadowR=10;bangAt=headC(cur).add(V(0.3,0.55,0))});
shot(11,t=>{hideAll();duo(38.6,-0.5,40.9,-1.1,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,0.7,-2.3));
 camSnap(t,11,V(39.0,2.2,5.2),V(39.4,2.05,3.9),V(40,1.45,-2.8),V(40,1.5,-3.1));shadowR=11;cardAt=['MEADOW TO MEADOW',292,84,'#7fe8a8']});
shot(12,t=>{hideAll();duo(38.7,0.4,40.9,-0.2,0.4,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(40,2.6,-4.6));
 crowd.slice(0,2).forEach((c,i)=>{place(c,42.7+i*1.1,-2.4-i*0.7,-0.6);idle(c,t);face(c,'wide')});
 camCrane(t,12,V(40,2.4,7.2),V(40,4.6,10.8),V(40,1.8,-3.6),V(40,1.75,-4.0));shadowR=15;cardAt=['40 vs 20',310,110,'#ffe36b']});
shot(13,t=>{hideAll();duo(38.9,-0.8,40.8,-1.3,0.55,-0.75);idle(elias,t);idle(cur,t);face(cur,'smug');face(elias,'calm');wave(cur,t);
 camWhip(t,13,V(37.7,1.7,4.0),V(42.4,1.7,3.8),V(38.8,1.45,-1.5),V(40.7,1.45,-1.5));shadowR=10;cardAt=['CHEAT CODE?',305,100,'#ffe36b']});
shot(14,t=>{hideAll();duo(-0.5,-0.45,1.15,-1.2,0.15,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');holdBundle(elias);
 camSnap(t,14,V(1.5,1.95,4.6),V(0.95,1.85,3.4),V(-0.25,1.35,-1.2),V(-0.2,1.4,-1.4));shadowR=10;cardAt=['POLYPLOIDY',300,104,'#7fe8a8']});
shot(15,t=>{hideAll();duo(38.6,-0.4,40.9,-1.0,0.6,-0.7);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(41.6,1.1,-3.2));
 camOTS(t,15,V(42.4,1.8,2.6),V(42.0,1.75,2.0),V(39.4,1.5,-2.6),V(39.5,1.55,-2.9));shadowR=11;cardAt=['FRUIT IS RARE',300,96,'#ffe36b']});
shot(16,t=>{hideAll();duo(-1.4,-0.7,1.0,-1.1,0.55,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(0,1.0,-4.4),'Left');
 camWhip(t,16,V(-2.9,1.55,4.0),V(2.2,1.55,3.8),V(-1.25,1.35,-1.3),V(0.9,1.35,-1.3));shadowR=10;cardAt=['NEVER STANDS UP?',292,88,'#ffffff']});
shot(17,t=>{hideAll();duo(-0.55,-0.35,1.0,-1.15,0.35,-0.6);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');pointAt(elias,V(0,0.7,-4.4));
 camHero(t,17,V(0.2,0.95,5.2),V(0.05,1.08,4.6),V(0.05,1.4,-2),V(0.08,1.46,-2.3));shadowR=11;cardAt=['IT CREEPS SILENTLY',292,84,'#7fe8a8']});
shot(18,t=>{hideAll();duo(38.7,-0.6,40.9,-1.2,0.5,-0.65);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'wide');pointAt(elias,V(46.8,0.9,-1.2));
 camSnap(t,18,V(39.1,2.15,5.2),V(39.5,2.0,3.9),V(40.3,1.5,-2.8),V(40.4,1.55,-3.1));shadowR=11;cardAt=['HEATWAVE 2010–11',292,88,'#ffb36b']});
shot(19,t=>{hideAll();duo(-1.2,-0.5,1.0,-1.0,0.5,-0.7);idle(elias,t);idle(cur,t);face(cur,'grin');face(elias,'calm');pointAt(cur,V(0,1.0,-4.4),'Left');
 camOTS(t,19,V(-2.6,1.65,2.4),V(-2.25,1.6,1.85),V(0.45,1.3,-1.3),V(0.4,1.35,-1.5));shadowR=10;cardAt=['VANISH UNNOTICED?',292,88,'#ffb36b']});
shot(20,t=>{hideAll();duo(-0.5,-0.4,1.25,-1.3,0.12,-0.55);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');holdBundle(elias);
 camHero(t,20,V(0.2,1.0,4.2),V(0.02,1.12,3.6),V(0,1.45,-1.8),V(0.05,1.5,-2.0));shadowR=11;cardAt=['ONE LIVING LEGEND',292,88,'#7fe8a8']});
shot(21,t=>{hideAll();duo(-0.9,0.5,1.0,0.0,0.2,-0.4);idle(elias,t);idle(cur,t);face(elias,'grin');face(cur,'grin');wave(elias,t);wave(cur,t);
 crowd.forEach((c,i)=>{place(c,-3.8+i*1.3,-0.7-(i%2)*1.0,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
 camCrane(t,21,V(0,2.2,6.4),V(0,4.3,10.2),V(0,1.6,-3),V(0,1.55,-3.8));shadowR=15;cardAt=['ONE-PLANT MEADOW',292,88,'#7fe8a8']});
// overlay caption Anton
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['meadow','one','plant','eighty','kilometres','thousands','seagrass','because','cloned','underground','rhizomes','seeds','shark','bay','posidonia','australis','hundred','square','ribbon','giant','nine','ten','matched','eighteen','genetic','markers','fingerprint','clone','seedling','thousand','pyramids','creeping','centimetres','slow','conquer','millennia','stitched','double','chromosomes','forty','twenty','genes','cheat','polyploidy','salty','flower','fruit','rare','cloning','largest','never','exactly','creeps','silently','seafloor','heatwave','scarred','ancient','vanish','protect','living','legend','subscribe']);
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

// ===== MANDAT 13Des 02:38 (Kondo): pembicara BESAR medium-closeup wajah/lip-sync utuh +
// kamera bergerak terus tanpa diam sedikit pun; whip/snap TANPA hold. Lapisan akhir kamera:
// dialog -> reframe ke pembicara (push-in/orbit/whip-orbit/snap-zoom, wajah ke kamera);
// narator -> gerakan desain shot (crane/ECU/dolly) + drift kontinu anti-plateau.
const CHARMAP={elias:elias,cur:cur},WHIPLI=[4, 10, 13, 16],SNAPLI=[2, 5, 11, 14, 18];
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
 swayGroups.forEach((g,k)=>{g.rotation.z=Math.sin(t*1.4+k*1.7)*0.018;g.rotation.x=Math.sin(t*1.1+k)*0.01});
 fishes.forEach(o=>{o.g.position.x=o.x0+Math.sin(t*0.45+o.ph)*1.4;o.g.rotation.y=Math.cos(t*0.45+o.ph)>0?0:Math.PI;o.g.position.y+=Math.sin(t*2.2+o.ph)*0.0015});
 flags.forEach((f,k)=>{f.rotation.y=Math.sin(t*5.2+k*1.3)*0.32});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=true;post.bokeh.uniforms.focus.value=camDist;post.bokeh.uniforms.aperture.value=dofAp;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
