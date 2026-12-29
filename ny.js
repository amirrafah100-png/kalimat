// سنتك الجديدة باسمك: بطاقة متحركة على canvas + حفظ صورة أو فيديو + رابط لصاحبك
(() => {
  const G = window.__NY, root = document.querySelector("[data-ny]"); if (!G || !root) return;
  const L = G.l, D = G.d, cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), W = 1080, H = 1920;
  const inp = root.querySelector("input"), st = root.querySelector(".lan-st"), fr = root.querySelector(".ny-friend");
  const AR = G.lang === "ar", DIR = AR ? "rtl" : "ltr";
  const NAMEF = AR ? '"Aref Ruqaa","Amiri",serif' : '"Readex Pro",sans-serif', UI = '"Readex Pro","Noto Naskh Arabic",sans-serif', NUM = '"Cinzel","Readex Pro",serif';
  const CATS = ["rizq", "love", "work", "travel", "health", "surprise"];
  const PX = 70, PW = 940, PY = 790, ROW = 134, PH = ROW * 6 + 36;
  let style = "city", want = "city", img = null, base = null, card = null, t0 = performance.now();
  const cache = {};

  // نتيجة ثابتة لكل اسم
  const norm = (s) => s.trim().toLocaleLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "").replace(/[أإآ]/g, "ا").replace(/\s+/g, " ");
  function make(name) {
    let h = 2166136261; for (const c of `${norm(name)}|${G.y}|${G.lang}`) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const r = () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pick = (a) => a[Math.floor(r() * a.length)];
    return { name: name.trim().slice(0, 24), lines: CATS.map((k) => pick(D.cats[k])), title: pick(D.titles), word: pick(D.words), luck: 72 + Math.floor(r() * 28) };
  }

  // الخلفية: صورة واقعية من الخادم، أو سماء مرسومة لو ما وصلت
  async function loadBg(s) {
    want = s; if (cache[s]) { img = cache[s]; base = null; return; }
    if (!G.ep) return;
    st.hidden = false; st.textContent = L.loading;
    try {
      const res = await fetch(G.ep.replace(/\/$/, "") + "/nybg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s }) });
      const d = await res.json(); if (!d.image) throw 0;
      const im = new Image(); im.src = `data:image/${d.image.startsWith("iVBOR") ? "png" : "jpeg"};base64,${d.image}`; await im.decode();
      cache[s] = im; if (want === s) { img = im; base = null; } st.hidden = true;
    } catch { if (want === s) { img = null; base = null; } st.hidden = true; }
  }
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  function buildBase() {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    if (img) {
      x.fillStyle = "#04050D"; x.fillRect(0, 0, W, H);
      const bs = (H / img.height) * 1.08; x.save(); x.filter = "blur(36px) brightness(0.5) saturate(1.25)"; x.drawImage(img, (W - img.width * bs) / 2, -60, img.width * bs, img.height * bs); x.restore();
      const S = 1300, m = document.createElement("canvas"); m.width = S; m.height = S; const mx = m.getContext("2d");
      mx.drawImage(img, 0, 0, S, S); mx.globalCompositeOperation = "destination-in";
      const v = mx.createLinearGradient(0, 0, 0, S); v.addColorStop(0, "#000"); v.addColorStop(0.7, "#000"); v.addColorStop(1, "rgba(0,0,0,0)"); mx.fillStyle = v; mx.fillRect(0, 0, S, S);
      const hz = mx.createLinearGradient(0, 0, S, 0); hz.addColorStop(0, "rgba(0,0,0,0)"); hz.addColorStop(0.12, "#000"); hz.addColorStop(0.88, "#000"); hz.addColorStop(1, "rgba(0,0,0,0)"); mx.fillStyle = hz; mx.fillRect(0, 0, S, S);
      x.drawImage(m, (W - S) / 2, -40);
    } else {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050816"); g.addColorStop(0.45, "#141B4A"); g.addColorStop(1, "#1C0F33"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 220; i++) { x.globalAlpha = 0.25 + r() * 0.7; x.fillStyle = "#FFF4DA"; x.beginPath(); x.arc(r() * W, r() * H * 0.6, r() * 2.2 + 0.4, 0, 6.283); x.fill(); }
      x.globalAlpha = 1;
    }
    // تعتيم خفيف أعلى الصورة لوضوح الرقم والاسم
    const ov = x.createLinearGradient(0, 0, 0, H); ov.addColorStop(0, "rgba(4,5,13,.35)"); ov.addColorStop(0.2, "rgba(4,5,13,.1)"); ov.addColorStop(0.36, "rgba(4,5,13,.45)"); ov.addColorStop(0.5, "rgba(4,5,13,.86)"); ov.addColorStop(1, "rgba(4,5,13,.97)"); x.fillStyle = ov; x.fillRect(0, 0, W, H);
    // لوح زجاجي مغبّش للتوقعات
    x.save(); x.beginPath(); x.roundRect ? x.roundRect(PX, PY, PW, PH, 44) : x.rect(PX, PY, PW, PH); x.clip();
    const cp = document.createElement("canvas"); cp.width = W; cp.height = H; cp.getContext("2d").drawImage(c, 0, 0); x.filter = "blur(26px)"; x.drawImage(cp, 0, 0); x.filter = "none";
    x.fillStyle = "rgba(12,14,34,.62)"; x.fillRect(PX, PY, PW, PH);
    const sh = x.createLinearGradient(0, PY, 0, PY + 260); sh.addColorStop(0, "rgba(255,236,190,.09)"); sh.addColorStop(1, "rgba(255,236,190,0)"); x.fillStyle = sh; x.fillRect(PX, PY, PW, 260);
    x.restore();
    x.lineWidth = 2; x.strokeStyle = "rgba(243,210,122,.42)"; x.beginPath(); x.roundRect ? x.roundRect(PX, PY, PW, PH, 44) : x.rect(PX, PY, PW, PH); x.stroke();
    x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { const y = PY + 18 + i * ROW; x.beginPath(); x.moveTo(PX + 40, y); x.lineTo(PX + PW - 40, y); x.stroke(); }
    return c;
  }

  // ألعاب نارية حية
  const COLS = ["#FFD67A", "#FFF3D6", "#FF9FB2", "#8FE3FF", "#FFB347", "#C9A7FF"];
  let parts = [], nextB = 0;
  function burst(now) {
    const x = 160 + Math.random() * 760, y = 150 + Math.random() * 330, c = COLS[Math.floor(Math.random() * COLS.length)], n = 70 + Math.floor(Math.random() * 40), sp = 4 + Math.random() * 3;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.1, v = sp * (0.6 + Math.random() * 0.5); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, b: now, life: 1300 + Math.random() * 700 }); }
  }
  function fireworks(now) {
    if (now > nextB) { burst(now); nextB = now + 420 + Math.random() * 600; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PY - 10); ctx.clip(); ctx.globalCompositeOperation = "lighter";
    parts = parts.filter((p) => now - p.b < p.life);
    for (const p of parts) {
      const k = (now - p.b) / 16.7; const x = p.x + p.vx * k * (1 - k / 260), y = p.y + p.vy * k * (1 - k / 260) + 0.018 * k * k;
      const k2 = Math.max(0, k - 5), x2 = p.x + p.vx * k2 * (1 - k2 / 260), y2 = p.y + p.vy * k2 * (1 - k2 / 260) + 0.018 * k2 * k2;
      const a = 1 - (now - p.b) / p.life; ctx.globalAlpha = a * a; ctx.strokeStyle = p.c; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.restore();
  }

  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  function fit(txt, w, size, font, wt = 700) { let s = size; ctx.font = `${wt} ${s}px ${font}`; while (ctx.measureText(txt).width > w && s > 40) { s -= 6; ctx.font = `${wt} ${s}px ${font}`; } return s; }
  function wrap(txt, w) { const out = []; let cur = ""; for (const wd of txt.split(" ")) { const t = cur ? `${cur} ${wd}` : wd; if (ctx.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; } if (cur) out.push(cur); return out.slice(0, 2); }

  function draw(now) {
    if (!base) base = buildBase();
    const t = (now - t0) / 1000;
    ctx.drawImage(base, 0, 0); fireworks(now);
    ctx.textAlign = "center"; ctx.direction = DIR; ctx.textBaseline = "alphabetic";
    // الرقم الكبير
    const e0 = ease(t / 0.9); ctx.save(); ctx.globalAlpha = e0; ctx.translate(540, 400); ctx.scale(0.86 + 0.14 * e0, 0.86 + 0.14 * e0);
    ctx.font = `700 236px ${NUM}`; ctx.direction = "ltr";
    const gg = ctx.createLinearGradient(0, -200, 0, 20); gg.addColorStop(0, "#FFF6D8"); gg.addColorStop(0.45, "#F3CF6E"); gg.addColorStop(1, "#B57A1C");
    ctx.shadowColor = "rgba(255,200,100,.55)"; ctx.shadowBlur = 50; ctx.fillStyle = gg; ctx.fillText(String(G.y), 0, 0);
    ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,246,216,.5)"; ctx.strokeText(String(G.y), 0, 0); ctx.restore(); ctx.direction = DIR;
    // الاسم واللقب
    const nm = card ? card.name : inp.value.trim() || L.namePh;
    ctx.save(); ctx.globalAlpha = card ? ease((t - 0.3) / 0.7) : 0.55; const ns = fit(nm, 920, AR ? 132 : 112, NAMEF);
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 24; ctx.fillStyle = "#FFFFFF"; ctx.fillText(nm, 540, 575 + (132 - ns) * 0.25); ctx.restore();
    if (card) {
      const a = ease((t - 0.7) / 0.6); ctx.save(); ctx.globalAlpha = a; ctx.font = `600 44px ${UI}`;
      const tt = `✦ ${card.title} ✦`, tw = ctx.measureText(tt).width + 70; rr(540 - tw / 2, 628, tw, 78, 39); ctx.fillStyle = "rgba(243,207,110,.14)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(243,207,110,.7)"; ctx.stroke();
      ctx.fillStyle = "#F7D98A"; ctx.fillText(tt, 540, 682); ctx.restore();
    }
    // التوقعات
    CATS.forEach((k, i) => {
      const y = PY + 18 + i * ROW, a = card ? ease((t - 1.1 - i * 0.38) / 0.5) : 1, dy = (1 - a) * 22;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
      const [ic, lb] = L.cats[k], cx = AR ? PX + PW - 82 : PX + 82, tx = AR ? PX + PW - 150 : PX + 150;
      ctx.beginPath(); ctx.arc(cx, y + ROW / 2, 44, 0, 6.283); ctx.fillStyle = "rgba(243,207,110,.12)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(243,207,110,.45)"; ctx.stroke();
      ctx.textAlign = "center"; ctx.font = `44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillStyle = "#fff"; ctx.fillText(ic, cx, y + ROW / 2 + 16);
      ctx.textAlign = AR ? "right" : "left"; ctx.font = `600 30px ${UI}`; ctx.fillStyle = "#E8C46A"; ctx.fillText(lb, tx, y + 44);
      ctx.font = `500 ${AR ? 40 : 36}px ${UI}`; ctx.fillStyle = card ? "#FFFFFF" : "rgba(255,255,255,.35)";
      const ls = card ? wrap(card.lines[i], PW - 200) : ["✦  ✦  ✦"];
      const y1 = ls.length > 1 ? y + 88 : y + 98; ls.forEach((s, j) => ctx.fillText(s, tx, y1 + j * 46));
      ctx.restore();
    });
    // الحظ وكلمة السنة
    if (card) {
      const a = ease((t - 3.5) / 0.6), by = 1668, bw = 455; ctx.save(); ctx.globalAlpha = a;
      [[AR ? 555 : 70, L.luck, `${Math.round(card.luck * ease((t - 3.6) / 1.2))}%`], [AR ? 70 : 555, L.word, card.word]].forEach(([x, lb, v], i) => {
        rr(x, by, bw, 136, 32); ctx.fillStyle = "rgba(12,14,34,.7)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(243,210,122,.42)"; ctx.stroke();
        ctx.textAlign = "center"; ctx.font = `600 28px ${UI}`; ctx.fillStyle = "#E8C46A"; ctx.fillText(lb, x + bw / 2, by + 44);
        ctx.font = `700 ${i ? (AR ? 50 : 44) : 56}px ${i ? UI : NUM}`; ctx.fillStyle = "#FFFFFF"; if (!i) ctx.direction = "ltr"; ctx.fillText(v, x + bw / 2, by + 106); ctx.direction = DIR;
      });
      ctx.restore();
    }
    ctx.textAlign = "center"; ctx.globalAlpha = 0.55; ctx.fillStyle = "#E9DDB8"; ctx.font = `500 32px "Readex Pro",sans-serif`; ctx.direction = "ltr"; ctx.fillText(G.domain, 540, 1870); ctx.globalAlpha = 1; ctx.direction = DIR;
  }

  // التحكم
  const valid = () => { const v = inp.value.trim(); return v.replace(/[^\p{L}]/gu, "").length >= 2 ? v : ""; };
  function show(name, scroll) {
    card = make(name); t0 = performance.now();
    try { const u = new URL(location.href); u.searchParams.set("n", card.name); history.replaceState(null, "", u); } catch {}
    if (scroll) cv.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function go() { const v = valid(); if (!v) { st.hidden = false; st.textContent = L.needName; inp.focus(); return false; } st.hidden = true; fr.hidden = true; if (!card || norm(card.name) !== norm(v)) show(v, true); return true; }
  root.querySelector("[data-go]").onclick = () => { const v = valid(); if (v && card && norm(card.name) === norm(v)) { t0 = performance.now(); cv.scrollIntoView({ behavior: "smooth", block: "start" }); } else go(); };
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); go(); } });
  root.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { style = b.dataset.g; loadBg(style); root.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));

  const link = () => { const u = new URL(location.href); u.search = ""; u.hash = ""; if (card) u.searchParams.set("n", card.name); return u.toString(); };
  const fname = () => `${G.file}-${G.y}-${(card ? card.name : "card").replace(/[^\p{L}\p{N}]+/gu, "-")}`;
  const dl = (blob, ext) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${fname()}.${ext}`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  root.querySelector("[data-img]").onclick = () => { if (!go()) return; t0 = performance.now() - 6000; draw(performance.now()); cv.toBlob((b) => b && dl(b, "png"), "image/png"); };
  root.querySelector("[data-vid]").onclick = () => {
    if (!go()) return;
    const type = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (!type || !cv.captureStream) { st.hidden = false; st.textContent = L.noVid; return; }
    const btn = root.querySelector("[data-vid]"); btn.disabled = true; st.hidden = false; st.textContent = L.rec; t0 = performance.now();
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 7e6 }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { btn.disabled = false; st.textContent = L.saved; dl(new Blob(chunks, { type }), type.includes("mp4") ? "mp4" : "webm"); };
    rec.start(); setTimeout(() => rec.stop(), 8000);
  };
  root.querySelector("[data-share]").onclick = async () => {
    if (!go()) return; const txt = `${L.waMsg}\n${link()}`;
    try { t0 = performance.now() - 6000; draw(performance.now()); const b = await new Promise((res) => cv.toBlob(res, "image/png")); const f = new File([b], `${fname()}.png`, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: txt }); } catch (e) { if (e && e.name === "AbortError") return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  };

  // فتح رابط صاحب: ?n=الاسم
  const qn = new URLSearchParams(location.search).get("n");
  if (qn && qn.replace(/[^\p{L}]/gu, "").length >= 2) { inp.value = qn.slice(0, 24); show(qn, false); fr.hidden = false; fr.textContent = L.friend.replace("{n}", card.name); inp.addEventListener("focus", () => { if (card && fr.hidden === false) { inp.value = ""; fr.textContent = L.other; } }, { once: true }); }

  loadBg(style);
  const loop = (n) => { draw(n); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load(`700 80px ${NAMEF}`), document.fonts.load(`700 80px "Cinzel"`), document.fonts.load('500 30px "Readex Pro"')]).catch(() => {}) : Promise.resolve()).then(() => { base = null; requestAnimationFrame(loop); });
})();
