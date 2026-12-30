// عدّاد رأس السنة: عدّ تنازلي حسب توقيت الزائر + مدن العالم + ألعاب نارية عند منتصف الليل
(() => {
  const G = window.__CD, root = document.querySelector("[data-cd]"); if (!G || !root) return;
  const L = G.l, $ = (s) => root.querySelector(s), nums = root.querySelectorAll(".cd-n b"), head = $(".cd-y"), sub = $(".cd-sub"), world = document.querySelector(".cd-world"), cel = $(".cd-cel");
  const fmt = (n) => new Intl.NumberFormat("en-US", { useGrouping: false }).format(n), pad = (n) => fmt(n).padStart(2, fmt(0));
  // فرق التوقيت لمدينة بتاريخ معيّن (بالدقائق)
  function off(tz, d) { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value])); return (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - d.getTime()) / 6e4; }
  const nyIn = (tz, y) => { const guess = Date.UTC(y, 0, 1); return guess - off(tz, new Date(guess)) * 6e4; };
  let year = new Date().getFullYear() + 1;
  // إذا نحن بأول يوم بالسنة، خلّي الاحتفال ظاهر
  const now0 = new Date(); if (now0.getMonth() === 0 && now0.getDate() === 1) year = now0.getFullYear();
  const target = () => new Date(year, 0, 1).getTime();
  head.textContent = L.title.replace("{y}", fmt(year));

  function cities(now) {
    world.innerHTML = "";
    const rows = G.cities.map(([tz, name]) => { let t; try { t = nyIn(tz, year); } catch { return null; } return { name, t }; }).filter(Boolean).sort((a, b) => a.t - b.t);
    for (const r of rows) {
      const li = document.createElement("li"), d = r.t - now, done = d <= 0;
      li.className = done ? "done" : "";
      let txt; if (done) txt = L.done; else { const h = Math.floor(d / 36e5), m = Math.floor((d % 36e5) / 6e4); txt = h >= 24 ? L.days.replace("{d}", fmt(Math.floor(h / 24))).replace("{h}", fmt(h % 24)) : L.hm.replace("{h}", fmt(h)).replace("{m}", fmt(m)); }
      li.innerHTML = `<span>${r.name}</span><b>${done ? "🎉 " : ""}${txt}</b>`; world.append(li);
    }
  }
  let fired = false, lastCities = 0;
  function tick() {
    const now = Date.now(), d = target() - now;
    if (d <= 0) {
      nums.forEach((n) => (n.textContent = pad(0))); sub.textContent = L.happy.replace("{y}", fmt(year));
      if (!fired) { fired = true; cel.hidden = false; root.classList.add("party"); start(); }
      if (now - target() > 864e5) { year++; fired = false; cel.hidden = true; root.classList.remove("party"); head.textContent = L.title.replace("{y}", fmt(year)); }
    } else {
      const v = [Math.floor(d / 864e5), Math.floor((d % 864e5) / 36e5), Math.floor((d % 36e5) / 6e4), Math.floor((d % 6e4) / 1e3)];
      v.forEach((x, k) => (nums[k].textContent = pad(x))); sub.textContent = d < 6e4 ? L.last : L.left;
      root.classList.toggle("near", d < 6e4);
    }
    if (now - lastCities > 15000) { lastCities = now; cities(now); }
    setTimeout(tick, 1000 - (now % 1000) + 5);
  }

  // ألعاب نارية بملء الشاشة
  const cv = $(".cd-fw"), ctx = cv.getContext("2d"); let parts = [], run = false, nextB = 0;
  const COLS = ["#FFD67A", "#FFF3D6", "#FF8FB1", "#8FE3FF", "#FFB347", "#C9A7FF", "#9BFFB0"];
  function size() { const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function burst(w, h, t) { const x = w * (0.15 + Math.random() * 0.7), y = h * (0.12 + Math.random() * 0.4), c = COLS[Math.floor(Math.random() * COLS.length)], n = 60 + Math.floor(Math.random() * 40), sp = 2.2 + Math.random() * 2.4; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, v = sp * (0.6 + Math.random() * 0.5); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, b: t, life: 1300 + Math.random() * 800 }); } }
  function frame(t) {
    const w = cv.clientWidth, h = cv.clientHeight; ctx.clearRect(0, 0, w, h);
    if (t > nextB) { burst(w, h, t); nextB = t + 350 + Math.random() * 500; }
    ctx.globalCompositeOperation = "lighter"; parts = parts.filter((p) => t - p.b < p.life);
    for (const p of parts) { const k = (t - p.b) / 16.7, f = (q) => [p.x + p.vx * q * (1 - q / 240), p.y + p.vy * q * (1 - q / 240) + 0.02 * q * q], [x, y] = f(k), [x2, y2] = f(Math.max(0, k - 4)); const a = 1 - (t - p.b) / p.life; ctx.globalAlpha = a * a; ctx.strokeStyle = p.c; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; if (run) requestAnimationFrame(frame);
  }
  function start() { if (run || matchMedia("(prefers-reduced-motion: reduce)").matches) return; run = true; size(); requestAnimationFrame(frame); }
  addEventListener("resize", () => run && size());
  $("[data-try]").onclick = () => { cel.hidden = false; root.classList.add("party"); start(); setTimeout(() => { if (target() > Date.now()) { run = false; cel.hidden = true; root.classList.remove("party"); ctx.clearRect(0, 0, cv.width, cv.height); } }, 6000); };
  $("[data-share]").onclick = async () => { const t = `${L.wa}\n${location.origin}${location.pathname}`; try { if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e && e.name === "AbortError") return; } location.href = `https://wa.me/?text=${encodeURIComponent(t)}`; };
  tick();
})();
