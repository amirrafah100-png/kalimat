// توقيعك باسمك: تواقيع بشكل توقيع حقيقي (خطوط توقيع، حرف أول كبير، ميلان، زخارف حبر) + لوحة رسم
(() => {
  const G = window.__SG, root = document.querySelector("[data-sg]"); if (!G || !root) return;
  const L = G.l, inp = root.querySelector("[name=n]"), grid = root.querySelector(".sg-grid"), colors = root.querySelectorAll("[data-col]");
  let ink = "#0B2A7A";
  const isAr = (s) => /[\u0600-\u06FF]/.test(s);
  const W = 1000, H = 420;
  const AR2EN = G.map || {};
  const normAr = (w) => w.replace(/[أإآ]/g, "ا").replace(/ى$/, "ي");
  const toLatin = (name) => { const ws = name.split(/\s+/).filter(Boolean), out = []; for (const w of ws) { const e = AR2EN[w] || AR2EN[normAr(w)] || AR2EN["عبد" + w]; if (!e) return null; out.push(e); } return out.join(" "); };

  // صيغ الاسم متل التواقيع الحقيقية
  function formats(name, ar) {
    const ws = name.split(/\s+/).filter(Boolean), f = [name];
    if (!ar && ws.length >= 2) { const first = ws[0], last = ws[ws.length - 1]; f.push(`${first[0]}. ${last}`, `${first} ${last[0]}.`, `${first[0]}${last}`); }
    if (ar && ws.length >= 2) f.push(ws[0], `${ws[0]} ${ws[ws.length - 1]}`);
    return f;
  }

  function trim(c) { const x = c.getContext("2d"), { width: w, height: h } = c, d = x.getImageData(0, 0, w, h).data; let t = h, l = w, r = 0, b = 0; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 8) { if (y < t) t = y; if (y > b) b = y; if (i < l) l = i; if (i > r) r = i; } if (r <= l) return c; const p = 24, o = document.createElement("canvas"); o.width = r - l + 2 * p; o.height = b - t + 2 * p; o.getContext("2d").drawImage(c, l - p, t - p, o.width, o.height, 0, 0, o.width, o.height); return o; }

  function stroke(x, pts, wd) { x.lineWidth = wd; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) x.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); x.stroke(); }

  function draw(c, text, f, k, ar) {
    const x = c.getContext("2d"); x.clearRect(0, 0, W, H);
    const big = f.cap || 1.4; let s = f.s;
    const measure = () => { x.font = `${f.w || 400} ${s}px "${f.f}"`; if (ar) return x.measureText(text).width; const a = x.measureText(text[0]).width * big, b = x.measureText(text.slice(1)).width; return a + b - s * (f.ov || 0.08); };
    while (measure() > W - 220 && s > 46) s -= 6;
    const tw = measure(), x0 = (W - tw) / 2, y0 = H / 2 + s * 0.25;
    x.save(); x.translate(W / 2, y0); x.rotate(f.r ?? -0.06); x.transform(1, 0, f.sk || 0, 1, 0, 0); x.translate(-W / 2, -y0);
    const paint = (dx, dy, a) => {
      x.globalAlpha = a; x.fillStyle = ink;
      if (ar) { x.font = `${f.w || 400} ${s}px "${f.f}"`; x.direction = "rtl"; x.textAlign = "center"; x.fillText(text, W / 2 + dx, y0 + dy); return; }
      x.direction = "ltr"; x.textAlign = "left";
      x.font = `${f.w || 400} ${s * big}px "${f.f}"`; x.fillText(text[0], x0 + dx, y0 + dy + s * 0.04);
      const aw = x.measureText(text[0]).width; x.font = `${f.w || 400} ${s}px "${f.f}"`; x.fillText(text.slice(1), x0 + aw - s * (f.ov || 0.08) + dx, y0 + dy);
    };
    paint(0.9, 0.6, 0.22); paint(0, 0, 1);
    x.restore();
    // زخارف الحبر
    x.globalAlpha = 0.95; x.strokeStyle = ink; const L0 = x0 - 10, R0 = x0 + tw + 10, by = y0 + s * 0.22, wd = Math.max(2.2, s / 34), sw = (k + (f.fl || 0)) % 6;
    if (sw === 0) stroke(x, [L0 + tw * 0.05, by + 10, L0 + tw * 0.35, by - 6, R0 - tw * 0.25, by + 30, R0 + 40, by - 12], wd);
    else if (sw === 1) stroke(x, [R0 - 20, y0 - s * 0.1, R0 + 70, by + 10, R0 - tw * 0.4, by + 46, L0 + 10, by + 14], wd);
    else if (sw === 2) { stroke(x, [L0 + tw * 0.2, by + 6, L0 + tw * 0.5, by - 2, R0 - tw * 0.3, by + 8, R0 + 10, by - 4], wd); stroke(x, [L0 + tw * 0.35, by + 24, L0 + tw * 0.55, by + 18, R0 - tw * 0.2, by + 24, R0 - 20, by + 16], wd * 0.8); }
    else if (sw === 3) stroke(x, [L0 - 20, y0 - s * 0.05, L0 + tw * 0.3, y0 - s * 0.3, R0 - tw * 0.2, y0 + s * 0.05, R0 + 50, y0 - s * 0.35], wd * 0.9);
    else if (sw === 4) { stroke(x, [L0, by + 18, L0 + tw * 0.4, by + 40, R0 - tw * 0.1, by - 10, R0 + 30, by + 4], wd); x.beginPath(); x.arc(R0 + 48, y0 - s * 0.05, wd * 1.4, 0, 6.283); x.fillStyle = ink; x.fill(); }
    x.globalAlpha = 1;
  }

  const dl = (c, n) => trim(c).toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${G.file}-${n}.png`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }, "image/png");
  function render() {
    const raw = inp.value.trim().replace(/\s+/g, " ") || L.ph, ar = isAr(raw), list = [];
    const F = ar ? G.fa : G.fl;
    formats(raw, ar).forEach((t, i) => F.forEach((f, j) => list.push([t, f, ar, i * 7 + j])));
    if (ar) { const lat = toLatin(raw); if (lat) formats(lat, false).forEach((t, i) => G.fl.forEach((f, j) => list.push([t, f, false, i * 5 + j]))); }
    // اختيار متنوع: خطوط مختلفة وصيغ مختلفة
    const seen = new Set(), pick = []; let step = 0;
    while (pick.length < 12 && step < list.length * 3) { const it = list[(step * 7) % list.length]; const key = it[1].f + "|" + it[0]; if (!seen.has(key) && !pick.some((p) => p[1].f === it[1].f && pick.length < (ar ? G.fa.length : G.fl.length))) { seen.add(key); pick.push(it); } step++; }
    for (const it of list) { if (pick.length >= 12) break; const key = it[1].f + "|" + it[0]; if (!seen.has(key)) { seen.add(key); pick.push(it); } }
    grid.innerHTML = "";
    pick.forEach(([t, f, a, k], n) => {
      const card = document.createElement("div"); card.className = "sg-c";
      const c = document.createElement("canvas"); c.width = W; c.height = H; card.append(c);
      const b = document.createElement("button"); b.type = "button"; b.className = "rd-c"; b.textContent = L.dl; b.onclick = () => dl(c, n + 1); card.append(b);
      grid.append(card); draw(c, t, f, k, a);
    });
  }
  let t; inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 160); });
  colors.forEach((b) => (b.onclick = () => { ink = b.dataset.col; colors.forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); pad.repaint(); }));

  // لوحة الرسم مع سماكة متغيرة حسب السرعة متل القلم الحقيقي
  const pc = root.querySelector(".sg-pad"), px = pc.getContext("2d"), strokes = []; let cur = null;
  const pos = (e) => { const r = pc.getBoundingClientRect(); return { x: ((e.clientX - r.left) * pc.width) / r.width, y: ((e.clientY - r.top) * pc.height) / r.height, t: performance.now() }; };
  const pad = { repaint() { px.clearRect(0, 0, pc.width, pc.height); px.strokeStyle = ink; px.fillStyle = ink; px.lineCap = "round"; px.lineJoin = "round"; for (const s of strokes) { if (s.length === 1) { px.beginPath(); px.arc(s[0].x, s[0].y, 3, 0, 6.283); px.fill(); continue; } for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t); b.w = b.w || Math.max(1.6, Math.min(7, 7 - v * 2.2)); const w = a.w ? (a.w + b.w) / 2 : b.w; px.lineWidth = w; px.beginPath(); px.moveTo(a.x, a.y); px.lineTo(b.x, b.y); px.stroke(); } } } };
  pc.addEventListener("pointerdown", (e) => { e.preventDefault(); pc.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); pad.repaint(); });
  pc.addEventListener("pointermove", (e) => { if (!cur) return; const p = pos(e), l = cur[cur.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) < 2) return; cur.push({ x: (l.x + p.x) / 2, y: (l.y + p.y) / 2, t: p.t }); pad.repaint(); });
  ["pointerup", "pointercancel"].forEach((ev) => pc.addEventListener(ev, () => (cur = null)));
  root.querySelector("[data-clear]").onclick = () => { strokes.length = 0; pad.repaint(); };
  root.querySelector("[data-undo]").onclick = () => { strokes.pop(); pad.repaint(); };
  root.querySelector("[data-pdl]").onclick = () => { if (strokes.length) dl(pc, "draw"); };

  const fams = [...new Set([...G.fl, ...G.fa].map((f) => f.f))];
  Promise.all(fams.map((f) => document.fonts.load(`40px "${f}"`, "Aaبب").catch(() => {}))).then(render);
  render();
})();
