// derinkuyu Video 159 — kota bawah tanah 18 lantai 3D penuh ref foto nyata:
// cutaway slab tuff dengan level kamar melengkung menyala amber di bawah kota
// biasa (ref derinkuyu-tunnel/shaft), kamar tuff hangat lengkung + shaft cahaya
// (ref cappadocia-chimneys), lorong sempit tangga curam (ref chamber), sumur
// bundar dalam (ref door), pintu batu bundar raksasa lubang tengah, kandang
// sapi + jerami, tong anggur/amfora, bangku sekolah, kapel, fairy chimneys.
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.72,metalness:0.03,...o});
function mesh(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0){const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;return q;}
const box=(w:number,h:number,d:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(a:number,b:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=20)=>mesh(new THREE.CylinderGeometry(a,b,h,s),m,x,y,z);
const sph=(r:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.SphereGeometry(r,28,20),m,x,y,z);
const cone=(r:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=16)=>mesh(new THREE.ConeGeometry(r,h,s),m,x,y,z);
const tube=(p:[number,number,number][],r:number,m:THREE.Material)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),28,r,10,false),m);
const rng=(seed:number)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};};
const ell=(r:number,m:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const q=sph(r,m,x,y,z);q.scale.set(sx,sy,sz);return q;};
export function textPlane(text:string,w:number,h:number,bg="#ffffff",fg="#101828",sub="",accent="#e8a81e"){
 const cv=document.createElement("canvas");cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext("2d")!;
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=accent;g.fillRect(0,0,cv.width,cv.height*0.14);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";const lines=text.split("\n");
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.80),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial, sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial, sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#e8a81e"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#5a4020",{roughness:0.85}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#5a4020"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
function archGlow(w:number,h:number,col="#ffb84a"){
 const g=new THREE.Group();
 const m=std(col,{emissive:col,emissiveIntensity:1.45,roughness:0.5});
 const b=box(w,h*0.72,0.06,m,0,h*0.36,0);b.castShadow=false;g.add(b);
 const top=cyl(w/2,w/2,0.06,m,0,h*0.72,0,20);top.rotation.x=Math.PI/2;top.castShadow=false;g.add(top);
 const inner=box(w*0.55,h*0.5,0.07,std("#6a3f16",{roughness:0.9}),0,h*0.25,0.01);inner.castShadow=false;g.add(inner);
 return g;}
function house(s:number,wall:string,roof:string){
 const g=new THREE.Group();
 g.add(box(0.9*s,0.7*s,0.8*s,std(wall,{roughness:0.9}),0,0.35*s,0));
 const r=cone(0.78*s,0.5*s,std(roof,{roughness:0.85}),0,0.95*s,0,4);r.rotation.y=Math.PI/4;r.scale.set(1,1,0.88);g.add(r);
 g.add(box(0.22*s,0.38*s,0.05,std("#5a3a20"),0,0.19*s,0.41*s));
 for(const sx of[-1,1])g.add(box(0.2*s,0.22*s,0.05,std("#ffe9a8",{emissive:"#ffb84a",emissiveIntensity:0.8}),sx*0.26*s,0.45*s,0.41*s));
 g.add(cyl(0.06*s,0.06*s,0.3*s,std("#b8a088"),0.28*s,1.05*s,-0.15*s,10));
 return g;}
function chimney(h:number,R:()=>number){
 const g=new THREE.Group();
 g.add(cyl(0.32,0.55,h,std("#e3c298",{roughness:0.95}),0,h/2,0,14));
 g.add(ell(0.42,std("#c89868",{roughness:0.95}),0,h+0.12,0,1,0.62,1));
 g.add(cone(0.3,0.5,std("#b8845a",{roughness:0.95}),0,h+0.42,0,12));
 for(let i=0;i<3;i++){const a=archGlow(0.2,0.34,"#ffcf7a");a.position.set((R()-0.5)*0.4,h*(0.3+i*0.22),0.42-i*0.05);g.add(a);}
 return g;}
