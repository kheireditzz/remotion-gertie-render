// platypus Video 143 — sungai Australia 3D penuh: eucalyptus, pakis, batu,
// air hijau-biru, platipus ref foto nyata (badan cokelat gelap ramping, paruh
// abu lebar pipih lubang hidung dekat ujung, mata kecil, ekor pipih lebar,
// kaki berselaput gelap). Cutaway burrow: telur + bayi + pori susu.
// Paruh: titik elektroreseptor + cincin sinyal ke udang. Taji jantan closeup.
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.55,metalness:0.05,...o});
function mesh(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0){const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;return q;}
const box=(w:number,h:number,d:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(a:number,b:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=20)=>mesh(new THREE.CylinderGeometry(a,b,h,s),m,x,y,z);
const sph=(r:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.SphereGeometry(r,28,20),m,x,y,z);
const cone=(r:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=16)=>mesh(new THREE.ConeGeometry(r,h,s),m,x,y,z);
const tube=(p:[number,number,number][],r:number,m:THREE.Material)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),28,r,10,false),m);
const rng=(seed:number)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};};
const ell=(r:number,m:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const q=sph(r,m,x,y,z);q.scale.set(sx,sy,sz);return q;};
export function textPlane(text:string,w:number,h:number,bg="#ffffff",fg="#1a2a12",sub="",accent="#0a7a9a"){
 const cv=document.createElement("canvas");cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext("2d")!;
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=accent;g.fillRect(0,0,cv.width,cv.height*0.14);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";const lines=text.split("\n");
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.60),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial, sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial, sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#0a7a9a"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#4a3a26",{roughness:0.8}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#4a3a26"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function gumTree(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const bark=std("#c9bda6",{roughness:0.9}),bark2=std("#9a8a72",{roughness:0.95});
 const trunk=cyl(0.14,0.24,3.0,bark,0,1.5,0,14);trunk.rotation.z=(R()-0.5)*0.12;g.add(trunk);
 for(let i=0;i<4;i++){const patch=ell(0.16,bark2,(R()-0.5)*0.3,0.6+i*0.65,0.16,0.7,1.6,0.35);g.add(patch);}
 for(let i=0;i<5;i++){const a=R()*6.28;g.add(tube([[0,2.2+R()*0.5,0],[Math.cos(a)*0.8,3.0+R()*0.4,Math.sin(a)*0.8],[Math.cos(a)*1.3,3.5+R()*0.4,Math.sin(a)*1.3]],0.05,bark));}
 const gr=["#5a8a5e","#6a9a68","#4c7a52","#7aaa72"];
 for(let i=0;i<10;i++){const a=R()*6.28,rr=R()*1.15;g.add(ell(0.55+R()*0.38,std(gr[i%4],{roughness:0.9}),Math.cos(a)*rr,3.5+R()*0.9,Math.sin(a)*rr,1.2,0.75,1.2));}return g;}
function fern(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 for(let i=0;i<9;i++){const a=i/9*6.28+R()*0.4;
  g.add(tube([[0,0.02,0],[Math.cos(a)*0.34,0.42+R()*0.2,Math.sin(a)*0.34],[Math.cos(a)*0.72,0.30+R()*0.18,Math.sin(a)*0.72]],0.035,std(i%2?"#3a8a44":"#4ca653",{roughness:0.75})));
  for(let k=1;k<=4;k++){const leaf=ell(0.09,std("#57b25e",{roughness:0.75}),Math.cos(a)*0.17*k,0.16+k*0.085,Math.sin(a)*0.17*k,1.7,0.32,0.7);leaf.rotation.y=-a;g.add(leaf);}}return g;}
