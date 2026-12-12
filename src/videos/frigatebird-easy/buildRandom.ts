// frigatebird Video 155 — langit+laut Galapagos 3D penuh: pulau vulkanik,
// laut turkuois, kumulus thermal, semak hijau, burung great frigatebird ref
// foto nyata Wikimedia (hitam mengkilap hijau, kantong tenggorok merah besar
// jantan, paruh panjang berkait abu, sayap panjang sempit bersudut, ekor
// bercabang dalam; betina dada putih + cincin mata merah + paruh pucat).
// Cutaway otak separuh tidur separuh terjaga.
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
export function textPlane(text:string,w:number,h:number,bg="#ffffff",fg="#12303e",sub="",accent="#0a6a9a"){
 const cv=document.createElement("canvas");cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext("2d")!;
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=accent;g.fillRect(0,0,cv.width,cv.height*0.14);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";const lines=text.split("\n");
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.80),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial, sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial, sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#0a6a9a"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#2e4a3a",{roughness:0.8}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#2e4a3a"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function cloud(x:number,y:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);
 const cm=std("#ffffff",{roughness:0.9}),cm2=std("#e8f2fa",{roughness:0.9});
 g.add(ell(0.55,cm,0,0,0,1.7,0.62,1.0));g.add(ell(0.45,cm,-0.55,0.10,0.05,1.3,0.7,0.95));
 g.add(ell(0.48,cm,0.55,0.12,-0.05,1.35,0.72,0.95));g.add(ell(0.40,cm2,0,0.28,0,1.25,0.75,0.9));
 g.add(ell(0.34,cm2,-0.95,-0.05,0,1.2,0.55,0.85));g.add(ell(0.34,cm2,0.98,-0.04,0,1.2,0.55,0.85));
 g.traverse(o=>{o.castShadow=false;});return g;}
function bush(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const greens=["#3e8a3a","#57a047","#2e7030","#74b95a"];
 for(let i=0;i<9;i++){const a=R()*6.28,rr=R()*0.42;
  g.add(ell(0.22+R()*0.16,std(greens[i%4],{roughness:0.85}),Math.cos(a)*rr,0.22+R()*0.30,Math.sin(a)*rr*0.7,1.25,0.85,1.1));}
 for(let i=0;i<14;i++)g.add(ell(0.045,std(i%3?"#8fd06a":"#ffd94d",{roughness:0.7}),(R()-0.5)*0.9,0.25+R()*0.45,(R()-0.5)*0.55,1.4,0.5,1));
 return g;}
function palm(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const trunk=tube([[0,0,0],[0.12,0.8,0],[0.30,1.6,0]],0.07,std("#8a6a4a",{roughness:0.9}));g.add(trunk);
 for(let i=0;i<7;i++){const a=i/7*6.28;
  const fr=tube([[0.30,1.62,0],[0.30+Math.cos(a)*0.55,1.95,Math.sin(a)*0.55],[0.30+Math.cos(a)*1.0,1.70,Math.sin(a)*1.0]],0.035,std(i%2?"#3e8a3a":"#57a047",{roughness:0.85}));
  g.add(fr);}
 g.add(sph(0.09,std("#6a4a2a"),0.24,1.52,0.08));g.add(sph(0.08,std("#6a4a2a"),0.38,1.50,-0.06));
 return g;}
