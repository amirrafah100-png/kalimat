// SözKalimat AI — Cloudflare Worker
// الكتابة: Gemini (المفتاح بيننحط كـ Secret اسمه GEMINI_KEY، ما بيننحط هون أبداً)
// الرسم: Workers AI (Binding اسمه AI)
// متغيرات اختيارية: GEMINI_MODEL, GEMINI_FALLBACK, ALLOWED_ORIGINS

const DEF_ORIGINS = "https://sozkalimat.com,https://www.sozkalimat.com";
const DIALECTS = {
  fusha: "Modern Standard Arabic (فصحى) with elegant, simple wording",
  shami: "Levantine Arabic dialect (Syrian/Lebanese/Palestinian, شامي)",
  khaleeji: "Gulf Arabic dialect (Saudi/Emirati/Kuwaiti, خليجي)",
  masri: "Egyptian Arabic dialect (مصري)",
  tr: "Turkish (natural, everyday Turkish as people text each other)",
  en: "English (natural, warm, modern)",
};
const TONES = { touching: "touching and heartfelt", romantic: "romantic", funny: "light and funny, never mean", formal: "respectful and formal", proud: "proud and confident" };

const hits = new Map(); // حد بسيط لكل IP (ضمن نفس النسخة)
function limited(ip, kind) {
  const now = Date.now(), key = ip + ":" + kind, max = { img: 6, bnew: 10, badd: 15, bget: 300 }[kind] || 20, win = 3600e3;
  const arr = (hits.get(key) || []).filter((t) => now - t < win);
  if (arr.length >= max) return true;
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}

function cors(origin, env) {
  const ok = (env.ALLOWED_ORIGINS || DEF_ORIGINS).split(",").map((s) => s.trim());
  const allow = ok.includes(origin) ? origin : ok[0];
  return { "Access-Control-Allow-Origin": allow, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}
const json = (o, h, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...h, "Content-Type": "application/json; charset=utf-8" } });

function prompt(mode, text, dialect, tone) {
  const D = DIALECTS[dialect] || DIALECTS.fusha, T = TONES[tone] || TONES.touching;
  const rules = `Write ONLY in ${D}. Be original: avoid clichés and famous quotes. Use concrete, modern, specific details from the user's situation. Keep each item under 60 words. No hashtags, no emojis except at most one at the end. Never include hate, sexual content, insults, threats or anything harmful; if the request asks for that, return gentle, kind items instead.`;
  if (mode === "translit") return `Write this personal name in Arabic script, spelled the way Arabic speakers usually write it (use the well-known Arabic form if the name has one, e.g. Mehmet -> محمد, Ayse -> عائشة, John -> جون):\n"""${text}"""\nReturn 3 spelling options in Arabic letters only, most common first. Each item is only the name, no explanation, no diacritics, no Latin letters.`;
  if (mode === "reply") return `Someone received this message and needs replies they can send back:\n"""${text}"""\nWrite 3 different replies: 1) warm and kind, 2) clever and smart, 3) light and funny (still polite). ${rules}`;
  if (mode === "card") return `Write 3 different short greeting-card messages for this:\n"""${text}"""\nAddress the recipient by name if a name is given and sign naturally if a sender is given. Max 45 words each. ${rules}`;
  if (mode === "invite") return `Write 3 different short, elegant invitation texts inviting guests to this event:\n"""${text}"""\nWarm and welcoming; do not repeat the date, time or venue (they are shown separately). Max 35 words each. ${rules}`;
  if (mode === "poem") return `Turn this idea into short poetry:\n"""${text}"""\nWrite 3 different short poems of 2 to 4 lines each, with rhyme. Separate lines with " / ". Tone: ${T}. ${rules}`;
  return `Write a personal message for this situation:\n"""${text}"""\nWrite 3 different versions. Tone: ${T}. Address the person directly when it fits. ${rules}`;
}

const SCHEMA = { type: "OBJECT", properties: { items: { type: "ARRAY", items: { type: "STRING" } }, scene: { type: "STRING" } }, required: ["items", "scene"] };
const SYSTEM = "You are a gifted writer of greetings, replies and short poems for an Arabic/Turkish/English quotes website. Also return 'scene': one short English description (max 25 words) of a beautiful, text-free, photorealistic or painterly background image that matches the mood (no people's faces, no text, no letters).";

async function gemini(env, model, body) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body: JSON.stringify(body),
  });
  return r;
}

