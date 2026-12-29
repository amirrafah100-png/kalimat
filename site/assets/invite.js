// الدعوات الإلكترونية: صانع الدعوة + صفحة العرض (البيانات كلها داخل الرابط)
(() => {
  const IV = window.__INV; if (!IV) return;
  const L = IV.l, T = IV.types, LANG = IV.lang, HOME = IV.home;
  const $ = (s, r = document) => r.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Great+Vibes&display=swap"; document.head.appendChild(f); }

  // ---------- ترميز الرابط (مضغوط إذا المتصفح بيدعم) ----------
  const b64u = (bytes) => { let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  async function pipe(bytes, Stream) { const cs = new Stream("deflate-raw"); const w = cs.writable.getWriter(); w.write(bytes); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
  async function encode(o) {
    const raw = new TextEncoder().encode(JSON.stringify(o));
    if (window.CompressionStream) { try { return "z" + b64u(await pipe(raw, CompressionStream)); } catch {} }
    return "j" + b64u(raw);
  }
  async function decode(s) {
    try {
      if (s[0] === "z") return JSON.parse(new TextDecoder().decode(await pipe(unb64u(s.slice(1)), DecompressionStream)));
      if (s[0] === "j") return JSON.parse(new TextDecoder().decode(unb64u(s.slice(1))));
    } catch {}
    return null;
  }

  // ---------- أيقونات المناسبات ----------
  const ICON = {
    wedding: '<circle cx="19" cy="28" r="10"/><circle cx="29" cy="28" r="10"/><path d="M24 9l3 4-3 3-3-3z"/>',
    engagement: '<circle cx="24" cy="29" r="11"/><path d="M19 12h10l3 4-8 6-8-6z"/>',
    henna: '<path d="M24 8c3 6 9 7 9 14a9 9 0 0 1-18 0c0-7 6-8 9-14z"/><path d="M24 19v12M19 25c3 1 7 1 10 0"/><circle cx="24" cy="40" r="1.6"/>',
    birthday: '<rect x="11" y="24" width="26" height="14" rx="3"/><path d="M11 31c4 3 8-3 13 0s9 3 13 0M18 24v-6M24 24v-6M30 24v-6"/><path d="M18 14c-1.2-1.6 0-3 0-3s1.2 1.4 0 3zM24 14c-1.2-1.6 0-3 0-3s1.2 1.4 0 3zM30 14c-1.2-1.6 0-3 0-3s1.2 1.4 0 3z"/>',
    graduation: '<path d="M4 19l20-9 20 9-20 9z"/><path d="M13 23v8c6 5 16 5 22 0v-8M40 21v10"/><circle cx="40" cy="33" r="1.8"/>',
    iftar: '<path d="M30 9a12 12 0 1 0 9 19A10 10 0 1 1 30 9z"/><path d="M14 16v4M10 20h8l-1 12H11zM12 32h4v3h-4z"/>',
    baby: '<circle cx="20" cy="19" r="9"/><path d="M26 25l10 10M33 37l4-4"/><circle cx="20" cy="19" r="3"/>',
    party: '<path d="M24 6l3.4 9.6L37 16l-7.6 6 2.8 9.8L24 26l-8.2 5.8 2.8-9.8L11 16l9.6-.4z"/><path d="M10 36l3 3M38 36l-3 3M24 36v5"/>',
  };
  const icon = (t) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[t] || ICON.party}</svg>`;
  const ORN = '<svg class="iv-orn" viewBox="0 0 240 36" aria-hidden="true"><path d="M4 18h86M150 18h86"/><path d="M120 4l9 14-9 14-9-14z"/><circle cx="120" cy="18" r="3"/><path d="M90 18c8-9 16-9 21 0M150 18c-8-9-16-9-21 0M90 18c8 9 16 9 21 0M150 18c-8 9-16 9-21 0"/></svg>';

  // ---------- عرض الدعوة ----------
  const fmtLoc = LANG === "ar" ? "ar-u-nu-latn" : LANG;
  function when(d) {
    if (!d.d) return null;
    const dt = new Date(`${d.d}T${d.tm || "00:00"}`);
    return isNaN(dt) ? null : dt;
  }
  const initials = (d) => [d.a, d.b].filter(Boolean).map((s) => s.trim()[0] || "").join(LANG === "ar" ? " و " : " & ");
  const safeUrl = (u) => (typeof u === "string" && /^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : "");
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function render(box, d, live) {
    const t = T[d.t] || T.party;
    box.dataset.it = d.t in T ? d.t : "party";
    box.replaceChildren();
    const fr = el("div", "ivc-in");
    fr.insertAdjacentHTML("beforeend", ORN);
    if (d.o) fr.append(el("p", "iv-top", d.o));
    if (d.h) fr.append(el("p", "iv-host", d.h));
    const ic = el("div", "iv-ic"); ic.innerHTML = icon(d.t); fr.append(ic);
    const ph = safeUrl(d.i);
    if (ph) { const im = el("img", "iv-ph"); im.alt = ""; im.referrerPolicy = "no-referrer"; im.loading = "lazy"; im.src = ph; im.onerror = () => im.remove(); fr.append(im); }
    const nm = el("h1", "iv-names");
    nm.append(el("span", "", d.a || "…"));
    if (t.n2 && d.b) { nm.append(el("span", "iv-amp", LANG === "ar" ? "و" : "&")); nm.append(el("span", "", d.b)); }
    fr.append(nm);
    fr.append(el("p", "iv-title", t.title));
    if (d.x) fr.append(el("p", "iv-msg", d.x));
    const dt = when(d);
    if (dt) {
      const db = el("div", "iv-date");
      db.append(el("span", "iv-wd", dt.toLocaleDateString(fmtLoc, { weekday: "long" })));
      db.append(el("b", "iv-day", dt.toLocaleDateString(fmtLoc, { day: "numeric" })));
      db.append(el("span", "iv-my", dt.toLocaleDateString(fmtLoc, { month: "long", year: "numeric" })));
      fr.append(db);
      if (L.hijri) { try { fr.append(el("p", "iv-hj", new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(dt))); } catch {} }
      if (d.tm) fr.append(el("p", "iv-tm", `${L.at} ${dt.toLocaleTimeString(fmtLoc, { hour: "numeric", minute: "2-digit" })}`));
    }
    if (d.v) { const v = el("p", "iv-venue"); v.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'); v.append(el("span", "", d.v)); fr.append(v); }
    if (dt) {
      const cd = el("div", "iv-cd"); cd.setAttribute("aria-live", "off");
      cd.innerHTML = [L.days, L.hours, L.mins, L.secs].map((u) => `<div><b>0</b><small>${u}</small></div>`).join("");
      const cap = el("p", "iv-left", L.left);
      fr.append(cap, cd);
      const tick = () => {
        if (!box.isConnected) return;
        let ms = dt - Date.now();
        if (ms <= 0) { const sameDay = new Date().toDateString() === dt.toDateString(); cap.textContent = sameDay ? L.today : L.past; cd.hidden = true; return; }
        const s = Math.floor(ms / 1000), v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
        cd.querySelectorAll("b").forEach((b, i) => { const n = String(v[i]).padStart(i ? 2 : 1, "0"); if (b.textContent !== n) { b.textContent = n; if (!RM && i === 3) { b.classList.remove("tk"); void b.offsetWidth; b.classList.add("tk"); } } });
        setTimeout(tick, 1000 - (Date.now() % 1000));
      };
      tick();
    }
    box.append(fr);
    if (live) actions(box, d, t, dt);
  }

  function actions(box, d, t, dt) {
    const a = el("div", "iv-acts");
    const btn = (cls, txt, svg) => { const b = el("a", "iv-b " + cls); b.innerHTML = svg; b.append(el("span", "", txt)); b.target = "_blank"; b.rel = "noopener"; return b; };
    const mapU = safeUrl(d.m) || (d.v ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.v) : "");
    if (mapU) { const b = btn("", L.mapBtn, '<svg viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>'); b.href = mapU; a.append(b); }
    if (dt) {
      const b = btn("", L.cal, '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>');
      const p = (n) => String(n).padStart(2, "0");
      const st = (x) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
      const end = new Date(+dt + 3 * 3600e3), title = `${t.title}: ${[d.a, d.b].filter(Boolean).join(LANG === "ar" ? " و " : " & ")}`;
      if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {
        b.removeAttribute("target");
        b.href = "#"; b.addEventListener("click", (e) => {
          e.preventDefault();
          const esc = (s) => String(s || "").replace(/[\\,;]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
          const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//sozkalimat//invite//EN", "BEGIN:VEVENT", `UID:${Date.now()}@sozkalimat.com`, `DTSTAMP:${st(new Date())}`, `DTSTART:${st(dt)}`, `DTEND:${st(end)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(d.v)}`, `DESCRIPTION:${esc(location.href)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
          const u = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); const x = document.createElement("a"); x.href = u; x.download = "invitation.ics"; x.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        });
      } else b.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${st(dt)}/${st(end)}&location=${encodeURIComponent(d.v || "")}&details=${encodeURIComponent(location.href)}`;
      a.append(b);
    }
    const ph = String(d.p || "").replace(/\D/g, "");
    if (ph.length >= 8) {
      const who = [d.a, d.b].filter(Boolean).join(LANG === "ar" ? " و " : " & ");
      const y = btn("yes", L.yes, '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'); y.href = `https://wa.me/${ph}?text=${encodeURIComponent(`${L.yesMsg}\n${t.title}: ${who}`)}`;
      const n = btn("no", L.no, '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'); n.href = `https://wa.me/${ph}?text=${encodeURIComponent(`${L.noMsg}\n${t.title}: ${who}`)}`;
      a.append(y, n);
    }
    const sh = btn("wide", L.shareBtn, '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>');
    sh.removeAttribute("target"); sh.href = "#";
    sh.addEventListener("click", async (e) => { e.preventDefault(); const url = location.href; if (navigator.share) { try { await navigator.share({ title: document.title, text: L.share, url }); return; } catch { return; } } open("https://wa.me/?text=" + encodeURIComponent(L.share + "\n" + url), "_blank"); });
    a.append(sh);
    box.after(a);
  }

  // ---------- الأجواء: بتلات، بالونات، نجوم… ----------
  const PAL = { petal: ["#F7C6D0", "#FFFFFF", "#EFA8B8", "#F3D9A4"], henna: ["#C2412D", "#E8A33D", "#F3C98B", "#8E1F2B"], party: ["#FF6B8B", "#FFC145", "#5CC8FF", "#9B7BFF", "#5BE0A0"], grad: ["#E9C46A", "#FFFFFF", "#C9A24A"], ramadan: ["#F3D78A", "#FFFFFF", "#E9C46A"], baby: ["#BFDFFF", "#FFD6E7", "#FFFFFF", "#CDEFE3"], confetti: ["#FF6B8B", "#FFC145", "#5CC8FF", "#9B7BFF"] };
  function ambience(kind, ms = 9000) {
    if (RM) return;
    const c = document.createElement("canvas"); c.className = "fx"; document.body.appendChild(c);
    const x = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    const rs = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }; rs(); addEventListener("resize", rs);
    const col = PAL[kind] || PAL.confetti, W = () => c.width, H = () => c.height, rnd = (a, b) => a + Math.random() * (b - a);
    const up = kind === "party" || kind === "baby";
    const N = kind === "ramadan" ? 34 : 48;
    const P = Array.from({ length: N }, (_, i) => ({ x: rnd(0, W()), y: up ? H() + rnd(0, H() * 0.8) : -rnd(0, H() * 0.9), s: rnd(6, 13) * dpr, v: rnd(0.6, 1.8) * dpr, r: rnd(0, 6.3), w: rnd(-0.03, 0.03), c: col[i % col.length], k: kind === "party" ? (i % 3 ? "confetti" : "balloon") : kind === "grad" ? "confetti" : kind }));
    const t0 = performance.now();
    const draw = (p) => {
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.k === "petal" || p.k === "henna") { x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); x.fill(); x.globalAlpha *= 0.35; x.fillStyle = "#fff"; x.beginPath(); x.ellipse(-p.s * 0.2, -p.s * 0.1, p.s * 0.45, p.s * 0.18, 0, 0, Math.PI * 2); x.fill(); }
      else if (p.k === "balloon") { x.rotate(-p.r + Math.sin(p.r) * 0.15); x.beginPath(); x.ellipse(0, 0, p.s * 1.5, p.s * 1.9, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = dpr; x.beginPath(); x.moveTo(0, p.s * 1.9); x.quadraticCurveTo(p.s * 0.6, p.s * 3.2, 0, p.s * 4.4); x.stroke(); }
      else if (p.k === "ramadan") { x.globalAlpha *= 0.6 + 0.4 * Math.sin(p.r * 3); x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? p.s * 0.35 : p.s; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); }
      else if (p.k === "baby") { x.globalAlpha *= 0.7; x.beginPath(); x.arc(0, 0, p.s * 0.9, 0, Math.PI * 2); x.fill(); }
      else { x.fillRect(-p.s * 0.5, -p.s * 0.25, p.s, p.s * 0.5); }
      x.restore();
    };
    const f = () => {
      const t = performance.now() - t0; x.clearRect(0, 0, W(), H());
      x.globalAlpha = t > ms - 1500 ? Math.max(0, (ms - t) / 1500) : 1;
      for (const p of P) {
        p.r += p.w + (p.k === "ramadan" ? 0.02 : 0);
        if (up) { p.y -= p.v * (p.k === "balloon" ? 1.3 : 0.8); p.x += Math.sin(p.r) * 0.5 * dpr; }
        else { p.y += p.v * (p.k === "ramadan" ? 0.45 : 1); p.x += Math.sin(p.r * 1.3) * 0.9 * dpr; }
        const a = x.globalAlpha; draw(p); x.globalAlpha = a;
      }
      if (t < ms) requestAnimationFrame(f); else { c.remove(); removeEventListener("resize", rs); }
    };
    f();
  }

  // ---------- صفحة العرض ----------
  const vw = $("[data-inv-view]");
  if (vw) (async () => {
    const d = await decode(location.hash.slice(1));
    if (!d || !d.a || !T[d.t]) { $(".iv-bad", vw).hidden = false; $(".gate", vw).hidden = true; return; }
    document.body.dataset.it = d.t; vw.dataset.it = d.t;
    const t = T[d.t];
    document.title = `${t.title}: ${[d.a, d.b].filter(Boolean).join(LANG === "ar" ? " و " : " & ")} 💌`;
    $(".gate-seal b", vw).textContent = initials(d);
    $(".gate-ttl", vw).textContent = t.title;
    const gate = $(".gate", vw), card = $(".ivc", vw);
    render(card, d, true);
    { const ac = $(".iv-acts", vw); if (ac) ac.hidden = true; }
    const open = () => {
      if (gate.classList.contains("open")) return;
      gate.classList.add("open");
      setTimeout(() => { card.hidden = false; const ac = $(".iv-acts", vw); if (ac) ac.hidden = false; $(".iv-own", vw).hidden = false; ambience(t.pt); }, RM ? 0 : 520);
      setTimeout(() => { gate.hidden = true; }, RM ? 0 : 1300);
    };
    gate.addEventListener("click", open);
    gate.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  })();

  // ---------- صانع الدعوة ----------
  const mk = $("[data-inv-make]");
  if (mk) {
    const f = (n) => mk.querySelector(`[name=${n}]`);
    const pv = $(".ivc", mk), out = $(".cres", mk);
    let type = mk.dataset.type || "wedding";
    const qs = new URLSearchParams(location.search); if (qs.get("t") && T[qs.get("t")]) type = qs.get("t");
    const edited = new Set();
    ["h", "x", "o"].forEach((n) => f(n).addEventListener("input", () => edited.add(n)));
    const data = () => ({ t: type, a: f("a").value.trim().slice(0, 60), b: T[type].n2 ? f("b").value.trim().slice(0, 60) : "", h: f("h").value.trim().slice(0, 160), o: f("o").value.trim().slice(0, 200), d: f("d").value, tm: f("tm").value, v: f("v").value.trim().slice(0, 140), m: safeUrl(f("m").value), x: f("x").value.trim().slice(0, 500), p: f("p").value.replace(/\D/g, "").slice(0, 16), i: safeUrl(f("i").value) });
    const clean = (o) => { const r = {}; for (const [k, v] of Object.entries(o)) if (v) r[k] = v; return r; };
    const sync = () => {
      const t = T[type];
      mk.querySelectorAll("button[data-type]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === type)));
      mk.dataset.it = type;
      $(".l-a", mk).textContent = t.n1;
      const nb = $(".f-b", mk); nb.hidden = !t.n2; if (t.n2) $(".l-b", mk).textContent = t.n2;
      if (!edited.has("h")) f("h").value = t.host;
      if (!edited.has("x")) f("x").value = t.msg;
      if (!edited.has("o")) f("o").value = t.top || "";
      out.hidden = true; prev();
    };
    let pt; const prev = () => { clearTimeout(pt); pt = setTimeout(() => { const d = data(); if (!d.a) d.a = T[type].n1; render(pv, d, false); }, 120); };
    mk.addEventListener("input", prev);
    mk.addEventListener("click", async (e) => {
      const tb = e.target.closest("button[data-type]"); if (tb) { type = tb.dataset.type; sync(); return; }
      if (e.target.closest("[data-make]")) {
        const d = data();
        if (!d.a || !d.d) { toastMsg(L.need); (d.a ? f("d") : f("a")).focus(); return; }
        const link = location.origin + HOME + "i.html#" + (await encode(clean(d)));
        out.hidden = false; $("input", out).value = link;
        $("[data-wa]", out).href = "https://wa.me/?text=" + encodeURIComponent(L.share + "\n" + link);
        $("[data-open]", out).href = link; out.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (e.target.closest("[data-copylink]")) { const v = $("input", out).value; try { await navigator.clipboard.writeText(v); } catch { $("input", out).select(); document.execCommand("copy"); } toastMsg(L.copied); }
    });
    sync();
  }
  function toastMsg(m) { const t = document.querySelector(".toast"); if (!t) return alert(m); t.textContent = m; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1800); }
})();
