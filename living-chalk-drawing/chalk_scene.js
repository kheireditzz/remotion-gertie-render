    // ---------- LIVING CHALK DRAWING: gambar kapur trotoar jadi benda nyata 3D ----------
    // Ref: chalk-artist.jpg (seniman trotoar + panel kapur besar), ladder.jpg
    // (tangga aluminium rel+rung), bicycle.jpg (roda+jari-jari+dinamo),
    // bridge.jpg (jembatan dek+pilar+kabel), castle.jpg (menara batu+
    // crenellation), sidewalk.jpg (plaza ubin abu). Gambar generik karangan
    // sendiri: tangga/sepeda/jembatan/naga/kastil/labirin, bukan karya orang.
    const CHALK_COLS = ['#ffffff','#ffd94e','#ff8fb2','#7fd4ff','#9be15d','#ffb26b','#c9a7ff'];
    const chalkMat = (col) => pbr({color:col, roughness:0.92, envMapIntensity:0.35});
    function chalkStickProp(scale=1, col='#ffffff'){
      const g=new THREE.Group();
      const stick=add(cyl(0.055,0.065,0.62,14),chalkMat(col),0,0.31,0,g);
      add(cyl(0.062,0.062,0.09,14),pbr({color:'#e2453c',roughness:0.6}),0,0.10,0,g,{cast:false});
      const tip=add(new THREE.ConeGeometry(0.055,0.16,14),chalkMat(col),0,0.70,0,g); tip.rotation.x=0.12;
      for(let i=0;i<6;i++){const d=add(sph(0.028,8,6),chalkMat('#ffffff'),(i%3-1)*0.07,0.66+((i*37)%10)*0.02,0.05,g,{cast:false});d.userData.ndSkip=true;}
      g.scale.setScalar(scale); return g;
    }
    function chalkBoxProp(scale=1){
      const g=new THREE.Group();
      add(tbox(0.72,0.34,0.5,1.2),pbr({color:'#2e5aa8',roughness:0.6,envMapIntensity:0.6}),0,0.17,0,g);
      add(box(0.62,0.2,0.02),M.white,0,0.18,0.26,g,{cast:false});
      CHALK_COLS.forEach((c,i)=>{const s=add(cyl(0.045,0.05,0.55,10),chalkMat(c),-0.27+i*0.09,0.55,0,g);s.rotation.z=(i-3)*0.07;});
      g.scale.setScalar(scale); return g;
    }
    function ladderProp(scale=1){
      const g=new THREE.Group(); const alu=pbr({color:'#d7dde6',roughness:0.32,metalness:0.75,envMapIntensity:1.1});
      const edge=chalkMat('#ffd94e');
      for(const s of[-1,1]){
        add(box(0.11,4.3,0.07),alu,s*0.42,2.15,0,g);
        add(box(0.035,4.3,0.085),edge,s*0.49,2.15,0,g,{cast:false});
        add(box(0.2,0.09,0.3),pbr({color:'#333a4a',roughness:0.8}),s*0.42,0.05,0.03,g);
      }
      for(let i=0;i<10;i++){
        const rung=add(cyl(0.045,0.045,0.84,10),alu,0,0.42+i*0.42,0,g); rung.rotation.z=Math.PI/2;
        add(box(0.7,0.025,0.1),edge,0,0.47+i*0.42,0,g,{cast:false});
      }
      g.rotation.x=-0.10; g.scale.setScalar(scale); return g;
    }
    function bicycleProp(scale=1){
      const g=new THREE.Group();
      const frame=pbr({color:'#159a8c',roughness:0.35,metalness:0.5,envMapIntensity:1.0});
      const tyre=pbr({color:'#24222a',roughness:0.85});
      const wheels=[];
      for(const wx of[-0.85,0.85]){
        const wheel=grp(g,wx,0.62,0);
        add(new THREE.TorusGeometry(0.58,0.055,12,36),tyre,0,0,0,wheel);
        add(new THREE.TorusGeometry(0.5,0.022,8,32),M.chrome,0,0,0,wheel,{cast:false});
        for(let i=0;i<10;i++){const sp=add(cyl(0.012,0.012,1.0,5),M.chrome,0,0,0,wheel,{cast:false});sp.rotation.z=i*Math.PI/10;}
        add(cyl(0.07,0.07,0.12,12),M.chrome,0,0,0,wheel).rotation.x=Math.PI/2;
        wheels.push(wheel);
      }
      const tube=(x0,y0,x1,y1,r=0.045)=>{const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
        const t=add(cyl(r,r,len,10),frame,(x0+x1)/2,(y0+y1)/2,0,g);t.rotation.z=Math.atan2(dy,dx)-Math.PI/2;return t;};
      tube(-0.85,0.62,-0.18,1.32); tube(-0.18,1.32,0.62,1.28); tube(0.62,1.28,0.85,0.62);
      tube(-0.85,0.62,0.05,0.62); tube(0.05,0.62,0.62,1.28); tube(0.05,0.62,-0.18,1.32);
      add(cyl(0.04,0.04,0.34,8),M.chrome,-0.2,1.48,0,g);
      const seat=add(sph(0.2,14,10),pbr({color:'#6b4630',roughness:0.7}),-0.22,1.66,0,g); seat.scale.set(1.35,0.38,0.85);
      add(cyl(0.035,0.035,0.4,8),M.chrome,0.66,1.46,0,g).rotation.z=-0.25;
      const bar=add(cyl(0.032,0.032,0.72,8),M.chrome,0.72,1.66,0,g); bar.rotation.x=Math.PI/2;
      for(const s of[-1,1]){const grip=add(cyl(0.05,0.05,0.2,9),pbr({color:'#b8282b',roughness:0.7}),0.72,1.66,s*0.32,g);grip.rotation.x=Math.PI/2;}
      add(cyl(0.16,0.16,0.05,20),M.steel,0.05,0.62,0.07,g).rotation.x=Math.PI/2;
      for(const s of[-1,1]){const pedal=add(box(0.3,0.05,0.16),M.black,0.05+s*0.16,0.62-s*0.2,s*0.16,g);pedal.rotation.z=s*0.4;}
      const basket=grp(g,1.02,1.18,0);
      add(tbox(0.52,0.42,0.62,1),pbr({color:'#a06a3a',roughness:0.85}),0,0,0,basket);
      for(let i=0;i<4;i++) add(box(0.54,0.05,0.64),pbr({color:'#7a5230',roughness:0.85}),0,-0.16+i*0.11,0,basket,{cast:false});
      for(let i=0;i<3;i++){const loaf=add(sph(0.17,14,10),pbr({color:'#e0a85c',roughness:0.75}),-0.12+i*0.13,0.3,(i%2-0.5)*0.24,basket);loaf.scale.set(1.35,0.72,0.85);loaf.rotation.z=0.35;}
      const lamp=add(sph(0.09,12,9),emissive('#ffe2a0',1.4),0.92,1.42,0,g,{cast:false}); lamp.userData.ndSkip=true;
      g.userData.wheels=wheels; g.scale.setScalar(scale); return g;
    }
    function bridgeProp(scale=1){
      const g=new THREE.Group();
      const stone=pbr({color:'#cbbfa8',roughness:0.85,envMapIntensity:0.45});
      const trim=chalkMat('#7fd4ff');
      const river=add(box(6.4,0.08,2.6),pbr({color:'#2e8fc4',roughness:0.15,metalness:0.1,envMapIntensity:1.4}),0,0.05,0,g,{cast:false});
      for(let i=0;i<12;i++){const w=add(sph(0.3,12,8),pbr({color:i%2?'#4db8e8':'#2e8fc4',roughness:0.2,envMapIntensity:1.3}),-2.9+i*0.53,0.1,(i%3-1)*0.7,g,{cast:false});w.scale.set(1.3,0.3,0.8);}
      for(let i=0;i<9;i++){
        const t=i/8, x=-2.7+t*5.4, y=0.75+Math.sin(t*Math.PI)*0.85;
        const seg=add(tbox(0.72,0.22,1.7,1.4),stone,x,y,0,g); seg.rotation.z=Math.cos(t*Math.PI)*0.32;
        add(box(0.72,0.05,1.74),trim,x,y+0.13,0,g,{cast:false}).rotation.z=seg.rotation.z;
        for(const s of[-1,1]){
          add(cyl(0.045,0.045,0.62,8),M.woodD,x,y+0.42,s*0.78,g,{cast:false});
          if(i<8){const rail=add(cyl(0.04,0.04,0.78,8),M.woodD,x+0.34,y+0.68+Math.cos(t*Math.PI)*0.1,s*0.78,g,{cast:false});rail.rotation.z=Math.PI/2-Math.cos(t*Math.PI)*0.3;}
        }
      }
      for(const px of[-1.9,0,1.9]) add(tbox(0.55,1.15,1.5,1.2),stone,px,0.45,0,g);
      for(const s of[-1,1]){add(cyl(0.09,0.11,2.5,10),M.steel,s*2.55,1.9,0,g);
        for(let i=0;i<4;i++){const cable=add(cyl(0.018,0.018,2.5-i*0.35,5),M.chrome,s*(2.55-(0.5+i*0.45)),2.35-i*0.22,0,g,{cast:false});cable.rotation.z=s*(0.85+i*0.16);}}
      g.scale.setScalar(scale); return g;
    }
    function castleProp(scale=1){
      const g=new THREE.Group();
      const stone=pbr({color:'#c9b48e',roughness:0.9,envMapIntensity:0.4});
      const stoneD=pbr({color:'#a98f68',roughness:0.9,envMapIntensity:0.4});
      const roof=pbr({color:'#7a2e8e',roughness:0.6,envMapIntensity:0.6});
      add(tbox(3.6,2.1,1.5,1.6),stone,0,1.05,0,g);
      for(let i=0;i<7;i++) add(box(0.34,0.42,0.3),stoneD,-1.55+i*0.52,2.3,0.62,g,{cast:false});
      const flags=[];
      for(const sx of[-1.75,1.75]){
        add(cyl(0.62,0.72,3.3,18),stone,sx,1.65,0,g);
        for(let i=0;i<8;i++){const a=i/8*6.28;add(box(0.24,0.36,0.24),stoneD,sx+Math.cos(a)*0.58,3.45,Math.sin(a)*0.58,g,{cast:false});}
        add(new THREE.ConeGeometry(0.82,1.15,18),roof,sx,4.15,0,g);
        add(cyl(0.03,0.03,0.8,7),M.woodD,sx,5.05,0,g,{cast:false});
        const flag=add(box(0.62,0.34,0.03),pbr({color:sx<0?'#e2453c':'#ffd94e',roughness:0.7,side:THREE.DoubleSide}),sx+0.32,5.28,0,g,{cast:false});
        flags.push(flag);
        const win=add(box(0.24,0.5,0.06),emissive('#ffe2a0',1.1),sx,2.5,0.64,g,{cast:false}); win.userData.ndSkip=true;
      }
      add(cyl(0.5,0.58,2.7,16),stone,0,1.35,-0.25,g);
      add(new THREE.ConeGeometry(0.68,1.0,16),roof,0,3.2,-0.25,g);
      const gate=add(cyl(0.52,0.52,0.1,20),pbr({color:'#4e3120',roughness:0.85}),0,0.72,0.76,g); gate.rotation.x=Math.PI/2; gate.scale.y=1.35;
      add(box(1.04,0.78,0.08),pbr({color:'#4e3120',roughness:0.85}),0,0.39,0.76,g,{cast:false});
      for(const wx of[-1.05,1.05]){const win=add(box(0.3,0.55,0.06),emissive('#ffe2a0',1.1),wx,1.45,0.76,g,{cast:false});win.userData.ndSkip=true;}
      add(box(3.7,0.07,0.07),chalkMat('#ffffff'),0,2.14,0.78,g,{cast:false});
      g.userData.flags=flags; g.scale.setScalar(scale); return g;
    }
    function dragonProp(scale=1){
      const g=new THREE.Group();
      const skin=pbr({color:'#35a05e',roughness:0.55,envMapIntensity:0.8});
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
        const wing=grp(g,-0.25,1.55,s*0.45);
        const wm=pbr({color:'#ff9a3d',roughness:0.65,envMapIntensity:0.6,side:THREE.DoubleSide});
        const w1=add(sph(0.85,16,11),wm,-0.55,0.45,s*0.55,wing,{cast:false}); w1.scale.set(1.25,0.55,0.16); w1.rotation.y=s*0.55; w1.rotation.z=0.5;
        const w2=add(sph(0.6,14,10),wm,-1.15,0.15,s*0.85,wing,{cast:false}); w2.scale.set(1.2,0.45,0.14); w2.rotation.y=s*0.7; w2.rotation.z=0.25;
        wing.userData.side=s; (g.userData.wings??=[]).push(wing);
        const leg=add(cyl(0.13,0.17,0.75,10),skin,0.55,0.38,s*0.42,g); leg.rotation.x=s*0.25;
        const leg2=add(cyl(0.14,0.18,0.75,10),skin,-0.65,0.38,s*0.45,g); leg2.rotation.x=s*0.25;
        for(const fx of[0.62,-0.58]){const foot=add(sph(0.2,12,9),skin,fx,0.1,s*0.55,g);foot.scale.set(1.3,0.5,0.9);}
      }
      for(let i=0;i<6;i++){const spike=add(new THREE.ConeGeometry(0.11,0.34,8),belly,0.75-i*0.34,1.62-Math.abs(i-2)*0.08,0,g,{cast:false});spike.rotation.z=0.25;}
      const tail=add(cyl(0.05,0.24,1.7,10),skin,-1.45,0.75,0,g); tail.rotation.z=1.15;
      const tip=add(new THREE.ConeGeometry(0.2,0.5,4),pbr({color:'#ff9a3d',roughness:0.6}),-2.25,0.42,0,g); tip.rotation.z=1.9; tip.scale.z=0.35;
      add(box(2.0,0.06,0.06),chalkMat('#ffffff'),-0.1,1.68,0.62,g,{cast:false});
      g.userData.head=head; g.scale.setScalar(scale); return g;
    }
    function mazeProp(scale=1){
      const g=new THREE.Group();
      const wall=pbr({color:'#e8dcc2',roughness:0.9,envMapIntensity:0.4});
      const trim=chalkMat('#ff8fb2');
      const seg=(x,z,w,d)=>{add(tbox(w,1.55,d,1.4),wall,x,0.78,z,g);add(box(w,0.08,d+0.04),trim,x,1.6,z,g,{cast:false});};
      seg(0,-1.7,4.6,0.28); seg(-2.2,0,0.28,3.6); seg(2.2,-0.5,0.28,2.6);
      seg(-0.9,1.7,2.8,0.28); seg(1.55,1.7,1.6,0.28);
      seg(-1.1,0.4,0.28,2.4); seg(0.6,-0.7,2.6,0.28); seg(0.9,0.75,0.28,1.9);
      seg(-0.35,0.95,1.5,0.28);
      const signPost=grp(g,0,0,2.15);
      add(cyl(0.05,0.05,1.5,8),M.woodD,0,0.75,0,signPost);
      sign(signPost,['MAZE'],0.95,0.42,0,1.55,0.04,{bg:'#24222a',fg:'#ffd94e',border:'#ffd94e'});
      g.scale.setScalar(scale); return g;
    }
    function cartProp(scale=1){
      const g=new THREE.Group();
      add(tbox(1.9,0.55,1.15,1.2),pbr({color:'#a06a3a',roughness:0.85}),0,0.85,0,g);
      for(let i=0;i<3;i++) add(box(1.94,0.07,1.19),pbr({color:'#7a5230',roughness:0.85}),0,0.66+i*0.2,0,g,{cast:false});
      for(const s of[-1,1]){
        const wheel=add(new THREE.TorusGeometry(0.42,0.06,10,28),M.woodD,-0.55,0.45,s*0.62,g);
        for(let i=0;i<6;i++){const sp=add(cyl(0.03,0.03,0.8,6),M.woodD,-0.55,0.45,s*0.62,g,{cast:false});sp.rotation.z=i*Math.PI/6;}
        const handle=add(cyl(0.04,0.04,1.15,8),M.woodD,1.35,0.72,s*0.42,g); handle.rotation.z=1.15;
      }
      const r=P.rng(361);
      for(let i=0;i<14;i++){
        const apple=add(sph(0.17,14,11),pbr({color:i%3?'#d92b2b':'#9be15d',roughness:0.35,envMapIntensity:0.9}),
          -0.75+(i%5)*0.37,1.22+Math.floor(i/5)*0.2,-0.32+(i%3)*0.32,g);
        add(cyl(0.02,0.025,0.14,6),M.woodD,apple.position.x,apple.position.y+0.18,apple.position.z,g,{cast:false});
      }
      g.scale.setScalar(scale); return g;
    }
    function stairsProp(scale=1){
      const g=new THREE.Group();
      const stone=pbr({color:'#d8cdb4',roughness:0.85,envMapIntensity:0.45});
      for(let i=0;i<7;i++){
        add(tbox(2.2,0.24+i*0.02,0.52,1.2),stone,0,0.14+i*0.27,-1.35+i*0.45,g);
        add(box(2.24,0.045,0.1),chalkMat('#ffd94e'),0,0.28+i*0.27,-1.58+i*0.45,g,{cast:false});
      }
      for(const s of[-1,1]){
        const rail=add(cyl(0.045,0.045,3.6,9),M.brass,s*1.08,1.55,0,g); rail.rotation.x=1.05;
        for(let i=0;i<4;i++) add(cyl(0.04,0.04,0.85,8),M.brass,s*1.08,0.65+i*0.55,-1.25+i*0.85,g,{cast:false});
      }
      g.scale.setScalar(scale); return g;
    }
    function chalkDrawingFlat(kind, scale=1){
      const g=new THREE.Group(); const wm=chalkMat('#ffffff');
      const line=(x,z,w,d,col='#ffffff',ry=0)=>{const m=add(box(w,0.025,d),chalkMat(col),x,0.035,z,g,{cast:false});m.rotation.y=ry;return m;};
      if(kind==='ladder'){
        line(-0.42,0,0.09,3.4); line(0.42,0,0.09,3.4);
        for(let i=0;i<7;i++) line(0,-1.45+i*0.48,0.9,0.09,'#ffd94e');
      } else if(kind==='bike'){
        for(const cx of[-0.85,0.85]){const ring=add(new THREE.TorusGeometry(0.55,0.045,8,32),wm,cx,0.04,0,g,{cast:false});ring.rotation.x=Math.PI/2;}
        line(0,0.1,1.7,0.08,'#7fd4ff',0.25); line(0,-0.25,1.5,0.08,'#ff8fb2',-0.2);
      } else if(kind==='sun'){
        const disc=add(cyl(0.5,0.5,0.03,24),chalkMat('#ffd94e'),0,0.035,0,g,{cast:false});
        for(let i=0;i<10;i++){const a=i/10*6.28;line(Math.cos(a)*0.85,Math.sin(a)*0.85,0.55,0.09,'#ffb26b',-a);}
        line(-0.18,-0.12,0.1,0.1,'#24222a'); line(0.18,-0.12,0.1,0.1,'#24222a');
      } else if(kind==='castle'){
        line(0,0.7,2.6,0.1); line(0,-0.7,2.6,0.1); line(-1.3,0,0.1,1.5); line(1.3,0,0.1,1.5);
        for(const cx of[-1.3,1.3]){const ring=add(new THREE.TorusGeometry(0.42,0.05,8,24),chalkMat('#c9a7ff'),cx,0.04,-0.7,g,{cast:false});ring.rotation.x=Math.PI/2;}
        line(0,0.25,0.7,0.09,'#ffd94e');
      } else {
        for(let i=0;i<5;i++) line(0,-1+i*0.5,2.4-i*0.3,0.09,CHALK_COLS[i%7],(i-2)*0.06);
      }
      g.scale.setScalar(scale); return g;
    }
    function chalkScene(setName, shots, x, z, opts={}){
      const g=grp(SETS[setName],0,0,0); const off=opts.off||0; const items=[];
      const reg=(o,lx,lz,ry=0,bs=1.2,y=0)=>{
        o.position.set(x+lx,y,z+lz); o.rotation.y=ry; g.add(o);
        const blob=add(cyl(1,1,0.02,24),new THREE.MeshBasicMaterial({color:'#241a12',transparent:true,opacity:0.24,depthWrite:false}),x+lx,0.03,z+lz,g,{cast:false});
        blob.scale.set(bs,1,bs*0.72); items.push({o,blob}); return o;
      };
      // plaza ubin trotoar (ref sidewalk) + garis kapur di tanah
      const plaza=add(new THREE.PlaneGeometry(15,10),texM(P.stone(41),7,5,'#d8dde6'),x,0.015,z+0.4,g,{cast:false});
      plaza.rotation.x=-Math.PI/2;
      const drawLadder=reg(chalkDrawingFlat('ladder',1.05),-1.5,2.15,0.25,1.5);
      const drawBike=reg(chalkDrawingFlat('bike',0.95),2.3,2.35,-0.3,1.4);
      const drawSun=reg(chalkDrawingFlat('sun',0.9),-3.9,1.1,0,1.0);
      const drawCastle=reg(chalkDrawingFlat('castle',1.0),3.9,1.15,0.15,1.5);
      const ladder=reg(ladderProp(0.92),2.0,-1.25,-0.18,0.85);
      const bike=reg(bicycleProp(1.02),-2.55,-0.85,0.42,1.55);
      const bridge=reg(bridgeProp(0.92),0.15,-3.55,0.06,2.7);
      const castle=reg(castleProp(0.82),-3.55,-3.15,0.24,2.0);
      const dragon=reg(dragonProp(0.95),3.15,-2.75,-0.45,1.8,0.55);
      const maze=reg(mazeProp(0.95),0.35,-2.5,0.08,2.3);
      const cart=reg(cartProp(0.95),-3.3,0.55,0.5,1.25);
      const stairs=reg(stairsProp(0.95),3.7,-0.65,-0.35,1.4);
      const box1=reg(chalkBoxProp(1.15),-4.35,2.45,0.4,0.6);
      const box2=reg(chalkBoxProp(0.95),4.55,2.55,-0.4,0.55);
      // ember kapur + tongkat berserakan (HARUS BANYAK)
      const bucket=grp(g,x-4.6,0,z-0.7);
      add(cyl(0.42,0.34,0.62,18),pbr({color:'#e2453c',roughness:0.5,envMapIntensity:0.7}),0,0.31,0,bucket);
      CHALK_COLS.forEach((c,i)=>{const s=add(cyl(0.05,0.055,0.72,9),chalkMat(c),-0.24+i*0.08,0.82,(i%2-0.5)*0.18,bucket);s.rotation.z=(i-3)*0.12;});
      const r=P.rng(3610+off);
      for(let i=0;i<16;i++){
        const s=add(cyl(0.04,0.045,0.5,8),chalkMat(CHALK_COLS[i%7]),x-4.8+r()*9.6,0.06,z+1.6+r()*1.8,g,{cast:false});
        s.rotation.z=Math.PI/2; s.rotation.y=r()*3.14;
      }
      // bunting festival
      const bunt=grp(g,0,0,0); const flagMeshes=[];
      for(const sx of[-5.2,5.2]) add(cyl(0.06,0.08,4.6,10),M.woodD,x+sx,2.3,z-2.6,bunt);
      for(let i=0;i<13;i++){
        const t=i/12, fx=x-5.2+t*10.4, fy=4.45-Math.sin(t*Math.PI)*0.75;
        const fl=add(box(0.42,0.52,0.03),pbr({color:CHALK_COLS[i%7],roughness:0.75,side:THREE.DoubleSide}),fx,fy,z-2.6,bunt,{cast:false});
        flagMeshes.push(fl);
      }
      // debu kapur beterbangan + bintang
      const stars=grp(g,0,0,0); const starMeshes=[];
      for(let i=0;i<26;i++){
        const st=add(new THREE.CylinderGeometry(0.07,0.07,0.03,5),emissive(i%2?'#ffd94e':'#ffffff',1.3),0,0,0,stars,{cast:false});
        st.rotation.x=Math.PI/2; starMeshes.push({st,a:r()*6.28,rad:0.9+r()*3.8,h:1.1+r()*3.4,sp:0.01+r()*0.02});
      }
      // hujan + genangan (twist akhir)
      const rain=grp(g,0,0,0); const drops=[];
      const rainMat=new THREE.MeshBasicMaterial({color:'#bfe2ff',transparent:true,opacity:0.75});
      for(let i=0;i<90;i++){
        const d=add(cyl(0.014,0.014,0.42,5),rainMat,0,0,0,rain,{cast:false});
        d.rotation.z=0.16; d.userData.ndSkip=true;
        drops.push({d,px:x-5.5+r()*11,pz:z-3.5+r()*7,ph:r()*6});
      }
      const puddles=grp(g,0,0,0);
      for(let i=0;i<7;i++){
        const p=add(cyl(0.55+r()*0.5,0.55+r()*0.5,0.025,22),pbr({color:'#7fc4e8',roughness:0.08,metalness:0.15,envMapIntensity:1.6}),
          x-4.2+r()*8.4,0.035,z+0.6+r()*2.6,puddles,{cast:false});
        p.scale.z=0.62;
      }
      anim((W2,f)=>{
        const on=shots.includes(W2.shot); g.visible=on; if(!on)return;
        const crazy=['rich2','rich3','lonely'].includes(W2.shot);
        const magic=['hook','hook2','twist','because','broke','idea','queue','queue2','callback','clinic','machine','patient','result'].includes(W2.shot);
        const calm=['milo','tiny','soup','library','library2','fine','wings','fly','laugh','cta'].includes(W2.shot);
        const rainy=['fine','wings'].includes(W2.shot);
        const melt=['wings','fly'].includes(W2.shot)?0.45:0;
        ladder.visible=!calm||['hook','callback','cta','laugh'].includes(W2.shot)||magic;
        bike.visible=['twist','because','hats','market2','patient','result','queue','queue2','rich','lonely'].includes(W2.shot)||crazy;
        bridge.visible=['school','because','queue2','rich','lonely','result'].includes(W2.shot)||crazy;
        castle.visible=['school2','queue2','rich','lonely','library'].includes(W2.shot)||crazy;
        dragon.visible=['library2','queue2','rich','lonely'].includes(W2.shot)||crazy;
        maze.visible=['rich2','rich3','lonely2','fine'].includes(W2.shot);
        cart.visible=['market','market2','hats','queue','result'].includes(W2.shot)||crazy;
        stairs.visible=['rally','office','fired','queue','machine'].includes(W2.shot)||crazy;
        bunt.visible=['office','fired','broke','idea','queue','queue2','rich','rich2','rich3','lonely','lonely2'].includes(W2.shot)||crazy;
        stars.visible=magic||crazy||W2.shot==='laugh';
        rain.visible=rainy; puddles.visible=rainy||['fly','laugh','callback'].includes(W2.shot);
        drawLadder.visible=!rainy; drawBike.visible=!rainy;
        drawSun.visible=['milo','tiny','soup','library','library2','laugh','cta'].includes(W2.shot);
        drawCastle.visible=magic||crazy;
        const bob=Math.sin(f*0.09+off)*0.05;
        ladder.rotation.z=Math.sin(f*0.05+off)*0.015;
        bike.position.y=Math.abs(Math.sin(f*0.14+off))*0.05;
        bike.rotation.y=0.42+Math.sin(f*0.045+off)*0.1;
        bike.userData.wheels.forEach(w=>{w.rotation.z=-f*0.12;});
        bridge.position.y=bob*0.5;
        castle.userData.flags.forEach((fl,i)=>{fl.rotation.y=Math.sin(f*0.16+i*2+off)*0.35;});
        dragon.position.y=0.55+Math.sin(f*0.07+off)*0.18;
        dragon.rotation.y=-0.45+Math.sin(f*0.04+off)*0.14;
        (dragon.userData.wings||[]).forEach(w=>{w.rotation.x=w.userData.side*Math.sin(f*0.16+off)*0.32;});
        dragon.userData.head.rotation.y=Math.sin(f*0.07+off)*0.2;
        cart.rotation.y=0.5+Math.sin(f*0.05+off)*0.06;
        maze.scale.y=1-melt*0.55;
        for(const o of[ladder,bike,bridge,castle,dragon,cart,stairs]) o.scale.y=(o===dragon?0.95:o===castle?0.82:o===ladder?0.92:o===bridge?0.92:0.95)*(1-melt*0.5);
        flagMeshes.forEach((fl,i)=>{fl.rotation.y=Math.sin(f*0.14+i+off)*0.4;fl.rotation.z=Math.sin(f*0.11+i*1.7)*0.12;});
        starMeshes.forEach(({st,a,rad,h,sp})=>{
          const aa=a-f*sp; st.position.set(x+Math.cos(aa)*rad,h+Math.sin(f*0.08+a*3)*0.2,z+Math.sin(aa)*rad*0.7);
          st.rotation.z=f*0.05+a; st.scale.setScalar(0.75+0.45*Math.sin(f*0.15+a*5));
        });
        if(rainy) drops.forEach(({d,px,pz,ph})=>{
          const yy=6.2-((f*0.22+ph)%6.2); d.position.set(px+yy*0.08,yy,pz);
        });
        items.forEach(it=>{it.blob.visible=it.o.visible;});
      });
    }
    chalkScene('street',['hook','hook2','twist','because','hats','milo','tiny','library','library2','broke','idea','callback','cta'],0,0.55,{off:0});
    chalkScene('school',['school','school2'],0.3,0.2,{off:1});
    chalkScene('market',['market','market2'],0.2,-0.1,{off:2});
    chalkScene('rally',['rally'],0.4,-0.3,{off:3});
    chalkScene('home',['soup','fly','laugh'],0,0.3,{off:4});
    chalkScene('office',['office','fired'],-0.2,0.1,{off:5});
    chalkScene('clinic',['clinic','machine','patient','result','rich2','rich3','lonely2','fine','wings'],0.3,0.15,{off:6});
    chalkScene('clinicout',['queue','queue2'],0,0.5,{off:0});
    chalkScene('mansion',['rich','lonely'],0.6,0.4,{off:7});
    chalkScene('sky',[],0,0.4);
