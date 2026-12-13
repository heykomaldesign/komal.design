"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "./LifeMarquee";

/**
 * CurvedRibbonCarousel — zero-dependency WebGL2 3D concave ribbon carousel.
 *
 * Maps a continuous strip of photo cards onto the inner surface of a 3D cylinder
 * (concave curve: cards sweep closer and taller at the edges, receding in the center).
 * - Continuous smooth auto-drift with seamless infinite wrapping
 * - Pointer drag / swipe with momentum inertia
 * - Subtle scroll-velocity boost (matching the site's marquee feel)
 * - Rounded corners via SDF + anisotropic mipmapped textures
 * - Falls back to a flat row if WebGL2 is unavailable
 */

const VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos; // [-0.5..0.5] x [-0.5..0.5]
layout(location = 1) in vec2 aUv;

uniform mat4 uProj;
uniform float uArcCenter;   // card center arc-length (world units)
uniform float uCardW;       // card arc width
uniform float uCardH;       // card height
uniform float uRadius;      // cylinder radius (concave)
uniform float uDist;        // camera distance to center of curve
uniform float uTilt;        // subtle editorial X-tilt (radians)

out vec2 vUv;
out float vDepth;

void main() {
  float s = uArcCenter + aPos.x * uCardW;
  float theta = s / uRadius;

  // Concave cylinder: center sits at -uDist, edges curve forward (+Z) toward camera
  float x = uRadius * sin(theta);
  float zCurve = -uDist + uRadius * (1.0 - cos(theta));
  float y = aPos.y * uCardH;

  // Subtle editorial tilt around X
  float ct = cos(uTilt);
  float st = sin(uTilt);
  float yTilted = y * ct - zCurve * st;
  float zTilted = y * st + zCurve * ct;

  vUv = aUv;
  // 0 at center, 1 toward outer edges
  vDepth = clamp(abs(theta) / 0.85, 0.0, 1.0);

  gl_Position = uProj * vec4(x, yTilted, zTilted, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
in float vDepth;

uniform sampler2D uTex;
uniform vec2 uCardSize;   // world/pixel proportions for corner radius & cover crop
uniform float uImgAspect; // natural width / height
uniform float uRadiusPx;  // corner radius relative to card height

out vec4 outColor;

float roundedBoxSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  // Cover-crop UV so any image aspect fills the card cleanly without stretching
  float cardAspect = uCardSize.x / uCardSize.y;
  vec2 uv = vUv;
  if (uImgAspect > cardAspect) {
    float scale = cardAspect / uImgAspect;
    uv.x = (uv.x - 0.5) * scale + 0.5;
  } else {
    float scale = uImgAspect / cardAspect;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  }

  vec3 tex = texture(uTex, uv).rgb;

  // Crisp anti-aliased rounded corners
  vec2 halfSize = vec2(0.5 * cardAspect, 0.5);
  vec2 pos = (vUv - 0.5) * vec2(cardAspect, 1.0);
  float d = roundedBoxSDF(pos, halfSize, uRadiusPx);
  float aa = max(fwidth(d), 0.0015);
  float alpha = 1.0 - smoothstep(-aa, aa, d);

  if (alpha < 0.01) discard;

  // Very subtle depth shading toward center, bright & crisp at foreground edges
  float shade = mix(0.95, 1.0, vDepth);
  outColor = vec4(tex * shade * alpha, alpha);
}
`;

function perspectiveMatrix(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function buildSubdividedQuad(cols: number): { verts: Float32Array; indices: Uint16Array } {
  const verts = new Float32Array((cols + 1) * 2 * 4);
  let v = 0;
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const x = u - 0.5;
    // bottom vertex (y = -0.5, v = 1 in image space)
    verts[v++] = x;
    verts[v++] = -0.5;
    verts[v++] = u;
    verts[v++] = 1;
    // top vertex (y = +0.5, v = 0 in image space)
    verts[v++] = x;
    verts[v++] = 0.5;
    verts[v++] = u;
    verts[v++] = 0;
  }

  const indices = new Uint16Array(cols * 6);
  let idx = 0;
  for (let i = 0; i < cols; i++) {
    const b0 = i * 2;
    const t0 = b0 + 1;
    const b1 = b0 + 2;
    const t1 = b0 + 3;
    indices[idx++] = b0;
    indices[idx++] = b1;
    indices[idx++] = t0;
    indices[idx++] = t0;
    indices[idx++] = b1;
    indices[idx++] = t1;
  }
  return { verts, indices };
}

export default function CurvedRibbonCarousel({
  photos,
  className = "",
}: {
  photos: Photo[];
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !photos.length) return;

    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    if (!gl || gl.isContextLost()) {
      setFallback(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error("CurvedRibbonCarousel shader:", gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(prog);

    const { verts, indices } = buildSubdividedQuad(24);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

    const uProj = gl.getUniformLocation(prog, "uProj");
    const uArcCenter = gl.getUniformLocation(prog, "uArcCenter");
    const uCardW = gl.getUniformLocation(prog, "uCardW");
    const uCardH = gl.getUniformLocation(prog, "uCardH");
    const uRadius = gl.getUniformLocation(prog, "uRadius");
    const uDist = gl.getUniformLocation(prog, "uDist");
    const uTilt = gl.getUniformLocation(prog, "uTilt");
    const uTex = gl.getUniformLocation(prog, "uTex");
    const uCardSize = gl.getUniformLocation(prog, "uCardSize");
    const uImgAspect = gl.getUniformLocation(prog, "uImgAspect");
    const uRadiusPx = gl.getUniformLocation(prog, "uRadiusPx");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");
    const maxAniso = anisoExt
      ? (gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number)
      : 1;

    // Load textures for each unique photo
    const textures = photos.map((p) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      // 1x1 neutral ghost placeholder while image decodes
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([220, 220, 220, 255]),
      );

      const state = { tex, aspect: p.w / p.h, loaded: false };
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (gl.isContextLost()) return;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (anisoExt && maxAniso > 1) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
        }
        gl.generateMipmap(gl.TEXTURE_2D);
        state.aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        state.loaded = true;
      };
      img.src = p.src;
      return state;
    });

    // Repeat photos only when there are too few to fill the loop
    const copies = photos.length < 8 ? 2 : 1;
    const totalCards = photos.length * copies;

    const FOV_Y = (36 * Math.PI) / 180;
    const TAN_HALF = Math.tan(FOV_Y / 2);
    let width = 1;
    let height = 1;
    let proj = perspectiveMatrix(FOV_Y, 16 / 9, 0.1, 100);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, wrap.clientWidth);
      const ch = Math.max(1, wrap.clientHeight);
      const pw = Math.round(cw * dpr);
      const ph = Math.round(ch * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      width = cw;
      height = ch;
      gl.viewport(0, 0, pw, ph);
      proj = perspectiveMatrix(FOV_Y, cw / ch, 0.1, 100);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const BASE_SPEED = 0.42; // world units/sec
    let pos = 0;
    let target = 0;
    let vel = 0;
    let dragging = false;
    let wheelTimer = 0;
    let lastX = 0;
    let lastMoveT = 0;
    let visible = true;
    let raf = 0;
    let lastT = performance.now();

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= 400;

      // Scroll down/forward -> decrease pos -> increase arc -> images move left to right
      target -= delta * 0.0045;
      vel = 0;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        wheelTimer = 0;
      }, 450);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      lastX = e.clientX;
      lastMoveT = performance.now();
      vel = 0;
      wrap.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastMoveT) / 1000);
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      lastMoveT = now;

      const worldDx = (dx / Math.max(200, width)) * 3.8;
      pos -= worldDx;
      target = pos;
      vel = -worldDx / dt;
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      wrap.style.cursor = "grab";
    };

    const mod = (a: number, n: number) => ((a % n) + n) % n;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (visible) {
        if (!dragging) {
          if (Math.abs(vel) > 0.001) {
            target += vel * dt;
            vel *= Math.pow(0.06, dt);
          } else if (!wheelTimer && !reduced) {
            target += BASE_SPEED * dt;
          }
          pos += (target - pos) * (1 - Math.exp(-dt * 9));
        }

        // Exact closed-form concave cylinder geometry derived from viewport aspect ratio
        // so outer edge cards stay within 76% of canvas height (never clipped on wide screens)
        const asp = width / Math.max(1, height);
        const dist = 3.6;
        const deltaZ = asp < 1.8 ? 0.62 : 1.1;
        const zEdge = dist - deltaZ;
        const xEdge = zEdge * asp * TAN_HALF;
        const radius = (xEdge * xEdge + deltaZ * deltaZ) / (2 * deltaZ);
        const cardH = 2 * zEdge * TAN_HALF * 0.76;
        const cardAspect = 420 / 397; // match existing strip image dimensions
        const cardW = cardH * cardAspect;
        const gap = cardH * 0.085;
        const step = cardW + gap;
        const loopLen = totalCards * step;
        const tilt = 0.0;

        // Compute normalized corner radius corresponding to 16px on screen
        const cardPxH = (cardH / (2 * dist * TAN_HALF)) * height;
        const cornerNorm = 16 / Math.max(80, cardPxH);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniformMatrix4fv(uProj, false, proj);
        gl.uniform1f(uCardW, cardW);
        gl.uniform1f(uCardH, cardH);
        gl.uniform1f(uRadius, radius);
        gl.uniform1f(uDist, dist);
        gl.uniform1f(uTilt, tilt);
        gl.uniform2f(uCardSize, cardW, cardH);
        gl.uniform1f(uRadiusPx, cornerNorm);
        gl.uniform1i(uTex, 0);

        const maxVisibleTheta = Math.asin(Math.min(0.98, xEdge / radius)) + (cardW / radius) * 0.8;

        for (let i = 0; i < totalCards; i++) {
          const arc = mod(i * step - pos + loopLen / 2, loopLen) - loopLen / 2;
          const theta = arc / radius;
          if (Math.abs(theta) > maxVisibleTheta) continue; // cull off-screen backside

          const t = textures[i % photos.length];
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, t.tex);
          gl.uniform1f(uArcCenter, arc);
          gl.uniform1f(uImgAspect, t.aspect);
          gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(wrap);

    wrap.addEventListener("wheel", onWheel, { passive: false });
    wrap.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(wheelTimer);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("wheel", onWheel);
      wrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      textures.forEach((t) => gl.deleteTexture(t.tex));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ebo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [photos]);

  if (fallback) {
    return (
      <div className={`flex gap-3 overflow-x-auto px-5 ${className}`}>
        {photos.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.src}
            src={p.src}
            alt={p.alt}
            style={{ aspectRatio: `${p.w} / ${p.h}` }}
            className="h-[64vw] w-auto shrink-0 rounded-[16px] object-cover tablet:h-[27.5vw]"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      className={`relative h-[74vw] max-h-[540px] min-h-[260px] w-full select-none overflow-hidden tablet:h-[34vw] ${className}`}
      aria-label="Studio & inspiration photo carousel"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