function barrel(s:number){
 const g=new THREE.Group();
 g.add(cyl(0.24*s,0.24*s,0.62*s,std("#8a5a34",{roughness:0.9}),0,0.31*s,0,16));
 g.add(ell(0.27*s,std("#9a683c",{roughness:0.9}),0,0.31*s,0,1,1.05,1));
 for(const y of[0.1,0.52]){const ring=mesh(new THREE.TorusGeometry(0.255*s,0.022*s,8,24),std("#4a3a2a",{metalness:0.4}),0,y*s,0);ring.rotation.x=Math.PI/2;g.add(ring);}
 return g;}
function amphora(s:number,col="#c87a4a"){
 const g=new THREE.Group();
 g.add(ell(0.22*s,std(col,{roughness:0.8}),0,0.34*s,0,1,1.35,1));
 g.add(cyl(0.09*s,0.13*s,0.24*s,std(col,{roughness:0.8}),0,0.72*s,0,14));
 const rim=mesh(new THREE.TorusGeometry(0.11*s,0.03*s,8,18),std(col),0,0.85*s,0);rim.rotation.x=Math.PI/2;g.add(rim);
 for(const sx of[-1,1])g.add(tube([[sx*0.1*s,0.78*s,0],[sx*0.3*s,0.62*s,0],[sx*0.2*s,0.42*s,0]],0.032*s,std(col)));
 g.add(cone(0.1*s,0.18*s,std(col),0,0.06*s,0,12));
 return g;}
