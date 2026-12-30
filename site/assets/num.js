// تحويل الأرقام إلى كلمات (التفقيط) بالعربي والتركي والإنجليزي
(() => {
  const G = window.__NW, root = document.querySelector("[data-nw]"); if (!G || !root) return;
  const L = G.l, inp = root.querySelector("input"), cur = root.querySelector("select"), out = root.querySelector(".nw-out"), st = root.querySelector(".nw-st");

  // ---------- عربي ----------
  const AR = (() => {
    const oM = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"], oF = ["", "واحدة", "اثنتان", "ثلاث", "أربع", "خمس", "ست", "سبع", "ثماني", "تسع"];
    const tens = ["", "عشرة", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], hund = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
    function u999(n, fem) {
      const h = Math.floor(n / 100), r = n % 100, w = []; if (h) w.push(hund[h]);
      if (r) {
        const t = Math.floor(r / 10), o = r % 10; let s;
        if (r < 10) s = (fem ? oF : oM)[r];
        else if (r === 10) s = fem ? "عشر" : "عشرة";
        else if (r === 11) s = fem ? "إحدى عشرة" : "أحد عشر";
        else if (r === 12) s = fem ? "اثنتا عشرة" : "اثنا عشر";
        else if (r < 20) s = `${(fem ? oF : oM)[o]} ${fem ? "عشرة" : "عشر"}`;
        else s = o ? `${o === 1 ? (fem ? "إحدى" : "واحد") : (fem ? oF : oM)[o]} و${tens[t]}` : tens[t];
        w.push(s);
      }
      return w.join(" و");
    }
    const big = [["ألف", "ألفان", "آلاف", "ألفاً"], ["مليون", "مليونان", "ملايين", "مليوناً"], ["مليار", "ملياران", "مليارات", "ملياراً"]];
    function words(n, fem) {
      if (n === 0) return "صفر";
      const parts = []; let k = 0;
      const groups = []; while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
      for (let i = groups.length - 1; i >= 0; i--) {
        const g = groups[i]; if (!g) continue;
        if (i === 0) { parts.push(u999(g, fem)); continue; }
        const B = big[i - 1], r = g % 100;
        if (g === 1) parts.push(B[0]); else if (g === 2) parts.push(B[1]);
        else if (g >= 3 && g <= 10) parts.push(`${u999(g, false)} ${B[2]}`);
        else parts.push(`${u999(g, false)} ${r >= 11 ? B[3] : B[0]}`);
      }
      return parts.join(" و");
    }
    function counted(n, c) { // c = [مفرد، مثنى، جمع، منصوب، مؤنث؟]
      const r = n % 100;
      if (n === 1) return `${c[0]} ${c[4] ? "واحدة" : "واحد"}`;
      if (n === 2) return c[1];
      let w = words(n, c[4]);
      if (r === 0) w = w.replace(/(ألف|مليون|مليار)ان$/, "$1ا").replace(/(ألف|مليون|مليار)اً$/, "$1");
      return `${w} ${r >= 3 && r <= 10 ? c[2] : r >= 11 && r <= 99 ? c[3] : c[0]}`;
    }
    return { words, counted };
  })();

  // ---------- تركي ----------
  const TR = (() => {
    const b = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], o = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"], big = ["", "bin", "milyon", "milyar"];
    const u = (n) => { const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), x = n % 10, w = []; if (h) w.push(h === 1 ? "yüz" : `${b[h]} yüz`); if (t) w.push(o[t]); if (x) w.push(b[x]); return w.join(" "); };
    function words(n) { if (n === 0) return "sıfır"; const g = []; while (n > 0) { g.push(n % 1000); n = Math.floor(n / 1000); } const w = []; for (let i = g.length - 1; i >= 0; i--) { if (!g[i]) continue; w.push(i === 1 && g[i] === 1 ? "bin" : `${u(g[i])}${big[i] ? " " + big[i] : ""}`); } return w.join(" "); }
    return { words };
  })();

  // ---------- إنجليزي ----------
  const EN = (() => {
    const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], t = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"], big = ["", "thousand", "million", "billion"];
    const u = (n) => { const h = Math.floor(n / 100), r = n % 100, w = []; if (h) w.push(`${a[h]} hundred`); if (r) w.push(r < 20 ? a[r] : `${t[Math.floor(r / 10)]}${r % 10 ? "-" + a[r % 10] : ""}`); return w.join(" "); };
    function words(n) { if (n === 0) return "zero"; const g = []; while (n > 0) { g.push(n % 1000); n = Math.floor(n / 1000); } const w = []; for (let i = g.length - 1; i >= 0; i--) if (g[i]) w.push(`${u(g[i])}${big[i] ? " " + big[i] : ""}`); return w.join(" "); }
    return { words };
  })();

  const cap = (s) => s.charAt(0).toLocaleUpperCase(G.lang === "tr" ? "tr" : "en") + s.slice(1);
  function parse() {
    let v = inp.value.trim().replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫]/g, ".").replace(/[\s,٬']/g, "");
    if (G.lang === "tr") { const r = inp.value.trim().replace(/\s/g, ""); v = r.includes(",") ? r.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(r) ? r.replace(/\./g, "") : r; }
    if (!/^\d{1,12}(\.\d{1,3})?$/.test(v)) return null;
    const [i, f = ""] = v.split("."); return { i: +i, f };
  }
  function run() {
    const p = parse(); out.innerHTML = ""; if (!inp.value.trim()) { st.hidden = true; return; }
    if (!p) { st.hidden = false; st.textContent = L.bad; return; } st.hidden = true;
    const C = G.cur[cur.value], dec = C.d || 0, sub = dec ? Math.round(+("0." + (p.f || "0")) * 10 ** dec) : 0, res = [];
    if (G.lang === "ar") {
      const main = C.u ? AR.counted(p.i, C.u) : AR.words(p.i, false), s2 = sub && C.s ? AR.counted(sub, C.s) : "";
      const txt = `${main}${s2 ? ` و${s2}` : ""}`;
      res.push([L.full, `فقط ${txt} لا غير`], [L.plain, txt]);
      if (!C.u && p.f) res.push([L.dec, `${AR.words(p.i, false)} فاصلة ${AR.words(+p.f, false)}`]);
    } else if (G.lang === "tr") {
      const main = TR.words(p.i), s2 = sub && C.s ? `${TR.words(sub)} ${C.s}` : "", txt = `${main}${C.u ? " " + C.u : ""}${s2 ? " " + s2 : ""}`;
      res.push([L.full, `Yalnız ${txt}`], [L.cheque, `Yalnız${txt.split(" ").map((w) => w.charAt(0).toLocaleUpperCase("tr") + w.slice(1)).join("")}`], [L.plain, txt]);
      if (!C.u && p.f) res.push([L.dec, `${TR.words(p.i)} virgül ${TR.words(+p.f)}`]);
    } else {
      const unit = C.u ? (p.i === 1 ? C.u[0] : C.u[1]) : "", sunit = C.s ? (sub === 1 ? C.s[0] : C.s[1]) : "";
      const txt = `${EN.words(p.i)}${unit ? " " + unit : ""}${sub && C.s ? ` and ${EN.words(sub)} ${sunit}` : ""}`;
      res.push([L.full, cap(txt)]);
      if (C.u) res.push([L.cheque, `${cap(EN.words(p.i))} and ${String(sub).padStart(dec, "0")}/${10 ** dec} ${C.u[1]}`]);
      if (!C.u && p.f) res.push([L.dec, `${cap(EN.words(p.i))} point ${[...p.f].map((d) => EN.words(+d)).join(" ")}`]);
    }
    for (const [h, t] of res) { const d = document.createElement("div"); d.className = "nw-r"; d.innerHTML = `<span>${h}</span><p></p><button type="button" class="rd-c">${L.copy}</button>`; d.querySelector("p").textContent = t; d.querySelector("button").onclick = (e) => navigator.clipboard.writeText(t).then(() => { e.target.textContent = L.copied; setTimeout(() => (e.target.textContent = L.copy), 1200); }); out.append(d); }
  }
  inp.addEventListener("input", run); cur.addEventListener("change", run);
  root.querySelectorAll("[data-ex]").forEach((b) => (b.onclick = () => { inp.value = b.dataset.ex; run(); }));
})();
