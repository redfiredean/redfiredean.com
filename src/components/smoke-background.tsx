/* RED FIRE: ScreenSpace AI's smoke, from screenspace-admin's stand-in copy (which carries one upstream guard). Departures, each marked RED FIRE below: the dye is the logo's red drifting toward its orange instead of the full rainbow, at a little more strength so red reads as bright, and touch drags paint it too, so phone visitors see it. And a `contained` mode for the smoke inside a hovered card (CardSmoke): the canvas fills its parent box, only a pointer inside that box paints, and `resetRef` wipes the field when it moves to another card. */
"use client";

import { SITE } from "@/lib/sites";
import { useEffect, useRef, useState } from "react";

/**
 * Cursor-reactive WebGL "smoke" — the -2 slot of the signature background,
 * mounted on home by `_components/launcher/launcher-frame.tsx` and on `/start`
 * by `(narrative-onboarding)/layout.tsx`, between the solid ground and the dot
 * grid.
 *
 * A GPU fluid simulation (Stam-style: advect → divergence → Jacobi pressure
 * solve → gradient subtract) that emits faint, slowly-dissipating colour where
 * the pointer moves, and nowhere else — a still cursor leaves a still field. It
 * runs at 60fps with 20 pressure iterations — the
 * cadence that gives the smoke its fluid read; halving either leaves it looking
 * stepped and thin.
 *
 * VIEWPORT-SIZED, and cheaper than that sounds. The simulation buffers are
 * resolution-capped (48 for velocity / pressure, 256 for dye) and do not track
 * the canvas at all; the only pass that scales with canvas pixels is the final
 * `blit(null)`, and its backing store is held at CSS-pixel size on every
 * display. The loop is capped at 60fps, so a 120Hz display does not double the
 * work.
 *
 * INPUT binds to `window`. The canvas is `pointer-events-none` under content
 * that takes every click, so no ancestor could receive the pointer — and the
 * wash spans the viewport, so it should react to the cursor over the rail too.
 *
 * The context clears to transparent, so every frame composites the dye over the
 * ground beneath it; the dot grid above masks it into a shimmering dot field
 * rather than a coloured smear.
 *
 * Honors `prefers-reduced-motion`: when reduced, the simulation never starts and
 * home keeps its still ground.
 *
 * And it stops entirely when there is nothing to draw: once the pointer has been
 * still for `IDLE_PARK_S` the dye has dissipated to nothing, so the loop parks
 * and the next pointer move re-arms it. It parks too while it is INVISIBLE — a
 * hidden tab, or `paused`, the frame's "an app is open over home" flag; see the
 * `step()` park for what it costs to ignore that one. A lost GPU context parks
 * it as well, and a restored one rebuilds the canvas from scratch.
 */
// Seconds of pointer stillness before the loop parks. The dye dissipates at
// 3/s, so by 4s even a stack of splats is far below one 8-bit step.
const IDLE_PARK_S = 4;

type SmokeProps = {
  paused?: boolean;
  touch?: boolean;
  /** RED FIRE: fill the parent box instead of the viewport; see the header. */
  contained?: boolean;
  /** RED FIRE: dye strength (0.9 for the background, lower inside a card). */
  strength?: number;
  /** RED FIRE: "fire" drifts from the logo's red to its orange; "deep" stays
   *  between a dark crimson and the logo's red. */
  palette?: "fire" | "deep";
  /** RED FIRE: how wide each puff is, as a multiple of upstream's. */
  size?: number;
  /** RED FIRE: how fast the fluid moves, as a multiple of upstream's. */
  speed?: number;
  /** RED FIRE: how hard the pointer pushes the fluid, as a multiple of upstream's. */
  force?: number;
  /** RED FIRE: how fast the colour fades, per second of wall-clock time
   *  (upstream 3). Independent of `speed`. */
  fade?: number;
  className?: string;
  /** RED FIRE: set to a function that clears the whole field. */
  resetRef?: { current: (() => void) | null };
};

