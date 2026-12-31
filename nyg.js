// بطاقة تهنئة رأس السنة بالاسم
(() => {
  const G = window.__NYG; if (!G) return;
  const root = document.querySelector("[data-nyg]"); if (!root) return;
  const L = G.l, RS = G.r, AR = G.lang === "ar", Y = String(G.y);
  const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const inTo = $("[data-to]"), inFrom = $("[data-from]"), ta = $("[data-msg]"), st = $(".lan-st");
  const FT = AR ? "'Aref Ruqaa', 'Amiri', serif" : "'Playfair Display', Georgia, serif";
  const FB = AR ? "'Amiri', 'Noto Naskh Arabic', serif" : "'Playfair Display', Georgia, serif";
  const FN = "'Cinzel', 'Playfair Display', serif";
  const S = { r: G.r0 || RS[0].k, i: 0, s: "gold", z: "story", custom: false };
  const rec = () => RS.find((x) => x.k === S.r) || RS[0];
  const STY = { gold: { ai: "gold", a: "#F6D77F", b: "#B8862E", bg: ["#1A1206", "#3B2A0C", "#0D0904"] }, city: { ai: "city", a: "#FFE29A", b: "#E0A84A", bg: ["#050816", "#1A1F55", "#0B0620"] }, snow: { ai: "snow", a: "#E9F4FF", b: "#9FC4E8", bg: ["#0A1A2E", "#1D3B5C", "#06101C"] }, sky: { ai: "sky", a: "#F3D27A", b: "#C8A04A", bg: ["#04050D", "#161B45", "#120A28"] }, rose: { a: "#FFD9E2", b: "#E8A3B5", bg: ["#2A0714", "#6B1631", "#1A0410"] }, royal: { a: "#F2D58A", b: "#C49A3C", bg: ["#03201B", "#0B4A3C", "#021410"] } };
  const cache = {}; let img = null, want = "";

  // الخط لازم يتحمّل قبل الرسم
  const fontsReady = (async () => { try { await Promise.all([`700 80px ${FT}`, `400 50px ${FB}`, `700 200px ${FN}`, `italic 400 50px ${FB}`].map((f) => document.fonts.load(f, AR ? "كل عام 2027" : "Happy 2027 ğüşİ"))); } catch {} })();

  async function loadBg(s) {
    want = s; const ai = STY[s].ai; img = null;
    if (!ai) return draw();
    if (cache[ai]) { img = cache[ai]; return draw(); }
    draw(); if (!G.ep) return;
    st.hidden = false; st.textContent = L.loading;
    try {
      const res = await fetch(G.ep.replace(/\/$/, "") + "/nybg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s: ai }) });
      const d = await res.json(); if (!d.image) throw 0;
      const im = new Image(); im.src = `data:image/${d.image.startsWith("iVBOR") ? "png" : "jpeg"};base64,${d.image}`; await im.decode();
      cache[ai] = im; if (want === s) { img = im; draw(); }
    } catch {}
    st.hidden = true;
  }

  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function paintBg(W, H) {
    const T = STY[S.s];
    if (img) {
      const sc = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * sc) / 2, (H - img.height * sc) / 2, img.width * sc, img.height * sc);
    } else {
      const g = ctx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, T.bg[0]); g.addColorStop(0.5, T.bg[1]); g.addColorStop(1, T.bg[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      seed = 11;
      if (S.s === "snow") { ctx.fillStyle = "#fff"; for (let i = 0; i < 260; i++) { ctx.globalAlpha = 0.25 + rnd() * 0.6; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, 1 + rnd() * 5, 0, 6.283); ctx.fill(); } }
      else {
        for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 110; const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, T.a + "55"); rg.addColorStop(1, T.a + "00"); ctx.globalAlpha = 0.5 + rnd() * 0.5; ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
        ctx.fillStyle = "#FFF4DA"; for (let i = 0; i < 180; i++) { ctx.globalAlpha = 0.2 + rnd() * 0.7; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, rnd() * 2.4 + 0.4, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      // شرائط لمعة ذهبية
      if (S.s === "gold" || S.s === "royal") { for (let i = 0; i < 70; i++) { ctx.save(); ctx.translate(rnd() * W, rnd() * H); ctx.rotate(rnd() * 3); ctx.globalAlpha = 0.35 + rnd() * 0.5; ctx.fillStyle = rnd() > 0.5 ? T.a : T.b; ctx.fillRect(-7, -3, 14, 6); ctx.restore(); } ctx.globalAlpha = 1; }
    }
    // تعتيم لوضوح الكتابة
    const ov = ctx.createLinearGradient(0, 0, 0, H); ov.addColorStop(0, "rgba(0,0,0,.25)"); ov.addColorStop(0.35, "rgba(0,0,0,.35)"); ov.addColorStop(0.7, "rgba(0,0,0,.6)"); ov.addColorStop(1, "rgba(0,0,0,.75)"); ctx.fillStyle = ov; ctx.fillRect(0, 0, W, H);
  }

  function frame(W, H) {
    const T = STY[S.s], m = 46;
    ctx.strokeStyle = T.a; ctx.globalAlpha = 0.85; ctx.lineWidth = 3; ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; ctx.strokeRect(m + 16, m + 16, W - (m + 16) * 2, H - (m + 16) * 2); ctx.globalAlpha = 1;
    ctx.fillStyle = T.a;
    for (const [x, y] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-11, -11, 22, 22); ctx.restore(); }
  }

  function wrap(txt, w, max) {
    const out = []; let cur = "";
    for (const wd of txt.split(/\s+/)) { const t = cur ? `${cur} ${wd}` : wd; if (ctx.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }
    if (cur) out.push(cur); return out.slice(0, max);
  }
  function fitLines(txt, w, size, font, max, wt = 400, min = 30) {
    let s = size, lines;
    for (;;) { ctx.font = `${wt} ${s}px ${font}`; lines = wrap(txt, w, 99); if (lines.length <= max || s <= min) break; s -= 3; }
    return { s, lines: lines.slice(0, max) };
  }
  const goldFill = (y0, y1) => { const T = STY[S.s], g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#FFF7DF"); g.addColorStop(0.45, T.a); g.addColorStop(1, T.b); return g; };

  function draw() {
    const W = 1080, H = S.z === "story" ? 1920 : 1350; if (cv.height !== H) cv.height = H; cv.width = W;
    ctx.direction = AR ? "rtl" : "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    paintBg(W, H); frame(W, H);
    const R = rec(), cx = W / 2, T = STY[S.s];
    const nm = inTo.value.trim(), fr = inFrom.value.trim(), story = S.z === "story";
    // قياس الأجزاء أولًا ثم توسيطها عموديًا
    const to = R.to ? (nm ? `${R.to} ${nm}` : R.to) : (nm ? `${L.toW} ${nm}` : "");
    const fTo = to ? fitLines(to, 860, story ? 74 : 64, FT, 1, 700, 40) : null;
    const ns = story ? 330 : 240;
    const gr = fitLines(R.greet, 900, story ? 100 : 80, FT, 2, 700, 44);
    const msg = ta.value.trim(), fm = msg ? fitLines(msg, 860, story ? 60 : 48, FB, story ? 7 : 5, 400, 30) : null, lh = fm ? fm.s * (AR ? 1.75 : 1.5) : 0;
    const gTo = story ? 90 : 60, gNum = story ? 120 : 90, gOrn = story ? 80 : 55, gMsg = story ? 100 : 75;
    const hTot = (fTo ? fTo.s + gTo : 0) + ns * 0.72 + gNum + gr.lines.length * gr.s * 1.25 + gOrn + (fm ? gMsg + fm.lines.length * lh : 0);
    const top = story ? 170 : 120, bot = H - (story ? (fr ? 330 : 230) : (fr ? 240 : 170));
    let y = top + Math.max(0, (bot - top - hTot) / 2);
    if (fTo) { y += fTo.s; ctx.font = `700 ${fTo.s}px ${FT}`; ctx.fillStyle = T.a; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12; ctx.fillText(fTo.lines[0], cx, y); ctx.shadowBlur = 0; y += gTo; }
    // الرقم
    y += ns * 0.72; ctx.font = `700 ${ns}px ${FN}`; ctx.direction = "ltr";
    ctx.shadowColor = T.a; ctx.shadowBlur = 40; ctx.fillStyle = goldFill(y - ns * 0.75, y); ctx.fillText(Y, cx, y); ctx.shadowBlur = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.strokeText(Y, cx, y); ctx.direction = AR ? "rtl" : "ltr";
    // التهنئة
    y += gNum; ctx.font = `700 ${gr.s}px ${FT}`; ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 16;
    gr.lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * gr.s * 1.25)); ctx.shadowBlur = 0; y += (gr.lines.length - 1) * gr.s * 1.25;
    // زخرفة
    y += gOrn; ctx.strokeStyle = T.a; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 200, y); ctx.lineTo(cx - 30, y); ctx.moveTo(cx + 30, y); ctx.lineTo(cx + 200, y); ctx.stroke();
    ctx.save(); ctx.translate(cx, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = T.a; ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    // الرسالة
    if (fm) { y += gMsg; ctx.font = `${AR ? "" : "italic "}400 ${fm.s}px ${FB}`; ctx.fillStyle = "#FFF8EC"; ctx.shadowColor = "rgba(0,0,0,.75)"; ctx.shadowBlur = 10; fm.lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * lh)); ctx.shadowBlur = 0; }
    // من…
    const by = H - (story ? 230 : 160);
    if (fr) { const f = fitLines(`${L.from} ${fr}`, 800, 62, FT, 1, 700, 36); ctx.font = `700 ${f.s}px ${FT}`; ctx.fillStyle = T.a; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 10; ctx.fillText(f.lines[0], cx, by); ctx.shadowBlur = 0; }
    ctx.direction = "ltr"; ctx.font = `600 28px ${FN}`; ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillText(G.domain, cx, H - 92);
  }

  // واجهة
  function setMsg() { const R = rec(); ta.value = R.msgs[S.i % R.msgs.length]; S.custom = false; }
  function pickR(kk) { S.r = kk; S.i = 0; $$("[data-r]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === kk)); setMsg(); draw(); }
  $$("[data-r]").forEach((b) => b.addEventListener("click", () => pickR(b.dataset.r)));
  $$("[data-s]").forEach((b) => b.addEventListener("click", () => { S.s = b.dataset.s; $$("[data-s]").forEach((x) => x.setAttribute("aria-pressed", x === b)); loadBg(S.s); }));
  $$("[data-z]").forEach((b) => b.addEventListener("click", () => { S.z = b.dataset.z; $$("[data-z]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
  $("[data-next]").addEventListener("click", () => { S.i++; setMsg(); draw(); });
  let tm; const later = () => { clearTimeout(tm); tm = setTimeout(draw, 120); };
  inTo.addEventListener("input", later); inFrom.addEventListener("input", later); ta.addEventListener("input", () => { S.custom = true; later(); });

  const fname = () => `${G.file}-${(inTo.value.trim() || rec().k).replace(/[^\p{L}\p{N}]+/gu, "-")}.png`;
  const blob = () => new Promise((r) => cv.toBlob(r, "image/png"));
  const say = (t) => { st.hidden = false; st.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => (st.hidden = true), 3500); };
  $("[data-img]").addEventListener("click", async () => { draw(); const b = await blob(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(L.saved); });
  function link() {
    const u = new URL(location.href.split("?")[0]); const p = u.searchParams;
    p.set("r", S.r); if (inTo.value.trim()) p.set("n", inTo.value.trim()); if (inFrom.value.trim()) p.set("f", inFrom.value.trim());
    if (S.custom) p.set("m", ta.value.trim().slice(0, 400)); else p.set("i", S.i % rec().msgs.length);
    p.set("s", S.s); if (S.z !== "story") p.set("z", S.z); return u.toString();
  }
  $("[data-share]").addEventListener("click", async () => {
    draw(); const b = await blob(), file = new File([b], fname(), { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${ta.value.trim()}\n${link()}` }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    $("[data-img]").click();
  });
  $("[data-wa]").addEventListener("click", () => { const t = `${L.waText}\n${link()}`; window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, "_blank", "noopener"); });
  $("[data-link]").addEventListener("click", async () => { try { await navigator.clipboard.writeText(link()); say(L.copied); } catch { prompt("", link()); } });

  // نسخ العبارات المكتوبة بالصفحة
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-cp]"); if (b) { try { await navigator.clipboard.writeText(b.dataset.cp); const o = b.textContent; b.textContent = L.copied; setTimeout(() => (b.textContent = o), 1400); } catch {} return; }
    const u = e.target.closest("[data-use]"); if (u) { const [kk, i] = u.dataset.use.split(":"); if (S.r !== kk) pickR(kk); S.i = +i; setMsg(); draw(); root.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  // فتح رابط تهنئة وصلك
  const q = new URLSearchParams(location.search);
  if (q.get("r") && RS.some((x) => x.k === q.get("r"))) S.r = q.get("r");
  if (q.get("n")) inTo.value = q.get("n").slice(0, 30);
  if (q.get("f")) inFrom.value = q.get("f").slice(0, 30);
  if (q.get("s") && STY[q.get("s")]) S.s = q.get("s");
  if (q.get("z") === "sq") S.z = "sq";
  $$("[data-r]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === S.r));
  $$("[data-s]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === S.s));
  $$("[data-z]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.z === S.z));
  S.i = +(q.get("i") || 0) || 0; setMsg();
  if (q.get("m")) { ta.value = q.get("m").slice(0, 400); S.custom = true; }
  const got = $(".nyg-got");
  if (got && (q.get("f") || q.get("m") || q.get("i"))) { got.hidden = false; got.querySelector("b").textContent = q.get("f") ? L.gotFrom.replace("{f}", q.get("f").slice(0, 30)) : L.got; }
  fontsReady.then(() => loadBg(S.s));
})();
