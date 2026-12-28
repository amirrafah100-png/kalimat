// لوحة اسمك بالخط العربي: كل الرسم داخل المتصفح، لا شيء يُرفع
(() => {
  const root = document.querySelector("[data-kh]"); if (!root) return;
  const K = window.__KH || {};
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@700&family=Reem+Kufi:wght@700&family=Noto+Nastaliq+Urdu:wght@700&family=Lalezar&family=Great+Vibes&family=Readex+Pro:wght@500&display=swap"; document.head.appendChild(f); }

  const FONTS = { ruqaa: ["Aref Ruqaa", 700], naskh: ["Amiri", 700], kufi: ["Reem Kufi", 700], nastaliq: ["Noto Nastaliq Urdu", 700], display: ["Lalezar", 400] };
  const THEMES = {
    gold: { bg: ["#16244A", "#070E20"], ink: ["#FBEBB5", "#D9A93E", "#9C6B12"], line: "#C99A3A", pat: "rgba(217,178,90,.075)", wm: "rgba(251,235,181,.5)" },
    black: { bg: ["#1E1A14", "#050403"], ink: ["#FFF1C4", "#E0B14A", "#A0700F"], line: "#B8892E", pat: "rgba(224,177,74,.06)", wm: "rgba(255,241,196,.45)" },
    emerald: { bg: ["#0F4A3A", "#04201A"], ink: ["#FDF0C2", "#E2B556", "#A87A1C"], line: "#D2A548", pat: "rgba(226,181,86,.08)", wm: "rgba(253,240,194,.5)" },
    ivory: { bg: ["#FBF5E6", "#EADFC2"], ink: ["#2A3C66", "#14213F", "#0A1128"], line: "#A47A22", pat: "rgba(164,122,34,.11)", wm: "rgba(20,33,63,.45)" },
    ruby: { bg: ["#6B1424", "#2A050C"], ink: ["#FFEFC9", "#E8BB5A", "#B07D1A"], line: "#D9A84A", pat: "rgba(232,187,90,.07)", wm: "rgba(255,239,201,.5)" },
    turq: { bg: ["#0F5866", "#05262E"], ink: ["#FFFFFF", "#CDEFF3", "#86CBD6"], line: "#9ED8E0", pat: "rgba(205,239,243,.08)", wm: "rgba(255,255,255,.5)" },
  };
  const STYLES = ["rosette", "mirror", "ring", "frame", "star", "wall"];
  const st = { name: K.sample || "محمد", sub: "", font: "ruqaa", theme: "gold", kash: 1, size: "sq", style: "rosette" };

  const NOJ = "اأإآدذرزوؤةءىـ";
  const isAr = (c) => /[\u0620-\u064A\u0671-\u06D3]/.test(c);
  const hasAr = (s) => /[\u0600-\u06FF]/.test(s);
  function kash(s, n) {
    if (!n || !hasAr(s)) return s;
    return s.split(" ").map((w) => {
      const ch = [...w]; const spots = [];
      for (let i = ch.length - 2; i >= 0; i--) if (isAr(ch[i]) && !NOJ.includes(ch[i]) && isAr(ch[i + 1])) spots.push(i);
      if (!spots.length) return w;
      const use = n >= 3 && spots.length > 1 ? [spots[0], spots[spots.length - 1]] : [spots[0]];
      return ch.map((c, i) => use.includes(i) ? c + "ـ".repeat(n === 1 ? 2 : n === 2 ? 4 : 3) : c).join("");
    }).join(" ");
  }
  const txt = (extra = 0) => kash(st.name.trim() || K.sample || "محمد", Math.min(3, st.kash + extra));
  const fam = () => hasAr(st.name) ? FONTS[st.font] : ["Great Vibes", 400];
  const font = (px, f = fam()) => `${f[1]} ${Math.round(px)}px "${f[0]}", "Amiri", serif`;

  function fitPx(ctx, t, maxW, maxPx, f) { ctx.font = font(100, f); const w = ctx.measureText(t).width || 1; return Math.min(maxPx, 100 * maxW / w); }
  function ink(ctx, th, y, px) { const g = ctx.createLinearGradient(0, y - px * 0.55, 0, y + px * 0.55); g.addColorStop(0, th.ink[0]); g.addColorStop(0.55, th.ink[1]); g.addColorStop(1, th.ink[2]); return g; }
  function say(ctx, th, t, x, y, px, align = "center", f) {
    ctx.font = font(px, f); ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.direction = hasAr(t) ? "rtl" : "ltr";
    ctx.fillStyle = ink(ctx, th, y, px); ctx.fillText(t, x, y);
  }
  function star8(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = Math.PI / 8 * i - Math.PI / 2, rr = i % 2 ? r * 0.72 : r; ctx[i ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a)); } ctx.closePath(); }
  function khatam(ctx, x, y, r) { ctx.beginPath(); for (const o of [0, Math.PI / 4]) { for (let i = 0; i < 4; i++) { const a = o + Math.PI / 2 * i; ctx[i ? "lineTo" : "moveTo"](x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); } }

  function backdrop(ctx, W, H, th) {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = th.pat; ctx.lineWidth = 2; const s = W / 6;
    for (let y = -s; y < H + s; y += s) for (let x = (Math.round(y / s) % 2) * s / 2 - s; x < W + s; x += s) { khatam(ctx, x, y, s * 0.36); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = th.line; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.strokeRect(26, 26, W - 52, H - 52); ctx.globalAlpha = 0.3; ctx.lineWidth = 1.5; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.globalAlpha = 0.8; ctx.fillStyle = th.line; for (const [x, y] of [[33, 33], [W - 33, 33], [33, H - 33], [W - 33, H - 33]]) { star8(ctx, x, y, 13); ctx.fill(); }
    ctx.restore();
  }
  function caption(ctx, W, y, th) {
    if (st.sub.trim()) say(ctx, th, st.sub.trim(), W / 2, y, Math.min(54, fitPx(ctx, st.sub.trim(), W * 0.7, 54, FONTS.naskh)), "center", FONTS.naskh);
  }
  function wm(ctx, W, H, th) { ctx.save(); ctx.font = `500 22px "Readex Pro", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "ltr"; ctx.fillStyle = th.wm; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 62); ctx.restore(); }
  function ringLine(ctx, cx, cy, r, th, a = 0.6, w = 2) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = th.line; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  function ringText(ctx, cx, cy, r, t, px, th, f) {
    ctx.font = font(px, f); const w = ctx.measureText(t).width; const n = Math.max(3, Math.floor(2 * Math.PI * r / (w * 1.18 + px * 0.5)));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a + Math.PI / 2); say(ctx, th, t, 0, 0, px, "center", f); ctx.restore(); }
  }

  const DRAW = {
    rosette(ctx, W, H, th) {
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.43, r0 = R * 0.3, t = txt(1), N = 12;
      const px = fitPx(ctx, t, R - r0, R * 0.3); ctx.font = font(px); const ext = r0 + ctx.measureText(t).width;
      for (let i = 0; i < N; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * 2 * Math.PI / N); if (i % 2) ctx.scale(1, -1); ctx.globalAlpha = i % 2 ? 0.8 : 1; say(ctx, th, t, r0, 0, px, "left"); ctx.restore(); }
      ringLine(ctx, cx, cy, r0 * 0.86, th, 0.9, 3); ringLine(ctx, cx, cy, ext + px * 0.45, th, 0.5, 2);
      ctx.save(); ctx.fillStyle = th.bg[1]; ctx.beginPath(); ctx.arc(cx, cy, r0 * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.strokeStyle = th.line; ctx.lineWidth = 2.5; khatam(ctx, cx, cy, r0 * 0.68); ctx.stroke(); ctx.restore();
      const t2 = txt(0); say(ctx, th, t2, cx, cy, fitPx(ctx, t2, r0 * 1.05, r0 * 0.5));
      if (H > W) caption(ctx, W, cy + R + 140, th);
    },
    mirror(ctx, W, H, th) {
      const cx = W / 2, cy = H * 0.47, t = txt(1);
      const px = fitPx(ctx, t, W * 0.4, W * 0.2), ov = px * 0.06;
      ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = th.line; ctx.lineWidth = 3;
      const aw = W * 0.43, top = Math.max(H / 2 - W * 0.3, cy - px * 1.9), base = cy + px * 1.05;
      ctx.beginPath(); ctx.moveTo(cx - aw, base); ctx.lineTo(cx - aw, cy - px * 0.4); ctx.quadraticCurveTo(cx - aw, top, cx, top - px * 0.5); ctx.quadraticCurveTo(cx + aw, top, cx + aw, cy - px * 0.4); ctx.lineTo(cx + aw, base); ctx.closePath(); ctx.stroke(); ctx.restore();
      say(ctx, th, t, cx - ov, cy, px, "left");
      ctx.save(); ctx.translate(cx, 0); ctx.scale(-1, 1); say(ctx, th, t, -ov, cy, px, "left"); ctx.restore();
      ctx.save(); ctx.fillStyle = th.line; star8(ctx, cx, top - px * 0.5, px * 0.12); ctx.fill();
      ctx.globalAlpha = 0.7; ctx.fillRect(cx - aw * 0.75, base + 28, aw * 1.5, 2); star8(ctx, cx, base + 29, 10); ctx.fill(); ctx.restore();
      caption(ctx, W, base + 100, th);
    },
    ring(ctx, W, H, th) {
      const cx = W / 2, cy = H / 2, m = Math.min(W, H), t = txt(0);
      ringText(ctx, cx, cy, m * 0.385, t, m * 0.042, th); ringText(ctx, cx, cy, m * 0.31, t, m * 0.05, th);
      ringLine(ctx, cx, cy, m * 0.425, th); ringLine(ctx, cx, cy, m * 0.345, th, 0.5); ringLine(ctx, cx, cy, m * 0.265, th, 0.9, 3);
      const tb = txt(1); say(ctx, th, tb, cx, cy, fitPx(ctx, tb, m * 0.43, m * 0.19));
      if (H > W) caption(ctx, W, cy + m * 0.45 + 110, th);
    },
    frame(ctx, W, H, th) {
      const cx = W / 2, cy = H * 0.48, t = txt(2), bw = W * 0.8, px = fitPx(ctx, t, bw * 0.84, W * 0.24), bh = px * 1.9;
      ctx.save(); ctx.strokeStyle = th.line; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
      const x0 = cx - bw / 2, y0 = cy - bh / 2, c = 34;
      ctx.beginPath(); ctx.moveTo(x0 + c, y0); ctx.lineTo(x0 + bw - c, y0); ctx.lineTo(x0 + bw, y0 + c); ctx.lineTo(x0 + bw, y0 + bh - c); ctx.lineTo(x0 + bw - c, y0 + bh); ctx.lineTo(x0 + c, y0 + bh); ctx.lineTo(x0, y0 + bh - c); ctx.lineTo(x0, y0 + c); ctx.closePath(); ctx.stroke();
      ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + 14, y0 + 14, bw - 28, bh - 28);
      ctx.globalAlpha = 0.9; ctx.fillStyle = th.line; for (const s of [-1, 1]) { star8(ctx, cx + s * (bw / 2 + 34), cy, 16); ctx.fill(); }
      star8(ctx, cx, y0 - 40, 22); ctx.fill(); ctx.fillRect(cx - bw * 0.3, y0 - 41, bw * 0.6, 2);
      ctx.restore();
      say(ctx, th, t, cx, cy + px * 0.05, px);
      caption(ctx, W, y0 + bh + 80, th);
    },
    star(ctx, W, H, th) {
      const cx = W / 2, cy = H / 2, m = Math.min(W, H), R = m * 0.33, t = txt(0);
      ctx.save(); ctx.fillStyle = "rgba(255,255,255,.035)"; khatam(ctx, cx, cy, R); ctx.fill(); ctx.strokeStyle = th.line; ctx.lineWidth = 3.5; khatam(ctx, cx, cy, R); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.globalAlpha = 0.5; khatam(ctx, cx, cy, R * 0.9); ctx.stroke(); ctx.restore();
      ringLine(ctx, cx, cy, R * 0.66, th, 0.8, 2);
      ctx.save(); ctx.fillStyle = th.line; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; star8(ctx, cx + R * 1.12 * Math.cos(a), cy + R * 1.12 * Math.sin(a), 9); ctx.fill(); } ctx.restore();
      ringText(ctx, cx, cy, m * 0.425, t, m * 0.032, th);
      const tb = txt(1); say(ctx, th, tb, cx, cy, fitPx(ctx, tb, R * 1.15, R * 0.48));
      if (H > W) caption(ctx, W, cy + m * 0.5 + 90, th);
    },
    wall(ctx, W, H, th) {
      const t = txt(1), px = W * 0.075; ctx.font = font(px); const w = ctx.measureText(t).width + px * 0.9, rh = px * 1.75;
      ctx.save(); ctx.globalAlpha = 0.2;
      for (let r = 0, y = 70; y < H; r++, y += rh) for (let x = (r % 2) * w / 2 - w; x < W + w; x += w) { ctx.save(); if (r % 2) { ctx.translate(x * 2, 0); ctx.scale(-1, 1); } say(ctx, th, t, x, y, px); ctx.restore(); }
      ctx.restore();
      const cy = H / 2, bh = W * 0.36; ctx.save(); const g = ctx.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, cy - bh / 2, W, bh);
      ctx.fillStyle = th.line; ctx.globalAlpha = 0.8; ctx.fillRect(0, cy - bh / 2, W, 3); ctx.fillRect(0, cy + bh / 2 - 3, W, 3); ctx.restore();
      const tb = txt(2); say(ctx, th, tb, W / 2, cy - (st.sub.trim() ? bh * 0.1 : 0), fitPx(ctx, tb, W * 0.78, bh * 0.55));
      if (st.sub.trim()) caption(ctx, W, cy + bh * 0.3, th);
    },
  };

  function render(cv, style, scale) {
    const W = 1080, H = st.size === "story" ? 1920 : 1080;
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const th = THEMES[st.theme]; backdrop(ctx, W, H, th); DRAW[style](ctx, W, H, th); wm(ctx, W, H, th);
  }

  // واجهة
  const $ = (s) => root.querySelector(s);
  const inp = $("[data-kh-name]"), sub = $("[data-kh-sub]"), grid = $("[data-kh-grid]"), big = $("[data-kh-big]"), kr = $("[data-kh-kash]");
  inp.value = st.name;
  const thumbs = STYLES.map((s) => { const b = document.createElement("button"); b.type = "button"; b.className = "kh-th"; b.dataset.s = s; b.setAttribute("aria-pressed", s === st.style); b.innerHTML = `<canvas></canvas><span>${K.styles[s]}</span>`; grid.appendChild(b); return b; });
  let raf = 0;
  const draw = (all = true) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (all) thumbs.forEach((b) => render(b.firstChild, b.dataset.s, 0.3)); render(big, st.style, 1); root.classList.toggle("story", st.size === "story"); }); };
  grid.addEventListener("click", (e) => { const b = e.target.closest(".kh-th"); if (!b) return; st.style = b.dataset.s; thumbs.forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(false); big.scrollIntoView({ behavior: "smooth", block: "center" }); });
  root.addEventListener("click", (e) => {
    const c = e.target.closest("[data-kh-opt]"); if (!c) return;
    const [k, v] = c.dataset.khOpt.split(":"); st[k] = v;
    root.querySelectorAll(`[data-kh-opt^="${k}:"]`).forEach((x) => x.setAttribute("aria-pressed", x === c)); draw();
  });
  let tm; const onIn = () => { clearTimeout(tm); tm = setTimeout(() => { st.name = inp.value.slice(0, 24); st.sub = sub.value.slice(0, 40); root.classList.toggle("latin", !!st.name.trim() && !hasAr(st.name)); draw(); }, 120); };
  inp.addEventListener("input", onIn); sub.addEventListener("input", onIn);
  kr.addEventListener("input", () => { st.kash = +kr.value; draw(); });

  const fileName = () => `khat-${(st.name.trim() || "name").replace(/[^\p{L}\p{N}]+/gu, "-")}.png`;
  const blob = () => new Promise((r) => big.toBlob(r, "image/png"));
  $("[data-kh-save]").addEventListener("click", async () => { const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const sh = $("[data-kh-share]");
  sh.addEventListener("click", async () => {
    const b = await blob(), f = new File([b], fileName(), { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: `${K.shareText} ${location.href}` }); else if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); sh.textContent = K.copied; } } catch {}
  });

  // كتابة الاسم بالحروف العربية (للزوار الأتراك والإنجليز)
  const tb = $("[data-kh-tr]"), tout = $("[data-kh-tro]");
  if (tb) tb.addEventListener("click", async () => {
    const v = inp.value.trim(); if (!v || !K.ep) return;
    const key = "kh-tr-" + new Date().toISOString().slice(0, 10), used = +(localStorage.getItem(key) || 0);
    if (used >= 20) { tout.textContent = K.trLimit; return; }
    tb.disabled = true; tout.textContent = K.trWait;
    try {
      const ac = new AbortController(); setTimeout(() => ac.abort(), 25000);
      const r = await fetch(K.ep.replace(/\/$/, "") + "/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "translit", text: v }), signal: ac.signal });
      const d = await r.json(); const items = (d.items || []).map((s) => s.replace(/[^\u0600-\u06FF ]/g, "").trim()).filter(Boolean);
      if (!items.length) throw 0;
      localStorage.setItem(key, used + 1);
      tout.innerHTML = ""; items.forEach((s, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "kh-opt"; b.textContent = s; b.onclick = () => { inp.value = s; onIn(); }; tout.appendChild(b); if (!i) { inp.value = s; onIn(); } });
    } catch { tout.textContent = K.trErr; }
    tb.disabled = false;
  });

  draw();
  if (document.fonts && document.fonts.load) Promise.all(Object.values(FONTS).concat([["Great Vibes", 400], ["Readex Pro", 500]]).map(([n, w]) => document.fonts.load(`${w} 40px "${n}"`, "محمد Ab"))).then(() => draw(), () => draw());
})();
