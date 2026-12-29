// مواقيت الصلاة (مباشر) + بوصلة القبلة
(() => {
  const D = window.__SAL; if (!D || !window.PT) return;
  const L = D.l, $ = (s) => document.querySelector(s), KEYS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const METH = { "Asia/Riyadh": "umm", "Asia/Aden": "umm", "Asia/Kuwait": "kw", "Asia/Dubai": "gulf", "Asia/Qatar": "qa", "Asia/Bahrain": "qa", "Africa/Cairo": "egypt", "Africa/Khartoum": "egypt", "Asia/Amman": "jo", "Asia/Hebron": "jo", "Asia/Gaza": "jo", "Asia/Muscat": "jo", "Africa/Tunis": "tn", "Africa/Casablanca": "ma", "Europe/Istanbul": "tr", "Asia/Karachi": "kar", "Asia/Dhaka": "kar", "Asia/Kolkata": "kar", "Asia/Kuala_Lumpur": "jakim", "Asia/Singapore": "jakim", "Asia/Jakarta": "jakim" };
  const devTz = Intl.DateTimeFormat().resolvedOptions().timeZone, guess = (z) => METH[z] || (/^America\//.test(z) ? "isna" : "mwl");
  const tzOff = (ms, tz) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 6e4) * 6e4; };
  const isRam = (ms) => { try { return +new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", month: "numeric" }).format(new Date(ms)) === 9; } catch { return false; } };
  const pad = (n) => String(n).padStart(2, "0");

  // ===== مواقيت الصلاة =====
  const card = $("[data-sal-live]");
  function startTimes(lat, lng, meth, tz) {
    if (!card) return;
    const fmt = (ms) => new Date(ms).toLocaleTimeString(D.ar ? "ar-u-nu-latn" : D.loc, { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: !D.tr });
    const day = (k) => { const n = Date.now(), ld = new Date(n + tzOff(n, tz)); return Date.UTC(ld.getUTCFullYear(), ld.getUTCMonth(), ld.getUTCDate() + k); };
    let cur = null, d0 = 0;
    const calc = () => { d0 = day(0); cur = [PT.times(d0, lat, lng, meth, isRam(d0)), PT.times(day(1), lat, lng, meth, isRam(day(1)))]; card.querySelectorAll(".sal-list li").forEach((li) => { li.querySelector("b").textContent = fmt(cur[0][li.dataset.k]); });
      document.querySelectorAll("tr.today").forEach((t) => t.classList.remove("today")); const tr = document.querySelector(`tr[data-d="${d0}"]`); if (tr) tr.classList.add("today"); };
    calc(); card.hidden = false;
    const nx = card.querySelector(".sal-next"), cd = card.querySelector(".sal-cd");
    const tick = () => {
      if (day(0) !== d0) calc();
      const now = Date.now(); let k = KEYS.find((x) => x !== "sunrise" && cur[0][x] > now), t = k ? cur[0][k] : cur[1].fajr; if (!k) k = "fajr";
      nx.textContent = L.next.replace("{p}", D.names[KEYS.indexOf(k)]);
      const s = Math.max(0, Math.floor((t - now) / 1000)); cd.hidden = false;
      cd.innerHTML = [[Math.floor(s / 3600), 0], [Math.floor(s / 60) % 60, 1], [s % 60, 2]].map(([n, i], j) => `<div><b>${j ? pad(n) : n}</b><span>${L.u[i]}</span></div>`).join("");
      card.querySelectorAll(".sal-list li").forEach((li) => li.classList.toggle("on", li.dataset.k === k));
    };
    tick(); clearInterval(startTimes.iv); startTimes.iv = setInterval(tick, 1000);
  }
  if (D.city) startTimes(D.city.lat, D.city.lng, D.city.meth, D.city.tz);

  // ===== القبلة =====
  const box = $("[data-qb]"), dialEl = box && box.querySelector(".qb-dial"), needle = box && box.querySelector(".qb-needle"), st = box && box.querySelector(".qb-st");
  let q = D.q != null ? D.q : null, buzzed = false, got = false;
  const bearing = (lat, lng) => { const r = Math.PI / 180, p1 = lat * r, p2 = 21.4225 * r, dl = (39.8262 - lng) * r; const b = (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / r + 360) % 360; const a = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return [Math.round(b * 10) / 10, Math.round(12742 * Math.asin(Math.sqrt(a)))]; };
  function onHeading(h) {
    if (h == null || isNaN(h)) return; got = true; if (q == null) return;
    dialEl.style.setProperty("--r", `${-h}deg`);
    const diff = Math.abs(((q - h + 540) % 360) - 180);
    const ok = diff < 4; box.classList.toggle("ok", ok); st.textContent = ok ? L.ok : L.flat;
    if (ok && !buzzed) { buzzed = true; try { navigator.vibrate && navigator.vibrate([80, 40, 80]); } catch {} } if (diff > 10) buzzed = false;
  }
  async function compass() {
    if (!box) return;
    try { if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") { const p = await DeviceOrientationEvent.requestPermission(); if (p !== "granted") { st.textContent = L.noSensor; return; } } } catch { st.textContent = L.noSensor; return; }
    const abs = (e) => { if (e.absolute && e.alpha != null) onHeading((360 - e.alpha) % 360); };
    const rel = (e) => { if (e.webkitCompassHeading != null) onHeading(e.webkitCompassHeading); else if (e.absolute && e.alpha != null) onHeading((360 - e.alpha) % 360); };
    if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", abs); else window.addEventListener("deviceorientation", rel);
    st.textContent = L.flat;
    setTimeout(() => { if (!got) st.textContent = L.noSensor; }, 3500);
  }
  const setQ = (deg, km) => { q = deg; needle.style.transform = `rotate(${deg}deg)`; const i = box.querySelector(".qb-info"); i.hidden = false; i.querySelector("[data-deg]").textContent = `${deg}° ${L.from}`; i.querySelector("[data-km]").textContent = `${km.toLocaleString()} ${L.km}`; };
  const cb = $("[data-compass]"); if (cb) cb.onclick = () => { cb.hidden = true; compass(); };

  // ===== حسب موقعي (مواقيت أو قبلة) =====
  const gb = $("[data-geo]");
  if (gb) gb.onclick = () => {
    const sp = gb.querySelector("span"), orig = sp.textContent; sp.textContent = L.geoWait;
    const fail = () => { sp.textContent = orig; if (box) st.textContent = L.geoErr; else if (card) { card.hidden = false; card.querySelector(".sal-next").textContent = L.geoErr; } };
    if (box) compass(); // لازم يُطلب إذن البوصلة مع ضغطة الزر نفسها (آيفون)
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition((p) => {
      const { latitude: la, longitude: lo } = p.coords; sp.textContent = orig;
      if (box) { const [deg, km] = bearing(la, lo); setQ(deg, km); gb.hidden = true; if (!got) st.textContent = L.flat; }
      else { startTimes(la, lo, guess(devTz), devTz); let n = card.querySelector(".calc-note"); if (!n) { n = document.createElement("p"); n.className = "calc-note"; card.append(n); } n.textContent = L.geoNote; card.scrollIntoView({ behavior: "smooth", block: "center" }); }
    }, fail, { timeout: 15000, maximumAge: 6e5 });
  };
})();
