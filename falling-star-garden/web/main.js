
// Video 355 Falling Star Garden — bean-head kartu di dunia 3D penuh, malam terang hangat.
// Shadow 4096, ACES, PBR prop, contact blob, glow hanya bintang/lampu, camera flight koridor blend.
import * as THREE from './lib/three.module.js';
import { rick } from './rick.js';
import { SHOTS, WORDS, TOTAL, DUR } from './story.js';
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(1080,1920,false);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.85;
const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x46508a,42,125);
const camera=new THREE.PerspectiveCamera(43,1080/1920,0.08,400);
const rnd=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mat=(c,r=0.82,m=0,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0x000000,emissiveIntensity:e});
const M={grass:mat(0x4d9459,.95),path:mat(0xd9b98a,.95),plaza:mat(0xc9a06b,.95),street:mat(0x707a8c,.9),
 trunk:mat(0x6a4a32,.95),leaf:mat(0x3f8a4a,.9),leaf2:mat(0x5da653,.9),pine:mat(0x2e6b4f,.9),
 cream:mat(0xf2e3c2,.85),teal:mat(0x1f7a8c,.5,.25),white:mat(0xf6f2ea,.45,.1),brass:mat(0xc49a58,.3,.9),
 steel:mat(0xc8ccd2,.28,.9),iron:mat(0x3c4048,.45,.8),lens:mat(0xbfe8ff,.15,.2,.55),
 win:mat(0xffc46b,.4,0,1.25),lamp:mat(0xffd98a,.4,0,1.5),star:mat(0xffd94e,.35,.1,1.35),
 roofR:mat(0xb84a3c,.85),roofB:mat(0x3c5a8c,.85),roofT:mat(0x2e7a72,.85),wood:mat(0x8a623e,.9),
 stone:mat(0x9aa0aa,.95),glass:new THREE.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:.32,roughness:.15,metalness:.1})};
function add(parent,geo,material,x=0,y=0,z=0,cast=true,recv=true){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=recv;parent.add(o);return o;}
const box=(p,w,h,d,m,x,y,z,c=true)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,c);
const cyl=(p,rt,rb,h,m,x,y,z,seg=14,c=true)=>add(p,new THREE.CylinderGeometry(rt,rb,h,seg),m,x,y,z,c);
const sph=(p,r,m,x,y,z,c=true)=>add(p,new THREE.SphereGeometry(r,18,14),m,x,y,z,c);
const cone=(p,r,h,m,x,y,z,seg=14,c=true)=>add(p,new THREE.ConeGeometry(r,h,seg),m,x,y,z,c);
// langit gradien + bintang + bulan + awan
const sky=new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v; void main(){float h=normalize(v).y; vec3 top=vec3(.30,.38,.70); vec3 mid=vec3(.50,.53,.82); vec3 hor=vec3(.98,.68,.45); vec3 c=h>.25?mix(mid,top,smoothstep(.25,.85,h)):mix(hor,mid,smoothstep(-.05,.25,h)); gl_FragColor=vec4(c,1.);}'}));
scene.add(sky);
{const n=900,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(i)*6.283,e=0.18+rnd(i+99)*1.25,r=165;pos.set([Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xfff2c8,size:1.6,sizeAttenuation:false,fog:false})));}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'rgba(255,230,160,1)');gr.addColorStop(.35,'rgba(255,200,90,.55)');gr.addColorStop(1,'rgba(255,190,80,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);return t;})();
const glowReg=[];function glow(parent,s,x,y,z,op=.85){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));
 sp.scale.set(s,s,1);sp.position.set(x,y,z);parent.add(sp);glowReg.push([sp,op]);return sp;}
const moon=sph(scene,7,mat(0xfff3d0,.6,0,.9),-62,58,-120,false); glow(scene,30,-62,58,-118,.42);
for(let i=0;i<14;i++){const cl=new THREE.Group();const cm=mat(0x8a90c8,.95);cm.transparent=true;cm.opacity=.75;
 for(let j=0;j<4;j++){const s=sph(cl,2.4+rnd(i*7+j)*2,cm,j*2.6-4,rnd(j+i)*.8,0,false);s.scale.y=.42;}
 cl.position.set(-70+rnd(i+5)*140,34+rnd(i+9)*22,-70-rnd(i)*50);scene.add(cl);}
