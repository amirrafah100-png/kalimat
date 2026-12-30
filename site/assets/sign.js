// توقيعك باسمك: توقيعات بخطوط يد مختلفة + لوحة رسم، وتحميل PNG بخلفية شفافة
(() => {
  const G = window.__SG, root = document.querySelector("[data-sg]"); if (!G || !root) return;
  const L = G.l, inp = root.querySelector("[name=n]"), grid = root.querySelector(".sg-grid"), colors = root.querySelectorAll("[data-col]");
  let ink = "#0B2E8A";
  const isAr = (s) => /[\u0600-\u06FF]/.test(s);
  const W = 900, H = 360;
  function sig(c, name, f, k) {
    const x = c.getContext("2d"); x.clearRect(0, 0, W, H);
    let s = f.s; x.font = `${f.w || 400} ${s}px "${f.f}"`; while (x.measureText(name).width > W - 120 && s > 40) { s -= 6; x.font = `${f.w || 400} ${s}px "${f.f}"`; }
    const tw = x.measureText(name).width, ar = isAr(name);
    x.save(); x.translate(W / 2, H / 2 + s * 0.22); x.transform(1, 0, f.sk || 0, 1, 0, 0); x.rotate(f.r || 0);
    x.fillStyle = ink; x.textAlign = "center"; x.direction = ar ? "rtl" : "ltr"; x.fillText(name, 0, 0); x.restore();
    // خط زخرفي تحت التوقيع
    x.strokeStyle = ink; x.lineCap = "round"; x.lineWidth = Math.max(2.4, s / 30); x.beginPath();
    const y = H / 2 + s * 0.5, x0 = W / 2 - tw / 2 - 10, x1 = W / 2 + tw / 2 + 20;
    if (k % 3 === 0) { x.moveTo(x0, y + 8); x.bezierCurveTo(x0 + tw * 0.3, y - 14, x0 + tw * 0.7, y + 24, x1, y - 6); }
    else if (k % 3 === 1) { x.moveTo(x0 + tw * 0.15, y); x.lineTo(x1, y - 4); x.moveTo(x0 + tw * 0.3, y + 14); x.lineTo(x1 - tw * 0.1, y + 10); }
    else { x.moveTo(x1, y - 30); x.bezierCurveTo(x1 + 50, y + 10, x0 + tw * 0.5, y + 30, x0, y + 6); }
    x.stroke();
  }
  const dl = (c, n) => c.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${G.file}-${n}.png`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }, "image/png");
  function render() {
    const name = inp.value.trim() || L.ph, F = isAr(name) ? G.fa : G.fl; grid.innerHTML = "";
    F.forEach((f, k) => {
      const card = document.createElement("div"); card.className = "sg-c";
      const c = document.createElement("canvas"); c.width = W; c.height = H; card.append(c);
      const b = document.createElement("button"); b.type = "button"; b.className = "rd-c"; b.textContent = L.dl; b.onclick = () => dl(c, k + 1); card.append(b);
      grid.append(card); sig(c, name, f, k);
    });
  }
  let t; inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 150); });
  colors.forEach((b) => (b.onclick = () => { ink = b.dataset.col; colors.forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); pad.repaint(); }));

  // لوحة الرسم
  const pc = root.querySelector(".sg-pad"), px = pc.getContext("2d"), strokes = []; let cur = null;
  const pos = (e) => { const r = pc.getBoundingClientRect(); return [((e.clientX - r.left) * pc.width) / r.width, ((e.clientY - r.top) * pc.height) / r.height, e.pressure || 0.5]; };
  const pad = { repaint() { px.clearRect(0, 0, pc.width, pc.height); px.strokeStyle = ink; px.lineCap = "round"; px.lineJoin = "round"; for (const s of strokes) { for (let i = 1; i < s.length; i++) { const [x0, y0] = s[i - 1], [x1, y1, p] = s[i]; px.lineWidth = 3 + p * 5; px.beginPath(); px.moveTo(x0, y0); px.lineTo(x1, y1); px.stroke(); } } } };
  pc.addEventListener("pointerdown", (e) => { e.preventDefault(); pc.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); });
  pc.addEventListener("pointermove", (e) => { if (!cur) return; const p = pos(e), l = cur[cur.length - 1]; cur.push([(l[0] + p[0]) / 2, (l[1] + p[1]) / 2, p[2]]); pad.repaint(); });
  ["pointerup", "pointercancel"].forEach((ev) => pc.addEventListener(ev, () => (cur = null)));
  root.querySelector("[data-clear]").onclick = () => { strokes.length = 0; pad.repaint(); };
  root.querySelector("[data-undo]").onclick = () => { strokes.pop(); pad.repaint(); };
  root.querySelector("[data-pdl]").onclick = () => { if (strokes.length) dl(pc, "draw"); };

  const fams = [...new Set([...G.fl, ...G.fa].map((f) => f.f))];
  Promise.all(fams.map((f) => document.fonts.load(`40px "${f}"`, "Aaبب").catch(() => {}))).then(render);
  render();
})();
