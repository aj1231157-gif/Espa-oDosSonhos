/* EDS catalogue 01 item 05 - independent reconstruction of visual reference. */
(function(global){
"use strict";
const dimensions=[1.02,2.13,.53];
function create(source){
 const old=source(),mats=[...new Set(old.children.map(x=>x.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 function get(n,c){const m=map.get(n);if(!m)throw Error('Arm05 missing '+n);m.color.setHex(c);return m;}
 const body=get('01_corpo',0xb08042),inside=get('04_interior',0xbc955c),front=get('02_frentes',0x906336),knob=get('03_puxadores',0x34312b),legs=get('08_ferragem',0x96703c);
 const [W,H,D]=dimensions,t=.019,f=.155,z=D/2,top=H-.020,base=f+.024,dh=top-base;
 function panel(w,h,d,x,y,z,m,name,r=.0009){
 r=Math.min(r,w*.12,h*.12,d*.12);const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-d/2+r);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;}
 panel(W,.020,D,0,H-.01,0,body,'Tampo liso');
 panel(W,.024,D,0,f+.012,0,body,'Base');
 for(const sign of [-1,1])panel(t,dh,D,sign*(W-t)/2,(base+top)/2,0,body,'Lateral');
 panel(W-2*t,dh,.015,0,(base+top)/2,-z+.0075,body,'Fundo');
 for(const x of [-1,1])for(const q of [-1,1]){
 const a=new THREE.Vector3(x*(W/2-.052),f,q*(D/2-.048)),b=new THREE.Vector3(x*(W/2-.019),.009,q*(D/2-.020)),delta=a.clone().sub(b);
 const o=new THREE.Mesh(new THREE.CylinderGeometry(.019,.009,delta.length()+.002,12),legs);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());o.position.copy(a.clone().add(b).multiplyScalar(.5));o.name='Pe afunilado';g.add(o);}
 const dw=(W-2*t-.009)/2,rail=.034,doorH=dh-.009,y=(base+top)/2,dz=z-.012;
 for(const sign of [-1,1]){
 const x=sign*(dw/2+.002);
 panel(dw,doorH,.018,x,y,dz-.013,inside,'Fundo da porta');
 for(const q of [-1,1])panel(rail,doorH,.024,x+q*(dw-rail)/2,y,dz,front,'Montante vertical');
 for(let i=0;i<4;i++)panel(dw-2*rail,rail,.024,x,base+.0045+rail/2+i*(doorH-rail)/3,dz,front,'Travessa');
 const ph=(doorH-4*rail)/3;
 for(let i=0;i<3;i++)panel(dw-2*rail-.002,ph-.002,.009,x,base+.0045+rail+ph/2+i*(ph+rail),dz-.005,inside,'Painel rebaixado');
 const kx=sign*.023,ky=y;
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.013,12),knob);stem.rotation.x=Math.PI/2;stem.position.set(kx,ky,z+.003);stem.name='Haste puxador';g.add(stem);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.011,16,10),knob);head.scale.z=.65;head.position.set(kx,ky,z+.013);head.name='Puxador redondo';g.add(head);
 }
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));old.children.forEach(x=>x.geometry.dispose());return g;
}
function material(old){
 EDSArmario01.material(old);const n=old.name.toLowerCase();if(n==='03_puxadores'){old.map=null;old.roughness=.42;old.metalness=.25;}else{old.roughness=.61;old.metalness=0;old.envMapIntensity=.19;}return old;
}
global.EDSArmario05={create,material,dimensions};
})(window);
