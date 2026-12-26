import { T } from '../craft.js'

// Optional real-time finishing pass for the 3D scenes. The saved models retain
// their baked lighting and material colours independently of this pass.
// One half-resolution buffer holds screen-space contact and soft highlights.
// No screen or depth data from one room is reused in a different room.
const vertexShader = `
 varying vec2 vUv;
 void main(){
  vUv=uv;
  gl_Position=vec4(position.xy,0.0,1.0);
 }
`
const gather = `
 varying vec2 vUv;
 uniform sampler2D depthMap;
 uniform sampler2D frame;
 uniform vec2 invSize;
 uniform vec2 lens;
 uniform vec2 clip;
 vec3 positionAt(vec2 uv){
  float d=texture2D(depthMap,uv).r;
  float depth=clip.x*clip.y/(clip.y+d*(clip.x-clip.y));
  return vec3(lens*(uv*2.-1.),-1.)*depth;
 }
 vec3 shorter(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
 void main(){
  vec3 center=positionAt(vUv);
  vec2 dx=vec2(invSize.x,0.),dy=vec2(0.,invSize.y);
  vec3 right=shorter(positionAt(vUv+dx)-center,center-positionAt(vUv-dx));
  vec3 above=shorter(positionAt(vUv+dy)-center,center-positionAt(vUv-dy));
  vec3 n=normalize(cross(right,above));
  float radius=.59;
  vec2 screenRadius=clamp(radius/(-2.*center.z*lens),invSize*3.,invSize*64.);
  float theta=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.283;
  vec2 unit=vec2(cos(theta),sin(theta));
  float total=0.;
  vec3 light=vec3(0.);
  for(int i=0;i<16;i++){
   float u=(float(i)+.87)/16.;
   vec2 uv=vUv+screenRadius*unit*(.065+u*u*.935);
   vec3 dir=positionAt(uv)-center;
   float len=length(dir);
   float diff=max(0.,dot(n,dir)/(len+.001)-.103);
   total+=diff*(1.-smoothstep(.028,radius,len));
   vec3 c=texture2D(frame,vUv+unit*invSize*mix(1.,28.,u*u)).rgb;
   light+=c*smoothstep(.44,.932,dot(c,vec3(.299,.587,.114)));
   unit=mat2(-.73737,.67549,-.67549,-.73737)*unit;
  }
  float contact=clamp(total*.22,0.,.81)*(1.-smoothstep(30.,54.,-center.z));
  gl_FragColor=vec4(light/16.,contact);
 }
`
const composite = `
 varying vec2 vUv;
 uniform sampler2D frame;
 uniform sampler2D scatter;
 uniform vec2 invSize;
 uniform float room;
 void main(){
  vec2 uv=vUv;
  vec4 soft=texture2D(scatter,uv)*.27;
  for(int i=0;i<8;i++){
   float a=float(i)*.785398;
   soft+=.09125*texture2D(scatter,uv+vec2(cos(a),sin(a))*invSize*2.8);
  }
  vec3 c=texture2D(frame,uv).rgb;
  vec2 edge=(vUv-.5)*2.;
  float vignette=1.-.233*dot(edge,edge);
  float light=smoothstep(.31,.837,dot(c,vec3(.28,.6,.12)));
  vec3 dark=mix(vec3(.79,.93,1.067),vec3(.93,.913,1.015),room);
  c=mix(c*dark,c,smoothstep(.013,.274,max(max(c.r,c.g),c.b)));
  c*=1.-soft.a*vec3(.78,.856,.805)*(1.-light*.795);
  c*=mix(vignette,1.,light*.812);
  c+=soft.rgb*vec3(.223,.168,.131);
  c=pow(max(c,vec3(.0001)),vec3(1.026));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }
`

export function presentation(gl) {
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const input = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, gl.capabilities.maxSamples),
    depthTexture: depth,
    colorSpace: T.SRGBColorSpace,
  })
  const half = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    frame: { value: input.texture },
    depthMap: { value: depth },
    scatter: { value: half.texture },
    invSize: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    room: { value: 0 },
  }
  const pass = (fragmentShader) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    })
  const filter = pass(gather),
    grade = pass(composite)
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), filter)
  quad.frustumCulled = false
  scene.add(quad)
  const size = new T.Vector2()
  return {
    render(world, cam, indoors = false) {
      const previous = gl.getRenderTarget()
      gl.getDrawingBufferSize(size)
      input.setSize(size.x, size.y)
      half.setSize(Math.ceil(size.x * 0.5), Math.ceil(size.y * 0.5))
      uniforms.invSize.value.set(1 / size.x, 1 / size.y)
      uniforms.lens.value.set(1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5])
      uniforms.clip.value.set(cam.near, cam.far)
      uniforms.room.value = indoors ? 1 : 0
      gl.setRenderTarget(input)
      gl.render(world, cam)
      quad.material = filter
      gl.setRenderTarget(half)
      gl.render(scene, camera)
      quad.material = grade
      gl.setRenderTarget(previous)
      gl.render(scene, camera)
    },
    dispose() {
      filter.dispose()
      grade.dispose()
      input.dispose()
      half.dispose()
      quad.geometry.dispose()
    },
  }
}
