// brinicle Video 161 — bawah es laut Antarktika 3D penuh ref foto nyata:
// diagram brinicle (tabung es berongga turun dari sea ice ke dasar, bintang laut
// di dasar), Odontaster validus ungu, bulu babi merah Sterechinus neumayeri
// berduri. Terang terbaca: air cyan terang, es putih, dasar pasir pucat.
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.65,metalness:0.04,...o});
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
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#14506a",{roughness:0.85}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#14506a"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}
const ICE="#f4fbff",ICEB="#bfe6f8",BRINE="#18b8e8",DEEP="#0a6a9a";
function starfish(col:string,s=1){
 const g=new THREE.Group();
 g.add(ell(0.20*s,std(col,{roughness:0.75}),0,0.07*s,0,1,0.45,1));
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2+0.4;
  const arm=ell(0.17*s,std(col,{roughness:0.75}),Math.cos(a)*0.30*s,0.06*s,Math.sin(a)*0.30*s,1.9,0.38,0.62);
  arm.rotation.y=-a;g.add(arm);
  for(let j=1;j<=3;j++)g.add(sph(0.028*s,std("#ffe2c8",{roughness:0.6}),Math.cos(a)*(0.16+j*0.13)*s,0.13*s,Math.sin(a)*(0.16+j*0.13)*s));}
 return g;}
function urchin(col:string,s=1){
 const g=new THREE.Group();
 g.add(ell(0.20*s,std(col,{roughness:0.7}),0,0.16*s,0,1,0.82,1));
 for(let k=0;k<26;k++){const a=k/26*Math.PI*2,el=0.25+((k*7)%5)*0.22;
  const spk=cone(0.016*s,0.34*s,std(col,{roughness:0.6}),Math.cos(a)*0.24*s,(0.16+Math.sin(el)*0.17)*s,Math.sin(a)*0.24*s,5);
  spk.rotation.z=-Math.cos(a)*(1.2-el*0.5);spk.rotation.x=Math.sin(a)*(1.2-el*0.5);g.add(spk);}
 return g;}
function brinicleHero(){
 const g=new THREE.Group();
 // outer hollow ice tube: tapered translucent, wider at sea-ice top
 const outer=cyl(0.42,0.17,3.5,std(ICE,{transparent:true,opacity:0.52,roughness:0.25,emissive:"#9ad4f0",emissiveIntensity:0.35}),0,0,0,26);
 g.add(outer);
 const outer2=cyl(0.30,0.11,3.5,std(ICEB,{transparent:true,opacity:0.55,roughness:0.2,emissive:"#6ab8e8",emissiveIntensity:0.5}),0,0,0.02,22);
 g.add(outer2);
 // inner super-cold brine stream (stays liquid)
 const inner=cyl(0.19,0.08,3.7,std(BRINE,{transparent:true,opacity:0.92,roughness:0.15,emissive:"#0a8ac8",emissiveIntensity:0.9}),0,-0.05,0.03,18);
 inner.castShadow=false;g.add(inner);
 // icy rings / ridges down the tube
 for(let i=0;i<9;i++){const y=1.55-i*0.38,r=0.40-i*0.028;
  const ring=mesh(new THREE.TorusGeometry(r,0.02,10,36),std(i%2?ICE:ICEB,{roughness:0.35,emissive:"#8ac8e8",emissiveIntensity:0.35}),0,y,0);
  ring.rotation.x=Math.PI/2;g.add(ring);}
 // salt crystals sparkling inside
 const R=rng(161);
 for(let i=0;i<26;i++){const y=1.6-R()*3.3,a=R()*Math.PI*2,rr=0.10+R()*0.16;
  const c=sph(0.03+R()*0.025,std("#ffffff",{emissive:"#bfefff",emissiveIntensity:1.6,roughness:0.3}),Math.cos(a)*rr,y,Math.sin(a)*rr+0.05);
  c.castShadow=false;g.add(c);}
 // pointed tip + brine drip
 const tip=cone(0.17,0.55,std(ICE,{transparent:true,opacity:0.92,roughness:0.25,emissive:"#9ad4f0",emissiveIntensity:0.5}),0,-2.0,0,20);
 tip.rotation.x=Math.PI;g.add(tip);
 const drip=sph(0.09,std(BRINE,{transparent:true,opacity:0.9,emissive:"#0a8ac8",emissiveIntensity:1.1}),0,-2.38,0.03);
 drip.scale.set(0.8,1.35,0.8);drip.castShadow=false;g.add(drip);
 // sea-ice cap it grows from
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;
  g.add(ell(0.55,std(i%2?ICE:ICEB,{roughness:0.5}),Math.cos(a)*0.55,1.86,Math.sin(a)*0.4,1.3,0.5,1));}
 g.add(ell(0.7,std(ICE,{roughness:0.5}),0,1.95,0,1.5,0.55,1.1));
 return g;}
