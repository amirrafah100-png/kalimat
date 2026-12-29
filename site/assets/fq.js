// مين بيعرفني أكتر؟ — إنشاء الاختبار ولعبه (الأجوبة الصحيحة محفوظة بالسيرفر فقط)
(() => {
  const G = window.__FQ; if (!G) return;
  const L = G.l, root = document.querySelector("[data-fq]"); if (!root) return;
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const api = async (op, body) => { try { const r = await fetch(G.ep.replace(/\/$/, "") + "/fq/" + op, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return r.ok ? d : { error: d.error || "err" }; } catch { return { error: "err" }; } };
  const errTxt = (e) => (e === "bad" ? L.bad : e === "limit" ? L.limit : e === "notfound" ? L.notfound : L.err);
  const viewUrl = (id, key) => `${location.origin}${G.view}#${id}${key ? "." + key : ""}`;
  const wa = (t) => `https://wa.me/?text=${encodeURIComponent(t)}`;
  const tier = (s) => L.tiers[s >= 10 ? 3 : s >= 7 ? 2 : s >= 4 ? 1 : 0];
  const board = (b, me) => b && b.length ? `<h3 class="fq-h">${esc(L.board)}</h3><ol class="fq-board">${b.map((x, i) => `<li${x.n === me ? ' class="me"' : ""}><span>${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span><b>${esc(x.n)}</b><em>${x.s}/10</em></li>`).join("")}</ol>` : `<p class="calc-note">${esc(L.noPlays)}</p>`;
  const shareBox = (id, name) => { const u = viewUrl(id); return `<div class="fq-share"><p>${esc(L.shareTxt)}</p><input readonly value="${esc(u)}" dir="ltr"><div class="fq-btns"><a class="sc-go" href="${wa(L.waMsg.replace("{n}", name) + "\n" + u)}" target="_blank" rel="noopener">${esc(L.waBtn)}</a><button type="button" class="sc-go alt" data-copy="${esc(u)}">${esc(L.copy)}</button></div></div>`; };
  root.addEventListener("click", (e) => { const c = e.target.closest("[data-copy]"); if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => { const o = c.textContent; c.textContent = L.copied; setTimeout(() => (c.textContent = o), 1400); }).catch(() => {}); });

  // أسئلة واحد ورا التاني
  function ask(texts, done) {
    const picks = []; let i = 0;
    const show = () => {
      const q = G.qs[i];
      root.innerHTML = `<div class="fq-card"><div class="fq-bar"><i style="width:${(i / 10) * 100}%"></i></div><p class="fq-n">${i + 1} / 10</p><h2 class="fq-q">${esc(texts(q))}</h2><div class="fq-opts">${q.o.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join("")}</div>${i ? `<button type="button" class="fq-back" data-back>${esc(L.back)}</button>` : ""}</div>`;
      root.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { picks[i] = +b.dataset.k; b.classList.add("on"); setTimeout(() => { i++; i < 10 ? show() : done(picks); }, 180); }));
      const bk = root.querySelector("[data-back]"); if (bk) bk.onclick = () => { i--; show(); };
    };
    show();
  }
  const nameStep = (title, sub, btn, go) => {
    root.innerHTML = `<div class="fq-card"><h2 class="fq-q">${esc(title)}</h2>${sub ? `<p class="fq-sub">${esc(sub)}</p>` : ""}<input class="fq-in" maxlength="30" placeholder="${esc(L.namePh)}" autocomplete="off"><button type="button" class="sc-go" data-go>${esc(btn)}</button><p class="calc-err" hidden></p></div>`;
    const inp = root.querySelector("input"), b = root.querySelector("[data-go]"), er = root.querySelector(".calc-err");
    const run = () => { const n = inp.value.trim(); if (n.length < 2) { er.hidden = false; er.textContent = L.nameErr; return; } go(n, er, b); };
    b.onclick = run; inp.onkeydown = (e) => { if (e.key === "Enter") run(); }; inp.focus();
  };

  // ===== إنشاء =====
  if (root.dataset.fq === "make") {
    const start = root.querySelector("[data-start]");
    const mine = (() => { try { return JSON.parse(localStorage.getItem("fq_mine") || "[]"); } catch { return []; } })();
    if (mine.length) { const m = document.createElement("p"); m.className = "fq-mine"; m.innerHTML = `${esc(L.mine)} ${mine.slice(-3).map((x) => `<a href="${G.view}#${x.id}.${x.key}">${esc(x.name)}</a>`).join(" · ")}`; root.append(m); }
    start.onclick = () => nameStep(L.yourName, L.yourNameSub, L.next, (name) => ask((q) => q.q, async (ans) => {
      root.innerHTML = `<div class="fq-card"><p class="dr-wait">${esc(L.saving)}</p></div>`;
      const d = await api("new", { name, lang: G.lang, ans });
      if (d.error) { root.innerHTML = `<div class="fq-card"><p class="calc-err">${esc(errTxt(d.error))}</p></div>`; return; }
      try { mine.push({ id: d.id, key: d.key, name }); localStorage.setItem("fq_mine", JSON.stringify(mine.slice(-10))); } catch {}
      root.innerHTML = `<div class="fq-card"><h2 class="fq-q">🎉 ${esc(L.ready)}</h2>${shareBox(d.id, name)}<a class="fq-res" href="${viewUrl(d.id, d.key)}">${esc(L.seeRes)}</a></div>`;
    }));
    return;
  }

  // ===== لعب / نتائج =====
  const [id, key] = location.hash.slice(1).split(".");
  (async () => {
    if (!id) { root.innerHTML = `<div class="fq-card"><p class="calc-err">${esc(L.notfound)}</p><a class="sc-go" href="${G.make}">${esc(L.makeOwn)}</a></div>`; return; }
    const d = await api("get", { id, key });
    if (d.error) { root.innerHTML = `<div class="fq-card"><p class="calc-err">${esc(errTxt(d.error))}</p><a class="sc-go" href="${G.make}">${esc(L.makeOwn)}</a></div>`; return; }
    const nm = d.name;
    if (d.owner) { root.innerHTML = `<div class="fq-card"><h2 class="fq-q">${esc(L.yourRes.replace("{n}", nm))}</h2><p class="fq-sub">${esc(L.plays.replace("{p}", d.plays))}</p>${board(d.board)}${shareBox(id, nm)}</div>`; return; }
    root.innerHTML = `<div class="fq-card fq-intro"><span class="fq-emo">🤔</span><h2 class="fq-q">${esc(L.invite.replace("{n}", nm))}</h2><p class="fq-sub">${esc(L.inviteSub)}</p><button type="button" class="sc-go" data-s>${esc(L.play)}</button>${d.board.length ? board(d.board.slice(0, 5)) : ""}</div>`;
    root.querySelector("[data-s]").onclick = () => nameStep(L.yourName, "", L.next, (me) => ask((q) => q.p.replace(/\{n\}/g, nm), async (picks) => {
      root.innerHTML = `<div class="fq-card"><p class="dr-wait">${esc(L.checking)}</p></div>`;
      const r = await api("play", { id, n: me, picks });
      if (r.error) { root.innerHTML = `<div class="fq-card"><p class="calc-err">${esc(errTxt(r.error))}</p></div>`; return; }
      const review = G.qs.map((q, i) => `<li class="${picks[i] === r.ans[i] ? "ok" : "no"}"><span>${esc(q.p.replace(/\{n\}/g, nm))}</span><b>${picks[i] === r.ans[i] ? "✓" : "✗"} ${esc(q.o[r.ans[i]])}</b></li>`).join("");
      const u = location.href.split("#")[0] + "#" + id;
      root.innerHTML = `<div class="fq-card"><div class="fq-score"><b>${r.s}</b><span>/10</span></div><h2 class="fq-q">${esc(tier(r.s))}</h2>
<a class="sc-go" href="${G.make}">${esc(L.makeOwn)}</a><a class="sc-go alt" href="${wa(L.waScore.replace("{s}", r.s).replace("{n}", nm) + "\n" + u)}" target="_blank" rel="noopener">${esc(L.challenge)}</a>
${board(r.board, me)}<details class="fq-rev"><summary>${esc(L.review)}</summary><ul>${review}</ul></details></div>`;
    }));
  })();
})();
