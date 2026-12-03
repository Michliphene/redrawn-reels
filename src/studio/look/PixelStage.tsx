import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { W, H, STAGE_CENTER_Y } from '../tokens';
import type { Look } from '../series';

/**
 * The world layer of a DA v2 frame: a real 3D scene rendered at low resolution, finished by one shader,
 * then upscaled with hard pixels to 1080×1920. Type and labels are drawn above it at full resolution —
 * the "low-res world, crisp type" signature.
 *
 * The finish never touches flat colours (a palette colour stays that exact colour, which also keeps the
 * video cheap to compress). It only shapes the LIGHT: distance fog and the spotlight falloff are cut into
 * a few steps and stippled with an ordered dither, and a 1-pixel ink line is drawn behind every silhouette.
 *
 * Low resolution is also what makes software WebGL fast enough on a GPU-less cloud machine.
 *
 * Optional finish (all 0 = off = the original look, pixel for pixel):
 *  - `shade`: lit materials (Lambert) get their LIGHT, not their colour, cut into steps. 1.0 is always a step, so a
 *    surface lit like the table top keeps its exact palette colour; only pixels near a step boundary are stippled.
 *  - `crease` / `rim`: a second low-res pass of view-space normals draws ink on creases (dot(n, neighbour) < 0.6)
 *    and a 1-px-out-of-2 highlight on faces seen edge-on (1 − |n.z| > 0.72, horizontal faces excluded).
 *  - `glow`: the canvas becomes full resolution; the finished low-res picture is upscaled with hard pixels and the
 *    brightest pixels (luminance > 0.72) are blurred on a half-resolution target and added on top.
 */
const POST_FRAG = /* glsl */ `
precision highp float;
#include <packing>
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tNormal;
uniform vec2 uRes, uCenter;
uniform vec3 uFog, uInk, uUp;
uniform float uNear, uFar, uFogNear, uFogFar, uLevels, uDither, uScan, uVignette, uOutline, uCrease, uRim;
varying vec2 vUv;
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0)); int y = int(mod(p.y, 4.0)); int i = x + y * 4;
  float m = 5.0;
  if (i == 0) m = 0.0; else if (i == 1) m = 8.0; else if (i == 2) m = 2.0; else if (i == 3) m = 10.0;
  else if (i == 4) m = 12.0; else if (i == 5) m = 4.0; else if (i == 6) m = 14.0; else if (i == 7) m = 6.0;
  else if (i == 8) m = 3.0; else if (i == 9) m = 11.0; else if (i == 10) m = 1.0; else if (i == 11) m = 9.0;
  else if (i == 12) m = 15.0; else if (i == 13) m = 7.0; else if (i == 14) m = 13.0;
  return (m + 0.5) / 16.0 - 0.5;
}
float dist(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
// view-space normal of the normal pass; (0,0,0) where nothing was drawn
vec3 nrm(vec2 uv) { vec4 t = texture2D(tNormal, uv); return t.a < 0.5 ? vec3(0.0) : normalize(t.xyz * 2.0 - 1.0); }
// 1 when the neighbour is the same surface depth-wise but its face turns away by more than ~53°
float creaseTo(vec3 n, float d, vec2 uv) {
  vec3 m = nrm(uv); float dm = dist(uv);
  return (dot(m, m) > 0.5 && abs(dm - d) < d * 0.03 + 0.02 && dot(n, m) < 0.6) ? 1.0 : 0.0;
}
// a 0-1 amount turned into uLevels flat steps; between two steps the Bayer matrix stipples. 0 stays exactly 0.
float stipple(float v, float b) { float n = max(2.0, uLevels) - 1.0; return clamp(floor(v * n + 0.5 + b * uDither) / n, 0.0, 1.0); }
void main() {
  vec3 c = toSRGB(texture2D(tScene, vUv).rgb);
  float b = bayer4(gl_FragCoord.xy);
  float d = dist(vUv);
  vec2 px = 1.0 / uRes;
  // ink outline: this pixel sits just behind something clearly nearer
  float nearest = min(min(dist(vUv + vec2(px.x, 0.0)), dist(vUv - vec2(px.x, 0.0))), min(dist(vUv + vec2(0.0, px.y)), dist(vUv - vec2(0.0, px.y))));
  float edge = step(d * 0.004 + 0.002, d - nearest);
  float crease = 0.0, rim = 0.0;
  if (uCrease > 0.0 || uRim > 0.0) {
    vec3 n = nrm(vUv);
    if (dot(n, n) > 0.5) {
      // right and up neighbours only: a crease is one pixel wide, not two
      crease = max(creaseTo(n, d, vUv + vec2(px.x, 0.0)), creaseTo(n, d, vUv + vec2(0.0, px.y)));
      float graze = step(0.72, 1.0 - abs(n.z)) * step(dot(n, uUp), 0.9);
      rim = graze * mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0);
    }
  }
  c = mix(c, vec3(1.0), rim * uRim * 0.5);
  // ink: the classic darkened colour, or (new finish) the colour pushed into the navy ink
  vec3 ink = uCrease > 0.0 ? c * 0.2 + uInk : c * 0.3;
  c = mix(c, ink, max(edge * uOutline, crease * uCrease));
  // light falls off with distance and towards the corners — in steps, stippled, never as a smooth gradient
  float fog = smoothstep(uFogNear, uFogFar, d);
  c = mix(c, toSRGB(uFog), stipple(fog, b));
  vec2 v = (vUv - uCenter) * vec2(1.0, 1.2);
  c *= 1.0 - stipple(uVignette * smoothstep(0.28, 0.92, length(v)), b);
  c *= 1.0 - uScan * mod(floor(gl_FragCoord.y), 2.0);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;
const POST_VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** bright pass: keeps only what is above the luminance threshold (values are sRGB, as stored by the finish) */
const BRIGHT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tSrc; uniform float uThreshold; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(c * smoothstep(uThreshold, uThreshold + 0.12, l), 1.0);
}`;
/** one direction of a 9-tap gaussian (sigma ≈ 2 taps) */
const BLUR_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tSrc; uniform vec2 uStep; varying vec2 vUv;
void main() {
  vec3 s = texture2D(tSrc, vUv).rgb * 0.2270;
  s += (texture2D(tSrc, vUv + uStep * 1.3846).rgb + texture2D(tSrc, vUv - uStep * 1.3846).rgb) * 0.3162;
  s += (texture2D(tSrc, vUv + uStep * 3.2308).rgb + texture2D(tSrc, vUv - uStep * 3.2308).rgb) * 0.0703;
  gl_FragColor = vec4(s, 1.0);
}`;
/** full-resolution composite: the low-res picture with hard pixels + the smooth glow */
const COMP_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tPix, tGlow; uniform float uGlow; varying vec2 vUv;
void main() { gl_FragColor = vec4(clamp(texture2D(tPix, vUv).rgb + texture2D(tGlow, vUv).rgb * uGlow, 0.0, 1.0), 1.0); }`;

