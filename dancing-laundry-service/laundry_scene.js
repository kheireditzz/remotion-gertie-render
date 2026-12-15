    // ---------- DANCING LAUNDRY SERVICE: pakaian di tali menari + bertukar pemilik ----------
    // Ref: clothesline.jpg (jemuran balkon), clothespin.jpg (jepitan warna
    // translusen di tali tambang), towel-pin.jpg (jepitan putih menjepit
    // handuk kuning di rak), laundry-basket.jpg (keranjang biru berlubang +
    // gagang), shirt.jpg (kemeja berkancing berderet), washing-machine.jpg
    // (drum baja berlubang). Pakaian generik karangan sendiri.
    const FAB_COLS = ['#ffffff','#ffd94e','#ff8fb2','#7fd4ff','#9be15d','#ffb26b','#c9a7ff','#e2453c','#159a8c'];
    const fabMat = (col) => pbr({color:col, roughness:0.88, envMapIntensity:0.4, side:THREE.DoubleSide});
    function clothespinProp(scale=1, col='#e2453c'){
      const g=new THREE.Group(); const m=pbr({color:col,roughness:0.35,envMapIntensity:0.9});
      for(const s of[-1,1]){
        const leg=add(tbox(0.09,0.62,0.16,1.2),m,s*0.055,0,0,g); leg.rotation.z=s*0.10;
        add(box(0.1,0.16,0.18),m,s*0.085,-0.36,0,g,{cast:false});
      }
      const spring=add(new THREE.TorusGeometry(0.09,0.028,8,18),M.chrome,0,0.12,0,g,{cast:false});
      spring.rotation.y=Math.PI/2;
      g.scale.setScalar(scale); return g;
    }
    function basketProp(scale=1, col='#2e7fd9'){
      const g=new THREE.Group(); const m=pbr({color:col,roughness:0.55,envMapIntensity:0.7});
      add(tbox(1.25,0.14,0.85,1.2),m,0,0.07,0,g);
      for(const s of[-1,1]){
        const wall=add(tbox(1.3,0.72,0.09,1.2),m,0,0.45,s*0.42,g); wall.rotation.x=s*0.16;
        const side=add(tbox(0.09,0.72,0.85,1.2),m,s*0.63,0.45,0,g); side.rotation.z=-s*0.16;
        const handle=add(cyl(0.045,0.045,0.62,9),pbr({color:'#e8dcc2',roughness:0.7}),s*0.72,0.88,0,g);
        handle.rotation.x=Math.PI/2;
        for(let i=0;i<6;i++) add(box(0.1,0.42,0.03),pbr({color:'#173a5e',roughness:0.8}),-0.5+i*0.2,0.45,s*0.5,g,{cast:false});
      }
      add(tbox(1.42,0.1,0.98,1.2),m,0,0.84,0,g);
      // pakaian menumpuk di dalam
      FAB_COLS.slice(0,5).forEach((c,i)=>{
        const lump=add(sph(0.3,14,10),fabMat(c),-0.42+(i%3)*0.42,0.95,-0.2+Math.floor(i/3)*0.4,g);
        lump.scale.set(1.15,0.55,0.9); lump.rotation.y=i*0.7;
      });
      g.scale.setScalar(scale); return g;
    }
    // Garment: origin di titik gantung atas; hem+sleeves menari (kain fisik)
    function garment(kind, col, accent='#ffffff'){
      const g=new THREE.Group(); const m=fabMat(col), a=fabMat(accent);
      const parts={sleeves:[],legs:[]};
      const panel=(w,h,x,y,mat=m)=>{const p=add(tbox(w,h,0.07,1.15),mat,x,y,0,g);return p;};
      if(kind==='shirt'||kind==='jacket'||kind==='uniform'){
        panel(0.95,1.15,0,-0.62);
        for(const s of[-1,1]){
          const sl=grp(g,s*0.52,-0.18,0);
          const arm=add(tbox(0.34,kind==='jacket'?1.0:0.72,0.07,1.15),m,s*0.2,-0.32,0,sl);
          arm.rotation.z=s*0.55; add(box(0.36,0.14,0.09),a,s*0.42,-0.62,0,sl,{cast:false}).rotation.z=s*0.55;
          parts.sleeves.push(sl);
        }
        // kerah + kancing + saku (ref shirt.jpg)
        for(const s of[-1,1]){const c=add(box(0.34,0.16,0.09),a,s*0.17,-0.08,0.02,g,{cast:false});c.rotation.z=-s*0.5;}
        add(box(0.07,1.05,0.09),a,0,-0.62,0.015,g,{cast:false});
        for(let i=0;i<4;i++) add(cyl(0.035,0.035,0.04,10),M.black,0,-0.3-i*0.24,0.07,g,{cast:false}).rotation.x=Math.PI/2;
        add(box(0.26,0.3,0.09),a,-0.28,-0.5,0.02,g,{cast:false});
        if(kind==='jacket'){ // dasi walikota + lencana emas
          add(box(0.16,0.75,0.09),fabMat('#b8282b'),0,-0.55,0.06,g,{cast:false});
          add(cyl(0.11,0.11,0.05,16),M.brass,0.3,-0.38,0.07,g,{cast:false}).rotation.x=Math.PI/2;
        }
        if(kind==='uniform') add(box(0.95,0.16,0.09),a,0,-1.05,0.02,g,{cast:false});
        const hem=grp(g,0,-1.2,0); add(tbox(0.98,0.22,0.07,1.15),m,0,-0.1,0,hem); parts.hem=hem;
      } else if(kind==='dress'){
        panel(0.72,0.7,0,-0.4);
        for(const s of[-1,1]){const sl=grp(g,s*0.4,-0.14,0);
          const arm=add(tbox(0.3,0.5,0.07,1.15),m,s*0.16,-0.2,0,sl); arm.rotation.z=s*0.7; parts.sleeves.push(sl);}
        add(box(0.76,0.14,0.09),a,0,-0.78,0.02,g,{cast:false});
        const skirt=grp(g,0,-0.85,0);
        const cone=add(new THREE.CylinderGeometry(0.4,0.95,1.0,20,1,true),m,0,-0.5,0,skirt);
        cone.scale.z=0.45;
        for(let i=0;i<8;i++){const dot=add(sph(0.07,9,7),a,Math.cos(i/8*6.28)*0.72,-0.75,Math.sin(i/8*6.28)*0.34,skirt,{cast:false});dot.scale.z=0.4;}
        parts.hem=skirt;
      } else if(kind==='pants'||kind==='overalls'){
        if(kind==='overalls'){
          panel(0.8,0.85,0,-0.45);
          for(const s of[-1,1]) add(box(0.16,0.6,0.09),m,s*0.28,0.12,0,g,{cast:false});
          add(box(0.5,0.42,0.09),a,0,-0.42,0.03,g,{cast:false});
          for(const s of[-1,1]) add(cyl(0.05,0.05,0.05,10),M.brass,s*0.28,-0.12,0.07,g,{cast:false}).rotation.x=Math.PI/2;
        } else { panel(0.92,0.34,0,-0.2); add(box(0.94,0.14,0.09),a,0,-0.08,0.02,g,{cast:false}); }
        for(const s of[-1,1]){
          const leg=grp(g,s*0.24,kind==='overalls'?-0.88:-0.36,0);
          add(tbox(0.4,1.15,0.08,1.15),m,0,-0.57,0,leg);
          add(box(0.42,0.16,0.1),a,0,-1.08,0.01,leg,{cast:false});
          parts.legs.push(leg);
        }
      } else if(kind==='towel'||kind==='sheet'||kind==='apron'){
        const w=kind==='sheet'?2.2:kind==='apron'?0.85:1.05, h=kind==='sheet'?1.7:1.25;
        panel(w,h*0.62,0,-h*0.31);
        for(let i=0;i<3;i++) add(box(w,0.12,0.09),a,0,-0.25-i*h*0.28,0.02,g,{cast:false});
        if(kind==='apron'){for(const s of[-1,1]){const st=add(box(0.09,0.7,0.05),a,s*0.3,0.25,0,g,{cast:false});st.rotation.z=s*0.35;}
          add(box(0.5,0.4,0.09),a,0,-0.75,0.03,g,{cast:false});}
        const hem=grp(g,0,-h*0.62,0); add(tbox(w,h*0.4,0.07,1.15),m,0,-h*0.2,0,hem);
        add(box(w,0.1,0.09),a,0,-h*0.36,0.02,hem,{cast:false}); parts.hem=hem;
      } else { // socks sepasang
        for(const s of[-1,1]){
          const leg=grp(g,s*0.24,0,0);
          add(tbox(0.34,0.85,0.09,1.15),m,0,-0.42,0,leg);
          add(box(0.36,0.16,0.1),a,0,-0.1,0.01,leg,{cast:false});
          const foot=add(tbox(0.55,0.3,0.09,1.15),m,0.12,-0.92,0,leg); foot.rotation.z=-0.15;
          parts.legs.push(leg);
        }
      }
      g.userData.parts=parts; return g;
    }
    function washerProp(scale=1){
      const g=new THREE.Group();
      add(tbox(1.35,1.7,1.15,1.25),pbr({color:'#f2f4f6',roughness:0.35,metalness:0.15,envMapIntensity:0.9}),0,0.85,0,g);
      add(box(1.2,0.34,0.05),pbr({color:'#d7dde6',roughness:0.4,metalness:0.3}),0,1.48,0.59,g,{cast:false});
      const dial=add(cyl(0.14,0.14,0.09,20),M.chrome,-0.42,1.48,0.63,g); dial.rotation.x=Math.PI/2;
      for(let i=0;i<3;i++) add(box(0.2,0.09,0.04),emissive(i?'#7fd4ff':'#9be15d',1.0),0.05+i*0.28,1.48,0.62,g,{cast:false}).userData.ndSkip=true;
      const ring=add(new THREE.TorusGeometry(0.5,0.09,12,36),pbr({color:'#3a3f4a',roughness:0.45,metalness:0.4}),0,0.82,0.58,g);
      const drum=add(cyl(0.47,0.47,0.06,32),pbr({color:'#b9c2cc',roughness:0.25,metalness:0.85,envMapIntensity:1.3}),0,0.82,0.56,g);
      drum.rotation.x=Math.PI/2;
      const r=P.rng(362);
      for(let i=0;i<26;i++){const a2=r()*6.28,rad=r()*0.4;
        add(sph(0.028,7,5),M.steel,Math.cos(a2)*rad,0.82+Math.sin(a2)*rad,0.6,g,{cast:false});}
      const load=grp(g,0,0.82,0.62);
      FAB_COLS.slice(0,4).forEach((c,i)=>{const lump=add(sph(0.24,13,9),fabMat(c),Math.cos(i*1.7)*0.22,Math.sin(i*1.7)*0.22,0,load);lump.scale.set(1.1,0.8,0.4);});
      const glass=add(cyl(0.49,0.49,0.03,32),pbr({color:'#bfe2ff',roughness:0.08,metalness:0.1,envMapIntensity:1.6,transparent:true,opacity:0.35}),0,0.82,0.66,g,{cast:false});
      glass.rotation.x=Math.PI/2; glass.userData.ndSkip=true;
      g.userData.load=load; g.scale.setScalar(scale); return g;
    }
    function tubProp(scale=1){
      const g=new THREE.Group();
      add(cyl(0.85,0.68,0.72,24),pbr({color:'#e2453c',roughness:0.45,envMapIntensity:0.8}),0,0.36,0,g);
      add(new THREE.TorusGeometry(0.85,0.06,10,32),pbr({color:'#b8282b',roughness:0.5}),0,0.72,0,g).rotation.x=Math.PI/2;
      const water=add(cyl(0.78,0.78,0.06,24),pbr({color:'#7fc4e8',roughness:0.1,envMapIntensity:1.5}),0,0.7,0,g,{cast:false});
      const r=P.rng(363);
      for(let i=0;i<18;i++){const b=add(sph(0.07+r()*0.09,11,8),pbr({color:'#ffffff',roughness:0.15,envMapIntensity:1.4,transparent:true,opacity:0.85}),(r()-0.5)*1.25,0.76+r()*0.14,(r()-0.5)*1.25,g,{cast:false});b.userData.ndSkip=true;}
      const wash=garment('shirt','#7fd4ff','#ffffff'); wash.position.set(0.15,1.25,0); wash.rotation.z=0.5; wash.scale.setScalar(0.8); g.add(wash);
      g.userData.wash=wash; g.scale.setScalar(scale); return g;
    }
    // Tali jemuran: tiang kayu + tambang melengkung (sag) + pakaian + jepitan
    function lineProp(len, items, hgt=3.1){
      const g=new THREE.Group(); const dancers=[];
      for(const s of[-1,1]){
        add(cyl(0.07,0.09,hgt,10),M.woodD,s*len/2,hgt/2,0,g);
        add(box(0.7,0.09,0.09),M.woodD,s*len/2,hgt-0.25,0,g);
        add(cyl(0.22,0.28,0.18,12),M.stone,s*len/2,0.09,0,g);
      }
      const ropeMat=pbr({color:'#d8c39a',roughness:0.9});
      const N=22;
      for(let i=0;i<N;i++){
        const t0=i/N,t1=(i+1)/N;
        const x0=-len/2+t0*len, x1=-len/2+t1*len;
        const y0=hgt-Math.sin(t0*Math.PI)*0.34, y1=hgt-Math.sin(t1*Math.PI)*0.34;
        const seg=add(cyl(0.026,0.026,Math.hypot(x1-x0,y1-y0),6),ropeMat,(x0+x1)/2,(y0+y1)/2,0,g,{cast:false});
        seg.rotation.z=Math.atan2(y1-y0,x1-x0)-Math.PI/2;
      }
      items.forEach((it,i)=>{
        const t=items.length===1?0.5:0.12+0.76*i/(items.length-1);
        const gx=-len/2+t*len, gy=hgt-Math.sin(t*Math.PI)*0.34;
        const gar=garment(it[0],it[1],it[2]); gar.position.set(gx,gy-0.05,0.06);
        gar.scale.setScalar(it[3]||1); g.add(gar);
        for(const s of[-1,1]){
          const pin=clothespinProp(0.85,FAB_COLS[(i*2+(s>0?1:0))%FAB_COLS.length]);
          pin.position.set(gx+s*0.34*(it[3]||1),gy+0.12,0.1); pin.rotation.z=s*0.12; g.add(pin);
        }
        dancers.push({gar,ph:i*1.37,baseY:gy-0.05,baseX:gx});
      });
      g.userData.dancers=dancers; return g;
    }
    function laundryScene(setName, shots, x, z, opts={}){
      const g=grp(SETS[setName],0,0,0); const off=opts.off||0; const items=[];
      const reg=(o,lx,lz,ry=0,bs=1.2,y=0)=>{
        o.position.set(x+lx,y,z+lz); o.rotation.y=ry; g.add(o);
        const blob=add(cyl(1,1,0.02,24),new THREE.MeshBasicMaterial({color:'#241a12',transparent:true,opacity:0.24,depthWrite:false}),x+lx,0.03,z+lz,g,{cast:false});
        blob.scale.set(bs,1,bs*0.72); items.push({o,blob}); return o;
      };
      // halaman jemuran: rumput terang + jalan batu
      const yard=add(new THREE.PlaneGeometry(15,10),texM(P.grass?P.grass(42):P.stone(41),7,5,'#bfe3a8'),x,0.015,z+0.4,g,{cast:false});
      yard.rotation.x=-Math.PI/2;
      const backLine=reg(lineProp(9.6,[['dress','#ff8fb2','#ffffff',1.05],['shirt','#ffffff','#7fd4ff',1.05],['pants','#2e5aa8','#ffd94e',1.0],['towel','#ffd94e','#e2453c',1.05],['dress','#7fd4ff','#ffffff',1.0]],3.35),0,-3.1,0.04,3.4);
      const heroLine=reg(lineProp(4.6,[['shirt','#e2453c','#ffffff',1.35]],3.0),2.15,-1.15,-0.22,1.5);
      const mayorLine=reg(lineProp(5.2,[['jacket','#2b2f3d','#ffffff',1.25],['overalls','#3a6ea8','#ffd94e',1.15]],3.1),-2.9,-0.95,0.3,1.9);
      const sideLine=reg(lineProp(6.4,[['socks','#ffffff','#e2453c',1.1],['apron','#9be15d','#ffffff',1.05],['uniform','#ffffff','#2e9a5c',1.05],['socks','#ffd94e','#2e5aa8',1.1]],2.9),-3.6,1.15,0.85,2.2);
      const festLine=reg(lineProp(11,[['sheet','#ffffff','#7fd4ff',1.15],['dress','#c9a7ff','#ffd94e',1.1],['shirt','#159a8c','#ffffff',1.1],['pants','#e8762b','#ffffff',1.05],['dress','#e2453c','#ffd94e',1.1],['towel','#7fd4ff','#ffffff',1.05]],4.15),0.3,-4.3,-0.05,3.8);
      const washer=reg(washerProp(1.05),4.35,0.75,-0.5,0.95);
      const tub=reg(tubProp(1.05),-4.5,-2.2,0.4,1.0);
      const basket1=reg(basketProp(1.1,'#2e7fd9'),-4.35,2.4,0.4,0.85);
      const basket2=reg(basketProp(0.95,'#e8762b'),4.55,2.5,-0.4,0.8);
      const basket3=reg(basketProp(0.85,'#159a8c'),0.9,2.75,0.15,0.7);
      // jepitan + kaus kaki berserakan (HARUS BANYAK)
      const r=P.rng(3620+off);
      for(let i=0;i<14;i++){
        const pin=clothespinProp(0.8,FAB_COLS[i%FAB_COLS.length]);
        pin.position.set(x-4.8+r()*9.6,0.32,z+1.7+r()*1.6); pin.rotation.set(Math.PI/2,0,r()*3.14); g.add(pin);
      }
      // gelembung sabun beterbangan
      const bubbles=grp(g,0,0,0); const bubMeshes=[];
      for(let i=0;i<30;i++){
        const b=add(sph(0.09+r()*0.13,13,10),pbr({color:'#dff4ff',roughness:0.05,envMapIntensity:1.8,transparent:true,opacity:0.55}),0,0,0,bubbles,{cast:false});
        b.userData.ndSkip=true;
        bubMeshes.push({b,a:r()*6.28,rad:1.0+r()*4.0,h:0.8+r()*3.6,sp:0.008+r()*0.016});
      }
      const allLines=[backLine,heroLine,mayorLine,sideLine,festLine];
      anim((W2,f)=>{
        const on=shots.includes(W2.shot); g.visible=on; if(!on)return;
        const crazy=['rich2','rich3','lonely'].includes(W2.shot);
        const magic=['hook','hook2','twist','because','broke','idea','queue','queue2','callback','clinic','machine','patient','result'].includes(W2.shot);
        const calm=['milo','tiny','soup','library','library2'].includes(W2.shot);
        const home=['fine','wings','fly','laugh','cta'].includes(W2.shot);
        backLine.visible=true; heroLine.visible=true;
        mayorLine.visible=!calm||W2.shot==='library';
        sideLine.visible=['school','market','hats','market2','queue','result','school2'].includes(W2.shot)||crazy||magic;
        festLine.visible=['office','fired','broke','idea','queue','queue2','rich','rich2','rich3','lonely','lonely2'].includes(W2.shot)||crazy;
        washer.visible=['clinic','machine','broke','idea','queue'].includes(W2.shot)||crazy;
        tub.visible=['milo','tiny','soup','clinic','machine'].includes(W2.shot)||magic;
        bubbles.visible=magic||crazy||home;
        const amp=crazy?1.0:magic?0.75:home?0.55:calm?0.22:0.45;
        const spd=crazy?0.16:0.11;
        for(const line of allLines){
          if(!line.visible) continue;
          for(const d of line.userData.dancers){
            const t=f*spd+d.ph+off;
            // tari: lompat kecil + goyang + putar; kain hem melambai fisik
            d.gar.position.y=d.baseY+Math.abs(Math.sin(t*1.6))*0.34*amp;
            d.gar.position.x=d.baseX+Math.sin(t*0.8)*0.3*amp;
            d.gar.rotation.z=Math.sin(t*1.6)*0.3*amp;
            d.gar.rotation.y=Math.sin(t*0.9)*0.85*amp;
            const p=d.gar.userData.parts;
            if(p.hem){p.hem.rotation.x=Math.sin(t*2.1)*0.42*amp;p.hem.rotation.z=Math.cos(t*1.7)*0.2*amp;}
            p.sleeves.forEach((s,i)=>{s.rotation.z=(i?-1:1)*Math.sin(t*2.3+i*2.4)*0.55*amp;});
            p.legs.forEach((s,i)=>{s.rotation.z=Math.sin(t*2.6+i*Math.PI)*0.5*amp;s.rotation.x=Math.cos(t*2.2+i*Math.PI)*0.3*amp;});
          }
        }
        // twist callback: kemeja pertama menari pulang memimpin barisan
        if(home){
          const lead=heroLine.userData.dancers[0];
          lead.gar.position.x=lead.baseX+Math.sin(f*0.03)*1.1;
          lead.gar.position.y=lead.baseY+0.55+Math.abs(Math.sin(f*0.14))*0.4;
          lead.gar.rotation.y=Math.sin(f*0.05)*1.2;
        }
        if(washer.visible) washer.userData.load.rotation.z=f*0.09;
        if(tub.visible){tub.userData.wash.rotation.z=0.5+Math.sin(f*0.12)*0.35;tub.userData.wash.position.y=1.25+Math.abs(Math.sin(f*0.12))*0.16;}
        bubMeshes.forEach(({b,a,rad,h,sp})=>{
          const aa=a-f*sp; b.position.set(x+Math.cos(aa)*rad,h+Math.sin(f*0.06+a*3)*0.3,z+Math.sin(aa)*rad*0.7);
          b.scale.setScalar(0.85+0.3*Math.sin(f*0.13+a*5));
        });
        items.forEach(it=>{it.blob.visible=it.o.visible;});
      });
    }
    laundryScene('street',['hook','hook2','twist','because','hats','milo','tiny','library','library2','broke','idea','callback','cta'],0,0.55,{off:0});
    laundryScene('school',['school','school2'],0.3,0.2,{off:1});
    laundryScene('market',['market','market2'],0.2,-0.1,{off:2});
    laundryScene('rally',['rally'],0.4,-0.3,{off:3});
    laundryScene('home',['soup','fly','laugh'],0,0.3,{off:4});
    laundryScene('office',['office','fired'],-0.2,0.1,{off:5});
    laundryScene('clinic',['clinic','machine','patient','result','rich2','rich3','lonely2','fine','wings'],0.3,0.15,{off:6});
    laundryScene('clinicout',['queue','queue2'],0,0.5,{off:0});
    laundryScene('mansion',['rich','lonely'],0.6,0.4,{off:7});
    laundryScene('sky',[],0,0.4);
