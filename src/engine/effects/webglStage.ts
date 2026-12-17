const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
uniform mat4 uMvp;
uniform vec2 uSize;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  vec4 pos = vec4(aPos.x * uSize.x, aPos.y * uSize.y, 0.0, 1.0);
  gl_Position = uMvp * pos;
}
`;

const CARD_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform float uFrontAspect;
uniform float uBackAspect;
uniform float uCardAspect;
uniform float uCornerRadius;
uniform float uBorderWidth;
uniform vec3 uBorderColor;
uniform float uSheen;
uniform float uShade;
uniform float uAlpha;
out vec4 fragColor;

vec2 coverUv(vec2 uv, float imgAspect, float boxAspect) {
  if (imgAspect > boxAspect) {
    float span = boxAspect / imgAspect;
    return vec2(0.5 + (uv.x - 0.5) * span, uv.y);
  } else {
    float span = imgAspect / boxAspect;
    return vec2(uv.x, (1.0 - span) * 0.66 + uv.y * span);
  }
}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
  vec2 p = (uv - 0.5) * vec2(uCardAspect, 1.0);
  vec2 halfBox = vec2(uCardAspect * 0.5, 0.5);
  float dist = sdRoundedBox(p, halfBox, uCornerRadius);
  float aa = 0.004;
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  if (mask <= 0.001) discard;

  vec3 photo;
  if (gl_FrontFacing) {
    vec2 fUv = clamp(coverUv(uv, uFrontAspect, uCardAspect), 0.0, 1.0);
    photo = texture(uFrontTex, fUv).rgb;
  } else {
    vec2 bUv = clamp(coverUv(uv, uBackAspect, uCardAspect), 0.0, 1.0);
    photo = texture(uBackTex, bUv).rgb;
  }

  // Metallic gold bevel rim when card is in 3D motion
  float rim = smoothstep(-uBorderWidth - aa, -uBorderWidth + aa, dist) * (1.0 - smoothstep(-aa, aa, dist));
  float diag = (uv.x * 0.7 + uv.y * 0.5) - uSheen;
  float spec = exp(-diag * diag * 42.0) * 0.24 * clamp(uBorderWidth * 80.0, 0.0, 1.0);

  vec3 col = mix(photo * uShade + vec3(spec, spec * 0.92, spec * 0.7), uBorderColor * 1.15, rim * 0.85);
  fragColor = vec4(col, mask * uAlpha);
}
`;

const FX_VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FX_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPrevTex;
uniform sampler2D uCurrTex;
uniform float uPrevAspect;
uniform float uCurrAspect;
uniform float uOutAspect;
uniform float uProgress;
uniform float uLocalT;
uniform float uScale;
uniform int uMode; // 0=whipPanBlur, 1=warpZoomSpin, 2=glitchRgbSlice, 3=kaleidoPrism, 4=liquidRipple, 5=ambientBg
out vec4 fragColor;

vec2 coverUv(vec2 uv, float imgAspect, float boxAspect) {
  if (imgAspect > boxAspect) {
    float span = boxAspect / imgAspect;
    return vec2(0.5 + (uv.x - 0.5) * span, uv.y);
  } else {
    float span = imgAspect / boxAspect;
    return vec2(uv.x, (1.0 - span) * 0.66 + uv.y * span);
  }
}