/** the light-step patch for Lambert materials (see `shade`): light ratio L = lit / albedo, cut into steps */
const SHADE_HEAD = /* glsl */ `
uniform float uShade, uShadeDither;
float shadeBayer(vec2 p) {
  int x = int(mod(p.x, 4.0)); int y = int(mod(p.y, 4.0)); int i = x + y * 4;
  float m = 5.0;
  if (i == 0) m = 0.0; else if (i == 1) m = 8.0; else if (i == 2) m = 2.0; else if (i == 3) m = 10.0;
  else if (i == 4) m = 12.0; else if (i == 5) m = 4.0; else if (i == 6) m = 14.0; else if (i == 7) m = 6.0;
  else if (i == 8) m = 3.0; else if (i == 9) m = 11.0; else if (i == 10) m = 1.0; else if (i == 11) m = 9.0;
  else if (i == 12) m = 15.0; else if (i == 13) m = 7.0; else if (i == 14) m = 13.0;
  return (m + 0.5) / 16.0 - 0.5;
}
void main() {`;
const LAMBERT_LINE = 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';
const SHADE_BODY = /* glsl */ `
  vec3 lit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
  float L = dot(lit, LUMA) / max(dot(diffuseColor.rgb, LUMA), 1e-4);
  // 1.0 (a surface lit like the table top) is a step: its colour stays the palette colour, untouched
  float Lq = floor(L * uShade + 0.5 + shadeBayer(gl_FragCoord.xy) * uShadeDither) / uShade;
  vec3 outgoingLight = lit * (Lq / max(L, 1e-4)) + totalEmissiveRadiance;`;

const quad = (frag: string, uniforms: Record<string, THREE.IUniform>) => {
  const mat = new THREE.ShaderMaterial({ vertexShader: POST_VERT, fragmentShader: frag, depthTest: false, depthWrite: false, uniforms });
  const s = new THREE.Scene();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false;
  s.add(m);
  return { scene: s, mat };
};
const ORTHO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
/** navy of the crease ink (added to 20 % of the colour underneath) */
const INK_NAVY = new THREE.Color(0.035, 0.05, 0.12);


