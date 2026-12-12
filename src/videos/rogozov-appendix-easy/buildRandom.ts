// Rogozov Video 157 — Stasiun Novolazarevskaya Antarktika 3D penuh (ref foto nyata:
// oasis berbatu, hut panjang marun/putih di atas tiang, jendela berderet, tangga,
// parka merah, hut oranye, kubah aerologi berlampu, papan bundar peta Antarktika,
// petak salju + horizon es). TANPA gore: pasien semi-rebahan tertutup selimut,
// cermin + lampu + nampan tertutup saja, tidak ada luka/close-up.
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
export function textPlane(text:string,w:number,h:number,bg="#ffffff",fg="#12283a",sub="",accent="#c42a1e"){
 const cv=document.createElement("canvas");cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext("2d")!;
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=accent;g.fillRect(0,0,cv.width,cv.height*0.14);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";const lines=text.split("\n");
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.80),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial, sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial, sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#c42a1e"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#3a2c1c",{roughness:0.8}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#3a2c1c"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function hut(x:number,z:number,s:number,bodyC:string,roofC:string,ry=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;
 for(const sx of[-1.5,-0.5,0.5,1.5])for(const sz of[-0.55,0.55])g.add(cyl(0.05,0.06,0.85,std("#2e3440",{roughness:0.7}),sx,0.42,sz,8));
 g.add(box(3.6,1.35,1.5,std(bodyC,{roughness:0.6}),0,1.55,0));
 g.add(box(3.6,0.42,1.52,std("#f2ede2",{roughness:0.6}),0,1.98,0));
 g.add(box(3.85,0.14,1.75,std(roofC,{roughness:0.65}),0,2.32,0));
 g.add(box(3.85,0.18,1.75,std("#ffffff",{roughness:0.9}),0,2.46,0));
 for(let i=0;i<6;i++){g.add(box(0.42,0.48,0.03,std("#22304f"),-1.45+i*0.58,1.72,0.755));
  const win=box(0.36,0.42,0.05,std("#ffd98a",{roughness:0.25,emissive:"#a86a08",emissiveIntensity:0.85}),-1.45+i*0.58,1.72,0.78);win.castShadow=false;g.add(win);}
 g.add(box(0.55,1.05,0.06,std("#22304f"),1.55,1.35,0.78));
 for(let i=0;i<5;i++)g.add(box(0.62,0.07,0.30,std("#5a4632"),1.55,0.78-i*0.18,0.95+i*0.16));
 g.add(cyl(0.09,0.11,0.55,std("#8a8f96",{metalness:0.5,roughness:0.4}),-1.3,2.75,-0.3,12));
 return g;}
function rockCluster(x:number,z:number,s:number,R:()=>number){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 for(let i=0;i<7;i++){const r=ell(0.22+R()*0.26,std(["#4a4238","#5c5244","#3a342c"][i%3],{roughness:0.95}),(R()-0.5)*1.1,0.14+R()*0.16,(R()-0.5)*0.8,1.25,0.72,1);r.rotation.y=R()*3;g.add(r);
  g.add(ell(0.16,std("#ffffff",{roughness:0.92}),(R()-0.5)*0.9,0.34+R()*0.14,(R()-0.5)*0.6,1.3,0.32,1));}
 return g;}
