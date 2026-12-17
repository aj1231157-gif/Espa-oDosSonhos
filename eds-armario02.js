/* Catalogue 01 / item 02 - independently constructed from visual inspection. */
(function(global){
"use strict";
const dimensions=[1.462,2.38,.67];
function create(source){
 const old=source(),mats=[...new Set(old.children.map(x=>x.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 const get=(n,c)=>{const m=map.get(n);if(!m)throw Error('Arm02 missing '+n);m.color.setHex(c);return m;};
 const body=get('01_corpo',0xb19a74),inside=get('04_interior',0xad9670),front=get('02_frentes',0xb19a74),detail=get('06_detalhe',0x24211b),track=get('03_puxadores',0x5d605a),hardware=get('08_ferragem',0x90938c);

 const [W,H,D]=dimensions,t=.023,z=D/2;
 function box(w,h,d,x,y,z,m,name,r=.001){
  const sh=new THREE.Shape(),a=w/2,b=h/2;r=Math.min(r,a*.3,b*.3);sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,-b+r);sh.lineTo(a,b-r);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,b-r);sh.lineTo(-a,-b+r);sh.quadraticCurveTo(-a,-b,-a+r,-b);const e=Math.min(d*.12,r*.5),geo=new THREE.ExtrudeGeometry(sh,{depth:d-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelSegments:2,curveSegments:4,steps:1});geo.translate(0,0,-d/2+e);const o=new THREE.Mesh(geo,m);o.name=name;o.position.set(x,y,z);g.add(o);return o;
 }
 box(W,.030,D,0,H-.015,0,body,'Tampo inteiro');
 box(W,.055,D,0,.0275,0,body,'Base fechada');
 for(const sign of [-1,1])box(t,H-.085,D,sign*(W-t)/2,(H+.025)/2,0,body,'Lateral lisa');
 box(W-2*t,H-.085,.016,0,(H+.025)/2,-D/2+.008,body,'Painel traseiro');
 const center=0,iw=W/2-t,ix=(-W/2+t)/2,rw=iw,rx=-ix;
 box(t,H-.085,D-.035,center,(H+.025)/2,-.012,inside,'Divisoria central');
 // Reference: two shelves at the top, one lower shelf and bottom panel.
 const shelfW=iw-t/2,shelfD=D-.037;
 for(const [y,label] of [[2.045,'Prateleira superior 1'],[1.745,'Prateleira superior 2'],[.648,'Prateleira inferior'],[.071,'Piso do compartimento']])box(shelfW,.026,shelfD,ix,y,-.003,inside,label,.0007);
 // Exposed hanging compartment: no tinted front or unnecessary intermediate shelf.
 const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,shelfW-.016,32,1),hardware);rod.rotation.z=Math.PI/2;rod.position.set(ix,1.698,z-.068);rod.name='Cabideiro metalico';g.add(rod);
 for(const sign of [-1,1])box(.016,.035,.035,ix+sign*(shelfW-.015)/2,1.698,z-.068,hardware,'Apoio do cabideiro',.0008);
 box(.005,H-.102,.009,center,H/2+.012,z-.005,track,'Perfil central',.0003);
 const lower=.50,upper=.46,dh=H-.085-lower-upper;
 box(rw-.008,lower,.025,rx,.055+lower/2,z-.014,front,'Painel inferior');
 box(rw-.008,dh-.006,.025,rx,.055+lower+dh/2,z-.014,detail,'Painel escuro central');
 box(rw-.008,upper,.025,rx,H-.030-upper/2,z-.014,front,'Painel superior');
 for(const y of [.058,H-.032])box(W-2*t,.008,.016,0,y,z-.007,track,'Trilho discreto',.0005);
 
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));old.children.forEach(x=>x.geometry.dispose());return g;
}
function material(old){
 const n=old.name.toLowerCase();
 if(n==='05_vidro_fume'){old.transparent=true;old.opacity=.26;old.depthWrite=false;old.roughness=.26;old.metalness=0;old.envMapIntensity=.65;return old;}
 EDSArmario01.material(old);
 if(n==='01_corpo'||n==='02_frentes'||n==='04_interior'){old.roughness=.67;old.envMapIntensity=.18;}
 if(n==='06_detalhe'){old.map=null;old.roughness=.49;old.envMapIntensity=.24;}
 if(n==='08_ferragem'){old.map=null;old.roughness=.43;old.metalness=.35;}
 return old;
}
global.EDSArmario02={create,material,dimensions};
})(window);
