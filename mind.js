// كم عمرك العقلي؟ 12 سؤال + بطاقة نتيجة للحالة
(() => {
  const G = window.__MD, root = document.querySelector("[data-md]"); if (!G || !root) return;
  const L = G.l, Q = G.q, R = G.res, cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), W = 1080, H = 1920;
  const AR = G.lang === "ar", DIR = AR ? "rtl" : "ltr", UI = '"Readex Pro","Noto Naskh Arabic",sans-serif', NAMEF = AR ? '"Aref Ruqaa","Amiri",serif' : '"Readex Pro",sans-serif';
  const sStart = root.querySelector(".md-start"), sQ = root.querySelector(".md-q"), sEnd = root.querySelector(".md-end"), nameIn = sStart.querySelector("input");
  const qT = sQ.querySelector(".md-qt"), qA = sQ.querySelector(".md-as"), bar = sQ.querySelector(".md-bar i"), cnt = sQ.querySelector(".md-n"), back = sQ.querySelector("[data-back]");
  let ans = [], i = 0, res = null, t0 = performance.now();
  const tierOf = (a) => (a <= 12 ? 0 : a <= 19 ? 1 : a <= 29 ? 2 : a <= 39 ? 3 : a <= 54 ? 4 : a <= 69 ? 5 : 6);
  const shuffle = (a, seed) => { const r = a.map((x, k) => [x, Math.sin(seed * 9.7 + k * 3.1)]); return r.sort((p, q) => p[1] - q[1]).map((p) => p[0]); };

  function ask() {
    const q = Q[i]; qT.textContent = q.q; cnt.textContent = `${i + 1} / ${Q.length}`; bar.style.width = `${(i / Q.length) * 100}%`; back.hidden = i === 0;
    qA.innerHTML = ""; shuffle(q.a, i + 1).forEach((a) => { const b = document.createElement("button"); b.type = "button"; b.className = "md-a"; b.textContent = a.t; b.onclick = () => pick(a.v, b); qA.append(b); });
    sQ.classList.remove("md-in"); void sQ.offsetWidth; sQ.classList.add("md-in");
  }
  function pick(v, b) { b.classList.add("on"); qA.querySelectorAll("button").forEach((x) => (x.disabled = true)); ans[i] = v; setTimeout(() => { i++; i < Q.length ? ask() : finish(); }, 260); }
  back.onclick = () => { if (i > 0) { i--; ask(); } };
  function finish() {
    const mean = ans.reduce((s, v) => s + v, 0) / ans.length; let h = 0; for (const c of nameIn.value) h = (h * 31 + c.codePointAt(0)) >>> 0;
    const age = Math.max(5, Math.min(90, Math.round(mean + ((h % 5) - 2))));
    show(nameIn.value.trim().slice(0, 20), age, true);
  }
  function show(name, age, scroll) {
    const T = R[tierOf(age)]; res = { name, age, t: T.t, d: T.d }; t0 = performance.now();
    sStart.hidden = true; sQ.hidden = true; sEnd.hidden = false; bar.style.width = "100%";
    sEnd.querySelector("b").textContent = `${L.your} ${age} · ${T.t}`; sEnd.querySelector("p").textContent = T.d;
    try { const u = new URL(location.href); u.search = ""; if (name) u.searchParams.set("n", name); u.searchParams.set("age", age); history.replaceState(null, "", u); } catch {}
    if (scroll) cv.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  sStart.querySelector("[data-go]").onclick = () => { ans = []; i = 0; sStart.hidden = true; sEnd.hidden = true; sQ.hidden = false; ask(); sQ.scrollIntoView({ behavior: "smooth", block: "center" }); };
  nameIn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sStart.querySelector("[data-go]").click(); } });
  sEnd.querySelector("[data-again]").onclick = () => { res = null; sEnd.hidden = true; sStart.hidden = false; const f = root.querySelector(".md-friend"); if (f) f.hidden = true; nameIn.focus(); };

  // البطاقة
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  function fit(txt, w, size, font, wt = 700) { let s = size; ctx.font = `${wt} ${s}px ${font}`; while (ctx.measureText(txt).width > w && s > 36) { s -= 4; ctx.font = `${wt} ${s}px ${font}`; } return s; }
  function wrap(txt, w) { const o = []; let c = ""; for (const wd of txt.split(" ")) { const t = c ? `${c} ${wd}` : wd; if (ctx.measureText(t).width > w && c) { o.push(c); c = wd; } else c = t; } if (c) o.push(c); return o.slice(0, 5); }
  function draw(now) {
    const t = (now - t0) / 1000;
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0B1E3A"); bg.addColorStop(0.55, "#123E5A"); bg.addColorStop(1, "#0C5A5E"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 760);
    for (let k = 0; k < 7; k++) { const r = 180 + k * 70 + ((now / 30) % 70); ctx.globalAlpha = Math.max(0, 0.22 - k * 0.03); ctx.lineWidth = 3; ctx.strokeStyle = "#7FE7E0"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke(); }
    ctx.globalAlpha = 1; const g = ctx.createRadialGradient(0, -40, 20, 0, 0, 300); g.addColorStop(0, "rgba(127,231,224,.35)"); g.addColorStop(1, "rgba(127,231,224,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 320, 0, 6.283); ctx.fill();
    ctx.restore();
    ctx.textAlign = "center"; ctx.direction = DIR; ctx.fillStyle = "#E8FBF9";
    ctx.font = `600 52px ${UI}`; ctx.fillText(L.cardTop, 540, 250);
    if (res && res.name) { ctx.save(); ctx.globalAlpha = ease(t / 0.6); ctx.fillStyle = "#FFFFFF"; fit(res.name, 900, AR ? 104 : 88, NAMEF); ctx.fillText(res.name, 540, 380); ctx.restore(); }
    const age = res ? Math.round(res.age * ease((t - 0.2) / 1.6)) : null;
    ctx.save(); ctx.direction = "ltr"; ctx.shadowColor = "rgba(127,231,224,.6)"; ctx.shadowBlur = 50; const ng = ctx.createLinearGradient(0, 600, 0, 860); ng.addColorStop(0, "#FFFFFF"); ng.addColorStop(1, "#9FF3EC");
    ctx.fillStyle = ng; ctx.font = `800 ${res ? 300 : 240}px "Readex Pro",sans-serif`; ctx.fillText(res ? String(age) : "?", 540, 860); ctx.restore();
    ctx.fillStyle = "#BDEFEA"; ctx.font = `600 48px ${UI}`; ctx.fillText(L.years, 540, 950);
    if (res) {
      const a = ease((t - 1.8) / 0.6); ctx.save(); ctx.globalAlpha = a;
      ctx.font = `500 ${AR ? 46 : 42}px ${UI}`; const ls = wrap(res.d, 800), ph = 175 + ls.length * 66, py = 1120;
      rr(90, py, 900, ph, 44); ctx.fillStyle = "rgba(4,18,30,.5)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(127,231,224,.45)"; ctx.stroke();
      ctx.fillStyle = "#9FF3EC"; fit(res.t, 820, 66, UI); ctx.fillText(res.t, 540, py + 100);
      ctx.fillStyle = "#FFFFFF"; ctx.font = `500 ${AR ? 46 : 42}px ${UI}`; ls.forEach((s, k) => ctx.fillText(s, 540, py + 185 + k * 66));
      ctx.restore();
    }
    ctx.globalAlpha = 0.6; ctx.fillStyle = "#CFF7F3"; ctx.font = `500 32px "Readex Pro",sans-serif`; ctx.direction = "ltr"; ctx.fillText(G.domain, 540, 1860); ctx.globalAlpha = 1;
  }
  const link = () => { const u = new URL(location.href); u.search = ""; u.hash = ""; if (res) { if (res.name) u.searchParams.set("n", res.name); u.searchParams.set("age", res.age); } return u.toString(); };
  const fname = () => `${G.file}-${res ? res.age : ""}`;
  const dl = (blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${fname()}.png`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  const still = () => { t0 = performance.now() - 6000; draw(performance.now()); };
  sEnd.querySelector("[data-img]").onclick = () => { if (!res) return; still(); cv.toBlob((b) => b && dl(b), "image/png"); };
  sEnd.querySelector("[data-share]").onclick = async () => {
    if (!res) return; const txt = `${L.wa.replace("{age}", res.age)}\n${link()}`;
    try { still(); const b = await new Promise((r) => cv.toBlob(r, "image/png")); const f = new File([b], `${fname()}.png`, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: txt }); } catch (e) { if (e && e.name === "AbortError") return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  };
  const q = new URLSearchParams(location.search), qa = parseInt(q.get("age"), 10);
  if (qa >= 5 && qa <= 90) {
    show((q.get("n") || "").slice(0, 20), qa, false); sEnd.hidden = true; sStart.hidden = false;
    const f = root.querySelector(".md-friend"); f.hidden = false; f.textContent = (q.get("n") ? L.friendN.replace("{n}", q.get("n").slice(0, 20)) : L.friend).replace("{age}", qa);
  }
  const loop = (n) => { draw(n); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load(`700 80px ${NAMEF}`), document.fonts.load('800 80px "Readex Pro"')]).catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(loop));
})();
