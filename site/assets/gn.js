// زخرفة أسماء ببجي وفري فاير
(() => {
  const mk = (A, a, ex = {}) => (s) => [...s].map((ch) => { if (ex[ch]) return ex[ch]; const c = ch.charCodeAt(0); if (c >= 65 && c <= 90) return String.fromCodePoint(A + c - 65); if (c >= 97 && c <= 122) return String.fromCodePoint(a + c - 97); return ch; }).join("");
  const SC = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ", SUP = "ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻ";
  const small = (s) => [...s].map((ch) => { const c = ch.toLowerCase().charCodeAt(0); return c >= 97 && c <= 122 ? SC[c - 97] : ch; }).join("");
  const sup = (s) => [...s].map((ch) => { const c = ch.toUpperCase().charCodeAt(0); return c >= 65 && c <= 90 ? SUP[c - 65] : ch; }).join("");
  const F = {
    bold: mk(0x1d400, 0x1d41a), boldScript: mk(0x1d4d0, 0x1d4ea), frak: mk(0x1d56c, 0x1d586), sans: mk(0x1d5d4, 0x1d5ee), italic: mk(0x1d63c, 0x1d656),
    dbl: mk(0x1d538, 0x1d552, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }), mono: mk(0x1d670, 0x1d68a), circ: mk(0x24b6, 0x24d0),
    sq: (s) => [...s.toUpperCase()].map((ch) => (/[A-Z]/.test(ch) ? String.fromCodePoint(0x1f130 + ch.charCodeAt(0) - 65) : ch)).join(""),
    sqb: (s) => [...s.toUpperCase()].map((ch) => (/[A-Z]/.test(ch) ? String.fromCodePoint(0x1f170 + ch.charCodeAt(0) - 65) : ch)).join(""),
    small, sup, plain: (s) => s,
  };
  const AR = /[\u0600-\u06FF]/;
  // تزيين الحروف العربية
  const arT = (s) => s.replace(/([\u0628-\u064A])(?=[\u0628-\u064A])/g, (m, c) => ("ادذرزوةى".includes(c) ? c : `${c}ـ`));
  const arD = (s, d) => [...s].map((c) => (/[\u0621-\u064A]/.test(c) ? c + d : c)).join("");
  const W = [
    ["꧁", "꧂"], ["『", "』"], ["么", "么"], ["亗", "亗"], ["乂", "乂"], ["×͜×", ""], ["", "ツ"], ["☬", "☬"], ["༒", "༒"], ["♛", "♛"], ["★彡", "彡★"], ["⚡", "⚡"], ["ᴳᵒᵈ×", ""], ["ᴷᴵᴺᴳ×", ""], ["ᴮᴼˢˢ", ""], ["꧁༒☬", "☬༒꧂"], ["◥꧁", "꧂◤"], ["✿", "✿"], ["❥", "❥"], ["『ᴾᴿᴼ』", ""], ["☠", "☠"], ["⦇", "⦈"], ["▄︻デ", "══━一"], ["ㄨ", "ㄨ"], ["Ɀ", ""], ["╰‿╯", ""], ["ঔৣ", "ঔৣ"], ["࿐", ""], ["", "࿐"], ["ʚ", "ɞ"],
  ];
  const WG = [["ʚ", "ɞ"], ["❀", "❀"], ["♡", "♡"], ["✿", "✿"], ["ᥫ᭡", ""], ["꒰", "꒱"], ["⋆", "⋆"], ["🎀", "🎀"], ["Ꮚ", ""], ["♛", ""], ["『ǫᴜᴇᴇɴ』", ""], ["ᴾʳⁱⁿᶜᵉˢˢ", ""]];
  function variants(name, opt = {}) {
    const s = name.trim(); if (!s) return [];
    const out = new Set(), wr = opt.girl ? [...WG, ...W] : W;
    if (AR.test(s)) {
      const bases = [s, arT(s), arD(s, "ۣۜ"), arD(s, "ٰ"), arD(arT(s), "ۣ"), `${arT(s)}ـ`, s.split("").join(" ")];
      wr.forEach(([a, b], i) => { out.add(`${a}${bases[i % 4]}${b}`.trim()); if (i % 3 === 0) out.add(`${a}${bases[(i + 1) % 4]}${b}`.trim()); });
      for (const x of bases) out.add(x);
      for (const x of [`ﮩ٨ـ${s}ﮩ٨ـ`, `༺${s}༻`, `⊱${arT(s)}⊰`, `【${s}】`, `•${arT(s)}•`, `「${s}」`, `‹${s}›`, `☆${arT(s)}☆`]) out.add(x);
    } else {
      const fs = ["boldScript", "frak", "dbl", "bold", "sans", "italic", "mono", "small", "sup", "sq", "sqb", "circ", "plain"];
      for (let i = 0; i < wr.length; i++) { const f = F[fs[i % fs.length]]; out.add(`${wr[i][0]}${f(s)}${wr[i][1]}`.trim()); }
      for (const f of fs) out.add(F[f](s));
      for (let i = 0; i < fs.length; i++) { const [a, b] = wr[(i * 7 + 3) % wr.length]; out.add(`${a}${F[fs[i]](s)}${b}`.trim()); }
    }
    return [...out].filter(Boolean);
  }
  const len = (x) => [...x].length;
  if (typeof module !== "undefined") { module.exports = { variants, len }; return; }

  const G = window.__GN; const root = document.querySelector("[data-gn]"); if (!G || !root) return;
  const L = G.l, inp = root.querySelector("input"), out = root.querySelector(".gn-out"), girl = root.querySelector("[data-girl]");
  const toast = (b) => { const o = b.querySelector("small").textContent; b.querySelector("small").textContent = L.copied; b.classList.add("ok"); setTimeout(() => { b.querySelector("small").textContent = o; b.classList.remove("ok"); }, 1300); };
  async function copy(t, b) { try { await navigator.clipboard.writeText(t); } catch { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } if (b) toast(b); }
  function render() {
    const v = variants(inp.value, { girl: girl && girl.getAttribute("aria-pressed") === "true" });
    out.innerHTML = ""; if (!v.length) return;
    for (const x of v) { const b = document.createElement("button"); b.type = "button"; b.className = "gn-i" + (len(x) > G.max ? " long" : ""); b.innerHTML = `<span></span><small></small>`; b.firstChild.textContent = x; b.lastChild.textContent = len(x) > G.max ? L.long.replace("{n}", len(x)) : L.copy; b.addEventListener("click", () => copy(x, b)); out.appendChild(b); }
  }
  let t; inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 150); });
  if (girl) girl.addEventListener("click", () => { girl.setAttribute("aria-pressed", girl.getAttribute("aria-pressed") !== "true"); render(); });
  root.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => { inp.value = b.dataset.ex; render(); inp.scrollIntoView({ behavior: "smooth", block: "center" }); }));
  const inv = root.querySelector("[data-inv]"); if (inv) inv.addEventListener("click", () => copy("ㅤ", inv));
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-gc]"); if (b) copy(b.dataset.gc, b); });
  const q = new URLSearchParams(location.search).get("n"); inp.value = q ? q.slice(0, 20) : G.ex; render();
})();
