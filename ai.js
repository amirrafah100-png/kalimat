// «اكتبلي»: كتابة بالذكاء الاصطناعي + لوحة فنية
(() => {
  const A = window.__AI; if (!A) return;
  const L = A.l, root = document.querySelector("[data-ai]"); if (!root) return;
  const $ = (s, r = root) => r.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isAr = (s) => /[\u0600-\u06FF]/.test(s);
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Cormorant+Garamond:ital,wght@1,600&display=swap"; document.head.appendChild(f); }

  const QD = new URLSearchParams(location.search).get("d");
  let mode = A.mode || "write", dialect = QD && /^[a-z]+$/.test(QD) ? QD : A.defDialect, tone = "touching", scene = "";
  const ta = $("textarea"), out = $(".ai-out"), btn = $("[data-go]"), st = $(".ai-st"), left = $(".ai-left");
  const toast = (m) => { const t = document.querySelector(".toast"); if (!t) return; t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2200); };

  // الحد اليومي على الجهاز
  const day = new Date().toISOString().slice(0, 10), LIM = { txt: 15, img: 5 };
  const used = () => { try { const o = JSON.parse(localStorage.getItem("ai_used") || "{}"); return o.d === day ? o : { d: day, txt: 0, img: 0 }; } catch { return { d: day, txt: 0, img: 0 }; } };
  const bump = (k) => { const o = used(); o[k]++; try { localStorage.setItem("ai_used", JSON.stringify(o)); } catch {} showLeft(); };
  const showLeft = () => { const o = used(); left.textContent = `${L.left} ✍️ ${Math.max(0, LIM.txt - o.txt)} · 🎨 ${Math.max(0, LIM.img - o.img)}`; };
  showLeft();
  if (!A.endpoint) { st.textContent = L.soon; st.hidden = false; btn.disabled = true; }

  const sync = () => {
    root.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === mode)));
    root.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === dialect)));
    root.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === tone)));
    const tab = A.tabs.find((t) => t[0] === mode); ta.placeholder = tab[2];
    $(".ai-tone").hidden = mode === "reply";
    $(".ai-ex").innerHTML = `<span>${L.try}</span>` + A.examples[mode].map((x) => `<button type="button" data-ex>${x.replace(/[&<>"]/g, "")}</button>`).join("");
  };
  root.addEventListener("click", (e) => {
    const m = e.target.closest("[data-mode]"); if (m) { mode = m.dataset.mode; sync(); return; }
    const d = e.target.closest("[data-d]"); if (d) { dialect = d.dataset.d; sync(); return; }
    const t = e.target.closest("[data-t]"); if (t) { tone = t.dataset.t; sync(); return; }
    const x = e.target.closest("[data-ex]"); if (x) { ta.value = x.textContent; ta.focus(); return; }
  });
  sync();

  async function call(path, body) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), path === "/image" ? 45000 : 30000);
    let r;
    try { r = await fetch(A.endpoint.replace(/\/$/, "") + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ac.signal }); }
    catch { throw new Error("busy"); } finally { clearTimeout(to); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "err");
    return d;
  }
  const errMsg = (e) => ({ short: L.short, busy: L.busy, limit: L.limit, blocked: L.blocked })[e.message] || L.err;

  // كتابة حرف حرف
  function typeIn(el, text) {
    if (RM) { el.textContent = text; return; }
    const parts = [...text]; let i = 0; el.textContent = ""; el.classList.add("typing");
    const step = () => { i = Math.min(parts.length, i + (isAr(text) ? 2 : 3)); el.textContent = parts.slice(0, i).join(""); if (i < parts.length) setTimeout(step, 16); else el.classList.remove("typing"); };
    step();
  }

  async function go() {
    const text = ta.value.trim();
    if (text.length < 3) { toast(L.short); ta.focus(); return; }
    if (used().txt >= LIM.txt) { toast(L.limit); return; }
    btn.disabled = true; st.hidden = false; st.textContent = L.writing; st.classList.add("busy");
    out.innerHTML = '<div class="ai-sk"></div><div class="ai-sk"></div><div class="ai-sk"></div>';
    out.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      const d = await call("/write", { mode, text, dialect, tone });
      bump("txt"); scene = d.scene || "";
      out.innerHTML = ""; st.hidden = true;
      d.items.forEach((t, i) => {
        const card = document.createElement("article"); card.className = "ai-card"; card.style.animationDelay = i * 120 + "ms";
        card.innerHTML = `<p dir="auto"></p><div class="ai-acts"><button type="button" data-c>${L.copy}</button><a data-w target="_blank" rel="noopener">${L.wa}</a><button type="button" class="pri" data-p>${L.draw}</button></div>`;
        out.appendChild(card);
        setTimeout(() => typeIn(card.querySelector("p"), t), i * 350);
        card.querySelector("[data-w]").href = "https://wa.me/?text=" + encodeURIComponent(t);
        card.querySelector("[data-c]").onclick = async () => { try { await navigator.clipboard.writeText(t); toast(L.copied); } catch {} };
        card.querySelector("[data-p]").onclick = () => paint(t);
      });
      const again = document.createElement("button"); again.type = "button"; again.className = "ai-again"; again.textContent = L.again; again.onclick = go; out.appendChild(again);
    } catch (e) { out.innerHTML = ""; st.textContent = errMsg(e); st.classList.remove("busy"); }
    finally { btn.disabled = !A.endpoint; }
  }
  btn.addEventListener("click", go);
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) go(); });

  // ---------- اللوحة ----------
  const dlg = document.getElementById("aidlg"), cv = dlg.querySelector("canvas"), ctx = cv.getContext("2d");
  let blob = null;
  function wrap(text, maxW) {
    const out = []; for (const para of text.split(/\s*\/\s*|\n/)) { let line = ""; for (const w of para.split(/\s+/)) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); } return out;
  }
  async function compose(img, text) {
    const W = 1080, H = 1920; cv.width = W; cv.height = H;
    const s = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    const g = ctx.createLinearGradient(0, H * 0.25, 0, H); g.addColorStop(0, "rgba(6,10,20,0)"); g.addColorStop(0.45, "rgba(6,10,20,.55)"); g.addColorStop(1, "rgba(6,10,20,.88)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const ar = isAr(text); ctx.direction = ar ? "rtl" : "ltr"; ctx.textAlign = "center"; ctx.fillStyle = "#FFF8EA";
    try { await document.fonts.load(ar ? '700 60px "Amiri"' : 'italic 600 60px "Cormorant Garamond"'); } catch {}
    let size = 74, lines, lh;
    for (; size >= 40; size -= 4) { ctx.font = ar ? `700 ${size}px "Amiri","Noto Naskh Arabic",serif` : `italic 600 ${size}px "Cormorant Garamond",Georgia,serif`; lines = wrap(text, W - 180); lh = size * (ar ? 1.75 : 1.4); if (lines.length * lh < H * 0.42) break; }
    let y = H - 250 - lines.length * lh; ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18;
    lines.forEach((ln) => { y += lh; ctx.fillText(ln, W / 2, y); });
    ctx.shadowBlur = 0; ctx.fillStyle = "#E9C46A"; ctx.fillRect(W / 2 - 40, H - 170, 80, 3);
    ctx.font = '500 30px "Readex Pro",system-ui,sans-serif'; ctx.fillStyle = "rgba(255,248,234,.8)"; ctx.direction = "ltr"; ctx.fillText(A.domain, W / 2, H - 110);
    blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.92));
  }
  async function paint(text) {
    if (used().img >= LIM.img) { toast(L.limit); return; }
    dlg.showModal(); dlg.classList.add("busy"); dlg.querySelector(".ai-dst").textContent = L.drawing; blob = null;
    try {
      const d = await call("/image", { scene });
      bump("img");
      const img = new Image(); img.src = "data:image/jpeg;base64," + d.image; await img.decode();
      await compose(img, text); dlg.classList.remove("busy");
    } catch (e) { dlg.querySelector(".ai-dst").textContent = errMsg(e); }
  }
  dlg.addEventListener("click", async (e) => {
    if (e.target === dlg || e.target.closest("[data-x]")) { dlg.close(); return; }
    if (!blob) return;
    if (e.target.closest("[data-save]")) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "kalimat-ai.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    if (e.target.closest("[data-share]")) { const f = new File([blob], "kalimat-ai.jpg", { type: "image/jpeg" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} } else dlg.querySelector("[data-save]").click(); }
  });
})();
