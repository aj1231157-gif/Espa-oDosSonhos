(function(global){
"use strict";
// Estimated dimensions in metres. Coordinates on the front are measured from lower left.
const dimensions=[1.2,.92,.52];
function create(){
 const g=new THREE.Group();
 const finish=(name,color)=>new THREE.MeshStandardMaterial({name,color,roughness:.78,envMapIntensity:.4});
 const wood=finish('01_corpo',0x392919),front=finish('02_frentes',0x705544),top=finish('03_tampo',0x9c8b75);
 front.vertexColors=true;
 function add(name,geo,mat,x,y,z,side=0){
  const o=new THREE.Mesh(geo,mat);o.name=name;o.position.set(x,y,z);
  if(side)o.userData.glassSide=side;
  g.add(o);
 }
 function box(name,mat,x,y,z,w,h,d,side){
  add(name,new THREE.BoxGeometry(w,h,d),mat,x,y,z,side);
 }
 box('Fundo',wood,0,.46,-.251,1.2,.88,.018);
 box('Tampo',top,0,.91,-.015,1.2,.02,.49);
 for(const k of [-1,1]){
  box('Lateral',wood,k*.59,.46,-.006,.02,.88,.472);
  for(const j of [-1,1])box('Pe',wood,k*.537,.01,j*.197,.055,.02,.046);
 }
 for(const y of [.03,.46])box('Prateleira',wood,0,y,-.01,1.16,.02,.464);
 // Eight fields meet at the off-centre joint. Clip every flute to its own field.
 const pivot=[.4,.6],rim=[[0,.6],[0,.9],[.2,.9],[.4,.9],[.6,.9],[1.2,.9],[1.2,.6],[1.2,0],[.8,0],[.4,0],[0,0]];
 const fields=[[0,1,2],[2,3],[3,4],[4,5,6],[6,7,8],[8,9],[9,10],[10,0]];
 function clip(poly,value){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=value(a),v=value(b);
   if(u>=0)out.push(a);
   if((u>=0)!==(v>=0))out.push(a.map((n,j)=>n+(b[j]-n)*u/(u-v)));
  }
  return out;
 }
 for(const side of [-1,1]){
  const lo=side<0?0:.401,hi=side<0?.399:1.2;
  box('Porta',wood,(lo+hi)/2-.6,.47,.241,hi-lo,.9,.022,side);
  const pos=[],colors=[];
  fields.forEach((ids,index)=>{
   let field=[pivot,...ids.map(i=>rim[i])];
   field=clip(clip(field,p=>p[0]-lo),p=>hi-p[0]);
   if(!field.length)return;
   const sign=index%2? -1:1;
   const axis=([x,y])=>(x-.4)+sign*(y-.6)*2/3;
   // Fifty flutes across the front, rounded crown and narrow valley.
   const pitch=.024,profile=Array.from({length:13},(_,i)=>{
    const theta=Math.PI*i/12;
    return [(1-Math.cos(theta))/2,.008*Math.sin(theta)];
   });
   for(let k=-46;k<54;k++)for(let j=1;j<profile.length;j++){
    const [a,z0]=profile[j-1],[b,z1]=profile[j],left=(k+a)*pitch,right=(k+b)*pitch;
    const strip=clip(clip(field,p=>axis(p)-left),p=>right-axis(p));
    for(let t=2;t<strip.length;t++){
     for(const p of [strip[0],strip[t],strip[t-1]]){
      const depth=z0+(z1-z0)*(axis(p)-left)/(right-left);
      pos.push(p[0]-.6,p[1]+.02,.252+depth);
      const shade=(sign>0?1:.38)*(.32+.68*depth/.008);
      colors.push(shade,shade,shade);
     }
    }
   }
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  add('Ripado',geo,front,0,0,0,side);
 }
 return g;
}
global.EDSArmario14={dimensions,create};
})(window);
