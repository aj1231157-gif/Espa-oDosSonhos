(function(global){
"use strict";

const registry = new WeakMap();
const fronts = {
 "+z": new THREE.Vector3(0, 0, 1),
 "-z": new THREE.Vector3(0, 0, -1),
 "+x": new THREE.Vector3(1, 0, 0),
 "-x": new THREE.Vector3(-1, 0, 0)
};
const empty = {doors: [], drawers: []};
function state(o){return registry.get(o) || empty;}

function boxOf(mesh){
 if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
 return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix);
}

function add(o, front, mode, meshes, fixedSide){
 if(!meshes.length)return;
 const bounds = new THREE.Box3();
 for(const mesh of meshes){
  mesh.updateMatrix();
  bounds.union(boxOf(mesh));
 }
 const size = bounds.getSize(new THREE.Vector3());
 const center = bounds.getCenter(new THREE.Vector3());
 const forward = fronts[front], lateral = new THREE.Vector3(forward.z, 0, -forward.x);
 const width = Math.abs(lateral.dot(size)), depth = Math.abs(forward.dot(size));
 const cabinetDepth = Math.abs(forward.dot(new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3())));
 const side = fixedSide ?? (lateral.dot(center) <= 0 ? -1 : 1);
 const pivot = center.clone().addScaledVector(lateral, side * width / 2).addScaledVector(forward, depth * .24);
 const distance = mode==="drawer" ? Math.max(.025, cabinetDepth * .43) : Math.max(.02, width * .90);
 const travel = mode==="drawer" ? forward.clone().multiplyScalar(distance) : lateral.clone().multiplyScalar(-side * distance);
 if(!registry.has(o))registry.set(o, {doors: [], drawers: []});
 const data = registry.get(o);
 const entry = {
  mode, side, pivot, travel, forward, center, value: 0, target: 0, frame: 0,
  meshes: meshes.map(mesh=>({mesh, position: mesh.position.clone(), rotation: mesh.quaternion.clone()}))
 };
 (mode==="drawer" ? data.drawers : data.doors).push(entry);
}

function addImported(o, front, mode, meshes, panel){
 if(mode==="drawer"&&panel)addImportedTray(o,panel,meshes);
 add(o,front,mode,meshes);
}

function addImportedTray(o,p,meshes){
 // Deep moving parts already include the body of the drawer in the imported mesh.
 if(p.face-p.inner>=p.depth*.5)return;
 const front=p.inner+.006,
       back=-p.depth/2+.008,
       width=p.width-Math.min(.026,p.width*.12),
       depth=Math.min(.74,p.depth*.64,front-back),
       height=Math.min(.22,p.height*.59),
       wall=Math.min(.014,width*.07,depth*.07,height*.16);
 if(width<.018||depth<.035||height<.014)return;
 const xFacing=p.facingAxis===0,
       base=p.bottom+Math.min(.008,p.height*.06),
       middle=(p.lo+p.hi)/2,
       paint=meshes[0].material;
 function piece(w,h,d,x,y,z){
  const geometry=new THREE.BoxGeometry(xFacing?d:w,h,xFacing?w:d);
  const mesh=new THREE.Mesh(geometry,paint);
  mesh.name="Interior da gaveta";mesh.userData.cabinetMovingPart=true;
  mesh.position.set(xFacing?p.sign*z:x,y,xFacing?x:p.sign*z);
  mesh.castShadow=!paint.transparent;mesh.receiveShadow=true;
  o.add(mesh);meshes.push(mesh);
 }
 piece(width,wall,depth,middle,base+wall/2,front-depth/2);
 for(const side of [-1,1])piece(wall,height,depth,middle+side*(width-wall)/2,base+height/2,front-depth/2);
 piece(width-2*wall,height,wall,middle,base+height/2,front-depth+wall/2);
}
function sortDrawers(o){
 const data = registry.get(o);
 if(data)data.drawers.sort((a,b)=>b.center.y-a.center.y||a.center.x-b.center.x||a.center.z-b.center.z);
}

function addDrawerTray(o,panel,parts,back){
 const box=panel.box, width=box.max.x-box.min.x-.036;
 const front=box.min.z+.006,depth=Math.min(.55,(front-back)*.73);
 const height=Math.min(.14,(box.max.y-box.min.y)*.52),wall=.014;
 if(width<wall*3||depth<wall*3||height<wall*2)return;
 const center=panel.center.x,bottom=box.min.y+.013;
 function piece(w,h,d,x,y,z){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),panel.mesh.material);
  mesh.name="Interior da gaveta";mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;o.add(mesh);parts.push(mesh);
 }
 piece(width,wall,depth,center,bottom+wall/2,front-depth/2);
 for(const side of [-1,1])piece(wall,height,depth,center+side*(width-wall)/2,bottom+height/2,front-depth/2);
 piece(width-2*wall,height,wall,center,bottom+height/2,front-depth+wall/2);
}

