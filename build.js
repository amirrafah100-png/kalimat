// مولّد موقع «كلماتي / Sözler / Kalimaty» — صفحات ثابتة بأربع أقسام: عربي، خليجي، تركي، إنجليزي.
// التشغيل: node build.js  ← الناتج بمجلد site/
// المحتوى: content/<lang>.json (المواضيع الأساسية) + content/<lang>-2.json (عبارات إضافية "more" ومواضيع جديدة "new")
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "site");
// الملفات ممكن تكون بجذر الريبو مباشرة (الأسهل للرفع من الموبايل)، أو بمجلدي content و assets
const SRC = (sub, name) => { const r = path.join(ROOT, name); return fs.existsSync(r) ? r : path.join(ROOT, sub, name); };
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
// بدون دومين: الموقع بيشتغل على github.io تحت مسار الريبو (basePath)
const BASE = (CFG.basePath || "").replace(/\/$/, "");
const ORIGIN = `https://${CFG.domain}${BASE}`;
const SHOWN = `${CFG.domain}${BASE}`;

// المجموعات وترتيب المواضيع
const GROUPS = [
  ["trending", ["bio", "classy", "deep", "funny"]],
  ["occasions", ["ramadan", "eid", "newyear", "jumuah"]],
  ["daily", ["morning", "night", "motivation"]],
  ["people", ["love", "mother", "father", "siblings", "friendship"]],
  ["moments", ["wedding", "birthday", "graduation", "sad"]],
  ["featured", ["long", "proverbs"]],
];
const ORDER = GROUPS.flatMap(([, ks]) => ks);

// ألوان كل موضوع: [غامق، أغمق، فاتح للتمييز]
const COLORS = {
  ramadan: ["#0E5C55", "#083B37", "#E9C46A"],
  eid: ["#1F5D8C", "#123A59", "#F4D58D"],
  newyear: ["#2B2F7A", "#16184A", "#F2D98C"],
  jumuah: ["#1E6B47", "#0F3F29", "#DCEFB4"],
  morning: ["#B35C14", "#7A3B0A", "#FFE1A8"],
  night: ["#1C2459", "#0E1333", "#C9D3FF"],
  motivation: ["#A22F2F", "#661A1A", "#FFD2C2"],
  love: ["#A3284E", "#651432", "#FFD3DE"],
  mother: ["#7E4378", "#4C2448", "#F6D7F0"],
  father: ["#2E4A6B", "#182A40", "#D2E2F5"],
  siblings: ["#0F766E", "#084842", "#C8F2EC"],
  friendship: ["#16707F", "#0B444E", "#BDEFF5"],
  wedding: ["#8A6A2E", "#54401A", "#F7E7BE"],
  birthday: ["#5B3FC4", "#33227A", "#FFE08A"],
  graduation: ["#25553B", "#123222", "#E7D58A"],
  sad: ["#3B4658", "#1F2633", "#D5DCE8"],
  long: ["#4A3B6B", "#2A2042", "#E8D9FF"],
  proverbs: ["#6B4A1E", "#3F2A0E", "#F5DDA4"],
  bio: ["#1E293B", "#0B1120", "#7DD3FC"],
  classy: ["#26211A", "#0C0A07", "#E5C07B"],
  deep: ["#134E4A", "#042F2E", "#99F6E4"],
  funny: ["#C2410C", "#7C2D12", "#FED7AA"],
};

