  // === ========= === //
 // === JSON SVGs === //
// === ========= === //

const layers = [
  { svgId: 'map-nations', jsonFile: 'data/map-nations.json'},
];

async function loadMapLayers() {
  for (const layer of layers) {
    try {
      console.log(`Loading ${layer.jsonFile} into #${layer.svgId}...`);

      const response = await fetch(layer.jsonFile);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const paths = await response.json();

      const svg = document.getElementById(layer.svgId);
      if (!svg) {
        console.warn(`SVG #${layer.svgId} not found`);
        continue;
      }

      // Clear old content (if any)
      svg.innerHTML = '';

      paths.forEach(item => {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

        // Required
        path.setAttribute("d", item.d.trim());  // .trim() fixes any whitespace issues

        // Optional but recommended
        if (item.id)    path.setAttribute("id", item.id);
        if (item.class) path.setAttribute("class", item.class);

        // Extra styling (if present in JSON)
        if (item.fill)         path.setAttribute("fill", item.fill);
        if (item.stroke)       path.setAttribute("stroke", item.stroke);
        if (item["stroke-width"]) path.setAttribute("stroke-width", item["stroke-width"]);

        svg.appendChild(path);
      });

      console.log(`→ Loaded ${paths.length} paths into ${layer.svgId}`);

    } catch (err) {
      console.error(`Failed to load ${layer.jsonFile}:`, err);
    }
  }
}

// Run when page loads
document.addEventListener('DOMContentLoaded', loadMapLayers);




  // === ================= === //
 // === NATIONS FLAGS IMGs === //
// === ================= === //





  // ===  ==========  === //
 // === MAP CONTROLS === //
// ===  ==========  === //

// WASD (end of the World limits) + SHIFT + Mouse Wheel Zoom

function initMapControls() {
  const container = document.getElementById('#map');
  const svg = document.getElementById('map-nations');   // ← only one now

  if (!svg) {
    console.warn('SVG #map-nations not found');
    return;
  }

  let viewBox = { x: 0, y: 0, w: 2000, h: 1000 };

  const vbAttr = svg.getAttribute('viewBox');
  if (vbAttr) {
    const [x, y, w, h] = vbAttr.split(/\s+/).map(Number);
    if (!isNaN(w) && w > 0) viewBox = { x, y, w, h };
  }

  // No need to apply initial viewBox to others anymore

  // ─── Settings ───
  const PAN_SPEED_NORMAL = 20;
  const PAN_SPEED_FAST   = 80;
  const ZOOM_SPEED       = 1.10;
  const ZOOM_MIN         = 0.4;
  const ZOOM_MAX         = 30;

  const WORLD_MIN_X = -200;
  const WORLD_MAX_X = 2200;
  const WORLD_MIN_Y = -200;
  const WORLD_MAX_Y = 1200;

  let keys = { w: false, a: false, s: false, d: false, shift: false };

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'w') keys.w = true;
    if (k === 'a') keys.a = true;
    if (k === 's') keys.s = true;
    if (k === 'd') keys.d = true;
    if (k === 'shift') keys.shift = true;
  });

  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (k === 'w') keys.w = false;
    if (k === 'a') keys.a = false;
    if (k === 's') keys.s = false;
    if (k === 'd') keys.d = false;
    if (k === 'shift') keys.shift = false;
  });

  // ─── Smooth panning ───
  let rafId = null;

  function updatePan() {
    if (!keys.w && !keys.a && !keys.s && !keys.d) {
      stopPanning();
      return;
    }

    const now = performance.now();
    const dt = (now - (updatePan.lastTime || now)) / 1000;
    updatePan.lastTime = now;

    const speed = keys.shift ? PAN_SPEED_FAST : PAN_SPEED_NORMAL;
    const scaleFactor = viewBox.w / 2000;
    const move = speed * scaleFactor * dt * 60;

    let dx = 0, dy = 0;
    if (keys.w) dy -= move;
    if (keys.s) dy += move;
    if (keys.a) dx -= move;
    if (keys.d) dx += move;

    viewBox.x += dx;
    viewBox.y += dy;

    viewBox.x = Math.max(WORLD_MIN_X, Math.min(viewBox.x, WORLD_MAX_X - viewBox.w));
    viewBox.y = Math.max(WORLD_MIN_Y, Math.min(viewBox.y, WORLD_MAX_Y - viewBox.h));

    applyViewBox();
  }

  updatePan.lastTime = 0;

  function panLoop() {
    updatePan();
    rafId = requestAnimationFrame(panLoop);
  }

  function startPanning() {
    if (!rafId && (keys.w || keys.a || keys.s || keys.d)) {
      updatePan.lastTime = performance.now();
      rafId = requestAnimationFrame(panLoop);
    }
  }

  function stopPanning() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.addEventListener('keydown', startPanning);
  window.addEventListener('keyup', () => {
    if (!keys.w && !keys.a && !keys.s && !keys.d) stopPanning();
  });

  // ─── Throttled wheel zoom ───
  function throttle(fn, wait) {
    let lastTime = 0;
    return function (...args) {
      const now = performance.now();
      if (now - lastTime >= wait) {
        lastTime = now;
        fn(...args);
      }
    };
  }

  let lastViewBoxString = "";

  container.addEventListener('wheel', throttle(e => {
    e.preventDefault();

    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const sx = viewBox.x + (mx / rect.width) * viewBox.w;
    const sy = viewBox.y + (my / rect.height) * viewBox.h;

    const factor = e.deltaY < 0 ? 1 / ZOOM_SPEED : ZOOM_SPEED;
    const newW = viewBox.w * factor;
    const newH = viewBox.h * factor;

    if (newW < viewBox.w * ZOOM_MIN || newW > viewBox.w * ZOOM_MAX) return;

    viewBox.w = newW;
    viewBox.h = newH;

    viewBox.x = sx - (mx / rect.width) * viewBox.w;
    viewBox.y = sy - (my / rect.height) * viewBox.h;

    viewBox.x = Math.max(WORLD_MIN_X, Math.min(viewBox.x, WORLD_MAX_X - viewBox.w));
    viewBox.y = Math.max(WORLD_MIN_Y, Math.min(viewBox.y, WORLD_MAX_Y - viewBox.h));

    applyViewBox();
  }, 40), { passive: false });

  function applyViewBox() {
    const vb = `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`;
    if (vb === lastViewBoxString) return;
    lastViewBoxString = vb;
    svg.setAttribute('viewBox', vb);   // ← only one SVG now
  }

  applyViewBox();
  console.log('Map controls ready (single layer mode)');
}
document.addEventListener('DOMContentLoaded', initMapControls);