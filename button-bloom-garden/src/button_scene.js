
    // BUTTON BLOOM ref: buttons-collection, button-jar, daisy, pincushion, spool, flowering-tree
    const BTN=['#e2453c','#f2b733','#3fa8d8','#4f9a5c','#e86a9a','#7a5fd0','#f6f2ea','#e8762b'];
    function buttonDisc(r=0.2,col='#e2453c'){const g=new THREE.Group();
      const d=add(cyl(r,r,r*0.34,26),pbr({color:col,roughness:0.32,envMapIntensity:1.05}),0,0,0,g);d.rotation.x=Math.PI/2;
      add(new THREE.TorusGeometry(r*0.82,r*0.10,8,26),pbr({color:col,roughness:0.45}),0,0,r*0.16,g,{cast:false});
      for(const[hx,hy]of[[-0.34,0.34],[0.34,0.34],[-0.34,-0.34],[0.34,-0.34]]){const h=add(cyl(r*0.13,r*0.13,r*0.42,10),toon({color:'#241a14'}),hx*r,hy*r,0,g,{cast:false});h.rotation.x=Math.PI/2;}
      const t1=add(box(r*0.95,r*0.13,r*0.10),M.white,0,0,r*0.22,g,{cast:false});t1.rotation.z=0.7;
      const t2=add(box(r*0.95,r*0.13,r*0.10),M.white,0,0,r*0.22,g,{cast:false});t2.rotation.z=-0.7;return g;}
    function buttonFlower(scale=1,petal='#e86a9a',center='#f2b733'){const g=new THREE.Group();
      const st=add(cyl(0.035,0.05,0.95,8),pbr({color:'#3f7a3a',roughness:0.85}),0,0.48,0,g);st.rotation.z=0.06;
      for(const s of[-1,1]){const lf=add(sph(0.22,14,10),M.leaf,s*0.24,0.42+(s>0?0.18:0),0,g);lf.scale.set(1.25,0.32,0.55);lf.rotation.z=s*-0.5;}
      const head=grp(g,0.05,1.02,0),pm=pbr({color:petal,roughness:0.62,envMapIntensity:0.55});
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2,p=add(sph(0.20,16,12),pm,Math.cos(a)*0.30,Math.sin(a)*0.30,-0.03,head);p.scale.set(1.15,0.55,0.28);p.rotation.z=a;}
      const b=buttonDisc(0.21,center);b.position.set(0,0,0.05);head.add(b);
      g.scale.setScalar(scale);g.userData.head=head;return g;}
    function jarProp(scale=1,label='BUTTONS'){const g=new THREE.Group();
      const gm=pbr({color:'#d8ecf4',roughness:0.08,transparent:true,opacity:0.34,envMapIntensity:1.5,side:THREE.DoubleSide});
      add(cyl(0.40,0.44,0.08,24),gm,0,0.04,0,g);add(new THREE.CylinderGeometry(0.42,0.44,0.92,24,1,true),gm,0,0.54,0,g);
      for(let i=0;i<16;i++){const a=i*2.4,rr=0.16+(i%3)*0.10,b=buttonDisc(0.11+(i%4)*0.018,BTN[i%8]);
        b.position.set(Math.cos(a)*rr,0.18+(i%5)*0.15,Math.sin(a)*rr);b.rotation.set(i*0.7,i*1.1,i*0.4);g.add(b);}
      add(cyl(0.45,0.45,0.13,24),M.brass,0,1.06,0,g);add(sph(0.10,14,10),M.woodD,0,1.17,0,g);
      sign(g,[label],0.58,0.24,0,0.52,0.45,{bg:'#fdfaf2',fg:'#7a3a6a',border:'#7a3a6a'});
      g.scale.setScalar(scale);g.userData.jar=true;return g;}
    function spoolProp(scale=1,col='#e2453c'){const g=new THREE.Group();
      add(cyl(0.30,0.30,0.09,20),M.wood,0,0.05,0,g);add(cyl(0.30,0.30,0.09,20),M.wood,0,0.72,0,g);
      add(cyl(0.24,0.24,0.60,20),pbr({color:col,roughness:0.8}),0,0.39,0,g);
      for(let i=0;i<6;i++)add(new THREE.TorusGeometry(0.245,0.014,6,24),pbr({color:col,roughness:0.85}),0,0.16+i*0.09,0,g,{cast:false}).rotation.x=Math.PI/2;
      const pts=[new THREE.Vector3(0.22,0.62,0.1),new THREE.Vector3(0.62,0.30,0.34),new THREE.Vector3(1.0,0.05,0.2)];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,0.018,6),pbr({color:col,roughness:0.8}),0,0,0,g,{cast:false});
      sign(g,['THREAD'],0.44,0.16,0,0.39,0.26,{bg:'#fdfaf2',fg:'#c22e2e',border:null});g.scale.setScalar(scale);return g;}
    function pincushion(scale=1){const g=new THREE.Group();
      const bd=add(sph(0.42,22,16),pbr({color:'#c22e2e',roughness:0.85}),0,0.30,0,g);bd.scale.set(1.1,0.78,1.0);
      add(cyl(0.20,0.26,0.07,16),M.leaf,0,0.60,0,g,{cast:false});
      for(let i=0;i<7;i++){const a=i*0.9,px=Math.cos(a)*0.24,pz=Math.sin(a)*0.22;
        const pin=add(cyl(0.012,0.012,0.42,6),M.steel,px,0.72,pz,g,{cast:false});pin.rotation.set(pz*0.9,0,-px*0.9);
        add(sph(0.05,10,8),pbr({color:BTN[i%8],roughness:0.25,envMapIntensity:1.2}),px*1.25,0.94,pz*1.25,g,{cast:false});}
      g.scale.setScalar(scale);return g;}
    function fabricBolts(scale=1){const g=new THREE.Group();
      [['#e86a9a',-0.34,0.24],['#3fa8d8',0.05,0.24],['#f2b733',0.42,0.24],['#4f9a5c',-0.12,0.62]].forEach(([col,bx,by])=>{
        const b=add(cyl(0.21,0.21,1.05,18),pbr({color:col,roughness:0.9}),bx,by,0,g);b.rotation.z=Math.PI/2-0.18;});
      sign(g,['FABRIC'],0.62,0.20,0.05,0.95,0.24,{bg:'#fdfaf2',fg:'#7a3a6a',border:null});g.scale.setScalar(scale);return g;}
    function bloomTree(scale=1,petal='#e86a9a'){const g=new THREE.Group();
      add(cyl(0.20,0.34,2.3,12),M.trunk,0,1.15,0,g);
      for(const s of[-1,1]){const br=add(cyl(0.07,0.12,1.25,8),M.trunk,s*0.52,2.55,0,g);br.rotation.z=s*-0.75;}
      const can=grp(g,0,3.25,0);
      [[0,0.25,0,1.25],[-0.95,-0.1,0.15,0.9],[0.95,-0.05,-0.1,0.92],[-0.45,0.65,-0.3,0.8],[0.5,0.6,0.35,0.82]].forEach(([cx,cy,cz,cr],i)=>add(sph(cr,20,14),i%2?M.leaf2:M.leaf,cx,cy,cz,can));
      const heads=[];
      for(let i=0;i<11;i++){const a=i*2.35,rr=0.55+(i%3)*0.42,fl=buttonFlower(0.62,i%3?petal:'#f6f2ea',BTN[i%8]);
        fl.position.set(Math.cos(a)*rr,Math.sin(a*1.3)*0.62,0.78+(i%2)*0.22);fl.rotation.x=-0.25;can.add(fl);heads.push(fl.userData.head);}
      g.scale.setScalar(scale);g.userData.heads=heads;return g;}
    function buttonScene(setName,shots,x,z,opts={}){const g=grp(SETS[setName],0,0,0),off=opts.off||0,items=[],heads=[],jars=[];
      const reg=(o,lx,lz,ry=0,bs=1.2,phase=0)=>{o.position.set(x+lx,0,z+lz);o.rotation.y=ry;g.add(o);
        const blob=add(cyl(1,1,0.02,24),new THREE.MeshBasicMaterial({color:'#2a1c10',transparent:true,opacity:0.28,depthWrite:false}),x+lx,0.03,z+lz,g,{cast:false});
        blob.scale.set(bs,1,bs*0.7);items.push({o,blob,phase,baseScale:o.scale.x,baseRy:ry});
        if(o.userData.head)heads.push({h:o.userData.head,phase});
        if(o.userData.heads)o.userData.heads.forEach((h,i)=>heads.push({h,phase:phase+i*0.6}));
        if(o.userData.jar)jars.push({o,phase,baseRy:ry});return o;};
      reg(bloomTree(1.12,'#e86a9a'),1.30,-2.05,-0.08,1.45,0);reg(bloomTree(0.82,'#f2b733'),-3.8,-2.2,0.22,1.1,1.3);
      reg(bloomTree(0.76,'#7a5fd0'),4.45,-2.4,-0.28,1.05,2.5);reg(buttonFlower(1.25,'#e86a9a','#e2453c'),-1.80,1.20,0.35,0.7,0.4);
      reg(buttonFlower(1.05,'#f6f2ea','#3fa8d8'),2.55,1.10,-0.3,0.62,1.8);reg(buttonFlower(0.9,'#f2b733','#7a5fd0'),-3.6,-0.35,0.5,0.55,3.1);
      reg(jarProp(1.15,'BUTTONS'),-3.35,1.75,0.3,0.72,0.9);reg(spoolProp(0.95),3.7,1.65,-0.4,0.55,2.2);
      reg(pincushion(0.95),-1.80,-1.15,0.2,0.58,1.1);reg(fabricBolts(0.9),2.10,1.85,-0.25,0.75,2.9);
      const festival=grp(g,0,0,0);
      [[-5.6,-5.6,0.85,'#e86a9a'],[-2.0,-6.2,0.95,'#f2b733'],[1.8,-6.1,0.9,'#7a5fd0'],[5.5,-5.5,0.82,'#e2453c'],[-3.9,-4.7,0.66,'#3fa8d8'],[4.0,-4.8,0.68,'#f6f2ea']].forEach(([lx,lz,s,col],i)=>{
        const o=bloomTree(s,col);o.position.set(x+lx,0,z+lz);o.rotation.y=(i-2.5)*0.14;festival.add(o);
        o.userData.heads.forEach((h,j)=>heads.push({h,phase:i*1.2+j*0.5}));});
      const giant=grp(g,x+0.75,0,z-1.85),gj=jarProp(2.35,'GIANT');gj.rotation.z=0.30;gj.position.y=0.12;giant.add(gj);
      const lid=add(cyl(0.95,0.95,0.22,24),M.brass,-1.75,0.14,0.75,giant);lid.rotation.set(0.4,0,0.9);
      for(let i=0;i<10;i++){const b=buttonDisc(0.20,BTN[i%8]);b.position.set(-1.3+(i%5)*0.55,0.10+(i%2)*0.07,1.05+Math.floor(i/5)*0.5);b.rotation.set(-Math.PI/2+(i%3)*0.25,0,i*0.8);giant.add(b);}
      const rain=grp(g,0,0,0),drops=[];
      for(let i=0;i<18;i++){const fl=buttonFlower(0.5,BTN[(i+3)%8],BTN[i%8]);fl.position.set(x-4.2+(i%6)*1.65,3.6,z-1.6+Math.floor(i/6)*1.15);rain.add(fl);drops.push({o:fl,phase:i/18,bx:fl.position.x});}
      const first=buttonFlower(0.85,'#e86a9a','#e2453c');first.position.set(x-1.45,0,z+0.95);first.rotation.y=0.35;g.add(first);
      const glow=add(sph(0.55,18,14),new THREE.MeshBasicMaterial({color:'#ffd94e',transparent:true,opacity:0.18,depthWrite:false}),x-1.35,0.95,z+0.95,g,{cast:false});glow.userData.ndSkip=true;
      const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(t*(t*6-15)+10);};
      anim((W2,f)=>{const on=shots.includes(W2.shot);g.visible=on;if(!on)return;
        festival.visible=['rich3','lonely','queue2','hats','idea'].includes(W2.shot);
        giant.visible=['lonely2','fine','wings'].includes(W2.shot);
        rain.visible=['rich3','lonely','lonely2'].includes(W2.shot);
        const firstOn=['fly','laugh','callback','cta'].includes(W2.shot);first.visible=firstOn;glow.visible=firstOn;
        const growK=ease(Math.min(1,W2.lt/1.25));
        items.forEach((it,i)=>{it.o.scale.setScalar(it.baseScale*(0.90+0.10*growK)*(1+Math.sin(f*0.04+i*1.6+off)*0.008));it.blob.material.opacity=0.22+0.08*growK;});
        heads.forEach(({h,phase})=>{h.scale.setScalar((0.72+0.28*growK)*(1+Math.sin(f*0.09+phase*2.0)*0.045));h.rotation.z=Math.sin(f*0.06+phase*1.7+off)*0.10;});
        jars.forEach(({o,phase,baseRy})=>{const sh=W2.lt<1.45?Math.sin(f*0.85+phase*3.0)*0.13*(1-W2.lt/1.45):0;o.rotation.z=sh;o.rotation.y=baseRy+sh*0.6;o.position.y=Math.abs(sh)*0.35;});
        if(rain.visible)drops.forEach((d,i)=>{const t=((f*0.006)+d.phase)%1;d.o.position.y=4.1-t*3.9;d.o.position.x=d.bx+Math.sin(f*0.05+i*1.9)*0.22;d.o.rotation.z=Math.sin(f*0.07+i)*0.35;d.o.rotation.y=Math.sin(f*0.04+i*2.2)*0.5;});
        if(giant.visible)gj.rotation.z=0.30+Math.sin(f*0.10)*0.015;
        if(firstOn){const sew=(W2.shot==='callback'||W2.shot==='cta')?ease(Math.min(1,W2.lt/1.7)):0;
          first.position.x=x-1.45+sew*0.92;first.position.y=Math.abs(Math.sin(f*0.20))*0.12+sew*0.42;first.position.z=z+0.95+sew*0.30;
          first.rotation.y=0.35-sew*0.3;first.rotation.z=Math.sin(f*0.16)*0.10*(1-sew)+sew*Math.sin(f*0.5)*0.05;
          glow.position.set(first.position.x+0.05,first.position.y+0.9,first.position.z);
          glow.material.opacity=0.12+0.11*(0.5+0.5*Math.sin(f*0.18));const gs=0.9+0.25*Math.sin(f*0.18);glow.scale.set(gs,gs,gs);}});}
    buttonScene('street',['hook','hook2','twist','because','hats','milo','tiny','library','library2','broke','idea','callback','cta'],0,0.55,{off:0});
    buttonScene('school',['school','school2'],0.3,0.2,{off:1});buttonScene('market',['market','market2'],0.2,-0.1,{off:2});
    buttonScene('rally',['rally'],0.4,-0.3,{off:3});buttonScene('home',['soup','fly','laugh'],0,0.3,{off:4});
    buttonScene('office',['office','fired'],-0.2,0.1,{off:5});
    buttonScene('clinic',['clinic','machine','patient','result','rich2','rich3','lonely2','fine','wings'],0.3,0.15,{off:6});
    buttonScene('clinicout',['queue','queue2'],0,0.5,{off:0});buttonScene('mansion',['rich','lonely'],0.6,0.4,{off:7});
    buttonScene('sky',[],0,0.4);
