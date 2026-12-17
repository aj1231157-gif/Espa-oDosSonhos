/* EDS bespoke furniture revision 20: desks and shelving. */
(function(global){
"use strict";
function rebuild(id,source,size,hd){
 const [w,h,d]=size, g=new THREE.Group(), old=source(), mats=[...new Set(old.children.filter(x=>x.isMesh).map(x=>x.material))];
 const get=(pattern,fallback=0)=>mats.find(m=>pattern.test(m.name))||mats[fallback]||mats[0];
 const dark=new THREE.MeshStandardMaterial({name:"metal_ferragem",color:0x55585b,roughness:.48,metalness:.15}),rubber=new THREE.MeshStandardMaterial({name:"plastico_borracha",color:0x28292a,roughness:.91});
 const seam=new THREE.MeshStandardMaterial({name:"plastico_junta",color:0x605b54,roughness:.88});
 function add(geo,m,x,y,z,name){let a=new THREE.Mesh(geo,m);a.position.set(x,y,z);a.name=name;g.add(a);return a}
 function box(a,b,c,x,y,z,m,name="Painel",r=.009){
  if(Math.min(a,b,c)<=.0001)return;
  r=Math.min(r,a*.24,b*.24);const u=a/2-r,v=b/2-r,q=new THREE.Shape();
  q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);
  const e=Math.min(.0025,c*.1,r*.3),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:5,steps:1});geo.translate(0,0,-c/2+e);return add(geo,m,x,y,z,name);
 }
 function rod(a,b,r,m,name="Tubo"){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p);if(v.length()<.0001)return;const o=add(new THREE.CylinderGeometry(r,r,v.length(),16),m,...p.clone().add(q).multiplyScalar(.5).toArray(),name);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
 function rail(points,r,m,name){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,"centripetal");return add(new THREE.TubeGeometry(curve,48,r,12,false),m,0,0,0,name);}
 function foot(x,z,y=.009,m=rubber){box(.055,.018,.055,x,y,z,m,"Sapata niveladora",.006);}
 function screw(x,y,z,axis="y"){let a=add(new THREE.CylinderGeometry(.007,.007,.004,12),dark,x,y,z,"Parafuso");if(axis==="z")a.rotation.x=Math.PI/2;}
 function drawer(x,ww,hh,dd,body,hardware,number=3){
  let z=0,th=.019,bottom=.025,top=hh-.013;
  for(const dx of [-ww/2+th/2,ww/2-th/2])box(th,hh-.034,dd-.015,x+dx,(hh+.018)/2,z,body,"Lateral gaveteiro");
  box(ww-2*th,th,dd-.015,x,bottom+th/2,z,body,"Base gaveteiro");
  box(ww-2*th,th,dd-.015,x,top-th/2,z,body,"Tampa gaveteiro");
  box(ww-2*th,hh-.045,th,x,hh/2,-dd/2+th/2,body,"Fundo gaveteiro");
  const step=(hh-.05)/number;
  for(let k=0;k<number;k++){const y=.026+(k+.5)*step,face=dd/2-.012;
   box(ww-.010,step-.007,.022,x,y,face,body,"Frente gaveta "+k,.006);
   const barY=y+step*.26,hw=Math.min(.115,ww*.43);
   rod([x-hw/2,barY,face+.021],[x+hw/2,barY,face+.021],.007,hardware,"Puxador");
   for(const dx of [-hw/2,hw/2])rod([x+dx,barY,face+.008],[x+dx,barY,face+.022],.005,hardware,"Fixacao puxador");
  }
  for(const dx of [-ww*.34,ww*.34])for(const zz of [-dd*.35,dd*.35])foot(x+dx,zz);
 }
 const desk=id.includes("desk")||id==="table";
 const i=Number(id.split("_").pop());
 if(hd&&desk&&i===6){
  // Keep the previously authored profiled gamer top and telescoping frame.
  for(const child of [...old.children])g.add(child);
  const m=get(/metal_ferragem/),b=get(/borracha/);
  box(w*.35,.025,.13,0,h-.125,-d*.27,m,"Canaleta de cabos",.006);
  for(const x of [-w*.14,w*.14])box(.024,.055,.11,x,h-.10,-d*.27,m,"Suporte canaleta");
  for(const x of [-w*.34,w*.34])for(const z of [-d*.32,d*.32])screw(x,h-.079,z);
 }else if(hd&&desk){
  const wood=get(/wood|madeira|laminado/), metal=get(/metal/),white=get(/white|branco/,mats.length-1);
  const top=i===2?white:wood,t=i===1?.047:.043,under=h-t,L=w*.5-.10,front=d*.5-.055,rear=-front;
  if(i===4){
   const depth=d*.46,returnW=w*.37;
   box(w,t,depth,0,h-t/2,-d/2+depth/2,top,"Tampo principal",.014);
   box(returnW,t,d-depth-.001,-w/2+returnW/2,h-t/2,depth/2,top,"Retorno em L",.014);
   const locations=[[-w/2+.075,-d/2+.07],[w/2-.075,-d/2+.07],[w/2-.075,-d/2+depth-.07],[-w/2+.075,d/2-.075],[-w/2+returnW-.07,d/2-.075]];
   for(const [x,z] of locations){box(.04,under-.012,.04,x,under/2+.006,z,metal,"Pe tubular");foot(x,z);}
   box(w-.15,.055,.035,0,under-.035,-d/2+.075,metal,"Travessa traseira");box(.035,.055,d-.15,-w/2+.075,under-.035,0,metal,"Travessa lateral");
  }else{
   box(w,t,d,0,h-t/2,0,top,"Tampo com cantos suaves",.015);
   // Underside mounting plates are separate from the visible top.
   if(i===1){
    for(const x of [-L,L]){
     rail([[x,under-.012,rear],[x,.105,rear],[x,.048,rear+.06],[x,.038,0],[x,.048,front-.06],[x,.105,front],[x,under-.012,front]],.020,metal,"Estrutura tubular em U");
     for(const z of [rear,front]){box(.09,.016,.09,x,under-.012,z,metal,"Placa de fixacao");screw(x,under-.022,z);box(.048,.016,.09,x,.013,z*.78,rubber,"Protecao de piso");}
    }
    box(w-.24,.040,.035,0,under-.045,rear,metal,"Travessa de rigidez");
   }else if(i===2){
    for(const x of [-L,L]){
     box(.045,under-.019,d-.085,x,under/2+.009,0,white,"Painel lateral arredondado",.013);
     for(const z of [rear,front])foot(x,z);
    }
    box(w-.25,.07,.035,0,under-.035,rear,metal,"Travessa inferior");
    box(w*.73,.055,.045,0,.15,rear,metal,"Reforco inferior");
   }else if(i===3||i===7){
    const ww=w*.25,cx=w/2-ww*.5-.018,dd=d-.065;drawer(cx,ww,under-.012,dd,white,metal,i===3?4:3);
    const x=-L;for(const z of [rear,front]){box(.044,under-.012,.044,x,under/2+.006,z,metal,"Pe metalico");foot(x,z);}
    box(.044,.05,d-.11,x,under-.035,0,metal,"Travessa lateral");box(w-ww-.18,.06,.04,-ww*.5,under-.038,rear,metal,"Travessa traseira");
    if(i===7){box(ww+.035,.025,dd+.018,cx,under-.015,0,metal,"Placa suporte gaveteiro");}
   }else if(i===5){
    for(const x of [-L,L]){
     for(const side of [-1,1]){const z=side*front;rod([x,.025,z],[x,under-.025,side*.075],.024,metal,"Perna inclinada cavalete");foot(x,z);}
     box(.075,.040,d*.68,x,under-.025,0,metal,"Apoio superior");box(.042,.045,d*.72,x,.22,0,metal,"Travessa cavalete");
    }
    box(w-.25,.046,.04,0,under-.035,0,metal,"Travessa longitudinal");
   }
   for(const x of [-L,L])for(const z of [-d*.28,d*.28])screw(x,under-.012,z);
  }
 }else if(hd&&!desk){
  const body=i===6?get(/darkwood/,2):get(/wood|white|darkwood|metal/,0), metal=get(/metal/,0), white=get(/white/,0), board=get(/wood|white/,0), th=Math.min(.030,w*.05),front=d/2-.007,rear=-d/2+.015;
  const plank=(y,x=0,ww=w-2*th,m=board,dep=d-.016)=>box(ww,th,dep,x,y,0,m,"Prateleira com bordas chanfradas",.006);
  const side=(x,hh=h,m=body)=>box(th,hh,d-.004,x,hh/2,0,m,"Lateral estrutural",.006);
  if(i===1||i===5){
   for(const x of [-w/2+th/2,w/2-th/2])side(x,h,body);
   const cols=i===1?3:3,levels=i===1?4:2;
   for(let k=1;k<cols;k++)box(th,h-2*th,d-.028,-w/2+k*w/cols,h/2,-.004,body,"Divisoria");
   for(let k=0;k<=levels;k++)plank(th/2+(h-th)*k/levels,0,w-2*th,body);
   for(const x of [-w*.37,w*.37])for(const z of [-d*.33,d*.33])box(.045,.012,.045,x,.006,z,rubber,"Sapata");
  }else if(i===2||i===7){
   const m=metal,sh=i===2?metal:board,leg=.032;
   for(const x of [-w/2+leg/2,w/2-leg/2])for(const z of [-d/2+leg/2,d/2-leg/2]){
    box(leg,h-.014,leg,x,h/2+.007,z,m,"Montante tubular",.005);foot(x,z);
   }
   const levels=i===7?5:5;
   for(let k=0;k<levels;k++){let y=.10+(h-.13)*k/(levels-1);y=Math.min(h-th/2,y);plank(y,0,w-2*leg,sh,d-.013);for(const x of [-w/2+leg/2,w/2-leg/2])box(leg,.038,d-2*leg,x,y-.027,0,m,"Travessa lateral");}
   rod([-w/2+leg,.10,rear],[w/2-leg,h-.14,rear],.008,m,"Contraventamento");rod([w/2-leg,.10,rear],[-w/2+leg,h-.14,rear],.008,m,"Contraventamento");
  }else if(i===3){
   const cols=4,cw=w/cols;
   for(let k=0;k<cols;k++){const x=-w/2+(k+.5)*cw,hh=h*(k+1)/cols;
    box(th,hh,d-.013,x-cw/2+th/2,hh/2,0,body,"Lateral em degrau");plank(hh-th/2,x,cw-th,body);
    for(let j=0;j<=k;j++)plank(th/2+j*h/cols,x,cw-th,body);
    box(cw-th,hh-th,.012,x,(hh-th)/2,rear,get(/darkwood/,1),"Painel traseiro");
   }
   side(w/2-th/2,h,body);
  }else if(i===4||i===6){
   for(const x of [-w/2+th/2,w/2-th/2])side(x,h,body);
   plank(th/2,0,w-2*th,body);plank(h-th/2,0,w-2*th,body);
   box(w-2*th,h-2*th,.013,0,h/2,rear,body,"Fundo");
   const levels=i===4?5:3,base=i===6?h*.36:0;
   for(let k=1;k<=levels;k++){const y=base+(h-base-th)*k/(levels+1);plank(y,0,w-2*th,body,d-.04);}
   if(i===6){
    plank(base,0,w-2*th,body);
    for(const x of [-w*.25,w*.25]){box(w/2-th*.6,base-.052,.025,x,base/2,front-.012,white,"Porta inferior",.008);const xx=x-Math.sign(x)*w*.17;rod([xx,base*.46,front+.006],[xx,base*.66,front+.006],.009,metal,"Puxador");}
   }
  }
  // Concealed fastener heads at shelf supports.
  if(i!==2&&i!==7&&i!==3)for(const x of [-w/2+th/2,w/2-th/2])for(const yy of [h*.25,h*.50,h*.75])screw(x,yy,front-.009,"z");
 }else{
  // Legacy pieces stay individually addressable and keep their exact original colours.
  for(const child of old.children){const b=child.geometry.boundingBox|| (child.geometry.computeBoundingBox(),child.geometry.boundingBox),sz=b.getSize(new THREE.Vector3());box(sz.x,sz.y,sz.z,child.position.x,child.position.y,child.position.z,child.material,"Componente legado chanfrado",.007);}
  const m=mats[0],th=Math.min(.035,w*.03);
  if(desk){const leg=mats[1]||m;for(const x of [-w*.39,w*.39]){box(.065,.025,.065,x,.014,d*.35,rubber,"Sapata");box(.065,.025,.065,x,.014,-d*.35,rubber,"Sapata");}box(w*.72,.04,.035,0,h*.85,-d*.36,leg,"Travessa posterior");for(const x of [-w*.32,w*.32])screw(x,h*.91,-d*.22);}
  else {for(const x of [-w*.40,w*.40]){box(.045,.02,.045,x,.01,d*.32,rubber,"Sapata");box(.045,.02,.045,x,.01,-d*.32,rubber,"Sapata");}for(const y of [h*.20,h*.42,h*.65,h*.87])for(const x of [-w*.43,w*.43])screw(x,y,d*.45,"z");}
 }
 // Preserve previous material order even where parts have been redesigned.
 for(const m of mats){if(!g.children.some(x=>x.material===m)){
   const ref=old.children.find(x=>x.material===m);if(ref){g.add(ref);}else throw Error("Missing previous material "+id+" "+m.name);
 }}
 const order=new Map([...mats,dark,rubber,seam].map((m,k)=>[m,k]));g.children.sort((a,b)=>(order.get(a.material)??999)-(order.get(b.material)??999));
 for(const child of old.children)if(child.isMesh)child.geometry.dispose();
 g.updateMatrixWorld(true);return g;
}
function legacy(parts){const o=new THREE.Group();for(const [a,b,c,x,y,z,color] of parts){const mat=new THREE.MeshStandardMaterial({color,roughness:.72});const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),mat);q.position.set(x,y,z);o.add(q);}return o;}
global.EDSJoinery20={rebuild,legacy};
})(typeof window==="undefined"?globalThis:window);