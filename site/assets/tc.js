// رسالة بتنفتح بموعد: الإنشاء والعرض (النص ما بيوصل للمتصفح قبل الموعد)
(() => {
  const G = window.__TC; if (!G) return;
  const L = G.l, root = document.querySelector("[data-tc]"); if (!root) return;
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const api = async (op, body) => { try { const r = await fetch(G.ep.replace(/\/$/, "") + "/tc/" + op, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return r.ok ? d : { error: d.error || "err" }; } catch { return { error: "err" }; } };
  const errTxt = (e) => (e === "bad" ? L.bad : e === "limit" ? L.limit : e === "date" ? L.badDate : e === "notfound" ? L.notfound : L.err);
  const dLong = (ms) => new Date(ms).toLocaleDateString(G.loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const pad = (n) => String(n).padStart(2, "0");

  if (root.dataset.tc === "make") {
    let occ = Object.keys(G.occ)[0];
    const dateIn = root.querySelector("[name=date]"), dateRow = root.querySelector(".tc-date");
    const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    dateIn.min = ymd(new Date(Date.now() + 864e5)); dateIn.max = ymd(new Date(Date.now() + 390 * 864e5));
    const pick = () => { dateRow.hidden = occ !== "date"; const s = root.querySelector(".tc-when"); const ds = occ === "date" ? dateIn.value : G.occ[occ][1]; s.textContent = ds ? L.opensOn.replace("{d}", dLong(new Date(ds + "T00:00:00").getTime())) : ""; };
    root.querySelectorAll("[data-occ]").forEach((b) => (b.onclick = () => { occ = b.dataset.occ; root.querySelectorAll("[data-occ]").forEach((x) => x.setAttribute("aria-pressed", x === b)); pick(); }));
    dateIn.onchange = pick; pick();
    root.querySelector("[data-go]").onclick = async () => {
      const to = root.querySelector("[name=to]").value.trim(), from = root.querySelector("[name=from]").value.trim(), msg = root.querySelector("textarea").value.trim(), er = root.querySelector(".calc-err");
      const ds = occ === "date" ? dateIn.value : G.occ[occ][1];
      if (!to || msg.length < 2) { er.hidden = false; er.textContent = L.fill; return; }
      if (!ds) { er.hidden = false; er.textContent = L.badDate; return; }
      const at = new Date(ds + "T00:00:00").getTime();
      if (at <= Date.now()) { er.hidden = false; er.textContent = L.badDate; return; }
      er.hidden = true; const b = root.querySelector("[data-go]"); b.disabled = true;
      const d = await api("new", { to, from, msg, at, occ, lang: G.lang }); b.disabled = false;
      if (d.error) { er.hidden = false; er.textContent = errTxt(d.error); return; }
      const u = `${location.origin}${G.view}#${d.id}`;
      root.innerHTML = `<div class="fq-card"><span class="fq-emo">🔒</span><h2 class="fq-q">${esc(L.done)}</h2><p class="fq-sub">${esc(L.opensOn.replace("{d}", dLong(at)))}</p><div class="fq-share"><input readonly value="${esc(u)}" dir="ltr"><div class="fq-btns"><a class="sc-go" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(L.waMsg.replace("{t}", to) + "\n" + u)}">${esc(L.waBtn)}</a><button type="button" class="sc-go alt" data-copy="${esc(u)}">${esc(L.copy)}</button></div></div><a class="fq-res" href="${G.make}">${esc(L.another)}</a></div>`;
      root.querySelector("[data-copy]").onclick = (e) => navigator.clipboard.writeText(u).then(() => (e.target.textContent = L.copied)).catch(() => {});
    };
    return;
  }

  // ===== العرض =====
  const id = location.hash.slice(1);
  const fail = (e) => { root.innerHTML = `<div class="fq-card"><p class="calc-err">${esc(errTxt(e))}</p><a class="sc-go" href="${G.make}">${esc(L.makeOwn)}</a></div>`; };
  const load = async () => {
    if (!id) return fail("notfound");
    const d = await api("get", { id }); if (d.error) return fail(d.error);
    const skew = d.now - Date.now(), title = (G.occ[d.occ] || [L.generic])[0];
    if (!d.open) {
      root.innerHTML = `<div class="tc-lock"><div class="tc-gift" aria-hidden="true"><span class="tc-lid"></span><span class="tc-box"></span><span class="tc-lockic">🔒</span></div><p class="tc-for">${esc(L.forYou.replace("{t}", d.to))}${d.from ? `<br><small>${esc(L.fromX.replace("{f}", d.from))}</small>` : ""}</p><p class="tc-occ">${esc(title)}</p><div class="cd-box tc-cd"></div><p class="fq-sub">${esc(L.opensOn.replace("{d}", dLong(d.at)))}</p><p class="calc-note">${esc(L.comeBack)}</p></div>`;
      const box = root.querySelector(".tc-cd");
      const tick = () => { const s = Math.max(0, Math.floor((d.at - (Date.now() + skew)) / 1000)); if (s <= 0) { clearInterval(iv); setTimeout(load, 1200); } const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; box.innerHTML = v.map((n, i) => `<div><b>${i ? pad(n) : n}</b><span>${L.u[i]}</span></div>`).join(""); };
      const iv = setInterval(tick, 1000); tick(); return;
    }
    root.innerHTML = `<div class="tc-lock tc-open"><div class="tc-gift open" aria-hidden="true"><span class="tc-lid"></span><span class="tc-box"></span></div><p class="tc-for">${esc(L.forYou.replace("{t}", d.to))}</p><p class="tc-occ">${esc(title)}</p><div class="tc-msg"><p>${esc(d.msg).replace(/\n/g, "<br>")}</p>${d.from ? `<p class="tc-sign">— ${esc(d.from)}</p>` : ""}</div><a class="sc-go" href="${G.make}">${esc(L.makeOwn)}</a></div>`;
  };
  load();
})();
