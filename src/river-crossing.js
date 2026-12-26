import { T, group, material, box, cyl, line, ball, batch, random, sin, cos, TAU, PI } from './craft.js'

// Only the river moves. The deck, people's feet, aim circles and mouse ray share one floor.
function current(parent) {
  const water = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, dusk: { value: 0 } },
    vertexShader: `
      uniform float time;
      varying vec2 river;
      void main(){
        vec3 p = position;
        river = p.xz;
        p.y += .045*sin(p.z*2.+time*1.6+p.x*.5) + .035*sin(p.x*1.15-time*1.9);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 river;
      uniform float time;
      uniform float dusk;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
      }
      void main(){
        vec2 p = river;
        float t = time;
        float w = noise(vec2(p.x*.91+t*.86,p.y*6.2+sin(p.x*.75-t*.88)*.6-t*.52));
        float swell = noise(vec2(p.x*.66+t*.68,p.y*2.9+t*.28));
        float n = w*.61+swell*.39;
        vec3 color=mix(vec3(.019,.133,.244),vec3(.043,.38,.50),swell);
        color = mix(color,vec3(.115,.25,.445),smoothstep(4.,20.,-p.y));
        color *= .79+.4*w;
        color = mix(color,color*vec3(.47,.52,.77),dusk);
        float band = smoothstep(.66,.8,n);
        color += band * vec3(.28,.48,.46);
        float lantern = .5+.5*sin(p.x*1.22+w*3.+t*.37);
        float shimmer = (smoothstep(.58,.73,w)*.45+band)*smoothstep(.53,1.,lantern)*smoothstep(5.,14.,-p.y);
        color += shimmer*vec3(1.25,.58,.22);
        // The bow parts the current to either side. Foam widens and fades aft.
        float aft = clamp((7.4-p.x)/16.,0.,1.);
        float edge = abs(p.y) - (3.92+aft*1.85-2.65*smoothstep(5.,8.8,p.x));
        float foam = (1.-smoothstep(.05, .54+aft,abs(edge+w*.6-.27)))
                    *smoothstep(.22,.79,n)*(1.-smoothstep(7.25,8.65,p.x));
        color += foam*vec3(.65,1.1,1.);
        gl_FragColor=vec4(mix(color, vec3(.52,.51,.56),smoothstep(18.,33.,-p.y)),1.);
        #include <colorspace_fragment>
      }`,
  })
  const floor = new T.PlaneGeometry(125, 86, 92, 100).rotateX(-PI / 2)
  const sea = new T.Mesh(floor, water)
  sea.position.y = -1.27
  parent.add(sea)
  return water.uniforms
}

const enamel = 0x375d79
const windowGold = material(0xffc372, 'matte', { emissive: 0xff9441, emissiveIntensity: 0.84 })
function bank(parent) {
  const shore = group(parent, 0, -1.27, -24)
  const rnd = random(430)
  const colors = [0x476883, 0x60798c, 0x385576, 0x455c86, 0x667d9f]
  box(shore, 0x4e6382, 0, 0.51, -2.51, 64, 1.48, 2.18)
  for (let i = 0; i < 41; i++) {
    const x = -31.23 + 1.561 * i
    const z = rnd() * 1.4 - 1.8
    const h = 1.65 + rnd() ** 2 * 3.42
    box(shore, colors[i % 5], x, h / 2, z, 1.54, h, 1.4)
    if (i % 3 === 0) box(shore, enamel, x, h, z, 0.95, 0.55, 1)
    for (let r = 1; r < h - 0.15; r += 0.58)
      for (let k = -1; k <= 1; k++)
        if (rnd() > 0.55) box(shore, windowGold, x + k * 0.38, r, z + 0.72, 0.2, 0.28, 0.028)
    ball(shore, i % 2 ? 0x225269 : 0x244659, x, 0.45, 0.8, 1.21, 0.57 + rnd() * 0.76, 0.86, 9)
  }
  const pier = group(shore, 0, 0, 6)
  const steel = 0x5e7790
  for (let i = -4; i <= 4; i++) {
    const x = i * 8
    box(pier, 0x4d657c, x, 0.95, 0, 0.62, 1.95, 0.75)
    box(pier, 0x9b837d, x, 0.21, 0, 1, 0.5, 1.06)
    box(pier, 0xc4aa8d, x, 1.63, 0, 1.14, 0.32, 0.68)
    if (i === 4) break
    box(pier, steel, x + 4, 1.94, 0, 8.05, 0.32, 0.7)
    box(pier, windowGold, x + 4, 2.12, 0.34, 8, 0.055, 0.055)
    const coords = []
    for (let k = 0; k <= 8; k++) {
      const arc = 1.56 * sin((PI * k) / 8)
      coords.push([x + k, 2.14 + arc, 0.2])
      if (k > 0 && k < 8) box(pier, steel, x + k, 2.1 + arc / 2, 0.18, 0.057, arc, 0.065)
      ball(pier, windowGold, x + k, 2.24 + arc, 0.27, 0.078, 0.078, 0.078, 8)
    }
    line(pier, 0xbb7562, coords, 0.096)
  }
  return batch(shore)
}

