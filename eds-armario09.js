(function(global){
"use strict";
// Estimated metres, front along +Z. Six equal bays including the open end.
const dimensions=[3,2.24,.624];
function create(){
 const group=new THREE.Group(),[W,H,D]=dimensions;
 const bay=W/6,left=-W/2,divider=left+bay,back=-D/2,front=D/2-.025;
 const depth=front-back-.02,mid=back+depth/2,t=.016;
 const finish=(name,color,roughness=.74,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
 const brown=finish('01_corpo',0x594e3d);
 const dark=new THREE.MeshPhysicalMaterial({name:'02_frentes',color:0x151611,roughness:.91,specularIntensity:.18,envMapIntensity:.25});
 const oak=finish('04_interior',0x927b60),iron=finish('03_puxadores',0x151513,.43,.28);
 function part(label,geo,mat,x,y,z){
  const o=new THREE.Mesh(geo,mat);o.name=label;o.position.set(x,y,z);group.add(o);return o;
 }
 function box(label,mat,x,y,z,w,h,d){
  return part(label,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
 }
 function shelf(y,width,rearInset){
  // Horizontal section in X/-Z, rounded only on the exposed front corner.
  const shape=new THREE.Shape();
  shape.moveTo(0,-rearInset);shape.lineTo(width,-rearInset);shape.lineTo(width,-depth);
  shape.lineTo(.41,-depth);shape.bezierCurveTo(.13,-depth,0,-depth+.14,0,-depth+.405);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:24});
  part('Prateleira curva',geo,oak,left,y-t,back).rotation.x=-Math.PI/2;
 }
 function pull(x,y,length,horizontal=false){
  const bar=part('Puxador',new THREE.CylinderGeometry(.011,.011,length,16),iron,x,y,front+.014);
  if(horizontal)bar.rotation.z=Math.PI/2;
  for(const sign of [-1,1]){
   const shift=sign*length*.31;
   box('Fixacao',iron,x+(horizontal?shift:0),y+(horizontal?0:shift),front+.006,.009,.009,.016);
  }
 }
 function panel(x,low,high,mat){
  box('Frente',mat,x,(low+high)/2,front-.01,bay-.003,high-low-.003,.02);
 }
 box('Fundo',brown,bay/2,(H-t)/2,back+t/2,W-bay,H-t,t);
 for(let i=0;i<=5;i++)box('Divisoria',brown,divider+i*bay+(i===0?t/2:i===5?-t/2:0),(H-t)/2,mid,t,H-t,depth);
 for(const y of [t/2,1.70])box('Prateleira',brown,bay/2,y,mid,W-bay-2*t,t,depth);
 box('Fundo lateral',brown,left+bay/2,(H-t)/2,back+t/2,bay,H-t,t);
 box('Base lateral',brown,left+bay/2,t/2,mid+t/2,bay,t,depth-t);
 box('Lateral baixa',brown,left+t/2,.36,mid+t/2,t,.72,depth-t);
 box('Base dos nichos',oak,left+bay/2,.72+t/2,mid+t/2,bay,t,depth-t);
 shelf(H,W,0);
 for(const y of [1.025,1.43,1.835])shelf(y,bay,t);
 panel(left+bay/2,0,.54,brown);panel(left+bay/2,.54,.72,dark);
 pull(divider-.046,.25,.088);pull(left+bay/2,.63,.088,true);
 for(let i=0;i<5;i++){
  const x=divider+(i+.5)*bay,hx=x+[1,-1,-1,1,-1][i]*(bay/2-.046);
  panel(x,0,1.70,i%2?brown:dark);panel(x,1.70,H,brown);
  pull(hx,.86,.27);pull(hx,1.97,.088);
 }
 return group;
}
global.EDSArmario09={create,dimensions};
})(window);
