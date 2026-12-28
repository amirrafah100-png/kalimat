// زخرفة الأسماء والخطوط: عربي + لاتيني + رموز الألعاب. كلها نص يونيكود بينسخ وبينلصق بأي مكان.
(() => {
  const Z = window.__ZK; if (!Z) return;
  const root = document.querySelector("[data-zk]"); if (!root) return;
  const inp = root.querySelector("input"), out = root.querySelector(".zk-out");
  const toastEl = document.querySelector(".toast");
  const toast = (m) => { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("on"), 1500); };
  let tab = "all";

  // ---------- لاتيني: حروف يونيكود الرياضية ----------
  const cp = String.fromCodePoint;
  const EXC = {
    italic: { h: "ℎ" },
    script: { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" },
    fraktur: { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" },
    double: { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" },
  };
  const math = (U, l, D, exc) => (s) => [...s].map((c) => {
    if (exc && exc[c]) return exc[c];
    const o = c.charCodeAt(0);
    if (o >= 65 && o <= 90) return cp(U + o - 65);
    if (o >= 97 && o <= 122) return cp(l + o - 97);
    if (D && o >= 48 && o <= 57) return cp(D + o - 48);
    return c;
  }).join("");
  const table = (up, low) => (s) => [...s].map((c) => { const o = c.charCodeAt(0); if (o >= 65 && o <= 90) return up ? [...up][o - 65] : c; if (o >= 97 && o <= 122) return [...low][o - 97]; return c; }).join("");
  const comb = (m) => (s) => [...s].map((c) => (c === " " ? c : c + m)).join("");
  const LAT = [
    math(0x1d400, 0x1d41a, 0x1d7ce), math(0x1d434, 0x1d44e, 0, EXC.italic), math(0x1d468, 0x1d482),
    math(0x1d49c, 0x1d4b6, 0, EXC.script), math(0x1d4d0, 0x1d4ea), math(0x1d504, 0x1d51e, 0, EXC.fraktur), math(0x1d56c, 0x1d586),
    math(0x1d538, 0x1d552, 0x1d7d8, EXC.double), math(0x1d5d4, 0x1d5ee, 0x1d7ec), math(0x1d608, 0x1d622), math(0x1d63c, 0x1d656),
    math(0x1d670, 0x1d68a, 0x1d7f6), math(0x24b6, 0x24d0), (s) => math(0x1f150, 0x1f150)(s.toUpperCase()), (s) => math(0x1f130, 0x1f130)(s.toUpperCase()),
    (s) => math(0x1f170, 0x1f170)(s.toUpperCase()), math(0xff21, 0xff41, 0xff10),
    table(null, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ"), table("ᗩᗷᑕᗪEᖴGᕼIᒍKᒪᗰᑎOᑭᑫᖇᔕTᑌᐯᗯ᙭Yᘔ", "ᗩᗷᑕᗪEᖴGᕼIᒍKᒪᗰᑎOᑭᑫᖇᔕTᑌᐯᗯ᙭Yᘔ"),
    table("ΛBᄃDΣFGΉIJKᄂMПӨPQЯƧƬЦVЩXYZ", "λbᄃdεfgнιjkℓмησpqяƨтцνωxуz"), table("₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ", "₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ"),
    table("ĂβČĎĔŦĞĤĨĴĶĹМŃŐРQŔŚŤÚVŴЖŶŹ", "ăβčďĕŧğĥĩĵķĺмńőρqŕśťúvŵжŷź"),
    (s) => [...table("∀ᙠƆᗡƎℲ⅁HIſ⋊˥WNOԀΌᴚS⊥∩ΛMX⅄Z", "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz")(s)].reverse().join(""),
    comb("\u0336"), comb("\u0332"), comb("\u0338"), comb("\u0353"), (s) => [...s].join(" "), (s) => [...s].join("♡"),
  ];

  // ---------- عربي: كشيدة وتشكيل زخرفي ----------
  // الحروف اللي ما بتتصل باللي بعدها
  const NOJOIN = new Set([..."اأإآدذرزوؤةءى"]);
  const isAr = (c) => /[\u0621-\u064A\u0671-\u06D3]/.test(c);
  const join = (sep) => (s) => { const a = [...s]; let r = ""; for (let i = 0; i < a.length; i++) { r += a[i]; const n = a[i + 1]; if (n && isAr(a[i]) && isAr(n) && !NOJOIN.has(a[i])) r += sep; } return r; };
  const sub = (m) => (s) => [...s].map((c) => m[c] || c).join("");
  const SUBS = { "ك": "ڪ", "ه": "ہ", "ي": "ي", "ل": "ڵ", "ن": "ڼ", "ر": "ڕ", "و": "ۆ", "ع": "ع", "ح": "ح", "ت": "ټ", "د": "ډ", "ب": "ٻ" };
  const AR = [
    join("ـ"), join("ـــ"), join("ـ͜͡ـ"), join("ـ๋͜‏ـ"), join("ـۘ͜ـ"), join("ـ۪۫ـ"), join("ـﮧـ"), join("ـ٘ـ"), join("ـ̷ـ"), join("ـ♡ـ"),
    join("ـ⁞ـ"), join("ـ۫ـ"), join("ـٰٖـ"), join("ـ̲ـ"), (s) => join("ـ")(sub(SUBS)(s)), (s) => join("ـ͜͡ـ")(sub(SUBS)(s)),
    (s) => [...s].map((c) => (isAr(c) ? c + "ٰ" : c)).join(""), (s) => [...s].map((c) => (isAr(c) ? c + "ـ" : c)).join("").replace(/ـ$/, ""),
  ];

  // ---------- أطر ورموز (ألعاب وانستا) ----------
  const WR = ["꧁༺ # ༻꧂", "★彡 # 彡★", "『#』", "◥꧁ད # ཌ꧂◤", "𓆩 # 𓆪", "▄︻デ#══━一", "✿ # ✿", "♛ # ♛", "⚡#⚡", "【#】", "ミ★ # ★彡", "꧁#꧂", "•°•.ღ # ღ.•°•", "⸙ # ⸙", "『✦』#『✦』", "ᴮᴼˢˢ ┊ #", "࿐ # ࿐", "▸#◂", "♡ # ♡", "╰‿╯ # ╰‿╯"];
  const wrap = (w, s) => w.replace("#", s);

  function build(s) {
    const txt = s.trim() || Z.sample;
    const hasAr = /[\u0600-\u06FF]/.test(txt), hasLat = /[A-Za-z]/.test(txt);
    const res = [];
    const push = (v, k) => { if (v && v !== txt && !res.some((r) => r[0] === v)) res.push([v, k]); };
    if (tab === "all" || tab === "ar") if (hasAr) AR.forEach((f) => push(f(txt), "ar"));
    if (tab === "all" || tab === "en") if (hasLat) LAT.forEach((f) => push(f(txt), "en"));
    if (tab === "all" || tab === "games") {
      const bases = hasAr ? [txt, AR[2](txt), AR[3](txt)] : [txt, LAT[3](txt), LAT[0](txt), LAT[17](txt)];
      WR.forEach((w, i) => push(wrap(w, bases[i % bases.length]), "games"));
    }
    if (!res.length) WR.forEach((w) => push(wrap(w, txt), "games"));
    out.innerHTML = "";
    res.forEach(([v]) => { const b = document.createElement("button"); b.type = "button"; b.className = "zk-i"; b.dir = "auto"; b.textContent = v; b.setAttribute("aria-label", Z.copy); out.appendChild(b); });
  }
  out.addEventListener("click", async (e) => {
    const b = e.target.closest(".zk-i"); if (!b) return;
    try { await navigator.clipboard.writeText(b.textContent); } catch { const t = document.createElement("textarea"); t.value = b.textContent; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    b.classList.add("ok"); setTimeout(() => b.classList.remove("ok"), 900); toast(Z.copied);
  });
  root.querySelectorAll("[data-ztab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.ztab; root.querySelectorAll("[data-ztab]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); build(inp.value); }));
  let t; inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => build(inp.value), 80); });
  const q = new URLSearchParams(location.search).get("n"); if (q) inp.value = q.slice(0, 40);
  build(inp.value);
})();
