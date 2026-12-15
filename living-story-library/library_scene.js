    // ---------- LIVING STORY LIBRARY: membuka buku = tokoh melangkah keluar ----------
    // Ref: bookshelf.jpg (rak buku penuh warna-warni), open-book.jpg (stand buku
    // antik kuningan), astronaut.jpg (suit putih bulky + backpack + helm visor),
    // reading-lamp.jpg (lampu baca). Tokoh generik: kesatria/naga/bajak laut/
    // astronaut karangan sendiri, bukan karya berhak cipta.
    const BOOK_COLS = ['#b8282b','#2e5aa8','#2e7d32','#e0a81c','#7a4e9a','#c45a2e','#159a8c','#8e3a5c'];
    function closedBookProp(scale=1, col='#b8282b'){
      const g=new THREE.Group();
      const cover=pbr({color:col,roughness:0.55,envMapIntensity:0.6});
      const pages=pbr({color:'#f6ecd4',roughness:0.9,envMapIntensity:0.35});
      add(tbox(0.62,0.82,0.16,1.2),cover,0,0.41,0,g);
      add(box(0.54,0.74,0.17),pages,0.035,0.41,0,g,{cast:false});
      add(box(0.07,0.82,0.18),pbr({color:'#3a2a1c',roughness:0.7}),-0.30,0.41,0,g,{cast:false});
      add(box(0.40,0.10,0.02),M.gold,0,0.62,0.095,g,{cast:false});
      add(box(0.30,0.05,0.02),M.gold,0,0.28,0.095,g,{cast:false});
      for(let i=0;i<5;i++) add(box(0.02,0.70,0.02),pbr({color:'#d8c9a4',roughness:0.9}),0.24,0.41,-0.06+i*0.03,g,{cast:false});
      g.scale.setScalar(scale); return g;
    }
    function openBookProp(scale=1, col='#7a2e8e'){
      const g=new THREE.Group();
      const cover=pbr({color:col,roughness:0.5,envMapIntensity:0.7});
      const pageM=pbr({color:'#fdf6e0',roughness:0.85,envMapIntensity:0.4});
      const lineM=pbr({color:'#8a7a5c',roughness:0.9});
      const pages=[];
      for(const s of[-1,1]){
        const side=grp(g,0,0.10,0); side.rotation.z=s*0.16;
        add(tbox(1.15,0.09,1.45,1.4),cover,s*0.58,0,0,side);
        add(box(1.05,0.07,1.34),pageM,s*0.56,0.07,0,side,{cast:false});
        for(let i=0;i<7;i++) add(box(0.82-(i%3)*0.12,0.018,0.045),lineM,s*0.56,0.115,-0.52+i*0.17,side,{cast:false});
        const flip=grp(g,0,0.16,0);
        const fp=add(box(1.0,0.025,1.3),pageM,s*0.5,0,0,flip,{cast:false});
        fp.material=pageM; pages.push({flip,s});
      }
      add(cyl(0.07,0.07,1.45,10),pbr({color:'#4a2c5c',roughness:0.6}),0,0.08,0,g).rotation.x=Math.PI/2;
      // stand kuningan antik (ref open-book)
      add(cyl(0.06,0.09,0.75,12),M.brass,0,-0.42,0,g);
      for(let i=0;i<3;i++){const a=i/3*6.28;const leg=add(cyl(0.035,0.05,0.85,8),M.brass,Math.cos(a)*0.34,-0.82,Math.sin(a)*0.34,g);leg.rotation.z=Math.cos(a)*0.8;leg.rotation.x=-Math.sin(a)*0.8;}
      const glow=add(sph(0.5,18,12),emissive('#ffd94e',0.85),0,0.55,0,g,{cast:false});
      glow.scale.set(1.7,0.55,1.2); glow.material.transparent=true; glow.material.opacity=0.35; glow.userData.ndSkip=true;
      g.userData.pages=pages; g.userData.glow=glow;
      g.scale.setScalar(scale); return g;
    }
    function shelfProp(scale=1, seed=350){
      const g=new THREE.Group(); const r=P.rng(seed);
      const wood=pbr({color:'#6b4630',roughness:0.8,envMapIntensity:0.45});
      const woodD=pbr({color:'#4e3120',roughness:0.85,envMapIntensity:0.4});
      add(box(3.4,4.4,0.18),woodD,0,2.2,-0.34,g);
      for(const sx of[-1,1]) add(box(0.18,4.4,0.72),wood,sx*1.66,2.2,0,g);
      add(box(3.55,0.22,0.8),wood,0,4.48,0,g);
      add(box(3.55,0.3,0.85),wood,0,0.15,0,g);
      for(let row=0;row<5;row++){
        const y=0.42+row*0.84;
        add(box(3.3,0.09,0.68),wood,0,y,0,g);
        let x=-1.52;
        while(x<1.42){
          const w=0.11+r()*0.13, h=0.52+r()*0.22;
          if(r()>0.12){
            const b=add(tbox(w,h,0.5,1),pbr({color:BOOK_COLS[Math.floor(r()*8)],roughness:0.65,envMapIntensity:0.5}),x+w/2,y+0.05+h/2,0.02,g,{cast:false});
            if(r()>0.82)b.rotation.z=0.14;
            add(box(w*0.7,0.035,0.02),M.gold,x+w/2,y+0.12+h*0.72,0.28,g,{cast:false});
          }
          x+=w+0.015;
        }
      }
      g.scale.setScalar(scale); return g;
    }
    function beanFigure({body='#c0c6ce',trim='#b8282b',skin='#ffffff',hat=null}={}){
      const g=new THREE.Group();
      const bodyM=pbr({color:body,roughness:0.5,envMapIntensity:0.7});
      const trimM=pbr({color:trim,roughness:0.6,envMapIntensity:0.5});
      const b=add(sph(0.42,20,15),bodyM,0,0.78,0,g); b.scale.set(0.92,1.12,0.8);
      add(sph(0.34,22,17),pbr({color:skin,roughness:0.55,envMapIntensity:0.6}),0,1.62,0,g);
      for(const s of[-1,1]){
        add(sph(0.045,10,8),M.black,s*0.12,1.68,0.31,g,{cast:false});
        const arm=add(cyl(0.055,0.07,0.72,9),bodyM,s*0.48,0.95,0.05,g); arm.rotation.z=s*0.75;
        add(sph(0.11,12,9),pbr({color:skin,roughness:0.6}),s*0.72,0.68,0.08,g);
        const leg=add(cyl(0.06,0.075,0.55,9),trimM,s*0.18,0.30,0,g); leg.rotation.z=s*0.12;
        const shoe=add(sph(0.14,12,9),pbr({color:'#2b2118',roughness:0.6}),s*0.22,0.07,0.08,g); shoe.scale.set(0.85,0.5,1.35);
      }
      const mouth=add(new THREE.TorusGeometry(0.09,0.02,8,18,Math.PI),M.black,0,1.5,0.325,g,{cast:false}); mouth.rotation.z=Math.PI;
      add(box(0.5,0.12,0.06),trimM,0,0.62,0.33,g,{cast:false});
      if(hat==='knight'){
        const helm=add(sph(0.37,22,14),M.steel,0,1.72,-0.02,g); helm.scale.y=0.82;
        add(box(0.5,0.07,0.04),M.black,0,1.66,0.34,g,{cast:false});
        for(let i=0;i<5;i++){const plume=add(sph(0.13,10,8),trimM,0,2.08,-0.28+i*0.14,g,{cast:false});plume.scale.set(0.35,0.9,0.8);}
        const shield=add(cyl(0.34,0.34,0.06,20),trimM,-0.78,0.85,0.22,g); shield.rotation.x=Math.PI/2; shield.scale.y=1.25;
        add(box(0.1,0.55,0.03),M.gold,-0.78,0.85,0.27,g,{cast:false});
        add(box(0.42,0.1,0.03),M.gold,-0.78,0.95,0.27,g,{cast:false});
        const sword=grp(g,0.78,0.72,0.15); sword.rotation.z=-0.7;
        add(box(0.07,0.85,0.025),M.chrome,0,0.55,0,sword,{cast:false});
        add(box(0.3,0.06,0.05),M.gold,0,0.1,0,sword,{cast:false});
        add(cyl(0.035,0.035,0.22,8),M.woodD,0,-0.02,0,sword,{cast:false});
      }
      if(hat==='pirate'){
        const brim=add(cyl(0.48,0.52,0.07,20),M.black,0,1.9,0,g); brim.scale.z=0.8;
        const crown=add(sph(0.34,18,12),M.black,0,1.96,0,g); crown.scale.set(1,0.62,0.82);
        add(sph(0.09,10,8),M.white,0,2.02,0.3,g,{cast:false});
        add(box(0.3,0.07,0.05),M.gold,0,0.62,0.37,g,{cast:false});
      }
      if(hat==='astro'){
        const helm=add(sph(0.42,24,18),M.glass,0,1.66,0,g,{cast:false}); helm.userData.ndSkip=true;
        const ring=add(new THREE.TorusGeometry(0.38,0.055,10,26),M.white,0,1.34,0,g); ring.rotation.x=Math.PI/2;
        add(tbox(0.62,0.85,0.34,1),M.white,0,0.95,-0.42,g);
        add(box(0.34,0.28,0.06),pbr({color:'#2e5aa8',roughness:0.4}),0,0.95,0.36,g,{cast:false});
        add(sph(0.05,8,6),emissive('#ff5544',1.2),-0.1,1.0,0.4,g,{cast:false});
        add(sph(0.05,8,6),emissive('#44dd88',1.2),0.1,1.0,0.4,g,{cast:false});
      }
      return g;
    }
    function dragonProp(scale=1){
      const g=new THREE.Group();
      const skin=pbr({color:'#2e9a5c',roughness:0.55,envMapIntensity:0.8});
      const belly=pbr({color:'#f2d492',roughness:0.7,envMapIntensity:0.5});
      const body=add(sph(0.75,22,16),skin,0,0.95,0,g); body.scale.set(1.35,0.85,0.85);
      const bel=add(sph(0.62,20,14),belly,0.18,0.78,0.28,g,{cast:false}); bel.scale.set(1.25,0.7,0.65);
      const neck=add(cyl(0.24,0.36,1.0,12),skin,0.95,1.45,0,g); neck.rotation.z=-0.6;
      const head=grp(g,1.45,1.95,0);
      const skull=add(sph(0.42,20,15),skin,0,0,0,head); skull.scale.set(1.25,0.85,0.85);
      const snout=add(sph(0.28,16,12),skin,0.45,-0.08,0,head); snout.scale.set(1.2,0.7,0.8);
      for(const s of[-1,1]){
        add(sph(0.075,10,8),M.black,0.22,0.16,s*0.3,head,{cast:false});
        const horn=add(new THREE.ConeGeometry(0.09,0.5,9),M.cream,-0.28,0.38,s*0.2,head); horn.rotation.z=0.7; horn.rotation.x=s*0.3;
        add(sph(0.045,8,6),M.black,0.72,-0.02,s*0.13,head,{cast:false});
        for(let i=0;i<3;i++) add(new THREE.ConeGeometry(0.045,0.16,7),M.white,0.35+i*0.2,-0.3,s*0.16,head,{cast:false}).rotation.x=Math.PI;
        const wing=grp(g,-0.25,1.55,s*0.45);
        const wm=pbr({color:'#e8762b',roughness:0.65,envMapIntensity:0.6,side:THREE.DoubleSide});
        const w1=add(sph(0.85,16,11),wm,-0.55,0.45,s*0.55,wing,{cast:false}); w1.scale.set(1.25,0.55,0.16); w1.rotation.y=s*0.55; w1.rotation.z=0.5;
        const w2=add(sph(0.6,14,10),wm,-1.15,0.15,s*0.85,wing,{cast:false}); w2.scale.set(1.2,0.45,0.14); w2.rotation.y=s*0.7; w2.rotation.z=0.25;
        wing.userData.side=s; (g.userData.wings??=[]).push(wing);
        const leg=add(cyl(0.13,0.17,0.75,10),skin,0.55,0.38,s*0.42,g); leg.rotation.x=s*0.25;
        const leg2=add(cyl(0.14,0.18,0.75,10),skin,-0.65,0.38,s*0.45,g); leg2.rotation.x=s*0.25;
        for(const fx of[0.62,-0.58]){const foot=add(sph(0.2,12,9),skin,fx,0.1,s*0.55,g);foot.scale.set(1.3,0.5,0.9);}
      }
      for(let i=0;i<6;i++){const spike=add(new THREE.ConeGeometry(0.11,0.34,8),belly,0.75-i*0.34,1.62-Math.abs(i-2)*0.08,0,g,{cast:false});spike.rotation.z=0.25;}
      const tail=add(cyl(0.05,0.24,1.7,10),skin,-1.45,0.75,0,g); tail.rotation.z=1.15;
      const tip=add(new THREE.ConeGeometry(0.2,0.5,4),pbr({color:'#e8762b',roughness:0.6}),-2.25,0.42,0,g); tip.rotation.z=1.9; tip.scale.z=0.35;
      const flame=grp(g,2.15,1.82,0);
      for(let i=0;i<7;i++){const fl=add(sph(0.16-i*0.012,12,9),emissive(i%2?'#ff8c2e':'#ffd94e',1.5),i*0.2,Math.sin(i*1.7)*0.08,Math.cos(i*2.1)*0.08,flame,{cast:false});fl.scale.set(1.5,0.8,0.8);fl.material.transparent=true;fl.material.opacity=0.85;fl.userData.ndSkip=true;}
      g.userData.flame=flame; g.userData.head=head;
      g.scale.setScalar(scale); return g;
    }
    function pirateShipProp(scale=1){
      const g=new THREE.Group();
      const hullM=pbr({color:'#6b4630',roughness:0.75,envMapIntensity:0.5});
      const hull=add(sph(1,22,15),hullM,0,0.55,0,g); hull.scale.set(1.9,0.62,0.62);
      add(tbox(3.3,0.22,1.15,1.4),pbr({color:'#a06a3a',roughness:0.8}),0,1.02,0,g);
      add(tbox(0.9,0.75,1.0,1),hullM,-1.35,1.45,0,g);
      for(let i=0;i<4;i++){const port=add(cyl(0.11,0.11,0.05,14),M.gold,-0.9+i*0.6,0.62,0.6,g,{cast:false});port.rotation.x=Math.PI/2;}
      const bow=add(new THREE.ConeGeometry(0.34,1.15,10),hullM,2.05,0.78,0,g); bow.rotation.z=-Math.PI/2.25; bow.scale.z=0.7;
      const sails=[];
      for(const[mx,mh,sw]of[[-0.75,3.1,1.25],[0.55,3.7,1.55]]){
        add(cyl(0.055,0.075,mh,10),M.woodD,mx,1.05+mh/2,0,g);
        for(const[sy,ss]of[[0.82,1],[0.52,0.78]]){
          const yard=add(cyl(0.035,0.035,sw*ss*2,8),M.woodD,mx,1.05+mh*sy+0.42,0,g,{cast:false}); yard.rotation.x=Math.PI/2;
          const sail=add(sph(1,18,13),pbr({color:'#fdf6e0',roughness:0.85,envMapIntensity:0.45,side:THREE.DoubleSide}),mx+0.1,1.05+mh*sy,0,g,{cast:false});
          sail.scale.set(0.34,0.52*ss,sw*ss); sails.push(sail);
        }
      }
      const flag=add(box(0.62,0.4,0.03),M.black,0.88,4.85,0,g,{cast:false});
      add(sph(0.11,10,8),M.white,0.82,4.9,0.03,g,{cast:false});
      add(box(0.34,0.06,0.02),M.white,0.82,4.72,0.03,g,{cast:false}).rotation.z=0.5;
      add(box(0.34,0.06,0.02),M.white,0.82,4.72,0.03,g,{cast:false}).rotation.z=-0.5;
      const water=grp(g,0,0.02,0);
      for(let i=0;i<14;i++){const w=add(sph(0.32,12,8),pbr({color:i%2?'#2e8fc4':'#4db8e8',roughness:0.15,envMapIntensity:1.4}),-2.1+i*0.33,0,(i%3-1)*0.42,water,{cast:false});w.scale.set(1.25,0.32,0.8);}
      g.userData.sails=sails; g.userData.flag=flag; g.userData.water=water;
      g.scale.setScalar(scale); return g;
    }
    function rocketProp(scale=1){
      const g=new THREE.Group();
      const white=pbr({color:'#f2f4f6',roughness:0.32,metalness:0.25,envMapIntensity:1.1});
      add(cyl(0.42,0.5,1.9,22),white,0,1.35,0,g);
      add(new THREE.ConeGeometry(0.44,0.95,22),pbr({color:'#d92b2b',roughness:0.4,envMapIntensity:0.8}),0,2.78,0,g);
      const win=add(cyl(0.19,0.19,0.06,20),M.window,0,1.85,0.46,g,{cast:false}); win.rotation.x=Math.PI/2;
      const ring=add(new THREE.TorusGeometry(0.2,0.035,8,22),M.gold,0,1.85,0.49,g,{cast:false});
      add(cyl(0.52,0.52,0.16,22),pbr({color:'#2e5aa8',roughness:0.45}),0,0.72,0,g);
      for(let i=0;i<3;i++){const a=i/3*6.28+0.5;const fin=add(sph(0.5,14,10),pbr({color:'#d92b2b',roughness:0.45,envMapIntensity:0.7}),Math.cos(a)*0.58,0.55,Math.sin(a)*0.58,g);fin.scale.set(0.55,1.05,0.16);fin.rotation.y=-a;}
      const flame=grp(g,0,0.32,0);
      for(let i=0;i<6;i++){const fl=add(sph(0.2-i*0.018,12,9),emissive(i%2?'#ff8c2e':'#ffd94e',1.5),Math.sin(i*2.4)*0.07,-i*0.16,Math.cos(i*2.4)*0.07,flame,{cast:false});fl.scale.y=1.45;fl.material.transparent=true;fl.material.opacity=0.85;fl.userData.ndSkip=true;}
      g.userData.flame=flame;
      g.scale.setScalar(scale); return g;
    }
    function lampProp(scale=1){
      const g=new THREE.Group();
      add(cyl(0.3,0.38,0.12,20),M.brass,0,0.06,0,g);
      add(cyl(0.045,0.045,0.95,10),M.brass,0,0.58,0,g);
      const shade=add(sph(0.42,20,13),pbr({color:'#1e7a4a',roughness:0.25,metalness:0.2,envMapIntensity:1.1}),0,1.18,0,g);
      shade.scale.set(1.25,0.62,0.85);
      const bulb=add(sph(0.17,14,10),emissive('#ffe2a0',1.6),0,1.05,0,g,{cast:false}); bulb.userData.ndSkip=true;
      g.scale.setScalar(scale); return g;
    }
    function ladderProp(scale=1){
      const g=new THREE.Group(); const wood=pbr({color:'#8a6238',roughness:0.8,envMapIntensity:0.45});
      for(const s of[-1,1]) add(box(0.11,3.9,0.07),wood,s*0.34,1.95,0,g);
      for(let i=0;i<9;i++) add(cyl(0.04,0.04,0.68,9),wood,0,0.35+i*0.42,0,g,{cast:false}).rotation.z=Math.PI/2;
      g.rotation.x=-0.13; g.scale.setScalar(scale); return g;
    }
    function globeProp(scale=1){
      const g=new THREE.Group();
      add(cyl(0.34,0.42,0.12,18),M.woodD,0,0.06,0,g);
      add(cyl(0.05,0.05,0.55,9),M.brass,0,0.38,0,g);
      const ball=grp(g,0,1.05,0); ball.rotation.z=0.41;
      add(sph(0.52,26,19),pbr({color:'#2e7fc4',roughness:0.4,envMapIntensity:0.9}),0,0,0,ball);
      const r=P.rng(35);
      for(let i=0;i<11;i++){const a=r()*6.28,e=(r()-0.5)*1.9;
        const land=add(sph(0.13+r()*0.12,11,8),pbr({color:i%2?'#43a047':'#d8b96a',roughness:0.8}),
          Math.cos(a)*Math.cos(e)*0.5,Math.sin(e)*0.5,Math.sin(a)*Math.cos(e)*0.5,ball,{cast:false});
        land.scale.set(1,0.75,0.4); land.lookAt(ball.position.clone().add(new THREE.Vector3(Math.cos(a),0,Math.sin(a))));}
      const arc=add(new THREE.TorusGeometry(0.58,0.025,8,30,Math.PI),M.brass,0,0,0,ball,{cast:false}); arc.rotation.z=0.2;
      g.userData.ball=ball; g.scale.setScalar(scale); return g;
    }
    function libraryScene(setName, shots, x, z, opts={}){
      const g=grp(SETS[setName],0,0,0); const off=opts.off||0; const items=[];
      const reg=(o,lx,lz,ry=0,bs=1.2,y=0)=>{
        o.position.set(x+lx,y,z+lz); o.rotation.y=ry; g.add(o);
        const blob=add(cyl(1,1,0.02,24),new THREE.MeshBasicMaterial({color:'#241a12',transparent:true,opacity:0.26,depthWrite:false}),x+lx,0.03,z+lz,g,{cast:false});
        blob.scale.set(bs,1,bs*0.72); items.push({o,blob}); return o;
      };
      const shelfL=reg(shelfProp(1.05,350+off),-3.6,-3.4,0.28,2.0);
      const shelfR=reg(shelfProp(1.05,360+off),3.7,-3.5,-0.28,2.0);
      const shelfC=reg(shelfProp(0.9,370+off),0.1,-5.2,0,1.8);
      const bigBook=reg(openBookProp(0.9,'#7a2e8e'),2.05,-0.55,-0.25,1.3,0.72);
      const book2=reg(openBookProp(0.7,'#2e5aa8'),-3.0,0.4,0.5,1.0,0.62);
      const book3=reg(openBookProp(0.65,'#b8282b'),3.6,0.7,-0.55,0.95,0.62);
      const knight=reg(beanFigure({body:'#c9d1da',trim:'#b8282b',hat:'knight'}),1.35,-0.75,0.35,0.6); knight.scale.setScalar(0.88);
      const pirate=reg(beanFigure({body:'#8e2e2e',trim:'#24222a',hat:'pirate'}),-3.15,0.25,0.55,0.55); pirate.scale.setScalar(0.82);
      const astro=reg(beanFigure({body:'#f2f4f6',trim:'#2e5aa8',hat:'astro'}),3.45,-0.65,-0.4,0.55,0.55); astro.scale.setScalar(0.82);
      const dragon=reg(dragonProp(1.02),-2.05,-1.65,0.5,1.9);
      const ship=reg(pirateShipProp(0.68),-4.65,-1.25,0.65,1.7,0.15);
      const rocket=reg(rocketProp(0.85),4.65,-1.25,-0.3,0.85,0.75);
      const lamp=reg(lampProp(1.1),-4.3,2.3,0.4,0.55);
      const lamp2=reg(lampProp(0.95),4.5,2.6,-0.4,0.5);
      const ladder=reg(ladderProp(1.0),-2.2,-2.9,0.3,0.7);
      const globe=reg(globeProp(1.05),4.35,0.6,0,0.65);
      // tumpukan buku + meja baca (HARUS BANYAK)
      const stacks=grp(g,0,0,0); const r=P.rng(3500+off);
      for(const[sx,sz]of[[-4.5,0.6],[-1.2,3.1],[2.2,3.2],[4.7,-0.5],[-4.8,-2.2]]){
        let sy=0; const n=4+Math.floor(r()*4);
        for(let i=0;i<n;i++){const bk=closedBookProp(0.72+r()*0.25,BOOK_COLS[Math.floor(r()*8)]);
          bk.position.set(x+sx+(r()-0.5)*0.12,sy,z+sz+(r()-0.5)*0.12); bk.rotation.y=(r()-0.5)*0.7; bk.rotation.x=-Math.PI/2; bk.rotation.z=(r()-0.5)*0.4;
          stacks.add(bk); sy+=0.14;}
      }
      const table=grp(g,x-0.9,0,z+2.55); table.scale.setScalar(0.85);
      add(tbox(2.6,0.14,1.15,1.4),pbr({color:'#7a5230',roughness:0.75,envMapIntensity:0.5}),0,0.82,0,table);
      for(const[lx,lz]of[[-1.15,-0.45],[1.15,-0.45],[-1.15,0.45],[1.15,0.45]])
        add(box(0.13,0.82,0.13),M.woodD,lx,0.41,lz,table);
      const tableBook=openBookProp(0.55,'#2e7d32'); tableBook.position.set(-0.55,1.28,0); tableBook.rotation.y=0.4; table.add(tableBook);
      const tableBook2=closedBookProp(0.8,'#e0a81c'); tableBook2.position.set(0.75,0.9,0.1); tableBook2.rotation.x=-Math.PI/2; table.add(tableBook2);
      // halaman beterbangan + bintang sihir buku
      const floaters=grp(g,0,0,0); const pageMeshes=[];
      for(let i=0;i<22;i++){
        const pg=add(box(0.34,0.02,0.46),pbr({color:'#fdf6e0',roughness:0.85}),0,0,0,floaters,{cast:false});
        pageMeshes.push({pg,a:r()*6.28,rad:1.4+r()*3.4,h:1.6+r()*3.2,sp:0.008+r()*0.014});
      }
      const stars=grp(g,0,0,0); const starMeshes=[];
      for(let i=0;i<26;i++){
        const st=add(new THREE.CylinderGeometry(0.07,0.07,0.03,5),emissive('#ffd94e',1.35),0,0,0,stars,{cast:false});
        st.rotation.x=Math.PI/2; starMeshes.push({st,a:r()*6.28,rad:0.9+r()*3.6,h:1.2+r()*3.6,sp:0.01+r()*0.02});
      }
      anim((W2,f)=>{
        const on=shots.includes(W2.shot); g.visible=on; if(!on)return;
        const crazy=['rich2','rich3','lonely'].includes(W2.shot);
        const magic=['hook','hook2','twist','because','broke','idea','queue','queue2','callback','clinic','machine','patient','result'].includes(W2.shot);
        const calm=['milo','tiny','soup','library','library2','fine','wings','fly','laugh','cta'].includes(W2.shot);
        dragon.visible=!calm||['laugh','callback','cta'].includes(W2.shot);
        ship.visible=['market','market2','hats','queue','queue2','rich','rich2','rich3','lonely','lonely2','result'].includes(W2.shot)||crazy;
        rocket.visible=['school','school2','hats','queue2','rich2','rich3','lonely','lonely2'].includes(W2.shot)||crazy;
        astro.visible=rocket.visible||['school','school2','patient','result'].includes(W2.shot);
        pirate.visible=ship.visible||['market','market2','patient','result','laugh'].includes(W2.shot);
        knight.visible=true;
        book2.visible=magic||crazy; book3.visible=magic||crazy;
        floaters.visible=magic||crazy; stars.visible=magic||crazy||W2.shot==='laugh';
        const bob=Math.sin(f*0.09+off)*0.06;
        knight.position.y=Math.abs(Math.sin(f*0.11+off))*0.12;
        knight.rotation.y=0.35+Math.sin(f*0.05+off)*0.22;
        pirate.position.y=Math.abs(Math.sin(f*0.13+2+off))*0.1;
        pirate.rotation.y=0.55+Math.sin(f*0.06+off)*0.25;
        astro.position.y=0.55+Math.sin(f*0.07+off)*0.22;
        astro.rotation.z=Math.sin(f*0.05+off)*0.12;
        dragon.position.y=Math.sin(f*0.06+off)*0.1;
        dragon.rotation.y=0.5+Math.sin(f*0.04+off)*0.14;
        (dragon.userData.wings||[]).forEach(w=>{w.rotation.x=w.userData.side*Math.sin(f*0.16+off)*0.32;});
        dragon.userData.head.rotation.y=Math.sin(f*0.07+off)*0.2;
        dragon.userData.flame.visible=['twist','patient','rich3','lonely'].includes(W2.shot);
        dragon.userData.flame.scale.setScalar(0.85+0.3*Math.sin(f*0.35));
        ship.position.y=0.15+Math.sin(f*0.08+off)*0.09;
        ship.rotation.z=Math.sin(f*0.07+off)*0.045;
        ship.userData.sails.forEach((s,i)=>{s.scale.x=0.34+Math.sin(f*0.09+i+off)*0.05;});
        ship.userData.flag.rotation.y=Math.sin(f*0.14+off)*0.3;
        rocket.position.y=0.75+Math.sin(f*0.08+1+off)*0.16;
        rocket.rotation.z=Math.sin(f*0.06+off)*0.05;
        rocket.userData.flame.scale.y=0.8+0.35*Math.sin(f*0.3+off);
        for(const bk of[bigBook,book2,book3,tableBook]){
          bk.userData.pages.forEach(({flip,s},i)=>{
            flip.rotation.z=s*(magic||crazy?Math.max(0,Math.sin(f*0.045+off+i*2.1))*0.45:0.08+Math.sin(f*0.03+off)*0.04);
          });
          bk.userData.glow.material.opacity=magic||crazy?0.3+0.14*Math.sin(f*0.12+off):0.12;
        }
        bigBook.position.y=0.72+bob;
        bigBook.rotation.y=-0.25+Math.sin(f*0.04+off)*0.07;
        // buku pertama menutup sendiri di twist akhir (fine/wings)
        const closing=['fine','wings','fly'].includes(W2.shot)?0.55:0;
        bigBook.scale.setScalar(0.9*(1-closing*0.25));
        bigBook.rotation.z=closing*Math.sin(f*0.05)*0.06;
        globe.userData.ball.rotation.y=f*0.012+off;
        pageMeshes.forEach(({pg,a,rad,h,sp})=>{
          const aa=a+f*sp; pg.position.set(x+Math.cos(aa)*rad,h+Math.sin(f*0.05+a)*0.25,z+Math.sin(aa)*rad*0.7);
          pg.rotation.set(Math.sin(f*0.06+a)*0.7,aa,Math.cos(f*0.05+a)*0.6);
        });
        starMeshes.forEach(({st,a,rad,h,sp})=>{
          const aa=a-f*sp; st.position.set(x+Math.cos(aa)*rad,h+Math.sin(f*0.08+a*3)*0.2,z+Math.sin(aa)*rad*0.7);
          st.rotation.z=f*0.05+a; const sc=0.75+0.45*Math.sin(f*0.15+a*5); st.scale.setScalar(sc);
        });
        items.forEach(it=>{it.blob.visible=it.o.visible;});
      });
    }
    libraryScene('street',['hook','hook2','twist','because','hats','milo','tiny','library','library2','broke','idea','callback','cta'],0,0.55,{off:0});
    libraryScene('school',['school','school2'],0.3,0.2,{off:1});
    libraryScene('market',['market','market2'],0.2,-0.1,{off:2});
    libraryScene('rally',['rally'],0.4,-0.3,{off:3});
    libraryScene('home',['soup','fly','laugh'],0,0.3,{off:4});
    libraryScene('office',['office','fired'],-0.2,0.1,{off:5});
    libraryScene('clinic',['clinic','machine','patient','result','rich2','rich3','lonely2','fine','wings'],0.3,0.15,{off:6});
    libraryScene('clinicout',['queue','queue2'],0,0.5,{off:0});
    libraryScene('mansion',['rich','lonely'],0.6,0.4,{off:7});
    libraryScene('sky',[],0,0.4);
