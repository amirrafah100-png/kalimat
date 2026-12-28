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

  const MAX = 90, isAr = (t) => /[\u0600-\u06FF]/.test(t);
  let st = { title: K.sample.title, sub: K.sample.sub, tree: JSON.parse(JSON.stringify(K.sample.tree)), layout: "tree", theme: "parch", size: "poster" };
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
  function ribbon(ctx, cx, cy, w, h, th) {
    const e = h * 0.9, n = h * 0.45;
    for (const s of [-1, 1]) { // الأطراف المطوية
      ctx.fillStyle = th.rib[1]; ctx.beginPath(); const x0 = cx + s * (w / 2 - e * 0.3);
      ctx.moveTo(x0, cy - h / 2 + h * 0.28); ctx.lineTo(x0 + s * e, cy - h / 2 + h * 0.28); ctx.lineTo(x0 + s * (e - n), cy + h * 0.28 + h * 0.05); ctx.lineTo(x0 + s * e, cy + h / 2 + h * 0.28); ctx.lineTo(x0, cy + h / 2 + h * 0.28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.moveTo(x0, cy + h / 2); ctx.lineTo(x0, cy + h / 2 + h * 0.28); ctx.lineTo(x0 - s * e * 0.32, cy + h / 2); ctx.closePath(); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, th.rib[0]); g.addColorStop(0.55, th.rib[0]); g.addColorStop(1, th.rib[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - h / 2); ctx.quadraticCurveTo(cx, cy - h / 2 - h * 0.22, cx + w / 2, cy - h / 2); ctx.lineTo(cx + w / 2, cy + h / 2); ctx.quadraticCurveTo(cx, cy + h / 2 - h * 0.22, cx - w / 2, cy + h / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cx - w / 2 + 10, cy - h / 2 + 8); ctx.quadraticCurveTo(cx, cy - h / 2 - h * 0.22 + 8, cx + w / 2 - 10, cy - h / 2 + 8); ctx.moveTo(cx - w / 2 + 10, cy + h / 2 - 8); ctx.quadraticCurveTo(cx, cy + h / 2 - h * 0.22 - 8, cx + w / 2 - 10, cy + h / 2 - 8); ctx.stroke(); ctx.setLineDash([]);
  }
  function fitFont(ctx, t, maxW, px, fam, wt = 700) { ctx.font = `${wt} ${px}px ${fam}`; const w = ctx.measureText(t).width; if (w > maxW) px = px * maxW / w; return Math.max(10, px); }
  function cameo(ctx, x, y, rx, ry, name, th, big) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry); g.addColorStop(0, th.ring[1]); g.addColorStop(0.5, th.ring[2]); g.addColorStop(1, th.ring[0]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx + 6, ry + 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = th.fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = th.ring[2]; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, rx - 5, ry - 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = th.ring[2]; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x, y + s * (ry + 3), 3.2, 0, Math.PI * 2); ctx.fill(); }
    const fam = isAr(name) ? '"Amiri",serif' : '"Playfair Display",serif', px = fitFont(ctx, name, rx * 1.62, ry * (big ? 0.9 : 0.82), fam);
    ctx.fillStyle = th.ink; ctx.font = `700 ${px}px ${fam}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(name) ? "rtl" : "ltr"; ctx.fillText(name, x, y + px * 0.06);
  }
  function drawTree(cv, scale) {
    const W = 1080, H = st.size === "story" ? 1920 : 1350; cv.width = W * scale; cv.height = H * scale;
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0); const th = THEMES[st.theme];
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // خلفية بملمس ورق
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H / 2, H * 0.78); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = th.grain; for (let i = 0; i < 2600; i++) { ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2); }
    ctx.strokeStyle = th.ring[2]; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.5; ctx.strokeRect(28, 28, W - 56, H - 56); ctx.globalAlpha = 0.3; ctx.lineWidth = 1; ctx.strokeRect(40, 40, W - 80, H - 80); ctx.globalAlpha = 1;
    // العنوان على شريط
    let top = 70;
    if (st.title.trim()) {
      const t = st.title.trim(), fam = isAr(t) ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",serif', px = fitFont(ctx, t, W - 360, 58, fam), rh = px * 1.55;
      ctx.font = `700 ${px}px ${fam}`; const rw = Math.min(W - 230, ctx.measureText(t).width + 140), ry = top + rh / 2 + 6;
      ribbon(ctx, W / 2, ry, rw, rh, th); ctx.fillStyle = th.ribInk; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(t) ? "rtl" : "ltr"; ctx.fillText(t, W / 2, ry + px * 0.02); top = ry + rh / 2 + 22;
    }
    if (st.sub.trim()) { ctx.fillStyle = th.soft; ctx.font = `400 25px "Readex Pro",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.direction = isAr(st.sub) ? "rtl" : "ltr"; ctx.fillText(st.sub.trim(), W / 2, top); top += 40; }
    // الهندسة
    const { me: R, acc } = layoutTree(st.tree), leaves = Math.max(1, acc.x), gens = acc.maxD;
    const ground = H - 112, story = H > 1400;
    const rx = W / 2 - 96, ry = Math.min(rx * 1.02, (ground - top - 60) * (story ? 0.52 : 0.7)), C = { x: W / 2, y: top + 40 + ry * 0.98 }, Rc = Math.min(rx, ry);
    const fork = { x: W / 2, y: C.y + ry * 0.2 };
    const rtl = isAr(st.title) || isAr(R.n.n || "") || isAr(K.sample.title);
    const A0 = -194 * Math.PI / 180, SPAN = 208 * Math.PI / 180;
    const ang = (n) => { const a = A0 + SPAN * (n.x + 0.5) / leaves; return rtl ? -Math.PI - a : a; };
    const fr = (d) => gens <= 1 ? 0.66 : 0.36 + 0.6 * (d - 1) / (gens - 1);
    const size = (n) => 1 + n.kids.reduce((a, k) => a + size(k), 0), total = size(R);
    const all = []; const walk = (n) => { all.push(n); n.kids.forEach(walk); }; walk(R);
    const byD = {}; all.forEach((n) => (byD[n.d] = (byD[n.d] || 0) + 1));
    const nodeR = (n) => { const arc = fr(n.d) * (rx + ry) / 2 * SPAN / Math.max(1, byD[n.d]); return Math.max(19, Math.min(44, arc * 0.34, Rc * 0.1)); };
    const P = new Map(); for (const n of all) P.set(n, n.d === 0 ? { ...fork } : { x: C.x + fr(n.d) * rx * Math.cos(ang(n)), y: C.y + fr(n.d) * ry * Math.sin(ang(n)) });
    // إبعاد الأسماء المتداخلة
    const box = (n) => { const r = nodeR(n); return [r * 1.45 + 8, r * 0.78 + 7]; }, items = all.filter((n) => n.d > 0);
    for (let it = 0; it < 90; it++) { let moved = false;
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const a = P.get(items[i]), b = P.get(items[j]), [wa, ha] = box(items[i]), [wb, hb] = box(items[j]);
        const ox = wa + wb - Math.abs(a.x - b.x), oy = ha + hb - Math.abs(a.y - b.y);
        if (ox > 0 && oy > 0) { moved = true; if (ox < oy * 1.6) { const s = (a.x < b.x ? -1 : 1) * ox / 2; a.x += s; b.x -= s; } else { const s = (a.y < b.y ? -1 : 1) * oy / 2; a.y += s; b.y -= s; } }
      }
      for (const n of items) { const p = P.get(n), [w, h] = box(n); p.x = Math.max(56 + w, Math.min(W - 56 - w, p.x)); p.y = Math.max(top + h + 6, Math.min(fork.y - 40, p.y)); }
      if (!moved) break; }
    const pos = (n) => P.get(n);
    // التاج: عناقيد ورق
    const blobs = [];
    for (const n of all) { if (n.d === 0) continue; const p = pos(n), r = nodeR(n); for (let i = 0; i < 9; i++) { const a = rnd() * Math.PI * 2, d = r * (0.5 + rnd() * 1.5); blobs.push([p.x + Math.cos(a) * d * 1.4, p.y + Math.sin(a) * d - r * 0.2, r * (0.8 + rnd() * 0.8)]); } }
    for (let i = 0; i < 260; i++) { const a = A0 + rnd() * SPAN, d = 0.12 + Math.sqrt(rnd()) * (fr(Math.max(1, gens)) + 0.1 - 0.12); blobs.push([C.x + Math.cos(a) * d * rx, C.y + Math.sin(a) * d * ry, Rc * (0.05 + rnd() * 0.065)]); }
    const clamp = (b) => { const r = Math.min(b[2], 70); return [Math.max(50 + r, Math.min(W - 50 - r, b[0])), Math.max(top + r + 4, Math.min(fork.y + 10, b[1])), r]; }; const B = blobs.map(clamp);
    const pass = (col, k, dx, dy, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.beginPath(); for (const [x, y, r] of B) { ctx.moveTo(x + dx * r + r * k, y + dy * r); ctx.arc(x + dx * r, y + dy * r, r * k, 0, Math.PI * 2); } ctx.fill(); ctx.globalAlpha = 1; };
    ctx.save(); ctx.filter = "blur(8px)"; pass("rgba(0,0,0,.28)", 1.05, 0.08, 0.16); ctx.restore();
    pass(th.can[0], 1, 0, 0); pass(th.can[1], 0.82, -0.1, -0.12); pass(th.can[2], 0.55, -0.2, -0.26); pass(th.can[3], 0.2, -0.32, -0.4, 0.45);
    const leaf = (x, y, s, a, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.55, s, 0); ctx.quadraticCurveTo(0, s * 0.55, -s, 0); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.lineTo(s * 0.9, 0); ctx.stroke(); ctx.restore(); };
    for (let i = 0; i < 900; i++) { const b = B[Math.floor(rnd() * B.length)], a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * b[2]; ctx.globalAlpha = 0.5 + rnd() * 0.4; leaf(b[0] + Math.cos(a) * d - b[2] * 0.15, b[1] + Math.sin(a) * d - b[2] * 0.2, 5 + rnd() * 6, rnd() * Math.PI, th.can[Math.floor(rnd() * 4)]); } ctx.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { const b = B[Math.floor(rnd() * B.length)], a = rnd() * Math.PI * 2; leaf(b[0] + Math.cos(a) * b[2] * 0.95, b[1] + Math.sin(a) * b[2] * 0.95, 7 + rnd() * 9, rnd() * Math.PI, th.can[1 + Math.floor(rnd() * 3)]); }
    // الأغصان (مدببة)
    const limb = (p, q, w0, w1, bend) => {
      const dx = q.x - p.x, dy = q.y - p.y, c1 = { x: p.x + dx * 0.15, y: p.y + dy * 0.15 - Math.abs(dy) * 0.35 - bend }, c2 = { x: q.x - dx * 0.35, y: q.y - dy * 0.2 + Math.abs(dy) * 0.1 };
      const bz = (t) => { const u = 1 - t; return { x: u * u * u * p.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * q.x, y: u * u * u * p.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * q.y }; };
      const L = [], Rr = []; const N = 26;
      for (let i = 0; i <= N; i++) { const t = i / N, a = bz(Math.max(0, t - 0.01)), b = bz(Math.min(1, t + 0.01)), m = bz(t); let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2; L.push([m.x + nx * w, m.y + ny * w]); Rr.push([m.x - nx * w, m.y - ny * w]); }
      const gr = ctx.createLinearGradient(p.x - w0, 0, p.x + w0, 0); gr.addColorStop(0, th.bark[0]); gr.addColorStop(0.5, th.bark[1]); gr.addColorStop(1, th.bark[0]);
      ctx.fillStyle = gr; ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = th.bark[2]; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1, w0 * 0.08); ctx.beginPath(); L.forEach(([x, y], i) => { const r = Rr[i], mx = x * 0.7 + r[0] * 0.3, my = y * 0.7 + r[1] * 0.3; i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); }); ctx.stroke(); ctx.globalAlpha = 1;
    };
    const wOf = (n) => Math.max(5, 64 * Math.sqrt(size(n) / total));
    // الجذع والجذور
    const tw = Math.max(70, wOf(R) * 1.25);
    for (const [s, len, dy] of [[-1, 150, 18], [1, 160, 14], [-1, 80, 30], [1, 90, 26]]) limb({ x: fork.x + s * tw * 0.2, y: ground - 30 }, { x: fork.x + s * (tw * 0.4 + len), y: ground + dy }, tw * 0.42, 4, -40);
    ctx.save(); const tg = ctx.createLinearGradient(fork.x - tw, 0, fork.x + tw, 0); tg.addColorStop(0, th.bark[0]); tg.addColorStop(0.45, th.bark[1]); tg.addColorStop(0.7, th.bark[2]); tg.addColorStop(1, th.bark[0]);
    ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(fork.x - tw * 0.95, ground + 6); ctx.bezierCurveTo(fork.x - tw * 0.45, ground - 60, fork.x - tw * 0.42, fork.y + 80, fork.x - tw * 0.5, fork.y); ctx.lineTo(fork.x + tw * 0.5, fork.y); ctx.bezierCurveTo(fork.x + tw * 0.42, fork.y + 80, fork.x + tw * 0.45, ground - 60, fork.x + tw * 0.95, ground + 6); ctx.closePath(); ctx.fill();
    ctx.clip(); ctx.strokeStyle = th.bark[0]; ctx.globalAlpha = 0.45; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = fork.x - tw * 0.55 + rnd() * tw * 1.1; ctx.beginPath(); ctx.moveTo(x, ground); for (let y = ground; y > fork.y - 10; y -= 24) ctx.lineTo(x + (rnd() - 0.5) * 8, y); ctx.stroke(); } ctx.restore();
    // أرض
    ctx.fillStyle = th.ground; ctx.beginPath(); ctx.ellipse(W / 2, ground + 10, 330, 26, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 70; i++) { const x = W / 2 - 300 + rnd() * 600, h = 8 + rnd() * 16; ctx.strokeStyle = th.can[1 + Math.floor(rnd() * 2)]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, ground + 14); ctx.quadraticCurveTo(x + (rnd() - 0.5) * 8, ground + 14 - h * 0.6, x + (rnd() - 0.5) * 10, ground + 14 - h); ctx.stroke(); }
    // أغصان الأجيال
    const branches = (n) => { const p = pos(n); for (const k of n.kids) { limb(p, pos(k), wOf(n) * (n.d === 0 ? 0.62 : 0.85), wOf(k) * 0.7, n.d === 0 ? 20 : 8); branches(k); } }; branches(R);
    for (const n of all) { if (n.d === 0) continue; const p = pos(n), r = nodeR(n); for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2; leaf(p.x + Math.cos(a) * r * 1.5, p.y + Math.sin(a) * r * 1.05, 8 + rnd() * 6, a, th.can[2 + Math.floor(rnd() * 2)]); } }
    // الأسماء
    for (const n of all.filter((x) => x.d > 0).sort((a, b) => b.d - a.d)) { const p = pos(n), r = nodeR(n); cameo(ctx, p.x, p.y, r * 1.45, r * 0.78, (n.n.n || "").trim() || "…", th, false); }
    const rn = (R.n.n || "").trim() || "…", rfam = isAr(rn) ? '"Amiri",serif' : '"Playfair Display",serif', rpx = fitFont(ctx, rn, 330, 44, rfam); ctx.font = `700 ${rpx}px ${rfam}`;
    const rw = Math.max(200, ctx.measureText(rn).width + 110), ryy = fork.y + (ground - fork.y) * 0.4;
    ribbon(ctx, W / 2, ryy, rw, rpx * 1.6, th); ctx.fillStyle = th.ribInk; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = isAr(rn) ? "rtl" : "ltr"; ctx.fillText(rn, W / 2, ryy + rpx * 0.03);
    ctx.font = `500 17px "Readex Pro",sans-serif`; ctx.fillStyle = th.soft; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 50);
  }
  function draw(cv, scale) {
    if (st.layout === "tree") return drawTree(cv, scale);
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
  root.addEventListener("click", (e) => { const c = e.target.closest("[data-ft-opt]"); if (!c) return; const [k, v] = c.dataset.ftOpt.split(":"); st[k] = v; root.querySelectorAll(`[data-ft-opt^="${k}:"]`).forEach((x) => x.setAttribute("aria-pressed", x === c)); redraw(); });
  root.querySelector("[data-ft-clear]").addEventListener("click", () => { st.tree = { n: "", c: [] }; st.title = ""; ti.value = ""; renderEd(); redraw(); ed.querySelector("input").focus(); });

  const blob = () => new Promise((r) => cv.toBlob(r, "image/png")), fname = () => `family-tree.png`;
  root.querySelector("[data-ft-save]").addEventListener("click", async () => { const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const lk = root.querySelector("[data-ft-link]");
  lk.addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#${await encode({ t: st.title, s: st.sub, r: st.tree, y: st.theme, l: st.layout })}`;
    try { if (navigator.share) { await navigator.share({ title: st.title || document.title, text: L.shareText, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); lk.textContent = L.copied; } catch { prompt("", url); }
  });

  (async () => {
    if (location.hash.length > 2) { const d = await decode(location.hash.slice(1)); if (d && d.r) { st.title = d.t || ""; st.sub = d.s || ""; st.tree = d.r; if (THEMES[d.y]) st.theme = d.y; if (d.l) st.layout = d.l; root.querySelector(".ft-shared").hidden = false; root.querySelectorAll("[data-ft-opt]").forEach((x) => { const [k, v] = x.dataset.ftOpt.split(":"); x.setAttribute("aria-pressed", st[k] === v); }); } }
    ti.value = st.title; su.value = st.sub; renderEd(); redraw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw); setTimeout(redraw, 1500);
  })();
})();
