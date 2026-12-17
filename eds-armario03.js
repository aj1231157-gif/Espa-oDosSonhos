/* EDS catalogue 01, item 03 - independently modelled from visible reference. */
(function(global){
"use strict";
const dimensions=[1.46,2.30,.76];
const patterns=[
 [[.095,1],[.094,0],[.211,1],[.045,0],[.209,1],[.130,0],[.100,1],[.116,0]],
 [[.090,0],[.090,1],[.105,0],[.255,1],[.043,0],[.205,1],[.100,0],[.112,1]]
];
let grain;
function texture(){
 if(grain)return grain;
 const c=document.createElement('canvas');c.width=c.height=2560;
 const ctx=c.getContext('2d'),im=ctx.createImageData(2560,2560),a=im.data;
 let seed=719531;
 for(let i=0;i<a.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=249+(seed>>>29)%6;a[i]=a[i+1]=a[i+2]=v;a[i+3]=255;}
 ctx.putImageData(im,0,0);grain=new THREE.CanvasTexture(c);grain.colorSpace=THREE.SRGBColorSpace;grain.anisotropy=8;return grain;
}
function create(source){
 const old=source(),mats=[...new Set(old.children.map(x=>x.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 function get(n,c){const m=map.get(n);if(!m)throw Error('Missing '+n);m.color.setHex(c);return m;}
 const body=get('01_corpo',0x555853),dark=get('04_interior',0x424644),trim=get('03_puxadores',0x363b38),light=get('02_frentes',0x777b77);
 const [W,H,D]=dimensions,t=.020,z=D/2;
 function panel(w,h,d,x,y,z,m,name){const r=Math.min(.00065,w*.12,h*.12,d*.12),s=new THREE.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-d/2+r);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;}
 panel(W,.022,D,0,H-.011,0,body,'Tampo liso');
 panel(W,.038,D,0,.019,0,body,'Rodape');
 for(const sign of [-1,1])panel(t,H-.060,D,sign*(W-t)/2,(H+.016)/2,0,body,'Lateral lisa');
 panel(W-2*t,H-.060,.016,0,(H+.016)/2,-D/2+.008,body,'Fundo liso');
 const span=W-2*t-.008,pw=span/2,doorBottom=.044,doorTop=H-.026,dh=doorTop-doorBottom;
 for(let i=0;i<2;i++){
  const x=(i-.5)*pw,frontZ=z-(i===0?.013:.017);
  panel(pw-.004,dh,.022,x,(doorBottom+doorTop)/2,frontZ-.012,dark,'Porta estrutural '+i);
  let top=doorTop;
  patterns[i].forEach(([ratio,isLight],j)=>{const h=ratio*dh;panel(pw-.006,h,.006,x,top-h/2,frontZ+.001,isLight?light:dark,'Faixa '+i+'-'+j);top-=h;});
 }
 panel(.005,dh,.009,0,(doorBottom+doorTop)/2,z-.005,trim,'Divisao vertical');
 for(const y of [.040,H-.023])panel(span,.005,.009,0,y,z-.007,trim,'Trilho fino');
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));old.children.forEach(x=>x.geometry.dispose());return g;
}
function material(old){const n=old.name.toLowerCase();old.map=n==='03_puxadores'?null:texture();old.normalMap=null;old.roughnessMap=null;old.roughness=n==='03_puxadores'?.46:.68;old.metalness=n==='03_puxadores'?.12:0;old.envMapIntensity=.18;old.transparent=false;old.opacity=1;old.depthWrite=true;old.userData.furnitureHD=true;old.needsUpdate=true;return old;}
global.EDSArmario03={create,material,dimensions,patterns};
})(window);
