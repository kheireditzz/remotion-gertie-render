// Video 201 Yakhchal desert ice — GAYA BARU+MANDAT+Harness2: rigged 3D expressive white heads,
// pear bodies, noodle limbs, mitten hands, two legs+dark shoes on sand, realistic held
// ice block/saw/shovel/faloodeh bowl/jug/fan, conical mud dome+shade wall+ice pool+pit
// cutaway+stall, camera crane/hero/OTS/ECU-snap/whip/dolly-Dutch always moving. No music.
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
const SPEAKER=["builder", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr", "skeptic", "builder", "narr"];
const talking=(li,t)=>FL[li].words.some(w=>t>=w.t&&t<w.t+Math.max(0.09,(w.e-w.t)*0.6));
const lineAt=t=>{let i=0;FL.forEach((l,k)=>{if(t>=l.start-0.08)i=k});return i};
const canvas=document.createElement('canvas');canvas.width=WW;canvas.height=HH;document.body.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
renderer.setSize(WW,HH,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#7a5a3a');
scene.fog=new THREE.Fog('#8a6a48',40,140);
const camera=new THREE.PerspectiveCamera(45,WW/HH,0.03,400);
const hemi=new THREE.HemisphereLight('#d8e6f2','#8a7050',2.25);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd29a',3.8);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.02;scene.add(sun,sun.target);
const SUNDIR=V(-0.45,0.75,0.48).normalize();
const SR=await makeStickRig(scene,'./assets/rigs/Xbot.glb');SR.setInkRes(WW,HH);
const post=makePost({renderer,scene,camera,W:WW,H:HH});const U=post.grade.uniforms;
renderer.toneMappingExposure=0.86;U.uSat.value=1.2;U.uCon.value=1.22;U.uWarm.value=0.07;U.uVig.value=0.42;U.uTeal.value=0.04;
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
const builder=SR.build({...base,jacket:'#14666e',jacket2:'#0d4a52',style:'tunic',details:['collar','buttons','belt'],beltCol:'#3a2416',pattern:['pinstripe','#bfe8e2'],hat:'cap',hatCol:'#e86a10'});
const skeptic=SR.build({...base,jacket:'#d8a018',jacket2:'#a87a10',style:'tunic',details:['collar','buttons'],beltCol:'#241a12',pattern:['dots','#fff2c8'],hat:'beret',hatCol:'#7c1e3a'});
const worker=SR.build({...base,jacket:'#c2185b',jacket2:'#8e1040',style:'tunic',details:['sash','belt'],beltCol:'#3a2416',pattern:['hstripes','#f6ead2'],hat:'boonie',hatCol:'#2e7a4a'});
const CROWDDEF=[['#e8e2d4','#b8b0a0',['buttons']],['#3f8de0','#2a65a8',['collar']],['#6cc04a','#4a9431',['belt']],['#9a6ad6','#6e46a6',['sash']],['#e5483a','#b02e24',['buttons']],['#ee7a10','#b85a08',['collar']]];
const crowd=CROWDDEF.map(([a,b,det],i)=>SR.build({...base,jacket:a,jacket2:b,style:'tunic',details:det,pattern:[['dots','#ffffff'],['plaid','#16857a'],['hstripes','#c5a6ef'],['zigzag','#e0a60f'],['pinstripe','#bcd8f7'],['stripes','#ffffff']][i],hat:i%3===0?'cap':i%3===1?'beret':'boonie',hatCol:['#2a65a8','#8e1b22','#2e7a4a'][i%3]}));
const ALL=[builder,skeptic,worker,...crowd];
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
let seed=197;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// desert sand + mud-brick textures (per ref: conical mud dome, shade wall, ice pool)
const texSand=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#c49a62';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(${140+rnd()*90|0},${95+rnd()*60|0},50,${0.25+rnd()*0.4})`;g.fillRect(rnd()*w,rnd()*h,5,3)}
 for(let y=0;y<h;y+=64){g.strokeStyle='rgba(120,82,44,.35)';g.lineWidth=7;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*0.3,y+22,w*0.7,y-22,w,y+8);g.stroke()}},7,5);
const texMud=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#b0814e';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=42)for(let x=0;x<w;x+=86){const ox=(y/42%2)*43;g.fillStyle=(x+y)%172?'#ba8a55':'#a57643';g.fillRect(x+ox-43+3,y+3,80,36)}
 for(let i=0;i<900;i++){g.fillStyle='rgba(70,45,22,.22)';g.fillRect(rnd()*w,rnd()*h,6,4)}},4,3);
