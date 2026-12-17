(function(global){
"use strict";

const profiles=[
 {tint:[.66,.84,1.06], grade:[.67,.52,.19,0], air:[0,1,0,0]},
 {tint:[.50,.69,1.03], grade:[.58,.65,.11,0], air:[1,0,0,0]},
 {tint:[.42,.64,1.20], grade:[.20,.54,.05,0], air:[0,0,1,0]},
 {tint:[1,1,1], grade:[.93,.90,.04,.15], air:[0,0,0,0]},
 {tint:[1.06,1.00,.92], grade:[1.0,1.03,0,.36], air:[0,0,0,0]},
 {tint:[1.29,.74,.46], grade:[.91,.91,.04,.12], air:[0,0,0,1]}
];
const uniforms={
 edsViewTint:{value:new THREE.Vector3(...profiles[4].tint)},
 edsViewGrade:{value:new THREE.Vector4(...profiles[4].grade)},
 edsViewAir:{value:new THREE.Vector4(...profiles[4].air)},
 edsViewTime:{value:0},
 edsCityLights:{value:null}
};
let weather=null, lightMask=null;
function tick(now){
 uniforms.edsViewTime.value=(now/1000)%1200;
 if(!weather)return;
 const p=THREE.MathUtils.clamp((now-weather.start)/460,0,1);
 const blend=p*p*(3-2*p);
 for(const [name,from,to] of weather.values)uniforms[name].value.copy(from).lerp(to,blend);
 if(p===1)weather=null;
}
function select(index,custom=null,immediate=false){
 const profile=profiles[index]||profiles[4];
 const tint=new THREE.Vector3(...profile.tint);
 const grade=new THREE.Vector4(...profile.grade);
 const air=new THREE.Vector4(...profile.air);
 if(index===3&&custom){
  const sun=new THREE.Color(custom.color),neutral=new THREE.Color('#fff3d7');
  tint.set(.42+.58*sun.r/neutral.r,.42+.58*sun.g/neutral.g,.42+.58*sun.b/neutral.b);
  grade.x=THREE.MathUtils.clamp(.18+custom.sun*.28+custom.ambient*.8,.18,1.4);
  air.x=Number(custom.particles==='rain');
  air.y=Number(custom.particles==='snow');
  if(air.x||air.y){grade.x*=.75;grade.z=.14}
 }
 const now=performance.now();
 tick(now);
 const targets=[['edsViewTint',tint],['edsViewGrade',grade],['edsViewAir',air]];
 if(immediate){
  for(const [name,to] of targets)uniforms[name].value.copy(to);
  weather=null;
  return;
 }
 weather={start:now,values:targets.map(([name,to])=>[name,uniforms[name].value.clone(),to])};
}
function cityLights(){
 if(lightMask)return lightMask;
 const canvas=document.createElement('canvas');
 canvas.width=720;canvas.height=405;
 const g=canvas.getContext('2d');g.scale(.5,.5);
 g.fillStyle='black';g.fillRect(0,0,1440,810);
 // Warm windows aligned to the original exterior panorama.
 const windows=[
  [84,145,20,49],[91,284,21,44],[142,413,24,47],[313,276,28,55],
  [406,397,26,58],[523,269,25,54],[640,393,26,67],[418,167,22,36],
  [623,168,27,35],[657,537,23,52],[771,261,27,55],[831,395,24,59],
  [940,265,16,34],[1005,394,17,57],[1171,390,22,60],[1330,145,28,52],
  [1330,397,34,68],[1282,268,11,50],[1430,265,8,52]
 ];
 for(const [i,[x,y,w,h]] of windows.entries()){
  g.shadowBlur=8;g.shadowColor='#635232';g.fillStyle=i%4?'#afafaf':'#797979';
  g.fillRect(x,y,w,h);
  g.shadowBlur=0;g.fillStyle='#252525';
  g.fillRect(x+w*.46,y,2,h);g.fillRect(x,y+h*.48,w,2);
 }
 lightMask=new THREE.CanvasTexture(canvas);
 lightMask.minFilter=THREE.LinearFilter;
 lightMask.magFilter=THREE.LinearFilter;
 lightMask.generateMipmaps=false;
 return lightMask;
}

const effects=`
varying vec2 edsGlassUvVarying;
uniform vec3 edsViewTint;
uniform vec4 edsViewGrade;
uniform vec4 edsViewAir;
uniform float edsViewTime;
uniform sampler2D edsCityLights;
float edsWeatherHash(vec2 p){
 return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
}
float edsSnowLayer(vec2 uv,vec2 grid,float wind,float speed,float size){
 vec2 p=uv*grid+vec2(-edsViewTime*wind,edsViewTime*speed);
 vec2 cell=floor(p);
 float seed=edsWeatherHash(cell);
 vec2 center=vec2(.14+.72*seed+.06*sin(edsViewTime*1.9+seed*20.0),.2+.58*edsWeatherHash(cell+13.5));
 return (1.0-smoothstep(size*.28,size,length(fract(p)-center)))*(.26+.64*seed);
}
float edsRainLayer(vec2 uv,vec2 grid,float speed){
 vec2 p=vec2(uv.x+uv.y*.22,uv.y)*grid+vec2(0.0,edsViewTime*speed);
 vec2 cell=floor(p),local=fract(p);
 float seed=edsWeatherHash(cell+71.0);
 float x=.14+.72*seed;
 float y=.10+.36*edsWeatherHash(cell+21.0);
 return (1.0-smoothstep(.018,.083,abs(local.x-x)))*smoothstep(y,y+.14,local.y)*
  (1.0-smoothstep(y+.28,y+.48,local.y))*(.35+.65*seed);
}
vec3 edsWeatherColor(vec3 source,vec2 uv){
 float luminance=dot(source,vec3(.2126,.7152,.0722));
 float rain=edsViewAir.x,snow=edsViewAir.y,night=edsViewAir.z,sunset=edsViewAir.w;
 float sky=smoothstep(.03,.23,source.b-source.r)*smoothstep(.66,.93,uv.y);
 float cloud=sin(uv.x*17.0+uv.y*6.0-edsViewTime*.12)*sin(uv.x*32.0+uv.y*13.0-edsViewTime*.16);
 vec3 rgb=mix(vec3(luminance),source,edsViewGrade.y)*edsViewTint*edsViewGrade.x;
 rgb=mix(rgb,vec3(.28,.37,.48),edsViewGrade.z*(.40+.48*sky));
 rgb+=sky*cloud*(.035*edsViewGrade.w+.027*sunset);
 rgb=mix(rgb,vec3(.75,.27,.075)*(.83+.17*cloud),.43*sunset*sky);
 if(night>.001){
  float lights=texture2D(edsCityLights,uv).r;
  rgb+=night*lights*(.72+.07*sin(edsViewTime*.8+uv.x*17.0))*vec3(1.0,.60,.23);
 }
 if(snow>.001){
  float foliage=smoothstep(.0,.13,source.g-source.b)*(1.0-smoothstep(.16,.54,uv.y));
  rgb=mix(rgb,vec3(.65,.74,.84)*(luminance*.45+.48),snow*foliage*.57);
  float edge=.030+.018*sin(edsGlassUvVarying.x*68.0)+.010*sin(edsGlassUvVarying.x*119.0+1.7);
  float frost=1.0-smoothstep(edge*.48,edge+.022,edsGlassUvVarying.y);
  rgb=mix(rgb,vec3(.74,.84,.94),snow*frost*.92);
  float flakes=edsSnowLayer(uv,vec2(105.0,65.0),3.5,6.2,.16)+
   edsSnowLayer(uv,vec2(62.0,38.0),5.0,11.0,.20);
  rgb=mix(rgb,vec3(.88,.94,1.0),min(flakes*snow,.86));
 }
 if(rain>.001){
  float streaks=edsRainLayer(uv,vec2(155.0,43.0),43.0)+
   .6*edsRainLayer(uv,vec2(96.0,27.0),35.0);
  vec2 drops=edsGlassUvVarying*vec2(25.0,16.0)+vec2(0.0,edsViewTime*1.8);
  vec2 grid=floor(drops);
  float seed=edsWeatherHash(grid+47.0);
  vec2 bead=fract(drops)-vec2(.15+.7*seed,.28+.40*edsWeatherHash(grid+41.0));
  float drop=(1.0-smoothstep(.08,.21,length(bead*vec2(1.15,.78))))*smoothstep(.32,.83,seed);
  float highlight=drop*smoothstep(-.08,.12,bead.y);
  rgb=mix(rgb,rgb*.64,drop*.42*rain);
  rgb=mix(rgb,vec3(.74,.85,.98),clamp((streaks*.49+highlight*.64)*rain,0.0,.82));
 }
 return rgb;
}
`;
function install(material,geometry){
 geometry.setAttribute('edsGlassUV',geometry.getAttribute('uv').clone());
 uniforms.edsCityLights.value=cityLights();
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='attribute vec2 edsGlassUV;\nvarying vec2 edsGlassUvVarying;\n'+shader.vertexShader.replace(
   '#include <uv_vertex>','#include <uv_vertex>\nedsGlassUvVarying=edsGlassUV;'
  );
  shader.fragmentShader=effects+shader.fragmentShader.replace(
   '#include <map_fragment>',
   '#include <map_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb=edsWeatherColor(diffuseColor.rgb,vMapUv);\n#endif'
  );
 };
 material.customProgramCacheKey=()=> 'eds-window-weather-v1';
}
global.EDSWindowWeather={install,select,tick};
})(window);
