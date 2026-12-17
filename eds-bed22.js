/* EDS bed 01: original geometry authored from in-game visual study. */
(function(global){
"use strict";
function create(source){
 const old=source(),mats=[...new Set(old.children.map(m=>m.material))],g=new THREE.Group();
 const [wood,sheet,dark,cloth]=mats;
 if(!cloth)throw Error("Missing bed material slots");
 const edge=cloth.clone();edge.name="05_roupa_de_cama_faixa";edge.color.multiplyScalar(.72);
 const stripe=cloth.clone();stripe.name="06_roupa_de_cama_faixa";stripe.color.lerp(new THREE.Color(0xe8e4dd),.23);
 const w=1.60,d=2.08,h=.66;
 function add(geo,m,x,y,z,name){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o;}
 function box(a,b,c,m,x,y,z,name,r=.006){
 const rad=Math.min(r,a*.22,b*.22),u=a/2-rad,v=b/2-rad,q=new THREE.Shape();
 q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);
 const e=Math.min(.004,c*.12,rad*.35),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:3,curveSegments:6,steps:1});geo.translate(0,0,-c/2+e);return add(geo,m,x,y,z,name);
 }
 // The bed has a thin continuous head panel, low side rails, inset slats,
 // a modest foot rail and small support blocks, not a tall upholstered base.
 box(w,h,.052,wood,0,h/2,-d/2+.026,"Cabeceira de madeira",.008);
 for(const side of [-1,1]){
  box(.046,.145,d-.058,wood,side*(w/2-.023),.105,.029,"Longarina lateral",.005);
  box(.036,.050,d-.12,dark,side*(w/2-.065),.17,.012,"Suporte interno");
  box(.072,.094,.082,dark,side*(w/2-.06),.047,d/2-.069,"Pe curto",.007);
 }
 box(w-.032,.145,.055,wood,0,.105,d/2-.028,"Travessa dos pes",.005);
 for(let k=0;k<12;k++)box(w-.112,.025,.078,dark,0,.185,-.90+k*.163,"Ripa estrutural",.003);
 // Soft mattress edges: rounded XY profile extruded along bed width after rotation.
 const mattress=box(d-.092,.225,w-.066,sheet,0,.310,.014,"Colchao com cantos suaves",.025);mattress.rotation.y=Math.PI/2;
 // Raised folded sheet near headboard.
 const fold=box(.098,.105,w-.09,sheet,0,.427,-.888,"Dobra do lencol junto a cabeceira",.022);fold.rotation.y=Math.PI/2;
 // Continuous cover panels follow a softly rounded cross-section and fall over both rails.
 // Each segment uses a separate paint slot, with coincident shared edges, no overlapping tops.
 const cross=[[-.779,.273],[-.780,.322],[-.776,.391],[-.766,.419],[-.746,.434],[-.70,.441],[-.58,.445],[-.28,.447],[0,.448],[.28,.447],[.58,.445],[.70,.441],[.746,.434],[.766,.419],[.776,.391],[.780,.322],[.779,.273]];
 function band(z0,z1,m,name){
 const vertices=[],uv=[],index=[],n=cross.length,steps=18;
 for(let k=0;k<=steps;k++){const t=k/steps,z=z0+(z1-z0)*t;for(let j=0;j<n;j++){const [x,y]=cross[j],wave=.0019*Math.cos(x*13+z*4)*Math.sin(Math.PI*t);vertices.push(x,y+wave,z);uv.push(j/(n-1),t);}}
 for(let k=0;k<steps;k++)for(let j=0;j<n-1;j++){const a=k*n+j,b=a+n;index.push(a,b,a+1,b,b+1,a+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();m.side=THREE.DoubleSide;add(geo,m,0,0,0,name);
 }
 band(-.25,.145,cloth,"Colcha faixa superior");band(.145,.535,stripe,"Colcha faixa central");band(.535,.932,edge,"Colcha faixa inferior");
 // The bedspread ends before the mattress foot, leaving a narrow sheet edge.
 // Smooth tapered pillows, pinched at four corners, with perimeter seam.
 function pillow(cx){
 const a=.65,b=.39,t=.165,geo=new THREE.SphereGeometry(1,48,32),p=geo.attributes.position;
 for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
 const sx=Math.sign(x)*Math.pow(Math.abs(x),.39),sz=Math.sign(z)*Math.pow(Math.abs(z),.39);
 const corner=Math.pow(Math.abs(sx*sz),1.4),bulge=(1-.32*corner);
 p.setXYZ(k,sx*a/2,y*t/2*bulge,sz*b/2);}
 geo.computeVertexNormals();const o=add(geo,sheet,cx,.520,-.676,"Travesseiro com enchimento");o.rotation.x=.26;
 const pts=[];for(let k=0;k<64;k++){const v=k/64*Math.PI*2,x=Math.sign(Math.cos(v))*Math.pow(Math.abs(Math.cos(v)),.39)*a/2*1.003,z=Math.sign(Math.sin(v))*Math.pow(Math.abs(Math.sin(v)),.39)*b/2*1.003;pts.push(new THREE.Vector3(x,0,z).applyEuler(o.rotation).add(o.position));}
 const curve=new THREE.CatmullRomCurve3(pts,true,"centripetal");add(new THREE.TubeGeometry(curve,128,.0009,8,true),sheet,0,0,0,"Costura perimetral");
 }
 pillow(-.365);pillow(.365);
 const rank=new Map([...mats,edge,stripe].map((m,k)=>[m,k]));g.children.sort((a,b)=>rank.get(a.material)-rank.get(b.material));
 for(const o of old.children)o.geometry.dispose();
 return g;
}
global.EDSBed22={create};
})(typeof window==="undefined"?globalThis:window);
