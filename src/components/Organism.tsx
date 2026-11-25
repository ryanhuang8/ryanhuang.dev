import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A slowly morphing wireframe "organism": a noisy cell body with tentacle-like
 * arms, an inner nucleus, and drifting vesicles. Displacement runs in the
 * vertex shader; arm directions are computed on the CPU each frame so the HTML
 * callout can track an arm tip exactly.
 */

const ARMS = 7;

// Ashima 3D simplex noise (MIT)
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const bodyVertex = /* glsl */ `
uniform float uTime;
uniform vec3 uArms[${ARMS}];
uniform float uArmLen[${ARMS}];
varying float vFacing;
${NOISE}
// Polynomial smooth max: blends arm tubes into the body without creases.
float smax(float a, float b, float k){
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}
void main(){
  vec3 n = normalize(position);
  float body = 1.0 + snoise(n * 1.5 + uTime * 0.09) * 0.11 + snoise(n * 4.2 - uTime * 0.16) * 0.03;
  float r = body;
  for (int i = 0; i < ${ARMS}; i++) {
    float d = dot(n, uArms[i]);
    if (d <= 0.0) continue;
    float L = uArmLen[i];
    float w = 0.2 + 0.05 * float(i - (i / 3) * 3);
    float s = sqrt(max(1.0 - d * d, 0.0));
    // A cylinder of radius w around the arm axis is r = w / sin(theta).
    float armR = w / max(s, w / L);
    // Peristaltic ripple travelling outward along the arm.
    armR *= 1.0 + 0.07 * sin(armR * 5.0 - uTime * 1.4 + float(i) * 2.0) * smoothstep(1.2, 1.8, armR);
    // Rounded tip.
    float s0 = w / L;
    if (s < s0) armR += w * sqrt(1.0 - (s / s0) * (s / s0));
    r = smax(r, armR, 0.45);
  }
  vec3 p = n * r;
  vec3 vn = normalize(normalMatrix * n);
  vFacing = abs(vn.z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const lineFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vFacing;
void main(){
  float a = mix(0.55, 0.16, vFacing) * uOpacity;
  gl_FragColor = vec4(uColor, a);
}
`;

