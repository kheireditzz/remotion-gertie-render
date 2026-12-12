// Video 156 Chile miners — tambang San Jose Atacama 3D volumetrik.
// Ref foto nyata: ref-photos/ref-fenix-capsule.png (Fenix 2: putih CHILE/FENIX 2,
// stripe merah, mesh biru tengah, mesh merah bawah, roda pemandu, sangkar atas),
// ref-mine-surface.jpg (bukit tan Atacama, rig bor tinggi, truk, tenda).
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.85,metalness:0,...o});
function mesh(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0){const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;return q;}
const box=(w:number,h:number,d:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(r0:number,r1:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=24)=>mesh(new THREE.CylinderGeometry(r0,r1,h,s),m,x,y,z);
const sph=(r:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.SphereGeometry(r,28,20),m,x,y,z);
const cone=(r:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=20)=>mesh(new THREE.ConeGeometry(r,h,s),m,x,y,z);
const tube=(pts:[number,number,number][],r:number,m:THREE.Material)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),28,r,10,false),m);
const rng=(seed:number)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};};
const ell=(r:number,m:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const q=sph(r,m,x,y,z);q.scale.set(sx,sy,sz);return q;};
export function textPlane(text:string,w:number,h:number,bg="#ffffff",fg="#1a2a1a",sub="",accent="#c02020"){
 const cv=document.createElement("canvas");cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext("2d")!;
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=accent;g.fillRect(0,0,cv.width,cv.height*0.14);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";const lines=text.split("\n");
 const fs=Math.min(cv.width/(Math.max(...lines.map(l=>l.length))*0.60),cv.height/(lines.length+(sub?1.4:0.6)));
 g.font=`900 ${fs}px Arial,sans-serif`;
 lines.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(sub?0.42:0.55)+(i-(lines.length-1)/2)*fs*1.08));
 if(sub){g.font=`700 ${fs*0.42}px Arial,sans-serif`;g.fillStyle=accent;g.fillText(sub,cv.width/2,cv.height*0.82);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.castShadow=false;return m;}
function board(text:string,w:number,h:number,bg:string,fg:string,sub="",accent="#c02020"){
 const grp=new THREE.Group();grp.add(box(w+0.12,h+0.12,0.08,std("#5a3d24",{roughness:0.9}),0,0,-0.05));
 const p=textPlane(text,w,h,bg,fg,sub,accent);p.position.z=0.01;grp.add(p);
 for(const sx of[-1,1])grp.add(cyl(0.035,0.045,1.0,std("#4a3421"),sx*w*0.38,-h/2-0.45,-0.05,10));return grp;}

export type JungleSet={
 capsule:THREE.Group; drillBit:THREE.Group; note:THREE.Group; noteBig:THREE.Group;
 boards:Record<string,THREE.Group>; calTiles:THREE.Group[]; dust:THREE.Group;
 ration:THREE.Group; flags:THREE.Group; minerHero:THREE.Group; shaft:THREE.Group;
 stars:THREE.Points; moon:THREE.Mesh; lampGlows:THREE.Mesh[];
};
export type ShipSet=JungleSet;

function rig(x:number,z:number,s:number,col:string){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const steel=std(col,{roughness:0.45,metalness:0.65}),dark=std("#3a3f46",{roughness:0.5,metalness:0.6});
 for(const sx of[-1,1])for(const sz of[-1,1]){const leg=cyl(0.05,0.07,4.6,steel,sx*0.42,2.3,sz*0.42,10);leg.rotation.z=-sx*0.09;leg.rotation.x=sz*0.09;g.add(leg);}
 for(let i=0;i<6;i++){const y=0.6+i*0.72,w=0.92-i*0.07;
  g.add(box(w,0.06,0.06,steel,0,y,0.42-i*0.03));g.add(box(w,0.06,0.06,steel,0,y,-0.42+i*0.03));
  g.add(box(0.06,0.06,w,steel,0.42-i*0.03,y,0));g.add(box(0.06,0.06,w,steel,-0.42+i*0.03,y,0));}
 g.add(box(1.15,0.5,1.0,dark,0,0.25,0));g.add(box(0.5,0.7,0.5,std("#c8432b",{roughness:0.5,metalness:0.3}),0.55,0.65,0));
 g.add(cyl(0.07,0.07,4.4,dark,0,2.4,0,14));
 const bit=cone(0.16,0.55,std("#8a929c",{metalness:0.8,roughness:0.3}),0,0.15,0,16);bit.rotation.x=Math.PI;g.add(bit);
 g.add(box(0.7,0.35,0.08,std("#f4f1e8"),0,4.75,0.3));
 return g;}