function frozenWeb(){
 const g=new THREE.Group();
 const disc=mesh(new THREE.CircleGeometry(1.55,40),std("#cfeefc",{transparent:true,opacity:0.55,roughness:0.3,emissive:"#9ad4f0",emissiveIntensity:0.3}),0,0.05,0);
 disc.rotation.x=-Math.PI/2;disc.scale.set(1.35,0.8,1);g.add(disc);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+0.3;
  g.add(tube([[0,0.09,0],[Math.cos(a)*0.85,0.09,Math.sin(a)*0.55],[Math.cos(a)*1.7,0.08,Math.sin(a)*1.0]],0.055,std(ICEB,{roughness:0.35,emissive:"#7ac0e8",emissiveIntensity:0.4})));}
 const s1=starfish("#e8703a",1.25);s1.position.set(-0.75,0.06,0.35);s1.rotation.y=0.7;g.add(s1);
 const s2=starfish("#8a4a9a",1.05);s2.position.set(0.85,0.06,-0.25);s2.rotation.y=2.1;g.add(s2);
 const u1=urchin("#c83a3a",1.15);u1.position.set(0.25,0.04,0.62);g.add(u1);
 const u2=urchin("#3a2a4e",0.95);u2.position.set(-1.25,0.04,-0.4);g.add(u2);
 // translucent ice shells encasing them
 for(const [x,z,r] of [[-0.75,0.35,0.62],[0.85,-0.25,0.52],[0.25,0.62,0.45]] as const){
  const sh=ell(r,std(ICE,{transparent:true,opacity:0.38,roughness:0.2,emissive:"#a8dcf8",emissiveIntensity:0.5}),x,0.16,z,1.25,0.5,1);
  sh.castShadow=false;g.add(sh);}
 return g;}
function iceBlockCutaway(){
 const g=new THREE.Group();
 // sea-ice block cross-section with brine channels squeezed out
 g.add(box(1.45,0.75,0.65,std("#a8dcf4",{transparent:true,opacity:0.92,roughness:0.4}),0,1.55,0));
 g.add(box(1.45,0.22,0.67,std(ICEB,{roughness:0.5}),0,1.05,0));
 for(let i=0;i<6;i++){const x=-0.68+i*0.27;
  g.add(tube([[x,1.9,0.37],[x+0.06,1.45,0.37],[x,1.02,0.37]],0.035,std(BRINE,{emissive:"#0a8ac8",emissiveIntensity:0.9,roughness:0.3})));
  const d=sph(0.055,std(BRINE,{emissive:"#0a8ac8",emissiveIntensity:1.2}),x,0.86-(i%3)*0.16,0.37);d.scale.set(0.8,1.4,0.8);g.add(d);}
 for(let i=0;i<14;i++){const R=rng(50+i);
  g.add(sph(0.035,std("#ffffff",{emissive:"#dff4ff",emissiveIntensity:1.2}),-0.75+R()*1.5,1.25+R()*0.6,0.37));}
 // small brinicle under block
 const sm=brinicleHero();sm.scale.setScalar(0.42);sm.position.set(0,0.05,0);g.add(sm);
 return g;}
function fish(colA:string,colB:string,s=1){
 const g=new THREE.Group();
 g.add(ell(0.3*s,std(colA,{roughness:0.35,metalness:0.25}),0,0,0,1.5,0.85,0.42));
 g.add(ell(0.28*s,std(colB,{roughness:0.4}),-0.08*s,-0.1*s,0,1.35,0.6,0.44));
 const tail=cone(0.2*s,0.34*s,std(colB,{roughness:0.5}),-0.52*s,0,0,4);tail.rotation.z=Math.PI/2;tail.scale.z=0.3;g.add(tail);
 const fin=cone(0.14*s,0.26*s,std(colB,{roughness:0.5}),0.02*s,0.3*s,0,4);fin.scale.z=0.3;g.add(fin);
 for(const sz of[-1,1])g.add(sph(0.045*s,std("#101418"),0.3*s,0.08*s,sz*0.11*s));
 return g;}