// cahaya
scene.add(new THREE.HemisphereLight(0xbcd0ff,0x7a6248,1.02));
const sun=new THREE.DirectionalLight(0xffd9a8,2.1);sun.position.set(-20,30,14);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;
sun.shadow.camera.far=90;sun.shadow.bias=-0.0004;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);
const rim=new THREE.DirectionalLight(0x8ab8ff,.75);rim.position.set(24,16,-20);scene.add(rim);
const warm=(x,y,z,i=55,d=20)=>{const p=new THREE.PointLight(0xffc478,i,d,1.8);p.position.set(x,y,z);scene.add(p);return p;};
warm(0,3.2,1,60,22);warm(8,4,-15,70,26);warm(-16,6,-12,45,24);warm(16,3.4,12,40,18);warm(-10.5,2.8,5.8,52,20);warm(15.5,3.0,6.8,46,20);
// tanah, jalan, plaza, taman
const ground=add(scene,new THREE.CircleGeometry(78,48),M.grass,0,0,0,false);ground.rotation.x=-Math.PI/2;
box(scene,58,.06,4.6,M.street,4,.03,5,false);box(scene,4.6,.06,52,M.street,8,.03,-6,false);
const plaza=cyl(scene,8.5,8.5,.09,M.plaza,8,.045,-15,36,false);
box(scene,15,.07,2.2,M.path,0,.035,2.6,false);box(scene,2.2,.07,13,M.path,1.6,.035,-2,false);
for(let i=0;i<9;i++)box(scene,1.5,.1,1.1,M.stone,-5+i*1.35,.05,4.4,false);
// pagar taman + bedeng bunga + tomat
for(let i=0;i<16;i++){box(scene,.12,1,.12,M.wood,-7.5+i,0.5,5.6);box(scene,.12,1,.12,M.wood,-7.5+i,0.5,-5.6);}
box(scene,16,.14,.12,M.wood,0,.82,5.6);box(scene,16,.14,.12,M.wood,0,.82,-5.6);
for(let i=0;i<7;i++){box(scene,.12,1,.12,M.wood,-7.5,0.5,-4.5+i*1.5);box(scene,.12,1,.12,M.wood,7.5,0.5,-4.5+i*1.5);}
const flowerCols=[0xe86a9a,0xffd94e,0xe2453c,0x9a7ae8,0xffffff];
{const inst=new THREE.InstancedMesh(new THREE.SphereGeometry(.065,8,6),mat(0xffffff,.8),260);const d=new THREE.Object3D();const col=new THREE.Color();
 for(let i=0;i<260;i++){const inG=i<170;d.position.set(inG?-7+rnd(i)*14:-30+rnd(i)*62,.13,inG?-5+rnd(i+40)*10:-26+rnd(i+40)*46);
  d.scale.setScalar(.7+rnd(i+7)*.6);d.updateMatrix();inst.setMatrixAt(i,d.matrix);inst.setColorAt(i,col.setHex(flowerCols[i%5]));}
 inst.castShadow=false;scene.add(inst);
 const grassI=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.3,5),M.leaf2,500);
 for(let i=0;i<500;i++){d.position.set(-34+rnd(i+300)*70,.14,-30+rnd(i+700)*58);d.scale.setScalar(.8+rnd(i)*1.3);d.rotation.set((rnd(i)-.5)*.3,0,(rnd(i+2)-.5)*.3);d.updateMatrix();grassI.setMatrixAt(i,d.matrix);}
 scene.add(grassI);}
for(let i=0;i<6;i++){const x=-5.5+i*1.15;cyl(scene,.035,.035,1.7,M.wood,x,.85,-4.2,6);
 for(let j=0;j<5;j++){sph(scene,.3,M.leaf,x+(rnd(i*9+j)-.5)*.6,.6+j*.28,-4.2+(rnd(j+i)-.5)*.4);sph(scene,.11,mat(0xe2453c,.55),x+.28,.7+j*.26,-3.95,false);}}
