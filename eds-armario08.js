(function(global){
"use strict";
// Estimated from front and side views, in metres. +Z faces the room.
const dimensions=[.90,2.25,.566];
function create(){
 const group=new THREE.Group(),[width,height,depth]=dimensions;
 const foot=.033, front=depth/2-.023, split=foot+(height-foot)/3;
 function finish(name,color,roughness,metalness=0){
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
 }
 const wood=finish('01_corpo',0x79654e,.78),face=finish('02_frentes',0x79654e,.77);
 const top=finish('Tampo',0xb18f6a,.76),steel=finish('03_puxadores',0xaaaaa1,.35,.46);
 const feet=finish('08_ferragem',0x595956,.62,.21);
 function part(name,geo,mat,x,y,z){
  const piece=new THREE.Mesh(geo,mat);
  piece.name=name;piece.position.set(x,y,z);group.add(piece);
  return piece;
 }
 function board(name,w,h,d,mat,x,y,z){
  part(name,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
 }
 const bodyDepth=depth-.023-.02;
 const wall=.019,back=-.0215-bodyDepth/2;
 const bodyH=height-foot-.014;
 board('Fundo',width,bodyH,wall,wood,0,foot+bodyH/2,back+wall/2);
 for(const side of [-1,1])board('Lateral',wall,bodyH,bodyDepth-wall,wood,side*(width-wall)/2,foot+bodyH/2,-.0215+wall/2);
 board('Base',width-2*wall,wall,bodyDepth-wall,wood,0,foot+wall/2,-.0215+wall/2);
 board('Prateleira',width-2*wall,wall,bodyDepth-wall,wood,0,split,-.0215+wall/2);
 board('Tampo',width,.014,bodyDepth,top,0,height-.007,-.0215);
 for(const side of [-1,1]){
  board('Porta '+side,width/2-.002,height-split-.002,.02,face,side*width/4,(height+split)/2,front-.01);
  for(const end of [-1,1]){
   part('Pe',new THREE.CylinderGeometry(.026,.023,foot,24),feet,side*.405,foot/2,end*.214-.01);
  }
 }
 const step=(split-foot)/3;
 for(let i=0;i<3;i++){
  board('Gaveta '+(i+1),width-.002,step-.002,.02,face,0,foot+step*(i+.5),front-.01);
 }
 function handle(y,vertical){
  const bar=part('Puxador',new THREE.CylinderGeometry(.0058,.0058,.096,24),steel,0,y,front+.0172);
  if(!vertical)bar.rotation.z=Math.PI/2;
  part('Suporte',new THREE.CylinderGeometry(.003,.003,.019,16),steel,0,y,front+.0077).rotation.x=Math.PI/2;
 }
 handle(foot+.52*(height-foot),true);
 for(let i=1;i<=3;i++)handle(foot+i*step-.011,false);
 return group;
}
global.EDSArmario08={create,dimensions};
})(window);
