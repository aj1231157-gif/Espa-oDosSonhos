(function(global){
"use strict";
// Estimated metres. Front +Z. The lower cabinet projects beyond the upper shelves.
const dimensions=[1.05,2.17,.62];
function create(){
 const g=new THREE.Group();
 const finish=(name,color,metalness=0)=>new THREE.MeshPhysicalMaterial({name,color,roughness:metalness?.38:.8,metalness,specularIntensity:.35});
 const frame=finish('01_corpo',0x333330),cream=finish('02_prateleiras',0xb3aa94),silver=finish('03_puxadores',0xd5d3bd,.42);
 function piece(name,mat,x,y,z,w,h,d,side=0){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.name=name;m.position.set(x,y,z);
  if(side)m.userData.glassSide=side;
  g.add(m);
 }
 piece('Fundo',frame,0,1.137,-.277,.932,1.994,.018);
 piece('Travessa',frame,0,2.109,-.003,.93,.05,.031);
 piece('Coroamento',frame,0,2.148,-.14,1.05,.028,.34);
 piece('Tampo',cream,0,2.166,-.14,1.05,.008,.34);
 for(const k of [-1,1]){
  for(const z of [-.271,-.003,.254]){
   const h=z>0?.632:2.134;
   piece('Montante',frame,k*.48,h/2,z,.038,h,.036);
  }
  piece('Lateral',frame,k*.48,1.137,-.137,.024,1.994,.232);
  piece('Lateral',frame,k*.48,.386,.1255,.024,.492,.221);
  piece('Porta',frame,k*.249,.389,.282,.494,.484,.018,k);
  piece('Puxador',silver,k*.044,.564,.3005,.066,.022,.019,k);
 }
 piece('Prateleira',frame,0,.15,.0025,.936,.02,.541);
 piece('Borda',frame,0,.642,.019,.922,.02,.574);
 piece('Prateleira',cream,0,.656,.019,.922,.008,.574);
 // Stop the projecting countertop at the front face of the tall uprights.
 for(const k of [-1,1]){
  piece('Borda',frame,k*.484,.642,.1605,.046,.02,.291);
  piece('Acabamento',cream,k*.484,.656,.1605,.046,.008,.291);
 }
 for(let i=0;i<4;i++){
  const y=.852+i*.32;
  piece('Borda',frame,0,y,-.141,.922,.011,.25);
  piece('Prateleira',cream,0,y+.008,-.141,.922,.005,.25);
 }
 return g;
}
global.EDSArmario16={create,dimensions};
})(window);
