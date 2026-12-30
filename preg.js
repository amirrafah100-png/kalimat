// حاسبة الحمل وحاسبة الإباضة (حساب تقريبي على جهاز الزائر)
(() => {
  const G = window.__PG, root = document.querySelector("[data-pg]"); if (!G || !root) return;
  const L = G.l, $ = (s) => root.querySelector(s), out = $(".pg-out"), D = 864e5;
  const loc = G.lang === "ar" ? "ar-u-nu-latn" : G.lang === "tr" ? "tr-TR" : "en-GB";
  const fd = (d, o = { day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat(loc, o).format(d);
  const fs = (d) => fd(d, { day: "numeric", month: "short" });
  const day0 = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
  const add = (d, n) => new Date(day0(d).getTime() + n * D);
  const diff = (a, b) => Math.round((day0(a) - day0(b)) / D);
  const today = day0(new Date());
  const dateIn = $("input[type=date]"); dateIn.max = G.mode === "preg" ? "" : add(today, 0).toISOString().slice(0, 10);
  const nf = (n) => String(n);
  const T = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => (m[k] !== undefined ? m[k] : ""));

  function preg() {
    const v = dateIn.value; if (!v) return say(L.need);
    const d = day0(v + "T12:00:00"), m = $("[name=method]").value;
    const lmp = m === "lmp" ? d : m === "conc" ? add(d, -14) : m === "ivf3" ? add(d, -17) : m === "ivf5" ? add(d, -19) : add(d, -280);
    const due = add(lmp, 280), ga = diff(today, lmp), left = diff(due, today);
    if (ga < 0) return say(L.future);
    if (ga > 300) return say(L.past);
    const w = Math.floor(ga / 7), dd = ga % 7, tri = w < 14 ? 1 : w < 28 ? 2 : 3, mon = Math.min(9, Math.floor(ga / 30.44) + 1), pct = Math.min(100, Math.round((ga / 280) * 100));
    const fruit = G.weeks[Math.max(4, Math.min(40, w)) - 4];
    const ms = [[L.ms[0], add(lmp, 13 * 7 + 6)], [L.ms[1], add(lmp, 18 * 7), add(lmp, 22 * 7)], [L.ms[2], add(lmp, 24 * 7), add(lmp, 28 * 7)], [L.ms[3], add(lmp, 37 * 7)], [L.ms[4], due]];
    out.innerHTML = `<div class="pg-hero"><span>${L.dueL}</span><b>${fd(due)}</b><small>${left >= 0 ? T(L.left, { n: nf(left) }) : L.over}</small></div>
<div class="pg-bar"><i style="width:${pct}%"></i></div><p class="pg-pct">${T(L.pct, { p: pct })}</p>
<div class="pg-grid"><div><b>${T(L.wk, { w: nf(w), d: nf(dd) })}</b><span>${L.wkL}</span></div><div><b>${nf(mon)}</b><span>${L.monL}</span></div><div><b>${nf(tri)}</b><span>${L.triL}</span></div><div><b>${fs(add(lmp, 14))}</b><span>${L.concL}</span></div></div>
${w >= 4 ? `<div class="pg-baby"><span class="pg-em">${fruit[0]}</span><p>${T(L.baby, { w: nf(Math.min(40, w)), f: fruit[1] })}</p></div>` : `<p class="calc-note">${L.early}</p>`}
<h3>${L.msH}</h3><ul class="pg-ms">${ms.map(([n, a, b]) => `<li class="${diff(b || a, today) < 0 ? "done" : ""}"><span>${n}</span><b>${b ? `${fs(a)} – ${fs(b)}` : fs(a)}</b></li>`).join("")}</ul>`;
    out.hidden = false; say(""); out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function ovu() {
    const v = dateIn.value; if (!v) return say(L.need);
    const lmp = day0(v + "T12:00:00"), cyc = Math.max(21, Math.min(45, +$("[name=cycle]").value || 28)), per = Math.max(2, Math.min(10, +$("[name=period]").value || 5));
    if (diff(lmp, today) > 0) return say(L.future);
    let k = Math.max(0, Math.floor(diff(today, lmp) / cyc)); const start = add(lmp, k * cyc), cycles = [];
    for (let i = -1; i < 6; i++) { const s = add(start, i * cyc), ov = add(s, cyc - 14); cycles.push({ s, e: add(s, per - 1), f1: add(ov, -5), f2: add(ov, 1), ov, next: add(s, cyc) }); }
    const kind = (d) => { for (const c of cycles) { if (diff(d, c.s) >= 0 && diff(d, c.e) <= 0) return "per"; if (diff(d, c.ov) === 0) return "ov"; if (diff(d, c.f1) >= 0 && diff(d, c.f2) <= 0) return "fer"; } return ""; };
    const cur = cycles.find((c) => diff(today, c.s) >= 0 && diff(today, c.next) < 0) || cycles[1], tk = kind(today);
    const nextOv = cycles.find((c) => diff(c.ov, today) >= 0), nextPer = cycles.find((c) => diff(c.s, today) > 0);
    const cal = (y, m) => { const first = new Date(y, m, 1, 12), dim = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() - G.wkStart + 7) % 7; let h = `<div class="pg-cal"><h4>${fd(first, { month: "long", year: "numeric" })}</h4><div class="pg-dw">${L.dow.map((x) => `<span>${x}</span>`).join("")}</div><div class="pg-days">`; for (let i = 0; i < lead; i++) h += "<i></i>"; for (let d = 1; d <= dim; d++) { const x = new Date(y, m, d, 12); h += `<i class="${kind(x)}${diff(x, today) === 0 ? " now" : ""}">${d}</i>`; } return h + "</div></div>"; };
    out.innerHTML = `<div class="pg-hero ov"><span>${L.todayL}</span><b>${tk === "ov" ? L.tOv : tk === "fer" ? L.tFer : tk === "per" ? L.tPer : L.tLow}</b><small>${T(L.dayN, { n: nf(diff(today, cur.s) + 1), c: nf(cyc) })}</small></div>
<div class="pg-grid"><div><b>${nextOv ? fs(nextOv.ov) : "-"}</b><span>${L.ovL}</span></div><div><b>${nextOv ? `${fs(nextOv.f1)} – ${fs(nextOv.f2)}` : "-"}</b><span>${L.ferL}</span></div><div><b>${nextPer ? fs(nextPer.s) : "-"}</b><span>${L.perL}</span></div><div><b>${fd(add(cur.s, 280 + cyc - 28), { day: "numeric", month: "short", year: "numeric" })}</b><span>${L.dueIf}</span></div></div>
<div class="pg-legend"><span class="per">${L.lg[0]}</span><span class="fer">${L.lg[1]}</span><span class="ov">${L.lg[2]}</span></div>
<div class="pg-cals">${cal(today.getFullYear(), today.getMonth())}${cal(today.getMonth() === 11 ? today.getFullYear() + 1 : today.getFullYear(), (today.getMonth() + 1) % 12)}</div>
<h3>${L.nextH}</h3><div class="pg-tbl"><div class="pg-tr pg-th"><span>${L.cols[0]}</span><span>${L.cols[1]}</span><span>${L.cols[2]}</span></div>${cycles.filter((c) => diff(c.next, today) > 0).slice(0, 6).map((c) => `<div class="pg-tr"><span>${fs(c.s)}</span><span>${fs(c.f1)} – ${fs(c.f2)}</span><span>${fs(c.ov)}</span></div>`).join("")}</div>`;
    out.hidden = false; say(""); out.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const st = $(".pg-st"), say = (m) => { st.hidden = !m; st.textContent = m || ""; };
  $("[data-go]").onclick = G.mode === "preg" ? preg : ovu;
  const mSel = $("[name=method]"); if (mSel) { const lab = $(".pg-dl"); mSel.onchange = () => (lab.textContent = L.dateL[mSel.value]); }
})();
