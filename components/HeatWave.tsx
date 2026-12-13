"use client";

import { useEffect, useRef } from "react";

/**
 * HeatWave — slow, silky red smoke on black (WebGL, one fragment shader).
 *
 * How it works: domain-warped fractal noise → soft threshold (big blobs with
 * soft edges) → black → deep red → hot red colour ramp, plus a tiny
 * "light from one side" offset so the folds get thin cloth-like creases.
 *
 * - Renders at reduced resolution (the effect is soft anyway) → cheap on GPU
 * - Pauses when off-screen / tab hidden
 * - prefers-reduced-motion → draws one still frame
 * - No WebGL → CSS gradient fallback stays visible
 *
 * Tweak: speed, scale, colors. Everything else is in the shader below.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uTime;
uniform float uScale;
uniform vec3  uDeep;
uniform vec3  uHot;
uniform vec2  uMouse;
uniform float uMouseStrength;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

// smooth gradient noise
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(dot(hash(i),                  f),
        dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.42;
  }
  return v;
}

// the whole smoke field: returns height (x) and the warp (yz) for shading
float field(vec2 p, float t) {
  vec2 q = vec2(fbm(p + vec2(0.0, t)),
                fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + 0.9 * t),
                fbm(p + 2.2 * q + vec2(8.3, 2.8) - 0.7 * t));
  return fbm(p + 2.2 * r);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;          // 0..1, y up
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * uScale;
  float t = uTime * 0.06;

  // Cursor follow: gently pull nearby smoke folds and heat toward the cursor (0 when inactive)
  vec2 mouseDiff = vec2((uv.x - uMouse.x) * asp, uv.y - uMouse.y);
  float mouseDist2 = dot(mouseDiff, mouseDiff);
  float mouseInfl = exp(-mouseDist2 * 2.4) * uMouseStrength;
  p -= mouseDiff * mouseInfl * 0.38;
  p -= (uMouse - 0.5) * 0.14 * uMouseStrength;

  float f  = field(p, t);
  // second sample, nudged "towards the light" → difference = soft creases
  float f2 = field(p + vec2(0.035, 0.05), t);
  float crease = (f2 - f) * 7.0;

  // more smoke towards the bottom, clear black towards the top
  float m = f * 2.4 + 0.5 + (0.5 - uv.y) * 0.5 + mouseInfl * 0.45;

  float body = smoothstep(0.38, 0.62, m);
  float heat = smoothstep(0.5, 0.8, m);

  vec3 col = vec3(0.0);
  col = mix(col, uDeep, body);
  col = mix(col, uHot, heat);
  col *= 1.0 + clamp(crease, -1.0, 0.0) * body * 0.6;

  // faint dark vignette at the very edges so it sits inside the card
  col *= 0.92 + 0.08 * smoothstep(0.0, 0.25, uv.x) * smoothstep(0.0, 0.25, 1.0 - uv.x);

  // 1-level dither → no banding on the smooth gradients
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 255.0;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

type Props = {
  className?: string;
  /** animation speed multiplier (1 = like the reference) */
  speed?: number;
  /** noise scale — higher = more, smaller folds */
  scale?: number;
  /** darker red body, rgb 0–1 */
  deep?: [number, number, number];
  /** brightest red, rgb 0–1 */
  hot?: [number, number, number];
  /** render resolution vs. CSS size (0.5 = half) */
  quality?: number;
};

export default function HeatWave({
  className = "",
  speed = 1,
  scale = 1.0,
  deep = [0.5, 0.17, 0.1],
  hot = [1.0, 0.365, 0.216], // #FF5D37
  quality = 0.6,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl || gl.isContextLost()) return; // CSS fallback on the wrapper stays visible

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error("HeatWave shader:", gl.getShaderInfoLog(s));
      }
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]), // one oversized triangle
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uMouseStrength = gl.getUniformLocation(prog, "uMouseStrength");
    gl.uniform1f(gl.getUniformLocation(prog, "uScale"), scale);
    gl.uniform3f(gl.getUniformLocation(prog, "uDeep"), ...deep);
    gl.uniform3f(gl.getUniformLocation(prog, "uHot"), ...hot);
    gl.uniform2f(uMouse, 0.5, 0.5);
    gl.uniform1f(uMouseStrength, 0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr * quality));
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr * quality));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const START = 14; // start offset → nice composition on first frame
    let raf = 0;
    let visible = true;
    let t0 = performance.now();
    let acc = START;
    let targetX = 0.5;
    let targetY = 0.5;
    let curX = 0.5;
    let curY = 0.5;
    let targetStrength = 0;
    let strength = 0;

    const draw = (time: number) => {
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, curX, curY);
      gl.uniform1f(uMouseStrength, strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      const dt = Math.min((now - t0) / 1000, 0.1);
      t0 = now;
      acc += dt * speed;

      const followAlpha = 1 - Math.exp(-dt * 3.5);
      curX += (targetX - curX) * followAlpha;
      curY += (targetY - curY) * followAlpha;
      const fadeRate = targetStrength > strength ? 3.5 : 1.8;
      strength += (targetStrength - strength) * (1 - Math.exp(-dt * fadeRate));

      draw(acc);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (raf || reduced) return;
      t0 = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    draw(START);

    const ro = new ResizeObserver(() => {
      resize();
      draw(acc);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);

    const container = canvas.closest("footer") ?? canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      if (strength < 0.01) {
        curX = nx;
        curY = ny;
      }
      targetX = nx;
      targetY = ny;
      targetStrength = 1;
    };
    const onPointerLeave = () => {
      targetStrength = 0;
    };
    container?.addEventListener("pointermove", onPointerMove, { passive: true });
    container?.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      container?.removeEventListener("pointermove", onPointerMove);
      container?.removeEventListener("pointerleave", onPointerLeave);
      // NOTE: don't call loseContext() here. React StrictMode (dev) re-runs this effect on the
      // same <canvas>, and getContext() would hand back the dead context → blank/white canvas.
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      // fallback if WebGL isn't available
      style={{
        background:
          "radial-gradient(60% 70% at 25% 85%, rgba(240,40,60,.75), transparent 70%), radial-gradient(50% 60% at 80% 100%, rgba(160,10,30,.7), transparent 70%)",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full bg-black" />
    </div>
  );
}