function frigatebird(male:boolean,R:()=>number){
 const g=new THREE.Group();
 const black=std("#0d1114",{roughness:0.38}),sheen=std("#17362a",{roughness:0.32,metalness:0.3});
 const bellyM=male?black:std("#f6f2e8",{roughness:0.6});
 // badan ramping memanjang x: kepala -x, ekor +x
 g.add(ell(0.34,black,0,0,0,2.15,0.72,0.78));
 g.add(ell(0.30,bellyM,-0.08,-0.13,0.02,1.9,0.55,0.68));
 g.add(ell(0.28,sheen,0.18,0.15,0,1.8,0.5,0.66)); // kilau hijau punggung
 for(let i=0;i<26;i++){const fx=-0.55+R()*1.15;
  g.add(ell(0.05+R()*0.04,std(i%3?"#24382e":"#2e4a3a",{roughness:0.5}),fx,0.20-Math.abs(fx)*0.06,(R()-0.5)*0.34,1.8,0.35,1));}
 // ekor bercabang dalam: dua streamer panjang
 for(const sz of[-1,1]){
  const tail=ell(0.30,black,1.05,0.02,sz*0.16,2.6,0.16,0.30);tail.rotation.y=sz*-0.16;tail.rotation.z=0.05;g.add(tail);
  const tip=ell(0.20,black,1.72,0.06,sz*0.30,2.2,0.13,0.24);tip.rotation.y=sz*-0.20;g.add(tip);}
 // sayap panjang sempit bersudut (pivot di bahu, membentang z)
 const legs:THREE.Group[]=[];
 for(const sz of[-1,1]){
  const wing=new THREE.Group();wing.position.set(-0.12,0.14,sz*0.18);g.add(wing);legs.push(wing);
  const inner=box(0.92,0.075,1.55,black,0.02,0.02,sz*0.85);inner.rotation.y=sz*0.08;wing.add(inner);
  const innerTop=box(0.80,0.05,1.35,sheen,-0.02,0.075,sz*0.82);innerTop.rotation.y=sz*0.08;wing.add(innerTop);
  const outer=box(0.62,0.065,1.45,black,0.38,0.10,sz*2.02);outer.rotation.y=sz*-0.38;wing.add(outer);
  const tipW=cone(0.30,1.15,black,0.78,0.16,sz*2.78,4);tipW.rotation.x=sz*Math.PI/2;tipW.rotation.y=sz*-0.45;tipW.scale.set(1.15,1,0.22);wing.add(tipW);
  for(let i=0;i<6;i++){const f=box(0.30,0.045,0.62,black,0.72+i*0.09,0.08,sz*(2.45+i*0.13));
   f.rotation.y=sz*(-0.55-i*0.07);wing.add(f);}
  const bar=box(0.16,0.04,1.15,std("#9aa39b",{roughness:0.6}),0.08,0.10,sz*0.90);bar.rotation.y=sz*0.55;wing.add(bar);}
 // kaki merah kecil terlipat
 for(const sz of[-1,1]){g.add(tube([[0.42,-0.20,sz*0.10],[0.62,-0.26,sz*0.12]],0.030,std("#c42a22",{roughness:0.6})));
  g.add(ell(0.05,std("#c42a22"),0.66,-0.26,sz*0.12,1.4,0.5,1));}
 const head=new THREE.Group();head.position.set(-0.72,0.14,0);g.add(head);
 head.add(ell(0.24,black,0,0,0,1.15,0.95,0.88));
 head.add(ell(0.19,sheen,0.04,0.10,0,1.1,0.7,0.8));
 if(!male)head.add(ell(0.17,std("#f6f2e8",{roughness:0.6}),-0.08,-0.14,0.02,1.05,0.75,0.78));
 // kantong tenggorok merah besar (jantan) / kecil pucat (betina)
 const pouch=ell(male?0.30:0.16,std(male?"#e8261a":"#d88a7a",{roughness:0.38,emissive:male?"#6a0a06":"#000000",emissiveIntensity:0.55}),
  -0.10,male?-0.38:-0.24,0.03,0.95,male?1.25:0.9,0.92);head.add(pouch);
 if(male)for(let i=0;i<16;i++){const a=R()*6.28;
  head.add(ell(0.035,std("#ff5a3a",{roughness:0.4}),-0.10+Math.cos(a)*0.20,-0.38+Math.sin(a)*0.30,0.22,1,1,0.5));}
 // paruh panjang abu berkait ke bawah
 const billM=std(male?"#4a5560":"#b8c4cc",{roughness:0.4});
 const bill=tube([[-0.20,0.02,0],[-0.52,-0.01,0],[-0.80,-0.06,0]],0.045,billM);head.add(bill);
 const hook=tube([[-0.80,-0.06,0],[-0.88,-0.16,0],[-0.84,-0.26,0]],0.034,billM);head.add(hook);
 head.add(ell(0.07,billM,-0.22,0.05,0,1.3,0.7,0.8));
 for(const sz of[-1,1]){
  if(!male)head.add(ell(0.055,std("#e8261a",{roughness:0.4}),-0.13,0.09,sz*0.17,0.9,1,0.55));
  head.add(ell(0.042,std("#0a0c0e",{roughness:0.18}),-0.14,0.09,sz*0.185,0.9,1,0.6));
  head.add(sph(0.013,std("#ffffff"),-0.17,0.12,sz*0.21));}
 return{g,head,legs};}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1552026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#7ec8f2");grad.addColorStop(0.40,"#c8ecfa");grad.addColorStop(0.60,"#a8e0e8");grad.addColorStop(0.72,"#2ea8c8");grad.addColorStop(1,"#147a9e");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(80,40),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,8,-15);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 // laut turkuois
 const sea=box(60,0.10,26,std("#1e9ec4",{roughness:0.16,metalness:0.08,transparent:true,opacity:0.97}),0,-0.32,-8);
 sea.castShadow=false;root.add(sea);
 const sea2=box(60,0.08,10,std("#35c0d8",{roughness:0.14,transparent:true,opacity:0.9}),0,-0.28,-4.5);
 sea2.castShadow=false;root.add(sea2);
 for(let i=0;i<60;i++){const x=-9+R()*18,z=-9+R()*6.5;
  const rip=mesh(new THREE.TorusGeometry(0.10+R()*0.26,0.013,6,24),std("#eafcff",{roughness:0.2,transparent:true,opacity:0.85}),x,-0.20,z);
  rip.rotation.x=Math.PI/2;rip.scale.set(1.7,1,1);rip.castShadow=false;root.add(rip);}
 for(let i=0;i<36;i++){const x=-8+R()*16,z=-8.5+R()*5;
  root.add(ell(0.05+R()*0.07,std("#ffffff",{roughness:0.5,transparent:true,opacity:0.9}),x,-0.18,z,2.2,0.35,1));}
 // pulau vulkanik Galapagos latar kiri+kanan: kerucut coklat-hijau + semak
 const island=(x:number,z:number,s:number)=>{
  const g=new THREE.Group();g.position.set(x,-0.25,z);g.scale.setScalar(s);root.add(g);
  const coneM=cone(2.6,2.3,std("#6a5a48",{roughness:0.9}),0,1.0,0,24);coneM.scale.set(1.5,1,1);g.add(coneM);
  const green=cone(2.1,1.7,std("#4a7a42",{roughness:0.9}),0,1.15,0.15,24);green.scale.set(1.5,1,1);g.add(green);
  g.add(ell(0.5,std("#3a3228",{roughness:0.95}),0,2.18,0,1.3,0.4,1));
  for(let i=0;i<26;i++){const a=R()*6.28,rr=0.7+R()*2.2;
   g.add(ell(0.16+R()*0.16,std(i%2?"#57a047":"#3e8a3a",{roughness:0.9}),Math.cos(a)*rr*1.35,1.9-rr*0.55,Math.sin(a)*rr*0.8,1.3,0.7,1.1));}
  for(let i=0;i<18;i++){const a=R()*6.28;
   g.add(ell(0.12+R()*0.12,std("#8a7a68",{roughness:0.95}),Math.cos(a)*3.6,0.05,Math.sin(a)*2.3,1.4,0.6,1.1));}};
 island(-6.4,-7.5,1.25);island(6.6,-8.0,1.4);island(0.4,-11.5,1.9);
 // tebing batu foreground tempat duo berdiri (y=0)
 const cliff=mesh(new THREE.CylinderGeometry(7.5,9.5,0.55,40),std("#9a8266",{roughness:0.92}),0,-0.28,2.7);
 cliff.scale.set(1.25,1,0.72);root.add(cliff);
 const sand=mesh(new THREE.CircleGeometry(6.8,40),std("#dcc493",{roughness:0.9}),0,0.005,2.5);
 sand.rotation.x=-Math.PI/2;sand.scale.set(1.25,0.68,1);sand.castShadow=false;root.add(sand);
 for(let i=0;i<90;i++){const x=-5.5+R()*11,z=-1.6+R()*4.6;if(Math.abs(x)<1.25&&z>-0.8&&z<1.6)continue;
  const s=0.05+R()*0.15;root.add(ell(s,std(i%3?"#b89a76":"#8a7a68",{roughness:0.95}),x,s*0.45,z,1.4,0.6,1.1));}
 for(let i=0;i<70;i++){const x=-5.5+R()*11,z=-1.8+R()*4.8;if(Math.abs(x)<1.2&&z>-0.8&&z<1.6)continue;
  root.add(ell(0.05+R()*0.06,std(i%2?"#74b95a":"#57a047",{roughness:0.9}),x,0.05,z,1.5,0.55,1.2));}
 const ferns:THREE.Group[]=[];
 const bushPos:[number,number,number][]=[[-2.35,-1.15,1.15],[2.5,-1.2,1.05],[-3.6,-0.3,1.3],[3.7,-0.35,1.25],[-1.95,0.95,0.8],[2.05,0.9,0.85],[-4.8,-1.7,1.45],[4.9,-1.8,1.5]];
 bushPos.forEach(([x,z,s])=>{const b=bush(x,z,s,R);ferns.push(b);root.add(b);});
 [[-3.15,-1.9,1.0],[3.3,-2.0,1.1],[-5.2,-0.9,1.25],[5.4,-1.0,1.3]].forEach(([x,z,s])=>{const p=palm(x,z,s,R);ferns.push(p);root.add(p);});
 // sarang ranting + telur di semak kiri (koloni)
 const nest=new THREE.Group();nest.position.set(-2.35,0.62,-1.15);root.add(nest);
 for(let i=0;i<16;i++){const a=i/16*6.28;
  nest.add(tube([[Math.cos(a)*0.34,0,Math.sin(a)*0.24],[Math.cos(a+0.7)*0.30,0.07,Math.sin(a+0.7)*0.22]],0.022,std("#7a5c3e",{roughness:0.95})));}
 nest.add(ell(0.11,std("#f6f0e2",{roughness:0.55}),0,0.08,0,0.85,1.15,0.85));
 // kumulus thermal banyak
 const cloudPos:[number,number,number,number][]=[[-4.6,5.3,-6.5,1.4],[4.7,5.6,-6.8,1.55],[-2.4,6.3,-8.5,1.8],[2.6,6.6,-9,1.9],[0.2,7.5,-10.5,2.2],[-6.2,4.4,-5,1.0],[6.4,4.6,-5.2,1.05],[-3.4,4.7,-4.2,0.8],[3.6,4.9,-4.4,0.85]];
 cloudPos.forEach(([x,y,z,s])=>root.add(cloud(x,y,z,s,R)));
 // kolom thermal transparan tengah-belakang
 for(let i=0;i<3;i++){const col=mesh(new THREE.CylinderGeometry(0.85+i*0.3,1.25+i*0.35,5.6,20,1,true),
   new THREE.MeshBasicMaterial({color:"#fff6d8",transparent:true,opacity:0.07,depthWrite:false,side:THREE.DoubleSide}),0.9,2.7,-4.6);
  col.castShadow=false;col.receiveShadow=false;root.add(col);}
 // perahu kecil + ikan terbang
 const boat=new THREE.Group();boat.position.set(3.9,-0.22,-5.6);boat.rotation.y=-0.5;boat.scale.setScalar(0.8);root.add(boat);
 boat.add(box(1.5,0.34,0.55,std("#f4f6f8",{roughness:0.55}),0,0.17,0));
 boat.add(box(1.55,0.12,0.6,std("#c42a22",{roughness:0.55}),0,0.02,0));
 boat.add(cyl(0.03,0.03,1.25,std("#6a4a2a"),0,0.95,0,8));
 const sail=box(0.02,0.95,0.72,std("#ffffff",{roughness:0.7}),0.02,0.95,0.36);boat.add(sail);
 for(let i=0;i<9;i++){const fx=-3.6+R()*7.2,fz=-4.6+R()*1.8;
  const fish=ell(0.09,std("#bfe8f8",{roughness:0.3,metalness:0.3}),fx,-0.05+R()*0.22,fz,2.0,0.55,0.6);
  fish.rotation.z=0.5;root.add(fish);
  for(const sz of[-1,1]){const wf=ell(0.07,std("#eafcff",{roughness:0.4,transparent:true,opacity:0.85}),fx,-0.02,fz+sz*0.10,1.4,0.25,1.6);
   wf.rotation.x=sz*0.6;root.add(wf);}}
 // kawanan burung jauh (siluet kecil)
 for(let i=0;i<14;i++){const bx=-6+R()*12,by=3.4+R()*2.4,bz=-6.5-R()*2.5,bs=0.10+R()*0.10;
  const bd=new THREE.Group();bd.position.set(bx,by,bz);bd.scale.setScalar(bs);root.add(bd);
  bd.add(ell(0.3,std("#1e2a32",{roughness:0.7}),0,0,0,2.0,0.6,0.7));
  for(const sz of[-1,1]){const w=ell(0.3,std("#1e2a32",{roughness:0.7}),0.1,0.12,sz*0.85,0.8,0.18,2.2);
   w.rotation.x=sz*-0.28;bd.add(w);}
  bd.rotation.y=(R()-0.5)*0.9;}
 // HERO jantan + betina kedua
 const hero=frigatebird(true,R);
 const beetle=hero.g;beetle.position.set(0,2.30,-1.05);beetle.scale.setScalar(0.60);beetle.rotation.y=-0.55;beetle.rotation.z=0.03;root.add(beetle);
 const head=hero.head;const legs=hero.legs;
 const sparks=new THREE.Group();sparks.position.set(-0.86,0.28,0.30);beetle.add(sparks);
 sparks.add(ell(0.07,std("#ffe14d",{roughness:0.3,emissive:"#a86a08",emissiveIntensity:0.8}),0,0,0,1,1,1));
 for(let i=0;i<20;i++){const a=R()*6.28,rr=0.10+R()*0.16;
  const dot=sph(0.018,std(i%2?"#ffe14d":"#7fd4ff",{roughness:0.2,emissive:i%2?"#a86a08":"#0e4a66",emissiveIntensity:0.9}),Math.cos(a)*rr,Math.sin(a)*rr,(R()-0.5)*0.2);
  dot.castShadow=false;sparks.add(dot);}
 // spiral thermal mengelilingi hero (antennae)
 const antennae=new THREE.Group();antennae.position.set(0,0,0);beetle.add(antennae);
 for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(1.05+i*0.16,0.016,8,44),
   std("#fff0c8",{roughness:0.5,emissive:"#a86a08",emissiveIntensity:0.35,transparent:true,opacity:0.45}),0,-0.55+i*0.38,0);
  ring.rotation.x=Math.PI/2;ring.scale.set(1.25,1,1);antennae.add(ring);}
 const second=frigatebird(false,R);
 const ant=second.g;ant.position.set(1.55,2.75,-2.3);ant.scale.setScalar(0.36);ant.rotation.y=-0.35;root.add(ant);
 // Zzz melayang dekat kepala hero (spray)
 const spray=new THREE.Group();spray.position.set(-0.55,2.70,-0.45);root.add(spray);
 for(let i=0;i<3;i++){const z=textPlane("Z",0.17+i*0.06,0.17+i*0.06,"#123a5e","#ffffff","","#7fd4ff");
  z.position.set(i*0.15,i*0.16,0);z.rotation.z=0.15;spray.add(z);}
 for(let i=0;i<16;i++){const c=sph(0.018+R()*0.016,std(i%3?"#dff6ff":"#ffe14d",{roughness:0.3,emissive:"#2a5a6e",emissiveIntensity:0.4}),(R()-0.5)*1.0,(R()-0.5)*0.8,(R()-0.5)*0.4);
  c.castShadow=false;spray.add(c);}
 const steam:THREE.Mesh[]=[];const bubM=new THREE.MeshStandardMaterial({color:"#fff6d8",transparent:true,opacity:0.7,roughness:0.2,emissive:"#a86a08",emissiveIntensity:0.25});
 for(let i=0;i<26;i++){const s=sph(0.022+R()*0.036,bubM,0.9+(R()-0.5)*1.7,0.3+R()*3.6,-4.6+(R()-0.5)*1.2);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];const dropM=new THREE.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:0.95,roughness:0.4});
 for(let i=0;i<26;i++){const d=sph(0.013+R()*0.016,dropM,(R()-0.5)*3.6,0.8+R()*2.6,-1.2+(R()-0.5)*1.6);d.castShadow=false;droplets.push(d);root.add(d);}
 // CUTAWAY OTAK separuh tidur separuh terjaga (reactor)
 const reactor=new THREE.Group();reactor.position.set(-0.72,2.88,-2.05);reactor.scale.setScalar(0.001);root.add(reactor);
 reactor.add(box(2.7,1.65,0.16,std("#123a5e",{roughness:0.6}),0,0,-0.30));
 reactor.add(box(2.5,1.45,0.10,std("#cfeef8",{roughness:0.5}),0,0,-0.20));
 // kepala burung profil + otak dua belahan
 reactor.add(ell(0.52,std("#14181c",{roughness:0.45}),-0.55,0.02,0,1.05,1,0.72));
 reactor.add(tube([[-1.0,0.05,0.1],[-1.35,0.0,0.12],[-1.5,-0.12,0.12]],0.045,std("#4a5560",{roughness:0.4})));
 reactor.add(ell(0.24,std("#e8261a",{roughness:0.4,emissive:"#6a0a06",emissiveIntensity:0.5}),-0.72,-0.42,0.08,0.95,1.15,0.85));
 reactor.add(ell(0.30,std("#3a4a6e",{roughness:0.45,emissive:"#101a30",emissiveIntensity:0.6}),-0.72,0.22,0.30,1,0.95,0.55)); // belahan tidur gelap
 reactor.add(ell(0.30,std("#ffb84d",{roughness:0.35,emissive:"#a85a08",emissiveIntensity:0.95}),-0.30,0.22,0.30,1,0.95,0.55)); // belahan terjaga terang
 for(let i=0;i<6;i++){reactor.add(tube([[-0.92+i*0.09,0.38,0.42],[-0.88+i*0.09,0.22,0.46],[-0.92+i*0.09,0.08,0.42]],0.016,std("#7a8ab0",{roughness:0.5})));
  reactor.add(tube([[-0.50+i*0.09,0.38,0.42],[-0.46+i*0.09,0.22,0.46],[-0.50+i*0.09,0.08,0.42]],0.016,std("#c46a1e",{roughness:0.5})));}
 const zzz=textPlane("Z z",0.52,0.30,"#123a5e","#ffffff","","#7fd4ff");zzz.position.set(-0.78,0.62,0.10);reactor.add(zzz);
 const eye=textPlane("AWAKE",0.62,0.30,"#ffb84d","#123a5e","","#c42a22");eye.position.set(-0.24,0.62,0.10);reactor.add(eye);
 // gelombang EEG
 reactor.add(tube([[0.28,0.28,0.05],[0.48,0.48,0.05],[0.68,0.10,0.05],[0.88,0.48,0.05],[1.08,0.28,0.05]],0.028,std("#0e9a5a",{roughness:0.4,emissive:"#065a34",emissiveIntensity:0.7})));
 reactor.add(tube([[0.28,-0.22,0.05],[0.52,-0.10,0.05],[0.76,-0.32,0.05],[1.0,-0.16,0.05]],0.028,std("#7a8ab0",{roughness:0.4})));
 const lbl=textPlane("HALF BRAIN",1.25,0.34,"#ffffff","#123a5e","","#0a6a9a");lbl.position.set(0.55,0.62,0.02);reactor.add(lbl);
 const lbl2=textPlane("42 MIN",0.62,0.28,"#ffe14d","#123a5e","","#c42a22");lbl2.position.set(0.62,-0.62,0.02);reactor.add(lbl2);
 // medali jam 42 menit (valve)
 const valve=new THREE.Group();valve.position.set(0.72,2.02,-0.70);root.add(valve);
 const goldM=std("#f2c81e",{roughness:0.28,metalness:0.55,emissive:"#6a4a08",emissiveIntensity:0.4});
 valve.add(mesh(new THREE.TorusGeometry(0.30,0.055,12,40),goldM,0,0,0));
 valve.add(ell(0.24,std("#ffffff",{roughness:0.35}),0,0,0.02,1,1,0.5));
 const hand1=box(0.035,0.20,0.03,std("#123a5e"),0,0.08,0.10);valve.add(hand1);
 const hand2=box(0.035,0.16,0.03,std("#c42a22"),0.06,-0.03,0.10);hand2.rotation.z=-1.9;valve.add(hand2);
 valve.add(sph(0.04,std("#c42a22"),0,0,0.12));
 for(let i=0;i<12;i++){const a=i/12*6.28;valve.add(sph(0.022,goldM,Math.cos(a)*0.40,Math.sin(a)*0.40,0));}
 const droplet=sph(0.075,std("#ffe14d",{roughness:0.25,emissive:"#a86a08",emissiveIntensity:0.9}),0,0,0);
 droplet.position.set(-0.55,1.55,-0.9);droplet.castShadow=false;root.add(droplet);
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#0a6a9a")=>{
  const b=board(text,1.16,0.60,"#ffffff","#12303e",sub,accent);b.position.set(x*0.52,y+0.22,-2.15);boards[key]=b;root.add(b);};
 mkBoard("sleep","SLEEPS WHILE\nFLYING!","GREAT FRIGATEBIRD",-1.25,2.35,"#c42a22");
 mkBoard("proof","NAP IN\nMID-AIR?","SHOW ME PROOF",1.25,2.35,"#7a4a8a");
 mkBoard("half","HALF BRAIN\nASLEEP","HALF STAYS AWAKE",1.25,2.35,"#0a6a9a");
 mkBoard("galapagos","GREAT\nFRIGATEBIRD","GALAPAGOS SKIES",0,2.75,"#1e7fae");
 mkBoard("water","NEVER LANDS\nON WATER?","NOT EVEN TO REST",-1.2,2.35,"#1e9a5a");
 mkBoard("wet","WET FEATHERS\nTRAP IT","CANNOT TAKE OFF",1.25,2.35,"#c45a1e");
 mkBoard("months","2+ MONTHS\nAIRBORNE","WEEKS WITHOUT LANDING",0,2.75,"#c42a22");
 mkBoard("fridge","2 MONTHS?!","TIRED? THE FRIDGE!",-1.2,2.35,"#7a4a8a");
 mkBoard("recorder","BRAIN\nRECORDERS","TINY EEG LOGGERS",1.25,2.35,"#0a6a9a");
 mkBoard("seconds","SECONDS-LONG\nBURSTS","BRIEF SLEEP BOUTS",-1.2,2.35,"#1e9a5a");
 mkBoard("blink","LIKE\nBLINKING?","SECONDS-LONG NAPS",1.25,2.35,"#c45a8a");
 mkBoard("fortytwo","ONLY ~42\nMIN / DAY","AVERAGE IN FLIGHT",0,2.75,"#c42a22");
 mkBoard("watched","ONE HALF\nWATCHED","THE OTHER SLEPT",-1.2,2.35,"#0a6a9a");
 mkBoard("duty","ONE EYE\nON DUTY","ONE EYE OFF",1.25,2.35,"#7a4a8a");
 mkBoard("circles","CIRCLES UP\nIN THERMALS","WARM RISING AIR",0,2.75,"#c45a1e");
 mkBoard("twelve","12+ HOURS\nON LAND","SLEEP AT THE NEST",-1.2,2.35,"#1e9a5a");
 mkBoard("steals","FLYING STEALS\nITS SLEEP","42 MIN VS 12 HOURS",1.25,2.35,"#8a2a2a");
 mkBoard("aloft","SHORT NAPS\nKEEP IT ALOFT","OCEAN WANDERER",0,2.75,"#1e7fae");
 mkBoard("both","SOMETIMES\nBOTH HALVES","STILL SOARING!",-1.2,2.35,"#c42a22");
 mkBoard("incredible","NEVER\nLANDING...","INCREDIBLE!",1.25,2.35,"#7a4a8a");
 mkBoard("halfawake","HALF-ASLEEP\nHALF-AWAKE","STILL FLYING HOME",0,2.95,"#1e9a5a");
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial());stars.visible=false;root.add(stars);
 const moon=sph(0.1,std("#ffffff"),0,-10,0);moon.visible=false;root.add(moon);
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<30;i++){const flake=ell(0.022+R()*0.02,std(i%3?"#ffffff":"#14181c",{roughness:0.8}),-4.5+R()*9,R()*4.2,-3.5+R()*4.5,2.2,0.3,0.8);
  flake.castShadow=false;leaves.push(flake);root.add(flake);}
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows:[]};
}
