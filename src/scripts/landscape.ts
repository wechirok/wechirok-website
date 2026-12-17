import { vertex, field, embers, points } from '../lib/thermal-shaders.ts';
import { size, thermalNoise } from '../lib/thermal-noise.ts';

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

function prepare(gl: WebGL2RenderingContext, tile: Float32Array) {
  const surface = program(gl, vertex, field);
  const sparks = program(gl, embers, points);
  if (!surface || !sparks) return;
  const texture = gl.createTexture();
  if (!texture) return;
  // Both programs share this context. Only the field uses texture unit zero.
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // Half floats avoid visible steps as thin contours cross texel boundaries.
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R16F,
    size,
    size,
    0,
    gl.RED,
    gl.FLOAT,
    tile,
  );
  return [surface, sparks] as const;
}

function landscape(canvas: HTMLCanvasElement) {
  let gl: WebGL2RenderingContext | null = null;
  let noise = thermalNoise();
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
  let renderer: ReturnType<typeof prepare>;
  let visible = false;
  let live = false;
  let frame = 0;
  let previous = 0;
  let lastCallback = 0;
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
  let constrained = false;
  let slow = 0;
  let stable = 0;
  let needsResize = true;

  function resize() {
    const budget = compact.matches ? 420_000 : 720_000;
    const pixels = constrained ? budget * 0.72 : budget;
    scale = Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(pixels / (width * height)),
    );
    const w = Math.max(1, Math.floor(width * scale));
    const h = Math.max(1, Math.floor(height * scale));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    needsResize = false;
  }

  function pace(dt: number) {
    // Ignore isolated stalls. Ease the load for sustained drops, then
    // restore detail only after several seconds of consistent delivery.
    if (!constrained) {
      slow = Math.max(0, slow + (dt > 25 ? Math.min(dt, 100) : -dt));
      if (slow < 900) return;
    } else {
      stable = dt < 22 ? stable + dt : 0;
      if (stable < 6000) return;
    }
    constrained = !constrained;
    slow = stable = 0;
    needsResize = true;
  }

  function tick(now: number) {
    frame = 0;
    if (!visible || root.dataset.page || document.hidden || !width || !height)
      return;
    gl ??= canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl || gl.isContextLost()) return;
    if (!renderer) {
      const tile = noise.next();
      if (!tile.done) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (!tile.value) return;
      renderer = prepare(gl, tile.value);
      if (!renderer) return;
    }
    // Measure browser callbacks, including skipped frames. A deliberate
    // 30 fps cap must not be mistaken for a slow or recovering device.
    if (lastCallback) pace(now - lastCallback);
    lastCallback = now;
    const dt = previous ? now - previous : 0;
    if (!still.matches) frame = requestAnimationFrame(tick);
    if (previous && dt < (constrained ? 30 : 15) && !still.matches) return;
    previous = now;
    if (needsResize) resize();
    const step = Math.min(dt, 80) / 1000;
    const follow = 1 - Math.exp(-step * 8);
    x += (tx - x) * follow;
    y += (ty - y) * follow;
    heat += (targetHeat - heat) * (1 - Math.exp(-step * 4));
    scroll += (Math.min(1.5, window.scrollY / height) - scroll) * follow;
    time += step * (1 + scroll * 0.8);
    const light = root.dataset.theme === 'light';
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const pass of renderer) {
      gl.useProgram(pass.handle);
      gl.uniform2f(pass.resolution, canvas.width, canvas.height);
      gl.uniform2f(pass.mouse, x, y);
      gl.uniform1f(pass.time, time);
      gl.uniform1f(pass.heat, heat);
      gl.uniform1i(pass.light, Number(light));
      if (pass === renderer[0]) {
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
    previous = lastCallback = 0;
    slow = stable = 0;
    frame =
      visible && !document.hidden && !root.dataset.page
        ? requestAnimationFrame(tick)
        : 0;
  }

  function invalidateSize() {
    needsResize = true;
    refresh();
  }

  new ResizeObserver(([entry]) => {
    if (!entry) return;
    ({ width, height } = entry.contentRect);
    invalidateSize();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    refresh();
  }).observe(canvas);
  new MutationObserver(refresh).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-page'],
  });
  document.addEventListener(
    'pointermove',
    (event) => {
      if (
        !visible ||
        root.dataset.page ||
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
  compact.addEventListener('change', invalidateSize);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    live = false;
    canvas.classList.remove('live');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = undefined;
    noise = thermalNoise();
    invalidateSize();
  });
}

const canvas = document.querySelector<HTMLCanvasElement>('.landscape canvas');
if (canvas) landscape(canvas);
