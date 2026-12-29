// إمساكية رمضان: عدّاد مباشر، تمييز اليوم، طباعة ومشاركة، ومواقيت حسب الموقع
(() => {
  const D = window.__IMS; if (!D) return;
  const L = D.l, $ = (s) => document.querySelector(s);
  const box = $("[data-ims-live]"); if (!box) return;
  const lbl = box.querySelector(".ims-lbl"), cdb = box.querySelector(".cd-box"), tdy = box.querySelector(".ims-today");
  let rows = D.r || null, tz = D.tz || undefined;
  const hm = (ms) => new Date(ms).toLocaleTimeString(D.ar ? "ar-u-nu-latn" : D.loc, { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: D.loc !== "tr" });
  const pad = (n) => String(n).padStart(2, "0");
  function show(label, ms) {
    lbl.textContent = label;
    const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, x = s % 60;
    const v = d ? [[d, 0], [h, 1], [m, 2], [x, 3]] : [[Math.floor(s / 3600), 1], [m, 2], [x, 3]];
    cdb.style.gridTemplateColumns = `repeat(${v.length},minmax(0,1fr))`;
    cdb.innerHTML = v.map(([n, i], k) => `<div><b>${k ? pad(n) : n}</b><span>${L.u[i]}</span></div>`).join("");
  }
  let marked = -1;
  function tick() {
    if (!rows || !rows.length) return;
    const now = Date.now(), n = rows.length;
    let i = -1; for (let k = 0; k < n; k++) if (now >= rows[k][0]) i = k;
    if (i !== marked && !D.geoMode) {
      document.querySelectorAll("tr.today").forEach((t) => t.classList.remove("today"));
      const tr = document.querySelector(`tr[data-day="${i}"]`); if (tr && now < rows[i][0] + 864e5) tr.classList.add("today");
      marked = i;
    }
    if (now < rows[0][1] && (i < 0 || D.geoMode)) {
      if (i < 0 && !D.geoMode) show(L.toRam, rows[0][1] - now);
      else show(L.toIms, rows[0][1] - now);
    } else {
      const r = rows[Math.max(i, 0)];
      if (now < r[1]) show(L.toIms, r[1] - now);
      else if (now < r[2]) show(L.toIft, r[2] - now);
      else if (rows[i + 1]) show(L.toSuhur, rows[i + 1][1] - now);
      else { lbl.textContent = L.done; cdb.innerHTML = ""; tdy.textContent = ""; return; }
    }
    const r = rows[Math.min(Math.max(i, 0), n - 1)];
    tdy.innerHTML = `<span>${i >= 0 ? L.today + " · " : ""}${L.imsak}:</span> <b>${hm(r[1])}</b> &nbsp; <span>${L.maghrib}:</span> <b>${hm(r[2])}</b>`;
  }
  if (rows) { tick(); setInterval(tick, 1000); }
  // طباعة ومشاركة
  const pb = $("[data-print]"); if (pb) pb.onclick = () => window.print();
  const sb = $("[data-share]"); if (sb) sb.onclick = async () => {
    const data = { title: document.title, url: location.href.split("#")[0] };
    try { if (navigator.share) return await navigator.share(data); } catch (e) { return; }
    location.href = `https://wa.me/?text=${encodeURIComponent(`${document.querySelector("h1").textContent}\n${data.url}`)}`;
  };
  // حسب موقعي
  const gb = $("[data-geo]"); if (!gb || !window.PT) return;
  const METH = { "Asia/Riyadh": "umm", "Asia/Aden": "umm", "Asia/Kuwait": "kw", "Asia/Dubai": "gulf", "Asia/Qatar": "qa", "Asia/Bahrain": "qa", "Africa/Cairo": "egypt", "Africa/Khartoum": "egypt", "Asia/Amman": "jo", "Asia/Hebron": "jo", "Asia/Gaza": "jo", "Asia/Muscat": "jo", "Africa/Tunis": "tn", "Africa/Casablanca": "ma", "Europe/Istanbul": "tr", "Asia/Karachi": "kar", "Asia/Dhaka": "kar", "Asia/Kolkata": "kar", "Asia/Kuala_Lumpur": "jakim", "Asia/Singapore": "jakim", "Asia/Jakarta": "jakim" };
  gb.onclick = () => {
    const sp = gb.querySelector("span"), orig = sp.textContent; sp.textContent = L.geoWait;
    navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => {
      sp.textContent = orig;
      const z = Intl.DateTimeFormat().resolvedOptions().timeZone, meth = METH[z] || (/^America\//.test(z) ? "isna" : "mwl"), off = D.ar && meth !== "tr" ? 10 : 0;
      const t = new Date(), day = (k) => Date.UTC(t.getFullYear(), t.getMonth(), t.getDate() + k);
      rows = [0, 1].map((k) => { const x = PT.times(day(k), p.coords.latitude, p.coords.longitude, meth, true); return [new Date(t.getFullYear(), t.getMonth(), t.getDate() + k).getTime(), x.fajr - off * 6e4, x.maghrib]; });
      D.geoMode = true; tz = undefined; box.hidden = false; tick(); setInterval(tick, 1000);
      let n = box.querySelector(".calc-note"); if (!n) { n = document.createElement("p"); n.className = "calc-note"; box.append(n); } n.textContent = L.geoNote;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }, () => { sp.textContent = orig; alertBox(); }, { timeout: 15000, maximumAge: 6e5 }) : alertBox();
    function alertBox() { box.hidden = false; lbl.textContent = L.geoErr; cdb.innerHTML = ""; tdy.textContent = ""; }
  };
})();