const texWood=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7a5230';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=34){g.fillStyle=y%68?'#86603a':'#6e4a2a';g.fillRect(0,y,w,30)}
 for(let i=0;i<200;i++){g.strokeStyle=`rgba(50,32,18,${0.15+rnd()*0.3})`;g.lineWidth=2;const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(rnd()-0.5)*12);g.stroke()}},3,1);
const mat=(c,r=0.85,m=0,map=null)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,map});
const M={sand:mat('#ffffff',0.97,0,texSand),mud:mat('#ffffff',0.95,0,texMud),mudDark:mat('#8a6238',0.95),wood:mat('#ffffff',0.9,0,texWood),
 woodDark:mat('#4e3520',0.9),dark:mat('#24201e',0.85),metal:mat('#9aa2a8',0.32,0.85),steel:mat('#5c646c',0.42,0.8),
 stone:mat('#8a7a66',0.95),white:mat('#f4efe2',0.7),cream:mat('#e8dcc0',0.85),red:mat('#a8321e',0.65),
 gold:mat('#c9a227',0.35,0.7),teal:mat('#14666e',0.7),orange:mat('#e86a10',0.65),terra:mat('#b85c38',0.8),
 straw:mat('#d8b45a',0.95),palm:mat('#3e7a3a',0.9),
 water:new THREE.MeshStandardMaterial({color:'#2a7a9a',transparent:true,opacity:0.78,roughness:0.12,emissive:'#123c4e',emissiveIntensity:0.45}),
 ice:new THREE.MeshPhysicalMaterial({color:'#bfe6f2',transparent:true,opacity:0.72,roughness:0.14,metalness:0,clearcoat:1,clearcoatRoughness:0.15,emissive:'#5a9ab8',emissiveIntensity:0.38}),
 iceSolid:mat('#dff2f8',0.35),sky:new THREE.MeshBasicMaterial({color:'#c98a52'}),night:new THREE.MeshBasicMaterial({color:'#2c3e5e'}),
 lamp:new THREE.MeshBasicMaterial({color:'#ffe2a8'})};
function mesh(geo,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material,x,y,z,parent);
const sph=(r,material,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,18,14),material,x,y,z,parent);
function board(text,x,y,z,ry=0,scale=1,parent=scene,sub=''){const tex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f6ead2';g.fillRect(0,0,w,h);g.strokeStyle='#7a4c26';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
  g.fillStyle='#8e1b14';g.textAlign='center';g.textBaseline='middle';let fs=82;g.font=`${fs}px Anton, sans-serif`;while(g.measureText(text).width>w-50&&fs>26){fs-=6;g.font=`${fs}px Anton, sans-serif`}
  g.fillText(text,w/2,sub?h/2-34:h/2);if(sub){g.fillStyle='#3a2e26';g.font='40px Anton, sans-serif';g.fillText(sub,w/2,h/2+58);}});
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);
 mesh(new THREE.PlaneGeometry(2.2*scale,1.1*scale),new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide}),0,0,0,g);
 box(2.3*scale,1.2*scale,0.07,M.woodDark,0,0,-0.05,g);cyl(0.05,0.06,1.5,M.woodDark,-0.8*scale,-1.15*scale,-0.05,g);cyl(0.05,0.06,1.5,M.woodDark,0.8*scale,-1.15*scale,-0.05,g);return g}
// ice block per ref: translucent pale-blue block, frosty bevel edges, straw under
function iceBlock(s=1){const g=new THREE.Group();
 const b=box(0.85,0.55,0.55,M.ice,0,0,0,g);
 box(0.89,0.08,0.59,M.iceSolid,0,0.30,0,g);box(0.89,0.06,0.59,M.iceSolid,0,-0.30,0,g);
 for(let i=0;i<7;i++){const st=cyl(0.018,0.018,0.8,M.straw,(rnd()-0.5)*0.5,-0.36,(rnd()-0.5)*0.4,g,6);st.rotation.z=Math.PI/2;st.rotation.y=rnd()*0.6}
 const hi=box(0.4,0.05,0.03,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.8}),-0.15,0.18,0.29,g);hi.castShadow=false;
 g.scale.setScalar(s);return g}