const nucleusVertex = /* glsl */ `
uniform float uTime;
varying float vFacing;
${NOISE}
void main(){
  vec3 n = normalize(position);
  vec3 p = n * (0.36 + snoise(n * 2.2 + uTime * 0.2) * 0.05);
  vFacing = abs(normalize(normalMatrix * n).z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

// Base arm directions: a loose ring around the equator plus one off-axis arm.
const BASE_ARMS = Array.from({ length: ARMS }, (_, i) => {
  if (i === ARMS - 1) return new THREE.Vector3(0.25, 0.9, 0.35).normalize();
  const a = (i / (ARMS - 1)) * Math.PI * 2 + 0.3;
  const tilt = Math.sin(i * 2.3) * 0.32;
  return new THREE.Vector3(Math.cos(a), tilt, Math.sin(a)).normalize();
});
const BASE_LEN = [2.55, 2.15, 2.7, 2.3, 2.6, 2.05, 1.6];

const PALETTE = {
  light: { line: 0x0c0c0c, dot: 0x8d8d8a },
  dark: { line: 0xf4f4f1, dot: 0x777774 },
};

interface Props {
  theme: string;
}

export default function Organism({ theme }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgLineRef = useRef<SVGPolylineElement>(null);
  const svgBoxRef = useRef<SVGRectElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const themeRef = useRef(theme);
  const setColorsRef = useRef<(t: string) => void>(() => {});

  useEffect(() => {
    themeRef.current = theme;
    setColorsRef.current(theme);
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the panel just stays empty.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "organism__canvas";
    wrap.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const root = new THREE.Group();
    scene.add(root);

    // Cell body
    const armDirs = BASE_ARMS.map((v) => v.clone());
    const armLens = [...BASE_LEN];
    const bodyGeo = mergeVertices(new THREE.IcosahedronGeometry(1, 44));
    const bodyMat = new THREE.ShaderMaterial({
      vertexShader: bodyVertex,
      fragmentShader: lineFragment,
      uniforms: {
        uTime: { value: 0 },
        uArms: { value: armDirs },
        uArmLen: { value: armLens },
        uColor: { value: new THREE.Color() },
        uOpacity: { value: 1 },
      },
      wireframe: true,
      transparent: true,
      depthWrite: false,
    });
    root.add(new THREE.Mesh(bodyGeo, bodyMat));

    // Nucleus
    const nucleusMat = new THREE.ShaderMaterial({
      vertexShader: nucleusVertex,
      fragmentShader: lineFragment,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color() },
        uOpacity: { value: 0.9 },
      },
      wireframe: true,
      transparent: true,
      depthWrite: false,
    });
    const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), nucleusMat);
    root.add(nucleus);

    // Vesicles drifting in a loose shell
    const COUNT = 180;
    const seeds = new Float32Array(COUNT * 4);
    const dotPos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      seeds[i * 4] = Math.random() * Math.PI * 2;
      seeds[i * 4 + 1] = Math.acos(2 * Math.random() - 1);
      seeds[i * 4 + 2] = 2.6 + Math.random() * 1.8;
      seeds[i * 4 + 3] = (Math.random() - 0.5) * 0.12;
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPos, 3));
    const dotMat = new THREE.PointsMaterial({
      size: 2.2,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dotGeo, dotMat));

    const setColors = (t: string) => {
      const p = t === "dark" ? PALETTE.dark : PALETTE.light;
      bodyMat.uniforms.uColor.value.setHex(p.line);
      nucleusMat.uniforms.uColor.value.setHex(p.line);
      dotMat.color.setHex(p.dot);
    };
    setColorsRef.current = setColors;
    setColors(themeRef.current);

    // Sizing
    let width = 1;
    let height = 1;
    const resize = () => {
      width = wrap.clientWidth || 1;
      height = wrap.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Keep the organism a similar size on narrow and wide panels.
      camera.position.z = width / height < 0.9 ? 17 : 12.5;
      camera.updateProjectionMatrix();
      if (reduced) render(14);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Pointer parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const tip = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    let focusArm = 2;

    const render = (t: number) => {
      // Arms sway, breathe, and slowly reach.
      for (let i = 0; i < ARMS; i++) {
        const b = BASE_ARMS[i];
        tmp.set(
          Math.sin(t * 0.31 + i * 1.3) * 0.16,
          Math.cos(t * 0.27 + i * 2.1) * 0.16,
          Math.sin(t * 0.23 + i * 0.7) * 0.16
        );
        armDirs[i].copy(b).add(tmp).normalize();
        armLens[i] = BASE_LEN[i] * (0.9 + 0.1 * Math.sin(t * 0.55 + i * 1.7));
      }
      bodyMat.uniforms.uTime.value = t;
      nucleusMat.uniforms.uTime.value = t;

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      root.rotation.y = t * 0.07 + pointer.x * 0.35;
      root.rotation.x = 0.42 + pointer.y * 0.2;
      root.rotation.z = Math.sin(t * 0.05) * 0.1;
      nucleus.rotation.y = -t * 0.2;

      for (let i = 0; i < COUNT; i++) {
        const th = seeds[i * 4] + t * seeds[i * 4 + 3];
        const ph = seeds[i * 4 + 1] + Math.sin(t * 0.2 + i) * 0.05;
        const r = seeds[i * 4 + 2] + Math.sin(t * 0.4 + i * 0.37) * 0.08;
        dotPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        dotPos[i * 3 + 1] = r * Math.cos(ph) * 0.75;
        dotPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      }
      dotGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      // Callout: follow the tip of the focused arm. Cycle to whichever arm
      // faces the viewer most every few seconds.
      const slot = Math.floor(t / 6);
      if (slot !== lastSlot) {
        lastSlot = slot;
        let best = -Infinity;
        for (let i = 0; i < ARMS - 1; i++) {
          tmp.copy(armDirs[i]).applyQuaternion(root.quaternion);
          const score = tmp.z + tmp.x * 0.6 + (i === focusArm ? -0.5 : 0);
          if (score > best) {
            best = score;
            focusArm = i;
          }
        }
      }
      tip.copy(armDirs[focusArm]).multiplyScalar(armLens[focusArm] + 0.2);
      root.updateMatrixWorld();
      tip.applyMatrix4(root.matrixWorld).project(camera);
      const sx = (tip.x * 0.5 + 0.5) * width;
      const sy = (-tip.y * 0.5 + 0.5) * height;
      const dir = sx > width * 0.5 ? 1 : -1;
      const lx = sx + dir * 56;
      const ly = sy - 44;
      svgBoxRef.current?.setAttribute("x", String(sx - 6));
      svgBoxRef.current?.setAttribute("y", String(sy - 6));
      svgLineRef.current?.setAttribute("points", `${sx + dir * 6},${sy - 6} ${lx},${ly} ${lx + dir * 18},${ly}`);
      if (labelRef.current) {
        const lw = labelRef.current.offsetWidth;
        const x = dir > 0 ? lx + 22 : lx - 22 - lw;
        labelRef.current.style.transform = `translate(${x}px, ${ly - 9}px)`;
        labelRef.current.firstChild!.textContent = `ARM_0${focusArm + 1}`;
      }
      if (readoutRef.current) {
        readoutRef.current.textContent = `t ${t.toFixed(1).padStart(6, "0")}  θ ${(
          ((root.rotation.y * 180) / Math.PI) %
          360
        )
          .toFixed(0)
          .padStart(3, "0")}°`;
      }
    };
    let lastSlot = -1;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (visible) render((performance.now() - start) / 1000 + 14);
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    resize();
    if (reduced) render(14);
    else loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      bodyGeo.dispose();
      bodyMat.dispose();
      nucleus.geometry.dispose();
      nucleusMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="organism" ref={wrapRef} aria-hidden="true">
      <svg className="organism__callout">
        <rect ref={svgBoxRef} width="12" height="12" />
        <polyline ref={svgLineRef} />
      </svg>
      <div className="organism__label" ref={labelRef}>
        <span>ARM_01</span>
      </div>
      <div className="organism__meta organism__meta--tl">FIG. 01 — Morphology study</div>
      <div className="organism__meta organism__meta--br">
        <span ref={readoutRef} />
      </div>
    </div>
  );
}
