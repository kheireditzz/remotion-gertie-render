// tham-luang-cave Video 162 — gua kapur Tham Luang 3D penuh (ref: mulut lengkung
// kapur+hutan+lereng lumpur, stalaktit, lampu kerja hangat, monumen babi hutan).
// Banjir teal terang terbaca, tidak hitam. Hero tandu+masker full-face+tabung,
// sepeda ditinggal, 13 jersey merah, tenda/pompa, memorial lilin.
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.6,metalness:0.04,...o});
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
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#4a3a28",{roughness:0.8}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#4a3a28"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function rock(x:number,y:number,z:number,s:number,R:()=>number){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=R()*3;
 g.add(ell(0.6,std("#9a8266",{roughness:0.85}),0,0.2,0,1.5,0.8,1.1));
 g.add(ell(0.45,std("#b39a78",{roughness:0.85}),0.35,0.45,0.1,1.2,0.9,1));
 g.add(ell(0.35,std("#7d6a52",{roughness:0.9}),-0.4,0.35,-0.1,1.1,0.8,0.9));
 const pk=cone(0.4,1.0,std("#a8906e",{roughness:0.85}),0.1,0.85,0,7);pk.rotation.z=(R()-0.5)*0.4;g.add(pk);return g;}
function tree(x:number,z:number,s:number,R:()=>number){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 g.add(cyl(0.09,0.14,1.6,std("#5a4630",{roughness:0.9}),0,0.8,0,10));
 for(let i=0;i<6;i++){const a=i/6*6.28;g.add(ell(0.55,std(i%2?"#2e8a4a":"#3da85c",{roughness:0.8}),Math.cos(a)*0.45,1.9+R()*0.5,Math.sin(a)*0.45,1.2,0.85,1.2));}
 g.add(ell(0.7,std("#35a055",{roughness:0.8}),0,2.45,0,1.25,0.9,1.25));return g;}
function bicycle(c:string){
 const g=new THREE.Group();const frame=std(c,{roughness:0.4,metalness:0.4}),dark=std("#22262a",{roughness:0.6});
 for(const sx of[-0.42,0.42]){g.add(mesh(new THREE.TorusGeometry(0.30,0.028,10,36),dark,sx,0.30,0));
  for(let k=0;k<4;k++){const sp=cyl(0.008,0.008,0.56,std("#c8ccd0",{metalness:0.6,roughness:0.3}),sx,0.30,0,6);sp.rotation.z=k*Math.PI/4;g.add(sp);}}
 g.add(tube([[-0.42,0.30,0],[-0.05,0.62,0],[0.38,0.66,0],[0.42,0.30,0]],0.028,frame));
 g.add(tube([[-0.05,0.62,0],[0.02,0.32,0],[0.42,0.30,0]],0.028,frame));
 g.add(tube([[-0.05,0.62,0],[-0.10,0.78,0]],0.024,dark));g.add(box(0.30,0.06,0.14,dark,-0.12,0.80,0));
 g.add(tube([[0.38,0.66,0],[0.44,0.82,0]],0.024,dark));
 const hb=cyl(0.02,0.02,0.44,dark,0.44,0.84,0,8);hb.rotation.x=Math.PI/2;g.add(hb);return g;}