function sawProp(){const g=new THREE.Group();
 const blade=box(0.95,0.16,0.03,M.metal,0.15,0,0,g);
 for(let i=0;i<12;i++){const tooth=box(0.05,0.07,0.035,M.steel,-0.28+i*0.08,-0.11,0,g);tooth.rotation.z=0.5}
 box(0.30,0.34,0.09,M.wood,-0.48,0,0,g);box(0.16,0.18,0.11,M.woodDark,-0.48,0,0,g);return g}
function shovelProp(){const g=new THREE.Group();
 const shaft=cyl(0.04,0.045,1.0,M.wood,0,0.1,0,g,10);
 const blade=sph(0.26,M.steel,0,-0.55,0,g);blade.scale.set(0.85,1.25,0.22);
 const grip=mesh(new THREE.TorusGeometry(0.13,0.035,8,18),M.woodDark,0,0.68,0,g);return g}
function bowlProp(){const g=new THREE.Group();
 const bowl=cyl(0.42,0.20,0.30,new THREE.MeshPhysicalMaterial({color:'#cfeaf2',transparent:true,opacity:0.55,roughness:0.08,clearcoat:1}),0,0,0,g,22);
 cyl(0.38,0.30,0.16,M.iceSolid,0,0.10,0,g,20);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const n=mesh(new THREE.TorusGeometry(0.13,0.028,7,18),M.white,Math.cos(a)*0.20,0.22,Math.sin(a)*0.20,g);n.rotation.x=Math.PI/2.3;n.rotation.z=a}
 for(let i=0;i<5;i++){const c=sph(0.055,M.red,(rnd()-0.5)*0.5,0.26,(rnd()-0.5)*0.5,g)}
 const spoon=cyl(0.025,0.025,0.62,M.metal,0.42,0.28,0,g,8);spoon.rotation.z=-0.7;
 const cup=sph(0.09,M.metal,0.62,0.48,0,g);cup.scale.set(1.2,0.45,0.9);return g}
function jugProp(){const g=new THREE.Group();
 const body=sph(0.34,M.terra,0,-0.05,0,g);body.scale.set(1,1.15,1);
 cyl(0.13,0.19,0.34,M.terra,0,0.42,0,g,14);cyl(0.16,0.13,0.08,M.mudDark,0,0.62,0,g,14);
 const handle=mesh(new THREE.TorusGeometry(0.22,0.045,8,20),M.terra,0.36,0.22,0,g);handle.rotation.z=0.4;
 const band=mesh(new THREE.TorusGeometry(0.345,0.03,8,24),M.teal,0,0.05,0,g);band.rotation.x=Math.PI/2;return g}
function fanProp(){const g=new THREE.Group();
 for(let i=0;i<7;i++){const a=-0.75+i*0.25;const slat=box(0.09,0.62,0.02,i%2?M.red:M.cream,Math.sin(a)*0.30,Math.cos(a)*0.30,0,g);slat.rotation.z=-a}
 cyl(0.035,0.035,0.34,M.woodDark,0,-0.16,0,g,8);return g}
const sparkles=[];
function yakhchalDome(g,x,z,s=1){const d=new THREE.Group();d.position.set(x,0,z);d.scale.setScalar(s);g.add(d);
 // conical mud-brick dome tapering to small vent (Meybod/Moayedi ref), stepped rings
 const cone=cyl(0.28,2.55,5.6,M.mud,0,2.8,0,d,26);
 for(let i=0;i<7;i++){const y=0.55+i*0.78,r=2.42-i*0.30;const ring=mesh(new THREE.TorusGeometry(r,0.075,8,34),M.mudDark,0,y,0,d);ring.rotation.x=Math.PI/2}
 cyl(0.34,0.42,0.5,M.mudDark,0,5.8,0,d,16);
 const vent=cyl(0.20,0.20,0.18,M.dark,0,6.08,0,d,14);
 // arched entrance at base
 box(0.95,1.55,0.35,M.dark,0,0.78,2.38,d);
 const arch=cyl(0.48,0.48,0.36,M.dark,0,1.55,2.38,d,18);arch.rotation.x=Math.PI/2;
 box(1.25,0.22,0.45,M.mudDark,0,1.78,2.38,d);
 for(const sd of[-1,1])box(0.20,1.7,0.42,M.mudDark,sd*0.62,0.85,2.38,d);
 // cold mist spilling from entrance
 for(let i=0;i<8;i++){const m=sph(0.16+rnd()*0.14,new THREE.MeshBasicMaterial({color:'#dff4fa',transparent:true,opacity:0.5}), (rnd()-0.5)*0.7,0.25+rnd()*0.5,2.75+rnd()*0.5,d);m.castShadow=false;sparkles.push({m,y0:m.position.y,ph:rnd()})}
 return d}
