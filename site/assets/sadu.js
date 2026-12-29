// اسمك بنقشة السدو: الاسم منسوج بخلايا مع شرائط سدو تقليدية (كله على الجهاز)
(() => {
  const root = document.querySelector("[data-sadu]"); if (!root) return;
  const K = window.__SADU || {};
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@700&family=Readex+Pro:wght@500&display=swap"; document.head.appendChild(f); }
  const PAL = {
    classic: { bg: "#1A1210", a: "#9B1C1C", b: "#EFE3C8", c: "#1A1210", d: "#D97A2B", e: "#F7F1E3" },
    night: { bg: "#0B1224", a: "#14254F", b: "#E9C46A", c: "#0B1224", d: "#B8862A", e: "#F3E7C6" },
    green: { bg: "#0D1F17", a: "#1E5B3E", b: "#EFE3C8", c: "#0D1F17", d: "#B23A2E", e: "#F7F1E3" },
    desert: { bg: "#3A2416", a: "#B5652B", b: "#F3E3C3", c: "#3A2416", d: "#7E1D1D", e: "#FFF6E6" },
  };
  const st = { name: K.sample || "محمد", sub: "", pal: "classic", size: "sq" };
  let cs = 12;
  function cell(ctx, x, y, col) { ctx.fillStyle = col; ctx.fillRect(x * cs, y * cs, cs, cs); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(x * cs, y * cs, cs * 0.5, cs); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x * cs + cs * 0.5, y * cs, cs * 0.12, cs); }
  function textGrid(t) {
    const o = document.createElement("canvas"), x = o.getContext("2d"), px = 34; x.font = `700 ${px}px "Reem Kufi","Readex Pro",sans-serif`; x.direction = "rtl";
    const w = Math.ceil(x.measureText(t).width) + 4, h = Math.ceil(px * 1.5); o.width = w; o.height = h;
    x.font = `700 ${px}px "Reem Kufi","Readex Pro",sans-serif`; x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle"; x.fillStyle = "#000"; x.fillText(t, w - 2, h / 2);
    const d = x.getImageData(0, 0, w, h).data, g = []; let minY = h, maxY = 0;
    for (let yy = 0; yy < h; yy++) { const row = []; for (let xx = 0; xx < w; xx++) { const on = d[(yy * w + xx) * 4 + 3] > 120; row.push(on); if (on) { minY = Math.min(minY, yy); maxY = Math.max(maxY, yy); } } g.push(row); }
    return { g: g.slice(minY, maxY + 1), w };
  }
  function draw(cv) {
    const W = 1080, H = st.size === "story" ? 1920 : st.size === "poster" ? 1350 : 1080, P = PAL[st.pal];
    cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
    const T = textGrid((st.name || "").trim() || K.sample || "محمد");
    cs = Math.max(5, Math.min(16, Math.floor((W - 140) / T.w)));
    const cols = Math.ceil(W / cs), rows = Math.ceil(H / cs);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
    // بناء الشرائط من الوسط للأطراف
    const nameH = T.g.length + 10, mid = Math.floor(rows / 2), top = mid - Math.floor(nameH / 2);
    const bands = [
      (y0, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < cols; x++) cell(ctx, x, y0 + y, y % 2 ? P.b : P.a); },
      (y0, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < cols; x++) { const m = x % 12, tip = m < 6 ? m : 11 - m; cell(ctx, x, y0 + y, y <= tip ? P.b : P.a); } },
      (y0, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < cols; x++) { const dx = Math.abs((x % 10) - 5), dy = Math.abs(y - 4), r = dx + dy; cell(ctx, x, y0 + y, r <= 1 ? P.d : r <= 3 ? P.e : r === 4 ? P.c : P.a); } },
      (y0, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < cols; x++) cell(ctx, x, y0 + y, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? P.c : P.b); },
      (y0, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < cols; x++) { const m = (x + y * 2) % 8; cell(ctx, x, y0 + y, m < 4 ? P.a : P.d); } },
    ];
    const hs = [3, 6, 9, 4, 4];
    const stack = (dir) => { let y = dir < 0 ? top - 1 : top + nameH; let i = 0; while (dir < 0 ? y > -10 : y < rows + 10) { const k = i % bands.length, h = hs[k]; const y0 = dir < 0 ? y - h + 1 : y; bands[k](y0, h); for (let x = 0; x < cols; x++) { cell(ctx, x, dir < 0 ? y0 - 1 : y0 + h, P.c); } y += dir * (h + 1); i++; } };
    stack(-1); stack(1);
    // شريط الاسم
    for (let y = 0; y < nameH; y++) for (let x = 0; x < cols; x++) cell(ctx, x, top + y, P.a);
    for (let x = 0; x < cols; x++) { cell(ctx, x, top, P.c); cell(ctx, x, top + nameH - 1, P.c); if (x % 2) { cell(ctx, x, top + 1, P.d); cell(ctx, x, top + nameH - 2, P.d); } }
    const x0 = Math.floor((cols - T.w) / 2), y0 = top + 5;
    T.g.forEach((row, yy) => row.forEach((on, xx) => { if (on) cell(ctx, x0 + xx, y0 + yy, P.e); }));
    if (st.sub.trim()) { ctx.font = `500 30px "Readex Pro",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl"; const y = (top + nameH) * cs + 46; ctx.fillStyle = "rgba(0,0,0,.55)"; const w = ctx.measureText(st.sub).width + 50; ctx.fillRect(W / 2 - w / 2, y - 26, w, 52); ctx.fillStyle = P.e; ctx.fillText(st.sub.trim(), W / 2, y); }
    ctx.font = `500 18px "Readex Pro",sans-serif`; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(W / 2 - 110, H - 44, 220, 30); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 28);
  }
  const cv = root.querySelector("canvas"), inp = root.querySelector("[name=n]"), sub = root.querySelector("[name=s]");
  let raf; const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { draw(cv); root.classList.toggle("story", st.size === "story"); }); };
  inp.addEventListener("input", () => { st.name = inp.value.slice(0, 20); redraw(); });
  sub.addEventListener("input", () => { st.sub = sub.value.slice(0, 40); redraw(); });
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-o]"); if (!b) return; const [k, v] = b.dataset.o.split(":"); st[k] = v; root.querySelectorAll(`[data-o^="${k}:"]`).forEach((x) => x.setAttribute("aria-pressed", x === b)); redraw(); });
  const blob = () => new Promise((r) => cv.toBlob(r, "image/png"));
  root.querySelector("[data-save]").onclick = async () => { const b = await blob(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "sadu.png"; document.body.appendChild(a); a.click(); a.remove(); };
  root.querySelector("[data-share]").onclick = async () => { const b = await blob(), f = new File([b], "sadu.png", { type: "image/png" }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: `${K.shareText} ${location.href}` }); else await navigator.share({ url: location.href }); } catch {} };
  redraw(); if (document.fonts) document.fonts.load('700 34px "Reem Kufi"', "محمد").then(redraw, redraw); setTimeout(redraw, 1500);
})();
