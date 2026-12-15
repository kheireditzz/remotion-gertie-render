
    // ---------- ROTATING HOUSE SERVICE: putar kunci pintu = rumah berputar 90 derajat ----------
    // Ref: front-door.jpg (pintu depan + porch), brass-door-handle.jpg (gagang+lubang
    // kunci kuningan), door-latch-lock.jpg (plat kunci), house-porch.jpg (rumah kecil
    // atap pelana, cerobong, jendela simetris, pagar). Benda generik karangan sendiri.
    const HOUSE_COLS=[['#f6e3c2','#b8282b','#0f7a6d'],['#cfe3f2','#7a4e2e','#b8282b'],
      ['#f2d7da','#5c4a8e','#e0a81c'],['#d9ecd2','#8e3a2e','#2456a8'],['#fdf0d5','#2e7d5b','#c45a2e']];
    function houseProp(cols,seed=356){
      const g=new THREE.Group(); const r=P.rng(seed);
      const wall=pbr({color:cols[0],roughness:0.8,envMapIntensity:0.45});
      const roofM=pbr({color:cols[1],roughness:0.65,envMapIntensity:0.55});
      const doorM=pbr({color:cols[2],roughness:0.5,envMapIntensity:0.7});
      // alas putar batu + cincin kompas (rumah berputar di atasnya)
      add(cyl(2.18,2.3,0.14,36),M.stone,0,0.07,0,g);
      add(cyl(2.02,2.02,0.1,36),pbr({color:'#8a9a7a',roughness:0.95}),0,0.16,0,g,{cast:false});
      for(let i=0;i<12;i++){const a=i/12*6.283;
        const tick=add(box(0.09,0.05,i%3?0.22:0.38),i%3?M.white:pbr({color:'#e2453c',roughness:0.6}),
          Math.sin(a)*1.98,0.22,Math.cos(a)*1.98,g,{cast:false}); tick.rotation.y=a;}
      const spin=grp(g,0,0.2,0);
      add(tbox(3.25,0.28,2.85,1.4),pbr({color:'#9a8f82',roughness:0.9}),0,0.14,0,spin); // fondasi
      add(tbox(3.0,2.25,2.55,1.6),wall,0,1.4,0,spin); // dinding
      for(let i=0;i<6;i++) add(box(3.02,0.045,2.57),pbr({color:'#00000022',roughness:1}),0,0.55+i*0.36,0,spin,{cast:false});
      for(const sx of[-1,1]) for(const sz of[-1,1])
        add(box(0.16,2.25,0.16),M.white,sx*1.46,1.4,sz*1.24,spin,{cast:false}); // trim sudut
      // atap pelana: 2 panel miring + gable segitiga + ridge + sirap
      const gShape=new THREE.Shape(); gShape.moveTo(-1.5,0); gShape.lineTo(1.5,0); gShape.lineTo(0,1.18); gShape.closePath();
      for(const sz of[-1,1]){const gb=add(new THREE.ExtrudeGeometry(gShape,{depth:0.1,bevelEnabled:false}),wall,0,2.52,sz*1.22-(sz>0?0.1:0),spin);
        const panel=add(tbox(3.55,0.13,1.95,1.3),roofM,0,3.12,sz*0.74,spin); panel.rotation.x=sz*0.72;
        for(let i=0;i<4;i++){const sh=add(box(3.56,0.05,0.16),pbr({color:'#00000030',roughness:1}),0,0,0,spin,{cast:false});
          sh.position.set(0,3.12-Math.sin(0.72)*( -0.66+i*0.44)*1,sz*(0.74+Math.cos(0.72)*(-0.66+i*0.44))); sh.rotation.x=sz*0.72;}}
      const ridge=add(cyl(0.09,0.09,3.6,10),roofM,0,3.74,0,spin); ridge.rotation.z=Math.PI/2;
      const dormer=grp(spin,0,3.05,1.02); add(tbox(0.72,0.72,0.55,1.1),wall,0,0,0,dormer);
      const dRoof=add(new THREE.ConeGeometry(0.62,0.45,4),roofM,0,0.55,0,dormer); dRoof.rotation.y=Math.PI/4; dRoof.scale.z=0.8;
      add(box(0.42,0.46,0.06),emissive('#ffe9a8',1.05),0,0.02,0.29,dormer,{cast:false});
      add(box(0.05,0.46,0.07),M.white,0,0.02,0.3,dormer,{cast:false});
      // cerobong bata + asap
      const chim=grp(spin,1.05,3.35,-0.55);
      add(tbox(0.46,1.15,0.46,1.2),pbr({color:'#a8503c',roughness:0.9}),0,0.3,0,chim);
      for(let i=0;i<4;i++) add(box(0.48,0.05,0.48),pbr({color:'#7a3828',roughness:0.95}),0,-0.05+i*0.28,0,chim,{cast:false});
      add(box(0.6,0.12,0.6),M.stone,0,0.93,0,chim);
      const smokes=[];
      for(let i=0;i<5;i++){const sm=add(sph(0.16+i*0.045,12,9),
        new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.5-i*0.07}),0,1.15+i*0.3,0,chim,{cast:false});
        sm.userData.ndSkip=true; smokes.push(sm);}
      // pintu depan + plat kunci kuningan + kunci raksasa menancap (ikut berputar)
      const doorG=grp(spin,0,0,1.29);
      add(box(0.98,1.78,0.1),M.white,0,1.12,0,doorG,{cast:false});
      add(tbox(0.8,1.62,0.09,1.1),doorM,0,1.08,0.03,doorG);
      for(const py of[1.48,0.72]) add(box(0.56,0.58,0.04),pbr({color:'#00000028',roughness:0.8}),0,py,0.09,doorG,{cast:false});
      const winD=add(cyl(0.17,0.17,0.05,20),emissive('#ffe9a8',1.1),0,1.62,0.09,doorG,{cast:false}); winD.rotation.x=Math.PI/2;
      add(new THREE.TorusGeometry(0.18,0.03,8,22),M.brass,0,1.62,0.1,doorG,{cast:false});
      add(box(0.13,0.34,0.05),M.brass,0.3,1.02,0.1,doorG,{cast:false}); // plat kunci
      add(sph(0.075,14,10),M.brass,0.3,1.14,0.16,doorG,{cast:false}); // knob
      const kh=add(cyl(0.045,0.045,0.04,14),M.black,0.3,0.94,0.13,doorG,{cast:false}); kh.rotation.x=Math.PI/2;
      add(box(0.05,0.1,0.04),M.black,0.3,0.87,0.13,doorG,{cast:false});
      const bigKey=keyProp(2.0); bigKey.position.set(0.3,0.94,0.55); bigKey.rotation.x=Math.PI/2.25; doorG.add(bigKey);
      // porch: slab, tiang, atap kecil, tangga
      add(tbox(1.7,0.14,0.95,1.2),M.wood,0,0.32,0.55,doorG);
      for(const sx of[-1,1]) add(cyl(0.055,0.065,1.55,10),M.white,sx*0.74,1.1,0.92,doorG);
      const awn=add(tbox(1.85,0.09,1.1,1.2),roofM,0,1.95,0.55,doorG); awn.rotation.x=0.3;
      for(let i=0;i<3;i++) add(box(1.1-i*0.12,0.13,0.34),M.stone,0,0.22-i*0.11,1.12+i*0.3,doorG,{cast:false});
      const lampD=add(sph(0.09,12,9),emissive('#ffd94e',1.5),-0.62,1.72,0.14,doorG,{cast:false}); lampD.userData.ndSkip=true;
      // jendela depan + samping: bingkai, kaca hangat, mullion, shutter, kotak bunga
      const windowAt=(x,y,z,ry)=>{
        const wg=grp(spin,x,y,z); wg.rotation.y=ry;
        add(box(0.78,0.95,0.08),M.white,0,0,0,wg,{cast:false});
        add(box(0.64,0.81,0.06),emissive('#ffe2a0',0.95),0,0,0.03,wg,{cast:false});
        add(box(0.05,0.81,0.07),M.white,0,0,0.05,wg,{cast:false});
        add(box(0.64,0.05,0.07),M.white,0,0,0.05,wg,{cast:false});
        for(const sx of[-1,1]){const sh2=add(box(0.24,0.95,0.05),doorM,sx*0.53,0,0.02,wg,{cast:false});
          for(let i=0;i<4;i++) add(box(0.2,0.04,0.06),pbr({color:'#00000030',roughness:1}),sx*0.53,-0.32+i*0.21,0.05,wg,{cast:false});}
        add(tbox(0.85,0.2,0.3,1),pbr({color:'#7a4e2e',roughness:0.85}),0,-0.58,0.14,wg);
        for(let i=0;i<6;i++){const fl=add(sph(0.085,9,7),
          pbr({color:['#e2453c','#f2b733','#e86a9a','#ffffff'][i%4],roughness:0.7}),-0.32+i*0.13,-0.44,0.16,wg,{cast:false});
          fl.scale.y=0.75;}
        return wg;};
      windowAt(-0.95,1.55,1.29,0); windowAt(0.95,1.55,1.29,0);
      windowAt(-1.52,1.55,0,-Math.PI/2); windowAt(1.52,1.55,0,Math.PI/2);
      windowAt(-0.8,1.55,-1.29,Math.PI); windowAt(0.8,1.55,-1.29,Math.PI);
      // halaman ikut berputar: jalan batu, pagar, semak, bunga, pohon kecil, kotak surat
      for(let i=0;i<4;i++){const st=add(cyl(0.3-i*0.02,0.34-i*0.02,0.07,9),M.stone,(i%2?0.14:-0.14),0.05,2.05+i*0.0,spin,{cast:false});
        st.position.z=1.95; st.position.x=(i%2?0.3:-0.3)+ (i-1.5)*0.0; st.scale.z=0.75;}
      const pathStones=[]; for(let i=0;i<3;i++){const st=add(cyl(0.26,0.3,0.07,9),M.stone,0,0.04,1.85+i*0.42,spin,{cast:false}); st.scale.z=0.8; pathStones.push(st);}
      for(const sx of[-1,1]){for(let i=0;i<4;i++) add(box(0.09,0.55,0.05),M.white,sx*(0.75+i*0.34),0.3,2.02,spin,{cast:false});
        add(box(1.25,0.07,0.05),M.white,sx*1.26,0.48,2.02,spin,{cast:false});}
      const bushAt=(x,z,s)=>{const b=add(sph(0.42*s,14,10),M.bush,x,0.3*s,z,spin); b.scale.set(1.25,0.78,1);
        for(let i=0;i<5;i++) add(sph(0.07*s,8,6),pbr({color:['#e2453c','#f2b733','#ffffff'][i%3],roughness:0.7}),
          x+(r()-0.5)*0.7*s,0.42*s+r()*0.25*s,z+0.3*s,spin,{cast:false});};
      bushAt(-1.55,1.55,1); bushAt(1.6,1.5,0.9); bushAt(-1.7,-0.9,1.1); bushAt(1.75,-1.0,1);
      const treeG=grp(spin,-1.85,0,-1.55); treeG.scale.setScalar(0.78);
      add(cyl(0.09,0.14,1.1,9),M.woodD,0,0.55,0,treeG);
      for(const[tx,ty,tz,ts]of[[0,1.55,0,0.72],[-0.42,1.25,0.15,0.5],[0.42,1.3,-0.1,0.52],[0,1.95,-0.15,0.48]]){
        const lf=add(sph(ts,15,11),M.leaf,tx,ty,tz,treeG); lf.scale.y=0.85;}
      for(let i=0;i<7;i++) add(sph(0.075,9,7),pbr({color:'#e2453c',roughness:0.45}),
        (r()-0.5)*1.1,1.15+r()*0.85,0.45+r()*0.25,treeG,{cast:false});
      const mail=grp(spin,1.62,0,1.55); mail.scale.setScalar(0.68);
      add(box(0.09,0.75,0.09),M.woodD,0,0.38,0,mail);
      add(tbox(0.52,0.34,0.34,1.1),pbr({color:'#2456a8',roughness:0.45,metalness:0.3}),0,0.92,0,mail);
      const mailTop=add(cyl(0.17,0.17,0.52,12),pbr({color:'#2456a8',roughness:0.45,metalness:0.3}),0,1.09,0,mail);
      mailTop.rotation.z=Math.PI/2; mailTop.scale.z=1;
      add(box(0.05,0.3,0.04),pbr({color:'#e2453c',roughness:0.6}),0.3,1.12,0.1,mail,{cast:false});
      g.userData={spin,bigKey,smokes,treeG};
      return g;
    }
    function keyRackProp(scale=1){
      const g=new THREE.Group();
      add(tbox(1.7,2.0,0.12,1.2),pbr({color:'#6b4630',roughness:0.85}),0,1.25,0,g);
      sign(g,['KEYS'],1.2,0.42,0,2.02,0.09,{bg:'#24222a',fg:'#ffd94e',border:'#ffd94e'});
      const keys=[];
      for(let row=0;row<3;row++) for(let i=0;i<4;i++){
        const hx=-0.6+i*0.4, hy=1.62-row*0.52;
        add(cyl(0.03,0.03,0.16,8),M.brass,hx,hy,0.12,g,{cast:false}).rotation.x=Math.PI/2;
        const k=keyProp(0.85); k.position.set(hx,hy-0.24,0.2); g.add(k); keys.push(k);}
      for(const sx of[-1,1]) add(box(0.12,0.5,0.5),M.woodD,sx*0.7,0.25,0,g);
      g.userData.keys=keys; g.scale.setScalar(scale); return g;
    }
    function signpostProp(scale=1){
      const g=new THREE.Group();
      add(cyl(0.07,0.09,2.6,10),M.woodD,0,1.3,0,g);
      add(sph(0.13,12,9),M.gold,0,2.68,0,g,{cast:false});
      const arrows=[];
      [['SUNRISE','#e8762b',2.35,0.5],['MARKET','#159a8c',1.95,-2.4],['RIVER','#2456a8',1.55,2.7],['HOME','#b8282b',1.15,-0.6]]
      .forEach(([label,col,y,ry])=>{
        const ag=grp(g,0,y,0); ag.rotation.y=ry;
        add(tbox(1.25,0.3,0.07,1.1),pbr({color:col,roughness:0.6}),0.45,0,0,ag);
        const tip=add(new THREE.ConeGeometry(0.21,0.42,4),pbr({color:col,roughness:0.6}),1.25,0,0,ag);
        tip.rotation.z=-Math.PI/2; tip.scale.z=0.35;
        sign(ag,[label],1.05,0.26,0.42,0,0.06,{bg:col,fg:'#ffffff',border:null});
        arrows.push({ag,ry});});
      g.userData.arrows=arrows; g.scale.setScalar(scale); return g;
    }
    function sunProp(scale=1){
      const g=new THREE.Group();
      const disc=add(sph(0.55,22,16),emissive('#ffd94e',1.45),0,0,0,g,{cast:false}); disc.scale.z=0.35; disc.userData.ndSkip=true;
      const rays=grp(g,0,0,-0.05);
      for(let i=0;i<12;i++){const a=i/12*6.283;
        const ray=add(box(0.13,i%2?0.55:0.8,0.06),emissive('#ffb02e',1.25),Math.cos(a)*0.88,Math.sin(a)*0.88,0,rays,{cast:false});
        ray.rotation.z=a-Math.PI/2; ray.userData.ndSkip=true;}
      g.userData.rays=rays; g.scale.setScalar(scale); return g;
    }
    function houseScene(setName,shots,x,z,opts={}){
      const g=grp(SETS[setName],0,0,0); const off=opts.off||0; const items=[];
      const reg=(o,lx,lz,ry=0,bs=1.2,y=0)=>{
        o.position.set(x+lx,y,z+lz); o.rotation.y=ry; g.add(o);
        const blob=add(cyl(1,1,0.02,24),new THREE.MeshBasicMaterial({color:'#241a12',transparent:true,opacity:0.24,depthWrite:false}),x+lx,0.03,z+lz,g,{cast:false});
        blob.scale.set(bs,1,bs*0.72); items.push({o,blob}); return o;};
      const main=reg(houseProp(HOUSE_COLS[off%5],356+off),1.55,-2.15,0,2.15); main.scale.setScalar(1.08);
      const h2=reg(houseProp(HOUSE_COLS[(off+1)%5],366+off),-3.55,-2.6,0.35,1.8); h2.scale.setScalar(0.88);
      const h3=reg(houseProp(HOUSE_COLS[(off+2)%5],376+off),4.35,-0.9,-0.5,1.55); h3.scale.setScalar(0.76);
      const h4=reg(houseProp(HOUSE_COLS[(off+3)%5],386+off),-4.5,0.9,0.85,1.35); h4.scale.setScalar(0.66);
      const h5=reg(houseProp(HOUSE_COLS[(off+4)%5],396+off),-1.9,-4.4,-0.25,1.5); h5.scale.setScalar(0.72);
      const houses=[main,h2,h3,h4,h5];
      const rack=reg(keyRackProp(1.05),-3.1,2.15,0.4,0.85);
      const post=reg(signpostProp(1.05),3.55,2.3,-0.35,0.6);
      const sunP=reg(sunProp(1.25),-4.6,0,-4.6,0,0.8,4.6);
      const compass=grp(g,x+0.2,0.04,z+3.15);
      add(cyl(1.05,1.12,0.07,32),pbr({color:'#e8dcc0',roughness:0.85}),0,0,0,compass,{cast:false});
      for(let i=0;i<8;i++){const a=i/8*6.283;
        const tick=add(box(0.09,0.05,i%2?0.3:0.5),i%2?M.iron:pbr({color:'#e2453c',roughness:0.6}),
          Math.sin(a)*0.78,0.05,Math.cos(a)*0.78,compass,{cast:false}); tick.rotation.y=a;}
      const needle=grp(compass,0,0.1,0);
      const nTip=add(new THREE.ConeGeometry(0.16,0.85,4),pbr({color:'#e2453c',roughness:0.55}),0,0,0.36,needle,{cast:false});
      nTip.rotation.x=Math.PI/2; nTip.scale.y=1;
      const sTip=add(new THREE.ConeGeometry(0.16,0.85,4),M.iron,0,0,-0.36,needle,{cast:false});
      sTip.rotation.x=-Math.PI/2;
      add(sph(0.12,12,9),M.brass,0,0.04,0,needle,{cast:false});
      const stars=grp(g,0,0,0); const starMeshes=[]; const r=P.rng(3560+off);
      for(let i=0;i<22;i++){
        const st=add(new THREE.CylinderGeometry(0.07,0.07,0.03,5),emissive('#ffd94e',1.3),0,0,0,stars,{cast:false});
        st.rotation.x=Math.PI/2; starMeshes.push({st,a:r()*6.28,rad:1.2+r()*3.8,h:1.4+r()*3.4,sp:0.01+r()*0.018});}
      anim((W2,f)=>{
        const on=shots.includes(W2.shot); g.visible=on; if(!on)return;
        const k=W2.k, lt=W2.lt;
        const smoothK=(a,b)=>{const t=Math.max(0,Math.min(1,(lt-a)/(b-a))); return t*t*t*(t*(t*6-15)+10);};
        const crazy=['rich2','rich3','lonely','queue2','hats'].includes(W2.shot);
        const calm=['milo','tiny','soup','library','library2'].includes(W2.shot);
        const homeward=['fine','wings','fly','laugh'].includes(W2.shot);
        const turn=smoothK(0.25,1.85);
        houses.forEach((h,i)=>{
          const u=h.userData; let ang;
          if(crazy) ang=(i*1.35+off)+(f*0.011*(i%2?1:-1))*(0.7+0.12*i);
          else if(homeward) ang=(i===0? (1-turn)*1.57 : i*0.7*(1-turn*0.8));
          else if(calm) ang=(i*0.45)+Math.sin(f*0.02+i)*0.04;
          else if(W2.shot==='hook'&&i===0) ang=-1.05+turn*1.35;
          else if(W2.shot==='callback'&&i===0) ang=0.25-turn*0.25+Math.sin(f*0.03)*0.03;
          else ang=(i*0.55+off*0.3)+turn*1.57*(i%2?1:-1)*0.92;
          u.spin.rotation.y=ang;
          u.bigKey.rotation.z=ang*1.6+Math.sin(f*0.06+i)*0.08;
          u.smokes.forEach((sm,j)=>{const ph=((f*0.012+j*0.2+i*0.13)%1);
            sm.position.y=1.12+ph*1.5; sm.position.x=ph*0.55; sm.scale.setScalar(0.75+ph*1.15);
            sm.material.opacity=0.48*(1-ph);});
          u.treeG.rotation.z=Math.sin(f*0.045+i*1.7)*0.035;
        });
        rack.userData.keys.forEach((kk,i)=>{kk.rotation.z=Math.sin(f*0.07+i*1.3)*(crazy?0.4:0.16);});
        post.userData.arrows.forEach(({ag,ry},i)=>{
          ag.rotation.y=ry+(crazy?Math.sin(f*0.09+i*1.9)*0.85:Math.sin(f*0.03+i)*0.1);});
        needle.rotation.y=crazy?f*0.05:turn*1.57+Math.sin(f*0.04)*0.12;
        sunP.userData.rays.rotation.z=f*0.008;
        sunP.position.y=4.6+Math.sin(f*0.03+off)*0.14;
        stars.visible=crazy||['hook','twist','because','result','laugh','callback','cta'].includes(W2.shot);
        starMeshes.forEach(({st,a,rad,h,sp})=>{
          const aa=a-f*sp; st.position.set(x+1.4+Math.cos(aa)*rad,h+Math.sin(f*0.08+a*3)*0.2,z-1.6+Math.sin(aa)*rad*0.6);
          st.rotation.z=f*0.05+a; st.scale.setScalar(0.75+0.45*Math.sin(f*0.15+a*5));});
        items.forEach(it=>{it.blob.visible=it.o.visible;});
      });
    }
    houseScene('street',['hook','hook2','twist','because','hats','milo','tiny','library','library2','broke','idea','callback','cta'],0,0.55,{off:0});
    houseScene('school',['school','school2'],0.3,0.2,{off:1});
    houseScene('market',['market','market2'],0.2,-0.1,{off:2});
    houseScene('rally',['rally'],0.4,-0.3,{off:3});
    houseScene('home',['soup','fly','laugh'],0,0.3,{off:4});
    houseScene('office',['office','fired'],-0.2,0.1,{off:5});
    houseScene('clinic',['clinic','machine','patient','result','rich2','rich3','lonely2','fine','wings'],0.3,0.15,{off:6});
    houseScene('clinicout',['queue','queue2'],0,0.5,{off:0});
    houseScene('mansion',['rich','lonely'],0.6,0.4,{off:7});
    houseScene('sky',[],0,0.4);