async function write(req, env, h) {
  const b = await req.json().catch(() => ({}));
  const text = String(b.text || "").trim().slice(0, 700);
  if (text.length < (b.mode === "translit" ? 2 : 3)) return json({ error: "short" }, h, 400);
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: prompt(b.mode, text, b.dialect, b.tone) }] }],
    generationConfig: { temperature: 1, maxOutputTokens: 900, responseMimeType: "application/json", responseSchema: SCHEMA },
  };
  const models = [...new Set([env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemini-2.5-flash"].filter(Boolean))];
  const tried = [];
  for (const m of models) {
    const r = await gemini(env, m, body);
    if (!r.ok) { let msg = ""; try { msg = (await r.json())?.error?.message || ""; } catch {} tried.push(`${m}:${r.status}:${msg.slice(0, 90)}`); continue; }
    const d = await r.json();
    const raw = d?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    try {
      const o = JSON.parse(raw);
      const items = (o.items || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 3);
      if (items.length) return json({ items, scene: String(o.scene || "").slice(0, 300), model: m }, h);
    } catch {}
    if (d?.promptFeedback?.blockReason || d?.candidates?.[0]?.finishReason === "SAFETY") return json({ error: "blocked" }, h, 422);
    tried.push(`${m}:empty`);
  }
  return json({ error: "busy", tried }, h, 503);
}

async function image(req, env, h) {
  const b = await req.json().catch(() => ({}));
  const scene = String(b.scene || "soft golden light, calm sea at sunset").replace(/[^\w\s,.'-]/g, " ").slice(0, 300);
  let out;
  try {
    out = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
      prompt: `${scene}. Vertical portrait composition, cinematic, soft light, high detail, no text, no letters, no watermark.`,
      steps: 4,
    });
  } catch (e) { return json({ error: "img", detail: String(e && e.message || e).slice(0, 200) }, h, 502); }
  let img = out && out.image;
  if (!img && out instanceof ReadableStream) { const buf = new Uint8Array(await new Response(out).arrayBuffer()); let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); img = btoa(s); }
  if (!img) return json({ error: "img", detail: "empty" }, h, 502);
  return json({ image: img }, h);
}


// ---------- البطاقة الجماعية (تخزين KV باسم BOARDS) ----------
const BADW = new Set(["كس", "كسك", "كسمك", "زب", "زبي", "نيك", "نيكك", "سكس", "amk", "aq", "piç", "pic", "sik", "sikerim", "yarrak", "shit", "bitch", "cunt", "dick", "sex"]);
const BADP = /(شرموط|منيوك|قحب|عرص|ابن ال?متناك|fuck|porn|siktir|orospu|ananı|amına)/i;
const BAD = { test: (t) => BADP.test(t) || String(t).toLowerCase().split(/[^\p{L}]+/u).some((w) => BADW.has(w)) };
const LINK = /(https?:\/\/|www\.|\.com|\.net|t\.me|wa\.me|@[a-z0-9_]{3,})/i;
const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join(""); };
const clean = (t, n) => String(t || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const pub = (b) => ({ title: b.title, to: b.to, occ: b.occ, from: b.from, lang: b.lang, items: b.items.map(({ id, n, m, c, t }) => ({ id, n, m, c, t })) });
async function board(req, env, h, ip, op) {
  if (!env.BOARDS) return json({ error: "storage" }, h, 503);
  const b = await req.json().catch(() => ({}));
  if (op === "new") {
    if (limited(ip, "bnew")) return json({ error: "limit" }, h, 429);
    const to = clean(b.to, 40), title = clean(b.title, 80), from = clean(b.from, 40);
    if (!to) return json({ error: "short" }, h, 400);
    if (BAD.test(to + title + from) || LINK.test(to + title + from)) return json({ error: "bad" }, h, 422);
    const id = rid(10), key = rid(16), o = { title, to, from, occ: clean(b.occ, 20), lang: clean(b.lang, 5), key, created: Date.now(), items: [] };
    await env.BOARDS.put("b:" + id, JSON.stringify(o), { expirationTtl: 60 * 60 * 24 * 400 });
    return json({ id, key }, h);
  }
  const id = String(b.id || "").replace(/[^a-z0-9]/g, "").slice(0, 12);
  const raw = id && await env.BOARDS.get("b:" + id); if (!raw) return json({ error: "notfound" }, h, 404);
  const o = JSON.parse(raw);
  if (op === "get") { if (limited(ip, "bget")) return json({ error: "limit" }, h, 429); return json({ ...pub(o), owner: b.key === o.key }, h); }
  if (op === "add") {
    if (limited(ip, "badd")) return json({ error: "limit" }, h, 429);
    const n = clean(b.n, 30), m = clean(b.m, 300);
    if (m.length < 2) return json({ error: "short" }, h, 400);
    if (BAD.test(n + " " + m) || LINK.test(n + " " + m)) return json({ error: "bad" }, h, 422);
    if (o.items.length >= 80) return json({ error: "full" }, h, 409);
    o.items.push({ id: rid(6), n, m, c: clean(b.c, 10), t: Date.now() });
    await env.BOARDS.put("b:" + id, JSON.stringify(o), { expirationTtl: 60 * 60 * 24 * 400 });
    return json(pub(o), h);
  }
  if (op === "del") {
    if (b.key !== o.key) return json({ error: "key" }, h, 403);
    o.items = o.items.filter((x) => x.id !== b.item);
    await env.BOARDS.put("b:" + id, JSON.stringify(o), { expirationTtl: 60 * 60 * 24 * 400 });
    return json({ ...pub(o), owner: true }, h);
  }
  return json({ error: "op" }, h, 400);
}

// ---------- خلفيات شجرة العائلة (تُرسم مرة وتُحفظ) ----------
const TREE_BG = {
  olive: "A majestic ancient olive tree with a thick twisted gnarled trunk and a very wide, lush, round symmetrical canopy full of green and purple olives, roots over old stones, framed by a rustic stone arch covered in ivy with two lanterns, Mediterranean village with a mosque dome and golden sunset in the background, bougainvillea flowers, ultra detailed, photorealistic, warm golden light, centered composition",
  fig: "A giant old tree, half olive branches with olives and half fig branches with ripe purple figs, thick twisted trunk, wide symmetrical canopy filling the upper part, standing on rocks beside a calm pond, old stone arch with ivy and lanterns, Levantine village at sunset, ultra detailed, photorealistic, centered composition",
  oak: "A grand ancient oak tree with a massive trunk and a huge wide symmetrical canopy of golden orange autumn leaves, standing alone on a green hill at sunrise with soft mist, god rays, ultra detailed, cinematic, centered composition",
  blossom: "A huge ancient cherry blossom tree in full pink bloom with a thick dark trunk and a very wide symmetrical canopy, petals falling, soft dreamy morning light, peaceful garden with stones and a small pond, ultra detailed, centered composition",
  night: "A magical ancient tree with glowing golden leaves and a wide symmetrical canopy under a deep blue starry night sky with a crescent moon, fireflies, soft glow, fantasy art, ultra detailed, centered composition",
  courtyard: "A majestic old citrus tree with a wide symmetrical canopy full of oranges in the center of a traditional Damascene courtyard with a marble fountain, jasmine, carved arches and mosaic floor, warm afternoon light, ultra detailed, photorealistic, centered composition",
};
async function treeBg(req, env, h, ip) {
  const b = await req.json().catch(() => ({}));
  const s = TREE_BG[b.s] ? b.s : "olive", fresh = !!b.fresh, key = `tbg:${s}:v1`;
  if (!fresh && env.BOARDS) { const c = await env.BOARDS.get(key); if (c) return json({ image: c, cached: true }, h); }
  if (fresh && limited(ip, "img")) return json({ error: "limit" }, h, 429);
  let out;
  try { out = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt: `${TREE_BG[s]}${fresh ? `, variation ${Math.floor(Math.random() * 1e6)}` : ""}. Leave the lower fifth calm and simple. No text, no letters, no watermark, no people.`, steps: 8 }); }
  catch (e) { return json({ error: "img", detail: String(e && e.message || e).slice(0, 200) }, h, 502); }
  const img = out && out.image; if (!img) return json({ error: "img" }, h, 502);
  if (!fresh && env.BOARDS) await env.BOARDS.put(key, img);
  return json({ image: img }, h);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const h = cors(origin, env);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    const ok = (env.ALLOWED_ORIGINS || DEF_ORIGINS).split(",").map((s) => s.trim());
    if (!ok.includes(origin)) return json({ error: "origin" }, h, 403);
    if (req.method !== "POST") return json({ error: "method" }, h, 405);
    const ip = req.headers.get("CF-Connecting-IP") || "0";
    const path = new URL(req.url).pathname;
    try {
      if (path.endsWith("/treebg")) return await treeBg(req, env, h, ip);
      const bm = path.match(/\/board\/(new|get|add|del)$/); if (bm) return await board(req, env, h, ip, bm[1]);
      if (path.endsWith("/image")) { if (limited(ip, "img")) return json({ error: "limit" }, h, 429); return await image(req, env, h); }
      if (limited(ip, "txt")) return json({ error: "limit" }, h, 429);
      return await write(req, env, h);
    } catch (e) { return json({ error: "server" }, h, 500); }
  },
};
