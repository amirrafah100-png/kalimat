// البطاقة الجماعية: الكل بيكتب كلمة على نفس البطاقة (تخزين على خادم الموقع)
(() => {
  const G = window.__GB; if (!G) return;
  const L = G.l, $ = (s, r = document) => r.querySelector(s), EP = (G.ep || "").replace(/\/$/, "");
  const api = async (op, body) => { const ac = new AbortController(); setTimeout(() => ac.abort(), 15000); const r = await fetch(`${EP}/board/${op}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ac.signal }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "server"); return d; };
  const errMsg = (e) => L.err[e.message] || L.err.server;
  const COLORS = ["sun", "rose", "mint", "sky", "lav", "peach"];
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] || "");

  // ---------- صفحة الإنشاء ----------
  const mk = $("[data-gb-make]");
  if (mk) {
    let occ = mk.dataset.occ || "birthday";
    const F = (n) => mk.querySelector(`[name="${n}"]`);
    const setTitle = () => { const to = F("to").value.trim(); if (!F("title").dataset.touched) F("title").value = to ? fill(G.occ[occ].title, { n: to }) : ""; };
    mk.addEventListener("click", (e) => { const b = e.target.closest("[data-gb-occ]"); if (!b) return; occ = b.dataset.gbOcc; mk.querySelectorAll("[data-gb-occ]").forEach((x) => x.setAttribute("aria-pressed", x === b)); setTitle(); });
    F("to").addEventListener("input", setTitle); F("title").addEventListener("input", () => (F("title").dataset.touched = "1"));
    const out = mk.querySelector(".gb-out"), st = mk.querySelector(".gb-st"), go = mk.querySelector("[data-gb-go]");
    go.addEventListener("click", async () => {
      const to = F("to").value.trim(); if (!to) { F("to").focus(); return; }
      go.disabled = true; st.hidden = false; st.textContent = L.creating;
      try {
        const d = await api("new", { to, title: F("title").value.trim() || fill(G.occ[occ].title, { n: to }), from: F("from").value.trim(), occ, lang: G.lang });
        const base = `${location.origin}${G.view}#${d.id}`, own = `${base}.${d.key}`;
        try { const my = JSON.parse(localStorage.getItem("gb_mine") || "[]"); my.unshift({ id: d.id, key: d.key, to, t: Date.now() }); localStorage.setItem("gb_mine", JSON.stringify(my.slice(0, 20))); } catch {}
        out.querySelector("[data-gb-friends]").value = base; out.querySelector("[data-gb-own]").value = own;
        out.querySelector("[data-gb-wa]").href = "https://wa.me/?text=" + encodeURIComponent(`${fill(L.invite, { n: to })}\n${base}`);
        out.querySelector("[data-gb-open]").href = own;
        out.hidden = false; st.hidden = true; out.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (e) { st.textContent = errMsg(e); }
      go.disabled = false;
    });
    mk.addEventListener("click", async (e) => { const c = e.target.closest("[data-gb-copy]"); if (!c) return; const inp = c.parentElement.querySelector("input"); try { await navigator.clipboard.writeText(inp.value); c.textContent = L.copied; } catch { inp.select(); } });
  }

  // ---------- صفحة البطاقة ----------
  const vw = $("[data-gb-view]");
  if (vw) (async () => {
    const [id, key] = location.hash.slice(1).split(".");
    const wall = vw.querySelector(".gb-wall"), head = vw.querySelector(".gb-head");
    let owner = false;
    const render = (b) => {
      owner = !!b.owner; vw.dataset.occ = b.occ || "birthday"; document.title = `${b.title} | ${document.title.split("|").pop().trim()}`;
      head.querySelector("h1").textContent = b.title || fill(L.forN, { n: b.to });
      head.querySelector(".gb-sub").textContent = [b.from ? fill(L.fromN, { n: b.from }) : "", fill(L.count, { n: b.items.length })].filter(Boolean).join(" ・ ");
      wall.innerHTML = ""; if (!b.items.length) { const p = document.createElement("p"); p.className = "gb-empty"; p.textContent = L.empty; wall.appendChild(p); }
      b.items.forEach((it, i) => {
        const n = document.createElement("figure"); n.className = "gb-note"; n.dataset.c = COLORS.includes(it.c) ? it.c : COLORS[i % 6]; n.style.setProperty("--r", `${((i * 37) % 7) - 3}deg`);
        const m = document.createElement("blockquote"); m.textContent = it.m; const f = document.createElement("figcaption"); f.textContent = it.n || L.anon; n.append(m, f);
        if (owner) { const x = document.createElement("button"); x.type = "button"; x.className = "gb-x"; x.textContent = "×"; x.setAttribute("aria-label", L.del); x.onclick = async () => { if (!confirm(L.delQ)) return; try { render(await api("del", { id, key, item: it.id })); } catch (e) { alert(errMsg(e)); } }; n.appendChild(x); }
        wall.appendChild(n);
      });
      vw.querySelector(".gb-own").hidden = !owner;
    };
    if (!id) { vw.querySelector(".gb-bad").hidden = false; return; }
    try { render(await api("get", { id, key })); vw.querySelector(".gb-main").hidden = false; }
    catch (e) { const b = vw.querySelector(".gb-bad"); b.hidden = false; if (e.message !== "notfound") b.firstChild.textContent = errMsg(e) + " "; return; }
    // الكتابة
    const fm = vw.querySelector(".gb-form"); let col = COLORS[Math.floor(Math.random() * 6)];
    fm.querySelector(`[data-gb-c="${col}"]`).setAttribute("aria-pressed", "true");
    fm.addEventListener("click", (e) => { const c = e.target.closest("[data-gb-c]"); if (!c) return; col = c.dataset.gbC; fm.querySelectorAll("[data-gb-c]").forEach((x) => x.setAttribute("aria-pressed", x === c)); });
    const st = fm.querySelector(".gb-st"), btn = fm.querySelector("[data-gb-add]");
    btn.addEventListener("click", async () => {
      const m = fm.querySelector("textarea").value.trim(), n = fm.querySelector("input").value.trim();
      if (m.length < 2) { fm.querySelector("textarea").focus(); return; }
      btn.disabled = true; st.hidden = false; st.textContent = L.sending;
      try { const b = await api("add", { id, n, m, c: col }); b.owner = owner; render(b); fm.querySelector("textarea").value = ""; st.textContent = L.added; vw.querySelector(".gb-after").hidden = false; wall.lastElementChild && wall.lastElementChild.scrollIntoView({ behavior: "smooth", block: "center" }); }
      catch (e) { st.textContent = errMsg(e); }
      btn.disabled = false;
    });
    vw.querySelectorAll("[data-gb-share]").forEach((s) => s.addEventListener("click", async () => {
      const url = `${location.origin}${location.pathname}#${id}`;
      if (navigator.share) { try { await navigator.share({ title: document.title, text: L.shareText, url }); } catch {} return; }
      try { await navigator.clipboard.writeText(url); s.textContent = L.copied; } catch { prompt("", url); }
    }));
  })();
})();
