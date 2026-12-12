// axolotl Video 149 — kanal Xochimilco 3D penuh: chinampa, ahuejote, trajinera
// warna-warni, lily, axolotl ref foto nyata (kepala lebar pipih, mata kecil,
// senyum lebar, 3 tangkai insang berbulu tiap sisi, badan panjang, ekor sirip,
// 4 kaki berjari; hero pink bentuk peliharaan dikenal + axolotl liar gelap
// berbintik di kanan). Cutaway blastema + jantung/otak (bagian, bukan utuh).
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
function ahuejote(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const bark=std("#5a4632",{roughness:0.95});
 const trunk=cyl(0.10,0.20,3.4,bark,0,1.7,0,12);trunk.rotation.z=(R()-0.5)*0.10;g.add(trunk);
 const gr=["#3e7a34","#4c8a3c","#5a9a44","#35702e"];
 for(let i=0;i<7;i++){const a=R()*6.28;g.add(tube([[0,2.6+R()*0.6,0],[Math.cos(a)*0.55,3.6+R()*0.5,Math.sin(a)*0.55],[Math.cos(a)*0.85,4.5+R()*0.6,Math.sin(a)*0.85]],0.04,bark));}
 for(let i=0;i<14;i++){const a=R()*6.28,rr=R()*0.95;g.add(ell(0.42+R()*0.30,std(gr[i%4],{roughness:0.9}),Math.cos(a)*rr,3.9+R()*1.3,Math.sin(a)*rr,0.85,1.35,0.85));}return g;}
function reed(x:number,z:number,s:number,R:()=>number){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 for(let i=0;i<9;i++){const dx=(R()-0.5)*0.34,dz=(R()-0.5)*0.34,h=0.9+R()*0.8;
  const st=cyl(0.016,0.026,h,std(i%2?"#3a8a44":"#57b25e",{roughness:0.8}),dx,h/2,dz,6);st.rotation.z=(R()-0.5)*0.24;g.add(st);
  if(i%3===0)g.add(ell(0.09,std("#f2d84a",{roughness:0.6}),dx,h+0.05,dz,1,0.55,1));}return g;}
function axolotl(bodyC:string,bellyC:string,gillC:string,speckle:boolean,R:()=>number){
 const g=new THREE.Group();const body=std(bodyC,{roughness:0.42}),belly=std(bellyC,{roughness:0.45}),gill=std(gillC,{roughness:0.5,emissive:"#5a0e1e",emissiveIntensity:0.25});
 g.add(ell(0.50,body,0.08,0,0,1.65,0.60,0.82));
 g.add(ell(0.44,belly,0.05,-0.13,0.05,1.5,0.42,0.66));
 g.add(ell(0.46,body,0.02,0.14,0,1.45,0.42,0.70));
 if(speckle)for(let i=0;i<40;i++){const fx=-0.6+R()*1.5;g.add(ell(0.045,std("#2e2a1a",{roughness:0.7}),fx,0.22-Math.abs(fx)*0.07,(R()-0.5)*0.62,1.4,0.4,1));}
 // ekor panjang + sirip atas/bawah tembus cahaya
 const tail=ell(0.44,body,1.05,0,0,1.55,0.42,0.52);g.add(tail);
 const finM=std(gillC,{roughness:0.35,transparent:true,opacity:0.55});
 const fin=ell(0.42,finM,1.08,0.10,0,1.6,0.75,0.14);g.add(fin);
 const fin2=ell(0.40,finM,1.08,-0.14,0,1.55,0.55,0.12);g.add(fin2);
 const head=new THREE.Group();head.position.set(-0.78,0.05,0);g.add(head);
 head.add(ell(0.40,body,0,0,0,1.05,0.68,1.02));           // kepala lebar pipih
 head.add(ell(0.34,belly,-0.10,-0.12,0.03,1.0,0.45,0.88)); // rahang bawah
 head.add(ell(0.30,body,-0.22,0.08,0,0.9,0.5,0.95));       // moncong tumpul
 for(const sz of[-1,1]){
  head.add(ell(0.055,std("#14100e",{roughness:0.2}),-0.30,0.13,sz*0.27,0.85,1,0.6)); // mata kecil
  head.add(sph(0.018,std("#ffffff"),-0.34,0.17,sz*0.30));
  head.add(ell(0.075,std("#f28ab8",{roughness:0.5,transparent:true,opacity:0.75}),-0.22,-0.02,sz*0.36,1,0.6,0.35)); // pipi
  // 3 tangkai insang berbulu tiap sisi (ref gills)
  for(let k=0;k<3;k++){
   const gx=0.16+k*0.10,gy=0.16-k*0.13;
   head.add(tube([[gx,gy,sz*0.30],[gx+0.34,gy+0.20-k*0.06,sz*0.52],[gx+0.62,gy+0.30-k*0.10,sz*0.60]],0.045,gill));
   for(let j=0;j<9;j++){const t=j/8;const fx=gx+0.10+t*0.5,fy=gy+0.05+t*(0.24-k*0.08),fz=sz*(0.38+t*0.22);
    const fil=cone(0.028,0.20,gill,fx,fy+0.07,fz,7);fil.rotation.z=-0.7;fil.rotation.x=sz*0.5;head.add(fil);
    const fil2=cone(0.024,0.16,gill,fx,fy-0.05,fz,7);fil2.rotation.z=2.4;head.add(fil2);}
  }
 }
 // senyum lebar
 head.add(tube([[-0.52,-0.10,0.20],[-0.58,-0.16,0],[-0.52,-0.10,-0.20]],0.020,std("#7a2a3a",{roughness:0.4})));
 const legs:THREE.Group[]=[];
 const legPos:[number,number][]=[[-0.48,1],[-0.48,-1],[0.52,1],[0.52,-1]];
 legPos.forEach(([lx,sz])=>{const leg=new THREE.Group();leg.position.set(lx,-0.16,sz*0.32);g.add(leg);legs.push(leg);
  leg.add(tube([[0,0,0],[-0.08,-0.18,sz*0.20],[-0.04,-0.32,sz*0.34]],0.070,body));
  leg.add(ell(0.13,belly,-0.04,-0.36,sz*0.42,1.25,0.30,1.0));
  for(let k=0;k<4;k++)leg.add(ell(0.038,body,-0.16+k*0.085,-0.38,sz*0.54,1.6,0.35,0.8));});
 return{g,head,legs};}