const UI_AR = { copy: "نسخ", copied: "تم النسخ", image: "صورة", share: "مشاركة", status: "حالة", square: "مربع", save: "حفظ الصورة", close: "إغلاق", more: "مواضيع ثانية", about: "من نحن", privacy: "سياسة الخصوصية", contact: "تواصل معنا", count: (n) => `${n} عبارة`, imgHint: "الصورة بمقاس حالة واتساب والستوري", search: "ابحث عن عبارة: أمي، عيد، صباح…", none: "ما لقينا عبارة بهالكلمة. جرّب كلمة ثانية.", qotd: "عبارة اليوم", home: "الرئيسية", topics: "كل المواضيع", groups: { occasions: "مناسبات", daily: "كل يوم", people: "لمن تحب", moments: "لحظات العمر", featured: "مميّزة", trending: "الأكثر طلبًا 🔥" }, mk: { nav: "اصنع بطاقتك", h1: "اصنع بطاقتك بنفسك", intro: "اكتب عبارتك أو اسم من تحب، اختر اللون والمقاس، واحفظ الصورة جاهزة لحالة واتساب.", ph: "اكتب عبارتك هنا… مثلًا: عيد ميلاد سعيد يا سارة", color: "اللون", size: "المقاس" } };
const L = {
  ar: {
    lang: "ar", dir: "rtl", base: "/", hreflang: "ar", name: CFG.nameAr, label: "العربية", serif: "ar", ui: UI_AR,
    homeTitle: `${CFG.nameAr}: عبارات قصيرة جاهزة للنسخ وصور للحالة`,
    homeDesc: "أكثر من 450 عبارة قصيرة بالتشكيل وأبيات شعر لرمضان والعيد والجمعة والصباح والحب والأم والأب والزواج وعيد الميلاد. انسخها بضغطة أو حمّلها صورة لحالة واتساب.",
    homeH1: "عبارات قصيرة لكل مناسبة",
    homeIntro: "انسخ العبارة بضغطة، أو حمّلها صورة جاهزة بمقاس حالة واتساب والستوري.",
  },
  khaleeji: {
    lang: "ar", dir: "rtl", base: "/khaleeji/", hreflang: null, name: CFG.nameAr, label: "خليجي", serif: "ar", legal: "ar",
    ui: { ...UI_AR, imgHint: "الصورة بمقاس الحالة والسناب", search: "دوّر عبارة: يمّه، عيد، صباح…", none: "ما لقينا شي بهالكلمة، جرّب غيرها." },
    homeTitle: `عبارات خليجية قصيرة للحالة: عيد، رمضان، حب، يمّه | ${CFG.nameAr}`,
    homeDesc: "أكثر من 450 عبارة باللهجة الخليجية لرمضان والعيد والجمعة والصباح والحب والأم والأب والربع والزواج. انسخها أو حمّلها صورة للحالة والسناب.",
    homeH1: "عبارات باللهجة الخليجية",
    homeIntro: "كلام حلو مثل ما نقوله. انسخ العبارة، أو حمّلها صورة جاهزة للحالة والسناب.",
  },
  tr: {
    lang: "tr", dir: "ltr", base: "/tr/", hreflang: "tr", name: CFG.nameTr, label: "Türkçe", serif: "lat",
    ui: { copy: "Kopyala", copied: "Kopyalandı", image: "Resim", share: "Paylaş", status: "Durum", square: "Kare", save: "Resmi kaydet", close: "Kapat", more: "Diğer konular", about: "Hakkımızda", privacy: "Gizlilik politikası", contact: "İletişim", count: (n) => `${n} söz`, imgHint: "WhatsApp durumu ve hikâye boyutunda", search: "Söz ara: anne, bayram, günaydın…", none: "Bu kelimeyle söz bulunamadı. Başka bir kelime dene.", qotd: "Günün sözü", home: "Ana sayfa", topics: "Tüm konular", groups: { occasions: "Özel günler", daily: "Her gün", people: "Sevdiklerine", moments: "Hayatın anları", featured: "Öne çıkanlar", trending: "En popüler 🔥" }, mk: { nav: "Kartını yap", h1: "Kendi kartını yap", intro: "Sözünü ya da sevdiğinin adını yaz, rengi ve boyutu seç, resmi WhatsApp durumu için kaydet.", ph: "Sözünü buraya yaz… örneğin: İyi ki doğdun Ayşe", color: "Renk", size: "Boyut" } },
    homeTitle: `${CFG.nameTr}: Kısa Sözler ve Mesajlar, Durum İçin Resimli`,
    homeDesc: "Bayram, cuma, günaydın, iyi geceler, aşk, anne, baba, düğün ve doğum günü için 350'den fazla kısa söz. Kopyala ya da durum resmi olarak indir.",
    homeH1: "Her an için kısa sözler",
    homeIntro: "Sözü tek dokunuşla kopyala ya da WhatsApp durumu boyutunda resim olarak indir.",
  },
  en: {
    lang: "en", dir: "ltr", base: "/en/", hreflang: "en", name: CFG.nameEn, label: "English", serif: "lat",
    ui: { copy: "Copy", copied: "Copied", image: "Image", share: "Share", status: "Status", square: "Square", save: "Save image", close: "Close", more: "More topics", about: "About", privacy: "Privacy policy", contact: "Contact", count: (n) => `${n} quotes`, imgHint: "Sized for WhatsApp status and stories", search: "Search quotes: mom, Eid, morning…", none: "No quotes match that word. Try another one.", qotd: "Quote of the day", home: "Home", topics: "All topics", groups: { occasions: "Occasions", daily: "Every day", people: "For loved ones", moments: "Life moments", featured: "Featured", trending: "Trending 🔥" }, mk: { nav: "Make a card", h1: "Make your own card", intro: "Type your words or a loved one's name, pick a color and size, and save an image ready for your status.", ph: "Type your words here… e.g. Happy birthday, Sarah", color: "Color", size: "Size" } },
    homeTitle: `${CFG.nameEn}: Short Quotes and Wishes, Ready to Copy or Share as an Image`,
    homeDesc: "Over 350 short wishes and quotes for Eid, Ramadan, Jummah, good morning, love, mom, dad, weddings and birthdays. Copy in one tap or save as a status image.",
    homeH1: "Short quotes for every moment",
    homeIntro: "Copy a quote in one tap, or save it as an image sized for WhatsApp status and stories.",
  },
};
const LANGS = Object.keys(L);

// تحميل المحتوى ودمج الملف الثاني
const C = Object.fromEntries(LANGS.map((k) => {
  const a = JSON.parse(fs.readFileSync(SRC("content", `${k}.json`), "utf8"));
  for (let n = 2; n <= 9; n++) {
    const f2 = SRC("content", `${k}-${n}.json`);
    if (!fs.existsSync(f2)) continue;
    const b = JSON.parse(fs.readFileSync(f2, "utf8"));
    Object.assign(a, b.new || {});
    for (const [key, qs] of Object.entries(b.more || {})) if (a[key]) a[key].quotes.push(...qs);
    for (const [key, qs] of Object.entries(b.front || {})) if (a[key]) a[key].quotes.unshift(...qs);
  }
  return [k, a];
}));