// rumah
const houseCols=[0xf2d8b8,0xe8b8c8,0xb8d8e8,0xc8e8b8,0xf2e8a8,0xe8c8a8,0xd8c8f0];
function house(x,z,ry,s=1,ci=0,sign=null){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);scene.add(g);
 box(g,4.4,3.1,3.8,mat(houseCols[ci%7],.88),0,1.55,0);
 const roof=cone(g,3.55,1.9,[M.roofR,M.roofB,M.roofT][ci%3],0,4.05,0,4);roof.rotation.y=Math.PI/4;roof.scale.set(1.18,1,1.02);
 box(g,.9,1.7,.14,M.wood,0,.85,1.94);sph(g,.07,M.brass,.32,.9,2.04,false);
 for(const wx of[-1.35,1.35]){box(g,.95,1.05,.1,M.cream,wx,1.85,1.92,false);box(g,.78,.88,.12,M.win,wx,1.85,1.94,false);
  box(g,.07,.88,.13,M.wood,wx,1.85,1.96,false);box(g,.78,.07,.13,M.wood,wx,1.85,1.96,false);}
 box(g,.55,1.1,.55,M.stone,1.45,4.35,-.7);
 if(sign){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');
  q.fillStyle='#3c2a1e';q.fillRect(0,0,512,128);q.fillStyle='#ffd98a';q.font='bold 58px Georgia';q.textAlign='center';q.fillText(sign,256,84);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const p=add(g,new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:t}),0,3.05,1.98,false,false);}
 return g;}
for(let i=0;i<30;i++){const a=i/30*6.283+.12,r=31+rnd(i+3)*13;const x=Math.cos(a)*r,z=Math.sin(a)*r*.82-2;
 house(x,z,-a+Math.PI/2,.95+rnd(i)*.5,i);}
house(22,-8,-.5,1.25,0,'BAKERY');house(16,12,Math.PI,1.2,3,"BRAM'S SHOP");house(-11,10.5,Math.PI,1.15,1);
house(-20,4,1.1,1.05,2);house(24,4,-1.2,1.05,4);house(-4,-22,.2,1.1,5);house(20,-20,-.3,1.1,6);
// observatorium
{const g=new THREE.Group();g.position.set(-16,0,-12);scene.add(g);
 cyl(g,4.2,4.5,4.6,M.cream,0,2.3,0,28);cyl(g,4.55,4.55,.35,M.stone,0,.18,0,28);
 const dome=add(g,new THREE.SphereGeometry(4.35,28,16,0,6.283,0,1.62),M.teal,0,4.6,0);
 box(g,1.15,3.6,.5,mat(0x14203c,.6),0,6.1,3.95);box(g,1.3,2.2,.16,M.wood,0,1.1,4.42);
 for(let i=0;i<5;i++){const a=-.9+i*.45;box(g,.7,.9,.12,M.win,Math.sin(a)*4.28,2.6,Math.cos(a)*4.28,false).rotation.y=a;}
 glow(g,7,0,8.6,0,.35);}
// pohon + lampu + batu
function tree(x,z,s=1,pine=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
 cyl(g,.16,.24,1.7,M.trunk,0,.85,0,8);
 if(pine){cone(g,1.25,2.6,M.pine,0,2.9,0,12);cone(g,.9,2,M.pine,0,4.2,0,12);}
 else{sph(g,1.35,M.leaf,0,2.8,0);sph(g,.95,M.leaf2,-.85,2.25,.3);sph(g,.9,M.leaf,.85,2.35,-.25);}}
const camPts=[];for(const s of SHOTS){camPts.push(s.cam);camPts.push(s.look);for(const c of s.cast)camPts.push([c[1],0,c[2]]);}
for(let i=0;i<54;i++){const a=rnd(i+21)*6.283,r=13+rnd(i+31)*30;const x=Math.cos(a)*r,z=Math.sin(a)*r*.8;
 if(Math.abs(x)<9&&Math.abs(z)<7)continue;
 if(camPts.some(p=>Math.hypot(p[0]-x,p[2]-z)<5))continue;
 tree(x,z,.85+rnd(i)*.8,i%3==0);}
