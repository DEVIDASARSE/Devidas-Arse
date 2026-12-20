"use client";
import { useEffect, useRef } from "react";
import { lowPower, prefersReduced } from "@/lib/loaded";

/**
 * Real-time 3D particle object in raw WebGL (no library, ~4 KB).
 * - "sphere": a breathing golden particle globe (home hero)
 * - "torus":  a spinning film-reel ring (editor hero)
 * Mouse/touch rotates it, scroll twists and disperses it. Renders only while on screen,
 * scales particle count and pixel ratio to the device, and simply stays hidden if WebGL is unavailable.
 */
const VS = `
attribute vec3 p; attribute float s;
uniform float t, scroll, dpr, size; uniform vec2 rot; uniform float aspect;
varying float vA; varying float vS;
vec3 rx(vec3 v,float a){float c=cos(a),n=sin(a);return vec3(v.x,c*v.y-n*v.z,n*v.y+c*v.z);}
vec3 ry(vec3 v,float a){float c=cos(a),n=sin(a);return vec3(c*v.x+n*v.z,v.y,-n*v.x+c*v.z);}
void main(){
  vec3 v=p;
  float w=sin(v.x*3.1+t*.9)*cos(v.y*2.7+t*.7)*sin(v.z*2.3+t*.8);
  v*=1.+w*.09+scroll*.55*s;
  v=ry(v,t*.12+rot.x+scroll*2.2); v=rx(v,.35+rot.y);
  float z=v.z+3.2;
  gl_Position=vec4(v.x/z*2.9/aspect, v.y/z*2.9, 0., 1.);
  gl_PointSize=size*dpr*(1.6+s*1.4)/z*(1.+w*.6);
  vA=(1.-smoothstep(2.2,4.6,z))*(1.-scroll*.85); vS=s;
}`;
const FS = `
precision mediump float; varying float vA; varying float vS; uniform vec3 c1, c2;
void main(){
  vec2 d=gl_PointCoord-.5; float r=length(d); if(r>.5) discard;
  float a=1.-smoothstep(0.,.5,r); a*=a;
  gl_FragColor=vec4(mix(c1,c2,vS)*(.75+a*.7), min(1.,a*vA*1.25));
}`;

function points(shape: "sphere" | "torus", n: number) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const s = Math.random();
    if (shape === "sphere") {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      const k = 1 + (Math.random() - 0.5) * 0.04;
      pos.set([Math.cos(th) * r * k, y * k, Math.sin(th) * r * k], i * 3);
    } else {
      const u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2, R = 1, r = 0.28 + (s > 0.85 ? 0.08 : 0);
      pos.set([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)], i * 3);
    }
    seed[i] = s;
  }
  return { pos, seed };
}

export default function Orb3D({ shape = "sphere", className = "", trigger }: { shape?: "sphere" | "torus"; className?: string; trigger?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = box.current; if (!host) return;
    // A fresh canvas per mount: a canvas whose context was released can never be reused.
    const canvas = document.createElement("canvas"); host.appendChild(canvas);
    const gl = (canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" }) as WebGLRenderingContext | null);
    if (!gl) { canvas.remove(); return; }
    const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(prog);
    const weak = lowPower(), small = window.innerWidth < 700;
    const N = weak ? 1800 : small ? 2600 : 5200;
    const { pos, seed } = points(shape, N);
    const buf = (data: Float32Array, name: string, size: number) => {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    buf(pos, "p", 3); buf(seed, "s", 1);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uT = U("t"), uScroll = U("scroll"), uDpr = U("dpr"), uSize = U("size"), uRot = U("rot"), uAsp = U("aspect");
    const css = getComputedStyle(host);
    const hex = (v: string, fb: number[]) => { const m = v.trim().match(/^#([\da-f]{6})$/i); return m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16) / 255) : fb; };
    gl.uniform3fv(U("c1"), hex(css.getPropertyValue("--accent"), [0.79, 0.66, 0.43]));
    gl.uniform3fv(U("c2"), hex(css.getPropertyValue("--accent2"), [0.91, 0.84, 0.66]));
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    let w = 0, h = 0, dpr = 1, visible = true, raf = 0, alive = true;
    const rot = { x: 0, y: 0, tx: 0, ty: 0 }; let scroll = 0, sTarget = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, weak ? 1.25 : 1.75);
      w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = 0; if (!alive || !visible) return;
      const still = prefersReduced();
      rot.x += (rot.tx - rot.x) * 0.05; rot.y += (rot.ty - rot.y) * 0.05; scroll += (sTarget - scroll) * 0.08;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, still ? 0 : (now - t0) / 1000); gl.uniform1f(uScroll, scroll); gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uSize, Math.min(w, h) / (shape === "torus" ? 150 : 170)); gl.uniform2f(uRot, rot.x, rot.y); gl.uniform1f(uAsp, w / h);
      gl.drawArrays(gl.POINTS, 0, N);
      if (!still) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible && alive) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(() => { resize(); kick(); }); ro.observe(canvas); resize();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }); io.observe(canvas);
    const move = (e: PointerEvent) => { rot.tx = (e.clientX / window.innerWidth - 0.5) * 1.1; rot.ty = (e.clientY / window.innerHeight - 0.5) * 0.7; kick(); };
    const sec = trigger ? document.querySelector<HTMLElement>(trigger) : host.parentElement;
    const onScroll = () => { if (!sec) return; const b = sec.getBoundingClientRect(); sTarget = Math.min(1, Math.max(0, -b.top / (b.height * 0.8))); kick(); };
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", vis);
    const motion = new MutationObserver(kick); motion.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); alive = false; canvas.remove(); });
    requestAnimationFrame(() => host.classList.add("in"));
    kick();
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); motion.disconnect(); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", onScroll); document.removeEventListener("visibilitychange", vis); gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove(); };
  }, [shape, trigger]);
  return <div ref={box} className={`orb3d ${className}`} aria-hidden="true" />;
}