function installAuthored(o,id){
 const groups = {
  wardrobe_01: [ [/^Porta amadeirada$|^Painel central cinza$/, /^Perfil vertical discreto$/, "slide"] ],
  wardrobe_02: [ [/^Painel escuro central$/, /^Painel (inferior|superior)$/, "slide"] ],
  wardrobe_03: [ [/^Porta estrutural /, /^Faixa /, "slide"] ],
  wardrobe_04: [
   [/^Porta lateral estrutural$/, /^Faixa lateral |^Perfil (lateral|horizontal)$/, "slide"],
   [/^Porta central superior$/, /^Puxador vertical$/, "door"],
   [/^Gaveta /, /^Puxador de gaveta$/, "drawer"]
  ],
  wardrobe_05: [ [/^Fundo da porta$/, /^Montante vertical$|^Travessa$|^Painel rebaixado$|^Haste puxador$|^Puxador redondo$/, "door"] ],
  wardrobe_06: [
   [/^Porta lisa$/, /^Puxador vertical$/, "door", -1],
   [/^Fundo porta ripada$/, /^Ripa |^Perfil discreto$/, "door", 1],
   [/^Gaveta /, /^Puxador horizontal /, "drawer"]
  ],
  wardrobe_08: [ [/^Porta /, null, "door"], [/^Gaveta /, null, "drawer"] ],
  wardrobe_09: [ [/^Frente$/, /^Puxador$|^Fixacao$/, "wardrobe09"] ]
 }[id];
 if(!groups)return;
 const parts=o.children.filter(m=>m.isMesh).map(mesh=>{
  mesh.updateMatrix();
  const box=boxOf(mesh);
  return {mesh,box,center:box.getCenter(new THREE.Vector3())};
 });
 const rear=new THREE.Box3().setFromObject(o).min.z;
 const lowerDoorsY=Math.min(...parts.filter(p=>/^Porta /.test(p.mesh.name)).map(p=>p.box.min.y));
 for(const [main,details,kind,side] of groups){
  const panels=parts.filter(({mesh})=>main.test(mesh.name)).sort((a,b)=>a.center.x-b.center.x);
  const bundled=panels.map(p=>[p.mesh]);
  for(const part of parts){
   const handle08=id==="wardrobe_08"&&/^(Puxador|Suporte)$/.test(part.mesh.name);
   if(!handle08&&!details?.test(part.mesh.name))continue;
   if(handle08&&(kind==="door")!==(part.center.y>lowerDoorsY))continue;
   const scored=panels.map(p=>{
    const dx=Math.max(0,p.box.min.x-part.center.x,part.center.x-p.box.max.x);
    const dy=Math.max(0,p.box.min.y-part.center.y,part.center.y-p.box.max.y);
    return (dx+dy)*5+p.center.distanceTo(part.center);
   });
   const nearest=scored.indexOf(Math.min(...scored));
   if(nearest>=0)bundled[nearest].push(part.mesh);
  }
  // Closets that share a track open one bay by sliding its leaf.
  const max=kind==="slide"?Math.min(1,panels.length):panels.length;
  for(let i=0;i<max;i++){
   const panel=panels[i];
   const lowLeft=id==="wardrobe_09"&&panel.center.x<parts.reduce((x,p)=>Math.min(x,p.box.min.x),0)*.6;
   const mode=kind==="wardrobe09"?(lowLeft&&panel.box.max.y-panel.box.min.y<.45?"drawer":"door"):kind;
   if(mode==="drawer")addDrawerTray(o,panel,bundled[i],rear);
   add(o,"+z",mode,bundled[i],side);
  }
 }
 sortDrawers(o);
}

const axisY=new THREE.Vector3(0,1,0);
function animate(entry,to,redraw){
 entry.target=to;
 cancelAnimationFrame(entry.frame);
 const from=entry.value,start=performance.now(),duration=(entry.mode==="door"?560:420)*Math.max(.2,Math.abs(to-from));
 const turn=new THREE.Quaternion(),offset=new THREE.Vector3();
 function tick(now){
  const phase=THREE.MathUtils.clamp((now-start)/duration,0,1);
  const t=entry.value=from+(to-from)*phase*phase*(3-2*phase);
  if(entry.mode==="door")turn.setFromAxisAngle(axisY,entry.side*t*Math.PI*.49);
  for(const {mesh,position,rotation} of entry.meshes){
   if(entry.mode==="door"){
    offset.copy(position).sub(entry.pivot).applyQuaternion(turn).add(entry.pivot);
    mesh.position.x=offset.x;mesh.position.z=offset.z;
    mesh.quaternion.copy(turn).multiply(rotation);
   }else{
    offset.copy(position).addScaledVector(entry.travel,t);
    if(entry.mode==="slide")offset.addScaledVector(entry.forward,.075*Math.min(1,t*4));
    mesh.position.x=offset.x;mesh.position.z=offset.z;
   }
  }
  redraw();
  entry.frame=phase<1?requestAnimationFrame(tick):0;
 }
 entry.frame=requestAnimationFrame(tick);
}

function toggleDoors(o,redraw){
 const doors=state(o).doors;
 const target=doors.some(door=>door.target)?0:1;
 for(const door of doors)animate(door,target,redraw);
}

function toggleDrawer(o,index,redraw){
 const drawer=state(o).drawers[index];
 if(drawer)animate(drawer,1-drawer.target,redraw);
}

function stop(o){
 for(const entry of [...state(o).doors,...state(o).drawers])cancelAnimationFrame(entry.frame);
 registry.delete(o);
}

global.EDSArmarioMovel = {state,installAuthored,addImported,sortDrawers,toggleDoors,toggleDrawer,stop};
})(window);