tree(-6.6,-4.6,1.15);tree(7.6,-5.2,1.0);tree(-13.5,6.5,1.1,true);tree(15,-9,1.05);
function lamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 cyl(g,.06,.09,2.7,M.iron,0,1.35,0,8);sph(g,.24,M.lamp,0,2.85,0,false);cone(g,.4,.35,M.iron,0,3.18,0,10);glow(g,2.1,0,2.85,0,.55);}
for(let i=0;i<16;i++){const a=i/16*6.283;const lx=Math.cos(a)*11.5,lz=Math.sin(a)*10.5-2;if(camPts.some(p=>Math.hypot(p[0]-lx,p[2]-lz)<4.2))continue;lamp(lx,lz);}
lamp(-8.5,-6.5);lamp(9.5,7.5);lamp(-3,-9);lamp(14,-11);
for(let i=0;i<26;i++){const r=sph(scene,.3+rnd(i)*.55,M.stone,-30+rnd(i+80)*62,.18,-26+rnd(i+90)*48);r.scale.y=.55;}
// teleskop refraktor equatorial (ref: tabung, objektif+dew shield, finder, diagonal+eyepiece, rings, mount, counterweight, tripod+tray)
function telescope(x,z,ry,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);scene.add(g);
 for(let i=0;i<3;i++){const a=i/3*6.283;const leg=cyl(g,.045,.06,1.75,M.steel,Math.cos(a)*.42,.82,Math.sin(a)*.42,8);
  leg.rotation.z=Math.cos(a)*.42;leg.rotation.x=-Math.sin(a)*.42;}
 cyl(g,.5,.5,.07,M.wood,0,.62,0,18);
 const mount=new THREE.Group();mount.position.y=1.62;mount.rotation.z=.62;g.add(mount);
 box(mount,.34,.5,.34,M.iron,0,0,0);
 const cw=cyl(mount,.035,.035,1.05,M.steel,0,-.72,0,8);cyl(mount,.21,.21,.3,M.iron,0,-1.12,0,16);
 const tube=new THREE.Group();tube.position.set(0,.34,0);tube.rotation.z=-.18;mount.add(tube);
 const body=cyl(tube,.17,.17,2.15,M.white,0,0,0,20);body.rotation.z=Math.PI/2;
 const shield=cyl(tube,.23,.2,.5,M.teal,1.28,0,0,20);shield.rotation.z=Math.PI/2;
 const lens=cyl(tube,.19,.19,.05,M.lens,1.52,0,0,20);lens.rotation.z=Math.PI/2;glow(tube,1.1,1.58,0,0,.5);
 for(const rx of[-.62,.55]){const ring=add(tube,new THREE.TorusGeometry(.19,.035,8,22),M.brass,rx,0,0);ring.rotation.y=Math.PI/2;}
 const finder=cyl(tube,.055,.055,.72,M.teal,.42,.3,0,12);finder.rotation.z=Math.PI/2;
 box(tube,.08,.16,.08,M.iron,.15,.2,0);box(tube,.08,.16,.08,M.iron,.68,.2,0);
 const foc=cyl(tube,.09,.09,.34,M.iron,-1.2,0,0,12);foc.rotation.z=Math.PI/2;
 box(tube,.16,.3,.16,M.iron,-1.42,-.12,0);
 const eye=cyl(tube,.06,.075,.3,M.iron,-1.42,-.4,0,12);
 sph(tube,.075,M.brass,-1.15,-.2,.16,false);sph(tube,.075,M.brass,-1.15,-.2,-.16,false);
 return g;}
const heroScope=telescope(-1.9,-1.1,.5,1.18);
telescope(4.1,.1,-.4,1.0);telescope(-4.6,2.2,.9,.9);telescope(6.5,-13.5,.3,.95);telescope(9.5,-17.5,-.6,.95);
telescope(4.5,-17.8,1.1,.9);telescope(12,-14.2,-1.0,.9);telescope(-7,-6,.7,.9);telescope(14,8,-.8,.9);telescope(-13,-6,1.2,.95);
// papan taman
{const c=document.createElement('canvas');c.width=1024;c.height=256;const q=c.getContext('2d');
 q.fillStyle='#2e4a3a';q.fillRect(0,0,1024,256);q.strokeStyle='#ffd98a';q.lineWidth=10;q.strokeRect(14,14,996,228);
 q.fillStyle='#fff3d0';q.font='bold 92px Georgia';q.textAlign='center';q.fillText('FALLING STAR',512,112);q.fillText('GARDEN',512,216);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 box(scene,.16,1.7,.16,M.wood,-3.4,.85,5.9);box(scene,.16,1.7,.16,M.wood,-.6,.85,5.9);
 const p=add(scene,new THREE.PlaneGeometry(3.6,.9),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}),-2,1.85,5.9,false,false);}
// bintang 5 titik
function starMesh(s,glowOp=.30){const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.283-Math.PI/2,r=i%2?0.46:1;
 const x=Math.cos(a)*r,y=Math.sin(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y);}sh.closePath();
 const g=new THREE.Group();const m=add(g,new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05}),M.star,0,0,-.11);
 g.scale.setScalar(s);g.userData.base=s;g.userData.glow=glow(g,glowOp<.1?1.9:2.6,0,0,.2,glowOp);g.userData.glowOp=glowOp;scene.add(g);return g;}
