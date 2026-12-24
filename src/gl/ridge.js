import * as THREE from 'three'

const VERT = /* glsl */ `
uniform vec2 uRes; uniform float uTime, uNoise, uClarity, uTop, uBottom, uAmp, uMouseE, uPulse, uLine, uScroll;
uniform vec2 uMouse;
varying float vR; varying float vH;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float envl(float x){ return smoothstep(-1.0,-.35,x)*smoothstep(1.0,.35,x); }

void main(){
  float x01 = position.x, r = position.y, side = position.z;
  float x = x01*2.-1.;
  float fieldW = uRes.x*1.16;
  float px = (x01-.5)*fieldW + uRes.x*.5;
  float y0 = mix(uTop, uBottom, r);
  float t = uTime;

  float nz  = noise(vec2(x*4.2 + r*17.3, r*3. + t*.30));
  float nz2 = noise(vec2(x*11. - r*9.,  r*5. - t*.55));
  float n = (nz*.7 + nz2*.3 - .5)*2.;

  // loose lines settle into stacked folds: every diagonal rises 3 for a run of 4
  float halfW = clamp(uRes.x*.125, 64., 240.);
  float tri = abs(fract(px/(halfW*2.)+uPulse*.5)*2.-1.);
  float fold = (tri-.5)*halfW*.75/uRes.y;
  float swell = .5+.5*sin(t*.45 - r*2.6 + x*1.3);
  float pcx = sin(t*.33)*.7 + uPulse;
  float h = n*uNoise*.15*envl(x)*uAmp + fold*uClarity*(.86+.14*swell);

  vec2 pp = vec2(px, y0);
  float dm = length((pp - uMouse)/vec2(uRes.y*.26));
  float md = exp(-dm*dm)*uMouseE;
  h += (noise(vec2(x*16.+t*2.2, r*9.-t))-.5)*md*.34 + md*.045;

  float ypx = y0 - h*uRes.y;
  if(side > .5) ypx += uRes.y*.075;   // the last sheet ends in a fold, not a straight cut
  ypx -= uScroll;

  vec2 ndc = vec2(px/uRes.x*2.-1., 1.-ypx/uRes.y*2.);
  float z = mix(.92,-.92,r) - uLine*.0016;
  gl_Position = vec4(ndc, z, 1.);
  vR = r; vH = exp(-pow((x-pcx-(r-.5)*.5)*2.6,2.))*uClarity;
}`

const FRAG_FILL = /* glsl */ `uniform vec3 uBg; void main(){ gl_FragColor = vec4(uBg,1.); }`
const FRAG_LINE = /* glsl */ `
uniform vec3 uInk; uniform vec3 uHot; uniform float uAlpha, uFlat; varying float vR; varying float vH;
void main(){
  float shade = mix(.16,.92,vR);
  float hot = smoothstep(.45,.95,vH);
  vec3 c = mix(uInk*mix(shade,1.,uFlat), uHot, hot);
  gl_FragColor = vec4(c, mix(mix(.5,.25+.75*vR,uFlat),1.,hot)*uAlpha);
}`

export class Ridge {
  constructor({ rows = 64, cols = 240 } = {}) {
    this.rows = rows; this.cols = cols
    const shared = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 }, uNoise: { value: 1 }, uClarity: { value: 0.1 },
      uTop: { value: 0 }, uBottom: { value: 0 }, uAmp: { value: 1 },
      uMouseE: { value: 0 }, uMouse: { value: new THREE.Vector2(-9999, -9999) },
      uPulse: { value: 0 }, uScroll: { value: 0 },
    }
    this.u = shared

    // fill (occluding strips)
    const fp = new Float32Array(rows * cols * 2 * 3)
    let k = 0
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c / (cols - 1), y = r / (rows - 1)
      fp[k++] = x; fp[k++] = y; fp[k++] = 0
      fp[k++] = x; fp[k++] = y; fp[k++] = 1
    }
    const fi = []
    for (let r = rows - 1; r >= 0; r--) for (let c = 0; c < cols - 1; c++) {
      const a = (r * cols + c) * 2
      fi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
    }
    const fg = new THREE.BufferGeometry()
    fg.setAttribute('position', new THREE.BufferAttribute(fp, 3))
    fg.setIndex(fi)

    // lines
    const lp = new Float32Array(rows * cols * 3)
    k = 0
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      lp[k++] = c / (cols - 1); lp[k++] = r / (rows - 1); lp[k++] = 0
    }
    const li = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - 1; c++) li.push(r * cols + c, r * cols + c + 1)
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3))
    lg.setIndex(li)

    this.fillMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG_FILL,
      uniforms: { ...shared, uLine: { value: 0 }, uBg: { value: new THREE.Color('#121211') } },
      side: THREE.DoubleSide,
    })
    this.lineMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG_LINE,
      uniforms: {
        ...shared, uLine: { value: 1 }, uAlpha: { value: 1 }, uFlat: { value: 0 },
        uInk: { value: new THREE.Color('#FFFFFF') }, uHot: { value: new THREE.Color('#FF501E') },
      },
      transparent: true,
    })
    const fill = new THREE.Mesh(fg, this.fillMat)
    const lines = new THREE.LineSegments(lg, this.lineMat)
    fill.frustumCulled = lines.frustumCulled = false
    fill.renderOrder = 0; lines.renderOrder = 1
    this.group = new THREE.Group()
    this.group.add(fill, lines)
    this.geos = [fg, lg]
  }

  resize(W, H, mobile) {
    this.u.uRes.value.set(W, H)
    this.u.uTop.value = H * (mobile ? 0.68 : 0.50)
    this.u.uBottom.value = H * (mobile ? 0.97 : 0.93)
    this.u.uAmp.value = mobile ? 0.5 : 0.86
  }

  /** on an Ember page: Ember sheets, white lines, Ink where the light passes */
  ember() { this.fillMat.uniforms.uBg.value.set('#FF501E'); this.lineMat.uniforms.uInk.value.set('#FFFFFF'); this.lineMat.uniforms.uHot.value.set('#121211'); this.lineMat.uniforms.uFlat.value = 1 }

  dispose() {
    this.geos.forEach((g) => g.dispose())
    this.fillMat.dispose(); this.lineMat.dispose()
  }
}