function shadeWall(g,x,z,len=11,h=3.6){const w=box(len,h,0.55,M.mud,x,h/2,z,g);
 for(let i=0;i<Math.floor(len/1.4);i++){const bx=x-len/2+0.7+i*1.4;box(0.55,h*0.92,0.9,M.mudDark,bx,h*0.46,z-0.45,g)}
 box(len+0.3,0.28,0.8,M.mudDark,x,h+0.12,z,g);return w}
function icePool(g,x,z,night=false){const p=new THREE.Group();p.position.set(x,0,z);g.add(p);
 box(7.6,0.22,2.5,M.mudDark,0,0.11,0,p);
 const surf=box(7.2,0.10,2.1,night?M.ice:M.water,0,0.26,0,p);surf.castShadow=false;
 for(let i=0;i<6;i++){const b=iceBlock(0.62);b.position.set(-3.0+i*1.2,0.55,(i%2?0.45:-0.45));b.rotation.y=(i%3-1)*0.25;p.add(b)}
 for(let i=0;i<16;i++){const sp=sph(0.035,new THREE.MeshBasicMaterial({color:'#ffffff'}),(rnd()-0.5)*6.8,0.38+rnd()*0.3,(rnd()-0.5)*1.8,p);sp.castShadow=false;sparkles.push({m:sp,y0:sp.position.y,ph:rnd()})}
 return p}
function palm(g,x,z,s=1){const p=new THREE.Group();p.position.set(x,0,z);p.scale.setScalar(s);g.add(p);
 let px=0;for(let i=0;i<6;i++){const seg=cyl(0.13-i*0.012,0.15-i*0.012,0.75,M.woodDark,px,0.4+i*0.7,0,p,9);seg.rotation.z=0.10;px+=0.08}
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const fr=box(1.9,0.06,0.34,M.palm,px+Math.cos(a)*0.95,4.65-Math.abs(Math.sin(a))*0.25,Math.sin(a)*0.95,p);fr.rotation.y=-a;fr.rotation.z=-0.38}
 for(let i=0;i<5;i++)sph(0.13,M.orange,px+(rnd()-0.5)*0.4,4.25,(rnd()-0.5)*0.4,p);
 return p}
