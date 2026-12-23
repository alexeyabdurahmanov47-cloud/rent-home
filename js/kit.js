// Общая 3D-сцена: один WebGL-рендерер рисует все небольшие 3D-виды и копирует кадр в их 2D-холсты.
const T = window.THREE;
export const isTouch = matchMedia('(hover:none)').matches;
export const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const isNight = () => true; // у сайта одна палитра: чёрный, жёлтый, синий
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

let R = null, dead = false;
function renderer() {
  if (R || dead) return R;
  try {
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.setPixelRatio(1); R.setClearColor(0, 0); R.toneMapping = T.ACESFilmicToneMapping;
  } catch (e) { dead = true; }
  return R;
}
const stages = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { const s = e.target._stage; if (s) { s.visible = e.isIntersecting; s.dirty = true; } }), { rootMargin: '80px' });

export class Stage {
  // make() -> {scene, camera, tick(t, dt, stage)}; live=false рисует один кадр
  constructor(canvas, make, { live = true, maxDpr = 1.75 } = {}) {
    this.c = canvas; this.make = make; this.live = live && !reduced; this.dirty = true; this.visible = false; this.maxDpr = maxDpr;
    canvas._stage = this; this.ctx = canvas.getContext('2d'); stages.add(this); seen.observe(canvas); kick();
  }
  gl() { return renderer(); }
  draw(t, dt) {
    const r = renderer(); if (!r) { document.documentElement.classList.add('nogl'); this.onfail?.(); this.live = false; return; }
    const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return;
    if (!this.v) this.v = this.make(this);
    const dpr = Math.min(devicePixelRatio || 1, this.maxDpr), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    const s = r.getSize(new T.Vector2()); if (s.x < W || s.y < H) r.setSize(Math.max(s.x, W), Math.max(s.y, H), false);
    const cam = this.v.camera; cam.aspect = w / h; if (this.v.fit) this.v.fit(w / h); cam.updateProjectionMatrix();
    this.v.tick?.(t, dt, this); r.toneMappingExposure = this.v.tone || 1;
    r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.setScissorTest(true); r.clear(); r.render(this.v.scene, cam);
    this.ctx.clearRect(0, 0, W, H); this.ctx.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H);
    this.after?.(w, h);
  }
  rebuild() { this.dispose(true); this.v = null; this.dirty = true; kick(); }
  dispose(keep) { // модели и текстуры общие и остаются в кэше
    this.v?.dispose?.(); if (!keep) { stages.delete(this); seen.unobserve(this.c); }
  }
}
const frames = new Set();
export const onFrame = f => { frames.add(f); kick(); return () => frames.delete(f); };
let last = 0, on = false;
function loop(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - last); last = t; let still = 0;
  for (const s of [...stages]) {
    if (!s.c.isConnected) { s.dispose(); continue; }
    if (s.visible && (s.live || s.dirty)) {
      if (!s.live && still++ > 2) { continue; }      // статичные миниатюры — по нескольку за кадр
      s.dirty = false; s.draw(t, dt);
    }
  }
  for (const f of frames) f(t, dt);
  requestAnimationFrame(loop);
}
function kick() { if (!on) { on = true; requestAnimationFrame(loop); } }
export const redrawAll = () => stages.forEach(s => s.rebuild());
export const project = (v, cam, w, h) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h, p.z]; };

// Перетаскивание для вращения модели
export function dragOrbit(el, st) {
  let px, py, id = null;
  el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', e => { id = e.pointerId; px = e.clientX; py = e.clientY; st.held = true; st.moved = 0; el.setPointerCapture(id); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; st.moved += Math.abs(dx) + Math.abs(dy); st.az -= dx * .009; st.el = clamp(st.el + dy * .006, st.min ?? .12, st.max ?? 1.35); st.vel = -dx * .009; if (el._stage) el._stage.dirty = true; });
  const up = () => { id = null; st.held = false; el.style.cursor = 'grab'; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