function truck(x:number,z:number,yaw:number,col:string){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;
 const body=std(col,{roughness:0.35,metalness:0.25});
 g.add(box(1.7,0.42,0.72,body,0,0.48,0));g.add(box(0.72,0.5,0.68,body,0.42,0.88,0));
 g.add(box(0.6,0.34,0.7,std("#9fd4e8",{roughness:0.12,metalness:0.4}),0.44,0.92,0));
 g.add(box(0.72,0.3,0.74,std("#5a4632"),-0.45,0.78,0));
 for(const sx of[-0.55,0.55])for(const sz of[-0.38,0.38]){const w=cyl(0.21,0.21,0.13,std("#1c1e22",{roughness:0.9}),sx,0.21,sz,20);w.rotation.x=Math.PI/2;g.add(w);
  const hub=cyl(0.09,0.09,0.15,std("#c8ccd2",{metalness:0.7,roughness:0.3}),sx,0.21,sz,14);hub.rotation.x=Math.PI/2;g.add(hub);}
 return g;}
function tent(x:number,z:number,col:string){
 const g=new THREE.Group();g.position.set(x,0,z);
 const roof=cone(0.95,0.75,std(col,{roughness:0.8}),0,1.05,0,4);roof.rotation.y=Math.PI/4;roof.scale.set(1.25,1,1);g.add(roof);
 g.add(box(1.35,0.75,1.0,std("#f2ead8",{roughness:0.9}),0,0.38,0));
 g.add(box(0.42,0.62,0.05,std("#3a3f46"),0,0.32,0.52));return g;}
function capsuleBuild(){
 const g=new THREE.Group();
 const white=std("#f4f1e8",{roughness:0.38,metalness:0.35}),blue=std("#3a6ea8",{roughness:0.4,metalness:0.4}),
 red=std("#c8432b",{roughness:0.42,metalness:0.35}),dark=std("#2c3138",{roughness:0.5,metalness:0.6});
 // badan torpedo 3 zona seperti ref Fenix 2
 g.add(cyl(0.30,0.34,1.05,white,0,1.55,0,32));
 const dome=sph(0.30,white,0,2.08,0);dome.scale.y=0.75;g.add(dome);
 g.add(cyl(0.345,0.345,0.16,red,0,1.78,0,32));
 g.add(cyl(0.35,0.35,0.95,blue,0,0.55,0,32));
 g.add(cyl(0.35,0.30,0.75,red,0,-0.30,0,32));
 const tip=sph(0.30,red,0,-0.68,0);tip.scale.y=0.7;g.add(tip);
 // mesh cage: cincin + jeruji vertikal di zona biru/merah
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;
  g.add(cyl(0.016,0.016,1.55,dark,Math.cos(a)*0.365,0.22,Math.sin(a)*0.365,6));}
 for(let i=0;i<6;i++){const ring=mesh(new THREE.TorusGeometry(0.365,0.018,8,36),dark,0,-0.45+i*0.28,0);ring.rotation.x=Math.PI/2;g.add(ring);}
 // jendela kecil + roda pemandu
 g.add(box(0.20,0.26,0.05,std("#9fd4e8",{roughness:0.1,metalness:0.4}),0,1.62,0.32));
 for(const y of[1.95,-0.55])for(const sx of[-1,1]){
  const w=cyl(0.11,0.11,0.07,std("#8a6a3a",{metalness:0.6,roughness:0.35}),sx*0.38,y,0,18);w.rotation.z=Math.PI/2;g.add(w);}
 // sangkar atas kuning + kabel
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.add(cyl(0.02,0.02,0.42,std("#e8b93a",{metalness:0.5,roughness:0.4}),Math.cos(a)*0.20,2.42,Math.sin(a)*0.20,8));}
 const topRing=mesh(new THREE.TorusGeometry(0.20,0.025,8,28),std("#e8b93a",{metalness:0.5}),0,2.62,0);topRing.rotation.x=Math.PI/2;g.add(topRing);
 g.add(cyl(0.028,0.028,3.4,dark,0,4.3,0,10));
 const label=textPlane("FENIX 2",0.52,0.20,"#f4f1e8","#1a3a6e","","#f4f1e8");label.position.set(0,1.28,0.345);g.add(label);
 const label2=textPlane("CHILE",0.44,0.16,"#f4f1e8","#1a3a6e","","#f4f1e8");label2.position.set(0,1.98,0.315);g.add(label2);
 return g;}

