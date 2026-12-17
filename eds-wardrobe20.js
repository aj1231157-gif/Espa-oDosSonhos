/* EDS legacy cabinet reconstruction, preserving five paint slots. */
(function(global){
function legacy(parts,size){
 const [w,h,d]=size,g=new THREE.Group(),m=parts.map(p=>new THREE.MeshStandardMaterial({color:p[6],roughness:.68}));
 function box(a,b,c,x,y,z,mat,name){
  const r=Math.min(.009,a*.22,b*.22),q=new THREE.Shape(),u=a/2-r,v=b/2-r;
  q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);
  const e=Math.min(.002,c*.1,r*.35),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:4,steps:1});geo.translate(0,0,-c/2+e);
  const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.name=name;g.add(o);return o;
 }
 const t=.036;
 for(const x of [-w/2+t/2,w/2-t/2])box(t,h,d,x,h/2,0,m[0],"Lateral");
 for(const y of [t/2,h-t/2])box(w-2*t,t,d,0,y,0,m[0],"Base e topo");
 box(w-2*t,h-2*t,t,0,h/2,-d/2+t/2,m[0],"Fundo");
 box(w-2*t,t,d-2*t,0,h*.25,0,m[0],"Prateleira");
 box(t,h-2*t,d-2*t,0,h/2,0,m[0],"Divisoria");
 for(let k=1;k<=2;k++){const p=parts[k];box(p[0]-.008,p[1],p[2],p[3],p[4],p[5],m[k],"Porta de abrir");}
 for(let k=3;k<5;k++){const p=parts[k],x=p[3],y=p[4],z=p[5],mat=m[k];mat.name="metal_ferragem";mat.roughness=.43;
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,p[1],24),mat);bar.position.set(x,y,z+.012);g.add(bar);
  for(const yy of [y-p[1]*.35,y+p[1]*.35])box(.028,.028,.037,x,yy,z-.004,mat,"Fixacao do puxador");
 }
 const metal=new THREE.MeshStandardMaterial({name:"metal_dobradica",color:0x68696b,roughness:.55});
 for(const x of [-w/2+.045,w/2-.045])for(const y of [h*.2,h*.8]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.09,20),metal);o.position.set(x,y,d*.5+.018);g.add(o);}
 return g;
}
global.EDSWardrobe20={legacy};
})(typeof window==="undefined"?globalThis:window);