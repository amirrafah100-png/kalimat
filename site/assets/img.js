// أدوات الصور: ضغط، تغيير مقاس، تحويل صيغة، صور إلى PDF. كل شي بيصير على جهاز الزائر.
(() => {
  const G = window.__IM, root = document.querySelector("[data-im]"); if (!G || !root) return;
  const L = G.l, MODE = G.mode, $ = (s) => root.querySelector(s);
  const drop = $(".im-drop"), fileIn = $(".im-file"), list = $(".im-list"), opts = $(".im-opts"), goBtn = $("[data-run]"), allBtn = $("[data-all]"), st = $(".im-st");
  let items = []; // {file, img, url, w, h, out:{blob,url,name}}
  const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const baseName = (n) => n.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}_-]+/gu, "-").slice(0, 60) || "image";
  const extOf = (t) => (t === "image/png" ? "png" : t === "image/webp" ? "webp" : "jpg");
  const say = (m) => { st.hidden = !m; st.textContent = m || ""; };

  // إدخال الملفات
  drop.onclick = () => fileIn.click();
  fileIn.onchange = () => add([...fileIn.files]);
  ["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => add([...e.dataTransfer.files]));
  document.addEventListener("paste", (e) => { const f = [...(e.clipboardData || {}).files || []]; if (f.length) add(f); });

  async function add(files) {
    const imgs = files.filter((f) => /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name));
    if (!imgs.length) return say(L.notImg);
    say(L.loading);
    for (const f of imgs.slice(0, 40)) {
      const url = URL.createObjectURL(f), img = new Image();
      try { img.src = url; await img.decode(); } catch { say(/heic|heif/i.test(f.name + f.type) ? L.heic : L.bad); URL.revokeObjectURL(url); continue; }
      items.push({ file: f, img, url, w: img.naturalWidth, h: img.naturalHeight, out: null });
      if (MODE !== "pdf" && items.length === 1) presetFrom(items[0]);
    }
    say(""); render(); root.classList.toggle("has", items.length > 0);
  }
  function render() {
    list.innerHTML = "";
    items.forEach((it, i) => {
      const row = document.createElement("div"); row.className = "im-it";
      row.innerHTML = `<img src="${it.url}" alt=""><div class="im-meta"><b dir="auto">${it.file.name}</b><span dir="ltr">${it.w}×${it.h} · ${kb(it.file.size)}</span>${it.out ? `<span class="im-res" dir="ltr">→ ${it.out.w}×${it.out.h} · ${kb(it.out.blob.size)}${MODE === "compress" ? ` <i>(−${Math.max(0, Math.round((1 - it.out.blob.size / it.file.size) * 100))}%)</i>` : ""}</span>` : ""}</div><div class="im-act">${MODE === "pdf" ? `<button type="button" data-up title="${L.up}">↑</button><button type="button" data-down title="${L.down}">↓</button>` : ""}${it.out ? `<a class="im-dl" href="${it.out.url}" download="${it.out.name}">${L.dl}</a>` : ""}<button type="button" data-x title="${L.remove}">✕</button></div>`;
      row.querySelector("[data-x]").onclick = () => { URL.revokeObjectURL(it.url); items.splice(i, 1); render(); root.classList.toggle("has", items.length > 0); };
      const up = row.querySelector("[data-up]"), dn = row.querySelector("[data-down]");
      if (up) up.onclick = () => { if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; render(); } };
      if (dn) dn.onclick = () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; render(); } };
      list.append(row);
    });
    allBtn.hidden = !(MODE !== "pdf" && items.some((x) => x.out) && items.length > 1);
    goBtn.disabled = !items.length;
  }

  // الخيارات
  const val = (n) => { const el = opts.querySelector(`[name=${n}]`); if (!el) return null; if (el.type === "radio") { const c = opts.querySelector(`[name=${n}]:checked`); return c ? c.value : null; } return el.type === "checkbox" ? el.checked : el.value; };
  opts.querySelectorAll("[data-q]").forEach((el) => el.addEventListener("input", () => (opts.querySelector(".im-qv").textContent = `${el.value}%`)));
  // تغيير المقاس: قفل النسبة والمقاسات الجاهزة
  const wIn = opts.querySelector("[name=w]"), hIn = opts.querySelector("[name=h]"), lock = opts.querySelector("[name=lock]");
  function presetFrom(it) { if (wIn && !wIn.value) { wIn.value = it.w; hIn.value = it.h; } }
  if (wIn) {
    wIn.addEventListener("input", () => { const it = items[0]; if (lock.checked && it && wIn.value) hIn.value = Math.round((wIn.value * it.h) / it.w); });
    hIn.addEventListener("input", () => { const it = items[0]; if (lock.checked && it && hIn.value) wIn.value = Math.round((hIn.value * it.w) / it.h); });
    opts.querySelectorAll("[data-ps]").forEach((b) => (b.onclick = () => { const [w, h] = b.dataset.ps.split("x").map(Number); wIn.value = w; hIn.value = h; lock.checked = false; opts.querySelector("[name=fit]").value = "cover"; opts.querySelectorAll("[data-ps]").forEach((x) => x.classList.toggle("on", x === b)); }));
  }

  const canvasFor = (img, w, h, fit, bgWhite) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
    x.imageSmoothingQuality = "high"; if (bgWhite) { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); }
    if (fit === "cover") { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s; x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh); }
    else if (fit === "contain") { if (!bgWhite) { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); } const s = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s; x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh); }
    else x.drawImage(img, 0, 0, w, h);
    return c;
  };
  const toBlob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));

  async function compress(it) {
    const maxD = +val("max") || 0, s = maxD && Math.max(it.w, it.h) > maxD ? maxD / Math.max(it.w, it.h) : 1, w = Math.round(it.w * s), h = Math.round(it.h * s);
    let type = val("fmt") === "keep" ? (it.file.type === "image/png" ? "image/jpeg" : it.file.type === "image/webp" ? "image/webp" : "image/jpeg") : val("fmt");
    const c = canvasFor(it.img, w, h, "stretch", type === "image/jpeg"), target = (+val("target") || 0) * 1024;
    let blob;
    if (target) { let lo = 0.05, hi = 0.95, best = null; for (let k = 0; k < 8; k++) { const q = (lo + hi) / 2, b = await toBlob(c, type, q); if (b.size <= target) { best = b; lo = q; } else hi = q; } blob = best || (await toBlob(c, type, 0.05)); }
    else blob = await toBlob(c, type, (+val("q") || 75) / 100);
    if (blob.size >= it.file.size && s === 1 && it.file.type === type) blob = it.file; // ما في فايدة، رجّع الأصل
    return { blob, w, h, name: `${baseName(it.file.name)}-${L.suffix}.${extOf(blob.type || type)}` };
  }
  async function resize(it) {
    let w = +val("w") || it.w, h = +val("h") || it.h; const pct = +val("pct");
    if (val("by") === "pct" && pct) { w = Math.round((it.w * pct) / 100); h = Math.round((it.h * pct) / 100); }
    else if (items.length > 1 && lock.checked) { const s = w / items[0].w; w = Math.round(it.w * s); h = Math.round(it.h * s); }
    w = Math.max(1, Math.min(10000, w)); h = Math.max(1, Math.min(10000, h));
    const type = it.file.type === "image/png" ? "image/png" : it.file.type === "image/webp" ? "image/webp" : "image/jpeg";
    const c = canvasFor(it.img, w, h, val("fit") || "stretch", type === "image/jpeg"), blob = await toBlob(c, type, 0.92);
    return { blob, w, h, name: `${baseName(it.file.name)}-${w}x${h}.${extOf(type)}` };
  }
  async function convert(it) {
    const type = val("to"), c = canvasFor(it.img, it.w, it.h, "stretch", type === "image/jpeg"), blob = await toBlob(c, type, 0.92);
    return { blob, w: it.w, h: it.h, name: `${baseName(it.file.name)}.${extOf(type)}` };
  }

  // صنع ملف PDF من صور JPEG (بدون مكتبات)
  async function makePdf() {
    const size = val("page"), margin = size === "fit" ? 0 : +val("margin") || 0, enc = new TextEncoder(), parts = [], offs = [];
    let len = 0; const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const pages = [];
    for (const it of items) {
      const sc = Math.min(1, 2400 / Math.max(it.w, it.h)), w = Math.round(it.w * sc), h = Math.round(it.h * sc);
      const c = canvasFor(it.img, w, h, "stretch", true), jpg = new Uint8Array(await (await toBlob(c, "image/jpeg", 0.88)).arrayBuffer());
      let pw, ph; if (size === "fit") { pw = w * 0.75; ph = h * 0.75; } else { const A = size === "letter" ? [612, 792] : [595.28, 841.89]; [pw, ph] = w > h ? [A[1], A[0]] : A; }
      const s = Math.min((pw - 2 * margin) / w, (ph - 2 * margin) / h), dw = w * s, dh = h * s;
      pages.push({ jpg, w, h, pw, ph, dw, dh, dx: (pw - dw) / 2, dy: (ph - dh) / 2 });
    }
    const n = pages.length, obj = (id, body) => { offs[id] = len; push(`${id} 0 obj\n`); body(); push("\nendobj\n"); };
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, k) => `${3 + k * 3} 0 R`).join(" ")}] >>`));
    pages.forEach((p, k) => {
      const pid = 3 + k * 3, iid = pid + 1, cid = pid + 2, cs = `q ${p.dw.toFixed(2)} 0 0 ${p.dh.toFixed(2)} ${p.dx.toFixed(2)} ${p.dy.toFixed(2)} cm /Im0 Do Q`;
      obj(pid, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.pw.toFixed(2)} ${p.ph.toFixed(2)}] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>`));
      obj(iid, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); push(p.jpg); push("\nendstream"); });
      obj(cid, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    });
    const total = 3 + n * 3, xref = len;
    push(`xref\n0 ${total}\n0000000000 65535 f \n${offs.slice(1, total).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }

  goBtn.onclick = async () => {
    if (!items.length) return; goBtn.disabled = true; say(L.working);
    try {
      if (MODE === "pdf") {
        const blob = await makePdf(), url = URL.createObjectURL(blob), name = `${(val("name") || L.pdfName).replace(/[^\p{L}\p{N}_-]+/gu, "-")}.pdf`;
        const a = $(".im-pdf"); a.href = url; a.download = name; a.hidden = false; a.querySelector("span").textContent = `${L.dlPdf} (${kb(blob.size)})`; say(""); a.click();
      } else {
        const fn = MODE === "compress" ? compress : MODE === "resize" ? resize : convert;
        let before = 0, after = 0;
        for (const it of items) { if (it.out) URL.revokeObjectURL(it.out.url); const o = await fn(it); it.out = { ...o, url: URL.createObjectURL(o.blob) }; before += it.file.size; after += o.blob.size; }
        render(); say(MODE === "compress" ? L.saved.replace("{a}", kb(before)).replace("{b}", kb(after)).replace("{p}", Math.max(0, Math.round((1 - after / before) * 100))) : L.done);
        if (items.length === 1) list.querySelector(".im-dl").click();
      }
    } catch (e) { say(L.bad); }
    goBtn.disabled = false;
  };
  allBtn.onclick = () => items.forEach((it, k) => it.out && setTimeout(() => { const a = document.createElement("a"); a.href = it.out.url; a.download = it.out.name; document.body.append(a); a.click(); a.remove(); }, k * 350));
  const byEl = opts.querySelectorAll("[name=by]"); byEl.forEach((r) => (r.onchange = () => opts.classList.toggle("by-pct", val("by") === "pct")));
})();