const POETRY = JSON.parse(fs.readFileSync(SRC("content", "poetry.json"), "utf8"));
const REPLIES = JSON.parse(fs.readFileSync(SRC("content", "replies.json"), "utf8"));
const FUN = JSON.parse(fs.readFileSync(SRC("content", "fun.json"), "utf8"));
const funFor = (lk) => FUN[lk] || FUN[L[lk].legal || "ar"] || FUN.ar;
const VID = { ar: ["فيديو", "جارٍ تجهيز الفيديو…", "متصفحك لا يدعم حفظ الفيديو، جرّب Chrome."], tr: ["Video", "Video hazırlanıyor…", "Tarayıcın video kaydetmeyi desteklemiyor, Chrome'u dene."], en: ["Video", "Preparing video…", "Your browser can't save video. Try Chrome."] };
const vidFor = (lk) => VID[lk] || VID.ar;
const NAMES = JSON.parse(fs.readFileSync(SRC("content", "names.json"), "utf8"));
const NAME_HOST = { ar: "ar", khaleeji: "ar", tr: "tr" }; // صفحات الأسماء العربية مشتركة للعربي والخليجي
const nameHub = (lk) => NAME_HOST[lk] ? `${L[NAME_HOST[lk]].base}${NAMES[NAME_HOST[lk]].hub.slug}.html` : null;
const namePage = (nl, slug) => `${L[nl].base}${nl === "ar" ? "name" : "isim"}-${slug}.html`;
const FONT_BTNS = { ar: [["naskh", "نسخ"], ["amiri", "أميري"], ["ruqaa", "رقعة"], ["kufi", "كوفي"]], tr: [["serif", "Klasik"], ["script", "El yazısı"], ["sans", "Modern"]], en: [["serif", "Classic"], ["script", "Script"], ["sans", "Modern"]] };
const fontRow = (lk) => `<div class="fonts">${(FONT_BTNS[lk] || FONT_BTNS.ar).map(([k, t]) => `<button type="button" data-ff="${k}" aria-pressed="false">${t}</button>`).join("")}</div>`;
const POET_LANGS = ["ar", "khaleeji"]; // القسمين العربيين بيعرضوا رابط القصائد (الصفحات نفسها بالعربي)
const poetUrl = (slug) => `/${slug}.html`;
const verseCount = POETRY.themes.reduce((n, t) => n + t.verses.length, 0);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const catUrl = (lk, key) => `${L[lk].base}${C[lk][key].slug}.html`;
const pages = [];
function write(rel, html) {
  const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true });
  if (BASE && rel.endsWith(".html")) html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`);
  fs.writeFileSync(f, html);
}

// صفحات الشروط (عربي/تركي/إنجليزي؛ الخليجي بيستعمل العربي)
const LEGAL = {
  ar: {
    about: ["من نحن", `<p>${esc(CFG.nameAr)} موقع عبارات قصيرة مكتوبة بعناية للمناسبات والمشاعر اليومية: رمضان، رأس السنة، الحب، الأم، الصداقة، التخرج وأعياد الميلاد، بالعربية الفصحى واللهجة الخليجية، ومعها أقسام بالتركية والإنجليزية.</p><p>كل عبارة تقدر تنسخها بضغطة، أو تحمّلها صورة جاهزة بمقاس حالة واتساب والستوري. الصور تُصنع على جهازك مباشرة، وما نرفع أي شي لسيرفر.</p><p>العبارات من كتابة فريق الموقع. وإذا لقيت عبارة إلها صاحب معروف، راسلنا لنضيف اسمه أو نحذفها.</p>`],
    privacy: ["سياسة الخصوصية", `<p>ما نطلب منك تسجيل ولا نجمع اسمك أو بريدك.</p><p><b>الصور والنسخ:</b> صناعة الصورة ونسخ العبارة بيصيروا داخل متصفحك، وما بينبعت شي لنا.</p><p><b>الإعلانات وملفات تعريف الارتباط:</b> ممكن نعرض إعلانات من Google AdSense. Google وشركاؤها بيستعملوا ملفات تعريف الارتباط (cookies) لعرض إعلانات حسب زياراتك لهالموقع ولمواقع ثانية. تقدر توقف الإعلانات المخصصة من <a href="https://adssettings.google.com" rel="nofollow">إعدادات الإعلانات في Google</a>، وتعرف أكتر من <a href="https://policies.google.com/technologies/ads" rel="nofollow">سياسة Google للإعلانات</a>.</p><p><b>الإحصاءات:</b> ممكن نستعمل أدوات إحصاء بتعرف عدد الزيارات بشكل مجمّع بدون ما تحدد هويتك.</p>`],
    contact: ["تواصل معنا", `<p>لأي ملاحظة أو اقتراح عبارة أو طلب حذف، راسلنا${CFG.email ? ` على <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>` : " عبر البريد المذكور هنا قريبًا"}.</p>`],
  },
  tr: {
    about: ["Hakkımızda", `<p>${esc(CFG.nameTr)}, Ramazan, yeni yıl, aşk, anne, dostluk, mezuniyet ve doğum günü gibi özel günler için özenle yazılmış kısa sözlerin bulunduğu bir sitedir. Arapça, Körfez lehçesi ve İngilizce bölümleri de vardır.</p><p>Her sözü tek dokunuşla kopyalayabilir ya da WhatsApp durumu ve hikâye boyutunda resim olarak indirebilirsin. Resimler doğrudan senin cihazında oluşturulur; hiçbir şey sunucuya yüklenmez.</p>`],
    privacy: ["Gizlilik politikası", `<p>Üyelik istemiyoruz; adını veya e-posta adresini toplamıyoruz.</p><p><b>Resimler ve kopyalama:</b> Resim oluşturma ve kopyalama tarayıcında gerçekleşir; bize hiçbir şey gönderilmez.</p><p><b>Reklamlar ve çerezler:</b> Google AdSense reklamları gösterebiliriz. Google ve iş ortakları, bu siteye ve diğer sitelere yaptığın ziyaretlere göre reklam göstermek için çerez kullanır. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" rel="nofollow">Google Reklam Ayarları</a> üzerinden kapatabilirsin. Ayrıntılar: <a href="https://policies.google.com/technologies/ads" rel="nofollow">Google reklam politikası</a>.</p>`],
    contact: ["İletişim", `<p>Görüş, söz önerisi veya kaldırma talebi için bize yaz${CFG.email ? `: <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>` : "."}</p>`],
  },
  en: {
    about: ["About", `<p>${esc(CFG.nameEn)} is a collection of short, carefully written quotes and wishes for the moments people want to say something: Ramadan, New Year, love, mothers, friendship, graduation and birthdays. It has sections in Arabic, Gulf Arabic, Turkish and English.</p><p>Copy any quote in one tap, or save it as an image sized for WhatsApp status and stories. Images are made on your own device; nothing is uploaded.</p>`],
    privacy: ["Privacy policy", `<p>We don't ask you to sign up and we don't collect your name or email.</p><p><b>Images and copying:</b> both happen in your browser; nothing is sent to us.</p><p><b>Ads and cookies:</b> we may show ads from Google AdSense. Google and its partners use cookies to show ads based on your visits to this and other sites. You can turn off personalised ads in <a href="https://adssettings.google.com" rel="nofollow">Google Ads Settings</a>. More: <a href="https://policies.google.com/technologies/ads" rel="nofollow">how Google uses cookies in advertising</a>.</p>`],
    contact: ["Contact", `<p>For feedback, a quote suggestion or a removal request, write to us${CFG.email ? ` at <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>` : "."}</p>`],
  },
};
const LEGAL_SLUG = { about: "about", privacy: "privacy", contact: "contact" };
const legalUrl = (lk, k) => `${L[L[lk].legal || lk].base}${LEGAL_SLUG[k]}.html`;

