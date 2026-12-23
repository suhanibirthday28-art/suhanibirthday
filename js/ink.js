// Apple Pencil / Pen Ink Engine (normalised 0..1 coordinates, pressure + speed sensitive)
import { savePage } from './db.js';

export const INK_COLORS = [
  { name: 'Tsuki-yo', hex: '#1e3a5f' },
  { name: 'Sepia', hex: '#6b4a2f' },
  { name: 'Rose', hex: '#c2445c' },
  { name: 'Forest', hex: '#2f5d46' },
  { name: 'Plum', hex: '#6a3d73' },
  { name: 'Black', hex: '#232323' }
];

export const inkState = {
  tool: 'fountain', // 'fountain' | 'gel' | 'pencil' | 'highlighter' | 'eraser' | 'hand'
  color: '#1e3a5f',
  size: 2.0
};

const undoStacks = new Map();
const redoStacks = new Map();

function pushUndo(pageId, strokesSnapshot) {
  if (!undoStacks.has(pageId)) undoStacks.set(pageId, []);
  const st = undoStacks.get(pageId);
  st.push(JSON.stringify(strokesSnapshot));
  if (st.length > 60) st.shift();
  redoStacks.set(pageId, []);
}

export function canUndo(pageId) { return (undoStacks.get(pageId)?.length || 0) > 0; }
export function canRedo(pageId) { return (redoStacks.get(pageId)?.length || 0) > 0; }

export async function undoPage(pageId, getRec, rerender) {
  const st = undoStacks.get(pageId);
  if (!st || !st.length) return;
  const rec = getRec();
  if (!redoStacks.has(pageId)) redoStacks.set(pageId, []);
  redoStacks.get(pageId).push(JSON.stringify(rec.strokes));
  rec.strokes = JSON.parse(st.pop());
  await savePage(pageId, rec);
  rerender();
}

export async function redoPage(pageId, getRec, rerender) {
  const st = redoStacks.get(pageId);
  if (!st || !st.length) return;
  const rec = getRec();
  if (!undoStacks.has(pageId)) undoStacks.set(pageId, []);
  undoStacks.get(pageId).push(JSON.stringify(rec.strokes));
  rec.strokes = JSON.parse(st.pop());
  await savePage(pageId, rec);
  rerender();
}

export function drawStroke(ctx, stroke, w, h) {
  const pts = stroke.points;
  if (!pts || pts.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = (stroke.size || 2) * 4.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x * w, pts[0].y * h);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * w, pts[i].y * h);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'pencil') {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = stroke.color;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const r = Math.max(0.6, (stroke.size || 1.6) * (0.4 + (p.p || 0.5) * 0.7));
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Fountain pen & Gel pen
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x * w, pts[0].y * h, (stroke.size || 2) * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const p = (a.p + b.p) * 0.5 || 0.5;
    const base = stroke.size || 2;
    const lw = stroke.tool === 'gel' ? base : Math.max(0.7, base * (0.45 + p * 0.95));
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(a.x * w, a.y * h);
    ctx.lineTo(b.x * w, b.y * h);
    ctx.stroke();
  }
  ctx.restore();
}

export function attachInkCanvas(canvas, getPageId, getRecord) {
  const ctx = canvas.getContext('2d', { desynchronized: true });
  let drawing = false;
  let currentStroke = null;
  let saveTimer = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function redraw() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    const rec = getRecord();
    if (!rec || !rec.strokes) return;
    for (const s of rec.strokes) drawStroke(ctx, s, rect.width, rect.height);
    if (currentStroke) drawStroke(ctx, currentStroke, rect.width, rect.height);
  }

  function normPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      p: e.pressure && e.pressure > 0 ? e.pressure : 0.5
    };
  }

  function eraseAt(nx, ny) {
    const rec = getRecord();
    if (!rec || !rec.strokes.length) return false;
    const before = rec.strokes.length;
    const thresh = 0.025;
    rec.strokes = rec.strokes.filter(s => !s.points.some(pt => Math.hypot(pt.x - nx, pt.y - ny) < thresh));
    return rec.strokes.length !== before;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (inkState.tool === 'hand') return;
    // On iPad, finger touch is reserved for page turns; Apple Pencil ('pen') and desktop 'mouse' draw
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const pageId = getPageId();
    const rec = getRecord();
    pushUndo(pageId, rec.strokes);
    drawing = true;

    const pt = normPoint(e);
    if (inkState.tool === 'eraser') {
      if (eraseAt(pt.x, pt.y)) redraw();
      return;
    }
    currentStroke = { tool: inkState.tool, color: inkState.color, size: inkState.size, points: [pt] };
    redraw();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (inkState.tool === 'eraser') {
      let changed = false;
      for (const ev of events) {
        const pt = normPoint(ev);
        if (eraseAt(pt.x, pt.y)) changed = true;
      }
      if (changed) redraw();
      return;
    }
    if (!currentStroke) return;
    for (const ev of events) currentStroke.points.push(normPoint(ev));
    redraw();
  });

  function finishStroke() {
    if (!drawing) return;
    drawing = false;
    const pageId = getPageId();
    const rec = getRecord();
    if (currentStroke && currentStroke.points.length > 0) {
      rec.strokes.push(currentStroke);
      currentStroke = null;
      redraw();
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => savePage(pageId, rec), 350);
  }

  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return { resize, redraw };
}
