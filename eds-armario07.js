/* EDS catalogue 01 / 07. Original procedural geometry based on visible closet reference. */
(function(global){
"use strict";
const dimensions=[1.50,2.15,.56]; // Estimated from visible proportions; metres before scene scale.
function create(source){
 const old=source(),mats=[...new Set(old.children.map(o=>o.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 function get(n,c){const m=map.get(n);if(!m)throw Error('Arm07 missing '+n);m.color.setHex(c);return m;}
 const body=get('01_corpo',0x806c59),inside=get('04_interior',0x988471),rod=get('03_puxadores',0x777c79),blue=get('07_roupa0',0x2789d2),yellow=get('07_roupa1',0xc5b84d),gray=get('07_roupa2',0xa7b0b7),fold=get('02_frentes',0xfffae6),hanger=get('08_ferragem',0x96958b);
 const [W,H,D]=dimensions,t=.019,z=D/2,base=.065,top=H-t,split=W*.17,L=-W/2+t,R=W/2-t,leftW=split-t/2-L,rightW=R-split-t/2,lx=L+leftW/2,rx=R-rightW/2;
 function mesh(geo,mat,name,x=0,y=0,z=0){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.name=name;g.add(o);return o;}
 function panel(w,h,d,x,y,z,m,name,r=.001){r=Math.min(r,w*.12,h*.12,d*.12);const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-d/2+r);return mesh(geo,m,name,x,y,z);}
 function tube(a,b,r,m,name){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),o=mesh(new THREE.CylinderGeometry(r,r,v.length(),12),m,name);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
 panel(W,t,D,0,H-t/2,0,body,'Tampo');
 for(const s of [-1,1])panel(t,top,D,s*(W-t)/2,top/2,0,body,'Lateral');
 panel(t,top,D,split,top/2,0,body,'Divisoria central');
 panel(W-2*t,t,D,0,base+t/2,0,inside,'Base interna');
 panel(W-2*t,base,.026,0,base/2,z-.02,body,'Rodape frontal');
 const back=inside.clone();back.color.setHex(0x73817e);back.map=null;mats.push(back);
 panel(W-2*t,top-.004,.012,0,top/2,-D/2+.006,back,'Fundo traseiro');
 panel(leftW,t,D-.025,lx,top-.275,-.007,inside,'Prateleira superior');
 const shelfY=[.56,.96,1.36,1.76];
 for(const [i,y] of shelfY.entries())panel(rightW,t,D-.018,rx,y,-.004,inside,'Nicho '+(i+1));
 const railY=top-.43,railZ=.006;
 tube([L,railY,railZ],[split-t/2,railY,railZ],.013,rod,'Cabideiro');
 function wire(points,m,name,r=.003){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,6,false),m,name);}
 function clothes(x,m,long,name){
  const y=railY-.125,d=.44;
  wire([[x,y+.045,railZ],[x,y+.095,railZ+.02],[x,railY+.009,railZ+.015],[x,railY+.012,railZ-.014],[x,railY-.014,railZ-.021]],hanger,'Gancho '+name,.003);

  const angle=long?-1.21:1.31;
  // Rotate hangers and garments about the same vertical axis.
  const anchor=(u,v)=>[x+u*Math.cos(angle),y+v,railZ-u*Math.sin(angle)];
  const span=long?.19:.168;
  for(const k of [-1,1])tube(anchor(0,.045),anchor(k*span,-.055),.004,hanger,'Cabide '+name);
  tube(anchor(-span,-.055),anchor(span,-.055),.004,hanger,'Travessa');
  m.side=THREE.DoubleSide;
  function place(o){o.position.set(x,y,railZ);o.rotation.y=angle;}
  function fabric(profile,offset,label){
   const rows=[profile[0]], sleeve=offset!==0, phase=x*15+offset*8;
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j],steps=Math.ceil((a[0]-b[0])/.009);
    for(let k=1;k<=steps;k++)rows.push(a.map((v,i)=>v+(b[i]-v)*k/steps));
   }
   const pos=[],faces=[],n=72;
   rows.forEach(([h,w,r],j)=>{
    for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,u=Math.cos(a),wave=Math.sin(u*7)*.002*Math.min(1,Math.abs(h)*2);
     // Soft vertical folds under gravity and short diagonal creases at tension points.
     const t=(rows[0][0]-h)/(rows[0][0]-rows[rows.length-1][0]);
     const fade=label==='Gola'?0:Math.min(1,t*5);
     const band=(v,width)=>Math.exp(-Math.pow(v/width,2));
     const axis=phase+4*a+1.3*Math.sin(5*t+a);
     const drape=(long?.009:sleeve?.0025:.0045)*(.35+.65*t)*(Math.sin(axis)+.45*Math.sin(7*a+phase-4*t));
     const crease=t-(sleeve?.56:long?.29:.32)+.065*u*Math.sin(phase)+.07*Math.cos(phase)+.025*Math.sin(a+phase);
     const pinch=(sleeve?.003:.0045)*(band(crease,.026)-.76*band(crease-.045,.029)+.55*band(crease+.075,.034));
     const hem=.002*band(t-.88+.052*u,.085)*Math.sin(61*t+3*a+phase);
     const relief=fade*(drape+pinch+hem)*(long||sleeve?1:Math.min(1,Math.abs(u)*5));
     pos.push(offset+(w+relief)*u,h+wave+fade*t*t*.002*Math.sin(5*a+phase),(r+relief)*Math.sin(a)+wave);
     if(j){const p=(j-1)*n+i,q=(j-1)*n+(i+1)%n;faces.push(p,q,p+n,q,q+n,p+n);}
    }
   });
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(faces);geo.computeVertexNormals();
   place(mesh(geo,m,label));
  }
  if(long){
   fabric([[-.117,.15,.035],[-.2,.154,.044],[-.35,.12,.035],[-.64,.18,.055],[-.89,.21,.068]],0,name);
   for(const k of [-1,1])place(wire([[k*.12,-.13,-.024],[k*.114,-.013,0],[k*.12,-.13,.024]],m,'Alca',.005));
  }else{
   fabric([[.038,.07,.039],[.001,.153,.045],[-.031,.195,.049],[-.075,.20,.05],[-.15,.195,.048],[-.46,.181,.044],[-.68,.2,.054]],0,name);
   fabric([[.058,.066,.04],[.038,.074,.043],[.016,.081,.047]],0,'Gola');
   place(wire([[0,.032,.045],[0,-.17,.05],[0,-.46,.044],[0,-.68,.055]],m,'Costura',.002));
   for(const k of [-1,1]){
    fabric([[-.022,.009,.018],[-.05,.033,.04],[-.085,.046,.044],[-.18,.048,.047],[-.666,.035,.035],[-.706,.037,.036]],k*.181,'Manga');
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([0,.055,.045,k*.071,.063,.016,k*.09,-.037,.054],3));
    geo.setIndex([0,1,2]);const flap=geo.toNonIndexed();flap.computeVertexNormals();
    place(mesh(flap,m,'Ponta da gola'));
   }
  }
 }
 clothes(L+leftW*.15,blue,false,'Camisa azul');clothes(L+leftW*.45,gray,false,'Camisa cinza');clothes(L+leftW*.77,yellow,true,'Vestido amarelo');
 // Four separately designed folded stacks, ordered bottom to top like shelfY.
 function softFold(w,d,h,x,y,z,m,name,style){
  // Closed, softly bevelled textile volume. Horizontal cross-sections vary independently.
  const N=96,exp=style.exp*2.7,rings=[[0,.94,.92],[.025,.963,.958],[.13,.99,.99],[.30,1,1],[.69,1,1],[.88,.992,.993],[.98,.978,.975],[1,.956,.95]],pos=[],idx=[];
  // Inset rings give the exposed top enough vertices for shallow edge wrinkles.
  if(style.top)for(let j=1;j<19;j++)rings.push([1,.956*(1-j/19),.95*(1-j/19)]);
  for(const [v,sx,sz] of rings)for(let k=0;k<N;k++){
   const a=2*Math.PI*k/N,c=Math.cos(a),s=Math.sin(a),norm=Math.pow(Math.abs(c)**exp+Math.abs(s)**exp,1/exp),u=c/norm,q=s/norm;
   const wave=(style.wave||0)*(Math.cos(u*7+q*2)*.35+Math.sin(q*5-u*3)*.35);
   const U=u*sx,V=q*sz,phase=y*67,side=Math.sin(Math.PI*v);
   const ripple=Math.sin(10*U+5*V+phase)+.48*Math.sin(17*V-4*U+phase);
   const edge=Math.exp(-((Math.abs(U)-.75)**2)/.048);
   const furrow=Math.sin(12*V+7*U+phase+Math.sin(5*U));
   const lift=style.top?v**3*(.0025*edge*furrow+.0016*ripple*Math.abs(U)):0;
   const bulge=side*(.0016*ripple+.0012*Math.sin(13*U+phase+v*3));
   pos.push(U*w*.5+bulge*u,h*v+wave*side+lift,V*d*.5+style.skew*U+bulge*q);
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N,c=(j+1)*N+k,e=(j+1)*N+(k+1)%N;idx.push(a,c,b,b,c,e);}
  const lo=pos.length/3;pos.push(0,0,0);const hi=pos.length/3;pos.push(0,h,0);for(let k=0;k<N;k++){const n=(k+1)%N;idx.push(lo,k,n,hi,(rings.length-1)*N+n,(rings.length-1)*N+k);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(geo,m,name,x,y,z);
 }
 function edgeFold(x,y,z,w,m,name,r=.0019){
  const pts=[[-.44,0],[-.28,.002],[0,-.001],[.28,.001],[.44,0]].map(([u,v])=>[x+u*w,y+v,z]);return wire(pts,m,name,r);
 }
 function collar(x,y,z,w,d,m,name){

  // Each row pairs the raised crease with its free edge, relative to shirt width.
  const sections=[
   [.215,.058,-.396, .217,.008,-.402],
   [.245,.056,-.387, .268,.006,-.380],
   [.258,.054,-.358, .288,.005,-.338],
   [.255,.052,-.311, .297,.004,-.278],
   [.226,.049,-.275, .275,.004,-.240],
   [.158,.046,-.234, .205,.003,-.182],
   [.085,.043,-.204, .142,.003,-.144],
   [.018,.041,-.187, .086,.003,-.120]
  ];
  for(const side of [-1,1]){
   function ribbon(rows,label){
    const vertices=[],faces=[];
    rows.forEach(([u,h,v,a,b,c],i)=>{
     vertices.push(side*w*u,h*w,d*v,side*w*a,b*w,d*c);
     if(i){
      const k=2*i;
      faces.push(k-2,k,k-1,k-1,k,k+1);
     }
    });
    if(side>0)faces.reverse();
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    mesh(geo,m,name+label+side,x,y,z);
   }
   ribbon(sections,' gola dobrada ');
   ribbon([[.09,.027,-.405,.09,.008,-.384],[.22,.028,-.405,.22,.008,-.384]],' faixa traseira ');
   const edge=sections.map(([u,h,v])=>[x+side*w*u,y+h*w,z+d*v]);
   wire(edge,m,name+' vinco '+side,.0012);
   const inner=sections.map(([u,h,v])=>[u,h,v,u*.73,.002,v]);
   ribbon(inner.reverse(),' interior ');
  }
  wire([[x,y+.001,z-d*.12],[x,y+.001,z+d*.03],[x,y+.001,z+d*.40]],m,name+' costura central',.00055);

 }
 const stacks=[
  {label:'Cinza sobre amarelo e azul',w:.54,d:.268,layers:[[blue,.021,1,4.5,.003],[yellow,.022,.97,4.1,.004],[gray,.059,.98,4.2,.004]],skew:.003},
  {label:'Creme sobre amarelo',w:.53,d:.255,layers:[[yellow,.024,.98,4.1,.004],[yellow,.022,1,4.6,.003],[fold,.064,.98,4.5,.004]],skew:-.002},
  {label:'Camisa azul com gola',w:.56,d:.278,layers:[[gray,.022,.96,4.4,.003],[gray,.023,1,4.4,.004],[fold,.031,.99,4.6,.003],[blue,.061,.99,5.2,.003]],shirt:true,skew:.001},
  {label:'Toalhas claras com dobras',w:.70,d:.286,layers:[[fold,.023,.98,4.8,.002],[fold,.023,1,4.7,.003],[fold,.054,.99,4.6,.004]],towel:true,skew:-.001}
 ];
 shelfY.forEach((shelf,i)=>{
  const q=stacks[i],w=rightW*q.w,x=rx+(i===1?.006:0),z=.018+(i%2)*.007;
  let y=shelf+t/2+.002;
  q.layers.forEach(([m,h,scale,exp,wave],j)=>{
   const isTop=j===q.layers.length-1,ww=w*scale,dd=q.d*(isTop?1:.97),xx=x+(j%2?-.002:.001);
   softFold(ww,dd,h,xx,y,z,m,q.label+' camada '+j,{exp,wave,skew:q.skew,top:isTop});
   if(q.towel&&!isTop){edgeFold(xx,y+h*.53,z+dd*.501,ww,gray,q.label+' linha da dobra '+j,.0017);}
   if(q.shirt&&isTop)collar(xx,y+h,z,ww,dd,m,q.label);
   y+=h+.0004;
  });
 });
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));
 old.children.forEach(o=>o.geometry.dispose());return g;
}
function material(old){
 const n=old.name.toLowerCase();
 EDSArmario03.material(old);
 if(n==='01_corpo'||n==='04_interior'){EDSArmario01.material(old);old.roughness=.76;old.envMapIntensity=.14;}
 else if(n==='03_puxadores'||n==='08_ferragem'){old.map=null;old.roughness=.48;old.metalness=.28;old.envMapIntensity=.22;}
 else{old.roughness=.92;old.metalness=0;old.envMapIntensity=.12;}
 old.needsUpdate=true;return old;
}
global.EDSArmario07={create,material,dimensions};
})(window);
