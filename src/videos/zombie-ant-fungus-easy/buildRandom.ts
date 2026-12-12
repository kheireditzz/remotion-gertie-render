// zombie-ant-fungus Video 151 — hutan tropis 3D penuh: lantai hutan, pakis,
// pohon kanopi, daun besar berurat, semut tukang kayu ref foto nyata (kepala
// + gaster cokelat gelap, toraks/kaki oranye, antena siku, 6 kaki bersendi,
// petiole, mandibula), tangkai jamur tipis dari belakang kepala berujung
// gelap (ref), cutaway dalam tubuh (sel jamur di otot, otak utuh), hujan spora.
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
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.80),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial, sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial, sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#0a7a9a"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#4a3a26",{roughness:0.8}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#4a3a26"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function rainTree(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const bark=std("#5a4632",{roughness:0.95});
 const trunk=cyl(0.13,0.26,4.6,bark,0,2.3,0,12);trunk.rotation.z=(R()-0.5)*0.08;g.add(trunk);
 for(let i=0;i<5;i++){const a=R()*6.28;g.add(tube([[0,0.25,0],[Math.cos(a)*0.5,0.08,Math.sin(a)*0.5],[Math.cos(a)*0.85,0.02,Math.sin(a)*0.85]],0.07,bark));} // akar papan
 const gr=["#2e6a2e","#3a7a34","#478a3c","#2a5e2c"];
 for(let i=0;i<8;i++){const a=R()*6.28;g.add(tube([[0,3.4+R()*0.7,0],[Math.cos(a)*0.7,4.4+R()*0.5,Math.sin(a)*0.7],[Math.cos(a)*1.05,5.2+R()*0.6,Math.sin(a)*1.05]],0.045,bark));}
 for(let i=0;i<16;i++){const a=R()*6.28,rr=R()*1.15;g.add(ell(0.46+R()*0.34,std(gr[i%4],{roughness:0.9}),Math.cos(a)*rr,4.7+R()*1.5,Math.sin(a)*rr,1.05,0.72,1.0));}
 // liana menjuntai
 for(let i=0;i<3;i++){const lx=(R()-0.5)*1.6;g.add(tube([[lx,4.6,(R()-0.5)*0.8],[lx+0.18,3.2,0.2],[lx-0.1,1.9,0.3]],0.025,std("#3a7a34",{roughness:0.85})));}
 return g;}
function fern(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 for(let i=0;i<11;i++){const a=i/11*6.28+R()*0.3;
  const fr=tube([[0,0.02,0],[Math.cos(a)*0.34,0.42+R()*0.2,Math.sin(a)*0.34],[Math.cos(a)*0.72,0.30+R()*0.16,Math.sin(a)*0.72]],0.022,std(i%2?"#2e7a3a":"#478a3c",{roughness:0.8}));g.add(fr);
  for(let k=1;k<=4;k++){const t=k/5;g.add(ell(0.085,std(i%2?"#3a8a44":"#57a84e",{roughness:0.8}),Math.cos(a)*0.72*t,0.05+0.42*Math.sin(t*2.2),Math.sin(a)*0.72*t,1.7,0.22,0.75));}}
 return g;}
function bigLeaf(w:number,h:number,col:string){ // daun 3D: permukaan melengkung + urat tengah + urat cabang
 const g=new THREE.Group();const mat=std(col,{roughness:0.62,side:THREE.DoubleSide});
 const geo=new THREE.PlaneGeometry(w,h,24,16);const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);
  const taper=1-Math.pow(Math.abs(x)/(w/2),2.6)*0.55;
  pos.setY(i,y*taper);pos.setZ(i,0.16*Math.cos(x/(w/2)*1.35)-0.22*Math.pow(Math.abs(y)/(h/2),2));}
 geo.computeVertexNormals();const leaf=mesh(geo,mat);g.add(leaf);
 const veinM=std("#8fce6a",{roughness:0.55});
 g.add(tube([[-w/2+0.05,0,0.02],[-w/6,0,0.17],[w/6,0,0.17],[w/2-0.05,0,0.02]],0.035,veinM)); // urat tengah
 for(let i=-4;i<=4;i++){if(!i)continue;const x=i*w/11;
  for(const sz of[-1,1])g.add(tube([[x,0,0.15],[x+w*0.07,sz*h*0.24,0.10],[x+w*0.13,sz*h*0.40,0.0]],0.014,veinM));}
 g.add(tube([[w/2-0.02,0,0.02],[w/2+0.35,-0.10,-0.05],[w/2+0.7,-0.35,-0.1]],0.04,std("#4a7a34",{roughness:0.8}))); // tangkai daun
 return g;}