vec3 sampleCover(sampler2D tex, vec2 uv, float imgAspect, float scale) {
  vec2 zUv = 0.5 + (uv - 0.5) / max(0.25, scale);
  vec2 cUv = clamp(coverUv(zUv, imgAspect, uOutAspect), 0.001, 0.999);
  return texture(tex, cUv).rgb;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  float bell = sin(p * 3.14159265);

  if (uMode == 5) {
    // Fast 5-tap soft ambient backdrop for behind 3D cards
    vec3 sum = sampleCover(uCurrTex, vUv, uCurrAspect, 1.18);
    sum += sampleCover(uCurrTex, vUv + vec2(-0.025, -0.025), uCurrAspect, 1.18);
    sum += sampleCover(uCurrTex, vUv + vec2(0.025, -0.025), uCurrAspect, 1.18);
    sum += sampleCover(uCurrTex, vUv + vec2(-0.025, 0.025), uCurrAspect, 1.18);
    sum += sampleCover(uCurrTex, vUv + vec2(0.025, 0.025), uCurrAspect, 1.18);
    vec3 prevAvg = sampleCover(uPrevTex, vUv, uPrevAspect, 1.18);
    vec3 col = mix(prevAvg, sum * 0.2, p) * 0.34;
    fragColor = vec4(col, 1.0);
    return;
  }

  if (uMode == 0) {
    // whipPanBlur: fast anticipation pull + horizontal directional motion blur + RGB split
    float slide = p < 0.2 ? -0.06 * sin((p / 0.2) * 3.14159) : pow((p - 0.2) / 0.8, 0.55);
    float blurAmt = pow(bell, 1.3) * 0.045;
    float rgbSplit = bell * 0.016;
    vec3 col = vec3(0.0);
    const int SAMPLES = 9;
    for (int i = 0; i < SAMPLES; i++) {
      float f = (float(i) / float(SAMPLES - 1)) - 0.5;
      float xShift = slide + f * blurAmt * 2.5;
      if (xShift < 0.0 || p < 0.48) {
        vec2 uvPrev = vec2(fract(vUv.x + xShift), vUv.y);
        float r = sampleCover(uPrevTex, uvPrev + vec2(rgbSplit, 0.0), uPrevAspect, 1.05).r;
        float g = sampleCover(uPrevTex, uvPrev, uPrevAspect, 1.05).g;
        float b = sampleCover(uPrevTex, uvPrev - vec2(rgbSplit, 0.0), uPrevAspect, 1.05).b;
        col += vec3(r, g, b);
      } else {
        vec2 uvCurr = vec2(fract(vUv.x + xShift - 1.0), vUv.y);
        float r = sampleCover(uCurrTex, uvCurr + vec2(rgbSplit, 0.0), uCurrAspect, uScale).r;
        float g = sampleCover(uCurrTex, uvCurr, uCurrAspect, uScale).g;
        float b = sampleCover(uCurrTex, uvCurr - vec2(rgbSplit, 0.0), uCurrAspect, uScale).b;
        col += vec3(r, g, b);
      }
    }
    fragColor = vec4(col / float(SAMPLES), 1.0);
    return;
  }

  if (uMode == 1) {
    // warpZoomSpin: barrel distortion + radial spin blur into current photo
    vec2 center = vUv - 0.5;
    float r = length(center);
    float angle = bell * (1.0 - r * 0.4) * (p < 0.5 ? 0.85 : -0.65);
    float cs = cos(angle);
    float sn = sin(angle);
    vec2 rotUv = vec2(center.x * cs - center.y * sn, center.x * sn + center.y * cs);
    float barrel = 1.0 - bell * 0.28 * (r * r);
    vec2 warped = 0.5 + rotUv * barrel;

    float radialBlur = bell * 0.032;
    float chroma = bell * 0.015;
    vec3 col = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float t = float(i) / 6.0 - 0.5;
      vec2 radialOff = center * t * radialBlur;
      vec2 u = warped - radialOff;
      if (p < 0.45) {
        float sc = 1.04 + p * 1.1;
        col.r += sampleCover(uPrevTex, u + center * chroma, uPrevAspect, sc).r;
        col.g += sampleCover(uPrevTex, u, uPrevAspect, sc).g;
        col.b += sampleCover(uPrevTex, u - center * chroma, uPrevAspect, sc).b;
      } else {
        float zoom = mix(1.45, uScale, smoothstep(0.45, 1.0, p));
        col.r += sampleCover(uCurrTex, u + center * chroma, uCurrAspect, zoom).r;
        col.g += sampleCover(uCurrTex, u, uCurrAspect, zoom).g;
        col.b += sampleCover(uCurrTex, u - center * chroma, uCurrAspect, zoom).b;
      }
    }
    fragColor = vec4(col / 7.0, 1.0);
    return;
  }

  if (uMode == 2) {
    // glitchRgbSlice: bass-hit digital slice displacement + chromatic separation
    float row = floor(vUv.y * 28.0);
    float rowNoise = hash12(vec2(row, floor(uLocalT * 36.0)));
    float burst = pow(1.0 - smoothstep(0.0, 0.95, p), 1.4);
    float sliceOffset = rowNoise > 0.62 ? (rowNoise - 0.8) * 0.18 * burst : 0.0;
    float rgbOff = (0.022 * burst) + (rowNoise > 0.8 ? 0.015 * burst : 0.0);

    vec2 gUv = vec2(clamp(vUv.x + sliceOffset, 0.0, 1.0), vUv.y);
    float mixCut = smoothstep(0.28, 0.52, p);

    vec3 prevC = vec3(
      sampleCover(uPrevTex, gUv + vec2(rgbOff, 0.0), uPrevAspect, 1.05).r,
      sampleCover(uPrevTex, gUv, uPrevAspect, 1.05).g,
      sampleCover(uPrevTex, gUv - vec2(rgbOff, 0.0), uPrevAspect, 1.05).b
    );
    vec3 currC = vec3(
      sampleCover(uCurrTex, gUv + vec2(rgbOff, 0.0), uCurrAspect, uScale).r,
      sampleCover(uCurrTex, gUv, uCurrAspect, uScale).g,
      sampleCover(uCurrTex, gUv - vec2(rgbOff, 0.0), uCurrAspect, uScale).b
    );
    vec3 col = mix(prevC, currC, mixCut);
    float scan = sin(vUv.y * 520.0) * 0.03 * burst;
    fragColor = vec4(col - scan, 1.0);
    return;
  }

  if (uMode == 3) {
    // kaleidoPrism: radial symmetric prism bloom into crisp current frame
    float kStrength = pow(bell, 1.1);
    vec2 c = vUv - 0.5;
    float rad = length(c);
    float ang = atan(c.y, c.x);
    float seg = 6.2831853 / 8.0;
    float foldedAng = abs(mod(ang + p * 1.4, seg) - seg * 0.5);
    vec2 kUv = 0.5 + vec2(cos(foldedAng), sin(foldedAng)) * rad;
    vec2 finalUv = mix(vUv, kUv, kStrength * 0.72);
    float chroma = kStrength * 0.014;

    vec3 prevC = vec3(
      sampleCover(uPrevTex, finalUv + vec2(chroma, 0.0), uPrevAspect, 1.08).r,
      sampleCover(uPrevTex, finalUv, uPrevAspect, 1.08).g,
      sampleCover(uPrevTex, finalUv - vec2(chroma, 0.0), uPrevAspect, 1.08).b
    );
    vec3 currC = vec3(
      sampleCover(uCurrTex, finalUv + vec2(chroma, 0.0), uCurrAspect, uScale).r,
      sampleCover(uCurrTex, finalUv, uCurrAspect, uScale).g,
      sampleCover(uCurrTex, finalUv - vec2(chroma, 0.0), uCurrAspect, uScale).b
    );
    vec3 col = mix(prevC, currC, smoothstep(0.3, 0.7, p));
    col += vec3(0.28, 0.21, 0.08) * kStrength * (1.0 - rad);
    fragColor = vec4(col, 1.0);
    return;
  }

  if (uMode == 6) {
    // rgbSplitZoom: cyberpunk punch-zoom + cyan/magenta radial chromatic split
    float burst = pow(1.0 - smoothstep(0.0, 0.95, p), 1.35);
    vec2 center = vUv - 0.5;
    float chroma = 0.026 * burst;
    float zoomPrev = 1.0 + smoothstep(0.0, 0.35, p) * 0.48;
    float zoomCurr = mix(1.38, uScale, smoothstep(0.28, 1.0, p));

    vec3 prevCol = vec3(
      sampleCover(uPrevTex, vUv + center * chroma, uPrevAspect, zoomPrev).r,
      sampleCover(uPrevTex, vUv, uPrevAspect, zoomPrev).g,
      sampleCover(uPrevTex, vUv - center * chroma, uPrevAspect, zoomPrev).b
    );
    vec3 currCol = vec3(
      sampleCover(uCurrTex, vUv + center * chroma, uCurrAspect, zoomCurr).r,
      sampleCover(uCurrTex, vUv, uCurrAspect, zoomCurr).g,
      sampleCover(uCurrTex, vUv - center * chroma, uCurrAspect, zoomCurr).b
    );
    vec3 col = mix(prevCol, currCol, smoothstep(0.22, 0.46, p));
    col += vec3(0.08, 0.32, 0.45) * burst * (1.0 - length(center)) * 0.45;
    fragColor = vec4(col, 1.0);
    return;
  }

  if (uMode == 7) {
    // cyberMirrorTile: 2x2 upright cyber split-grid with horizontal mirror & cyan neon grid lines (zero vertical flip)
    float tileAmt = sin(p * 3.14159265);
    float tiles = mix(1.0, 2.0, smoothstep(0.08, 0.55, tileAmt));
    vec2 gridUv = vec2(
      abs(fract(vUv.x * tiles) * 2.0 - 1.0),
      fract(vUv.y * tiles)
    );
    vec2 sampleUv = mix(vUv, gridUv, tileAmt * 0.88);
    float chroma = tileAmt * 0.014;
    float mixCut = smoothstep(0.32, 0.62, p);

    vec3 prevCol = vec3(
      sampleCover(uPrevTex, sampleUv + vec2(chroma, 0.0), uPrevAspect, 1.05).r,
      sampleCover(uPrevTex, sampleUv, uPrevAspect, 1.05).g,
      sampleCover(uPrevTex, sampleUv - vec2(chroma, 0.0), uPrevAspect, 1.05).b
    );
    vec3 currCol = vec3(
      sampleCover(uCurrTex, sampleUv + vec2(chroma, 0.0), uCurrAspect, uScale).r,
      sampleCover(uCurrTex, sampleUv, uCurrAspect, uScale).g,
      sampleCover(uCurrTex, sampleUv - vec2(chroma, 0.0), uCurrAspect, uScale).b
    );
    vec3 col = mix(prevCol, currCol, mixCut);
    float edgeLine = (abs(vUv.x - 0.5) < 0.005 || abs(vUv.y - 0.5) < 0.005) ? tileAmt * 0.45 : 0.0;
    col += vec3(0.22, 0.78, 0.98) * edgeLine;
    fragColor = vec4(col, 1.0);
    return;
  }

  // uMode == 4: liquidRipple with glowing crest
  vec2 d = vUv - 0.5;
  float dist = length(d);
  float waveFront = p * 1.15;
  float band = exp(-pow((dist - waveFront) * 10.0, 2.0));
  vec2 rippleOff = normalize(d + vec2(0.0001)) * sin((dist - waveFront) * 32.0) * 0.032 * band;
  float mask = 1.0 - smoothstep(waveFront - 0.09, waveFront + 0.03, dist);

  vec3 prevR = sampleCover(uPrevTex, vUv + rippleOff, uPrevAspect, 1.04);
  vec3 currR = sampleCover(uCurrTex, vUv + rippleOff * 0.6, uCurrAspect, uScale);
  vec3 col = mix(prevR, currR, mask) + vec3(1.0, 0.85, 0.45) * band * 0.35;
  fragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${info}`);
  }
  return sh;
}

function linkProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  return prog;
}

// Column-major 4x4 matrix helpers
function mat4Identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  const m = mat4Identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function mat4Scale(x: number, y: number, z: number): Float32Array {
  const m = mat4Identity();
  m[0] = x;
  m[5] = y;
  m[10] = z;
  return m;
}

function mat4RotateX(rad: number): Float32Array {
  const m = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}

function mat4RotateY(rad: number): Float32Array {
  const m = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}

function mat4RotateZ(rad: number): Float32Array {
  const m = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  m[0] = c;
  m[1] = s;
  m[4] = -s;
  m[5] = c;
  return m;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0.9, 0.72, 0.23];
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

class WebGLStage {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  cardProg: WebGLProgram;
  fxProg: WebGLProgram;
  quadVao: WebGLVertexArrayObject;
  texCache = new WeakMap<HTMLImageElement, WebGLTexture>();

  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.cardProg = linkProgram(gl, VERT_SRC, CARD_FRAG_SRC);
    this.fxProg = linkProgram(gl, FX_VERT_SRC, FX_FRAG_SRC);

    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const locCard = gl.getAttribLocation(this.cardProg, 'aPos');
    gl.enableVertexAttribArray(locCard);
    gl.vertexAttribPointer(locCard, 2, gl.FLOAT, false, 0, 0);

    const locFx = gl.getAttribLocation(this.fxProg, 'aPos');
    if (locFx >= 0 && locFx !== locCard) {
      gl.enableVertexAttribArray(locFx);
      gl.vertexAttribPointer(locFx, 2, gl.FLOAT, false, 0, 0);
    }

    gl.bindVertexArray(null);
    this.quadVao = vao;
  }

  ensureSize(cw: number, ch: number) {
    // Cap internal WebGL stage to 720x1280 for fast GPU compositing & zero ReadPixels stalls
    const maxW = cw > 720 ? 720 : cw;
    const w = maxW;
    const h = Math.round((ch * maxW) / cw);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
  }

  getTexture(img: HTMLImageElement): WebGLTexture {
    const existing = this.texCache.get(img);
    if (existing) return existing;

    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    this.texCache.set(img, tex);
    return tex;
  }

  drawAmbientBackdrop(
    prevImg: HTMLImageElement,
    currImg: HTMLImageElement,
    cw: number,
    ch: number,
    progress: number
  ) {
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(this.fxProg);
    gl.bindVertexArray(this.quadVao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(prevImg));
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uPrevTex'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(currImg));
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uCurrTex'), 1);

    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uPrevAspect'), prevImg.naturalWidth / prevImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uCurrAspect'), currImg.naturalWidth / currImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uOutAspect'), cw / ch);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uProgress'), progress);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uLocalT'), 0);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uScale'), 1);
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uMode'), 5);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  renderShaderTransition(
    mode: 0 | 1 | 2 | 3 | 4 | 6 | 7,
    prevImg: HTMLImageElement,
    currImg: HTMLImageElement,
    cw: number,
    ch: number,
    progress: number,
    localT: number,
    currScale: number
  ): HTMLCanvasElement {
    this.ensureSize(cw, ch);
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(this.fxProg);
    gl.bindVertexArray(this.quadVao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(prevImg));
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uPrevTex'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(currImg));
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uCurrTex'), 1);

    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uPrevAspect'), prevImg.naturalWidth / prevImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uCurrAspect'), currImg.naturalWidth / currImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uOutAspect'), cw / ch);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uProgress'), progress);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uLocalT'), localT);
    gl.uniform1f(gl.getUniformLocation(this.fxProg, 'uScale'), currScale);
    gl.uniform1i(gl.getUniformLocation(this.fxProg, 'uMode'), mode);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return this.canvas;
  }

  drawCard(params: {
    frontImg: HTMLImageElement;
    backImg: HTMLImageElement;
    cw: number;
    ch: number;
    tx?: number;
    ty?: number;
    tz?: number;
    rx?: number;
    ry?: number;
    rz?: number;
    scale?: number;
    cornerRadius?: number;
    borderWidth?: number;
    borderColor: string;
    sheen?: number;
    shade?: number;
    alpha?: number;
    mvpOverride?: Float32Array;
  }) {
    const {
      frontImg,
      backImg,
      cw,
      ch,
      tx = 0,
      ty = 0,
      tz = 0,
      rx = 0,
      ry = 0,
      rz = 0,
      scale = 1,
      cornerRadius = 0.035,
      borderWidth = 0.008,
      borderColor,
      sheen = 0.5,
      shade = 1,
      alpha = 1,
      mvpOverride,
    } = params;

    const gl = this.gl;
    const outAspect = cw / ch;
    const fov = (40 * Math.PI) / 180;
    const camZ = 1 / Math.tan(fov / 2);

    let mvp: Float32Array;
    if (mvpOverride) {
      mvp = mvpOverride;
    } else {
      const proj = mat4Perspective(fov, outAspect, 0.1, 20);
      const view = mat4Translate(0, 0, -camZ);
      let model = mat4Translate(tx, ty, tz);
      if (ry) model = mat4Multiply(model, mat4RotateY(ry));
      if (rx) model = mat4Multiply(model, mat4RotateX(rx));
      if (rz) model = mat4Multiply(model, mat4RotateZ(rz));
      model = mat4Multiply(model, mat4Scale(scale, scale, 1));
      mvp = mat4Multiply(proj, mat4Multiply(view, model));
    }

    gl.useProgram(this.cardProg);
    gl.bindVertexArray(this.quadVao);

    gl.uniformMatrix4fv(gl.getUniformLocation(this.cardProg, 'uMvp'), false, mvp);
    gl.uniform2f(gl.getUniformLocation(this.cardProg, 'uSize'), outAspect, 1.0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(frontImg));
    gl.uniform1i(gl.getUniformLocation(this.cardProg, 'uFrontTex'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.getTexture(backImg));
    gl.uniform1i(gl.getUniformLocation(this.cardProg, 'uBackTex'), 1);

    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uFrontAspect'), frontImg.naturalWidth / frontImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uBackAspect'), backImg.naturalWidth / backImg.naturalHeight);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uCardAspect'), outAspect);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uCornerRadius'), cornerRadius);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uBorderWidth'), borderWidth);

    const [br, bg, bb] = hexToRgbNorm(borderColor);
    gl.uniform3f(gl.getUniformLocation(this.cardProg, 'uBorderColor'), br, bg, bb);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uSheen'), sheen);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uShade'), shade);
    gl.uniform1f(gl.getUniformLocation(this.cardProg, 'uAlpha'), alpha);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  render3DCardFlip(params: {
    mode: 'yFlip' | 'spin360';
    prevImg: HTMLImageElement;
    currImg: HTMLImageElement;
    cw: number;
    ch: number;
    p: number;
    borderColor: string;
    currScale: number;
  }): HTMLCanvasElement {
    const { mode, prevImg, currImg, cw, ch, p, borderColor, currScale } = params;
    this.ensureSize(cw, ch);
    const gl = this.gl;

    this.drawAmbientBackdrop(prevImg, currImg, cw, ch, p);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    // Phase 1 (0..0.28): shrink into tilted 3D card
    // Phase 2 (0.28..0.72): flip in 3D space
    // Phase 3 (0.72..1.0): zoom forward to full screen
    const bell = Math.sin(p * Math.PI);
    const easeOut = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
    const easeInOut = (x: number) => {
      const t = Math.max(0, Math.min(1, x));
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    let cardScale = 1;
    let rx = 0;
    let ry = 0;
    let rz = 0;
    let tz = 0;

    if (p < 0.25) {
      const k = easeOut(p / 0.25);
      cardScale = 1 - 0.34 * k;
      tz = -0.35 * k;
      rz = -0.08 * k;
      rx = 0.08 * k;
    } else if (p < 0.78) {
      const k = easeInOut((p - 0.25) / 0.53);
      cardScale = 0.66 - 0.04 * Math.sin(k * Math.PI);
      tz = -0.35 - 0.25 * Math.sin(k * Math.PI);
      rz = -0.08 * (1 - k * 2) + 0.05 * Math.sin(k * Math.PI);
      if (mode === 'yFlip') {
        ry = k * Math.PI;
        rx = 0.08 * (1 - k);
      } else {
        ry = k * Math.PI * 2;
        rx = 0.1 * Math.sin(k * Math.PI);
      }
    } else {
      const k = easeOut((p - 0.78) / 0.22);
      cardScale = 0.66 + (currScale - 0.66) * k;
      tz = -0.35 * (1 - k);
      rz = 0.08 * (1 - k);
      ry = mode === 'spin360' ? Math.PI * 2 : Math.PI;
      rx = 0;
    }

    const activeFloat = Math.sin(Math.min(1, bell * 1.35) * Math.PI);
    const radius = 0.042 * activeFloat;
    const border = 0.008 * activeFloat;

    this.drawCard({
      frontImg: mode === 'spin360' && p >= 0.5 ? currImg : prevImg,
      backImg: currImg,
      cw,
      ch,
      tz,
      rx,
      ry,
      rz,
      scale: cardScale,
      cornerRadius: radius,
      borderWidth: border,
      borderColor,
      sheen: 0.15 + p * 0.9,
      alpha: 1,
    });

    return this.canvas;
  }

  render3DCube(params: {
    axis: 'horizontal' | 'vertical';
    prevImg: HTMLImageElement;
    currImg: HTMLImageElement;
    cw: number;
    ch: number;
    p: number;
    borderColor: string;
  }): HTMLCanvasElement {
    const { axis, prevImg, currImg, cw, ch, p, borderColor } = params;
    this.ensureSize(cw, ch);
    const gl = this.gl;

    gl.clearColor(0.04, 0.025, 0.025, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const outAspect = cw / ch;
    const fov = (40 * Math.PI) / 180;
    const camZ = 1 / Math.tan(fov / 2);
    const proj = mat4Perspective(fov, outAspect, 0.1, 20);

    const easeP = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const theta = easeP * (Math.PI / 2);

    const halfExtent = axis === 'horizontal' ? outAspect : 1.0;
    const pushBack = Math.sin(theta * 2) * halfExtent * 0.52;
    const view = mat4Translate(0, 0, -camZ - pushBack);

    const rot = axis === 'horizontal' ? mat4RotateY(-theta) : mat4RotateX(theta);
    const pivotBack = mat4Translate(0, 0, -halfExtent);

    const face1Model = mat4Multiply(
      pivotBack,
      mat4Multiply(rot, mat4Translate(0, 0, halfExtent))
    );
    const face2Local =
      axis === 'horizontal'
        ? mat4Multiply(mat4Translate(halfExtent, 0, 0), mat4RotateY(Math.PI / 2))
        : mat4Multiply(mat4Translate(0, -halfExtent, 0), mat4RotateX(-Math.PI / 2));
    const face2Model = mat4Multiply(pivotBack, mat4Multiply(rot, face2Local));

    const mvp1 = mat4Multiply(proj, mat4Multiply(view, face1Model));
    const mvp2 = mat4Multiply(proj, mat4Multiply(view, face2Model));

    this.drawCard({
      frontImg: prevImg,
      backImg: prevImg,
      cw,
      ch,
      cornerRadius: 0.004,
      borderWidth: 0.004,
      borderColor,
      shade: 1.0 - easeP * 0.35,
      sheen: 0.2 + easeP * 0.6,
      mvpOverride: mvp1,
    });

    this.drawCard({
      frontImg: currImg,
      backImg: currImg,
      cw,
      ch,
      cornerRadius: 0.004,
      borderWidth: 0.004,
      borderColor,
      shade: 0.65 + easeP * 0.35,
      sheen: 0.1 + easeP * 0.7,
      mvpOverride: mvp2,
    });

    gl.disable(gl.DEPTH_TEST);
    return this.canvas;
  }

  render3DFanDeck(params: {
    photos: HTMLImageElement[];
    currIdx: number;
    cw: number;
    ch: number;
    p: number;
    borderColor: string;
    currScale: number;
  }): HTMLCanvasElement {
    const { photos, currIdx, cw, ch, p, borderColor, currScale } = params;
    this.ensureSize(cw, ch);
    const gl = this.gl;

    const currImg = photos[currIdx % photos.length];
    const prevImg = photos[(currIdx - 1 + photos.length) % photos.length];
    this.drawAmbientBackdrop(prevImg, currImg, cw, ch, p);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    const outAspect = cw / ch;
    const easeOut = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
    const fanOpen = easeOut(Math.min(1, p / 0.45));
    const flyToHero = easeOut(Math.max(0, (p - 0.52) / 0.48));

    const slots = [
      { img: photos[(currIdx - 2 + photos.length) % photos.length], dx: -0.46 * outAspect, dy: 0.06, dz: -0.62, ry: 0.32, rz: -0.14 },
      { img: photos[(currIdx - 1 + photos.length) % photos.length], dx: 0.46 * outAspect, dy: -0.04, dz: -0.45, ry: -0.28, rz: 0.12 },
      { img: photos[(currIdx + 1) % photos.length], dx: -0.22 * outAspect, dy: -0.12, dz: -0.28, ry: 0.16, rz: -0.06 },
    ];

    for (const slot of slots) {
      const alpha = (1 - flyToHero) * 0.92;
      if (alpha <= 0.02) continue;
      this.drawCard({
        frontImg: slot.img,
        backImg: slot.img,
        cw,
        ch,
        tx: slot.dx * fanOpen,
        ty: slot.dy * fanOpen,
        tz: slot.dz * fanOpen,
        ry: slot.ry * fanOpen,
        rz: slot.rz * fanOpen,
        scale: 0.56,
        cornerRadius: 0.036,
        borderWidth: 0.008,
        borderColor,
        shade: 0.85,
        alpha,
      });
    }

    const heroScale = 0.58 + (currScale - 0.58) * flyToHero;
    const heroTz = -0.12 * (1 - flyToHero);
    const heroRz = 0.07 * fanOpen * (1 - flyToHero);
    const heroRy = -0.14 * fanOpen * (1 - flyToHero);

    this.drawCard({
      frontImg: currImg,
      backImg: currImg,
      cw,
      ch,
      tx: 0.1 * outAspect * fanOpen * (1 - flyToHero),
      tz: heroTz,
      ry: heroRy,
      rz: heroRz,
      scale: heroScale,
      cornerRadius: 0.038 * (1 - flyToHero),
      borderWidth: 0.009 * (1 - flyToHero),
      borderColor,
      sheen: 0.25 + p * 0.65,
      alpha: 1,
    });

    return this.canvas;
  }

  render3DCarouselArc(params: {
    photos: HTMLImageElement[];
    currIdx: number;
    cw: number;
    ch: number;
    p: number;
    borderColor: string;
    currScale: number;
  }): HTMLCanvasElement {
    const { photos, currIdx, cw, ch, p, borderColor, currScale } = params;
    this.ensureSize(cw, ch);
    const gl = this.gl;

    const currImg = photos[currIdx % photos.length];
    const prevImg = photos[(currIdx - 1 + photos.length) % photos.length];
    const nextImg = photos[(currIdx + 1) % photos.length];
    this.drawAmbientBackdrop(prevImg, currImg, cw, ch, p);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    const outAspect = cw / ch;
    const easeInOut = (x: number) => {
      const t = Math.max(0, Math.min(1, x));
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    const easeOut = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

    const glide = easeInOut(Math.min(1, p / 0.62));
    const zoomFull = easeOut(Math.max(0, (p - 0.58) / 0.42));
    const bell = Math.sin(Math.min(1, p * 1.15) * Math.PI);

    // Side wings orbit horizontally along a gentle 3D arc (always upright, zero vertical tilt)
    const wingAlpha = (1 - zoomFull) * 0.9;
    if (wingAlpha > 0.02) {
      this.drawCard({
        frontImg: prevImg,
        backImg: prevImg,
        cw,
        ch,
        tx: -outAspect * 1.12 * glide,
        tz: -0.45 * glide - 0.25,
        ry: 0.46 * glide,
        scale: 0.64 - 0.1 * glide,
        cornerRadius: 0.036,
        borderWidth: 0.008,
        borderColor,
        shade: 0.88 - 0.2 * glide,
        alpha: wingAlpha,
      });

      this.drawCard({
        frontImg: nextImg,
        backImg: nextImg,
        cw,
        ch,
        tx: outAspect * (1.75 - 0.62 * glide),
        tz: -0.62,
        ry: -0.46,
        scale: 0.52,
        cornerRadius: 0.036,
        borderWidth: 0.008,
        borderColor,
        shade: 0.68,
        alpha: wingAlpha * 0.78,
      });
    }

    // Center hero card orbits smoothly from right wing to center, then expands to full screen
    const heroScale = 0.58 + (currScale - 0.58) * zoomFull + 0.08 * (1 - zoomFull) * glide;
    this.drawCard({
      frontImg: currImg,
      backImg: currImg,
      cw,
      ch,
      tx: outAspect * 1.12 * (1 - glide),
      tz: -0.35 * (1 - glide) * (1 - zoomFull),
      ry: -0.46 * (1 - glide),
      scale: heroScale,
      cornerRadius: 0.038 * bell * (1 - zoomFull),
      borderWidth: 0.009 * (1 - zoomFull),
      borderColor,
      sheen: 0.2 + p * 0.75,
      alpha: 1,
    });

    return this.canvas;
  }
}

let previewStage: WebGLStage | null | undefined;
let exportStage: WebGLStage | null | undefined;

export function getWebGLStage(cw: number): WebGLStage | null {
  try {
    const isPreview = cw <= 600;
    if (isPreview) {
      if (previewStage === undefined) previewStage = new WebGLStage();
      return previewStage;
    }
    if (exportStage === undefined) exportStage = new WebGLStage();
    return exportStage;
  } catch {
    return null;
  }
}
