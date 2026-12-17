(function(global){
"use strict";
// Estimated metres. The front faces +Z and the floor is Y=0.
const dimensions=[.96,2.32,.48];
function create(){
 const group=new THREE.Group(),[w,h,d]=dimensions;
 const finish=(name,color)=>new THREE.MeshPhysicalMaterial({name,color,roughness:.83,specularIntensity:.28,envMapIntensity:.35});
 const body=finish('01_corpo',0x48453c),face=finish('02_frentes',0x474339),top=finish('03_tampo',0x827763);
 function add(name,geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name=name;mesh.position.set(x,y,z);group.add(mesh);return mesh;
 }
 const depth=d-.036;
 const t=.018,inside=w-2*t,clear=h-.006;
 add('Fundo',new THREE.BoxGeometry(w,clear,t),body,0,clear/2,-d/2+t/2);
 for(const side of [-1,1]){
  add('Lateral',new THREE.BoxGeometry(t,clear,depth-t),body,side*(w-t)/2,clear/2,(-.036+t)/2);
 }
 // Keep the usable base first, then the three shelf tops in ascending order.
 for(let level=0;level<4;level++){
  const y=t/2+level*(clear-t)/4;
  add('Prateleira',new THREE.BoxGeometry(inside,t,depth-t-.006),body,0,y,(-.036+t-.006)/2);
 }
 add('Tampo',new THREE.BoxGeometry(w,.006,depth),top,0,h-.003,-.018);
 // A continuous stepped cross-section keeps the flutes visible from above.
 const pitch=w/23;
 for(const side of [-1,1]){
  const start=side<0?-w/2:.0015,end=side<0?-.0015:w/2;
  const shape=new THREE.Shape();
  shape.moveTo(start,-.002);shape.lineTo(start,.034);
  for(let i=1;i<=11;i++){
   const x=side<0?start+i*pitch:end-(12-i)*pitch;
   shape.lineTo(x-.011,.034);shape.lineTo(x-.009,.023);
   shape.lineTo(x+.009,.023);shape.lineTo(x+.011,.034);
  }
  shape.lineTo(end,.034);shape.lineTo(end,-.002);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:h-.003,bevelEnabled:false});
  geo.rotateX(Math.PI/2);
  add(side<0?'Porta esquerda':'Porta direita',geo,face,0,h-.001,d/2-.034).userData.glassSide=side;
 }
 return group;
}
global.EDSArmario11={create,dimensions};
})(window);