function cow(){
 const g=new THREE.Group();const hide=std("#f2ead8",{roughness:0.85}),spot=std("#8a5a3a",{roughness:0.85});
 g.add(ell(0.52,hide,0,0.78,0,1.55,0.95,0.9));
 for(const [x,y,z] of [[-0.3,0.95,0.42],[0.25,0.7,0.45],[0.05,1.05,-0.4]] as [number,number,number][])
  g.add(ell(0.2,spot,x,y,z,1.2,0.8,0.35));
 const head=new THREE.Group();head.position.set(-0.92,0.95,0);g.add(head);
 head.add(ell(0.3,hide,0,0,0,1.15,0.95,0.85));
 head.add(ell(0.2,std("#e8b8a8",{roughness:0.8}),-0.3,-0.12,0,1,0.75,0.9));
 for(const sz of[-1,1]){
  head.add(sph(0.055,std("#1a1410"),-0.18,0.1,sz*0.24));
  head.add(ell(0.14,hide,0.12,0.16,sz*0.34,1,0.4,0.7));
  const horn=cone(0.05,0.34,std("#e8dcc0",{roughness:0.7}),0.05,0.34,sz*0.2,10);
  horn.rotation.x=sz*0.7;head.add(horn);
  head.add(sph(0.035,std("#5a3a34"),-0.46,-0.12,sz*0.09));}
 for(const [x,z] of [[-0.55,0.28],[-0.55,-0.28],[0.55,0.28],[0.55,-0.28]] as [number,number][]){
  g.add(cyl(0.09,0.075,0.62,hide,x,0.31,z,12));
  g.add(box(0.16,0.09,0.16,std("#4a3a2a"),x,0.045,z));}
 g.add(tube([[0.8,0.95,0],[0.98,0.55,0.08],[0.92,0.22,0]],0.035,hide));
 g.add(ell(0.09,spot,0.92,0.16,0,0.8,1.4,0.8));
 g.add(sph(0.07,std("#f2c84a",{metalness:0.7,roughness:0.35,emissive:"#8a5a08",emissiveIntensity:0.5}),-0.72,0.58,0));
 return g;}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1592026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#3a9be0");grad.addColorStop(0.45,"#8fd0f5");grad.addColorStop(0.8,"#ffe6b0");grad.addColorStop(1,"#f7c878");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(90,44),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,9,-18);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 const starGeo=new THREE.BufferGeometry();const sp:number[]=[];
 for(let i=0;i<60;i++)sp.push(-22+R()*44,6+R()*12,-16+R()*3);
 starGeo.setAttribute("position",new THREE.Float32BufferAttribute(sp,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:"#ffffff",size:0.06,fog:false,transparent:true,opacity:0.5}));
 root.add(stars);
 const moon=sph(0.7,std("#fff2c8",{emissive:"#ffdf8a",emissiveIntensity:1.8,roughness:0.4}),6.8,9.2,-15);
 moon.castShadow=false;root.add(moon);
 const floor=mesh(new THREE.CircleGeometry(36,48),std("#e0bd8a",{roughness:0.98}),0,0,-3);
 floor.rotation.x=-Math.PI/2;floor.castShadow=false;root.add(floor);
 const court=mesh(new THREE.CircleGeometry(4.8,44),std("#cfa873",{roughness:0.95}),0,0.015,0.4);
 court.rotation.x=-Math.PI/2;court.scale.set(1.4,0.66,1);court.castShadow=false;root.add(court);
 for(let i=0;i<44;i++){const x=-4.8+R()*9.6,z=-2.8+R()*4.8;
  const tile=box(0.4+R()*0.35,0.025,0.32+R()*0.3,std(["#d8b47e","#c8a068","#b89058"][i%3],{roughness:0.98}),x,0.03,z);
  tile.rotation.y=R()*0.6;tile.castShadow=false;root.add(tile);}
 const wall=new THREE.Group();wall.position.set(0,0,-6.6);root.add(wall);
 wall.add(box(16,6.8,0.4,std("#e6c491",{roughness:0.98}),0,3.4,-0.5));
 wall.add(box(16,0.55,0.44,std("#c89868",{roughness:0.95}),0,0.28,-0.48));
 for(let row=0;row<3;row++)for(let i=0;i<9;i++){const x=-6.4+i*1.6+(row%2)*0.7;
  if(Math.abs(x)<2.1&&row<2)continue;
  const a=archGlow(0.85,1.25,row%2?"#ffcf7a":"#ffb84a");a.position.set(x,0.75+row*1.85,-0.26);wall.add(a);
  wall.add(box(0.18,1.5,0.14,std("#d8b47e",{roughness:0.98}),x+0.62,1.35+row*1.85,-0.24));}
 for(let i=0;i<26;i++){const rock=ell(0.3+R()*0.4,std(["#d8b47e","#cfa873","#e6c491"][i%3],{roughness:1}),-7.5+R()*15,0.25+R()*5.8,-0.18,1.3,0.8,0.5);
  rock.castShadow=false;wall.add(rock);}
 const ferns:THREE.Group[]=[];
 const sidePos:[number,number,number][]=[[-4.6,-2.6,2.6],[-3.7,-1.4,1.9],[4.7,-2.7,2.8],[3.8,-1.3,2.0],[-5.6,-4.2,3.4],[5.7,-4.3,3.2]];
 for(const [x,z,h] of sidePos){const c=chimney(h,R);c.position.set(x,0,z);root.add(c);ferns.push(c);}
 for(const [x,z,s] of [[-3.1,-3.6,1.15],[3.2,-3.7,1.05],[-4.9,-0.7,0.9],[5.0,-0.8,0.95]] as [number,number,number][]){
  const hs=house(s,"#f7ecd2","#c85a34");hs.position.set(x,0,z);hs.rotation.y=x<0?0.3:-0.3;root.add(hs);ferns.push(hs);}
 for(let i=0;i<14;i++){const x=-6+R()*12,z=-3.4+R()*4.6;if(Math.abs(x)<1.8&&z>-1.6)continue;
  const g=new THREE.Group();g.position.set(x,0,z);
  if(i%3===0){g.add(barrel(0.9+R()*0.4));}
  else if(i%3===1){g.add(amphora(0.9+R()*0.5));}
  else{g.add(cyl(0.07,0.1,0.7,std("#7a5226"),0,0.35,0,10));
   g.add(ell(0.42,std("#5aa84a",{roughness:0.9}),0,1.0,0,1,1.15,1));
   g.add(ell(0.3,std("#6ab85a",{roughness:0.9}),0.28,0.8,0.12,1,1,1));}
  root.add(g);ferns.push(g);}
 for(let i=0;i<90;i++){const x=-6.5+R()*13,z=-3.2+R()*5.6;if(Math.abs(x)<1.7&&z>-1.4)continue;
  const h=0.18+R()*0.28;const blade=cone(0.026,h,std(i%3?"#7ab85a":"#a8c84a",{roughness:0.95}),x,h/2,z,6);
  blade.rotation.z=(R()-0.5)*0.45;blade.castShadow=false;root.add(blade);}
 const beetle=new THREE.Group();beetle.position.set(0,2.05,-4.35);root.add(beetle);
 beetle.add(box(3.55,3.7,0.55,std("#b8845a",{roughness:1}),0,0,-0.12));
 beetle.add(box(3.3,3.45,0.5,std("#d8ae76",{roughness:0.98}),0,0,0));
 for(let band=0;band<6;band++){const y=1.32-band*0.53;
  beetle.add(box(3.3,0.07,0.06,std("#c89868",{roughness:1}),0,y+0.24,0.28));
  for(let i=0;i<5;i++){const x=-1.28+i*0.64;if(i===2)continue;
   const a=archGlow(0.4,0.42,band%2?"#ffcf7a":"#ffb84a");a.position.set(x,y-0.2,0.27);beetle.add(a);}
  const stair=box(0.5,0.09,0.07,std("#8a6238"),band%2?0.95:-0.95,y-0.05,0.29);stair.rotation.z=band%2?-0.6:0.6;beetle.add(stair);}
 const shaftGlow=box(0.34,3.3,0.07,std("#bfeaff",{emissive:"#5ac8f2",emissiveIntensity:1.1,transparent:true,opacity:0.85}),0,0,0.28);
 shaftGlow.castShadow=false;beetle.add(shaftGlow);
 for(let i=0;i<4;i++){const hs=house(0.52,"#f7ecd2","#c85a34");hs.position.set(-1.25+i*0.82,1.85,0.05);beetle.add(hs);}
 beetle.add(cyl(0.09,0.13,0.85,std("#f2e4c8",{roughness:0.9}),1.55,2.25,0,12));
 beetle.add(cone(0.16,0.34,std("#2a8a7a",{roughness:0.8}),1.55,2.85,0,12));
 const ring=mesh(new THREE.TorusGeometry(2.05,0.025,10,72),std("#ffe14d",{emissive:"#c8a008",emissiveIntensity:1.1,roughness:0.4}),0,0,-0.4);
 ring.rotation.x=Math.PI/2.3;ring.castShadow=false;beetle.add(ring);
 const head=new THREE.Group();head.position.set(1.85,1.5,-2.7);root.add(head);
 const archF=archGlow(1.9,2.5,"#8a6238");archF.position.set(0,-1.25,-0.35);head.add(archF);
 const disc=cyl(0.95,0.95,0.3,std("#cbb28a",{roughness:0.95}),0,0,0,36);disc.rotation.x=Math.PI/2;head.add(disc);
 const groove=mesh(new THREE.TorusGeometry(1.02,0.07,10,44),std("#8a6a48",{roughness:1}),0,0,0.12);head.add(groove);
 const hole=cyl(0.17,0.17,0.36,std("#2a1c10",{roughness:1}),0,0,0.02,20);hole.rotation.x=Math.PI/2;head.add(hole);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;
  head.add(ell(0.16,std("#d8b47e",{roughness:1}),Math.cos(a)*0.68,Math.sin(a)*0.68,0.16,1,0.8,0.5));}
 for(const sx of[-1,1])head.add(ell(0.34,std("#cfa873",{roughness:1}),sx*1.25,-1.15,0.25,1.2,0.85,1));
 const antennae=new THREE.Group();root.add(antennae);const legs:THREE.Group[]=[];
 const beamM=std("#fff2b8",{emissive:"#ffcf5a",emissiveIntensity:1.5,transparent:true,opacity:0.07,roughness:0.2});
 for(const [tx,ty,tz] of [[-1.45,1.5,-2.6],[1.4,2.2,-2.5],[0,3.4,-3.4],[-0.7,1.9,-2.9]] as [number,number,number][]){
  const g=new THREE.Group();const len=3.4;
  const beam=cyl(0.025,0.09,len,beamM,tx+len*0.16,ty+len*0.42,tz,12);beam.rotation.z=0.38;beam.castShadow=false;g.add(beam);
  antennae.add(g);legs.push(g);}
 const ant=new THREE.Group();ant.position.set(-1.78,0,-1.55);root.add(ant);
 const cw=cow();cw.rotation.y=0.45;cw.scale.setScalar(0.92);ant.add(cw);
 for(let i=0;i<5;i++)ant.add(cyl(0.04,0.05,0.85,std("#7a5226"),-1.05+i*0.52,0.42,0.78,8));
 ant.add(box(2.25,0.08,0.07,std("#8a6238"),0,0.72,0.78));
 ant.add(box(2.25,0.08,0.07,std("#8a6238"),0,0.38,0.78));
 for(const [x,z] of [[0.95,0.35],[1.25,-0.15]] as [number,number][]){
  const hay=cyl(0.34,0.34,0.55,std("#e8c84a",{roughness:1}),x,0.34,z,18);hay.rotation.z=Math.PI/2;ant.add(hay);
  const band=mesh(new THREE.TorusGeometry(0.35,0.025,8,24),std("#c8a008"),x,0.34,z);band.rotation.y=Math.PI/2;ant.add(band);}
 ant.add(box(0.95,0.24,0.4,std("#7a5226"),-0.85,0.14,0.55));
 ant.add(box(0.85,0.1,0.32,std("#e8c84a",{roughness:1}),-0.85,0.28,0.55));
 const valve=new THREE.Group();valve.position.set(1.82,0,-1.55);root.add(valve);
 valve.add(cyl(0.62,0.7,0.62,std("#cbb28a",{roughness:0.98}),0,0.31,0,24));
 valve.add(cyl(0.5,0.5,0.1,std("#35a8e8",{emissive:"#126a9a",emissiveIntensity:0.8,roughness:0.2}),0,0.6,0,24));
 const rim2=mesh(new THREE.TorusGeometry(0.6,0.09,10,32),std("#a8845e",{roughness:1}),0,0.64,0);rim2.rotation.x=Math.PI/2;valve.add(rim2);
 for(const sx of[-1,1])valve.add(cyl(0.05,0.06,1.45,std("#7a5226"),sx*0.68,0.72,0,10));
 const bar=cyl(0.045,0.045,1.45,std("#8a6238"),0,1.42,0,10);bar.rotation.z=Math.PI/2;valve.add(bar);
 valve.add(cyl(0.018,0.018,0.75,std("#5a4020"),0,1.05,0,8));
 valve.add(cyl(0.17,0.13,0.3,std("#8a5a34",{roughness:0.9}),0,0.55,0,16));
 valve.add(cyl(0.15,0.15,0.05,std("#5ac8f2",{emissive:"#2a9ad8",emissiveIntensity:0.9}),0,0.69,0,16));
 const droplet=ell(0.09,std("#5ac8f2",{emissive:"#2a9ad8",emissiveIntensity:2.0}),1.82,1.9,-1.55,0.75,1.7,0.75);
 droplet.castShadow=false;root.add(droplet);
 const reactor=new THREE.Group();reactor.position.set(0,1.55,-2.2);root.add(reactor);
 const col=cyl(0.42,0.55,2.9,std("#bfeaff",{emissive:"#5ac8f2",emissiveIntensity:0.9,transparent:true,opacity:0.34,roughness:0.2}),0,0,0,24);
 col.castShadow=false;reactor.add(col);
 for(let i=0;i<4;i++){const r=mesh(new THREE.TorusGeometry(0.5-i*0.03,0.035,8,32),std("#ffe14d",{emissive:"#c8a008",emissiveIntensity:1.2}),0,-1.1+i*0.72,0);
  r.rotation.x=Math.PI/2;r.castShadow=false;reactor.add(r);
  const ch=cone(0.17,0.34,std("#5ac8f2",{emissive:"#2a9ad8",emissiveIntensity:1.6}),0,-0.75+i*0.72,0.3,12);ch.castShadow=false;reactor.add(ch);}
 reactor.add(cyl(0.62,0.72,0.22,std("#cfa873",{roughness:1}),0,1.55,0,24));
 const benchG=new THREE.Group();benchG.position.set(-3.15,0,-2.9);benchG.rotation.y=0.35;root.add(benchG);
 for(let rI=0;rI<2;rI++){benchG.add(box(1.25,0.09,0.34,std("#8a6238"),0,0.42,-0.35+rI*0.62));
  benchG.add(box(1.25,0.34,0.07,std("#7a5226"),0,0.68,-0.52+rI*0.62));
  for(const sx of[-1,1])benchG.add(box(0.09,0.42,0.3,std("#5a4020"),sx*0.52,0.21,-0.35+rI*0.62));}
 const chapel=new THREE.Group();chapel.position.set(3.35,0,-4.6);root.add(chapel);
 const ca=archGlow(1.15,1.9,"#ffcf7a");chapel.add(ca);
 chapel.add(box(0.1,0.62,0.08,std("#f7ecd2",{emissive:"#ffe9a8",emissiveIntensity:0.7}),0,1.25,0.12));
 chapel.add(box(0.4,0.1,0.08,std("#f7ecd2",{emissive:"#ffe9a8",emissiveIntensity:0.7}),0,1.36,0.12));
 for(let i=0;i<4;i++){const b=barrel(1.05);b.position.set(2.75+i*0.55,0,-3.95+(i%2)*0.3);root.add(b);
  const a=amphora(1.0);a.position.set(-2.85-i*0.5,0,-4.05+(i%2)*0.28);root.add(a);}
 for(let i=0;i<9;i++){const x=-2.6+i*0.65,z=-0.95+Math.sin(i*1.4)*0.18;
  root.add(ell(0.14,std("#d8b47e",{roughness:1}),x,0.1,z,1.25,0.7,1));}
 const steam:THREE.Mesh[]=[];
 for(let i=0;i<14;i++){const s=ell(0.42,std("#ffffff",{transparent:true,opacity:0.6,roughness:1}),-7+R()*14,5.8+R()*1.8,-9+R()*3,1.5,0.42,1);
  s.castShadow=false;root.add(s);steam.push(s);}
 const spray=new THREE.Group();spray.position.set(0,1.6,-2.2);root.add(spray);
 for(let i=0;i<42;i++){const s=sph(0.026+R()*0.032,std("#ffe9a8",{emissive:"#ffb84a",emissiveIntensity:2.0}),-3.2+R()*6.4,R()*1.9,(R()-0.5)*1.2);s.castShadow=false;spray.add(s);}
 const sparks=new THREE.Group();sparks.position.set(0,0.7,-1.6);root.add(sparks);
 for(let i=0;i<20;i++){const s=sph(0.038,std("#fff2b8",{emissive:"#ffb81e",emissiveIntensity:2.6}),-2.8+R()*5.6,R()*1.3,(R()-0.5)*0.9);s.castShadow=false;sparks.add(s);}
 const droplets:THREE.Mesh[]=[];
 for(let i=0;i<9;i++){const d=ell(0.05,std("#5ac8f2",{emissive:"#2a9ad8",emissiveIntensity:1.8}),-2.4+R()*4.8,0.8+R()*1.6,-2.2+R()*0.8,0.8,1.5,0.8);d.castShadow=false;root.add(d);droplets.push(d);}
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<24;i++){const lf=ell(0.045,std("#e8c88a",{transparent:true,opacity:0.85}),-4+R()*8,0.4+R()*3.4,-3.2+R()*4.2,1.5,0.35,0.8);lf.castShadow=false;root.add(lf);leaves.push(lf);}
 const lampGlows:THREE.Mesh[]=[];
 for(const [x,y,z] of [[-2.2,2.2,-2.0],[2.2,2.2,-2.0],[-3.6,1.7,-3.4],[3.7,1.75,-3.5]] as [number,number,number][]){
  const lamp=sph(0.1,std("#ffd98a",{emissive:"#ffb84a",emissiveIntensity:2.4}),x,y,z);lamp.castShadow=false;root.add(lamp);lampGlows.push(lamp);
  root.add(cyl(0.03,0.04,y,std("#5a4020"),x,y/2,z,8));
  root.add(cone(0.24,0.22,std("#c85a34",{roughness:0.7}),x,y+0.14,z,16));}
 const boards:Record<string,THREE.Group>={};
 const mk=(k:string,t:string,sub:string,x:number,y:number,z:number,bg="#2a1e08",fg="#ffffff",ac="#e8a81e")=>{
  const b=board(t,1.2,0.78,bg,fg,sub,ac);b.position.set(x,y,z);root.add(b);boards[k]=b;};
 mk("floors","18 FLOORS\nUNDERGROUND!","",0,3.5,-2.75,"#340e0e","#ffe2a8","#e83a2a");
 mk("because","BECAUSE","20,000 VANISHED",0.42,3.08,-2.75,"#0c2a4a","#bfe6ff","#35a8ff");
 mk("85m","85 METRES\nDEEP!","",0,3.45,-3.1,"#2a1e08","#ffe2a8");
 mk("stables","STABLES + FOOD","NEAR THE TOP",0,3.35,-2.75,"#0c2a1a","#c8ffd8","#2ecc71");
 mk("schools","HOMES + SCHOOLS","CHAPELS BELOW",0,3.3,-2.6,"#2a2408","#f7e34a","#f2d81e");
 mk("doors","STONE DOORS","SEALED INSIDE",0,3.35,-2.75,"#340e0e","#ffb8a8","#e83a2a");
 mk("halfton","HALF-TON","BOULDERS",0.05,3.3,-2.6,"#340e0e","#ffb8a8","#e83a2a");
 mk("shafts","50+ SHAFTS","FRESH AIR",0,3.35,-2.75,"#0c2a34","#bff2ff","#12c8d8");
 mk("well","WELL 55M+","PROTECTED WATER",0.05,3.3,-2.75,"#0c2a34","#bff2ff","#12c8d8");
 mk("months","CENTURIES","MONTHS BELOW",0,3.35,-2.75,"#0c2a1a","#c8ffd8","#2ecc71");
 mk("1963","1963","WALL BROKE THROUGH",0.1,3.35,-2.75,"#2a1e08","#ffe2a8");
 mk("rooms","ROOM AFTER\nROOM!","",0,3.4,-2.85,"#0c2a1a","#c8ffd8","#2ecc71");
 mk("payoff","ONE HIDDEN CITY\n20,000 LIVES","",0,3.45,-2.75,"#0c2a1a","#c8ffd8","#2ecc71");
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows};
}
