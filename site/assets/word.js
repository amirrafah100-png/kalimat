// كلمة اليوم: لعبة تخمين كلمة من 5 حروف، كلمة جديدة كل يوم
(() => {
  const G = window.__WD, root = document.querySelector("[data-wd]"); if (!G || !root) return;
  const L = G.l, LG = G.lang, N = 5, TRIES = 6;
  const norm = (s) => { s = s.normalize("NFC"); if (LG === "ar") return s.replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي"); if (LG === "tr") return s.toLocaleLowerCase("tr"); return s.toLowerCase(); };
  const up = (c) => (LG === "tr" ? c.toLocaleUpperCase("tr") : LG === "en" ? c.toUpperCase() : c);
  const dec = (b) => new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
  const ANS = dec(G.ans).split(",").map((w) => [...w].reverse().join(""));
  const OK = new Set(G.ok.map(norm)); ANS.forEach((w) => OK.add(norm(w)));
  // رقم اللغز حسب تاريخ الجهاز
  const day0 = new Date(G.start + "T00:00:00"), today = new Date(); today.setHours(0, 0, 0, 0);
  const num = Math.max(1, Math.round((today - day0) / 864e5) + 1);
  let s = 7 + LG.length * 101; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const perm = ANS.map((_, k) => k); for (let k = perm.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [perm[k], perm[j]] = [perm[j], perm[k]]; }
  const ANSW = ANS[perm[(num - 1) % ANS.length]], TARGET = [...norm(ANSW)];

  const grid = root.querySelector(".wd-grid"), kb = root.querySelector(".wd-kb"), toast = root.querySelector(".wd-toast"), endBox = root.querySelector(".wd-end");
  root.querySelector(".wd-num").textContent = `#${num}`;
  const KEY = `wd-${LG}`, SKEY = `wds-${LG}`;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let st = load(KEY, null); if (!st || st.num !== num) st = { num, rows: [], done: false, won: false };
  let stats = load(SKEY, { played: 0, wins: 0, streak: 0, max: 0, dist: [0, 0, 0, 0, 0, 0], last: 0 });
  let cur = [];

  // بناء الشبكة واللوحة
  for (let r = 0; r < TRIES; r++) { const row = document.createElement("div"); row.className = "wd-row"; for (let c = 0; c < N; c++) { const t = document.createElement("div"); t.className = "wd-t"; row.append(t); } grid.append(row); }
  const keys = {};
  G.kb.forEach((line, li) => {
    const row = document.createElement("div"); row.className = "wd-kr";
    if (li === G.kb.length - 1) row.append(mk("enter", L.enter, "wd-k wd-wide"));
    [...line].forEach((ch) => row.append(mk(ch, up(ch), "wd-k")));
    if (li === G.kb.length - 1) row.append(mk("back", "⌫", "wd-k wd-wide"));
    kb.append(row);
  });
  function mk(v, label, cls) { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.dataset.k = v; b.onclick = () => press(v); if (v.length === 1) keys[norm(v)] = b; return b; }
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea")) return;
    if (e.key === "Enter") return press("enter"); if (e.key === "Backspace") return press("back");
    const c = norm(e.key); if (c.length === 1 && keys[c]) press(c);
  });

  function score(g) {
    const res = Array(N).fill("x"), left = {};
    TARGET.forEach((c, k) => { if (g[k] === c) res[k] = "g"; else left[c] = (left[c] || 0) + 1; });
    g.forEach((c, k) => { if (res[k] !== "g" && left[c]) { res[k] = "y"; left[c]--; } });
    return res;
  }
  const rank = { x: 1, y: 2, g: 3 };
  function paintKeys() { const best = {}; st.rows.forEach((g) => score(g).forEach((r, k) => { const c = g[k]; if (!best[c] || rank[r] > rank[best[c]]) best[c] = r; })); for (const c in best) keys[c] && (keys[c].dataset.s = best[c]); }
  function paintRow(r, g, anim) { const tiles = grid.children[r].children, sc = score(g); g.forEach((c, k) => { const t = tiles[k]; t.textContent = up(c); setTimeout(() => { t.dataset.s = sc[k]; t.classList.add("flip"); }, anim ? k * 260 : 0); }); }
  function paintCur() { const r = st.rows.length; if (r >= TRIES) return; const tiles = grid.children[r].children; for (let k = 0; k < N; k++) { tiles[k].textContent = cur[k] ? up(cur[k]) : ""; tiles[k].classList.toggle("full", !!cur[k]); } }
  function say(m, ms = 1600) { toast.textContent = m; toast.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (toast.hidden = true), ms); }
  function shake() { const row = grid.children[st.rows.length]; row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake"); }

  function press(v) {
    if (st.done) return;
    if (v === "back") { cur.pop(); return paintCur(); }
    if (v === "enter") {
      if (cur.length < N) { shake(); return say(L.short); }
      const w = cur.join(""); if (!OK.has(w)) { shake(); return say(L.notWord); }
      const r = st.rows.length; st.rows.push(cur); cur = []; paintRow(r, st.rows[r], true);
      const won = score(st.rows[r]).every((x) => x === "g");
      setTimeout(() => { paintKeys(); if (won || st.rows.length === TRIES) end(won, true); }, N * 260 + 200);
      save(KEY, st); return;
    }
    if (cur.length < N) { cur.push(norm(v)); paintCur(); }
  }
  function end(won, fresh) {
    st.done = true; st.won = won; save(KEY, st);
    if (fresh) {
      stats.played++; if (won) { stats.wins++; stats.dist[st.rows.length - 1]++; stats.streak = stats.last === num - 1 ? stats.streak + 1 : 1; stats.max = Math.max(stats.max, stats.streak); stats.last = num; } else stats.streak = 0;
      save(SKEY, stats); say(won ? L.wins[Math.min(st.rows.length - 1, L.wins.length - 1)] : `${L.was} ${up(ANSW)}`, 2600);
      if (won) grid.children[st.rows.length - 1].classList.add("win");
    }
    showEnd();
  }
  function showEnd() {
    endBox.hidden = false;
    endBox.querySelector(".wd-res").textContent = st.won ? `${L.solved} ${st.rows.length}/6` : `${L.was} ${up(ANSW)}`;
    const S = endBox.querySelectorAll(".wd-stat b"); [stats.played, stats.played ? Math.round((stats.wins / stats.played) * 100) : 0, stats.streak, stats.max].forEach((v, k) => (S[k].textContent = v));
    const mx = Math.max(1, ...stats.dist), dist = endBox.querySelector(".wd-dist"); dist.innerHTML = "";
    stats.dist.forEach((v, k) => { const row = document.createElement("div"); row.innerHTML = `<span>${k + 1}</span><i style="width:${8 + (v / mx) * 92}%"${st.won && st.rows.length === k + 1 ? ' class="on"' : ""}>${v}</i>`; dist.append(row); });
    tick(); setTimeout(() => endBox.scrollIntoView({ behavior: "smooth", block: "nearest" }), 300);
  }
  function tick() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const d = Math.max(0, m - n), h = Math.floor(d / 36e5), mi = Math.floor((d % 36e5) / 6e4), se = Math.floor((d % 6e4) / 1e3); endBox.querySelector(".wd-cd").textContent = [h, mi, se].map((x) => String(x).padStart(2, "0")).join(":"); clearTimeout(tick.t); tick.t = setTimeout(tick, 1000); }
  const shareText = () => `${L.name} #${num} ${st.won ? st.rows.length : "X"}/6\n${st.rows.map((g) => score(g).map((x) => (x === "g" ? "🟩" : x === "y" ? "🟨" : "⬜")).join("")).join("\n")}\n${location.origin}${location.pathname}`;
  endBox.querySelector("[data-share]").onclick = async () => { const t = shareText(); try { if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e && e.name === "AbortError") return; } try { await navigator.clipboard.writeText(t); say(L.copied); } catch { location.href = `https://wa.me/?text=${encodeURIComponent(t)}`; } };
  endBox.querySelector("[data-wa]").onclick = () => (location.href = `https://wa.me/?text=${encodeURIComponent(shareText())}`);
  const help = root.querySelector(".wd-help"); root.querySelector("[data-help]").onclick = () => (help.hidden = !help.hidden);

  st.rows.forEach((g, r) => paintRow(r, g, false)); paintKeys(); paintCur();
  if (st.done) showEnd(); else if (!load("wd-seen", 0)) { help.hidden = false; save("wd-seen", 1); }
})();