export type ForestSet={beetle:THREE.Group;head:THREE.Group;antennae:THREE.Group;legs:THREE.Group[];ant:THREE.Group;
 spray:THREE.Group;steam:THREE.Mesh[];droplets:THREE.Mesh[];reactor:THREE.Group;valve:THREE.Group;droplet:THREE.Mesh;
 sparks:THREE.Group;boards:Record<string,THREE.Group>;ferns:THREE.Group[];leaves:THREE.Mesh[];
 stars:THREE.Points;moon:THREE.Mesh;lampGlows:THREE.Mesh[];};
export type JungleSet=ForestSet;
export function buildJungle(root:THREE.Object3D):ForestSet{
 const R=rng(1492026);
 const cv=document.createElement("canvas");cv.width=64;cv.height=512;const gg=cv.getContext("2d")!;
 const grad=gg.createLinearGradient(0,0,0,512);grad.addColorStop(0,"#aee3f5");grad.addColorStop(0.45,"#c8ecd8");grad.addColorStop(1,"#5a9a72");
 gg.fillStyle=grad;gg.fillRect(0,0,64,512);const bgTex=new THREE.CanvasTexture(cv);bgTex.colorSpace=THREE.SRGBColorSpace;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(70,34),new THREE.MeshBasicMaterial({map:bgTex,fog:false}));
 backdrop.position.set(0,7,-13);backdrop.castShadow=false;backdrop.receiveShadow=false;root.add(backdrop);
 for(let i=0;i<6;i++){const ray=mesh(new THREE.ConeGeometry(0.55+R()*0.5,11,12,1,true),
  new THREE.MeshBasicMaterial({color:"#fff2c8",transparent:true,opacity:0.10,depthWrite:false,side:THREE.DoubleSide}),-5+i*2+R(),5.4,-4.5-R()*2);
  ray.rotation.z=0.32;ray.castShadow=false;ray.receiveShadow=false;root.add(ray);}
 // chinampa foreground (duo berdiri) + kanal di belakang
 const bank=mesh(new THREE.CircleGeometry(30,48),std("#4c8a3c",{roughness:0.95}),0,0,-2);
 bank.rotation.x=-Math.PI/2;bank.castShadow=false;root.add(bank);
 const soil=mesh(new THREE.CircleGeometry(6.5,40),std("#6a7a3e",{roughness:0.95}),0,0.012,-1.2);
 soil.rotation.x=-Math.PI/2;soil.scale.set(1.4,0.55,1);soil.castShadow=false;root.add(soil);
 const waterM=std("#1e7a8a",{roughness:0.16,metalness:0.08,transparent:true,opacity:0.94});
 const water=box(26,0.10,7.5,waterM,0,0.30,-5.2);water.castShadow=false;root.add(water);
 const water2=box(26,0.08,3.4,std("#3aa8b8",{roughness:0.14,transparent:true,opacity:0.88}),0,0.34,-3.3);water2.castShadow=false;root.add(water2);
 const shallow=box(7.5,0.05,2.6,std("#57c4c8",{roughness:0.14,transparent:true,opacity:0.55}),0,0.24,-0.55);shallow.castShadow=false;root.add(shallow);
 for(let i=0;i<46;i++){const x=-6+R()*12,z=-6.5+R()*5.4;
  const rip=mesh(new THREE.TorusGeometry(0.10+R()*0.22,0.012,6,24),std("#dff6ff",{roughness:0.2,transparent:true,opacity:0.75}),x,0.40,z);
  rip.rotation.x=Math.PI/2;rip.scale.set(1.6,1,1);rip.castShadow=false;root.add(rip);}
 // lily pad + bunga kanal
 for(let i=0;i<34;i++){const x=-6+R()*12,z=-6.2+R()*4.6;if(Math.abs(x)<1.6&&z>-2.4)continue;
  const pad=mesh(new THREE.CircleGeometry(0.16+R()*0.20,18),std(i%2?"#3a8a44":"#4ca653",{roughness:0.7}),x,0.42,z);
  pad.rotation.x=-Math.PI/2;pad.castShadow=false;root.add(pad);
  if(i%4===0){for(let k=0;k<5;k++){const a=k*1.257;root.add(ell(0.05,std("#f28ab8",{roughness:0.5}),x+Math.cos(a)*0.07,0.47,z+Math.sin(a)*0.07,1,0.5,1));}
   root.add(sph(0.035,std("#f2d84a"),x,0.49,z));}}
 // baris tanaman chinampa: selada + marigold oranye/kuning
 for(let row=0;row<3;row++)for(let i=0;i<14;i++){const x=-4.6+i*0.72+(row%2)*0.3,z=1.15+row*0.55;if(Math.abs(x)<1.5)continue;
  root.add(ell(0.17,std(row%2?"#67b854":"#4ca653",{roughness:0.85}),x,0.14,z,1.25,0.62,1.1));
  if(i%3===0)root.add(sph(0.065,std(i%2?"#e87a1e":"#f2c81e",{roughness:0.55}),x,0.30,z));}
 for(let i=0;i<200;i++){const x=-6.5+R()*13,z=-2.8+R()*6;if(Math.abs(x)<1.3&&z>-1.6&&z<1.5)continue;
  const h=0.22+R()*0.34;const blade=cone(0.028,h,std(i%3?"#4c9a44":"#67b854",{roughness:0.8}),x,h/2,z,6);
  blade.rotation.z=(R()-0.5)*0.35;blade.castShadow=false;root.add(blade);}
 const treePos:[number,number,number][]=[[-3.6,-3.8,1.15],[3.7,-3.9,1.2],[-2.1,-5.2,1.45],[2.3,-5.4,1.5],[-5.3,-2.6,1.0],[5.4,-2.7,1.05],[0,-6.6,1.7],[-4.5,-5.8,1.55],[4.6,-5.9,1.6],[-6.5,-4.6,1.4],[6.6,-4.7,1.45]];
 treePos.forEach(([x,z,s])=>root.add(ahuejote(x,z,s,R)));
 for(let i=0;i<16;i++){const x=-6+R()*12,z=-4.8+R()*3.2;if(Math.abs(x)<2.0)continue;
  root.add(ell(0.42+R()*0.34,std(["#3e7a34","#4c8a3c","#35702e"][i%3],{roughness:0.9}),x,0.5,z,1.25,0.75,1.1));}
 const ferns:THREE.Group[]=[];
 const reedPos:[number,number,number][]=[[-2.3,-1.7,1.1],[2.45,-1.8,1.0],[-3.5,-0.7,0.9],[3.6,-0.8,0.95],[-1.9,0.85,0.75],[2.0,0.8,0.8],[-4.6,-2.5,1.25],[4.7,-2.6,1.3]];
 reedPos.forEach(([x,z,s])=>{const f=reed(x,z,s,R);ferns.push(f);root.add(f);});
 // TRAJINERA warna-warni latar kanan (ref foto): lambung datar, lengkung cat, meja+kursi
 const traj=new THREE.Group();traj.position.set(3.15,0.42,-4.35);traj.rotation.y=-0.38;traj.scale.setScalar(0.82);root.add(traj);
 traj.add(box(2.9,0.22,1.05,std("#1e6aa8",{roughness:0.6}),0,0,0));
 traj.add(box(2.9,0.14,1.12,std("#e83a2e",{roughness:0.6}),0,0.16,0));
 traj.add(box(2.5,0.08,0.85,std("#f2d84a",{roughness:0.6}),0,0.27,0));
 for(const sx of[-1.05,1.05]){traj.add(cyl(0.045,0.045,1.25,std("#e83a2e"),sx,0.9,-0.38,10));traj.add(cyl(0.045,0.045,1.25,std("#1e9a5a"),sx,0.9,0.38,10));}
 const arch=mesh(new THREE.TorusGeometry(0.42,0.07,10,24,Math.PI),std("#e86a1e",{roughness:0.5}),-1.05,1.52,0);arch.rotation.y=Math.PI/2;traj.add(arch);
 const arch2=mesh(new THREE.TorusGeometry(0.42,0.07,10,24,Math.PI),std("#c42a8a",{roughness:0.5}),1.05,1.52,0);arch2.rotation.y=Math.PI/2;traj.add(arch2);
 traj.add(box(2.2,0.10,0.95,std("#7a4a8a",{roughness:0.6}),0,1.58,0));
 for(let i=0;i<8;i++)traj.add(sph(0.075,std(["#f2d84a","#e83a2e","#1e9a5a","#f28ab8"][i%4]),-0.95+i*0.27,1.70,0.42));
 traj.add(box(1.15,0.08,0.55,std("#c45a1e"),0,0.62,0));
 for(const sx of[-0.45,0.45])traj.add(box(0.08,0.36,0.45,std("#8a5a2e"),sx,0.42,0));
 for(let i=0;i<4;i++){traj.add(box(0.30,0.07,0.30,std(["#e83a2e","#1e9a5a","#f2d84a","#1e6aa8"][i]),-0.75+i*0.5,0.45,0.34));}
 const traj2=traj.clone();traj2.position.set(-3.6,0.42,-5.1);traj2.rotation.y=0.42;traj2.scale.setScalar(0.62);root.add(traj2);
 const leaves:THREE.Mesh[]=[];
 for(let i=0;i<30;i++){const leaf=ell(0.045+R()*0.03,std(["#f28ab8","#f2d84a","#e87a1e"][i%3],{roughness:0.8}),-4.5+R()*9,R()*4.2,-3.5+R()*4.5,1.8,0.18,0.9);
  leaf.castShadow=false;leaves.push(leaf);root.add(leaf);}
 // batang apung hero
 const heroLog=cyl(0.18,0.22,3.2,std("#5a4028",{roughness:0.95}),0,0.46,-1.05,18);heroLog.rotation.z=Math.PI/2;root.add(heroLog);
 for(let i=0;i<7;i++)root.add(ell(0.19,std("#4c8a44",{roughness:0.95}),-1.25+i*0.42,0.68,-1.0,1.3,0.35,1));
 // AXOLOTL HERO pink kepala kiri ekor kanan
 const hero=axolotl("#f0aebE","#f9d8de","#e85a7a",false,R);
 const beetle=hero.g;beetle.position.set(0,0.78,0.45);beetle.scale.setScalar(0.60);beetle.rotation.z=0.06;root.add(beetle);
 const head=hero.head;const legs=hero.legs;
 // tunas kaki baru (bud) di kaki depan kiri + titik sel menyala (sparks)
 const sparks=new THREE.Group();sparks.position.set(-0.55,-0.30,0.62);beetle.add(sparks);
 sparks.add(ell(0.095,std("#f9c8d4",{roughness:0.35,emissive:"#8a2a44",emissiveIntensity:0.5}),0,0,0,1,1.25,1));
 for(let i=0;i<26;i++){const a=R()*6.28,rr=0.10+R()*0.16;
  const dot=sph(0.020,std(i%2?"#ffe14d":"#7fd4ff",{roughness:0.2,emissive:i%2?"#a86a08":"#0e4a66",emissiveIntensity:0.9}),Math.cos(a)*rr,Math.sin(a)*rr,(R()-0.5)*0.2);
  dot.castShadow=false;sparks.add(dot);}
 // cincin pertumbuhan di sekitar tunas (antennae)
 const antennae=new THREE.Group();antennae.position.set(-0.55,-0.30,0.66);beetle.add(antennae);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(0.13+i*0.085,0.009,8,36),
  new THREE.MeshStandardMaterial({color:"#7fd4ff",transparent:true,opacity:0.85-i*0.2,roughness:0.2,emissive:"#0e6a9a",emissiveIntensity:0.8}),0,0,i*0.05);
  ring.castShadow=false;antennae.add(ring);}
 // AXOLOTL LIAR gelap berbintik kanan (ant) — akurasi warna liar
 const wild=axolotl("#4a4a34","#6a6a4e","#7a3a3a",true,R);
 const ant=wild.g;ant.position.set(1.02,0.52,-0.85);ant.scale.setScalar(0.42);ant.rotation.y=0.25;root.add(ant);
 // aliran sel blastema (spray) + gelembung (steam) + tetes air (droplets)
 const spray=new THREE.Group();spray.position.set(-0.95,0.85,0.95);root.add(spray);
 for(let i=0;i<22;i++){const c=sph(0.020+R()*0.018,std(i%3?"#f28ab8":"#ffe14d",{roughness:0.3,emissive:"#6a1e34",emissiveIntensity:0.5}),(R()-0.5)*1.1,(R()-0.5)*0.8,(R()-0.5)*0.4);
  c.castShadow=false;spray.add(c);}
 const steam:THREE.Mesh[]=[];const bubM=new THREE.MeshStandardMaterial({color:"#dff6ff",transparent:true,opacity:0.65,roughness:0.1});
 for(let i=0;i<24;i++){const s=sph(0.035+R()*0.06,bubM,-1.6+R()*3.2,0.45+R()*0.8,-1.6+R()*1.0);s.castShadow=false;steam.push(s);root.add(s);}
 const droplets:THREE.Mesh[]=[];const dropM=new THREE.MeshStandardMaterial({color:"#bfeaff",transparent:true,opacity:0.9,roughness:0.12});
 for(let i=0;i<22;i++){const d=sph(0.026+R()*0.028,dropM,(R()-0.5)*1.6,0.7+R()*1.0,-0.9+(R()-0.5)*0.6);d.castShadow=false;droplets.push(d);root.add(d);}
 // CUTAWAY BLASTEMA (reactor): panel, tunggul kaki, gugus sel, tulang/otot/saraf tumbuh
 const reactor=new THREE.Group();reactor.position.set(0.08,2.55,-2.05);reactor.scale.setScalar(0.001);root.add(reactor);
 reactor.add(box(2.7,1.65,0.16,std("#173a4a",{roughness:0.6}),0,0,-0.30));
 reactor.add(box(2.5,1.45,0.10,std("#bfe8f2",{roughness:0.5}),0,0,-0.20));
 const stump=tube([[-1.0,0.25,0],[-0.55,0.10,0],[-0.18,0.02,0]],0.20,std("#f0aebe",{roughness:0.45}));reactor.add(stump);
 reactor.add(ell(0.21,std("#f9d8de",{roughness:0.4}),-0.16,0.02,0,0.6,1,1));
 for(let i=0;i<34;i++){const a=R()*6.28,rr=R()*0.34;
  reactor.add(sph(0.055+R()*0.045,std(i%3?"#f28ab8":"#ffe14d",{roughness:0.35,emissive:"#6a1e34",emissiveIntensity:0.45}),0.18+Math.cos(a)*rr,Math.sin(a)*rr*0.8,0.05+R()*0.15));}
 reactor.add(tube([[0.35,0.05,0.05],[0.75,-0.05,0.05],[1.08,-0.22,0.05]],0.075,std("#ffffff",{roughness:0.35}))); // tulang baru
 reactor.add(tube([[0.35,0.22,0.02],[0.78,0.12,0.02],[1.05,-0.02,0.02]],0.06,std("#c42a3a",{roughness:0.45}))); // otot
 reactor.add(tube([[0.35,-0.14,0.08],[0.78,-0.24,0.08],[1.08,-0.36,0.08]],0.035,std("#f2d84a",{roughness:0.35}))); // saraf
 for(let k=0;k<4;k++)reactor.add(ell(0.05,std("#f0aebe"),1.16,-0.30+k*0.02,-0.12+k*0.09,1.7,0.4,0.8)); // jari tumbuh
 const lbl=textPlane("BLASTEMA",1.15,0.34,"#ffffff","#173a4a","","#e85a7a");lbl.position.set(0,0.62,0.02);reactor.add(lbl);
 // JANTUNG + OTAK bagian (valve) kanan bawah
 const valve=new THREE.Group();valve.position.set(0.46,1.04,0.55);root.add(valve);
 const heartM=std("#d81e3a",{roughness:0.32,emissive:"#5a0814",emissiveIntensity:0.45});
 valve.add(ell(0.17,heartM,-0.30,0.10,0,1,1.1,0.9));valve.add(ell(0.15,heartM,-0.13,0.12,0,1,1.05,0.9));
 const htip=cone(0.17,0.34,heartM,-0.22,-0.14,0,18);htip.rotation.z=Math.PI;valve.add(htip);
 valve.add(ell(0.09,std("#f28ab8",{roughness:0.35,emissive:"#8a2a44",emissiveIntensity:0.7}),-0.30,0.02,0.13,1,1,0.5)); // bagian tumbuh
 const brainM=std("#f2a8c0",{roughness:0.42});
 for(let i=0;i<9;i++){const a=i/9*6.28;valve.add(ell(0.11,brainM,0.28+Math.cos(a)*0.13,0.08+Math.sin(a)*0.10,(i%3-1)*0.06,1.15,0.85,1));}
 valve.add(ell(0.10,std("#ffe14d",{roughness:0.3,emissive:"#a86a08",emissiveIntensity:0.8}),0.40,0.16,0.10,1,0.9,0.7)); // seksi otak tumbuh
 const droplet=sph(0.075,std("#ffe14d",{roughness:0.25,emissive:"#a86a08",emissiveIntensity:0.9}),0,0,0);
 droplet.position.set(-0.55,1.45,-0.9);droplet.castShadow=false;root.add(droplet);
 const boards:Record<string,THREE.Group>={};
 const mkBoard=(key:string,text:string,sub:string,x:number,y:number,accent="#0a7a9a")=>{
  const b=board(text,1.16,0.60,"#ffffff","#173a2a",sub,accent);b.position.set(x*0.52,y+0.22,-2.15);boards[key]=b;root.add(b);};
 mkBoard("brain","REGROWS\nBRAIN","PARTS OF IT!",-1.25,2.35,"#e85a7a");
 mkBoard("scars","NO SCARS!","REBUILDS CLEAN",1.25,2.35,"#1e9a5a");
 mkBoard("xochi","XOCHIMILCO","MEXICO CITY CANALS",0,2.75,"#0a7a9a");
 mkBoard("bud","LEG BUD","GROWS BACK",-1.2,2.35,"#e85a7a");
 mkBoard("blastema","BLASTEMA","CELLS REBUILD IT",1.25,2.35,"#c42a8a");
 mkBoard("spine","TAIL + JAW","AND SPINAL CORD",-1.2,2.35,"#0a6a9a");
 mkBoard("organs","HEART +\nBRAIN","PARTS REGROW",1.25,2.35,"#d81e3a");
 mkBoard("notwhole","NOT WHOLE","BRAIN — SECTIONS",-1.2,2.35,"#7a4a8a");
 mkBoard("again","AGAIN +\nAGAIN","NO SCAR LEFT",0,2.75,"#1e9a5a");
 mkBoard("healing","HELP HEALING","SOMEDAY?",-1.2,2.35,"#0a7a9a");
 mkBoard("limited","HUMANS:","FAR MORE LIMITED",1.25,2.35,"#c45a1e");
 mkBoard("endangered","CRITICALLY","ENDANGERED",-1.2,2.35,"#c42a1e");
 mkBoard("protect","PROTECT","XOCHIMILCO!",0,2.95,"#1e9a5a");
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial());stars.visible=false;root.add(stars);
 const moon=sph(0.1,std("#ffffff"),0,-10,0);moon.visible=false;root.add(moon);
 return{beetle,head,antennae,legs,ant,spray,steam,droplets,reactor,valve,droplet,sparks,boards,ferns,leaves,stars,moon,lampGlows:[]};
}
