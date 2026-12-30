// إطار للصورة الشخصية: ارفع صورة، اختار المناسبة والشكل، حرّك وكبّر، وحمّل صورة بروفايل 1080×1080
(() => {
  const G = window.__FR, root = document.querySelector("[data-fr]"); if (!G || !root) return;
  const L = G.l, P = G.presets, cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), S = 1080;
  const fileIn = root.querySelector("input[type=file]"), txtIn = root.querySelector("[name=txt]"), zoom = root.querySelector("[name=zoom]"), st = root.querySelector(".fr-st");
  const AR = G.lang === "ar", UI = '"Readex Pro","Noto Naskh Arabic",sans-serif';
  let img = null, sc = 1, ox = 0, oy = 0, preset = P[0], shape = "ring";
  txtIn.value = preset.t;

  const pickBtns = (sel, cb) => root.querySelectorAll(sel).forEach((b) => (b.onclick = () => { root.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", x === b)); cb(b); draw(); }));
  pickBtns("[data-p]", (b) => { preset = P[+b.dataset.p]; txtIn.value = preset.t; });
  pickBtns("[data-s]", (b) => (shape = b.dataset.s));
  txtIn.oninput = draw; zoom.oninput = () => { sc = +zoom.value; draw(); };
  root.querySelector(".fr-up").onclick = () => fileIn.click();
  fileIn.onchange = async () => {
    const f = fileIn.files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
    try { im.src = url; await im.decode(); } catch { st.hidden = false; st.textContent = L.bad; return; }
    img = im; sc = 1; ox = 0; oy = 0; zoom.value = 1; st.hidden = false; st.textContent = L.drag; root.classList.add("has"); draw();
  };
  // سحب الصورة لتحريكها
  let drag = null;
  cv.addEventListener("pointerdown", (e) => { if (!img) return; drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; const k = S / cv.getBoundingClientRect().width; ox = drag.ox + (e.clientX - drag.x) * k; oy = drag.oy + (e.clientY - drag.y) * k; draw(); });
  cv.addEventListener("pointerup", () => (drag = null)); cv.addEventListener("pointercancel", () => (drag = null));
  cv.addEventListener("wheel", (e) => { if (!img) return; e.preventDefault(); sc = Math.max(1, Math.min(4, sc * (e.deltaY < 0 ? 1.06 : 0.94))); zoom.value = sc; draw(); }, { passive: false });

  function photo(cx, cy, r, circle) {
    ctx.save(); ctx.beginPath(); circle ? ctx.arc(cx, cy, r, 0, 6.283) : ctx.rect(cx - r, cy - r, 2 * r, 2 * r); ctx.clip();
    if (img) { const base = Math.max((2 * r) / img.naturalWidth, (2 * r) / img.naturalHeight) * sc, w = img.naturalWidth * base, h = img.naturalHeight * base; ctx.drawImage(img, cx - w / 2 + ox, cy - h / 2 + oy, w, h); }
    else { const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, "#E9E4DA"); g.addColorStop(1, "#CFC7B8"); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.fillStyle = "#9E9686"; ctx.beginPath(); ctx.arc(cx, cy - r * 0.18, r * 0.3, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.62, r * 0.55, r * 0.42, 0, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  const grad = (x0, y0, x1, y1, c) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); c.forEach((col, i) => g.addColorStop(i / (c.length - 1), col)); return g; };
  function label(text, cx, cy, maxW, size, fill, ink) {
    ctx.font = `800 ${size}px ${UI}`; let s = size; while (ctx.measureText(text).width > maxW - 80 && s > 34) { s -= 3; ctx.font = `800 ${s}px ${UI}`; }
    const w = Math.min(maxW, ctx.measureText(text).width + 90), h = s * 1.75;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2) : ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = AR ? "rtl" : "ltr"; ctx.fillText(text, cx, cy + s * 0.05);
  }
  function sparkle(x, y, r, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }

  function draw() {
    const c = preset.c, t = txtIn.value.trim();
    ctx.clearRect(0, 0, S, S);
    if (shape === "ring") {
      ctx.fillStyle = grad(0, 0, S, S, [c[2], c[3]]); ctx.fillRect(0, 0, S, S);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(540, 520, 470, 0, 6.283); ctx.fillStyle = grad(0, 50, 0, 990, [c[0], c[1], c[0]]); ctx.fill(); ctx.restore();
      photo(540, 520, 430, true);
      [[150, 150, 26], [930, 170, 20], [120, 820, 18], [960, 860, 24], [880, 90, 12]].forEach(([x, y, r]) => sparkle(x, y, r, c[0]));
      if (t) label(t, 540, 930, 900, 74, grad(0, 880, 0, 990, [c[0], c[1]]), c[4]);
    } else if (shape === "square") {
      photo(540, 540, 540, false);
      ctx.fillStyle = grad(0, 640, 0, S, ["rgba(0,0,0,0)", c[3] + "EE"]); ctx.fillRect(0, 640, S, 440);
      ctx.lineWidth = 16; ctx.strokeStyle = grad(0, 0, S, S, [c[0], c[1], c[0]]); ctx.strokeRect(30, 30, S - 60, S - 60);
      ctx.lineWidth = 3; ctx.strokeStyle = c[0] + "AA"; ctx.strokeRect(58, 58, S - 116, S - 116);
      if (t) { ctx.font = `800 96px ${UI}`; let s = 96; while (ctx.measureText(t).width > 900 && s > 40) { s -= 4; ctx.font = `800 ${s}px ${UI}`; } ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.direction = AR ? "rtl" : "ltr"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.fillStyle = grad(0, 900, 0, 1000, [c[0], c[1]]); ctx.fillText(t, 540, 975); ctx.shadowBlur = 0; }
    } else {
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, S, S); photo(540, 540, 540, false);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, S, S); ctx.moveTo(1040, 540); ctx.arc(540, 540, 500, 0, 6.283); ctx.clip("evenodd"); ctx.fillStyle = grad(0, 0, S, S, [c[2], c[3]]); ctx.fillRect(0, 0, S, S); ctx.restore();
      ctx.save(); ctx.lineWidth = 36; ctx.strokeStyle = grad(0, 0, S, S, [c[0], c[1], c[0]]); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(540, 540, 500, 0, 6.283); ctx.stroke(); ctx.restore();
      if (t) label(t, 540, 960, 760, 64, grad(0, 920, 0, 1000, [c[0], c[1]]), c[4]);
      sparkle(160, 130, 22, c[0]); sparkle(920, 140, 18, c[0]);
    }
  }
  const fname = () => `${G.file}-${preset.k}`;
  root.querySelector("[data-dl]").onclick = () => { if (!img) { st.hidden = false; st.textContent = L.need; return fileIn.click(); } cv.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${fname()}.png`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }, "image/png"); };
  root.querySelector("[data-share]").onclick = async () => {
    const txt = `${L.wa}\n${location.origin}${location.pathname}`;
    if (img) try { const b = await new Promise((r) => cv.toBlob(r, "image/png")); const f = new File([b], `${fname()}.png`, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: txt }); } catch (e) { if (e && e.name === "AbortError") return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  };
  (document.fonts && document.fonts.load ? document.fonts.load('800 60px "Readex Pro"').catch(() => {}) : Promise.resolve()).then(draw);
})();
