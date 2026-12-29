// فانوس رمضان باسمك: رسم متحرك على canvas + حفظ صورة أو فيديو للحالة
(() => {
  const G = window.__LAN, root = document.querySelector("[data-lan]"); if (!G || !root) return;
  const L = G.l, cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), W = 1080, H = 1920;
  const inp = root.querySelector("input"), st = root.querySelector(".lan-st");
  const GLASS = { gold: ["#FFB547", "#C25E0A"], blue: ["#5BC0FF", "#1D4E9E"], green: ["#6EE7A8", "#0F6B45"], red: ["#FF7A7A", "#9E1D3A"] };
  let glass = "gold", phrase = 0, t0 = performance.now(), img = null, want = "gold";
  const cache = {}, MAP = { gold: "gold", blue: "blue", green: "green", red: "red", street: "gold", table: "gold" };
  async function loadBg(s) {
    want = s; if (cache[s]) { img = cache[s]; return; }
    img = null; st.hidden = false; st.textContent = L.loading;
    try {
      const res = await fetch(G.ep.replace(/\/$/, "") + "/lanbg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s }) });
      const d = await res.json(); if (!d.image) throw 0;
      const im = new Image(); im.src = `data:image/${d.image.startsWith("iVBOR") ? "png" : "jpeg"};base64,${d.image}`; await im.decode();
      cache[s] = im; if (want === s) { img = im; t0 = performance.now(); } st.hidden = true;
    } catch { st.textContent = L.bgErr; }
  }
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const r = rnd(7), STARS = Array.from({ length: 140 }, () => [r() * W, r() * H * 0.75, r() * 2.4 + 0.6, r() * 6.28]);
  const DUST = Array.from({ length: 70 }, () => [r() * W, r() * H, r() * 2.6 + 0.8, r() * 6.28, r() * 0.5 + 0.3]);
  const AR = G.lang === "ar", FONT = AR ? '"Aref Ruqaa","Amiri",serif' : '"Readex Pro",sans-serif';
  root.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { glass = MAP[b.dataset.g] || "gold"; loadBg(b.dataset.g); root.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  root.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { phrase = +b.dataset.p; root.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));

  function arch(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x - w / 2, y + h * 0.35); ctx.quadraticCurveTo(x - w / 2, y, x, y - h * 0.08); ctx.quadraticCurveTo(x + w / 2, y, x + w / 2, y + h * 0.35); ctx.lineTo(x + w / 2, y + h); ctx.closePath(); }
  function drawArt(now) {
    const t = (now - t0) / 1000, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.7 + 1), g = GLASS[glass];
    // الخلفية والنجوم والهلال
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#070D24"); bg.addColorStop(0.6, "#13224F"); bg.addColorStop(1, "#24164A"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (const [x, y, s, p] of STARS) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + p)); ctx.fillStyle = "#FFF6D8"; ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.shadowColor = "rgba(255,230,160,.8)"; ctx.shadowBlur = 40; ctx.fillStyle = "#FFE7A3"; ctx.beginPath(); ctx.arc(860, 250, 92, 0, 6.283); ctx.fill(); ctx.restore();
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(900, 222, 84, 0, 6.283); ctx.fill();
    // الوهج
    const glow = ctx.createRadialGradient(540, 860, 40, 540, 860, 520); glow.addColorStop(0, `rgba(255,190,90,${0.42 * fl})`); glow.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = glow; ctx.fillRect(0, 300, W, 1150);
    // الفانوس يتمايل من نقطة التعليق
    ctx.save(); ctx.translate(540, 0); ctx.rotate(Math.sin(t * 1.4) * 0.035); ctx.translate(-540, 0);
    ctx.strokeStyle = "#C99A3E"; ctx.lineWidth = 5; for (let y = 0; y < 420; y += 26) { ctx.beginPath(); ctx.ellipse(540, y + 13, 7, 13, 0, 0, 6.283); ctx.stroke(); }
    const gold = ctx.createLinearGradient(400, 0, 680, 0); gold.addColorStop(0, "#8A5A12"); gold.addColorStop(0.5, "#F3D27A"); gold.addColorStop(1, "#8A5A12");
    ctx.lineWidth = 8; ctx.strokeStyle = gold; ctx.beginPath(); ctx.arc(540, 440, 24, 0, 6.283); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(540, 462); ctx.quadraticCurveTo(600, 520, 660, 600); ctx.lineTo(420, 600); ctx.quadraticCurveTo(480, 520, 540, 462); ctx.fill();
    ctx.beginPath(); ctx.moveTo(400, 600); ctx.lineTo(680, 600); ctx.lineTo(700, 645); ctx.lineTo(380, 645); ctx.closePath(); ctx.fill();
    // الزجاج
    const body = () => { ctx.beginPath(); ctx.moveTo(390, 645); ctx.lineTo(690, 645); ctx.lineTo(730, 900); ctx.lineTo(650, 1060); ctx.lineTo(430, 1060); ctx.lineTo(350, 900); ctx.closePath(); };
    const gl = ctx.createRadialGradient(540, 870, 20, 540, 870, 260); gl.addColorStop(0, "#FFF3C4"); gl.addColorStop(0.25, g[0]); gl.addColorStop(1, g[1]);
    ctx.save(); body(); ctx.fillStyle = gl; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1; ctx.clip();
    ctx.fillStyle = `rgba(255,248,220,${0.55 * fl})`; ctx.beginPath(); ctx.ellipse(540, 900, 26 * fl, 60 * fl, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#FFFDF0"; ctx.beginPath(); ctx.ellipse(540, 915, 11, 30 * fl, 0, 0, 6.283); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = gold; body(); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(480, 645); ctx.lineTo(470, 900); ctx.lineTo(495, 1060); ctx.moveTo(600, 645); ctx.lineTo(610, 900); ctx.lineTo(585, 1060); ctx.moveTo(350, 900); ctx.lineTo(730, 900); ctx.stroke();
    ctx.lineWidth = 5; arch(540, 700, 90, 170); ctx.stroke(); arch(415, 720, 44, 150); ctx.stroke(); arch(665, 720, 44, 150); ctx.stroke();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(430 + i * 36.6, 980, 7, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(430, 1060); ctx.lineTo(650, 1060); ctx.lineTo(610, 1105); ctx.lineTo(470, 1105); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(520, 1105); ctx.lineTo(560, 1105); ctx.lineTo(540, 1160); ctx.closePath(); ctx.fill();
    ctx.restore();
    drawText(t, fl);
  }
  function drawText(t, fl) {
    // النصوص
    const name = (inp.value.trim() || L.namePh).slice(0, 24), a = Math.min(1, t / 1.2);
    ctx.textAlign = "center"; ctx.direction = AR ? "rtl" : "ltr";
    ctx.globalAlpha = a; ctx.fillStyle = "#F3D27A"; ctx.font = `700 ${AR ? 118 : 86}px ${FONT}`; ctx.fillText(L.phrases[phrase], 540, img ? 1450 : 1360);
    let fs = 170; ctx.font = `700 ${fs}px ${FONT}`; while (ctx.measureText(name).width > 940 && fs > 70) { fs -= 8; ctx.font = `700 ${fs}px ${FONT}`; }
    ctx.save(); ctx.shadowColor = "rgba(255,210,120,.9)"; ctx.shadowBlur = 30 * fl; ctx.fillStyle = "#FFFFFF"; ctx.fillText(name, 540, img ? 1650 : 1580); ctx.restore();
    ctx.globalAlpha = 0.85; ctx.fillStyle = "#E9D9A6"; ctx.font = `500 46px ${AR ? '"Noto Naskh Arabic",serif' : FONT}`; ctx.fillText(L.sub, 540, img ? 1760 : 1690);
    ctx.globalAlpha = 0.5; ctx.font = '500 34px "Readex Pro",sans-serif'; ctx.direction = "ltr"; ctx.fillText(G.domain, 540, 1860); ctx.globalAlpha = 1;
  }
  const masks = new WeakMap();
  function masked(im) {
    if (masks.has(im)) return masks.get(im);
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d");
    x.drawImage(im, 0, 0); x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, c.height); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(0.1, "#000"); v.addColorStop(0.72, "#000"); v.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = v; x.fillRect(0, 0, c.width, c.height);
    const hz = x.createLinearGradient(0, 0, c.width, 0); hz.addColorStop(0, "rgba(0,0,0,0)"); hz.addColorStop(0.1, "#000"); hz.addColorStop(0.9, "#000"); hz.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = hz; x.fillRect(0, 0, c.width, c.height);
    masks.set(im, c); return c;
  }
  function draw(now) {
    if (!img) return drawArt(now);
    const t = (now - t0) / 1000, k = Math.min(1, t / 7), fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.7 + 1);
    ctx.fillStyle = "#04060F"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = "blur(40px) brightness(0.42) saturate(1.2)"; const bs = (H / img.height) * 1.1; ctx.drawImage(img, (W - img.width * bs) / 2, -120, img.width * bs, img.height * bs); ctx.restore();
    const S = 1240 * (1 + 0.05 * k), y = 30 - 24 * k; ctx.drawImage(masked(img), (W - S) / 2, y, S, S);
    ctx.globalCompositeOperation = "screen";
    const gw = ctx.createRadialGradient(540, 500, 30, 540, 500, 480); gw.addColorStop(0, `rgba(255,170,80,${0.1 + 0.12 * (fl - 0.85) / 0.15})`); gw.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = gw; ctx.fillRect(0, 0, W, 1200);
    for (const [x0, y0, s, p, v] of DUST) { const yy = (y0 - t * 60 * v + H) % H, x = x0 + Math.sin(t * v + p) * 24; ctx.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(t * 2 * v + p)); ctx.fillStyle = "#FFD68A"; ctx.beginPath(); ctx.arc(x, yy, s, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    const sh = ctx.createLinearGradient(0, 1150, 0, H); sh.addColorStop(0, "rgba(4,6,15,0)"); sh.addColorStop(0.35, "rgba(4,6,15,.75)"); sh.addColorStop(1, "rgba(4,6,15,.96)"); ctx.fillStyle = sh; ctx.fillRect(0, 1150, W, H - 1150);
    drawText(t, fl);
  }
  loadBg("gold");
  const loop = (n) => { draw(n); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load(`700 80px ${FONT}`), document.fonts.load('500 30px "Readex Pro"')]).catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(loop));
  inp.addEventListener("input", () => (t0 = performance.now()));
  const fname = () => `${G.file}-${(inp.value.trim() || "ramadan").replace(/[^\p{L}\p{N}]+/gu, "-")}`;
  const dl = (blob, ext) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${fname()}.${ext}`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  root.querySelector("[data-img]").onclick = () => { t0 = performance.now() - 3000; draw(performance.now()); cv.toBlob((b) => b && dl(b, "png"), "image/png"); };
  root.querySelector("[data-vid]").onclick = () => {
    const type = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (!type || !cv.captureStream) { st.hidden = false; st.textContent = L.noVid; return; }
    const btn = root.querySelector("[data-vid]"); btn.disabled = true; st.hidden = false; st.textContent = L.rec;
    t0 = performance.now();
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { btn.disabled = false; st.textContent = L.saved; dl(new Blob(chunks, { type }), type.includes("mp4") ? "mp4" : "webm"); };
    rec.start(); setTimeout(() => rec.stop(), 7000);
  };
  const sh = root.querySelector("[data-share]"); if (sh) sh.onclick = async () => {
    try { const b = await new Promise((res) => cv.toBlob(res, "image/png")); const f = new File([b], `${fname()}.png`, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: `${L.phrases[phrase]} ${location.href}` }); } catch { return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(L.waMsg + "\n" + location.href)}`;
  };
})();
