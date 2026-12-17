/* Original architectural door components, designed for EDS. */
(function(global){
"use strict";
function rebuild(id,def){
 const i=id==='door'?0:Number(id.split('_').pop()),g=new THREE.Group(),parts=def.parts,w=def.size[0],h=def.size[1],d=def.size[2];
 if(!parts||!parts.length)throw Error("Door parts absent: "+id);
 const mats=parts.map((p,k)=>new THREE.MeshStandardMaterial({color:p[6],name:k===parts.length-1?"porta_puxador_metal":k<3?"porta_lacado":(i===0||i===2||i===13?"madeira_porta":"porta_lacado"),roughness:k===parts.length-1?.40:.62,metalness:k===parts.length-1?.16:0}));
 function add(geo,mat,x,y,z,name){let m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.name=name;g.add(m);return m}
 function box(a,b,c,rad,m,x,y,z,name){a=Math.max(.001,a);b=Math.max(.001,b);c=Math.max(.001,c);let r=Math.min(rad,a*.25,b*.25),u=a/2-r,v=b/2-r,q=new THREE.Shape();q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);let e=Math.min(.003,c*.1,r*.4),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:4,steps:1});geo.translate(0,0,-c/2+e);return add(geo,m,x,y,z,name);}
 function rod(a,b,r,m,name){let p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p);let o=add(new THREE.CylinderGeometry(r,r,v.length(),18),m,...p.clone().add(q).multiplyScalar(.5).toArray(),name);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
 const glass=[9,11,12,15,16].includes(i),handle=mats.at(-1),main=mats[3],frame=mats[0];let panelFace=.095;
 // Keep the first occurrence of each old material slot in exactly the original order.
 for(let k=0;k<parts.length;k++){const [a,b,c,x,y,z]=parts[k],m=mats[k];
  if(k===parts.length-1){box(.055,.18,.014,.012,m,x,y,.13,'Espelho da fechadura');continue;}
  if(k<3){box(a,b,c,.009,m,x,y,z,'Batente chanfrado '+k);continue;}
  if(!glass&&k===3){panelFace=.095;box(a,b,.19,.009,m,x,y,0,'Folha com borda arredondada');continue;}
  if(!glass){box(a,b,Math.max(.006,Math.min(.025,c)),.004,m,x,y,panelFace+.006,'Detalhe de painel '+k);continue;}
  box(a,b,Math.min(.19,Math.max(.09,c)),.006,m,x,y,z,'Montante ou travessa '+k);
 }
 const seal=new THREE.MeshStandardMaterial({name:"porta_friso",color:i===4||i===14?0xa6a49d:0x34312e,roughness:.87});
 const hinge=new THREE.MeshStandardMaterial({name:"porta_puxador_metal",color:0x676a6c,roughness:.44,metalness:.15});
 const margin=.105,inner=w/2-margin,face=glass?.095:panelFace;
 // Interior stop, casing lip and weather gasket.
 for(const side of [-1,1]){let z=side*(d*.5+.011);
  for(const x of [-inner,inner])box(.024,h-.025,.016,.004,frame,x,(h-.025)/2,z,'Friso de batente');
  box(w-.16,.024,.016,.004,frame,0,h-.09,z,'Friso superior');
  for(const x of [-inner+.021,inner-.021])box(.009,h-.14,.008,.002,seal,x,(h-.14)/2,z*.93,'Junta do batente');
 }
 // Hinges, latch plate and rounded handle components.
 const hx=-inner+.025;for(const y of [h*.17,h*.51,h*.84]){
  rod([hx,y-.065,face+.013],[hx,y+.065,face+.013],.018,hinge,'Pino de dobradica');
  box(.052,.095,.01,.004,hinge,hx+.025,y,face+.003,'Aba de dobradica');
 }
 const p=parts.at(-1),x=p[3],y=p[4];
 for(const side of [-1,1]){
  const z=side*(face+.07);
  box(.058,.19,.015,.010,handle,x,y,side*(face+.022),'Roseta traseira');
  rod([x,y,side*(face+.025)],[x,y,z],.023,handle,'Eixo do puxador');
  if(i===2||i===13||i===16){
   rod([x,y-.20,z],[x,y+.22,z],.019,handle,'Puxador vertical');
   for(const yy of [y-.16,y+.16])rod([x,yy,side*(face+.015)],[x,yy,z],.014,handle,'Fixacao');
  }else{
   let x2=x-Math.sign(x||1)*.115;rod([x,y,z],[x2,y,z],.022,handle,'Alavanca');
   add(new THREE.SphereGeometry(.022,14,10),handle,x2,y,z,'Ponta arredondada');
  }
  box(.016,.027,.006,.003,seal,x,y-.060,side*(face+.033),'Abertura da fechadura');
 }
 if(glass){
  const pane=new THREE.MeshStandardMaterial({name:"vidro_transparente",color:0xb5d6e1,roughness:.24,transparent:true,opacity:.17,depthWrite:false});
  const n=i===16?2:1,ww=(w-.17)/n;
  for(let k=0;k<n;k++){const cx=(k-(n-1)/2)*ww;
   box(ww-.115,h-.25,.018,.004,pane,cx,(h-.25)/2+.085,0,'Vidro instalado');
   for(const yy of [h*.34,h*.64])for(const side of [-1,1])box(ww-.12,.013,.013,.002,frame,cx,yy+.026,side*.10,'Friso da travessa');
  }
 }else{
  // Distinct decorative treatments by style, with thin physical insets.
  for(const side of [-1,1]){
   const z=side*(face+.030);
   if(i===0||i===4||i===13||i===14){
    const inset=i===0?2:i===4?1:i===13?2:1;
    for(let k=0;k<inset;k++){const cy=(k+.5)*(h-.32)/inset+.10,b=(h-.32)/inset-.07,a=w-.34;
     for(const xx of [-a/2,a/2])box(.012,b,.007,.002,seal,xx,cy,z,'Contorno vertical');
     for(const yy of [cy-b/2,cy+b/2])box(a,.012,.007,.002,seal,0,yy,z,'Contorno horizontal');
    }
   }else if([5,6,7,8,10].includes(i)){
    for(let yy=.36;yy<h-.20;yy+=.40){box(w-.29,.009,.006,.002,seal,0,yy,z,'Junta de painel');}
    if(i===10)box(.014,h-.13,.007,.002,seal,0,(h-.13)/2,z,'Encontro central');
   }else if(i===2){box(.012,h-.17,.007,.002,seal,-w*.22-.082,h*.5,z,'Friso da faixa');}
  }
 }
 return g;
}
function enhanceHD(o){
 o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),w=b.max.x-b.min.x,h=b.max.y-b.min.y;
 const frame=o.children.find(m=>/batente/.test(m.material.name))?.material,metal=o.children.find(m=>/ferragem/.test(m.material.name))?.material;
 if(!frame||!metal)throw Error("Door materials missing");
 const panel=o.children.filter(m=>/folha|painel/.test(m.material.name));const p=new THREE.Box3();for(const m of panel)p.union(new THREE.Box3().setFromObject(m));
 function add(geo,mat,x,y,z,name){let m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.name=name;o.add(m);return m;}
 for(const side of [-1,1]){const z=side>0?b.max.z+.004:b.min.z-.004;
  for(const x of [b.min.x+.026,b.max.x-.026])add(new THREE.BoxGeometry(.017,h-.028,.008),frame,x,h*.5,z,"Friso de acabamento");
  add(new THREE.BoxGeometry(w-.055,.017,.008),frame,0,h-.027,z,"Friso superior");
 }
 for(const y of [h*.18,h*.53,h*.83]){
  const x=p.min.x+.018,z=p.max.z+.010;
  add(new THREE.CylinderGeometry(.012,.012,.074,20),metal,x,y,z,"Pino da dobradica");
  add(new THREE.BoxGeometry(.028,.057,.008),metal,x+.019,y,p.max.z+.004,"Aba da dobradica");
 }
 return o;
}
global.EDSDoor19={rebuild,enhanceHD};
})(typeof window==="undefined"?globalThis:window);
