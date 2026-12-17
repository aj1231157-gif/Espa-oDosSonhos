(function(global){
"use strict";
const dimensions=[.96,2.32,.45];
function create(){
 const g=new THREE.Group();
 const finish=(name,color,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness:metalness?.38:.79,metalness});
 const body=finish('01_corpo',0x4d5037),metal=finish('02_bronze',0x765432,.56),inside=finish('03_interior',0x888368);
 function box(name,mat,x,y,z,w,h,d,side=0,drawer=0){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.name=name;m.position.set(x,y,z);
  if(side)m.userData.glassSide=side;
  if(drawer)m.userData.drawer=drawer;
  g.add(m);
 }
 box('Fundo',body,0,1.185,-.217,.96,2.23,.016);
 box('Rodape',body,0,.035,-.015,.95,.07,.41);
 box('Tampo',inside,0,2.31,-.015,.96,.02,.42);
 box('Piso',body,0,.08,-.018,.92,.02,.382);
 for(const k of [-1,1]){
  box('Lateral',body,k*.47,1.185,-.018,.02,2.23,.382);
  const cx=k*.239;
  box('Painel',body,cx,1.185,.181,.474,2.224,.016,k);
  for(const j of [-1,1]){
   box('Montante',body,cx+j*.208,1.185,.192,.058,2.224,.006,k);
   box('Travessa',body,cx,1.185+j*1.084,.192,.358,.056,.006,k);
   box('Suporte',metal,k*.033,.81+j*.092,.204,.012,.012,.018,k);
  }
  box('Puxador',metal,k*.033,.81,.217,.016,.222,.016,k);
 }
 // Bottom drawer first, then the upper drawer. Coordinates are metres.
 for(const n of [1,2]){
  const y=.098+(n-1)*.259;
  box('Prateleira',inside,0,y+.008,-.032,.82,.016,.318,0,n);
  box('Gaveta',body,0,y+.125,.137,.884,.25,.02,0,n);
  box('Gaveta',inside,0,y+.104,-.199,.852,.208,.016,0,n);
  for(const k of [-1,1])box('Gaveta',inside,k*.418,y+.104,-.032,.016,.208,.318,0,n);
  box('Gaveta',metal,0,y+.15,.16,.144,.013,.012,0,n);
  for(const k of [-1,1])box('Gaveta',metal,k*.058,y+.15,.151,.012,.012,.012,0,n);
 }
 for(const y of [.626,1.182,1.738])box('Prateleira',inside,0,y,-.02,.92,.018,.378);
 return g;
}
const states=new WeakMap();
function state(c){
 if(!states.has(c))states.set(c,{index:0,busy:false});
 return states.get(c);
}
function shift(c,z,x=0){
 return new THREE.Vector3(x*c.scale.x,0,z*c.scale.z).applyAxisAngle(new THREE.Vector3(0,1,0),c.rotation.y);
}
function slide(c,index,items,done){
 const a=state(c);if(a.busy)return;
 const previous=a.index;
 if(previous&&index){slide(c,0,items,()=>slide(c,index,items,done));return}
 const n=index||previous;
 if(!n){done();return}
 const parts=c.children.filter(m=>m.userData.drawer===n);
 const floor=parts.find(m=>m.name==='Prateleira');
 const side=floor.userData.sideSlide;
 const travel=side?-floor.geometry.boundingBox.getSize(new THREE.Vector3()).x*.92:floor.userData.rim?floor.geometry.boundingBox.getSize(new THREE.Vector3()).z*.92:c.getObjectByName('Fundo').geometry.boundingBox.max.x*.75;
 const axis=side?"x":"z",from=parts[0].position[axis],to=index?travel:0;
 const carried=items(n).map(o=>({o,p:o.position.clone()}));
 a.busy=true;
 const start=performance.now();
 function frame(now){
  const t=Math.min(1,Math.max(0,(now-start)/420)),z=from+(to-from)*t*t*(3-2*t);
  for(const m of parts)m.position[axis]=z;
  const delta=side?shift(c,0,z-from):shift(c,z-from);
  for(const item of carried)if(item.o.parent)item.o.position.copy(item.p).add(delta);
  if(t<1)requestAnimationFrame(frame);
  else{a.busy=false;a.index=index;done()}
 }
 requestAnimationFrame(frame);
}
global.EDSArmario12={create,dimensions,state,slide,shift};
})(window);
