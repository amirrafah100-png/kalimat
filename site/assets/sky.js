// سماء ليلة ميلادك: خريطة نجوم حقيقية وطور القمر، تُحسب وتُرسم بالكامل داخل المتصفح
(() => {
  const root = document.querySelector("[data-sky]"); if (!root) return;
  const K = window.__SKY || {};
  const LANG = K.lang || "ar", NI = LANG === "ar" ? 2 : LANG === "tr" ? 3 : 4, SNI = LANG === "ar" ? 1 : LANG === "tr" ? 2 : 3;
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@400;700&family=Playfair+Display:ital,wght@0,600;1,500&family=Readex+Pro:wght@400;500&display=swap"; document.head.appendChild(f); }
  const RAD = Math.PI / 180, sin = (d) => Math.sin(d * RAD), cos = (d) => Math.cos(d * RAD), norm = (d) => ((d % 360) + 360) % 360;
  let SKY = null;

  // ---------- فلك ----------
  const jdOf = (ms) => ms / 86400000 + 2440587.5;
  const gmst = (jd) => norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * ((jd - 2451545) / 36525) ** 2);
  function sun(jd) {
    const n = jd - 2451545, L = norm(280.46 + 0.9856474 * n), g = norm(357.528 + 0.9856003 * n);
    const lam = L + 1.915 * sin(g) + 0.02 * sin(2 * g), eps = 23.439 - 4e-7 * n;
    return { lam, ra: norm(Math.atan2(cos(eps) * sin(lam), cos(lam)) / RAD), dec: Math.asin(sin(eps) * sin(lam)) / RAD };
  }
  function moon(jd) {
    const d = jd - 2451545, L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, D = 297.85 + 12.190749 * d, Ms = 357.529 + 0.98560028 * d;
    const lam = norm(L + 6.289 * sin(M) - 1.274 * sin(M - 2 * D) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(Ms) - 0.114 * sin(2 * F));
    const bet = 5.128 * sin(F) + 0.281 * sin(M + F) + 0.278 * sin(M - F) + 0.173 * sin(2 * D - F), eps = 23.439 - 4e-7 * d;
    const ra = norm(Math.atan2(sin(lam) * cos(eps) - Math.tan(bet * RAD) * sin(eps), cos(lam)) / RAD);
    const dec = Math.asin(sin(bet) * cos(eps) + cos(bet) * sin(eps) * sin(lam)) / RAD;
    const s = sun(jd), el = norm(lam - s.lam), E = Math.acos(cos(bet) * cos(lam - s.lam)) / RAD;
    const k = (1 - cos(E)) / 2; // الجزء المضيء
    return { ra, dec, k, waxing: el < 180, age: el / 360 * 29.53 };
  }
  function phaseIdx(m) { if (m.k < 0.03) return 0; if (m.k > 0.97) return 4; if (Math.abs(m.k - 0.5) < 0.06) return m.waxing ? 2 : 6; return m.waxing ? (m.k < 0.5 ? 1 : 3) : (m.k < 0.5 ? 7 : 5); }
  function precess(ra, dec, t) { const m = 0.01281, n = 0.00557, td = Math.max(-80, Math.min(80, dec)); return [ra + (m + n * sin(ra) * Math.tan(td * RAD)) * t, dec + n * cos(ra) * t]; }
  function altaz(ra, dec, lst, lat) {
    const H = lst - ra, sa = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H), alt = Math.asin(sa) / RAD;
    const az = Math.atan2(-sin(H) * cos(dec), sin(dec) * cos(lat) - cos(dec) * sin(lat) * cos(H)) / RAD;
    return [alt, az];
  }

  // ---------- الوقت والمكان ----------
  function tzOff(ms, tz) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 60000) * 60000;
  }
  function toUTC(y, mo, d, h, mi, tz) {
    const g = Date.UTC(y, mo - 1, d, h, mi);
    if (!tz) return new Date(y, mo - 1, d, h, mi).getTime();
    try { let u = g - tzOff(g, tz); u = g - tzOff(u, tz); return u; } catch { return g; }
  }

  // ---------- الحالة ----------
  const CITIES = K.cities || [];
  const st = { title: K.defTitle, sub: "", date: K.defDate, time: "21:00", city: K.defCity || 0, geo: null, layout: "sky", theme: "navy", size: "poster", lines: true, cnames: true, mw: true, grid: false };
  const THEMES = {
    navy: { bg: "#0A1430", map: ["#13245A", "#08112B"], ink: "#F4EBD3", soft: "rgba(244,235,211,.62)", ring: "#D9B25A", star: 1, line: "rgba(217,178,90,.55)", lbl: "rgba(244,235,211,.55)", mw: "rgba(190,205,255,.07)", grid: "rgba(244,235,211,.12)" },
    black: { bg: "#050608", map: ["#10131C", "#040508"], ink: "#FFFFFF", soft: "rgba(255,255,255,.6)", ring: "#FFFFFF", star: 1, line: "rgba(255,255,255,.42)", lbl: "rgba(255,255,255,.5)", mw: "rgba(255,255,255,.06)", grid: "rgba(255,255,255,.1)" },
    ivory: { bg: "#F4EEDF", map: ["#14254F", "#0A142E"], ink: "#14213F", soft: "rgba(20,33,63,.7)", ring: "#14213F", star: 1, line: "rgba(217,178,90,.6)", lbl: "rgba(244,235,211,.55)", mw: "rgba(190,205,255,.07)", grid: "rgba(244,235,211,.12)" },
    rose: { bg: "#2A1220", map: ["#4A1F38", "#1E0B16"], ink: "#FBE3D6", soft: "rgba(251,227,214,.65)", ring: "#E8B49A", star: 1, line: "rgba(232,180,154,.55)", lbl: "rgba(251,227,214,.55)", mw: "rgba(255,210,220,.07)", grid: "rgba(251,227,214,.12)" },
    emerald: { bg: "#06231C", map: ["#0F4A3A", "#041A14"], ink: "#F6E7B8", soft: "rgba(246,231,184,.65)", ring: "#D9B25A", star: 1, line: "rgba(217,178,90,.55)", lbl: "rgba(246,231,184,.55)", mw: "rgba(200,255,230,.06)", grid: "rgba(246,231,184,.12)" },
  };
  const AR = LANG === "ar";
  const F_T = AR ? '"Aref Ruqaa","Amiri",serif' : '"Playfair Display",Georgia,serif', F_B = '"Readex Pro",system-ui,sans-serif';

  function place() { if (st.geo) return { name: K.myPlace, lat: st.geo[0], lon: st.geo[1], tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; const c = CITIES[st.city] || CITIES[0]; return { name: c[NI - 2] || c[0], lat: c[3], lon: c[4], tz: c[5] }; }
  function moment() {
    const [y, mo, d] = (st.date || K.defDate).split("-").map(Number), [h, mi] = (st.time || "21:00").split(":").map(Number), P = place();
    const ms = toUTC(y, mo, d, h || 0, mi || 0, P.tz), jd = jdOf(ms);
    return { P, ms, jd, lst: norm(gmst(jd) + P.lon), t: (jd - 2451545) / 365.25, y, mo, d, h, mi };
  }
  const fmt = (o) => { try { return new Intl.DateTimeFormat(`${LANG}-u-nu-latn`, o); } catch { return new Intl.DateTimeFormat("en", o); } };
  function dateLines(M) {
    const local = new Date(Date.UTC(M.y, M.mo - 1, M.d, 12));
    const g = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(local);
    let hj = ""; try { hj = new Intl.DateTimeFormat(`${LANG}-u-ca-islamic-umalqura-nu-latn`, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(local); if (!/\d/.test(hj)) hj = ""; } catch {}
    if (hj && !AR) hj = hj.replace(/ AH$/, "") + " AH";
    return { g: `${g}، ${st.time}`.replace("،", AR ? "،" : ","), hj };
  }
  const coord = (P) => `\u2066${Math.abs(P.lat).toFixed(2)}°${P.lat >= 0 ? "N" : "S"} ${Math.abs(P.lon).toFixed(2)}°${P.lon >= 0 ? "E" : "W"}\u2069`;

  // ---------- رسم ----------
  function starColor(bv) { return bv < 0 ? "#CFE0FF" : bv < 0.4 ? "#F2F5FF" : bv < 0.8 ? "#FFF6E0" : bv < 1.3 ? "#FFE2B8" : "#FFCB9A"; }
  function moonDisc(ctx, x, y, r, m, south) {
    ctx.save(); ctx.translate(x, y); if (south) ctx.scale(-1, 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = "#1C2233"; ctx.fill();
    const o = document.createElement("canvas"); o.width = o.height = Math.ceil(r * 2 + 2); const c = o.getContext("2d"); c.translate(r + 1, r + 1);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, "#FBF8EF"); g.addColorStop(1, "#D9D3C2");
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    c.fillStyle = "rgba(120,112,98,.28)"; for (const [a, b, s] of [[-0.25, -0.3, 0.28], [0.2, -0.35, 0.2], [0.05, 0.1, 0.24], [-0.35, 0.25, 0.18], [0.35, 0.2, 0.14], [0.1, 0.45, 0.1]]) { c.beginPath(); c.ellipse(a * r, b * r, s * r, s * r * 0.8, a * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(-0.1 * r, 0.62 * r, 0.06 * r, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = "destination-in"; c.fillStyle = "#fff"; c.beginPath();
    const ex = r * Math.abs(1 - 2 * m.k), right = m.waxing;
    c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, !right); // نصف مضيء
    if (m.k < 0.5) c.ellipse(0, 0, ex, r, 0, Math.PI / 2, -Math.PI / 2, right); else c.ellipse(0, 0, ex, r, 0, Math.PI / 2, -Math.PI / 2, !right);
    c.closePath(); c.fill();
    if (m.k > 0.03) ctx.drawImage(o, -r - 1, -r - 1);
    ctx.restore();
  }
  function wrapText(ctx, t, maxW) { ctx.font = ctx.font; const w = t.split(" "), out = []; let line = ""; for (const x of w) { const tt = line ? line + " " + x : x; if (ctx.measureText(tt).width > maxW && line) { out.push(line); line = x; } else line = tt; } if (line) out.push(line); return out.slice(0, 2); }
  function txt(ctx, t, x, y, font, color, align = "center") { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.direction = /[\u0600-\u06FF]/.test(t) ? "rtl" : "ltr"; ctx.fillText(t, x, y); }

  function drawSky(ctx, W, H, th, M, m) {
    const story = H > 1400, cx = W / 2, cy = story ? 860 : 545, R = story ? 460 : 430;
    const proj = (alt, az) => { const z = Math.min(90 - alt, 172), r = R * Math.tan(z * RAD / 2); return [cx - r * sin(az), cy - r * cos(az)]; };
    const pos = (ra, dec) => { const [a, d] = precess(ra, dec, M.t); return altaz(a, d, M.lst, M.P.lat); };
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(cx, cy - R * 0.2, R * 0.1, cx, cy, R); g.addColorStop(0, th.map[0]); g.addColorStop(1, th.map[1]); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (st.mw && SKY.mw) {
      ctx.save(); try { ctx.filter = "blur(10px)"; } catch {}
      for (const p of SKY.mw) { ctx.fillStyle = th.mw; ctx.beginPath(); for (let i = 1; i < p.length; i += 2) { const [al, az] = pos(p[i], p[i + 1]); const [x, y] = proj(al, az); i === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    if (st.grid) { ctx.strokeStyle = th.grid; ctx.lineWidth = 1; for (const a of [30, 60]) { const r = R * Math.tan((90 - a) * RAD / 2); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); } for (let az = 0; az < 360; az += 45) { const [x, y] = proj(0, az); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); } }
    if (st.lines) {
      ctx.strokeStyle = th.line; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      for (const c of SKY.lines) for (const seg of c) { let prev = null; for (const [ra, dec] of seg) { const [al, az] = pos(ra, dec); const p = al > -8 ? proj(al, az) : null; if (p && prev) { ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); } prev = p; } }
    }
    const sc = R / 430;
    for (const [ra, dec, mag, bv] of SKY.stars) {
      const [al, az] = pos(ra, dec); if (al < -1) continue; const [x, y] = proj(al, az);
      const r = Math.max(0.55, (6 - mag) * 1.05) * sc;
      if (mag < 1.6) { const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 4); gl.addColorStop(0, "rgba(255,255,255,.35)"); gl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = starColor(bv); ctx.globalAlpha = mag > 4.5 ? 0.75 : 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (st.cnames) {
      ctx.font = `400 ${Math.round(15 * sc)}px ${F_B}`;
      for (const id in SKY.cons) { const c = SKY.cons[id]; if (c[5] > 1) continue; const [al, az] = pos(c[0], c[1]); if (al < 12) continue; const [x, y] = proj(al, az); txt(ctx, c[NI] || c[4], x, y + 16 * sc, `400 ${Math.round(15 * sc)}px ${F_B}`, th.lbl); }
      for (const n of SKY.names) { const s = SKY.stars[n[0]]; if (s[2] > 1.0) continue; const [al, az] = pos(s[0], s[1]); if (al < 8) continue; const [x, y] = proj(al, az); txt(ctx, n[SNI], x, y - 14 * sc, `500 ${Math.round(13 * sc)}px ${F_B}`, th.lbl); }
    }
    const [mal, maz] = altaz(m.ra, m.dec, M.lst, M.P.lat);
    if (mal > 0) { const [x, y] = proj(mal, maz); const gl = ctx.createRadialGradient(x, y, 0, x, y, 60 * sc); gl.addColorStop(0, "rgba(255,250,230,.25)"); gl.addColorStop(1, "rgba(255,250,230,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 60 * sc, 0, Math.PI * 2); ctx.fill(); moonDisc(ctx, x, y, 17 * sc, m, M.P.lat < 0); }
    ctx.restore();
    ctx.strokeStyle = th.ring; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    const cd = K.card; for (const [i, a] of [[0, 0], [1, 90], [2, 180], [3, 270]]) { const x = cx - (R + 30) * sin(a), y = cy - (R + 30) * cos(a); txt(ctx, cd[i], x, y, `500 17px ${F_B}`, th.soft); }
    return cy + R + 50;
  }
  function drawMoonLayout(ctx, W, H, th, M, m) {
    const story = H > 1400, cx = W / 2, cy = story ? 820 : 520, r = story ? 340 : 300;
    const gl = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.6); gl.addColorStop(0, "rgba(255,248,225,.16)"); gl.addColorStop(1, "rgba(255,248,225,0)"); ctx.fillStyle = gl; ctx.fillRect(0, cy - r * 2, W, r * 4);
    ctx.fillStyle = th.ink; for (let i = 0; i < 140; i++) { const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * W, y = (Math.sin(i * 47.3 + 1) * 0.5 + 0.5) * (cy + r * 1.3); if (Math.hypot(x - cx, y - cy) < r * 1.15) continue; ctx.globalAlpha = 0.2 + (i % 5) * 0.12; ctx.beginPath(); ctx.arc(x, y, 0.6 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
    moonDisc(ctx, cx, cy, r, m, M.P.lat < 0);
    if (m.k < 0.03) { ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    const ph = K.phases[phaseIdx(m)];
    txt(ctx, ph, cx, cy + r + 78, `700 ${AR ? 70 : 60}px ${F_T}`, th.ring);
    txt(ctx, K.lit.replace("{p}", Math.round(m.k * 100)).replace("{d}", Math.round(m.age)), cx, cy + r + 140, `400 24px ${F_B}`, th.soft);
    return cy + r + 190;
  }

  function render(cv, scale) {
    const W = 1080, H = st.size === "story" ? 1920 : 1350;
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    const ctx = cv.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const th = THEMES[st.theme], M = moment(), m = moon(M.jd);
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = th.ring; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.strokeRect(28, 28, W - 56, H - 56); ctx.globalAlpha = 1;
    let y = st.layout === "moon" ? drawMoonLayout(ctx, W, H, th, M, m) : drawSky(ctx, W, H, th, M, m);
    const space = H - 70 - y, story = H > 1400;
    const t = (st.title || "").trim();
    if (t) { ctx.font = `700 ${AR ? 64 : 54}px ${F_T}`; const ls = wrapText(ctx, t, W - 160); const lh = AR ? 78 : 66; y += story ? 70 : 34; for (const l of ls) { txt(ctx, l, W / 2, y, `700 ${AR ? 64 : 54}px ${F_T}`, th.ink); y += lh; } }
    if (st.sub.trim()) { y += 4; txt(ctx, st.sub.trim(), W / 2, y, `${AR ? 700 : "italic 500"} ${AR ? 40 : 36}px ${AR ? '"Amiri",serif' : F_T}`, th.ring); y += 54; }
    const dl = dateLines(M), P = M.P;
    ctx.fillStyle = th.ring; ctx.globalAlpha = 0.7; ctx.fillRect(W / 2 - 60, y, 120, 2); ctx.globalAlpha = 1; y += 36;
    txt(ctx, dl.g, W / 2, y, `500 24px ${F_B}`, th.ink); y += 36;
    if (dl.hj) { txt(ctx, dl.hj, W / 2, y, `400 22px ${F_B}`, th.soft); y += 34; }
    txt(ctx, `${P.name}  ${coord(P)}`, W / 2, y, `400 20px ${F_B}`, th.soft); y += 34;
    if (st.layout !== "moon") { const ph = K.phases[phaseIdx(m)]; const s = K.moonLine.replace("{ph}", ph).replace("{p}", Math.round(m.k * 100)); ctx.font = `400 20px ${F_B}`; const w = ctx.measureText(s).width; moonDisc(ctx, W / 2 + (AR ? w / 2 + 18 : -w / 2 - 18), y, 11, m, P.lat < 0); txt(ctx, s, W / 2, y, `400 20px ${F_B}`, th.soft); }
    ctx.font = `500 17px ${F_B}`; ctx.fillStyle = th.soft; ctx.globalAlpha = 0.7; ctx.textAlign = "center"; ctx.direction = "ltr"; ctx.fillText(K.domain || "sozkalimat.com", W / 2, H - 48); ctx.globalAlpha = 1;
    return m;
  }

  // ---------- واجهة ----------
  const $ = (s) => root.querySelector(s), big = $("[data-sky-cv]"), info = $("[data-sky-info]");
  const I = { title: $("[data-sky-title]"), sub: $("[data-sky-sub]"), date: $("[data-sky-date]"), time: $("[data-sky-time]"), city: $("[data-sky-city]") };
  I.title.value = st.title; I.date.value = st.date; I.time.value = st.time;
  I.city.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c[NI - 2] || c[0]}</option>`).join(""); I.city.value = st.city;
  let raf = 0;
  const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!SKY) return; const m = render(big, 1); root.classList.toggle("story", st.size === "story"); if (info) info.textContent = K.infoLine.replace("{ph}", K.phases[phaseIdx(m)]).replace("{p}", Math.round(m.k * 100)); }); };
  const sync = () => { st.title = I.title.value.slice(0, 60); st.sub = I.sub.value.slice(0, 40); st.date = I.date.value || K.defDate; st.time = I.time.value || "21:00"; draw(); };
  for (const k of ["title", "sub", "date", "time"]) I[k].addEventListener("input", sync);
  I.city.addEventListener("change", () => { st.city = +I.city.value; st.geo = null; geoB.removeAttribute("aria-pressed"); draw(); });
  root.addEventListener("click", (e) => {
    const c = e.target.closest("[data-sky-opt]"); if (c) { const [k, v] = c.dataset.skyOpt.split(":"); st[k] = v; root.querySelectorAll(`[data-sky-opt^="${k}:"]`).forEach((x) => x.setAttribute("aria-pressed", x === c)); draw(); return; }
    const t = e.target.closest("[data-sky-tog]"); if (t) { const k = t.dataset.skyTog; st[k] = !st[k]; t.setAttribute("aria-pressed", st[k]); draw(); return; }
    const p = e.target.closest("[data-sky-preset]"); if (p) { I.title.value = p.dataset.skyPreset; sync(); I.sub.focus(); }
  });
  const geoB = $("[data-sky-geo]");
  geoB.addEventListener("click", () => { if (!navigator.geolocation) return; geoB.disabled = true; navigator.geolocation.getCurrentPosition((p) => { st.geo = [p.coords.latitude, p.coords.longitude]; geoB.disabled = false; geoB.setAttribute("aria-pressed", "true"); draw(); }, () => { geoB.disabled = false; }, { timeout: 10000 }); });

  const fileName = () => `sky-${st.date}.png`;
  const blob = () => new Promise((r) => big.toBlob(r, "image/png"));
  $("[data-sky-save]").addEventListener("click", async () => { const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const sh = $("[data-sky-share]");
  sh.addEventListener("click", async () => { const b = await blob(), f = new File([b], fileName(), { type: "image/png" }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: `${K.shareText} ${location.href}` }); else if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); sh.textContent = K.copied; } } catch {} });

  fetch(K.data).then((r) => r.json()).then((d) => { SKY = d; draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); setTimeout(draw, 1500); });
  window.__skyTest = { moon, sun, gmst, jdOf, toUTC, phaseIdx, altaz, precess };
})();