const Finish: React.FC<{ look: Look; w: number; h: number; fog: [number, number]; bg: string }> = ({ look, w, h, fog, bg }) => {
  const { gl, scene, camera } = useThree();
  const shade = look.shade ?? 0, crease = look.crease ?? 0, glow = look.glow ?? 0, rim = look.rim ?? 0;
  const normals = crease > 0 || rim > 0;
  const rt = useMemo(() => {
    const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
    t.texture.colorSpace = THREE.SRGBColorSpace; // 8-bit sRGB storage keeps the darks precise
    t.depthTexture = new THREE.DepthTexture(w, h);
    return t;
  }, [w, h]);
  // view-space normals, same low resolution (raw values, no colour conversion)
  const rtN = useMemo(() => (normals ? new THREE.WebGLRenderTarget(w, h, { depthBuffer: true, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter }) : null), [w, h, normals]);
  const normalMat = useMemo(() => new THREE.MeshNormalMaterial(), []);
  const post = useMemo(() => {
    const q = quad(POST_FRAG, {
      tScene: { value: null }, tDepth: { value: null }, tNormal: { value: null }, uRes: { value: new THREE.Vector2(w, h) }, uCenter: { value: new THREE.Vector2(0.5, 1 - STAGE_CENTER_Y / H) },
      uFog: { value: new THREE.Color(bg) }, uInk: { value: INK_NAVY.clone() }, uUp: { value: new THREE.Vector3(0, 1, 0) },
      uNear: { value: 0.05 }, uFar: { value: 600 }, uFogNear: { value: 10 }, uFogFar: { value: 40 },
      uLevels: { value: 6 }, uDither: { value: 1 }, uScan: { value: 0 }, uVignette: { value: 0 }, uOutline: { value: 0 }, uCrease: { value: 0 }, uRim: { value: 0 },
    });
    return { ...q, cam: ORTHO };
  }, [w, h]);
  // glow chain: finished picture (low-res, hard pixels) → bright pass at half of the master → H blur → V blur → composite
  const bloom = useMemo(() => {
    if (glow <= 0) return null;
    const gw = Math.round(W / 2), gh = Math.round(H / 2);
    const lin = { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
    const pix = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
    const a = new THREE.WebGLRenderTarget(gw, gh, lin), b = new THREE.WebGLRenderTarget(gw, gh, lin);
    return {
      pix, a, b,
      bright: quad(BRIGHT_FRAG, { tSrc: { value: pix.texture }, uThreshold: { value: 0.72 } }),
      blurH: quad(BLUR_FRAG, { tSrc: { value: a.texture }, uStep: { value: new THREE.Vector2(2 / gw, 0) } }),
      blurV: quad(BLUR_FRAG, { tSrc: { value: b.texture }, uStep: { value: new THREE.Vector2(0, 2 / gh) } }),
      comp: quad(COMP_FRAG, { tPix: { value: pix.texture }, tGlow: { value: a.texture }, uGlow: { value: 0 } }),
    };
  }, [w, h, glow > 0]);
  // shared uniforms of the light-step patch (one object for every patched material)
  const shadeU = useMemo(() => ({ uShade: { value: 0 }, uShadeDither: { value: 0.26 } }), []);
  const hidden = useMemo<THREE.Object3D[]>(() => [], []);
  const clear = useMemo(() => new THREE.Color(), []);

  // priority 1: this component owns the render (scene → low-res target → finishing shader → canvas)
  useFrame(() => {
    const u = post.mat.uniforms, c = camera as THREE.PerspectiveCamera;
    if (shade > 0) {
      shadeU.uShade.value = shade;
      scene.traverse((o) => {
        const mats = (o as THREE.Mesh).material;
        if (!mats) return;
        for (const m of Array.isArray(mats) ? mats : [mats]) {
          if (!(m as THREE.MeshLambertMaterial).isMeshLambertMaterial || m.userData.shade) continue;
          m.userData.shade = true;
          m.onBeforeCompile = (sh) => {
            Object.assign(sh.uniforms, shadeU);
            sh.fragmentShader = sh.fragmentShader.replace('void main() {', SHADE_HEAD).replace(LAMBERT_LINE, SHADE_BODY);
          };
          m.customProgramCacheKey = () => 'shade';
          m.needsUpdate = true;
        }
      });
    }
    u.tScene.value = rt.texture; u.tDepth.value = rt.depthTexture; u.uNear.value = c.near; u.uFar.value = c.far;
    u.uFog.value.set(bg); u.uFogNear.value = fog[0]; u.uFogFar.value = fog[1];
    u.uLevels.value = look.levels; u.uDither.value = look.dither; u.uScan.value = look.scan; u.uVignette.value = look.vignette; u.uOutline.value = look.outline;
    u.uCrease.value = crease; u.uRim.value = rim;
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, camera);

    if (rtN) {
      // normal pass: opaque meshes only (lines, sprites and see-through pieces would draw false creases)
      hidden.length = 0;
      scene.traverse((o) => {
        if (!o.visible) return;
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        const seeThrough = m && (Array.isArray(m) ? m : [m]).some((x) => x.transparent && x.opacity < 1);
        if ((o as THREE.Line).isLine || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite || seeThrough) { o.visible = false; hidden.push(o); }
      });
      const bgPrev = scene.background, autoPrev = gl.shadowMap.autoUpdate, alphaPrev = gl.getClearAlpha();
      gl.getClearColor(clear);
      scene.background = null; scene.overrideMaterial = normalMat; gl.shadowMap.autoUpdate = false;
      gl.setClearColor(0x000000, 0);
      gl.setRenderTarget(rtN); gl.clear(); gl.render(scene, camera);
      gl.setClearColor(clear, alphaPrev);
      scene.background = bgPrev; scene.overrideMaterial = null; gl.shadowMap.autoUpdate = autoPrev;
      for (const o of hidden) o.visible = true;
      u.tNormal.value = rtN.texture;
      // world "up" in view space: horizontal faces (table, map tops) never get the grazing highlight
      u.uUp.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse);
    }

    if (!bloom) {
      gl.setRenderTarget(null); gl.render(post.scene, post.cam);
      return;
    }
    gl.setRenderTarget(bloom.pix); gl.render(post.scene, ORTHO);
    gl.setRenderTarget(bloom.a); gl.render(bloom.bright.scene, ORTHO);
    gl.setRenderTarget(bloom.b); gl.render(bloom.blurH.scene, ORTHO);
    gl.setRenderTarget(bloom.a); gl.render(bloom.blurV.scene, ORTHO);
    bloom.comp.mat.uniforms.uGlow.value = glow;
    gl.setRenderTarget(null); gl.render(bloom.comp.scene, ORTHO);
  }, 1);
  return null;
};

