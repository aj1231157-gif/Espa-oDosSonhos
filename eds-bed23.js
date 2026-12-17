/* EDS bed 02 - independently modelled dark platform and layered bedding. */
(function(global){
"use strict";
function create(source){
 const old=source(),ms=[...new Set(old.children.map(o=>o.material))],g=new THREE.Group();
 const wood=ms.find(m=>m.name==="01_wood"),sheet=ms.find(m=>m.name==="03_lencol"),dark=ms.find(m=>m.name==="04_darkwood"),cloth=ms.find(m=>m.name==="04_roupa_de_cama");
 if(!wood||!sheet||!dark||!cloth)throw Error("Missing bed02 materials");
 wood.color.setHex(0x57403a);dark.color.setHex(0x372923);sheet.color.setHex(0xf4f0e7);cloth.color.setHex(0x506e60);
 const panel=wood.clone();panel.name="05_madeira_painel";panel.color.setHex(0x49352d);
 const cream=sheet.clone();cream.name="06_roupa_de_cama_almofada";cream.color.setHex(0xece0b9);
 const fold=cloth.clone();fold.name="07_roupa_de_cama_dobra";fold.color.setHex(0x547263);
 function add(geo,m,x,y,z,name){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o}
 function box(a,b,c,m,x,y,z,name,r=.008){
 const q=new THREE.Shape();r=Math.min(r,a*.24,b*.24);let u=a/2-r,v=b/2-r;
 q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);
 const e=Math.min(.004,c*.1,r*.4),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:3,curveSegments:6,steps:1});geo.translate(0,0,-c/2+e);return add(geo,m,x,y,z,name);
 }
 // Recessed underside and closed dark platform. Flat outer walls and thin upper cap.
 box(1.50,.035,2.01,dark,0,.018,0,"Base inferior");
 for(const side of [-1,1]){
  box(.052,.218,2.044,dark,side*.747,.133,.018,"Longarina fechada",.005);
  box(.054,.018,2.044,wood,side*.747,.247,.018,"Borda superior lateral",.003);
  box(.045,.10,1.90,dark,side*.68,.153,0,"Apoio interior");
 }
 box(1.445,.218,.065,dark,0,.133,1.018,"Painel frontal",.005);
 box(1.50,.018,.065,wood,0,.247,1.018,"Borda frontal",.003);
 box(1.45,.225,.065,dark,0,.134,-1.014,"Travessa traseira");
 for(let i=0;i<11;i++)box(1.38,.024,.085,dark,0,.232,-.88+i*.17,"Ripa interna",.003);
 // Thin tall continuous headboard with a discreet joint between its two front panels.
 box(1.55,.90,.067,wood,0,.45,-1.017,"Cabeceira estrutural",.006);
 for(const side of [-1,1]){
  const p=box(.744,.649,.046,panel,side*.378,.551,-.964,"Painel frontal da cabeceira",.012);p.rotation.x=-.018;
 }
 // Mattress shape rounded on all long edges, visible at the head and around the blanket.
 const mattress=box(1.925,.182,1.432,sheet,0,.345,.022,"Colchao branco",.030);mattress.rotation.y=Math.PI/2;
 // Thick, continuous green cover. Rounded planform and soft edges.
 // Folded strip, continuous over the top and falling at the sides.
 const cross=[[-.774,.195],[-.774,.275],[-.772,.365],[-.756,.431],[-.728,.475],[-.694,.488],[-.57,.490],[0,.491],[.57,.490],[.694,.488],[.728,.475],[.756,.431],[.772,.365],[.774,.275],[.774,.195]];
 const vs=[],uv=[],idx=[],N=cross.length,steps=20;
 for(let k=0;k<=steps;k++){let t=k/steps;for(let j=0;j<N;j++){let [x,y]=cross[j];let drape=.004*Math.sin(t*Math.PI)*Math.pow(Math.abs(x)/.774,5);vs.push(x,y-drape,-.390+t*.395);uv.push(x/.22,t*2);}}
 for(let k=0;k<steps;k++)for(let j=0;j<N-1;j++){let a=k*N+j,b=a+N;idx.push(a,b,a+1,b,b+1,a+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(vs,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();fold.side=THREE.DoubleSide;add(geo,fold,0,0,0,"Dobra superior com caimento lateral");
 // A continuous draped shell covers the mattress sides and foot.
 const C=[[-.735,.249],[-.747,.284],[-.747,.381],[-.741,.429],[-.723,.463],[-.697,.478],[-.63,.482],[0,.484],[.63,.482],[.697,.478],[.723,.463],[.741,.429],[.747,.381],[.747,.284],[.735,.249]];
 const P=[],U=[],I=[],L=C.length,K=40;
 for(let k=0;k<=K;k++){const t=k/K,z=-.013+t*1.030,round=Math.max(0,(t-.94)/.06),factor=1-.016*round*round;for(let j=0;j<L;j++){const [x,y]=C[j];P.push(x*factor,y-.010*round*round,z);U.push(j/(L-1),t);}}
 for(let k=0;k<K;k++)for(let j=0;j<L-1;j++){const a=k*L+j,b=a+L;I.push(a,b,a+1,b,b+1,a+1);}
 const end=P.length/3;P.push(0,.249,1.017);U.push(.5,1);for(let j=0;j<L-1;j++)I.push(K*L+j,K*L+j+1,end);
 const shell=new THREE.BufferGeometry();shell.setAttribute("position",new THREE.Float32BufferAttribute(P,3));shell.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));shell.setIndex(I);shell.computeVertexNormals();cloth.side=THREE.DoubleSide;add(shell,cloth,0,0,0,"Colcha verde envolvendo o colchao");
 // Pillows have pointed corners, raised middle and slight asymmetry.
 function pillow(x,y,z,w,l,t,m,angle,twist=0){
 const n=40,positions=[],uv=[],indices=[],top=[],bottom=[];
 for(let side=0;side<2;side++){
  const rows=side?bottom:top;
  for(let i=0;i<=n;i++){rows[i]=[];const u=2*i/n-1;
   for(let j=0;j<=n;j++){const v=2*j/n-1,border=i===0||j===0||i===n||j===n;
    if(side&&border){rows[i][j]=top[i][j];continue;}
    const bx=u*Math.sqrt(1-.075*v*v),bz=v*Math.sqrt(1-.075*u*u);
    const fill=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.42);
    const corner=.014*u*u*v*v-.006*Math.pow(Math.abs(u*v),.5)+.004*Math.sin(u*3+v*2);
    rows[i][j]=positions.length/3;positions.push(bx*w/2,corner+(side?-1:1)*t*.5*fill,bz*l/2);uv.push((u+1)/2,(v+1)/2);
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=rows[i][j],b=rows[i+1][j],c=rows[i][j+1],d=rows[i+1][j+1];if(side)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const o=add(geo,m,x,y,z,"Almofada com enchimento e cantos definidos");o.rotation.set(angle,0,twist);return o;
 }
 for(const side of [-1,1]){
  const o=pillow(side*.365,0,0,.675,.455,.178,cloth,.68,side*.018);
  o.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(o,true);
  // Seat the actual rotated mesh on the mattress, with light compression,
  // and rest its rear edge against the headboard upholstery.
  o.position.y+=.430-bounds.min.y;
  o.position.z+=-.945-bounds.min.z;
  o.updateMatrixWorld(true);
 }
 for(let i=0;i<4;i++){
  const o=pillow((i-1.5)*.339,.554,-.501,.313,.286,.142,cream,.66,(i-1.5)*.024);
  o.updateMatrixWorld(true);
  o.position.y+=.430-new THREE.Box3().setFromObject(o,true).min.y;
  o.updateMatrixWorld(true);
 }
 pillow(.015,.552,-.358,.31,.27,.143,cream,.38,-.055);
 // Match original paint slots before introducing the new panel and pillow colours.
 const rank=new Map([...ms,panel,cream,fold].map((m,k)=>[m,k]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));
 for(const m of old.children)m.geometry.dispose();
 return g;
}
global.EDSBed23={create};
})(typeof window==="undefined"?globalThis:window);
