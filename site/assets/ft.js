// شجرة العائلة: محرر + رسم بالخط العربي + رابط مشاركة (البيانات داخل الرابط)
(() => {
  const root = document.querySelector("[data-ft]"); if (!root) return;
  const K = window.__FT || {}, L = K.l || {};
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@400;700&family=Playfair+Display:wght@600;700&family=Readex+Pro:wght@400;500&display=swap"; document.head.appendChild(f); }
  const b64u = (bytes) => { let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  async function pipe(bytes, Stream) { const cs = new Stream("deflate-raw"); const w = cs.writable.getWriter(); w.write(bytes); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
  async function encode(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); if (window.CompressionStream) { try { return "z" + b64u(await pipe(raw, CompressionStream)); } catch {} } return "j" + b64u(raw); }
  async function decode(s) { try { if (s[0] === "z") return JSON.parse(new TextDecoder().decode(await pipe(unb64u(s.slice(1)), DecompressionStream))); if (s[0] === "j") return JSON.parse(new TextDecoder().decode(unb64u(s.slice(1)))); } catch {} return null; }

  const AR = (K.lang || "ar") !== "en" && (K.lang || "ar") !== "tr", MAX = 90, isAr = (t) => /[\u0600-\u06FF]/.test(t);
  let st = { title: K.sample.title, sub: K.sample.sub, tree: JSON.parse(JSON.stringify(K.sample.tree)), layout: "photo", bg: "olive", theme: "parch", size: "poster" };
  const count = (n) => 1 + (n.c || []).reduce((a, x) => a + count(x), 0);
  const depthOf = (n) => 1 + Math.max(0, ...(n.c || []).map(depthOf));

  const THEMES = {
    parch: { bg: ["#FBF4E2", "#E9D9B0"], ink: "#3A2614", br: ["#6B4423", "#8A5A2B"], leaf: ["#6E8B3D", "#9DB45A", "#C9A24A"], node: "#FFFBF0", line: "#8A5A2B", title: "#5A3A1A", soft: "rgba(58,38,20,.62)",
      can: ["#22421F", "#3E6B2C", "#6A9A3E", "#A9C965"], bark: ["#2E1B0E", "#5A381C", "#8C5E33"], ring: ["#8A6420", "#E6C26A", "#B8862A"], fill: "#FFF9EA", rib: ["#9B2F2F", "#6A1C1C"], ribInk: "#FCEFD2", grain: "rgba(120,80,30,.07)", ground: "rgba(60,90,40,.35)" },
    navy: { bg: ["#1A2A55", "#060C1C"], ink: "#F6E7B8", br: ["#B8862A", "#E9C46A"], leaf: ["#D9B25A", "#F3D78A", "#9C6B12"], node: "#0E1A38", line: "#D9B25A", title: "#F3D78A", soft: "rgba(246,231,184,.62)",
      can: ["#3B2C0C", "#7A5A1A", "#B88A2E", "#F0D488"], bark: ["#2A1D08", "#6B4E18", "#B8902E"], ring: ["#8A6420", "#F6DE97", "#C99A3A"], fill: "#0C1733", rib: ["#C99A3A", "#7E5C1A"], ribInk: "#0A1430", grain: "rgba(255,255,255,.025)", ground: "rgba(217,178,90,.18)" },
    emerald: { bg: ["#125A46", "#031A14"], ink: "#FDF0C2", br: ["#C99A3A", "#E2B556"], leaf: ["#7FC48F", "#B5E0A8", "#E2B556"], node: "#073326", line: "#E2B556", title: "#F6E7B8", soft: "rgba(253,240,194,.62)",
      can: ["#06291E", "#135C3E", "#2E8F5C", "#8BD38E"], bark: ["#24160A", "#553719", "#8C6233"], ring: ["#8A6420", "#F3D78A", "#C99A3A"], fill: "#062A20", rib: ["#C99A3A", "#7E5C1A"], ribInk: "#04201A", grain: "rgba(255,255,255,.025)", ground: "rgba(150,220,160,.15)" },
    rose: { bg: ["#FFF6F3", "#F3D6D0"], ink: "#4A1F2A", br: ["#7A3B45", "#A0525E"], leaf: ["#E58FA0", "#F4B8C3", "#C9A24A"], node: "#FFFFFF", line: "#A0525E", title: "#6B2A38", soft: "rgba(74,31,42,.62)",
      can: ["#9C3358", "#D2668A", "#EE9DB5", "#FFDCE6"], bark: ["#2E1A1E", "#553038", "#7E4C58"], ring: ["#9A6E2A", "#F0D08A", "#C9A24A"], fill: "#FFFFFF", rib: ["#A0525E", "#6B2A38"], ribInk: "#FFF3F1", grain: "rgba(160,80,90,.05)", ground: "rgba(160,80,90,.18)" },
  };

  // ---------- تخطيط ----------
  function layoutTree(n, depth = 0, acc = { x: 0, nodes: [], maxD: 0 }) {
    const me = { n, d: depth, kids: [] }; acc.maxD = Math.max(acc.maxD, depth);
    if (!n.c || !n.c.length) { me.x = acc.x++; }
    else { for (const c of n.c) me.kids.push(layoutTree(c, depth + 1, acc).me); me.x = (me.kids[0].x + me.kids[me.kids.length - 1].x) / 2; }
    acc.nodes.push(me); return { me, acc };
  }


  // ---------- رسم الشجرة الاحترافية ----------
  const LUX = {
    parch: { bg: ["#FBF6EA", "#EFE3C8"], tree: ["#3B2A1A", "#6B4E2E", "#9C7A4E"], leaf: ["#B8892E", "#D9B25A", "#7A8F4A"], ink: "#2B2016", soft: "rgba(43,32,22,.6)", glow: "#F8F1E1", orn: "#B8892E", grain: "rgba(120,90,40,.05)" },
    navy: { bg: ["#16264F", "#050B1A"], tree: ["#7A5A1C", "#C99A3A", "#F6DE97"], leaf: ["#C99A3A", "#F0D488", "#E9C46A"], ink: "#F6E9C4", soft: "rgba(246,233,196,.62)", glow: "#0C1733", orn: "#D9B25A", grain: "rgba(255,255,255,.02)" },
    emerald: { bg: ["#0F4E3C", "#031812"], tree: ["#7A5A1C", "#C99A3A", "#F3D78A"], leaf: ["#C99A3A", "#F3D78A", "#8FCF9A"], ink: "#FBF0CC", soft: "rgba(251,240,204,.62)", glow: "#073326", orn: "#E2B556", grain: "rgba(255,255,255,.02)" },
    rose: { bg: ["#FFF7F4", "#F4DCD6"], tree: ["#5A3038", "#8E5560", "#B88A6A"], leaf: ["#C98A6A", "#E8B49A", "#D9879A"], ink: "#4A1F2A", soft: "rgba(74,31,42,.6)", glow: "#FFF4F1", orn: "#B8796A", grain: "rgba(160,80,90,.04)" },
  };
  const WATER = {
    parch: { paper: ["#FCF8EE", "#F1E7D2"], wash: ["#6FA34A", "#3F8A4A", "#A8CC5A", "#2F6E5A", "#D6B848"], bark: "#5A3E2A" },
    navy: { paper: ["#FAF8F2", "#E9EEF1"], wash: ["#4F8FB0", "#2F6E8E", "#7CB8C9", "#3A5F8A", "#9FC7B8"], bark: "#3E3A3A" },
    emerald: { paper: ["#FCF7EE", "#F1E6D6"], wash: ["#C9772E", "#A8452E", "#D9A441", "#7A8F3A", "#B85A3A"], bark: "#4A3424" },
    rose: { paper: ["#FFF9F7", "#F7E6E2"], wash: ["#E58FA8", "#D86A8C", "#F4B6C6", "#C9A0D8", "#F2C9A8"], bark: "#5E3A40" },
  };
  function fitFont(ctx, t, maxW, px, fam, wt = 700) { ctx.font = `${wt} ${px}px ${fam}`; const w = ctx.measureText(t).width; if (w > maxW) px = px * maxW / w; return Math.max(11, px); }
  function drawTree(cv, scale) {
    const W = 1080, H = st.size === "story" ? 1920 : 1350; cv.width = W * scale; cv.height = H * scale;
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const water = st.layout === "water", T = LUX[st.theme] || LUX.parch, Wc = WATER[st.theme] || WATER.parch;
    const ink = water ? "#2E2620" : T.ink, soft = water ? "rgba(46,38,32,.62)" : T.soft, glow = water ? Wc.paper[0] : T.glow, orn = water ? "#9C7A4E" : T.orn;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // الخلفية
    const bgc = water ? Wc.paper : T.bg, g = ctx.createRadialGradient(W / 2, H * 0.4, 60, W / 2, H / 2, H * 0.8); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = water ? "rgba(120,100,70,.05)" : T.grain; for (let i = 0; i < 3500; i++) ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
    ctx.strokeStyle = orn; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.2; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.globalAlpha = 0.25; ctx.strokeRect(44, 44, W - 88, H - 88); ctx.globalAlpha = 1;
    // العنوان
    let top = 92;
    const divider = (y, w) => { ctx.strokeStyle = orn; ctx.fillStyle = orn; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W / 2 - w, y); ctx.lineTo(W / 2 - 16, y); ctx.moveTo(W / 2 + 16, y); ctx.lineTo(W / 2 + w, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W / 2, y - 7); ctx.lineTo(W / 2 + 7, y); ctx.lineTo(W / 2, y + 7); ctx.lineTo(W / 2 - 7, y); ctx.closePath(); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(W / 2 + s * (w + 6), y, 2.5, 0, Math.PI * 2); ctx.fill(); } };
    if (st.title.trim()) { const t = st.title.trim(), fam = isAr(t) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif', px = fitFont(ctx, t, W - 220, 76, fam); ctx.fillStyle = ink; ctx.font = `700 ${px}px ${fam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(t) ? "rtl" : "ltr"; ctx.fillText(t, W / 2, top + px * 0.4); top += px * 1.05; divider(top, 150); top += 26; }
    if (st.sub.trim()) { ctx.fillStyle = soft; ctx.font = `400 24px "Readex Pro",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(st.sub) ? "rtl" : "ltr"; ctx.fillText(st.sub.trim(), W / 2, top + 6); top += 36; }
    // الهندسة
    const { me: R, acc } = layoutTree(st.tree), leaves = Math.max(1, acc.x), gens = acc.maxD;
    const ground = H - 120, story = H > 1400;
    const rx = W / 2 - 110, ry = Math.min(rx * 1.3, (ground - top - 40) * (story ? 0.52 : 0.72)), C = { x: W / 2, y: top + 30 + ry }, Rc = Math.min(rx, ry);
    const fork = { x: W / 2, y: C.y + ry * 0.1 };
    const rtl = isAr(st.title) || isAr(R.n.n || "") || isAr(K.sample.title);
    const A0 = -192 * Math.PI / 180, SPAN = 204 * Math.PI / 180;
    const ang = (n) => { const a = A0 + SPAN * (n.x + 0.5) / leaves; return rtl ? -Math.PI - a : a; };
    const fr = (d) => gens <= 1 ? 0.7 : 0.4 + 0.58 * (d - 1) / (gens - 1);
    const size = (n) => 1 + n.kids.reduce((a, k) => a + size(k), 0), total = size(R);
    const all = []; const walk = (n) => { all.push(n); n.kids.forEach(walk); }; walk(R);
    const byD = {}; all.forEach((n) => (byD[n.d] = (byD[n.d] || 0) + 1));
    const fsOf = (n) => { const arc = fr(n.d) * (rx + ry) / 2 * SPAN / Math.max(1, byD[n.d]); return Math.max(24, Math.min(n.d === 1 ? 44 : 38, arc * 0.36)); };
    const famOf = (t) => isAr(t) ? '"Amiri",serif' : '"Playfair Display",serif';
    const nm = (n) => (n.n.n || "").trim() || "…";
    const P = new Map(); for (const n of all) P.set(n, n.d === 0 ? { ...fork } : { x: C.x + fr(n.d) * rx * Math.cos(ang(n)), y: C.y + fr(n.d) * ry * Math.sin(ang(n)) });
    const box = (n) => { const f = fsOf(n); ctx.font = `700 ${f}px ${famOf(nm(n))}`; return [Math.min(170, ctx.measureText(nm(n)).width) / 2 + 12, f * 0.75 + 6]; }, items = all.filter((n) => n.d > 0), BX = new Map(items.map((n) => [n, box(n)]));
    for (let it = 0; it < 100; it++) { let moved = false;
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = P.get(items[i]), b = P.get(items[j]), [wa, ha] = BX.get(items[i]), [wb, hb] = BX.get(items[j]); const ox = wa + wb - Math.abs(a.x - b.x), oy = ha + hb - Math.abs(a.y - b.y); if (ox > 0 && oy > 0) { moved = true; if (ox < oy * 1.4) { const s = (a.x < b.x ? -1 : 1) * ox / 2; a.x += s; b.x -= s; } else { const s = (a.y < b.y ? -1 : 1) * oy / 2; a.y += s; b.y -= s; } } }
      for (const n of items) { const p = P.get(n), [w, h] = BX.get(n); p.x = Math.max(60 + w, Math.min(W - 60 - w, p.x)); p.y = Math.max(top + h + 14, Math.min(fork.y - 46, p.y)); }
      if (!moved) break; }
    const pos = (n) => P.get(n);
    // أدوات الرسم
    const bez = (p, c1, c2, q, t) => { const u = 1 - t; return { x: u * u * u * p.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * q.x, y: u * u * u * p.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * q.y }; };
    const treeCol = water ? [Wc.bark, Wc.bark, "rgba(255,255,255,.25)"] : T.tree;
    function limb(p, q, w0, w1, c1, c2, alpha = 1) {
      c1 = c1 || { x: p.x + (q.x - p.x) * 0.1, y: p.y - Math.abs(q.y - p.y) * 0.5 - 10 }; c2 = c2 || { x: q.x - (q.x - p.x) * 0.35, y: q.y + Math.abs(q.y - p.y) * 0.15 };
      const N = 30, Lp = [], Rp = [], mid = [];
      for (let i = 0; i <= N; i++) { const t = i / N, a = bez(p, c1, c2, q, Math.max(0, t - 0.01)), b = bez(p, c1, c2, q, Math.min(1, t + 0.01)), m = bez(p, c1, c2, q, t); let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = (w0 + (w1 - w0) * Math.pow(t, 0.7)) / 2; Lp.push([m.x + nx * w, m.y + ny * w]); Rp.push([m.x - nx * w, m.y - ny * w]); mid.push([m.x, m.y, nx, ny, w]); }
      ctx.globalAlpha = alpha; const gr = ctx.createLinearGradient(p.x, p.y, q.x, q.y); gr.addColorStop(0, treeCol[0]); gr.addColorStop(1, treeCol[1]);
      ctx.fillStyle = gr; ctx.beginPath(); Lp.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ctx.fill();
      if (w0 > 5) { ctx.strokeStyle = treeCol[2]; ctx.lineWidth = Math.max(0.8, w0 * 0.07); ctx.globalAlpha = alpha * (water ? 0.5 : 0.8); ctx.beginPath(); mid.forEach(([x, y, nx, ny, w], i) => { const X = x + nx * w * 0.45, Y = y + ny * w * 0.45; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); }
      ctx.globalAlpha = 1; return (t) => bez(p, c1, c2, q, t);
    }
    const leafCols = water ? Wc.wash : T.leaf;
    function leaf(x, y, s, a, c, al = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = al; const gl = ctx.createLinearGradient(-s, 0, s, 0); gl.addColorStop(0, c); gl.addColorStop(1, water ? c : "#FFF3C8"); ctx.fillStyle = water ? c : gl; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.35, -s * 0.42, s * 0.85, -s * 0.3, s * 1.25, 0); ctx.bezierCurveTo(s * 0.85, s * 0.3, s * 0.35, s * 0.42, 0, 0); ctx.fill(); if (!water) { ctx.strokeStyle = treeCol[0]; ctx.globalAlpha = al * 0.5; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(s * 1.1, 0); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1; }
    function twig(f, t0, dir, len, w) { const b = f(t0), e = { x: b.x + Math.cos(dir) * len, y: b.y + Math.sin(dir) * len }; const g2 = limb(b, e, w, 1, { x: b.x + Math.cos(dir - 0.3) * len * 0.4, y: b.y + Math.sin(dir - 0.3) * len * 0.4 }, { x: e.x - Math.cos(dir + 0.4) * len * 0.3, y: e.y - Math.sin(dir + 0.4) * len * 0.3 }); const k = 3 + Math.floor(rnd() * 3); for (let i = 1; i <= k; i++) { const tt = i / (k + 0.5), pp = g2(tt), side = i % 2 ? 1 : -1; leaf(pp.x, pp.y, 8 + rnd() * 6, dir + side * (0.7 + rnd() * 0.4), leafCols[Math.floor(rnd() * leafCols.length)], water ? 0.75 : 0.95); } leaf(e.x, e.y, 10 + rnd() * 5, dir, leafCols[Math.floor(rnd() * leafCols.length)], water ? 0.8 : 1); }
    // ألوان مائية: غيوم الورق
    if (water) {
      const blot = (x, y, r, c, al) => { ctx.globalAlpha = al; ctx.fillStyle = c; ctx.beginPath(); const k = 18; for (let i = 0; i <= k; i++) { const a = i / k * Math.PI * 2, rr = r * (0.75 + rnd() * 0.45); const X = x + Math.cos(a) * rr, Y = y + Math.sin(a) * rr; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
      ctx.save(); ctx.globalCompositeOperation = "multiply";
      const spots = []; for (const n of items) { const p = pos(n); for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, d = 20 + rnd() * 70; spots.push([p.x + Math.cos(a) * d * 1.3, p.y + Math.sin(a) * d - 10]); } }
      for (let i = 0; i < 70; i++) { const a = A0 + rnd() * SPAN, d = 0.18 + Math.sqrt(rnd()) * (fr(Math.max(1, gens)) - 0.05); spots.push([C.x + Math.cos(a) * d * rx, C.y + Math.sin(a) * d * ry]); }
      for (const [x, y] of spots) { const c = Wc.wash[Math.floor(rnd() * Wc.wash.length)], r = 30 + rnd() * 55; for (let l = 0; l < 3; l++) blot(Math.max(80, Math.min(W - 80, x + (rnd() - 0.5) * 20)), Math.max(top + 40, y + (rnd() - 0.5) * 20), r * (1 - l * 0.2), c, 0.1); }
      for (let i = 0; i < 160; i++) { const [x, y] = spots[Math.floor(rnd() * spots.length)]; ctx.globalAlpha = 0.25; ctx.fillStyle = Wc.wash[Math.floor(rnd() * Wc.wash.length)]; ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * 160, y + (rnd() - 0.5) * 120, 1 + rnd() * 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // الجذع: خيوط ملتفة + جذور
    const tw = 82, th2 = ground - fork.y;
    for (let i = 0; i < 9; i++) { const s = i / 8 - 0.5, bx = fork.x + s * tw * 2.3, fx = fork.x + s * tw * 0.42; limb({ x: bx, y: ground + 4 }, { x: fx, y: fork.y - 24 }, tw * 0.3, tw * 0.14, { x: fork.x + s * tw * 0.75, y: ground - th2 * 0.25 }, { x: fork.x + s * tw * 0.6, y: fork.y + th2 * 0.35 }, 0.9); }
    for (const [s, len, dy] of [[-1, 170, 10], [1, 180, 8], [-1, 95, 22], [1, 105, 20], [-1, 240, 2], [1, 250, 3]]) limb({ x: fork.x + s * tw * 0.4, y: ground - 8 }, { x: fork.x + s * (tw * 0.6 + len), y: ground + dy }, tw * 0.22, 1.5, { x: fork.x + s * tw * 0.8, y: ground + 4 }, { x: fork.x + s * (tw * 0.6 + len * 0.6), y: ground + dy + 4 });
    // الأغصان والفروع الصغيرة
    const wOf = (n) => Math.max(4, 46 * Math.sqrt(size(n) / total));
    const branches = (n) => { const p = pos(n); for (const k of n.kids) { const q = pos(k), f = limb(n.d === 0 ? { x: p.x + (q.x - p.x) * 0.04, y: p.y + 6 } : p, q, wOf(n) * (n.d === 0 ? 0.75 : 0.8), Math.max(2.5, wOf(k) * 0.55)); for (let t = 0.22; t <= 0.8; t += 0.05) { const a1 = f(Math.max(0, t - 0.02)), a2 = f(t); const dir = Math.atan2(a2.y - a1.y, a2.x - a1.x); for (const sd of [-1, 1]) { if (rnd() < 0.25) continue; const nd = dir + sd * (Math.PI / 2 - 0.5 + rnd() * 0.5), off = 4 + rnd() * 10; leaf(a2.x + Math.cos(nd) * off, a2.y + Math.sin(nd) * off, 10 + rnd() * 8, nd - sd * 0.3, leafCols[Math.floor(rnd() * leafCols.length)], water ? 0.7 : 0.95); } } const out = Math.atan2(q.y - C.y, q.x - C.x); twig(f, 0.55 + rnd() * 0.2, out + (rnd() < 0.5 ? -0.9 : 0.9), 40 + rnd() * 40, 3); if (k.kids.length === 0) { twig(f, 0.98, out - 0.5, 30 + rnd() * 25, 2.5); twig(f, 0.98, out + 0.5, 30 + rnd() * 25, 2.5); } branches(k); } }; branches(R);
    // الأسماء
    const label = (t, x, y, f, fam, col) => { ctx.font = `700 ${f}px ${fam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(t) ? "rtl" : "ltr"; ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 14; ctx.fillStyle = glow; for (let i = 0; i < 3; i++) ctx.fillText(t, x, y); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = glow; ctx.globalAlpha = 0.9; ctx.lineJoin = "round"; ctx.strokeText(t, x, y); ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.fillText(t, x, y); };
    for (const n of items) { const p = pos(n), f = fsOf(n), t = nm(n); ctx.fillStyle = orn; ctx.beginPath(); ctx.arc(p.x, p.y + f * 0.78, 3, 0, Math.PI * 2); ctx.fill(); label(t, p.x, p.y, Math.min(f, fitFont(ctx, t, 170, f, famOf(t))), famOf(t), ink); }
    // الجد الكبير على الجذع
    const rn = nm(R), rfam = isAr(rn) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif', rpx = fitFont(ctx, rn, 360, 50, rfam), ry2 = fork.y + (ground - fork.y) * 0.46;
    ctx.save(); ctx.fillStyle = glow; ctx.globalAlpha = water ? 0.88 : 0.92; ctx.font = `700 ${rpx}px ${rfam}`; const rw = ctx.measureText(rn).width + 70; ctx.beginPath(); ctx.ellipse(W / 2, ry2, rw / 2, rpx * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = orn; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(W / 2, ry2, rw / 2 - 6, rpx * 0.85 - 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    ctx.fillStyle = ink; ctx.font = `700 ${rpx}px ${rfam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(rn) ? "rtl" : "ltr"; ctx.fillText(rn, W / 2, ry2 + rpx * 0.03);
    divider(H - 84, 70);
    ctx.font = `500 16px "Readex Pro",sans-serif`; ctx.fillStyle = soft; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 58);
  }

  // ---------- شجرة بخلفية مرسومة بالذكاء الاصطناعي ----------
  const BG = new Map(); let bgBusy = "";
  function loadBg(key, fresh) {
    if (BG.has(key) && !fresh) return BG.get(key);
    if (bgBusy === key + fresh) return null; bgBusy = key + fresh;
    const stEl = root.querySelector("[data-ft-bgst]"); if (stEl) { stEl.hidden = false; stEl.textContent = L.bgWait; }
    fetch((K.ep || "").replace(/\/$/, "") + "/treebg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s: key, fresh: !!fresh }) })
      .then((r) => r.json()).then((d) => { if (!d.image) throw new Error(d.error || "img"); const im = new Image(); im.onload = () => { BG.set(key, im); bgBusy = ""; if (stEl) stEl.hidden = true; redraw(); }; im.src = "data:image/jpeg;base64," + d.image; })
      .catch((e) => { bgBusy = ""; if (stEl) stEl.textContent = e.message === "limit" ? L.bgLimit : L.bgErr; });
    return null;
  }
  function woodSign(ctx, cx, cy, w, h) {
    const sh = (o) => { ctx.beginPath(); const r = h * 0.28; ctx.moveTo(cx - w / 2 + r + o, cy - h / 2 + o); ctx.quadraticCurveTo(cx, cy - h / 2 - h * 0.12 + o, cx + w / 2 - r - o, cy - h / 2 + o); ctx.quadraticCurveTo(cx + w / 2 - o, cy - h / 2 + o, cx + w / 2 - o, cy - h / 2 + r + o); ctx.lineTo(cx + w / 2 - o + h * 0.12, cy); ctx.lineTo(cx + w / 2 - o, cy + h / 2 - r - o); ctx.quadraticCurveTo(cx + w / 2 - o, cy + h / 2 - o, cx + w / 2 - r - o, cy + h / 2 - o); ctx.quadraticCurveTo(cx, cy + h / 2 + h * 0.12 - o, cx - w / 2 + r + o, cy + h / 2 - o); ctx.quadraticCurveTo(cx - w / 2 + o, cy + h / 2 - o, cx - w / 2 + o, cy + h / 2 - r - o); ctx.lineTo(cx - w / 2 + o - h * 0.12, cy); ctx.lineTo(cx - w / 2 + o, cy - h / 2 + r + o); ctx.quadraticCurveTo(cx - w / 2 + o, cy - h / 2 + o, cx - w / 2 + r + o, cy - h / 2 + o); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; const gg = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gg.addColorStop(0, "#F6DE97"); gg.addColorStop(0.5, "#B8862A"); gg.addColorStop(1, "#7A5414"); ctx.fillStyle = gg; sh(0); ctx.fill(); ctx.restore();
    const wg = ctx.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); wg.addColorStop(0, "#6B3E1C"); wg.addColorStop(0.5, "#4A2810"); wg.addColorStop(1, "#5E3416"); ctx.fillStyle = wg; sh(9); ctx.fill();
    ctx.save(); sh(9); ctx.clip(); let sd = 3; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const y = cy - h / 2 + r2() * h; ctx.strokeStyle = r2() < 0.5 ? "rgba(0,0,0,.22)" : "rgba(255,200,140,.08)"; ctx.lineWidth = 1 + r2() * 2; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); for (let x = cx - w / 2; x <= cx + w / 2; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.013 + i) * 4); ctx.stroke(); }
    const vg = ctx.createRadialGradient(cx, cy, h * 0.2, cx, cy, w * 0.6); vg.addColorStop(0, "rgba(255,190,120,.12)"); vg.addColorStop(1, "rgba(0,0,0,.35)"); ctx.fillStyle = vg; ctx.fillRect(cx - w / 2, cy - h / 2 - 20, w, h + 40); ctx.restore();
    ctx.strokeStyle = "#E9C46A"; ctx.lineWidth = 2; ctx.globalAlpha = 0.85; sh(17); ctx.stroke(); ctx.globalAlpha = 1;
  }
  function goldText(ctx, t, x, y, px, fam) {
    ctx.font = `700 ${px}px ${fam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(t) ? "rtl" : "ltr";
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillText(t, x + 2, y + 4);
    const g = ctx.createLinearGradient(0, y - px * 0.6, 0, y + px * 0.6); g.addColorStop(0, "#FFF1BF"); g.addColorStop(0.45, "#E9C46A"); g.addColorStop(1, "#A8761C"); ctx.fillStyle = g; ctx.fillText(t, x, y);
    ctx.strokeStyle = "rgba(255,248,220,.35)"; ctx.lineWidth = 1; ctx.strokeText(t, x - 1, y - 1);
  }
  function drawPhoto(cv, scale) {
    const W = 1080, H = st.size === "story" ? 1920 : 1350; cv.width = W * scale; cv.height = H * scale;
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const im = loadBg(st.bg || "olive");
    if (!im) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2A3B5C"); g.addColorStop(1, "#C9884A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `600 34px "Readex Pro",sans-serif`; ctx.textAlign = "center"; ctx.direction = AR ? "rtl" : "ltr"; ctx.fillText(L.bgWait, W / 2, H / 2); return; }
    const sc = Math.max(W / im.width, H / im.height), iw = im.width * sc, ih = im.height * sc; ctx.drawImage(im, (W - iw) / 2, (H - ih) * 0.35, iw, ih);
    const vg = ctx.createLinearGradient(0, H * 0.6, 0, H); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.45)"); ctx.fillStyle = vg; ctx.fillRect(0, H * 0.6, W, H * 0.4);
    const { me: R, acc } = layoutTree(st.tree), leaves = Math.max(1, acc.x), gens = acc.maxD, story = H > 1400;
    const C = { x: W / 2, y: H * (story ? 0.4 : 0.42) }, rx = W * 0.41, ry = H * (story ? 0.26 : 0.31), trunk = { x: W / 2, y: H * (story ? 0.6 : 0.66) };
    const rtl = AR || isAr(st.title) || isAr(R.n.n || "");
    const A0 = -190 * Math.PI / 180, SPAN = 200 * Math.PI / 180, ang = (n) => { const a = A0 + SPAN * (n.x + 0.5) / leaves; return rtl ? -Math.PI - a : a; };
    const fr = (d) => gens <= 1 ? 0.72 : 0.38 + 0.6 * (d - 1) / (gens - 1);
    const all = []; const walk = (n) => { all.push(n); n.kids.forEach(walk); }; walk(R); const items = all.filter((n) => n.d > 0);
    const byD = {}; all.forEach((n) => (byD[n.d] = (byD[n.d] || 0) + 1)); const nm = (n) => (n.n.n || "").trim() || "…", famOf = (t) => isAr(t) ? '"Amiri",serif' : '"Playfair Display",serif';
    const fsOf = (n) => Math.max(24, Math.min(n.d === 1 ? 42 : 36, fr(n.d) * rx * SPAN / Math.max(1, byD[n.d]) * 0.34));
    const P = new Map(); for (const n of all) P.set(n, n.d === 0 ? { ...trunk } : { x: C.x + fr(n.d) * rx * Math.cos(ang(n)), y: C.y + fr(n.d) * ry * Math.sin(ang(n)) });
    const BX = new Map(items.map((n) => { const f = fsOf(n); ctx.font = `700 ${f}px ${famOf(nm(n))}`; return [n, [Math.min(180, ctx.measureText(nm(n)).width) / 2 + 20, f * 0.8 + 12]]; }));
    for (let it = 0; it < 100; it++) { let mv = false; for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = P.get(items[i]), b = P.get(items[j]), [wa, ha] = BX.get(items[i]), [wb, hb] = BX.get(items[j]); const ox = wa + wb - Math.abs(a.x - b.x), oy = ha + hb - Math.abs(a.y - b.y); if (ox > 0 && oy > 0) { mv = true; if (ox < oy * 1.4) { const s = (a.x < b.x ? -1 : 1) * ox / 2; a.x += s; b.x -= s; } else { const s = (a.y < b.y ? -1 : 1) * oy / 2; a.y += s; b.y -= s; } } }
      for (const n of items) { const p = P.get(n), [w, h] = BX.get(n); p.x = Math.max(40 + w, Math.min(W - 40 - w, p.x)); p.y = Math.max(50 + h, Math.min(trunk.y - 70, p.y)); } if (!mv) break; }
    // خيوط ذهبية بين الأهل والأولاد
    const thread = (n) => { const p = P.get(n); for (const k of n.kids) { const q = P.get(k); ctx.save(); ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.bezierCurveTo(p.x, p.y - Math.abs(q.y - p.y) * 0.5, q.x, q.y + 30, q.x, q.y); ctx.stroke(); const g = ctx.createLinearGradient(p.x, p.y, q.x, q.y); g.addColorStop(0, "#F6DE97"); g.addColorStop(1, "#C99A3A"); ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore(); thread(k); } }; thread(R);
    // بطاقات الأسماء
    for (const n of items.sort((a, b) => a.d - b.d)) {
      const p = P.get(n), f = fsOf(n), t = nm(n), fam = famOf(t); ctx.font = `700 ${f}px ${fam}`; const tw = Math.min(180, ctx.measureText(t).width), w = tw + 30, h = f * 1.5;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; const gg = ctx.createLinearGradient(0, p.y - h / 2, 0, p.y + h / 2); gg.addColorStop(0, "#F6DE97"); gg.addColorStop(1, "#9C6B12"); ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p.x - w / 2 - 3, p.y - h / 2 - 3, w + 6, h + 6, h / 2 + 3) : ctx.rect(p.x - w / 2 - 3, p.y - h / 2 - 3, w + 6, h + 6); ctx.fill(); ctx.restore();
      const pg = ctx.createLinearGradient(0, p.y - h / 2, 0, p.y + h / 2); pg.addColorStop(0, "#FFFBEE"); pg.addColorStop(1, "#F1E2BF"); ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, h / 2) : ctx.rect(p.x - w / 2, p.y - h / 2, w, h); ctx.fill();
      ctx.fillStyle = "#3A2614"; ctx.font = `700 ${Math.min(f, fitFont(ctx, t, 180, f, fam))}px ${fam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(t) ? "rtl" : "ltr"; ctx.fillText(t, p.x, p.y + f * 0.05);
    }
    // الجد الكبير على الجذع
    const rn = nm(R), rfam = isAr(rn) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif', rpx = fitFont(ctx, rn, 300, 46, rfam); ctx.font = `700 ${rpx}px ${rfam}`; const rw = Math.max(240, ctx.measureText(rn).width + 90);
    woodSign(ctx, trunk.x, trunk.y, rw, rpx * 1.9); goldText(ctx, rn, trunk.x, trunk.y + rpx * 0.04, rpx, rfam);
    // لافتة العنوان
    const t = st.title.trim(), sub = st.sub.trim();
    if (t) { const fam = isAr(t) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif', px = fitFont(ctx, t, W - 300, 84, fam), sh = px * (sub ? 2.3 : 1.85), sy = H - 70 - sh / 2; woodSign(ctx, W / 2, sy, Math.min(W - 90, Math.max(560, (ctx.measureText(t).width || 0) + 220)), sh); goldText(ctx, t, W / 2, sy - (sub ? px * 0.28 : 0) + px * 0.05, px, fam);
      if (sub) goldText(ctx, sub, W / 2, sy + px * 0.62, 26, '"Readex Pro",sans-serif'); else { ctx.strokeStyle = "#E9C46A"; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 160, sy + px * 0.66); ctx.lineTo(W / 2 + 160, sy + px * 0.66); ctx.stroke(); ctx.globalAlpha = 1; } }
    ctx.font = `500 16px "Readex Pro",sans-serif`; ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 16);
  }
  function draw(cv, scale) {
    if (st.layout === "photo") return drawPhoto(cv, scale);
    if (st.layout !== "chart") return drawTree(cv, scale);
    const W = 1080, H = st.size === "story" ? 1920 : 1350; cv.width = W * scale; cv.height = H * scale;
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0); const th = THEMES[st.theme];
    const g = ctx.createRadialGradient(W / 2, H * 0.4, 50, W / 2, H / 2, H * 0.8); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = th.line; ctx.globalAlpha = 0.45; ctx.lineWidth = 2; ctx.strokeRect(30, 30, W - 60, H - 60); ctx.globalAlpha = 0.25; ctx.strokeRect(42, 42, W - 84, H - 84); ctx.globalAlpha = 1;
    const titleF = isAr(st.title) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif';
    let top = 70;
    if (st.title.trim()) { ctx.fillStyle = th.title; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.direction = isAr(st.title) ? "rtl" : "ltr"; let px = 72; ctx.font = `700 ${px}px ${titleF}`; const w = ctx.measureText(st.title).width; if (w > W - 160) px *= (W - 160) / w; ctx.font = `700 ${px}px ${titleF}`; ctx.fillText(st.title.trim(), W / 2, top); top += px * 1.35; }
    if (st.sub.trim()) { ctx.fillStyle = th.soft; ctx.font = `400 26px "Readex Pro",sans-serif`; ctx.textBaseline = "top"; ctx.direction = isAr(st.sub) ? "rtl" : "ltr"; ctx.fillText(st.sub.trim(), W / 2, top); top += 44; }
    const { me: R, acc } = layoutTree(st.tree), leaves = Math.max(1, acc.x), gens = acc.maxD + 1;
    const left = 70, right = W - 70, bottom = H - 110, areaTop = top + 30;
    const colW = (right - left) / leaves, rowH = (bottom - areaTop) / Math.max(1, gens - 0.3);
    const fs = Math.max(13, Math.min(40, colW * 0.24, rowH * 0.3));
    const rtl = isAr(K.sample.title) || isAr(st.title);
    const X = (n) => rtl ? right - colW * (n.x + 0.5) : left + colW * (n.x + 0.5);
    const tree = st.layout === "tree";
    const Y = (n) => tree ? bottom - n.d * rowH - fs : areaTop + n.d * rowH + fs;
    // الأغصان
    const walk = (n, f) => { f(n); n.kids.forEach((k) => walk(k, f)); };
    if (tree) {
      const tx = X(R), ty = Y(R);
      ctx.fillStyle = th.br[0]; ctx.beginPath(); ctx.moveTo(tx - 46, H - 50); ctx.quadraticCurveTo(tx - 20, ty + 40, tx - 14, ty); ctx.lineTo(tx + 14, ty); ctx.quadraticCurveTo(tx + 20, ty + 40, tx + 46, H - 50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = th.leaf[0]; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(tx, H - 50, 180, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    walk(R, (n) => {
      for (const k of n.kids) {
        const x1 = X(n), y1 = Y(n), x2 = X(k), y2 = Y(k), wdt = Math.max(3, 22 - n.d * 5);
        ctx.strokeStyle = tree ? th.br[n.d % 2] : th.line; ctx.lineWidth = tree ? wdt : 2.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x1, y1);
        if (tree) ctx.bezierCurveTo(x1, y1 - rowH * 0.55, x2, y2 + rowH * 0.45, x2, y2);
        else { const my = (y1 + y2) / 2; ctx.lineTo(x1, my); ctx.lineTo(x2, my); ctx.lineTo(x2, y2); }
        ctx.stroke();
      }
    });
    // أوراق زينة
    if (tree) { let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      walk(R, (n) => { if (n.d === 0) return; const k = n.kids.length ? 3 : 7; for (let i = 0; i < k; i++) { const a = rnd() * Math.PI * 2, r = fs * (1.3 + rnd() * 1.4); const x = Math.max(60, Math.min(W - 60, X(n) + Math.cos(a) * r * 1.4)), y = Y(n) + Math.sin(a) * r * 0.9 - fs * 0.3; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = th.leaf[i % 3]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(0, 0, fs * 0.5, fs * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }); ctx.globalAlpha = 1; }
    // العقد
    walk(R, (n) => {
      const name = (n.n.n || "").trim() || "…", x = X(n), y = Y(n), f = n.d === 0 ? fs * 1.25 : fs;
      const fam = isAr(name) ? '"Amiri",serif' : '"Playfair Display",serif';
      ctx.font = `700 ${f}px ${fam}`; let w = ctx.measureText(name).width; const maxW = Math.max(colW * 0.94, n.d === 0 ? 260 : 0);
      let ff = f; if (w > maxW) { ff = f * maxW / w; ctx.font = `700 ${ff}px ${fam}`; w = maxW; }
      const pw = w + ff * 1.1, ph = ff * 1.55;
      ctx.fillStyle = th.node; ctx.strokeStyle = th.line; ctx.lineWidth = n.d === 0 ? 3 : 2;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2); else ctx.rect(x - pw / 2, y - ph / 2, pw, ph); ctx.fill(); ctx.stroke();
      ctx.fillStyle = th.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(name) ? "rtl" : "ltr"; ctx.fillText(name, x, y + ff * 0.04);
    });
    ctx.font = `500 17px "Readex Pro",sans-serif`; ctx.fillStyle = th.soft; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 22);
  }

  // ---------- المحرر ----------
  const ed = root.querySelector("[data-ft-ed]"), cv = root.querySelector("[data-ft-cv]"), cnt = root.querySelector("[data-ft-count]");
  let raf = 0; const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { draw(cv, 1); root.classList.toggle("story", st.size === "story"); cnt.textContent = L.count.replace("{n}", count(st.tree)).replace("{m}", MAX); }); };
  const path = (el) => el.closest("[data-p]").dataset.p.split(".").filter(Boolean).map(Number);
  const nodeAt = (p) => p.reduce((n, i) => n.c[i], st.tree);
  function renderEd() {
    const row = (n, p, d) => `<li data-p="${p.join(".")}"><div class="ft-row"><input value="${String(n.n || "").replace(/"/g, "&quot;")}" maxlength="30" placeholder="${d === 0 ? L.rootPh : L.namePh}" aria-label="${L.namePh}"><button type="button" data-ft-add title="${L.add}" aria-label="${L.add}">+</button>${d ? `<button type="button" data-ft-del title="${L.del}" aria-label="${L.del}">×</button>` : ""}</div>${(n.c || []).length ? `<ul>${n.c.map((c, i) => row(c, [...p, i], d + 1)).join("")}</ul>` : ""}</li>`;
    ed.innerHTML = `<ul>${row(st.tree, [], 0)}</ul>`;
  }
  ed.addEventListener("input", (e) => { if (e.target.tagName !== "INPUT") return; nodeAt(path(e.target)).n = e.target.value.slice(0, 30); redraw(); });
  ed.addEventListener("click", (e) => {
    const a = e.target.closest("[data-ft-add]"), d = e.target.closest("[data-ft-del]");
    if (a) { if (count(st.tree) >= MAX) return; const p = path(a), n = nodeAt(p); (n.c = n.c || []).push({ n: "" }); renderEd(); redraw(); const li = ed.querySelector(`[data-p="${[...p, n.c.length - 1].join(".")}"] input`); if (li) li.focus(); }
    if (d) { const p = path(d), parent = nodeAt(p.slice(0, -1)); parent.c.splice(p[p.length - 1], 1); renderEd(); redraw(); }
  });
  const ti = root.querySelector("[data-ft-title]"), su = root.querySelector("[data-ft-sub]");
  ti.addEventListener("input", () => { st.title = ti.value.slice(0, 50); redraw(); });
  su.addEventListener("input", () => { st.sub = su.value.slice(0, 60); redraw(); });
  const rows = () => { root.querySelector(".ft-bgrow").hidden = st.layout !== "photo"; root.querySelector(".ft-colrow").hidden = st.layout === "photo"; };
  root.addEventListener("click", (e) => { const fz = e.target.closest("[data-ft-fresh]"); if (fz) { const k = st.bg || "olive"; BG.delete(k); loadBg(k, true); return; } const c = e.target.closest("[data-ft-opt]"); if (!c) return; const [k, v] = c.dataset.ftOpt.split(":"); st[k] = v; root.querySelectorAll(`[data-ft-opt^="${k}:"]`).forEach((x) => x.setAttribute("aria-pressed", x === c)); rows(); redraw(); });
  root.querySelector("[data-ft-clear]").addEventListener("click", () => { st.tree = { n: "", c: [] }; st.title = ""; ti.value = ""; renderEd(); redraw(); ed.querySelector("input").focus(); });

  const blob = () => new Promise((r) => cv.toBlob(r, "image/png")), fname = () => `family-tree.png`;
  root.querySelector("[data-ft-save]").addEventListener("click", async () => { const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const lk = root.querySelector("[data-ft-link]");
  lk.addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#${await encode({ t: st.title, s: st.sub, r: st.tree, y: st.theme, l: st.layout, b: st.bg })}`;
    try { if (navigator.share) { await navigator.share({ title: st.title || document.title, text: L.shareText, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); lk.textContent = L.copied; } catch { prompt("", url); }
  });

  (async () => {
    if (location.hash.length > 2) { const d = await decode(location.hash.slice(1)); if (d && d.r) { st.title = d.t || ""; st.sub = d.s || ""; st.tree = d.r; if (THEMES[d.y]) st.theme = d.y; if (d.l) st.layout = d.l; if (d.b) st.bg = d.b; root.querySelector(".ft-shared").hidden = false; root.querySelectorAll("[data-ft-opt]").forEach((x) => { const [k, v] = x.dataset.ftOpt.split(":"); x.setAttribute("aria-pressed", st[k] === v); }); } }
    ti.value = st.title; su.value = st.sub; rows(); renderEd(); redraw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw); setTimeout(redraw, 1500);
  })();
})();