const star1=starMesh(.62,.38);
const gardenStars=[];
const gsPos=[[-4.5,1.0,3.6],[-2.2,.9,4.3],[3.4,.95,4.2],[5.6,1.05,2.8],[-5.8,.9,-2.5],[5.9,.9,-3.4],[2.6,.85,-4.6],[-3.6,.85,-4.4]];
for(const [x,y,z] of gsPos){cyl(scene,.3,.38,.55,mat(0xb85c38,.85),x,.28,z,12);const st=starMesh(.3);st.position.set(x,y,z);gardenStars.push(st);}
const lanterns=[];
for(let i=0;i<8;i++){const x=-6+i*1.75,z=5.0;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 cyl(g,.05,.07,1.5,M.iron,0,.75,0,8);box(g,.5,.62,.5,M.glass,0,1.72,0,false);cone(g,.45,.3,M.teal,0,2.18,0,4);
 const st=starMesh(.17);st.position.set(x,1.72,z);lanterns.push(st);}
const rainStars=[];for(let i=0;i<70;i++){const st=starMesh(.13+rnd(i)*.09,.07);rainStars.push(st);}
const jarStars=[];for(let i=0;i<6;i++){const x=5.5+i*1.15;cyl(scene,.3,.3,.62,M.glass,x,.32,-11.6,14,false);
 const st=starMesh(.17);st.position.set(x,.38,-11.6);jarStars.push(st);}
// bunting festival
for(let i=0;i<28;i++){const a=i/28*6.283;const f=cone(scene,.22,.5,mat(flowerCols[i%5],.8),8+Math.cos(a)*7.6,3.6+Math.sin(i*2.2)*.18,-15+Math.sin(a)*7.6,4,false);f.rotation.x=Math.PI;}
// karakter kartu bean-head
const OUTFITS={
 M:{hat:'beanie',hatCol:'#243a7a',outfit:'hoodie',top:'#3a4a9a',shirt:'#ffd94e',pants:'#2e3a5c',glasses:'round',shoes:'#24222a'},
 B:{hat:'fedora',hatCol:'#7a5230',band:'#159a8c',outfit:'overalls',top:'#c8642e',pants:'#5d86b8',shoes:'#2b2118'},
 K:{kid:true,hat:'cap',hatCol:'#d92b2b',outfit:'school',top:'#ffffff',pants:'#3b5b9a',backpack:'#2e9a5c',shoes:'#222'},
 G:{hairStyle:'long',hair:'#e8e2d8',outfit:'tee',top:'#9a5fb8',pants:'#5a3a7a',shoes:'#333'},
 X1:{hairStyle:'bun',hair:'#1e1714',outfit:'tee',top:'#e86a9a',pants:'#7a3a6a',shoes:'#333'},
 X2:{hat:'straw',outfit:'hoodie',top:'#3fa8d8',pants:'#333a4a',shoes:'#333'},
 X3:{hairStyle:'curly',hair:'#241a14',outfit:'tee',top:'#4f9a5c',pants:'#e86a9a',shoes:'#333'}};
const CW=1200,CH=2000,CM=2.25;
const cardGeo=new THREE.PlaneGeometry(CM*.6,CM);cardGeo.translate(0,CM/2-CM*.025,0);
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(10,8,24,.72)');gr.addColorStop(1,'rgba(10,8,24,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
class Card{constructor(){this.c=document.createElement('canvas');this.c.width=CW;this.c.height=CH;this.g=this.c.getContext('2d');
 this.t=new THREE.CanvasTexture(this.c);this.t.colorSpace=THREE.SRGBColorSpace;this.t.anisotropy=4;
 this.mat=new THREE.MeshBasicMaterial({map:this.t,transparent:true,alphaTest:.02,side:THREE.DoubleSide});
 this.mesh=new THREE.Mesh(cardGeo,this.mat);this.mesh.castShadow=true;
 this.mesh.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:this.t,alphaTest:.5});
 this.blob=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.62),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));
 this.blob.rotation.x=-Math.PI/2;this.blob.position.y=.02;this.blob.renderOrder=1;
 scene.add(this.mesh);scene.add(this.blob);this.key='';}
 draw(key,fn){if(key===this.key)return;this.key=key;const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH);
  g.setTransform(CW/600,0,0,CH/1000,0,0);fn(g);this.t.needsUpdate=true;}}