function flagPole(x:number,z:number,c:string){
 const g=new THREE.Group();g.position.set(x,0,z);
 g.add(cyl(0.025,0.035,1.9,std("#8a8f96",{metalness:0.4}),0,0.95,0,8));
 g.add(box(0.52,0.30,0.03,std(c,{roughness:0.7}),0.28,1.68,0));
 g.add(ell(0.16,std("#ffffff",{roughness:0.92}),0,0.06,0,1.4,0.4,1.4));return g;}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1572026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#274a7a");grad.addColorStop(0.42,"#7fb2d9");grad.addColorStop(0.72,"#f2c98a");grad.addColorStop(1,"#e8eef2");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(80,38),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,8,-15);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 for(let i=0;i<3;i++){const aur=mesh(new THREE.PlaneGeometry(26,1.1+i*0.5,32,1),
  new THREE.MeshBasicMaterial({color:i%2?"#7fe8c8":"#5ac8e8",transparent:true,opacity:0.20-i*0.04,depthWrite:false,side:THREE.DoubleSide,fog:false}),0,9.5+i*1.3,-13.5);
  const pos=aur.geometry.attributes.position;for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+Math.sin(pos.getX(j)*0.45+i)*0.55);
  aur.castShadow=false;aur.receiveShadow=false;root.add(aur);}
 const snow=mesh(new THREE.CircleGeometry(34,48),std("#eef4f8",{roughness:0.92}),0,0,-3);
 snow.rotation.x=-Math.PI/2;snow.castShadow=false;root.add(snow);
 const rocky=mesh(new THREE.CircleGeometry(9.5,40),std("#6a5c48",{roughness:0.97}),0,0.015,-2.6);
 rocky.rotation.x=-Math.PI/2;rocky.scale.set(1.35,0.62,1);rocky.castShadow=false;root.add(rocky);
 for(let i=0;i<60;i++){const x=-8+R()*16,z=-7+R()*8.5;if(Math.abs(x)<1.7&&z>-1.8)continue;
  const p=ell(0.28+R()*0.5,std(i%3?"#ffffff":"#dfeaf2",{roughness:0.92}),x,0.03,z,1.7,0.16,1.1);p.castShadow=false;root.add(p);}
 for(let i=0;i<90;i++){const x=-7+R()*14,z=-6.5+R()*8;if(Math.abs(x)<1.5&&z>-1.6)continue;
  root.add(ell(0.07+R()*0.15,std(["#4a4238","#5c5244","#7a6a52"][i%3],{roughness:0.95}),x,0.06,z,1.25,0.7,1));}
 for(let i=0;i<9;i++){const h=ell(2.2+R()*2.2,std(i%2?"#dcebf5":"#cfe0ee",{roughness:0.9}),-13+i*3.3,0.4,-10.5-R()*2,1.5,0.42,1);h.castShadow=false;root.add(h);}
 root.add(hut(-3.55,-4.6,1.06,"#7a2e35","#4a2028",0.16));
 root.add(hut(3.75,-4.8,0.94,"#c45a1e","#7a3a14",-0.14));
 root.add(hut(0.15,-6.4,0.78,"#2e5a7a","#1c3a52",0.03));
 root.add(hut(-6.3,-3.4,0.72,"#e8e2d4","#8a2e2e",0.35));
 root.add(hut(6.4,-3.5,0.7,"#e8e2d4","#2e5a7a",-0.35));
 const dome=new THREE.Group();dome.position.set(-1.9,0,-5.6);root.add(dome);
 dome.add(box(1.15,0.95,1.0,std("#3a3f46"),0,0.72,0));
 const dm=sph(0.52,std("#c8b89a",{roughness:0.5}),0,1.42,0);dm.scale.y=0.78;dome.add(dm);
 dome.add(box(0.4,0.4,0.05,std("#ffd98a",{emissive:"#a86a08",emissiveIntensity:0.9}),0,0.78,0.52));
 const mast=new THREE.Group();mast.position.set(2.05,0,-5.4);root.add(mast);
 mast.add(cyl(0.035,0.06,4.6,std("#8a8f96",{metalness:0.5}),0,2.3,0,8));
 for(let i=0;i<4;i++)mast.add(box(0.9-i*0.16,0.05,0.05,std("#8a8f96"),0,3.1+i*0.42,0));
 mast.add(sph(0.09,std("#ff3a2e",{emissive:"#a80e08",emissiveIntensity:1.2}),0,4.68,0));
 mast.add(tube([[0,4.4,0],[-1.6,2.6,0.5],[-3.2,1.9,0.9]],0.014,std("#22304f")));
 mast.add(tube([[0,4.4,0],[1.7,2.7,0.4],[3.4,2.0,0.7]],0.014,std("#22304f")));
 const sign=new THREE.Group();sign.position.set(2.55,0,-2.35);sign.rotation.y=-0.18;root.add(sign);
 const disc=cyl(0.62,0.62,0.09,std("#ffffff",{roughness:0.5}),0,1.05,0,36);disc.rotation.x=Math.PI/2;sign.add(disc);
 const discIn=cyl(0.48,0.48,0.10,std("#1e6aa8",{roughness:0.5}),0,1.05,0.01,36);discIn.rotation.x=Math.PI/2;sign.add(discIn);
 sign.add(ell(0.30,std("#ffffff"),0,1.08,0.08,1.25,0.85,0.28));
 sign.add(ell(0.13,std("#ffffff"),0.24,1.30,0.08,1.4,0.55,0.28));
 for(let i=0;i<8;i++){const a=i/8*6.283;const spoke=box(0.035,0.44,0.03,std("#dfeaf2"),Math.cos(a)*0.22,1.05+Math.sin(a)*0.22,0.075);spoke.rotation.z=a+Math.PI/2;sign.add(spoke);}
 sign.add(cyl(0.045,0.06,0.55,std("#4a4238"),0,0.28,0,8));
 const signLbl=textPlane("NOVO-\nLAZAREVSKAYA",0.95,0.42,"#ffffff","#12283a","ANTARCTICA - 1961","#c42a1e");signLbl.position.set(0,0.18,0.10);sign.add(signLbl);
 for(let i=0;i<7;i++){const x=-3.1+i*0.42;root.add(cyl(0.17,0.17,0.52,std(["#c42a1e","#1e6aa8","#e8a81e"][i%3],{roughness:0.5,metalness:0.25}),x,0.26,-2.15,16));
  root.add(ell(0.17,std("#ffffff",{roughness:0.92}),x,0.54,-2.15,1,0.22,1));}
 for(let i=0;i<5;i++)root.add(box(0.55,0.42,0.55,std(i%2?"#8a6a42":"#a8845a",{roughness:0.85}),3.15+(i%3)*0.6,0.21+Math.floor(i/3)*0.44,-2.5));
 for(let i=0;i<3;i++)root.add(cyl(0.13,0.13,0.85,std("#2e8a6a",{metalness:0.3,roughness:0.4}),-2.55+i*0.32,0.43,-3.15,14));
 const ropePts:[number,number,number][]=[[-3.4,1.15,-3.2],[-1.7,0.95,-2.7],[0,1.15,-3.1],[1.8,0.95,-2.7],[3.6,1.15,-3.2]];
 root.add(tube(ropePts,0.022,std("#c42a1e",{roughness:0.7})));
 for(const [x,y,z] of ropePts)root.add(cyl(0.03,0.04,y,std("#5a4632"),x,y/2,z,8));
 const plat=new THREE.Group();plat.position.set(0,0,-1.05);root.add(plat);
 plat.add(box(4.6,0.16,2.6,std("#8a6a42",{roughness:0.85}),0,0.08,0));
 for(let i=0;i<9;i++)plat.add(box(4.6,0.03,0.05,std("#6a4e2e"),0,0.17,-1.15+i*0.29));
 const wallM=std("#e8dfc8",{roughness:0.8});
 plat.add(box(0.14,2.7,2.4,wallM,-2.28,1.5,-0.1));plat.add(box(0.14,2.7,2.4,wallM,2.28,1.5,-0.1));
 plat.add(box(4.7,0.14,2.5,std("#7a2e35",{roughness:0.7}),0,3.55,-0.1));
 plat.add(box(4.7,0.16,2.5,std("#ffffff",{roughness:0.92}),0,3.69,-0.1));
 for(const sx of[-2.28,2.28]){plat.add(box(0.06,0.85,0.95,std("#bfe0f2",{roughness:0.18,transparent:true,opacity:0.85,emissive:"#2a5a7a",emissiveIntensity:0.35}),sx,1.95,-0.35));
  plat.add(box(0.08,0.08,1.0,std("#5a4632"),sx,1.95,-0.35));plat.add(box(0.08,0.9,0.08,std("#5a4632"),sx,1.95,-0.35));}
 for(let s=0;s<2;s++){plat.add(box(0.95,0.06,0.30,std("#5a4632"),-1.85,1.15+s*0.55,-1.05));
  for(let i=0;i<5;i++)plat.add(cyl(0.055,0.055,0.24,std(["#7fb2d9","#a8d8a8","#f2d84a","#e8a8a8","#ffffff"][i],{roughness:0.3}),-2.18+i*0.17,1.31+s*0.55,-1.05,10));}
 plat.add(box(0.95,0.08,0.62,std("#c8ccd2",{metalness:0.45,roughness:0.35}),1.72,0.92,-0.95));
 for(const sx of[-0.4,0.4])for(const sz of[-0.24,0.24])plat.add(cyl(0.03,0.03,0.9,std("#8a8f96",{metalness:0.5}),1.72+sx,0.47,-0.95+sz,8));
 plat.add(box(0.72,0.10,0.44,std("#ffffff",{roughness:0.85}),1.72,1.02,-0.95));
 plat.add(ell(0.16,std("#dfeaf2"),1.55,1.10,-0.95,1.5,0.45,1));
 plat.add(cyl(0.13,0.16,0.26,std("#8a8f96",{metalness:0.55,roughness:0.3}),-1.78,0.42,-0.55,16));
 plat.add(tube([[-1.78,0.58,-0.55],[-1.62,0.72,-0.55],[-1.50,0.60,-0.55]],0.025,std("#5a5f66",{metalness:0.5})));
 plat.add(box(0.52,0.68,0.52,std("#2e3440",{roughness:0.6}),-1.82,0.52,0.72));
 plat.add(box(0.34,0.34,0.05,std("#ff9a3a",{emissive:"#c45a08",emissiveIntensity:1.3}),-1.82,0.52,1.0));
 plat.add(cyl(0.07,0.07,1.7,std("#5a5f66",{metalness:0.5}),-1.82,1.7,0.72,10));
 const beetle=new THREE.Group();beetle.position.set(0,0.48,-0.28);root.add(beetle);
 beetle.add(box(2.15,0.16,0.92,std("#c8ccd2",{metalness:0.4,roughness:0.35}),0,0,0));
 beetle.add(box(2.05,0.20,0.84,std("#ffffff",{roughness:0.9}),0,0.17,0));
 const backrest=box(0.85,0.16,0.84,std("#ffffff",{roughness:0.9}),-0.72,0.42,0);backrest.rotation.z=0.52;beetle.add(backrest);
 for(const sx of[-0.95,0.95])for(const sz of[-0.36,0.36])beetle.add(cyl(0.035,0.035,0.62,std("#8a8f96",{metalness:0.5}),sx,-0.36,sz,8));
 beetle.add(ell(0.34,std("#ffffff"),-0.88,0.52,0,1.25,0.5,1.05));
 const blanket=ell(0.62,std("#1e7a8a",{roughness:0.85}),0.18,0.38,0,1.75,0.52,0.72);beetle.add(blanket);
 for(let i=0;i<4;i++)beetle.add(ell(0.60,std(i%2?"#f2d84a":"#e86a1e",{roughness:0.85}),-0.28+i*0.34,0.42,0,0.22,0.50,0.70));
 beetle.add(ell(0.30,std("#e8e2d4",{roughness:0.9}),0.95,0.34,0,0.75,0.45,0.85));
 const head=new THREE.Group();head.position.set(-0.92,0.78,0.06);head.scale.setScalar(1.25);beetle.add(head);
 head.add(sph(0.27,std("#f2c49b",{roughness:0.55}),0,0,0));
 head.add(ell(0.28,std("#4a3421",{roughness:0.85}),0.03,0.10,-0.03,1,0.82,1));
 head.add(ell(0.24,std("#f2c49b",{roughness:0.55}),-0.05,-0.05,0.10,0.95,0.9,0.8));
 for(const sx of[-0.10,0.10])head.add(sph(0.032,std("#1a1410",{roughness:0.25}),sx,0.02,0.245));
 head.add(tube([[-0.09,-0.13,0.24],[0,-0.16,0.26],[0.09,-0.13,0.24]],0.016,std("#8a4a3a")));
 head.add(ell(0.06,std("#e88a7a",{roughness:0.6,transparent:true,opacity:0.7}),-0.17,-0.07,0.20,1,0.6,0.5));
 head.add(ell(0.06,std("#e88a7a",{roughness:0.6,transparent:true,opacity:0.7}),0.17,-0.07,0.20,1,0.6,0.5));
 beetle.add(tube([[-0.55,0.48,0.30],[-0.25,0.62,0.42],[0.05,0.58,0.40]],0.085,std("#e8e2d4",{roughness:0.85})));
 beetle.add(sph(0.085,std("#f2c49b",{roughness:0.55}),0.10,0.58,0.40));
 const legs:THREE.Group[]=[];
 const mirrorArm=new THREE.Group();mirrorArm.position.set(0.72,0.15,-0.55);mirrorArm.scale.setScalar(0.88);beetle.add(mirrorArm);legs.push(mirrorArm);
 mirrorArm.add(cyl(0.035,0.045,1.25,std("#8a8f96",{metalness:0.55,roughness:0.3}),0,0.62,0,10));
 const mirror=new THREE.Group();mirror.position.set(0,1.38,0);mirror.rotation.set(-0.28,-0.35,0.10);mirrorArm.add(mirror);
 mirror.add(box(0.78,0.98,0.06,std("#5a4632",{roughness:0.6}),0,0,-0.02));
 mirror.add(box(0.66,0.86,0.03,std("#cfeaf8",{roughness:0.08,metalness:0.65,emissive:"#3a6a8a",emissiveIntensity:0.35}),0,0,0.02));
 const glint=box(0.14,0.80,0.035,std("#ffffff",{roughness:0.1,transparent:true,opacity:0.75,emissive:"#ffffff",emissiveIntensity:0.7}),-0.16,0,0.045);glint.rotation.z=0.35;mirror.add(glint);
 mirror.add(ell(0.20,std("#f2c49b",{roughness:0.5,transparent:true,opacity:0.55}),0.08,-0.12,0.05,1,1.25,0.3));
 const lampArm=new THREE.Group();lampArm.position.set(-0.72,0.15,-0.62);lampArm.scale.setScalar(0.82);beetle.add(lampArm);legs.push(lampArm);
 lampArm.add(cyl(0.035,0.045,1.45,std("#8a8f96",{metalness:0.55}),0,0.72,0,10));
 const lampHead=cone(0.30,0.34,std("#e8e2d4",{roughness:0.4,metalness:0.3}),0.18,1.52,0.12,20);lampHead.rotation.z=2.55;lampArm.add(lampHead);
 lampArm.add(sph(0.11,std("#ffe9a8",{emissive:"#c48a08",emissiveIntensity:1.6}),0.30,1.42,0.14));
 const beam=mesh(new THREE.ConeGeometry(0.85,1.7,20,1,true),new THREE.MeshBasicMaterial({color:"#ffe9a8",transparent:true,opacity:0.13,depthWrite:false,side:THREE.DoubleSide}),0.05,0.75,0.10);
 beam.rotation.z=0.25;beam.castShadow=false;lampArm.add(beam);
 const sparks=new THREE.Group();sparks.position.set(0.55,1.55,0.05);beetle.add(sparks);
 for(let i=0;i<22;i++){const a=R()*6.28,rr=0.12+R()*0.30;
  const dot=sph(0.020,std(i%2?"#ffe14d":"#bfeaff",{roughness:0.2,emissive:i%2?"#a86a08":"#2a6a8a",emissiveIntensity:0.95}),Math.cos(a)*rr,Math.sin(a)*rr,(R()-0.5)*0.15);
  dot.castShadow=false;sparks.add(dot);}
 const antennae=new THREE.Group();antennae.position.set(0.55,1.55,0.10);beetle.add(antennae);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.16+i*0.11,0.009,8,36),
  new THREE.MeshStandardMaterial({color:"#bfeaff",transparent:true,opacity:0.8-i*0.2,roughness:0.2,emissive:"#2a6a8a",emissiveIntensity:0.8}),0,0,i*0.04);
  ring.castShadow=false;antennae.add(ring);}
 const ant=new THREE.Group();ant.position.set(3.35,0,-1.55);ant.rotation.y=-0.5;root.add(ant);
 ant.add(box(1.7,0.55,0.95,std("#c42a1e",{roughness:0.55}),0,0.62,0));
 ant.add(box(0.85,0.55,0.88,std("#e8e2d4",{roughness:0.55}),-0.25,1.15,0));
 ant.add(box(0.70,0.36,0.06,std("#bfe0f2",{roughness:0.18,emissive:"#2a5a7a",emissiveIntensity:0.3}),-0.25,1.20,0.46));
 for(const sz of[-0.52,0.52]){ant.add(box(1.85,0.34,0.30,std("#2e3440",{roughness:0.8}),0,0.20,sz));
  for(let i=0;i<5;i++){const w=cyl(0.13,0.13,0.32,std("#5a5f66",{metalness:0.4}),-0.68+i*0.34,0.20,sz,12);w.rotation.x=Math.PI/2;ant.add(w);}}
 ant.add(cyl(0.05,0.05,0.8,std("#8a8f96"),0.65,1.25,-0.3,8));
 ant.add(sph(0.07,std("#ffd98a",{emissive:"#a86a08",emissiveIntensity:1.1}),-0.88,0.68,0.30));
 ant.add(sph(0.07,std("#ffd98a",{emissive:"#a86a08",emissiveIntensity:1.1}),-0.88,0.68,-0.30));
 const spray=new THREE.Group();spray.position.set(-1.4,1.15,0.9);root.add(spray);
 for(let i=0;i<42;i++){const c=sph(0.018+R()*0.022,std("#ffffff",{roughness:0.4,transparent:true,opacity:0.9}),(R()-0.5)*3.4,(R()-0.5)*1.6,(R()-0.5)*0.8);
  c.castShadow=false;spray.add(c);}
 const steam:THREE.Mesh[]=[];const snowM=new THREE.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:0.92,roughness:0.5});
 for(let i=0;i<30;i++){const s=sph(0.030+R()*0.045,snowM,-3.4+R()*6.8,0.5+R()*3.4,-2.6+R()*3.6);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];
 for(let i=0;i<24;i++){const d=sph(0.022+R()*0.026,snowM,(R()-0.5)*5.5,0.7+R()*3.0,-1.8+R()*2.6);d.castShadow=false;droplets.push(d);root.add(d);}
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<34;i++){const leaf=ell(0.04+R()*0.03,snowM,-4.5+R()*9,R()*4.4,-3.2+R()*4.6,1.5,0.35,1);
  leaf.castShadow=false;leaves.push(leaf);root.add(leaf);}
 const ferns:THREE.Group[]=[];
 const flagPos:[number,number,string][]=[[-2.45,-1.55,"#c42a1e"],[2.5,-1.5,"#1e6aa8"],[-3.7,-0.6,"#f2d84a"],[3.85,-0.7,"#1e9a5a"],[-1.95,1.05,"#e86a1e"],[2.05,1.0,"#c42a8a"]];
 flagPos.forEach(([x,z,c])=>{const f=flagPole(x,z,c);ferns.push(f);root.add(f);});
 [[-3.2,-2.9,1.1],[3.3,-3.0,1.15],[-5.2,-1.9,1.3],[5.4,-2.0,1.25],[-2.2,-4.0,0.9],[2.4,-4.1,0.95]].forEach(([x,z,s])=>root.add(rockCluster(x,z,s,R)));
 const reactor=new THREE.Group();reactor.position.set(0.08,2.62,-2.15);reactor.scale.setScalar(0.001);root.add(reactor);
 reactor.add(box(2.7,1.65,0.16,std("#173a4a",{roughness:0.6}),0,0,-0.30));
 reactor.add(box(2.5,1.45,0.10,std("#e8f2f8",{roughness:0.5}),0,0,-0.20));
 reactor.add(tube([[-0.85,0.42,0],[-0.85,-0.28,0],[-0.35,-0.42,0],[0.35,-0.42,0],[0.78,-0.28,0],[0.78,0.42,0]],0.13,std("#e88a9a",{roughness:0.5})));
 reactor.add(tube([[-0.55,0.10,0.02],[0,0.02,0.02],[0.52,0.10,0.02]],0.10,std("#f2a8b8",{roughness:0.5})));
 reactor.add(tube([[0.72,-0.34,0.05],[0.88,-0.52,0.05],[0.80,-0.68,0.05]],0.055,std("#d81e3a",{roughness:0.4,emissive:"#5a0814",emissiveIntensity:0.55})));
 reactor.add(sph(0.075,std("#ffe14d",{emissive:"#a86a08",emissiveIntensity:0.9}),0.82,-0.70,0.08));
 reactor.add(tube([[0.35,-0.78,0.06],[0.62,-0.74,0.06]],0.028,std("#c42a1e")));
 const ah=cone(0.07,0.16,std("#c42a1e"),0.70,-0.73,0.06,10);ah.rotation.z=-Math.PI/2;reactor.add(ah);
 const lbl=textPlane("APPENDIX",1.15,0.34,"#ffffff","#173a4a","","#d81e3a");lbl.position.set(-0.35,0.60,0.02);reactor.add(lbl);
 const valve=new THREE.Group();valve.position.set(0.52,1.02,0.62);root.add(valve);
 const clockFace=cyl(0.34,0.34,0.09,std("#ffffff",{roughness:0.4}),-0.28,0.12,0,32);clockFace.rotation.x=Math.PI/2;valve.add(clockFace);
 valve.add(mesh(new THREE.TorusGeometry(0.34,0.045,10,36),std("#22304f",{roughness:0.5}),-0.28,0.12,0.05));
 for(let i=0;i<12;i++){const a=i/12*6.283;valve.add(sph(i%3?0.018:0.030,std("#22304f"),-0.28+Math.sin(a)*0.27,0.12+Math.cos(a)*0.27,0.07));}
 const hourHand=box(0.045,0.20,0.03,std("#c42a1e"),-0.21,0.07,0.08);hourHand.rotation.z=-2.1;valve.add(hourHand);
 valve.add(box(0.035,0.28,0.03,std("#22304f"),-0.28,0.22,0.08));
 valve.add(sph(0.045,std("#c42a1e"),-0.28,0.12,0.09));
 valve.add(cyl(0.055,0.055,0.62,std("#ffffff",{roughness:0.3}),0.34,0.12,0,12));
 valve.add(cyl(0.032,0.032,0.34,std("#d81e3a",{emissive:"#5a0814",emissiveIntensity:0.4}),0.34,-0.02,0.01,10));
 valve.add(sph(0.085,std("#d81e3a"),0.34,-0.24,0));
 for(let i=0;i<5;i++)valve.add(box(0.09,0.018,0.02,std("#22304f"),0.42,-0.08+i*0.13,0.05));
 const droplet=sph(0.075,std("#ffe14d",{roughness:0.25,emissive:"#a86a08",emissiveIntensity:0.95}),0,0,0);
 droplet.position.set(-0.55,1.55,-0.9);droplet.castShadow=false;root.add(droplet);
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#c42a1e")=>{
  const b=board(text,1.16,0.60,"#ffffff","#12283a",sub,accent);b.position.set(x*0.52,y+0.22,-2.25);boards[key]=b;root.add(b);};
 mkBoard("appendix","HIS OWN\nAPPENDIX","ANTARCTICA - 1961",-1.25,2.35,"#d81e3a");
 mkBoard("onlydoctor","ONLY\nDOCTOR","13 RESEARCHERS",1.25,2.35,"#1e6aa8");
 mkBoard("station","NOVO-\nLAZAREVSKAYA","POLAR WINTER",0,2.75,"#1e6aa8");
 mkBoard("impossible","NO WAY\nOUT","EVACUATION IMPOSSIBLE",-1.2,2.35,"#c42a1e");
 mkBoard("bursting","CLOSE TO\nBURSTING","WAITING = DANGER",1.25,2.35,"#d81e3a");
 mkBoard("mirror","MIRROR +\nNOVOCAINE","LOCAL ONLY",-1.2,2.35,"#0a7a9a");
 mkBoard("assistants","DRIVER +\nWEATHER MAN","HELD THE MIRROR",1.25,2.35,"#1e9a5a");
 mkBoard("backwards","BACK-\nWARDS!","MIRROR VIEW",-1.2,2.35,"#7a4a8a");
 mkBoard("touch","BY TOUCH","CAREFULLY",1.25,2.35,"#0a7a9a");
 mkBoard("twohours","2:00 TO 4:00","ABOUT TWO HOURS",0,2.75,"#22304f");
 mkBoard("fever","FEVER\nGONE","FIVE DAYS LATER",-1.2,2.35,"#1e9a5a");
 mkBoard("duties","BACK TO\nWORK","ABOUT TWO WEEKS",1.25,2.35,"#1e9a5a");
 mkBoard("never","NEVER\nCOPY THIS","LAST RESORT ONLY",0,2.95,"#c42a1e");
 const starGeo=new THREE.BufferGeometry();const starPos=new Float32Array(240*3);
 for(let i=0;i<240;i++){starPos[i*3]=-16+R()*32;starPos[i*3+1]=5.5+R()*8;starPos[i*3+2]=-12.5;}
 starGeo.setAttribute("position",new THREE.BufferAttribute(starPos,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:"#ffffff",size:0.09,transparent:true,opacity:0.9,fog:false}));
 stars.visible=true;root.add(stars);
 const moon=sph(0.42,std("#f4f6f8",{roughness:0.6,emissive:"#8a9aaa",emissiveIntensity:0.35}),-5.6,7.6,-12.5);
 moon.castShadow=false;root.add(moon);
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows:[]};
}
