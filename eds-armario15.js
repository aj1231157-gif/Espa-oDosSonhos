(function(global){
"use strict";
// Estimated metres from the reference views. Front faces +Z.
const dimensions=[.54,2.22,.35];
function create(){
 const group=new THREE.Group();
 const finish=(name,color)=>new THREE.MeshPhysicalMaterial({name,color,roughness:.82,specularIntensity:.28,envMapIntensity:.36});
 const frame=finish('01_corpo',0x30302d),light=finish('02_prateleiras',0xb2aa95),panel=finish('03_fundo',0x2c2b28);
 function box(name,mat,x,y,z,w,h,d){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.name=name;group.add(m);
 }
 for(const side of [-1,1]){
  for(const end of [-1,1])box('Montante',frame,side*.244,1.104,end*.15,.042,2.208,.042);
  box('Lateral',panel,side*.248,1.182,0,.018,1.918,.258);
  for(const y of [.175,2.174])box('Travessa',frame,side*.244,y,0,.042,.068,.258);
  for(const y of [.175,2.174])box('Travessa',frame,0,y,side*.15,.446,.068,.042);
 }
 box('Fundo',panel,0,1.182,-.151,.446,1.918,.018);
 box('Tampo',light,0,2.214,0,.54,.012,.35);
 for(let i=0;i<6;i++){
  const y=.209+i*.323;
  box('Borda',frame,0,y+.005,0,.446,.01,.258);
  box('Prateleira',light,0,y+.012,0,.446,.004,.258);
  for(const k of [-1,1])box('Encaixe',light,k*.231,y+.012,0,.016,.004,.258);
 }
 for(const side of [-1,1])box('Friso',light,side*.244,.216,0,.042,.014,.258);
 box('Friso',light,0,.216,-.15,.446,.014,.042);
 box('Friso',light,0,.216,.15,.446,.014,.042);
 return group;
}
global.EDSArmario15={create,dimensions};
})(window);
