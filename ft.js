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
    parch: { bg: ["#FBF4E2", "#EFE1BE"], ink: "#3A2614", br: ["#6B4423", "#8A5A2B"], leaf: ["#6E8B3D", "#9DB45A", "#C9A24A"], node: "#FFFBF0", line: "#8A5A2B", title: "#5A3A1A", soft: "rgba(58,38,20,.6)" },
    navy: { bg: ["#16244A", "#070E20"], ink: "#F6E7B8", br: ["#B8862A", "#E9C46A"], leaf: ["#D9B25A", "#F3D78A", "#9C6B12"], node: "#0E1A38", line: "#D9B25A", title: "#F3D78A", soft: "rgba(246,231,184,.6)" },
    emerald: { bg: ["#0F4A3A", "#04201A"], ink: "#FDF0C2", br: ["#C99A3A", "#E2B556"], leaf: ["#7FC48F", "#B5E0A8", "#E2B556"], node: "#073326", line: "#E2B556", title: "#F6E7B8", soft: "rgba(253,240,194,.6)" },
    rose: { bg: ["#FFF3F1", "#F6DCD7"], ink: "#4A1F2A", br: ["#7A3B45", "#A0525E"], leaf: ["#E58FA0", "#F4B8C3", "#C9A24A"], node: "#FFFFFF", line: "#A0525E", title: "#6B2A38", soft: "rgba(74,31,42,.6)" },
  };

  // ---------- تخطيط ----------
  function layoutTree(n, depth = 0, acc = { x: 0, nodes: [], maxD: 0 }) {
    const me = { n, d: depth, kids: [] }; acc.maxD = Math.max(acc.maxD, depth);
    if (!n.c || !n.c.length) { me.x = acc.x++; }
    else { for (const c of n.c) me.kids.push(layoutTree(c, depth + 1, acc).me); me.x = (me.kids[0].x + me.kids[me.kids.length - 1].x) / 2; }
    acc.nodes.push(me); return { me, acc };
  }

  function draw(cv, scale) {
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
