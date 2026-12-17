/* EDS original real-time graphics pipeline. No third-party game assets. */
(function(global){
"use strict";
const V="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}";
const lum="float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}";
function makeMaterial(uniforms,fragmentShader){return new THREE.ShaderMaterial({uniforms,vertexShader:V,fragmentShader,depthWrite:false,depthTest:false,transparent:false,blending:THREE.NoBlending,toneMapped:false});}
const common="varying vec2 vUv;"+lum;
const displaySaturation=1.18;
const extract=common+"uniform sampler2D tColor;void main(){vec4 c=texture2D(tColor,vUv);float m=max(max(c.r,c.g),c.b);float f=smoothstep(.85,1.8,m);gl_FragColor=vec4(c.rgb*f,0.0);}";
const blur=common+"uniform sampler2D tInput;uniform vec2 stepUV;void main(){vec3 c=texture2D(tInput,vUv).rgb*.227027;c+=(texture2D(tInput,vUv+stepUV*1.384615).rgb+texture2D(tInput,vUv-stepUV*1.384615).rgb)*.316216;c+=(texture2D(tInput,vUv+stepUV*3.230769).rgb+texture2D(tInput,vUv-stepUV*3.230769).rgb)*.070270;gl_FragColor=vec4(c,0.0);}";
const depthSurface=`
uniform sampler2D tDepth;uniform mat4 invProjection;uniform vec2 texel;uniform vec3 viewUp;
vec3 viewPosition(vec2 uv,float d){vec4 p=invProjection*vec4(uv*2.0-1.0,d*2.0-1.0,1.0);return p.xyz/p.w;}
vec3 receiverNormal(vec2 uv,vec3 p){
 vec2 x=vec2(texel.x,0.),y=vec2(0.,texel.y);
 vec3 a=viewPosition(uv+x,texture2D(tDepth,uv+x).r)-p,b=p-viewPosition(uv-x,texture2D(tDepth,uv-x).r);
 vec3 c=viewPosition(uv+y,texture2D(tDepth,uv+y).r)-p,e=p-viewPosition(uv-y,texture2D(tDepth,uv-y).r);
 vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(e.z)?c:e;
 vec3 n=cross(dx,dy);float lengthN=length(n);
 if(lengthN<.000001)return vec3(0.);
 n/=lengthN;
 return dot(n,-p)<0.?-n:n;
}
// Screen-space contact is applied to upward-facing receivers. Vertical walls keep their real shadows.
float contactReceiver(vec3 n){return smoothstep(.55,.85,dot(n,viewUp));}
`;
const ao=common+depthSurface+`
uniform float radius;uniform float projectionScale;
void main(){
 float d=texture2D(tDepth,vUv).r;
 if(d>=.999999){gl_FragColor=vec4(1.0);return;}
 vec3 p=viewPosition(vUv,d),n=receiverNormal(vUv,p);
 float receiver=contactReceiver(n);
 if(receiver<=0.){gl_FragColor=vec4(1.);return;}
 float px=clamp(radius*projectionScale/max(.1,-p.z),3.,44.);float acc=0.;
 for(int i=0;i<8;i++){
   float angle=float(i)*2.39996323+0.5;float ring=i<4?.43:1.;
   vec2 uv=vUv+vec2(cos(angle),sin(angle))*texel*px*ring;
   if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))continue;
   float dd=texture2D(tDepth,uv).r;if(dd>=.999999)continue;
   vec3 v=viewPosition(uv,dd)-p;float dist=length(v);
   float horizon=max(0.,dot(n,v)/max(.0001,dist)-.12);
   acc+=horizon*(1.-smoothstep(radius*.18,radius,dist));
 }
 float occlusion=clamp(1.-acc*.42*receiver,.52,1.);gl_FragColor=vec4(vec3(occlusion),1.);
}`;
const composite=common+depthSurface+`
uniform sampler2D tColor,tAO,tBloom;
uniform float aoAmount,bloomAmount,exposure,contrast,saturation,vignette,aa;
uniform vec3 tint;uniform float nearPlane,farPlane;
float linearDepth(float d){return nearPlane*farPlane/max(.0001,farPlane-d*(farPlane-nearPlane));}
float aoTap(vec2 uv,float z,inout float w){float dz=abs(linearDepth(texture2D(tDepth,uv).r)-z);float k=exp(-dz*14.);w+=k;return texture2D(tAO,uv).r*k;}
vec3 linearToSRGB(vec3 v){v=max(v,vec3(0.));return mix(12.92*v,1.055*pow(v,vec3(.4166667))-.055,step(vec3(.0031308),v));}
vec3 shoulder(vec3 c){
 float peak=max(max(c.r,c.g),c.b);
 const float knee=.76;
 const float headroom=1.-knee;
 if(peak<=knee)return c;
 float compressed=knee+headroom*(1.-exp(-(peak-knee)/headroom));
 return c*(compressed/peak);
}
vec3 gradeSaturation(vec3 c){
 float gray=luminance(c);
 float low=min(min(c.r,c.g),c.b),high=max(max(c.r,c.g),c.b);
 float limit=min(gray/max(gray-low,.0001),(1.-gray)/max(high-gray,.0001));
 return mix(vec3(gray),c,min(saturation,max(1.,limit)));
}
void main(){
 vec4 src=texture2D(tColor,vUv);float alpha=src.a;
 vec3 c=src.rgb/max(alpha,.0001);
 if(aa>.5&&alpha>.98){
  vec3 l=texture2D(tColor,vUv-vec2(texel.x,0.)).rgb,r=texture2D(tColor,vUv+vec2(texel.x,0.)).rgb;
  vec3 b=texture2D(tColor,vUv-vec2(0.,texel.y)).rgb,t=texture2D(tColor,vUv+vec2(0.,texel.y)).rgb;
  float lx=abs(luminance(l)-luminance(r)),ly=abs(luminance(b)-luminance(t));
  float edge=smoothstep(.07,.25,max(lx,ly));c=mix(c,lx>ly?(l+r)*.5:(b+t)*.5,edge*.18);
 }
 if(aoAmount>0.){
  float dep=texture2D(tDepth,vUv).r;
  if(dep<.999998){
   vec3 p=viewPosition(vUv,dep);
   float receiver=contactReceiver(receiverNormal(vUv,p));
   if(receiver>0.){
    float z=linearDepth(dep),w=1.;vec2 d=texel*1.5;
    float occ=texture2D(tAO,vUv).r;
    occ+=aoTap(vUv+vec2(d.x,0.),z,w)+aoTap(vUv-vec2(d.x,0.),z,w)+aoTap(vUv+vec2(0.,d.y),z,w)+aoTap(vUv-vec2(0.,d.y),z,w);
    c*=mix(1.,occ/w,aoAmount*receiver);
   }
  }
 }
 if(bloomAmount>0.)c+=texture2D(tBloom,vUv).rgb*bloomAmount*alpha;
 c*=exposure*tint;
 c=max(vec3(0.),c*(1.0+(contrast-1.0)*smoothstep(.015,.45,luminance(c))));
 vec2 p=vUv-.5;p.x*=1.15;
 c*=1.-vignette*smoothstep(.12,.69,length(p));
 c=gradeSaturation(linearToSRGB(shoulder(max(c,vec3(0.)))));
 gl_FragColor=vec4(clamp(c,0.,1.)*alpha,alpha);
}`;
function Pipeline(renderer){
 this.renderer=renderer;this.width=0;this.height=0;this.dead=false;this.failed=false;
 this.scene=new THREE.Scene();this.camera=new THREE.Camera();
 this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.quad.frustumCulled=false;this.scene.add(this.quad);
 this.hdr=renderer.capabilities.isWebGL2&&renderer.extensions.has("EXT_color_buffer_float");
 this.type=this.hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
 const texture=()=>({value:null});
 this.extract=makeMaterial({tColor:texture()},extract);
 this.blur=makeMaterial({tInput:texture(),stepUV:{value:new THREE.Vector2()}},blur);
 this.ao=makeMaterial({tDepth:texture(),invProjection:{value:new THREE.Matrix4()},texel:{value:new THREE.Vector2()},viewUp:{value:new THREE.Vector3()},radius:{value:.85},projectionScale:{value:1}},ao);
 this.final=makeMaterial({tColor:texture(),tDepth:texture(),tAO:texture(),tBloom:texture(),texel:{value:new THREE.Vector2()},invProjection:{value:new THREE.Matrix4()},viewUp:{value:new THREE.Vector3()},aoAmount:{value:.85},bloomAmount:{value:.12},exposure:{value:1},contrast:{value:1},saturation:{value:displaySaturation},vignette:{value:.10},aa:{value:1},tint:{value:new THREE.Color(1,1,1)},nearPlane:{value:.1},farPlane:{value:180}},composite);
 this.neutral=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.neutral.needsUpdate=true;
 this.black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);this.black.needsUpdate=true;
}
Pipeline.prototype.resize=function(w,h,useAO,useBloom){
 if(w===this.width&&h===this.height&&useAO===this.useAO&&useBloom===this.useBloom)return;
 for(const a of ["color","ambient","bright","blurred"])this[a]?.dispose();
 this.width=w;this.height=h;this.useAO=useAO;this.useBloom=useBloom;
 const halfW=Math.max(1,Math.ceil(w/2)),halfH=Math.max(1,Math.ceil(h/2)),qW=Math.max(1,Math.ceil(w/4)),qH=Math.max(1,Math.ceil(h/4));
 this.color=new THREE.WebGLRenderTarget(w,h,{type:this.type,depthBuffer:true,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 if(useAO){
  this.color.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  this.color.depthTexture.minFilter=this.color.depthTexture.magFilter=THREE.NearestFilter;
 }
 const make=(w,h,type)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 this.ambient=useAO?make(halfW,halfH,THREE.UnsignedByteType):null;
 this.bright=useBloom?make(qW,qH,this.type):null;this.blurred=useBloom?make(qW,qH,this.type):null;
 this.ao.uniforms.texel.value.set(1/w,1/h);this.final.uniforms.texel.value.set(1/w,1/h);
};
Pipeline.prototype.pass=function(m,target){const r=this.renderer;this.quad.material=m;r.setRenderTarget(target);r.render(this.scene,this.camera);};
Pipeline.prototype.render=function(scene,camera,options={}){
 const r=this.renderer;if(this.dead||this.failed||options.enabled===false||!r.capabilities.isWebGL2){r.render(scene,camera);return;}
 const size=r.getDrawingBufferSize(new THREE.Vector2());if(!size.x||!size.y)return;
 const last=r.getRenderTarget(),prev=r.autoClear,shadow=r.shadowMap.autoUpdate,shadowNeeds=r.shadowMap.needsUpdate;
 try{
 const useAO=options.ao!==false,useBloom=this.hdr&&options.bloom!==false;
 this.resize(size.x,size.y,useAO,useBloom);r.autoClear=true;r.setRenderTarget(this.color);r.render(scene,camera);
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;
 const a=this.ao.uniforms,f=this.final.uniforms;
 if(useAO){
  a.tDepth.value=this.color.depthTexture;
  a.invProjection.value.copy(camera.projectionMatrixInverse);
  a.viewUp.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);
  f.invProjection.value.copy(a.invProjection.value);f.viewUp.value.copy(a.viewUp.value);
  a.projectionScale.value=Math.abs(camera.projectionMatrix.elements[5])*size.y*.5;
  this.pass(this.ao,this.ambient);
 }
 if(useBloom){this.extract.uniforms.tColor.value=this.color.texture;this.pass(this.extract,this.bright);this.blur.uniforms.tInput.value=this.bright.texture;this.blur.uniforms.stepUV.value.set(1/this.bright.width,0);this.pass(this.blur,this.blurred);this.blur.uniforms.tInput.value=this.blurred.texture;this.blur.uniforms.stepUV.value.set(0,1/this.bright.height);this.pass(this.blur,this.bright);}
 f.tColor.value=this.color.texture;f.tDepth.value=this.color.depthTexture;f.tAO.value=useAO?this.ambient.texture:this.neutral;f.tBloom.value=useBloom?this.bright.texture:this.black;
 f.aoAmount.value=useAO?.91:0;f.bloomAmount.value=useBloom?.12:0;f.nearPlane.value=camera.near;f.farPlane.value=camera.far;
 f.exposure.value=options.exposure??1;f.contrast.value=options.contrast??1.02;f.saturation.value=options.saturation??displaySaturation;f.vignette.value=options.vignette??.085;f.aa.value=options.aa===false?0:1;f.tint.value.setRGB(...(options.tint||[1,1,1]));
 this.pass(this.final,last);
 }catch(e){this.failed=true;console.error("EDS graphics fallback",e);r.setRenderTarget(last);r.render(scene,camera);}
 finally{r.setRenderTarget(last);r.autoClear=prev;r.shadowMap.autoUpdate=shadow;if(shadowNeeds&&this.failed)r.shadowMap.needsUpdate=true;}
};
Pipeline.prototype.dispose=function(){this.dead=true;for(const a of ["color","ambient","bright","blurred","extract","blur","ao","final","neutral","black"])this[a]?.dispose();this.quad.geometry.dispose();};
function environment(renderer){
 const c=document.createElement("canvas");c.width=512;c.height=256;const g=c.getContext("2d");
 const grad=g.createLinearGradient(0,0,0,256);grad.addColorStop(0,"#a9b6c6");grad.addColorStop(.42,"#bcbab1");grad.addColorStop(.58,"#88827b");grad.addColorStop(1,"#454850");g.fillStyle=grad;g.fillRect(0,0,512,256);
 for(const [x,y,w,h,col] of [[72,48,72,112,"#e7e2d2"],[324,40,94,115,"#d2dce7"],[190,0,102,35,"#dfe0de"]]){g.fillStyle=col;g.fillRect(x,y,w,h);}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.mapping=THREE.EquirectangularReflectionMapping;
 const pmrem=new THREE.PMREMGenerator(renderer);pmrem.compileEquirectangularShader();const target=pmrem.fromEquirectangular(map);pmrem.dispose();map.dispose();return target;
}
function contactTexture(){
 const c=document.createElement("canvas");c.width=c.height=256;const ctx=c.getContext("2d"),im=ctx.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=Math.abs((x+.5)/128-1),v=Math.abs((y+.5)/128-1),d=Math.hypot(Math.max(0,u-.62),Math.max(0,v-.62));const a=Math.exp(-d*d*32)*Math.max(0,Math.min(1,(1-Math.max(u,v))*5));const i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.round(255*a);}
 ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
global.EDSGraphics={Pipeline,environment,contactTexture};
})(window);
