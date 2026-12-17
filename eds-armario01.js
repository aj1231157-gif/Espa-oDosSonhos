/* Catalogue 01 / item 01. Original geometry and subtle wood finish. */
(function(global) {
"use strict";
let grain;
function woodTexture(){
 if(grain)return grain;
 const c=document.createElement('canvas');c.width=c.height=2560;
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height),a=img.data;
 let seed=4812391;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const strips=Array.from({length:2560},()=>rnd()*2-1),phase=Array.from({length:2560},()=>rnd()*6.28);
 for(let y=0;y<2560;y++){const bend=Math.sin(y*.0045)*1.8+Math.sin(y*.013)*.52;
  for(let x=0;x<2560;x++){let q=(Math.floor(x+bend)+2560)%2560,coarse=Math.sin(q*.021+Math.sin(y*.003)*.5)*2.3;
   let v=Math.max(225,Math.min(255,245+coarse+strips[q]*2.4+Math.sin(y*.008+phase[q])*1.5+(rnd()-.5)*2.4));const i=(y*2560+x)*4;a[i]=v;a[i+1]=v;a[i+2]=v;a[i+3]=255;}
 }
 ctx.putImageData(img,0,0);grain=new THREE.CanvasTexture(c);grain.colorSpace=THREE.SRGBColorSpace;grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.anisotropy=8;return grain;
}
const color={ '01_corpo':0x533728,'02_frentes':0x402b22,'03_puxadores':0x555350,'04_interior':0x3b2a22,'05_espelho':0x818b8b };
function create(source){
 const old=source(),oldM=[...new Set(old.children.map(o=>o.material))],byName=new Map(oldM.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 const get=n=>{const m=byName.get(n);if(!m)throw Error('Wardrobe01 missing '+n);m.color.setHex(color[n]);return m;};
 const body=get('01_corpo'),front=get('02_frentes'),track=get('03_puxadores'),inside=get('04_interior'),mirror=get('05_espelho');
 const W=2.08,H=2.30,D=.72,t=.024,frontZ=D/2;
 function box(w,h,d,x,y,z,m,name,bevel=.0012){
  const sh=new THREE.Shape(),r=Math.min(bevel,w*.2,h*.2),u=w/2-r,v=h/2-r;
  sh.moveTo(-u,-h/2);sh.lineTo(u,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-v);sh.lineTo(w/2,v);sh.quadraticCurveTo(w/2,h/2,u,h/2);sh.lineTo(-u,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,v);sh.lineTo(-w/2,-v);sh.quadraticCurveTo(-w/2,-h/2,-u,-h/2);
  const e=Math.min(r*.65,d*.12),geo=new THREE.ExtrudeGeometry(sh,{depth:d-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:3,steps:1});geo.translate(0,0,-d/2+e);
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;
 }
 // Flat, closed furniture shell and uninterrupted back.
 box(W,H*.014,D,0,H-H*.007,0,body,'Tampo continuo');
 box(W,H*.026,D,0,H*.013,0,body,'Rodape fechado');
 for(const sign of [-1,1])box(t,H-.091,D,sign*(W-t)/2,(H-.091)/2+.059,0,body,'Lateral inteira');
 box(W-2*t,H-.091,.016,0,(H-.091)/2+.059,-D/2+.008,body,'Fundo inteiro');
 box(W-2*t,.025,D-.08,0,.077,-.017,inside,'Piso interno');
 box(W-2*t,.022,D-.08,0,H-.064,-.017,inside,'Teto interno');
 // Narrow, recessed double sliding track; three doors cover the whole opening.
 const left=-W/2+t+.010,right=W/2-t-.010,span=right-left,pw=span/3,doorH=H-.126,cy=.071+doorH/2;
 for(const y of [.063,H-.040]){
  box(span,.015,.018,0,y,frontZ-.014,track,'Trilho fino frontal',.0006);
  box(span,.011,.025,0,y,frontZ-.043,inside,'Canal de correr',.0005);
 }
 for(let i=0;i<3;i++){
  const x=left+(i+.5)*pw,mid=i===1,z=frontZ-(mid?.022:.014);
  box(pw-.004,doorH,.022,x,cy,z,mid?mirror:front,mid?'Painel central cinza':'Porta amadeirada',.0009);
  for(const side of [-1,1])box(.005,doorH,.005,x+side*(pw-.007)/2,cy,z+.012,track,'Perfil vertical discreto',.0004);
 }
 // Preserve existing palette slots and saved room compatibility.
 const rank=new Map(oldM.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));
 old.children.forEach(o=>o.geometry.dispose());return g;
}
function material(old){
 const n=old.name.toLowerCase();old.map=null;old.normalMap=null;old.roughnessMap=null;old.metalness=0;old.transparent=false;old.opacity=1;old.depthWrite=true;
 if(n==='05_espelho'){old.roughness=.27;old.metalness=.38;old.envMapIntensity=.7;}
 else if(n==='03_puxadores'){old.roughness=.36;old.metalness=.48;old.envMapIntensity=.45;}
 else{old.map=woodTexture();old.roughness=.59;old.envMapIntensity=.26;}
 old.needsUpdate=true;old.userData.furnitureHD=true;return old;
}
global.EDSArmario01={create,material};
})(window);
