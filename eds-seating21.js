/* EDS original seating collection, revision 21. */
(function(global){
"use strict";
const signed=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
function loft(rows,segments=48,power=1){
 const positions=[],uv=[],idx=[];
 for(let i=0;i<rows.length;i++){const [y,rx,rz,cz=0,cx=0]=rows[i];for(let j=0;j<=segments;j++){const a=j/segments*Math.PI*2;positions.push(cx+rx*signed(Math.cos(a),power),y,cz+rz*signed(Math.sin(a),power));uv.push(j/segments,i/(rows.length-1));}}
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<segments;j++){let a=i*(segments+1)+j,b=a+segments+1;idx.push(a,b,a+1,b,b+1,a+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
function rebuild(id,source,size,hd,parts){
 const g=new THREE.Group(),old=hd?source():null,ms=hd?[...new Set(old.children.map(o=>o.material))]:parts.map(p=>new THREE.MeshStandardMaterial({color:p[6],roughness:.72}));
 const get=(r,k=0)=>ms.find(m=>r.test(m.name))||ms[k]||ms[0];
 const seam=new THREE.MeshStandardMaterial({name:"tecido_costura",color:0x4e4e4e,roughness:.85}),rubber=new THREE.MeshStandardMaterial({name:"plastico_borracha",color:0x202124,roughness:.82}),steel=new THREE.MeshStandardMaterial({name:"metal_eixo",color:0x888c92,roughness:.38,metalness:.2});
 const [w,h,d]=size;
 function mesh(geo,m,x,y,z,name){const o=new THREE.Mesh(geo,m);o.name=name;o.position.set(x,y,z);g.add(o);return o;}
 function pad(a,b,c,x,y,z,m,name,p=.38){const rows=[],n=24;for(let i=0;i<=n;i++){let lat=-Math.PI/2+i/n*Math.PI,rr=Math.max(.00001,Math.pow(Math.cos(lat),p));rows.push([b*.5*signed(Math.sin(lat),p),a*.5*rr,c*.5*rr,0]);}return mesh(loft(rows,40,p),m,x,y,z,name);}
 function rod(a,b,r,m,name,r2=r){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p);if(v.length()<.00001)return;const o=mesh(new THREE.CylinderGeometry(r2,r,v.length(),24),m,...p.clone().add(q).multiplyScalar(.5).toArray(),name);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
 function tube(points,r,m,name,closed=false){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,"centripetal");return mesh(new THREE.TubeGeometry(curve,Math.max(24,points.length*4),r,8,closed),m,0,0,0,name);}
 function welt(a,c,x,y,z,m,name,r=.003,p=.42){let pts=[];for(let j=0;j<32;j++){const t=j/32*Math.PI*2;pts.push([x+a*.5*signed(Math.cos(t),p),y,z+c*.5*signed(Math.sin(t),p)]);}return tube(pts,r,m,name,true);}
 function faceWelt(a,b,x,y,z,m,name,r=.003,p=.48){let pts=[];for(let j=0;j<32;j++){const t=j/32*Math.PI*2;pts.push([x+a*.5*signed(Math.cos(t),p),y+b*.5*signed(Math.sin(t),p),z]);}return tube(pts,r,m,name,true);}
  function padSeam(a,b,c,x,y,z,m,name,axis,level,p=.4,rotX=0,rotZ=0){
  const pts=[],k=Math.pow(Math.max(0,1-Math.pow(Math.abs(level),2/p)),p/2),e=.0021,rx=a*.5,ry=b*.5,rz=c*.5;
  const rot=new THREE.Euler(rotX,0,rotZ);
  for(let j=0;j<64;j++){const t=j/64*Math.PI*2,u=signed(Math.cos(t),p),v=signed(Math.sin(t),p);
   const pt=axis==="y"?new THREE.Vector3((rx*k+e)*u,ry*level,(rz*k+e)*v):new THREE.Vector3((rx*k+e)*u,(ry*k+e)*v,rz*level+e);
   pt.applyEuler(rot);pts.push([x+pt.x,y+pt.y,z+pt.z]);}
  return tube(pts,.0019,m,name,true);
 }
 function stitchLine(a,b,m,name){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p),len=v.length(),n=Math.max(2,Math.floor(len/.018));for(let k=0;k<n;k++){const x=p.clone().addScaledVector(v,(k+.12)/n),y=p.clone().addScaledVector(v,(k+.64)/n);rod(x.toArray(),y.toArray(),.0012,m,name);}}
 const i=Number(id.split("_").pop());
 if(hd&&id.startsWith("hd_chair")){
  const cover=get(/estofado/),trim=get(/acabamento/,1),base=get(/03_base/),metal=get(/02_metal/,ms.indexOf(base)),gamer=i<=3;
  // A separate contoured back shell, contoured lumbar support and seat.
  const seatY=h*.367, seatW=w*.73,seatD=d*.72,seatZ=d*.12;
  pad(seatW,h*.095,seatD,0,seatY,seatZ,cover,"Assento anatomico",.43);
  welt(seatW*.94,seatD*.94,0,seatY+h*.020,seatZ,trim,"Costura do assento",.0035,.48);
  pad(seatW*.83,.065,seatD*.8,0,seatY-.058,seatZ,base,"Carcaca inferior");
  rod([0,.13,0],[0,seatY-.060,0],.033,metal,"Pistao cromado");
  rod([0,.13,0],[0,.28,0],.049,base,"Capa telescopica");
  pad(.16,.085,.16,0,.14,0,base,"Cubo da base");
  // Five articulated arms and ten individually modelled wheel tires.
  for(let k=0;k<5;k++){const t=k*Math.PI*2/5+.12,dx=Math.cos(t),dz=Math.sin(t),R=Math.min(w,d)*.43,x=dx*R,z=dz*R;
   tube([[dx*.045,.145,dz*.045],[dx*R*.45,.124,dz*R*.45],[dx*R*.85,.077,dz*R*.85],[x,.075,z]],.021,base,"Raio curvo");
   rod([x,.045,z],[x,.10,z],.015,steel,"Eixo giratorio");
   pad(.052,.05,.057,x,.060,z,base,"Garfo rodizio");
   const tx=-dz,tz=dx;
   for(const side of [-1,1]){const cx=x+tx*.022*side,cz=z+tz*.022*side;rod([cx-tx*.009,.034,cz-tz*.009],[cx+tx*.009,.034,cz+tz*.009],.033,rubber,"Pneu rodizio");
    rod([cx-tx*.010,.034,cz-tz*.010],[cx+tx*.010,.034,cz+tz*.010],.019,gamer?trim:steel,"Cubo rodizio");}
  }
  const backZ=-d*.25,backBottom=h*.40,backTop=h*(i===5?.96:1.0),height=backTop-backBottom;
  const backProfile=gamer?[[0,.61,.62],[.08,.70,.92],[.24,.68,1],[.42,.67,.95],[.65,.96,.83],[.78,1,.76],[.91,.73,.66],[.98,.52,.43],[1,.001,.001]]:i===5?[[0,.64,.5],[.08,.97,.9],[.24,1,1],[.72,1,.93],[.93,.93,.8],[.99,.65,.46],[1,.001,.001]]:[[0,.63,.55],[.09,.90,.85],[.28,.88,1],[.57,.98,.85],[.78,1,.70],[.92,.83,.55],[1,.001,.001]];
  const rows=backProfile.map(([t,width,depth])=>[backBottom+t*height,w*.38*width,d*.088*depth,backZ-t*d*.10]);
  rows.unshift([backBottom-.008,.0001,.0001,backZ]);mesh(loft(rows,64,.64),cover,0,0,0,"Encosto curvado");
  if(gamer){
   for(const side of [-1,1]){
    let pts=[];for(const [t,width,dep] of backProfile.slice(1,-1)){pts.push([side*w*.35*width,backBottom+t*height,backZ-t*d*.10+d*.046]);}
    tube(pts,.025,trim,"Aba lateral acolchoada");tube(pts.map(p=>[p[0]*.90,p[1],p[2]+.021]),.0035,trim,"Vivo lateral");
    pad(w*.155,.075,seatD*.83,side*seatW*.43,seatY+.042,seatZ,trim,"Apoio lateral assento",.60);
   }
   if(i!==2){pad(w*.40,h*.12,d*.15,0,h*.57,backZ+d*.095,cover,"Almofada lombar",.48);faceWelt(w*.36,h*.105,0,h*.57,backZ+d*.168,trim,"Borda lombar",.003);}
   pad(w*(i===3?.41:.44),h*.105,d*.13,0,h*.89,backZ-d*.045,trim,"Apoio cabeca",.55);
   if(i===1||i===2)for(const side of [-1,1])tube([[side*w*.10,h*.78,backZ-d*.012],[side*w*.18,h*.71,backZ+d*.035],[side*w*.25,h*.67,backZ+d*.057]],.008,trim,"Inserto diagonal");
   if(i===3)for(const side of [-1,1])stitchLine([side*w*.15,h*.65,backZ+d*.056],[side*w*.15,h*.80,backZ+d*.018],trim,"Ponto decorativo");
  }else if(i===5){
   // Distinct executive profile with padded horizontal sections.
   for(let k=0;k<4;k++){const y=backBottom+height*(k+.55)/4;pad(w*.66,height*.22,d*.095,0,y,backZ-(y-backBottom)*.10+d*.052,cover,"Gomo executivo "+k,.42);tube([[-w*.285,y-height*.10,backZ+d*.084],[0,y-height*.115,backZ+d*.095],[w*.285,y-height*.10,backZ+d*.084]],.003,trim,"Costura horizontal");}
  }else if(i===6){
   const frameRows=rows.slice(1,-1);for(const side of [-1,1])tube(frameRows.map(p=>[side*p[1],p[0],p[3]+.008]),.016,base,"Aro ergonomico");
   for(let k=0;k<9;k++){const t=(k+1)/11,y=backBottom+t*height;rod([-w*.25,y,backZ-t*d*.10+d*.059],[w*.25,y,backZ-t*d*.10+d*.059],.0024,trim,"Trama horizontal");}
   pad(w*.53,h*.085,d*.13,0,h*.56,backZ+d*.085,trim,"Suporte lombar");
  }else{
   pad(w*.49,h*.125,d*.12,0,h*.55,backZ+d*.075,trim,"Suporte lombar regulavel");
   pad(w*.44,h*.10,d*.16,0,h*.91,backZ-d*.01,trim,"Apoio de cabeca");
   tube([[-w*.27,h*.48,backZ],[0,h*.44,backZ-.055],[w*.27,h*.48,backZ]],.018,base,"Arco lombar");
  }
  for(const side of [-1,1]){const x=side*w*.414,y=h*(i===5?.575:.55);
   if(i===5){tube([[x,seatY-.025,-d*.14],[x,y-.025,-d*.20],[x,y+.02,0],[x,y-.02,d*.22],[x,seatY,d*.26]],.019,base,"Apoio em arco");}
   else{rod([side*w*.30,seatY-.035,seatZ],[x,seatY+.055,seatZ],.021,base,"Suporte lateral");rod([x,seatY+.04,seatZ],[x,y-.021,seatZ],.024,base,"Coluna apoio");pad(.053,.050,.055,x,y-.065,seatZ,metal,"Ajuste de altura");}
   pad(w*.13,.052,d*.40,x,y,seatZ,base,"Apoio de braco",.37);
   if(gamer)pad(w*.109,.017,d*.36,x,y+.028,seatZ,trim,"Revestimento do apoio",.4);
  }
 }else if(hd&&id.startsWith("hd_beanbag")){
  const cloth=ms[0],rows=[];const n=40;
  // A single continuous sagging fabric shell, not overlapping spheres.
  for(let k=0;k<=n;k++){const t=k/n,y=h*t;
   let r=Math.pow(Math.sin(Math.PI*Math.pow(t,.68)),.68)*(1-.37*t),rx=w*.69*r,rz=d*.75*r,cz=-d*.34*t*t;
   if(k===0||k===n)rx=rz=.0001;
   rows.push([y,rx,rz,cz]);
  }
  const geom=loft(rows,72,.85),a=geom.attributes.position;
  for(let k=0;k<a.count;k++){const y=a.getY(k),t=y/h,x=a.getX(k),z=a.getZ(k),ang=Math.atan2(z+d*.34*t*t,x);const f=1+.024*Math.sin(6*ang+t*8)*Math.sin(Math.PI*t);const sag=Math.max(0,Math.sin(ang))*Math.exp(-Math.pow((t-.54)/.20,2))*.21*d; a.setXYZ(k,x*f,y,z*f-sag);}
  geom.computeVertexNormals();mesh(geom,cloth,0,0,0,"Casca de tecido com caimento");
  for(let side of [-1,1])tube(rows.filter((_,k)=>k%4===0).map(p=>[side*p[1]*.94,p[0],p[3]+p[2]*.20]),.003,cloth,"Costura longitudinal");
  
 }else if(hd&&id.startsWith("hd_sofa")){
  const fabric=get(/tecido/),wood=get(/wood/),pillow=get(/almofada/,ms.length-1);
  const chaise=i===6,depth=chaise?d*.62:d,cz=chaise?-d*.19:0,arm=w*(i===3?.10:i===4?.08:.105),inner=w-2*arm-.024,n=i===2?2:3,seatH=h*.19,seatY=h*.54,seatDepth=depth*.68;
  const legH=h*(i===3?.075:i===4?.14:.13),baseH=h*.27,armY=h*.51,armH=h*(i===4?.46:.55);
  pad(w,baseH,depth,0,legH+baseH/2,cz,fabric,"Base estofada",.31);
  padSeam(w,baseH,depth,0,legH+baseH/2,cz,fabric,"Costura saia","y",.55,.31);
  pad(w*.965,h*.58,depth*.25,0,h*.68,cz-depth*.365,fabric,"Estrutura encosto",.42);
  for(const side of [-1,1]){
   const x=side*(w-arm)/2;pad(arm,armH,depth*.96,x,armY,cz,fabric,"Braco estofado",i===5?.65:.39);
   padSeam(arm,armH,depth*.96,x,armY,cz,fabric,"Vivo braco","z",.88,i===5?.65:.39);
   for(const zz of [-depth*.36,depth*.36]){const z=cz+zz;rod([x,z===0?0:0,z],[x-side*.014,legH+.02,z],i===4?.017:.028,wood,"Pe afunilado",.036);}
  }
  for(let k=0;k<n;k++){const sw=inner/n-.013,x=(k-(n-1)/2)*inner/n;
   pad(sw,seatH,seatDepth,x,seatY,cz+depth*.115,fabric,"Almofada assento "+k,.40);
   padSeam(sw,seatH,seatDepth,x,seatY,cz+depth*.115,fabric,"Costura perimetral assento","y",-.30,.40);
   const back=pad(sw,h*.38,depth*.245,x,h*.77,cz-depth*.28,fabric,"Almofada encosto "+k,.48);back.rotation.x=-.12;
   padSeam(sw,h*.38,depth*.245,x,h*.77,cz-depth*.28,fabric,"Costura do encosto","z",.83,.48,-.12);
  }
  for(const side of [-1,1]){const x=side*w*.28,a=Math.min(.34,w*.18),y=h*.76,z=cz-depth*.085;const q=pad(a,a,a*.40,x,y,z,pillow,"Almofada decorativa",.58);q.rotation.z=side*.19;padSeam(a,a,a*.40,x,y,z,pillow,"Costura almofada","z",.80,.58,0,side*.19);}
  if(chaise){const x=w*.29,a=w*.36,len=d-depth+.07,z=d*.5-len*.5;pad(a,baseH,len,x,legH+baseH/2,z,fabric,"Modulo chaise",.36);pad(a*.95,seatH,len*.96,x,seatY,z,fabric,"Assento chaise",.42);padSeam(a*.95,seatH,len*.96,x,seatY,z,fabric,"Costura chaise","y",-.30,.42);for(const side of [-1,1])rod([x+side*a*.38,0,z+len*.36],[x+side*a*.38,legH+.025,z+len*.36],.028,wood,"Pe chaise",.035);}
 }else{
  // Old variants use their own original material slots and dimensions.
  for(let k=0;k<parts.length;k++){const [a,b,c,x,y,z]=parts[k];const m=ms[k];pad(a,b,c,x,y,z,m,"Peca antiga "+k,id.startsWith("sofa")?.35:.25);}
  if(id.startsWith("sofa")){
   const p=parts[0];padSeam(p[0],p[1],p[2],p[3],p[4],p[5],ms[0],"Costura base","y",.34,.35);
   for(let k=1;k<parts.length;k++){const [a,b,c,x,y,z]=parts[k];if(a>.25&&b>.08&&c>.13)padSeam(a,b,c,x,y,z,ms[k],"Costura estofado","z",.82,.35);}
  }else{
   for(let k=0;k<parts.length;k++){const [a,b,c,x,y,z]=parts[k];if(a>.20&&c>.17&&b<.20)welt(a*.90,c*.90,x,y+b*.12,z,ms[k],"Borda assento",.003,.35);}
  }
 }
 // Retain all old paint slots in their original order. An unused slot is assigned
 // to a small structural fastener rather than keeping old overlapping geometry.
 for(const m of ms){if(!g.children.some(x=>x.material===m))rod([0,h*.31,0],[0,h*.31+.012,0],.008,m,"Fixacao interna");}
 const rank=new Map([...ms,seam,rubber,steel].map((m,k)=>[m,k]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));
 if(old)for(const o of old.children)o.geometry.dispose();
 for(const m of [seam,rubber,steel])if(!g.children.some(o=>o.material===m))m.dispose();
 return g;
}
global.EDSSeating21={rebuild};
})(typeof window==="undefined"?globalThis:window);