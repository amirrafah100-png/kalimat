// نسخ العبارة، مشاركتها، صناعة صورة للحالة (canvas)، البحث، وعبارة اليوم
(() => {
  const K = window.__K || {};
  const dlg = document.getElementById("imgdlg");
  const cv = document.getElementById("cv");
  const toastEl = document.querySelector(".toast");
  let cur = null, curColor = null, fmt = "story";

  const qOf = (btn) => btn.closest(".q");
  const TASH = /[\u064B-\u0652\u0670]/g;
  // التشكيل: مطفي افتراضيًا للعبارات (شكلها أحدث)، ومفعّل بصفحات الشعر؛ واختيار الزائر بينحفظ
  let tashOn = document.body.dataset.tash === "on"; try { const v = localStorage.getItem("tash"); if (v) tashOn = v === "1"; } catch {}
  const textOf = (btn) => { const q = qOf(btn); const t = q.dataset.t || q.querySelector("blockquote").textContent.trim(); return tashOn ? t : t.replace(TASH, ""); };
  const colorOf = (btn) => (btn.closest("[data-c]") || document.body).dataset.c || "sad";
  const urlOf = (btn) => { const q = qOf(btn); const src = q.dataset.u; return src ? location.origin + src : location.origin + location.pathname + "#" + q.id; };

  let tt;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("on"), 1600); }
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch {}
    const a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0";
    document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} a.remove(); return ok;
  }

  // ---------- الصورة ----------
  function lines(ctx, text, maxW) {
    const words = text.split(/\s+/), out = []; let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line); return out;
  }
  let target = null;
  // خطوط الصور (الإضافية بتنحمّل بس لما يختارها الزائر)
  const FONTS = {
    naskh: { fam: '"Noto Naskh Arabic"', w: 600, lh: 1.85 },
    amiri: { fam: '"Amiri"', w: 700, lh: 1.9, extra: 1 },
    ruqaa: { fam: '"Aref Ruqaa"', w: 700, lh: 1.75, extra: 1 },
    kufi: { fam: '"Reem Kufi"', w: 600, lh: 1.7, extra: 1 },
    serif: { fam: '"Noto Serif"', w: 500, lh: 1.5 },
    script: { fam: '"Dancing Script"', w: 700, lh: 1.4, extra: 1 },
    sans: { fam: '"Readex Pro"', w: 600, lh: 1.5 },
  };
  let curFont = K.serif === "ar" ? "naskh" : "serif"; try { curFont = localStorage.getItem("ff") || curFont; } catch {}
  if (!FONTS[curFont] || (K.serif === "ar") !== ["naskh", "amiri", "ruqaa", "kufi"].includes(curFont)) curFont = K.serif === "ar" ? "naskh" : "serif";
  let extraLoaded = false;
  function loadExtra() { if (extraLoaded) return; extraLoaded = true; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Aref+Ruqaa:wght@700&family=Reem+Kufi:wght@600&family=Dancing+Script:wght@700&display=swap"; document.head.appendChild(l); }
  function syncFonts() { document.querySelectorAll("[data-ff]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ff === curFont))); }
  async function draw() {
    const cv = target || document.getElementById("cv");
    const W = 1080, H = fmt === "story" ? 1920 : 1080;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const [c1, c2, c3] = (K.colors && K.colors[curColor]) || ["#161B26", "#0B0E14", "#F2C14E"];
    const g = ctx.createLinearGradient(0, 0, W * 0.5, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // دائرة ضوء ناعمة
    const rg = ctx.createRadialGradient(W * 0.8, H * 0.15, 0, W * 0.8, H * 0.15, W * 0.9);
    rg.addColorStop(0, "rgba(255,255,255,.10)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    const ar = K.serif === "ar";
    const F = FONTS[curFont] || FONTS[ar ? "naskh" : "serif"];
    const fam = F.fam, wt = F.w;
    if (F.extra) loadExtra();
    try { await Promise.all([document.fonts.load(`${wt} 80px ${fam}`), document.fonts.load(`500 30px "Readex Pro"`)]); } catch {}
    ctx.direction = K.dir || "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    const maxW = W - 200, maxH = H * (fmt === "story" ? 0.56 : 0.6);
    const parts = cur.split("\n"), poet = parts.find((x) => x.startsWith("— ")), body = parts.filter((x) => !x.startsWith("— "));
    let size = ar ? 84 : 72, ls, lh;
    for (; size >= 34; size -= 3) { ctx.font = `${wt} ${size}px ${fam}`; lh = size * F.lh; ls = body.flatMap((b) => lines(ctx, b, maxW)); if (ls.length * lh <= maxH && (!poet || ls.length === body.length || size <= 46)) break; }
    const top = H / 2 - ((ls.length - 1) * lh) / 2;
    // علامة اقتباس كبيرة
    ctx.save(); ctx.fillStyle = c3; ctx.globalAlpha = 0.9; ctx.font = `600 ${Math.round(size * 2.2)}px "Noto Serif",serif`; ctx.direction = "ltr";
    ctx.fillText(ar ? "”" : "“", W / 2, top - lh / 2 - size * 0.9); ctx.restore();
    ls.forEach((t, i) => ctx.fillText(t, W / 2, top + i * lh));
    if (poet) { ctx.save(); ctx.fillStyle = c3; ctx.font = `${wt} ${Math.round(size * 0.55)}px ${fam}`; ctx.fillText(poet, W / 2, top + ls.length * lh + size * 0.2); ctx.restore(); }
    ctx.font = `500 30px "Readex Pro",sans-serif`; ctx.globalAlpha = 0.75; ctx.direction = "ltr";
    ctx.fillText(K.domain || location.host, W / 2, H - (fmt === "story" ? 150 : 80)); ctx.globalAlpha = 1;
  }
  const blob = () => new Promise((r) => (target || cv).toBlob(r, "image/png"));
  async function save() {
    const b = await blob(); if (!b) return;
    const name = "kalimaty-" + Date.now() + ".png";
    const file = new File([b], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function openImg(text, color) { target = null; cur = text; curColor = color; fmt = "story"; syncFmt(); syncFonts(); dlg.showModal(); await draw(); }
  function syncFmt() { dlg.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === fmt))); }

  // ---------- فيديو للحالة: الكلمات بتطلع وحدة وحدة ----------
  function pickMime() {
    if (!window.MediaRecorder) return null;
    for (const m of ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]) if (MediaRecorder.isTypeSupported(m)) return m;
    return null;
  }
  async function makeVideo(btn) {
    const mime = pickMime(); if (!mime) { toast(K.ui.noVideo); return; }
    const label = btn.innerHTML; btn.disabled = true; btn.textContent = K.ui.preparing;
    try {
      const W = 720, H = fmt === "story" ? 1280 : 720, S = W / 1080;
      const c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d");
      const [c1, c2, c3] = (K.colors && K.colors[curColor]) || ["#161B26", "#0B0E14", "#F2C14E"];
      const ar = K.serif === "ar", F = FONTS[curFont] || FONTS[ar ? "naskh" : "serif"];
      if (F.extra) loadExtra();
      try { await Promise.all([document.fonts.load(`${F.w} 60px ${F.fam}`), document.fonts.load(`500 22px "Readex Pro"`)]); } catch {}
      const parts = cur.split("\n"), poet = parts.find((x) => x.startsWith("— ")), body = parts.filter((x) => !x.startsWith("— "));
      ctx.direction = K.dir || "ltr"; ctx.textBaseline = "middle";
      const maxW = W - 200 * S, maxH = H * (fmt === "story" ? 0.56 : 0.6);
      let size = (ar ? 84 : 72) * S, ls, lh;
      for (; size >= 30 * S; size -= 3 * S) { ctx.font = `${F.w} ${size}px ${F.fam}`; lh = size * F.lh; ls = body.flatMap((b) => lines(ctx, b, maxW)); if (ls.length * lh <= maxH) break; }
      const top = H / 2 - ((ls.length - 1) * lh) / 2;
      // مواقع الكلمات
      const words = []; const sp = ctx.measureText(" ").width;
      ls.forEach((line, li) => {
        const ws = line.split(/\s+/), lw = ctx.measureText(line).width;
        let x = ar ? W / 2 + lw / 2 : W / 2 - lw / 2;
        for (const w of ws) { const ww = ctx.measureText(w).width; words.push({ w, x, y: top + li * lh }); x += ar ? -(ww + sp) : ww + sp; }
      });
      const step = Math.min(0.32, Math.max(0.12, 3.2 / words.length)), reveal = words.length * step + 0.4, hold = 2.6, total = reveal + hold;
      const stream = c.captureStream(30); const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3e6 }); const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const done = new Promise((r) => (rec.onstop = r));
      rec.start();
      const t0 = performance.now();
      await new Promise((resolve) => {
        const frame = () => {
          const t = (performance.now() - t0) / 1000;
          const g = ctx.createLinearGradient(0, 0, W * 0.5, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          const gx = W * (0.75 - 0.25 * Math.sin(t / 2.2)), gy = H * (0.2 + 0.08 * Math.cos(t / 1.7));
          const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * 0.9); rg.addColorStop(0, "rgba(255,255,255,.12)"); rg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
          ctx.save(); ctx.globalAlpha = Math.min(1, t / 0.5) * 0.9; ctx.fillStyle = c3; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.font = `600 ${Math.round(size * 2.2)}px "Noto Serif",serif`; ctx.fillText(ar ? "”" : "“", W / 2, top - lh / 2 - size * 0.9); ctx.restore();
          ctx.font = `${F.w} ${size}px ${F.fam}`; ctx.direction = K.dir || "ltr"; ctx.textAlign = ar ? "right" : "left"; ctx.fillStyle = "#fff";
          words.forEach((o, i) => { const a = Math.max(0, Math.min(1, (t - 0.3 - i * step) / 0.35)); if (!a) return; ctx.globalAlpha = a; ctx.fillText(o.w, o.x, o.y + (1 - a) * 18 * S); });
          ctx.globalAlpha = 1;
          if (poet) { const a = Math.max(0, Math.min(1, (t - reveal) / 0.5)); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.fillStyle = c3; ctx.font = `${F.w} ${Math.round(size * 0.55)}px ${F.fam}`; ctx.fillText(poet, W / 2, top + ls.length * lh + size * 0.2); ctx.globalAlpha = 1; }
          ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.font = `500 ${Math.round(30 * S)}px "Readex Pro",sans-serif`; ctx.globalAlpha = 0.75; ctx.fillStyle = "#fff"; ctx.fillText(K.domain || location.host, W / 2, H - (fmt === "story" ? 150 : 80) * S); ctx.globalAlpha = 1;
          if (t < total) requestAnimationFrame(frame); else resolve();
        };
        frame();
      });
      rec.stop(); await done;
      const type = mime.split(";")[0], ext = type.includes("mp4") ? "mp4" : "webm";
      const b = new Blob(chunks, { type }), name = "kalimaty-" + Date.now() + "." + ext, file = new File([b], name, { type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    } catch (err) { toast(K.ui.noVideo); }
    finally { btn.disabled = false; btn.innerHTML = label; }
  }
  window.__kalimatVideo = makeVideo;

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-a]"); if (!btn) return;
    const a = btn.dataset.a;
    if (a === "copy") { if (await copy(textOf(btn))) toast(K.ui.copied); }
    else if (a === "share") {
      const t = textOf(btn), u = urlOf(btn);
      if (navigator.share) { try { await navigator.share({ text: t + "\n" + u }); } catch {} }
      else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + u), "_blank", "noopener");
    }
    else if (a === "img") openImg(textOf(btn), colorOf(btn));
    else if (a === "save") save();
    else if (a === "video") { target = null; makeVideo(btn); }
  });
  dlg && dlg.addEventListener("click", async (e) => {
    const f = e.target.closest("[data-f]"); if (f) { fmt = f.dataset.f; syncFmt(); await draw(); }
    const ff = e.target.closest("[data-ff]"); if (ff) { curFont = ff.dataset.ff; try { localStorage.setItem("ff", curFont); } catch {} syncFonts(); await draw(); }
    else if (e.target === dlg) dlg.close();
  });

  // التشكيل: إظهار/إخفاء (بيمشي على النص المعروض والمنسوخ والصورة)
  function applyTash() {
    document.querySelectorAll("blockquote, .tq, .pv").forEach((el) => {
      if (el.dataset.o == null) el.dataset.o = el.innerHTML;
      el.innerHTML = tashOn ? el.dataset.o : el.dataset.o.replace(TASH, "");
    });
    document.querySelectorAll("[data-tash]").forEach((b) => b.setAttribute("aria-pressed", String(tashOn)));
  }
  document.querySelectorAll("[data-tash]").forEach((b) => b.addEventListener("click", () => { tashOn = !tashOn; try { localStorage.setItem("tash", tashOn ? "1" : "0"); } catch {} applyTash(); }));
  applyTash();

  // شريط المواضيع: خلي الموضوع الحالي ظاهر
  { const a = document.querySelector(".bar a[aria-current]"); if (a) { const bar = a.parentElement; bar.scrollLeft += a.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - a.offsetWidth) / 2; } }

  // ---------- صانع البطاقات ----------
  const mk = document.querySelector("[data-maker]");
  if (mk) {
    const ta = mk.querySelector("textarea"), mcv = mk.querySelector("canvas");
    let mcol = mk.querySelector("[data-col][aria-pressed=true]")?.dataset.col || "love", mfmt = "story", tm;
    const redraw = async () => { target = mcv; cur = (tashOn ? ta.value : ta.value.replace(TASH, "")).trim() || ta.placeholder; curColor = mcol; fmt = mfmt; await draw(); };
    ta.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(redraw, 150); });
    mk.addEventListener("click", async (e) => {
      const c = e.target.closest("[data-col]"); if (c) { mcol = c.dataset.col; mk.querySelectorAll("[data-col]").forEach((b) => b.setAttribute("aria-pressed", String(b === c))); redraw(); }
      const f = e.target.closest("[data-mf]"); if (f) { mfmt = f.dataset.mf; mk.querySelectorAll("[data-mf]").forEach((b) => b.setAttribute("aria-pressed", String(b === f))); redraw(); }
      const ff = e.target.closest("[data-ff]"); if (ff) { curFont = ff.dataset.ff; try { localStorage.setItem("ff", curFont); } catch {} syncFonts(); redraw(); }
      if (e.target.closest("[data-msave]")) { target = mcv; save(); }
      const mv = e.target.closest("[data-mvideo]"); if (mv) { await redraw(); makeVideo(mv); }
    });
    const q = new URLSearchParams(location.search).get("t"); if (q) ta.value = q;
    syncFonts();
    redraw();
  }

  // ---------- بطاقة التهنئة برابط ----------
  const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const dec = (s) => { try { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch { return null; } };
  const FX = { birthday: ["🎉", "🎈", "🎂", "✨"], ramadan: ["🌙", "✨", "⭐", "🏮"], eid: ["🎉", "✨", "🌟", "🎁"], love: ["💖", "❤️", "🌹", "✨"], apology: ["🤍", "🕊️", "🌸"], graduation: ["🎓", "⭐", "🎉"], baby: ["👶", "🍼", "💙", "🧸"], thanks: ["🌸", "💐", "✨"] };
  const TC = { birthday: "birthday", ramadan: "ramadan", eid: "eid", love: "love", apology: "sad", graduation: "graduation", baby: "siblings", thanks: "friendship" };
  const CD = window.__CARD;
  const mkLinkFor = (o) => location.origin + K.home + "c.html#" + enc(o);
  const cm = document.querySelector("[data-card-make]");
  if (cm && CD) {
    const to = cm.querySelector("[name=to]"), msg = cm.querySelector("[name=msg]"), from = cm.querySelector("[name=from]"), out = cm.querySelector(".cres");
    let theme = "birthday", edited = false;
    const qs = new URLSearchParams(location.search); if (qs.get("t") && CD.themes[qs.get("t")]) theme = qs.get("t"); if (qs.get("to")) to.value = qs.get("to");
    const fillMsg = () => { if (!edited) msg.value = CD.themes[theme][2].split("{n}").join(to.value.trim() || "…"); };
    const syncT = () => { cm.querySelectorAll("[data-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === theme))); cm.dataset.c = TC[theme]; fillMsg(); };
    cm.addEventListener("click", async (e) => {
      const tb = e.target.closest("[data-theme]"); if (tb) { theme = tb.dataset.theme; syncT(); }
      if (e.target.closest("[data-make]")) {
        if (!to.value.trim()) { toast(CD.l.needTo); to.focus(); return; }
        const link = mkLinkFor({ t: theme, n: to.value.trim().slice(0, 40), m: msg.value.trim().slice(0, 600), f: from.value.trim().slice(0, 40) });
        out.hidden = false; out.querySelector("input").value = link;
        out.querySelector("[data-wa]").href = "https://wa.me/?text=" + encodeURIComponent(CD.l.share + "\n" + link);
        out.querySelector("[data-open]").href = link; out.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (e.target.closest("[data-copylink]")) { if (await copy(out.querySelector("input").value)) toast(CD.l.copied); }
    });
    msg.addEventListener("input", () => (edited = true));
    to.addEventListener("input", fillMsg);
    syncT();
  }
  const cvw = document.querySelector("[data-card-view]");
  if (cvw && CD) {
    const d = dec(location.hash.slice(1));
    if (!d || !CD.themes[d.t] || !d.n) { cvw.querySelector(".cbad").hidden = false; cvw.querySelector(".env").hidden = true; }
    else {
      cvw.dataset.c = TC[d.t]; document.body.dataset.c = TC[d.t];
      const T = CD.themes[d.t];
      cvw.querySelector(".ec-em").textContent = FX[d.t][0];
      cvw.querySelector(".ec-title").textContent = T[1];
      cvw.querySelector(".ec-to").textContent = d.n;
      cvw.querySelector(".env-to").textContent = d.n;
      cvw.querySelector(".ec-msg").textContent = d.m || T[2].split("{n}").join(d.n);
      const fr = cvw.querySelector(".ec-from"); if (d.f) fr.textContent = CD.l.fromW + " " + d.f; else fr.hidden = true;
      cvw.querySelector("[data-reply]").href = K.home + "card.html?t=" + encodeURIComponent(d.t) + (d.f ? "&to=" + encodeURIComponent(d.f) : "");
      document.title = CD.l.forYou + " " + d.n + " 💌";
      const env = cvw.querySelector(".env");
      const open = () => {
        env.classList.add("open");
        setTimeout(() => { env.hidden = true; cvw.querySelector(".ecard").hidden = false; cvw.querySelector(".ec-acts").hidden = false; burst(FX[d.t]); }, 650);
      };
      env.addEventListener("click", open); env.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") open(); });
    }
  }
  function burst(em) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas"); c.className = "fx"; document.body.appendChild(c);
    const ctx = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    const rs = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }; rs();
    const P = Array.from({ length: 46 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height * 0.6, v: (1.2 + Math.random() * 2.2) * dpr, s: (18 + Math.random() * 18) * dpr, r: Math.random() * 6, w: (Math.random() - 0.5) * 0.04, e: em[Math.floor(Math.random() * em.length)] }));
    const t0 = performance.now();
    const f = () => { const t = performance.now() - t0; ctx.clearRect(0, 0, c.width, c.height); ctx.globalAlpha = t > 5000 ? Math.max(0, 1 - (t - 5000) / 1200) : 1;
      for (const p of P) { p.y += p.v; p.r += p.w; p.x += Math.sin(p.r) * 0.8 * dpr; ctx.font = `${p.s}px serif`; ctx.fillText(p.e, p.x, p.y); }
      if (t < 6200) requestAnimationFrame(f); else c.remove(); };
    f();
  }

  // ---------- الاختبار ----------
  const qz = document.querySelector("[data-quiz]"), QD = window.__QUIZ;
  if (qz && QD) {
    const st = qz.querySelector(".qz-stage"); let name = "", i = 0, score = [0, 0, 0, 0];
    const escQ = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const showQ = () => {
      const [q, opts] = QD.qs[i];
      st.innerHTML = `<p class="qz-n">${QD.l.q} ${i + 1} ${QD.l.of} ${QD.qs.length}</p><div class="qz-bar"><span style="width:${(i / QD.qs.length) * 100}%"></span></div><h2>${escQ(q)}</h2><div class="qz-opts">${opts.map((o, k) => `<button type="button" data-o="${k}">${escQ(o)}</button>`).join("")}</div>`;
    };
    const showR = () => {
      const best = score.indexOf(Math.max(...score)), [type, phrase, desc, col] = QD.res[best];
      qz.dataset.c = col;
      st.innerHTML = `<div class="qz-res"><p class="qz-you">${escQ(name)}${K.serif === "ar" ? "، " : ", "}${QD.l.you}:</p><h2>${escQ(type)}</h2><blockquote>${escQ(phrase)}</blockquote><p>${escQ(desc)}</p>
<div class="qz-acts"><button type="button" class="pri" data-qimg>${QD.l.img}</button><button type="button" data-qshare>${QD.l.share}</button><button type="button" data-qagain>${QD.l.again}</button></div></div>`;
      st.querySelector("[data-qimg]").onclick = () => openImg(`${phrase}\n— ${name}: ${type}`, col);
      st.querySelector("[data-qshare]").onclick = async () => { const u = location.origin + location.pathname, t = QD.l.shareText.replace("{r}", type); if (navigator.share) { try { await navigator.share({ text: t + "\n" + u }); } catch {} } else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + u), "_blank", "noopener"); };
      st.querySelector("[data-qagain]").onclick = () => { i = 0; score = [0, 0, 0, 0]; delete qz.dataset.c; showQ(); };
    };
    qz.addEventListener("click", (e) => {
      if (e.target.closest("[data-qstart]")) { name = (qz.querySelector("[data-qname]").value.trim() || "…").slice(0, 30); showQ(); }
      const o = e.target.closest("[data-o]"); if (o) { score[+o.dataset.o]++; i++; i < QD.qs.length ? showQ() : showR(); }
    });
  }

  // فلترة الأسماء
  document.querySelectorAll("[data-nfilter]").forEach((inp) => inp.addEventListener("input", () => {
    const v = inp.value.trim().toLocaleLowerCase(); document.querySelectorAll("[data-n]").forEach((a) => { a.hidden = v && !a.dataset.n.toLocaleLowerCase().includes(v); });
  }));

  // ---------- القائمة، البحث، للأعلى ----------
  { const menu = document.getElementById("menu");
    const openMenu = (focusSearch) => { if (!menu) return; menu.showModal(); document.documentElement.classList.add("noscroll"); if (focusSearch) setTimeout(() => menu.querySelector("[data-search] input")?.focus(), 60); };
    document.querySelector("[data-menu]")?.addEventListener("click", () => openMenu(false));
    document.querySelector("[data-find]")?.addEventListener("click", () => { const hs = document.querySelector(".intro [data-search] input"); if (hs) { hs.scrollIntoView({ behavior: "smooth", block: "center" }); hs.focus({ preventScroll: true }); } else openMenu(true); });
    if (menu) {
      menu.addEventListener("click", (e) => { if (e.target === menu || e.target.closest("[data-close]")) menu.close(); });
      menu.addEventListener("close", () => document.documentElement.classList.remove("noscroll"));
    }
    const ls = document.querySelector(".lsel"); if (ls) document.addEventListener("click", (e) => { if (!ls.contains(e.target)) ls.open = false; });
    const tt = document.querySelector("[data-totop]");
    if (tt) { let on = false; addEventListener("scroll", () => { const s = scrollY > 900; if (s !== on) { on = s; tt.hidden = !s; } }, { passive: true }); tt.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" })); }
  }

  // الفوتر: الأقسام مفتوحة على الشاشات الكبيرة
  if (matchMedia("(min-width: 760px)").matches) document.querySelectorAll(".f-col").forEach((d) => (d.open = true));

  // ---------- «اكتبلي» داخل البطاقة والدعوة ----------
  document.querySelectorAll("[data-aifill]").forEach((box) => {
    const A = K.ai || {}, kind = box.dataset.aifill, form = box.closest("[data-card-make],[data-inv-make],[data-vt]");
    const ta = form && form.querySelector(kind === "card" ? "[name=msg]" : "[name=x]");
    const btn = box.querySelector(".aifill-b"), sug = box.querySelector(".aisug");
    if (!A.ep || !ta) { box.hidden = true; return; }
    const day = new Date().toISOString().slice(0, 10);
    const used = () => { try { const o = JSON.parse(localStorage.getItem("ai_used") || "{}"); return o.d === day ? o : { d: day, txt: 0, img: 0 }; } catch { return { d: day, txt: 0, img: 0 }; } };
    const val = (n) => (form.querySelector(`[name=${n}]`)?.value || "").trim();
    const ctx = () => {
      if (kind === "card") { const th = form.querySelector("[data-theme][aria-pressed=true],[data-tpl][aria-pressed=true]"); return `Occasion: ${th?.dataset.label || th?.textContent || ""}. To: ${val("to") || val("title") || "-"}. From: ${val("from") || "-"}. Keep it short (max 14 words) for a video caption.`; }
      return `Event: ${form.querySelector("button[data-type][aria-pressed=true]")?.textContent || ""}. Names: ${[val("a"), val("b")].filter(Boolean).join(" & ") || "-"}. Date: ${val("d") || "-"} ${val("tm")}. Venue: ${val("v") || "-"}.`;
    };
    btn.addEventListener("click", async () => {
      const u = used(); if (u.txt >= 15) { toast(A.limit); return; }
      btn.disabled = true; btn.classList.add("busy"); sug.hidden = false; sug.innerHTML = `<p class="aisug-w">${A.wait}</p>`;
      const ac = new AbortController(), to = setTimeout(() => ac.abort(), 30000);
      try {
        const r = await fetch(A.ep.replace(/\/$/, "") + "/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: kind, text: ctx(), dialect: A.d, tone: "touching" }), signal: ac.signal });
        const d = await r.json(); if (!r.ok || !d.items) throw 0;
        u.txt++; try { localStorage.setItem("ai_used", JSON.stringify(u)); } catch {}
        sug.innerHTML = `<p class="aisug-l">${A.pick}</p>`;
        d.items.forEach((t) => { const b = document.createElement("button"); b.type = "button"; b.className = "aisug-i"; b.dir = "auto"; b.textContent = t; b.onclick = () => { ta.value = t; ta.dispatchEvent(new Event("input", { bubbles: true })); sug.querySelectorAll(".aisug-i").forEach((x) => x.classList.toggle("on", x === b)); }; sug.appendChild(b); });
        btn.querySelector("span").textContent = A.more;
      } catch { sug.innerHTML = `<p class="aisug-w">${A.err}</p>`; }
      finally { clearTimeout(to); btn.disabled = false; btn.classList.remove("busy"); }
    });
  });

  // ---------- فهرس البحث ----------
  let IDX = null;
  const loadIdx = async () => { if (IDX) return IDX; try { IDX = await (await fetch(K.index)).json(); } catch { IDX = []; } return IDX; };
  const norm = (s) => s.toLocaleLowerCase(K.lang || "en").normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[\u0300-\u036f]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ı/g, "i");
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  document.querySelectorAll("[data-search]").forEach((box) => {
    const inp = box.querySelector("input"), out = box.querySelector(".results");
    let timer;
    inp.addEventListener("focus", loadIdx, { once: true });
    inp.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = norm(inp.value.trim());
        if (q.length < 2) { out.hidden = true; return; }
        const idx = await loadIdx(); const words = q.split(/\s+/);
        const ok = ([t, , nav, , pg, x]) => { const s = norm(pg ? t + " " + x : t + " " + nav); return words.every((w) => s.includes(w)); };
        const pages = idx.filter((x) => x[4] && ok(x)).slice(0, 6), quotes = idx.filter((x) => !x[4] && ok(x)).slice(0, 25 - pages.length);
        const hits = pages.concat(quotes);
        out.innerHTML = hits.length ? hits.map(([t, u, nav, , pg]) => pg ? `<a class="rpg" href="${escH(u)}"><small>${escH(nav)}</small><b>${escH(t)}</b></a>` : `<a href="${escH(u)}"><b>${escH(t)}</b><small>${escH(nav)}</small></a>`).join("") : `<p>${escH(K.ui.none)}</p>`;
        out.hidden = false;
      }, 120);
    });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) out.hidden = true; });
  });

  // ---------- عبارة اليوم (بتتغير كل يوم) ----------
  const qd = document.querySelector("[data-qotd]");
  if (qd) loadIdx().then((all) => {
    const idx = all.filter((x) => !x[4]);
    if (!idx.length) return;
    const d = new Date(); const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const [t, u, , key] = idx[(day * 7919) % idx.length];
    const bq = qd.querySelector("blockquote"); bq.textContent = t; delete bq.dataset.o; if (!tashOn) applyTash();
    qd.dataset.c = key; qd.querySelector(".q").dataset.u = u;
    const src = qd.querySelector(".qsrc"); src.href = u.split("#")[0]; const cat = idx.find((x) => x[3] === key); src.textContent = cat ? cat[2] : src.textContent;
  });
})();
