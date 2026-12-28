// قوالب فيديو: صور الزائر + قالب متحرك → فيديو للحالة. كل شي داخل المتصفح، الصور ما بتطلع من الجهاز.
(() => {
  const V = window.__VT; if (!V) return;
  const L = V.l, LANG = V.lang;
  const root = document.querySelector("[data-vt]"); if (!root) return;
  const $ = (s) => root.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  { const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Lalezar&family=Reem+Kufi:wght@600;700&family=Playfair+Display:ital,wght@0,700;1,600&family=Montserrat:wght@600;800&family=Great+Vibes&family=Readex+Pro:wght@400;600&display=swap"; document.head.appendChild(f); }

  // ---------- القوالب ----------
  // bg: تدرّج الخلفية، a: لون مميز، ink: لون النص، fr: شكل إطار الصورة، fx: المؤثرات، tr: الانتقال، fo: الخط، em: رمز الكرت
  const T = [
    ["bd-balloons", "birthday", { ar: "بالونات ملوّنة", tr: "Renkli balonlar", en: "Colorful balloons" }, ["#5B3FD6", "#2B88D8"], "#FFD166", "#FFFFFF", "round", "balloons", "slide", "bold", "🎈"],
    ["bd-cake", "birthday", { ar: "كيك وشموع", tr: "Pasta ve mumlar", en: "Cake and candles" }, ["#FFB4A2", "#E5989B"], "#FFFFFF", "#3D1F2B", "polaroid", "confetti", "zoom", "bold", "🎂"],
    ["bd-neon", "birthday", { ar: "نيون الليل", tr: "Neon gece", en: "Neon night" }, ["#0B0221", "#1A0640"], "#FF2E97", "#FFFFFF", "neon", "sparkles", "flash", "kufi", "✨"],
    ["bd-pastel", "birthday", { ar: "باستيل ناعم", tr: "Pastel", en: "Soft pastel" }, ["#FDE2E4", "#CDE7F0"], "#9D8DF1", "#3B3355", "round", "bubbles", "fade", "script", "🧁"],
    ["bd-gold", "birthday", { ar: "ذهبي فخم", tr: "Altın lüks", en: "Luxury gold" }, ["#111111", "#2A2112"], "#E9C46A", "#F8F1DE", "arch", "sparkles", "zoom", "serif", "👑"],
    ["wd-white", "wedding", { ar: "ورد أبيض", tr: "Beyaz güller", en: "White roses" }, ["#FBF7EE", "#EFE3CF"], "#B8892F", "#2A241A", "arch", "petals", "fade", "naskh", "💍"],
    ["wd-emerald", "wedding", { ar: "ذهب وزمرّد", tr: "Altın ve zümrüt", en: "Gold and emerald" }, ["#163A30", "#0B211B"], "#E2B95C", "#FCF8EE", "arch", "sparkles", "zoom", "naskh", "🌿"],
    ["wd-pink", "wedding", { ar: "وردي رومانسي", tr: "Romantik pembe", en: "Romantic pink" }, ["#FADADD", "#F4ACB7"], "#C9184A", "#3D0C1C", "circle", "petals", "fade", "script", "🌸"],
    ["wd-henna", "wedding", { ar: "ليلة الحنّة", tr: "Kına gecesi", en: "Henna night" }, ["#6E1A22", "#3F0D13"], "#E8A33D", "#FFF6EA", "arch", "petals", "zoom", "naskh", "🪔"],
    ["wd-ring", "wedding", { ar: "خطوبة", tr: "Nişan", en: "Engagement" }, ["#4A2342", "#2A1226"], "#E0A899", "#FDF5F3", "circle", "sparkles", "circle", "script", "💐"],
    ["lv-hearts", "love", { ar: "قلوب", tr: "Kalpler", en: "Hearts" }, ["#8B0F2E", "#3B0614"], "#FF8FA3", "#FFFFFF", "round", "hearts", "zoom", "script", "❤️"],
    ["lv-letter", "love", { ar: "رسالة حب", tr: "Aşk mektubu", en: "Love letter" }, ["#F5EBDD", "#E8D7BF"], "#A44A3F", "#3A2A1C", "polaroid", "petals", "slide", "naskh", "💌"],
    ["lv-cinema", "love", { ar: "سينمائي", tr: "Sinematik", en: "Cinematic" }, ["#000000", "#0D0D0D"], "#F2E9D8", "#F2E9D8", "film", "dust", "fade", "serif", "🎬"],
    ["lv-memories", "love", { ar: "ذكرياتنا", tr: "Anılarımız", en: "Our memories" }, ["#3E2C23", "#1F1510"], "#E7C59A", "#FFF3E2", "polaroid", "bokeh", "slide", "script", "📷"],
    ["rm-lantern", "ramadan", { ar: "فوانيس رمضان", tr: "Ramazan fenerleri", en: "Ramadan lanterns" }, ["#13213D", "#070D1C"], "#F3D78A", "#FFF8E7", "arch", "lanterns", "fade", "naskh", "🏮"],
    ["rm-crescent", "ramadan", { ar: "هلال ذهبي", tr: "Altın hilal", en: "Golden crescent" }, ["#0F4442", "#082624"], "#E9C46A", "#FBF5E6", "arch", "stars", "zoom", "naskh", "🌙"],
    ["rm-eid", "ramadan", { ar: "عيد سعيد", tr: "Bayram", en: "Happy Eid" }, ["#1B5E20", "#0D3311"], "#FFD54F", "#FFFFFF", "round", "confetti", "slide", "bold", "🎉"],
    ["rm-qadr", "ramadan", { ar: "ليلة القدر", tr: "Kadir gecesi", en: "Night of Qadr" }, ["#1E1B4B", "#0B0A24"], "#FDE68A", "#F5F3FF", "circle", "stars", "fade", "naskh", "⭐"],
    ["rm-jumuah", "ramadan", { ar: "جمعة مباركة", tr: "Hayırlı cumalar", en: "Jumu'ah Mubarak" }, ["#0E3B4F", "#06202C"], "#9ADBE8", "#F0FBFF", "arch", "bokeh", "fade", "naskh", "🕌"],
    ["fm-mom", "family", { ar: "إلى أمي", tr: "Anneme", en: "To my mom" }, ["#FFE5EC", "#FFC2D1"], "#D6336C", "#4A1426", "arch", "petals", "fade", "script", "🌷"],
    ["fm-dad", "family", { ar: "أبي سندي", tr: "Babam", en: "My dad" }, ["#1D3557", "#0B1A30"], "#A8DADC", "#F1FAEE", "round", "bokeh", "zoom", "serif", "🤍"],
    ["fm-siblings", "family", { ar: "إخوتي", tr: "Kardeşlerim", en: "My siblings" }, ["#FFB703", "#FB8500"], "#FFFFFF", "#2B1700", "polaroid", "confetti", "slide", "bold", "🫶"],
    ["fm-family", "family", { ar: "عائلتنا", tr: "Ailemiz", en: "Our family" }, ["#6B4226", "#3A2312"], "#F4D58D", "#FFF8EC", "polaroid", "bokeh", "fade", "naskh", "🏡"],
    ["gr-cap", "graduation", { ar: "تخرّج", tr: "Mezuniyet", en: "Graduation" }, ["#18223A", "#0A0F1C"], "#C9A24A", "#F9F6EF", "round", "confetti", "zoom", "serif", "🎓"],
    ["gr-success", "graduation", { ar: "نجاح", tr: "Başarı", en: "Success" }, ["#2D6A4F", "#1B4332"], "#B7E4C7", "#FFFFFF", "circle", "sparkles", "flash", "kufi", "🏆"],
    ["bb-boy", "baby", { ar: "مولود صبي", tr: "Erkek bebek", en: "Baby boy" }, ["#CFE8FF", "#9CC9F5"], "#2B6CB0", "#0F2A4A", "circle", "bubbles", "fade", "script", "👶"],
    ["bb-girl", "baby", { ar: "مولودة بنت", tr: "Kız bebek", en: "Baby girl" }, ["#FFE0EF", "#FFB8D6"], "#D63384", "#4A0F2B", "circle", "bubbles", "fade", "script", "🎀"],
    ["fr-pop", "friends", { ar: "أصحاب", tr: "Arkadaşlar", en: "Friends" }, ["#FF6B6B", "#FFD93D"], "#FFFFFF", "#2D1E00", "round", "confetti", "slide", "kufi", "😄"],
    ["fr-summer", "friends", { ar: "صيف وسفر", tr: "Yaz ve tatil", en: "Summer trip" }, ["#00B4D8", "#0077B6"], "#FFE066", "#FFFFFF", "polaroid", "bokeh", "slide", "kufi", "🌴"],
    ["fr-vintage", "friends", { ar: "ذكريات قديمة", tr: "Eski anılar", en: "Vintage" }, ["#5C4B3B", "#2E241B"], "#E6D3B3", "#F4E9D8", "film", "dust", "fade", "serif", "🎞️"],
    ["fr-snow", "friends", { ar: "شتاء وثلج", tr: "Kar ve kış", en: "Winter snow" }, ["#A9C9E8", "#5A7FA8"], "#FFFFFF", "#0F2338", "round", "snow", "fade", "serif", "❄️"],
    ["mm-candle", "memorial", { ar: "في الذكرى", tr: "Anısına", en: "In memory" }, ["#2B2B2B", "#111111"], "#E9D8A6", "#F5F0E6", "arch", "dust", "fade", "naskh", "🕯️"],
  ].map(([id, cat, name, bg, a, ink, fr, fx, tr, fo, em]) => ({ id, cat, name, bg, a, ink, fr, fx, tr, fo, em }));
  const DEF = { // عناوين افتراضية حسب التصنيف
    birthday: { ar: ["عيد ميلاد سعيد", "كل عام وأنت أحلى"], tr: ["İyi ki doğdun", "Nice mutlu yıllara"], en: ["Happy Birthday", "Here's to you"] },
    wedding: { ar: ["مبارك الزواج", "بالرفاه والبنين"], tr: ["Mutluluklar", "Bir ömür boyu"], en: ["Just Married", "Forever starts today"] },
    love: { ar: ["أنت حياتي", "معك كل شيء أجمل"], tr: ["Sen benim her şeyimsin", "Seninle her şey güzel"], en: ["You & Me", "Every moment with you"] },
    ramadan: { ar: ["رمضان كريم", "كل عام وأنتم بخير"], tr: ["Hayırlı Ramazanlar", "Nice bayramlara"], en: ["Ramadan Mubarak", "Blessings to you"] },
    family: { ar: ["عائلتي", "أنتم الأمان"], tr: ["Ailem", "Siz benim huzurumsunuz"], en: ["My Family", "You are my home"] },
    graduation: { ar: ["مبروك التخرّج", "تعب السنين صار فرحة"], tr: ["Mezuniyetin kutlu olsun", "Emeklerin karşılığı"], en: ["Congrats, Grad!", "The hard work paid off"] },
    baby: { ar: ["أهلًا بالصغير", "نوّرت دنيتنا"], tr: ["Hoş geldin bebek", "Dünyamızı aydınlattın"], en: ["Welcome, Little One", "Our hearts are full"] },
    friends: { ar: ["أحلى أيام", "ذكريات ما بتنتسى"], tr: ["En güzel günler", "Unutulmaz anılar"], en: ["Best Days", "Memories we keep"] },
    memorial: { ar: ["في ذكراك", "رحمك الله وأسكنك الجنة"], tr: ["Anısına", "Mekânı cennet olsun"], en: ["In Loving Memory", "Forever in our hearts"] },
  };

  // ---------- الحالة ----------
  const W = 720, H = 1280, FPS = 30, INTRO = 2.6, PER = 3.0, TRANS = 0.7, OUTRO = 3.2;
  const cv = $("canvas"), x = cv.getContext("2d"); cv.width = W; cv.height = H;
  let tpl = T[0], cat = "all", photos = [], t0 = performance.now(), raf = 0, recording = false;
  const titleIn = $("[name=title]"), subIn = $("[name=sub]"), msgIn = $("[name=msg]");
  const isAr = (s) => /[\u0600-\u06FF]/.test(s);
  const txt = () => {
    const d = (DEF[tpl.cat] || DEF.friends)[LANG] || DEF.friends.en;
    return { title: titleIn.value.trim() || d[0], sub: subIn.value.trim(), msg: msgIn.value.trim() || d[1] };
  };
  const dur = () => INTRO + Math.max(1, photos.length || 3) * PER + OUTRO;

  // صور تجريبية لحد ما يرفع الزائر صوره
  function placeholder(i) {
    const c = document.createElement("canvas"); c.width = 600; c.height = 800; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 600, 800); gr.addColorStop(0, tpl.bg[0]); gr.addColorStop(1, tpl.a); g.fillStyle = gr; g.fillRect(0, 0, 600, 800);
    g.globalAlpha = 0.18; g.fillStyle = "#fff"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(80 + k * 110, 120 + ((k * 137 + i * 90) % 600), 60 + k * 8, 0, 7); g.fill(); }
    g.globalAlpha = 0.9; g.font = "180px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(tpl.em, 300, 380);
    g.globalAlpha = 0.85; g.font = "600 34px 'Readex Pro',system-ui"; g.fillStyle = "#fff"; g.fillText(L.yourPhoto + " " + (i + 1), 300, 640);
    return c;
  }
  let ph = [];
  const refreshPh = () => { ph = [0, 1, 2].map(placeholder); };

  // ---------- أدوات الرسم ----------
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outE = (t) => 1 - Math.pow(1 - t, 3);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function cover(img, dx, dy, dw, dh, zoom = 1, px = 0, py = 0) {
    const iw = img.width, ih = img.height, sc = Math.max(dw / iw, dh / ih) * zoom;
    const w = iw * sc, h = ih * sc; x.drawImage(img, dx + (dw - w) / 2 + px * (w - dw) / 2, dy + (dh - h) / 2 + py * (h - dh) / 2, w, h);
  }
  // نسخة مغبّشة من كل صورة للخلفية (تصغير ثم تكبير = غباش رخيص وسريع)
  const blurCache = new WeakMap();
  function blurred(img) {
    let c = blurCache.get(img); if (c) return c;
    const sm = document.createElement("canvas"); sm.width = 36; sm.height = 64; const g = sm.getContext("2d"); g.imageSmoothingQuality = "high";
    const sc = Math.max(36 / img.width, 64 / img.height); g.drawImage(img, (36 - img.width * sc) / 2, (64 - img.height * sc) / 2, img.width * sc, img.height * sc);
    c = document.createElement("canvas"); c.width = 270; c.height = 480; const g2 = c.getContext("2d"); g2.imageSmoothingQuality = "high"; g2.drawImage(sm, 0, 0, 270, 480);
    blurCache.set(img, c); return c;
  }
  // حبيبات فيلم
  const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 160; const g = c.getContext("2d"), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } g.putImageData(d, 0, 0); return c; })();
  let grainPat = null;
  function shapePath(fr, bx, by, bw, bh) {
    x.beginPath();
    if (fr === "circle") { x.arc(bx + bw / 2, by + bh / 2, Math.min(bw, bh) / 2, 0, Math.PI * 2); }
    else if (fr === "arch") { const r = bw / 2; x.moveTo(bx, by + bh); x.lineTo(bx, by + r); x.arc(bx + r, by + r, r, Math.PI, 0); x.lineTo(bx + bw, by + bh); x.closePath(); }
    else if (fr === "round" || fr === "neon") { x.roundRect(bx, by, bw, bh, 36); }
    else x.rect(bx, by, bw, bh);
  }
  function frameBox(fr) {
    if (fr === "film") return [0, 230, W, H - 460];
    if (fr === "circle") return [100, 300, 520, 520];
    if (fr === "polaroid") return [130, 250, 460, 560];
    if (fr === "arch") return [110, 190, 500, 720];
    return [90, 200, 540, 760];
  }
  function polaroid(img, k, bx, by, bw, bh, rot, alpha, local) {
    x.save(); x.globalAlpha = alpha; x.translate(bx + bw / 2, by + bh / 2); x.rotate(rot); x.translate(-(bx + bw / 2), -(by + bh / 2));
    x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = "#FFFDF8"; x.fillRect(bx - 20, by - 20, bw + 40, bh + 110); x.shadowColor = "transparent";
    x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip(); cover(img, bx, by, bw, bh, 1.06 + 0.08 * local); x.fillStyle = "rgba(255,200,140,.08)"; x.fillRect(bx, by, bw, bh); x.restore();
    x.restore();
  }
  function drawPhoto(img, k, local, alpha, offX = 0, scaleExtra = 1, imgs) {
    const [bx0, by0, bw, bh] = frameBox(tpl.fr), bx = bx0 + offX;
    if (tpl.fr === "polaroid") { // ألبوم: الصور السابقة بتضل وراها
      if (imgs && alpha > 0.99 && !offX) for (let j = Math.max(0, k - 2); j < k; j++) polaroid(imgs[j], j, bx - 40 + (j % 2) * 80, by0 + 30, bw * 0.9, bh * 0.9, (j % 2 ? 0.09 : -0.1), 0.9, 1);
      const enter = outE(clamp(local * 3.2));
      x.save(); x.translate(W / 2, H * 0.45); x.scale(scaleExtra * (0.92 + 0.08 * enter), scaleExtra * (0.92 + 0.08 * enter)); x.translate(-W / 2, -H * 0.45);
      polaroid(img, k, bx, by0 + (1 - enter) * 60, bw, bh, (k % 2 ? 0.035 : -0.03) * (1 - local * 0.5), alpha * enter, local); x.restore(); return;
    }
    x.save(); x.globalAlpha = alpha;
    x.translate(bx + bw / 2, by0 + bh / 2); x.scale(scaleExtra, scaleExtra); x.translate(-(bx + bw / 2), -(by0 + bh / 2));
    if (tpl.fr !== "film") { x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 50; x.shadowOffsetY = 20; x.fillStyle = "#000"; shapePath(tpl.fr, bx, by0, bw, bh); x.fill(); x.restore(); }
    if (tpl.fr === "neon") { x.save(); x.shadowColor = tpl.a; x.shadowBlur = 45; x.strokeStyle = tpl.a; x.lineWidth = 7; shapePath("round", bx - 8, by0 - 8, bw + 16, bh + 16); x.stroke(); x.restore(); }
    x.save(); shapePath(tpl.fr, bx, by0, bw, bh); x.clip();
    const z = 1.1 + 0.14 * local, dirs = [[-1, 0], [1, 0.4], [0, -1], [0.6, 1]], d = dirs[k % 4];
    cover(img, bx, by0, bw, bh, z, d[0] * (local - 0.5) * 0.9, d[1] * (local - 0.5) * 0.9);
    const sh = x.createLinearGradient(0, by0, 0, by0 + bh); sh.addColorStop(0, "rgba(255,255,255,.08)"); sh.addColorStop(0.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.28)"); x.fillStyle = sh; x.fillRect(bx, by0, bw, bh);
    if (tpl.id === "fr-vintage" || tpl.id === "lv-cinema" || tpl.id === "mm-candle") { x.globalCompositeOperation = "color"; x.fillStyle = "rgba(120,90,60,.35)"; x.fillRect(bx, by0, bw, bh); x.globalCompositeOperation = "source-over"; }
    x.restore();
    if (tpl.fr === "arch" || tpl.fr === "circle" || tpl.fr === "round") { x.strokeStyle = tpl.a; x.lineWidth = 3; x.globalAlpha = alpha * 0.9; shapePath(tpl.fr, bx - 14, by0 - 14, bw + 28, bh + 28); x.stroke(); x.lineWidth = 1.2; x.globalAlpha = alpha * 0.5; shapePath(tpl.fr, bx - 24, by0 - 24, bw + 48, bh + 48); x.stroke(); }
    x.restore();
  }
  function bg(t, img, bgA = 0.5) {
    const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, tpl.bg[0]); g.addColorStop(1, tpl.bg[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (img && tpl.fr !== "film") { // خلفية من الصورة نفسها مغبّشة ومصبوغة بلون القالب
      x.save(); x.globalAlpha = bgA; cover(blurred(img), -40, -40, W + 80, H + 80, 1.08 + 0.04 * Math.sin(t * 0.4)); x.restore();
      x.save(); x.globalAlpha = 0.62; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    }
    const r = x.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.45, H * 0.75); r.addColorStop(0, "rgba(255,255,255,.10)"); r.addColorStop(1, "rgba(0,0,0,.45)"); x.fillStyle = r; x.fillRect(0, 0, W, H);
  }
  function finish(t) {
    // تسريب ضو دافي متحرك
    if (["love", "wedding", "family", "friends", "memorial"].includes(tpl.cat) || tpl.fr === "film") {
      const lx = W * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.35))), ly = H * (0.15 + 0.2 * Math.cos(t * 0.27));
      const lg = x.createRadialGradient(lx, ly, 10, lx, ly, W * 0.9); lg.addColorStop(0, "rgba(255,170,90,.22)"); lg.addColorStop(0.5, "rgba(255,120,60,.07)"); lg.addColorStop(1, "rgba(255,120,60,0)");
      x.save(); x.globalCompositeOperation = "screen"; x.fillStyle = lg; x.fillRect(0, 0, W, H); x.restore();
    }
    if (tpl.fr === "film") { x.fillStyle = "#000"; x.fillRect(0, 0, W, 200); x.fillRect(0, H - 200, W, 200); }
    // حبيبات وتعتيم أطراف
    if (!grainPat) grainPat = x.createPattern(grain, "repeat");
    x.save(); x.translate((t * 97) % 160, (t * 61) % 160); x.fillStyle = grainPat; x.fillRect(-160, -160, W + 320, H + 320); x.restore();
    const v = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
  }

  // ---------- المؤثرات ----------
  let P = [];
  function initFx() {
    const n = { balloons: 16, confetti: 70, sparkles: 55, bubbles: 30, petals: 40, hearts: 26, lanterns: 9, stars: 60, bokeh: 22, dust: 70, snow: 80 }[tpl.fx] || 40;
    P = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: 0.5 + Math.random(), v: 0.4 + Math.random(), r: Math.random() * 6.3, w: (Math.random() - 0.5) * 0.04, c: i }));
  }
  const PAL = { confetti: ["#FF6B8B", "#FFC145", "#5CC8FF", "#9B7BFF", "#5BE0A0"], balloons: ["#FF5D8F", "#FFD166", "#06D6A0", "#4CC9F0", "#B388FF"] };
  function fx(t) {
    const k = tpl.fx, up = k === "balloons" || k === "bubbles" || k === "lanterns" || k === "hearts" || k === "bokeh";
    for (const p of P) {
      const sp = (k === "dust" || k === "stars" ? 6 : k === "snow" ? 40 : 55) * p.v;
      let y = up ? (p.y - t * sp) % (H + 200) : (p.y + t * sp) % (H + 200); if (y < -100) y += H + 200;
      const xx = p.x + Math.sin(t * (0.8 + p.v) + p.r) * (k === "snow" || k === "petals" ? 30 : 14);
      x.save(); x.translate(xx, up ? y : y - 100); x.rotate(p.r + t * p.w * 30);
      if (k === "confetti") { x.fillStyle = PAL.confetti[p.c % 5]; x.fillRect(-7 * p.s, -4 * p.s, 14 * p.s, 8 * p.s); }
      else if (k === "balloons") { x.rotate(-(p.r + t * p.w * 30) + Math.sin(t + p.r) * 0.08); x.fillStyle = PAL.balloons[p.c % 5]; x.globalAlpha = 0.9; x.beginPath(); x.ellipse(0, 0, 30 * p.s, 38 * p.s, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.45)"; x.beginPath(); x.ellipse(-10 * p.s, -14 * p.s, 7 * p.s, 11 * p.s, -0.4, 0, 7); x.fill(); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, 38 * p.s); x.quadraticCurveTo(10, 70 * p.s, 0, 110 * p.s); x.stroke(); }
      else if (k === "sparkles" || k === "stars") { const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.r * 3)); x.globalAlpha = tw; x.fillStyle = k === "stars" ? "#FFF6D5" : tpl.a; const r = (k === "stars" ? 5 : 9) * p.s; x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.3 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); }
      else if (k === "bubbles") { x.globalAlpha = 0.5; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 18 * p.s, 0, 7); x.stroke(); x.globalAlpha = 0.25; x.fillStyle = tpl.a; x.fill(); }
      else if (k === "petals") { x.fillStyle = ["#FFC2D1", "#FFFFFF", "#F7A1B5", "#F3D9A4"][p.c % 4]; x.globalAlpha = 0.9; x.beginPath(); x.ellipse(0, 0, 13 * p.s, 7 * p.s, 0, 0, 7); x.fill(); }
      else if (k === "hearts") { x.rotate(-(p.r + t * p.w * 30)); x.globalAlpha = 0.75; x.fillStyle = p.c % 3 ? "#FF4D6D" : "#FFB3C1"; const s = 14 * p.s; x.beginPath(); x.moveTo(0, s * 0.6); x.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.5, -s * 1.4, 0, -s * 0.5); x.bezierCurveTo(s * 0.5, -s * 1.4, s * 1.4, -s * 0.4, 0, s * 0.6); x.fill(); }
      else if (k === "lanterns") { x.rotate(-(p.r + t * p.w * 30) + Math.sin(t + p.r) * 0.1); const s = 1.4 * p.s; x.globalAlpha = 0.95; x.strokeStyle = tpl.a; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -60 * s); x.lineTo(0, -30 * s); x.stroke(); x.fillStyle = tpl.a; x.beginPath(); x.moveTo(-12 * s, -30 * s); x.lineTo(12 * s, -30 * s); x.lineTo(18 * s, -12 * s); x.lineTo(18 * s, 14 * s); x.lineTo(0, 28 * s); x.lineTo(-18 * s, 14 * s); x.lineTo(-18 * s, -12 * s); x.closePath(); x.fill(); const gl = x.createRadialGradient(0, 0, 2, 0, 0, 40 * s); gl.addColorStop(0, "rgba(255,230,150,.9)"); gl.addColorStop(1, "rgba(255,200,80,0)"); x.fillStyle = gl; x.beginPath(); x.arc(0, 0, 40 * s, 0, 7); x.fill(); }
      else if (k === "bokeh") { x.globalAlpha = 0.18; x.fillStyle = p.c % 2 ? tpl.a : "#fff"; x.beginPath(); x.arc(0, 0, 40 * p.s, 0, 7); x.fill(); }
      else if (k === "dust") { x.globalAlpha = 0.35 * Math.abs(Math.sin(t + p.r)); x.fillStyle = "#fff"; x.fillRect(0, 0, 2.2 * p.s, 2.2 * p.s); }
      else if (k === "snow") { x.globalAlpha = 0.85; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 4 * p.s, 0, 7); x.fill(); }
      x.restore();
    }
    if (tpl.fx === "dust" && !RM) { x.globalAlpha = 0.05; for (let i = 0; i < 3; i++) { x.fillStyle = "#fff"; x.fillRect(Math.random() * W, 0, 1.5, H); } x.globalAlpha = 1; }
  }

  // ---------- النصوص ----------
  const FONT = { naskh: ["'Amiri',serif", "'Playfair Display',serif"], bold: ["'Lalezar',sans-serif", "'Montserrat',sans-serif"], script: ["'Amiri',serif", "'Great Vibes',cursive"], serif: ["'Amiri',serif", "'Playfair Display',serif"], kufi: ["'Reem Kufi',sans-serif", "'Montserrat',sans-serif"] };
  const famOf = (s) => FONT[tpl.fo][isAr(s) ? 0 : 1];
  const wOf = (s, big) => (tpl.fo === "bold" ? (isAr(s) ? 400 : 800) : tpl.fo === "script" && !isAr(s) ? 400 : big ? 700 : 600);
  function fit(text, max, size, weight, fam) { let sz = size; do { x.font = `${weight} ${sz}px ${fam}`; sz -= 2; } while (x.measureText(text).width > max && sz > 20); return sz + 2; }
  function wrapLines(text, max) { const out = []; let line = ""; for (const w of text.split(/\s+/)) { const t = line ? line + " " + w : w; if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out.slice(0, 4); }
  // نص بحركة: كلمة كلمة بتطلع من تحت، مع كشف تدريجي
  function kinetic(s, y, size, color, p, opt = {}) {
    if (!s || p <= 0) return;
    const fam = famOf(s), wt = wOf(s, opt.big), ar = isAr(s), max = opt.max || W - 130;
    x.save(); x.textBaseline = "middle"; x.direction = ar ? "rtl" : "ltr"; x.fillStyle = color;
    const sz = fit(s, max * (opt.lines ? 2.2 : 1), size, wt, fam); x.font = `${wt} ${sz}px ${fam}`;
    const lines = opt.lines ? wrapLines(s, max) : [s], lh = sz * (ar ? 1.55 : 1.2);
    let yy = y - ((lines.length - 1) * lh) / 2, idx = 0;
    const total = lines.reduce((n, l) => n + l.split(/\s+/).length, 0);
    for (const ln of lines) {
      const words = ln.split(/\s+/), widths = words.map((w) => x.measureText(w).width), sp = x.measureText(" ").width, full = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
      let cx = ar ? W / 2 + full / 2 : W / 2 - full / 2;
      words.forEach((w, i) => {
        const wp = clamp(p * (total + 2) / 1.6 - idx * 0.55); idx++;
        const e = outE(wp), ww = widths[i];
        x.save(); x.globalAlpha = (opt.alpha ?? 1) * e; x.textAlign = ar ? "right" : "left";
        x.shadowColor = tpl.fr === "neon" ? tpl.a : "rgba(0,0,0,.4)"; x.shadowBlur = tpl.fr === "neon" ? 26 : 18; x.shadowOffsetY = tpl.fr === "neon" ? 0 : 4;
        x.fillText(w, cx, yy + (1 - e) * 26); x.restore();
        cx += ar ? -(ww + sp) : ww + sp;
      });
      yy += lh;
    }
    x.restore();
  }
  function ornament(y, p, alpha = 1) {
    const L2 = 140 * outE(clamp(p));
    x.save(); x.globalAlpha = alpha; x.strokeStyle = tpl.a; x.fillStyle = tpl.a; x.lineWidth = 2;
    x.beginPath(); x.moveTo(W / 2 - 24, y); x.lineTo(W / 2 - 24 - L2, y); x.moveTo(W / 2 + 24, y); x.lineTo(W / 2 + 24 + L2, y); x.stroke();
    const s2 = 10 * outE(clamp(p * 2)); x.beginPath(); x.moveTo(W / 2, y - s2); x.lineTo(W / 2 + s2, y); x.lineTo(W / 2, y + s2); x.lineTo(W / 2 - s2, y); x.closePath(); x.fill(); x.restore();
  }
  function monogram(y, p, letter) { // شعار دائري بأول حرف
    const e = outE(clamp(p)), r = 74;
    x.save(); x.globalAlpha = e; x.translate(W / 2, y); x.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    x.strokeStyle = tpl.a; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e); x.stroke();
    x.lineWidth = 1; x.globalAlpha = e * 0.6; x.beginPath(); x.arc(0, 0, r + 10, 0, Math.PI * 2); x.stroke(); x.globalAlpha = e;
    x.fillStyle = tpl.ink; x.textAlign = "center"; x.textBaseline = "middle"; const ar = isAr(letter);
    x.font = `${ar ? 700 : tpl.fo === "script" ? 400 : 700} ${ar ? 74 : 80}px ${famOf(letter)}`; x.fillText(letter, 0, ar ? 8 : 4); x.restore();
  }
  function collage(imgs, p) { // كولاج الختام
    const n = Math.min(4, imgs.length), cells = n === 1 ? [[0, 0, 1, 1]] : n === 2 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : n === 3 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]];
    const gx = 70, gy = 150, gw = W - 140, gh = 560, gap = 10;
    cells.forEach(([cx, cy, cw, ch], i) => {
      const e = outE(clamp(p * 2.2 - i * 0.25)), bx = gx + cx * gw + gap / 2, by = gy + cy * gh + gap / 2, bw = cw * gw - gap, bh = ch * gh - gap;
      x.save(); x.globalAlpha = e; x.translate(bx + bw / 2, by + bh / 2); x.scale(0.9 + 0.1 * e, 0.9 + 0.1 * e); x.translate(-(bx + bw / 2), -(by + bh / 2));
      x.beginPath(); x.roundRect(bx, by, bw, bh, 18); x.clip(); cover(imgs[i], bx, by, bw, bh, 1.05); x.restore();
    });
  }

  // ---------- المشهد ----------
  function frame(t) {
    const imgs = photos.length ? photos : ph, n = imgs.length, T1 = INTRO, T2 = INTRO + n * PER, total = T2 + OUTRO;
    const tt = t % total, s = txt();
    const curImg = tt < T1 ? imgs[0] : tt < T2 ? imgs[Math.min(n - 1, Math.floor((tt - T1) / PER))] : imgs[n - 1];
    bg(t, curImg, tt < T1 || tt >= T2 ? 0.32 : 0.5); fx(t);
    if (tt < T1) { // البداية
      const p = tt / T1, out = 1 - ease(clamp((tt - T1 + 0.4) / 0.4));
      x.save(); x.globalAlpha = out;
      monogram(H * 0.3, p * 2.2, [...s.title.trim()][0] || "♥");
      kinetic(s.title, H * 0.47, tpl.fo === "script" && !isAr(s.title) ? 120 : 92, tpl.ink, clamp((p - 0.18) * 1.7), { big: true, lines: true });
      ornament(H * 0.565, clamp((p - 0.35) * 2));
      if (s.sub) kinetic(s.sub, H * 0.615, 36, tpl.ink, clamp((p - 0.5) * 2), { alpha: 0.85 });
      x.restore();
    } else if (tt < T2) { // الصور
      const pp = tt - T1, k = Math.min(n - 1, Math.floor(pp / PER)), local = (pp - k * PER) / PER, tin = clamp((pp - k * PER) / TRANS);
      if (k > 0 && tin < 1) {
        const e = ease(tin), prev = imgs[k - 1];
        if (tpl.tr === "slide") { drawPhoto(prev, k - 1, 1, 1, -e * W); drawPhoto(imgs[k], k, local, 1, (1 - e) * W, 1, imgs); }
        else if (tpl.tr === "zoom") { drawPhoto(prev, k - 1, 1, 1 - e, 0, 1 + e * 0.3); drawPhoto(imgs[k], k, local, e, 0, 0.8 + e * 0.2, imgs); }
        else if (tpl.tr === "circle") { drawPhoto(prev, k - 1, 1, 1); x.save(); x.beginPath(); x.arc(W / 2, H * 0.45, e * H, 0, 7); x.clip(); bg(t, imgs[k]); drawPhoto(imgs[k], k, local, 1, 0, 1, imgs); x.restore(); }
        else if (tpl.tr === "flash") { drawPhoto(e < 0.5 ? prev : imgs[k], e < 0.5 ? k - 1 : k, local, 1, 0, 1, imgs); x.fillStyle = "#fff"; x.globalAlpha = (1 - Math.abs(e - 0.5) * 2) * 0.9; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
        else { drawPhoto(prev, k - 1, 1, 1 - e); drawPhoto(imgs[k], k, local, e, 0, 1, imgs); }
      } else drawPhoto(imgs[k], k, local, k === 0 ? ease(tin) : 1, 0, 1, imgs);
      const capY = tpl.fr === "film" ? H - 110 : tpl.fr === "polaroid" ? H - 230 : tpl.fr === "circle" ? H * 0.79 : H - 150;
      kinetic(s.title, capY, tpl.fr === "film" ? 42 : 58, tpl.ink, clamp((local - 0.08) * 3), { big: true, max: W - 140 });
      if (tpl.fr === "polaroid" && (s.sub || s.title)) { x.save(); x.fillStyle = "#3a3a3a"; x.textAlign = "center"; x.textBaseline = "middle"; const c = s.sub || s.title; x.font = `${isAr(c) ? 700 : 400} 38px ${isAr(c) ? "'Amiri',serif" : "'Great Vibes',cursive"}`; x.globalAlpha = clamp(local * 4); x.translate(W / 2, frameBox("polaroid")[1] + frameBox("polaroid")[3] + 48); x.rotate(k % 2 ? 0.035 : -0.03); x.fillText(c, 0, 0); x.restore(); }
    } else { // الختام: كولاج + العبارة
      const o = tt - T2, p = o / OUTRO, out = 1 - ease(clamp((o - OUTRO + 0.35) / 0.35));
      x.save(); x.globalAlpha = out;
      if (photos.length) collage(imgs, p); else monogram(H * 0.3, p * 2.5, [...s.title.trim()][0] || "♥");
      ornament(H * 0.6, clamp(p * 2.2));
      kinetic(s.msg, H * 0.69, 58, tpl.ink, clamp((p - 0.12) * 1.6), { big: true, lines: true, max: W - 130 });
      kinetic(s.title, H * 0.8, 42, tpl.a, clamp((p - 0.4) * 2));
      x.restore();
    }
    finish(t);
    x.save(); x.globalAlpha = 0.65; x.fillStyle = "#fff"; x.font = "500 21px 'Readex Pro',system-ui"; x.textAlign = "center"; x.direction = "ltr"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 6; x.fillText(V.domain, W / 2, H - 36); x.restore();
  }
  function loop(now) { frame((now - t0) / 1000); if (!recording) raf = requestAnimationFrame(loop); }
  const restart = () => { cancelAnimationFrame(raf); t0 = performance.now(); if (RM) frame(INTRO + 0.5); else raf = requestAnimationFrame(loop); };

  // ---------- واجهة القوالب ----------
  const grid = $(".vt-grid");
  function renderGrid() {
    grid.innerHTML = "";
    T.filter((t) => cat === "all" || t.cat === cat).forEach((t) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.tpl = t.id; b.dataset.label = t.name[LANG] || t.name.en;
      b.setAttribute("aria-pressed", String(t === tpl)); b.style.setProperty("--g1", t.bg[0]); b.style.setProperty("--g2", t.bg[1]); b.style.setProperty("--ga", t.a);
      b.innerHTML = `<span class="vt-em">${t.em}</span><span class="vt-nm"></span>`; b.querySelector(".vt-nm").textContent = t.name[LANG] || t.name.en;
      grid.appendChild(b);
    });
    $(".vt-count").textContent = L.count.replace("{n}", T.length);
  }
  grid.addEventListener("click", (e) => { const b = e.target.closest("[data-tpl]"); if (!b) return; tpl = T.find((t) => t.id === b.dataset.tpl); grid.querySelectorAll("[data-tpl]").forEach((x2) => x2.setAttribute("aria-pressed", String(x2 === b))); refreshPh(); initFx(); restart(); cv.scrollIntoView({ behavior: "smooth", block: "center" }); });
  root.querySelectorAll("[data-vcat]").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.vcat; root.querySelectorAll("[data-vcat]").forEach((y) => y.setAttribute("aria-selected", String(y === b))); renderGrid(); }));
  [titleIn, subIn, msgIn].forEach((i) => i.addEventListener("input", () => { if (RM) frame(INTRO + 0.5); }));

  // ---------- الصور ----------
  const fileIn = $("[name=photos]"), thumbs = $(".vt-thumbs");
  async function load(file) {
    const url = URL.createObjectURL(file);
    try { const im = new Image(); im.src = url; await im.decode(); const s = Math.min(1, 1080 / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c; }
    finally { URL.revokeObjectURL(url); }
  }
  fileIn.addEventListener("change", async () => {
    const files = [...fileIn.files].slice(0, 6 - photos.length);
    for (const f of files) { try { photos.push(await load(f)); } catch {} }
    fileIn.value = ""; drawThumbs(); restart();
  });
  function drawThumbs() {
    thumbs.innerHTML = "";
    photos.forEach((c, i) => { const d = document.createElement("div"); d.className = "vt-th"; const im = document.createElement("img"); im.alt = ""; im.src = c.toDataURL("image/jpeg", 0.6); const del = document.createElement("button"); del.type = "button"; del.textContent = "×"; del.setAttribute("aria-label", L.remove); del.onclick = () => { photos.splice(i, 1); drawThumbs(); restart(); }; d.append(im, del); thumbs.appendChild(d); });
    $(".vt-addl").textContent = photos.length ? L.addMore.replace("{n}", photos.length) : L.addPhotos;
  }

  // ---------- التصدير ----------
  const out = $(".vt-res"), bar = $(".vt-bar i"), st = $(".vt-st");
  function pickType() { const c = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"]; return c.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || ""; }
  $("[data-export]").addEventListener("click", async () => {
    const type = pickType(); if (!type || !cv.captureStream) { st.textContent = L.noRec; st.hidden = false; return; }
    try { await document.fonts.ready; } catch {}
    recording = true; cancelAnimationFrame(raf); out.hidden = true; st.hidden = false; st.textContent = L.making; $(".vt-bar").hidden = false;
    const btn = $("[data-export]"); btn.disabled = true;
    const stream = cv.captureStream(FPS), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const total = dur(), start = performance.now();
    const done = new Promise((r) => (rec.onstop = r));
    rec.start(250);
    await new Promise((resolve) => { const step = (now) => { const t = (now - start) / 1000; frame(Math.min(t, total - 0.001)); bar.style.width = Math.min(100, (t / total) * 100) + "%"; if (t < total) requestAnimationFrame(step); else resolve(); }; requestAnimationFrame(step); });
    rec.stop(); await done; stream.getTracks().forEach((k) => k.stop());
    const ext = type.includes("mp4") ? "mp4" : "webm", blob = new Blob(chunks, { type: type.split(";")[0] }), file = new File([blob], `kalimat-${tpl.id}.${ext}`, { type: blob.type });
    const vid = out.querySelector("video"); if (vid.src) URL.revokeObjectURL(vid.src); vid.src = URL.createObjectURL(blob);
    out.querySelector("[data-save]").onclick = () => { const a = document.createElement("a"); a.href = vid.src; a.download = file.name; a.click(); };
    out.querySelector("[data-share]").onclick = async () => { if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch {} } else out.querySelector("[data-save]").click(); };
    out.hidden = false; st.textContent = L.done; $(".vt-bar").hidden = true; btn.disabled = false; recording = false; restart();
    out.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  refreshPh(); initFx(); renderGrid(); drawThumbs(); restart();
  document.fonts && document.fonts.ready.then(() => RM && frame(INTRO + 0.5));
})();