function skiff(parent) {
  const root = group(parent)
  ball(root, 0x183d56, 0, 0, 0, 1.25, 0.3, 0.42, 14)
  box(root, 0xeee2b8, 0, 0.32, 0, 2.08, 0.28, 0.72, 0.09)
  box(root, 0xa0453d, -0.04, 0.68, 0, 1.65, 0.52, 0.59, 0.06)
  box(root, 0x385878, -0.04, 0.95, 0, 1.85, 0.14, 0.88, 0.065)
  for (let i = -2; i <= 2; i++) box(root, windowGold, i * 0.32, 0.67, 0.3, 0.22, 0.27, 0.03)
  cyl(root, enamel, -0.51, 1.1, 0, 0.17, 0.54)
  cyl(root, 0xf36242, -0.51, 1.34, 0, 0.19, 0.16)
  return batch(root)
}
export function makeRiver(parent) {
  const uniforms = current(parent)
  const spans = [bank(parent)]
  for (const i of [1, 2]) {
    spans[i] = spans[0].clone()
    parent.add(spans[i])
  }
  const boats = [skiff(parent), skiff(parent)]
  const streaks = []
  const rnd = random(7)
  const foam = new T.MeshBasicMaterial({ color: 0xddfbf5 })
  for (let i = 0; i < 32; i++) {
    const wake = ball(parent, foam, 0, 0, 0, rnd() * 0.52 + 0.08, 0.036, 0.04, 8)
    wake.castShadow = false
    streaks.push([wake, rnd(), rnd() * 0.74])
  }
  // Reflections and shore scroll at different speeds, without animating the input plane.
  return (time, late, elapsed) => {
    uniforms.time.value = time
    uniforms.dusk.value = late ? 1 : 0
    spans.forEach((o, i) => {
      o.position.x = -(((time * 0.67 + 32) % 64) - 32) + (i - 1) * 64
    })
    boats.forEach((o, i) => {
      const direction = i ? -1 : 1
      o.position.set(
        direction * (((time * (i ? 1.28 : 1.65) + 30 + i * 5) % 42) - 21),
        -1.19 + 0.073 * sin(time * 2 + i),
        -10.5 - i * 3.33
      )
      o.rotation.y = i * PI
      o.rotation.z = 0.042 * cos(time + i)
    })
    streaks.forEach(([o, offset, spread], i) => {
      const f = (offset + time * 0.23) % 1
      const x = 7.8 - f * 19
      const z = (i % 2 ? 1 : -1) * (1.66 + 2.24 * Math.min(1, f * 5.25) + spread + f * 1.7)
      o.position.set(x, -1.18 + sin(TAU * f * 5) * 0.06, z)
      o.scale.z = sin(PI * f) * 0.078
      o.visible = elapsed > 0.5
    })
  }
}