function desertSet(parent,boards,variant){const g=new THREE.Group();parent.add(g);
 const fl=mesh(new THREE.PlaneGeometry(34,16),M.sand,0,0,1.8,g);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 // sky backdrop + sun / stars
 const sky=box(36,13,0.4,variant==='pool'?M.night:M.sky,0,5.2,-9.5,g);sky.castShadow=false;
 if(variant==='pool'){for(let i=0;i<60;i++){const st=sph(0.045,new THREE.MeshBasicMaterial({color:'#ffffff'}),(rnd()-0.5)*30,3.5+rnd()*6.5,-9.2,g);st.castShadow=false}
  const moon=sph(0.65,new THREE.MeshBasicMaterial({color:'#f4ecd2'}),5.6,7.6,-9.2,g);moon.castShadow=false;}
 else{const sunD=sph(1.05,new THREE.MeshBasicMaterial({color:'#ffe9b0'}),-6.2,7.8,-9.2,g);sunD.castShadow=false;
  for(let i=0;i<5;i++){const cl=sph(0.7,M.white,-8+i*4.2,7.0+(i%2)*0.9,-9.0,g);cl.scale.set(2.2,0.55,0.5);cl.castShadow=false}}
 // distant dunes + mud houses + qanat shaft mounds
 for(let i=0;i<5;i++){const dune=sph(2.6,M.sand,-11+i*5.5,-1.5,-7.6,g);dune.scale.set(1.7,0.75,0.8)}
 for(const hx of[-7.8,7.6]){box(2.6,1.9,2.0,M.mud,hx,0.95,-6.4,g);const dome=sph(1.25,M.mud,hx,1.95,-6.4,g);dome.scale.y=0.72;box(0.55,1.0,0.12,M.dark,hx,0.5,-5.35,g)}
 for(let i=0;i<6;i++){const mound=cyl(0.16,0.55,0.42,M.mudDark,-7.5+i*1.5,0.21,-4.9+i*0.22,g,12)}
 palm(g,-5.9,-3.4,0.92);palm(g,6.1,-3.0,0.8);
 // scattered rocks + dry bushes (dense, neat)
 for(let i=0;i<22;i++){const r=sph(0.10+rnd()*0.16,M.stone,(rnd()-0.5)*15,0.08,-3.8+rnd()*5.5,g);r.scale.y=0.6}
 for(let i=0;i<14;i++){const bx=(rnd()-0.5)*14,bz=-3.5+rnd()*4.5;for(let k=0;k<4;k++){const tw=cyl(0.015,0.03,0.5,M.woodDark,bx,0.25,bz,g,6);tw.rotation.z=(rnd()-0.5)*0.9;tw.rotation.x=(rnd()-0.5)*0.6}}
 if(variant==='dome'||variant==='stall'){
  yakhchalDome(g,0,-5.6,1.02);
  shadeWall(g,-4.9,-3.1,5.4,2.9);
  icePool(g,3.9,-2.9,false);
  // badgir windcatcher tower right
  box(1.05,4.6,1.05,M.mud,5.15,2.3,-5.2,g);box(1.3,0.3,1.3,M.mudDark,5.15,4.72,-5.2,g);
  for(let i=0;i<4;i++)box(0.16,1.15,0.10,M.dark,4.82+i*0.22,4.0,-4.64,g);
  // stacked ice blocks + straw bales foreground sides
  for(let i=0;i<4;i++){const b=iceBlock(0.85);b.position.set(-3.3+(i%2)*1.0,0.42+Math.floor(i/2)*0.62,-1.7);b.rotation.y=(i%2?0.18:-0.12);g.add(b)}
  for(let i=0;i<3;i++){const bale=cyl(0.42,0.42,0.85,M.straw,3.35,0.43,-1.55+i*0.02,g,14);bale.rotation.z=Math.PI/2;bale.position.y=0.43+ (i===2?0.72:0);if(i===1)bale.position.x=4.25;if(i===2)bale.position.x=3.8}
 }
 if(variant==='pool'){
  yakhchalDome(g,-4.6,-5.9,0.88);
  shadeWall(g,1.2,-4.15,10.5,3.7);
  icePool(g,1.0,-2.35,true);
  // qanat channel with flowing water to pool
  box(6.5,0.16,0.55,M.mudDark,-3.4,0.08,-1.15,g);const ch=box(6.5,0.08,0.36,M.water,-3.4,0.20,-1.15,g);ch.castShadow=false;
  for(let i=0;i<10;i++){const sp=sph(0.04,new THREE.MeshBasicMaterial({color:'#bfeaf8'}),-6.2+i*0.65,0.30,-1.15,g);sp.castShadow=false;sparkles.push({m:sp,y0:0.30,ph:i/10})}
 }
 if(variant==='pit'){
  // cutaway: dome above, underground chamber with layered ice visible
  yakhchalDome(g,0,-5.9,0.94);
  box(9.6,2.9,0.5,M.mudDark,0,-1.35,-4.3,g);
  box(9.6,0.35,3.2,M.sand,0,0.16,-3.4,g);
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){const b=iceBlock(0.78);b.position.set(-3.4+i*1.36,-0.55-row*0.78,-3.55);b.rotation.y=(i%2?0.1:-0.08);g.add(b);
   const strawL=box(1.15,0.09,0.7,M.straw,-3.4+i*1.36,-0.92-row*0.78,-3.55,g)}
  for(const sd of[-1,1])box(0.55,3.1,0.8,M.mud,sd*4.45,-1.25,-3.7,g);
  // sarooj wall chunk + ingredients bowls on side table
  box(2.6,0.18,1.1,M.wood,3.55,0.95,-2.2,g);for(const sd of[-1,1])box(0.14,0.95,0.14,M.woodDark,3.55+sd*1.1,0.48,-2.2,g);
  const chunk=box(0.75,0.6,0.6,M.mud,2.85,1.36,-2.2,g);chunk.rotation.y=0.4;
  const egg=sph(0.20,M.white,3.75,1.22,-2.25,g);egg.scale.y=1.25;
  cyl(0.30,0.20,0.24,M.terra,4.35,1.17,-2.2,g,14);
  shadeWall(g,-5.2,-3.2,4.6,2.7);
 }
 if(variant==='stall'){
  // faloodeh stall front-right: striped canopy, counter, bowls, jugs
  box(3.4,0.18,1.3,M.wood,3.15,1.02,-1.9,g);box(3.4,0.85,1.15,M.teal,3.15,0.5,-1.95,g);
  for(const sd of[-1,1])cyl(0.06,0.06,2.7,M.woodDark,3.15+sd*1.55,1.35,-1.45,g,9);
  for(let i=0;i<6;i++){const stripe=box(0.62,0.07,1.9,i%2?M.red:M.cream,1.72+i*0.58,2.78,-1.85,g);stripe.rotation.x=0.16}
  for(let i=0;i<3;i++){const bw=bowlProp();bw.scale.setScalar(0.72);bw.position.set(2.25+i*0.92,1.28,-1.85);g.add(bw)}
  const jg=jugProp();jg.scale.setScalar(0.85);jg.position.set(4.45,1.42,-2.15);g.add(jg);
  const bigIce=iceBlock(1.05);bigIce.position.set(-3.15,0.55,-1.65);g.add(bigIce);
 }
 board(boards[0],-3.5,3.35,-4.55,0.30,0.78,g,boards[1]);
 board(boards[2],3.5,3.3,-4.55,-0.30,0.78,g,boards[3]);
 return g}