export function SmokeBackground({
  paused = false,
  touch = true,
  contained = false,
  strength = 0.9,
  palette = "fire",
  size = 1,
  speed = 1,
  force = 1,
  fade = 3,
  className = "pointer-events-none fixed inset-0 z-[-1] h-full w-full",
  resetRef,
}: SmokeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Bumped when a lost GL context is restored: it remounts the canvas and
  // re-runs the simulation effect, because every GL object died with the
  // context and rebuilding from scratch is the only honest restore.
  const [generation, setGeneration] = useState(0);
  // Latest-value ref. The simulation is built once per context, and tearing it
  // down to rebuild every GL object every time an app opens would cost far more
  // than it saves, so the loop READS the flag
  // through this ref instead of taking it as a dependency.
  const pausedRef = useRef(paused);
  // RED FIRE: the tuning dials, read by the running loop through a ref so a
  // change applies live instead of waiting for the simulation to rebuild.
  const tune = useRef({ strength, palette, size, speed, force, fade });
  useEffect(() => {
    tune.current = { strength, palette, size, speed, force, fade };
  }, [strength, palette, size, speed, force, fade]);
  // The loop's re-arm, published by the simulation effect so an app closing can
  // restart the drift without waiting for the pointer to move.
  const resumeRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeRef.current?.();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // ── Sizing: track the canvas box, which is now the viewport. ───────────
    // A `const` arrow rather than a hoisted `function`: a function declaration is
    // in scope ABOVE the `if (!canvas) return` guard, so TS re-widens `canvas`
    // back to nullable inside it and the body has to re-prove what the effect
    // already proved. An arrow declared after the narrowing keeps it.
    const resize = () => {
      // CSS-pixel size, whatever the device pixel ratio. The dye is 256 texels
      // tall — several CSS pixels per texel — and the dot grid samples it every
      // 9.375px, so a denser backing store adds no detail; and blit(null) is the
      // only pass that scales with it, so this is the cut that matters on
      // Retina/4K.
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w !== 0 && h !== 0) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();

    // ── GL object registries (loop-freed in teardown). ─────────────────────
    const shaders: WebGLShader[] = [];
    const programs: WebGLProgram[] = [];
    const buffers: WebGLBuffer[] = [];
    const textures: WebGLTexture[] = [];
    const framebuffers: WebGLFramebuffer[] = [];

    // ── Loop state (declared early; handlers below re-arm the loop). ───────
    // `performance.now()`, the clock rAF's own timestamp is on.
    let lastTime = performance.now();
    let raf = 0;
    let contextLost = false;
    // Assigned once the simulation is built; never invoked before then.
    let step: FrameRequestCallback = () => {};
    // Re-arm a parked loop, unless something still wants it parked. Reset
    // `lastTime` so the first post-resume `dt` doesn't spike.
    const start = () => {
      if (raf !== 0 || contextLost || pausedRef.current || document.hidden) return;
      lastTime = performance.now();
      raf = requestAnimationFrame(step);
    };

    // ── Pointer state (canvas-relative); rect cached, not recomputed per move.
    // Bound to `window`: the canvas and every ancestor up to the fixed backdrop
    // are `pointer-events-none`, so no ancestor listener would ever fire. The
    // rect is still subtracted rather than assumed to be the origin, so an inset
    // canvas keeps working; it is refreshed by the ResizeObserver below, which a
    // viewport resize also trips. No scroll listener: a fixed layer does not move
    // under the page.
    const pointer = { x: 0, y: 0, px: 0, py: 0, moved: false };
    let rect = canvas.getBoundingClientRect();
    let inside = false;
    const onMove = (e: MouseEvent) => {
      // RED FIRE: a contained canvas scrolls and moves between cards, so its
      // rect is re-read per move, and only a pointer inside it paints. Entering
      // starts a fresh stroke rather than a jump from where it left.
      if (contained) {
        rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const now = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
        if (!now) {
          inside = false;
          return;
        }
        if (!inside) {
          inside = true;
          pointer.x = pointer.px = x;
          pointer.y = pointer.py = y;
          return;
        }
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.moved = true;
      start();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      rect = canvas.getBoundingClientRect();
    });
    resizeObserver.observe(canvas);
    window.addEventListener("mousemove", onMove, { passive: true });
    // RED FIRE: a finger dragging (or scrolling) paints the smoke too.
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      pointer.x = pointer.px = t.clientX - rect.left;
      pointer.y = pointer.py = t.clientY - rect.top;
    };
    if (touch && !contained) {
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const ctxOpts: WebGLContextAttributes = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
    };
    const gl = (canvas.getContext("webgl2", ctxOpts) ?? canvas.getContext("webgl", ctxOpts)) as
      | WebGL2RenderingContext
      | WebGLRenderingContext
      | null;

    // A GPU reset, a GPU switch or waking from sleep can take the context away.
    // Every GL call then no-ops, so an unguarded loop would keep scheduling
    // frames that draw nothing, forever. Park instead; `preventDefault()` is
    // what makes the context restorable at all.
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onContextRestored = () => setGeneration((n) => n + 1);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const teardown = () => {
      resumeRef.current = null;
      if (resetRef) resetRef.current = null;
      cancelAnimationFrame(raf);
      raf = 0;
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouch);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (gl) {
        for (const shader of shaders) gl.deleteShader(shader);
        for (const program of programs) gl.deleteProgram(program);
        for (const buffer of buffers) gl.deleteBuffer(buffer);
        for (const texture of textures) gl.deleteTexture(texture);
        for (const framebuffer of framebuffers) gl.deleteFramebuffer(framebuffer);
        // No loseContext() here: under Strict Mode (and HMR/route remounts) the
        // effect's cleanup runs on the *same* reused <canvas> before the real
        // re-mount, and loseContext() would force that shared context into a
        // permanently lost state with no restore path — the deletes above
        // already free the GPU resources.
      }
    };

    if (!gl) {
      console.warn("WebGL not available – skipping smoke background");
      return teardown;
    }

    const isWebGL2 =
      typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;

    // ── Half-float texture support (required for the simulation buffers). ──
    let halfFloatType: number | null = null;
    let supportsLinear: object | null = null;
    if (isWebGL2) {
      const gl2 = gl as WebGL2RenderingContext;
      gl2.getExtension("EXT_color_buffer_float");
      supportsLinear = gl2.getExtension("OES_texture_float_linear");
      halfFloatType = gl2.HALF_FLOAT;
    } else {
      const halfFloatExt = gl.getExtension("OES_texture_half_float");
      supportsLinear = gl.getExtension("OES_texture_half_float_linear");
      halfFloatType = halfFloatExt ? halfFloatExt.HALF_FLOAT_OES : null;
      if (halfFloatType === null) {
        console.warn("Half-float textures unavailable – skipping smoke background");
        return teardown;
      }
    }

    // ── Shader/program helpers. Return null on failure so the effect can bail
    // to `return teardown` and degrade to the static dot overlay. ───────────
    const compile = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type) as WebGLShader;
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Smoke shader compile failed:", gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };
    const link = (vert: WebGLShader, frag: WebGLShader): WebGLProgram | null => {
      const program = gl.createProgram() as WebGLProgram;
      programs.push(program);
      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("Smoke program link failed:", gl.getProgramInfoLog(program));
        return null;
      }
      return program;
    };
    // Resolve every active uniform location once after link. The
    // per-frame sim loop reads these maps instead of calling getUniformLocation
    // ~38×/frame (~2280/sec) — behaviour-identical, biggest active-CPU win.
    const getUniforms = <K extends string>(
      program: WebGLProgram,
      names: readonly K[],
    ): Record<K, WebGLUniformLocation | null> => {
      const uniforms = {} as Record<K, WebGLUniformLocation | null>;
      for (const name of names) uniforms[name] = gl.getUniformLocation(program, name);
      return uniforms;
    };
    const fragment = (source: string) => compile(gl.FRAGMENT_SHADER, source);

    gl.clearColor(0, 0, 0, 0);

    const baseVertexShader = compile(
      gl.VERTEX_SHADER,
      "attribute vec2 a;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texelSize;void main(){vUv=a*0.5+0.5;vL=vUv-vec2(texelSize.x,0.0);vR=vUv+vec2(texelSize.x,0.0);vT=vUv+vec2(0.0,texelSize.y);vB=vUv-vec2(0.0,texelSize.y);gl_Position=vec4(a,0.0,1.0);}",
    );

    const advectionShader = fragment(
      "precision highp float;varying vec2 vUv;uniform sampler2D uVelocity,uSource;uniform vec2 texelSize;uniform float dt,dissipation;void main(){vec2 c=vUv-dt*texture2D(uVelocity,vUv).xy*texelSize;gl_FragColor=texture2D(uSource,c)/(1.0+dissipation*dt);}",
    );
    const divergenceShader = fragment(
      "precision mediump float;varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uVelocity;void main(){float L=texture2D(uVelocity,vL).x;float R=texture2D(uVelocity,vR).x;float T=texture2D(uVelocity,vT).y;float B=texture2D(uVelocity,vB).y;vec2 C=texture2D(uVelocity,vUv).xy;if(vL.x<0.0)L=-C.x;if(vR.x>1.0)R=-C.x;if(vT.y>1.0)T=-C.y;if(vB.y<0.0)B=-C.y;gl_FragColor=vec4(0.5*(R-L+T-B),0.0,0.0,1.0);}",
    );
    const pressureShader = fragment(
      "precision mediump float;varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uPressure,uDivergence;void main(){float L=texture2D(uPressure,vL).x;float R=texture2D(uPressure,vR).x;float T=texture2D(uPressure,vT).x;float B=texture2D(uPressure,vB).x;float d=texture2D(uDivergence,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*0.25,0.0,0.0,1.0);}",
    );
    const gradientShader = fragment(
      "precision mediump float;varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uPressure,uVelocity;void main(){float L=texture2D(uPressure,vL).x;float R=texture2D(uPressure,vR).x;float T=texture2D(uPressure,vT).x;float B=texture2D(uPressure,vB).x;vec2 v=texture2D(uVelocity,vUv).xy;v.xy-=vec2(R-L,T-B);gl_FragColor=vec4(v,0.0,1.0);}",
    );
    const splatShader = fragment(
      "precision highp float;varying vec2 vUv;uniform sampler2D uTarget;uniform float aspectRatio;uniform vec3 color;uniform vec2 point;uniform float radius;void main(){vec2 p=vUv-point;p.x*=aspectRatio;vec3 s=exp(-dot(p,p)/radius)*color;gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+s,1.0);}",
    );
    const clearShader = fragment(
      "precision mediump float;varying vec2 vUv;uniform sampler2D uTexture;uniform float value;void main(){gl_FragColor=value*texture2D(uTexture,vUv);}",
    );
    const displayShader = fragment(
      "precision highp float;varying vec2 vUv;uniform sampler2D uTexture;void main(){vec3 c=texture2D(uTexture,vUv).rgb;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}",
    );

    // A failed compile leaves a null; bail before linking (partial GL state is
    // disposed by teardown).
    if (
      !baseVertexShader ||
      !advectionShader ||
      !divergenceShader ||
      !pressureShader ||
      !gradientShader ||
      !splatShader ||
      !clearShader ||
      !displayShader
    ) {
      return teardown;
    }

    const advectionProgram = link(baseVertexShader, advectionShader);
    const divergenceProgram = link(baseVertexShader, divergenceShader);
    const pressureProgram = link(baseVertexShader, pressureShader);
    const gradientProgram = link(baseVertexShader, gradientShader);
    const splatProgram = link(baseVertexShader, splatShader);
    const clearProgram = link(baseVertexShader, clearShader);
    const displayProgram = link(baseVertexShader, displayShader);

    if (
      !advectionProgram ||
      !divergenceProgram ||
      !pressureProgram ||
      !gradientProgram ||
      !splatProgram ||
      !clearProgram ||
      !displayProgram
    ) {
      return teardown;
    }

    // Cached uniform locations, one map per program.
    const advectionU = getUniforms(advectionProgram, [
      "texelSize",
      "uVelocity",
      "uSource",
      "dt",
      "dissipation",
    ]);
    const divergenceU = getUniforms(divergenceProgram, ["texelSize", "uVelocity"]);
    const pressureU = getUniforms(pressureProgram, ["texelSize", "uDivergence", "uPressure"]);
    const gradientU = getUniforms(gradientProgram, ["texelSize", "uPressure", "uVelocity"]);
    const splatU = getUniforms(splatProgram, [
      "uTarget",
      "aspectRatio",
      "point",
      "color",
      "radius",
    ]);
    const clearU = getUniforms(clearProgram, ["uTexture", "value"]);
    const displayU = getUniforms(displayProgram, ["uTexture"]);

    // ── Format detection (half-float RGBA / RG / R, with fallbacks). ───────
    type Format = { internalFormat: number; format: number };
    const supportsFormat = (internalFormat: number, format: number): Format | null => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        4,
        4,
        0,
        format,
        halfFloatType as number,
        null,
      );
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(fbo);
      return ok ? { internalFormat, format } : null;
    };

    // ── Fullscreen quad. ───────────────────────────────────────────────────
    const arrayBuffer = gl.createBuffer() as WebGLBuffer;
    buffers.push(arrayBuffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, arrayBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    const elementBuffer = gl.createBuffer() as WebGLBuffer;
    buffers.push(elementBuffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    let rgbaFormat: Format;
    let rgFormat: Format;
    let rFormat: Format;
    if (isWebGL2) {
      const gl2 = gl as WebGL2RenderingContext;
      const rgba = supportsFormat(gl2.RGBA16F, gl2.RGBA) ?? supportsFormat(gl2.RGBA, gl2.RGBA);
      // No RGBA framebuffer at all: no smoke – the teardown handed back, as every other unsupported path does.
      if (!rgba) {
        console.warn("No RGBA framebuffer format – skipping smoke background");
        return teardown;
      }
      rgbaFormat = rgba;
      rgFormat = supportsFormat(gl2.RG16F, gl2.RG) ?? rgbaFormat;
      rFormat = supportsFormat(gl2.R16F, gl2.RED) ?? rgFormat;
    } else {
      rgbaFormat = { internalFormat: gl.RGBA, format: gl.RGBA };
      rgFormat = rgbaFormat;
      rFormat = rgbaFormat;
    }

    const filtering = supportsLinear ? gl.LINEAR : gl.NEAREST;

    // ── Framebuffer objects. ───────────────────────────────────────────────
    type FBO = {
      texture: WebGLTexture | null;
      fbo: WebGLFramebuffer | null;
      width: number;
      height: number;
      texelSizeX: number;
      texelSizeY: number;
      attach: (unit: number) => number;
    };
    const createFBO = (w: number, h: number, internalFormat: number, format: number): FBO => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      if (texture) textures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        w,
        h,
        0,
        format,
        halfFloatType as number,
        null,
      );
      const fbo = gl.createFramebuffer();
      if (fbo) framebuffers.push(fbo);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        attach(unit: number) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return unit;
        },
      };
    };
    const createDoubleFBO = (w: number, h: number, internalFormat: number, format: number) => {
      let read = createFBO(w, h, internalFormat, format);
      let write = createFBO(w, h, internalFormat, format);
      return {
        width: w,
        height: h,
        texelSizeX: read.texelSizeX,
        texelSizeY: read.texelSizeY,
        get read() {
          return read;
        },
        set read(value: FBO) {
          read = value;
        },
        get write() {
          return write;
        },
        set write(value: FBO) {
          write = value;
        },
        swap() {
          const tmp = read;
          read = write;
          write = tmp;
        },
      };
    };

    const getResolution = (resolution: number) => {
      const ratio = gl.drawingBufferWidth / gl.drawingBufferHeight;
      const min = Math.round(resolution);
      const max = Math.round(resolution * (ratio > 1 ? ratio : 1 / ratio));
      return gl.drawingBufferWidth > gl.drawingBufferHeight
        ? { w: max, h: min }
        : { w: min, h: max };
    };

    const simRes = getResolution(48);
    const dyeRes = getResolution(256);
    const velocity = createDoubleFBO(simRes.w, simRes.h, rgFormat.internalFormat, rgFormat.format);
    const dye = createDoubleFBO(dyeRes.w, dyeRes.h, rgbaFormat.internalFormat, rgbaFormat.format);
    const divergence = createFBO(simRes.w, simRes.h, rFormat.internalFormat, rFormat.format);
    const pressure = createDoubleFBO(simRes.w, simRes.h, rFormat.internalFormat, rFormat.format);

    // RED FIRE: wipe every buffer, for a contained canvas moving to a new card.
    if (resetRef) {
      resetRef.current = () => {
        for (const f of [velocity.read, velocity.write, dye.read, dye.write, pressure.read, pressure.write, divergence]) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clear(gl.COLOR_BUFFER_BIT);
      };
    }

    const blit = (target: FBO | null) => {
      if (target === null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

    // RED FIRE: the dye comes from the logo's own two colours instead of
    // upstream's rainbow: its deep base red (#C81E14) and its orange tip
    // (#FF5C12). `t` 0 is the red, 1 the orange. Both carry almost no green
    // or blue, so overlapping strokes pile up as brighter red rather than
    // burning through orange to yellow. ×0.9 (upstream 0.4): pure red carries
    // far less luminance than the rainbow's greens, so it needs more dye to
    // read as bright through the dot grid.
    // Both ends come from the site config (lib/sites.ts), so Devon's site
    // runs the same smoke in blue.
    const fireColor = (t: number) => {
      // "deep": dark → the logo's base colour.
      const [from, to] = tune.current.palette === "deep" ? SITE.smoke.deep : SITE.smoke.fire;
      const [wr, wg, wb] = SITE.smoke.weight;
      const mix = (i: number) => from[i] + (to[i] - from[i]) * t;
      const k = tune.current.strength;
      return { r: k * mix(0) * wr, g: k * mix(1) * wg, b: k * mix(2) * wb };
    };

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: { r: number; g: number; b: number },
    ) => {
      gl.useProgram(splatProgram);
      gl.uniform1i(splatU.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatU.aspectRatio, canvas.width / canvas.height);
      gl.uniform2f(splatU.point, x, y);
      gl.uniform3f(splatU.color, dx, dy, 0);
      // RED FIRE: `size` scales the puff's width; the splat is a Gaussian whose
      // width goes with the square root of this term, hence size².
      const { size } = tune.current;
      const radius = 0.004 * size * size * (canvas.width / canvas.height > 1 ? canvas.width / canvas.height : 1);
      gl.uniform1f(splatU.radius, radius);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatU.uTarget, dye.read.attach(0));
      gl.uniform3f(splatU.color, color.r, color.g, color.b);
      blit(dye.write);
      dye.swap();
    };

    // ── Simulation loop. ───────────────────────────────────────────────────
    let huePhase = Math.random() * Math.PI * 2;
    let hue = 0;
    let idleTime = 0;

    step = (now) => {
      // OCCLUDED — park. Every product app opens into an inset `AppOverlay`
      // frame over a dark, blurred scrim, so while one is up home is at most a
      // glimpse at the edges — and that is where most of a session is spent.
      // Animating under the scrim's `backdrop-blur` would also force the blur
      // to recompute every frame; parked, the edges hold one still frame. The bail sits
      // ABOVE the throttle because the point is to schedule no further frames at
      // all rather than to run cheap ones: `raf = 0` ends the chain, and the
      // `paused` effect re-arms it the moment the app closes.
      if (pausedRef.current) {
        raf = 0;
        return;
      }

      // Cap the sim at 60fps: RAF fires at the display rate, so on a 120Hz
      // screen every other tick is skipped. The 15ms gate sits just under
      // 16.7ms so a 60Hz RAF's ticks all clear it — measured on rAF's
      // vsync-aligned timestamp, which a busy main thread cannot jitter.
      if (now - lastTime < 15) {
        raf = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 1 / 60);
      lastTime = now;
      idleTime += dt;

      if (pointer.moved) {
        pointer.moved = false;
        idleTime = 0;
        // RED FIRE: drift between the logo's red and its orange, spending
        // most of the time at the red end (cubing the sine keeps orange to a flicker).
        huePhase += 0.012;
        hue = (0.5 + 0.5 * Math.sin(huePhase)) ** 3;
        // The CACHED rect, not `canvas.clientWidth/clientHeight`. Those are
        // layout reads inside a rAF that runs BEFORE layout, so a pending
        // invalidation — a rail expand, say — is flushed synchronously to answer
        // them, 60 times a second. `rect` already holds the same two numbers,
        // is refreshed by the ResizeObserver, and under `fixed inset-0` has no
        // way to go stale.
        const w = rect.width;
        const h = rect.height;
        if (w > 0 && h > 0) {
          const nx = pointer.x / w;
          const ny = 1 - pointer.y / h;
          const dx = (pointer.x - pointer.px) / w;
          const dy = -(pointer.y - pointer.py) / h;
          const { force } = tune.current;
          splat(nx, ny, clamp(1200 * force * dx, -48 * force, 48 * force), clamp(1200 * force * dy, -48 * force, 48 * force), fireColor(hue));
        }
      }

      gl.useProgram(divergenceProgram);
      gl.uniform2f(divergenceU.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divergenceU.uVelocity, velocity.read.attach(0));
      blit(divergence);

      gl.useProgram(clearProgram);
      gl.uniform1i(clearU.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearU.value, 0.1);
      blit(pressure.write);
      pressure.swap();

      gl.useProgram(pressureProgram);
      gl.uniform2f(pressureU.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressureU.uDivergence, divergence.attach(0));
      for (let i = 0; i < 20; i++) {
        gl.uniform1i(pressureU.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      gl.useProgram(gradientProgram);
      gl.uniform2f(gradientU.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradientU.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradientU.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      gl.useProgram(advectionProgram);
      gl.uniform2f(advectionU.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      const velId = velocity.read.attach(0);
      gl.uniform1i(advectionU.uVelocity, velId);
      gl.uniform1i(advectionU.uSource, velId);
      // RED FIRE: `speed` runs the fluid's clock faster. Dissipation rides the
      // same clock, so the dye's is divided back out to keep `fade` per real second.
      const { speed, fade } = tune.current;
      gl.uniform1f(advectionU.dt, dt * speed);
      gl.uniform1f(advectionU.dissipation, 1.8);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(advectionU.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionU.uSource, dye.read.attach(1));
      gl.uniform1f(advectionU.dissipation, fade / speed);
      blit(dye.write);
      dye.swap();

      // No blending: the display quad covers every pixel, so it simply
      // overwrites the frame with the dye.
      gl.useProgram(displayProgram);
      gl.uniform1i(displayU.uTexture, dye.read.attach(0));
      blit(null);

      // IDLE — park. The pointer is the only source, so once it has been still
      // long enough for the dye to dissipate the frame just drawn is the last
      // one there will ever be; `onMove` re-arms the chain.
      if (idleTime > IDLE_PARK_S) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };
    resumeRef.current = start;
    start();

    return teardown;
    // `resetRef` is published once per build; the dials go through `tune`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generation, touch, contained]);

  // One click-through canvas pinned to the viewport. Its z sits level with the
  // ground and the dot grid either side of it, so the frame's DOM order is what
  // stacks the three.
  return (
    <canvas
      key={generation}
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  );
}
