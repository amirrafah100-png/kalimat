// مسابقة 10 أسئلة من بنك الأسئلة، مع النتيجة والمشاركة
(() => {
  const G = window.__QZ, root = document.querySelector("[data-qz]"); if (!G || !root) return;
  const L = G.l, B = G.q, $ = (s) => root.querySelector(s);
  const sStart = $(".qz-start"), sQ = $(".qz-q"), sEnd = $(".qz-end"), qT = $(".qz-qt"), qA = $(".qz-as"), bar = $(".md-bar i"), cnt = $(".qz-n"), ex = $(".qz-x"), next = $("[data-next]");
  let set = [], i = 0, score = 0;
  const pick = (n) => { const a = B.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a.slice(0, n).map((k) => B[k]); };
  function start() { set = pick(Math.min(10, B.length)); i = 0; score = 0; sStart.hidden = true; sEnd.hidden = true; sQ.hidden = false; ask(); sQ.scrollIntoView({ behavior: "smooth", block: "center" }); }
  function ask() {
    const q = set[i]; qT.textContent = q.q; cnt.textContent = `${i + 1} / ${set.length}`; bar.style.width = `${(i / set.length) * 100}%`; ex.hidden = true; next.hidden = true; qA.innerHTML = "";
    q.o.forEach((o, k) => { const b = document.createElement("button"); b.type = "button"; b.className = "md-a"; b.textContent = o; b.onclick = () => answer(k); qA.append(b); });
    sQ.classList.remove("md-in"); void sQ.offsetWidth; sQ.classList.add("md-in");
  }
  function answer(k) {
    const q = set[i], bs = qA.querySelectorAll("button"); bs.forEach((b) => (b.disabled = true));
    bs[q.c].classList.add("ok"); if (k !== q.c) bs[k].classList.add("no"); else score++;
    ex.hidden = !q.x; ex.textContent = q.x ? `${k === q.c ? "✅" : "❌"} ${q.x}` : ""; next.hidden = false; next.textContent = i < set.length - 1 ? L.next : L.result; next.focus({ preventScroll: true });
  }
  next.onclick = () => { i++; i < set.length ? ask() : end(); };
  function end() {
    sQ.hidden = true; sEnd.hidden = false; bar.style.width = "100%";
    const t = score >= 9 ? L.r[3] : score >= 7 ? L.r[2] : score >= 4 ? L.r[1] : L.r[0];
    sEnd.querySelector(".qz-score").textContent = `${score} / ${set.length}`; sEnd.querySelector(".qz-t").textContent = t;
    sEnd.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  $("[data-go]").onclick = start; $("[data-again]").onclick = start;
  $("[data-share]").onclick = async () => { const t = `${L.wa.replace("{s}", score).replace("{n}", set.length)}\n${location.origin}${location.pathname}`; try { if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e && e.name === "AbortError") return; } location.href = `https://wa.me/?text=${encodeURIComponent(t)}`; };
})();
