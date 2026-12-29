// أدوات اللغة بالذكاء الاصطناعي: إعراب، تشكيل، تدقيق، إعادة صياغة، تحليل الجملة، تلخيص
(() => {
  const G = window.__LT, root = document.querySelector("[data-lt]"); if (!G || !root) return;
  const L = G.l, mode = root.dataset.lt, $ = (s) => root.querySelector(s);
  const ta = $("textarea"), go = $("[data-go]"), out = $(".lt-out"), st = $(".lt-st"), left = $(".lt-left");
  let style = "simple";
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const day = new Date().toISOString().slice(0, 10), LIM = 30;
  const used = () => { try { const o = JSON.parse(localStorage.getItem("lt_used") || "{}"); return o.d === day ? o.n : 0; } catch { return 0; } };
  const bump = () => { try { localStorage.setItem("lt_used", JSON.stringify({ d: day, n: used() + 1 })); } catch {} showLeft(); };
  const showLeft = () => { left.textContent = L.left.replace("{n}", Math.max(0, LIM - used())); };
  showLeft();
  const cnt = $(".lt-count"), max = +ta.maxLength; const upd = () => { cnt.textContent = `${ta.value.length}/${max}`; }; ta.addEventListener("input", upd); upd();
  root.addEventListener("click", (e) => {
    const s = e.target.closest("[data-style]"); if (s) { style = s.dataset.style; root.querySelectorAll("[data-style]").forEach((x) => x.setAttribute("aria-pressed", x === s)); }
    const x = e.target.closest("[data-ex]"); if (x) { ta.value = x.textContent; upd(); ta.focus(); }
    const c = e.target.closest("[data-copy]"); if (c) { const t = c.dataset.copy === "all" ? out.dataset.copy : c.closest(".lt-card").querySelector(".lt-txt").innerText; navigator.clipboard.writeText(t).then(() => { const o = c.textContent; c.textContent = L.copied; setTimeout(() => (c.textContent = o), 1500); }).catch(() => {}); }
  });
  const copyBtn = (all) => `<button type="button" class="lt-copy" data-copy="${all ? "all" : "one"}">${esc(L.copy)}</button>`;
  const render = (d) => {
    out.hidden = false;
    if (mode === "irab" || mode === "parse") {
      if (!d.rows || !d.rows.length) { out.innerHTML = `<p class="calc-err">${esc(d.note || L.empty)}</p>`; return; }
      out.dataset.copy = (d.text ? d.text + "\n\n" : "") + d.rows.map((r) => `${r.w}: ${r.i}`).join("\n") + (d.note ? `\n${d.note}` : "");
      out.innerHTML = `${mode === "irab" && d.text ? `<div class="lt-card tk lt-voc"><small>${esc(L.voweled)}</small><p class="lt-txt">${esc(d.text)}</p>${copyBtn()}</div>` : ""}<div class="lt-rows">${d.rows.map((r) => `<div class="lt-row"><b>${esc(r.w)}</b><span>${esc(r.i)}</span></div>`).join("")}</div>${d.note ? `<p class="lt-note">${esc(d.note)}</p>` : ""}<div class="lt-actions">${copyBtn(true)}</div>`;
    } else if (mode === "proof") {
      out.dataset.copy = d.text || "";
      out.innerHTML = `<div class="lt-card"><p class="lt-txt">${esc(d.text)}</p>${copyBtn()}</div>${d.fixes && d.fixes.length ? `<h3>${esc(L.fixes.replace("{n}", d.fixes.length))}</h3><ul class="lt-fixes">${d.fixes.map((f) => `<li><del>${esc(f.from)}</del><ins>${esc(f.to)}</ins><small>${esc(f.why)}</small></li>`).join("")}</ul>` : `<p class="lt-note">${esc(L.noErr)}</p>`}`;
    } else if (mode === "para") {
      out.innerHTML = (d.items || []).map((t, i) => `<div class="lt-card"><small>${esc(L.ver.replace("{n}", i + 1))}</small><p class="lt-txt">${esc(t)}</p>${copyBtn()}</div>`).join("");
    } else {
      out.dataset.copy = d.text || "";
      out.innerHTML = `<div class="lt-card${mode === "tashkeel" ? " tk" : ""}"><p class="lt-txt">${esc(d.text)}</p>${copyBtn()}</div>`;
    }
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  go.addEventListener("click", async () => {
    const text = ta.value.trim(); if (text.length < 2) { ta.focus(); return; }
    if (used() >= LIM) { st.hidden = false; st.textContent = L.limit; return; }
    if (!G.ep) { st.hidden = false; st.textContent = L.err; return; }
    go.disabled = true; st.hidden = false; st.textContent = L.wait; out.hidden = true;
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 45000);
    try {
      const r = await fetch(G.ep.replace(/\/$/, "") + "/lang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, text, lang: G.lang, style }), signal: ac.signal });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "server");
      bump(); st.hidden = true; render(d);
    } catch (e) { st.textContent = e.message === "limit" ? L.limit : L.err; }
    clearTimeout(tm); go.disabled = false;
  });
})();
