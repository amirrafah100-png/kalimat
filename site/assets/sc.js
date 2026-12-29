// رسالة سرّية بالخدش + عيدية + كشف جنس المولود: كل البيانات داخل الرابط
(() => {
  const S = window.__SC; if (!S) return;
  const L = S.l, $ = (s, r = document) => r.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@700&family=Playfair+Display:ital,wght@0,700;1,600&display=swap"; document.head.appendChild(f); }

  const b64u = (bytes) => { let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  async function pipe(bytes, Stream) { const cs = new Stream("deflate-raw"); const w = cs.writable.getWriter(); w.write(bytes); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
  async function encode(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); if (window.CompressionStream) { try { return "z" + b64u(await pipe(raw, CompressionStream)); } catch {} } return "j" + b64u(raw); }
  async function decode(s) { try { if (s[0] === "z") return JSON.parse(new TextDecoder().decode(await pipe(unb64u(s.slice(1)), DecompressionStream))); if (s[0] === "j") return JSON.parse(new TextDecoder().decode(unb64u(s.slice(1)))); } catch {} return null; }
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- قصاصات الاحتفال ----------
  function burst(kind) {
    if (RM) return; const c = document.createElement("canvas"); c.className = "sc-fx"; document.body.appendChild(c);
    const dpr = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * dpr; c.height = innerHeight * dpr; const x = c.getContext("2d");
    const col = { boy: ["#5CB8FF", "#BFE3FF", "#FFFFFF", "#2F8FE0"], girl: ["#FF8DB8", "#FFD1E3", "#FFFFFF", "#E8558E"], eid: ["#F3D78A", "#FFFFFF", "#3BB58A", "#E9C46A"], love: ["#FF5C7A", "#FFC2CF", "#FFFFFF", "#E8B4B8"] }[kind] || ["#FF6B8B", "#FFC145", "#5CC8FF", "#9B7BFF", "#5BE0A0"];
    const P = Array.from({ length: 140 }, (_, i) => ({ x: c.width / 2, y: c.height * 0.45, vx: (Math.random() - 0.5) * 22 * dpr, vy: (-Math.random() * 18 - 6) * dpr, s: (5 + Math.random() * 7) * dpr, r: Math.random() * 6, w: (Math.random() - 0.5) * 0.3, c: col[i % col.length], h: kind === "love" && i % 3 === 0 }));
    let t = 0; (function f() { x.clearRect(0, 0, c.width, c.height); for (const p of P) { p.vy += 0.5 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.w; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; if (p.h) { x.font = `${p.s * 2}px serif`; x.fillText("♥", 0, 0); } else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); } if (++t < 170) requestAnimationFrame(f); else c.remove(); })();
  }

  // ---------- صفحة الصنع ----------
  const mk = $("[data-sc-make]");
  if (mk) {
    let type = mk.dataset.type || "secret", gender = "boy";
    const F = (n) => mk.querySelector(`[name="${n}"]`);
    const sync = () => {
      mk.querySelectorAll("[data-sc-type]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.scType === type));
      const T = S.types[type]; mk.dataset.type = type;
      F("q").placeholder = T.teaser; F("s").placeholder = T.secretPh;
      mk.querySelector(".sc-amt").hidden = type !== "eid"; mk.querySelector(".sc-gen").hidden = type !== "gender"; mk.querySelector(".sc-sec").hidden = type === "gender";
    };
    mk.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sc-type]"); if (b) { type = b.dataset.scType; sync(); return; }
      const g = e.target.closest("[data-sc-g]"); if (g) { gender = g.dataset.scG; mk.querySelectorAll("[data-sc-g]").forEach((x) => x.setAttribute("aria-pressed", x === g)); }
    });
    sync();
    const out = mk.querySelector(".sc-out");
    mk.querySelector("[data-sc-go]").addEventListener("click", async () => {
      const d = { t: type, a: F("a").value.trim().slice(0, 40), f: F("f").value.trim().slice(0, 40), q: (F("q").value.trim() || S.types[type].teaser).slice(0, 120), l: S.lang };
      if (type === "gender") d.g = gender; else { d.s = F("s").value.trim().slice(0, 400); if (!d.s && type !== "eid") { F("s").focus(); F("s").classList.add("bad"); setTimeout(() => F("s").classList.remove("bad"), 1200); return; } }
      if (type === "eid") { d.m = F("m").value.trim().slice(0, 40); if (!d.m && !d.s) { F("m").focus(); return; } }
      const url = `${location.origin}${S.view}#${await encode(d)}`;
      out.hidden = false; out.querySelector("input").value = url;
      out.querySelector("[data-sc-open]").href = url;
      out.querySelector("[data-sc-wa]").href = "https://wa.me/?text=" + encodeURIComponent(`${S.types[type].waText}\n${url}`);
      out.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    out.querySelector("[data-sc-copy]").addEventListener("click", async (e) => { try { await navigator.clipboard.writeText(out.querySelector("input").value); e.currentTarget.textContent = L.copied; } catch { out.querySelector("input").select(); } });
    out.querySelector("[data-sc-share]").addEventListener("click", async () => { const u = out.querySelector("input").value; if (navigator.share) { try { await navigator.share({ text: S.types[type].waText, url: u }); } catch {} } else open("https://wa.me/?text=" + encodeURIComponent(u), "_blank"); });
  }

  // ---------- صفحة الفتح ----------
  const vw = $("[data-sc-view]");
  if (vw) (async () => {
    const d = location.hash.length > 2 ? await decode(location.hash.slice(1)) : null;
    if (!d || !S.types[d.t]) { vw.querySelector(".sc-bad").hidden = false; return; }
    const T = S.types[d.t], card = vw.querySelector(".sc-card");
    card.dataset.t = d.t; if (d.g) card.dataset.g = d.g;
    vw.querySelector(".sc-from").textContent = d.f ? L.from.replace("{n}", d.f) : "";
    vw.querySelector(".sc-to").textContent = d.a ? L.to.replace("{n}", d.a) : "";
    vw.querySelector(".sc-q").textContent = d.q || T.teaser;
    const rv = vw.querySelector(".sc-reveal");
    if (d.t === "gender") rv.innerHTML = `<b class="sc-big">${esc(d.g === "girl" ? L.girl : L.boy)}</b><span>${esc(L.genderLine)}</span>`;
    else if (d.t === "eid") rv.innerHTML = `${d.m ? `<small>${esc(L.eidyours)}</small><b class="sc-big">${esc(d.m)}</b>` : ""}${d.s ? `<p>${esc(d.s)}</p>` : ""}`;
    else rv.innerHTML = `<p class="sc-msg">${esc(d.s)}</p>`;
    card.hidden = false;
    // طبقة الخدش
    const cv = vw.querySelector(".sc-foil"), box = cv.parentElement, ctx = cv.getContext("2d");
    const paint = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = r.width, H = r.height, cols = { boy: ["#8FCBFF", "#3E8FD6"], girl: ["#FFB3CF", "#D9578C"], eid: ["#F5DC8E", "#B8862A"], love: ["#F7B6C2", "#C9445E"] }[d.t === "gender" ? "x" : d.t] || ["#F5DC8E", "#B8862A"];
      const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[0]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.18; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; for (let i = -H; i < W; i += 12) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); } ctx.globalAlpha = 1;
      if (d.t === "gender") { const gg = ctx.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, "#8FCBFF"); gg.addColorStop(1, "#FFB3CF"); ctx.globalAlpha = 0.85; ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${Math.min(26, W / 12)}px "Readex Pro",sans-serif`; ctx.direction = S.dir; ctx.fillText(L.scratch, W / 2, H / 2 - 8);
      ctx.font = `400 ${Math.min(15, W / 22)}px "Readex Pro",sans-serif`; ctx.fillText(L.scratchSub, W / 2, H / 2 + 22);
    };
    paint();
    let down = false, last = null, moves = 0, done = false;
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const scratch = (p) => {
      ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 46;
      ctx.beginPath(); if (last) { ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); } ctx.beginPath(); ctx.arc(p[0], p[1], 23, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = "source-over"; last = p;
      if (++moves % 12 === 0) check(); if (moves % 6 === 0 && navigator.vibrate) navigator.vibrate(4);
    };
    const check = () => {
      const { width: w, height: h } = cv, data = ctx.getImageData(0, 0, w, h).data; let clear = 0, n = 0;
      for (let i = 3; i < data.length; i += 4 * 37) { n++; if (data[i] < 40) clear++; }
      if (!done && clear / n > 0.5) finish();
    };
    const finish = () => {
      done = true; cv.classList.add("gone"); setTimeout(() => cv.remove(), 700);
      burst(d.t === "gender" ? d.g : d.t === "eid" ? "eid" : d.t === "love" ? "love" : "party");
      vw.querySelector(".sc-after").hidden = false;
    };
    cv.addEventListener("pointerdown", (e) => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(pt(e)); });
    cv.addEventListener("pointermove", (e) => { if (down) scratch(pt(e)); });
    const up = () => { down = false; last = null; if (!done) check(); };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    vw.querySelector("[data-sc-all]").addEventListener("click", finish);
  })();
})();