function antModel(dark:string,orange:string,R:()=>number){
 const g=new THREE.Group();const darkM=std(dark,{roughness:0.38}),orM=std(orange,{roughness:0.45}),legM=std("#5a3418",{roughness:0.5});
 // gaster (perut) oval beruas di kanan, petiole, toraks oranye, kepala gelap kiri
 const gaster=ell(0.42,darkM,0.78,0.02,0,1.45,0.92,0.92);g.add(gaster);
 for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(0.36-i*0.035,0.022,8,28),std("#7a4a22",{roughness:0.5}),0.55+i*0.20,0.02,0);ring.rotation.y=Math.PI/2;ring.scale.set(1,1,1);g.add(ring);}
 g.add(ell(0.13,orM,0.30,0.06,0,1.25,0.8,0.8)); // petiole
 g.add(ell(0.34,orM,-0.02,0.08,0,1.55,0.78,0.78)); // toraks
 g.add(ell(0.22,orM,-0.38,0.10,0,1.15,0.82,0.82));
 const head=new THREE.Group();head.position.set(-0.78,0.14,0);g.add(head);
 head.add(ell(0.38,darkM,0,0,0,1.02,0.95,0.92)); // kepala besar
 head.add(ell(0.24,darkM,-0.24,-0.10,0,1.0,0.78,0.85)); // rahang bawah
 for(const sz of[-1,1]){
  head.add(ell(0.085,std("#100c08",{roughness:0.18}),-0.16,0.14,sz*0.27,0.85,1.05,0.6)); // mata majemuk
  head.add(sph(0.026,std("#ffffff"),-0.22,0.20,sz*0.31));
  // antena siku (ref carpenter ant): segmen panjang lalu menekuk
  head.add(tube([[-0.22,0.26,sz*0.16],[-0.55,0.62,sz*0.34],[-0.98,0.55,sz*0.52]],0.026,legM));
  head.add(sph(0.045,legM,-0.55,0.62,sz*0.34));
  // mandibula melengkung menggigit urat
  head.add(tube([[-0.40,-0.16,sz*0.16],[-0.62,-0.30,sz*0.10],[-0.72,-0.44,sz*0.02]],0.038,darkM));
 }
 const legs:THREE.Group[]=[];
 const legX=[-0.34,-0.02,0.28];
 legX.forEach((lx,li)=>{for(const sz of[-1,1]){const leg=new THREE.Group();leg.position.set(lx,-0.08,sz*0.20);g.add(leg);legs.push(leg);
  const spread=(li-1)*0.30;
  leg.add(tube([[0,0,0],[spread*0.4,0.34,sz*0.42],[spread,-0.62,sz*0.78]],0.034,legM)); // femur naik, tibia turun
  leg.add(sph(0.05,legM,spread*0.4,0.34,sz*0.42));
  leg.add(tube([[spread,-0.62,sz*0.78],[spread+0.10,-0.70,sz*0.92]],0.020,legM));}}); // tarsus
 void R;return{g,head,legs};}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1512026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#bfe8c8");grad.addColorStop(0.45,"#8fce9a");grad.addColorStop(1,"#2e6a3e");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,7,-13);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 for(let i=0;i<6;i++){const ray=mesh(new THREE.ConeGeometry(0.55+R()*0.5,11,12,1,true),
  new THREE.MeshBasicMaterial({color:"#fff2c8",transparent:true,opacity:0.11,depthWrite:false,side:THREE.DoubleSide}),-5+i*2+R(),5.4,-4.5-R()*2);
  ray.rotation.z=0.32;ray.castShadow=false;ray.receiveShadow=false;root.add(ray);}
 // lantai hutan: tanah + serasah daun cokelat/kuning + lumut
 const ground=mesh(new THREE.CircleGeometry(30,48),std("#3e6a34",{roughness:0.95}),0,0,-2);
 ground.rotation.x=-Math.PI/2;ground.castShadow=false;root.add(ground);
 const litter=mesh(new THREE.CircleGeometry(6.5,40),std("#7a8a4a",{roughness:0.95}),0,0.012,-1.0);
 litter.rotation.x=-Math.PI/2;litter.scale.set(1.4,0.55,1);litter.castShadow=false;root.add(litter);
 for(let i=0;i<130;i++){const x=-6.5+R()*13,z=-3.4+R()*6.4;if(Math.abs(x)<1.25&&z>-1.4&&z<1.4)continue;
  const lf=ell(0.10+R()*0.10,std(["#8a6a34","#a87a3a","#6a8a3a","#c49a4a"][i%4],{roughness:0.9}),x,0.03,z,1.7,0.16,0.95);
  lf.rotation.y=R()*6.28;lf.castShadow=false;root.add(lf);}
 for(let i=0;i<200;i++){const x=-6.5+R()*13,z=-2.8+R()*6;if(Math.abs(x)<1.3&&z>-1.6&&z<1.5)continue;
  const h=0.22+R()*0.36;const blade=cone(0.028,h,std(i%3?"#3a8a44":"#57a84e",{roughness:0.8}),x,h/2,z,6);
  blade.rotation.z=(R()-0.5)*0.35;blade.castShadow=false;root.add(blade);}
 // jamur lantai hutan + batu berlumut + batang tumbang
 for(let i=0;i<18;i++){const x=-5.5+R()*11,z=-3.2+R()*4.6;if(Math.abs(x)<1.8)continue;
  root.add(cyl(0.035,0.05,0.20,std("#f2e6cc",{roughness:0.7}),x,0.10,z,10));
  const cap=cone(0.13+R()*0.08,0.13,std(i%3?"#c45a2e":"#e8a83a",{roughness:0.55}),x,0.26,z,16);root.add(cap);}
 for(let i=0;i<14;i++){const x=-6+R()*12,z=-3.6+R()*5;if(Math.abs(x)<1.6)continue;
  root.add(ell(0.22+R()*0.26,std(i%2?"#7a7a6e":"#5a7a4e",{roughness:0.92}),x,0.12,z,1.25,0.62,1.05));}
 const log=cyl(0.24,0.30,4.6,std("#5a4028",{roughness:0.95}),-2.9,0.24,-2.5,16);log.rotation.z=Math.PI/2;log.rotation.y=0.35;root.add(log);
 for(let i=0;i<8;i++)root.add(ell(0.20,std("#4c8a44",{roughness:0.95}),-4.4+i*0.45,0.50,-2.5+(i-3.5)*0.16,1.3,0.32,1));
 const treePos:[number,number,number][]=[[-3.6,-3.8,1.15],[3.7,-3.9,1.2],[-2.1,-5.2,1.45],[2.3,-5.4,1.5],[-5.3,-2.6,1.0],[5.4,-2.7,1.05],[0,-6.6,1.7],[-4.5,-5.8,1.55],[4.6,-5.9,1.6],[-6.5,-4.6,1.4],[6.6,-4.7,1.45]];
 treePos.forEach(([x,z,s])=>root.add(rainTree(x,z,s,R)));
 // semak + daun kanopi menggantung atas frame
 for(let i=0;i<16;i++){const x=-6+R()*12,z=-4.8+R()*3.2;if(Math.abs(x)<2.0)continue;
  root.add(ell(0.42+R()*0.34,std(["#2e6a2e","#3a7a34","#478a3c"][i%3],{roughness:0.9}),x,0.5,z,1.25,0.75,1.1));}
 for(let i=0;i<10;i++){const lf=bigLeaf(1.5+R()*0.9,0.75+R()*0.4,i%2?"#2e7a34":"#3a8a3c");
  lf.position.set(-5.2+i*1.15,4.35+R()*0.7,-2.6-R()*1.6);lf.rotation.set(0.55,R()*0.8-0.4,-0.35+R()*0.7);root.add(lf);}
 const ferns:THREE.Group[]=[];
 const fernPos:[number,number,number][]=[[-2.3,-1.7,1.15],[2.45,-1.8,1.05],[-3.5,-0.7,0.95],[3.6,-0.8,1.0],[-1.9,0.9,0.8],[2.0,0.85,0.85],[-4.6,-2.5,1.3],[4.7,-2.6,1.35]];
 fernPos.forEach(([x,z,s])=>{const f=fern(x,z,s,R);ferns.push(f);root.add(f);});
 // anak pohon (sapling) tengah: batang ramping + daun besar hero tempat death grip
 const sapling=new THREE.Group();sapling.position.set(0.55,0,-1.15);root.add(sapling);
 sapling.add(tube([[0,0,0],[0.08,0.85,0],[0.02,1.55,0]],0.055,std("#5a6a34",{roughness:0.85})));
 const heroLeaf=bigLeaf(2.35,1.18,"#3a9440");heroLeaf.position.set(-0.30,0.92,0.30);heroLeaf.rotation.set(-0.42,0.10,-0.10);root.add(heroLeaf);
 const leaf2=bigLeaf(2.0,1.05,"#2e7a34");leaf2.position.set(1.55,1.95,-1.5);leaf2.rotation.set(-0.35,-0.5,0.30);root.add(leaf2);
 const leaf3=bigLeaf(1.8,0.95,"#478a3c");leaf3.position.set(-1.85,2.05,-1.7);leaf3.rotation.set(-0.30,0.45,-0.35);root.add(leaf3);
 // penggaris 25 cm di samping sapling (skala death grip)
 const ruler=new THREE.Group();ruler.position.set(1.28,0,-0.55);root.add(ruler);
 ruler.add(box(0.13,1.30,0.05,std("#f2d84a",{roughness:0.55}),0,0.65,0));
 for(let i=0;i<=5;i++)ruler.add(box(i%5===0?0.13:0.08,0.022,0.06,std("#1a2a12"),0,0.10+i*0.24,0));
 const rLbl=textPlane("25 CM",0.62,0.26,"#ffffff","#1a2a12","","#c45a1e");rLbl.position.set(0,1.48,0.03);ruler.add(rLbl);
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<30;i++){const leaf=ell(0.045+R()*0.03,std(["#8fce6a","#f2d84a","#c49a4a"][i%3],{roughness:0.8}),-4.5+R()*9,R()*4.2,-3.5+R()*4.5,1.8,0.18,0.9);
  leaf.castShadow=false;leaves.push(leaf);root.add(leaf);}
 // SEMUT HERO di atas daun besar, kepala kiri menggigit urat tengah
 const hero=antModel("#3a2412","#b85e22",R);
 const beetle=hero.g;beetle.position.set(-0.05,1.08,0.48);beetle.scale.setScalar(0.42);beetle.rotation.z=0.04;root.add(beetle);
 const head=hero.head;const legs=hero.legs;
 // tangkai jamur dari belakang kepala (antennae): tipis cokelat, ujung gelap membulat (ref)
 const antennae=new THREE.Group();antennae.position.set(0.30,0.30,0);head.add(antennae);
 antennae.add(tube([[0,0,0],[0.16,0.55,0.02],[0.30,1.05,0.05]],0.045,std("#8a6a42",{roughness:0.7})));
 antennae.add(ell(0.13,std("#3a2a1a",{roughness:0.6}),0.33,1.14,0.06,0.85,1.35,0.85)); // ujung perithecia gelap
 antennae.add(ell(0.09,std("#5a4028",{roughness:0.6}),0.28,0.92,0.05,0.9,1.2,0.9));
 for(let i=0;i<16;i++){const a=R()*6.28;antennae.add(sph(0.022,std("#f2e6cc",{roughness:0.4,emissive:"#6a5a2a",emissiveIntensity:0.5}),0.33+Math.cos(a)*0.16,1.14+Math.sin(a)*0.20,(R()-0.5)*0.16));}
 // titik sel jamur menyala di badan (sparks)
 const sparks=new THREE.Group();sparks.position.set(0.05,0.30,0.34);beetle.add(sparks);
 for(let i=0;i<26;i++){const fx=-0.7+R()*1.7;
  const dot=sph(0.024,std(i%2?"#ffe14d":"#b8e86a",{roughness:0.25,emissive:i%2?"#a86a08":"#3a6a1e",emissiveIntensity:0.9}),fx,(R()-0.5)*0.34,(R()-0.5)*0.18);
  dot.castShadow=false;sparks.add(dot);}
 // semut kecil di jalur bawah (ant) — target hujan spora + kawan sarang
 const trail=antModel("#3a2412","#c46a28",R);
 const ant=trail.g;ant.position.set(0.95,0.42,-0.35);ant.scale.setScalar(0.34);ant.rotation.y=0.35;root.add(ant);
 const trail2=antModel("#33200f","#b85e22",R);trail2.g.position.set(-1.25,0.40,-0.55);trail2.g.scale.setScalar(0.30);trail2.g.rotation.y=-0.4;root.add(trail2.g);
 // awan spora (spray) + kabut (steam) + spora jatuh (droplets)
 const spray=new THREE.Group();spray.position.set(-0.35,2.15,0.85);root.add(spray);
 for(let i=0;i<30;i++){const c=sph(0.018+R()*0.020,std(i%3?"#f2e6cc":"#ffe14d",{roughness:0.3,emissive:"#6a5a2a",emissiveIntensity:0.55}),(R()-0.5)*1.3,(R()-0.5)*0.9,(R()-0.5)*0.4);
  c.castShadow=false;spray.add(c);}
 const steam:THREE.Mesh[]=[];const mistM=new THREE.MeshStandardMaterial({color:"#e8f6e8",transparent:true,opacity:0.20,roughness:0.1});
 for(let i=0;i<20;i++){const s=ell(0.16+R()*0.14,mistM,-2.4+R()*4.8,0.35+R()*0.9,-2.2+R()*1.4,1.8,0.45,1);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];const sporeM=new THREE.MeshStandardMaterial({color:"#fff2c8",transparent:true,opacity:0.95,roughness:0.15,emissive:"#8a6a1e",emissiveIntensity:0.6});
 for(let i=0;i<26;i++){const d=sph(0.020+R()*0.022,sporeM,-0.5+(R()-0.5)*1.8,0.7+R()*1.7,0.4+(R()-0.5)*0.7);d.castShadow=false;droplets.push(d);root.add(d);}
 // CUTAWAY DALAM TUBUH (reactor): serat otot + sel jamur, otak utuh terpisah
 const reactor=new THREE.Group();reactor.position.set(0.08,2.55,-2.05);reactor.scale.setScalar(0.001);root.add(reactor);
 reactor.add(box(2.7,1.65,0.16,std("#1e3a22",{roughness:0.6}),0,0,-0.30));
 reactor.add(box(2.5,1.45,0.10,std("#f2e2cc",{roughness:0.5}),0,0,-0.20));
 for(let i=0;i<6;i++)reactor.add(tube([[-1.05,-0.48+i*0.19,0],[-0.2,-0.42+i*0.19,0.03],[0.75,-0.48+i*0.19,0]],0.055,std(i%2?"#c42a3a":"#d84a5a",{roughness:0.45}))); // serat otot
 for(let i=0;i<38;i++){const a=R()*6.28,rr=R()*0.85;
  reactor.add(sph(0.040+R()*0.038,std(i%3?"#f2e6cc":"#ffe14d",{roughness:0.35,emissive:"#6a5a2a",emissiveIntensity:0.5}),-0.15+Math.cos(a)*rr,Math.sin(a)*rr*0.55,0.08+R()*0.12));} // sel jamur di otot
 const brainCut=new THREE.Group();brainCut.position.set(0.88,0.38,0.10);reactor.add(brainCut);
 for(let i=0;i<8;i++){const a=i/8*6.28;brainCut.add(ell(0.10,std("#f2a8c0",{roughness:0.42}),Math.cos(a)*0.12,Math.sin(a)*0.09,(i%3-1)*0.05,1.15,0.85,1));}
 const ringCut=mesh(new THREE.TorusGeometry(0.30,0.020,8,36),std("#1e9a5a",{roughness:0.3,emissive:"#0e5a34",emissiveIntensity:0.7}),0.88,0.38,0.16);reactor.add(ringCut);
 const lbl=textPlane("INSIDE THE ANT",1.35,0.34,"#ffffff","#1e3a22","","#c45a1e");lbl.position.set(-0.35,0.62,0.02);reactor.add(lbl);
 const lbl2=textPlane("BRAIN SAFE",0.85,0.28,"#ffffff","#0e5a34","","#1e9a5a");lbl2.position.set(0.82,-0.02,0.02);reactor.add(lbl2);
 // OTAK + OTOT RAHANG (valve) kanan bawah
 const valve=new THREE.Group();valve.position.set(0.52,0.98,0.55);root.add(valve);
 const brainM=std("#f2a8c0",{roughness:0.42});
 for(let i=0;i<9;i++){const a=i/9*6.28;valve.add(ell(0.105,brainM,-0.30+Math.cos(a)*0.12,0.10+Math.sin(a)*0.095,(i%3-1)*0.055,1.15,0.85,1));}
 const bring=mesh(new THREE.TorusGeometry(0.27,0.018,8,36),std("#1e9a5a",{roughness:0.3,emissive:"#0e5a34",emissiveIntensity:0.7}),-0.30,0.10,0.12);valve.add(bring);
 for(let i=0;i<4;i++)valve.add(tube([[0.05,-0.16+i*0.13,0],[0.34,-0.10+i*0.13,0.02],[0.58,-0.16+i*0.13,0]],0.045,std("#c42a3a",{roughness:0.45}))); // otot rahang
 for(let i=0;i<14;i++)valve.add(sph(0.032,std("#f2e6cc",{roughness:0.35,emissive:"#6a5a2a",emissiveIntensity:0.5}),0.12+R()*0.42,-0.18+R()*0.44,0.08));
 const droplet=sph(0.070,std("#ffe14d",{roughness:0.25,emissive:"#a86a08",emissiveIntensity:0.9}),0,0,0);
 droplet.position.set(-0.55,2.05,0.2);droplet.castShadow=false;root.add(droplet); // spora besar jatuh ke semut
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#1e9a5a")=>{
  const b=board(text,1.16,0.60,"#ffffff","#1e3a22",sub,accent);b.position.set(x*0.52,y+0.55,-2.15);boards[key]=b;root.add(b);};
 mkBoard("zombie","ZOMBIE\nANT!","REAL FUNGUS",-1.25,2.35,"#c42a1e");
 mkBoard("brain","SKIPS THE\nBRAIN","BODY HIJACKED",1.25,2.35,"#1e9a5a");
 mkBoard("rainforest","TROPICAL","RAINFOREST",0,2.75,"#1e9a5a");
 mkBoard("spore","ONE SPORE","BURROWS IN",-1.2,2.35,"#c45a1e");
 mkBoard("muscles","BODY +\nMUSCLES","CELLS SPREAD",1.25,2.35,"#c42a3a");
 mkBoard("untouched","BRAIN","MOSTLY UNTOUCHED",-1.2,2.35,"#1e9a5a");
 mkBoard("wander","LEAVES HOME","WANDERS + TWITCHES",1.25,2.35,"#c45a1e");
 mkBoard("canopy","FALLS +","CLIMBS A SAPLING",-1.2,2.35,"#1e9a5a");
 mkBoard("grip","DEATH GRIP","JAW LOCKED",1.25,2.35,"#c42a1e");
 mkBoard("stalk","STALK FROM","ITS HEAD",-1.2,2.35,"#8a6a42");
 mkBoard("spores","SPORES RAIN","ON ANTS BELOW",1.25,2.35,"#c45a1e");
 mkBoard("fossil","48 MILLION","YEARS OLD",0,2.75,"#7a5a2e");
 mkBoard("nothuman","ANTS, NOT","HUMANS",-1.2,2.35,"#1e9a5a");
 mkBoard("payoff","ZOMBIE","FUNGUS",0,2.95,"#c42a1e");
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial());stars.visible=false;root.add(stars);
 const moon=sph(0.1,std("#ffffff"),0,-10,0);moon.visible=false;root.add(moon);
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows:[]};
}