const FONTS = "https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;600&family=Noto+Serif:wght@500&family=Readex+Pro:wght@400;500;600;700&display=swap";
const I = {
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  img: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M9 15l2.2-2.6 1.8 2 2.2-2.9L18 15"/><circle cx="10" cy="8" r="1.4"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  feather: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-6 0-12 4-13 12l-3 4"/><path d="M7 16c5 0 9-3 11-8"/><path d="M9 12h6"/></svg>',
  tash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16"/><path d="M8 6l3-2"/><path d="M14 10l3-2"/><circle cx="7" cy="14" r="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S9 9 12 9zm0 0c2-4 6-4 6-1.5S15 9 12 9z"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
};

function layout(lk, { url, title, desc, body, alts, color, schema, active, tash, noindex, extra }) {
  const l = L[lk];
  if (!noindex) pages.push(url);
  const nav = LANGS.map((k) => `<a href="${L[k].base}"${k === lk ? ' aria-current="true"' : ""} lang="${L[k].lang}">${L[k].label}</a>`).join("");
  const hl = alts ? Object.entries(alts).map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${ORIGIN}${u}">`).join("") : "";
  const topics = ORDER.filter((k) => C[lk][k]);
  const poetLink = POET_LANGS.includes(lk) ? `<a class="pt" href="${poetUrl(POETRY.hub.slug)}"${active === "poetry" ? ' aria-current="page"' : ""}>${I.feather}${esc(POETRY.hub.nav)}</a>` : "";
  const mkLink = `<a class="pt" href="${l.base}maker.html"${active === "maker" ? ' aria-current="page"' : ""}>${I.img}${esc(l.ui.mk.nav)}</a>`;
  const R = REPLIES[lk];
  const rpLink = R ? `<a class="pt" href="${l.base}${R.hub.slug}.html"${active === "replies" ? ' aria-current="page"' : ""}>${I.share}${esc(R.hub.nav)}</a>` : "";
  const nh = nameHub(lk);
  const nmLink = nh ? `<a class="pt" href="${nh}"${active === "names" ? ' aria-current="page"' : ""}>${I.feather}${esc(NAMES[NAME_HOST[lk]].hub.nav)}</a>` : "";
  const FU = funFor(lk);
  const cdLink = `<a class="pt" href="${l.base}card.html"${active === "card" ? ' aria-current="page"' : ""}>${I.gift}${esc(FU.card.nav)}</a>`;
  const qzLink = `<a class="pt" href="${l.base}quiz.html"${active === "quiz" ? ' aria-current="page"' : ""}>${I.quiz}${esc(FU.quiz.nav)}</a>`;
  const bar = cdLink + qzLink + poetLink + rpLink + nmLink + mkLink + topics.map((k) => `<a data-c="${k}" href="${catUrl(lk, k)}"${k === active ? ' aria-current="page"' : ""}>${esc(C[lk][k].nav)}</a>`).join("");
  const showTash = tash || lk === "ar";
  const K = { dir: l.dir, lang: l.lang, home: `${BASE}${l.base}`, ui: { copied: l.ui.copied, save: l.ui.save, none: l.ui.none, preparing: vidFor(lk)[1], noVideo: vidFor(lk)[2] }, serif: l.serif, domain: SHOWN, colors: COLORS, index: `${BASE}${l.base}search.json` };
  return `<!doctype html>
<html lang="${l.lang}" dir="${l.dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${ORIGIN}${url}">${hl}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${ORIGIN}${url}"><meta property="og:site_name" content="${esc(l.name)}">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${CFG.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(CFG.googleSiteVerification)}">` : ""}${CFG.adsenseClient ? `<meta name="google-adsense-account" content="${esc(CFG.adsenseClient)}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CFG.adsenseClient)}" crossorigin="anonymous"></script>` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/assets/style.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head>
<body class="${l.serif}"${color ? ` data-c="${color}"` : ""}${tash ? ' data-tash="on"' : ""}>
<header class="top"><div class="wrap top-in"><a class="mark" href="${l.base}"><span class="logo" aria-hidden="true">${l.serif === "ar" ? "ك" : "K"}</span><span>${esc(l.name)}</span></a><nav class="langs" aria-label="Language">${nav}</nav>${showTash ? `<button type="button" class="tash" data-tash aria-pressed="true" title="إظهار التشكيل أو إخفاؤه">${I.tash}<span>التشكيل</span></button>` : ""}</div>
<nav class="bar" aria-label="${l.ui.topics}"><div class="wrap bar-in">${bar}</div></nav></header>
<main class="wrap">${body}</main>
<footer class="foot"><div class="wrap"><a class="mark fm" href="${l.base}"><span class="logo" aria-hidden="true">${l.serif === "ar" ? "ك" : "K"}</span><span>${esc(l.name)}</span></a><h2>${l.ui.topics}</h2><nav class="ft">${topics.map((k) => `<a href="${catUrl(lk, k)}">${esc(C[lk][k].h1)}</a>`).join("")}${POET_LANGS.includes(lk) ? POETRY.themes.map((t) => `<a href="${poetUrl(t.slug)}">${esc(t.h1)}</a>`).join("") : ""}</nav><nav class="fl">${["about", "privacy", "contact"].map((k) => `<a href="${legalUrl(lk, k)}">${l.ui[k]}</a>`).join("")}</nav><p>© ${new Date().getFullYear()} ${esc(l.name)}</p></div></footer>
<dialog class="img" id="imgdlg"><form method="dialog" class="dlg"><div class="fmt"><button type="button" data-f="story" aria-pressed="true">${l.ui.status}</button><button type="button" data-f="square" aria-pressed="false">${l.ui.square}</button></div>${fontRow(lk)}<canvas id="cv" width="1080" height="1920"></canvas><p class="hint">${l.ui.imgHint}</p><div class="row"><button type="button" class="pri" data-a="save">${l.ui.save}</button><button type="button" class="vid" data-a="video">${I.play}${vidFor(lk)[0]}</button><button value="close">${l.ui.close}</button></div></form></dialog>
<div class="toast" role="status" aria-live="polite"></div>
<script>window.__K=${JSON.stringify(K)}${extra || ""}</script><script src="/assets/app.js" defer></script>
</body></html>`;
}

const acts = (l) => `<div class="acts"><button type="button" data-a="copy">${I.copy}<span>${l.ui.copy}</span></button><button type="button" data-a="img" class="hl">${I.img}<span>${l.ui.image}</span></button><button type="button" data-a="share">${I.share}<span>${l.ui.share}</span></button></div>`;
const quoteHtml = (lk, key, q, i) => `<figure class="q" id="${C[lk][key].slug}-${i + 1}"><blockquote>${esc(q)}</blockquote>${acts(L[lk])}</figure>`;
const verseHtml = (t, v, i) => `<figure class="q v" id="${t.slug}-${i + 1}" data-t="${esc(`${v[0]}\n${v[1]}\n— ${v[2]}`)}"><blockquote><span>${esc(v[0])}</span><span>${esc(v[1])}</span></blockquote><figcaption>${esc(v[2])}</figcaption>${acts(L.ar)}</figure>`;
const searchBox = (l) => `<div class="search" data-search><label class="sbox">${I.search}<input type="search" placeholder="${esc(l.ui.search)}" aria-label="${esc(l.ui.search)}" autocomplete="off" enterkeyhint="search"></label><div class="results" hidden></div></div>`;

const altsFor = (key) => {
  const a = {}; for (const k of LANGS) if (L[k].hreflang && C[k][key]) a[L[k].hreflang] = catUrl(k, key);
  a["x-default"] = catUrl("ar", key); return a;
};
const homeAlts = () => { const a = {}; for (const k of LANGS) if (L[k].hreflang) a[L[k].hreflang] = L[k].base; a["x-default"] = "/"; return a; };

fs.rmSync(OUT, { recursive: true, force: true });

for (const lk of LANGS) {
  const l = L[lk], cats = ORDER.filter((k) => C[lk][k]);
  const total = cats.reduce((n, k) => n + C[lk][k].quotes.length, 0);
  // فهرس البحث
  const idx = cats.flatMap((k) => C[lk][k].quotes.map((q, i) => [q, `${BASE}${catUrl(lk, k)}#${C[lk][k].slug}-${i + 1}`, C[lk][k].nav, k]));
  if (POET_LANGS.includes(lk)) POETRY.themes.forEach((t) => t.verses.forEach((v, i) => idx.push([`${v[0]} ... ${v[1]}`, `${BASE}${poetUrl(t.slug)}#${t.slug}-${i + 1}`, `${POETRY.hub.nav}: ${v[2]}`, t.color])));
  if (REPLIES[lk]) REPLIES[lk].items.forEach((it) => it.quotes.forEach((q, i) => idx.push([q, `${BASE}${l.base}${it.slug}.html#${it.slug}-${i + 1}`, it.h1, it.color])));
  write(path.join(l.base, "search.json"), JSON.stringify(idx));

  // الرئيسية
  const tile = (k) => { const c = C[lk][k]; return `<a class="tile" data-c="${k}" href="${catUrl(lk, k)}"><span class="tn">${esc(c.nav)}</span><span class="tq">${esc(c.quotes[0])}</span><span class="tc">${l.ui.count(c.quotes.length)}</span></a>`; };
  const groups = GROUPS.map(([g, ks]) => { const list = ks.filter((k) => C[lk][k]); return list.length ? `<section class="group"><h2>${esc(l.ui.groups[g])}</h2><div class="tiles">${list.map(tile).join("")}</div></section>` : ""; }).join("");
  const first = cats[0], fq = C[lk][first].quotes[0];
  const site = { "@context": "https://schema.org", "@type": "WebSite", name: l.name, url: `${ORIGIN}${l.base}`, inLanguage: l.lang };
  write(path.join(l.base, "index.html"), layout(lk, { url: l.base, title: l.homeTitle, desc: l.homeDesc, alts: l.hreflang ? homeAlts() : null, schema: site,
    body: `<section class="intro"><h1>${esc(l.homeH1)}</h1><p>${esc(l.homeIntro)} <span class="nb">${l.ui.count(total)}</span></p>${searchBox(l)}</section>
<section class="qotd" data-qotd data-c="${first}"><h2>${l.ui.qotd}</h2><figure class="q" id="qotd"><blockquote>${esc(fq)}</blockquote>${acts(l)}</figure><a class="qsrc" href="${catUrl(lk, first)}">${esc(C[lk][first].h1)}</a></section>
${groups}<div class="tools"><a class="tool hot" href="${l.base}card.html">${I.gift}<b>${esc(funFor(lk).card.h1)}</b></a><a class="tool hot" href="${l.base}quiz.html">${I.quiz}<b>${esc(funFor(lk).quiz.h1)}</b></a>${REPLIES[lk] ? `<a class="tool" href="${l.base}${REPLIES[lk].hub.slug}.html">${I.share}<b>${esc(REPLIES[lk].hub.h1)}</b></a>` : ""}${nameHub(lk) ? `<a class="tool" href="${nameHub(lk)}">${I.feather}<b>${esc(NAMES[NAME_HOST[lk]].hub.h1)}</b></a>` : ""}</div><a class="mkcta" href="${l.base}maker.html">${I.img}<span><b>${esc(l.ui.mk.h1)}</b><small>${esc(l.ui.mk.intro)}</small></span></a>${POET_LANGS.includes(lk) ? `<section class="group poet"><h2>${I.feather}${esc(POETRY.hub.h1)}</h2><div class="ptiles">${POETRY.themes.map((t) => `<a class="ptile" data-c="${t.color}" href="${poetUrl(t.slug)}"><span class="tn">${esc(t.nav)}</span><span class="pv">${esc(t.verses[0][0])}<br>${esc(t.verses[0][1])}</span><span class="tc">${esc(t.verses[0][2])}</span></a>`).join("")}</div></section>` : ""}` }));

  // الردود الجاهزة
  if (REPLIES[lk]) {
    const R = REPLIES[lk], H = R.hub, hubUrl = `${l.base}${H.slug}.html`;
    write(hubUrl, layout(lk, { url: hubUrl, title: `${H.title} | ${l.name}`, desc: H.desc, active: "replies",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(H.nav)}</span></nav>
<section class="hero hpoet"><h1>${esc(H.h1)}</h1><p>${esc(H.intro)}</p></section>
<div class="rgrid">${R.items.map((it) => `<a class="rcard" data-c="${it.color}" href="${l.base}${it.slug}.html"><span class="rq">«${esc(it.nav)}»</span><span class="ra">${esc(it.quotes[0])}</span></a>`).join("")}</div>` }));
    for (const it of R.items) {
      const url = `${l.base}${it.slug}.html`;
      const others = R.items.filter((x) => x !== it).map((x) => `<a data-c="${x.color}" href="${l.base}${x.slug}.html">${esc(x.nav)}</a>`).join("");
      write(url, layout(lk, { url, title: `${it.title} | ${l.name}`, desc: it.desc, color: it.color, active: "replies",
        schema: { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: H.nav, item: `${ORIGIN}${hubUrl}` }, { "@type": "ListItem", position: 3, name: it.h1, item: `${ORIGIN}${url}` }] },
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hubUrl}">${esc(H.nav)}</a><span aria-hidden="true">/</span><span>${esc(it.nav)}</span></nav>
<section class="hero"><h1>${esc(it.h1)}</h1><p>${esc(it.intro)}</p><span class="nb">${l.ui.count(it.quotes.length)}</span></section>
<section class="list">${it.quotes.map((q, i) => `<figure class="q" id="${it.slug}-${i + 1}"><blockquote>${esc(q)}</blockquote>${acts(l)}</figure>`).join("")}</section>
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
    }
  }

  // تهاني بالأسماء
  if (NAMES[lk]) {
    const N = NAMES[lk], H = N.hub, hubUrl = `${l.base}${H.slug}.html`;
    const groupsN = lk === "ar" ? [["m", N.male], ["f", N.female]] : [["u", N.all]];
    const chip = (g, [n, slug]) => `<a class="nchip" data-n="${esc(n)}" href="${namePage(lk, slug)}">${esc(n)}</a>`;
    write(hubUrl, layout(lk, { url: hubUrl, title: `${H.title} | ${l.name}`, desc: H.desc, active: "names",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(H.nav)}</span></nav>
<section class="hero hpoet"><h1>${esc(H.h1)}</h1><p>${esc(H.intro)}</p></section>
<label class="sbox nfil">${I.search}<input type="search" data-nfilter placeholder="${esc(N.filter)}" aria-label="${esc(N.filter)}"></label>
${groupsN.map(([g, label]) => `<section class="group"><h2>${esc(label)}</h2><div class="nchips">${N[g].map((x) => chip(g, x)).join("")}</div></section>`).join("")}
<a class="mkcta" href="${l.base}maker.html">${I.img}<span><b>${esc(l.ui.mk.h1)}</b><small>${esc(l.ui.mk.intro)}</small></span></a>` }));
    const hash = (t) => [...t].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
    const pick = (arr, n, seed) => { const a = arr.map((x, i) => [((seed + 1) * (i + 13) * 2654435761) >>> 0, x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); return a.slice(0, n); };
    const counts = lk === "ar" ? { birthday: 6, ramadan: 4, eid: 4, sweet: 5 } : { birthday: 5, ramadan: 3, eid: 3, sweet: 4 };
    for (const [g] of groupsN) for (const [n, slug] of N[g]) {
      const url = namePage(lk, slug), seed = hash(n), T = N.tpl[g], fill = (t) => t.split("{n}").join(n);
      const secs = Object.entries(counts).map(([sec, c]) => `<section class="nsec"><h2>${esc(fill(sec === "birthday" && N.birthdayH2 ? N.birthdayH2 : N.sections[sec]))}</h2><div class="list">${pick(T[sec], c, seed + sec.length).map((t, i) => `<figure class="q" id="${slug}-${sec}-${i + 1}"><blockquote>${esc(fill(t))}</blockquote>${acts(l)}</figure>`).join("")}</div></section>`).join("");
      const sib = N[g].filter((x) => x[1] !== slug); const near = pick(sib, 12, seed).map((x) => chip(g, x)).join("");
      write(url, layout(lk, { url, title: `${fill(N.pageTitle)} | ${l.name}`, desc: fill(N.pageDesc), color: "birthday", active: "names",
        schema: { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: H.nav, item: `${ORIGIN}${hubUrl}` }, { "@type": "ListItem", position: 3, name: n, item: `${ORIGIN}${url}` }] },
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hubUrl}">${esc(H.nav)}</a><span aria-hidden="true">/</span><span>${esc(n)}</span></nav>
<section class="hero"><h1>${esc(fill(N.sections.birthday))}</h1><p>${esc(fill(N.pageIntro))}</p><a class="hcta" href="${l.base}maker.html?t=${encodeURIComponent(fill(N.sections.birthday))}">${I.img}${esc(fill(N.makeCta))}</a></section>
${secs}
<nav class="others"><h2>${esc(H.nav)}</h2><div class="nchips">${near}</div></nav>` }));
    }
  }

  // بطاقة برابط + الاختبار
  { const FU = funFor(lk), CA = FU.card, Lb = CA.l;
    const cardData = `;window.__CARD=${JSON.stringify({ l: Lb, themes: CA.themes })}`;
    const curl = `${l.base}card.html`;
    write(curl, layout(lk, { url: curl, title: `${CA.title} | ${l.name}`, desc: CA.desc, active: "card", extra: cardData, color: "birthday",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(CA.nav)}</span></nav>
<section class="hero"><h1>${esc(CA.h1)}</h1><p>${esc(CA.intro)}</p></section>
<section class="cmake" data-card-make>
<p class="mk-l">${esc(Lb.theme)}</p><div class="themes">${Object.entries(CA.themes).map(([k, t]) => `<button type="button" data-theme="${k}" aria-pressed="false">${t[0]}</button>`).join("")}</div>
<label class="fld"><span>${esc(Lb.to)}</span><input name="to" maxlength="40" placeholder="${esc(Lb.toPh)}" autocomplete="off"></label>
<label class="fld"><span>${esc(Lb.msg)}</span><textarea name="msg" rows="4" maxlength="600"></textarea></label>
<label class="fld"><span>${esc(Lb.from)}</span><input name="from" maxlength="40" placeholder="${esc(Lb.fromPh)}" autocomplete="off"></label>
<button type="button" class="mk-save" data-make>${I.gift}<span>${esc(Lb.make)}</span></button>
<div class="cres" hidden><p class="mk-l">${esc(Lb.ready)} ✨</p><input readonly dir="ltr"><div class="cres-b"><button type="button" data-copylink>${esc(Lb.copy)}</button><a data-wa target="_blank" rel="noopener">${esc(Lb.send)}</a><a data-open target="_blank" rel="noopener">${esc(Lb.openIt)}</a></div></div>
</section>` }));
    const vurl = `${l.base}c.html`;
    write(vurl, layout(lk, { url: vurl, title: `${CA.h1} | ${l.name}`, desc: CA.desc, noindex: true, extra: cardData,
      body: `<section class="cview" data-card-view>
<div class="env" role="button" tabindex="0"><div class="env-back"></div><div class="env-flap"></div><div class="env-front"><span class="env-seal">${l.serif === "ar" ? "ك" : "K"}</span><b class="env-to"></b><small>${esc(Lb.tap)}</small></div></div>
<article class="ecard" hidden><div class="ec-em"></div><p class="ec-title"></p><h1 class="ec-to"></h1><p class="ec-msg"></p><p class="ec-from"></p></article>
<div class="ec-acts" hidden><a class="mk-save" href="${l.base}card.html">${I.gift}<span>${esc(Lb.makeOwn)}</span></a><a class="ec-reply" data-reply href="${l.base}card.html">${esc(Lb.reply)}</a></div>
<p class="cbad" hidden>${esc(Lb.invalid)} <a href="${l.base}card.html">${esc(Lb.makeOwn)}</a></p>
</section>` }));
    const QZ = FU.quiz, qurl = `${l.base}quiz.html`;
    write(qurl, layout(lk, { url: qurl, title: `${QZ.title} | ${l.name}`, desc: QZ.desc, active: "quiz", extra: `;window.__QUIZ=${JSON.stringify({ l: QZ.l, qs: QZ.qs, res: QZ.res })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(QZ.nav)}</span></nav>
<section class="quiz" data-quiz><div class="qz-stage"><h1>${esc(QZ.h1)}</h1><p>${esc(QZ.intro)}</p><label class="fld"><span>${esc(QZ.l.name)}</span><input data-qname maxlength="30" placeholder="${esc(QZ.l.namePh)}" autocomplete="off"></label><button type="button" class="mk-save" data-qstart>${I.quiz}<span>${esc(QZ.l.start)}</span></button></div></section>` }));
  }

  // صانع البطاقات
  { const m = l.ui.mk, url = `${l.base}maker.html`;
    const cols = ["love", "mother", "ramadan", "eid", "birthday", "night", "morning", "wedding", "friendship", "long"];
    write(url, layout(lk, { url, title: `${m.h1} | ${l.name}`, desc: m.intro, active: "maker",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(m.nav)}</span></nav>
<section class="hero hpoet"><h1>${esc(m.h1)}</h1><p>${esc(m.intro)}</p></section>
<section class="maker" data-maker><div class="mk-in"><textarea rows="4" placeholder="${esc(m.ph)}"></textarea>
<p class="mk-l">${m.color}</p><div class="swatches">${cols.map((c, i) => `<button type="button" data-col="${c}" data-c="${c}" aria-pressed="${i === 0}" aria-label="${c}"></button>`).join("")}</div>
<p class="mk-l">${lk === "tr" ? "Yazı tipi" : lk === "en" ? "Font" : "الخط"}</p>${fontRow(lk)}
<p class="mk-l">${m.size}</p><div class="fmt"><button type="button" data-mf="story" aria-pressed="true">${l.ui.status}</button><button type="button" data-mf="square" aria-pressed="false">${l.ui.square}</button></div>
<button type="button" class="mk-save" data-msave>${I.img}<span>${l.ui.save}</span></button><button type="button" class="mk-save vid" data-mvideo>${I.play}<span>${vidFor(lk)[0]}</span></button></div>
<canvas class="mk-cv" width="1080" height="1920"></canvas></section>` })); }

  // صفحات القصائد (عربي فقط)
  if (lk === "ar") {
    const H = POETRY.hub;
    write(poetUrl(H.slug), layout(lk, { url: poetUrl(H.slug), title: `${H.title} | ${l.name}`, desc: H.desc, active: "poetry", tash: true,
      schema: { "@context": "https://schema.org", "@type": "CollectionPage", name: H.h1, url: `${ORIGIN}${poetUrl(H.slug)}`, inLanguage: "ar" },
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(H.nav)}</span></nav>
<section class="hero hpoet"><h1>${esc(H.h1)}</h1><p>${esc(H.intro)}</p><span class="nb">${verseCount} بيتًا</span></section>
<div class="ptiles big">${POETRY.themes.map((t) => `<a class="ptile" data-c="${t.color}" href="${poetUrl(t.slug)}"><span class="tn">${esc(t.nav)}</span><span class="pv">${esc(t.verses[0][0])}<br>${esc(t.verses[0][1])}</span><span class="tc">${t.verses.length} بيتًا</span></a>`).join("")}</div>` }));
    for (const t of POETRY.themes) {
      const others = POETRY.themes.filter((x) => x !== t).map((x) => `<a data-c="${x.color}" href="${poetUrl(x.slug)}">${esc(x.nav)}</a>`).join("");
      const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: H.nav, item: `${ORIGIN}${poetUrl(H.slug)}` }, { "@type": "ListItem", position: 3, name: t.h1, item: `${ORIGIN}${poetUrl(t.slug)}` }] };
      write(poetUrl(t.slug), layout(lk, { url: poetUrl(t.slug), title: `${t.title} | ${l.name}`, desc: t.desc, color: t.color, active: "poetry", tash: true, schema: crumbs,
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${poetUrl(H.slug)}">${esc(H.nav)}</a><span aria-hidden="true">/</span><span>${esc(t.nav)}</span></nav>
<section class="hero"><h1>${esc(t.h1)}</h1><p>${esc(t.intro)}</p><span class="nb">${t.verses.length} بيتًا</span></section>
<section class="list verses">${t.verses.map((v, i) => verseHtml(t, v, i)).join("")}</section>
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
    }
  }

  // صفحات المواضيع
  for (const k of cats) {
    const c = C[lk][k], url = catUrl(lk, k);
    const others = cats.filter((x) => x !== k).map((x) => `<a data-c="${x}" href="${catUrl(lk, x)}">${esc(C[lk][x].nav)}</a>`).join("");
    const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: c.h1, item: `${ORIGIN}${url}` }] };
    write(url, layout(lk, { url, title: `${c.title} | ${l.name}`, desc: c.desc, color: c.color, active: k, alts: l.hreflang ? altsFor(k) : null, schema: crumbs,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(c.nav)}</span></nav>
<section class="hero"><h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p><span class="nb">${l.ui.count(c.quotes.length)}</span></section>
<section class="list">${c.quotes.map((q, i) => quoteHtml(lk, k, q, i)).join("")}</section>
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
  }
  if (!l.legal) for (const [k, [h, html]] of Object.entries(LEGAL[lk])) {
    const url = legalUrl(lk, k);
    write(url, layout(lk, { url, title: `${h} | ${l.name}`, desc: `${h} — ${l.name}`, body: `<article class="legal"><h1>${esc(h)}</h1>${html}</article>` }));
  }
}

// 404، sitemap، robots، ads.txt، الأيقونة، والملفات الثابتة
write("404.html", layout("ar", { url: "/404.html", title: `الصفحة غير موجودة | ${CFG.nameAr}`, desc: "", body: `<section class="intro"><h1>الصفحة غير موجودة</h1><p>الرابط قديم أو فيه خطأ. <a href="/">ارجع للرئيسية</a> واختر موضوعًا.</p></section>` }));
pages.pop();
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
if (CFG.adsenseClient) write("ads.txt", `google.com, ${CFG.adsenseClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
write("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#161B26"/><text x="32" y="45" font-size="36" text-anchor="middle" fill="#F2C14E" font-family="serif" font-weight="700">ك</text></svg>`);
if (!BASE) write("CNAME", `${CFG.domain}\n`);
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of ["style.css", "app.js"]) fs.copyFileSync(SRC("assets", f), path.join(OUT, "assets", f));
const cssColors = Object.entries(COLORS).map(([k, [a, b, c]]) => `[data-c="${k}"]{--c1:${a};--c2:${b};--c3:${c}}`).join("\n");
fs.appendFileSync(path.join(OUT, "assets", "style.css"), `\n${cssColors}\n`);
console.log(`✓ ${pages.length} صفحة → site/`);
