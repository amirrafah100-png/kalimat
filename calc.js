// الحاسبات: العمر، تحويل التاريخ، كتلة الجسم، وعدّادات «كم باقي» (كل شي داخل المتصفح)
(() => {
  const X = window.__CALC; if (!X) return;
  const L = X.l, LANG = X.lang, $ = (s, r = document) => r.querySelector(s), DAY = 86400000;
  const loc = (o) => { try { return new Intl.DateTimeFormat(`${LANG === "ar" ? "ar-SA" : LANG}-u-ca-islamic-umalqura-nu-latn`, { timeZone: "UTC", ...o }); } catch { return null; } };
  const gfmt = (o) => new Intl.DateTimeFormat(`${LANG === "ar" ? "ar" : LANG}-u-nu-latn`, { timeZone: "UTC", ...o });
  const HN = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", day: "numeric", month: "numeric", year: "numeric" });
  const toH = (ms) => { const p = Object.fromEntries(HN.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { y: +String(p.year).replace(/\D/g, ""), m: +p.month, d: +p.day }; };
  const hKey = (h) => h.y * 400 + h.m * 32 + h.d;
  function fromH(y, m, d) {
    let ms = Math.floor((Date.UTC(622, 6, 16) + ((y - 1) * 354.36707 + (m - 1) * 29.5306 + (d - 1)) * DAY) / DAY) * DAY;
    for (let i = 0; i < 6; i++) { const h = toH(ms), diff = (y - h.y) * 354.367 + (m - h.m) * 29.53 + (d - h.d); if (Math.abs(diff) < 0.5) break; ms += Math.round(diff) * DAY; }
    for (let k = -3; k <= 3; k++) { const h = toH(ms + k * DAY); if (h.y === y && h.m === m && h.d === d) return ms + k * DAY; }
    return null; // اليوم غير موجود (مثلًا 30 في شهر 29 يومًا)
  }
  const hLong = (ms) => { const f = loc({ day: "numeric", month: "long", year: "numeric" }); return f ? f.format(new Date(ms)) : ""; };
  const gLong = (ms) => gfmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(ms));
  const todayUTC = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const nf = (n) => n.toLocaleString(LANG === "ar" ? "ar-u-nu-latn" : LANG);
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));
  const hMonths = Array.from({ length: 12 }, (_, i) => { const ms = fromH(1448, i + 1, 10); const f = loc({ month: "long" }); return f ? f.format(new Date(ms)) : String(i + 1); });
  const gMonths = Array.from({ length: 12 }, (_, i) => gfmt({ month: "long" }).format(new Date(Date.UTC(2027, i, 10))));
  const opts = (a, b, sel, names, desc) => { let s = ""; for (let k = a; k <= b; k++) { const i = desc ? a + b - k : k; s += `<option value="${i}"${i === sel ? " selected" : ""}>${names ? names[i - 1] : i}</option>`; } return s; };

  // ---------- حاسبة العمر ----------
  const age = $("[data-age]");
  if (age) {
    const cal = { v: "g" }, D = age.querySelector("[name=d]"), M = age.querySelector("[name=m]"), Y = age.querySelector("[name=y]"), out = age.querySelector(".calc-out");
    const nowH = toH(todayUTC()), nowY = new Date().getFullYear();
    const fillSel = () => { const g = cal.v === "g"; D.innerHTML = opts(1, g ? 31 : 30, +D.value || 1); M.innerHTML = opts(1, 12, +M.value || 1, g ? gMonths : hMonths); Y.innerHTML = g ? opts(1920, nowY, 1995, null, true) : opts(1340, nowH.y, 1415, null, true); };
    age.addEventListener("click", (e) => { const b = e.target.closest("[data-cal]"); if (!b) return; cal.v = b.dataset.cal; age.querySelectorAll("[data-cal]").forEach((x) => x.setAttribute("aria-pressed", x === b)); D.value = ""; M.value = ""; Y.value = ""; fillSel(); });
    fillSel();
    age.querySelector("[data-go]").addEventListener("click", () => {
      let b = cal.v === "g" ? Date.UTC(+Y.value, +M.value - 1, +D.value) : fromH(+Y.value, +M.value, +D.value);
      if (b == null || (cal.v === "g" && new Date(b).getUTCDate() !== +D.value)) { out.hidden = false; out.innerHTML = `<p class="calc-err">${L.badDate}</p>`; return; }
      const t = todayUTC(); if (b > t) { out.hidden = false; out.innerHTML = `<p class="calc-err">${L.future}</p>`; return; }
      const bd = new Date(b), td = new Date(t); let y = td.getUTCFullYear() - bd.getUTCFullYear(), m = td.getUTCMonth() - bd.getUTCMonth(), d = td.getUTCDate() - bd.getUTCDate();
      if (d < 0) { m--; d += new Date(Date.UTC(td.getUTCFullYear(), td.getUTCMonth(), 0)).getUTCDate(); } if (m < 0) { y--; m += 12; }
      const hb = toH(b), ht = toH(t); let hy = ht.y - hb.y; if (ht.m < hb.m || (ht.m === hb.m && ht.d < hb.d)) hy--;
      const days = Math.round((t - b) / DAY);
      let nb = Date.UTC(td.getUTCFullYear(), bd.getUTCMonth(), bd.getUTCDate()); if (nb < t) nb = Date.UTC(td.getUTCFullYear() + 1, bd.getUTCMonth(), bd.getUTCDate()); const left = Math.round((nb - t) / DAY);
      const wd = gfmt({ weekday: "long" }).format(bd);
      out.hidden = false;
      out.innerHTML = `<div class="calc-big"><b>${nf(y)}</b><span>${L.years}</span><b>${nf(m)}</b><span>${L.months}</span><b>${nf(d)}</b><span>${L.days}</span></div>
<ul class="calc-list"><li><span>${L.hAge}</span><b>${fill(L.hAgeV, { n: nf(hy) })}</b></li><li><span>${L.born}</span><b>${gLong(b)}</b></li><li><span>${L.bornH}</span><b>${hLong(b)}</b></li><li><span>${L.totDays}</span><b>${nf(days)}</b></li><li><span>${L.totWeeks}</span><b>${nf(Math.floor(days / 7))}</b></li><li><span>${L.totHours}</span><b>${nf(days * 24)}</b></li><li><span>${L.next}</span><b>${left === 0 ? L.today : fill(L.nextV, { n: nf(left), w: gfmt({ weekday: "long" }).format(new Date(nb)) })}</b></li></ul>
<button type="button" class="calc-share" data-share>${L.share}</button>`;
      out.querySelector("[data-share]").onclick = async () => { const txt = fill(L.shareAge, { y, m, d, n: nf(days) }) + "\n" + location.href; if (navigator.share) { try { await navigator.share({ text: txt }); } catch {} } else { try { await navigator.clipboard.writeText(txt); out.querySelector("[data-share]").textContent = L.copied; } catch {} } };
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  // ---------- تحويل التاريخ ----------
  const conv = $("[data-conv]");
  if (conv) {
    let dir = "g2h"; const D = conv.querySelector("[name=d]"), M = conv.querySelector("[name=m]"), Y = conv.querySelector("[name=y]"), out = conv.querySelector(".calc-out");
    const t = todayUTC(), th = toH(t);
    const setDir = (v) => { dir = v; conv.querySelectorAll("[data-dir]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.dir === v)); const g = v === "g2h"; D.innerHTML = opts(1, g ? 31 : 30, g ? new Date(t).getUTCDate() : th.d); M.innerHTML = opts(1, 12, g ? new Date(t).getUTCMonth() + 1 : th.m, g ? gMonths : hMonths); Y.innerHTML = g ? opts(1900, 2077, new Date(t).getUTCFullYear()) : opts(1318, 1500, th.y); run(); };
    const run = () => {
      let ms; if (dir === "g2h") { ms = Date.UTC(+Y.value, +M.value - 1, +D.value); if (new Date(ms).getUTCDate() !== +D.value) { out.innerHTML = `<p class="calc-err">${L.badDate}</p>`; return; } }
      else { ms = fromH(+Y.value, +M.value, +D.value); if (ms == null) { out.innerHTML = `<p class="calc-err">${L.badDateH}</p>`; return; } }
      out.innerHTML = `<p class="calc-res">${dir === "g2h" ? hLong(ms) : gLong(ms)}</p><p class="calc-sub">${dir === "g2h" ? gLong(ms) : hLong(ms)}</p><p class="calc-note">${L.convNote}</p>`;
    };
    conv.addEventListener("click", (e) => { const b = e.target.closest("[data-dir]"); if (b) setDir(b.dataset.dir); });
    for (const s of [D, M, Y]) s.addEventListener("change", run);
    setDir(conv.dataset.start || "g2h");
  }

  // ---------- كتلة الجسم ----------
  const bmi = $("[data-bmi]");
  if (bmi) {
    const Hh = bmi.querySelector("[name=h]"), Ww = bmi.querySelector("[name=w]"), out = bmi.querySelector(".calc-out");
    const run = () => {
      const h = +Hh.value / 100, w = +Ww.value; if (!(h > 0.9 && h < 2.5 && w > 20 && w < 350)) { out.hidden = true; return; }
      const v = w / (h * h), cats = L.bmiCats; const i = v < 18.5 ? 0 : v < 25 ? 1 : v < 30 ? 2 : v < 35 ? 3 : v < 40 ? 4 : 5;
      const lo = 18.5 * h * h, hi = 24.9 * h * h, pos = Math.max(0, Math.min(100, (v - 15) / 25 * 100));
      out.hidden = false; out.dataset.cat = i;
      out.innerHTML = `<div class="bmi-v"><b>${v.toFixed(1)}</b><span>${cats[i]}</span></div>
<div class="bmi-bar"><i style="inset-inline-start:${pos}%"></i></div><div class="bmi-lbl"><span>18.5</span><span>25</span><span>30</span><span>35</span><span>40</span></div>
<ul class="calc-list"><li><span>${L.ideal}</span><b>${fill(L.idealV, { a: lo.toFixed(1), b: hi.toFixed(1) })}</b></li></ul>`;
    };
    for (const i of [Hh, Ww]) i.addEventListener("input", run);
  }

  // ---------- عدّادات «كم باقي» ----------
  const cd = $("[data-cd]");
  if (cd) {
    const kind = cd.dataset.cd, now = Date.now(), t = todayUTC(), th = toH(t);
    const target = (() => {
      if (kind === "newyear") return Date.UTC(new Date().getFullYear() + 1, 0, 1);
      const [m, d] = { ramadan: [9, 1], fitr: [10, 1], adha: [12, 10], qadr: [9, 27] }[kind];
      let ms = fromH(th.y, m, d); if (ms == null || ms + DAY <= t) ms = fromH(th.y + 1, m, d); return ms;
    })();
    const local = (ms) => { const d = new Date(ms); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); };
    const T = local(target) - (kind === "qadr" ? 0 : 0);
    cd.querySelector(".cd-date").textContent = gLong(target);
    const hd = cd.querySelector(".cd-hdate"); if (hd) hd.textContent = kind === "newyear" ? hLong(target) : hLong(target);
    const box = cd.querySelector(".cd-box");
    const tick = () => {
      const diff = T - Date.now();
      if (diff <= 0 && diff > -DAY) { box.innerHTML = `<p class="cd-now">${L.cdNow}</p>`; return; }
      const s = Math.max(0, Math.floor(diff / 1000)); const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      box.innerHTML = v.map((n, i) => `<div><b>${String(n).padStart(i ? 2 : 1, "0")}</b><span>${L.cdU[i]}</span></div>`).join("");
    };
    tick(); setInterval(tick, 1000);
  }
})();
