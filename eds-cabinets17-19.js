(function(global){
"use strict";
// Metres before scene scale. +Z is the front. Drawer numbers increase from the floor.
const specs=[
 ['wardrobe_17','Closet com cabideiro',[.94,2.26,.52],2],
 ['wardrobe_18','Estante com quatro gavetas',[.58,2.20,.49],4],
 ['wardrobe_19','Armário de três portas',[1.95,2.26,.59],0], 
 ['wardrobe_20','Armário com nicho e cinco gavetas',[1,1.5,.55],5],
 ['wardrobe_21','Closet de canto',[1.98,2.19,1.34],5],
 ['wardrobe_22','Arm\u00e1rio dourado de quatro portas',[1.55,2.18,.71],0],
 ['wardrobe_23','Torre com puxadores vazados',[.52,2.25,.46],0],
 ['wardrobe_24','Arm\u00e1rio preto com painel central',[2.36,2.19,.74],0],
 ['wardrobe_25','Arm\u00e1rio preto e verde-petr\u00f3leo',[1.16,2.16,.547],0],
 ['wardrobe_26','Arm\u00e1rio de madeira com p\u00e9s',[1.74,2.26,.695],0],
 ['wardrobe_27','Estante larga com duas gavetas',[1.10,2.10,.466],2],
 ['wardrobe_28','Arm\u00e1rio cinza de duas portas',[1.14,2.22,.57],0],
 ['wardrobe_29','Conjunto em U com oito gavetas',[2.52,2.2,.63],8],
 ['wardrobe_30','Estante dupla de dez nichos',[1.8,2.14,.35],0],
 ['wardrobe_31','Estante marfim de cinco nichos',[.87,2.12,.34],0],
 ['wardrobe_32','Estante grafite de quinze nichos',[1.34,2.12,.34],0],
 ['wardrobe_33','Arm\u00e1rio de duas portas',[1.56,1.84,.31],0],
 ['wardrobe_34','Arm\u00e1rio com puxadores ovais',[1.56,1.84,.34],0],
 ['wardrobe_35','Arm\u00e1rio com faixas horizontais',[1.52,2.06,.55],0],
 ['wardrobe_36','Gaveteiro compacto',[.52,.51,.49],3]
];
function create(id){
 const g=new THREE.Group(),[,,[w,h,d]]=specs.find(s=>s[0]===id);
 function mat(name,color,metalness=0){
  return new THREE.MeshStandardMaterial({name,color,roughness:metalness?.36:.77,metalness});
 }
 function mesh(name,m,geo,x,y,z,data={}){
  const o=new THREE.Mesh(geo,m);o.name=name;o.position.set(x,y,z);Object.assign(o.userData,data);g.add(o);return o;
 }
 function box(name,m,x,y,z,a,b,c,data){
  return mesh(name,m,new THREE.BoxGeometry(a,b,c),x,y,z,data);
 }
 const steel=mat('03_metal',0xc6c6b6,.43);
 function drawer(n,y,width,height,back,front,finish,liner,notch){
  const inner=width-.032,depth=front-back-.032,z=(front+back)/2;
  const data={drawer:n};
  box('Prateleira',liner,0,y+.007,z,inner,.014,depth,{drawer:n,rim:height-.014,clearance:height-.021});
  for(const k of [-1,1])box('Gaveta',liner,k*(width-.016)/2,y+height*.40,z,.016,height*.80,depth,data);
  box('Gaveta',liner,0,y+height*.40,back+.008,width,height*.80,.016,data);
  if(notch){
   const s=new THREE.Shape(),a=width/2;
   s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,height);s.lineTo(.102,height);
   s.lineTo(.084,height-.03);s.lineTo(-.084,height-.03);s.lineTo(-.102,height);
   s.lineTo(-a,height);s.closePath();
   mesh('Gaveta',finish,new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false}),0,y,front-.016,data);
  }else{
   box('Gaveta',finish,0,y+height/2,front-.008,width,height,.016,data);
   box('Gaveta',steel,0,y+height/2,front+.013,.028,.026,.026,data);
  }
 }
  function pull(x,y,z,vertical,data,iron){
   const pts=[[-1,0],[-.38,.027],[.38,.027],[1,0]].map(([k,d])=>new THREE.Vector3(x+(vertical?0:k*.081),y+(vertical?k*.055:0),z+d));
   for(let i=1;i<4;i++){
    const a=pts[i-1],b=pts[i],v=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const part=box(vertical?'Porta':'Gaveta',iron,p.x,p.y,p.z,.014,.012,v.length()+.003,data);
    part.geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),v.normalize()));
   }
  }

 function bank(n,x,y,w,h,back,front,finish,liner,side,bent){
  const start=g.children.length;
  drawer(n,y,w,h,back,front,finish,liner,false);
  const knob=g.children[g.children.length-1];
  g.remove(knob);knob.geometry.dispose();
  if(bent)pull(0,y+h/2,front,false,{drawer:n},mat('03_puxador',0x25231f,.38));
  else box('Gaveta',liner,0,y+h/2,front+.012,.112,.018,.024,{drawer:n});
  for(const o of g.children.slice(start)){
   o.position.x+=x;
   if(side){
    o.position.set(-o.position.z,o.position.y,o.position.x);
    o.geometry.rotateY(-Math.PI/2);
    o.userData.sideSlide=true;
   }
  }
 }
 if(id==='wardrobe_28'||id==='wardrobe_29'){
  const combo=id==='wardrobe_29';
  const body=mat('01_estrutura',0x493f34),gray=mat('02_cinza',0x777b75);
  const sand=mat('03_areia',0xd4c4a4),brown=mat('04_castanho',0x573812);
  const handle=mat('05_puxadores',combo?0x91b7ba:0x635645,.48);
  const front=d/2-.048,rear=-d/2+.018,depth=front-rear,z=(front+rear)/2;
  function shell(x,width,height,base=0){
   const top=height-.02,cy=(base+top)/2;
   box('Fundo',body,x,cy,rear-.009,width,top-base,.018);
   for(const k of [-1,1])box('Lateral',body,x+k*(width-.018)/2,cy,z,.018,top-base,depth);
   box('Prateleira',sand,x,height-.01,-.012,combo?width:w,.02,d-.024,{clearance:.7});
  }
  function pair(x,width,low,high,color,grip,group,horizontal=false){
   for(const k of [-1,1]){
    const data={glassSide:k,hingeGroup:group+k};
    box('Porta',color,x+k*width/4,(low+high)/2,front+(combo?.013:.0121),width/2-.002,high-low-.003,combo?.022:.0238,data);
    // Rebate moves with the left leaf and masks the centre seam.
    if(k===-1)box('Batente',body,x,(low+high)/2,front+(combo?0:-.0015), .024,high-low-.004,.003,data);
    box('Puxador',handle,x+k*(horizontal?.08:combo?.026:.048),grip,front+.036,
     horizontal?.11:.018,horizontal?.021:.112,.024,data);
   }
  }
  function inner(x,width,levels,top){
   levels.forEach((y,i)=>box('Prateleira',sand,x,y+.009,z,width-.036,.018,depth-.01,
    {insideDoor:true,clearance:(levels[i+1]??top)-y-.018}));
  }
  if(!combo){
   box('Base',body,0,.021,0,w,.042,d);
   shell(0,w-.022,h,.042);
   inner(0,w-.022,[.042,1.10],h-.02);
   pair(0,w-.022,.042,h-.02,gray,1.19,2);
  }else{
   shell(-.9,.72,1.42);shell(0,1.08,.56);shell(.9,.72,h);
   pair(0,1.08,0,.54,gray,.5,2,true);
   pair(.9,.72,.72,h-.02,brown,1.35,6);
   inner(0,1.08,[0],.54);
   inner(.9,.72,[.72,1.425],h-.02);
   function stack(x,first,levels,finish){
    box('Base',body,x,.008,z,.684,.016,depth);
    for(let i=0;i<levels.length-1;i++){
     const y=levels[i],height=levels[i+1]-y-.006;
     bank(first+i,x,y,.676,height,rear+.01,front+.024,finish,body,false);
     // Overlay the frame without widening the sliding box.
     const face=g.children[g.children.length-2];
     face.geometry.scale(.717/.676,(height+.003)/height,.0235/.016);
     face.position.z=front+.01225;
     face.position.y+=.0015;
     const knob=g.children[g.children.length-1];
     knob.material=handle;
     knob.position.y=y+(i<levels.length-3?height-.038:.034);
    }
   }
   stack(-.9,4,[.02,.365,.71,1.055,1.228,1.40],brown);
   stack(.9,1,[.02,.37,.545,.72],gray);
  }
 }else if(['wardrobe_31','wardrobe_32','wardrobe_33'].includes(id)){
  const closed=id==='wardrobe_33',single=id==='wardrobe_31';
  const frame=mat('01_corpo',single?0x838883:closed?0x13110e:0x444642);
  const finish=mat('02_superficies',single?0xf5efd8:closed?0xa59b84:0xc7bea5);
  const n=single?1:closed?2:3,t=closed?.042:single?.025:.035;
  const width=(w-(n+1)*t)/n,top=h-.03,back=-d/2+.014,front=d/2;
  box('Fundo',frame,0,top/2,-d/2+.007,w,top,.014);
  box('Travessa',frame,0,top+.012,0,w,.024,d);
  box('Tampo',finish,0,h-.003,0,w,.006,d);
  for(let i=0;i<=n;i++){
   const x=-w/2+t/2+i*(width+t),edge=i===0||i===n;
   const base=edge?0:.13;
   box('Lateral',frame,x,(top+base)/2,.007,t,top-base,d-.014);
  }
  box('Base',frame,0,.065,front-.037,w-2*t,.13,.026);
  const levels=closed?[.16,.71,1.26]:[.16,.565,.955,1.345,1.735];
  const stop=front-(closed?.03:.003);
  const gray=closed?mat('03_portas',0x515450):null;
  for(let i=0;i<n;i++){
   const x=-w/2+t+width/2+i*(width+t);
   levels.forEach((y,j)=>{
    box('Borda',frame,x,y-.017,(back+stop)/2,width,.026,stop-back);
    box('Prateleira',finish,x,y-.002,(back+stop)/2,width,.004,stop-back,
     {clearance:(levels[j+1]??h)-y-.03});
   });
   if(closed)box('Porta',gray,x,(top+.16)/2,front-.012,width-.003,top-.164,.021,{glassSide:i?1:-1});
  }
 }else if(['wardrobe_34','wardrobe_35','wardrobe_36'].includes(id)){
  const small=id==='wardrobe_36',banded=id==='wardrobe_35';
  const body=mat('01_corpo',small?0x474840:banded?0x957f57:0x1c1915);
  const top=mat('02_tampo',banded?0xead6aa:0xb9ad93);
  const face=mat('03_frentes',small?0x494940:banded?0x28241e:0x91928a);
  const grip=mat('04_puxadores',small?0xa7a594:banded?0xc9b583:0x24211f,.32);
  const base=small?.046:banded?.021:.137,t=small?.014:banded?.022:.043;
  const rear=-d/2+.014,front=d/2-(small?.039:banded?.0435:.044),depth=front-rear,z=(front+rear)/2;
  const ceiling=h-.021;
  box('Fundo',body,0,ceiling/2,-d/2+.007,w,ceiling,.014);
  for(const k of [-1,1])box('Lateral',body,k*(w-t)/2,ceiling/2,z,t,ceiling,depth);
  box('Base',body,0,base/2,z,w-2*t,base,depth);
  box(small?'Prateleira':'Tampo',top,0,h-.0105,-.009,w,.021,d-.018,{clearance:.8});
  if(small){
   const ys=[.049,.181,.313,ceiling];
   for(let n=1;n<=3;n++){
    const y=ys[n-1],height=ys[n]-y-.003;
    bank(n,0,y,w-2*t-.006,height,rear+.006,front+.017,face,body,false);
    const panel=g.children.at(-2),bar=g.children.at(-1);
    panel.geometry.scale((w-.003)/(w-2*t-.006),1,1);
    bar.material=grip;bar.geometry.scale(.175/.112,1,.022/.024);
    bar.position.z=front+.028;
    if(n===3)bar.position.y-=.016;
   }
  }else{
   const rows=banded?6:3,step=(ceiling-base)/rows;
   const width=w/2-t-.003;
   for(let j=0;j<rows;j++)box('Prateleira',top,0,base+j*step+.009,z,w-2*t,.018,depth-.012,{clearance:step-.018});
   for(const k of [-1,1]){
    const data={glassSide:k},x=k*(width/2+.0015);
    box('Porta',banded?body:face,x,(base+ceiling)/2,front+.009,width,ceiling-base-.004,.017,data);
    if(banded){
     for(let j=0;j<rows;j++)box('Painel',face,x,base+(j+.5)*step,front+.019,width-.012,step-.02,.003,data);
     box('Puxador',grip,k*.062,h*.47,front+.032,.044,.054,.023,data);
    }else{
     const geo=new THREE.CapsuleGeometry(.018,.073,6,16);
     mesh('Puxador',grip,geo,k*.057,h*.536,front+.026,data);
    }
   }
   box('Batente',body,0,(base+ceiling)/2,front-.002,.018,ceiling-base-.005,.004,{glassSide:-1});
  }
 }else if(id==='wardrobe_30'){
  const black=mat('01_estrutura',0x191816),sand=mat('02_areia',0xaaa38e);
  box('Fundo',black,0,1.049,-.167,w,2.098,.016);
  for(const x of [-.886,0,.886])box('Lateral',black,x,1.049,.008,.028,2.098,.334);
  box('Travessa',black,0,2.113,0,w,.03,d);
  for(const k of [-1,1]){
   const x=k*.443;
   box('Base',black,x,.07,.147,.858,.14,.02);
   box('Tampo',sand,k*.451,2.134,0,.898,.012,d);
   const levels=[.17,.585,.975,1.365,1.755];
   levels.forEach((y,i)=>{
    box('Borda',black,x,y-.017,.007,.858,.026,.332);
    box('Prateleira',sand,x,y-.002,.007,.858,.004,.332,{clearance:(levels[i+1]??2.128)-y-.03});
   });
  }
 }else if(id==='wardrobe_27'){
  const frame=mat('01_estrutura',0x797e77),ivory=mat('02_marfim',0xf0e9cf),black=mat('04_gavetas',0x191815);
  box('Fundo',frame,0,1.038,-.224,w,2.076,.018);
  for(const k of [-1,1])box('Lateral',frame,k*.534,1.038,-.004,.032,2.076,.422);
  box('Base',frame,0,.011,-.004,1.036,.022,.422);
  box('Tampo',ivory,0,2.088,-.013,w,.024,.44);
  for(let n=1;n<=2;n++){
   const y=.026+(n-1)*.278;
   drawer(n,y,1.026,.273,-.204,.207,black,ivory,false);
   const knob=g.children[g.children.length-1];
   knob.position.x=-.38;
   box('Gaveta',steel,.38,y+.1365,.22,.028,.026,.026,{drawer:n});
  }
  const levels=[.59,1.17,1.78];
  levels.forEach((y,i)=>box('Prateleira',ivory,0,y,-.004,1.036,.018,.422,{clearance:(levels[i+1]??2.076)-y-.018}));
 }else if(id==='wardrobe_17'){
  const walnut=mat('01_nogueira',0x4c3627),sand=mat('02_areia',0xb39a80),taupe=mat('04_gavetas',0x807766);
  box('Fundo',walnut,0,h/2,-.241,.94,h,.038);
  for(const k of [-1,1]){
   box('Lateral',walnut,k*.394,.273,.019,.032,.406,.482);
   box('Montante',steel,k*.44,1.107,.055,.035,2.146,.035);
   mesh('Pe',walnut,new THREE.CylinderGeometry(.023,.05,.034,4,1,false,Math.PI/4),k*.44,.017,.055);
  }
  const rail=mesh('Cabideiro',steel,new THREE.CylinderGeometry(.009,.009,.845,24),0,1.744,.055);
  rail.rotation.z=Math.PI/2;
  box('Base',walnut,0,.086,.019,.756,.032,.482);
  for(let n=1;n<=2;n++)drawer(n,.105+(n-1)*.185,.746,.181,-.205,.256,taupe,walnut,true);
  box('Prateleira',sand,0,.49,.019,.82,.028,.482,{clearance:1.21});
  box('Prateleira',sand,0,1.89,-.044,.82,.021,.356,{clearance:.35});
 }else if(id==='wardrobe_18'){
  const frame=mat('01_estrutura',0x7a807a),cream=mat('02_marfim',0xeee7ce),black=mat('04_gavetas',0x191816);
  box('Fundo',frame,0,1.09,-.236,w,2.18,.018);
  for(const k of [-1,1])box('Lateral',frame,k*.275,1.09,-.004,.03,2.18,.446);
  box('Base',frame,0,.012,-.004,.52,.024,.446);
  for(let n=1;n<=4;n++)drawer(n,.03+(n-1)*.294+(n>2?.018:0),.508,.286,-.216,.219,black,cream,false);
  box('Travessa',frame,0,.625,-.004,.52,.018,.446);
  for(const y of [1.235,1.568,1.87])box('Prateleira',cream,0,y,-.004,.52,.017,.446,{clearance:.28});
  box('Tampo',cream,0,2.19,-.013,w,.02,.464);
 }else if(id==='wardrobe_20'){
  const dark=mat('01_estrutura',0x191815),gray=mat('02_frentes',0x777d76),sand=mat('04_tampos',0xa79e88),iron=mat('03_puxador',0x25231f,.38);
  box('Fundo',dark,0,.75,-.261,1,1.5,.028);
  for(const x of [-.484,0,.484])box('Lateral',dark,x,.75,-.006,.032,1.5,.482);
  box('Base',dark,0,.022,-.006,.968,.044,.482);
  for(const x of [-.242,.242])box('Prateleira',sand,x,1.33,-.006,.452,.018,.482,{clearance:x<0?.14:.55});
  box('Prateleira',sand,-.242,1.491,-.006,.452,.018,.482,{clearance:.55});
  for(const y of [.054,.475,.9])box('Prateleira',sand,-.242,y,-.02,.452,.018,.454,{insideDoor:true,clearance:.39});
  box('Porta',gray,-.242,.681,.22,.444,1.266,.022,{glassSide:-1});
  pull(-.061,.681,.231,true,{glassSide:-1},iron);
  for(let n=1;n<=5;n++)bank(n,.242,.048+(n-1)*.254,.444,.249,-.235,.242,gray,sand,false,true);
 }else if(id==='wardrobe_21'){
  const dark=mat('01_estrutura',0x34251e),oak=mat('02_gavetas',0x654738),sand=mat('03_areia',0xd1baa1),teal=mat('04_paineis',0x548684,.2),trim=mat('05_moldura',0x746962);
  function slab(name,m,points,y,t){
   const s=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
   return mesh(name,m,new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0);
  }
  slab('Tampo',sand,[[-.99,-.67],[.99,-.67],[.99,.67],[.54,.67],[.48,.61],[.48,.13],[.12,-.19],[-.93,-.19],[-.99,-.25]],2.14,.05);
  box('Fundo',dark,.26,1.07,-.655,1.42,2.14,.03);
  box('Lateral',trim,-.437,1.07,-.425,.026,2.14,.43);
  box('Fundo',dark,-.155,1.375,-.248,.538,1.53,.036);
  box('Painel',teal,-.155,1.365,-.221,.476,1.48,.018);
  slab('Fundo',dark,[[.114,-.64],[.97,-.64],[.97,.13],[.49,.13],[.114,-.21]],0,2.14);
  const angle=-Math.atan2(.34,.376);
  box('Painel',teal,.295,1.065,-.032,.46,2.04,.018).rotation.y=angle;
  box('Lateral',trim,.956,1.395,.39,.028,1.49,.52);
  box('Painel',teal,.933,1.15,.39,.018,.82,.42);
  box('Base',dark,-.707,.075,-.43,.514,.15,.4);
  function shelf(x,z,width,depth,y,clearance){
   const a=x-width/2,b=x+width/2,f=z+depth/2,r=z-depth/2;
   const o=slab('Prateleira',sand,[[a,r],[b,r],[b,f],[a+.065,f],[a,f-.055]],y,.032);
   Object.assign(o.userData,{clearance,corner:true});
  }
  for(const y of [.15,.627,1.104,1.581])shelf(-.70,-.43,.50,.44,y,.44);
  shelf(.711,.39,.462,.52,.65,.88);
  shelf(.711,.39,.462,.52,1.59,.51);
  mesh('Haste',dark,new THREE.CylinderGeometry(.016,.016,.518,16),.568,1.881,.555);
  box('Fundo',dark,.956,.325,.39,.028,.65,.52);
  box('Base',dark,.73,.05,.39,.42,.1,.52);
  for(const z of [.142,.638])box('Lateral',dark,.73,.375,z,.42,.55,.024);
  box('Base',dark,-.155,.06,-.425,.538,.12,.43);
  box('Lateral',dark,.106,.305,-.425,.016,.61,.43);
  for(let n=1;n<=2;n++)bank(n,-.155,.12+(n-1)*.247,.508,.227,-.625,-.196,oak,dark,false);
  for(let n=3;n<=5;n++)bank(n,.39,.11+(n-3)*.18,.46,.17,-.93,-.50,oak,dark,true);
 }else if(id==='wardrobe_25'||id==='wardrobe_26'){
  const tall=id==='wardrobe_26',n=tall?4:2;
  const body=mat('01_corpo',tall?0x988057:0x22211f);
  const face=mat('02_portas',tall?0x92764a:0x100f0d);
  const top=mat('03_tampo',tall?0xe5c693:0xaba38d);
  const accent=tall?face:mat('04_azul',0x507c79,.18);
  const grip=mat('05_puxadores',0x201e1b,.32);
  const y0=tall?.16:.032,y1=h-(tall?.01:.024),span=tall?w:w-.02;
  const front=d/2-.052,back=-d/2+.018,depth=front-back,z=(front+back)/2;
  if(tall){
   for(const k of [-1,1])for(const j of [-1,1])
    box('Pe',body,k*(w/2-.055),y0/2,j*(d/2-.066)-.02,.052,y0,.052);
  }else box('Base',body,0,y0/2,0,w,y0,d);
  box('Fundo',body,0,(y0+y1)/2,back-.009,span,y1-y0,.018);
  box('Tampo',top,0,(h+y1)/2,-.014,w,h-y1,d-.028);
  const step=span/n;
  for(let i=0;i<=n;i++){
   const edge=i===0?.01:i===n?-.01:0;
   box('Lateral',body,-span/2+i*step+edge,(y0+y1)/2,z,.02,y1-y0,depth);
  }
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*step,side=tall||i?1:-1;
   const ys=tall?[y0,1.15]:[y0,.43,.824,1.26,1.69];
   ys.forEach((y,j)=>box('Prateleira',body,x+(i===0?.005:i===n-1?-.005:0),y+.009,z,
    step-(i===0||i===n-1?.03:.02),.018,depth-.006,{clearance:(ys[j+1]??y1)-y-.018}));
   for(const [lo,hi,handle,upper] of tall?[[y0,y1,1.116,false]]:[[y0,.833,.753,false],[.833,y1,.913,true]]){
    const data={glassSide:side,hingeGroup:i*2+Number(upper)};
    const width=step-(upper?.024:.007),cx=x-(upper?side*.009:0);
    const thickness=upper?.009:.022,tip=front+.002+thickness;
    box('Porta',upper?accent:face,cx,(lo+hi)/2,tip-thickness/2,width,hi-lo-.006,thickness,data);
    box('Puxador',grip,x-side*(step/2-(tall?.053:.05)),handle,tip+.014,.024,tall?.17:.109,.028,data);
   }
  }
 }else if(['wardrobe_22','wardrobe_23','wardrobe_24'].includes(id)){
  const gold=id==='wardrobe_22',tower=id==='wardrobe_23';
  const body=mat('01_estrutura',gold?0x99845d:0x21201e);
  const door=mat('02_portas',gold?0x96763e:tower?0x777c76:0x100e0c);
  const cap=mat('03_tampo',gold?0xe4cb98:0xaba38e);
  const metal=mat('04_detalhes',gold?0xc1ac80:0xaca99b,.38);
  const base=gold?.03:tower?.066:.055,top=h-(tower?.012:.025);
  const rear=-d/2,front=d/2-(tower?.022:.05),span=w-(tower?0:.026);
  const depth=front-rear-.018,mid=front-depth/2;
  box('Base',gold?cap:body,0,base/2,0,w,base,d);
  box('Tampo',cap,0,(top+h)/2,tower?-.011:-.01,tower?w:span+.004,h-top,d-(tower?.022:.02));
  box('Fundo',body,0,(top+base)/2,rear+.009,span,top-base,.018);
  for(const k of [-1,1])box('Lateral',body,k*(span/2-.01),(base+top)/2,mid,.02,top-base,depth);
  function levels(x,width,ys){
   ys.forEach((y,i)=>box('Prateleira',cap,x,y+.009,mid,width,.018,depth-.006,{clearance:(ys[i+1]??top)-y-.018}));
  }
  if(tower){
   levels(0,span-.04,[base,.59,1.105,1.67]);
   for(const [lo,hi,grip] of [[base,1.115,.89],[1.115,1.68,1.32],[1.68,top,1.88]]){
    const a=span/2-.006,s=new THREE.Shape();
    s.moveTo(-a,lo+.003);
    for(const [x,y] of [[a,lo+.003],[a,grip-.053],[a-.061,grip-.053],[a-.061,grip+.053],[a,grip+.053],[a,hi-.003],[-a,hi-.003]])s.lineTo(x,y);
    s.closePath();
    mesh('Porta',door,new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),0,0,front+.002,{glassSide:-1});
   }
  }else{
   const step=span/(gold?2:3);
   if(gold)levels(0,span-.04,[base,.49,.95,1.46,1.83]);
   else{
    box('Lateral',mat('05_centro',0x767b74),0,(base+top)/2,front+.01,step-.006,top-base,.02);
    for(const k of [-1,1]){
     box('Lateral',body,k*step/2,(base+top)/2,mid,.02,top-base,depth);
     levels(k*(step-.005),step-.03,[base,.58,1.11,1.64]);
    }
   }
   for(const k of [-1,1]){
    const hinge={glassSide:k},x=k*(span-step)/2;
    for(const [lo,hi,y] of gold?[[base,1.47,1.375],[1.47,top,1.56]]:[[base,top,h*.47]]){
     box('Porta',door,x,(lo+hi)/2,front+.013,step-.007,hi-lo-.008,.022,hinge);
     box('Porta',metal,x-k*(step/2-(gold?.064:.049)),y,front+.037,gold?.032:.021,gold?.127:.108,.026,hinge);
    }
   }
  }
 }else{
  const frame=mat('01_estrutura',0x7b8077),front=mat('02_portas',0x757971),cream=mat('03_marfim',0xede6cf);
  box('Fundo',frame,0,1.12,-.286,w,2.24,.018);
  box('Tampo',cream,0,2.25,-.012,w,.02,.566);
  for(const x of [-.965,-.325,.325,.965])box('Lateral',frame,x,1.12,-.003,.02,2.24,.548);
  for(let i=0;i<3;i++){
   const x=(i-1)*.65;
   for(let j=0;j<4;j++)box('Prateleira',cream,x,j*.56+.009,-.008,i===1?.63:.61,.018,.538,{clearance:.54});
   box('Porta',front,x,1.119,.284,.641,2.234,.022,{glassSide:i===2?1:-1,independentHinge:true});
  }
 }
 return g;
}
global.EDSCabinets={specs,create};
})(window);