/** Copies the camera computed in React (a pure function of the frame) onto the canvas camera before each render. */
const CameraSync: React.FC<{ cam: THREE.PerspectiveCamera }> = ({ cam }) => {
  const ref = useRef(cam); ref.current = cam;
  useFrame(({ camera }) => {
    const c = camera as THREE.PerspectiveCamera;
    c.copy(ref.current, false);
    c.updateMatrixWorld(true);
    c.updateProjectionMatrix();
  }, -10);
  return null;
};

export type PixelStageProps = {
  look: Look;
  camera: THREE.PerspectiveCamera;
  /** background and fog colour */
  bg: string;
  /** distance fog [start, full] in world units from the camera; fades the far table into the background */
  fog?: [number, number];
  /** 'basic' = hard pixel shadows (default), 'soft' = PCF soft */
  shadows?: 'basic' | 'soft' | false;
  children: React.ReactNode;
};

export const PixelStage: React.FC<PixelStageProps> = ({ look, camera, bg, fog, shadows = 'basic', children }) => {
  const w = Math.round(W / look.px), h = Math.round(H / look.px);
  // with glow the canvas is the full master (the shader upscales the world with hard pixels, the glow stays smooth);
  // without it the canvas is the low-res world and the browser upscales it — the original, cheaper path
  const full = (look.glow ?? 0) > 0;
  const cw = full ? W : w, ch = full ? H : h;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden', imageRendering: 'pixelated', background: bg }}>
      <div style={{ width: cw, height: ch, transform: `scale(${W / cw}, ${H / ch})`, transformOrigin: '0 0' }}>
        <ThreeCanvas width={cw} height={ch} dpr={1} flat shadows={shadows === false ? false : shadows === 'soft' ? 'soft' : 'basic'}
          gl={{ antialias: false, alpha: false, powerPreference: 'default' }}>
          <CameraSync cam={camera} />
          <color attach="background" args={[bg]} />
          {children}
          <Finish look={look} w={w} h={h} fog={fog ?? [1e6, 2e6]} bg={bg} />
        </ThreeCanvas>
      </div>
    </div>
  );
};

/** True when this browser can create a WebGL2 context (checked once, before the composition mounts). */
export function probeWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') ?? c.getContext('webgl');
    const ok = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}
