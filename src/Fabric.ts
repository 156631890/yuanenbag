// One reusable offscreen context, shared by the editor and proof exporter.
const vertex=`#version 300 es
precision highp float;
uniform vec4 bag, camera, shape;
uniform int side; uniform float scaleFactor;
out vec2 uv;
out vec3 p;
void main(){
 int row=gl_VertexID/196, id=clamp(gl_VertexID%196-1,0,193), col=id/2;
 uv=vec2(float(col),float(row+id%2))/96.;
 float w=bag.x,d=bag.y,h=bag.z,r=bag.w;
 float s=uv.x*2.-1.,t=uv.y;
 float width=side<2?w:d,depth=side<2?d:w;
 float curve=sin(t*3.14159265), edge=pow(abs(s),5.);
 float hand=exp(-pow(abs(abs(s)-.51)*9.,2.))*sin(t*30.)*exp(-t*10.);
 float seam=sin(s*37.+t*13.+sin(t*17.))*edge+sin(t*55.+s*13.)*pow(t,6.);
 float spread=shape.x*min(min(w,d),h-r);
 float swell=curve*(1.-s*s)*.056+(seam*.008+hand*.016)*(1.-edge)*smoothstep(0.,.08,t);
 if(side>=2 && shape.y>0.){
  float fold=clamp((t-shape.z)/(1.-shape.z),0.,1.);
  swell-=.11*exp(-abs(abs(s)-fold)*5.)*curve*(1.-edge);
 }
 float u=s*(width*.5+spread*curve*(.012-.046*edge));
 float z=depth*.5+spread*(swell-.034*edge*curve);
 float y=mix(r,h,t)+spread*(.012*sin(s*4.)*curve-.025*edge*t*t);
 if(side%2==1){u=-u;z=-z;}
 if(side>=2){float tmp=u;u=z;z=-tmp;}
 float cs=camera.x,sn=camera.y,cb=camera.z,sb=camera.w;
 float q=u*sn+z*cs;
 y-=(h-shape.w)*.5;
 p=vec3(u*cs-z*sn,-y*cb-q*sb,q*cb-y*sb);
 gl_Position=vec4(p.xy*scaleFactor/450.,-p.z/3000.,1.);
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
in vec3 p;
out vec4 result;
uniform sampler2D fabric;
uniform int finish;
void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(n.z<0.)n=-n;
 vec3 l=normalize(vec3(-.5,.8,.92)),v=vec3(0,0,1);
 vec3 tex=texture(fabric,uv).rgb;
 vec2 delta=1./vec2(textureSize(fabric,0));
 float gx=texture(fabric,uv+vec2(delta.x,0)).g-texture(fabric,uv-vec2(delta.x,0)).g;
 float gy=texture(fabric,uv+vec2(0,delta.y)).g-texture(fabric,uv-vec2(0,delta.y)).g;
 n=normalize(n+vec3(clamp(vec2(gx,gy),-.12,.12),0.)*(finish==0?.51:.21));
 float rough=finish==0?.88:finish==1?.46:.34;
 float nh=max(dot(n,normalize(l+v)),0.);
 float a=rough*rough;
 float a2=a*a;
 float den=nh*nh*(a2-1.)+1.;
 float spec=a2/(3.14159*den*den);
 float fresnel=.04+.96*pow(1.-clamp(n.z,0.,1.),5.);
 float softbox=pow(max(dot(n,normalize(vec3(.54,.1,.85))),0.),18.);
 float diffuse=.68+.33*max(dot(n,l),0.)+.055*n.y;
 float ao=1.-.12*exp(-uv.y*19.)-.11*pow(uv.y,7.);
 vec3 paint=tex*diffuse*ao+min(.32,spec*fresnel*.4)+softbox*(1.-rough)*.21;
 result=vec4(paint,1.);
}`
function create(){
 const c=document.createElement('canvas');c.width=c.height=900
 const g=c.getContext('webgl2',{alpha:true,antialias:true})
 if(!g)return
 const program=g.createProgram()!
 for(const [i,source] of [vertex,fragment].entries()){
  const shader=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER)!
  g.shaderSource(shader,source);g.compileShader(shader)
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader)||'Shader')
  g.attachShader(program,shader)
 }
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))return
 g.useProgram(program);g.enable(g.DEPTH_TEST)
 const loc=(s:string)=>g.getUniformLocation(program,s)
 const textures=Array.from({length:4},()=>g.createTexture())
 const last:HTMLCanvasElement[]=[]
 return (ctx:CanvasRenderingContext2D,skins:HTMLCanvasElement[],bag:number[],camera:number[],shape:number[],scale:number,finish:number)=>{
  if(g.isContextLost())return false
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  g.uniform4fv(loc('bag'),bag);g.uniform4fv(loc('camera'),camera);g.uniform4fv(loc('shape'),shape)
  g.uniform1f(loc('scaleFactor'),scale);g.uniform1i(loc('finish'),finish)
  for(let i=0;i<4;i++){
   if([camera[0],-camera[0],camera[1],-camera[1]][i]<.0001)continue
   g.bindTexture(g.TEXTURE_2D,textures[i])
   if(last[i]!==skins[i]){
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,skins[i]);last[i]=skins[i]
   }
   g.uniform1i(loc('side'),i)
   g.drawArrays(g.TRIANGLE_STRIP,0,96*196)
  }
  ctx.drawImage(c,0,0)
  return true
 }
}
let painter:ReturnType<typeof create>|null=null
export function fabricMesh(...args:Parameters<NonNullable<ReturnType<typeof create>>>){
 try{
  if(painter===null)painter=create()
  return painter?.(...args)
 }catch{painter=undefined;return false}
}
