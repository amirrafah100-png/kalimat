// تفسير الأحلام + اسمك بالإنجليزي (عبر خدمة الذكاء الاصطناعي /lang)
(() => {
  const G = window.__DR; if (!G) return;
  const L = G.l, esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const call = async (mode, text, style) => {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 45000);
    try { const r = await fetch(G.ep.replace(/\/$/, "") + "/lang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, text, lang: G.lang, style }), signal: ac.signal }); const d = await r.json().catch(() => ({})); return r.ok ? d : { error: d.error || "err" }; }
    catch { return { error: "err" }; } finally { clearTimeout(to); }
  };
  const copy = (btn, text) => navigator.clipboard.writeText(text).then(() => { const o = btn.innerHTML; btn.textContent = L.copied; setTimeout(() => (btn.innerHTML = o), 1400); }).catch(() => {});
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-copy]"); if (b && !b.closest("[data-dr]")) copy(b.querySelector("small") || b, b.dataset.copy); });

  // ===== تفسير الأحلام =====
  const root = document.querySelector("[data-dr]");
  if (root && G.mode === "dream") {
    const ta = root.querySelector("textarea"), go = root.querySelector("[data-go]"), out = root.querySelector(".dr-out"), left = root.querySelector(".dr-left");
    let st = root.querySelector("[data-st]").dataset.st;
    const day = new Date().toISOString().slice(0, 10), LIM = 10;
    const used = () => { try { const o = JSON.parse(localStorage.getItem("dr_used") || "{}"); return o.d === day ? o.n : 0; } catch { return 0; } };
    const bump = () => { try { localStorage.setItem("dr_used", JSON.stringify({ d: day, n: used() + 1 })); } catch {} show(); };
    const show = () => { left.textContent = L.left.replace("{n}", Math.max(0, LIM - used())); }; show();
    root.addEventListener("click", (e) => { const s = e.target.closest("[data-st]"); if (s) { st = s.dataset.st; root.querySelectorAll("[data-st]").forEach((x) => x.setAttribute("aria-pressed", x === s)); } });
    go.onclick = async () => {
      const text = ta.value.trim(); out.hidden = false;
      if (text.length < 15) { out.innerHTML = `<p class="calc-err">${esc(L.short)}</p>`; return; }
      if (used() >= LIM) { out.innerHTML = `<p class="calc-err">${esc(L.limit)}</p>`; return; }
      go.disabled = true; out.innerHTML = `<p class="dr-wait">${esc(L.wait)}</p>`;
      const d = await call("dream", text, st); go.disabled = false;
      if (d.error || !d.summary) { out.innerHTML = `<p class="calc-err">${esc(d.error === "limit" ? L.limit : L.err)}</p>`; return; }
      bump();
      const plain = `${d.summary}\n\n${(d.symbols || []).map((x) => `• ${x.s}: ${x.m}`).join("\n")}${d.advice ? `\n\n${d.advice}` : ""}`;
      out.innerHTML = `<div class="dr-card"><h3>${esc(L.out.sum)}</h3><p>${esc(d.summary)}</p>${(d.symbols || []).length ? `<h3>${esc(L.out.sym)}</h3><ul>${d.symbols.map((x) => `<li><b>${esc(x.s)}</b>: ${esc(x.m)}</li>`).join("")}</ul>` : ""}${d.advice ? `<h3>${esc(L.out.adv)}</h3><p>${esc(d.advice)}</p>` : ""}<div class="dr-acts"><button type="button" class="lt-copy" data-c>${esc(L.copy)}</button><button type="button" class="lt-copy" data-s>${esc(L.share)}</button></div></div>`;
      out.querySelector("[data-c]").onclick = (ev) => copy(ev.currentTarget, plain);
      out.querySelector("[data-s]").onclick = async () => { const t = `${plain}\n\n${location.href.split("#")[0]}`; try { if (navigator.share) return await navigator.share({ text: t }); } catch { return; } location.href = `https://wa.me/?text=${encodeURIComponent(t)}`; };
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  // ===== اسمك بالإنجليزي =====
  const lat = document.querySelector("[data-lat]");
  if (lat) {
    const inp = lat.querySelector("input"), go = lat.querySelector("[data-go]"), out = lat.querySelector(".lat-out");
    const norm = (s) => s.trim().replace(/[\u064B-\u0652\u0640]/g, "").replace(/\s+/g, "").replace(/[أإآ]/g, "ا").replace(/ة$/, "ه").replace(/ى$/, "ي");
    const render = (main, alts, link, ai) => { out.hidden = false; out.innerHTML = `<div class="lat-main"><small>${esc(L.main)}</small><b dir="ltr">${esc(main)}</b><button type="button" class="lt-copy" data-copy="${esc(main)}">${esc(L.copy)}</button></div>${alts.length ? `<p class="mk-l">${esc(L.alts)}</p><div class="lat-alts" dir="ltr">${alts.map((a) => `<button type="button" data-copy="${esc(a)}">${esc(a)}</button>`).join("")}</div>` : ""}${link ? `<a class="lat-more" href="${link}">${esc(L.fancy)} ←</a>` : ""}${ai ? `<p class="calc-note">${esc(L.ai)}</p>` : ""}<p class="calc-note">${esc(L.note)}</p>`; };
    const run = async () => {
      const raw = inp.value.trim(); if (raw.length < 2) return;
      const whole = G.names[norm(raw)]; if (whole) { render(whole[0], whole[1], whole[2], false); return; }
      const words = raw.split(/\s+/), hit = words.map((w) => G.names[norm(w)]);
      if (hit.every(Boolean)) { const main = hit.map((h) => h[0]).join(" "); render(main, words.length === 1 ? hit[0][1] : [], words.length === 1 ? hit[0][2] : null, false); return; }
      go.disabled = true; out.hidden = false; out.innerHTML = `<p class="dr-wait">${esc(L.wait)}</p>`;
      const d = await call("latin", raw); go.disabled = false;
      if (d.error || !(d.items || []).length) { out.innerHTML = `<p class="calc-err">${esc(L.err)}</p>`; return; }
      render(d.items[0], d.items.slice(1, 5), null, true);
    };
    go.onclick = run; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
  }
})();
