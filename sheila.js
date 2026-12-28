// شيلة باسمك: كتابة شيلة نبطية بالذكاء الاصطناعي + كرت جاهز للسناب
(() => {
  const S = window.__SH, root = document.querySelector("[data-sh]"); if (!S || !root) return;
  const L = S.l, $ = (s) => root.querySelector(s);
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Aref+Ruqaa:wght@700&family=Readex+Pro:wght@400;600&display=swap"; document.head.appendChild(f); }
  let occ = "wedding";
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const day = new Date().toISOString().slice(0, 10), LIM = 10;
  const used = () => { try { const o = JSON.parse(localStorage.getItem("sh_used") || "{}"); return o.d === day ? o.n : 0; } catch { return 0; } };
  const bump = () => { try { localStorage.setItem("sh_used", JSON.stringify({ d: day, n: used() + 1 })); } catch {} left.textContent = L.left.replace("{n}", Math.max(0, LIM - used())); };
  const left = $(".sh-left"); left.textContent = L.left.replace("{n}", Math.max(0, LIM - used()));
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-occ]"); if (b) { occ = b.dataset.occ; root.querySelectorAll("[data-occ]").forEach((x) => x.setAttribute("aria-pressed", x === b)); } });
  const parse = (t) => String(t).replace(/ـ/g, "").split("|").map((v) => v.split("/").map((h) => h.trim()).filter(Boolean)).filter((v) => v.length);
  const out = $(".sh-out"), st = $(".sh-st"), go = $("[data-go]");
  go.addEventListener("click", async () => {
    const name = $("[name=n]").value.trim(); if (!name) { $("[name=n]").focus(); return; }
    if (used() >= LIM) { st.hidden = false; st.textContent = L.limit; return; }
    const ctx = `${L.occ[occ]}. ${L.nameL}: ${name}. ${$("[name=x]").value.trim()}`.slice(0, 600);
    go.disabled = true; st.hidden = false; st.textContent = L.wait; out.innerHTML = "";
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 40000);
    try {
      const r = await fetch(S.ep.replace(/\/$/, "") + "/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "sheila", text: ctx, dialect: "khaleeji" }), signal: ac.signal });
      const d = await r.json(); if (!r.ok || !d.items) throw new Error(d.error || "x");
      bump(); st.hidden = true;
      out.innerHTML = d.items.map((t, i) => `<article class="sh-card" data-i="${i}"><small>${esc(L.ver.replace("{n}", i + 1))}</small>${parse(t).map((v) => `<p class="sh-v"><span>${esc(v[0])}</span>${v[1] ? `<span>${esc(v[1])}</span>` : ""}</p>`).join("")}<div class="sh-act"><button type="button" data-copy>${esc(L.copy)}</button><button type="button" class="pri" data-card>${esc(L.card)}</button></div></article>`).join("");
      out.querySelectorAll(".sh-card").forEach((c, i) => { c._t = d.items[i]; });
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { st.textContent = e.message === "limit" ? L.limit : L.err; }
    clearTimeout(tm); go.disabled = false;
  });
  out.addEventListener("click", async (e) => {
    const c = e.target.closest(".sh-card"); if (!c) return;
    if (e.target.closest("[data-copy]")) { const txt = parse(c._t).map((v) => v.join("   ")).join("\n"); try { await navigator.clipboard.writeText(txt); e.target.textContent = L.copied; } catch {} }
    if (e.target.closest("[data-card]")) makeCard(c._t);
  });
  // ---------- الكرت ----------
  const dlg = document.getElementById("shdlg"), cv = dlg.querySelector("canvas");
  function band(ctx, y, W, h, cols) { // شريط بنقشة سدو مبسطة
    ctx.fillStyle = cols[0]; ctx.fillRect(0, y, W, h);
    const s = h / 2; for (let x = 0; x < W + s; x += s * 2) { ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 2, y + h); ctx.closePath(); ctx.fill(); ctx.fillStyle = cols[2]; ctx.beginPath(); ctx.moveTo(x + s, y + h * 0.75); ctx.lineTo(x + s * 1.35, y + h * 0.5); ctx.lineTo(x + s, y + h * 0.25); ctx.lineTo(x + s * 0.65, y + h * 0.5); ctx.closePath(); ctx.fill(); }
  }
  function fit(ctx, t, w, px, fam) { ctx.font = `700 ${px}px ${fam}`; const m = ctx.measureText(t).width; return m > w ? px * w / m : px; }
  function makeCard(t) {
    const V = parse(t), W = 1080, H = 1920, ctx = cv.getContext("2d"); cv.width = W; cv.height = H;
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, H * 0.8); g.addColorStop(0, "#2A1A12"); g.addColorStop(1, "#0D0805"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    band(ctx, 0, W, 70, ["#7E1D1D", "#0F0A08", "#E9DCC0"]); band(ctx, H - 70, W, 70, ["#7E1D1D", "#0F0A08", "#E9DCC0"]);
    ctx.strokeStyle = "#C99A3A"; ctx.lineWidth = 3; ctx.strokeRect(48, 110, W - 96, H - 220); ctx.globalAlpha = 0.4; ctx.strokeRect(62, 124, W - 124, H - 248); ctx.globalAlpha = 1;
    const name = $("[name=n]").value.trim(), gold = (y, px) => { const gg = ctx.createLinearGradient(0, y - px, 0, y + px); gg.addColorStop(0, "#FFF1C4"); gg.addColorStop(0.5, "#E9C46A"); gg.addColorStop(1, "#A8761C"); return gg; };
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    let px = fit(ctx, name, W - 260, 110, '"Aref Ruqaa","Amiri",serif'); ctx.font = `700 ${px}px "Aref Ruqaa","Amiri",serif`; ctx.fillStyle = gold(260, px); ctx.fillText(name, W / 2, 260);
    ctx.font = `400 30px "Readex Pro",sans-serif`; ctx.fillStyle = "rgba(233,220,192,.75)"; ctx.fillText(L.occ[occ], W / 2, 360);
    const lh = Math.min(190, (H - 760) / Math.max(1, V.length)), fpx = Math.min(56, lh * 0.32), top = Math.max(460, (H + 300) / 2 - lh * V.length / 2);
    V.forEach((v, i) => { const y = top + lh * i + lh / 2; ctx.fillStyle = "#F4E9CF"; const p1 = fit(ctx, v[0], W - 200, fpx, '"Amiri",serif'); ctx.font = `700 ${p1}px "Amiri",serif`; ctx.fillText(v[0], W / 2, y - (v[1] ? fpx * 0.62 : 0)); if (v[1]) { const p2 = fit(ctx, v[1], W - 200, fpx, '"Amiri",serif'); ctx.font = `700 ${p2}px "Amiri",serif`; ctx.fillStyle = gold(y, fpx); ctx.fillText(v[1], W / 2, y + fpx * 0.62); } });
    ctx.font = `500 24px "Readex Pro",sans-serif`; ctx.fillStyle = "rgba(233,220,192,.55)"; ctx.direction = "ltr"; ctx.fillText(S.domain || "sozkalimat.com", W / 2, H - 140);
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  dlg.querySelector("[data-x]").onclick = () => dlg.close();
  const blob = () => new Promise((r) => cv.toBlob(r, "image/png"));
  dlg.querySelector("[data-save]").onclick = async () => { const b = await blob(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "sheila.png"; document.body.appendChild(a); a.click(); a.remove(); };
  dlg.querySelector("[data-share]").onclick = async () => { const b = await blob(), f = new File([b], "sheila.png", { type: "image/png" }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: `${L.shareText} ${location.href}` }); else await navigator.share({ url: location.href }); } catch {} };
})();
