// سبحة إلكترونية: عداد بأذكار جاهزة، هدف، اهتزاز، وحفظ على الجهاز
(() => {
  const G = window.__TS, root = document.querySelector("[data-ts]"); if (!G || !root) return;
  const L = G.l, D = G.dh, $ = (s) => root.querySelector(s), btn = $(".ts-btn"), num = $(".ts-num"), zt = $(".ts-z"), ztr = $(".ts-tr"), ring = $(".ts-ring circle:last-child"), tgtSel = $("[name=tgt]"), tot = $(".ts-tot b"), rounds = $(".ts-rounds b");
  const K = "ts-" + G.lang, load = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch {} };
  const today = new Date().toDateString();
  let S = Object.assign({ z: 0, n: 0, r: 0, tgt: "33", day: today, total: 0 }, load()); if (S.day !== today) { S.day = today; S.total = 0; }
  const C = 2 * Math.PI * 140;
  function show() {
    const z = D[S.z]; zt.textContent = z[0]; ztr.textContent = z[1] || ""; ztr.hidden = !z[1];
    num.textContent = S.n; tot.textContent = S.total; rounds.textContent = S.r; tgtSel.value = S.tgt;
    const t = +S.tgt, pr = !t ? 0 : S.n && S.n % t === 0 ? 1 : (S.n % t) / t; ring.style.strokeDashoffset = C * (1 - pr);
    root.querySelectorAll("[data-z]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.z === S.z));
  }
  function tap() {
    S.n++; S.total++; const t = +S.tgt;
    if (t && S.n % t === 0) { S.r++; navigator.vibrate && navigator.vibrate([90, 60, 90]); btn.classList.remove("done"); void btn.offsetWidth; btn.classList.add("done"); }
    else navigator.vibrate && navigator.vibrate(12);
    btn.classList.remove("hit"); void btn.offsetWidth; btn.classList.add("hit"); save(); show();
  }
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(); });
  btn.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tap(); } });
  root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => { S.z = +b.dataset.z; S.n = 0; S.r = 0; save(); show(); }));
  tgtSel.onchange = () => { S.tgt = tgtSel.value; save(); show(); };
  $("[data-reset]").onclick = () => { S.n = 0; S.r = 0; save(); show(); };
  ring.style.strokeDasharray = C; show();
})();
