(function(global){
"use strict";
// Metres, front +Z. The tower occupies the left two of five equal bays.
const dimensions=[3,2.30,.55],split=1.70;
function create(){
 const g=new THREE.Group();
 const finish=(name,color)=>new THREE.MeshStandardMaterial({name,color,roughness:.78});
 const gray=finish('01_corpo',0x535752),wood=finish('02_nichos',0xb38b54),top=finish('03_tampo',0x979485);
 function box(name,mat,x,y,z,w,h,d,meta={}){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.name=name;Object.assign(m.userData,meta);g.add(m);
 }
 function door(x,y,w,h,side){
  box('Porta',gray,x,y,.265,w-.004,h-.004,.020,{glassSide:side,independentHinge:true});
 }
 function board(x,y,w,ceiling,sideShelf=false){
  box('Prateleira',sideShelf?wood:top,x,y,-.01,w,.016,.494,{ceiling,sideShelf});
 }
 box('Tampo',top,0,2.291,-.011,3,.018,.528);
 box('Fundo',gray,0,1.991,-.266,3,.582,.018);
 for(let i=0;i<=5;i++){
  const x=i===0?-1.491:i===5?1.491:-1.5+i*.6;
  box('Lateral',gray,x,1.999,-.002,.018,.566,.510);
 }
 for(let i=0;i<5;i++){
  const x=-1.2+i*.6;
  board(x,1.708,.6,2.282);
  door(x,2,.60,.60,i===1||i===4?1:-1);
 }
 box('Fundo',gray,-.9,.85,-.266,1.2,split,.018);
 box('Lateral',wood,-.388,.85,-.252,.176,split,.01);
 box('Lateral',gray,-1.491,.85,-.002,.018,split,.51);
 box('Lateral',wood,-.485,.85,-.002,.018,split,.51);
 box('Lateral',wood,-.388,.85,.246,.176,split,.018);
 for(let i=0;i<3;i++)board(-.988,.009+i*.56,.988,i===2?split:.561+i*.56);
 for(let i=1;i<=5;i++)board(-.388,i*split/6,.176,i===5?split:(i+1)*split/6-.008,true);
 door(-1.2,.85,.6,split,-1);door(-.6,.85,.6,split,1);
 return g;
}
// Two oriented boxes keep the space below the bridge available, even after rotation.
function overlaps(a,p,b,defs){
 function parts(o,pos){
  const [w,h,d]=defs[o.userData.decorType].size;
  const angle=o.rotation.y,u=new THREE.Vector2(Math.cos(angle),-Math.sin(angle)),v=new THREE.Vector2(-u.y,u.x);
  function section(x,width,bottom,height){
   const center=new THREE.Vector2(pos.x,pos.z).addScaledVector(u,x*o.scale.x);
   const y=pos.y+bottom*Math.abs(o.scale.y);
   return {center,u,v,y,end:y+height*Math.abs(o.scale.y),radius:n=>.5*(Math.abs(u.dot(n)*width*o.scale.x)+Math.abs(v.dot(n)*d*o.scale.z))};
  }
  if(o.userData.decorType!=='wardrobe_13')return [section(0,w,0,h)];
  const cut=h*split/dimensions[1];
  return [section(-.3*w,.4*w,0,cut),section(0,w,cut,h-cut)];
 }
 return parts(a,p).some(x=>parts(b,b.position).some(y=>{
  if(x.end<=y.y+.002||y.end<=x.y+.002)return false;
  const delta=x.center.clone().sub(y.center);
  return [x.u,x.v,y.u,y.v].every(n=>Math.abs(delta.dot(n))<x.radius(n)+y.radius(n)-.002);
 }));
}
global.EDSArmario13={create,dimensions,overlaps};
})(window);