const cards=[];const getCard=i=>cards[i]||(cards[i]=new Card());
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const lerp=(a,b,t)=>a+(b-a)*t;const lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function talkAt(sp,t){for(const w of WORDS)if(w[0]===sp&&t>=w[1]&&t<=w[2])return .55+.45*Math.sin(t*26);return 0;}
function shotAt(t){let s=SHOTS[SHOTS.length-1];for(const x of SHOTS)if(t<x.b){s=x;break;}return s;}
function camPose(s,k){const push=.10*k;const pos=lerp3(s.cam,s.look,push*.55);
 const ang=(k-.5)*.10;const dx=pos[0]-s.look[0],dz=pos[2]-s.look[2];
 const ca=Math.cos(ang),sa=Math.sin(ang);
 return {pos:[s.look[0]+dx*ca-dz*sa,pos[1]+Math.sin(k*3.14)*.22,s.look[2]+dx*sa+dz*ca],look:s.look};}
const SHOT_EXP_RAW=[0.953, 0.816, 0.619, 0.838, 0.922, 0.677, 0.901, 0.779, 0.38, 1.5, 1.05, 0.85, 0.724, 0.664, 0.862, 0.48, 1.22, 1.22, 0.66, 1.019, 1.293, 1.147, 0.85, 0.95, 0.8, 0.749, 0.759, 1.062, 0.95, 0.968, 0.781, 0.771, 1.6, 1.75, 0.8, 0.859];
// PERBAIKAN 355: preset exposure disamakan + blend lintas transisi (lightAt) agar luma jump/dtk <=40.
// Akar lama: SHOT_EXP ekstrem 0.45 -> 1.6 (shot15->16) + glow bintang .8 pop-in = flash 41-52/dtk.
const SHOT_EXP=(()=>{const a=SHOT_EXP_RAW.map(v=>Math.max(.48,Math.min(1.45,v)));
 for(let p=0;p<3;p++){for(let i=1;i<a.length;i++)a[i]=Math.max(a[i-1]/1.5,Math.min(a[i-1]*1.5,a[i]));
  for(let i=a.length-2;i>=0;i--)a[i]=Math.max(a[i+1]/1.5,Math.min(a[i+1]*1.5,a[i]));}return a;})();
function lightAt(t){const s=shotAt(t),idx=SHOTS.indexOf(s);
 if(idx>0&&t<SHOTS[idx].a+1.0)return lerp(SHOT_EXP[idx-1],SHOT_EXP[idx],smooth((t-(SHOTS[idx].a-1.0))/2.0));
 if(idx<SHOTS.length-1&&t>SHOTS[idx].b-1.0)return lerp(SHOT_EXP[idx],SHOT_EXP[idx+1],smooth((t-(SHOTS[idx].b-1.0))/2.0));
 return SHOT_EXP[idx];}
