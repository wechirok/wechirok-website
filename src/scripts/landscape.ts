import { vertex, field, embers, points } from '../lib/thermal-shaders.ts';

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const handle = gl.createProgram();
  if (!handle) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(handle);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(handle));
    gl.deleteProgram(handle);
    return;
  }
  const uniform = (name: string) => gl.getUniformLocation(handle, name);
  return {
    handle,
    resolution: uniform('uRes'),
    time: uniform('uTime'),
    mouse: uniform('uMouse'),
    heat: uniform('uHeat'),
    light: uniform('uLight'),
    scroll: uniform('uScroll'),
    scale: uniform('uPx'),
  };
}

function landscape(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return;

  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
  let surface = program(gl, vertex, field);
  let sparks = program(gl, embers, points);
  if (!surface || !sparks) return;
  let visible = false;
  let live = false;
  let frame = 0;
  let previous = 0;
  let time = Math.random() * 40;
  let scroll = 0;
  let x = 0.72,
    y = 0.3,
    heat = 0;
  let tx = x,
    ty = y,
    targetHeat = 0;
  let width = 0,
    height = 0,
    scale = 1;
  let quality = 1,
    slowFrames = 0;

  function resize() {
    const budget = (compact.matches ? 200_000 : 560_000) * quality;
    scale = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (width * height)));
    canvas.width = Math.max(1, Math.floor(width * scale));
    canvas.height = Math.max(1, Math.floor(height * scale));
  }

  function tick(now: number) {
    frame = 0;
    if (
      !gl ||
      !surface ||
      !sparks ||
      !visible ||
      document.hidden ||
      !width ||
      !height ||
      gl.isContextLost()
    )
      return;
    const dt = previous ? now - previous : 0;
    if (!still.matches) frame = requestAnimationFrame(tick);
    if (previous && dt < (compact.matches ? 32 : 15) && !still.matches) return;
    previous = now;
    // Ignore short stalls while loading. Downsample only on sustained slow frames.
    slowFrames = dt > 48 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames >= 30 && quality > 0.4) {
      quality *= 0.6;
      slowFrames = 0;
      resize();
    }
    const step = Math.min(dt, 80) / 1000;
    const follow = 1 - Math.exp(-step * 8);
    x += (tx - x) * follow;
    y += (ty - y) * follow;
    heat += (targetHeat - heat) * (1 - Math.exp(-step * 4));
    scroll += (Math.min(1.5, window.scrollY / height) - scroll) * follow;
    time += step * (1 + scroll * 0.8);
    const light = root.dataset.theme === 'light';
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const pass of [surface, sparks]) {
      gl.useProgram(pass.handle);
      gl.uniform2f(pass.resolution, canvas.width, canvas.height);
      gl.uniform2f(pass.mouse, x, y);
      gl.uniform1f(pass.time, time);
      gl.uniform1f(pass.heat, heat);
      gl.uniform1i(pass.light, Number(light));
      if (pass === surface) {
        gl.disable(gl.BLEND);
        gl.uniform1f(pass.scroll, scroll);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        gl.enable(gl.BLEND);
        gl.blendEquation(light ? gl.FUNC_REVERSE_SUBTRACT : gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1f(pass.scale, scale * 1.4);
        gl.drawArrays(gl.POINTS, 0, compact.matches ? 140 : 320);
      }
    }
    if (!live) {
      canvas.classList.add('live');
      live = true;
    }
  }

  function refresh() {
    cancelAnimationFrame(frame);
    previous = 0;
    frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(([entry]) => {
    if (!entry?.contentRect.width || !entry.contentRect.height) return;
    ({ width, height } = entry.contentRect);
    resize();
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    refresh();
  }).observe(canvas);
  new MutationObserver(refresh).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  document.addEventListener(
    'pointermove',
    (event) => {
      if (
        !visible ||
        !width ||
        !height ||
        still.matches ||
        event.pointerType !== 'mouse'
      )
        return;
      tx = event.clientX / width;
      ty = 1 - (event.clientY + window.scrollY) / height;
      targetHeat = 1;
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    targetHeat = 0;
  });
  document.addEventListener('visibilitychange', refresh);
  still.addEventListener('change', refresh);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    live = false;
    canvas.classList.remove('live');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    surface = program(gl, vertex, field);
    sparks = program(gl, embers, points);
    refresh();
  });
}

const canvas = document.querySelector<HTMLCanvasElement>('.landscape canvas');
if (canvas) landscape(canvas);