function sled(){
 const g=new THREE.Group();
 g.add(box(2.3,0.14,0.78,std("#e86a1e",{roughness:0.5}),0,0,0));
 g.add(box(2.42,0.08,0.86,std("#b84a10",{roughness:0.55}),0,-0.10,0));
 g.add(ell(0.42,std("#2e7fb8",{roughness:0.7}),0.25,0.28,0,2.2,0.72,0.85));
 g.add(ell(0.40,std("#f2c81e",{roughness:0.65}),0.55,0.34,0,1.7,0.62,0.8));
 for(let i=0;i<4;i++){const strap=mesh(new THREE.TorusGeometry(0.40,0.035,8,28),std("#22262a",{roughness:0.6}),-0.35+i*0.5,0.30,0);
  strap.rotation.y=Math.PI/2;strap.scale.set(1,0.85,1);g.add(strap);}
 const head=new THREE.Group();head.position.set(-0.95,0.38,0);g.add(head);
 head.add(ell(0.30,std("#e8b48c",{roughness:0.6}),0,0,0,1,1.05,0.92));
 head.add(ell(0.31,std("#1e9ab8",{roughness:0.25,transparent:true,opacity:0.55,emissive:"#0e4a66",emissiveIntensity:0.35}),-0.05,0.02,0.06,1,1.02,0.95));
 head.add(ell(0.20,std("#bfeef8",{roughness:0.15,transparent:true,opacity:0.75}),-0.16,0.06,0.10,0.8,0.85,0.8));
 const rim=mesh(new THREE.TorusGeometry(0.27,0.045,10,32),std("#e86a1e",{roughness:0.45}),-0.10,0.02,0.08);
 rim.rotation.y=Math.PI/2.4;head.add(rim);
 head.add(cyl(0.07,0.09,0.16,std("#22262a"),-0.30,-0.14,0.05,12));
 head.add(tube([[-0.32,-0.18,0.05],[-0.55,-0.35,0.25],[0.2,-0.42,0.45],[1.0,-0.2,0.4]],0.035,std("#22262a",{roughness:0.6})));
 const legs:THREE.Group[]=[];
 for(const sz of[-1,1]){const fin=new THREE.Group();fin.position.set(1.15,0.05,sz*0.30);g.add(fin);legs.push(fin);
  const blade=ell(0.30,std("#f2c81e",{roughness:0.5}),0.28,-0.05,sz*0.08,1.5,0.18,0.55);blade.rotation.z=-0.15;fin.add(blade);
  fin.add(box(0.28,0.14,0.20,std("#22262a"),0.02,0.02,0));}
 for(let i=0;i<2;i++){const tk=cyl(0.13,0.13,0.95,std(i?"#c8ccd0":"#f2c81e",{metalness:0.55,roughness:0.3}),0.75,-0.05,0.62,18);
  tk.rotation.z=Math.PI/2;g.add(tk);}
 return{g,head,legs};}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1622018);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#aee3f2");grad.addColorStop(0.38,"#dff3e2");grad.addColorStop(0.62,"#8a7a5e");grad.addColorStop(1,"#5e5240");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,7,-14);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 const cliff=new THREE.Group();cliff.position.set(0,0,-6.2);root.add(cliff);
 cliff.add(ell(3.2,std("#8a7558",{roughness:0.9}),-3.4,2.6,0,1.5,1.5,0.9));
 cliff.add(ell(3.2,std("#9a8266",{roughness:0.9}),3.4,2.6,0,1.5,1.5,0.9));
 cliff.add(ell(3.4,std("#a8906e",{roughness:0.9}),0,5.6,0,1.9,1.05,0.9));
 cliff.add(ell(2.6,std("#7d6a52",{roughness:0.9}),-5.6,1.6,0.4,1.4,1.1,0.9));
 cliff.add(ell(2.6,std("#7d6a52",{roughness:0.9}),5.6,1.6,0.4,1.4,1.1,0.9));
 for(let i=0;i<26;i++){const a=(i/25)*Math.PI;
  cliff.add(ell(0.42+R()*0.3,std(i%2?"#b39a78":"#8a7558",{roughness:0.9}),Math.cos(a)*2.55,1.15+Math.sin(a)*2.75,0.85,1.15,0.95,0.8));}
 cliff.add(ell(2.35,std("#c99a5e",{roughness:0.85,emissive:"#6a3d10",emissiveIntensity:0.55}),0,2.05,-0.7,1.12,1.18,0.55));
 cliff.add(ell(1.65,std("#f7d9a0",{roughness:0.8,emissive:"#a86a1e",emissiveIntensity:0.9}),0,1.85,-0.15,1.05,1.05,0.4));
 for(let i=0;i<18;i++){const x=-2.3+i*0.27+(R()-0.5)*0.12;const h=0.5+R()*0.95;
  const st=cone(0.10+R()*0.09,h,std(i%2?"#cbb28a":"#a8906e",{roughness:0.85}),x,3.95-h/2,-4.9+(R()-0.5)*0.5,9);
  st.rotation.x=Math.PI;root.add(st);}
 for(let i=0;i<12;i++){const x=-4.6+R()*9.2;if(Math.abs(x)<2.7)continue;const h=0.4+R()*0.8;
  root.add(cone(0.12,h,std("#b39a78",{roughness:0.85}),x,h/2,-4.4+R()*1.2,9));}
 const ground=mesh(new THREE.CircleGeometry(30,48),std("#7a9a52",{roughness:0.85}),0,0,-2);
 ground.rotation.x=-Math.PI/2;ground.castShadow=false;root.add(ground);
 const mud=mesh(new THREE.CircleGeometry(7.5,40),std("#9a7d55",{roughness:0.9}),0,0.015,-2.6);
 mud.rotation.x=-Math.PI/2;mud.scale.set(1.25,0.62,1);mud.castShadow=false;root.add(mud);
 const path=box(2.6,0.06,7.5,std("#b89a6e",{roughness:0.9}),0,0.03,-2.2);path.castShadow=false;root.add(path);
 const water=box(9.5,0.12,4.6,std("#1e9ab8",{roughness:0.14,metalness:0.06,transparent:true,opacity:0.94,emissive:"#0e4a66",emissiveIntensity:0.25}),0,0.16,-3.6);
 water.castShadow=false;root.add(water);
 const water2=box(7.5,0.09,3.0,std("#35c0d8",{roughness:0.12,transparent:true,opacity:0.9}),0,0.20,-1.7);water2.castShadow=false;root.add(water2);
 const shallow=box(6.5,0.05,2.4,std("#7fd8e8",{roughness:0.12,transparent:true,opacity:0.55}),0,0.13,0.35);shallow.castShadow=false;root.add(shallow);
 for(let i=0;i<52;i++){const rip=mesh(new THREE.TorusGeometry(0.09+R()*0.20,0.012,6,24),std("#eafcff",{roughness:0.2,transparent:true,opacity:0.85}),-4.4+R()*8.8,0.27,-5.2+R()*4.6);
  rip.rotation.x=Math.PI/2;rip.scale.set(1.7,1,1);rip.castShadow=false;root.add(rip);}
 for(let i=0;i<90;i++){const x=-6.5+R()*13,z=-3.2+R()*6.4;if(Math.abs(x)<1.35&&z>-1.7&&z<1.6)continue;
  const s=0.05+R()*0.14;root.add(ell(s,std(i%3?"#8a7558":"#5da85c",{roughness:0.85}),x,s*0.5,z,1.4,0.6,1.1));}
 const treePos:[number,number,number][]=[[-4.2,-3.4,1.25],[4.3,-3.5,1.3],[-5.6,-1.6,1.1],[5.7,-1.7,1.15],[-3.4,-5.2,1.5],[3.5,-5.3,1.55],[-6.4,-4.6,1.6],[6.5,-4.7,1.65],[-2.9,-1.2,0.8],[3.0,-1.3,0.85]];
 treePos.forEach(([x,z,s])=>root.add(tree(x,z,s,R)));
 const ferns:THREE.Group[]=[];
 for(let i=0;i<14;i++){const f=new THREE.Group();f.position.set((i%2?1:-1)*(2.0+R()*2.6),0,-3.4+R()*4.4);
  for(let k=0;k<7;k++){const a=k/7*6.28;const lf=ell(0.30,std(k%2?"#2e8a4a":"#4ab86a",{roughness:0.8}),Math.cos(a)*0.28,0.30,Math.sin(a)*0.28,1.5,0.35,0.7);lf.rotation.y=-a;lf.rotation.z=0.5;f.add(lf);}
  ferns.push(f);root.add(f);}
 [[-2.6,-2.2,0.9],[2.7,-2.3,0.95],[-3.8,-0.6,0.75],[3.9,-0.7,0.8],[-2.1,0.9,0.55],[2.2,0.85,0.6]].forEach(([x,z,s])=>root.add(rock(x,0,z,s,R)));
 ["#c42a22","#1e6ab8","#f2c81e","#1e9a5a"].forEach((c,i)=>{const b=bicycle(c);b.position.set(-2.15+i*0.52,0.02,0.95-(i%2)*0.35);b.rotation.y=0.35-i*0.22;b.scale.setScalar(0.92);root.add(b);});
 const bike2=bicycle("#7a4a8a");bike2.position.set(2.35,0.02,0.75);bike2.rotation.y=-0.5;root.add(bike2);
 root.add(sph(0.30,std("#ffffff",{roughness:0.45}),1.55,0.30,1.05));
 for(let i=0;i<9;i++){const a=i/9*6.28;root.add(ell(0.085,std("#22262a",{roughness:0.5}),1.55+Math.cos(a)*0.26,0.30+Math.sin(a)*0.20,1.25,1,1,0.45));}
 for(const sx of[-1,1]){const tent=new THREE.Group();tent.position.set(sx*3.55,0,-1.15);tent.rotation.y=-sx*0.35;root.add(tent);
  const roof=cone(1.05,0.95,std(sx<0?"#1e6ab8":"#e86a1e",{roughness:0.65}),0,1.05,0,4);roof.rotation.y=Math.PI/4;tent.add(roof);
  tent.add(box(1.35,0.85,1.35,std("#f4f0e4",{roughness:0.75}),0,0.43,0));
  tent.add(box(0.55,0.70,0.05,std("#2e3438"),0,0.38,0.69));}
 const pump=new THREE.Group();pump.position.set(-2.75,0,-2.5);root.add(pump);
 pump.add(box(0.85,0.62,0.62,std("#c42a22",{roughness:0.5}),0,0.36,0));
 pump.add(cyl(0.16,0.16,0.5,std("#3a3f44",{metalness:0.5}),0.2,0.82,0,14));
 pump.add(tube([[0.4,0.45,0.2],[1.2,0.18,0.7],[2.2,0.14,0.2],[2.9,0.16,-0.9]],0.075,std("#f2c81e",{roughness:0.55})));
 const lampGlows:THREE.Mesh[]=[];
 for(const sx of[-1,1]){const lp=new THREE.Group();lp.position.set(sx*2.35,0,-3.15);root.add(lp);
  lp.add(cyl(0.035,0.05,1.9,std("#3a3f44",{metalness:0.5}),0,0.95,0,8));
  lp.add(box(0.52,0.36,0.18,std("#22262a"),0,2.0,0.08));
  const glow=ell(0.20,std("#ffe9a8",{emissive:"#ffb84d",emissiveIntensity:2.2,roughness:0.3}),0,2.0,0.20,1.25,0.8,0.4);glow.castShadow=false;lp.add(glow);lampGlows.push(glow);}
 const ledge=new THREE.Group();ledge.position.set(0,0.55,-4.35);root.add(ledge);
 ledge.add(ell(1.0,std("#a8906e",{roughness:0.9}),0,0,0,2.3,0.55,0.9));
 for(let i=0;i<13;i++){const x=-1.85+i*0.31;const j=box(0.24,0.34,0.10,std(i%3?"#c42a22":"#e86a1e",{roughness:0.7}),x,0.52,0.18);
  j.rotation.z=(R()-0.5)*0.15;ledge.add(j);ledge.add(box(0.24,0.09,0.11,std("#ffffff",{roughness:0.7}),x,0.63,0.18));}
 const hero=sled();const beetle=hero.g;beetle.position.set(0,0.62,0.35);beetle.scale.setScalar(0.62);beetle.rotation.z=0.03;root.add(beetle);
 const head=hero.head;const legs=hero.legs;
 const sparks=new THREE.Group();sparks.position.set(-1.35,0.55,0.45);beetle.add(sparks);
 sparks.add(ell(0.07,std("#ffe14d",{roughness:0.3,emissive:"#a86a08",emissiveIntensity:0.9}),0,0,0,1,1,1));
 for(let i=0;i<22;i++){const a=R()*6.28,rr=0.10+R()*0.17;
  const dot=sph(0.018,std(i%2?"#ffe14d":"#7fd4ff",{roughness:0.2,emissive:i%2?"#a86a08":"#0e4a66",emissiveIntensity:0.9}),Math.cos(a)*rr,Math.sin(a)*rr,(R()-0.5)*0.2);
  dot.castShadow=false;sparks.add(dot);}
 const antennae=new THREE.Group();root.add(antennae);
 antennae.add(tube([[-2.6,0.55,1.2],[-1.2,0.42,-0.8],[0.2,0.50,-2.6],[0.9,0.72,-4.6],[0,1.15,-5.9]],0.035,std("#e86a1e",{roughness:0.5,emissive:"#6a2a08",emissiveIntensity:0.4})));
 for(let i=0;i<6;i++){const t=i/5;antennae.add(sph(0.075,std("#ffe14d",{emissive:"#a86a08",emissiveIntensity:0.8,roughness:0.35}),-2.6+t*2.7,0.55+Math.sin(t*3)*0.18,1.2-t*6.4));}
 const second=sled();const ant=second.g;ant.position.set(1.35,0.42,-1.55);ant.scale.setScalar(0.42);ant.rotation.y=0.35;root.add(ant);
 for(let i=0;i<5;i++){const tk=cyl(0.14,0.14,0.85,std(i%2?"#c8ccd0":"#f2c81e",{metalness:0.55,roughness:0.3}),-1.9+i*0.38,0.46,-2.95,16);
  tk.rotation.z=0.12;root.add(tk);root.add(cyl(0.05,0.05,0.14,std("#3a3f44",{metalness:0.6}),-1.9+i*0.38,0.94,-2.95,10));}
 const spray=new THREE.Group();spray.position.set(-1.05,0.95,0.95);root.add(spray);
 for(let i=0;i<24;i++){const c=sph(0.020+R()*0.020,std(i%3?"#dff6ff":"#ffe14d",{roughness:0.3,emissive:"#2a5a6e",emissiveIntensity:0.45}),(R()-0.5)*1.2,(R()-0.5)*0.85,(R()-0.5)*0.4);
  c.castShadow=false;spray.add(c);}
 const steam:THREE.Mesh[]=[];const bubM=new THREE.MeshStandardMaterial({color:"#eafcff",transparent:true,opacity:0.7,roughness:0.1});
 for(let i=0;i<24;i++){const s=sph(0.020+R()*0.034,bubM,-2.2+R()*4.4,0.30+R()*0.75,-3.4+R()*2.4);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];const dropM=new THREE.MeshStandardMaterial({color:"#bfeef8",transparent:true,opacity:0.9,roughness:0.25});
 for(let i=0;i<30;i++){const d=ell(0.016+R()*0.014,dropM,(R()-0.5)*4.2,0.7+R()*2.6,-1.6+(R()-0.5)*2.2,0.7,1.8,0.7);d.castShadow=false;droplets.push(d);root.add(d);}
 const reactor=new THREE.Group();reactor.position.set(-0.55,2.60,-2.15);reactor.scale.setScalar(0.001);root.add(reactor);
 reactor.add(box(2.85,1.70,0.16,std("#3a2e1e",{roughness:0.65}),0,0,-0.30));
 reactor.add(box(2.65,1.50,0.10,std("#f7ecd2",{roughness:0.6}),0,0,-0.20));
 reactor.add(ell(0.55,std("#8a7558",{roughness:0.9}),-0.85,0.28,0,1.6,1.0,0.5));
 reactor.add(tube([[-1.15,-0.35,0.08],[-0.55,0.05,0.10],[0.05,-0.25,0.10],[0.65,0.18,0.10],[1.12,0.42,0.10]],0.11,std("#1e9ab8",{roughness:0.3,emissive:"#0e4a66",emissiveIntensity:0.4})));
 for(let i=0;i<13;i++)reactor.add(sph(0.045,std("#c42a22",{roughness:0.5}),0.82+(i%5)*0.11,0.48+Math.floor(i/5)*0.12,0.14));
 reactor.add(sph(0.09,std("#ffe14d",{emissive:"#a86a08",emissiveIntensity:1.0,roughness:0.3}),-1.15,-0.35,0.14));
 const lbl=textPlane("CAVE MAP",1.15,0.34,"#ffffff","#3a2e1e","","#c42a22");lbl.position.set(-0.55,0.62,0.02);reactor.add(lbl);
 const lbl2=textPlane("4 KM",0.62,0.28,"#ffe14d","#3a2e1e","","#1e9ab8");lbl2.position.set(0.55,-0.62,0.02);reactor.add(lbl2);
 const valve=new THREE.Group();valve.position.set(0.55,1.15,0.45);root.add(valve);
 valve.add(mesh(new THREE.TorusGeometry(0.34,0.075,12,40),std("#2e8a4a",{roughness:0.75}),0,0,0));
 for(let i=0;i<12;i++){const a=i/12*6.28;valve.add(ell(0.07,std(i%3?"#ffffff":"#f7c8d8",{roughness:0.6}),Math.cos(a)*0.36,Math.sin(a)*0.36,0.06,1,1,0.6));}
 valve.add(ell(0.13,std("#ffe9a8",{emissive:"#ffb84d",emissiveIntensity:1.6,roughness:0.3}),0,0,0.08,0.8,1.25,0.6));
 for(let i=0;i<5;i++){const cx=-0.42+i*0.21;valve.add(cyl(0.045,0.055,0.30,std("#ffffff",{roughness:0.55}),cx,-0.62,0.05,12));
  valve.add(ell(0.035,std("#ffb84d",{emissive:"#ff8a1e",emissiveIntensity:2.0,roughness:0.3}),cx,-0.42,0.05,0.8,1.5,0.8));}
 const droplet=ell(0.065,std("#7fd8e8",{roughness:0.15,emissive:"#0e6a8a",emissiveIntensity:0.7}),0,0,0,0.75,1.5,0.75);
 droplet.position.set(-0.55,1.6,-1.2);droplet.castShadow=false;root.add(droplet);
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#1e9ab8")=>{
  const b=board(text,1.22,0.62,"#ffffff","#2e2418",sub,accent);b.position.set(x*0.52,y+0.22,-2.25);boards[key]=b;root.add(b);};
 mkBoard("days","TRAPPED\n18 DAYS","12 BOYS + COACH",-1.25,2.35,"#c42a22");
 mkBoard("proof","EIGHTEEN\nDAYS?","SHOW ME PROOF",1.25,2.35,"#7a4a8a");
 mkBoard("flood","MONSOON\nFLOOD","TUNNELS SEALED",1.25,2.35,"#1e9ab8");
 mkBoard("tham","THAM LUANG\nCAVE","THAILAND 2018",0,2.80,"#1e9a5a");
 mkBoard("bikes","BICYCLES\nLEFT BEHIND","BOYS VANISHED",-1.2,2.35,"#c45a1e");
 mkBoard("dark","4 KM\nINSIDE","TOTAL DARKNESS",1.25,2.35,"#3a4a6e");
 mkBoard("drips","DRIPPING\nWATER","HUNGRY BUT ALIVE",-1.2,2.35,"#1e9ab8");
 mkBoard("search","NINE DAYS\nSEARCHING","MUDDY PASSAGES",1.25,2.35,"#8a6a1e");
 mkBoard("voices","THIRTEEN\nVOICES","FOUND ALIVE",-1.2,2.35,"#1e9a5a");
 mkBoard("thirteen","HOW MANY?\nTHIRTEEN","EVERY BOY ALIVE",0,2.80,"#c42a22");
 mkBoard("swim","SWIM\nOUT?","SOME COULD NOT",1.25,2.35,"#7a4a8a");
 mkBoard("mask","FULL-FACE\nMASKS","ONE BY ONE",-1.2,2.35,"#1e9ab8");
 mkBoard("saman","SAMAN\nKUNAN","HE GAVE EVERYTHING",0,2.80,"#8a2a2a");
 mkBoard("beirut","BEIRUT\nPAKBARA","REMEMBERED ALWAYS",0,2.80,"#8a2a2a");
 mkBoard("emerged","ALL 13\nEMERGED","COURAGE + SACRIFICE",0,2.95,"#1e9a5a");
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial());stars.visible=false;root.add(stars);
 const moon=sph(0.1,std("#ffffff"),0,-10,0);moon.visible=false;root.add(moon);
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<34;i++){const rain=ell(0.014+R()*0.010,std("#bfeef8",{roughness:0.25,transparent:true,opacity:0.85}),-4.5+R()*9,R()*4.2,-3.5+R()*4.5,0.6,2.4,0.6);
  rain.castShadow=false;leaves.push(rain);root.add(rain);}
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows};
}