const setA=new THREE.Group();scene.add(setA);
desertSet(setA,['YAKHCHAL','ICE PIT','ICE IN DESERT','NO ELECTRICITY'],'dome');
const setB=new THREE.Group();setB.position.x=-40;scene.add(setB);
desertSet(setB,['NIGHT POOLS','RADIATE TO SPACE','SHADE WALL','QANAT WATER'],'pool');
const setC=new THREE.Group();setC.position.x=40;scene.add(setC);
desertSet(setC,['5000 CUBIC METRES','ICE + STRAW','SAROOJ WALLS','2 METRES THICK'],'pit');
const setD=new THREE.Group();setD.position.x=80;scene.add(setD);
desertSet(setD,['FALOODEH','ROSEWATER ICE','SUMMER DESSERT','YAKHCHAL = FRIDGE'],'stall');
// held props — mitten at prop sides (real grip)
const iceHeld=iceBlock(0.95);scene.add(iceHeld);
const saw=sawProp();scene.add(saw);
const shovel=shovelProp();scene.add(shovel);
const bowl=bowlProp();scene.add(bowl);
const jug=jugProp();scene.add(jug);
const fan=fanProp();scene.add(fan);
const clipboard=new THREE.Group();scene.add(clipboard);
box(0.36,0.5,0.04,M.wood,0,0,0,clipboard);box(0.3,0.43,0.02,M.white,0,0,0.032,clipboard);box(0.15,0.06,0.05,M.metal,0,0.27,0.03,clipboard);
for(let i=0;i<4;i++)box(0.23,0.03,0.012,M.dark,0,0.13-i*0.1,0.045,clipboard);
const PROPS=[iceHeld,saw,shovel,bowl,jug,fan,clipboard];
function holdProp(c,prop,dx=0,dy=1.0,dz=0.58,rz=0){prop.visible=true;prop.scale.setScalar(prop===iceHeld?0.60:prop===bowl?0.85:prop===jug?0.8:prop===fan?0.68:prop===saw?0.78:0.95);const P=Lw(c,dx,dy,dz);prop.position.copy(P);prop.rotation.set(0,c.root.rotation.y,rz);
 const hw=prop===iceHeld?0.30:prop===saw?0.42:prop===bowl?0.38:prop===jug?0.34:prop===fan?0.10:0.20;
 arm(c,'Left',P.clone().add(dirW(c,1,0,0).multiplyScalar(hw)),dirW(c,0.4,-1,0.4));
 arm(c,'Right',P.clone().add(dirW(c,-1,0,0).multiplyScalar(hw)),dirW(c,-0.4,-1,0.4))}
