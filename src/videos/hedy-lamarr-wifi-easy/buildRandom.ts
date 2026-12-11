// Video 130 Hedy Lamarr — dunia 3D volumetrik 4 setup (studio Hollywood 1940an /
// meja player-piano+radio / laut torpedo+warship / masa kini phone-router-satelit),
// prop PBR bervolume mengikuti ref-photos (torpedo WWII, piano roll, radio, paten).
import * as THREE from "three";
const std=(c:string,o:Partial<THREE.MeshStandardMaterialParameters>={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.8,metalness:0.05,...o});
function mesh(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0){const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;return q;}
const box=(w:number,h:number,d:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(r0:number,r1:number,h:number,m:THREE.Material,x=0,y=0,z=0,s=24)=>mesh(new THREE.CylinderGeometry(r0,r1,h,s),m,x,y,z);
const sph=(r:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.SphereGeometry(r,24,18),m,x,y,z);
const cone=(r:number,h:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.ConeGeometry(r,h,24),m,x,y,z);
const tor=(r:number,t:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(new THREE.TorusGeometry(r,t,10,32),m,x,y,z);
function textPlane(text:string,w:number,h:number,bg="#fff8e8",fg="#1a2433",sub=""){
 const cv=document.createElement("canvas");cv.width=1024;cv.height=Math.round(1024*h/w);
 const g=cv.getContext("2d")!;g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);
 g.strokeStyle="#8a6a3a";g.lineWidth=18;g.strokeRect(12,12,cv.width-24,cv.height-24);
 g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";
 const fs=Math.min(cv.height*(sub?0.42:0.55),900/Math.max(6,text.length)*1.42);
 g.font=`900 ${fs}px Arial`;g.fillText(text,cv.width/2,cv.height*(sub?0.36:0.52));
 if(sub){g.font=`700 ${Math.min(cv.height*0.2,900/Math.max(6,sub.length)*1.42)}px Arial`;g.fillStyle="#b03030";g.fillText(sub,cv.width/2,cv.height*0.74);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const grp=new THREE.Group();const p=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:0.85}));p.castShadow=false;grp.add(p);
 const fr=std("#6a4a26");grp.add(box(w+0.08,0.07,0.05,fr,0,h/2+0.02,-0.03),box(w+0.08,0.07,0.05,fr,0,-h/2-0.02,-0.03),box(0.07,h+0.08,0.05,fr,-w/2-0.02,0,-0.03),box(0.07,h+0.08,0.05,fr,w/2+0.02,0,-0.03));
 return grp;
}
function torpedo(scale=1){
 const g=new THREE.Group();const steel=std("#7a8894",{metalness:0.55,roughness:0.35}),dark=std("#33414a",{metalness:0.5,roughness:0.4}),red=std("#b03030");
 const body=cyl(0.21,0.21,1.9,steel);body.rotation.z=Math.PI/2;g.add(body);
 const nose=sph(0.21,red,1.02,0,0);nose.scale.x=1.5;g.add(nose);
 const tail=cone(0.2,0.45,dark,-1.12,0,0);tail.rotation.z=Math.PI/2;g.add(tail);
 g.add(box(0.34,0.5,0.05,dark,-1.25,0,0),box(0.34,0.05,0.5,dark,-1.25,0,0));
 for(let i=0;i<3;i++){const bl=box(0.04,0.34,0.1,std("#c9a44a",{metalness:0.6}),-1.42,0,0);bl.rotation.x=i*Math.PI*2/3;bl.position.y=Math.sin(i*2.1)*0.1;g.add(bl);}
 const band=tor(0.215,0.03,red,0.45,0,0);band.rotation.y=Math.PI/2;g.add(band);
 const band2=tor(0.215,0.03,std("#e8c45a"),-0.4,0,0);band2.rotation.y=Math.PI/2;g.add(band2);
 g.scale.setScalar(scale);return g;
}
function radio(){
 const g=new THREE.Group();const cab=std("#4a3421",{roughness:0.6});
 g.add(box(0.85,0.62,0.42,cab,0,0.31,0));
 g.add(box(0.72,0.48,0.04,std("#2e2013"),0,0.32,0.22));
 const dial=cyl(0.16,0.16,0.05,std("#f2e2b8"),-0.18,0.38,0.25);dial.rotation.x=Math.PI/2;g.add(dial);
 const needle=box(0.02,0.14,0.02,std("#b03030"),-0.18,0.42,0.29);needle.name="needle";g.add(needle);
 for(let i=0;i<3;i++){const k=cyl(0.055,0.055,0.06,std("#c9a44a",{metalness:0.6}),0.14+i*0.14,0.2,0.25);k.rotation.x=Math.PI/2;g.add(k);}
 for(let i=0;i<5;i++)g.add(box(0.3,0.025,0.02,std("#d9c9a0"),0.18,0.38+i*0.055,0.245));
 const ant=cyl(0.012,0.012,1.15,std("#9aa4ae",{metalness:0.7}),0.32,1.1,0);ant.rotation.z=-0.35;g.add(ant);
 g.add(sph(0.035,std("#e8c45a",{emissive:"#a87800"}),0.52,1.62,0));
 return g;
}
function pianoRollProp(){
 const g=new THREE.Group();
 const roll=cyl(0.16,0.16,0.95,std("#f5ecd7"),0,0,0);roll.rotation.z=Math.PI/2;g.add(roll);
 const capL=cyl(0.2,0.2,0.06,std("#6a4a26"),-0.5,0,0);capL.rotation.z=Math.PI/2;g.add(capL);
 const capR=cyl(0.2,0.2,0.06,std("#6a4a26"),0.5,0,0);capR.rotation.z=Math.PI/2;g.add(capR);
 // paper sheet with punched holes (canvas)
 const cv=document.createElement("canvas");cv.width=512;cv.height=256;const c=cv.getContext("2d")!;
 c.fillStyle="#f8f0da";c.fillRect(0,0,512,256);c.fillStyle="#3a2c1c";
 for(let r=0;r<6;r++)for(let i=0;i<16;i++)if((i*7+r*3)%4!==0)c.fillRect(18+i*30,22+r*38,16,9);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const sheet=mesh(new THREE.PlaneGeometry(0.92,0.85),new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,roughness:0.9}),0,-0.5,0.1);
 sheet.rotation.x=0.25;sheet.name="sheet";g.add(sheet);
 return g;
}
function ship(scale=1){
 const g=new THREE.Group();const hullM=std("#4a5a66",{metalness:0.35,roughness:0.5});
 const hull=box(4.6,0.75,1.05,hullM,0,0.35,0);g.add(hull);
 const bow=cone(0.52,1.3,hullM,2.85,0.35,0);bow.rotation.z=-Math.PI/2;bow.scale.z=1.0;g.add(bow);
 g.add(box(4.4,0.12,1.15,std("#6a7a86"),0,0.78,0));
 g.add(box(1.1,0.75,0.8,std("#5a6a76"),-0.2,1.2,0),box(0.7,0.55,0.65,std("#677888"),-0.25,1.8,0));
 g.add(cyl(0.14,0.17,0.85,std("#33414a"),-1.15,1.45,0));
 for(const tx of[1.35,-1.85]){g.add(cyl(0.34,0.38,0.32,std("#54646f"),tx,0.98,0));
  for(const dz of[-0.14,0.14]){const gun=cyl(0.045,0.055,0.95,std("#2e3a42",{metalness:0.6}),tx+0.55,1.12,dz);gun.rotation.z=Math.PI/2-0.12;g.add(gun);}}
 const mast=cyl(0.035,0.035,2.0,std("#33414a"),0.55,2.2,0);g.add(mast);
 const flag=box(0.55,0.32,0.02,std("#b03030"),0.85,3.0,0);flag.name="flag";g.add(flag);
 for(let i=0;i<7;i++)g.add(sph(0.07,std("#f2e2b8",{emissive:"#665522"}),-1.9+i*0.6,0.5,0.54));
 g.scale.setScalar(scale);return g;
}
export type HedySet={
 heroTorpedo:THREE.Group;heroRoll:THREE.Group;seaTorpedo:THREE.Group;shipA:THREE.Group;shipB:THREE.Group;sub:THREE.Group;
 dots:THREE.Mesh[];keys:THREE.Mesh[];roll:PianoRoll;stamp:THREE.Group;patent:THREE.Group;
 boards:Record<string,THREE.Group>;rings:THREE.Mesh[];phoneRoll:THREE.Group;sat:THREE.Group;
 drawer:THREE.Group;purse:THREE.Group;check:THREE.Group;glow:THREE.Mesh[];sea:THREE.Mesh;waves:THREE.Mesh[];
};
type PianoRoll=THREE.Group;
export function buildHedy(root:THREE.Object3D):HedySet{
 const boards:Record<string,THREE.Group>={};const dots:THREE.Mesh[]=[];const keys:THREE.Mesh[]=[];
 const rings:THREE.Mesh[]=[];const glow:THREE.Mesh[]=[];const waves:THREE.Mesh[]=[];
 // ---------- STUDIO x=0 ----------
 const studio=new THREE.Group();root.add(studio);
 studio.add(box(16,0.12,14,std("#8a6a4a"),0,-0.06,-2));
 studio.add(box(16,7,0.3,std("#6478ac"),0,3.5,-4.6));
 for(let i=0;i<9;i++)studio.add(box(0.16,7,0.1,std(i%2?"#7488bc":"#5a6ea2"),-5.6+i*1.4,3.5,-4.4));
 const holly=textPlane("HOLLYWOOD",3.4,0.85,"#1c2a4a","#ffd95a","1940");holly.position.set(0,3.35,-4.35);studio.add(holly);boards.holly=holly;
 for(const sx of[-2.5,2.5]){ // studio lights
  const lg=new THREE.Group();lg.position.set(sx,0,-2.2);
  for(let i=0;i<3;i++){const leg=cyl(0.03,0.03,1.9,std("#2e3440",{metalness:0.5}),Math.sin(i*2.1)*0.35,0.85,Math.cos(i*2.1)*0.35);leg.rotation.z=Math.sin(i*2.1)*0.35;leg.rotation.x=-Math.cos(i*2.1)*0.35;lg.add(leg);}
  const head=cone(0.42,0.6,std("#2e3440",{metalness:0.5}),0,2.05,0);head.rotation.x=Math.PI/2+0.35;lg.add(head);
  const bulb=sph(0.2,std("#fff2c0",{emissive:"#ffdf80",emissiveIntensity:2.2}),0,1.95,0.28);lg.add(bulb);glow.push(bulb as THREE.Mesh);
  studio.add(lg);
 }
 { // film camera right foreground side
  const fc=new THREE.Group();fc.position.set(1.85,0,0.75);fc.rotation.y=-0.5;
  fc.add(box(0.62,0.72,0.95,std("#2e3440",{metalness:0.4}),0,1.25,0));
  for(const dz of[-0.28,0.28]){const reel=cyl(0.3,0.3,0.09,std("#454f5c",{metalness:0.6}),0,1.95,dz);reel.rotation.x=Math.PI/2;fc.add(reel);}
  const lens=cyl(0.13,0.17,0.4,std("#14181e",{metalness:0.6}),-0.45,1.3,0);lens.rotation.z=Math.PI/2;fc.add(lens);
  for(let i=0;i<3;i++){const leg=cyl(0.035,0.035,1.15,std("#2e3440"),Math.sin(i*2.1)*0.3,0.45,Math.cos(i*2.1)*0.3);leg.rotation.z=Math.sin(i*2.1)*0.4;fc.add(leg);}
  studio.add(fc);
 }
 const bond=textPlane("BUY WAR BONDS",2.0,1.1,"#f2e2b8","#7a1f2b","$7,000,000 IN ONE NIGHT");bond.position.set(0,2.5,-3.45);studio.add(bond);boards.bond=bond;
 const star=textPlane("★ MOVIE STAR ★",2.0,0.62,"#7a1f2b","#ffd95a");star.position.set(-2.0,1.9,-3.1);star.rotation.y=0.18;studio.add(star);boards.star=star;
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;studio.add(sph(0.07,std("#ffd95a",{emissive:"#aa7700",emissiveIntensity:1.4}),-2.0+Math.cos(a)*1.15,1.9+Math.sin(a)*0.5,-3.0));}
 const heroTorpedo=torpedo(0.66);heroTorpedo.position.set(0.28,0.26,1.12);heroTorpedo.rotation.y=-0.22;studio.add(heroTorpedo);
 const heroRoll=pianoRollProp();heroRoll.position.set(-0.05,0.78,0.92);heroRoll.rotation.z=0.1;heroRoll.scale.setScalar(0.68);studio.add(heroRoll);
 // ---------- PIANO x=14 ----------
 const piano=new THREE.Group();piano.position.x=14;root.add(piano);
 piano.add(box(16,0.12,14,std("#7a5c3e"),0,-0.06,-2));
 piano.add(box(16,7,0.3,std("#9a7a5c"),0,3.5,-4.6));
 for(let i=0;i<7;i++)piano.add(box(1.1,1.5,0.08,std(i%2?"#aa8a68":"#8f7050"),-4.5+i*1.5,2.9,-4.42));
 const p88=textPlane("88 FREQUENCIES",2.9,0.8,"#1c2a4a","#ffd95a","88 PIANO KEYS");p88.position.set(0,3.3,-4.3);piano.add(p88);boards.p88=p88;
 { // player piano center-back
  const pp=new THREE.Group();pp.position.set(0,0,-2.05);
  pp.add(box(2.9,1.55,0.85,std("#3a2617",{roughness:0.45}),0,0.95,0));
  pp.add(box(3.05,0.14,0.95,std("#54381f"),0,1.78,0));
  pp.add(box(2.5,0.5,0.06,std("#f5ecd7"),0,1.35,0.45));
  for(let i=0;i<44;i++){const k=box(0.052,0.05,0.42,std("#ffffff",{emissive:"#222222"}),-1.32+i*0.0615,0.78,0.55);pp.add(k);keys.push(k);}
  for(let i=0;i<30;i++)pp.add(box(0.032,0.07,0.26,std("#14100c"),-1.28+i*0.09,0.83,0.44));
  for(const sx of[-1.3,1.3])pp.add(box(0.16,0.75,0.7,std("#3a2617"),sx,0.37,0));
  piano.add(pp);
 }
 const roll=pianoRollProp();roll.position.set(0,2.15,-1.85);piano.add(roll);
 const r1=radio();r1.position.set(-1.32,0.62,-1.15);r1.rotation.y=0.25;piano.add(r1);
 const r2=radio();r2.position.set(1.32,0.62,-1.15);r2.rotation.y=-0.25;piano.add(r2);
 piano.add(box(1.15,0.62,0.8,std("#6a4a26"),-1.32,0.31,-1.15),box(1.15,0.62,0.8,std("#6a4a26"),1.32,0.31,-1.15));
 const patent=textPlane("PATENT 2,292,387",2.05,1.15,"#fff8e8","#1a2433","SECRET COMMUNICATION SYSTEM • 1942");patent.position.set(0,2.95,-2.6);piano.add(patent);boards.patent=patent;
 const stamp=new THREE.Group();stamp.add(cyl(0.3,0.34,0.18,std("#7a1f2b"),0,0.09,0),cyl(0.09,0.13,0.4,std("#6a4a26"),0,0.38,0),sph(0.13,std("#54381f"),0,0.62,0));
 stamp.position.set(0.95,1.15,-1.2);piano.add(stamp);
 const drawer=new THREE.Group();drawer.position.set(1.7,0,-0.7);drawer.rotation.y=-0.3;
 drawer.add(box(1.25,1.05,0.75,std("#5a4632"),0,0.53,0),box(1.05,0.34,0.06,std("#7a6248"),0,0.72,0.4),box(1.05,0.34,0.06,std("#2e2118"),0,0.32,0.4));
 const dpat=textPlane("PATENT",0.8,0.42,"#e8dcc0","#5a4632","FORGOTTEN");dpat.position.set(0,0.34,0.48);dpat.rotation.x=-0.35;drawer.add(dpat);piano.add(drawer);
 const cal=textPlane("1959",1.7,0.95,"#fff8e8","#b03030","PATENT EXPIRED");cal.position.set(-1.85,1.95,-2.6);cal.rotation.y=0.2;piano.add(cal);boards.cal=cal;
 const purse=new THREE.Group();purse.position.set(-1.35,0.55,-0.75);
 const pb=sph(0.34,std("#7a4a8a"),0,0,0);pb.scale.y=0.85;purse.add(pb);purse.add(tor(0.16,0.045,std("#c9a44a",{metalness:0.6}),0,0.32,0));
 piano.add(purse);
 const opera=textPlane("♪ OPERA? ♪",1.8,0.75,"#2a1c4a","#ffd95a");opera.position.set(-2.0,2.5,-3.0);opera.rotation.y=0.22;piano.add(opera);boards.opera=opera;
 // ---------- SEA x=28 ----------
 const seaG=new THREE.Group();seaG.position.x=28;root.add(seaG);
 seaG.add(box(18,0.12,7,std("#c9b088"),0,-0.06,1.8)); // dock foreground
 for(let i=0;i<10;i++)seaG.add(box(0.18,0.05,6.5,std("#a89068"),-4.5+i*1.0,0.02,1.8));
 const sea=box(30,0.25,16,std("#1c6a9a",{roughness:0.35,metalness:0.1}),0,-0.32,-8);seaG.add(sea);
 for(let i=0;i<26;i++){const w=tor(0.42,0.07,std("#7fc4e8",{roughness:0.4}),-7+(i%9)*1.75,-0.14,-3.4-Math.floor(i/9)*2.1);w.rotation.x=Math.PI/2;w.scale.y=0.45;seaG.add(w);waves.push(w);}
 const shipA=ship(1.0);shipA.position.set(-2.6,0.05,-7.5);seaG.add(shipA);
 const shipB=ship(0.85);shipB.position.set(3.1,0.05,-9.5);shipB.rotation.y=Math.PI;seaG.add(shipB);
 const sub=new THREE.Group();sub.position.set(2.4,-0.15,-5.6);
 const sb=cyl(0.42,0.42,3.2,std("#2e3a42",{metalness:0.45}),0,0,0);sb.rotation.z=Math.PI/2;sub.add(sb);
 sub.add(box(0.8,0.65,0.55,std("#2e3a42"),0.2,0.55,0),cyl(0.05,0.05,0.8,std("#2e3a42"),0.35,1.15,0));
 const sn=sph(0.42,std("#2e3a42"),1.65,0,0);sn.scale.x=1.4;sub.add(sn);seaG.add(sub);
 const seaTorpedo=torpedo(1.05);seaTorpedo.position.set(0.2,0.55,-1.9);seaG.add(seaTorpedo);
 for(let i=0;i<3;i++){const t2=torpedo(0.8);t2.position.set(-2.2+i*0.1,0.42+i*0.02,-1.5-i*0.55);seaG.add(t2);}
 const jam=textPlane("JAMMER",1.5,0.65,"#4a1414","#ff8a7a","STATIC!");jam.position.set(1.05,3.0,-3.4);jam.rotation.y=-0.2;seaG.add(jam);boards.jam=jam;
 const y1962=textPlane("1962",1.8,0.9,"#1c2a4a","#ffd95a","CUBAN BLOCKADE");y1962.position.set(0,3.15,-5.2);seaG.add(y1962);boards.y1962=y1962;
 const check=textPlane("ROYALTIES",1.6,0.8,"#ffffff","#5a6a72","$0.00");check.position.set(-1.75,1.7,-2.2);check.rotation.y=0.25;check.rotation.z=-0.12;seaG.add(check);boards.check=check;
 for(let i=0;i<3;i++){const ring=tor(0.5+i*0.28,0.035,std("#ff5a4a",{emissive:"#aa1400",emissiveIntensity:1.6,transparent:true,opacity:0.85}),1.05,1.35,-3.2);seaG.add(ring);rings.push(ring);}
 // ---------- MODERN x=42 ----------
 const mod=new THREE.Group();mod.position.x=42;root.add(mod);
 mod.add(box(16,0.12,14,std("#9ab8c9"),0,-0.06,-2));
 mod.add(box(16,7,0.3,std("#bfe0f2"),0,3.5,-4.8));
 for(let i=0;i<6;i++){mod.add(box(1.3,2.6+i%3*0.7,0.5,std(["#7fb2d9","#a8cdea","#8fc3e8"][i%3]),-5+i*2.0,1.6,-4.3));
  for(let r2=0;r2<4;r2++)mod.add(box(0.22,0.3,0.06,std("#fff2c0",{emissive:"#887722"}),-5.3+i*2.0+(r2%2)*0.55,1.0+r2*0.55,-4.02));}
 { // big phone center-back
  const ph=new THREE.Group();ph.position.set(0,0,-2.3);
  ph.add(box(1.35,2.65,0.14,std("#14181e",{metalness:0.5,roughness:0.3}),0,1.45,0));
  ph.add(box(1.18,2.42,0.04,std("#2a9ad4",{emissive:"#0a4a72",emissiveIntensity:0.9}),0,1.45,0.09));
  for(let r2=0;r2<4;r2++)for(let c2=0;c2<3;c2++)ph.add(box(0.26,0.26,0.03,std(["#ffd95a","#ff8a7a","#7fe8a8","#ffffff"][(r2+c2)%4],{emissive:"#333333"}),-0.36+c2*0.36,2.15-r2*0.42,0.12));
  ph.add(cyl(0.07,0.07,0.04,std("#454f5c"),0,0.28,0.09));
  mod.add(ph);
 }
 const phoneRoll=pianoRollProp();phoneRoll.position.set(0.1,2.6,-1.7);phoneRoll.scale.setScalar(0.8);mod.add(phoneRoll);
 { // router left
  const rt=new THREE.Group();rt.position.set(-2.0,0.55,-1.4);rt.rotation.y=0.3;
  rt.add(box(0.95,0.22,0.65,std("#f2f2f2",{roughness:0.4}),0,0,0));
  for(const ax of[-0.32,0,0.32]){const a=cyl(0.025,0.025,0.85,std("#2e3440"),ax,0.5,-0.18);a.rotation.z=ax*0.5;rt.add(a);}
  for(let i=0;i<4;i++)rt.add(sph(0.04,std("#3ae87a",{emissive:"#0a7722",emissiveIntensity:1.8}),-0.3+i*0.2,0.02,0.34));
  mod.add(rt);mod.add(box(1.2,0.45,0.9,std("#6a7a86"),-2.0,0.22,-1.4));
 }
 const sat=new THREE.Group();sat.position.set(2.35,2.85,-3.1);sat.rotation.z=0.25;
 sat.add(box(0.62,0.62,0.62,std("#c9a44a",{metalness:0.65,roughness:0.3}),0,0,0));
 for(const sx of[-1,1]){sat.add(box(1.25,0.62,0.05,std("#2a5a9a",{metalness:0.4,emissive:"#0a2a4a"}),sx*1.05,0,0));
  for(let i=0;i<3;i++)sat.add(box(0.03,0.62,0.06,std("#9ac4e8"),sx*1.05-0.4+i*0.4,0,0));}
 const dish=cone(0.34,0.3,std("#e8eef2",{metalness:0.5}),0,-0.5,0.15);dish.rotation.x=Math.PI;sat.add(dish);
 mod.add(sat);
 const bt=textPlane("Bluetooth • Wi-Fi • GPS",3.1,0.75,"#123a5e","#ffffff");bt.position.set(0,3.55,-3.6);mod.add(bt);boards.bt=bt;
 for(let i=0;i<5;i++){const sm=box(0.42,0.85,0.07,std("#14181e",{metalness:0.5}),-2.6+i*1.3,0.45,-0.55);sm.rotation.x=-0.15;mod.add(sm);
  mod.add(box(0.35,0.72,0.03,std("#7fc4e8",{emissive:"#1a5a7a"}),-2.6+i*1.3,0.47,-0.5));}
 // hopping signal dots (world space, repositioned per shot)
 for(let i=0;i<9;i++){const d=sph(0.055,std("#ffd95a",{emissive:"#cc8800",emissiveIntensity:2.4}),0,-10,0);d.castShadow=false;root.add(d);dots.push(d);}
 return {heroTorpedo,heroRoll,seaTorpedo,shipA,shipB,sub,dots,keys,roll,stamp,patent:boards.patent,boards,rings,phoneRoll,sat,drawer,purse,check:boards.check,glow,sea,waves};
}
