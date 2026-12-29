// العزيمة برابط: دلة تصب قهوة + تفاصيل العزيمة (كل البيانات داخل الرابط)
(() => {
  const Z = window.__AZ; if (!Z) return;
  const L = Z.l, $ = (s, r = document) => r.querySelector(s);
  const b64u = (bytes) => { let s = ""; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  async function pipe(bytes, Stream) { const cs = new Stream("deflate-raw"); const w = cs.writable.getWriter(); w.write(bytes); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
  async function encode(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); if (window.CompressionStream) { try { return "z" + b64u(await pipe(raw, CompressionStream)); } catch {} } return "j" + b64u(raw); }
  async function decode(s) { try { if (s[0] === "z") return JSON.parse(new TextDecoder().decode(await pipe(unb64u(s.slice(1)), DecompressionStream))); if (s[0] === "j") return JSON.parse(new TextDecoder().decode(unb64u(s.slice(1)))); } catch {} return null; }
  const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const safeUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };

  // ---------- الصنع ----------
  const mk = $("[data-az-make]");
  if (mk) {
    let type = "qahwa"; const F = (n) => mk.querySelector(`[name="${n}"]`);
    mk.addEventListener("click", (e) => { const b = e.target.closest("[data-az-type]"); if (b) { type = b.dataset.azType; mk.querySelectorAll("[data-az-type]").forEach((x) => x.setAttribute("aria-pressed", x === b)); } });
    const out = mk.querySelector(".sc-out");
    mk.querySelector("[data-go]").addEventListener("click", async () => {
      const h = F("h").value.trim(); if (!h) { F("h").focus(); return; }
      const d = { t: type, h: h.slice(0, 50), g: F("g").value.trim().slice(0, 50), d: F("d").value, tm: F("tm").value, p: F("p").value.trim().slice(0, 80), m: safeUrl(F("m").value.trim()).slice(0, 400), ph: F("ph").value.replace(/[^\d+]/g, "").slice(0, 16), n: F("n").value.trim().slice(0, 200) };
      const url = `${location.origin}${Z.view}#${await encode(d)}`;
      out.hidden = false; out.querySelector("input").value = url; out.querySelector("[data-open]").href = url;
      out.querySelector("[data-wa]").href = "https://wa.me/?text=" + encodeURIComponent(`${L.waText.replace("{t}", L.types[type])}\n${url}`);
      out.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    out.querySelector("[data-copy]").addEventListener("click", async (e) => { try { await navigator.clipboard.writeText(out.querySelector("input").value); e.target.textContent = L.copied; } catch {} });
  }

  // ---------- العرض ----------
  const vw = $("[data-az-view]");
  if (vw) (async () => {
    const d = location.hash.length > 2 ? await decode(location.hash.slice(1)) : null;
    if (!d || !L.types[d.t]) { vw.querySelector(".cbad").hidden = false; return; }
    vw.querySelector(".az-scene").hidden = false;
    const card = vw.querySelector(".az-card");
    const dt = d.d ? new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }).format(new Date(d.d + "T12:00:00")) : "";
    let tm = ""; if (d.tm) { const [H, M] = d.tm.split(":").map(Number); tm = `${((H + 11) % 12) + 1}:${String(M).padStart(2, "0")} ${H < 12 ? L.am : L.pm}`; }
    const map = d.m || (d.p ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.p) : "");
    const ph = (d.ph || "").replace(/^\+/, "").replace(/^00/, "");
    card.innerHTML = `<p class="az-hi">${esc(d.g ? L.hiName.replace("{g}", d.g) : L.hi)}</p>
<h1>${esc(L.line.replace("{h}", d.h).replace("{t}", L.types[d.t]))}</h1>
${dt || tm ? `<p class="az-when">${esc([dt, tm].filter(Boolean).join(" • "))}</p>` : ""}
${d.p ? `<p class="az-where">${esc(d.p)}</p>` : ""}
${d.n ? `<p class="az-note">${esc(d.n)}</p>` : ""}
<div class="az-btns">${map ? `<a class="az-b" href="${esc(map)}" target="_blank" rel="noopener">${esc(L.map)}</a>` : ""}${ph ? `<a class="az-b ok" href="https://wa.me/${esc(ph)}?text=${encodeURIComponent(L.yesMsg.replace("{t}", L.types[d.t]))}" target="_blank" rel="noopener">${esc(L.yes)}</a><a class="az-b" href="https://wa.me/${esc(ph)}?text=${encodeURIComponent(L.noMsg)}" target="_blank" rel="noopener">${esc(L.no)}</a>` : ""}</div>
<a class="az-own" href="${Z.make}">${esc(L.own)}</a>`;
    setTimeout(() => card.classList.add("on"), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3200);
  })();
})();