window.renderFrame=(f)=>{
 const t=Math.min(f/30,DUR-.001);const s=shotAt(t);const idx=SHOTS.indexOf(s);
 const k=clamp((t-s.a)/Math.max(.01,s.b-s.a));
 let pose=camPose(s,k);
 if(idx>0&&t-s.a<.38){const u=smooth((t-s.a)/.38);const prev=camPose(SHOTS[idx-1],1);
  const dist=Math.hypot(pose.pos[0]-prev.pos[0],pose.pos[2]-prev.pos[2]);
  const p=lerp3(prev.pos,pose.pos,u);p[1]+=Math.sin(u*Math.PI)*Math.min(4.6,dist*.34);
  p[1]=Math.max(p[1],3.0);pose={pos:p,look:lerp3(prev.look,pose.look,u)};}
 camera.position.set(...pose.pos);camera.lookAt(...pose.look);
 const exp=lightAt(t);
 renderer.toneMappingExposure=0.85*exp;
 camera.fov=42+(idx%4);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 heroScope.rotation.y=.5+Math.sin(t*.35)*.07;
 // bintang pertama: jatuh -> taman -> naik jadi penunjuk observatorium
 const riseA=SHOTS[30].a,riseB=SHOTS[33].b;
 if(t<3.6){const u=smooth(t/3.6);star1.position.set(lerp(3.1,1.7,u),lerp(5.4,.72,u*u),lerp(-3.6,.9,u));}
 else if(t<riseA){star1.position.set(1.7,.72+Math.abs(Math.sin(t*2.1))*.07,.9);}
 else{const u=smooth((t-riseA)/(riseB-riseA));
  star1.position.set(lerp(1.7,-16,u),lerp(.72,12.6,Math.pow(u,.8))+Math.sin(u*Math.PI)*2.2,lerp(.9,-12,u));}
 star1.rotation.y=t*.7;star1.rotation.z=Math.sin(t*1.7)*.14;
 const pulse=1+Math.sin(t*3.2)*.03;star1.scale.setScalar(.62*pulse);star1.userData.glow.material.opacity=star1.userData.glowOp*smooth((camera.position.distanceTo(star1.position)-2.5)/6.0);
 gardenStars.forEach((st,i)=>{const u=clamp((t-(SHOTS[7].a+i*2.4))/1.2);st.visible=u>0;st.userData.glow.material.opacity=st.userData.glowOp*smooth((camera.position.distanceTo(st.position)-2.5)/6.0);st.scale.setScalar(st.userData.base*(.25+.75*smooth(u)));st.rotation.y=t*.8+i;st.position.y=gsPos[i][1]+Math.sin(t*2+i)*.05;});
 lanterns.forEach((st,i)=>{const u=clamp((t-(SHOTS[14].a+i*.5))/1.0);st.visible=u>0;st.scale.setScalar(st.userData.base*(.25+.75*smooth(u)));st.rotation.y=-t*.9+i;});
 jarStars.forEach((st,i)=>{const u=clamp((t-(SHOTS[26].a+i*.25))/1.2);st.visible=u>0;st.scale.setScalar(st.userData.base*(.25+.75*smooth(u)));st.rotation.y=t+i;});
 const rainRamp=smooth((t-SHOTS[19].a)/1.5)*smooth((SHOTS[29].b-t)/1.5);const raining=rainRamp>.02;
 rainStars.forEach((st,i)=>{st.visible=raining;if(!raining)return;
  const fall=((t*(.55+rnd(i+4)*.4)+rnd(i)*11)%11);
  st.position.set(-14+rnd(i+11)*36,11.5-fall,-20+rnd(i+23)*30);const _cd=camera.position.distanceTo(st.position);st.visible=_cd>1.4;st.scale.setScalar(st.userData.base*(.3+.7*rainRamp)*smooth((_cd-1.4)/2.4));st.rotation.y=t*1.4+i;st.rotation.z=Math.sin(t*2+i)*.3;});
 // aktor
 let cast=[...s.cast];
 if(s.mode==='festival'||s.mode==='rain'||s.mode==='jars'){
  cast.push(['X1',2.5,-12.5,.9,'laugh','up','wave'],['X2',13.5,-17.5,.9,'grin','wave','up'],['X3',8,-19.5,.9,'laugh','up','up']);}
 if(s.mode==='town')cast.push(['X1',10,-3,.9,'smile','point','wave'],['X2',-9,3,.9,'laugh','up','up']);
 cards.forEach(c=>{c.mesh.visible=c.blob.visible=false;});
 cast.forEach((a,i)=>{const [who,x,z,sc,expr,L,R]=a;const c=getCard(i);
  const talk=(s.sp===who)?talkAt(who,t):0;
  const blink=(Math.sin(t*1.35+i*2.4)>.965)?1:0;
  const bob=Math.abs(Math.sin(t*2.6+i*1.7))*.035;
  const opts={expr,look:Math.sin(t*.7+i)*.35,L,R,headTilt:Math.sin(t*.9+i*2)*3.2,blink,talk,pose:'stand',weight:1.38};
  const key=JSON.stringify([who,opts]);
  c.draw(key,g=>{g.translate(300,978);g.scale(1.32,1.32);rick(g,OUTFITS[who],opts);});
  c.mesh.visible=true;c.mesh.position.set(x,bob,z);c.mesh.scale.setScalar(sc);
  c.mesh.rotation.set(0,Math.atan2(camera.position.x-x,camera.position.z-z),0);
  c.blob.visible=true;c.blob.position.set(x,.02,z);c.blob.scale.setScalar(sc);});
 const _gv=new THREE.Vector3();for(const [sp,op] of glowReg){sp.getWorldPosition(_gv);const _d=camera.position.distanceTo(_gv);sp.material.opacity=op*smooth((_d-2.0)/5.0);} renderer.render(scene,camera);return true;};
window.TOTAL=TOTAL;window.ready=true;
