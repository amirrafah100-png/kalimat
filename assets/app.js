// نسخ العبارة، مشاركتها، وصناعة صورة للحالة على جهاز الزائر (canvas)
(() => {
  const K = window.__K || {};
  const dlg = document.getElementById("imgdlg");
  const cv = document.getElementById("cv");
  let cur = null, fmt = "story";

  const textOf = (btn) => btn.closest(".q").querySelector("blockquote").textContent.trim();
  const colorKey = () => document.body.dataset.c || "sad";
  const pageUrl = (btn) => location.origin + location.pathname + "#" + btn.closest(".q").id;

  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch {}
    const a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0";
    document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} a.remove(); return ok;
  }
  function flash(btn, label) { const old = btn.textContent; btn.textContent = label; btn.classList.add("ok"); setTimeout(() => { btn.textContent = old; btn.classList.remove("ok"); }, 1400); }

  // تقسيم النص لأسطر حسب العرض
  function lines(ctx, text, maxW) {
    const words = text.split(/\s+/), out = []; let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line); return out;
  }
  async function draw() {
    const W = 1080, H = fmt === "story" ? 1920 : 1080;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const [c1, c2, c3] = (K.colors && K.colors[colorKey()]) || ["#1D2433", "#11161F", "#E3B55B"];
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // إطار رفيع بلون الموضوع
    ctx.strokeStyle = c3; ctx.globalAlpha = 0.35; ctx.lineWidth = 3; ctx.strokeRect(48, 48, W - 96, H - 96); ctx.globalAlpha = 1;
    const ar = K.serif === "ar";
    const fam = ar ? '"Aref Ruqaa"' : '"Lora"';
    try { await document.fonts.load(`400 80px ${fam}`); } catch {}
    ctx.direction = K.dir || "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    const maxW = W - 220, maxH = H * (fmt === "story" ? 0.58 : 0.62);
    let size = ar ? 92 : 76, ls, lh;
    for (; size >= 34; size -= 4) { ctx.font = `${ar ? 400 : 500} ${size}px ${fam}`; lh = size * (ar ? 1.75 : 1.45); ls = lines(ctx, cur, maxW); if (ls.length * lh <= maxH) break; }
    const top = H / 2 - ((ls.length - 1) * lh) / 2 - (fmt === "story" ? 40 : 10);
    ls.forEach((t, i) => ctx.fillText(t, W / 2, top + i * lh));
    // علامة صغيرة فوق وتحت النص بلون الموضوع
    ctx.fillStyle = c3; ctx.fillRect(W / 2 - 40, top - lh / 2 - 60, 80, 6);
    ctx.font = `600 34px "IBM Plex Sans Arabic","IBM Plex Sans",sans-serif`; ctx.globalAlpha = 0.8; ctx.fillStyle = "#fff"; ctx.direction = "ltr";
    ctx.fillText(K.domain || location.host, W / 2, H - 120); ctx.globalAlpha = 1;
  }
  const blob = () => new Promise((r) => cv.toBlob(r, "image/png"));
  async function save() {
    const b = await blob(); if (!b) return;
    const name = (K.domain || "kalimat").split(".")[0] + "-" + Date.now() + ".png";
    const file = new File([b], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-a]"); if (!btn) return;
    const a = btn.dataset.a;
    if (a === "copy") { if (await copy(textOf(btn))) flash(btn, K.ui.copied); }
    else if (a === "share") {
      const t = textOf(btn), u = pageUrl(btn);
      if (navigator.share) { try { await navigator.share({ text: t + "\n" + u }); } catch {} }
      else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + u), "_blank", "noopener");
    }
    else if (a === "img") { cur = textOf(btn); fmt = "story"; syncFmt(); await draw(); dlg.showModal(); }
    else if (a === "save") save();
  });
  function syncFmt() { dlg.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === fmt))); }
  dlg && dlg.addEventListener("click", async (e) => {
    const f = e.target.closest("[data-f]"); if (f) { fmt = f.dataset.f; syncFmt(); await draw(); }
    else if (e.target === dlg) dlg.close();
  });
})();
