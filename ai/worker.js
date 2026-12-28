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
  const now = Date.now(), key = ip + ":" + kind, max = kind === "img" ? 6 : 20, win = 3600e3;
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
      if (path.endsWith("/image")) { if (limited(ip, "img")) return json({ error: "limit" }, h, 429); return await image(req, env, h); }
      if (limited(ip, "txt")) return json({ error: "limit" }, h, 429);
      return await write(req, env, h);
    } catch (e) { return json({ error: "server" }, h, 500); }
  },
};
