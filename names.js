// معاني الأسماء: نسخ الدلع والزخرفة + بحث سريع في صفحة القائمة
(() => {
  const done = window.__NMC || "✓";
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]"); if (!b || b.closest("[data-dr]")) return;
    navigator.clipboard.writeText(b.dataset.copy).then(() => { const el = b.querySelector("small") || b, o = el.innerHTML; el.textContent = done; setTimeout(() => (el.innerHTML = o), 1300); }).catch(() => {});
  });
  const f = document.querySelector("[data-nm]"); if (!f) return;
  const inp = f.querySelector("input"), hits = f.querySelector(".nm-hits"), none = f.querySelector(".calc-note");
  const norm = (s) => s.trim().toLocaleLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "").replace(/[أإآ]/g, "ا").replace(/ة$/, "ه").replace(/ى$/, "ي").replace(/ı/g, "i").replace(/\s+/g, "");
  const seen = new Set(), all = [...document.querySelectorAll(".nm-all a")].filter((a) => !seen.has(a.href) && seen.add(a.href)).map((a) => [norm(a.textContent), a]);
  inp.addEventListener("input", () => {
    const q = norm(inp.value); hits.innerHTML = ""; none.hidden = true; if (!q) return;
    const r = all.filter(([k]) => k.startsWith(q)).concat(all.filter(([k]) => !k.startsWith(q) && k.includes(q))).slice(0, 12);
    if (!r.length) { none.hidden = false; return; }
    r.forEach(([, a]) => { const c = a.cloneNode(true); hits.append(c); });
  });
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { const a = hits.querySelector("a"); if (a) location.href = a.href; } });
})();