export function buildJungle(root:THREE.Object3D):JungleSet{
 const R=rng(1562010);
 const sand=std("#c8a878",{roughness:0.98}),sand2=std("#b89468",{roughness:0.98}),rock=std("#8a7460",{roughness:0.98}),rock2=std("#6e5a4a",{roughness:0.98});
 const ground=mesh(new THREE.CircleGeometry(30,48),sand,0,0,-7);ground.rotation.x=-Math.PI/2;ground.castShadow=false;root.add(ground);
 const pad=mesh(new THREE.CircleGeometry(5.2,40),std("#d8bc90",{roughness:0.98}),0,0.012,-0.7);pad.rotation.x=-Math.PI/2;pad.castShadow=false;root.add(pad);
 // bukit Atacama berlapis
 const hills:[number,number,number,number][]=[[-9,-13,7,3.4],[-2,-15,9,4.2],[6,-13.5,8,3.8],[12,-11,6,2.8],[-13,-9,6,2.6],[3,-11,6,2.4]];
 hills.forEach(([x,z,r,h],i)=>{const m=cone(r,h,i%2?sand2:rock,x,h/2-0.2,z,36);m.scale.z=0.62;root.add(m);});
 for(let i=0;i<90;i++){const x=-7+R()*14,z=-5+R()*7;if(Math.abs(x)<1.6&&z>-1.2)continue;
  root.add(ell(0.10+R()*0.30,i%3?rock:sand2,x,0.07,z,1.35,0.55,1));}
 for(let i=0;i<26;i++){const x=-6.5+R()*13,z=-4.6+R()*5.6;if(Math.abs(x)<2&&z>-2)continue;
  const bush=ell(0.22+R()*0.2,std(i%2?"#7a8a4e":"#5e7a42",{roughness:0.95}),x,0.18,z,1.3,0.65,1.1);root.add(bush);}
 // jalan tanah + kerucut lalu lintas
 const road=box(13,0.03,1.15,std("#a8845c",{roughness:1}),0,0.02,2.35);road.castShadow=false;root.add(road);
 // rig bor + truk + tenda kamp penyelamatan (padat, rapi)
 root.add(rig(-2.9,-3.4,1.05,"#7a4a3a"));root.add(rig(3.05,-3.7,0.92,"#5a6e7e"));root.add(rig(-4.6,-2.2,0.7,"#8a5a42"));
 root.add(truck(-3.4,0.9,0.25,"#f4f1e8"));root.add(truck(3.55,0.75,-0.3,"#c8432b"));root.add(truck(4.4,-1.7,0.9,"#3a6ea8"));
 root.add(tent(-4.15,-0.9,"#3a6ea8"));root.add(tent(4.25,-0.55,"#e8b93a"));root.add(tent(-3.1,-4.9,"#c8432b"));root.add(tent(2.2,-5.1,"#2a8a6e"));
 for(let i=0;i<10;i++)root.add(box(0.42,0.42,0.42,std(["#a87c4e","#7a8a4e","#c8432b","#3a6ea8"][i%4]),-2.2+(i%5)*0.5,0.21+Math.floor(i/5)*0.44,-2.55));
 // mulut terowongan tambang di bukit tengah-belakang + penyangga kayu
 const tunnel=new THREE.Group();tunnel.position.set(0,0,-3.15);root.add(tunnel);
 const hillM=cone(3.1,3.4,rock,0,1.5,-0.9,36);hillM.scale.z=0.7;tunnel.add(hillM);
 const mouth=cyl(1.05,1.05,0.5,std("#241a12",{roughness:1}),0,1.02,0.55,32);mouth.rotation.x=Math.PI/2;tunnel.add(mouth);
 const arch=mesh(new THREE.TorusGeometry(1.08,0.13,10,36,Math.PI),std("#6e4e2e",{roughness:0.9}),0,1.02,0.82);tunnel.add(arch);
 for(const sx of[-1,1])tunnel.add(box(0.22,2.05,0.22,std("#6e4e2e",{roughness:0.9}),sx*1.08,1.0,0.82));
 tunnel.add(box(2.4,0.24,0.24,std("#6e4e2e",{roughness:0.9}),0,2.12,0.82));
 // rel + gerobak tambang
 for(const sx of[-0.28,0.28])root.add(box(0.07,0.07,3.4,std("#8a929c",{metalness:0.75,roughness:0.3}),sx,0.06,-1.15));
 for(let i=0;i<8;i++)root.add(box(0.85,0.06,0.22,std("#5a4632"),0,0.03,0.35-i*0.42));
 const cart=new THREE.Group();cart.position.set(-1.85,0,-0.55);cart.rotation.y=0.35;root.add(cart);
 cart.add(box(0.85,0.5,0.62,std("#4a5560",{metalness:0.55,roughness:0.45}),0,0.48,0));
 for(let i=0;i<7;i++)cart.add(ell(0.13,std("#3a3230",{roughness:0.95}),(R()-0.5)*0.55,0.78,(R()-0.5)*0.35,1.2,0.7,1));
 for(const sx of[-0.3,0.3])for(const sz of[-0.33,0.33]){const w=cyl(0.14,0.14,0.08,std("#22262c",{metalness:0.6}),sx,0.14,sz,18);w.rotation.x=Math.PI/2;cart.add(w);}
 // poros penyelamatan vertikal (cutaway) kanan-tengah
 const shaft=new THREE.Group();shaft.position.set(1.08,0,-2.05);root.add(shaft);
 shaft.add(cyl(0.52,0.52,4.6,std("#9aa4ae",{metalness:0.65,roughness:0.35,transparent:true,opacity:0.35,side:THREE.DoubleSide}),0,2.3,0,28));
 for(let i=0;i<7;i++){const r=mesh(new THREE.TorusGeometry(0.52,0.035,8,32),std("#5a646e",{metalness:0.7,roughness:0.3}),0,0.35+i*0.65,0);r.rotation.x=Math.PI/2;shaft.add(r);}
 shaft.add(cyl(0.72,0.85,0.3,std("#6e5a4a"),0,0.15,0,28));
 // kapsul hero
 const capsule=capsuleBuild();capsule.position.set(1.08,1.55,-2.05);root.add(capsule);
 // mata bor + catatan kecil
 const drillBit=new THREE.Group();drillBit.position.set(-1.02,1.5,-1.6);root.add(drillBit);
 drillBit.add(cyl(0.09,0.09,2.6,std("#8a929c",{metalness:0.8,roughness:0.3}),0,1.3,0,16));
 const bitTip=cone(0.30,0.62,std("#6e7884",{metalness:0.85,roughness:0.25}),0,-0.25,0,20);bitTip.rotation.x=Math.PI;drillBit.add(bitTip);
 for(let i=0;i<5;i++){const fl=box(0.52,0.07,0.16,std("#aab4be",{metalness:0.8,roughness:0.3}),0,0.05+i*0.34,0);fl.rotation.y=i*0.9;drillBit.add(fl);}
 const note=new THREE.Group();note.position.set(0.34,-0.05,0.18);note.rotation.z=-0.18;drillBit.add(note);
 note.add(box(0.52,0.36,0.03,std("#fdf6e0",{roughness:0.9})));
 const nt=textPlane("LOS 33",0.48,0.32,"#fdf6e0","#8a2a1a","","#fdf6e0");nt.position.z=0.025;note.add(nt);
 note.add(box(0.56,0.07,0.045,std("#c8432b"),0,0.10,0.01));
 // catatan besar bukti
 const noteBig=new THREE.Group();noteBig.position.set(0,2.62,-1.95);root.add(noteBig);
 noteBig.add(box(2.15,1.35,0.07,std("#fdf6e0",{roughness:0.9})));
 const nb=textPlane("ESTAMOS BIEN\nEN EL REFUGIO\nLOS 33",2.0,1.2,"#fdf6e0","#8a2a1a","WE ARE WELL — THE 33","#fdf6e0");nb.position.z=0.05;noteBig.add(nb);
 noteBig.add(box(2.2,0.13,0.09,std("#c8432b"),0,0.52,0.02));
 // ransum: kaleng + sendok + peti
 const ration=new THREE.Group();ration.position.set(0,0,-1.65);root.add(ration);
 ration.add(box(1.7,0.14,0.8,std("#6e4e2e"),0,0.72,0));
 for(const sx of[-0.75,0.75])ration.add(box(0.12,0.72,0.7,std("#5a3d24"),sx,0.36,0));
 for(let i=0;i<8;i++){ration.add(cyl(0.11,0.11,0.24,std(["#c8432b","#3a6ea8","#e8b93a","#2a8a6e"][i%4],{metalness:0.4,roughness:0.35}),-0.63+(i%4)*0.42,0.91,-0.18+Math.floor(i/4)*0.38,20));}
 ration.add(ell(0.16,std("#d8dde2",{metalness:0.8,roughness:0.25}),0.25,0.84,0.28,1.5,0.28,0.8));
 // bendera Chile + dunia
 const flags=new THREE.Group();flags.position.set(0,0,-2.7);root.add(flags);
 const flagCols:[string,string,string][]=[["#3a6ea8","#ffffff","#c8432b"],["#c8432b","#ffffff","#3a6ea8"],["#2a8a6e","#e8b93a","#c8432b"],["#ffffff","#c8432b","#3a6ea8"],["#e8b93a","#2a8a6e","#ffffff"]];
 flagCols.forEach((cols,i)=>{const x=-2.4+i*1.2;flags.add(cyl(0.03,0.04,2.5,std("#8a929c",{metalness:0.6}),x,1.25,0,10));
  cols.forEach((c,k)=>flags.add(box(0.72,0.17,0.03,std(c,{roughness:0.8}),x+0.38,2.32-k*0.18,0)));});
 // penambang hero muncul (helm + kacamata hitam) — stickman 3D sederhana volumetrik
 const minerHero=new THREE.Group();minerHero.position.set(1.08,0,-0.75);root.add(minerHero);
 minerHero.add(cyl(0.30,0.36,0.85,std("#2a8a6e",{roughness:0.8}),0,0.95,0,20));
 minerHero.add(sph(0.34,std("#e8b88a",{roughness:0.7}),0,1.72,0));
 const helm=sph(0.38,std("#e8b93a",{roughness:0.45}),0,1.86,0);helm.scale.y=0.62;minerHero.add(helm);
 minerHero.add(cyl(0.44,0.44,0.06,std("#e8b93a",{roughness:0.45}),0,1.80,0,28));
 minerHero.add(box(0.52,0.16,0.06,std("#14181e",{roughness:0.25}),0,1.72,0.31));
 for(const sx of[-1,1]){const arm=cyl(0.09,0.10,0.78,std("#2a8a6e"),sx*0.48,1.35,0,14);arm.rotation.z=sx*2.45;minerHero.add(arm);
  minerHero.add(cyl(0.13,0.15,0.62,std("#3a4232"),sx*0.17,0.32,0,14));}
 // debu runtuhan
 const dust=new THREE.Group();dust.position.set(0,1.1,-2.3);root.add(dust);
 for(let i=0;i<16;i++)dust.add(ell(0.28+R()*0.35,std("#d8c4a4",{roughness:1,transparent:true,opacity:0.75}),(R()-0.5)*2.6,R()*1.5,(R()-0.5)*0.8,1.4,0.8,1));
 // papan diegetik
 const boards:Record<string,THREE.Group>={};
 const mk=(k:string,t:string,sub:string,x:number,y:number,z:number,bg="#fdf6e0",fg="#8a2a1a",ac="#c8432b")=>{
  const b=board(t,1.85,1.0,bg,fg,sub,ac);b.position.set(x,y,z);boards[k]=b;root.add(b);};
 mk("hook","33 MEN\n69 DAYS","TRAPPED UNDERGROUND",-1.08,2.68,-2.35);
 mk("collapse","5 AUG 2010","SAN JOSE MINE, CHILE",-1.1,2.62,-2.4);
 mk("depth","700 m\nDOWN","DEEPER THAN 2 EIFFEL TOWERS",-1.08,2.66,-2.35,"#e8f2fb","#1a3a6e","#3a6ea8");
 mk("refuge","THE REFUGE","32 CHILEANS + 1 BOLIVIAN",0,2.55,-2.6);
 mk("ration","2 DAYS OF FOOD","STRETCHED 17 DAYS",0,2.35,-2.5);
 mk("drills","8th DRILL","TAP... TAP... TAP",-1.1,2.68,-2.4,"#e8f2fb","#1a3a6e","#3a6ea8");
 mk("fenix","FENIX","ONLY 53 cm WIDE",-1.08,2.68,-2.35,"#ffffff","#1a3a6e","#c8432b");
 mk("alive","ALL 33\nALIVE!","13 OCTOBER 2010",-1.08,2.68,-2.35,"#eaf7ee","#14532d","#2a8a6e");
 const calTiles:THREE.Group[]=[];
 for(let i=0;i<7;i++){const t=board(`DAY\n${[1,3,5,8,11,14,17][i]}`,0.62,0.72,"#ffffff","#8a2a1a","","#c8432b");
  t.position.set(-1.95+i*0.65,2.15,-2.45);calTiles.push(t);root.add(t);}
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:"#ffffff",size:0.05}));
 stars.visible=false;root.add(stars);
 const moon=sph(0.4,std("#f4f1e8"),8,7,-14);moon.visible=false;root.add(moon);
 return{capsule,drillBit,note,noteBig,boards,calTiles,dust,ration,flags,minerHero,shaft,stars,moon,lampGlows:[]};
}
export const buildShip=buildJungle;
