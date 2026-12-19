// Drag, scroll and pinch to explore an inline SVG map, plus zoom buttons and arrow keys.
// Mouse: drag pans, scroll zooms around the pointer. Touch: one finger pans, two fingers pinch.
// A press that moves less than 6px still counts as a click, so map clicks keep working.
export type Box = { x: number; y: number; w: number; h: number };
type Opts = {
  stage: HTMLElement;          // the clipped box the map fills
  svg: SVGSVGElement;
  home: () => Box;             // map units to fit when showing the whole map
  pad?: () => number;          // screen px kept clear around a fitted box
  controls?: HTMLElement | null; // holds [data-zoom-step="1|-1"] and [data-zoom-fit] buttons
  onChange?: () => void;
};

export function panZoom({ stage, svg, home, pad = () => 24, controls, onChange }: Opts) {
  let vb = [0, 0, 1, 1];
  let anim = 0;
  let userView = false;
  const W = () => stage.clientWidth || 1, H = () => stage.clientHeight || 1;
  const set = (v: number[]) => { vb = v; svg.setAttribute('viewBox', v.map((n) => n.toFixed(2)).join(' ')); onChange?.(); };
  const fitBox = (b: Box) => {
    const p = pad(); const s = Math.min((W() - 2 * p) / b.w, (H() - 2 * p) / b.h);
    return [b.x + b.w / 2 - W() / 2 / s, b.y + b.h / 2 - H() / 2 / s, W() / s, H() / s];
  };
  const clamp = (v: number[]) => {
    const land = home(); const maxW = fitBox(land)[2] * 1.5, minW = land.w * 0.06;
    const w = Math.min(maxW, Math.max(minW, v[2])), h = w * (H() / W());
    const cx = Math.min(land.x + land.w, Math.max(land.x, v[0] + v[2] / 2));
    const cy = Math.min(land.y + land.h, Math.max(land.y, v[1] + v[3] / 2));
    return [cx - w / 2, cy - h / 2, w, h];
  };
  const animateTo = (target: number[]) => {
    cancelAnimationFrame(anim);
    const from = vb.slice(); const t0 = performance.now(); const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500;
    const step = (now: number) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1; const k = 1 - Math.pow(1 - t, 3);
      set(from.map((a, i) => a + (target[i] - a) * k));
      if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  };
  const zoomAt = (factor: number, px: number, py: number, base = vb) => {
    const w = base[2] * factor, h = base[3] * factor;
    const mx = base[0] + (px / W()) * base[2], my = base[1] + (py / H()) * base[3];
    return clamp([mx - (px / W()) * w, my - (py / H()) * h, w, h]);
  };
  const local = (e: { clientX: number; clientY: number }): [number, number] => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  // Pointers
  const ptrs = new Map<number, [number, number]>();
  let start: { vb: number[]; pts: [number, number][] } | null = null;
  let dragged = false;
  const begin = () => { start = { vb: vb.slice(), pts: [...ptrs.values()].map((p) => [p[0], p[1]] as [number, number]) }; };
  svg.style.touchAction = 'none';
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ptrs.set(e.pointerId, local(e)); dragged = false; cancelAnimationFrame(anim); begin();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId) || !start) return;
    ptrs.set(e.pointerId, local(e));
    const now = [...ptrs.values()], s0 = start.pts;
    if (now.length === 1 && s0.length === 1) {
      const dx = now[0][0] - s0[0][0], dy = now[0][1] - s0[0][1];
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      if (!dragged) { svg.setPointerCapture(e.pointerId); stage.classList.add('is-dragging'); }
      dragged = true; userView = true;
      const k = start.vb[2] / W();
      set(clamp([start.vb[0] - dx * k, start.vb[1] - dy * k, start.vb[2], start.vb[3]]));
    } else if (now.length >= 2 && s0.length >= 2) {
      const [a, b] = now, [a0, b0] = s0;
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mx0 = (a0[0] + b0[0]) / 2, my0 = (a0[1] + b0[1]) / 2;
      const z = zoomAt(d0 / d, mx0, my0, start.vb); const k = z[2] / W();
      dragged = true; userView = true;
      set(clamp([z[0] - (mx - mx0) * k, z[1] - (my - my0) * k, z[2], z[3]]));
    }
  });
  const end = (e: PointerEvent) => {
    if (!ptrs.delete(e.pointerId)) return;
    stage.classList.remove('is-dragging');
    if (ptrs.size) begin(); else start = null;
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  // A drag must not also count as a click on what is under the pointer.
  svg.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);

  svg.addEventListener('wheel', (e) => {
    e.preventDefault(); cancelAnimationFrame(anim); userView = true;
    const pinch = e.ctrlKey || e.metaKey; // trackpad pinches arrive as Ctrl + wheel
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const [px, py] = local(e);
    set(zoomAt(Math.exp(dy * (pinch ? 0.01 : 0.0015)), px, py));
  }, { passive: false });

  // Buttons and keys
  const zoomBy = (f: number) => { userView = true; animateTo(zoomAt(f, W() / 2, H() / 2)); };
  const fitHome = () => { userView = false; animateTo(fitBox(home())); };
  controls?.querySelectorAll<HTMLButtonElement>('[data-zoom-step]').forEach((b) => b.addEventListener('click', () => zoomBy(+b.dataset.zoomStep! > 0 ? 1 / 1.6 : 1.6)));
  controls?.querySelector('[data-zoom-fit]')?.addEventListener('click', fitHome);
  controls?.addEventListener('keydown', (e) => {
    const s = 0.15; const k: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
    if (k[e.key]) { e.preventDefault(); userView = true; const [dx, dy] = k[e.key]; animateTo(clamp([vb[0] + dx * vb[2], vb[1] + dy * vb[3], vb[2], vb[3]])); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1 / 1.6); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1.6); }
  });

  set(fitBox(home()));
  new ResizeObserver(() => { cancelAnimationFrame(anim); set(userView ? clamp([vb[0], vb[1], vb[2], vb[2] * H() / W()]) : fitBox(home())); }).observe(stage);

  return {
    /** Zoom so this box of map units fills the view, with room around it. */
    focus: (b: Box) => { userView = true; animateTo(clamp(fitBox(b))); },
    fitHome,
  };
}
