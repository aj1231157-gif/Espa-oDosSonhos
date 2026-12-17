/* EDS catalogue 01 item 06 - independently built from observed reference. */
(function(global){
"use strict";
const dimensions=[1.10,2.32,.59],slatCount=8;
function create(source){
 const old=source(),mats=[...new Set(old.children.map(x=>x.material))],map=new Map(mats.map(m=>[m.name.toLowerCase(),m])),g=new THREE.Group();
 function get(n,c){const m=map.get(n);if(!m)throw Error('Arm06 missing '+n);m.color.setHex(c);return m;}
 const body=get('01_corpo',0x464846),inside=get('04_interior',0x343632),handles=get('03_puxadores',0x191b19),wood=get('02_frentes',0xa47a45),hardware=get('08_ferragem',0x535650);
 const [W,H,D]=dimensions,t=.020,z=D/2,plinth=.068,top=H-.021,span=W-2*t-.012,leftW=span*.54,rightW=span-leftW,split=-span/2+leftW,lx=-span/2+leftW/2,rx=split+rightW/2;
 function panel(w,h,d,x,y,z,m,name,r=.00065){
  r=Math.min(r,w*.12,h*.12,d*.12);const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-d/2+r);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;
 }
 panel(W,.021,D,0,H-.0105,0,body,'Tampo');
 for(const side of [-1,1])panel(t,top,D,side*(W-t)/2,top/2,0,body,'Lateral ate o chao');
 panel(W-2*t,top-plinth,.016,0,(top+plinth)/2,-z+.008,body,'Fundo recuado da base');
 panel(W-2*t,.022,D-.035,0,plinth+.011,-.008,inside,'Piso interno');
 panel(W-2*t,plinth-.006,.022,0,(plinth+.006)/2,z-.045,body,'Rodape recuado');
 panel(t,top-plinth-.022,D-.051,split,(top+plinth+.022)/2,-.014,inside,'Divisoria');
 const base=plinth+.024,dh=top-base-.006,drawerH=dh*.125,doorBottom=base+2*drawerH+.004,doorTop=top-.003,frontZ=z-.018;
 panel(leftW-.005,doorTop-doorBottom,.021,lx,(doorBottom+doorTop)/2,frontZ,body,'Porta lisa');
 panel(.012,.180,.010,split-.023,doorBottom+(doorTop-doorBottom)*.48,frontZ+.016,handles,'Puxador vertical');
 for(let i=0;i<2;i++){
 const cy=base+(i+.5)*drawerH;
 panel(leftW-.005,drawerH-.005,.022,lx,cy,frontZ,body,'Gaveta '+(i+1));
 panel(leftW*.43,.010,.009,lx,cy+drawerH/2-.014,frontZ+.013,handles,'Puxador horizontal '+(i+1),.0004);
 }
 panel(rightW-.004,dh,.019,rx,base+dh/2,frontZ-.004,inside,'Fundo porta ripada');
 const margin=.013,pitch=(rightW-2*margin)/slatCount,sw=pitch-.005;
 for(let i=0;i<slatCount;i++)panel(sw,dh-.010,.016,split+margin+(i+.5)*pitch,base+dh/2,frontZ+.008,wood,'Ripa '+(i+1),.0008);
 for(const x of [split+.004,span/2-.004])panel(.007,dh,.009,x,base+dh/2,frontZ+.008,hardware,'Perfil discreto',.00035);
 const rank=new Map(mats.map((m,i)=>[m,i]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));old.children.forEach(x=>x.geometry.dispose());return g;
}
function material(old){
 const n=old.name.toLowerCase();
 if(n==='02_frentes'){EDSArmario01.material(old);old.roughness=.62;old.metalness=0;old.envMapIntensity=.18;}
 else{EDSArmario03.material(old);old.roughness=.67;old.envMapIntensity=.17;if(n==='03_puxadores'||n==='08_ferragem'){old.map=null;old.roughness=.45;old.metalness=.24;}}
 return old;
}
global.EDSArmario06={create,material,dimensions,slatCount};
})(window);
