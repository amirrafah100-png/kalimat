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
  function syncFmt() { dlg.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === fmt))); }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-a]"); if (!btn) return;
    const a = btn.dataset.a;
    if (a === "copy") { if (await copy(textOf(btn))) toast(K.ui.copied); }
    else if (a === "share") {
      const t = textOf(btn), u = urlOf(btn);
      if (navigator.share) { try { await navigator.share({ text: t + "\n" + u }); } catch {} }
      else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + u), "_blank", "noopener");
    }
    else if (a === "img") { target = null; cur = textOf(btn); curColor = colorOf(btn); fmt = "story"; syncFmt(); syncFonts(); dlg.showModal(); await draw(); }
    else if (a === "save") save();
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
    });
    const q = new URLSearchParams(location.search).get("t"); if (q) ta.value = q;
    syncFonts();
    redraw();
  }

  // فلترة الأسماء
  document.querySelectorAll("[data-nfilter]").forEach((inp) => inp.addEventListener("input", () => {
    const v = inp.value.trim().toLocaleLowerCase(); document.querySelectorAll("[data-n]").forEach((a) => { a.hidden = v && !a.dataset.n.toLocaleLowerCase().includes(v); });
  }));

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
        const hits = idx.filter(([t, , nav]) => { const s = norm(t + " " + nav); return words.every((w) => s.includes(w)); }).slice(0, 25);
        out.innerHTML = hits.length ? hits.map(([t, u, nav]) => `<a href="${escH(u)}"><b>${escH(t)}</b><small>${escH(nav)}</small></a>`).join("") : `<p>${escH(K.ui.none)}</p>`;
        out.hidden = false;
      }, 120);
    });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) out.hidden = true; });
  });

  // ---------- عبارة اليوم (بتتغير كل يوم) ----------
  const qd = document.querySelector("[data-qotd]");
  if (qd) loadIdx().then((idx) => {
    if (!idx.length) return;
    const d = new Date(); const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const [t, u, , key] = idx[(day * 7919) % idx.length];
    const bq = qd.querySelector("blockquote"); bq.textContent = t; delete bq.dataset.o; if (!tashOn) applyTash();
    qd.dataset.c = key; qd.querySelector(".q").dataset.u = u;
    const src = qd.querySelector(".qsrc"); src.href = u.split("#")[0]; const cat = idx.find((x) => x[3] === key); src.textContent = cat ? cat[2] : src.textContent;
  });
})();