let focus=V(0,1,0),shadowR=12,bangAt=null,cardAt=null;
function look(p,tg,fov=45,roll=0){camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(tg);if(roll)camera.rotateZ(roll);camera.fov=fov;camera.aspect=WW/HH;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);focus=tg.clone()}
const SHOTS=[];const shot=(li,fn)=>SHOTS.push({t0:li===0?0:L(li)-0.08,li,fn});
function prog(t,li){const a=li===0?0:L(li)-0.08,b=li<33?L(li+1)-0.08:DUR;return clamp((t-a)/Math.max(0.1,b-a))}
function camMove(t,li,pa,pb,ta,tb,fov=44,roll=0,fovB=null){const u=eio(prog(t,li));look(vl(pa,pb,u),vl(ta,tb,u),fovB===null?fov:fov+(fovB-fov)*u,roll)}
function hideAll(){ALL.forEach(c=>{c.root.visible=false;c.root.position.set(0,-60,0)});bangAt=null;cardAt=null;PROPS.forEach(p=>p.visible=false)}
function duo(x1,z1,x2,z2,ry1,ry2){place(builder,x1,z1,ry1);place(skeptic,x2,z2,ry2)}
function whipCam(t,li,pa,pb,ta,tb,roll=0.05){const u=prog(t,li);const w=u<0.35?0:u<0.63?ease((u-0.35)/0.28):1;
 const drift=V(Math.sin(u*Math.PI)*0.22,u*0.14,-u*0.3);
 look(vl(pa,pb,w).add(drift),vl(ta,tb,w).add(V(0,u*0.06,0)),44,w>0&&w<1?roll:0)}