function kelp(R:()=>number,h:number,col="#2a9a6a"){
 const g=new THREE.Group();
 for(let i=0;i<9;i++){const x=(R()-0.5)*0.5,z=(R()-0.5)*0.4,lean=(R()-0.5)*0.55;
  g.add(tube([[x,0,z],[x+lean*0.4,h*0.55,z],[x+lean,h*(0.8+R()*0.35),z]],0.035,std(i%3?col:"#4ac88a",{roughness:0.85})));
  g.add(ell(0.09,std("#f2c84a",{roughness:0.7}),x+lean*0.5,h*0.5,z,1,1.5,1));}
 return g;}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1612026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#aee6f8");grad.addColorStop(0.4,"#4ab8e0");grad.addColorStop(0.78,"#6ac8d8");grad.addColorStop(1,"#b8e4d0");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(90,44),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,9,-18);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 const starGeo=new THREE.BufferGeometry();const sp:number[]=[];
 for(let i=0;i<110;i++)sp.push(-14+R()*28,0.5+R()*8,-9+R()*6);
 starGeo.setAttribute("position",new THREE.Float32BufferAttribute(sp,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:"#ffffff",size:0.055,fog:false,transparent:true,opacity:0.7}));
 root.add(stars);
 const moon=sph(0.9,std("#fff6d8",{emissive:"#ffe9a8",emissiveIntensity:1.8,roughness:0.4}),5.5,9.5,-15);
 moon.castShadow=false;root.add(moon);
 // seabed pale sand + court
 const floor=mesh(new THREE.CircleGeometry(36,48),std("#c8b490",{roughness:0.98}),0,0,-3);
 floor.rotation.x=-Math.PI/2;floor.castShadow=false;root.add(floor);
 const court=mesh(new THREE.CircleGeometry(5.2,44),std("#e0cda4",{roughness:0.95}),0,0.015,0.2);
 court.rotation.x=-Math.PI/2;court.scale.set(1.45,0.7,1);court.castShadow=false;root.add(court);
 for(let i=0;i<44;i++){const x=-6+R()*12,z=-3.6+R()*6;
  const ripple=ell(0.4,std(i%2?"#d8c298":"#ecdab2",{roughness:0.98}),x,0.03,z,1.5+R(),0.1,0.45);
  ripple.rotation.y=R()*0.8;ripple.castShadow=false;root.add(ripple);}
 // SEA-ICE CEILING across top background (ref diagram: grey-white ice slab)
 for(let i=0;i<16;i++){const x=-8+i*1.05,z=-4.6+((i*37)%3)*0.7;
  root.add(ell(0.85+R()*0.4,std(i%2?ICE:ICEB,{roughness:0.55}),x,4.55+R()*0.35,z,1.35,0.55,1.1));
  const ic=cone(0.13+R()*0.1,0.7+R()*0.9,std(ICE,{transparent:true,opacity:0.9,roughness:0.3,emissive:"#9ad4f0",emissiveIntensity:0.35}),x+0.3,3.95,z+0.3,12);
  ic.rotation.x=Math.PI;root.add(ic);}
 for(const sx of[-1,1])for(let i=0;i<4;i++){
  root.add(ell(0.9,std(i%2?ICEB:ICE,{roughness:0.55}),sx*(3.6+i*1.1),4.3,-2.2-i*0.5,1.3,0.55,1.1));}
 const ferns:THREE.Group[]=[];
 for(const sx of[-1,1])for(let i=0;i<6;i++){
  const x=sx*(3.4+R()*2.6),z=-4.6+R()*3.4;
  root.add(ell(0.75+R()*0.5,std("#7a8a8c",{roughness:0.95}),x,0.25,z,1.25,0.75,1));
  const k=kelp(R,1.2+R()*1.0,i%2?"#2a9a6a":"#1a7a8a");k.position.set(x,0.4,z);root.add(k);ferns.push(k);
  const sg=kelp(R,0.9+R()*0.8);sg.position.set(sx*(2.6+R()*2.8),0,-1.2-R()*2.6);root.add(sg);ferns.push(sg);}
 for(let i=0;i<20;i++){const x=-6.5+R()*13,z=-3.8+R()*5.8;if(Math.abs(x)<1.7&&z>-1.4)continue;
  const sg=kelp(R,0.6+R()*0.8);sg.position.set(x,0,z);root.add(sg);ferns.push(sg);}
 // many starfish + urchins + shells on seabed (HARUS BANYAK)
 for(let i=0;i<30;i++){const x=-6+R()*12,z=-3.4+R()*5.6;if(Math.abs(x)<1.6&&z>-1.3)continue;
  if(i%3===0){const s=starfish(["#e8703a","#8a4a9a","#e84a6a"][i%3],0.8+R()*0.5);s.position.set(x,0.03,z);s.rotation.y=R()*3;root.add(s);}
  else if(i%3===1){const u=urchin(i%2?"#c83a3a":"#3a2a4e",0.75+R()*0.45);u.position.set(x,0.02,z);root.add(u);}
  else root.add(ell(0.16,std(i%2?"#f7e8d8":"#f2c8d8",{roughness:0.6}),x,0.07,z,1.25,0.55,1));}
 for(const sx of[-1,1]){const fg=kelp(R,1.5);fg.position.set(sx*2.15,0,1.15);root.add(fg);ferns.push(fg);
  const s=starfish(sx<0?"#e8703a":"#8a4a9a",1.0);s.position.set(sx*2.5,0.03,0.55);root.add(s);}
 const beetle=new THREE.Group();beetle.position.set(0,2.35,-2.9);beetle.add(brinicleHero());root.add(beetle);
 const head=new THREE.Group();head.position.set(0,2.6,-4.6);root.add(head);
 const halo=mesh(new THREE.TorusGeometry(2.35,0.035,10,72),std("#dff4ff",{emissive:"#a8dcf8",emissiveIntensity:1.5,transparent:true,opacity:0.7}),0,0,0);
 halo.castShadow=false;head.add(halo);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
  const dot=sph(0.07,std("#ffffff",{emissive:"#bfefff",emissiveIntensity:1.4,transparent:true,opacity:0.85}),Math.cos(a)*2.35,Math.sin(a)*2.35,0);
  dot.castShadow=false;head.add(dot);}
 const antennae=new THREE.Group();root.add(antennae);const legs:THREE.Group[]=[];
 const rayM=std("#eafcff",{emissive:"#bfefff",emissiveIntensity:1.2,transparent:true,opacity:0.06,roughness:0.2});
 for(const [tx,ty,tz] of [[-2.6,2.2,-3.6],[-0.9,2.8,-4.2],[0.9,2.6,-3.8],[2.7,2.1,-3.5]] as [number,number,number][]){
  const g=new THREE.Group();const len=4.6;
  const beam=cyl(0.04,0.17,len,rayM,tx+len*0.14,ty+len*0.44,tz,12);beam.rotation.z=0.30;beam.castShadow=false;g.add(beam);
  antennae.add(g);legs.push(g);}
 const ant=new THREE.Group();ant.position.set(1.95,0,-2.25);ant.add(frozenWeb());root.add(ant);
 const valve=new THREE.Group();valve.position.set(-1.95,0.4,-2.25);valve.add(iceBlockCutaway());root.add(valve);
 const droplet=sph(0.11,std(BRINE,{transparent:true,opacity:0.85,emissive:"#0a8ac8",emissiveIntensity:1.3,roughness:0.15}),-1.18,2.35,-1.5);
 droplet.scale.set(0.8,1.4,0.8);droplet.castShadow=false;root.add(droplet);
 const reactor=new THREE.Group();reactor.position.set(0,2.0,-2.35);root.add(reactor);
 for(let i=0;i<7;i++){const f=fish("#c8dcea","#35a8e8",0.85);
  f.position.set(-1.5+i*0.5,Math.sin(i*1.6)*0.35,(i%3-1)*0.3);f.rotation.y=i<3?0.25:-0.25;reactor.add(f);}
 const steam:THREE.Mesh[]=[];
 for(let i=0;i<12;i++){const f=fish(i%2?"#7ac8e8":"#c8dcea",i%2?"#dff4ff":"#35a8e8",0.7+R()*0.5);
  const holder=new THREE.Group();holder.add(f);holder.position.set(-8+R()*16,3.4+R()*1.8,-8.5+R()*2.5);
  root.add(holder);steam.push(holder as unknown as THREE.Mesh);}
 const spray=new THREE.Group();spray.position.set(0,1.4,-2.2);root.add(spray);
 for(let i=0;i<46;i++){const s=sph(0.025+R()*0.045,std("#eafcff",{transparent:true,opacity:0.65,emissive:"#9ae4ff",emissiveIntensity:1.4}),-3.4+R()*6.8,R()*2.4,(R()-0.5)*1.4);s.castShadow=false;spray.add(s);}
 const sparks=new THREE.Group();sparks.position.set(0,0.8,-1.6);root.add(sparks);
 for(let i=0;i<22;i++){const s=sph(0.035,std("#ffffff",{emissive:"#bfefff",emissiveIntensity:2.0}),-3+R()*6,R()*1.8,(R()-0.5)*1);s.castShadow=false;sparks.add(s);}
 const droplets:THREE.Mesh[]=[];
 for(let i=0;i<10;i++){const d=sph(0.05+R()*0.04,std(BRINE,{transparent:true,opacity:0.75,emissive:"#0a8ac8",emissiveIntensity:1.3}),-2.6+R()*5.2,0.6+R()*2,-2.4+R());d.scale.set(0.8,1.4,0.8);d.castShadow=false;root.add(d);droplets.push(d);}
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<24;i++){const lf=ell(0.045,std("#ffffff",{transparent:true,opacity:0.85,emissive:"#dff4ff",emissiveIntensity:0.8}),-4+R()*8,0.4+R()*3.4,-3.4+R()*4.4,1.4,0.5,0.8);lf.castShadow=false;root.add(lf);leaves.push(lf);}
 const lampGlows:THREE.Mesh[]=[];
 for(const [x,y,z] of [[-2.4,0.75,-2.2],[2.45,0.8,-2.1],[-3.8,1.0,-3.6],[3.85,1.05,-3.5]] as [number,number,number][]){
  const anem=new THREE.Group();anem.position.set(x,0,z);
  anem.add(cyl(0.2,0.26,y,std("#e86a8a",{roughness:0.8}),0,y/2,0,14));
  for(let k=0;k<9;k++){const a=k/9*Math.PI*2;
   anem.add(tube([[0,y,0],[Math.cos(a)*0.22,y+0.22,Math.sin(a)*0.22]],0.035,std("#f2a8c8",{roughness:0.7})));}
  root.add(anem);
  const glow=sph(0.1,std("#ffd9ec",{emissive:"#ff9ac8",emissiveIntensity:1.8}),x,y+0.24,z);glow.castShadow=false;root.add(glow);lampGlows.push(glow);}
 const boards:Record<string,THREE.Group>={};
 const mk=(k:string,t:string,sub:string,x:number,y:number,z:number,bg="#06283a",fg="#ffffff",ac="#12c8d8")=>{
  const b=board(t,1.25,0.8,bg,fg,sub,ac);b.position.set(x,y,z);root.add(b);boards[k]=b;};
 mk("hook","ICE FINGER?!","GROWS UNDERWATER",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 mk("because","BECAUSE","SALTY BRINE SINKS",0,3.42,-2.15,"#06283a","#bfefff","#12c8d8");
 mk("antarctica","ANTARCTICA","AIR BELOW -20C",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 mk("plume","HEAVIER","SINKS IN A PLUME",0,3.42,-2.15,"#06283a","#bfefff","#12c8d8");
 mk("freeze","FREEZE ITSELF?","WHY NOT?",0,3.42,-2.15,"#2a2408","#f7e34a","#f2d81e");
 mk("liquid","STAYS LIQUID","SALT LOWERS FREEZING",0,3.42,-2.15,"#0c2a34","#bff2ff","#12c8d8");
 mk("tube","HOLLOW TUBE","SEAWATER FREEZES AROUND",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 mk("straw","ICE STRAW?","MADE OF ICE",0,3.42,-2.15,"#2a2408","#f7e34a","#f2d81e");
 mk("brinicle","BRINICLE","FRAGILE + SLOW",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 mk("bbc","BBC 2011","FIRST FILMED FORMING",0,3.42,-2.15,"#340e0e","#ffe2a8","#e83a2a");
 mk("hours","5-6 HOURS","NOT INSTANT",0,3.42,-2.15,"#2a2408","#ffe14d","#f2c84a");
 mk("web","ICE WEB","SPREADS ON FLOOR",0,3.42,-2.15,"#06283a","#bfefff","#12c8d8");
 mk("froze","FROZE SLOWLY","STARFISH + URCHINS",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 mk("payoff","SLOW SALTY\nICE FINGER","",0,3.42,-2.15,"#0a2a4a","#dff4ff","#35b8e8");
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows};
}
