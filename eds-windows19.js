/* EDS original window frames, glass, rebates and hardware. */
(function(global){
function add(g,geo,mat,x,y,z,name){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.name=name;g.add(o);return o}
function bevel(g,a,b,c,m,x,y,z,name){const r=Math.min(.008,a*.22,b*.22),u=a/2-r,v=b/2-r,q=new THREE.Shape();q.moveTo(-u,-b/2);q.lineTo(u,-b/2);q.quadraticCurveTo(a/2,-b/2,a/2,-v);q.lineTo(a/2,v);q.quadraticCurveTo(a/2,b/2,u,b/2);q.lineTo(-u,b/2);q.quadraticCurveTo(-a/2,b/2,-a/2,v);q.lineTo(-a/2,-v);q.quadraticCurveTo(-a/2,-b/2,-u,-b/2);const e=Math.min(.002,c*.1,r*.4),geo=new THREE.ExtrudeGeometry(q,{depth:c-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:4,steps:1});geo.translate(0,0,-c/2+e);return add(g,geo,m,x,y,z,name)}
function rectangle(g,w,h,z,offset,width,m){const a=w-2*offset,b=h-2*offset;if(a<=width*2||b<=width*2)return;for(const x of [-a/2+width/2,a/2-width/2])bevel(g,width,b,.009,m,x,h/2,z,"Guarnicao vertical");for(const y of [offset+width/2,h-offset-width/2])bevel(g,a-2*width,width,.009,m,0,y,z,"Guarnicao horizontal")}
function rebuild(id,def){
 const g=new THREE.Group(),[w,h,d]=def.size,parts=def.parts;
 const mats=parts.map(p=>new THREE.MeshStandardMaterial({name:"plastico_moldura",color:p[6],roughness:.53}));
 for(let i=0;i<parts.length;i++){const [a,b,c,x,y,z]=parts[i];bevel(g,a,b,Math.min(c,d),mats[i],x,y,z,i<4?"Perfil da moldura":"Montante");}
 const frame=mats[0],glass=new THREE.MeshStandardMaterial({name:"vidro_transparente",color:0xb5d6e1,roughness:.18,transparent:true,opacity:.17,depthWrite:false});
 const seal=new THREE.MeshStandardMaterial({name:"porta_friso",color:0x6a6c6d,roughness:.83});
 const metal=new THREE.MeshStandardMaterial({name:"porta_puxador_metal",color:0x979ba0,roughness:.41,metalness:.15});
 // Solid glass panel behind frame and muntins. Old colour slots are still first.
 bevel(g,w-.144,h-.144,.012,glass,0,h/2,0,"Vidro");
 for(const side of [-1,1]){
  rectangle(g,w,h,side*(d*.5+.006),.015,.018,frame);
  rectangle(g,w,h,side*.025,.071,.010,seal);
  for(const p of parts.slice(4)){const [a,b,c,x,y]=p; if(a<b)bevel(g,Math.min(a*.46,.025),b-.02,.010,frame,x,y,side*(Math.min(c,d)*.5+.009),"Acabamento montante");else bevel(g,a-.02,Math.min(b*.46,.025),.010,frame,x,y,side*(Math.min(c,d)*.5+.009),"Acabamento travessa");}
 }
 // Small latch on the first central vertical member; fixed windows omit it.
 const rail=parts.slice(4).find(p=>p[1]>p[0]*3);
 if(rail){const x=rail[3],y=h*.44,z=.085;bevel(g,.035,.08,.015,metal,x,y,z,"Roseta");bevel(g,.018,.10,.026,metal,x,y-.025,z+.019,"Trinco arredondado");}
 return g;
}
function enhanceHD(id,o){
 o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),w=b.max.x-b.min.x,h=b.max.y-b.min.y,frame=o.children.find(x=>/moldura/.test(x.material.name))?.material;
 if(!frame)throw Error("No frame "+id);const seal=new THREE.MeshStandardMaterial({name:"porta_friso",color:0x74787b,roughness:.86});
 for(const side of [-1,1]){const z=side===1?b.max.z+.003:b.min.z-.003;
  if(id.includes('_round_')){const outer=Math.min(w,h)*.5-.009,inner=outer-.014;
   if(inner>0)add(o,new THREE.RingGeometry(inner,outer,96),frame,0,h/2,z,"Guarnicao circular").rotation.y=side<0?Math.PI:0;
   const gl=o.children.find(x=>x.material.name==="vidro_transparente");if(gl){const a=new THREE.Box3().setFromObject(gl),r=Math.min(a.max.x-a.min.x,a.max.y-a.min.y)*.5;const ring=add(o,new THREE.RingGeometry(r-.005,r+.002,96),seal,0,h/2,side*.013,"Junta circular");ring.rotation.y=side<0?Math.PI:0;}
  }else{rectangle(o,w,h,z,.012,.013,frame);rectangle(o,w,h,side*.014,.044,.007,seal);}
 }
 return o;
}
// Bounds of slot 0, measured from the 23 numbered Windows exports.
const importedWindows={
 "obj2_f38e68ce92c477ef081c": {"shape":"ellipse","frame":"Material","centerX":-0.0030086,"bottom":0.071321,"front":0.0422579,"width":1.3155275,"height":1.3155278},
 "obj2_8855e8f84f093707518f": {"shape":"ellipse","frame":"Material","centerX":-0.0030198,"bottom":0.0713209,"front":0.0422731,"width":1.3155104,"height":1.3154984},
 "obj2_6a45843d73a766360b99": {"shape":"ellipse","frame":"Material","centerX":-0.0030198,"bottom":0.0713209,"front":0.0422883,"width":1.3155104,"height":1.3154984},
 "obj2_53118825d2dd38b7847c": {"frame":"Material","centerX":0.00797,"bottom":0.6561266,"front":0.0411997,"width":1.2169663,"height":1.7772203},
 "obj2_bf086f1c5c7b30337c4d": {"frame":"Material","centerX":0.0429112,"bottom":0.1220515,"front":0.1177406,"width":3.3112301,"height":2.7574745},
 "obj2_64bf37de0ed2754cf5a4": {"frame":"Material","centerX":0.0091493,"bottom":0.1287648,"front":0.1136194,"width":2.7747742,"height":1.774351},
 "obj2_ac4813db3c8604518c39": {"frame":"Material","centerX":-0.0100425,"bottom":0.1287332,"front":0.1171191,"width":1.5634186,"height":1.7743798},
 "obj2_c376046fdda6ead70265": {"frame":"Material","centerX":-0.002326,"bottom":0.1352304,"front":0.1045669,"width":1.4529207,"height":2.1923998},
 "obj2_d471f8762b56391e85cf": {"frame":"Material","centerX":0.0099012,"bottom":0.1551184,"front":0.1192179,"width":1.5634153,"height":1.7743372},
 "obj2_cb424970297c1acfa440": {"frame":"Material","centerX":0.0334036,"bottom":0.3269044,"front":0.1184589,"width":3.3111851,"height":2.7574703},
 "obj2_4d69ce5dba439f12e475": {"frame":"Material","centerX":0.0262315,"bottom":0.0932428,"front":0.0462124,"width":1.3100538,"height":1.3100551},
 "obj2_c5ad16b4858558f5169e": {"frame":"Material","centerX":0.0084402,"bottom":0.0752097,"front":0.047542,"width":1.1946303,"height":1.7856903},
 "obj2_f2ed1761ea9e9ff507f6": {"frame":"Material","centerX":0.0149369,"bottom":0.097983,"front":0.0420657,"width":1.7923963,"height":1.7389735},
 "obj2_8fafa09f1ba90c29d348": {"frame":"Material","centerX":0.0111029,"bottom":0.0270553,"front":0.0419536,"width":1.3778534,"height":0.7103781},
 "obj2_d8c5af269c1cce3b9604": {"frame":"Material","centerX":0.0209532,"bottom":0.0742829,"front":0.0475012,"width":1.317502,"height":1.7411364},
 "obj2_e17f741b3988c4d11a76": {"frame":"Material","centerX":0.0209532,"bottom":0.1046264,"front":0.0436907,"width":1.3314621,"height":1.7595836},
 "obj2_98f690100bb6af5be503": {"frame":"Material","centerX":0.0209532,"bottom":0.0882496,"front":0.0416225,"width":1.331463,"height":1.7596145},
 "obj2_5b91454e53b89ddf1a98": {"frame":"Material","centerX":0.0213255,"bottom":0.1055534,"front":0.045759,"width":1.331463,"height":1.7595836},
 "obj2_830c53aa85a1eb81ba48": {"frame":"Material","centerX":0.0209532,"bottom":0.0882496,"front":0.0436907,"width":1.331463,"height":1.7596145},
 "obj2_b0a6b330aaec1b545b48": {"frame":"Material","centerX":-0.0121461,"bottom":0.3621929,"front":0.1184589,"width":1.1602776,"height":2.7574484},
 "obj2_10012e33474d71075021": {"frame":"FullTransparent","centerX":-0.0121461,"bottom":0.3621929,"front":0.1022763,"width":1.1602776,"height":2.7574484},
 "obj2_9afe85a0037d7e18ad11": {"shape":"ellipse","frame":"FullTransparent","centerX":-0.0030086,"bottom":0.071321,"front":0.0422579,"width":1.3155275,"height":1.3155278},
 "obj2_71879559abb6135bf93b": {"frame":"Black","centerX":0.0209532,"bottom":0.0755498,"front":0.1204049,"width":1.0962663,"height":1.7850449}
};
let exteriorTexture=null;
function addExterior(group,w,h,round=false){
 if(!exteriorTexture){
  exteriorTexture=new THREE.TextureLoader().load(global.EDS_WINDOW_VIEW);
  exteriorTexture.colorSpace=THREE.SRGBColorSpace;
  exteriorTexture.anisotropy=4;
 }
 const geo=round?new THREE.CircleGeometry(.5,64):new THREE.PlaneGeometry(1,1);
 geo.scale(w,h,1);

 const mat=new THREE.MeshBasicMaterial({map:exteriorTexture,color:0xffffff,toneMapped:false});
 mat.userData.furnitureHD=true;
 EDSWindowWeather.install(mat,geo);
 const pane=add(group,geo,mat,0,h/2,-.2,"Vista externa");
 pane.userData.windowExterior=true;
 pane.userData.exteriorUV=geo.getAttribute('uv').array.slice();
 const aspect=w/h, photoAspect=16/9;
 setExteriorView(pane,.5,.5,Math.min(1,aspect/photoAspect),Math.min(1,photoAspect/aspect));
}
function setExteriorView(pane,u,v,width,height){
 const signature=[u,v,width,height].map(x=>Math.round(x*10000)).join(',');
 if(pane.userData.exteriorView===signature)return;
 pane.userData.exteriorView=signature;
 const original=pane.userData.exteriorUV, uv=pane.geometry.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,u+(original[i*2]-.5)*width,v+(original[i*2+1]-.5)*height);
 uv.needsUpdate=true;
}
global.EDSWindow19={rebuild,enhanceHD,importedWindows,addExterior,setExteriorView};
})(typeof window==="undefined"?globalThis:window);
