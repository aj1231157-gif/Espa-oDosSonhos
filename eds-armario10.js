(function(global){
"use strict";
// Metres, +Z toward the room. The game normalizes the meshes before animation.
const dimensions=[1.08,2.30,.44], states=new WeakMap();
function create(){
 const g=new THREE.Group(),[w,h,d]=dimensions,base=.038,t=.03,r=.135;
 const wood=new THREE.MeshStandardMaterial({name:'01_corpo',color:0x936e40,roughness:.71});
 const trim=new THREE.MeshStandardMaterial({name:'02_base',color:0x141412,roughness:.85,envMapIntensity:.24});
 const shelf=new THREE.MeshStandardMaterial({name:'03_prateleiras',color:0xb7ac94,roughness:.55});
 const glass=new THREE.MeshPhysicalMaterial({name:'05_vidro_fume',color:0x89999d,roughness:.19,opacity:.26,transparent:true,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:.65});
 glass.forceSinglePass=true;
 function add(name,geo,mat,x,y,z){
  const o=new THREE.Mesh(geo,mat);o.name=name;o.position.set(x,y,z);g.add(o);return o;
 }
 function outline(a,b,y0,y1,l,u){
  const s=new THREE.Shape();
  s.moveTo(a+l,y0);s.lineTo(b-u,y0);
  if(u)s.absarc(b-u,y0+u,u,-Math.PI/2,0,false);
  s.lineTo(b,y1-u);
  if(u)s.absarc(b-u,y1-u,u,0,Math.PI/2,false);
  s.lineTo(a+l,y1);
  if(l)s.absarc(a+l,y1-l,l,Math.PI/2,Math.PI,false);
  s.lineTo(a,y0+l);
  if(l)s.absarc(a+l,y0+l,l,Math.PI,Math.PI*1.5,false);
  s.closePath();return s;
 }
 const outer=()=>outline(-w/2,w/2,base,h,r,r);
 const rim=outer(),a=w/2-t;
 rim.holes.push(outline(-a,a,base+t,h-t,r-t,r-t));
 function solid(shape,depth){return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16});}
 add('Moldura',solid(rim,d-.014),wood,0,0,-d/2+.014);
 add('Fundo',solid(outer(),.014),wood,0,0,-d/2);
 // Continuous oval-section support around all four sides.
 const radius=.031,halfX=.405-radius,halfZ=d/2-.009-radius,corner=.055;
 class BaseLoop extends THREE.Curve{
  getPoint(t,target=new THREE.Vector3()){
   const turn=corner*Math.PI/2,dx=2*(halfX-corner),dz=2*(halfZ-corner);
   let distance=t*2*(dx+dz+2*turn);
   for(let i=0;i<4;i++){
    const angle=i*Math.PI/2,cs=Math.cos(angle),sn=Math.sin(angle);
    const length=i%2?dz:dx,offset=(i%2?halfX:halfZ)-corner;
    if(distance<=length)return target.set(cs*(distance-length/2)+sn*(offset+corner),0,sn*(distance-length/2)-cs*(offset+corner));
    distance-=length;
    if(distance<=turn||i===3){
     const a=angle+distance/corner;
     return target.set(cs*length/2+sn*offset+corner*Math.sin(a),0,sn*length/2-cs*offset-corner*Math.cos(a));
    }
    distance-=turn;
   }
  }
 }
 const support=new THREE.TubeGeometry(new BaseLoop(),192,radius,32,true);
 support.scale(1,base/(2*radius),1);
 add('Pe continuo',support,trim,0,base/2,0);
 for(let i=1;i<=3;i++)add('Prateleira',new THREE.BoxGeometry(2*a,.013,.376),shelf,0,base+t+(h-base-2*t)*i/4,-.013);
 for(const side of [-1,1]){
  const edge=a-.003,rad=r-t-.003;
  const shape=outline(side<0?-edge:.0015,side<0?-.0015:edge,base+t+.003,h-t-.003,side<0?rad:0,side>0?rad:0);
  const pane=add('Vidro '+side,solid(shape,.004),glass,0,0,d/2-.005);
  pane.userData.glassSide=side;
 }
 return g;
}
function isOpen(o){return !!states.get(o)?.open;}
function toggle(o,redraw,complete){
 let state=states.get(o);
 if(!state){
  const panes=[];
  o.traverse(m=>{
   const side=m.userData.glassSide;if(!side)return;
   m.geometry.computeBoundingBox();
   const b=m.geometry.boundingBox;
   panes.push({m,side,x:side<0?b.min.x:b.max.x,z:b.max.z});
  });
  if(!panes.length){complete?.();return;}
  // Parts of a framed door share the outer stile's hinge.
  for(const group of new Set(panes.map(p=>p.m.userData.hingeGroup??p.side))){
   const parts=panes.filter(p=>(p.m.userData.hingeGroup??p.side)===group&&!p.m.userData.independentHinge);if(!parts.length)continue;
   const side=parts[0].side;
   const hinge=parts.reduce((best,p)=>side*p.x>side*best.x?p:best);
   for(const p of parts){p.x=hinge.x;p.z=hinge.z}
  }
  // Overlay doors retract to the frame as they turn. Inset doors seat sideways.
  const id=o.userData.decorType;
  const rails=o.children.filter(m=>!m.userData.glassSide&&
    ((m.name==='Lateral'&&!(id==='wardrobe_13'&&m.geometry.parameters?.width>.1))||m.name==='Montante')&&m.geometry.type==='BoxGeometry');
  for(const m of rails)m.geometry.computeBoundingBox();
  const front=Math.max(...rails.map(m=>m.geometry.boundingBox.max.z));
  for(const p of panes){
   p.dx=p.dz=0;
   if(id==='wardrobe_10'){
    const rim=o.getObjectByName('Moldura').geometry;
    rim.computeBoundingBox();
    p.dx=p.side*rim.boundingBox.max.x*.51/.54-p.x;
   }else if(id==='wardrobe_20'){
    const left=rails.find(m=>m.geometry.boundingBox.max.x<0);
    p.dx=left?left.geometry.boundingBox.max.x-p.x:0;
   }else if(Number.isFinite(front))p.dz=Math.min(0,front-p.z);
  }
  state={panes,open:false,value:0};states.set(o,state);
 }
 state.open=!state.open;
 cancelAnimationFrame(state.frame);
 const start=performance.now(),from=state.value,to=Number(state.open);
 function tick(now){
  const t=Math.min(1,Math.max(0,(now-start)/Math.max(1,680*Math.abs(to-from))));
  state.value=from+(to-from)*t*t*(3-2*t);
  for(const {m,side,x,z,dx,dz} of state.panes){
   const angle=side*state.value*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
   m.rotation.y=angle;
   m.position.set((x+dx)*(1-c)-z*s,0,(z+dz)*(1-c)+x*s);
  }
  redraw();
  if(t<1)state.frame=requestAnimationFrame(tick);else complete?.();
 }
 state.frame=requestAnimationFrame(tick);
}
global.EDSArmario10={create,dimensions,isOpen,toggle};
})(window);