const CARDS=['ICE IN THE DESERT?!','IMPOSSIBLE, GENIUS!','BECAUSE: NIGHT SKY','YAKHCHAL = ICE PIT','A GIANT OVEN?','WINTER SURVIVES SUMMER','400 BCE!','BEFORE REFRIGERATORS?!','POOLS FROZE AT NIGHT','COOL QANAT WATER','NIGHT = FREEZER?','HEAT ESCAPES UP','CUT BEFORE SUNRISE','INTO THE MUD MOUNTAIN?','ICE + STRAW LAYERS','5,000 CUBIC METRES','TWO OLYMPIC POOLS?!','SAROOJ: 2M THICK','EGG WHITE + GOAT HAIR','THAT RECIPE IS FAKE!','RESISTED FOR CENTURIES','WARM AIR ESCAPES','LIKE A CHIMNEY?','COLD AIR SINKS','15-20 DEGREES COOLER','JUST FROM SHADOW?','WIND CATCHERS','ICE IN SUMMER','FROZEN DESSERTS TOO?!','FALOODEH!','STILL STANDING TODAY','YAKHCHAL = FRIDGE?','DESERT INVENTED COLD','DESERT COULD NOT MELT IT'];
const SETOFF=[0,0,0,0,0,0,0,0,-40,-40,-40,-40,-40,0,40,40,40,40,40,40,40,0,0,0,-40,-40,0,80,80,80,0,0,0,0];
const KINDS=['hero','whip','ecu','crane','whip','hero','crane','whip','hero','ots','whip','hero','crane','whip','hero','ots','whip','ecu','hero','whip','crane','ots','whip','ecu','hero','whip','dolly','ecu','whip','hero','crane','whip','hero','payoff'];
function makeShot(li){
 const off=SETOFF[li],sp=SPEAKER[li],kind=KINDS[li];
 return t=>{hideAll();
  const heroFirst=sp!=='skeptic';
  duo(off+(heroFirst?-0.28:0.68),heroFirst?0.35:-0.5,off+(heroFirst?0.68:-0.28),heroFirst?-0.6:0.35,0.3,-0.45);
  idle(builder,t);idle(skeptic,t);place(worker,off-1.75,-1.2,0.4);idle(worker,t);face(worker,li>=27?'grin':'calm');holdProp(worker,li>=27?bowl:saw,0,1.0,0.52);
  face(builder,sp==='builder'?'grin':'calm');face(skeptic,sp==='skeptic'?'shout':'wide');
  const props=[iceHeld,iceHeld,iceHeld,iceHeld,fan,iceHeld,clipboard,clipboard,saw,jug,fan,iceHeld,saw,shovel,iceHeld,iceHeld,clipboard,iceHeld,clipboard,fan,iceHeld,jug,fan,iceHeld,saw,fan,jug,jug,bowl,bowl,iceHeld,clipboard,iceHeld,iceHeld];
  holdProp(builder,props[li],0,1.0,0.58,props[li]===saw?-0.35:0);
  if(li%3!==2)holdProp(skeptic,li%2?fan:clipboard,0,0.95,0.52);else wave(skeptic,t);
  if(kind==='crane'||kind==='payoff'){
   place(worker,off+2.3,-0.6,-0.45);idle(worker,t);face(worker,'grin');holdProp(worker,bowl,0,1.05,0.52);
   crowd.slice(0,3).forEach((c,i)=>{place(c,off-3.5+i*1.15,-0.4-i*0.3,0.35);idle(c,t);face(c,'calm')});
  }
  if(kind==='payoff'){wave(builder,t);wave(skeptic,t);
   place(worker,off+2.2,-0.35,-0.3);idle(worker,t);face(worker,'grin');wave(worker,t+0.3);
   crowd.forEach((c,i)=>{place(c,off-3.9+i*1.25,-0.55-(i%2)*0.9,0.12);idle(c,t);face(c,'grin');wave(c,t+i*0.22)});
  }
  const C=(x,y,z)=>V(off+x,y,z);
  if(kind==='hero')camMove(t,li,C(0.1,1.05,3.85),C(0.1,1.2,3.3),C(0.1,1.42,-2.0),C(0.12,1.46,-2.3),46);
  else if(kind==='ots')camMove(t,li,C(1.25,1.5,3.5),C(0.95,1.42,2.95),C(-0.25,1.5,-2.2),C(-0.35,1.53,-2.6),43);
  else if(kind==='ecu')camMove(t,li,C(0.95,1.85,3.6),C(0.72,1.78,2.85),C(-0.3,1.42,-2.0),C(-0.4,1.46,-2.3),42,0,34);
  else if(kind==='crane')camMove(t,li,C(0,3.6,6.2),C(0,2.15,4.6),C(0,1.7,-3.4),C(0,1.7,-3.8),50);
  else if(kind==='whip')whipCam(t,li,C(sp==='skeptic'?0.55:-0.55,1.55,3.8),C(sp==='skeptic'?-0.55:0.55,1.5,3.65),C(sp==='skeptic'?0.12:-0.12,1.5,-2.0),C(sp==='skeptic'?-0.1:0.1,1.5,-2.1),li%2?0.05:-0.05);
  else if(kind==='dolly')camMove(t,li,C(0,2.3,6.4),C(0,3.0,7.6),C(0.1,1.6,-3.2),C(0.1,1.55,-3.7),50,0.045,38);
  else camMove(t,li,C(0,2.0,5.9),C(0,3.1,7.4),C(0,1.75,-3.2),C(0,1.7,-4.0),50,0,39);
  shadowR=kind==='crane'||kind==='payoff'||kind==='dolly'?16:12;
  if(sp==='skeptic')bangAt=headC(skeptic).add(V(0.34,0.52,0));
  cardAt=[CARDS[li],li===0?288:292,CARDS[li].length>22?58:li===0?88:76,li%3===0?'#ffe36b':li%3===1?'#ffffff':'#7fe8d8'];
 };
}
for(let li=0;li<34;li++)shot(li,makeShot(li));
const out2=document.createElement('canvas');out2.width=WW;out2.height=HH;const og=out2.getContext('2d');
const backOut=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ALLW=FL.flatMap(l=>l.words);
const KEYWORDS=new Set(['ice','desert','electricity','burning','because','radiate','space','yakhchal','pit','oven','winter','summer','persian','hundred','bce','refrigerators','pools','froze','night','shade','qanat','freezer','heat','sky','blocks','sunrise','straw','five','thousand','cubic','metres','olympic','sarooj','two','sand','clay','lime','egg','goat','hair','ash','centuries','warm','cone','chimney','cold','fifteen','twenty','degrees','cooler','shadow','windcatchers','faloodeh','rosewater','frozen','refrigerator','subscribe']);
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
 if(talking(li,t)){if(sp==='builder'&&builder.root.visible)face(builder,'talk');if(sp==='skeptic'&&skeptic.root.visible)face(skeptic,'talk')}
 ALL.forEach(c=>{c.root.updateMatrixWorld(true);SR.updateLimbs(c)});
 sparkles.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*1.7+o.ph*6.28)*0.05});
 const f=focus.clone();sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUNDIR,55);
 const sc=sun.shadow.camera;sc.left=sc.bottom=-shadowR;sc.right=sc.top=shadowR;sc.near=1;sc.far=130;sc.updateProjectionMatrix();
 post.bokeh.enabled=false;U.uTime.value=t;post.render();
 og.clearRect(0,0,WW,HH);og.drawImage(canvas,0,0);
 cardDraw(t);bangDraw(t);caption(t);
 return out2.toDataURL('image/jpeg',0.92);
}
window.DUR=DUR;window.frame=render;window.FL=FL;window.ready=true;