function reed(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 for(let i=0;i<7;i++){const dx=(R()-0.5)*0.3,dz=(R()-0.5)*0.3,h=0.8+R()*0.7;
  const st=cyl(0.016,0.024,h,std(i%2?"#4c9a52":"#67b86a",{roughness:0.8}),dx,h/2,dz,6);st.rotation.z=(R()-0.5)*0.22;g.add(st);
  if(i%3===0)g.add(cyl(0.045,0.045,0.30,std("#6a4a2c",{roughness:0.9}),dx,h+0.1,dz,10));}return g;}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1432026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#bfe8f2");grad.addColorStop(0.45,"#9ad8c8");grad.addColorStop(1,"#4c9a72");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,7,-13);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 for(let i=0;i<6;i++){const ray=mesh(new THREE.ConeGeometry(0.55+R()*0.5,11,12,1,true),
  new THREE.MeshBasicMaterial({color:"#fff2c8",transparent:true,opacity:0.10,depthWrite:false,side:THREE.DoubleSide}),-5+i*2+R(),5.4,-4.5-R()*2);
  ray.rotation.z=0.32;ray.castShadow=false;ray.receiveShadow=false;root.add(ray);}
 // tepi sungai (foreground duo berdiri) + sungai di belakang
 const bank=mesh(new THREE.CircleGeometry(30,48),std("#55883e",{roughness:0.95}),0,0,-2);
 bank.rotation.x=-Math.PI/2;bank.castShadow=false;root.add(bank);
 const sand=mesh(new THREE.CircleGeometry(6.5,40),std("#a8905e",{roughness:0.95}),0,0.012,-1.4);
 sand.rotation.x=-Math.PI/2;sand.scale.set(1.4,0.55,1);sand.castShadow=false;root.add(sand);
 const waterM=std("#2e8a9a",{roughness:0.18,metalness:0.08,transparent:true,opacity:0.92});
 const water=box(26,0.10,7.5,waterM,0,0.30,-5.2);water.castShadow=false;root.add(water);
 const water2=box(26,0.08,3.2,std("#57b8c4",{roughness:0.15,transparent:true,opacity:0.85}),0,0.34,-3.4);water2.castShadow=false;root.add(water2);
 // riak permukaan
 for(let i=0;i<46;i++){const x=-6+R()*12,z=-6.5+R()*5.2;
  const rip=mesh(new THREE.TorusGeometry(0.10+R()*0.22,0.012,6,24),std("#dff6ff",{roughness:0.2,transparent:true,opacity:0.75}),x,0.40,z);
  rip.rotation.x=Math.PI/2;rip.scale.set(1.6,1,1);rip.castShadow=false;root.add(rip);}
 // batu sungai + kerikil
 const rockMats=["#8a8578","#6f7a6e","#9a9284"].map(c=>std(c,{roughness:0.95}));
 for(let i=0;i<52;i++){const x=-7+R()*14,z=-6+R()*8.5;if(Math.abs(x)<1.7&&z>-2.2&&z<1.8)continue;
  root.add(ell(0.12+R()*0.36,rockMats[i%3],x,z<-1.6?0.36:0.07,z,1.35,0.6,1));}
 for(let i=0;i<150;i++){const leaf=ell(0.06+R()*0.07,std(["#8a6a34","#a87a3a","#6a8a3e","#c49a4a"][i%4],{roughness:0.9}),-6+R()*12,0.03,-2.5+R()*5,1.8,0.16,0.9);
  leaf.rotation.y=R()*3.14;leaf.castShadow=false;root.add(leaf);}
 for(let i=0;i<200;i++){const x=-6.5+R()*13,z=-2.8+R()*6;if(Math.abs(x)<1.3&&z>-1.6&&z<1.5)continue;
  const h=0.22+R()*0.34;const blade=cone(0.028,h,std(i%3?"#4c9a44":"#67b854",{roughness:0.8}),x,h/2,z,6);
  blade.rotation.z=(R()-0.5)*0.35;blade.castShadow=false;root.add(blade);}
 const treePos:[number,number,number][]=[[-3.6,-3.6,1.25],[3.7,-3.7,1.3],[-2.2,-5.0,1.55],[2.3,-5.2,1.6],[-5.2,-2.4,1.1],[5.3,-2.5,1.15],[0,-6.4,1.85],[-4.4,-5.6,1.7],[4.5,-5.7,1.75],[-6.4,-4.4,1.5],[6.5,-4.5,1.55]];
 treePos.forEach(([x,z,s])=>root.add(gumTree(x,z,s,R)));
 for(let i=0;i<16;i++){const x=-6+R()*12,z=-4.8+R()*3.4;if(Math.abs(x)<2.0)continue;
  root.add(ell(0.42+R()*0.34,std(["#3e7a34","#4c8a3c","#35702e"][i%3],{roughness:0.9}),x,0.5,z,1.25,0.75,1.1));}
 const ferns:THREE.Group[]=[];
 const fernPos:[number,number,number][]=[[-2.3,-1.5,1.15],[2.45,-1.6,1.05],[-3.5,-0.5,0.95],[3.6,-0.6,1.0],[-1.85,0.85,0.8],[1.95,0.8,0.85],[-4.6,-2.4,1.3],[4.7,-2.5,1.35]];
 fernPos.forEach(([x,z,s])=>{const f=fern(x,z,s,R);ferns.push(f);root.add(f);});
 [[-2.7,-2.2],[2.8,-2.3],[-1.9,-2.6],[2.0,-2.7],[-4.0,-1.8],[4.1,-1.9]].forEach(([x,z])=>root.add(reed(x,z,1+R()*0.5,R)));
 const log=cyl(0.30,0.34,3.6,std("#6a4a30",{roughness:0.95}),-2.9,0.42,-2.7,18);
 log.rotation.z=Math.PI/2;log.rotation.y=0.3;root.add(log);
 const log2=cyl(0.24,0.28,3.0,std("#7a5638",{roughness:0.95}),3.1,0.40,-2.9,18);
 log2.rotation.z=Math.PI/2;log2.rotation.y=-0.25;root.add(log2);
 for(let i=0;i<30;i++){const x=-5.5+R()*11,z=-2.2+R()*4.5;if(Math.abs(x)<1.5&&z>-1.7&&z<1.5)continue;
  const stem=cyl(0.014,0.018,0.26,std("#3a7a34"),x,0.13,z,6);stem.castShadow=false;root.add(stem);
  const col=["#f2d84a","#f28ab8","#ffffff","#e87a4a"][i%4];
  for(let k=0;k<5;k++){const a=k*1.257;const petal=ell(0.045,std(col,{roughness:0.6}),x+Math.cos(a)*0.055,0.28,z+Math.sin(a)*0.055,1,0.4,1);petal.castShadow=false;root.add(petal);}
  root.add(sph(0.032,std("#e8a81e"),x,0.30,z));}
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<30;i++){const leaf=ell(0.045+R()*0.03,std(["#8a6a34","#6a8a3e","#c49a4a"][i%3],{roughness:0.8}),-4.5+R()*9,R()*4.2,-3.5+R()*4.5,1.8,0.18,0.9);
  leaf.castShadow=false;leaves.push(leaf);root.add(leaf);}
 // batang apung hero tempat platipus berenang di atas permukaan
 const heroLog=cyl(0.20,0.24,3.4,std("#5a4028",{roughness:0.95}),0,0.52,-1.30,18);heroLog.rotation.z=Math.PI/2;root.add(heroLog);
 for(let i=0;i<7;i++)root.add(ell(0.20,std("#4c8a44",{roughness:0.95}),-1.3+i*0.45,0.78,-1.25,1.3,0.35,1));
 // PLATIPUS HERO kepala kiri ekor kanan (ref Scottsdale/Museum)
 const beetle=new THREE.Group();beetle.position.set(0,0.78,0.45);beetle.scale.setScalar(0.60);beetle.rotation.z=0.10;root.add(beetle);
 const fur=std("#2e1f14",{roughness:0.62}),furL=std("#4a3421",{roughness:0.58}),furD=std("#1e140e",{roughness:0.66});
 const billM=std("#5a5a62",{roughness:0.42}),billL=std("#76767e",{roughness:0.38});
 beetle.add(ell(0.52,fur,0.05,0,0,1.55,0.62,0.88));               // badan ramping
 beetle.add(ell(0.48,furL,0.02,0.13,0.06,1.45,0.48,0.74));        // punggung cokelat muda basah
 beetle.add(ell(0.40,furD,0.10,-0.16,0,1.35,0.42,0.72));          // perut gelap
 for(let i=0;i<26;i++){const fx=-0.55+R()*1.25;beetle.add(ell(0.07,furL,fx,0.24-Math.abs(fx)*0.08,(R()-0.5)*0.55,1.8,0.35,0.8));} // guratan bulu basah
 // ekor pipih lebar (beaver tail)
 const tail=ell(0.42,furD,1.02,-0.02,0,1.35,0.30,0.95);tail.rotation.z=-0.06;beetle.add(tail);
 beetle.add(ell(0.36,fur,1.00,0.05,0,1.25,0.22,0.82));
 for(let i=0;i<8;i++)beetle.add(tube([[0.72,0.10,-0.28+i*0.08],[1.05,0.12,-0.30+i*0.085],[1.42,0.06,-0.26+i*0.075]],0.012,furL));
 const head=new THREE.Group();head.position.set(-0.72,0.06,0);beetle.add(head);
 head.add(ell(0.34,fur,0,0,0,1.15,0.72,0.92));
 head.add(ell(0.28,furL,-0.04,0.10,0.04,1.05,0.55,0.78));
 // paruh abu lebar pipih
 const bill=ell(0.30,billM,-0.48,-0.06,0,1.45,0.34,1.05);head.add(bill);
 head.add(ell(0.26,billL,-0.50,0.015,0,1.35,0.22,0.92));
 head.add(ell(0.20,billM,-0.30,0.05,0,0.9,0.45,1.02)); // pangkal paruh menebal
 for(const sz of[-1,1]){ // lubang hidung dekat ujung paruh (ref museum)
  head.add(ell(0.032,std("#14100e",{roughness:0.4}),-0.78,0.045,sz*0.085,1,0.55,1));
  head.add(ell(0.055,std("#0e1418",{roughness:0.15}),-0.16,0.10,sz*0.27,0.8,1,0.5)); // mata kecil
  head.add(sph(0.018,std("#ffffff"),-0.19,0.14,sz*0.30));
  const lid=ell(0.062,furD,-0.16,0.13,sz*0.275,0.85,0.55,0.5);head.add(lid); // kelopak (mata tertutup saat berburu)
 }
 // titik elektroreseptor di paruh (sparks)
 const sparks=new THREE.Group();head.add(sparks);
 for(let i=0;i<42;i++){const bx=-0.82+R()*0.62,bz=(R()-0.5)*0.52;
  const dot=sph(0.016,std(i%2?"#ffe14d":"#7fd4ff",{roughness:0.2,emissive:i%2?"#a86a08":"#0e4a66",emissiveIntensity:0.9}),bx,0.055-Math.abs(bz)*0.05,bz);
  dot.castShadow=false;sparks.add(dot);}
 // cincin sinyal listrik dari paruh (antennae)
 const antennae=new THREE.Group();antennae.position.set(-0.85,-0.02,0);head.add(antennae);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.20+i*0.17,0.014,8,36),
  new THREE.MeshStandardMaterial({color:"#7fd4ff",transparent:true,opacity:0.85-i*0.2,roughness:0.2,emissive:"#0e6a9a",emissiveIntensity:0.8}),-i*0.16,0,0);
  ring.rotation.y=Math.PI/2;ring.castShadow=false;antennae.add(ring);}
 // kaki berselaput 4 + taji hind foot
 const legs:THREE.Group[]=[];
 const legPos:[number,number][]=[[-0.48,1],[-0.48,-1],[0.52,1],[0.52,-1]];
 legPos.forEach(([lx,sz],i)=>{const leg=new THREE.Group();leg.position.set(lx,-0.18,sz*0.34);beetle.add(leg);legs.push(leg);
  leg.add(tube([[0,0,0],[-0.06,-0.16,sz*0.20],[-0.02,-0.30,sz*0.34]],0.075,furD));
  const foot=ell(0.17,std("#3a3230",{roughness:0.55}),-0.02,-0.34,sz*0.42,1.25,0.28,1.05);leg.add(foot);
  for(let k=0;k<4;k++){const toe=ell(0.045,std("#2c2624",{roughness:0.5}),-0.16+k*0.09,-0.36,sz*0.56,1.5,0.35,0.8);leg.add(toe);}
  if(i>=2){ // taji berbisa jantan di kaki belakang
   const spur=cone(0.045,0.30,std("#e8dcc0",{roughness:0.35}),0.16,-0.22,sz*0.30,12);
   spur.rotation.z=2.25;leg.add(spur);
   leg.add(sph(0.055,std("#c42a1e",{roughness:0.3,emissive:"#6a0e08",emissiveIntensity:0.6}),0.10,-0.16,sz*0.28));}});
 // telur hero di dekat platipus (taunt object hook/payoff)
 const eggHero=new THREE.Group();eggHero.position.set(-0.88,0.38,0.55);eggHero.scale.setScalar(0.95);root.add(eggHero);
 eggHero.add(ell(0.20,std("#f7ead2",{roughness:0.45}),0,0,0,0.85,1.1,0.85));
 eggHero.add(ell(0.16,std("#fff6e0",{roughness:0.4}),0.24,-0.05,0.10,0.85,1.05,0.85));
 eggHero.add(ell(0.30,std("#6a8a3e",{roughness:0.9}),0.08,-0.22,0,1.5,0.4,1.1)); // sarang daun
 // UDANG mangsa di kanan air
 const ant=new THREE.Group();ant.position.set(0.88,0.40,0.45);ant.scale.setScalar(0.9);root.add(ant);
 const shrimpM=std("#e88a5a",{roughness:0.4}),shrimpD=std("#c45a2e",{roughness:0.45});
 for(let i=0;i<5;i++)ant.add(ell(0.13-i*0.012,i%2?shrimpM:shrimpD,-0.28+i*0.15,Math.sin(i*0.7)*0.05,0,1.15,0.85,0.8));
 ant.add(ell(0.075,std("#0e1418"),-0.44,0.08,0.09,0.8,1,0.6));ant.add(ell(0.075,std("#0e1418"),-0.44,0.08,-0.09,0.8,1,0.6));
 for(const sz of[-1,1]){ant.add(tube([[-0.40,0.10,sz*0.06],[-0.75,0.34,sz*0.22],[-1.05,0.30,sz*0.34]],0.014,shrimpD));
  for(let k=0;k<3;k++)ant.add(tube([[-0.15+k*0.16,-0.08,sz*0.10],[-0.10+k*0.16,-0.24,sz*0.24]],0.014,shrimpD));}
 const fan=ell(0.16,shrimpM,0.48,0.02,0,0.7,1.05,0.35);ant.add(fan);
 // sinyal listrik paruh->udang (spray) + gelembung (steam) + tetes (droplets)
 const spray=new THREE.Group();spray.position.set(-0.95,0.70,0.90);root.add(spray);
 const steam:THREE.Mesh[]=[];const bubM=new THREE.MeshStandardMaterial({color:"#dff6ff",transparent:true,opacity:0.65,roughness:0.1});
 for(let i=0;i<24;i++){const s=sph(0.035+R()*0.06,bubM,-1.4+R()*2.8,0.45+R()*0.55,-1.5+R()*0.8);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];const milkM=new THREE.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:0.95,roughness:0.15});
 for(let i=0;i<22;i++){const d=sph(0.028+R()*0.03,milkM,(R()-0.5)*1.2,0.6+R()*0.9,-1.0+(R()-0.5)*0.5);d.castShadow=false;droplets.push(d);root.add(d);}
 for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(0.16+i*0.13,0.013,8,32),
  new THREE.MeshStandardMaterial({color:"#ffe14d",transparent:true,opacity:0.9-i*0.18,roughness:0.2,emissive:"#a86a08",emissiveIntensity:0.8}),i*0.55,0.05*Math.sin(i),0);
  ring.rotation.y=Math.PI/2;ring.castShadow=false;spray.add(ring);}
 // CUTAWAY BURROW (reactor): gundukan tanah, terowongan, 2 telur, bayi, pori susu
 const reactor=new THREE.Group();reactor.position.set(0.42,2.55,-2.05);reactor.scale.setScalar(0.001);root.add(reactor);
 const mound=ell(0.85,std("#4a3826",{roughness:0.95}),0,-0.15,-0.55,1.65,0.85,0.45);reactor.add(mound);reactor.add(box(2.6,0.22,0.9,std("#5a4630",{roughness:0.95}),0,-0.72,0.1));
 reactor.add(ell(0.70,std("#6a543a",{roughness:0.95}),0,0.18,-0.42,1.5,0.62,0.4));
 const tunnel=ell(0.42,std("#2e2015",{roughness:1}),-0.15,-0.05,-0.18,1.35,0.85,0.35);reactor.add(tunnel);
 reactor.add(ell(0.27,std("#f7ead2",{roughness:0.45}),-0.55,-0.25,0.35,0.85,1.1,0.85));
 reactor.add(ell(0.23,std("#fff6e0",{roughness:0.4}),-0.08,-0.30,0.38,0.85,1.05,0.85));
 // induk mini + bayi menjilat pori susu
 const mum=new THREE.Group();mum.position.set(0.62,0.10,0.35);mum.scale.setScalar(1.35);reactor.add(mum);
 mum.add(ell(0.34,fur,0,0,0,1.5,0.62,0.88));mum.add(ell(0.20,billM,-0.55,-0.03,0,1.4,0.34,1.0));
 mum.add(ell(0.26,furD,0.62,-0.02,0,1.3,0.3,0.9));
 for(let i=0;i<14;i++){const pore=sph(0.022,milkM,-0.25+R()*0.55,-0.20,0.24+R()*0.1);pore.castShadow=false;mum.add(pore);}
 const baby=new THREE.Group();baby.position.set(0.38,-0.42,0.55);baby.scale.setScalar(1.45);reactor.add(baby);
 baby.add(ell(0.15,std("#8a6a52",{roughness:0.7}),0,0,0,1.45,0.65,0.9));
 baby.add(ell(0.09,billL,-0.24,0.03,0,1.35,0.4,0.95));
 baby.add(ell(0.11,furD,0.26,0,0,1.25,0.32,0.85));
 for(let i=0;i<10;i++)reactor.add(ell(0.09,std("#5a9a44",{roughness:0.9}),-1.1+R()*2.2,0.42+R()*0.15,0.25,1.4,0.5,1));
 const valve=new THREE.Group();valve.position.set(0.78,0.85,0.65);root.add(valve); // taji closeup melayang kanan bawah
 const spurBig=cone(0.09,0.62,std("#e8dcc0",{roughness:0.3}),0,0,0,16);spurBig.rotation.z=2.3;valve.add(spurBig);
 valve.add(sph(0.11,std("#c42a1e",{roughness:0.3,emissive:"#6a0e08",emissiveIntensity:0.7}),-0.18,0.14,0));
 valve.add(ell(0.22,std("#3a3230",{roughness:0.55}),-0.30,0.22,-0.05,1.3,0.5,1.05)); // kaki belakang
 const droplet=sph(0.075,milkM,0,0,0);droplet.position.set(-0.7,1.55,-1.0);droplet.castShadow=false;root.add(droplet);
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#0a7a9a")=>{
  const b=board(text,1.32,0.64,"#ffffff","#1a2a12",sub,accent);b.position.set(x*0.72,y+0.22,-2.15);boards[key]=b;root.add(b);};
 mkBoard("eggs","LAYS EGGS!","MAMMAL RULE BROKEN",-1.25,2.35,"#c45a1e");
 mkBoard("hoax","A HOAX?","SCIENTISTS DOUBTED IT",1.25,2.35,"#7a4a8a");
 mkBoard("milk","NO NIPPLES","MILK THROUGH PORES",0,2.75,"#0a7a9a");
 mkBoard("monotreme","MONOTREME","EGGS + MILK",-1.2,2.35,"#3a8a1e");
 mkBoard("sensors","40,000","ELECTRORECEPTORS",1.25,2.35,"#d8a01e");
 mkBoard("electric","ELECTRIC BILL","EYES CLOSED HUNTING",-1.2,2.35,"#0a6a9a");
 mkBoard("spur","VENOM SPUR","MALES ONLY",1.25,2.35,"#c42a1e");
 mkBoard("painful","PAINFUL","NOT FATAL",-1.2,2.35,"#c42a1e");
 mkBoard("payoff","EVERY RULE\nBROKEN!","",0,2.95,"#c45a1e");
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial());stars.visible=false;root.add(stars);
 const moon=sph(0.1,std("#ffffff"),0,-10,0);moon.visible=false;root.add(moon);
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows:[]};
}
