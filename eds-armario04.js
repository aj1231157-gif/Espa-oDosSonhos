/* EDS catalogue 01 item 04, original geometry from visual reference. */
(function(global){
"use strict";
const dimensions=[3.08,2.27,.65];
function create(source){
 const old=source(),mats=[...new Set(old.children.map(x=>x.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 function get(n,c){const m=map.get(n);if(!m)throw Error('Arm04 missing '+n);m.color.setHex(c);return m;}
 const body=get('01_corpo',0xb29c77),inside=get('04_interior',0xa18c6b),black=get('06_detalhe',0x242620),metal=get('03_puxadores',0x737873),gray=get('02_frentes',0x50534e);
 const [W,H,D]=dimensions,t=.023,f=.095,z=D/2,top=H-.025,bottom=f+.025,dh=top-bottom,span=W-2*t,bay=span/3;
 function panel(w,h,d,x,y,z,m,name,r=.0007){
  r=Math.min(r,w*.12,h*.12,d*.12);const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-d/2+r);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;
 }
 // Carcass, full back and four narrow raised feet.
 panel(W,.025,D,0,H-.0125,0,body,'Tampo');
 panel(W,.025,D,0,f+.0125,0,body,'Base');
 for(const side of [-1,1]){panel(t,H-f-.05,D,side*(W-t)/2,(top+bottom)/2,0,body,'Lateral');for(const q of [-1,1])panel(.024,f,.028,side*(W/2-.073),f/2,q*(D/2-.050),metal,'Pe fino');}
 panel(W-2*t,H-f-.05,.016,0,(top+bottom)/2,-z+.008,inside,'Fundo inteirico');
 for(const side of [-1,1])panel(.018,dh,D-.034,side*bay/2,(bottom+top)/2,-.012,body,'Divisoria do nicho');
 // Symmetric outer door faces, narrow metal channels across each transition.
 const strips=[[.185,black],[.025,metal],[.255,gray],[.009,metal],[.258,gray],[.026,metal],[.045,gray],[.197,black]];
 for(const side of [-1,1]){
  const x=side*bay,w=bay-.020,frontZ=z-.014;
  panel(w,dh-.008,.020,x,(bottom+top)/2,frontZ-.010,gray,'Porta lateral estrutural');
  let y=top-.005;for(let i=0;i<strips.length;i++){const [ratio,mat]=strips[i],h=ratio*(dh-.010);panel(w-.011,h,.007,x,y-h/2,frontZ+.004,mat,'Faixa lateral '+side+' '+i,.00035);y-=h;}
  for(const off of [-1,1])panel(.008,dh-.008,.012,x+off*(w-.008)/2,(bottom+top)/2,frontZ+.003,metal,'Perfil lateral');
  for(const yy of [top-.005,bottom+.005])panel(w,.007,.012,x,yy,frontZ+.003,metal,'Perfil horizontal');
 }
 // Central upper double-door cupboard (two vertical discreet handles).
 const cw=bay-.036,upperH=.325*dh,upperBottom=top-upperH;
 for(const side of [-1,1]){panel(cw/2-.003,upperH-.008,.022,side*cw/4,upperBottom+upperH/2,z-.019,body,'Porta central superior');panel(.008,.095,.011,side*.032,upperBottom+.085,z-.003,metal,'Puxador vertical');}
 panel(cw,.023,D-.055,0,upperBottom-.011,-.012,body,'Prateleira sob portas');
 // Open central niche, divided small cubbies and two rows of two drawers.
 const drawerH=.184*dh,drawerTop=bottom+drawerH,cubbyH=.075*dh,cubbyTop=drawerTop+cubbyH;
 panel(cw,.025,D-.04,0,cubbyTop,-.005,body,'Prateleira grande');
 panel(cw,.022,D-.04,0,drawerTop,-.005,body,'Base dos nichos pequenos');
 panel(.017,cubbyH-.023,D-.052,0,drawerTop+cubbyH/2,-.012,inside,'Divisor dos nichos pequenos');
 for(let row=0;row<2;row++){const h=drawerH/2;for(const side of [-1,1]){const x=side*cw/4,y=bottom+(row+.5)*h;panel(cw/2-.004,h-.005,.021,x,y,z-.020,body,'Gaveta '+row+' '+side);panel(.106,.006,.012,x,y+.02,z-.003,metal,'Puxador de gaveta',.00045);}}
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));old.children.forEach(x=>x.geometry.dispose());return g;
}
function material(old){
 const n=old.name.toLowerCase();
 if(n==='01_corpo'||n==='04_interior'){EDSArmario01.material(old);old.roughness=.68;old.envMapIntensity=.19;}
 else{EDSArmario03.material(old);if(n==='06_detalhe'){old.roughness=.56;old.envMapIntensity=.13;}if(n==='03_puxadores'){old.roughness=.45;old.metalness=.3;}}
 return old;
}
global.EDSArmario04={create,material,dimensions};
})(window);
