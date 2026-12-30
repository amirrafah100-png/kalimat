// نسبة الحب بين اسمين: نتيجة ثابتة لكل زوج أسماء + بطاقة متحركة للحالة
(() => {
  const G = window.__LV, root = document.querySelector("[data-lv]"); if (!G || !root) return;
  const L = G.l, cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), W = 1080, H = 1920;
  const [ia, ib] = root.querySelectorAll("input"), st = root.querySelector(".lv-st"), out = root.querySelector(".lv-out"), fr = root.querySelector(".lv-friend");
  const AR = G.lang === "ar", DIR = AR ? "rtl" : "ltr", UI = '"Readex Pro","Noto Naskh Arabic",sans-serif', NAMEF = AR ? '"Aref Ruqaa","Amiri",serif' : '"Readex Pro",sans-serif';
  let res = null, t0 = performance.now();

  const norm = (s) => s.trim().toLocaleLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "").replace(/[أإآ]/g, "ا").replace(/ة$/, "ه").replace(/ى$/, "ي").replace(/\s+/g, " ");
  function calc(a, b) {
    const [x, y] = [norm(a), norm(b)].sort();
    if (x === y) return 100;
    let h = 2166136261; for (const c of `${x}♥${y}`) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
    const r = (h >>> 0) / 4294967296;
    return Math.max(12, Math.min(99, Math.round(22 + 77 * Math.sqrt(r))));
  }
  const tierOf = (p) => (p < 40 ? 0 : p < 55 ? 1 : p < 70 ? 2 : p < 85 ? 3 : p < 95 ? 4 : 5);
  function make(a, b) {
    const p = calc(a, b), ti = tierOf(p), T = G.t[ti];
    let h = 0; for (const c of norm(a) + norm(b)) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return { a: a.trim().slice(0, 20), b: b.trim().slice(0, 20), p, ti, head: T.t, desc: T.d[h % T.d.length] };
  }

  // رسم
  const hearts = Array.from({ length: 26 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: 14 + Math.random() * 34, v: 0.25 + Math.random() * 0.6, a: 0.06 + Math.random() * 0.14, ph: Math.random() * 6 }));
  function heart(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * 0.3); ctx.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.05, x - s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x + s * 0.5, y - s * 0.05, x, y, x, y + s * 0.3); ctx.closePath(); }
  function fit(txt, w, size, font, wt = 700) { let s = size; ctx.font = `${wt} ${s}px ${font}`; while (ctx.measureText(txt).width > w && s > 36) { s -= 4; ctx.font = `${wt} ${s}px ${font}`; } return s; }
  function wrap(txt, w) { const o = []; let c = ""; for (const wd of txt.split(" ")) { const t = c ? `${c} ${wd}` : wd; if (ctx.measureText(t).width > w && c) { o.push(c); c = wd; } else c = t; } if (c) o.push(c); return o.slice(0, 4); }
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };

  function draw(now) {
    const t = (now - t0) / 1000;
    const bg = ctx.createRadialGradient(540, 760, 80, 540, 900, 1300); bg.addColorStop(0, "#5B1340"); bg.addColorStop(0.45, "#2A0A24"); bg.addColorStop(1, "#0E0410");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (const h of hearts) { const y = (h.y - (now / 16) * h.v) % (H + 80); const yy = y < -60 ? y + H + 80 : y; ctx.globalAlpha = h.a; ctx.fillStyle = "#FF7AA2"; heart(h.x + Math.sin(now / 900 + h.ph) * 18, yy, h.s); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.textAlign = "center"; ctx.direction = DIR;
    // الأسماء
    const A = res ? res.a : (ia.value.trim() || L.a), B = res ? res.b : (ib.value.trim() || L.b);
    ctx.save(); ctx.globalAlpha = res ? ease(t / 0.6) : 0.6; ctx.fillStyle = "#FFF1F5"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20;
    fit(A, 900, AR ? 110 : 96, NAMEF); ctx.fillText(A, 540, 300);
    ctx.font = `600 54px ${UI}`; ctx.fillStyle = "#FF8FB1"; ctx.fillText("❤", 540, 400);
    ctx.fillStyle = "#FFF1F5"; fit(B, 900, AR ? 110 : 96, NAMEF); ctx.fillText(B, 540, 520); ctx.restore();
    // القلب الكبير
    const beat = 1 + 0.035 * Math.max(0, Math.sin(now / 260)) * (Math.sin(now / 520) > 0 ? 1 : 0.4), sz = 560 * beat * (res ? 0.85 + 0.15 * ease(t / 0.8) : 1);
    ctx.save(); ctx.shadowColor = "rgba(255,70,130,.65)"; ctx.shadowBlur = 90;
    const hg = ctx.createLinearGradient(0, 640, 0, 640 + sz); hg.addColorStop(0, "#FF6F9C"); hg.addColorStop(1, "#C8124F");
    ctx.fillStyle = hg; heart(540, 620 + (560 - sz) / 2, sz); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(420, 760, 70, 34, -0.6, 0, 6.283); ctx.fill(); ctx.restore();
    // النسبة
    const pv = res ? Math.round(res.p * ease((t - 0.3) / 1.6)) : null;
    ctx.save(); ctx.direction = "ltr"; ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(90,0,30,.55)"; ctx.shadowBlur = 24;
    ctx.font = `800 ${res ? 190 : 150}px "Readex Pro",sans-serif`; ctx.fillText(res ? `${pv}%` : "?%", 540, 980); ctx.restore();
    // النتيجة
    if (res) {
      const a = ease((t - 1.8) / 0.6); ctx.save(); ctx.globalAlpha = a;
      ctx.font = `500 ${AR ? 46 : 42}px ${UI}`; const ls = wrap(res.desc, 800), ph = 170 + ls.length * 66, py = 1300;
      rr(90, py, 900, ph, 44); ctx.fillStyle = "rgba(20,4,18,.55)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,143,177,.45)"; ctx.stroke();
      ctx.fillStyle = "#FFB3CB"; fit(res.head, 820, 64, UI); ctx.fillText(res.head, 540, py + 95);
      ctx.fillStyle = "#FFFFFF"; ctx.font = `500 ${AR ? 46 : 42}px ${UI}`; ls.forEach((s, i) => ctx.fillText(s, 540, py + 180 + i * 66));
      ctx.restore();
    }
    ctx.globalAlpha = 0.6; ctx.fillStyle = "#FFD9E5"; ctx.font = `500 32px "Readex Pro",sans-serif`; ctx.direction = "ltr"; ctx.fillText(G.domain, 540, 1860); ctx.globalAlpha = 1;
  }

  // التحكم
  const ok = (v) => v.replace(/[^\p{L}]/gu, "").length >= 2;
  function show(a, b, scroll) {
    res = make(a, b); t0 = performance.now();
    out.hidden = false; out.querySelector("b").textContent = `${res.p}% · ${res.head}`; out.querySelector("p").textContent = res.desc;
    try { const u = new URL(location.href); u.searchParams.set("a", res.a); u.searchParams.set("b", res.b); history.replaceState(null, "", u); } catch {}
    if (scroll) cv.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function go() { const a = ia.value, b = ib.value; if (!ok(a) || !ok(b)) { st.hidden = false; st.textContent = L.need; (ok(a) ? ib : ia).focus(); return false; } st.hidden = true; fr.hidden = true; if (!res || norm(res.a) !== norm(a) || norm(res.b) !== norm(b)) show(a, b, true); else { t0 = performance.now(); cv.scrollIntoView({ behavior: "smooth", block: "start" }); } return true; }
  root.querySelector("[data-go]").onclick = go;
  [ia, ib].forEach((el, i) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); i ? (ib.blur(), go()) : ib.focus(); } }));
  const link = () => { const u = new URL(location.href); u.search = ""; u.hash = ""; if (res) { u.searchParams.set("a", res.a); u.searchParams.set("b", res.b); } return u.toString(); };
  const fname = () => `${G.file}-${res ? `${res.a}-${res.b}` : ""}`.replace(/[^\p{L}\p{N}]+/gu, "-");
  const dl = (blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${fname()}.png`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  const still = () => { t0 = performance.now() - 6000; draw(performance.now()); };
  root.querySelector("[data-img]").onclick = () => { if (!go()) return; still(); cv.toBlob((b) => b && dl(b), "image/png"); };
  root.querySelector("[data-share]").onclick = async () => {
    if (!go()) return; const txt = `${L.wa.replace("{a}", res.a).replace("{b}", res.b).replace("{p}", res.p)}\n${link()}`;
    try { still(); const b = await new Promise((r) => cv.toBlob(r, "image/png")); const f = new File([b], `${fname()}.png`, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: txt }); } catch (e) { if (e && e.name === "AbortError") return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  };
  const q = new URLSearchParams(location.search), qa = q.get("a"), qb = q.get("b");
  if (qa && qb && ok(qa) && ok(qb)) { ia.value = qa.slice(0, 20); ib.value = qb.slice(0, 20); show(qa, qb, false); fr.hidden = false; fr.textContent = L.friend; }
  const loop = (n) => { draw(n); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load(`700 80px ${NAMEF}`), document.fonts.load('800 80px "Readex Pro"')]).catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(loop));
})();
