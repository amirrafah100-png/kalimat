// مولّد موقع «كلماتي / Sözler / Kalimaty» — صفحات ثابتة بأربع أقسام: عربي، خليجي، تركي، إنجليزي.
// التشغيل: node build.js  ← الناتج بمجلد site/
// المحتوى: content/<lang>.json (المواضيع الأساسية) + content/<lang>-2.json (عبارات إضافية "more" ومواضيع جديدة "new")
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "site");
// الملفات ممكن تكون بجذر الريبو مباشرة (الأسهل للرفع من الموبايل)، أو بمجلدي content و assets
const SRC = (sub, name) => { const r = path.join(ROOT, name); return fs.existsSync(r) ? r : path.join(ROOT, sub, name); };
// رقم نسخة لكل ملف (بيتغير لما يتغير الملف) مشان المتصفح ما يضل على النسخة القديمة
const VER = (f) => { try { const b = fs.readFileSync(SRC("assets", f)); let h = 0; for (const x of b) h = (h * 31 + x) >>> 0; return h.toString(36); } catch { return "1"; } };
const V_CSS = VER("style.css"), V_APP = VER("app.js"), V_INV = VER("invite.js"), V_AI = VER("ai.js"), V_ZK = VER("zkh.js"), V_VID = VER("vid.js"), V_KH = VER("kht.js"), V_SKY = VER("sky.js"), V_SKYD = VER("sky.json"), V_SC = VER("sc.js"), V_FT = VER("ft.js"), V_GB = VER("gb.js"), V_CALC = VER("calc.js"), V_LT = VER("lang.js"), V_SH = VER("sheila.js"), V_AZ = VER("az.js"), V_SADU = VER("sadu.js"), V_ICO = Date.now().toString(36);
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
// بدون دومين: الموقع بيشتغل على github.io تحت مسار الريبو (basePath)
const BASE = (CFG.basePath || "").replace(/\/$/, "");
const ORIGIN = `https://${CFG.domain}${BASE}`;
const SHOWN = `${CFG.domain}${BASE}`;

// المجموعات وترتيب المواضيع
const GROUPS = [
  ["season", ["founding", "kwday", "isra", "shaban", "kandil", "firstramadan", "ramadanduas", "iftar", "qadr", "natday"]],
  ["trending", ["short", "madh_men", "madh_women", "classy", "deep", "funny", "thanks", "coffee"]],
  ["bios", ["bio", "bio_girls", "bio_boys", "bio_religious", "bio_en", "bio_tiktok", "bio_sad", "bio_business"]],
  ["occasions", ["ramadan", "umrah", "hajj", "eid", "newyear", "jumuah", "invtext"]],
  ["daily", ["morning", "night", "welcome", "motivation"]],
  ["people", ["love", "mother", "father", "madh_parents", "siblings", "friendship", "madh_friends"]],
  ["moments", ["wedding", "newborn", "birthday", "graduation", "sad"]],
  ["duas", ["duas", "dua_quran", "faraj", "anxiety", "jobint", "children", "spouse", "dua_ghurba", "dua_pregnancy", "dua_debt", "dua_surgery", "dua_marriage", "sick", "dead", "condolence", "parents", "rizq", "travel", "exam"]],
  ["featured", ["poems", "nabati", "long", "proverbs"]],
];
const TASH_ON = new Set(["dua_quran", "ramadanduas", "iftar", "isra", "shaban", "firstramadan", "qadr", "duas", "faraj", "anxiety", "jobint", "children", "spouse", "dua_ghurba", "dua_pregnancy", "dua_debt", "dua_surgery", "dua_marriage", "sick", "dead", "condolence", "parents", "rizq", "travel", "exam"]);
const ORDER = GROUPS.flatMap(([, ks]) => ks);

// ألوان كل موضوع: [غامق، أغمق، فاتح للتمييز]
const COLORS = {
  nabati: ["#7A4E1D", "#46290A", "#F6DFA8"],
  isra: ["#3D2C8D", "#221858", "#F3D78A"],
  shaban: ["#14532D", "#0A3019", "#E8D48A"],
  qadr: ["#1E1B4B", "#0F0D2E", "#FDE68A"],
  duas: ["#115E59", "#073B38", "#F2E2B3"],
  sick: ["#0E7490", "#084B5E", "#CFF4FC"],
  dead: ["#334155", "#1B2433", "#E2E8F0"],
  parents: ["#7C3A5C", "#4A2136", "#F9D7E8"],
  rizq: ["#3F6212", "#253B09", "#ECFCCB"],
  travel: ["#1D4ED8", "#122F85", "#DBEAFE"],
  exam: ["#6D28D9", "#3F1683", "#EDE9FE"],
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
  bio_girls: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_boys: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_religious: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_en: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_tiktok: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_sad: ["#1E293B", "#0B1120", "#7DD3FC"],
  bio_business: ["#1E293B", "#0B1120", "#7DD3FC"],
  classy: ["#26211A", "#0C0A07", "#E5C07B"],
  deep: ["#134E4A", "#042F2E", "#99F6E4"],
  funny: ["#C2410C", "#7C2D12", "#FED7AA"],
};

const UI_AR = { copy: "نسخ", copied: "تم النسخ", image: "صورة", share: "مشاركة", status: "حالة", square: "مربع", save: "حفظ الصورة", close: "إغلاق", more: "مواضيع ثانية", about: "من نحن", privacy: "سياسة الخصوصية", terms: "شروط الاستخدام", contact: "تواصل معنا", count: (n) => `${n} عبارة`, imgHint: "الصورة بمقاس حالة واتساب والستوري", search: "ابحث عن عبارة: أمي، عيد، صباح…", none: "ما لقينا عبارة بهالكلمة. جرّب كلمة ثانية.", qotd: "عبارة اليوم", home: "الرئيسية", topics: "كل المواضيع", groups: { bios: "بايو انستا وتيك توك", season: "مواسم قريبة", duas: "أدعية وتعزية", occasions: "مناسبات", daily: "كل يوم", people: "لمن تحب", moments: "لحظات العمر", featured: "مميّزة", trending: "الأكثر طلبًا" }, mk: { nav: "اصنع بطاقتك", h1: "اصنع بطاقتك بنفسك", intro: "اكتب عبارتك أو اسم من تحب، اختر اللون والمقاس، واحفظ الصورة جاهزة لحالة واتساب.", ph: "اكتب عبارتك هنا… مثلًا: عيد ميلاد سعيد يا سارة", color: "اللون", size: "المقاس" } };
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
    ui: { copy: "Kopyala", copied: "Kopyalandı", image: "Resim", share: "Paylaş", status: "Durum", square: "Kare", save: "Resmi kaydet", close: "Kapat", more: "Diğer konular", about: "Hakkımızda", privacy: "Gizlilik politikası", terms: "Kullanım koşulları", contact: "İletişim", count: (n) => `${n} söz`, imgHint: "WhatsApp durumu ve hikâye boyutunda", search: "Söz ara: anne, bayram, günaydın…", none: "Bu kelimeyle söz bulunamadı. Başka bir kelime dene.", qotd: "Günün sözü", home: "Ana sayfa", topics: "Tüm konular", groups: { bios: "Instagram bio", season: "Kandil ve Ramazan", duas: "Dua ve taziye", occasions: "Özel günler", daily: "Her gün", people: "Sevdiklerine", moments: "Hayatın anları", featured: "Öne çıkanlar", trending: "En popüler" }, mk: { nav: "Kartını yap", h1: "Kendi kartını yap", intro: "Sözünü ya da sevdiğinin adını yaz, rengi ve boyutu seç, resmi WhatsApp durumu için kaydet.", ph: "Sözünü buraya yaz… örneğin: İyi ki doğdun Ayşe", color: "Renk", size: "Boyut" } },
    homeTitle: `${CFG.nameTr}: Kısa Sözler ve Mesajlar, Durum İçin Resimli`,
    homeDesc: "Bayram, cuma, günaydın, iyi geceler, aşk, anne, baba, düğün ve doğum günü için 350'den fazla kısa söz. Kopyala ya da durum resmi olarak indir.",
    homeH1: "Her an için kısa sözler",
    homeIntro: "Sözü tek dokunuşla kopyala ya da WhatsApp durumu boyutunda resim olarak indir.",
  },
  en: {
    lang: "en", dir: "ltr", base: "/en/", hreflang: "en", name: CFG.nameEn, label: "English", serif: "lat",
    ui: { copy: "Copy", copied: "Copied", image: "Image", share: "Share", status: "Status", square: "Square", save: "Save image", close: "Close", more: "More topics", about: "About", privacy: "Privacy policy", terms: "Terms of use", contact: "Contact", count: (n) => `${n} quotes`, imgHint: "Sized for WhatsApp status and stories", search: "Search quotes: mom, Eid, morning…", none: "No quotes match that word. Try another one.", qotd: "Quote of the day", home: "Home", topics: "All topics", groups: { bios: "Bios", season: "Coming up", duas: "Prayers", occasions: "Occasions", daily: "Every day", people: "For loved ones", moments: "Life moments", featured: "Featured", trending: "Trending" }, mk: { nav: "Make a card", h1: "Make your own card", intro: "Type your words or a loved one's name, pick a color and size, and save an image ready for your status.", ph: "Type your words here… e.g. Happy birthday, Sarah", color: "Color", size: "Size" } },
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
  for (let n = 2; n <= 19; n++) {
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
const UX = {
  ar: { tagline: "كلمات تليق بلحظاتك: عبارات وأدعية وشعر ودعوات وبطاقات، بأربع لغات.", menu: "القائمة", search: "بحث", close: "إغلاق", tools: "الأدوات", poetry: "الشعر والقصائد", langs: "اللغة", top: "للأعلى", popular: "الأكثر بحثًا:", want: "شو بدك اليوم؟", page: "قسم",
    intents: [["fq", "مين بيعرفني أكتر؟", "اختبار صداقة بترتيب أصحابك"], ["lan", "فانوس رمضان باسمك", "فانوس مضوي متحرك للحالة"], ["tc", "رسالة بتنفتح يوم العيد", "رسالة مقفولة بعدّاد"], ["ims", "إمساكية رمضان", "الإمساك والإفطار لمدينتك مع عدّاد مباشر"], ["dr", "تفسير الأحلام", "اكتب حلمك واعرف تفسيره فورًا"], ["sal", "مواقيت الصلاة", "أوقات الأذان اليوم مع عدّاد"], ["qb", "اتجاه القبلة", "بوصلة القبلة من جوالك"], ["lat", "اسمك بالإنجليزي", "كتابة الاسم بالإنجليزي مع الزخرفة"], ["ai", "اكتبلي بالذكاء الاصطناعي", "احكِ قصتك فيكتب لك رسالة أو ردًّا أو شعرًا"], ["lt", "أدوات اللغة العربية", "إعراب، تشكيل، تدقيق إملائي، إعادة صياغة"], ["calc", "حاسبات", "كم عمري، التاريخ الهجري، كم باقي على رمضان"], ["sc", "رسالة سرّية بالخدش", "مفاجأة برابط تنكشف بإصبعه: حمل، عيدية، طلب زواج"], ["sh", "شيلة باسمك", "شيلة نبطية جديدة باسم أي شخص"], ["sky", "سماء ليلة ميلادك", "النجوم وشكل القمر ليلة ولادتك أو عرسك"], ["gb", "بطاقة جماعية", "الكل بيكتب كلمة على بطاقة وحدة برابط"], ["ft", "شجرة العائلة", "من الجد الكبير للأحفاد، للطباعة والمشاركة"], ["kh", "اسمك بالخط العربي", "لوحة فنية باسمك: مرآة، شمسة، نجمة"], ["vt", "قوالب فيديو", "صورك واسمك بفيديو متحرك للحالة"], ["inv", "دعوة إلكترونية", "زفاف، خطوبة، عيد ميلاد… برابط وعدّاد"], ["card", "بطاقة تهنئة باسم", "بطاقة متحركة ترسلها بالواتساب"], ["duas", "أدعية", "للمريض والميت والوالدين والرزق"], ["maker", "صمّم صورة", "اكتب عبارتك وحمّلها صورة أو فيديو"], ["poetry", "قصائد وشعر", "أجمل الأبيات بالتشكيل"], ["replies", "ردود جاهزة", "ردّ على التهاني والمديح"], ["zk", "زخرفة أسماء", "عربي وإنجليزي لببجي وانستا"]],
    chips: [["inv:wedding", "دعوة زفاف"], ["t:dead", "دعاء للميت"], ["t:isra", "الإسراء والمعراج"], ["t:ramadan", "تهنئة رمضان"], ["t:birthday", "عيد ميلاد"], ["t:love", "عبارات حب"], ["t:bio", "بايو انستا"], ["t:condolence", "تعزية"]] },
  tr: { tagline: "Anlarına yakışan sözler: mesajlar, dualar, şiirler, davetiyeler ve kartlar.", menu: "Menü", search: "Ara", close: "Kapat", tools: "Araçlar", poetry: "Şiir", langs: "Dil", top: "Yukarı", popular: "En çok arananlar:", want: "Ne yapmak istersin?", page: "Bölüm",
    intents: [["fq", "Beni ne kadar tanıyorsun?", "Arkadaşlık testi, sıralamalı"], ["lan", "İsme özel Ramazan feneri", "Işıldayan hareketli fener"], ["tc", "Bayramda açılan mesaj", "Geri sayımlı kilitli mesaj"], ["ims", "Ramazan imsakiyesi", "İl il iftar ve sahur saatleri, canlı sayaç"], ["dr", "Rüya tabiri", "Rüyanı yaz, anında yorumlansın"], ["sal", "Namaz vakitleri", "Bugünkü ezan saatleri, geri sayım"], ["qb", "Kıble bulma", "Telefonunla kıble pusulası"], ["ai", "Yapay zekâ bana yazsın", "Hikâyeni anlat; mesaj, cevap ya da şiir yazsın"], ["lt", "Dil araçları", "Yazım denetimi, yeniden yazma, cümlenin ögeleri"], ["calc", "Hesaplamalar", "Yaş, hicri takvim, Ramazana kaç gün kaldı"], ["sc", "Kazı kazan gizli mesaj", "Parmakla kazınınca açılan sürpriz bağlantı"], ["sky", "Doğduğun gecenin gökyüzü", "O geceki yıldızlar ve Ay'ın şekli"], ["gb", "Toplu tebrik kartı", "Herkes tek bağlantıda bir not yazsın"], ["ft", "Soy ağacı", "Dededen torunlara aile ağacı"], ["kh", "İsminle hat sanatı", "İsmin Arapça hatla tablo olsun"], ["vt", "Video şablonları", "Fotoğraflarınla hareketli durum videosu"], ["inv", "Dijital davetiye", "Düğün, nişan, kına, doğum günü… linkle"], ["card", "İsimli tebrik kartı", "WhatsApp'tan hareketli kart gönder"], ["t:kandil", "Kandil mesajları", "Miraç ve Berat Kandili için"], ["maker", "Resim yap", "Sözünü yaz, resim ya da video indir"], ["replies", "Hazır cevaplar", "Tebrik ve iltifatlara cevap"], ["quiz", "Kişilik testi", "Sonucu isminle resim olarak al"], ["zk", "Şekilli yazı", "PUBG ve Instagram için süslü nick"]],
    chips: [["t:isra", "Miraç Kandili"], ["t:kandil", "Kandil mesajları"], ["inv:wedding", "Düğün davetiyesi"], ["t:condolence", "Başsağlığı"], ["t:birthday", "Doğum günü"], ["t:ramadan", "Ramazan"], ["t:love", "Aşk sözleri"], ["t:bio", "Instagram bio"]] },
  en: { tagline: "Words for every moment: quotes, prayers, poems, invitations and cards.", menu: "Menu", search: "Search", close: "Close", tools: "Tools", poetry: "Poetry", langs: "Language", top: "Top", popular: "Popular:", want: "What do you need today?", page: "Section",
    intents: [["fq", "How well do you know me?", "Friendship quiz with a leaderboard"], ["lan", "Ramadan lantern with your name", "Glowing animated lantern"], ["tc", "Message that opens on Eid", "Locked message with a countdown"], ["ims", "Ramadan timetable", "Suhoor and iftar times for your city"], ["dr", "Dream interpretation", "Type your dream, get its meaning"], ["sal", "Prayer times", "Today's salah times with a countdown"], ["qb", "Qibla finder", "Qibla compass on your phone"], ["ai", "AI writes it for you", "Tell your story, get a message, reply or poem"], ["lt", "Writing tools", "Grammar checker, paraphraser, summarizer"], ["calc", "Calculators", "Age, Hijri dates, days until Ramadan"], ["sc", "Secret scratch message", "A surprise link they scratch to reveal"], ["sky", "Your birth night sky", "The real stars and moon the night you were born"], ["gb", "Group card", "Everyone signs one card by link"], ["ft", "Family tree maker", "From grandparents to grandkids"], ["kh", "Name in Arabic calligraphy", "Your name as calligraphy art"], ["vt", "Video templates", "Your photos in an animated status video"], ["inv", "Online invitation", "Wedding, birthday, engagement… by link"], ["card", "Greeting card", "Animated card sent on WhatsApp"], ["maker", "Image maker", "Turn any quote into an image or video"], ["replies", "Ready replies", "Answers to wishes and compliments"], ["quiz", "Personality quiz", "Get your result as an image"], ["t:love", "Love quotes", "Short and sweet"], ["zk", "Fancy text", "Cool fonts for bios and nicknames"]],
    chips: [["inv:wedding", "Wedding invitation"], ["t:birthday", "Birthday wishes"], ["t:love", "Love quotes"], ["t:ramadan", "Ramadan wishes"], ["t:bio", "Instagram bio"], ["t:morning", "Good morning"]] },
};
UX.khaleeji = { ...UX.ar, intents: [["fq", "مين بيعرفني أكتر؟", "اختبار صداقة بترتيب أصحابك"], ["lan", "فانوس رمضان باسمك", "فانوس مضوي متحرك للحالة"], ["tc", "رسالة بتنفتح يوم العيد", "رسالة مقفولة بعدّاد"], ["ims", "إمساكية رمضان", "الإمساك والإفطار لمدينتك مع عدّاد مباشر"], ["dr", "تفسير الأحلام", "اكتب حلمك واعرف تفسيره فورًا"], ["sal", "مواقيت الصلاة", "أوقات الأذان اليوم مع عدّاد"], ["qb", "اتجاه القبلة", "بوصلة القبلة من جوالك"], ["lat", "اسمك بالإنجليزي", "كتابة الاسم بالإنجليزي مع الزخرفة"], ["sh", "شيلة باسمك", "شيلة نبطية جديدة باسم العريس أو أي شخص"], ["az", "عزيمة برابط", "دلة تصب قهوة وموعد وموقع ورد بالواتساب"], ["sadu", "اسمك بالسدو", "اسمك منسوج بنقشة السدو التراثية"], ...UX.ar.intents], chips: [["t:founding", "يوم التأسيس"], ["t:short", "عبارات خليجية قصيرة"], ["t:ramadan", "تهنئة رمضان"], ["t:eid", "عيدكم مبارك"], ["t:bio", "بايو خليجي"], ["t:classy", "عبارات فخمة"], ["t:love", "عبارات حب"], ["t:nabati", "شعر نبطي"], ["t:thanks", "عبارات شكر"], ["t:madh_men", "مدح رجال"], ["t:umrah", "تهنئة بالعمرة"], ["t:invtext", "صيغ دعوة زواج"], ["t:welcome", "ترحيب"], ["t:coffee", "عبارات قهوة"]] };
const AIPOEM = {
  ar: { slug: "iktibli-shier", nav: "اكتبلي شعر", link: "بدك شعر؟ اكتبلي شعر", title: "اكتبلي شعر بالذكاء الاصطناعي: اكتب لي شعر عن أمي وحبيبتي وصديقي مجانًا", h1: "اكتبلي شعر", desc: "اكتب لمن تريد الشعر وعن ماذا، ويكتب لك الذكاء الاصطناعي 3 قصائد قصيرة موزونة بالقافية: شعر عن الأم والأب والحبيبة والصديق والعيد والرثاء، بالفصحى والعامية، مجانًا.", intro: "قل لنا لمن تريد القصيدة وما المناسبة، واختر الطابع، فيكتب لك الذكاء الاصطناعي ثلاث قصائد قصيرة جديدة لم تُكتب من قبل، ثم يرسمها لوحة للحالة.",
    examples: ["شعر لأمي بعيد ميلادها، هي كل حياتي", "شعر غزل لزوجتي في ذكرى زواجنا العاشرة", "رثاء لأبي اللي توفى من سنة", "شعر عن صديق عمري اللي سافر", "شعر عن الغربة والحنين لحلب", "شعر تهنئة لأخي بتخرجه من الطب"],
    stepsH: "كيف أخلي الذكاء الاصطناعي يكتبلي شعر؟", steps: ["اكتب لمن القصيدة وما المناسبة، وأضف تفصيلة خاصة: اسم، ذكرى، أو صفة يحبها.", "اختر اللهجة والطابع: مؤثر، رومانسي، مضحك، فخر أو رسمي.", "اضغط «اكتبلي» فتظهر ثلاث قصائد، انسخ ما يعجبك أو ارسمه لوحة وشاركه."], faqH: "أسئلة شائعة", faq: [["هل الشعر جديد أم منقول؟", "جديد، يُكتب لك لحظة الطلب حسب قصتك، فلا تجده في مكان آخر."], ["هل يكتب شعرًا بالعامية؟", "نعم، اختر الشامي أو الخليجي أو المصري، أو الفصحى."], ["كم مرة أقدر أستخدمه؟", "حتى 15 مرة في اليوم مجانًا."], ["هل يكتب رثاء أو شعرًا دينيًا؟", "نعم، اكتب المناسبة بوضوح واختر الطابع «مؤثر»."]] },
  tr: { slug: "bana-siir-yaz", nav: "Bana şiir yaz", link: "Şiir mi lazım? Bana şiir yaz", title: "Bana Şiir Yaz: Yapay Zekâ ile Anneye, Sevgiliye, Arkadaşa Şiir (Ücretsiz)", h1: "Bana şiir yaz", desc: "Şiir kimin için ve ne hakkında, yaz; yapay zekâ sana kafiyeli 3 kısa şiir yazsın: anneye, babaya, sevgiliye, arkadaşa, doğum günü ve düğün için. Ücretsiz.", intro: "Şiiri kime yazdırmak istediğini ve konusunu anlat, tarzı seç; yapay zekâ sana daha önce yazılmamış üç kısa şiir yazsın ve istersen durum resmine dönüştürsün.",
    examples: ["Annemin doğum günü için şiir, o benim her şeyim", "Eşime evlilik yıl dönümü şiiri", "Vefat eden babam için duygusal bir şiir", "Gurbetteki en yakın arkadaşıma şiir", "Kardeşimin mezuniyeti için şiir"],
    stepsH: "Yapay zekâya nasıl şiir yazdırılır?", steps: ["Şiirin kime ve hangi vesileyle olduğunu yaz; bir isim ya da anı ekle.", "Dili ve tarzı seç: duygusal, romantik, komik, gururlu ya da resmi.", "«Yaz» düğmesine bas; üç şiirden beğendiğini kopyala ya da resim yapıp paylaş."], faqH: "Sık sorulan sorular", faq: [["Şiirler yeni mi?", "Evet, senin hikâyene göre o an yazılır; başka yerde bulamazsın."], ["Günde kaç kez kullanabilirim?", "Günde 15 kez ücretsiz."], ["Arapça şiir de yazar mı?", "Evet, dil olarak Arapça lehçelerden birini seçebilirsin."]] },
  en: { slug: "ai-poem-generator", nav: "AI poem generator", link: "Need a poem? Try the AI poem generator", title: "AI Poem Generator: Write a Poem for Mom, Love or a Friend (Free)", h1: "AI poem generator", desc: "Tell us who the poem is for and what it's about, and AI writes you 3 short rhyming poems: for mom, dad, your partner, a friend, birthdays, weddings or remembrance. Free.", intro: "Tell us who the poem is for and the occasion, pick a mood, and AI writes three brand-new short poems, then turns your favorite into artwork for your status.",
    examples: ["A poem for my mom's 60th birthday", "An anniversary poem for my wife, 10 years together", "A poem in memory of my dad", "A poem for my best friend who moved abroad", "A funny poem for my brother's graduation"],
    stepsH: "How to get AI to write you a poem", steps: ["Say who it's for and the occasion; add a name, a memory or a detail.", "Pick the language and mood: touching, romantic, funny, proud or formal.", "Tap write, pick your favorite of three poems, copy it or turn it into an image."], faqH: "FAQ", faq: [["Are the poems original?", "Yes. They're written for your story at the moment you ask."], ["How many times can I use it?", "Up to 15 times a day for free."], ["Can it write in Arabic or Turkish?", "Yes, choose the language before you tap write."]] },
};
const AI = JSON.parse(fs.readFileSync(SRC("content", "ai.json"), "utf8"));
const aiFor = (lk) => AI[INV_HOST[lk]];
const AIFILL = {
  ar: { card: "اكتبلي التهنئة بالذكاء الاصطناعي", invite: "اكتبلي نص الدعوة بالذكاء الاصطناعي", wait: "عم يكتب", pick: "اختر صيغة، وبتقدر تعدّل عليها:", err: "ما زبط هلق، جرّب بعد شوي", limit: "وصلت للحد اليومي، ارجع بكرة", more: "غيرهن" },
  tr: { card: "Tebriği yapay zekâ yazsın", invite: "Davet metnini yapay zekâ yazsın", wait: "Yazıyor", pick: "Birini seç, sonra düzenleyebilirsin:", err: "Şu an olmadı, biraz sonra dene", limit: "Günlük sınıra ulaştın, yarın tekrar dene", more: "Başka" },
  en: { card: "Let AI write the message", invite: "Let AI write the invitation", wait: "Writing", pick: "Pick one, then edit it if you like:", err: "Didn't work right now, try again shortly", limit: "You've reached today's limit, try tomorrow", more: "More" },
};
const aiFillBtn = (lk, kind) => `<div class="aifill" data-aifill="${kind}"><button type="button" class="aifill-b">${I.spark}<span>${esc(AIFILL[INV_HOST[lk]][kind])}</span></button><div class="aisug" hidden></div></div>`;
const ZK = {
  ar: { slug: "zakhrafa", nav: "زخرفة أسماء", title: "زخرفة أسماء وخطوط عربي وإنجليزي: زخرفة ببجي وانستا جاهزة للنسخ", h1: "زخرفة الأسماء والخطوط", desc: "زخرف اسمك بالعربي والإنجليزي بأكثر من 60 شكلًا: زخرفة ببجي وفري فاير وانستا وواتساب، كشيدة وتشكيل وأطر ورموز، انسخها بضغطة.", intro: "اكتب اسمك أو أي كلمة، واضغط على الشكل الذي يعجبك لنسخه، ثم الصقه في انستا أو ببجي أو واتساب أو أي مكان.", ph: "اكتب اسمك هنا…", sample: "محمد", tabs: [["all", "الكل"], ["ar", "عربي"], ["en", "إنجليزي"], ["games", "ببجي وألعاب"]], copy: "انسخ", copied: "تم النسخ",
    stepsH: "كيف تزخرف اسمك؟", steps: ["اكتب الاسم أو الكلمة في الخانة.", "اختر النوع: عربي، أو إنجليزي، أو أطر ورموز للألعاب.", "اضغط على الشكل الذي يعجبك فيُنسخ مباشرة، ثم الصقه حيث تريد."], faqH: "أسئلة شائعة", faq: [["هل تعمل الزخرفة في ببجي وفري فاير؟", "أغلب الأشكال تعمل، لكن بعض الألعاب لا تقبل كل الرموز أو تحدد عدد الحروف، فجرّب أكثر من شكل."], ["لماذا يظهر مربع بدل بعض الحروف؟", "يعني أن خط جهازك أو التطبيق لا يدعم هذا الرمز، فاختر شكلًا آخر."], ["هل الزخرفة مجانية؟", "نعم، مجانية بالكامل وتعمل داخل متصفحك دون تسجيل."]] },
  tr: { slug: "sekilli-yazi", nav: "Şekilli yazı", title: "Şekilli Yazı ve Nick Yazma: PUBG, Instagram için Süslü Yazılar", h1: "Şekilli yazı oluşturucu", desc: "İsmini 60'tan fazla şekilde süsle: PUBG, Free Fire, Instagram ve WhatsApp için şekilli nickler, süslü harfler ve semboller. Tek dokunuşla kopyala.", intro: "İsmini ya da herhangi bir kelimeyi yaz, beğendiğin şekle dokun, kopyalansın; sonra Instagram, PUBG ya da WhatsApp'a yapıştır.", ph: "İsmini yaz…", sample: "Mehmet", tabs: [["all", "Tümü"], ["en", "Latin"], ["games", "Oyun nick"], ["ar", "Arapça"]], copy: "Kopyala", copied: "Kopyalandı",
    stepsH: "Nasıl kullanılır?", steps: ["İsmi ya da kelimeyi kutuya yaz.", "Türü seç: Latin harfler, oyun nickleri ya da Arapça.", "Beğendiğin şekle dokun, kopyalansın ve istediğin yere yapıştır."], faqH: "Sık sorulan sorular", faq: [["PUBG ve Free Fire'da çalışır mı?", "Çoğu şekil çalışır; ancak bazı oyunlar her sembolü kabul etmez ya da karakter sınırı koyar. Birkaç şekil dene."], ["Bazı harfler neden kutu olarak görünüyor?", "Cihazının ya da uygulamanın yazı tipi o sembolü desteklemiyor demektir; başka bir şekil seç."], ["Ücretsiz mi?", "Evet, tamamen ücretsiz ve üyelik gerektirmez."]] },
  en: { slug: "fancy-text", nav: "Fancy text", title: "Fancy Text Generator: Cool Fonts for Instagram, PUBG and Bios", h1: "Fancy text generator", desc: "Turn your name into 60+ fancy text styles: cool fonts and symbols for Instagram bios, PUBG and Free Fire nicknames, and WhatsApp. Copy with one tap.", intro: "Type your name or any word, tap a style to copy it, then paste it into Instagram, PUBG, WhatsApp or anywhere.", ph: "Type your name…", sample: "Kalimat", tabs: [["all", "All"], ["en", "Fonts"], ["games", "Gaming nicknames"], ["ar", "Arabic"]], copy: "Copy", copied: "Copied",
    stepsH: "How it works", steps: ["Type a name or word in the box.", "Pick a type: fancy fonts, gaming nicknames or Arabic.", "Tap any style to copy it, then paste it wherever you like."], faqH: "FAQ", faq: [["Does it work in PUBG and Free Fire?", "Most styles do, but some games don't accept every symbol or limit the length, so try a few."], ["Why do some letters show as boxes?", "Your device or app font doesn't support that symbol. Pick another style."], ["Is it free?", "Yes, completely free with no sign-up."]] },
};
const zkFor = (lk) => ZK[INV_HOST[lk]];
const KH = {
  ar: { slug: "ismak-bil-khat", nav: "اسمك بالخط العربي", title: "اسمك بالخط العربي: تصميم اسم بالخط العربي لوحة فنية مجانًا", h1: "لوحة اسمك بالخط العربي", desc: "اكتب اسمك واحصل على لوحة فنية بالخط العربي: دائرية، مرآة، نجمة ثمانية وإطار مذهّب، بخط الرقعة والنسخ والكوفي والنستعليق. احفظها صورة بروفايل أو خلفية مجانًا.", intro: "اكتب اسمك أو اسم من تحب، واختر الشكل والخط واللون، واحفظ اللوحة صورة بجودة عالية. كل الرسم يتم على جهازك.", ph: "اكتب الاسم بالعربي…", sample: "محمد", subPh: "سطر صغير تحت الاسم (اختياري)", stylesH: "اختر شكل اللوحة", fontH: "الخط", colorH: "الألوان", kashH: "مدّ الحروف", sizeH: "المقاس", sizes: { sq: "مربع للبروفايل", story: "طولي للخلفية والستوري" }, save: "حفظ الصورة", share: "مشاركة", copied: "تم نسخ الرابط", shareText: "صمّمت اسمي بالخط العربي، جرّب اسمك:", note: "الاسم لا يُرفع إلى أي خادم؛ اللوحة تُرسم بالكامل على جهازك.",
    styles: { rosette: "شمسة", mirror: "مرآة", ring: "دائري", frame: "إطار مذهّب", star: "نجمة ثمانية", wall: "جدارية" }, fonts: { ruqaa: "رقعة", naskh: "نسخ", kufi: "كوفي", nastaliq: "نستعليق", display: "عريض" },
    stepsH: "كيف تصمم اسمك بالخط العربي؟", steps: ["اكتب الاسم بالحروف العربية.", "اختر شكل اللوحة: شمسة، مرآة، دائري، إطار، نجمة أو جدارية.", "غيّر الخط واللون ومدّ الحروف حتى تعجبك، ثم احفظ الصورة أو شاركها."], faqH: "أسئلة شائعة", faq: [["هل التصميم مجاني؟", "نعم، مجاني بالكامل وبدون تسجيل، ويمكنك حفظ اللوحة بجودة عالية."], ["هل يمكن طباعة اللوحة؟", "نعم، الصورة بدقة 1080 بكسل وتصلح للطباعة بمقاس صغير أو متوسط، وللبروفايل والخلفيات."], ["ما هو خط المرآة؟", "فن عثماني يُكتب فيه الاسم ومرآته متقابلين حتى يصيرا شكلًا متناظرًا واحدًا."], ["لماذا يظهر الخط عاديًا أول ثانية؟", "لأن خطوط الخط العربي تُحمَّل من الإنترنت، وبعد ثانية تتغير اللوحة تلقائيًا."]] },
  tr: { slug: "isim-hat-sanati", nav: "İsminle hat sanatı", title: "İsminle Hat Sanatı: Arapça Hat ile İsim Yazma, Ücretsiz Tablo", h1: "İsminle hat sanatı tablosu", desc: "İsmini Arapça hat sanatıyla yaz: ayna yazı, güneş motifi, sekiz köşeli yıldız ve altın çerçeve. Rika, nesih, kufi ve talik hatlarıyla, profil resmi ya da duvar kağıdı olarak ücretsiz indir.", intro: "İsmini yaz; Arapça harflerle bilmiyorsan yapay zekâ senin için yazsın. Sonra şekli, hattı ve rengi seç, tabloyu yüksek kalitede kaydet.", ph: "İsmini yaz (Latin ya da Arapça)…", sample: "محمد", subPh: "İsmin altına küçük bir satır (isteğe bağlı)", stylesH: "Tablo şeklini seç", fontH: "Hat", colorH: "Renk", kashH: "Harf uzatma (keşide)", sizeH: "Boyut", sizes: { sq: "Kare (profil)", story: "Dikey (duvar kağıdı)" }, save: "Resmi kaydet", share: "Paylaş", copied: "Bağlantı kopyalandı", shareText: "İsmimi hat sanatıyla yazdım, sen de dene:", note: "İsmin hiçbir sunucuya yüklenmez; tablo tamamen cihazında çizilir.", tr: "Arapça harflerle yaz", trWait: "Yazılıyor…", trErr: "Şu an yazılamadı, biraz sonra tekrar dene.", trLimit: "Bugünlük hakkın doldu, yarın tekrar dene.",
    styles: { rosette: "Güneş", mirror: "Ayna yazı", ring: "Daire", frame: "Altın çerçeve", star: "Sekiz köşeli yıldız", wall: "Duvar" }, fonts: { ruqaa: "Rika", naskh: "Nesih", kufi: "Kufi", nastaliq: "Talik", display: "Kalın" },
    stepsH: "Nasıl yapılır?", steps: ["İsmini yaz; Latin harflerle yazdıysan «Arapça harflerle yaz» düğmesine dokun.", "Tablo şeklini seç: güneş, ayna yazı, daire, çerçeve, yıldız ya da duvar.", "Hattı, rengi ve keşideyi ayarla; sonra kaydet ya da paylaş."], faqH: "Sık sorulan sorular", faq: [["Ücretsiz mi?", "Evet, tamamen ücretsiz ve üyelik gerektirmez."], ["Ayna yazı nedir?", "İsmin ve aynadaki görüntüsünün karşılıklı yazıldığı, simetrik bir Osmanlı hat sanatı türüdür."], ["İsmim Arapçada nasıl yazılır?", "«Arapça harflerle yaz» düğmesi ismini Arap harfleriyle birkaç farklı yazımla önerir; beğendiğini seç."], ["Baskı için uygun mu?", "Resim 1080 piksel; profil, duvar kağıdı ve küçük boy baskı için uygundur."]] },
  en: { slug: "arabic-name-calligraphy", nav: "Name in Arabic calligraphy", title: "Your Name in Arabic Calligraphy: Free Name Art Generator", h1: "Your name in Arabic calligraphy", desc: "Write your name in Arabic calligraphy as a work of art: mirror calligraphy, rosette, eight-point star and gold frame, in Ruqaa, Naskh, Kufi and Nastaliq. Free download for profile pictures and wallpapers.", intro: "Type your name. If you don't know how it's written in Arabic, let AI spell it for you. Then pick a style, script and color, and save your artwork in high quality.", ph: "Type your name (English or Arabic)…", sample: "محمد", subPh: "Small line under the name (optional)", stylesH: "Pick a style", fontH: "Script", colorH: "Colors", kashH: "Letter stretch", sizeH: "Size", sizes: { sq: "Square (profile)", story: "Tall (wallpaper)" }, save: "Save image", share: "Share", copied: "Link copied", shareText: "I wrote my name in Arabic calligraphy. Try yours:", note: "Your name is never uploaded; the artwork is drawn entirely on your device.", tr: "Write it in Arabic letters", trWait: "Writing…", trErr: "Couldn't do it right now, try again in a moment.", trLimit: "You've used today's limit. Try again tomorrow.",
    styles: { rosette: "Rosette", mirror: "Mirror", ring: "Circle", frame: "Gold frame", star: "Eight-point star", wall: "Wall art" }, fonts: { ruqaa: "Ruqaa", naskh: "Naskh", kufi: "Kufi", nastaliq: "Nastaliq", display: "Bold" },
    stepsH: "How it works", steps: ["Type your name. If it's in English letters, tap «Write it in Arabic letters».", "Pick a style: rosette, mirror, circle, frame, star or wall art.", "Adjust the script, colors and letter stretch, then save or share."], faqH: "FAQ", faq: [["Is it free?", "Yes, completely free with no sign-up."], ["How is my name written in Arabic?", "Tap «Write it in Arabic letters» and you'll get a few common Arabic spellings of your name to choose from."], ["What is mirror calligraphy?", "An Ottoman art form where a name and its mirror image face each other to form one symmetrical design."], ["Can I print it?", "The image is 1080 px, good for profile pictures, wallpapers and small prints."]] },
};
const khFor = (lk) => KH[INV_HOST[lk]];
const SKYT = {
  ar: { slug: "sama-yawm-miladak", nav: "سماء ليلة ميلادك", title: "شكل السماء والقمر يوم ميلادك: خريطة النجوم ليلة ولادتك مجانًا", h1: "سماء ليلة ميلادك", desc: "اكتب تاريخ ومكان ميلادك أو عرسك، وشوف السماء الحقيقية بتلك الليلة: النجوم والأبراج وشكل القمر، مع التاريخ الهجري. احفظها لوحة أو هدية مجانًا.", intro: "اختر التاريخ والساعة والمدينة، فنرسم لك النجوم والقمر كما كانت فوقك في تلك اللحظة بالضبط. هدية مميزة لليلة الميلاد أو العرس أو أول لقاء.", defTitle: "السماء في ليلة ميلادي", presets: ["السماء في ليلة ميلادي", "ليلة عرسنا", "ليلة وُلدتَ يا صغيري", "الليلة التي التقينا فيها", "ليلة ميلاد أمي"],
    fTitle: "العنوان", fSub: "الاسم أو سطر صغير (اختياري)", subPh: "مثلًا: سارة ومحمد", fDate: "التاريخ", fTime: "الساعة", fCity: "المدينة", geo: "موقعي الحالي", myPlace: "موقعي", layoutH: "الشكل", layouts: { sky: "خريطة النجوم", moon: "القمر تلك الليلة" }, colorH: "الألوان", sizeH: "المقاس", sizes: { poster: "لوحة (للطباعة)", story: "ستوري وخلفية" }, showH: "إظهار", tog: { lines: "خطوط الأبراج", cnames: "أسماء النجوم", mw: "درب التبانة", grid: "الشبكة" },
    save: "حفظ الصورة", share: "مشاركة", copied: "تم نسخ الرابط", shareText: "هيك كانت السماء ليلة ميلادي، شوف سماءك:", note: "كل الحسابات والرسم تتم على جهازك، ولا يُرفع أي تاريخ أو موقع.", credit: "بيانات النجوم: كتالوج هيباركوس عبر d3-celestial (رخصة BSD).",
    card: ["شمال", "شرق", "جنوب", "غرب"], phases: ["محاق", "هلال متزايد", "تربيع أول", "أحدب متزايد", "بدر", "أحدب متناقص", "تربيع أخير", "هلال متناقص"], lit: "مضيء بنسبة {p}٪، عمره {d} يومًا", moonLine: "القمر تلك الليلة: {ph} ({p}٪)", infoLine: "القمر تلك الليلة كان {ph}، مضيئًا بنسبة {p}٪.",
    stepsH: "كيف تعرف شكل السماء يوم ميلادك؟", steps: ["اكتب تاريخ الميلاد والساعة إن كنت تعرفها (وإلا اترك التاسعة مساءً).", "اختر المدينة التي وُلدت فيها، أو اضغط «موقعي الحالي».", "اختر خريطة النجوم أو القمر، والألوان والمقاس، ثم احفظ الصورة أو شاركها."], faqH: "أسئلة شائعة", faq: [["هل هذه هي السماء الحقيقية فعلًا؟", "نعم، مواقع النجوم والقمر محسوبة فلكيًا من كتالوج نجوم حقيقي لتاريخك وساعتك ومدينتك، وتظهر كما ترى السماء وأنت مستلقٍ تنظر للأعلى."], ["ماذا لو لا أعرف ساعة الميلاد؟", "اترك الساعة التاسعة مساءً؛ شكل القمر لا يتغير كثيرًا خلال اليوم، والنجوم تتحرك تدريجيًا مع الساعات."], ["لماذا لم يظهر القمر في الخريطة؟", "لأنه كان تحت الأفق في تلك الساعة. اختر شكل «القمر تلك الليلة» لترى طوره بالكامل."], ["هل يمكن طباعتها هدية؟", "نعم، اختر مقاس «لوحة» واحفظ الصورة، وهي مناسبة للطباعة بمقاس صغير أو متوسط."]] },
  tr: { slug: "dogdugun-gece-gokyuzu", nav: "Doğduğun gecenin gökyüzü", title: "Doğduğun Gece Gökyüzü ve Ay: Ücretsiz Yıldız Haritası", h1: "Doğduğun gecenin gökyüzü", desc: "Doğum ya da düğün tarihini ve şehrini yaz, o gecenin gerçek gökyüzünü gör: yıldızlar, takımyıldızlar ve Ay'ın evresi, hicri tarihle birlikte. Tablo ya da hediye olarak ücretsiz kaydet.", intro: "Tarihi, saati ve şehri seç; o an tam üstündeki yıldızları ve Ay'ı çizelim. Doğum günü, düğün ya da ilk tanışma için özel bir hediye.", defTitle: "Doğduğum gecenin gökyüzü", presets: ["Doğduğum gecenin gökyüzü", "Düğün gecemiz", "Sen doğduğunda gökyüzü", "Tanıştığımız gece", "Annemin doğduğu gece"],
    fTitle: "Başlık", fSub: "İsim ya da küçük bir satır (isteğe bağlı)", subPh: "Örneğin: Ayşe & Mehmet", fDate: "Tarih", fTime: "Saat", fCity: "Şehir", geo: "Konumum", myPlace: "Konumum", layoutH: "Şekil", layouts: { sky: "Yıldız haritası", moon: "O geceki Ay" }, colorH: "Renk", sizeH: "Boyut", sizes: { poster: "Tablo (baskı)", story: "Hikâye ve duvar kağıdı" }, showH: "Göster", tog: { lines: "Takımyıldız çizgileri", cnames: "Yıldız adları", mw: "Samanyolu", grid: "Izgara" },
    save: "Resmi kaydet", share: "Paylaş", copied: "Bağlantı kopyalandı", shareText: "Doğduğum gece gökyüzü böyleymiş, seninkine bak:", note: "Tüm hesaplama ve çizim cihazında yapılır; tarih ya da konum yüklenmez.", credit: "Yıldız verisi: Hipparcos kataloğu, d3-celestial üzerinden (BSD lisansı).",
    card: ["K", "D", "G", "B"], phases: ["Yeni Ay", "Büyüyen Hilal", "İlk Dördün", "Büyüyen Şişkin Ay", "Dolunay", "Küçülen Şişkin Ay", "Son Dördün", "Küçülen Hilal"], lit: "%{p} aydınlık, {d} günlük", moonLine: "O gece Ay: {ph} (%{p})", infoLine: "O gece Ay {ph} evresindeydi, %{p} aydınlıktı.",
    stepsH: "Doğduğun gece gökyüzü nasıl görünüyordu?", steps: ["Doğum tarihini ve biliyorsan saatini yaz (bilmiyorsan 21:00 kalsın).", "Doğduğun şehri seç ya da «Konumum»a dokun.", "Yıldız haritası ya da Ay şeklini, rengi ve boyutu seç; sonra kaydet ya da paylaş."], faqH: "Sık sorulan sorular", faq: [["Bu gerçekten o gecenin gökyüzü mü?", "Evet, yıldızların ve Ay'ın konumları gerçek bir yıldız kataloğundan, tarihine, saatine ve şehrine göre astronomik olarak hesaplanır."], ["Doğum saatimi bilmiyorsam?", "21:00 olarak bırak; Ay'ın evresi gün içinde pek değişmez, yıldızlar ise saatlerle yavaşça döner."], ["Ay haritada neden görünmüyor?", "O saatte ufkun altındaydı. Ay'ın evresini görmek için «O geceki Ay» şeklini seç."], ["Hediye olarak basılabilir mi?", "Evet, «Tablo» boyutunu seçip kaydet; küçük ve orta boy baskı için uygundur."]] },
  en: { slug: "night-sky-map", nav: "The sky the night you were born", title: "What the Sky and Moon Looked Like the Night You Were Born: Free Star Map", h1: "The sky on the night you were born", desc: "Enter the date and city of your birth or wedding and see the real night sky: stars, constellations and the moon phase, with the Hijri date. Save it as a poster or gift for free.", intro: "Pick a date, time and city, and we draw the stars and moon exactly as they were above you at that moment. A beautiful gift for a birthday, wedding or the night you met.", defTitle: "The sky on the night I was born", presets: ["The sky on the night I was born", "Our wedding night", "The night you were born", "The night we met", "The night Mom was born"],
    fTitle: "Title", fSub: "Name or a small line (optional)", subPh: "e.g. Sarah & Adam", fDate: "Date", fTime: "Time", fCity: "City", geo: "My location", myPlace: "My location", layoutH: "Style", layouts: { sky: "Star map", moon: "The moon that night" }, colorH: "Colors", sizeH: "Size", sizes: { poster: "Poster (print)", story: "Story & wallpaper" }, showH: "Show", tog: { lines: "Constellation lines", cnames: "Star names", mw: "Milky Way", grid: "Grid" },
    save: "Save image", share: "Share", copied: "Link copied", shareText: "This is what the sky looked like the night I was born. See yours:", note: "Everything is calculated and drawn on your device; no date or location is uploaded.", credit: "Star data: Hipparcos catalogue via d3-celestial (BSD license).",
    card: ["N", "E", "S", "W"], phases: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"], lit: "{p}% illuminated, {d} days old", moonLine: "The moon that night: {ph} ({p}%)", infoLine: "The moon that night was a {ph}, {p}% illuminated.",
    stepsH: "How to see the sky on the night you were born", steps: ["Enter your birth date and time if you know it (otherwise leave 9 PM).", "Pick the city you were born in, or tap «My location».", "Choose the star map or the moon, the colors and size, then save or share."], faqH: "FAQ", faq: [["Is this really the sky from that night?", "Yes. Star and moon positions are calculated astronomically from a real star catalogue for your date, time and city."], ["What if I don't know my birth time?", "Leave it at 9 PM. The moon phase barely changes within a day, and the stars turn slowly with the hours."], ["Why isn't the moon on my map?", "It was below the horizon at that hour. Choose «The moon that night» to see its phase."], ["Can I print it as a gift?", "Yes. Pick the poster size and save the image; it works for small and medium prints."]] },
};
const skyFor = (lk) => SKYT[INV_HOST[lk]];
const SCR = {
  ar: { l: { from: "من: {n}", to: "إلى: {n}", scratch: "اخدش هنا بإصبعك", scratchSub: "امسح الطبقة لتعرف السر", boy: "ولد!", girl: "بنت!", genderLine: "مبروك، الله يتمّم على خير", eidyours: "عيديتك", copied: "تم النسخ", all: "اكشف الكل", own: "اعمل رسالتك السرّية", reply: "ردّ عليه برسالة سرّية", bad: "الرابط غير مكتمل أو انقطع عند النسخ.", gen: "اصنع الرابط", ready: "الرابط جاهز! ابعته واتركه يكتشف السر", copy: "نسخ الرابط", wa: "واتساب", share: "مشاركة", preview: "جرّبها بنفسك" },
    f: { type: "المناسبة", a: "اسم اللي رح تبعتله", f: "اسمك", q: "جملة على البطاقة قبل الخدش", s: "السر المخفي تحت الخدش", m: "مبلغ العيدية أو الهدية", g: "المولود" },
    types: {
      secret: { label: "سر / مفاجأة", teaser: "عندي إلك سر… اخدشه لتعرفه", secretPh: "اكتب السر هون…", waText: "عندي إلك سر 🤫 افتح الرابط واخدش لتعرفه" },
      pregnancy: { label: "إعلان حمل", teaser: "عندي خبر رح يغيّر حياتنا…", secretPh: "مثلًا: رح تصير بابا ❤️", waText: "عندي خبر مهم إلك، افتح واخدش 🤍" },
      gender: { label: "كشف جنس المولود", teaser: "ولد ولا بنت؟ اخدش لتعرف!", secretPh: "", waText: "ولد ولا بنت؟ 👶 افتح الرابط واخدش لتعرف" },
      love: { label: "طلب زواج / حب", teaser: "في سؤال بقلبي من زمان…", secretPh: "مثلًا: بتقبلي تكوني شريكة عمري؟", waText: "في شي بدي قلك ياه ❤️ افتح واخدش" },
      eid: { label: "عيدية", teaser: "عيدك مبارك! عيديتك مخبّاية هون…", secretPh: "رسالة مع العيدية (اختياري)", waText: "عيدك مبارك 🌙 عيديتك بالرابط، اخدش لتشوفها" },
      birthday: { label: "عيد ميلاد", teaser: "كل عام وأنت بخير! في مفاجأة إلك…", secretPh: "مثلًا: هديتك بانتظارك بالسيارة 🎁", waText: "عيد ميلاد سعيد 🎂 في مفاجأة إلك بالرابط" },
      sorry: { label: "اعتذار / مصالحة", teaser: "في كلمة ما عرفت قولها بوجهك…", secretPh: "مثلًا: سامحني، اشتقتلك كتير", waText: "في كلمة إلك، افتح الرابط واخدش 🤍" },
    },
    pages: {
      secret: { slug: "risala-sirriya", nav: "رسالة سرّية بالخدش", title: "رسالة سرّية بالخدش: مفاجأة برابط يكشفها بإصبعه (مجانًا)", h1: "رسالة سرّية بالخدش", desc: "اكتب سرًّا أو مفاجأة، وابعت رابطًا يفتحه الشخص ويخدش الشاشة بإصبعه حتى يظهر السر: إعلان حمل، طلب زواج، اعتذار، مفاجأة عيد ميلاد. مجانًا وبدون تسجيل.", intro: "اكتب السر، وابعت الرابط على واتساب. اللي بيفتحه بيشوف بطاقة مغطّاة بطبقة ذهبية، بيخدشها بإصبعه شوي شوي حتى يبيّن السر، وبعدها احتفال.", type: "secret" },
      eid: { slug: "eidiya-elektroniya", nav: "عيدية إلكترونية", title: "عيدية إلكترونية بالخدش: ابعت عيدية برابط مع رسالة (مجانًا)", h1: "عيدية إلكترونية بالخدش", desc: "ابعت عيدية العيد برابط: المبلغ أو الهدية مخبّأ تحت طبقة ذهبية يخدشها بإصبعه، مع رسالة تهنئة واحتفال. لعيد الفطر وعيد الأضحى، مجانًا.", intro: "اكتب مبلغ العيدية أو الهدية ورسالة قصيرة، وابعت الرابط للأولاد والأهل. بيخدشوا الشاشة ليكتشفوا عيديتهم.", type: "eid" },
      gender: { slug: "kashf-jins-al-mawloud", nav: "كشف جنس المولود", title: "كشف جنس المولود بالخدش: بطاقة ولد ولا بنت برابط (مجانًا)", h1: "كشف جنس المولود", desc: "فاجئ الأهل والأصحاب: ابعت رابطًا يخدشونه بإصبعهم ليعرفوا إذا المولود ولد أو بنت، مع احتفال باللون الأزرق أو الوردي. مجانًا.", intro: "اختر ولد أو بنت، واكتب اسمك، وابعت الرابط للعيلة. ولا حدا بيعرف قبل ما يخدش.", type: "gender" },
    },
    stepsH: "كيف تشتغل؟", steps: ["اختر المناسبة واكتب السر أو العيدية.", "اضغط «اصنع الرابط» وابعته على واتساب.", "اللي بيفتحه بيخدش الطبقة بإصبعه حتى يظهر السر، وبعدها احتفال صغير."], faqH: "أسئلة شائعة", faq: [["هل حدا غير المرسل إليه بيقدر يشوف السر؟", "السر محفوظ داخل الرابط نفسه وما بينحفظ عندنا، فاللي معه الرابط بس بيشوفه. لا تكتب معلومات حساسة."], ["هل العيدية فلوس حقيقية؟", "لا، هي بطاقة تهنئة بتكشف المبلغ أو الهدية اللي رح تعطيها بنفسك."], ["ما بيقدر يخدش؟", "في زر «اكشف الكل» تحت البطاقة."]] },
  tr: { l: { from: "Gönderen: {n}", to: "Alıcı: {n}", scratch: "Parmağınla kazı", scratchSub: "Sırrı görmek için katmanı sil", boy: "Erkek!", girl: "Kız!", genderLine: "Tebrikler, Allah hayırlı uzun ömür versin", eidyours: "Bayram harçlığın", copied: "Kopyalandı", all: "Hepsini aç", own: "Kendi gizli mesajını yap", reply: "Gizli mesajla cevap ver", bad: "Bağlantı eksik ya da kopyalarken bozulmuş.", gen: "Bağlantıyı oluştur", ready: "Bağlantı hazır! Gönder, sırrı kendisi keşfetsin", copy: "Bağlantıyı kopyala", wa: "WhatsApp", share: "Paylaş", preview: "Kendin dene" },
    f: { type: "Konu", a: "Alıcının adı", f: "Senin adın", q: "Kazımadan önce görünen cümle", s: "Kazıyınca çıkacak sır", m: "Harçlık tutarı ya da hediye", g: "Bebek" },
    types: {
      secret: { label: "Sır / sürpriz", teaser: "Sana bir sırrım var… kazı ve öğren", secretPh: "Sırrını buraya yaz…", waText: "Sana bir sırrım var 🤫 bağlantıyı aç ve kazı" },
      pregnancy: { label: "Hamilelik müjdesi", teaser: "Hayatımızı değiştirecek bir haberim var…", secretPh: "Örneğin: Baba oluyorsun ❤️", waText: "Sana önemli bir haberim var, aç ve kazı 🤍" },
      gender: { label: "Cinsiyet sürprizi", teaser: "Kız mı, erkek mi? Kazı ve öğren!", secretPh: "", waText: "Kız mı erkek mi? 👶 bağlantıyı aç ve kazı" },
      love: { label: "Evlilik teklifi / aşk", teaser: "Kalbimde uzun zamandır bir soru var…", secretPh: "Örneğin: Benimle evlenir misin?", waText: "Sana söylemek istediğim bir şey var ❤️ aç ve kazı" },
      eid: { label: "Bayram harçlığı", teaser: "Bayramın mübarek! Harçlığın burada saklı…", secretPh: "Harçlıkla birlikte mesaj (isteğe bağlı)", waText: "Bayramın mübarek 🌙 harçlığın bağlantıda, kazı ve gör" },
      birthday: { label: "Doğum günü", teaser: "İyi ki doğdun! Sana bir sürprizim var…", secretPh: "Örneğin: Hediyen arabada seni bekliyor 🎁", waText: "İyi ki doğdun 🎂 bağlantıda sana bir sürpriz var" },
      sorry: { label: "Özür / barışma", teaser: "Yüzüne söyleyemediğim bir söz var…", secretPh: "Örneğin: Özür dilerim, seni çok özledim", waText: "Sana bir sözüm var, bağlantıyı aç ve kazı 🤍" },
    },
    pages: {
      secret: { slug: "gizli-mesaj", nav: "Kazı kazan gizli mesaj", title: "Kazı Kazan Gizli Mesaj: Bağlantıyla Sürpriz Gönder (Ücretsiz)", h1: "Kazı kazan gizli mesaj", desc: "Bir sır ya da sürpriz yaz, bağlantıyı gönder; karşı taraf ekranı parmağıyla kazıdıkça mesaj ortaya çıksın: hamilelik müjdesi, evlilik teklifi, özür, doğum günü sürprizi. Ücretsiz.", intro: "Sırrını yaz ve bağlantıyı WhatsApp'tan gönder. Açan kişi altın bir katmanla kaplı kartı parmağıyla kazıyarak sırrı yavaş yavaş görür, sonra kutlama başlar.", type: "secret" },
      eid: { slug: "bayram-harcligi", nav: "Dijital bayram harçlığı", title: "Dijital Bayram Harçlığı: Kazı Kazan Kartla Harçlık Gönder (Ücretsiz)", h1: "Dijital bayram harçlığı", desc: "Bayram harçlığını bağlantıyla gönder: tutar ya da hediye altın katmanın altında saklı, çocuklar parmağıyla kazıyarak bulsun. Ramazan ve Kurban Bayramı için ücretsiz.", intro: "Harçlık tutarını ya da hediyeyi ve kısa bir mesaj yaz, bağlantıyı çocuklara ve aileye gönder. Kazıyarak harçlıklarını bulsunlar.", type: "eid" },
      gender: { slug: "bebek-cinsiyeti-surprizi", nav: "Bebek cinsiyeti sürprizi", title: "Bebek Cinsiyeti Sürprizi: Kazı Kazan Kartla Kız mı Erkek mi (Ücretsiz)", h1: "Bebek cinsiyeti sürprizi", desc: "Aileni şaşırt: bağlantıyı açıp ekranı kazıyınca bebeğin kız mı erkek mi olduğu mavi ya da pembe bir kutlamayla ortaya çıksın. Ücretsiz.", intro: "Kız ya da erkek seç, adını yaz ve bağlantıyı aileye gönder. Kimse kazımadan öğrenemez.", type: "gender" },
    },
    stepsH: "Nasıl çalışır?", steps: ["Konuyu seç, sırrı ya da harçlığı yaz.", "«Bağlantıyı oluştur»a dokun ve WhatsApp'tan gönder.", "Açan kişi katmanı parmağıyla kazır, sır ortaya çıkar ve kutlama başlar."], faqH: "Sık sorulan sorular", faq: [["Sırrı başkası görebilir mi?", "Sır bağlantının içinde saklıdır, bizde kaydedilmez; bağlantıya sahip olan görür. Hassas bilgi yazma."], ["Harçlık gerçek para mı?", "Hayır, vereceğin tutarı ya da hediyeyi gösteren bir tebrik kartıdır."], ["Kazıyamıyorsa?", "Kartın altında «Hepsini aç» düğmesi var."]] },
  en: { l: { from: "From: {n}", to: "To: {n}", scratch: "Scratch here", scratchSub: "Rub the foil to reveal the secret", boy: "It's a boy!", girl: "It's a girl!", genderLine: "Congratulations!", eidyours: "Your Eidi", copied: "Copied", all: "Reveal all", own: "Make your own secret message", reply: "Reply with a secret message", bad: "The link is incomplete or got cut off when copied.", gen: "Create link", ready: "Your link is ready! Send it and let them discover the secret", copy: "Copy link", wa: "WhatsApp", share: "Share", preview: "Try it yourself" },
    f: { type: "Occasion", a: "Recipient's name", f: "Your name", q: "Line shown before scratching", s: "The secret under the foil", m: "Eidi amount or gift", g: "Baby" },
    types: {
      secret: { label: "Secret / surprise", teaser: "I have a secret for you… scratch to find out", secretPh: "Write your secret here…", waText: "I have a secret for you 🤫 open the link and scratch" },
      pregnancy: { label: "Pregnancy announcement", teaser: "I have news that will change our lives…", secretPh: "e.g. You're going to be a dad ❤️", waText: "I have big news for you, open and scratch 🤍" },
      gender: { label: "Gender reveal", teaser: "Boy or girl? Scratch to find out!", secretPh: "", waText: "Boy or girl? 👶 open the link and scratch" },
      love: { label: "Proposal / love", teaser: "There's a question I've wanted to ask for a long time…", secretPh: "e.g. Will you marry me?", waText: "There's something I want to tell you ❤️ open and scratch" },
      eid: { label: "Eidi", teaser: "Eid Mubarak! Your Eidi is hidden here…", secretPh: "A message with your Eidi (optional)", waText: "Eid Mubarak 🌙 your Eidi is in the link, scratch to see it" },
      birthday: { label: "Birthday", teaser: "Happy birthday! I have a surprise for you…", secretPh: "e.g. Your gift is waiting in the car 🎁", waText: "Happy birthday 🎂 there's a surprise for you in the link" },
      sorry: { label: "Apology", teaser: "There's something I couldn't say to your face…", secretPh: "e.g. I'm sorry, I miss you", waText: "I have something to tell you, open and scratch 🤍" },
    },
    pages: {
      secret: { slug: "scratch-message", nav: "Secret scratch message", title: "Secret Scratch-Off Message: Send a Surprise by Link (Free)", h1: "Secret scratch-off message", desc: "Write a secret or surprise and send a link; they scratch the screen with a finger until it's revealed: pregnancy announcement, proposal, apology or birthday surprise. Free, no sign-up.", intro: "Write your secret and send the link on WhatsApp. They see a card covered in gold foil and scratch it away with a finger to reveal your message, then the celebration starts.", type: "secret" },
      eid: { slug: "digital-eidi", nav: "Digital Eidi card", title: "Digital Eidi: Send Eid Money by Scratch Card Link (Free)", h1: "Digital Eidi scratch card", desc: "Send Eidi with a link: the amount or gift is hidden under gold foil for kids to scratch off, with an Eid message and confetti. For Eid al-Fitr and Eid al-Adha, free.", intro: "Write the Eidi amount or gift and a short message, then send the link to the kids and family. They scratch to find their Eidi.", type: "eid" },
      gender: { slug: "gender-reveal-scratch-card", nav: "Gender reveal scratch card", title: "Gender Reveal Scratch Card: Boy or Girl by Link (Free)", h1: "Gender reveal scratch card", desc: "Surprise your family: send a link they scratch to find out if it's a boy or a girl, with a blue or pink celebration. Free.", intro: "Pick boy or girl, add your names and send the link to the family. Nobody knows until they scratch.", type: "gender" },
    },
    stepsH: "How it works", steps: ["Pick the occasion and write the secret or the Eidi.", "Tap «Create link» and send it on WhatsApp.", "They scratch the foil with a finger, the secret appears and the confetti starts."], faqH: "FAQ", faq: [["Can anyone else see the secret?", "The secret lives inside the link itself and is never stored by us; whoever has the link can see it. Don't write sensitive information."], ["Is the Eidi real money?", "No, it's a greeting card that reveals the amount or gift you'll give yourself."], ["Can't scratch?", "There's a «Reveal all» button under the card."]] },
};
const scFor = (lk) => SCR[INV_HOST[lk]];
const FTT = {
  ar: { slug: "shajarat-al-aila", nav: "شجرة العائلة", title: "اعمل شجرة العائلة مجانًا: تصميم شجرة عائلة بالعربي وطباعتها", h1: "شجرة العائلة", desc: "صمّم شجرة عائلتك بالعربي من الجد الكبير حتى الأحفاد، بخط جميل وألوان فخمة، واحفظها صورة للطباعة أو ابعتها برابط لعيلتك ليكملوا عليها. مجانًا وبدون تسجيل.", intro: "اكتب اسم الجد الكبير، وضيف تحته أولاده وأحفاده بضغطة «+». الشجرة بتترسم قدامك، وبتقدر تحفظها صورة أو تبعتها رابط لعيلتك.",
    sample: { title: "شجرة عائلة الأحمد", sub: "", tree: { n: "الجد أحمد", c: [{ n: "محمد", c: [{ n: "يوسف" }, { n: "سارة" }, { n: "عمر" }] }, { n: "خالد", c: [{ n: "ليلى" }, { n: "أحمد" }] }, { n: "فاطمة", c: [{ n: "زين" }] }] } },
    l: { bgWait: "عم نجهّز الخلفية… (ثواني)", bgErr: "ما قدرنا نرسم الخلفية هلق، جرّب بعد شوي.", bgLimit: "خلصت محاولات الرسم لهالساعة، جرّب بعدين.", rootPh: "اسم الجد الكبير", namePh: "الاسم", add: "أضف ابن أو بنت", del: "احذف", count: "{n} من {m} اسم", copied: "تم نسخ الرابط", shareText: "هي شجرة عيلتنا، فوتوا كمّلوها:" },
    fTitle: "اسم العائلة أو العنوان", fSub: "سطر صغير (اختياري)", subPh: "مثلًا: من حلب إلى إسطنبول، منذ 1930", edH: "الأسماء", edHint: "اضغط + جنب أي اسم لتضيف أولاده تحته.", clear: "ابدأ من جديد", shared: "هي شجرة أرسلها لك أحد أفراد العيلة، كمّل عليها وابعتها من جديد.",
    layoutH: "الشكل", layouts: { photo: "صورة فنية", water: "ألوان مائية", gold: "فاخرة", chart: "مخطط" }, bgH: "الخلفية", bgs: { olive: "زيتونة وقنطرة", fig: "زيتون وتين", courtyard: "بيت دمشقي", oak: "سنديانة خريفية", blossom: "زهر الكرز", night: "شجرة النجوم" }, fresh: "ارسم خلفية جديدة بالذكاء الاصطناعي", colorH: "الألوان", sizeH: "المقاس", sizes: { poster: "لوحة للطباعة", story: "طولي" }, save: "حفظ الصورة", link: "رابط للعيلة",
    stepsH: "كيف تعمل شجرة العائلة؟", steps: ["اكتب اسم العائلة واسم الجد الكبير.", "اضغط + جنب كل اسم لتضيف أولاده، وكمّل حتى الأحفاد.", "اختر الشكل والألوان، واحفظ الصورة للطباعة، أو ابعت «رابط للعيلة» ليكمل غيرك."], faqH: "أسئلة شائعة", faq: [["كم اسم بقدر أضيف؟", "حتى 90 اسمًا. للعائلات الكبيرة اعمل شجرة لكل فرع."], ["هل الأسماء بتنحفظ عندكم؟", "لا، الشجرة محفوظة داخل الرابط نفسه فقط، وما بتنرفع لأي خادم."], ["كيف أطبعها؟", "اختر «لوحة للطباعة» واحفظ الصورة، وبتنطبع بمقاس A4 أو أصغر."]] },
  tr: { slug: "soy-agaci", nav: "Soy ağacı", title: "Soy Ağacı Oluştur: Ücretsiz Aile Ağacı Çizme ve Yazdırma", h1: "Soy ağacı oluştur", desc: "Büyük dededen torunlara kadar aile ağacını kolayca çiz, güzel yazı ve renklerle resim olarak kaydet ya da bağlantıyla aileye gönder, onlar tamamlasın. Ücretsiz, üyeliksiz.", intro: "En büyük dedenin adını yaz, altına çocuklarını ve torunlarını «+» ile ekle. Ağaç önünde çizilir; resim olarak kaydet ya da aileye bağlantı gönder.",
    sample: { title: "Yılmaz Ailesi", sub: "", tree: { n: "Dede Ahmet", c: [{ n: "Mehmet", c: [{ n: "Ayşe" }, { n: "Emre" }, { n: "Zeynep" }] }, { n: "Hasan", c: [{ n: "Elif" }, { n: "Can" }] }, { n: "Fatma", c: [{ n: "Yusuf" }] }] } },
    l: { bgWait: "Arka plan hazırlanıyor… (birkaç saniye)", bgErr: "Arka plan şu an çizilemedi, biraz sonra dene.", bgLimit: "Bu saatlik çizim hakkın doldu, sonra dene.", rootPh: "En büyük dedenin adı", namePh: "İsim", add: "Çocuk ekle", del: "Sil", count: "{n}/{m} isim", copied: "Bağlantı kopyalandı", shareText: "Aile ağacımız, siz de tamamlayın:" },
    fTitle: "Aile adı ya da başlık", fSub: "Küçük satır (isteğe bağlı)", subPh: "Örneğin: Trabzon'dan İstanbul'a, 1930'dan beri", edH: "İsimler", edHint: "Bir ismin yanındaki + ile altına çocuklarını ekle.", clear: "Baştan başla", shared: "Bu ağacı aileden biri gönderdi; tamamla ve yeniden gönder.",
    layoutH: "Şekil", layouts: { photo: "Sanatsal", water: "Suluboya", gold: "Lüks", chart: "Şema" }, bgH: "Arka plan", bgs: { olive: "Zeytin ve kemer", fig: "Zeytin ve incir", courtyard: "Şam avlusu", oak: "Sonbahar meşesi", blossom: "Kiraz çiçeği", night: "Yıldızlı ağaç" }, fresh: "Yapay zekâ ile yeni arka plan", colorH: "Renk", sizeH: "Boyut", sizes: { poster: "Baskı için", story: "Dikey" }, save: "Resmi kaydet", link: "Aileye bağlantı",
    stepsH: "Soy ağacı nasıl yapılır?", steps: ["Aile adını ve en büyük dedenin adını yaz.", "Her ismin yanındaki + ile çocuklarını ekle, torunlara kadar devam et.", "Şekli ve rengi seç; baskı için kaydet ya da «Aileye bağlantı» ile gönder."], faqH: "Sık sorulan sorular", faq: [["Kaç isim ekleyebilirim?", "90 isme kadar. Büyük aileler için her kol için ayrı ağaç yap."], ["İsimler kaydediliyor mu?", "Hayır, ağaç yalnızca bağlantının içinde saklanır, sunucuya yüklenmez."], ["Nasıl yazdırırım?", "«Baskı için» boyutunu seçip resmi kaydet; A4 ya da daha küçük basılabilir."]] },
  en: { slug: "family-tree-maker", nav: "Family tree maker", title: "Free Family Tree Maker: Draw, Print and Share Your Family Tree", h1: "Family tree maker", desc: "Draw your family tree from your great-grandparents to the grandkids, with beautiful lettering and colors. Save it to print or send a link so family can add to it. Free, no sign-up.", intro: "Type the eldest ancestor's name and add children and grandchildren with «+». The tree draws itself; save it as an image or send a link to the family.",
    sample: { title: "The Carter Family", sub: "", tree: { n: "Grandpa James", c: [{ n: "Michael", c: [{ n: "Emma" }, { n: "Noah" }, { n: "Lily" }] }, { n: "David", c: [{ n: "Grace" }, { n: "Leo" }] }, { n: "Sarah", c: [{ n: "Adam" }] }] } },
    l: { bgWait: "Preparing the background… (a few seconds)", bgErr: "Couldn't draw the background right now, try again shortly.", bgLimit: "You've used this hour's drawings, try later.", rootPh: "Eldest ancestor's name", namePh: "Name", add: "Add a child", del: "Remove", count: "{n}/{m} names", copied: "Link copied", shareText: "Here's our family tree, add to it:" },
    fTitle: "Family name or title", fSub: "Small line (optional)", subPh: "e.g. Since 1930", edH: "Names", edHint: "Tap + next to a name to add their children.", clear: "Start over", shared: "A family member sent you this tree. Add to it and send it back.",
    layoutH: "Style", layouts: { photo: "Artwork", water: "Watercolor", gold: "Luxe", chart: "Chart" }, bgH: "Background", bgs: { olive: "Olive tree & arch", fig: "Olive & fig", courtyard: "Damascene courtyard", oak: "Autumn oak", blossom: "Cherry blossom", night: "Starry tree" }, fresh: "New AI background", colorH: "Colors", sizeH: "Size", sizes: { poster: "Print poster", story: "Tall" }, save: "Save image", link: "Link for family",
    stepsH: "How to make a family tree", steps: ["Type the family name and the eldest ancestor.", "Tap + next to each name to add their children, down to the grandkids.", "Pick a style and colors, save it for printing or send a «Link for family»."], faqH: "FAQ", faq: [["How many names can I add?", "Up to 90. For big families, make one tree per branch."], ["Are the names stored?", "No, the tree lives only inside the link and is never uploaded."], ["How do I print it?", "Choose «Print poster» and save the image; it prints well up to A4."]] },
};
const ftFor = (lk) => FTT[INV_HOST[lk]];
const GBT = {
  ar: { slug: "bitaqa-jamaiya", nav: "بطاقة جماعية", title: "بطاقة جماعية: الكل يكتب كلمة لعريس أو متخرج أو عيد ميلاد برابط واحد", h1: "بطاقة جماعية", desc: "اعمل بطاقة تهنئة جماعية برابط واحد: ابعته لأصحابك وعيلتك، كل واحد بيكتب كلمته، وبالآخر بتطلع لوحة مليانة رسائل لصاحب العيد أو العريس أو المتخرج. مجانًا.", intro: "اكتب لمين البطاقة، وابعت الرابط لكل الأصحاب والعيلة. كل واحد بيفوت وبيكتب كلمة، وبتتجمع كلها على لوحة وحدة مفاجأة لصاحبها.",
    f: { to: "لمين البطاقة؟", toPh: "مثلًا: سارة", occ: "المناسبة", title: "عنوان البطاقة", from: "اسمك (اختياري)", fromPh: "مثلًا: صحاب الجامعة" },
    occ: { birthday: { label: "عيد ميلاد", title: "عيد ميلاد سعيد يا {n}" }, wedding: { label: "زواج", title: "ألف مبروك يا {n}" }, graduation: { label: "تخرّج", title: "مبروك التخرج يا {n}" }, farewell: { label: "وداع / سفر", title: "رح نشتاقلك يا {n}" }, mother: { label: "عيد الأم", title: "لأحلى أم: {n}" }, newborn: { label: "مولود", title: "مبروك المولود يا {n}" }, getwell: { label: "سلامتك", title: "سلامتك يا {n}" }, thanks: { label: "شكر", title: "شكرًا من القلب يا {n}" } },
    l: { go: "اعمل البطاقة", creating: "عم نجهّز البطاقة…", friends: "رابط الأصحاب (ابعته للكل)", own: "رابطك الخاص (للحذف والإدارة، لا تبعته)", copy: "نسخ", copied: "تم النسخ", wa: "ابعت الرابط على واتساب", open: "افتح البطاقة", invite: "عم نجمّع كلمات لـ{n} 🎉 اكتب كلمتك هون:", forN: "إلى {n}", fromN: "من {n}", count: "{n} رسالة", empty: "لسا ما حدا كتب، كون أول واحد!", anon: "صديق", del: "احذف", delQ: "تحذف هالرسالة؟", write: "اكتب كلمتك", namePh: "اسمك", msgPh: "اكتب كلمتك هون…", add: "أضف كلمتي", sending: "عم تنضاف…", added: "انضافت كلمتك، شكرًا!", share: "شارك الرابط", shareText: "اكتب كلمتك على البطاقة الجماعية:", ownNote: "هاد رابطك الخاص: بتقدر تحذف أي رسالة. احتفظ فيه.", another: "اعمل بطاقة جماعية لحدا تاني", bad: "البطاقة غير موجودة أو انتهت.", rules: "الكلام المسيء والروابط ممنوعة وبيتحذف.",
      err: { limit: "كتير محاولات، جرّب بعد شوي.", bad: "في كلمة أو رابط ممنوع، عدّل النص.", full: "البطاقة امتلأت (80 رسالة).", short: "الرسالة قصيرة كتير.", storage: "الخدمة مو جاهزة حاليًا، جرّب لاحقًا.", server: "صار خطأ، جرّب مرة تانية.", notfound: "البطاقة غير موجودة." } },
    stepsH: "كيف تشتغل البطاقة الجماعية؟", steps: ["اكتب اسم الشخص واختر المناسبة.", "ابعت «رابط الأصحاب» لكل اللي بدك ياهم يكتبوا.", "لما يكتبوا كلهم، ابعت نفس الرابط لصاحب البطاقة كمفاجأة."], faqH: "أسئلة شائعة", faq: [["كم شخص بيقدر يكتب؟", "حتى 80 رسالة على البطاقة الواحدة."], ["إذا حدا كتب شي مو لائق؟", "من «رابطك الخاص» بتقدر تحذف أي رسالة، والروابط والكلمات المسيئة بتنمنع تلقائيًا."], ["لأي متى بتضل البطاقة؟", "حوالي سنة من تاريخ إنشائها."]] },
  tr: { slug: "toplu-tebrik-karti", nav: "Toplu tebrik kartı", title: "Toplu Tebrik Kartı: Herkes Tek Bağlantıda Bir Not Yazsın (Ücretsiz)", h1: "Toplu tebrik kartı", desc: "Tek bağlantıyla toplu tebrik kartı yap: arkadaşlarına ve ailene gönder, herkes bir not yazsın; doğum günü, düğün, mezuniyet ya da veda için mesaj dolu bir pano çıksın. Ücretsiz.", intro: "Kart kimin için, yaz ve bağlantıyı herkese gönder. Herkes bir not yazar, hepsi tek bir panoda toplanır ve kart sahibine sürpriz olur.",
    f: { to: "Kart kimin için?", toPh: "Örneğin: Elif", occ: "Konu", title: "Kart başlığı", from: "Adın (isteğe bağlı)", fromPh: "Örneğin: Üniversite arkadaşları" },
    occ: { birthday: { label: "Doğum günü", title: "İyi ki doğdun {n}" }, wedding: { label: "Düğün", title: "Mutluluklar {n}" }, graduation: { label: "Mezuniyet", title: "Mezuniyetin kutlu olsun {n}" }, farewell: { label: "Veda", title: "Seni özleyeceğiz {n}" }, mother: { label: "Anneler Günü", title: "Dünyanın en iyi annesi: {n}" }, newborn: { label: "Yeni bebek", title: "Hoş geldin bebek, tebrikler {n}" }, getwell: { label: "Geçmiş olsun", title: "Geçmiş olsun {n}" }, thanks: { label: "Teşekkür", title: "Her şey için teşekkürler {n}" } },
    l: { go: "Kartı oluştur", creating: "Kart hazırlanıyor…", friends: "Arkadaş bağlantısı (herkese gönder)", own: "Özel bağlantın (yönetim için, paylaşma)", copy: "Kopyala", copied: "Kopyalandı", wa: "WhatsApp'tan gönder", open: "Kartı aç", invite: "{n} için notlar topluyoruz 🎉 Notunu buraya yaz:", forN: "{n} için", fromN: "{n}", count: "{n} not", empty: "Henüz kimse yazmadı, ilk sen yaz!", anon: "Bir dost", del: "Sil", delQ: "Bu not silinsin mi?", write: "Notunu yaz", namePh: "Adın", msgPh: "Notunu buraya yaz…", add: "Notumu ekle", sending: "Ekleniyor…", added: "Notun eklendi, teşekkürler!", share: "Bağlantıyı paylaş", shareText: "Toplu tebrik kartına notunu yaz:", ownNote: "Bu senin özel bağlantın: istediğin notu silebilirsin. Sakla.", another: "Başkası için toplu kart yap", bad: "Kart bulunamadı ya da süresi doldu.", rules: "Kötü söz ve bağlantılar yasaktır, silinir.",
      err: { limit: "Çok fazla deneme, biraz sonra tekrar dene.", bad: "Yasaklı bir kelime ya da bağlantı var, metni düzelt.", full: "Kart doldu (80 not).", short: "Not çok kısa.", storage: "Hizmet şu an hazır değil, sonra dene.", server: "Bir hata oldu, tekrar dene.", notfound: "Kart bulunamadı." } },
    stepsH: "Nasıl çalışır?", steps: ["Kişinin adını yaz ve konuyu seç.", "«Arkadaş bağlantısı»nı yazmasını istediğin herkese gönder.", "Herkes yazınca aynı bağlantıyı kart sahibine sürpriz olarak gönder."], faqH: "Sık sorulan sorular", faq: [["Kaç kişi yazabilir?", "Bir kartta 80 nota kadar."], ["Biri uygunsuz bir şey yazarsa?", "Özel bağlantından istediğin notu silebilirsin; bağlantılar ve küfürler otomatik engellenir."], ["Kart ne kadar kalır?", "Oluşturulduğu tarihten itibaren yaklaşık bir yıl."]] },
  en: { slug: "group-card", nav: "Group card", title: "Free Group Card: Everyone Signs One Card by Link", h1: "Group card", desc: "Make a free group card with one link: send it to friends and family, everyone writes a message, and you get a wall of notes for a birthday, wedding, graduation or farewell.", intro: "Say who the card is for and send the link to everyone. Each person adds a note, and they all come together on one board as a surprise.",
    f: { to: "Who is it for?", toPh: "e.g. Sarah", occ: "Occasion", title: "Card title", from: "Your name (optional)", fromPh: "e.g. The office team" },
    occ: { birthday: { label: "Birthday", title: "Happy birthday, {n}" }, wedding: { label: "Wedding", title: "Congratulations, {n}" }, graduation: { label: "Graduation", title: "Congrats on graduating, {n}" }, farewell: { label: "Farewell", title: "We'll miss you, {n}" }, mother: { label: "Mother's Day", title: "To the best mom: {n}" }, newborn: { label: "New baby", title: "Welcome, little one! Congrats {n}" }, getwell: { label: "Get well", title: "Get well soon, {n}" }, thanks: { label: "Thank you", title: "Thank you, {n}" } },
    l: { go: "Create card", creating: "Creating your card…", friends: "Link for friends (send to everyone)", own: "Your private link (to manage, don't share)", copy: "Copy", copied: "Copied", wa: "Send on WhatsApp", open: "Open the card", invite: "We're collecting notes for {n} 🎉 Add yours here:", forN: "For {n}", fromN: "From {n}", count: "{n} notes", empty: "No notes yet. Be the first!", anon: "A friend", del: "Remove", delQ: "Remove this note?", write: "Write your note", namePh: "Your name", msgPh: "Write your note here…", add: "Add my note", sending: "Adding…", added: "Your note was added. Thank you!", share: "Share the link", shareText: "Add your note to the group card:", ownNote: "This is your private link: you can remove any note. Keep it safe.", another: "Make a group card for someone else", bad: "This card doesn't exist or has expired.", rules: "Offensive words and links aren't allowed and will be removed.",
      err: { limit: "Too many tries, please wait a bit.", bad: "There's a blocked word or link, please edit.", full: "This card is full (80 notes).", short: "That note is too short.", storage: "The service isn't ready yet, try later.", server: "Something went wrong, try again.", notfound: "Card not found." } },
    stepsH: "How it works", steps: ["Type the person's name and pick the occasion.", "Send the «Link for friends» to everyone you want to sign.", "When everyone has written, send the same link to the person as a surprise."], faqH: "FAQ", faq: [["How many people can sign?", "Up to 80 notes per card."], ["What if someone writes something inappropriate?", "From your private link you can remove any note; links and offensive words are blocked automatically."], ["How long does the card last?", "About a year from when it's created."]] },
};
const gbFor = (lk) => GBT[INV_HOST[lk]];
// ===== الحاسبات =====
const HN_FMT = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", day: "numeric", month: "numeric", year: "numeric" });
const toHij = (ms) => { const p = Object.fromEntries(HN_FMT.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { y: +String(p.year).replace(/\D/g, ""), m: +p.month, d: +p.day }; };
function fromHij(y, m, d) { const DAY = 864e5; let ms = Math.floor((Date.UTC(622, 6, 16) + ((y - 1) * 354.36707 + (m - 1) * 29.5306 + (d - 1)) * DAY) / DAY) * DAY; for (let i = 0; i < 6; i++) { const h = toHij(ms), df = (y - h.y) * 354.367 + (m - h.m) * 29.53 + (d - h.d); if (Math.abs(df) < 0.5) break; ms += Math.round(df) * DAY; } for (let k = -3; k <= 3; k++) { const h = toHij(ms + k * DAY); if (h.y === y && h.m === m && h.d === d) return ms + k * DAY; } return null; }
const HLOC = { ar: "ar-SA", tr: "tr", en: "en" };
const hijLong = (lk, ms) => new Intl.DateTimeFormat(`${HLOC[lk]}-u-ca-islamic-umalqura-nu-latn`, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(ms));
const hijMonth = (lk, m) => new Intl.DateTimeFormat(`${HLOC[lk]}-u-ca-islamic-umalqura`, { timeZone: "UTC", month: "long" }).format(new Date(fromHij(1448, m, 10)));
const grgLong = (lk, ms, wd = true) => new Intl.DateTimeFormat(`${lk}-u-nu-latn`, { timeZone: "UTC", ...(wd ? { weekday: "long" } : {}), day: "numeric", month: "long", year: "numeric" }).format(new Date(ms));
const CALC = {
  ar: { hub: { slug: "hasibat", nav: "حاسبات", title: "حاسبات مجانية: حساب العمر، تحويل التاريخ الهجري، كم باقي على رمضان، كتلة الجسم", h1: "حاسبات يومية", desc: "حاسبات مجانية سهلة: احسب عمرك بالميلادي والهجري، حوّل التاريخ من هجري لميلادي، اعرف كم باقي على رمضان والعيد، واحسب كتلة الجسم والوزن المثالي.", intro: "أدوات صغيرة بتحتاجها كل يوم، بتشتغل فورًا على جهازك وبدون تسجيل." },
    l: { years: "سنة", months: "شهر", days: "يوم", hAge: "عمرك بالهجري", hAgeV: "{n} سنة هجرية", born: "يوم ميلادك", bornH: "ميلادك بالهجري", totDays: "عدد الأيام اللي عشتها", totWeeks: "عدد الأسابيع", totHours: "عدد الساعات تقريبًا", next: "عيد ميلادك الجاي", nextV: "بعد {n} يوم، يوم {w}", today: "اليوم! كل عام وأنت بخير 🎂", share: "شارك النتيجة", shareAge: "عمري {y} سنة و{m} شهر و{d} يوم، يعني عشت {n} يوم! احسب عمرك:", copied: "تم النسخ", badDate: "التاريخ غير صحيح، تأكد من اليوم والشهر.", badDateH: "هذا الشهر الهجري 29 يومًا فقط، اختر يومًا أقل.", future: "التاريخ لسا ما إجا!", convNote: "التحويل حسب تقويم أم القرى، وقد يختلف يومًا حسب رؤية الهلال في بلدك.", bmiCats: ["نقص في الوزن", "وزن طبيعي", "زيادة في الوزن", "سمنة درجة أولى", "سمنة درجة ثانية", "سمنة مفرطة"], ideal: "الوزن الطبيعي لطولك", idealV: "بين {a} و{b} كغ", bmiNote: "حسب تصنيف منظمة الصحة العالمية للبالغين (18 سنة وأكثر). النتيجة تقريبية ولا تناسب الحامل أو الرياضيين أو الأطفال، ولا تغني عن استشارة الطبيب.", cdNow: "اليوم هو اليوم! كل عام وأنتم بخير 🌙", cdU: ["يوم", "ساعة", "دقيقة", "ثانية"], cal: { g: "ميلادي", h: "هجري" }, dir: { g2h: "ميلادي ← هجري", h2g: "هجري ← ميلادي" }, d: "اليوم", m: "الشهر", y: "السنة", go: "احسب", h: "الطول (سم)", w: "الوزن (كغ)", cdDate: "الموعد المتوقع", related: "صفحات قريبة" },
    age: { slug: "hisab-al-umr", nav: "حساب العمر", title: "حساب العمر: كم عمري بالسنين والأشهر والأيام بالميلادي والهجري", h1: "حساب العمر", desc: "احسب عمرك بدقة بالسنين والأشهر والأيام، وعمرك بالهجري، وكم يوم عشت، ومتى عيد ميلادك الجاي. أدخل تاريخ ميلادك بالميلادي أو الهجري.", intro: "اختر تاريخ ميلادك، فنحسب لك عمرك بالضبط بالميلادي والهجري، وعدد الأيام والأسابيع اللي عشتها، وكم باقي لعيد ميلادك.", faq: [["كيف يتم حساب العمر بالهجري؟", "نحوّل تاريخ ميلادك إلى التقويم الهجري (أم القرى) ونحسب الفرق حتى تاريخ اليوم الهجري. السنة الهجرية أقصر بحوالي 11 يومًا، لذلك يكون العمر الهجري أكبر قليلًا."], ["هل يمكن إدخال تاريخ الميلاد بالهجري؟", "نعم، اختر «هجري» قبل إدخال التاريخ."]] },
    conv: { slug: "tahwil-al-tarikh", nav: "تحويل التاريخ", title: "تحويل التاريخ من هجري إلى ميلادي والعكس (تقويم أم القرى)", h1: "تحويل التاريخ هجري ميلادي", desc: "حوّل أي تاريخ من الهجري إلى الميلادي ومن الميلادي إلى الهجري فورًا حسب تقويم أم القرى، مع اسم اليوم.", intro: "اختر اتجاه التحويل والتاريخ، وتظهر النتيجة مباشرة مع اسم اليوم.", faq: [["ما هو تقويم أم القرى؟", "هو التقويم الهجري الرسمي المعتمد في السعودية، ويُحسب فلكيًا. قد تختلف بداية بعض الأشهر يومًا في بلدان تعتمد رؤية الهلال."], ["كم يومًا في الشهر الهجري؟", "29 أو 30 يومًا، والسنة الهجرية 354 أو 355 يومًا."]] },
    bmi: { slug: "hisab-kutlat-al-jism", nav: "حساب كتلة الجسم", title: "حساب كتلة الجسم BMI والوزن المثالي حسب الطول", h1: "حساب كتلة الجسم", desc: "احسب مؤشر كتلة الجسم BMI من طولك ووزنك، واعرف تصنيفك حسب منظمة الصحة العالمية والوزن الطبيعي المناسب لطولك. للبالغين.", intro: "اكتب طولك بالسنتيمتر ووزنك بالكيلوغرام، وتظهر النتيجة فورًا.", faq: [["كيف يُحسب مؤشر كتلة الجسم؟", "الوزن بالكيلوغرام مقسومًا على مربع الطول بالمتر. مثلًا: 70 كغ و1.75 م يعطي 22.9."], ["هل المؤشر دقيق للجميع؟", "هو مقياس عام للبالغين، ولا يميز بين العضلات والدهون، ولا يناسب الحامل أو الأطفال. استشر الطبيب لتقييم صحتك."]] },
    cd: {
      ramadan: { slug: "kam-baqi-ala-ramadan", nav: "كم باقي على رمضان", title: "كم باقي على رمضان {hy}؟ عداد تنازلي لأول يوم رمضان", h1: "كم باقي على رمضان", ev: "شهر رمضان {hy}", t: ["t:ramadan", "t:firstramadan", "t:ramadanduas"] },
      fitr: { slug: "kam-baqi-ala-eid-al-fitr", nav: "كم باقي على عيد الفطر", title: "كم باقي على عيد الفطر {hy}؟ عداد تنازلي للعيد", h1: "كم باقي على عيد الفطر", ev: "عيد الفطر {hy}", t: ["t:eid", "sc:eid"] },
      adha: { slug: "kam-baqi-ala-eid-al-adha", nav: "كم باقي على عيد الأضحى", title: "كم باقي على عيد الأضحى {hy}؟ عداد تنازلي ويوم عرفة", h1: "كم باقي على عيد الأضحى", ev: "عيد الأضحى {hy}", t: ["t:eid", "sc:eid"] },
      newyear: { slug: "kam-baqi-ala-ras-al-sana", nav: "كم باقي على رأس السنة", title: "كم باقي على رأس السنة {gy}؟ عداد تنازلي", h1: "كم باقي على رأس السنة", ev: "رأس السنة الميلادية {gy}", t: ["t:newyear"] },
    },
    cdIntro: "يبدأ {ev} حسب تقويم أم القرى يوم {d}، الموافق {h}. العداد يحسب الوقت المتبقي حتى منتصف ليل ذلك اليوم بتوقيت جهازك.", cdIntroNY: "تبدأ السنة الميلادية الجديدة يوم {d}. العداد يحسب الوقت المتبقي حتى منتصف الليل بتوقيت جهازك.", cdSight: "قد تختلف البداية يومًا حسب إعلان رؤية الهلال في بلدك.",
    yr: { hTitle: "{y} هجري كم ميلادي؟ تقويم السنة الهجرية {y}", hH1: "السنة الهجرية {y}", hIntro: "تبدأ السنة الهجرية {y} يوم {a} وتنتهي يوم {b} حسب تقويم أم القرى، وتوافق السنتين الميلاديتين {g}. هذا جدول بداية كل شهر هجري فيها.", gTitle: "{y} كم هجري؟ التاريخ الهجري لسنة {y} ميلادي", gH1: "سنة {y} بالهجري", gIntro: "تبدأ سنة {y} ميلادي يوم {a} الموافق {ha}، وتنتهي يوم {b} الموافق {hb}. يعني سنة {y} تقابل السنتين الهجريتين {h}.", th: ["الشهر", "يبدأ يوم", "عدد الأيام"], gth: ["الشهر الميلادي", "أول الشهر بالهجري"], events: "أهم المناسبات في {y}", ev: [["1/1", "رأس السنة الهجرية"], ["9/1", "أول يوم رمضان"], ["10/1", "عيد الفطر"], ["12/9", "يوم عرفة"], ["12/10", "عيد الأضحى"]], prev: "السنة السابقة", next: "السنة التالية", all: "سنوات أخرى" } },
  tr: { hub: { slug: "hesaplamalar", nav: "Hesaplamalar", title: "Ücretsiz Hesaplamalar: Yaş Hesaplama, Hicri Takvim, Ramazana Kaç Gün Kaldı, VKİ", h1: "Günlük hesaplamalar", desc: "Kolay ve ücretsiz hesaplamalar: yaşını miladi ve hicri hesapla, hicri-miladi tarih çevir, Ramazan ve bayrama kaç gün kaldığını öğren, vücut kitle indeksini hesapla.", intro: "Her gün işine yarayacak küçük araçlar; cihazında anında çalışır, üyelik gerekmez." },
    l: { years: "yıl", months: "ay", days: "gün", hAge: "Hicri yaşın", hAgeV: "{n} hicri yıl", born: "Doğduğun gün", bornH: "Hicri doğum tarihin", totDays: "Yaşadığın gün sayısı", totWeeks: "Hafta sayısı", totHours: "Yaklaşık saat sayısı", next: "Sonraki doğum günün", nextV: "{n} gün sonra, {w}", today: "Bugün! İyi ki doğdun 🎂", share: "Sonucu paylaş", shareAge: "{y} yıl {m} ay {d} günlüğüm, yani {n} gün yaşadım! Sen de hesapla:", copied: "Kopyalandı", badDate: "Tarih geçersiz, gün ve ayı kontrol et.", badDateH: "Bu hicri ay 29 gün çekiyor, daha küçük bir gün seç.", future: "Bu tarih henüz gelmedi!", convNote: "Çeviri Ümmülkurâ takvimine göredir; hilal gözlemine göre bir gün fark edebilir.", bmiCats: ["Zayıf", "Normal kilolu", "Fazla kilolu", "1. derece obez", "2. derece obez", "3. derece (morbid) obez"], ideal: "Boyuna göre normal kilo", idealV: "{a} ile {b} kg arası", bmiNote: "Dünya Sağlık Örgütü'nün yetişkin (18 yaş ve üzeri) sınıflamasına göredir. Sonuç yaklaşıktır; hamileler, sporcular ve çocuklar için uygun değildir ve doktor görüşünün yerini tutmaz.", cdNow: "Bugün o gün! Hayırlı olsun 🌙", cdU: ["gün", "saat", "dakika", "saniye"], cal: { g: "Miladi", h: "Hicri" }, dir: { g2h: "Miladi → Hicri", h2g: "Hicri → Miladi" }, d: "Gün", m: "Ay", y: "Yıl", go: "Hesapla", h: "Boy (cm)", w: "Kilo (kg)", cdDate: "Beklenen tarih", related: "İlgili sayfalar" },
    age: { slug: "yas-hesaplama", nav: "Yaş hesaplama", title: "Yaş Hesaplama: Kaç Yaşındayım? Yıl, Ay, Gün ve Hicri Yaş", h1: "Yaş hesaplama", desc: "Yaşını yıl, ay ve gün olarak tam hesapla; hicri yaşını, kaç gün yaşadığını ve sonraki doğum gününü öğren. Doğum tarihini miladi ya da hicri gir.", intro: "Doğum tarihini seç; yaşını miladi ve hicri olarak, yaşadığın gün ve hafta sayısını ve doğum gününe kalan süreyi hesaplayalım.", faq: [["Hicri yaş nasıl hesaplanır?", "Doğum tarihin hicri takvime (Ümmülkurâ) çevrilir ve bugünkü hicri tarihe kadar olan fark hesaplanır. Hicri yıl yaklaşık 11 gün kısa olduğu için hicri yaş biraz daha büyüktür."], ["Doğum tarihimi hicri girebilir miyim?", "Evet, tarihi girmeden önce «Hicri»yi seç."]] },
    conv: { slug: "hicri-takvim-cevirme", nav: "Hicri takvim çevirme", title: "Hicri Miladi Tarih Çevirme (Ümmülkurâ Takvimi)", h1: "Hicri ↔ miladi tarih çevirme", desc: "Herhangi bir tarihi hicriden miladiye ve miladiden hicriye anında çevir; Ümmülkurâ takvimine göre, gün adıyla birlikte.", intro: "Çeviri yönünü ve tarihi seç, sonuç gün adıyla birlikte hemen görünür.", faq: [["Ümmülkurâ takvimi nedir?", "Suudi Arabistan'ın resmî hicri takvimidir ve astronomik hesaba dayanır. Hilal gözlemi yapan ülkelerde bazı ayların başı bir gün farklı olabilir."], ["Hicri ay kaç gündür?", "29 ya da 30 gün; hicri yıl 354 ya da 355 gündür."]] },
    bmi: { slug: "vucut-kitle-indeksi-hesaplama", nav: "Vücut kitle indeksi", title: "Vücut Kitle İndeksi Hesaplama (VKİ / BMI) ve İdeal Kilo", h1: "Vücut kitle indeksi hesaplama", desc: "Boy ve kilondan vücut kitle indeksini (VKİ/BMI) hesapla; Dünya Sağlık Örgütü sınıflamasını ve boyuna uygun normal kilo aralığını öğren. Yetişkinler için.", intro: "Boyunu santimetre, kilonu kilogram olarak yaz; sonuç anında görünür.", faq: [["VKİ nasıl hesaplanır?", "Kilogram cinsinden kilo, metre cinsinden boyun karesine bölünür. Örneğin 70 kg ve 1,75 m için sonuç 22,9'dur."], ["VKİ herkes için doğru mu?", "Yetişkinler için genel bir ölçüdür; kas ve yağı ayırt etmez, hamileler ve çocuklar için uygun değildir. Sağlık değerlendirmesi için doktoruna danış."]] },
    cd: {
      ramadan: { slug: "ramazana-kac-gun-kaldi", nav: "Ramazana kaç gün kaldı", title: "Ramazana Kaç Gün Kaldı? {gy} Ramazan Geri Sayım", h1: "Ramazana kaç gün kaldı", ev: "{hy} Ramazan ayı", t: ["t:ramadan", "t:firstramadan", "t:ramadanduas"] },
      fitr: { slug: "ramazan-bayramina-kac-gun-kaldi", nav: "Ramazan Bayramına kaç gün kaldı", title: "Ramazan Bayramına Kaç Gün Kaldı? {gy} Bayram Geri Sayım", h1: "Ramazan Bayramına kaç gün kaldı", ev: "{gy} Ramazan Bayramı", t: ["t:eid", "sc:eid"] },
      adha: { slug: "kurban-bayramina-kac-gun-kaldi", nav: "Kurban Bayramına kaç gün kaldı", title: "Kurban Bayramına Kaç Gün Kaldı? {gy} Geri Sayım", h1: "Kurban Bayramına kaç gün kaldı", ev: "{gy} Kurban Bayramı", t: ["t:eid", "sc:eid"] },
      newyear: { slug: "yilbasina-kac-gun-kaldi", nav: "Yılbaşına kaç gün kaldı", title: "Yılbaşına Kaç Gün Kaldı? {gy} Geri Sayım", h1: "Yılbaşına kaç gün kaldı", ev: "{gy} yılbaşı", t: ["t:newyear"] },
    },
    cdIntro: "{ev}, Ümmülkurâ takvimine göre {d} günü başlıyor ({h}). Sayaç, o günün gece yarısına kadar kalan süreyi cihazının saatine göre gösterir.", cdIntroNY: "Yeni yıl {d} günü başlıyor. Sayaç, gece yarısına kadar kalan süreyi cihazının saatine göre gösterir.", cdSight: "Türkiye'de dinî günler Diyanet takvimine göre ilan edilir; bir gün fark olabilir.",
    yr: { hTitle: "{y} Hicri Hangi Yıl? Hicri {y} Yılı Takvimi", hH1: "Hicri {y} yılı", hIntro: "Hicri {y} yılı Ümmülkurâ takvimine göre {a} günü başlar ve {b} günü biter; miladi {g} yıllarına denk gelir. Aşağıda her hicri ayın başlangıç tarihi var.", gTitle: "{y} Hicri Kaç? {y} Yılının Hicri Karşılığı", gH1: "{y} yılı hicri takvimde", gIntro: "{y} yılı {a} ({ha}) günü başlar ve {b} ({hb}) günü biter; yani hicri {h} yıllarına denk gelir.", th: ["Ay", "Başlangıç", "Gün sayısı"], gth: ["Miladi ay", "Ayın ilk günü (hicri)"], events: "{y} yılındaki önemli günler", ev: [["1/1", "Hicri yılbaşı"], ["9/1", "Ramazan'ın ilk günü"], ["10/1", "Ramazan Bayramı"], ["12/9", "Arefe (Kurban)"], ["12/10", "Kurban Bayramı"]], prev: "Önceki yıl", next: "Sonraki yıl", all: "Diğer yıllar" } },
  en: { hub: { slug: "calculators", nav: "Calculators", title: "Free Calculators: Age, Hijri Date Converter, Days Until Ramadan, BMI", h1: "Everyday calculators", desc: "Simple free calculators: your age in Gregorian and Hijri years, Hijri to Gregorian date converter, countdowns to Ramadan and Eid, and BMI with healthy weight.", intro: "Small tools you'll use every day. They run instantly on your device, no sign-up." },
    l: { years: "years", months: "months", days: "days", hAge: "Your Hijri age", hAgeV: "{n} Hijri years", born: "You were born on", bornH: "Your Hijri birth date", totDays: "Days you've lived", totWeeks: "Weeks", totHours: "Hours (approx.)", next: "Your next birthday", nextV: "in {n} days, on a {w}", today: "Today! Happy birthday 🎂", share: "Share result", shareAge: "I'm {y} years, {m} months and {d} days old, that's {n} days! Calculate yours:", copied: "Copied", badDate: "That date isn't valid, check the day and month.", badDateH: "This Hijri month has only 29 days, pick an earlier day.", future: "That date hasn't happened yet!", convNote: "Converted using the Umm al-Qura calendar; the actual day can differ by one depending on moon sighting.", bmiCats: ["Underweight", "Healthy weight", "Overweight", "Obesity class I", "Obesity class II", "Obesity class III"], ideal: "Healthy weight for your height", idealV: "{a} to {b} kg", bmiNote: "Based on the World Health Organization classification for adults (18+). It's an estimate, not suitable for pregnancy, athletes or children, and not a substitute for medical advice.", cdNow: "It's today! Mubarak 🌙", cdU: ["days", "hours", "minutes", "seconds"], cal: { g: "Gregorian", h: "Hijri" }, dir: { g2h: "Gregorian → Hijri", h2g: "Hijri → Gregorian" }, d: "Day", m: "Month", y: "Year", go: "Calculate", h: "Height (cm)", w: "Weight (kg)", cdDate: "Expected date", related: "Related pages" },
    age: { slug: "age-calculator", nav: "Age calculator", title: "Age Calculator: How Old Am I in Years, Months, Days and Hijri", h1: "Age calculator", desc: "Calculate your exact age in years, months and days, your Hijri age, how many days you've lived and your next birthday. Enter your birth date in Gregorian or Hijri.", intro: "Pick your birth date and we'll calculate your exact age in Gregorian and Hijri years, the days and weeks you've lived, and how long until your birthday.", faq: [["How is Hijri age calculated?", "Your birth date is converted to the Hijri (Umm al-Qura) calendar and compared with today's Hijri date. Hijri years are about 11 days shorter, so your Hijri age is a little higher."], ["Can I enter a Hijri birth date?", "Yes, choose «Hijri» before entering the date."]] },
    conv: { slug: "hijri-date-converter", nav: "Hijri date converter", title: "Hijri to Gregorian Date Converter (Umm al-Qura)", h1: "Hijri ↔ Gregorian date converter", desc: "Convert any date from Hijri to Gregorian and Gregorian to Hijri instantly, using the Umm al-Qura calendar, with the day of the week.", intro: "Choose the direction and the date; the result appears instantly with the weekday.", faq: [["What is the Umm al-Qura calendar?", "It's Saudi Arabia's official astronomical Hijri calendar. Countries that rely on moon sighting may start some months a day apart."], ["How many days are in a Hijri month?", "29 or 30; a Hijri year has 354 or 355 days."]] },
    bmi: { slug: "bmi-calculator", nav: "BMI calculator", title: "BMI Calculator and Healthy Weight for Your Height", h1: "BMI calculator", desc: "Calculate your body mass index (BMI) from height and weight, see the World Health Organization category and the healthy weight range for your height. For adults.", intro: "Enter your height in centimeters and weight in kilograms; the result appears instantly.", faq: [["How is BMI calculated?", "Weight in kilograms divided by height in meters squared. For example, 70 kg and 1.75 m gives 22.9."], ["Is BMI accurate for everyone?", "It's a general measure for adults; it doesn't tell muscle from fat and isn't suitable for pregnancy or children. Talk to a doctor about your health."]] },
    cd: {
      ramadan: { slug: "days-until-ramadan", nav: "Days until Ramadan", title: "How Many Days Until Ramadan {gy}? Ramadan Countdown", h1: "Days until Ramadan", ev: "Ramadan {hy} AH", t: ["t:ramadan", "t:iftar"] },
      fitr: { slug: "days-until-eid-al-fitr", nav: "Days until Eid al-Fitr", title: "How Many Days Until Eid al-Fitr {gy}? Eid Countdown", h1: "Days until Eid al-Fitr", ev: "Eid al-Fitr {gy}", t: ["t:eid", "sc:eid"] },
      adha: { slug: "days-until-eid-al-adha", nav: "Days until Eid al-Adha", title: "How Many Days Until Eid al-Adha {gy}? Countdown", h1: "Days until Eid al-Adha", ev: "Eid al-Adha {gy}", t: ["t:eid", "sc:eid"] },
      newyear: { slug: "days-until-new-year", nav: "Days until New Year", title: "How Many Days Until New Year {gy}? Countdown", h1: "Days until New Year", ev: "New Year {gy}", t: ["t:newyear"] },
    },
    cdIntro: "{ev} is expected to begin on {d} ({h}) according to the Umm al-Qura calendar. The countdown runs to midnight of that day in your device's time zone.", cdIntroNY: "The new year begins on {d}. The countdown runs to midnight in your device's time zone.", cdSight: "The actual start can differ by a day depending on the moon sighting announced where you live.",
    yr: null },
};
const calcFor = (lk) => CALC[INV_HOST[lk]];
// ===== إمساكية رمضان (مواقيت محسوبة فلكيًا وقت البناء) =====
new Function(fs.readFileSync(SRC("assets", "pt.js"), "utf8"))();
const V_PT = VER("pt.js"), V_IMS = VER("imsak.js");
const IMS_CO = { sa: "السعودية", kw: "الكويت", ae: "الإمارات", qa: "قطر", bh: "البحرين", om: "عُمان", ye: "اليمن", eg: "مصر", sd: "السودان", jo: "الأردن", sy: "سوريا", lb: "لبنان", ps: "فلسطين", iq: "العراق", ma: "المغرب", dz: "الجزائر", tn: "تونس", ly: "ليبيا", tr: "تركيا" };
// [slug, الاسم, عرض, طول, المنطقة الزمنية, طريقة الحساب, الدولة]
const IMS_AR = [
  ["riyadh", "الرياض", 24.7136, 46.6753, "Asia/Riyadh", "umm", "sa"], ["jeddah", "جدة", 21.4858, 39.1925, "Asia/Riyadh", "umm", "sa"], ["makkah", "مكة المكرمة", 21.4225, 39.8262, "Asia/Riyadh", "umm", "sa"], ["madinah", "المدينة المنورة", 24.4672, 39.6111, "Asia/Riyadh", "umm", "sa"], ["dammam", "الدمام", 26.4207, 50.0888, "Asia/Riyadh", "umm", "sa"], ["taif", "الطائف", 21.2703, 40.4158, "Asia/Riyadh", "umm", "sa"], ["abha", "أبها", 18.2164, 42.5053, "Asia/Riyadh", "umm", "sa"], ["buraidah", "بريدة", 26.326, 43.975, "Asia/Riyadh", "umm", "sa"], ["tabuk", "تبوك", 28.3835, 36.5662, "Asia/Riyadh", "umm", "sa"],
  ["kuwait", "الكويت", 29.3759, 47.9774, "Asia/Kuwait", "kw", "kw"],
  ["dubai", "دبي", 25.2048, 55.2708, "Asia/Dubai", "gulf", "ae"], ["abu-dhabi", "أبوظبي", 24.4539, 54.3773, "Asia/Dubai", "gulf", "ae"], ["sharjah", "الشارقة", 25.3463, 55.4209, "Asia/Dubai", "gulf", "ae"], ["al-ain", "العين", 24.2075, 55.7447, "Asia/Dubai", "gulf", "ae"],
  ["doha", "الدوحة", 25.2854, 51.531, "Asia/Qatar", "qa", "qa"], ["manama", "المنامة", 26.2285, 50.586, "Asia/Bahrain", "qa", "bh"], ["muscat", "مسقط", 23.588, 58.3829, "Asia/Muscat", "jo", "om"], ["sanaa", "صنعاء", 15.3694, 44.191, "Asia/Aden", "umm", "ye"], ["aden", "عدن", 12.7855, 45.0187, "Asia/Aden", "umm", "ye"],
  ["cairo", "القاهرة", 30.0444, 31.2357, "Africa/Cairo", "egypt", "eg"], ["alexandria", "الإسكندرية", 31.2001, 29.9187, "Africa/Cairo", "egypt", "eg"], ["khartoum", "الخرطوم", 15.5007, 32.5599, "Africa/Khartoum", "egypt", "sd"],
  ["amman", "عمّان", 31.9539, 35.9106, "Asia/Amman", "jo", "jo"], ["damascus", "دمشق", 33.5138, 36.2765, "Asia/Damascus", "mwl", "sy"], ["aleppo", "حلب", 36.2021, 37.1343, "Asia/Damascus", "mwl", "sy"], ["homs", "حمص", 34.7324, 36.7137, "Asia/Damascus", "mwl", "sy"], ["idlib", "إدلب", 35.9306, 36.6339, "Asia/Damascus", "mwl", "sy"], ["beirut", "بيروت", 33.8938, 35.5018, "Asia/Beirut", "mwl", "lb"],
  ["jerusalem", "القدس", 31.7683, 35.2137, "Asia/Hebron", "jo", "ps"], ["gaza", "غزة", 31.5017, 34.4668, "Asia/Gaza", "jo", "ps"], ["baghdad", "بغداد", 33.3152, 44.3661, "Asia/Baghdad", "mwl", "iq"], ["basra", "البصرة", 30.5085, 47.7804, "Asia/Baghdad", "mwl", "iq"], ["erbil", "أربيل", 36.1911, 44.0092, "Asia/Baghdad", "mwl", "iq"],
  ["casablanca", "الدار البيضاء", 33.5731, -7.5898, "Africa/Casablanca", "ma", "ma"], ["rabat", "الرباط", 34.0209, -6.8416, "Africa/Casablanca", "ma", "ma"], ["algiers", "الجزائر العاصمة", 36.7538, 3.0588, "Africa/Algiers", "mwl", "dz"], ["tunis", "تونس العاصمة", 36.8065, 10.1815, "Africa/Tunis", "tn", "tn"], ["tripoli", "طرابلس", 32.8872, 13.1913, "Africa/Tripoli", "mwl", "ly"],
  ["istanbul", "إسطنبول", 41.0082, 28.9784, "Europe/Istanbul", "tr", "tr"], ["gaziantep", "غازي عنتاب", 37.0662, 37.3833, "Europe/Istanbul", "tr", "tr"],
];
const IMS_TR = [
  ["istanbul", "İstanbul", 41.0082, 28.9784], ["ankara", "Ankara", 39.9334, 32.8597], ["izmir", "İzmir", 38.4237, 27.1428], ["bursa", "Bursa", 40.1885, 29.061], ["antalya", "Antalya", 36.8969, 30.7133], ["konya", "Konya", 37.8746, 32.4932], ["adana", "Adana", 37.0, 35.3213], ["gaziantep", "Gaziantep", 37.0662, 37.3833], ["sanliurfa", "Şanlıurfa", 37.1591, 38.7969], ["kayseri", "Kayseri", 38.7312, 35.4787],
  ["diyarbakir", "Diyarbakır", 37.9144, 40.2306], ["mersin", "Mersin", 36.8, 34.6333], ["hatay", "Hatay", 36.2023, 36.1613], ["kocaeli", "Kocaeli", 40.7654, 29.9408], ["samsun", "Samsun", 41.2867, 36.33], ["trabzon", "Trabzon", 41.0027, 39.7168], ["eskisehir", "Eskişehir", 39.7767, 30.5206], ["malatya", "Malatya", 38.3552, 38.3095], ["erzurum", "Erzurum", 39.9043, 41.2679], ["van", "Van", 38.5012, 43.373],
  ["sakarya", "Sakarya", 40.7569, 30.3783], ["denizli", "Denizli", 37.7765, 29.0864], ["manisa", "Manisa", 38.6191, 27.4289], ["kahramanmaras", "Kahramanmaraş", 37.5753, 36.9228], ["mardin", "Mardin", 37.3212, 40.7245], ["tekirdag", "Tekirdağ", 40.978, 27.511], ["balikesir", "Balıkesir", 39.6484, 27.8826], ["elazig", "Elazığ", 38.681, 39.2264], ["sivas", "Sivas", 39.7477, 37.0179], ["batman", "Batman", 37.8812, 41.1351],
].map(([s, n, la, lo]) => [s, n, la, lo, "Europe/Istanbul", "tr", "tr"]);
const IMS_EN = [
  ["london", "London", 51.5074, -0.1278, "Europe/London", "mwl", "uk"], ["birmingham", "Birmingham", 52.4862, -1.8904, "Europe/London", "mwl", "uk"], ["manchester", "Manchester", 53.4808, -2.2426, "Europe/London", "mwl", "uk"], ["bradford", "Bradford", 53.796, -1.7594, "Europe/London", "mwl", "uk"], ["leicester", "Leicester", 52.6369, -1.1398, "Europe/London", "mwl", "uk"], ["glasgow", "Glasgow", 55.8642, -4.2518, "Europe/London", "mwl", "uk"], ["dublin", "Dublin", 53.3498, -6.2603, "Europe/Dublin", "mwl", "ie"],
  ["new-york", "New York", 40.7128, -74.006, "America/New_York", "isna", "us"], ["chicago", "Chicago", 41.8781, -87.6298, "America/Chicago", "isna", "us"], ["houston", "Houston", 29.7604, -95.3698, "America/Chicago", "isna", "us"], ["dallas", "Dallas", 32.7767, -96.797, "America/Chicago", "isna", "us"], ["los-angeles", "Los Angeles", 34.0522, -118.2437, "America/Los_Angeles", "isna", "us"], ["dearborn", "Dearborn", 42.3223, -83.1763, "America/Detroit", "isna", "us"], ["washington-dc", "Washington DC", 38.9072, -77.0369, "America/New_York", "isna", "us"], ["toronto", "Toronto", 43.6532, -79.3832, "America/Toronto", "isna", "ca"], ["montreal", "Montreal", 45.5019, -73.5674, "America/Toronto", "isna", "ca"],
  ["sydney", "Sydney", -33.8688, 151.2093, "Australia/Sydney", "mwl", "au"], ["melbourne", "Melbourne", -37.8136, 144.9631, "Australia/Melbourne", "mwl", "au"],
  ["berlin", "Berlin", 52.52, 13.405, "Europe/Berlin", "mwl", "eu"], ["paris", "Paris", 48.8566, 2.3522, "Europe/Paris", "mwl", "eu"], ["amsterdam", "Amsterdam", 52.3676, 4.9041, "Europe/Amsterdam", "mwl", "eu"], ["brussels", "Brussels", 50.8503, 4.3517, "Europe/Brussels", "mwl", "eu"], ["stockholm", "Stockholm", 59.3293, 18.0686, "Europe/Stockholm", "mwl", "eu"],
  ["dubai", "Dubai", 25.2048, 55.2708, "Asia/Dubai", "gulf", "me"], ["abu-dhabi", "Abu Dhabi", 24.4539, 54.3773, "Asia/Dubai", "gulf", "me"], ["doha", "Doha", 25.2854, 51.531, "Asia/Qatar", "qa", "me"], ["riyadh", "Riyadh", 24.7136, 46.6753, "Asia/Riyadh", "umm", "me"], ["kuwait", "Kuwait City", 29.3759, 47.9774, "Asia/Kuwait", "kw", "me"],
  ["karachi", "Karachi", 24.8607, 67.0011, "Asia/Karachi", "kar", "as"], ["lahore", "Lahore", 31.5204, 74.3587, "Asia/Karachi", "kar", "as"], ["islamabad", "Islamabad", 33.6844, 73.0479, "Asia/Karachi", "kar", "as"], ["dhaka", "Dhaka", 23.8103, 90.4125, "Asia/Dhaka", "kar", "as"], ["kuala-lumpur", "Kuala Lumpur", 3.139, 101.6869, "Asia/Kuala_Lumpur", "jakim", "as"], ["singapore", "Singapore", 1.3521, 103.8198, "Asia/Singapore", "jakim", "as"], ["jakarta", "Jakarta", -6.2088, 106.8456, "Asia/Jakarta", "jakim", "as"],
];
const IMS = {
  ar: { cities: IMS_AR, imsOff: (m) => (m === "tr" ? 0 : 10), slug: (s) => `imsakiyat-ramadan-${s}`, loc: "ar-u-nu-latn",
    hub: { slug: "imsakiyat-ramadan", nav: "إمساكية رمضان", title: "إمساكية رمضان {gy} – {hy}: مواعيد الإمساك والإفطار في كل المدن", h1: "إمساكية رمضان {gy}", desc: "إمساكية رمضان {hy} لأكثر من 40 مدينة عربية: مواعيد الإمساك والسحور والإفطار وأوقات الصلاة لكل أيام الشهر، مع عدّاد مباشر لأذان المغرب حسب موقعك.", intro: "اختر مدينتك لترى جدول رمضان كاملًا من أول يوم لآخر يوم، أو اضغط «حسب موقعي» فنحسب لك مواقيت اليوم لمكانك بالضبط." },
    city: { nav: "{c}", title: "إمساكية رمضان {gy} {c}: موعد الإفطار والسحور {hy}", h1: "إمساكية رمضان {gy} في {c}", desc: "مواعيد الإمساك والإفطار وأوقات الصلاة في {c} لكل أيام رمضان {hy}، مع عدّاد مباشر لأذان المغرب. أول يوم: الإمساك {im} والإفطار {mg}.",
      intro: "يبدأ رمضان {hy} يوم {d}. في أول يوم يكون الإمساك في {c} الساعة {im} وأذان المغرب الساعة {mg}، أي أن الصيام نحو {fh}. وفي آخر يوم يؤذَّن المغرب الساعة {mg2} وتصبح مدة الصيام نحو {fh2}." },
    th: ["اليوم", "التاريخ", "الإمساك", "الفجر", "الظهر", "العصر", "المغرب", "العشاء"], imsCol: true,
    l: { toRam: "باقي على أول يوم رمضان", toIms: "باقي على الإمساك", toIft: "باقي على الإفطار", toSuhur: "باقي على إمساك الغد", done: "انتهى رمضان، تقبّل الله منا ومنكم 🌙", u: ["يوم", "ساعة", "دقيقة", "ثانية"], today: "اليوم", imsak: "الإمساك", fajr: "الفجر", maghrib: "الإفطار (المغرب)", geo: "حسب موقعي", geoWait: "جارٍ تحديد موقعك…", geoErr: "ما قدرنا نحدد موقعك. اسمح للمتصفح بالوصول للموقع أو اختر مدينتك من القائمة.", geoNote: "حسبنا المواقيت لموقعك الحالي بتوقيت جهازك." },
    print: "اطبع الإمساكية", share: "أرسل الإمساكية", others: "مدن أخرى في {co}", all: "كل المدن", duaDay: "دعاء اليوم", related: "صفحات رمضان",
    note: "المواقيت محسوبة فلكيًا لمركز المدينة بزاوية فجر {f}° وعشاء {i}، وقد تختلف دقيقة أو دقيقتين عن التقويم الرسمي أو أذان مسجدك، فاحتط لصيامك. {imn}قد تختلف بداية رمضان يومًا حسب إعلان رؤية الهلال في بلدك.",
    imn: "الإمساك قبل الفجر بعشر دقائق للاحتياط، والصيام يبدأ فعليًا عند أذان الفجر. ", ishaMin: "{n} دقيقة بعد المغرب", dur: (h, m) => `${h} ${h >= 3 && h <= 10 ? "ساعات" : "ساعة"}${m ? ` و${m === 1 ? "دقيقة واحدة" : m === 2 ? "دقيقتان" : `${m} ${m <= 10 ? "دقائق" : "دقيقة"}`}` : ""}`,
    faq: [["متى موعد الإفطار في {c} أول يوم رمضان {gy}؟", "أذان المغرب في {c} يوم {d} الساعة {mg} بالتوقيت المحلي."], ["متى الإمساك والسحور في {c} أول يوم رمضان؟", "الإمساك الساعة {im} وأذان الفجر الساعة {fj}، فاحرص أن تنهي سحورك قبل ذلك."], ["كم ساعة الصيام في {c} في رمضان {gy}؟", "نحو {fh} في أول يوم، وتزيد تدريجيًا حتى نحو {fh2} في آخر يوم (من أذان الفجر إلى أذان المغرب)."]] },
  tr: { cities: IMS_TR, imsOff: () => 0, slug: (s) => `${s}-imsakiye`, loc: "tr",
    hub: { slug: "ramazan-imsakiyesi", nav: "İmsakiye {gy}", title: "{gy} Ramazan İmsakiyesi: İl İl İftar ve Sahur Saatleri", h1: "{gy} Ramazan imsakiyesi", desc: "{gy} Ramazan imsakiyesi: 30 ilin iftar, sahur (imsak) ve namaz vakitleri, ayın her günü için tablo halinde. Akşam ezanına canlı geri sayım ve konumuna göre vakitler.", intro: "Şehrini seç, Ramazan'ın ilk gününden son gününe tüm tabloyu gör. Ya da «Konumuma göre»ye bas, bugünün vakitlerini tam bulunduğun yer için hesaplayalım." },
    city: { nav: "{c}", title: "{c} İmsakiye {gy}: İftar ve Sahur Saatleri", h1: "{c} İmsakiye {gy}", desc: "{c} {gy} Ramazan imsakiyesi: her gün için imsak (sahur), iftar ve namaz vakitleri. İlk gün imsak {im}, iftar {mg}. Akşam ezanına canlı geri sayım.",
      intro: "{hy} Ramazan'ı {d} günü başlıyor. İlk gün {c} için imsak {im}, iftar (akşam ezanı) {mg}; oruç yaklaşık {fh} sürüyor. Son gün iftar {mg2}, oruç süresi yaklaşık {fh2}." },
    th: ["Gün", "Tarih", "İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"], imsCol: false,
    l: { toRam: "Ramazan'ın ilk gününe kalan", toIms: "İmsaka kalan süre", toIft: "İftara kalan süre", toSuhur: "Yarınki imsaka kalan", done: "Ramazan sona erdi. Allah kabul etsin 🌙", u: ["gün", "saat", "dakika", "saniye"], today: "Bugün", imsak: "İmsak", fajr: "Sabah", maghrib: "İftar (akşam)", geo: "Konumuma göre", geoWait: "Konumun bulunuyor…", geoErr: "Konumun alınamadı. Tarayıcıya konum izni ver ya da listeden şehrini seç.", geoNote: "Vakitler şu anki konumuna ve cihazının saatine göre hesaplandı." },
    print: "İmsakiyeyi yazdır", share: "İmsakiyeyi gönder", others: "Diğer iller", all: "Tüm iller", duaDay: "", related: "Ramazan sayfaları",
    note: "Vakitler şehir merkezi için astronomik olarak hesaplanmış olup Diyanet'in temkin süreleri uygulanmıştır; resmî takvimle bir iki dakika fark olabilir. İlçeler için Diyanet takvimini esas alın.", imn: "", ishaMin: "", dur: (h, m) => `${h} saat${m ? ` ${m} dakika` : ""}`,
    faq: [["{c} ilk iftar saat kaçta?", "{d} günü {c} için akşam ezanı (iftar) saat {mg}."], ["{c} ilk sahur saat kaçta bitiyor?", "İlk gün imsak vakti {im}; sahurun bu saatten önce bitirilmesi gerekir."], ["{c} oruç kaç saat sürüyor?", "İlk gün yaklaşık {fh}, Ramazan'ın son günü yaklaşık {fh2}."]] },
  en: { cities: IMS_EN, imsOff: () => 0, slug: (s) => `ramadan-timetable-${s}`, loc: "en-GB", co: { uk: "United Kingdom", ie: "Ireland", us: "United States", ca: "Canada", au: "Australia", eu: "Europe", me: "Middle East", as: "Asia" },
    hub: { slug: "ramadan-timetable", nav: "Ramadan timetable {gy}", title: "Ramadan Timetable {gy}: Suhoor and Iftar Times for 35 Cities", h1: "Ramadan timetable {gy}", desc: "Ramadan {gy} timetable for London, New York, Toronto, Sydney, Dubai and more: suhoor (Fajr) and iftar (Maghrib) times and all prayer times for every day of the month, with a live iftar countdown.", intro: "Pick your city to see the full Ramadan calendar from the first fast to the last, or tap «Use my location» and we'll work out today's times for exactly where you are." },
    city: { nav: "{c}", title: "Ramadan Timetable {gy} {c}: Suhoor and Iftar Times", h1: "Ramadan timetable {gy} for {c}", desc: "Ramadan {gy} timetable for {c}: suhoor (Fajr) and iftar (Maghrib) times plus all prayer times for every day. First fast: suhoor ends {im}, iftar at {mg}. Live iftar countdown.",
      intro: "Ramadan {hy} AH is expected to begin on {d}. On the first day in {c}, suhoor ends at {im} and iftar is at {mg}, a fast of about {fh}. By the last day iftar is at {mg2} and the fast is about {fh2}." },
    th: ["Day", "Date", "Suhoor", "Sunrise", "Dhuhr", "Asr", "Iftar", "Isha"], imsCol: false,
    l: { toRam: "Time until the first fast", toIms: "Time until suhoor ends", toIft: "Time until iftar", toSuhur: "Time until tomorrow's suhoor ends", done: "Ramadan is over. May Allah accept it from us 🌙", u: ["days", "hours", "minutes", "seconds"], today: "Today", imsak: "Suhoor ends", fajr: "Fajr", maghrib: "Iftar", geo: "Use my location", geoWait: "Finding your location…", geoErr: "We couldn't get your location. Allow location access in your browser, or pick your city from the list.", geoNote: "Times are calculated for your current location and your device's clock." },
    print: "Print timetable", share: "Share timetable", others: "More cities in {co}", all: "All cities", duaDay: "", related: "Ramadan pages",
    note: "Suhoor ends at Fajr and iftar is at Maghrib. Times are calculated astronomically for the city centre with a Fajr angle of {f}° and Isha {i}, Asr by the standard (Shafi'i) method. Your local mosque may use a different method, so its times can differ by several minutes; follow your mosque or local Islamic centre. The start of Ramadan can differ by a day depending on the moon sighting your community follows.",
    imn: "", ishaMin: "{n} minutes after Maghrib", dur: (h, m) => `${h} hours${m ? ` ${m} minute${m === 1 ? "" : "s"}` : ""}`,
    faq: [["What time is iftar in {c} on the first day of Ramadan {gy}?", "Maghrib, and so iftar, in {c} on {d} is at {mg} local time."], ["When does suhoor end in {c}?", "On the first day suhoor ends at {im}, the time of the Fajr prayer."], ["How long is the fast in {c} in Ramadan {gy}?", "About {fh} on the first day, rising to about {fh2} by the last day (from Fajr to Maghrib)."]] },
};
// ===== مواقيت الصلاة واتجاه القبلة =====
const V_SAL = VER("salah.js");
const KAABA = [21.4225, 39.8262];
function qibla(lat, lng) {
  const r = Math.PI / 180, p1 = lat * r, p2 = KAABA[0] * r, dl = (KAABA[1] - lng) * r;
  const b = (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / r + 360) % 360;
  const a = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2, km = 2 * 6371 * Math.asin(Math.sqrt(a));
  return { deg: Math.round(b * 10) / 10, km: Math.round(km) };
}
const SAL = {
  ar: { slug: (s) => `mawaqit-al-salah-${s}`, qslug: (s) => `ittijah-al-qibla-${s}`,
    hub: { slug: "mawaqit-al-salah", nav: "مواقيت الصلاة", title: "مواقيت الصلاة اليوم في كل المدن: أوقات الأذان مع عدّاد للصلاة القادمة", h1: "مواقيت الصلاة اليوم", desc: "مواقيت الصلاة اليوم لأكثر من 40 مدينة عربية: أذان الفجر والظهر والعصر والمغرب والعشاء، مع عدّاد للصلاة القادمة وجدول الشهر كاملًا، أو حسب موقعك.", intro: "اختر مدينتك لترى أوقات الأذان اليوم وجدول الشهر، أو اضغط «حسب موقعي» فنحسب لك مواقيت مكانك بالضبط." },
    qhub: { slug: "ittijah-al-qibla", nav: "اتجاه القبلة", title: "اتجاه القبلة الآن من موقعك: بوصلة القبلة أونلاين", h1: "اتجاه القبلة", desc: "اعرف اتجاه القبلة من مكانك بالضبط ببوصلة تعمل على جوالك: يحدد موقعك ويحسب زاوية القبلة والمسافة إلى الكعبة، ويهتز الجوال حين تتجه إلى القبلة.", intro: "اضغط الزر واسمح بتحديد الموقع، ثم امسك جوالك مستويًا وأدره حتى يستقر السهم على الكعبة." },
    city: { title: "مواقيت الصلاة في {c} اليوم: أذان الفجر والظهر والعصر والمغرب والعشاء", h1: "مواقيت الصلاة في {c}", intro: "أوقات الأذان في {c} اليوم {d}: الفجر {f}، الظهر {z}، العصر {a}، المغرب {m}، العشاء {i}. وتحت ذلك جدول شهر {mo} كاملًا." },
    qcity: { title: "اتجاه القبلة في {c}: زاوية القبلة {deg}° والمسافة إلى مكة", h1: "اتجاه القبلة في {c}", intro: "القبلة في {c} باتجاه {dir}، بزاوية {deg}° من الشمال مع اتجاه عقارب الساعة، والمسافة بين {c} والكعبة المشرفة نحو {km} كم." },
    names: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"], th: ["اليوم", "الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"],
    dirs: ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي", "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"],
    l: { next: "الصلاة القادمة: {p}", in: "بعد", today: "مواقيت اليوم", u: ["ساعة", "دقيقة", "ثانية"], geo: "حسب موقعي", geoWait: "جارٍ تحديد موقعك…", geoErr: "ما قدرنا نحدد موقعك. اسمح للمتصفح بالوصول للموقع أو اختر مدينتك من القائمة.", geoNote: "حسبنا المواقيت لموقعك الحالي بتوقيت جهازك.", start: "ابدأ البوصلة", noSensor: "جوالك أو متصفحك لا يدعم البوصلة. استعمل الزاوية المكتوبة مع تطبيق البوصلة في جوالك.", flat: "امسك الجوال مستويًا وأدره ببطء", ok: "أنت الآن باتجاه القبلة ✓", deg: "زاوية القبلة", dist: "المسافة إلى الكعبة", km: "كم", from: "من الشمال", calib: "إذا تذبذب السهم، حرّك الجوال على شكل الرقم 8 لمعايرة البوصلة.", needLoc: "اضغط الزر وحدد موقعك" },
    note: "المواقيت محسوبة فلكيًا لمركز المدينة بزاوية فجر {f}° وعشاء {i}، وقد تختلف دقيقة أو دقيقتين عن التقويم الرسمي أو أذان مسجدك.", ishaMin: "{n} دقيقة بعد المغرب",
    qibla: "اتجاه القبلة في {c}", qdeg: "{deg}° من الشمال", prayerIn: "مواقيت الصلاة في {c}", all: "كل المدن", others: "مدن أخرى في {co}",
    how: ["افتح تطبيق البوصلة في جوالك وانتظر حتى يستقر.", "أدر جسمك حتى تشير البوصلة إلى {deg}° (اتجاه {dir}).", "هذا هو اتجاه القبلة في {c}. أو اضغط «ابدأ البوصلة» هنا ليدلك السهم مباشرة."],
    howH: "كيف أعرف القبلة بالبوصلة؟",
    faq: [["متى أذان الفجر في {c} اليوم؟", "أذان الفجر في {c} اليوم {d} الساعة {f} بالتوقيت المحلي."], ["متى أذان المغرب في {c} اليوم؟", "أذان المغرب في {c} اليوم الساعة {m}، والعشاء الساعة {i}."], ["ما اتجاه القبلة في {c}؟", "القبلة في {c} باتجاه {dir} بزاوية {deg}° من الشمال."]] },
  tr: { slug: (s) => `${s}-namaz-vakitleri`, qslug: (s) => `${s}-kible-yonu`,
    hub: { slug: "namaz-vakitleri", nav: "Namaz vakitleri", title: "Namaz Vakitleri: Bugün İl İl Ezan Saatleri ve Sonraki Vakte Kalan Süre", h1: "Bugünkü namaz vakitleri", desc: "30 ilin bugünkü namaz vakitleri: imsak, güneş, öğle, ikindi, akşam ve yatsı ezan saatleri, sonraki vakte geri sayım ve aylık tablo. Ya da konumuna göre.", intro: "Şehrini seç, bugünün ezan saatlerini ve aylık vakitleri gör. Ya da «Konumuma göre»ye bas, bulunduğun yerin vakitlerini hesaplayalım." },
    qhub: { slug: "kible-bulma", nav: "Kıble bulma", title: "Kıble Bulma: Online Kıble Pusulası ile Kıble Yönü Nerede?", h1: "Kıble bulma", desc: "Bulunduğun yerden kıble yönünü telefonunla bul: konumuna göre kıble açısını ve Kâbe'ye uzaklığı hesaplar, pusula ile ok kıbleyi gösterir, doğru yöne dönünce telefon titrer.", intro: "Düğmeye bas, konum izni ver; sonra telefonu düz tut ve ok Kâbe'yi gösterene kadar yavaşça dön." },
    city: { title: "{c} Namaz Vakitleri: Bugün Ezan Saatleri", h1: "{c} namaz vakitleri", intro: "{c} için bugünkü ({d}) ezan saatleri: imsak {f}, öğle {z}, ikindi {a}, akşam {m}, yatsı {i}. Aşağıda {mo} ayının tüm vakitleri var." },
    qcity: { title: "{c} Kıble Yönü: Kıble Açısı {deg}° ve Kâbe'ye Uzaklık", h1: "{c} kıble yönü", intro: "{c} için kıble {dir} yönünde; kuzeyden saat yönünde {deg}° açıda. {c} ile Kâbe arası yaklaşık {km} km." },
    names: ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"], th: ["Gün", "İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
    dirs: ["kuzey", "kuzeydoğu", "doğu", "güneydoğu", "güney", "güneybatı", "batı", "kuzeybatı"],
    l: { next: "Sonraki vakit: {p}", in: "", today: "Bugünkü vakitler", u: ["saat", "dakika", "saniye"], geo: "Konumuma göre", geoWait: "Konumun bulunuyor…", geoErr: "Konumun alınamadı. Tarayıcıya konum izni ver ya da listeden şehrini seç.", geoNote: "Vakitler şu anki konumuna ve cihazının saatine göre hesaplandı.", start: "Pusulayı başlat", noSensor: "Telefonun ya da tarayıcın pusulayı desteklemiyor. Yazan açıyı telefonundaki pusula uygulamasıyla kullan.", flat: "Telefonu düz tut ve yavaşça dön", ok: "Kıbleye dönüksün ✓", deg: "Kıble açısı", dist: "Kâbe'ye uzaklık", km: "km", from: "kuzeyden", calib: "Ok titriyorsa telefonu havada 8 çizerek pusulayı kalibre et.", needLoc: "Düğmeye bas ve konumunu paylaş" },
    note: "Vakitler şehir merkezi için hesaplanmış olup Diyanet'in temkin süreleri uygulanmıştır; resmî takvimle bir iki dakika fark olabilir.", ishaMin: "",
    qibla: "{c} kıble yönü", qdeg: "kuzeyden {deg}°", prayerIn: "{c} namaz vakitleri", all: "Tüm iller", others: "Diğer iller",
    how: ["Telefonundaki pusula uygulamasını aç ve sabitlenmesini bekle.", "Pusula {deg}° ({dir}) gösterene kadar dön.", "Bu, {c} için kıble yönüdür. Ya da burada «Pusulayı başlat»a bas, ok doğrudan göstersin."],
    howH: "Pusula ile kıble nasıl bulunur?",
    faq: [["{c} sabah ezanı (imsak) bugün saat kaçta?", "{c} için bugün ({d}) imsak vakti {f}."], ["{c} akşam ezanı bugün saat kaçta?", "{c} için bugün akşam ezanı {m}, yatsı {i}."], ["{c} kıble yönü neresi?", "{c} için kıble {dir} yönünde, kuzeyden {deg}°."]] },
  en: { slug: (s) => `prayer-times-${s}`, qslug: (s) => `qibla-direction-${s}`,
    hub: { slug: "prayer-times", nav: "Prayer times", title: "Prayer Times Today: Salah Times for Fajr, Dhuhr, Asr, Maghrib and Isha", h1: "Prayer times today", desc: "Today's prayer times for 35 cities in the UK, US, Canada, Europe, Australia, the Gulf and Asia: Fajr, Dhuhr, Asr, Maghrib and Isha, with a countdown to the next prayer and a monthly timetable.", intro: "Pick your city to see today's salah times and this month's timetable, or tap «Use my location» to get the times for exactly where you are." },
    qhub: { slug: "qibla-finder", nav: "Qibla finder", title: "Qibla Finder: Online Qibla Compass to Find the Qibla Direction", h1: "Qibla finder", desc: "Find the qibla direction from where you are with your phone: it works out your qibla angle and distance to the Kaaba, the arrow points to Makkah and your phone vibrates when you face it.", intro: "Tap the button and allow location, then hold your phone flat and turn slowly until the arrow points to the Kaaba." },
    city: { title: "Prayer Times in {c} Today: Fajr, Dhuhr, Asr, Maghrib, Isha", h1: "Prayer times in {c}", intro: "Salah times in {c} today, {d}: Fajr {f}, Dhuhr {z}, Asr {a}, Maghrib {m}, Isha {i}. Below is the full timetable for {mo}." },
    qcity: { title: "Qibla Direction in {c}: {deg}° from North and Distance to Makkah", h1: "Qibla direction in {c}", intro: "The qibla in {c} is to the {dir}, at {deg}° clockwise from true north. {c} is about {km} km from the Kaaba." },
    names: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], th: ["Day", "Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    dirs: ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"],
    l: { next: "Next prayer: {p}", in: "in", today: "Today's times", u: ["hours", "minutes", "seconds"], geo: "Use my location", geoWait: "Finding your location…", geoErr: "We couldn't get your location. Allow location access in your browser, or pick your city from the list.", geoNote: "Times are calculated for your current location and your device's clock.", start: "Start compass", noSensor: "Your phone or browser doesn't support the compass. Use the angle shown with your phone's compass app.", flat: "Hold your phone flat and turn slowly", ok: "You're facing the qibla ✓", deg: "Qibla angle", dist: "Distance to the Kaaba", km: "km", from: "from north", calib: "If the arrow wobbles, move your phone in a figure 8 to calibrate the compass.", needLoc: "Tap the button and share your location" },
    note: "Times are calculated astronomically for the city centre with a Fajr angle of {f}° and Isha {i}, Asr by the standard (Shafi'i) method. Your local mosque may use a different method, so its times can differ by several minutes.", ishaMin: "{n} minutes after Maghrib",
    qibla: "Qibla direction in {c}", qdeg: "{deg}° from north", prayerIn: "Prayer times in {c}", all: "All cities", others: "More cities in {co}",
    how: ["Open the compass app on your phone and let it settle.", "Turn until the compass reads {deg}° ({dir}).", "That's the qibla direction in {c}. Or tap «Start compass» here and the arrow will point the way."],
    howH: "How do I find the qibla with a compass?",
    faq: [["What time is Fajr in {c} today?", "Fajr in {c} today, {d}, is at {f} local time."], ["What time is Maghrib in {c} today?", "Maghrib in {c} today is at {m}, and Isha at {i}."], ["Which direction is the qibla in {c}?", "The qibla in {c} is to the {dir}, at {deg}° from north."]] },
};
// ===== تفسير الأحلام + اسمك بالإنجليزي =====
const V_DR = VER("dream.js");
const DREAMS = JSON.parse(fs.readFileSync(SRC("content", "dreams.json"), "utf8"));
const LATIN = JSON.parse(fs.readFileSync(SRC("content", "latin-names.json"), "utf8"));
const DRT = {
  ar: { slug: "tafsir-al-ahlam", nav: "تفسير الأحلام", title: "تفسير الأحلام: اكتب حلمك واحصل على تفسيره فورًا بالذكاء الاصطناعي", h1: "تفسير الأحلام", desc: "اكتب حلمك بالتفصيل واحصل على تفسيره فورًا: معنى كل رمز في الحلم كما ذكره المفسرون، مع مراعاة حالك (أعزب، متزوجة، حامل)، ونصيحة لطيفة. مجاني.", intro: "احكِ حلمك كما تتذكره، واختر حالك، ونعطيك تفسيرًا لرموزه مستندًا إلى ما ذكره المفسرون، بلغة بسيطة.",
    ph: "مثال: رأيت أني أمشي على شاطئ البحر، وفجأة سقطت سني في يدي ولم أشعر بألم…", go: "فسّر حلمي", wait: "نقرأ حلمك ونفسّره…", status: { m: "رجل متزوج", ms: "شاب أعزب", fs: "فتاة عزباء", fm: "امرأة متزوجة", fp: "امرأة حامل" }, statusL: "حال الرائي",
    out: { sum: "التفسير", sym: "رموز الحلم", adv: "نصيحة" }, copy: "انسخ التفسير", copied: "تم النسخ", share: "شارك", left: "باقي لك اليوم {n} تفسيرات", limit: "وصلت للحد اليومي، جرّب بكرا.", err: "صار خطأ، جرّب مرة ثانية.", short: "اكتب حلمك بتفصيل أكثر.",
    disc: "التفسير اجتهاد آلي بالذكاء الاصطناعي مستند إلى ما ذكره المفسرون، وليس علمًا بالغيب ولا يُبنى عليه قرار. قال النبي ﷺ: «الرؤيا الصالحة من الله، والحلم من الشيطان»، فإن رأيت ما تكره فاستعذ بالله من شره ولا تحدّث به أحدًا.",
    symH: "تفسير رموز مشهورة", symIntro: "تفسير حلم {n} في المنام كما ذكره المفسرون، بحسب حال الرائي. التفسير يختلف بتفاصيل الحلم، فاكتب حلمك كاملًا في الأداة أعلى الصفحة ليُفسَّر لك.", tryIt: "عندك حلم فيه {n}؟ اكتبه هنا",
    faq: [["هل تفسير الأحلام هنا دقيق؟", "هو تفسير تقريبي يعتمد على ما ذكره المفسرون من معاني الرموز، ويختلف بحسب تفاصيل الحلم وحال الرائي. لا أحد يعلم الغيب، فخذه للاستئناس لا لاتخاذ القرارات."], ["ماذا أفعل إذا رأيت حلمًا مزعجًا؟", "السنة أن تستعيذ بالله من شره ومن شر الشيطان، وتتفل عن يسارك ثلاثًا، وتتحول عن جنبك، ولا تحدّث به أحدًا، فإنه لا يضرك."], ["هل يحفظ الموقع حلمي؟", "لا نحفظ الأحلام. يُرسل النص لخدمة الذكاء الاصطناعي لإعداد التفسير فقط، فلا تكتب أسماء كاملة أو معلومات خاصة."]] },
  tr: { slug: "ruya-tabiri", nav: "Rüya tabiri", title: "Rüya Tabiri: Rüyanı Yaz, Yapay Zekâ Anında Yorumlasın", h1: "Rüya tabiri", desc: "Rüyanı ayrıntılı yaz, anında yorumunu al: rüyandaki her sembolün tabircilere göre anlamı, medeni durumuna göre yorum ve küçük bir öneri. Ücretsiz.", intro: "Rüyanı hatırladığın gibi anlat, durumunu seç; sembollerinin anlamını İslami rüya tabirlerine dayanarak sade bir dille yorumlayalım.",
    ph: "Örnek: Rüyamda deniz kenarında yürüyordum, birden dişim elime düştü ama acımadı…", go: "Rüyamı yorumla", wait: "Rüyan okunuyor ve yorumlanıyor…", status: { m: "Evli erkek", ms: "Bekâr erkek", fs: "Bekâr kız", fm: "Evli kadın", fp: "Hamile" }, statusL: "Rüyayı gören",
    out: { sum: "Yorum", sym: "Rüyadaki semboller", adv: "Öneri" }, copy: "Yorumu kopyala", copied: "Kopyalandı", share: "Paylaş", left: "Bugün {n} yorum hakkın kaldı", limit: "Günlük sınıra ulaştın, yarın tekrar dene.", err: "Bir hata oldu, tekrar dene.", short: "Rüyanı biraz daha ayrıntılı yaz.",
    disc: "Yorum, tabircilerin söylediklerine dayanan yapay zekâ tahminidir; gaybı bilmek değildir ve karar vermek için kullanılmamalıdır. Hoşuna gitmeyen bir rüya gördüysen Allah'a sığın ve kimseye anlatma.",
    symH: "Sık görülen rüyalar", symIntro: "{n} tabircilere göre ne anlama gelir? Yorum rüyanın ayrıntılarına göre değişir; rüyanı yukarıdaki araca tam olarak yaz, sana özel yorumlayalım.", tryIt: "Rüyanda bu mu vardı? Buraya yaz",
    faq: [["Buradaki rüya tabiri doğru mu?", "Sembollerin tabircilere göre anlamlarına dayanan yaklaşık bir yorumdur; rüyanın ayrıntısına ve görenin durumuna göre değişir. Kimse gaybı bilemez, bu yüzden sadece bir fikir olarak al."], ["Kötü bir rüya görürsem ne yapmalıyım?", "Allah'a sığınıp sol tarafına üç kez hafifçe tükürmek, yattığın tarafı değiştirmek ve rüyayı kimseye anlatmamak sünnettir."], ["Rüyam kaydediliyor mu?", "Rüyaları saklamıyoruz. Metin yalnızca yorum hazırlamak için yapay zekâ hizmetine gönderilir; tam isim ya da özel bilgi yazma."]] },
  en: { slug: "dream-interpretation", nav: "Dream interpretation", title: "Islamic Dream Interpretation: Type Your Dream, Get Its Meaning", h1: "Dream interpretation", desc: "Type your dream and get its meaning instantly: what each symbol means according to classical Islamic dream interpreters, adapted to your situation, plus a gentle tip. Free.", intro: "Describe your dream as you remember it and choose your situation; we'll explain its symbols based on classical Islamic dream interpretation, in plain words.",
    ph: "Example: I was walking on a beach and suddenly my tooth fell into my hand, but it didn't hurt…", go: "Interpret my dream", wait: "Reading and interpreting your dream…", status: { m: "Married man", ms: "Single man", fs: "Single woman", fm: "Married woman", fp: "Pregnant woman" }, statusL: "Who saw the dream",
    out: { sum: "Interpretation", sym: "Symbols in your dream", adv: "Tip" }, copy: "Copy", copied: "Copied", share: "Share", left: "{n} interpretations left today", limit: "You've reached today's limit, try again tomorrow.", err: "Something went wrong, try again.", short: "Describe your dream in a bit more detail.",
    disc: "This is an AI interpretation based on what classical interpreters said; it is not knowledge of the unseen and shouldn't guide decisions. If you saw something you dislike, seek refuge in Allah and don't tell anyone about it.",
    symH: "", symIntro: "", tryIt: "",
    faq: [["Is this dream interpretation accurate?", "It's an approximate reading based on the meanings classical interpreters gave to symbols, and it changes with the details of the dream and the dreamer's situation. No one knows the unseen, so take it as a reflection, not a prediction."], ["What should I do after a bad dream?", "The Sunnah is to seek refuge in Allah from its harm, lightly spit to your left three times, turn onto your other side, and not tell anyone about it."], ["Do you store my dream?", "We don't store dreams. The text is sent to an AI service only to prepare the interpretation, so avoid full names or private details."]] },
};
const LAT = { slug: "ismak-bil-injilizi", nav: "اسمك بالإنجليزي", title: "اكتب اسمك بالانجليزي: كتابة الأسماء العربية بالإنجليزي مع الزخرفة", h1: "اسمك بالإنجليزي", desc: "اكتب اسمك بالعربي واعرف كيف يُكتب بالإنجليزي: الكتابة الأشهر، والطرق الأخرى، وكتابة الجواز، مع زخرفة الاسم بالإنجليزي بخطوط جميلة للنسخ.", intro: "اكتب أي اسم عربي، فنعطيك الكتابة الأشهر بالإنجليزي والطرق الأخرى المستعملة، ونزخرفه لك بخطوط جاهزة للنسخ.",
  name: { title: "اسم {n} بالانجليزي: كيف يُكتب {n} بالإنجليزي مع الزخرفة", h1: "اسم {n} بالإنجليزي", intro: "يُكتب اسم {n} بالإنجليزي غالبًا هكذا: {m}. ومن الطرق الأخرى المستعملة: {alts}. وتحت ذلك اسم {n} مزخرف بالإنجليزي بخطوط جاهزة للنسخ." },
  l: { ph: "اكتب الاسم بالعربي", go: "اكتبه بالإنجليزي", main: "الكتابة الأشهر", alts: "طرق أخرى", fancy: "مزخرف بالإنجليزي", copy: "نسخ", copied: "تم النسخ", wait: "لحظة…", err: "صار خطأ، جرّب مرة ثانية.", note: "في الأوراق الرسمية والجواز اعتمد نفس الكتابة الموجودة في هويتك أو جواز سفرك القديم، حتى لا تختلف الوثائق.", ai: "هذا الاسم ليس في قائمتنا، فكتبناه بالذكاء الاصطناعي.", male: "أسماء أولاد", female: "أسماء بنات" },
  faq: [["ما الكتابة الصحيحة لاسمي بالإنجليزي؟", "لا توجد كتابة واحدة إلزامية، فالأسماء العربية تُنقل للإنجليزية بأكثر من طريقة. اختر الكتابة الأشهر، والتزم بها في كل أوراقك."], ["كيف أكتب اسمي في الجواز؟", "اعتمد الكتابة الموجودة في وثائقك السابقة، وإذا كانت أول مرة فاختر الكتابة الأشهر والأسهل نطقًا."]] };
// زخرفة الحروف اللاتينية (خطوط يونيكود)
const FANCY = (() => {
  const mk = (A, a, ex = {}) => (s) => [...s].map((ch) => { if (ex[ch]) return ex[ch]; const c = ch.charCodeAt(0); if (c >= 65 && c <= 90) return String.fromCodePoint(A + c - 65); if (c >= 97 && c <= 122) return String.fromCodePoint(a + c - 97); return ch; }).join("");
  return [mk(0x1d4d0, 0x1d4ea), mk(0x1d56c, 0x1d586), mk(0x1d5d4, 0x1d5ee), mk(0x1d538, 0x1d552, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }), mk(0x1d670, 0x1d68a), mk(0x24b6, 0x24d0), (s) => [...s.toUpperCase()].map((ch) => /[A-Z]/.test(ch) ? String.fromCodePoint(0x1f130 + ch.charCodeAt(0) - 65) : ch).join(""), (s) => `꧁${s}꧂`, (s) => `★彡 ${s} 彡★`, (s) => `𓆩${mk(0x1d4d0, 0x1d4ea)(s)}𓆪`];
})();
// ===== معاني الأسماء =====
const NMJ = JSON.parse(fs.readFileSync(SRC("content", "name-meanings.json"), "utf8"));
const NMT = {
  ar: { hub: "maani-al-asmaa", page: (n) => `maana-ism-${n.s}`, nav: "معاني الأسماء", title: "معاني الأسماء: معنى اسمك وأصله ودلعه وزخرفته ({c} اسم)", h1: "معاني الأسماء", desc: "ابحث عن معنى أي اسم: أصله، وهل ورد في القرآن، ودلعه، وكتابته بالإنجليزي، وزخرفته جاهزة للنسخ. أكثر من {c} اسم للأولاد والبنات.", intro: "اكتب الاسم أو اختره من القوائم، وتعرّف على معناه وأصله ودلعه وكتابته بالإنجليزي وزخرفته.",
    ph: "اكتب الاسم…", none: "ما لقينا هالاسم، جرّب كتابة ثانية أو اختر من القوائم.", male: "أسماء أولاد ومعانيها", female: "أسماء بنات ومعانيها", quran: "أسماء وردت في القرآن الكريم",
    t: { title: "معنى اسم {n}: أصله ودلعه وزخرفته و{n} بالإنجليزي", h1: "معنى اسم {n}", lead: "{n} اسم علم {gw}، {ow}، ومعناه: {m}.", desc: "معنى اسم {n}: {m}. تعرّف على أصل الاسم ودلع اسم {n} وكتابته بالإنجليزي وزخرفته جاهزة للنسخ.",
      card: "بطاقة الاسم", meaning: "المعنى", origin: "الأصل", gender: "النوع", gm: "اسم ولد", gf: "اسم بنت", quran: "في القرآن", q1: "ورد اسمًا في القرآن الكريم", q2: "ورد لفظه في القرآن الكريم", en: "بالإنجليزي", dl: "دلع اسم {n}", dlTip: "اضغط على أي دلع لنسخه", zk: "زخرفة اسم {n}", zkEn: "اسم {n} مزخرف بالإنجليزي", copy: "نسخ", copied: "تم النسخ", moreZk: "زخارف أكثر لاسم {n}", enMore: "كل طرق كتابة {n} بالإنجليزي", sim: "أسماء قريبة من {n}", all: "كل معاني الأسماء",
      oW: { "عربي": "عربي الأصل", "فارسي": "فارسي الأصل", "عبري": "عبري الأصل", "سرياني": "سرياني الأصل", "يوناني": "يوناني الأصل", "روسي": "روسي الأصل" },
      faq: (n, x, en) => [[`ما معنى اسم ${n}؟`, `معنى اسم ${n}: ${x.m}.`], [`ما أصل اسم ${n}؟`, `اسم ${n} ${NMT.ar.t.oW[x.o] || x.o}، وهو اسم ${x.g === "m" ? "مذكر يُسمّى به الأولاد" : "مؤنث تُسمّى به البنات"}.`], ...(x.q ? [[`هل اسم ${n} مذكور في القرآن؟`, x.q === 1 ? `نعم، ورد اسم ${n} في القرآن الكريم.` : `ورد لفظ «${n}» في القرآن الكريم.`]] : []), [`ما هو دلع اسم ${n}؟`, `من أشهر أسماء الدلع لاسم ${n}: ${x.dl.join("، ")}.`], ...(en ? [[`كيف يُكتب اسم ${n} بالإنجليزي؟`, `يُكتب اسم ${n} بالإنجليزي غالبًا ${en[0]}${en[1].length ? `، ومن الطرق الأخرى: ${en[1].join("، ")}` : ""}.`]] : [])] } },
  tr: { hub: "isim-anlamlari", page: (n) => `${n.s}-isminin-anlami`, nav: "İsim anlamları", title: "İsim Anlamları: Kız ve Erkek İsimleri ve Anlamları ({c} İsim)", h1: "İsim anlamları", desc: "{c} kız ve erkek isminin anlamı, kökeni ve Kur'an'da geçip geçmediği. İsmini ara, anlamını öğren, şekilli yazısını kopyala.", intro: "İsmi yaz ya da listeden seç; anlamını, kökenini ve şekilli yazılışını gör.",
    ph: "İsim yaz…", none: "Bu isim listede yok, başka bir yazılış dene.", male: "Erkek isimleri ve anlamları", female: "Kız isimleri ve anlamları", quran: "Kur'an'da geçen isimler",
    t: { title: "{n} İsminin Anlamı Nedir? {n} Ne Demek, Kökeni Nedir?", h1: "{n} isminin anlamı", lead: "{n}, {ow} bir {gw} ismidir. Anlamı: {m}", desc: "{n} isminin anlamı: {m} {n} isminin kökeni, Kur'an'da geçip geçmediği ve şekilli yazılışı.",
      card: "İsim kartı", meaning: "Anlamı", origin: "Kökeni", gender: "Cinsiyet", gm: "Erkek ismi", gf: "Kız ismi", quran: "Kur'an'da", q1: "Kur'an'da isim olarak geçer", q2: "Kelime olarak Kur'an'da geçer", zkEn: "{n} şekilli yazı", copy: "Kopyala", copied: "Kopyalandı", moreZk: "{n} için daha fazla şekilli yazı", sim: "{n} ismine benzer isimler", all: "Tüm isim anlamları",
      oW: { "Arapça": "Arapça kökenli", "Türkçe": "Türkçe kökenli", "Farsça": "Farsça kökenli", "İbranice": "İbranice kökenli", "Rumca": "Rumca kökenli", "Fransızca": "Fransızca kökenli", "Latince": "Latince kökenli" },
      faq: (n, x) => [[`${n} isminin anlamı nedir?`, `${n} isminin anlamı: ${x.m}`], [`${n} isminin kökeni nedir?`, `${n}, ${NMT.tr.t.oW[x.o] || x.o} bir ${x.g === "m" ? "erkek" : "kız"} ismidir.`], ...(x.q ? [[`${n} ismi Kur'an'da geçiyor mu?`, x.q === 1 ? `Evet, ${n} ismi Kur'an'da geçer.` : `${n} kelimesi Kur'an'da geçer.`]] : [])] } },
};
NMT.en = { hub: "islamic-baby-names", page: (n) => `${n.s}-name-meaning`, nav: "Islamic baby names", title: "Islamic Baby Names With Meanings ({c} Muslim Names for Boys and Girls)", h1: "Islamic baby names and meanings", desc: "Meanings of {c} Muslim baby names for boys and girls: origin, Arabic spelling, other spellings and whether the name is in the Quran. Search any name.", intro: "Type a name or pick one from the lists to see its meaning, origin, Arabic spelling and other spellings.",
  ph: "Type a name…", none: "We don't have this name yet. Try another spelling or browse the lists.", male: "Muslim boy names and meanings", female: "Muslim girl names and meanings", quran: "Names from the Quran",
  t: { title: "{n} Name Meaning in Islam: Origin, Arabic Spelling and Other Spellings", h1: "{n} name meaning", lead: "{n} is a Muslim {gw} name {ow}. Meaning: {m}", desc: "{n} name meaning in Islam: {m} Origin, Arabic spelling and other spellings of {n}.",
    card: "Name card", meaning: "Meaning", origin: "Origin", gender: "Gender", gm: "Boy name", gf: "Girl name", quran: "In the Quran", q1: "Mentioned as a name in the Quran", q2: "The word appears in the Quran", ar: "In Arabic", alt: "Other spellings", zkEn: "{n} in fancy fonts", copy: "Copy", copied: "Copied", moreZk: "More fancy text for {n}", cal: "Write {n} in Arabic calligraphy", sim: "Names similar to {n}", all: "All Islamic baby names",
    oW: { "Arabic": "of Arabic origin", "Persian": "of Persian origin", "Hebrew": "of Hebrew origin", "Syriac": "of Syriac origin", "Aramaic": "of Aramaic origin", "Greek": "of Greek origin", "Russian": "of Russian origin", "Turkish": "of Turkish origin", "Urdu": "of Urdu origin", "Sanskrit": "of Sanskrit origin" },
    faq: (n, x) => [[`What does the name ${n} mean?`, `${n} means: ${x.m}`], [`What is the origin of the name ${n}?`, `${n} is a ${x.g === "m" ? "boy" : "girl"} name ${NMT.en.t.oW[x.o] || `of ${x.o} origin`}, used by Muslims around the world.`], ...(x.q ? [[`Is ${n} mentioned in the Quran?`, x.q === 1 ? `Yes, ${n} is mentioned as a name in the Quran.` : `The word «${x.ar}» appears in the Quran.`]] : []), [`How do you write ${n} in Arabic?`, `${n} is written in Arabic as ${x.ar}.`], ...(x.alt && x.alt.length ? [[`What are other spellings of ${n}?`, `Other common spellings: ${x.alt.join(", ")}.`]] : [])] } };
const AR_NOJOIN = "اأإآدذرزوؤةىء ";
const zkAr = (n) => { const k = (m) => [...n].map((c, i, a) => (i < a.length - 1 && !AR_NOJOIN.includes(c) && a[i + 1] !== " ") ? c + m : c).join(""); return [k("ـ"), k("ـ͜ـ"), k("ـ꯭"), k("ـۜ"), `꧁ ${n} ꧂`, `𓆩${n}𓆪`, `『${k("ـ")}』`, `★彡 ${n} 彡★`, `• ${k("ـ")} •`, `﴿ ${n} ﴾`]; };
const V_NM = VER("names.js");
// ===== أدوات التسلية: نسبة الحب، العمر العقلي، كلمة اليوم =====
const FUNJ = fs.existsSync(SRC("content", "funtools.json")) ? JSON.parse(fs.readFileSync(SRC("content", "funtools.json"), "utf8")) : null;
const WORDS = fs.existsSync(SRC("content", "words.json")) ? JSON.parse(fs.readFileSync(SRC("content", "words.json"), "utf8")) : null;
const V_LV = VER("love.js"), V_MD = VER("mind.js"), V_WD = VER("word.js");
const LVT = {
  ar: { slug: "nisbat-al-hub", nav: "نسبة الحب بين اسمين", sub: "اختبار توافق بالأسماء", title: "نسبة الحب بين اسمين: اختبار التوافق بالأسماء مع بطاقة للحالة", h1: "نسبة الحب بين اسمين", desc: "اكتب اسمك واسم الشخص التاني واعرف نسبة الحب والتوافق بينكم، مع وصف مضحك وبطاقة حلوة تحمّلها صورة للحالة أو تشاركها. للتسلية.", intro: "اكتب اسمك واسم حدا بتحبه (صاحب، أخ، زوج أو زوجة) وشوف نسبة التوافق بينكم. نفس الاسمين بيطلعوا دايمًا نفس النتيجة!", file: "nisbat-al-hub",
    l: { a: "اسمك", b: "اسم الشخص التاني", go: "احسب النسبة 💘", img: "حمّل صورة", share: "شارك", need: "اكتب الاسمين (حرفين على الأقل)", friend: "هي نتيجتهن 👀 جرّب اسمك واسم حدا بتحبه!", wa: "نسبة الحب بين {a} و{b} طلعت {p}% 😍 جرّب اسمك 👇", fun: "للتسلية فقط، والقلوب بيد الله ❤️" },
    faqH: "أسئلة عن نسبة الحب", faq: [["هل نسبة الحب حقيقية؟", "لا، هي للتسلية والضحك بين الأصحاب والأهل. النسبة بتنحسب من حروف الاسمين وما إلها علاقة بالمشاعر الحقيقية."], ["ليش نفس الاسمين بيطلعوا نفس النتيجة؟", "لأن الحساب ثابت لكل زوج أسماء، وما بيفرق ترتيبهم. هيك بتقدر تقارن نتيجتك مع أصحابك."], ["كيف أشارك النتيجة؟", "اكبس «شارك» لتبعت البطاقة والرابط على واتساب، أو «حمّل صورة» لتحطها حالة أو ستوري."]] },
  tr: { slug: "isim-ask-testi", nav: "İsim aşk testi", sub: "İki isim arasındaki uyum", title: "İsim Aşk Testi: İki İsim Arasındaki Aşk Uyumu Hesaplama", h1: "İsim aşk testi", desc: "Kendi adını ve diğer kişinin adını yaz, aranızdaki aşk ve uyum yüzdesini öğren. Eğlenceli yorum ve durum için indirilebilir kart. Sadece eğlence içindir.", intro: "Adını ve sevdiğin birinin adını yaz (arkadaş, kardeş, eş ya da sevgili) ve uyum yüzdeni gör. Aynı isimler hep aynı sonucu verir!", file: "ask-testi",
    l: { a: "Senin adın", b: "Diğer kişinin adı", go: "Uyumu hesapla 💘", img: "Resim indir", share: "Paylaş", need: "İki ismi de yaz (en az iki harf)", friend: "Onların sonucu bu 👀 Sen de kendi adını dene!", wa: "{a} ve {b} arasındaki aşk uyumu %{p} çıktı 😍 Sen de dene 👇", fun: "Sadece eğlence içindir ❤️" },
    faqH: "Aşk testi hakkında", faq: [["Aşk testi gerçek mi?", "Hayır, tamamen eğlence içindir. Sonuç iki ismin harflerinden hesaplanır."], ["Aynı isimler neden hep aynı sonucu veriyor?", "Hesaplama her isim çifti için sabittir ve sıralama fark etmez; böylece arkadaşlarınla karşılaştırabilirsin."], ["Sonucu nasıl paylaşırım?", "«Paylaş» ile kartı ve bağlantıyı WhatsApp'tan gönder ya da «Resim indir» ile durumuna ekle."]] },
  en: { slug: "love-calculator", nav: "Love calculator", sub: "Compatibility by name", title: "Love Calculator: Test Your Love Compatibility by Name", h1: "Love calculator by name", desc: "Type your name and their name to see your love and compatibility percentage, with a fun description and a card you can download for your status. Just for fun.", intro: "Enter your name and the name of someone you love (a friend, sibling, partner or spouse) to see your match percentage. The same two names always give the same result!", file: "love-calculator",
    l: { a: "Your name", b: "Their name", go: "Calculate 💘", img: "Download image", share: "Share", need: "Type both names (at least two letters)", friend: "This is their result 👀 Try your own names!", wa: "{a} and {b} got {p}% on the love calculator 😍 Try yours 👇", fun: "Just for fun ❤️" },
    faqH: "About the love calculator", faq: [["Is the love calculator real?", "No, it's just for fun. The percentage is worked out from the letters of the two names."], ["Why do the same names always give the same result?", "The calculation is fixed for each pair of names and the order doesn't matter, so you can compare with friends."], ["How do I share my result?", "Tap «Share» to send the card and link on WhatsApp, or «Download image» to post it as a status or story."]] },
};
const MDT = {
  ar: { slug: "kam-umrak-al-aqli", nav: "كم عمرك العقلي؟", sub: "اختبار في 12 سؤال", title: "كم عمرك العقلي؟ اختبار العمر العقلي في 12 سؤال مع النتيجة", h1: "كم عمرك العقلي؟", desc: "اختبار العمر العقلي في 12 سؤال خفيف عن عاداتك وطريقة تفكيرك، واعرف عمرك العقلي الحقيقي مع بطاقة نتيجة تشاركها. للتسلية.", intro: "جاوب على 12 سؤال بصراحة، ونقلك قديش عمرك العقلي 😄 بعدها شارك النتيجة وتحدّى أصحابك.", file: "umri-al-aqli",
    l: { name: "اسمك (اختياري)", start: "ابدأ الاختبار", back: "رجوع", your: "عمرك العقلي:", years: "سنة", cardTop: "عمري العقلي", img: "حمّل صورة", share: "شارك", again: "أعد الاختبار", wa: "طلع عمري العقلي {age} سنة 😂 شوف عمرك إنت 👇", friend: "عمره العقلي طلع {age} 😂 دورك!", friendN: "عمر {n} العقلي طلع {age} 😂 دورك، ابدأ الاختبار!", fun: "اختبار للتسلية، مش اختبار علمي" },
    faqH: "أسئلة عن اختبار العمر العقلي", faq: [["شو يعني العمر العقلي؟", "هو عمر طريقة تفكيرك وعاداتك بشكل مرح: في ناس عمرهم 20 وتفكيرهم تفكير جدّ حكيم، وفي ناس عمرهم 50 وقلبهم قلب طفل."], ["هل الاختبار علمي؟", "لا، هو للتسلية فقط وما بيقيس ذكاء ولا شخصية بشكل علمي."], ["كيف أتحدى أصحابي؟", "بعد النتيجة اكبس «شارك»، وبيوصلهم رابط فيه نتيجتك وزر ليبدؤوا الاختبار."]] },
  tr: { slug: "akil-yasi-testi", nav: "Akıl yaşı testi", sub: "12 soruda zihinsel yaşın", title: "Akıl Yaşı Testi: Zihinsel Yaşın Kaç? 12 Soruluk Eğlenceli Test", h1: "Akıl yaşı testi", desc: "12 eğlenceli soruyla akıl yaşını, yani zihinsel yaşını öğren. Sonucunu kart olarak paylaş, arkadaşlarına meydan oku. Eğlence amaçlıdır.", intro: "12 soruyu dürüstçe cevapla, akıl yaşını söyleyelim 😄 Sonra sonucunu paylaş ve arkadaşlarına meydan oku.", file: "akil-yasi",
    l: { name: "Adın (isteğe bağlı)", start: "Teste başla", back: "Geri", your: "Akıl yaşın:", years: "yaş", cardTop: "Akıl yaşım", img: "Resim indir", share: "Paylaş", again: "Testi tekrarla", wa: "Akıl yaşım {age} çıktı 😂 Seninki kaç? 👇", friend: "Akıl yaşı {age} çıktı 😂 Sıra sende!", friendN: "{n} için akıl yaşı {age} çıktı 😂 Sıra sende!", fun: "Eğlence amaçlıdır, bilimsel bir test değildir" },
    faqH: "Akıl yaşı testi hakkında", faq: [["Akıl yaşı ne demek?", "Düşünme şeklinin ve alışkanlıklarının eğlenceli bir yaşı: kimi 20 yaşında bilge bir dede gibi düşünür, kimi 50 yaşında çocuk kalplidir."], ["Test bilimsel mi?", "Hayır, sadece eğlence içindir; zekâ ya da kişilik ölçmez."], ["Arkadaşlarıma nasıl meydan okurum?", "Sonuçtan sonra «Paylaş»a bas; sonucunu ve testi başlatma bağlantısını gönder."]] },
  en: { slug: "mental-age-test", nav: "Mental age test", sub: "12 quick questions", title: "Mental Age Test: What's Your Mental Age? 12 Fun Questions", h1: "What's your mental age?", desc: "Take this 12-question mental age test about your habits and the way you think, and share your result card with friends. Just for fun.", intro: "Answer 12 questions honestly and we'll tell you your mental age 😄 Then share your result and challenge your friends.", file: "mental-age",
    l: { name: "Your name (optional)", start: "Start the test", back: "Back", your: "Your mental age:", years: "years old", cardTop: "My mental age", img: "Download image", share: "Share", again: "Retake the test", wa: "My mental age is {age} 😂 What's yours? 👇", friend: "Their mental age is {age} 😂 Your turn!", friendN: "{n}'s mental age is {age} 😂 Your turn!", fun: "Just for fun, not a scientific test" },
    faqH: "About the mental age test", faq: [["What is a mental age?", "A playful age for the way you think and live: some 20-year-olds think like wise grandparents, and some 50-year-olds have the heart of a kid."], ["Is the test scientific?", "No, it's just for fun and doesn't measure intelligence or personality."], ["How do I challenge my friends?", "After your result, tap «Share» to send your score and a link to start the test."]] },
};
const WDT = {
  ar: { slug: "kalimat-al-yawm", nav: "كلمة اليوم", sub: "لعبة تخمين يومية", title: "كلمة اليوم: لعبة تخمين الكلمة بالعربي (وردل عربي) كل يوم", h1: "كلمة اليوم", desc: "لعبة كلمة اليوم بالعربي متل وردل: خمّن الكلمة المخفية من 5 حروف بـ 6 محاولات. كلمة جديدة كل يوم، وشارك نتيجتك بالمربعات الملونة.", intro: "خمّن الكلمة المخفية من 5 حروف بـ 6 محاولات. كلمة جديدة كل يوم للجميع!", kb: ["ضصثقفغعهخحج", "شسيبلاتنمكط", "ذءرةوزظد"],
    l: { name: "كلمة اليوم", enter: "إدخال", short: "الكلمة لازم تكون 5 حروف", notWord: "هالكلمة مش بالقائمة", wins: ["عبقري! 🤯", "رهيب! 🔥", "ممتاز! 👏", "حلو! 👍", "نجحت! 😅", "على الحافة! 😮‍💨"], was: "الكلمة كانت:", solved: "حليتها بـ", copied: "انسخت النتيجة، الصقها وين ما بدك", help: "كيف ألعب؟", share: "شارك النتيجة", wa: "واتساب", st: ["لعبت", "% فوز", "سلسلة", "أطول سلسلة"], dist: "عدد المحاولات", next: "الكلمة الجاية بعد" },
    rules: ["اكتب كلمة من 5 حروف واكبس «إدخال».", "🟩 الحرف صح وبمكانه الصح.", "🟨 الحرف موجود بالكلمة بس بمكان تاني.", "⬜ الحرف مش موجود بالكلمة.", "الهمزات بتنحسب ألف (أ إ آ = ا)، والألف المقصورة ياء (ى = ي)."],
    faqH: "أسئلة عن كلمة اليوم", faq: [["كل قديش بتتغير الكلمة؟", "كل يوم الساعة 12 بالليل بتوقيت جهازك بتطلع كلمة جديدة، ونفس الكلمة للكل."], ["كيف بشارك نتيجتي بدون ما أكشف الكلمة؟", "زر «شارك النتيجة» بيبعت المربعات الملونة بس، فأصحابك بيشوفوا كم محاولة احتجت بدون ما يعرفوا الكلمة."], ["كيف بتنحسب الهمزات؟", "أ وإ وآ بتنحسب ألف عادية، وى بتنحسب ياء، مشان ما تضيع بالكتابة."]] },
  tr: { slug: "gunun-kelimesi", nav: "Günün kelimesi", sub: "Türkçe Wordle oyunu", title: "Günün Kelimesi: Türkçe Wordle Oyunu, Her Gün Yeni Kelime", h1: "Günün kelimesi", desc: "Türkçe Wordle oyunu: 5 harfli gizli kelimeyi 6 denemede bul. Her gün yeni kelime; sonucunu renkli karelerle paylaş.", intro: "5 harfli gizli kelimeyi 6 denemede bul. Herkese her gün aynı yeni kelime!", kb: ["ertyuıopğü", "asdfghjklşi", "zcvbnmöç"],
    l: { name: "Günün Kelimesi", enter: "Gir", short: "Kelime 5 harfli olmalı", notWord: "Bu kelime listede yok", wins: ["Dahi! 🤯", "Harika! 🔥", "Mükemmel! 👏", "Güzel! 👍", "Başardın! 😅", "Kıl payı! 😮‍💨"], was: "Kelime:", solved: "Çözdün:", copied: "Sonuç kopyalandı", help: "Nasıl oynanır?", share: "Sonucu paylaş", wa: "WhatsApp", st: ["Oyun", "% Kazanma", "Seri", "En uzun seri"], dist: "Deneme sayısı", next: "Yeni kelimeye kalan" },
    rules: ["5 harfli bir kelime yaz ve «Gir»e bas.", "🟩 Harf doğru ve doğru yerde.", "🟨 Harf kelimede var ama başka yerde.", "⬜ Harf kelimede yok."],
    faqH: "Günün kelimesi hakkında", faq: [["Kelime ne zaman değişir?", "Her gece saat 00:00'da (cihazının saatine göre) herkes için yeni kelime gelir."], ["Kelimeyi söylemeden sonucu nasıl paylaşırım?", "«Sonucu paylaş» sadece renkli kareleri gönderir; arkadaşların kaç denemede bulduğunu görür ama kelimeyi öğrenmez."], ["Hangi harfler var?", "Türk alfabesinin tüm harfleri (ç, ğ, ı, i, ö, ş, ü dahil) klavyede bulunur."]] },
  en: { slug: "word-of-the-day-game", nav: "Word of the day", sub: "Daily 5-letter word game", title: "Word of the Day Game: Guess the 5-Letter Word in 6 Tries", h1: "Word of the day", desc: "A free daily word game like Wordle: guess the hidden 5-letter word in 6 tries. A new word every day, and share your result with colored squares.", intro: "Guess the hidden 5-letter word in 6 tries. A new word for everyone every day!", kb: ["qwertyuiop", "asdfghjkl", "zxcvbnm"],
    l: { name: "Word of the Day", enter: "Enter", short: "The word needs 5 letters", notWord: "Not in the word list", wins: ["Genius! 🤯", "Magnificent! 🔥", "Impressive! 👏", "Splendid! 👍", "Great! 😅", "Phew! 😮‍💨"], was: "The word was", solved: "Solved in", copied: "Result copied", help: "How to play", share: "Share result", wa: "WhatsApp", st: ["Played", "Win %", "Streak", "Max streak"], dist: "Guess distribution", next: "Next word in" },
    rules: ["Type a 5-letter word and press «Enter».", "🟩 The letter is in the word and in the right spot.", "🟨 The letter is in the word but in a different spot.", "⬜ The letter is not in the word."],
    faqH: "About the word of the day", faq: [["When does the word change?", "Every night at midnight (your device's time) there's a new word, the same for everyone."], ["How do I share without spoiling the word?", "«Share result» only sends the colored squares, so friends see how many tries you needed without learning the word."], ["Is it free?", "Yes, it's free with no sign-up. Your stats are saved on your device."]] },
};
// ===== عدّاد رأس السنة =====
const CD_Y = (() => { const d = new Date(); return d.getUTCMonth() === 0 && d.getUTCDate() <= 1 ? d.getUTCFullYear() : d.getUTCFullYear() + 1; })();
const CD_TZ = ["Pacific/Kiritimati", "Pacific/Auckland", "Australia/Sydney", "Asia/Tokyo", "Asia/Shanghai", "Asia/Kolkata", "Asia/Karachi", "Asia/Dubai", "Asia/Riyadh", "Europe/Istanbul", "Asia/Damascus", "Africa/Cairo", "Europe/Paris", "Europe/London", "America/Sao_Paulo", "America/New_York", "America/Los_Angeles", "Pacific/Honolulu"];
const CDT = {
  ar: { slug: "kam-baqi-ala-ras-al-sana", nav: "كم باقي على رأس السنة؟", sub: "عداد تنازلي مباشر", title: "كم باقي على رأس السنة {y}؟ عداد تنازلي مباشر بتوقيتك وحول العالم", h1: "كم باقي على رأس السنة {y}؟", desc: "عداد تنازلي مباشر لرأس السنة {y} بتوقيتك: الأيام والساعات والدقائق والثواني، ومين احتفل قبل بمدن العالم، وألعاب نارية عند منتصف الليل.", intro: "العداد بيمشي حسب ساعة جهازك، ولما توصل 12 بالليل بتشتعل الألعاب النارية 🎆",
    cities: ["كيريباتي", "أوكلاند", "سيدني", "طوكيو", "بكين", "دلهي", "كراتشي", "دبي", "مكة والرياض", "إسطنبول", "دمشق", "القاهرة", "باريس", "لندن", "ساو باولو", "نيويورك", "لوس أنجلوس", "هاواي"],
    l: { title: "باقي على {y}", left: "باقي لرأس السنة بتوقيتك", last: "الثواني الأخيرة! 🎆", happy: "كل عام وأنتم بخير، أهلًا {y} 🎉", units: ["يوم", "ساعة", "دقيقة", "ثانية"], done: "احتفلت", hm: "بعد {h} س و{m} د", days: "بعد {d} يوم و{h} س", wa: "شوف كم باقي على رأس السنة بتوقيتك 🎆 ومين احتفل قبل بالعالم 👇", try: "جرّب الألعاب النارية 🎆", share: "شارك العداد", worldH: "رأس السنة حول العالم: مين احتفل قبل؟", wish: "أرسل تهنئة رأس السنة", card: "سنتك {y} باسمك" },
    faqH: "أسئلة عن رأس السنة", faq: [["متى رأس السنة {y}؟", "رأس السنة الميلادية {y} يبدأ الساعة 12 منتصف الليل بين 31 كانون الأول/ديسمبر و1 كانون الثاني/يناير، حسب توقيت كل بلد."], ["أي بلد بيحتفل أول شي؟", "جزيرة كيريتيماتي في كيريباتي بالمحيط الهادئ أول مكان بيدخل السنة الجديدة، بعدها نيوزيلندا وأستراليا، وآخر شي هاواي وجزر بعيدة غرب أمريكا."], ["هل العداد دقيق؟", "العداد بيعتمد على ساعة جهازك، فإذا كانت ساعة الجهاز مظبوطة بيكون دقيق للثانية."]] },
  tr: { slug: "yilbasina-kac-gun-kaldi", nav: "Yılbaşına kaç gün kaldı?", sub: "Canlı geri sayım", title: "Yılbaşına Kaç Gün Kaldı? {y} Yılbaşı Canlı Geri Sayım", h1: "Yılbaşına kaç gün kaldı?", desc: "{y} yılbaşına canlı geri sayım: kendi saatine göre gün, saat, dakika ve saniye; dünyada yeni yıla kimin girdiği ve gece yarısı havai fişek.", intro: "Sayaç cihazının saatine göre çalışır; gece yarısı havai fişekler patlar 🎆",
    cities: ["Kiribati", "Auckland", "Sidney", "Tokyo", "Pekin", "Delhi", "Karaçi", "Dubai", "Mekke ve Riyad", "İstanbul", "Şam", "Kahire", "Paris", "Londra", "São Paulo", "New York", "Los Angeles", "Hawaii"],
    l: { title: "{y} yılına kalan", left: "Senin saatine göre yılbaşına kalan", last: "Son saniyeler! 🎆", happy: "Mutlu yıllar, hoş geldin {y} 🎉", units: ["gün", "saat", "dakika", "saniye"], done: "Kutladı", hm: "{h} sa {m} dk sonra", days: "{d} gün {h} sa sonra", wa: "Yılbaşına kaç gün kaldı, kendi saatine göre bak 🎆 👇", try: "Havai fişeği dene 🎆", share: "Sayacı paylaş", worldH: "Dünyada yılbaşı: kim önce kutladı?", wish: "Yılbaşı mesajı gönder", card: "İsme özel {y} kartı" },
    faqH: "Yılbaşı hakkında", faq: [["{y} yılbaşı ne zaman?", "{y} yılbaşı 31 Aralık'ı 1 Ocak'a bağlayan gece saat 00:00'da başlar; her ülkede kendi saatine göre."], ["Yeni yıla ilk hangi ülke girer?", "Pasifik'teki Kiribati'nin Kiritimati adası yeni yıla ilk girer; ardından Yeni Zelanda ve Avustralya gelir, en son Hawaii ve uzak Pasifik adaları."], ["Sayaç doğru mu?", "Sayaç cihazının saatini kullanır; cihaz saatin doğruysa saniyesi saniyesine doğrudur."]] },
  en: { slug: "new-year-countdown", nav: "New Year countdown", sub: "Live countdown", title: "New Year Countdown {y}: Live Countdown in Your Time Zone and Around the World", h1: "New Year countdown {y}", desc: "Live countdown to New Year {y} in your own time zone: days, hours, minutes and seconds, which cities have already celebrated, and fireworks at midnight.", intro: "The countdown follows your device's clock, and fireworks go off at midnight 🎆",
    cities: ["Kiribati", "Auckland", "Sydney", "Tokyo", "Beijing", "Delhi", "Karachi", "Dubai", "Mecca & Riyadh", "Istanbul", "Damascus", "Cairo", "Paris", "London", "São Paulo", "New York", "Los Angeles", "Hawaii"],
    l: { title: "Countdown to {y}", left: "until New Year in your time zone", last: "Final seconds! 🎆", happy: "Happy New Year {y}! 🎉", units: ["days", "hours", "minutes", "seconds"], done: "Celebrated", hm: "in {h}h {m}m", days: "in {d}d {h}h", wa: "See how long until New Year in your time zone 🎆 👇", try: "Try the fireworks 🎆", share: "Share the countdown", worldH: "New Year around the world: who celebrates first?", wish: "Send New Year wishes", card: "Your {y} by name" },
    faqH: "About New Year", faq: [["When is New Year {y}?", "New Year {y} starts at midnight between 31 December and 1 January, in each country's own time zone."], ["Which country celebrates New Year first?", "Kiritimati (Christmas Island) in Kiribati is the first place to enter the new year, followed by New Zealand and Australia; Hawaii and remote Pacific islands are among the last."], ["Is the countdown accurate?", "It uses your device's clock, so if your clock is set correctly it's accurate to the second."]] },
};
const V_CD = VER("nycd.js");
// ===== أدوات الصور =====
const V_IM = VER("img.js"), V_PG = VER("preg.js");
const IML = {
  ar: { drop: "اكبس لاختيار الصور أو اسحبها لهون", hint: "JPG أو PNG أو WEBP، وفيك تختار أكتر من صورة. الصور ما بتنرفع لأي مكان، كل شي بيصير على جهازك 🔒", notImg: "اختر ملفات صور", heic: "صور HEIC من الآيفون ما بيقدر متصفحك يفتحها. من إعدادات الكاميرا اختر «الأكثر توافقًا» أو أرسل الصورة لنفسك عالواتساب ونزّلها.", bad: "ما قدرنا نفتح هالصورة", loading: "عم نفتح الصور…", working: "عم نشتغل…", done: "خلصنا ✓ حمّل الصور من فوق", saved: "وفّرت {p}%: من {a} لـ {b} ✓", dl: "تحميل", dlAll: "تحميل الكل", remove: "حذف", up: "لفوق", down: "لتحت", suffix: "mosagh", pdfName: "suwar", dlPdf: "تحميل ملف PDF" },
  tr: { drop: "Resim seçmek için dokun ya da buraya sürükle", hint: "JPG, PNG veya WEBP; birden fazla resim seçebilirsin. Resimler hiçbir yere yüklenmez, her şey cihazında yapılır 🔒", notImg: "Resim dosyası seç", heic: "iPhone'un HEIC resimlerini tarayıcın açamıyor. Kamera ayarlarında «En Uyumlu»yu seç ya da resmi kendine WhatsApp'tan gönderip indir.", bad: "Bu resim açılamadı", loading: "Resimler açılıyor…", working: "İşleniyor…", done: "Bitti ✓ Resimleri yukarıdan indir", saved: "%{p} küçüldü: {a} → {b} ✓", dl: "İndir", dlAll: "Hepsini indir", remove: "Sil", up: "Yukarı", down: "Aşağı", suffix: "kucuk", pdfName: "resimler", dlPdf: "PDF'i indir" },
  en: { drop: "Tap to choose images or drag them here", hint: "JPG, PNG or WEBP, and you can pick several. Your images are never uploaded; everything happens on your device 🔒", notImg: "Please choose image files", heic: "Your browser can't open iPhone HEIC photos. In camera settings choose «Most Compatible», or send the photo to yourself on WhatsApp and save it.", bad: "We couldn't open this image", loading: "Opening images…", working: "Working…", done: "Done ✓ Download your images above", saved: "Saved {p}%: {a} → {b} ✓", dl: "Download", dlAll: "Download all", remove: "Remove", up: "Up", down: "Down", suffix: "compressed", pdfName: "images", dlPdf: "Download PDF" },
};
const IMT = {
  compress: {
    ar: { slug: "tasghir-hajm-al-sura", nav: "تصغير حجم الصورة", sub: "ضغط الصور بدون ما تخرب", title: "تصغير حجم الصورة: ضغط الصور أونلاين بدون فقدان الجودة (مجاني)", h1: "تصغير حجم الصورة", desc: "صغّر حجم الصورة من ميغا لكيلوبايت بثواني، مع الحفاظ على الجودة. حدد الحجم المطلوب (مثلًا 200 كيلو) للمواقع الحكومية والجامعات والواتساب. مجاني وبدون رفع للصور.", intro: "اختار الصورة، وحدد الجودة أو الحجم اللي بدك ياه بالكيلوبايت، وحمّلها مصغّرة. مناسب للمواقع اللي بتطلب صورة أقل من حجم معيّن.", go: "صغّر الصور",
      faq: [["كيف أصغّر حجم الصورة لـ 100 أو 200 كيلوبايت؟", "اكتب الحجم المطلوب بخانة «الحجم المطلوب (KB)» واكبس «صغّر الصور»، والأداة بتدور على أعلى جودة ممكنة تحت هالحجم."], ["هل الصور بتنرفع على الإنترنت؟", "لا. كل الشغل بيصير جوّا متصفحك على جهازك، والصور ما بتطلع منه أبدًا."], ["ليش صورة PNG بتصير JPG؟", "صيغة JPG بتعطي أصغر حجم للصور العادية. إذا بدك تحافظ على الشفافية اختار WEBP من الصيغة."]] },
    tr: { slug: "resim-boyutu-kucultme", nav: "Resim boyutu küçültme", sub: "Kaliteyi bozmadan sıkıştır", title: "Resim Boyutu Küçültme: Online Fotoğraf Sıkıştırma (KB Ayarlı, Ücretsiz)", h1: "Resim boyutu küçültme", desc: "Fotoğraf boyutunu MB'den KB'ye saniyeler içinde küçült. e-Devlet, okul ve başvurular için hedef boyutu (ör. 200 KB) seç. Ücretsiz, resimler yüklenmez.", intro: "Resmi seç, kaliteyi ya da istediğin KB boyutunu belirle ve küçülmüş halini indir. Belirli bir boyutun altında resim isteyen siteler için ideal.", go: "Resimleri küçült",
      faq: [["Resmi 100 KB ya da 200 KB'ye nasıl düşürürüm?", "«Hedef boyut (KB)» kutusuna istediğin boyutu yaz ve «Resimleri küçült»e bas; araç bu boyutun altındaki en iyi kaliteyi bulur."], ["Resimler internete yükleniyor mu?", "Hayır. Tüm işlem tarayıcında, cihazında yapılır; resimler hiçbir yere gitmez."], ["PNG neden JPG oluyor?", "Normal fotoğraflar için en küçük boyutu JPG verir. Şeffaflığı korumak istersen formatı WEBP seç."]] },
    en: { slug: "compress-image", nav: "Compress image", sub: "Reduce image size in KB", title: "Compress Image: Reduce Image Size Online to 100 KB or 200 KB (Free)", h1: "Compress image", desc: "Reduce image size from MB to KB in seconds while keeping quality. Set a target size like 100 KB or 200 KB for application forms. Free, and your images are never uploaded.", intro: "Choose your image, set the quality or the size you need in KB, and download it compressed. Ideal for forms that require an image under a certain size.", go: "Compress images",
      faq: [["How do I compress an image to 100 KB or 200 KB?", "Type the size you need in «Target size (KB)» and tap «Compress images»; the tool finds the best quality under that size."], ["Are my images uploaded?", "No. Everything runs in your browser on your device; your images never leave it."], ["Why does my PNG become a JPG?", "JPG gives the smallest size for normal photos. To keep transparency, choose WEBP as the format."]] } },
  resize: {
    ar: { slug: "taghyir-maqas-al-sura", nav: "تغيير مقاس الصورة", sub: "بالبكسل أو مقاسات جاهزة", title: "تغيير مقاس الصورة أونلاين: بالبكسل أو بالنسبة أو مقاسات جاهزة (صورة شخصية 4×6)", h1: "تغيير مقاس الصورة", desc: "غيّر مقاس الصورة بالبكسل أو بالنسبة المئوية، أو اختار مقاس جاهز: صورة شخصية 4×6 وصورة جواز 3.5×4.5 وإنستغرام وستوري. مجاني وبدون رفع للصور.", intro: "اختار الصورة واكتب العرض والطول اللي بدك ياهن، أو اختار مقاس جاهز، وحمّلها بالمقاس الجديد.", go: "غيّر المقاس",
      faq: [["كيف أعمل صورة شخصية 4×6؟", "اختار المقاس الجاهز «صورة شخصية 4×6»، وبتنقص الصورة من النص بدقة 300 نقطة بالإنش، جاهزة للطباعة."], ["شو يعني قفل النسبة؟", "لما تكون مفعّلة، بيتغير الطول تلقائيًا مع العرض، مشان الصورة ما تنمط ولا تتشوه."], ["هل الصور بتنرفع؟", "لا، كل شي بيصير على جهازك."]],
      presets: [["صورة شخصية 4×6", "472x709"], ["جواز 3.5×4.5", "413x531"], ["مربع إنستغرام", "1080x1080"], ["ستوري وحالة", "1080x1920"], ["صورة بروفايل", "640x640"], ["غلاف فيسبوك", "1640x624"]] },
    tr: { slug: "resim-boyutlandirma", nav: "Resim boyutlandırma", sub: "Piksel ya da hazır ölçüler", title: "Resim Boyutlandırma: Online Fotoğraf Ölçü Değiştirme (Vesikalık, Biyometrik)", h1: "Resim boyutlandırma", desc: "Resmin ölçüsünü piksel ya da yüzde ile değiştir veya hazır ölçü seç: vesikalık, biyometrik, Instagram, hikâye. Ücretsiz, resimler yüklenmez.", intro: "Resmi seç, istediğin genişlik ve yüksekliği yaz ya da hazır bir ölçü seç ve yeni ölçüde indir.", go: "Boyutlandır",
      faq: [["Biyometrik fotoğraf ölçüsü nasıl yapılır?", "«Biyometrik 5×6» hazır ölçüsünü seç; resim 300 dpi'de ortadan kırpılır ve baskıya hazır olur."], ["Oranı kilitle ne demek?", "Açıkken genişliği değiştirince yükseklik otomatik değişir, resim basık ya da uzun görünmez."], ["Resimler yükleniyor mu?", "Hayır, her şey cihazında yapılır."]],
      presets: [["Vesikalık 4,5×6", "531x709"], ["Biyometrik 5×6", "591x709"], ["Instagram kare", "1080x1080"], ["Hikâye / durum", "1080x1920"], ["Profil resmi", "640x640"], ["Facebook kapak", "1640x624"]] },
    en: { slug: "resize-image", nav: "Resize image", sub: "By pixels or preset sizes", title: "Resize Image Online: By Pixels, Percentage or Preset Sizes (Passport Photo)", h1: "Resize image", desc: "Resize an image by pixels or percentage, or pick a preset: passport photo, 4×6 photo, Instagram square and story. Free, and your images are never uploaded.", intro: "Choose your image, enter the width and height you need or pick a preset, and download it at the new size.", go: "Resize",
      faq: [["How do I make a passport-size photo?", "Choose the «Passport 35×45 mm» preset; the image is cropped from the centre at 300 dpi, ready to print."], ["What does lock aspect ratio do?", "When on, the height changes automatically with the width so the image doesn't look stretched."], ["Are my images uploaded?", "No, everything happens on your device."]],
      presets: [["Passport 35×45 mm", "413x531"], ["US passport 2×2 in", "600x600"], ["Instagram square", "1080x1080"], ["Story / status", "1080x1920"], ["Profile picture", "640x640"], ["Facebook cover", "1640x624"]] } },
  convert: {
    ar: { slug: "tahwil-sighat-al-sura", nav: "تحويل صيغة الصورة", sub: "JPG و PNG و WEBP", title: "تحويل صيغة الصورة: من PNG إلى JPG ومن WEBP إلى JPG أونلاين مجانًا", h1: "تحويل صيغة الصورة", desc: "حوّل صيغة الصور بين JPG وPNG وWEBP بثواني: WEBP إلى JPG، PNG إلى JPG، JPG إلى PNG. مجاني وبدون رفع للصور.", intro: "اختار الصور واختار الصيغة اللي بدك ياها، وحمّلها.", go: "حوّل الصور",
      faq: [["كيف أحول WEBP إلى JPG؟", "اختار الصورة، واختار JPG من «حوّل إلى»، واكبس «حوّل الصور»."], ["شو الفرق بين JPG وPNG؟", "JPG أصغر حجمًا ومناسب للصور العادية، وPNG بيحافظ على الشفافية والتفاصيل الحادة متل الشعارات."], ["هل الصور بتنرفع؟", "لا، التحويل بيصير على جهازك."]] },
    tr: { slug: "resim-format-donusturme", nav: "Resim format dönüştürme", sub: "JPG, PNG, WEBP", title: "Resim Format Dönüştürme: PNG'yi JPG'ye, WEBP'yi JPG'ye Çevir (Ücretsiz)", h1: "Resim format dönüştürme", desc: "Resimleri JPG, PNG ve WEBP arasında saniyeler içinde dönüştür: WEBP'den JPG'ye, PNG'den JPG'ye, JPG'den PNG'ye. Ücretsiz, resimler yüklenmez.", intro: "Resimleri seç, istediğin formatı seç ve indir.", go: "Dönüştür",
      faq: [["WEBP'yi JPG'ye nasıl çeviririm?", "Resmi seç, «Dönüştür:» kısmından JPG'yi seç ve «Dönüştür»e bas."], ["JPG ile PNG farkı nedir?", "JPG daha küçüktür ve normal fotoğraflar için uygundur; PNG şeffaflığı ve logolardaki keskin detayları korur."], ["Resimler yükleniyor mu?", "Hayır, dönüştürme cihazında yapılır."]] },
    en: { slug: "image-converter", nav: "Image converter", sub: "JPG, PNG and WEBP", title: "Image Converter: Convert PNG to JPG, WEBP to JPG and JPG to PNG Free", h1: "Image converter", desc: "Convert images between JPG, PNG and WEBP in seconds: WEBP to JPG, PNG to JPG, JPG to PNG. Free, and your images are never uploaded.", intro: "Choose your images, pick the format you want and download them.", go: "Convert",
      faq: [["How do I convert WEBP to JPG?", "Choose the image, pick JPG under «Convert to» and tap «Convert»."], ["What's the difference between JPG and PNG?", "JPG is smaller and suits normal photos; PNG keeps transparency and sharp details like logos."], ["Are my images uploaded?", "No, conversion happens on your device."]] } },
  pdf: {
    ar: { slug: "tahwil-al-sura-ila-pdf", nav: "تحويل الصور إلى PDF", sub: "عدة صور بملف واحد", title: "تحويل الصور إلى PDF: دمج عدة صور بملف PDF واحد أونلاين مجانًا", h1: "تحويل الصور إلى PDF", desc: "حوّل صورة أو عدة صور لملف PDF واحد: الهوية والشهادات والأوراق الرسمية. رتّب الصور واختار حجم الصفحة A4. مجاني وبدون رفع للصور.", intro: "اختار الصور، رتّبها بالأسهم، واختار حجم الصفحة، وحمّل ملف PDF واحد.", go: "اعمل ملف PDF",
      faq: [["كيف أحول صورة الهوية لـ PDF؟", "اختار صورة الوجه وصورة الخلف، رتّبهن، واختار A4 واكبس «اعمل ملف PDF»."], ["كم صورة بقدر أحط؟", "لحد 40 صورة بالملف الواحد."], ["هل الصور بتنرفع؟", "لا، الملف بينعمل على جهازك."]] },
    tr: { slug: "resmi-pdf-yapma", nav: "Resmi PDF yapma", sub: "JPG'den PDF'e", title: "Resmi PDF Yapma: JPG'yi PDF'e Çevir, Birden Fazla Resmi Tek PDF Yap", h1: "Resmi PDF yapma", desc: "Bir ya da birden fazla resmi tek PDF dosyası yap: kimlik, diploma, belgeler. Resimleri sırala, A4 sayfa seç. Ücretsiz, resimler yüklenmez.", intro: "Resimleri seç, oklarla sırala, sayfa boyutunu seç ve tek PDF olarak indir.", go: "PDF oluştur",
      faq: [["Kimlik fotoğrafını PDF'e nasıl çeviririm?", "Ön ve arka yüz resmini seç, sırala, A4'ü seç ve «PDF oluştur»a bas."], ["Kaç resim ekleyebilirim?", "Tek dosyada 40 resme kadar."], ["Resimler yükleniyor mu?", "Hayır, PDF cihazında oluşturulur."]] },
    en: { slug: "jpg-to-pdf", nav: "JPG to PDF", sub: "Many images in one PDF", title: "JPG to PDF: Convert Images to PDF and Combine Several Photos in One PDF", h1: "JPG to PDF converter", desc: "Turn one or many images into a single PDF: ID cards, certificates and documents. Reorder images and choose A4 or Letter pages. Free, and your images are never uploaded.", intro: "Choose your images, reorder them with the arrows, pick a page size and download one PDF.", go: "Create PDF",
      faq: [["How do I convert an ID card photo to PDF?", "Choose the front and back photos, put them in order, pick A4 and tap «Create PDF»."], ["How many images can I add?", "Up to 40 images in one file."], ["Are my images uploaded?", "No, the PDF is created on your device."]] } },
};
const IMO = { // نصوص الخيارات
  ar: { q: "الجودة", target: "الحجم المطلوب (KB)", targetPh: "مثلًا 200 (اختياري)", max: "أقصى عرض أو طول", maxNo: "بدون تغيير", fmt: "الصيغة", keep: "تلقائي", w: "العرض (px)", h: "الطول (px)", lock: "قفل النسبة", fit: "الملاءمة", fits: { stretch: "تمطيط", cover: "قص للمقاس", contain: "احتواء مع حواف بيضاء" }, by: ["بالبكسل", "بالنسبة %"], pct: "النسبة %", ps: "مقاسات جاهزة", to: "حوّل إلى", page: "حجم الصفحة", pages: { a4: "A4", letter: "Letter", fit: "بحجم الصورة" }, margin: "الهامش", margins: { 0: "بدون", 20: "صغير", 40: "كبير" }, name: "اسم الملف" },
  tr: { q: "Kalite", target: "Hedef boyut (KB)", targetPh: "ör. 200 (isteğe bağlı)", max: "En fazla genişlik/yükseklik", maxNo: "Değiştirme", fmt: "Format", keep: "Otomatik", w: "Genişlik (px)", h: "Yükseklik (px)", lock: "Oranı kilitle", fit: "Sığdırma", fits: { stretch: "Esnet", cover: "Kırparak doldur", contain: "Beyaz kenarla sığdır" }, by: ["Piksel", "Yüzde %"], pct: "Yüzde %", ps: "Hazır ölçüler", to: "Dönüştür:", page: "Sayfa boyutu", pages: { a4: "A4", letter: "Letter", fit: "Resim boyutunda" }, margin: "Kenar boşluğu", margins: { 0: "Yok", 20: "Küçük", 40: "Büyük" }, name: "Dosya adı" },
  en: { q: "Quality", target: "Target size (KB)", targetPh: "e.g. 200 (optional)", max: "Max width/height", maxNo: "Keep original", fmt: "Format", keep: "Auto", w: "Width (px)", h: "Height (px)", lock: "Lock aspect ratio", fit: "Fit", fits: { stretch: "Stretch", cover: "Crop to fill", contain: "Fit with white edges" }, by: ["Pixels", "Percent %"], pct: "Percent %", ps: "Presets", to: "Convert to", page: "Page size", pages: { a4: "A4", letter: "Letter", fit: "Same as image" }, margin: "Margin", margins: { 0: "None", 20: "Small", 40: "Large" }, name: "File name" },
};
// ===== حاسبة الحمل والإباضة =====
const PG_WEEKS = {
  ar: [["🌱","بذرة خشخاش"],["🌱","بذرة سمسم"],["🫘","حبة عدس"],["🫐","حبة توت أزرق"],["🍇","حبة توت العليق"],["🍒","حبة كرز"],["🍓","حبة فراولة"],["🍋","ليمونة صغيرة"],["🍑","حبة خوخ صغيرة"],["🍋","ليمونة"],["🍑","حبة دراق"],["🍎","تفاحة"],["🥑","حبة أفوكادو"],["🍐","حبة إجاص"],["🫑","فليفلة حلوة"],["🥭","حبة مانجا"],["🍌","موزة"],["🥕","جزرة"],["🍈","حبة بابايا"],["🍊","حبة جريب فروت"],["🌽","عرنوس ذرة"],["🥦","زهرة قرنبيط"],["🥬","خسة"],["🥬","ملفوفة"],["🍆","باذنجانة"],["🎃","يقطينة صغيرة"],["🥒","خيارة كبيرة"],["🥥","جوزة هند"],["🎃","قرعة"],["🍍","حبة أناناس"],["🍈","شمّامة"],["🍈","شمّامة كبيرة"],["🥬","خسة رومانية"],["🥬","حزمة سلق"],["🧅","كراث"],["🍉","بطيخة صغيرة"],["🍉","بطيخة"]],
  tr: [["🌱","haşhaş tohumu"],["🌱","susam tanesi"],["🫘","mercimek"],["🫐","yaban mersini"],["🍇","ahududu"],["🍒","kiraz"],["🍓","çilek"],["🍋","misket limonu"],["🍑","erik"],["🍋","limon"],["🍑","şeftali"],["🍎","elma"],["🥑","avokado"],["🍐","armut"],["🫑","dolmalık biber"],["🥭","mango"],["🍌","muz"],["🥕","havuç"],["🍈","papaya"],["🍊","greyfurt"],["🌽","mısır koçanı"],["🥦","karnabahar"],["🥬","marul"],["🥬","lahana"],["🍆","patlıcan"],["🎃","küçük balkabağı"],["🥒","büyük salatalık"],["🥥","hindistan cevizi"],["🎃","kabak"],["🍍","ananas"],["🍈","kavun"],["🍈","büyük kavun"],["🥬","göbek marul"],["🥬","pazı demeti"],["🧅","pırasa"],["🍉","küçük karpuz"],["🍉","karpuz"]],
  en: [["🌱","a poppy seed"],["🌱","a sesame seed"],["🫘","a lentil"],["🫐","a blueberry"],["🍇","a raspberry"],["🍒","a cherry"],["🍓","a strawberry"],["🍋","a lime"],["🍑","a plum"],["🍋","a lemon"],["🍑","a peach"],["🍎","an apple"],["🥑","an avocado"],["🍐","a pear"],["🫑","a bell pepper"],["🥭","a mango"],["🍌","a banana"],["🥕","a carrot"],["🍈","a papaya"],["🍊","a grapefruit"],["🌽","an ear of corn"],["🥦","a cauliflower"],["🥬","a head of lettuce"],["🥬","a cabbage"],["🍆","an aubergine"],["🎃","a butternut squash"],["🥒","a large cucumber"],["🥥","a coconut"],["🎃","a squash"],["🍍","a pineapple"],["🍈","a cantaloupe"],["🍈","a honeydew melon"],["🥬","a head of romaine"],["🥬","a bunch of Swiss chard"],["🧅","a leek"],["🍉","a small watermelon"],["🍉","a watermelon"]],
};
const PGT = {
  preg: {
    ar: { slug: "hasibat-al-haml", nav: "حاسبة الحمل", sub: "موعد الولادة وأسبوع الحمل", title: "حاسبة الحمل: احسبي موعد الولادة وبأي أسبوع وشهر أنتِ (حاسبة الحمل بالأسابيع)", h1: "حاسبة الحمل وموعد الولادة", desc: "حاسبة الحمل بالأسابيع: اعرفي موعد الولادة المتوقع، وبأي أسبوع وشهر من الحمل أنتِ، وكم يوم باقي، وحجم الجنين هالأسبوع، ومواعيد أهم الفحوصات.", intro: "اختاري طريقة الحساب واكتبي التاريخ، وبتطلعلك كل التفاصيل.",
      l: { method: "طريقة الحساب", methods: { lmp: "أول يوم من آخر دورة", conc: "تاريخ الإخصاب", ivf3: "نقل أجنة عمر 3 أيام", ivf5: "نقل أجنة عمر 5 أيام", due: "موعد الولادة اللي قالته الطبيبة" }, dateL: { lmp: "أول يوم من آخر دورة", conc: "تاريخ الإخصاب", ivf3: "تاريخ نقل الأجنة", ivf5: "تاريخ نقل الأجنة", due: "موعد الولادة" }, go: "احسبي", need: "اختاري التاريخ أول", future: "التاريخ لسا ما إجا، تأكدي منه", past: "التاريخ قديم كتير، تأكدي منه", dueL: "موعد الولادة المتوقع", left: "باقي {n} يوم تقريبًا", over: "تجاوزتِ موعد الولادة المتوقع، تابعي مع طبيبتك", pct: "خلص {p}% من الحمل", wk: "{w} أسبوع و{d} يوم", wkL: "عمر الحمل", monL: "الشهر", triL: "الثلث", concL: "الإخصاب التقريبي", baby: "بالأسبوع {w} حجم الجنين تقريبًا متل {f}", early: "الجنين لسا بأول أيامه، الحجم بيبين من الأسبوع الرابع.", msH: "أهم المواعيد", ms: ["نهاية الثلث الأول", "السونار المفصّل", "تحليل سكر الحمل", "اكتمال الحمل", "موعد الولادة"] },
      note: "حساب تقريبي مبني على دورة 28 يوم، وما بيغني عن الطبيبة والسونار.",
      faq: [["كيف بتنحسب مدة الحمل؟", "مدة الحمل 280 يوم (40 أسبوع) من أول يوم بآخر دورة، وهي الطريقة اللي بيستعملها الأطباء (قاعدة نايغل)."], ["هل موعد الولادة دقيق؟", "هو تقدير. أغلب الولادات بتصير بين الأسبوع 38 و42، وتقريبًا 5% بس بيولدوا بنفس اليوم المتوقع."], ["بأي شهر أنا إذا كنت بالأسبوع 20؟", "الأسبوع 20 تقريبًا بالشهر الخامس، يعني نص الحمل."]] },
    tr: { slug: "hamilelik-hesaplama", nav: "Hamilelik hesaplama", sub: "Doğum tarihi ve gebelik haftası", title: "Hamilelik Hesaplama: Doğum Tarihi ve Kaç Haftalık Hamileyim Hesaplama", h1: "Hamilelik ve doğum tarihi hesaplama", desc: "Gebelik haftası hesaplama: tahmini doğum tarihini, kaç haftalık ve kaç aylık hamile olduğunu, kalan günleri, bebeğin bu haftaki boyutunu ve önemli kontrolleri öğren.", intro: "Hesaplama yöntemini seç, tarihi gir; tüm detaylar çıksın.",
      l: { method: "Hesaplama yöntemi", methods: { lmp: "Son adet tarihi", conc: "Döllenme tarihi", ivf3: "3 günlük embriyo transferi", ivf5: "5 günlük embriyo transferi", due: "Doktorun verdiği doğum tarihi" }, dateL: { lmp: "Son adetin ilk günü", conc: "Döllenme tarihi", ivf3: "Transfer tarihi", ivf5: "Transfer tarihi", due: "Doğum tarihi" }, go: "Hesapla", need: "Önce tarihi seç", future: "Bu tarih henüz gelmedi, kontrol et", past: "Tarih çok eski, kontrol et", dueL: "Tahmini doğum tarihi", left: "Yaklaşık {n} gün kaldı", over: "Tahmini doğum tarihi geçti, doktorunla görüş", pct: "Gebeliğin %{p}'i tamamlandı", wk: "{w} hafta {d} gün", wkL: "Gebelik haftası", monL: "Ay", triL: "Trimester", concL: "Tahmini döllenme", baby: "{w}. haftada bebek yaklaşık {f} büyüklüğünde", early: "Bebek henüz çok yeni; boyutu 4. haftadan itibaren görünür.", msH: "Önemli tarihler", ms: ["İlk trimester sonu", "Detaylı ultrason", "Şeker yükleme testi", "Miadında gebelik", "Doğum tarihi"] },
      note: "28 günlük döngüye göre yaklaşık hesaptır; doktor ve ultrasonun yerini tutmaz.",
      faq: [["Gebelik süresi nasıl hesaplanır?", "Gebelik, son adetin ilk gününden itibaren 280 gün (40 hafta) olarak hesaplanır (Naegele kuralı)."], ["Doğum tarihi kesin mi?", "Tahminidir. Doğumların çoğu 38–42. haftalar arasında olur; yalnızca yaklaşık %5'i tam o gün gerçekleşir."], ["20 haftalık hamile kaç aylık?", "20. hafta yaklaşık 5. aydır, yani gebeliğin yarısı."]] },
    en: { slug: "due-date-calculator", nav: "Due date calculator", sub: "Pregnancy week by week", title: "Due Date Calculator: How Many Weeks Pregnant Am I? (Pregnancy Calculator)", h1: "Pregnancy due date calculator", desc: "Pregnancy calculator: find your estimated due date, how many weeks and months pregnant you are, days left, your baby's size this week and key appointment dates.", intro: "Choose a calculation method and enter the date to see everything.",
      l: { method: "Calculate by", methods: { lmp: "First day of last period", conc: "Conception date", ivf3: "IVF 3-day transfer", ivf5: "IVF 5-day transfer", due: "Due date from your doctor" }, dateL: { lmp: "First day of your last period", conc: "Conception date", ivf3: "Transfer date", ivf5: "Transfer date", due: "Due date" }, go: "Calculate", need: "Choose the date first", future: "That date hasn't come yet, please check it", past: "That date is too long ago, please check it", dueL: "Estimated due date", left: "About {n} days to go", over: "You're past your estimated due date; keep in touch with your doctor", pct: "{p}% of your pregnancy done", wk: "{w} weeks {d} days", wkL: "How far along", monL: "Month", triL: "Trimester", concL: "Estimated conception", baby: "At week {w} your baby is about the size of {f}", early: "Your baby is just getting started; size comparisons begin at week 4.", msH: "Key dates", ms: ["End of first trimester", "Anatomy scan", "Glucose test", "Full term", "Due date"] },
      note: "An estimate based on a 28-day cycle. It doesn't replace your doctor or an ultrasound.",
      faq: [["How is the due date calculated?", "Pregnancy is counted as 280 days (40 weeks) from the first day of your last period (Naegele's rule)."], ["Is my due date exact?", "It's an estimate. Most babies are born between 38 and 42 weeks, and only about 5% arrive on the due date itself."], ["How many months is 20 weeks pregnant?", "20 weeks is around the fifth month, the halfway point."]] } },
  ovu: {
    ar: { slug: "hasibat-al-ibada", nav: "حاسبة الإباضة", sub: "أيام الخصوبة والدورة الجاية", title: "حاسبة الإباضة: احسبي أيام التبويض والخصوبة وموعد الدورة الجاية", h1: "حاسبة الإباضة وأيام الخصوبة", desc: "حاسبة التبويض: اعرفي يوم الإباضة وأيام الخصوبة وموعد الدورة الجاية للأشهر الستة القادمة، مع تقويم ملوّن. حساب تقريبي حسب طول دورتك.", intro: "اكتبي أول يوم من آخر دورة وطول الدورة، وبيطلعلك التقويم.",
      l: { date: "أول يوم من آخر دورة", cycle: "طول الدورة (أيام)", period: "مدة الدورة (أيام)", go: "احسبي", need: "اختاري التاريخ أول", future: "التاريخ لسا ما إجا", todayL: "اليوم", tOv: "يوم الإباضة المتوقع 🌸", tFer: "ضمن أيام الخصوبة 🌿", tPer: "أيام الدورة", tLow: "احتمال الحمل منخفض", dayN: "اليوم {n} من دورة {c} يوم", ovL: "الإباضة الجاية", ferL: "أيام الخصوبة", perL: "الدورة الجاية", dueIf: "موعد الولادة لو صار حمل بهالدورة", lg: ["الدورة", "أيام الخصوبة", "الإباضة"], nextH: "الأشهر الجاية", cols: ["بداية الدورة", "أيام الخصوبة", "الإباضة"], dow: ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"] }, wk: 6,
      note: "حساب تقريبي، والإباضة ممكن تختلف من شهر لشهر. لا تعتمدي عليه كوسيلة لمنع الحمل.",
      faq: [["متى بتصير الإباضة؟", "بالعادة قبل الدورة الجاية بحوالي 14 يوم، فبدورة 28 يوم بتكون تقريبًا باليوم 14."], ["شو هي أيام الخصوبة؟", "هي الخمس أيام اللي قبل الإباضة ويوم الإباضة واليوم اللي بعده، لأن الحيوانات المنوية بتعيش لحد 5 أيام."], ["هل الحاسبة دقيقة إذا دورتي مش منتظمة؟", "إذا الدورة بتتغير كتير، الحساب بيكون تقريبي أكتر. اختبارات الإباضة ومراقبة الحرارة بتعطي دقة أعلى."]] },
    tr: { slug: "yumurtlama-hesaplama", nav: "Yumurtlama hesaplama", sub: "Doğurgan günler ve adet takvimi", title: "Yumurtlama Hesaplama: Doğurgan Günler ve Adet Takvimi Hesaplama", h1: "Yumurtlama ve doğurgan gün hesaplama", desc: "Yumurtlama günü hesaplama: yumurtlama gününü, doğurgan günleri ve sonraki adet tarihini 6 ay için renkli takvimle öğren. Döngü uzunluğuna göre yaklaşık hesap.", intro: "Son adetin ilk gününü ve döngü uzunluğunu gir; takvimin çıksın.",
      l: { date: "Son adetin ilk günü", cycle: "Döngü uzunluğu (gün)", period: "Adet süresi (gün)", go: "Hesapla", need: "Önce tarihi seç", future: "Bu tarih henüz gelmedi", todayL: "Bugün", tOv: "Tahmini yumurtlama günü 🌸", tFer: "Doğurgan günlerdesin 🌿", tPer: "Adet günleri", tLow: "Gebelik ihtimali düşük", dayN: "{c} günlük döngünün {n}. günü", ovL: "Sonraki yumurtlama", ferL: "Doğurgan günler", perL: "Sonraki adet", dueIf: "Bu döngüde gebelik olursa doğum tarihi", lg: ["Adet", "Doğurgan günler", "Yumurtlama"], nextH: "Önümüzdeki aylar", cols: ["Adet başlangıcı", "Doğurgan günler", "Yumurtlama"], dow: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] }, wk: 1,
      note: "Yaklaşık hesaptır; yumurtlama aydan aya değişebilir. Doğum kontrol yöntemi olarak kullanma.",
      faq: [["Yumurtlama ne zaman olur?", "Genellikle bir sonraki adetten yaklaşık 14 gün önce; 28 günlük döngüde yaklaşık 14. gün."], ["Doğurgan günler hangileri?", "Yumurtlamadan önceki 5 gün, yumurtlama günü ve sonraki gün; çünkü sperm 5 güne kadar yaşayabilir."], ["Düzensiz adette doğru mu?", "Döngü çok değişiyorsa hesap daha yaklaşık olur; yumurtlama testleri ve bazal ısı takibi daha doğrudur."]] },
    en: { slug: "ovulation-calculator", nav: "Ovulation calculator", sub: "Fertile days and next period", title: "Ovulation Calculator: Find Your Fertile Window and Next Period", h1: "Ovulation calculator and fertile days", desc: "Ovulation calculator: find your ovulation day, fertile window and next period dates for the next 6 cycles, with a colour calendar. An estimate based on your cycle length.", intro: "Enter the first day of your last period and your cycle length to see your calendar.",
      l: { date: "First day of your last period", cycle: "Cycle length (days)", period: "Period length (days)", go: "Calculate", need: "Choose the date first", future: "That date hasn't come yet", todayL: "Today", tOv: "Estimated ovulation day 🌸", tFer: "In your fertile window 🌿", tPer: "Period days", tLow: "Lower chance of pregnancy", dayN: "Day {n} of a {c}-day cycle", ovL: "Next ovulation", ferL: "Fertile window", perL: "Next period", dueIf: "Due date if you conceive this cycle", lg: ["Period", "Fertile days", "Ovulation"], nextH: "Coming months", cols: ["Period starts", "Fertile window", "Ovulation"], dow: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] }, wk: 1,
      note: "An estimate; ovulation can vary from month to month. Don't use it as birth control.",
      faq: [["When does ovulation happen?", "Usually about 14 days before your next period, so around day 14 of a 28-day cycle."], ["What is the fertile window?", "The 5 days before ovulation, ovulation day and the day after, because sperm can live up to 5 days."], ["Is it accurate with irregular periods?", "If your cycle varies a lot, the estimate is rougher; ovulation tests and temperature tracking are more precise."]] } },
};
// ===== ادعم الموقع =====
const HEART = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4.5 6 4.1c2.1-.2 3.9 1 6 3.1 2.1-2.1 3.9-3.3 6-3.1 3.7.4 5.6 4.3 4 7.6C19.5 16.4 12 21 12 21z"/></svg>`;
const SUP_BAND = { ar: ["عجبك الموقع؟ ساعدنا نستمر ونضيف كل أسبوع أشياء جديدة.", "ادعمنا"], tr: ["Siteyi beğendin mi? Devam etmemize yardım et.", "Destek ol"], en: ["Enjoying the site? Help us keep it free and growing.", "Support us"] };
const SUP = { usdt: "TM8e4hF2zVHsB2JxE6e4HcP6YpQ6j1nhsW", sham: "5dc539ffbf0ec2931721f1b3ed52ba40",
  ar: { slug: "idaam-al-mawqi", nav: "ادعم الموقع", title: "ادعم موقع كلمات", h1: "ادعم الموقع", intro: "كلمات موقع مجاني وبدون تسجيل، ونضيف له عبارات وأدوات جديدة كل أسبوع. إذا أعجبك الموقع وحابب تساعدنا نستمر، فدعمك مهما كان صغيرًا بيفرق معنا كتير. وإذا ما بتقدر، فمشاركة الموقع مع أصحابك دعم كمان ❤️", sham: "شام كاش (من سوريا)", shamH: "افتح تطبيق شام كاش ← تحويل، وامسح الكود أو انسخ رقم الحساب.", usdt: "USDT أو TRX (من أي دولة)", usdtH: "الشبكة: Tron (TRC20) فقط. لا ترسل من شبكة ثانية لأن المبلغ بيضيع.", net: "الشبكة", copy: "نسخ", copied: "تم النسخ", thanks: "شكرًا من القلب لكل من يدعم ولو بكلمة أو مشاركة 🌷" },
  tr: { slug: "destek-ol", nav: "Bize destek ol", title: "SözKalimat'a Destek Ol", h1: "Bize destek ol", intro: "SözKalimat ücretsiz ve üyeliksiz bir site; her hafta yeni sözler ve araçlar ekliyoruz. Siteyi seviyorsan ve devam etmemize yardım etmek istersen, küçük bir destek bile çok şey değiştirir. Siteyi arkadaşlarınla paylaşmak da bir destek ❤️", sham: "Sham Cash (Suriye'den)", shamH: "Sham Cash uygulamasında Gönder'e bas, kodu okut ya da hesap numarasını kopyala.", usdt: "USDT veya TRX (her ülkeden)", usdtH: "Ağ: sadece Tron (TRC20). Başka ağdan gönderme, para kaybolur.", net: "Ağ", copy: "Kopyala", copied: "Kopyalandı", thanks: "Bir paylaşımla bile destek olan herkese içten teşekkürler 🌷" },
  en: { slug: "support-us", nav: "Support us", title: "Support SözKalimat", h1: "Support us", intro: "SözKalimat is free with no sign-up, and we add new quotes and tools every week. If you enjoy the site and want to help us keep going, even a small tip makes a real difference. Sharing the site with friends helps too ❤️", sham: "Sham Cash (from Syria)", shamH: "Open the Sham Cash app, tap Send, then scan the code or copy the account number.", usdt: "USDT or TRX (from any country)", usdtH: "Network: Tron (TRC20) only. Sending on any other network will lose the funds.", net: "Network", copy: "Copy", copied: "Copied", thanks: "Heartfelt thanks to everyone who supports us, even with a share 🌷" } };
// ===== أدوات للانتشار: مين بيعرفني، رسالة بتنفتح بموعد، فانوس رمضان =====
const V_FQ = VER("fq.js"), V_TC = VER("tc.js"), V_LAN = VER("lantern.js"), V_NY = VER("ny.js");
const FQT = {
  ar: { slug: "min-byarifni-aktar", nav: "مين بيعرفني أكتر؟", title: "اختبار الصداقة: مين بيعرفني أكتر؟ أسئلة كم تعرفني مع ترتيب أصحابك", h1: "مين بيعرفني أكتر؟", desc: "اعمل اختبار الصداقة عن نفسك بعشرة أسئلة، وابعت الرابط لأصحابك بالواتساب، وشوف مين بيعرفك أكتر بترتيب مباشر. مجاني وبدون تسجيل.", intro: "جاوب عن حالك على 10 أسئلة خفيفة، وابعت الرابط لأصحابك، وكل واحد بيحاول يعرف أجوبتك… وبيطلع ترتيب مين بيعرفك أكتر.",
    qs: [["شو أكلتك المفضلة؟", "شو أكلة {n} المفضلة؟", ["المشاوي", "المحاشي والمقلوبة", "البيتزا والبرغر", "الحلويات"]], ["شو مشروبك المفضل؟", "شو مشروب {n} المفضل؟", ["القهوة", "الشاي", "العصير", "المشروبات الغازية"]], ["وين بتحب تسافر؟", "وين بيحب {n} يسافر؟", ["البحر", "الجبل والطبيعة", "مدينة كبيرة للتسوق", "مكة والمدينة"]], ["شو بتعمل بوقت فراغك؟", "شو بيعمل {n} بوقت فراغه؟", ["بنام", "موبايل وسوشال ميديا", "رياضة وطلعات", "قراءة أو أفلام"]], ["شو أكتر شي بيعصّبك؟", "شو أكتر شي بيعصّب {n}؟", ["التأخير عالمواعيد", "الكذب", "الضجة والإزعاج", "اللي بيقاطعني بالحكي"]], ["شو لونك المفضل؟", "شو لون {n} المفضل؟", ["الأسود", "الأبيض", "الأزرق", "الأخضر"]], ["إنت صباحي ولا ليلي؟", "{n} صباحي ولا ليلي؟", ["صباحي بصحى بكير", "ليلي بسهر", "حسب اليوم", "بنام طول الوقت 😄"]], ["إذا ربحت مليون، شو أول شي بتعمله؟", "إذا ربح {n} مليون، شو أول شي بيعمله؟", ["بشتري بيت", "بسافر", "بساعد أهلي والمحتاجين", "بفتح مشروع"]], ["شو الحيوان اللي بتحبه؟", "شو الحيوان اللي بيحبه {n}؟", ["القطط", "الخيل", "العصافير", "ما بحب الحيوانات"]], ["شو أحلى شي بالعيد عندك؟", "شو أحلى شي بالعيد عند {n}؟", ["لمّة العيلة", "العيدية", "أكل العيد", "الطلعات والسفر"]]],
    l: { start: "ابدأ: اعمل اختبارك", yourName: "شو اسمك؟", yourNameSub: "بيظهر لأصحابك لما يفتحوا الاختبار", namePh: "اكتب اسمك", nameErr: "اكتب اسم من حرفين أو أكتر", next: "التالي", back: "→ رجوع", saving: "عم نجهّز اختبارك…", ready: "اختبارك جاهز!", shareTxt: "ابعت هالرابط لأصحابك أو حطه حالة، وشوف مين بيعرفك أكتر:", waMsg: "أنا {n} 😄 عملت اختبار «مين بيعرفني أكتر؟» خليني شوف قديش بتعرفني 👇", waBtn: "ابعت بالواتساب", copy: "نسخ الرابط", copied: "تم النسخ ✓", seeRes: "شوف النتائج والترتيب (احفظ هالرابط إلك)", mine: "اختباراتك:", board: "الترتيب", noPlays: "لسا ما حدا لعب، ابعت الرابط لأصحابك!", yourRes: "نتائج اختبار {n}", plays: "عدد اللي لعبوا: {p}", invite: "{n} عامل اختبار: مين بيعرفني أكتر؟", inviteSub: "جاوب على 10 أسئلة عنه، وشوف ترتيبك بين أصحابه.", play: "يلا نبلّش", checking: "عم نصحّح أجوبتك…", tiers: ["لازم تتعرّف عليه أكتر 😅", "بتعرفه منيح 👍", "صاحب حقيقي! 💪", "بتعرفه أكتر من حاله! 🏆"], makeOwn: "اعمل اختبار عن حالك", challenge: "تحدّى أصحابك", waScore: "جبت {s}/10 باختبار «مين بيعرف {n} أكتر؟» 😎 جرّب إنت:", review: "شوف الأجوبة الصحيحة", bad: "في كلمات غير مسموحة بالاسم.", limit: "جربت كتير، استنى شوي.", notfound: "الاختبار مو موجود أو انتهت مدته.", err: "صار خطأ، جرّب مرة ثانية." } },
  tr: { slug: "beni-ne-kadar-taniyorsun", nav: "Beni ne kadar tanıyorsun?", title: "Beni Ne Kadar Tanıyorsun? Arkadaşlık Testi Oluştur ve Paylaş", h1: "Beni ne kadar tanıyorsun?", desc: "Kendin hakkında 10 soruluk arkadaşlık testi oluştur, linki WhatsApp'tan arkadaşlarına gönder ve seni en iyi kimin tanıdığını canlı sıralamada gör. Ücretsiz, üyeliksiz.", intro: "Kendinle ilgili 10 eğlenceli soruyu cevapla, linki arkadaşlarına gönder; herkes cevaplarını tahmin etmeye çalışsın ve seni en iyi kimin tanıdığı ortaya çıksın.",
    qs: [["En sevdiğin yemek hangisi?", "{n} en çok hangi yemeği sever?", ["Kebap ve ızgara", "Ev yemekleri", "Pizza ve hamburger", "Tatlılar"]], ["En sevdiğin içecek?", "{n} en çok ne içer?", ["Türk kahvesi", "Çay", "Meyve suyu", "Gazlı içecek"]], ["Nereye seyahat etmeyi seversin?", "{n} nereye gitmeyi sever?", ["Deniz kenarı", "Dağ ve doğa", "Büyük şehir", "Mekke ve Medine"]], ["Boş zamanında ne yaparsın?", "{n} boş zamanında ne yapar?", ["Uyurum", "Telefon ve sosyal medya", "Spor ve gezme", "Kitap ya da film"]], ["Seni en çok ne sinirlendirir?", "{n}'i en çok ne sinirlendirir?", ["Geç kalınması", "Yalan", "Gürültü", "Sözümün kesilmesi"]], ["En sevdiğin renk?", "{n}'in en sevdiği renk?", ["Siyah", "Beyaz", "Mavi", "Yeşil"]], ["Sabahçı mısın, gececi mi?", "{n} sabahçı mı, gececi mi?", ["Sabahçıyım", "Gececiyim", "Güne göre değişir", "Hep uyurum 😄"]], ["Bir milyon kazansan ilk ne yaparsın?", "{n} bir milyon kazansa ilk ne yapar?", ["Ev alırım", "Seyahat ederim", "Aileme ve ihtiyacı olana yardım ederim", "İş kurarım"]], ["En sevdiğin hayvan?", "{n}'in en sevdiği hayvan?", ["Kedi", "At", "Kuş", "Hayvanları sevmem"]], ["Bayramda en sevdiğin şey?", "{n} bayramda en çok neyi sever?", ["Aile buluşması", "Bayram harçlığı", "Bayram yemekleri", "Gezmek ve tatil"]]],
    l: { start: "Başla: testini oluştur", yourName: "Adın ne?", yourNameSub: "Arkadaşların testi açınca görecek", namePh: "Adını yaz", nameErr: "En az iki harfli bir isim yaz", next: "İleri", back: "← Geri", saving: "Testin hazırlanıyor…", ready: "Testin hazır!", shareTxt: "Bu linki arkadaşlarına gönder ya da durumuna koy, seni en iyi kim tanıyor görelim:", waMsg: "Ben {n} 😄 «Beni ne kadar tanıyorsun?» testi yaptım, bakalım beni ne kadar tanıyorsun 👇", waBtn: "WhatsApp'tan gönder", copy: "Linki kopyala", copied: "Kopyalandı ✓", seeRes: "Sonuçları ve sıralamayı gör (bu linki sakla)", mine: "Testlerin:", board: "Sıralama", noPlays: "Henüz kimse oynamadı, linki arkadaşlarına gönder!", yourRes: "{n} testinin sonuçları", plays: "Oynayan sayısı: {p}", invite: "{n} bir test hazırladı: Beni ne kadar tanıyorsun?", inviteSub: "Onunla ilgili 10 soruyu cevapla, arkadaşları arasındaki sıranı gör.", play: "Hadi başlayalım", checking: "Cevapların kontrol ediliyor…", tiers: ["Onu biraz daha tanımalısın 😅", "Onu iyi tanıyorsun 👍", "Gerçek bir dost! 💪", "Onu kendisinden iyi tanıyorsun! 🏆"], makeOwn: "Kendi testini oluştur", challenge: "Arkadaşlarına meydan oku", waScore: "«{n}'i ne kadar tanıyorsun?» testinde {s}/10 yaptım 😎 Sen de dene:", review: "Doğru cevapları gör", bad: "İsimde izin verilmeyen kelimeler var.", limit: "Çok denedin, biraz bekle.", notfound: "Test bulunamadı ya da süresi doldu.", err: "Bir hata oldu, tekrar dene." } },
  en: { slug: "how-well-do-you-know-me", nav: "How well do you know me?", title: "How Well Do You Know Me? Create a Friendship Quiz and Share It", h1: "How well do you know me?", desc: "Make a 10-question friendship quiz about yourself, share the link on WhatsApp and see which friend knows you best on a live leaderboard. Free, no sign-up.", intro: "Answer 10 fun questions about yourself, send the link to your friends, and let them guess your answers. The leaderboard shows who knows you best.",
    qs: [["What's your favourite food?", "What's {n}'s favourite food?", ["Grilled meat", "Home cooking", "Pizza and burgers", "Desserts"]], ["What's your favourite drink?", "What's {n}'s favourite drink?", ["Coffee", "Tea", "Juice", "Soft drinks"]], ["Where do you love to travel?", "Where does {n} love to travel?", ["The beach", "Mountains and nature", "A big city", "Makkah and Madinah"]], ["What do you do in your free time?", "What does {n} do in their free time?", ["Sleep", "Phone and social media", "Sports and going out", "Books or movies"]], ["What annoys you the most?", "What annoys {n} the most?", ["People running late", "Lies", "Noise", "Being interrupted"]], ["Your favourite colour?", "{n}'s favourite colour?", ["Black", "White", "Blue", "Green"]], ["Morning person or night owl?", "Is {n} a morning person or a night owl?", ["Morning person", "Night owl", "Depends on the day", "Always sleeping 😄"]], ["If you won a million, what would you do first?", "If {n} won a million, what would they do first?", ["Buy a house", "Travel", "Help family and people in need", "Start a business"]], ["Your favourite animal?", "{n}'s favourite animal?", ["Cats", "Horses", "Birds", "Not an animal person"]], ["What do you love most about Eid?", "What does {n} love most about Eid?", ["Family gatherings", "Eidi money", "Eid food", "Trips and travel"]]],
    l: { start: "Start: make your quiz", yourName: "What's your name?", yourNameSub: "Your friends will see it when they open the quiz", namePh: "Type your name", nameErr: "Type a name of at least two letters", next: "Next", back: "← Back", saving: "Setting up your quiz…", ready: "Your quiz is ready!", shareTxt: "Send this link to your friends or post it on your status and see who knows you best:", waMsg: "It's {n} 😄 I made a «How well do you know me?» quiz, let's see how well you know me 👇", waBtn: "Send on WhatsApp", copy: "Copy link", copied: "Copied ✓", seeRes: "See results and leaderboard (keep this link)", mine: "Your quizzes:", board: "Leaderboard", noPlays: "No one has played yet, send the link to your friends!", yourRes: "Results of {n}'s quiz", plays: "Players: {p}", invite: "{n} made a quiz: How well do you know me?", inviteSub: "Answer 10 questions about them and see where you rank among their friends.", play: "Let's go", checking: "Checking your answers…", tiers: ["You should get to know them better 😅", "You know them well 👍", "A true friend! 💪", "You know them better than they know themselves! 🏆"], makeOwn: "Make a quiz about you", challenge: "Challenge your friends", waScore: "I got {s}/10 on «How well do you know {n}?» 😎 Try it:", review: "See the right answers", bad: "The name has words that aren't allowed.", limit: "Too many tries, wait a little.", notfound: "This quiz doesn't exist or has expired.", err: "Something went wrong, try again." } },
};
const TCT = {
  ar: { slug: "risala-tanfatih-bil-eid", nav: "رسالة بتنفتح يوم العيد", title: "رسالة بتنفتح يوم العيد: اكتب رسالة مقفولة بعدّاد لحد العيد", h1: "رسالة بتنفتح يوم العيد", desc: "اكتب رسالة لحدا بتحبه، وبيوصله رابط مقفول بعدّاد تنازلي، وما بتنفتح الرسالة إلا يوم العيد أو بالتاريخ اللي بتختاره. مفاجأة حلوة للأهل والحبايب.", intro: "اكتب رسالتك واختار يوم فتحها: عيد الفطر، عيد الأضحى، أول رمضان، أو أي تاريخ. اللي بيوصله الرابط بيشوف عدّاد وقفل، وما بيقدر يقرأ الرسالة إلا بالموعد.",
    occ: { fitr: "عيد الفطر", adha: "عيد الأضحى", ramadan: "أول يوم رمضان", newyear: "رأس السنة", date: "تاريخ أختاره" },
    l: { to: "لمين الرسالة؟", toPh: "مثلًا: أمي، سارة، أبو أحمد", from: "منك (اختياري)", fromPh: "اسمك", msg: "رسالتك", msgPh: "اكتب كلامك… رح يضل مقفول لحد الموعد 🔒", when: "إمتى تنفتح؟", go: "اقفل الرسالة وجيبلي الرابط", fill: "اكتب اسم اللي رح توصله ورسالتك.", badDate: "اختار تاريخ صحيح بالمستقبل.", opensOn: "رح تنفتح يوم {d}", done: "انقفلت الرسالة!", waMsg: "عندك رسالة مقفولة مني يا {t} 🔒🎁 بتنفتح بالموعد، شوف العدّاد 👇", waBtn: "ابعتها بالواتساب", copy: "نسخ الرابط", copied: "تم النسخ ✓", another: "اكتب رسالة لحدا تاني", forYou: "رسالة إلى {t}", fromX: "من: {f}", comeBack: "احفظ الرابط وارجع يوم الموعد، الرسالة رح تنفتح لحالها.", u: ["يوم", "ساعة", "دقيقة", "ثانية"], makeOwn: "اكتب رسالة مقفولة لحدا بتحبه", generic: "مناسبة سعيدة", bad: "في كلمات أو روابط غير مسموحة بالرسالة.", limit: "جربت كتير، استنى شوي.", notfound: "الرسالة مو موجودة أو انتهت مدتها.", err: "صار خطأ، جرّب مرة ثانية." } },
  tr: { slug: "bayramda-acilan-mesaj", nav: "Bayramda açılan mesaj", title: "Bayramda Açılan Mesaj: Bayram Gününe Kadar Kilitli Sürpriz Mesaj", h1: "Bayramda açılan mesaj", desc: "Sevdiğin birine mesaj yaz; ona geri sayımlı, kilitli bir link gitsin. Mesaj ancak bayram günü ya da seçtiğin tarihte açılsın. Aile ve sevdiklere güzel bir sürpriz.", intro: "Mesajını yaz ve açılış gününü seç: Ramazan Bayramı, Kurban Bayramı, Ramazan'ın ilk günü ya da istediğin bir tarih. Linki alan kişi sadece geri sayım ve kilit görür; mesaj zamanı gelince açılır.",
    occ: { fitr: "Ramazan Bayramı", adha: "Kurban Bayramı", ramadan: "Ramazan'ın ilk günü", newyear: "Yılbaşı", date: "Tarih seçeceğim" },
    l: { to: "Mesaj kime?", toPh: "Örneğin: Annem, Ayşe, Ahmet abi", from: "Gönderen (isteğe bağlı)", fromPh: "Adın", msg: "Mesajın", msgPh: "Yaz… zamanı gelene kadar kilitli kalacak 🔒", when: "Ne zaman açılsın?", go: "Mesajı kilitle, linki al", fill: "Alıcının adını ve mesajını yaz.", badDate: "Gelecekte geçerli bir tarih seç.", opensOn: "{d} günü açılacak", done: "Mesaj kilitlendi!", waMsg: "Sana kilitli bir mesajım var {t} 🔒🎁 Zamanı gelince açılacak, geri sayıma bak 👇", waBtn: "WhatsApp'tan gönder", copy: "Linki kopyala", copied: "Kopyalandı ✓", another: "Başka birine mesaj yaz", forYou: "{t} için bir mesaj", fromX: "Gönderen: {f}", comeBack: "Linki sakla ve günü gelince tekrar aç; mesaj kendiliğinden açılacak.", u: ["gün", "saat", "dakika", "saniye"], makeOwn: "Sevdiğine kilitli mesaj yaz", generic: "Güzel bir gün", bad: "Mesajda izin verilmeyen kelime ya da link var.", limit: "Çok denedin, biraz bekle.", notfound: "Mesaj bulunamadı ya da süresi doldu.", err: "Bir hata oldu, tekrar dene." } },
  en: { slug: "eid-time-capsule-message", nav: "Message that opens on Eid", title: "Eid Time Capsule: Write a Locked Message That Opens on Eid Day", h1: "A message that opens on Eid", desc: "Write a message to someone you love; they get a locked link with a countdown, and the message only opens on Eid or on the date you choose. A sweet surprise for family and friends.", intro: "Write your message and pick the day it opens: Eid al-Fitr, Eid al-Adha, the first day of Ramadan or any date. Whoever gets the link only sees a lock and a countdown until the moment comes.",
    occ: { fitr: "Eid al-Fitr", adha: "Eid al-Adha", ramadan: "First day of Ramadan", newyear: "New Year", date: "Pick a date" },
    l: { to: "Who is it for?", toPh: "e.g. Mum, Sara, Uncle Ahmed", from: "From (optional)", fromPh: "Your name", msg: "Your message", msgPh: "Write it… it stays locked until the day 🔒", when: "When should it open?", go: "Lock it and get the link", fill: "Write the person's name and your message.", badDate: "Pick a valid future date.", opensOn: "Opens on {d}", done: "Your message is locked!", waMsg: "I have a locked message for you, {t} 🔒🎁 It opens on the day, check the countdown 👇", waBtn: "Send on WhatsApp", copy: "Copy link", copied: "Copied ✓", another: "Write one for someone else", forYou: "A message for {t}", fromX: "From: {f}", comeBack: "Keep the link and come back on the day; the message will open by itself.", u: ["days", "hours", "minutes", "seconds"], makeOwn: "Write a locked message for someone you love", generic: "A happy day", bad: "The message has words or links that aren't allowed.", limit: "Too many tries, wait a little.", notfound: "This message doesn't exist or has expired.", err: "Something went wrong, try again." } },
};
const LANT = {
  ar: { slug: "fanous-ramadan-bismak", nav: "فانوس رمضان باسمك", title: "فانوس رمضان باسمك {gy}: صورة وفيديو متحرك للحالة", h1: "فانوس رمضان باسمك", desc: "اكتب اسمك أو اسم حدا بتحبه، ونرسملك فانوس رمضان مضوي ومتحرك مع الاسم، وحمّله صورة أو فيديو للحالة والستوري. مجاني.", intro: "اكتب الاسم، واختار لون زجاج الفانوس والعبارة، وحمّله صورة أو فيديو قصير متحرك للحالة.", file: "fanous",
    l: { namePh: "اكتب الاسم", phrases: ["رمضان كريم", "مبارك عليكم الشهر", "رمضان يجمعنا"], sub: "كل عام وأنتم بخير", glass: "لون الزجاج", phrase: "العبارة", styles: { gold: "فانوس ذهبي", blue: "زجاج أزرق", green: "زجاج أخضر", red: "زجاج أحمر", street: "حارة رمضانية", table: "سفرة الإفطار" }, loading: "عم نجهّز الفانوس…", bgErr: "ما قدرنا نحمّل الصورة، جرّب كمان مرة.", img: "حمّل صورة", vid: "حمّل فيديو", share: "شارك", rec: "عم نسجّل الفيديو… 7 ثواني", saved: "تم! الفيديو بملف التنزيلات.", noVid: "متصفحك ما بيدعم تسجيل الفيديو، حمّل الصورة.", waMsg: "اعمل فانوس رمضان باسمك 🏮" } },
  tr: { slug: "isme-ozel-ramazan-feneri", nav: "İsme özel Ramazan feneri", title: "İsme Özel Ramazan Feneri {gy}: Hareketli Video ve Resim", h1: "İsme özel Ramazan feneri", desc: "Adını ya da sevdiğin birinin adını yaz; ışıldayan, hareketli bir Ramazan feneri çizelim. Durum ve hikâye için resim ya da video olarak indir. Ücretsiz.", intro: "İsmi yaz, fenerin cam rengini ve sözü seç; resim ya da kısa hareketli video olarak indir.", file: "ramazan-feneri",
    l: { namePh: "İsmi yaz", phrases: ["Hayırlı Ramazanlar", "Ramazan Mübarek", "On bir ayın sultanı"], sub: "Ramazanınız mübarek olsun", glass: "Cam rengi", phrase: "Söz", styles: { gold: "Altın fener", blue: "Mavi cam", green: "Yeşil cam", red: "Kırmızı cam", street: "Ramazan sokağı", table: "İftar sofrası" }, loading: "Fener hazırlanıyor…", bgErr: "Resim yüklenemedi, tekrar dene.", img: "Resim indir", vid: "Video indir", share: "Paylaş", rec: "Video kaydediliyor… 7 saniye", saved: "Tamam! Video indirilenlerde.", noVid: "Tarayıcın video kaydını desteklemiyor, resmi indir.", waMsg: "İsmine özel Ramazan feneri yap 🏮" } },
  en: { slug: "ramadan-lantern-with-name", nav: "Ramadan lantern with your name", title: "Ramadan Lantern With Your Name {gy}: Animated Video and Image", h1: "Ramadan lantern with your name", desc: "Type your name or someone you love, and we'll draw a glowing, animated Ramadan lantern with it. Download it as an image or a short video for your status and stories. Free.", intro: "Type the name, choose the glass colour and the greeting, then download an image or a short animated video.", file: "ramadan-lantern",
    l: { namePh: "Type a name", phrases: ["Ramadan Mubarak", "Ramadan Kareem", "Blessed Ramadan"], sub: "May this month bring you peace", glass: "Glass colour", phrase: "Greeting", styles: { gold: "Golden lantern", blue: "Blue glass", green: "Green glass", red: "Red glass", street: "Ramadan street", table: "Iftar table" }, loading: "Preparing your lantern…", bgErr: "Couldn't load the picture, try again.", img: "Download image", vid: "Download video", share: "Share", rec: "Recording video… 7 seconds", saved: "Done! The video is in your downloads.", noVid: "Your browser can't record video, download the image instead.", waMsg: "Make a Ramadan lantern with your name 🏮" } },
};
const NYJ = JSON.parse(fs.readFileSync(SRC("content", "ny.json"), "utf8"));
const NY_Y = (() => { const d = new Date(); return d.getUTCMonth() >= 10 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); })();
const NY_SEASON = (() => { const m = new Date().getUTCMonth(); return m >= 10 || m === 0; })();
const NYT = {
  ar: { slug: "sanatak-bismak", nav: "سنتك {y} باسمك", title: "توقعات سنة {y} باسمك: بطاقة حظك وأمنياتك للسنة الجديدة", h1: "سنتك {y} باسمك", desc: "اكتب اسمك وشوف شو مخبيتلك سنة {y}: الرزق والحب والشغل والسفر والصحة، مع لقب سنتك ونسبة حظك، بطاقة فخمة تحمّلها صورة أو فيديو للحالة. للتسلية.", intro: "اكتب اسمك أو اسم حدا بتحبه، وبتطلعلك بطاقة سنة {y}: رزقك، قلبك، شغلك، سفراتك وصحتك، مع لقب السنة ونسبة الحظ. نفس الاسم بيطلع نفس النتيجة، فقارنها مع أصحابك!", file: "sanati",
    l: { namePh: "اكتب اسمك", go: "شوف سنتي", style: "الخلفية", styles: { city: "ألعاب نارية", gold: "ذهبي", snow: "ليلة ثلج", sky: "سما ونجوم" }, cats: { rizq: ["💰", "الرزق"], love: ["❤️", "القلب"], work: ["💼", "الشغل والدراسة"], travel: ["✈️", "السفر"], health: ["💪", "الصحة"], surprise: ["🎁", "المفاجأة"] }, year: "سنة {n}", luck: "نسبة الحظ", word: "كلمة سنتك", fun: "للتسلية فقط، والغيب عند الله", loading: "عم نجهّز البطاقة…", bgErr: "ما قدرنا نحمّل الخلفية، البطاقة شغّالة عادي.", img: "حمّل صورة", vid: "حمّل فيديو", share: "شارك", rec: "عم نسجّل الفيديو… 8 ثواني", saved: "تم! الفيديو بملف التنزيلات.", noVid: "متصفحك ما بيدعم تسجيل الفيديو، حمّل الصورة.", needName: "اكتب اسم من حرفين أو أكتر", friend: "هي بطاقة سنة {n} 👀 دورك: اكتب اسمك وشوف سنتك", other: "جرّب اسم صاحبك", waMsg: "شوف شو مخبيتلي سنة {y} 😍✨ اكتب اسمك وشوف سنتك إنت 👇", waFriend: "عملتلك بطاقة سنة {y} باسمك يا {n} 😂✨ شوفها 👇" },
    faqH: "أسئلة عن بطاقة السنة", faq: [["هل التوقعات حقيقية؟", "لا، هي للتسلية والمزاح بين الأصحاب، ومكتوبة على شكل أمنيات حلوة. الغيب ما بيعلمه إلا الله."], ["ليش نفس الاسم بيطلع نفس النتيجة؟", "البطاقة بتنحسب من حروف الاسم، فكل اسم إله بطاقة ثابتة، وهيك بتقدر تقارن سنتك مع سنة أصحابك."], ["كيف حطها حالة واتساب؟", "اكبس «حمّل فيديو» أو «حمّل صورة»، وبعدين افتح الواتساب وحطها من الاستوديو. المقاس جاهز للحالة والستوري."]] },
  tr: { slug: "isme-ozel-yeni-yil-karti", nav: "İsme özel {y} kartı", title: "İsme Özel {y} Kartı: Yeni Yılda Seni Neler Bekliyor?", h1: "İsme özel {y} kartın", desc: "Adını yaz, {y} yılının sana neler getireceğini gör: kazanç, aşk, iş, seyahat ve sağlık, yılın lakabı ve şans yüzdesiyle. Durum için resim ya da video olarak indir. Eğlence amaçlı.", intro: "Adını ya da sevdiğin birinin adını yaz; {y} kartın çıksın: kazancın, kalbin, işin, yolculukların ve sağlığın, yılın lakabı ve şans yüzdesiyle. Aynı isim hep aynı sonucu verir, arkadaşlarınla karşılaştır!", file: "yeni-yil-karti",
    l: { namePh: "Adını yaz", go: "Yılımı göster", style: "Arka plan", styles: { city: "Havai fişek", gold: "Altın", snow: "Karlı gece", sky: "Yıldızlı gök" }, cats: { rizq: ["💰", "Kazanç"], love: ["❤️", "Kalp"], work: ["💼", "İş ve okul"], travel: ["✈️", "Yolculuk"], health: ["💪", "Sağlık"], surprise: ["🎁", "Sürpriz"] }, year: "{n} için yıl", luck: "Şans", word: "Yılın kelimesi", fun: "Sadece eğlence içindir", loading: "Kart hazırlanıyor…", bgErr: "Arka plan yüklenemedi, kart yine çalışıyor.", img: "Resim indir", vid: "Video indir", share: "Paylaş", rec: "Video kaydediliyor… 8 saniye", saved: "Tamam! Video indirilenlerde.", noVid: "Tarayıcın video kaydını desteklemiyor, resmi indir.", needName: "En az iki harfli bir isim yaz", friend: "Bu {n} için {y} kartı 👀 Sıra sende: adını yaz", other: "Arkadaşının adını dene", waMsg: "{y} yılı bana neler getiriyor bak 😍✨ Sen de adını yaz 👇", waFriend: "Sana özel {y} kartı yaptım {n} 😂✨ Bak 👇" },
    faqH: "Yeni yıl kartı hakkında", faq: [["Sonuçlar gerçek mi?", "Hayır, tamamen eğlence içindir ve güzel dilekler şeklinde yazılmıştır."], ["Neden aynı isim hep aynı sonucu veriyor?", "Kart ismin harflerinden hesaplanır; her ismin sabit bir kartı vardır, böylece arkadaşlarınla karşılaştırabilirsin."], ["WhatsApp durumuna nasıl koyarım?", "«Video indir» ya da «Resim indir»e bas, sonra WhatsApp'ta galeriden seç. Boyut durum ve hikâye için hazır."]] },
  en: { slug: "your-new-year-by-name", nav: "Your {y} by name", title: "Your {y} by Name: What Does the New Year Hold for You?", h1: "Your {y} by name", desc: "Type your name and see what {y} has in store: money, love, work, travel and health, plus your title of the year and luck score. Download it as an image or video for your status. Just for fun.", intro: "Type your name or someone you love and get a {y} card: money, heart, work, travel and health, with a title of the year and a luck score. The same name always gives the same card, so compare with friends!", file: "my-new-year",
    l: { namePh: "Type your name", go: "Show my year", style: "Background", styles: { city: "Fireworks", gold: "Gold", snow: "Snowy night", sky: "Starry sky" }, cats: { rizq: ["💰", "Money"], love: ["❤️", "Heart"], work: ["💼", "Work & study"], travel: ["✈️", "Travel"], health: ["💪", "Health"], surprise: ["🎁", "Surprise"] }, year: "{n}'s year", luck: "Luck", word: "Word of the year", fun: "Just for fun", loading: "Preparing your card…", bgErr: "Couldn't load the background, the card still works.", img: "Download image", vid: "Download video", share: "Share", rec: "Recording video… 8 seconds", saved: "Done! The video is in your downloads.", noVid: "Your browser can't record video, download the image instead.", needName: "Type a name of at least two letters", friend: "This is {n}'s {y} card 👀 Your turn: type your name", other: "Try a friend's name", waMsg: "Look what {y} has in store for me 😍✨ Type your name and see yours 👇", waFriend: "I made you a {y} card, {n} 😂✨ Take a look 👇" },
    faqH: "About the new year card", faq: [["Are the predictions real?", "No, they're just for fun and written as kind wishes for the year ahead."], ["Why does the same name give the same result?", "The card is worked out from the letters of the name, so every name has its own fixed card and you can compare with friends."], ["How do I post it as a WhatsApp status?", "Tap «Download video» or «Download image», then add it from your gallery in WhatsApp. It's already sized for status and stories."]] },
};
const RDJ = JSON.parse(fs.readFileSync(SRC("content", "ramadan-days.json"), "utf8"));
const RDAYS = { hub: RDJ.hub, ord: RDJ.ord, days: RDJ.days, slug: (n) => `dua-alyawm-${n}-ramadan` };
const GULF = {
  sh: { slug: "sheila-bismak", nav: "شيلة باسمك", title: "شيلة باسمك بالذكاء الاصطناعي: اكتب شيلة باسم العريس أو أي اسم مجانًا", h1: "شيلة باسمك",
    desc: "اكتب الاسم والمناسبة، ويكتب لك الذكاء الاصطناعي شيلة نبطية جديدة باسمه: شيلة باسم العريس، شيلة تخرج، شيلة مولود، شيلة مدح وترحيب. مع كرت جاهز للسناب.",
    intro: "اكتب اسم الشخص واختر المناسبة، وتطلع لك ثلاث شيلات جديدة باسمه بوزن وقافية، تنسخها أو تحولها كرت فخم للسناب والواتساب.",
    l: { occ: { wedding: "شيلة زواج للعريس", bride: "شيلة زواج للعروس", grad: "شيلة تخرج", baby: "شيلة مولود", madh: "شيلة مدح وفخر", welcome: "شيلة ترحيب بضيف", mother: "شيلة للأم", eid: "شيلة عيد" }, nameL: "الاسم", wait: "عم نكتب الشيلة… (ثواني)", err: "صار خطأ أو الخدمة مشغولة، جرّب بعد شوي.", limit: "خلصت شيلات اليوم (10)، رجاع بكرة.", left: "باقي لك اليوم: {n}", ver: "الشيلة {n}", copy: "نسخ", copied: "تم النسخ", card: "صمّم كرت", shareText: "سويت شيلة باسمه، جرب:" },
    f: { n: "الاسم", nPh: "مثلًا: فهد", occ: "المناسبة", x: "تفاصيل تحب تنذكر (اختياري)", xPh: "مثلًا: اسم أبوه سعد، تخرج من الطب، يحب الخيل", go: "اكتب الشيلة", note: "الكلمات تُكتب جديدة لك بالذكاء الاصطناعي، وقد تحتاج تعديل بسيط. نعطيك الكلمات فقط بدون غناء." },
    faq: [["هل الشيلة جديدة؟", "نعم، تنكتب لك لحظة الطلب باسم الشخص، فما تلقاها في مكان ثاني."], ["هل فيها صوت؟", "لا، نكتب الكلمات وكرت فيه الأبيات، وتقدر تعطيها لمنشد يأديها."], ["كم مرة أقدر أستخدمها؟", "عشر شيلات في اليوم مجانًا."]] },
  az: { slug: "azeema", nav: "عزيمة برابط", title: "عزيمة برابط: اعزم ربعك على قهوة أو عشا أو فطور رمضان بدعوة متحركة", h1: "عزيمة برابط",
    desc: "اعمل عزيمة إلكترونية برابط: دلة تصب القهوة في الفنجال، والموعد والموقع، وزر «أبشر جاي». لعزيمة قهوة أو غدا أو عشا أو مجلس أو فطور رمضان. مجانًا.",
    intro: "اكتب اسمك ونوع العزيمة والموعد والموقع، وابعت الرابط. اللي يفتحه يشوف الدلة تصب له فنجال، وبعدها تفاصيل العزيمة وزر يرد عليك على الواتساب.",
    l: { types: { qahwa: "فنجال قهوة", ghada: "غدا", asha: "عشا", majlis: "جلسة بالمجلس", iftar: "فطور رمضان", suhoor: "سحور رمضان", eid: "غدا العيد" }, hi: "حياك الله", hiName: "حياك الله يا {g}", line: "يتشرف {h} بعزيمتك على {t}", map: "الموقع على الخريطة", yes: "أبشر، جاي", no: "اعذرني", yesMsg: "أبشر، جاي على {t} إن شاء الله", noMsg: "اعذرني، ما أقدر أجي هالمرة، الله يكثر خيرك", own: "سوّ عزيمتك", copied: "تم النسخ", waText: "حياك الله على {t} عندنا ☕", am: "صباحًا", pm: "مساءً", bad: "الرابط ناقص أو انقطع عند النسخ." },
    f: { type: "نوع العزيمة", h: "اسمك (المعزّب)", hPh: "مثلًا: أبو سعد", g: "اسم الضيف (اختياري)", d: "اليوم", tm: "الساعة", p: "المكان", pPh: "مثلًا: الرياض، حي النرجس", m: "رابط خرائط جوجل (اختياري)", ph: "رقم واتسابك للرد (اختياري)", phPh: "مثلًا: 9665xxxxxxxx", n: "ملاحظة (اختياري)", nPh: "مثلًا: لا تتأخر، المفطح جاهز 😄", go: "سوّ الرابط", ready: "العزيمة جاهزة! ابعت الرابط", copy: "نسخ الرابط", wa: "واتساب", open: "جرّبها بنفسك" },
    faq: [["وين تنحفظ العزيمة؟", "كل التفاصيل داخل الرابط نفسه، وما تنحفظ عندنا."], ["كيف يرد علي الضيف؟", "إذا كتبت رقم واتسابك، يطلع له زر «أبشر، جاي» أو «اعذرني» يرسل لك رسالة جاهزة."]] },
  sadu: { slug: "ismak-bil-sadu", nav: "اسمك بالسدو", title: "اسمك بنقشة السدو: تصميم اسم بالنسيج البدوي التراثي مجانًا", h1: "اسمك بنقشة السدو",
    desc: "اكتب اسمك ويطلع منسوجًا بنقشة السدو البدوية التراثية بألوانها الحمراء والسوداء والبيضاء، صورة بروفايل أو خلفية ليوم التأسيس واليوم الوطني. مجانًا.",
    intro: "السدو نسيج الصحراء وذاكرة أهلها. اكتب اسمك، ويطلع منسوجًا بخيوط السدو بين نقوشه التقليدية: المثلثات والعيون والشطرنج.",
    f: { n: "الاسم", nPh: "اكتب الاسم", s: "سطر صغير (اختياري)", sPh: "مثلًا: يوم التأسيس 2027", pal: "الألوان", pals: { classic: "أحمر تقليدي", night: "كحلي وذهبي", green: "أخضر", desert: "رملي" }, size: "المقاس", sizes: { sq: "مربع", poster: "طولي", story: "ستوري" }, save: "حفظ الصورة", share: "مشاركة", shareText: "اسمي بنقشة السدو، جرب اسمك:" },
    faq: [["ما هو السدو؟", "نسيج بدوي تقليدي في الجزيرة العربية، تنسجه النساء من صوف الغنم وشعر الماعز بنقوش هندسية، ومسجل في قائمة اليونسكو للتراث غير المادي."], ["هل الاسم يطلع بالعربي فقط؟", "يطلع بأي لغة، لكن الخط الكوفي العربي أجمل في النسيج."]] },
};
const LTT = {
  ar: { hub: { slug: "adawat-al-lugha", nav: "أدوات اللغة العربية", title: "أدوات اللغة العربية بالذكاء الاصطناعي: إعراب، تشكيل، تدقيق إملائي، إعادة صياغة", h1: "أدوات اللغة العربية", desc: "أدوات مجانية بالذكاء الاصطناعي للطلاب والمعلمين والكتّاب: إعراب الجمل، تشكيل النصوص، التدقيق الإملائي والنحوي، إعادة الصياغة والتلخيص.", intro: "اكتب أو الصق النص، والذكاء الاصطناعي يعربه أو يشكّله أو يصحّحه أو يعيد صياغته خلال ثوانٍ." },
    l: { go: "ابدأ", wait: "عم يشتغل… (ثواني)", err: "صار خطأ أو الخدمة مشغولة، جرّب بعد شوي.", limit: "خلصت محاولات اليوم (30)، رجاع بكرة.", left: "باقي لك اليوم: {n}", copy: "نسخ", copied: "تم النسخ", fixes: "التصحيحات ({n})", noErr: "ما لقينا أخطاء، النص سليم.", ver: "الصيغة {n}", empty: "ما قدرنا نحلل النص، تأكد إنه جملة عربية.", ex: "جرّب:", voweled: "الجملة مشكولة كما قرأناها", disc: "النتيجة من الذكاء الاصطناعي وقد تحتوي أخطاء، فراجعها خصوصًا في الدراسة والامتحانات. النص لا يُحفظ عندنا.", styles: { simple: "بسيط", formal: "رسمي", literary: "أدبي", academic: "أكاديمي", short: "أقصر" } },
    tools: {
      irab: { slug: "iarab-al-jumal", nav: "إعراب الجمل", title: "إعراب الجمل وأبيات الشعر بالذكاء الاصطناعي: أعرب كلمة كلمة مع التشكيل", h1: "إعراب الجمل", desc: "اكتب أي جملة أو بيت شعر بدون تشكيل، فنشكّله تلقائيًا ونعربه كلمة كلمة مع علامة الإعراب والسبب وبحر البيت، بأسلوب الكتب المدرسية. مجانًا للطلاب.", intro: "اكتب الجملة أو بيت الشعر بدون تشكيل (حتى 300 حرف)، فنكتشف التشكيل الصحيح تلقائيًا ونشكّله لك، ثم نعرب كل كلمة: نوعها، حالتها، وعلامة إعرابها، ونذكر بحر البيت.", ph: "اكتب الجملة أو بيت الشعر بدون تشكيل… مثلًا: قفا نبك من ذكرى حبيب ومنزل", max: 300, ex: ["ذهب الطالب إلى المدرسة مبكرا", "قفا نبك من ذكرى حبيب ومنزل بسقط اللوى بين الدخول فحومل", "إذا غامرت في شرف مروم فلا تقنع بما دون النجوم", "إن العلم نور", "لن يضيع جهد المجتهد"], faq: [["هل لازم أكتب التشكيل؟", "لا، اكتب الجملة أو البيت بدون تشكيل، ونحن نكتشف القراءة الصحيحة ونشكّلها، وللشعر نراعي الوزن والقراءة المشهورة للبيت."], ["هل الإعراب دقيق؟", "في أغلب الجمل المدرسية نعم، لكنه من الذكاء الاصطناعي وقد يخطئ في الجمل الطويلة أو المعقدة، فراجعه مع كتابك أو معلمك."], ["هل يعرب الجمل الطويلة والآيات؟", "الأفضل إدخال جملة واحدة في كل مرة (حتى 300 حرف) للحصول على أدق نتيجة."]] },
      tashkeel: { slug: "tashkeel-al-nusus", nav: "تشكيل النصوص", title: "تشكيل النصوص العربية تلقائيًا: شكّل الكلام بالحركات مجانًا", h1: "تشكيل النصوص", desc: "الصق أي نص عربي واحصل عليه مشكولًا بالكامل بالفتحة والضمة والكسرة والشدة والتنوين حسب قواعد النحو، مع زر نسخ. مجانًا.", intro: "الصق النص (حتى 2500 حرف)، ويُرجعه لك مشكولًا بالكامل دون تغيير أي كلمة.", ph: "الصق النص هنا لتشكيله…", max: 2500, ex: ["العلم في الصغر كالنقش على الحجر", "من جد وجد ومن زرع حصد", "اللهم إني أسألك علما نافعا ورزقا طيبا"], faq: [["هل يغيّر الكلمات؟", "لا، يضيف الحركات فقط ويترك النص كما هو."], ["هل يشكّل الشعر والقرآن؟", "يشكّل أي نص عربي، لكن للقرآن الكريم ارجع دائمًا إلى المصحف المعتمد."]] },
      proof: { slug: "tadqiq-imlaei", nav: "التدقيق الإملائي", title: "التدقيق الإملائي والنحوي للعربية: صحّح أخطاء النص مجانًا", h1: "التدقيق الإملائي والنحوي", desc: "صحّح الأخطاء الإملائية والنحوية في النص العربي: الهمزات، التاء المربوطة والهاء، الألف المقصورة والياء، وعلامات الترقيم، مع شرح كل تصحيح.", intro: "الصق النص، فيرجع لك مصحّحًا مع قائمة بكل خطأ وتصحيحه وسببه.", ph: "الصق النص هنا لتدقيقه…", max: 2500, ex: ["انشاء الله رح نلتقي بكره في المدرسه", "ذهبت الى المكتبه و قرات كتابا مفيدا"], faq: [["ماذا يصحح؟", "الإملاء والنحو وعلامات الترقيم، مع الحفاظ على أسلوبك ومعناك."], ["هل يصحح اللهجة العامية؟", "يصحح الإملاء الواضح، لكن الأفضل استعماله مع الفصحى."]] },
      para: { slug: "iadat-siyagha", nav: "إعادة صياغة النص", title: "إعادة صياغة النصوص بالذكاء الاصطناعي: نفس المعنى بكلمات جديدة", h1: "إعادة صياغة النص", desc: "أعد صياغة أي فقرة عربية بثلاث صيغ مختلفة بنفس المعنى: بأسلوب بسيط أو رسمي أو أدبي أو أكاديمي أو أقصر. مفيد للتعبير والأبحاث.", intro: "الصق الفقرة واختر الأسلوب، فتحصل على ثلاث صيغ جديدة بنفس المعنى.", ph: "الصق الفقرة هنا…", max: 2500, styles: true, ex: ["القراءة غذاء العقل، فهي توسّع المدارك وتنمّي الخيال وتزيد المعرفة."], faq: [["هل الصياغة الجديدة أصلية؟", "تُكتب لك لحظة الطلب، لكن راجع دائمًا أن المعنى بقي صحيحًا."]] },
      summary: { slug: "talkhees-al-nusus", nav: "تلخيص النصوص", title: "تلخيص النصوص العربية بالذكاء الاصطناعي مجانًا", h1: "تلخيص النصوص", desc: "الصق مقالًا أو درسًا أو فقرة طويلة، واحصل على ملخص قصير يجمع أهم الأفكار في 3 إلى 5 جمل.", intro: "الصق النص الطويل (حتى 2500 حرف)، فيعطيك ملخصًا بأهم الأفكار.", ph: "الصق النص الطويل هنا…", max: 2500, ex: [], faq: [["هل يضيف معلومات؟", "لا، يلخّص ما في النص فقط."]] },
    } },
  tr: { hub: { slug: "dil-araclari", nav: "Dil araçları", title: "Yapay Zekâ ile Dil Araçları: Yazım Denetimi, Metin Yeniden Yazma, Cümlenin Ögeleri", h1: "Dil araçları", desc: "Öğrenciler ve yazarlar için ücretsiz yapay zekâ araçları: yazım ve dil bilgisi denetimi, metni yeniden yazma, cümlenin ögelerini bulma ve metin özetleme.", intro: "Metni yaz ya da yapıştır; yapay zekâ saniyeler içinde düzeltsin, yeniden yazsın ya da çözümlesin." },
    l: { go: "Başla", wait: "Çalışıyor… (birkaç saniye)", err: "Bir hata oldu ya da hizmet yoğun, biraz sonra tekrar dene.", limit: "Bugünlük hakkın doldu (30), yarın tekrar dene.", left: "Bugün kalan: {n}", copy: "Kopyala", copied: "Kopyalandı", fixes: "Düzeltmeler ({n})", noErr: "Hata bulunamadı, metin doğru.", ver: "Sürüm {n}", empty: "Metin çözümlenemedi, bir Türkçe cümle olduğundan emin ol.", ex: "Dene:", disc: "Sonuç yapay zekâ tarafından üretilir ve hata içerebilir; özellikle ödev ve sınavlarda kontrol et. Metin kaydedilmez.", styles: { simple: "Sade", formal: "Resmî", literary: "Edebî", academic: "Akademik", short: "Daha kısa" } },
    tools: {
      proof: { slug: "yazim-denetimi", nav: "Yazım denetimi", title: "Yazım Denetimi: Türkçe Yazım ve Dil Bilgisi Hatalarını Düzelt (Ücretsiz)", h1: "Türkçe yazım denetimi", desc: "Türkçe metindeki yazım, noktalama ve dil bilgisi hatalarını düzelt: de/da, ki, Türkçe karakterler, kesme işareti; her düzeltmenin nedeniyle birlikte.", intro: "Metni yapıştır; düzeltilmiş hâli ve her hatanın açıklaması gelsin.", ph: "Denetlenecek metni buraya yapıştır…", max: 2500, ex: ["Yarinda okula gidicem ama sende gelirmisin", "Istanbula gittiğimizde herkez çok mutluydu"], faq: [["Neleri düzeltir?", "Yazım, noktalama ve dil bilgisi hatalarını; anlamı ve üslubu korur."]] },
      para: { slug: "metin-yeniden-yazma", nav: "Metin yeniden yazma", title: "Metin Yeniden Yazma: Yapay Zekâ ile Paragraf Değiştirme (Ücretsiz)", h1: "Metin yeniden yazma", desc: "Türkçe bir paragrafı aynı anlamla üç farklı şekilde yeniden yaz: sade, resmî, edebî, akademik ya da daha kısa. Ödev ve yazılar için.", intro: "Paragrafı yapıştır, üslubu seç; aynı anlamda üç yeni metin al.", ph: "Paragrafı buraya yapıştır…", max: 2500, styles: true, ex: ["Kitap okumak insanın hayal gücünü geliştirir ve bilgisini artırır."], faq: [["Anlam değişir mi?", "Hayır, aynı anlam korunur; yine de kontrol etmen iyi olur."]] },
      parse: { slug: "cumlenin-ogeleri", nav: "Cümlenin ögeleri", title: "Cümlenin Ögelerini Bulma: Yüklem, Özne, Nesne, Tümleç (Yapay Zekâ)", h1: "Cümlenin ögelerini bulma", desc: "Türkçe bir cümlenin ögelerini bul: yüklem, özne, belirtili ve belirtisiz nesne, dolaylı tümleç, zarf tümleci, edat tümleci; okulda öğretildiği gibi.", intro: "Cümleyi yaz (300 karaktere kadar); her öge, sorusu ve cümlenin türüyle birlikte gelsin.", ph: "Cümleyi buraya yaz… ör. Ali dün akşam kitabı arkadaşına verdi.", max: 300, ex: ["Ali dün akşam kitabı arkadaşına verdi.", "Kuşlar sabahleyin pencerenin önünde ötüyordu.", "Annem bize güzel bir kek yaptı."], faq: [["Sonuç doğru mu?", "Okul düzeyindeki cümlelerde çoğunlukla doğrudur; yapay zekâ olduğu için kitabınla karşılaştır."]] },
      summary: { slug: "metin-ozetleme", nav: "Metin özetleme", title: "Metin Özetleme: Yapay Zekâ ile Türkçe Özet Çıkarma (Ücretsiz)", h1: "Metin özetleme", desc: "Uzun bir yazıyı, dersi ya da makaleyi yapıştır; en önemli fikirleri 3-5 cümlede toplayan kısa bir özet al.", intro: "Uzun metni yapıştır (2500 karaktere kadar), kısa bir özet gelsin.", ph: "Özetlenecek metni yapıştır…", max: 2500, ex: [], faq: [["Bilgi ekler mi?", "Hayır, yalnızca metindekileri özetler."]] },
    } },
  en: { hub: { slug: "writing-tools", nav: "Writing tools", title: "Free AI Writing Tools: Grammar Checker, Paraphrasing Tool, Summarizer", h1: "Writing tools", desc: "Free AI tools for students and writers: grammar and spelling checker, paraphrasing tool, text summarizer and sentence analyzer.", intro: "Type or paste your text and AI corrects, rewrites, summarizes or analyzes it in seconds." },
    l: { go: "Start", wait: "Working… (a few seconds)", err: "Something went wrong or the service is busy, try again shortly.", limit: "You've used today's 30 tries, come back tomorrow.", left: "Left today: {n}", copy: "Copy", copied: "Copied", fixes: "Corrections ({n})", noErr: "No errors found.", ver: "Version {n}", empty: "Couldn't analyze that, make sure it's an English sentence.", ex: "Try:", disc: "Results come from AI and may contain mistakes; double-check, especially for school work. Your text isn't stored.", styles: { simple: "Simple", formal: "Formal", literary: "Literary", academic: "Academic", short: "Shorter" } },
    tools: {
      proof: { slug: "grammar-checker", nav: "Grammar checker", title: "Free Grammar Checker: Fix Spelling, Grammar and Punctuation", h1: "Grammar checker", desc: "Paste your English text and fix spelling, grammar and punctuation mistakes, with a short explanation for every correction. Free.", intro: "Paste your text; get the corrected version and a list of every fix with the reason.", ph: "Paste your text here…", max: 2500, ex: ["their going to the park tomorow, but me and him doesnt want to go"], faq: [["What does it fix?", "Spelling, grammar and punctuation, keeping your meaning and tone."]] },
      para: { slug: "paraphrasing-tool", nav: "Paraphrasing tool", title: "Free Paraphrasing Tool: Rewrite Text in 3 Different Ways", h1: "Paraphrasing tool", desc: "Rewrite any paragraph in three different ways with the same meaning: simple, formal, literary, academic or shorter. Free.", intro: "Paste a paragraph and pick a style to get three fresh rewrites with the same meaning.", ph: "Paste your paragraph here…", max: 2500, styles: true, ex: ["Reading every day improves your vocabulary and helps you think more clearly."], faq: [["Will the meaning change?", "No, the meaning stays the same, but always give it a quick check."]] },
      summary: { slug: "text-summarizer", nav: "Text summarizer", title: "Free Text Summarizer: Summarize Any Article in Seconds", h1: "Text summarizer", desc: "Paste a long article, lesson or essay and get a short summary of the key points in 3 to 5 sentences. Free.", intro: "Paste long text (up to 2500 characters) and get a short summary.", ph: "Paste the text to summarize…", max: 2500, ex: [], faq: [["Does it add information?", "No, it only summarizes what's in your text."]] },
      parse: { slug: "sentence-analyzer", nav: "Sentence analyzer", title: "Sentence Analyzer: Parts of Speech, Subject, Verb and Object", h1: "Sentence analyzer", desc: "Type an English sentence and see each word's part of speech and role, plus the subject, verb and object. Great for students learning grammar.", intro: "Type a sentence (up to 300 characters) to see the part of speech and role of every word.", ph: "Type a sentence… e.g. The quick brown fox jumps over the lazy dog.", max: 300, ex: ["The quick brown fox jumps over the lazy dog.", "She has been reading that book since Monday."], faq: [["Is it accurate?", "Mostly, for everyday sentences; it's AI, so check tricky cases with your teacher."]] },
    } },
};
const ltFor = (lk) => LTT[INV_HOST[lk]];
const SKY_CITIES = JSON.parse(fs.readFileSync(SRC("content", "sky-cities.json"), "utf8"));
const VT = {
  ar: { slug: "video-templates", nav: "قوالب فيديو", title: "قوالب فيديو بالصور والاسم: عيد ميلاد، زواج، رمضان، حب (مجانًا)", h1: "قوالب فيديو بصورك", desc: "اصنع فيديو للحالة بصورك واسمك من أكثر من 30 قالبًا متحركًا: عيد ميلاد، زواج وحنة، حب، رمضان وعيد، أم وأب، تخرج، مواليد وذكريات. مجانًا ومن دون رفع صورك.", intro: "اختر قالبًا، أضف حتى 6 صور واسمًا وعبارة، ونجهّز لك فيديو متحركًا للحالة والستوري. كل شيء يحدث على جهازك، وصورك لا تُرفع إلى أي مكان.",
    cats: [["all", "الكل"], ["birthday", "عيد ميلاد"], ["wedding", "زواج وخطوبة"], ["love", "حب"], ["ramadan", "رمضان وعيد"], ["family", "عائلة"], ["graduation", "تخرّج"], ["baby", "مواليد"], ["friends", "أصحاب وذكريات"], ["memorial", "ذكرى"]],
    l: { count: "{n} قالبًا", addPhotos: "أضف صورك (حتى 6)", addMore: "{n} من 6، أضف المزيد", remove: "حذف الصورة", title: "الاسم أو العنوان", titlePh: "مثلًا: سارة", sub: "سطر صغير (اختياري)", subPh: "مثلًا: 15 شباط 2027", msg: "العبارة في آخر الفيديو", yourPhoto: "صورتك", make: "صدّر الفيديو", making: "عم نسجّل الفيديو… لا تسكّر الصفحة", done: "الفيديو جاهز", save: "حفظ الفيديو", share: "مشاركة", noRec: "متصفحك لا يدعم تصدير الفيديو، جرّب Chrome على أندرويد أو الكمبيوتر.", privacy: "صورك لا تُرفع إلى أي خادم؛ الفيديو يُصنع بالكامل على جهازك.", pick: "اختر القالب", preview: "المعاينة" },
    stepsH: "كيف تصنع الفيديو؟", steps: ["اختر قالبًا يناسب المناسبة.", "أضف صورك واكتب الاسم والعبارة، أو اضغط «اكتبلي» ليكتبها الذكاء الاصطناعي.", "اضغط «صدّر الفيديو» وانتظر ثواني، ثم احفظه أو شاركه بالواتساب."], faqH: "أسئلة شائعة", faq: [["هل تُرفع صوري إلى الموقع؟", "لا، الفيديو يُصنع داخل متصفحك، والصور لا تخرج من جهازك."], ["ما مدة الفيديو؟", "بين 10 و24 ثانية تقريبًا حسب عدد الصور، وهي مناسبة للحالة والستوري."], ["هل في موسيقى؟", "الفيديو بدون صوت، ويمكنك إضافة الموسيقى التي تحبها من واتساب أو انستغرام عند النشر."]] },
  tr: { slug: "video-sablonlari", nav: "Video şablonları", title: "Fotoğraflı ve İsimli Video Şablonları: Doğum Günü, Düğün, Ramazan (Ücretsiz)", h1: "Fotoğraflarınla video şablonları", desc: "30'dan fazla hareketli şablonla fotoğraflarından ve isminden durum videosu yap: doğum günü, düğün ve kına, aşk, Ramazan ve bayram, anne baba, mezuniyet, bebek ve anılar. Ücretsiz, fotoğrafların yüklenmeden.", intro: "Bir şablon seç, en fazla 6 fotoğraf, isim ve söz ekle; durum ve hikâye için hareketli videonu hazırlayalım. Her şey cihazında olur, fotoğrafların hiçbir yere yüklenmez.",
    cats: [["all", "Tümü"], ["birthday", "Doğum günü"], ["wedding", "Düğün ve nişan"], ["love", "Aşk"], ["ramadan", "Ramazan ve bayram"], ["family", "Aile"], ["graduation", "Mezuniyet"], ["baby", "Bebek"], ["friends", "Arkadaş ve anılar"], ["memorial", "Anma"]],
    l: { count: "{n} şablon", addPhotos: "Fotoğraf ekle (en fazla 6)", addMore: "{n}/6, daha fazla ekle", remove: "Fotoğrafı sil", title: "İsim ya da başlık", titlePh: "ör. Elif", sub: "Küçük satır (isteğe bağlı)", subPh: "ör. 15 Şubat 2027", msg: "Videonun sonundaki söz", yourPhoto: "Fotoğraf", make: "Videoyu oluştur", making: "Video kaydediliyor… sayfayı kapatma", done: "Video hazır", save: "Videoyu kaydet", share: "Paylaş", noRec: "Tarayıcın video dışa aktarmayı desteklemiyor; Android'de ya da bilgisayarda Chrome'u dene.", privacy: "Fotoğrafların hiçbir sunucuya yüklenmez; video tamamen cihazında oluşturulur.", pick: "Şablonu seç", preview: "Önizleme" },
    stepsH: "Nasıl yapılır?", steps: ["Vesileye uygun bir şablon seç.", "Fotoğraflarını ekle, isim ve sözü yaz ya da yapay zekâya yazdır.", "\"Videoyu oluştur\"a bas, birkaç saniye bekle, sonra kaydet ya da WhatsApp'ta paylaş."], faqH: "Sık sorulan sorular", faq: [["Fotoğraflarım siteye yükleniyor mu?", "Hayır, video tarayıcında oluşturulur; fotoğrafların cihazından çıkmaz."], ["Video kaç saniye?", "Fotoğraf sayısına göre yaklaşık 10–24 saniye; durum ve hikâye için uygun."], ["Müzik var mı?", "Video sessizdir; paylaşırken WhatsApp ya da Instagram'dan istediğin müziği ekleyebilirsin."]] },
  en: { slug: "video-templates", nav: "Video templates", title: "Photo Video Templates with Name: Birthday, Wedding, Ramadan, Love (Free)", h1: "Video templates with your photos", desc: "Make a status video from your photos and name with 30+ animated templates: birthday, wedding and henna, love, Ramadan and Eid, mom and dad, graduation, baby and memories. Free, and your photos never get uploaded.", intro: "Pick a template, add up to 6 photos, a name and a line, and we'll make an animated video for your status or story. Everything happens on your device; your photos aren't uploaded anywhere.",
    cats: [["all", "All"], ["birthday", "Birthday"], ["wedding", "Wedding"], ["love", "Love"], ["ramadan", "Ramadan & Eid"], ["family", "Family"], ["graduation", "Graduation"], ["baby", "Baby"], ["friends", "Friends & memories"], ["memorial", "In memory"]],
    l: { count: "{n} templates", addPhotos: "Add photos (up to 6)", addMore: "{n} of 6, add more", remove: "Remove photo", title: "Name or title", titlePh: "e.g. Sarah", sub: "Small line (optional)", subPh: "e.g. Feb 15, 2027", msg: "Closing line", yourPhoto: "Photo", make: "Export video", making: "Recording your video… keep this page open", done: "Your video is ready", save: "Save video", share: "Share", noRec: "Your browser can't export video. Try Chrome on Android or a computer.", privacy: "Your photos are never uploaded; the video is made entirely on your device.", pick: "Pick a template", preview: "Preview" },
    stepsH: "How it works", steps: ["Pick a template that fits the occasion.", "Add your photos and write the name and line, or let AI write it.", "Tap \"Export video\", wait a few seconds, then save it or share it on WhatsApp."], faqH: "FAQ", faq: [["Are my photos uploaded?", "No. The video is made inside your browser and your photos never leave your device."], ["How long is the video?", "About 10–24 seconds depending on the number of photos, made for statuses and stories."], ["Is there music?", "The video is silent, so you can add the music you like in WhatsApp or Instagram when posting."]] },
};
const vtFor = (lk) => VT[INV_HOST[lk]];
const INV = JSON.parse(fs.readFileSync(SRC("content", "invite.json"), "utf8"));
const INV_HOST = { ar: "ar", khaleeji: "ar", tr: "tr", en: "en" };
const NY_SUB = { ar: "بطاقة حظك وأمنياتك للسنة", tr: "Yeni yılda seni neler bekliyor", en: "What the new year holds for you" };
if (NY_SEASON) for (const k of ["ar", "khaleeji", "tr", "en"]) { const h = INV_HOST[k]; if (UX[k] && NYT[h]) UX[k].intents.unshift(["ny", NYT[h].nav.replace("{y}", NY_Y), NY_SUB[h]]); }
for (const k of ["ar", "khaleeji", "tr", "en"]) { const h = INV_HOST[k]; if (UX[k] && LVT[h]) UX[k].intents.splice(NY_SEASON ? 1 : 0, 0, ["lv", LVT[h].nav, LVT[h].sub], ["wd", WDT[h].nav, WDT[h].sub], ["md", MDT[h].nav, MDT[h].sub]); }
for (const k of ["ar", "khaleeji", "tr", "en"]) { const h = INV_HOST[k]; if (UX[k] && IML[h]) { const at = UX[k].intents.findIndex((x) => x[0] === "md") + 1; UX[k].intents.splice(at, 0, ["im_compress", IMT.compress[h].nav, IMT.compress[h].sub], ["im_pdf", IMT.pdf[h].nav, IMT.pdf[h].sub], ["preg", PGT.preg[h].nav, PGT.preg[h].sub]); } }
if (NY_SEASON) for (const k of ["ar", "khaleeji", "tr", "en"]) { const h = INV_HOST[k]; if (UX[k] && CDT[h]) UX[k].intents.unshift(["cd", CDT[h].nav, CDT[h].sub]); }
const invFor = (lk) => INV[INV_HOST[lk]];
const invBase = (lk) => L[INV_HOST[lk]].base;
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
// عدد العبارات في العنوان (يرفع نسبة النقر من نتائج البحث)
const DUA_K = /^(dua|duas$|faraj|anxiety|jobint|children|spouse|sick|dead|parents|rizq|travel|exam|ramadanduas)/;
function boostTitle(lk, k, t, n) {
  if (n < 15 || /\(\d/.test(t)) return t;
  const r = n >= 20 ? Math.floor(n / 10) * 10 : n;
  const lab = lk === "tr" ? `${r}+ ${/Dua/i.test(t) && !/Mesaj/i.test(t) ? "Dua" : /Mesaj/i.test(t) ? "Mesaj" : /Bio|Biyografi/i.test(t) ? "Bio" : "Söz"}` : lk === "en" ? `${r}+ ${(() => { const w = /^[^:]*\bDuas?\b/i.test(t) && !/Messages/i.test(t.split(":")[0]) ? "Duas" : /Wishes/i.test(t) ? "Wishes" : /Messages/i.test(t) ? "Messages" : /Bio/i.test(t) ? "Ideas" : "Quotes"; return t.split(":")[0].includes(w) ? "" : w; })()}`.trim() : `${r} ${DUA_K.test(k) ? "دعاء" : "عبارة"}`;
  const i = t.indexOf(":");
  return i > 0 ? `${t.slice(0, i)} (${lab})${t.slice(i)}` : `${t} (${lab})`;
}
const catUrl = (lk, key) => `${L[lk].base}${C[lk][key].slug}.html`;
const pages = [];
function write(rel, html) {
  const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true });
  if (BASE && rel.endsWith(".html")) html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`);
  fs.writeFileSync(f, html);
}

// صفحات الشروط (عربي/تركي/إنجليزي؛ الخليجي بيستعمل العربي)
const MAIL = CFG.email ? `<a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>` : "";
const LEGAL = {
  ar: {
    about: ["من نحن", `<p>«${esc(CFG.nameAr)}» موقع عربي مستقل يقدّم عبارات وتهاني قصيرة مكتوبة بعناية للمناسبات والمشاعر اليومية: رمضان والأعياد، والجمعة، والصباح والمساء، والحب، والأم والأب، والصداقة، والتخرج وأعياد الميلاد، إضافة إلى مختارات من الشعر العربي الفصيح منسوبة إلى أصحابها.</p>
<p>المحتوى متاح بالعربية الفصحى واللهجة الخليجية، ومعه أقسام بالتركية والإنجليزية، لأن كثيرًا من قرّائنا يعيشون بين أكثر من لغة.</p>
<h2>ماذا نقدّم؟</h2><ul><li>عبارات أصلية يكتبها فريق الموقع ويراجعها قبل النشر.</li><li>أبيات من الشعر العربي القديم مع ذكر الشاعر، ونكتب «يُنسب» حين تكون النسبة غير مؤكدة.</li><li>أدوات مجانية: نسخ العبارة، وصنع صورة أو فيديو للحالة، وبطاقة تهنئة ترسلها برابط، واختبار خفيف.</li></ul>
<h2>كيف نعمل؟</h2><p>كل الأدوات تعمل داخل متصفحك، ولا نطلب منك تسجيلًا. نحدّث المحتوى باستمرار ونضيف مواضيع جديدة قبل المواسم. إن وجدت خطأ في عبارة أو بيت، أو عبارة لها صاحب معروف، فراسلنا لنصحّحها أو ننسبها أو نحذفها.</p>`],
    privacy: ["سياسة الخصوصية", `<p>آخر تحديث: ديسمبر 2026. توضّح هذه الصفحة البيانات التي قد تُجمع عند زيارتك موقع «${esc(CFG.nameAr)}» (${esc(CFG.domain)}) وكيف تُستخدم.</p>
<h2>البيانات التي نجمعها</h2><p>لا نطلب منك إنشاء حساب، ولا نجمع اسمك أو بريدك الإلكتروني أو رقم هاتفك. النصوص التي تكتبها في صانع البطاقات أو بطاقة التهنئة تُعالج داخل متصفحك فقط، وبطاقة التهنئة تُحفظ داخل الرابط نفسه ولا تُرسل إلى خوادمنا.</p>
<h2>ملفات تعريف الارتباط والإعلانات</h2><p>نعرض إعلانات من Google AdSense. تستخدم Google ومورّدون آخرون ملفات تعريف الارتباط (Cookies) لعرض الإعلانات بناءً على زياراتك السابقة لهذا الموقع أو لمواقع أخرى. يتيح استخدام Google لملفات تعريف الارتباط الإعلانية لها ولشركائها عرض إعلانات لك بناءً على زياراتك لمواقعنا و/أو مواقع أخرى على الإنترنت.</p>
<p>يمكنك إيقاف الإعلانات المخصّصة من <a href="https://adssettings.google.com" rel="nofollow">إعدادات الإعلانات في Google</a>، أو إيقاف ملفات تعريف الارتباط لدى مورّدين آخرين عبر <a href="https://www.aboutads.info" rel="nofollow">aboutads.info</a>. لمعرفة المزيد راجع <a href="https://policies.google.com/technologies/ads" rel="nofollow">كيف تستخدم Google ملفات تعريف الارتباط في الإعلانات</a>.</p>
<h2>أداة «اكتبلي»</h2><p>عند استخدام أداة «اكتبلي»، يُرسل النص الذي تكتبه إلى خدمة Google Gemini لتوليد الرسائل، ويُرسل وصف قصير للصورة إلى Cloudflare Workers AI لرسم اللوحة. لا نحفظ هذا النص في موقعنا، لكن مزوّد الخدمة قد يعالجه وفق سياساته، لذلك لا تكتب فيه معلومات حساسة.</p><h2>التخزين المحلي</h2><p>نحفظ في متصفحك بعض التفضيلات فقط، مثل إظهار التشكيل أو الخط المختار للصور، ويمكنك حذفها بمسح بيانات المتصفح.</p>
<h2>الإحصاءات</h2><p>قد نستخدم أدوات إحصاء تعرض أعداد الزيارات بشكل مجمّع، دون التعرّف على هويتك.</p>
<h2>التواصل</h2><p>لأي سؤال عن الخصوصية: ${MAIL || "من صفحة تواصل معنا"}.</p>`],
    terms: ["شروط الاستخدام", `<p>باستخدامك موقع «${esc(CFG.nameAr)}» فإنك توافق على الشروط التالية:</p>
<ul><li>يحق لك نسخ العبارات ومشاركتها للاستخدام الشخصي، كرسائل التهنئة وحالات التواصل الاجتماعي.</li><li>لا يجوز إعادة نشر محتوى الموقع بكميات كبيرة على موقع آخر دون إذن مكتوب.</li><li>الأبيات الشعرية القديمة من التراث العام، وقد نُسبت إلى أصحابها قدر الإمكان.</li><li>أنت مسؤول عن النصوص التي تكتبها في صانع البطاقات وبطاقات التهنئة، ويُمنع استخدامها للإساءة أو الإزعاج.</li><li>نقدّم الموقع كما هو، وقد نعدّل المحتوى أو هذه الشروط في أي وقت.</li></ul>`],
    contact: ["تواصل معنا", `<p>يسعدنا أن نسمع منك: ملاحظة، أو اقتراح عبارة أو موضوع جديد، أو تصحيح خطأ، أو طلب حذف أو نسبة محتوى.</p><p><b>البريد الإلكتروني:</b> ${MAIL || "قريبًا"}</p><p>نردّ عادة خلال يومين إلى ثلاثة أيام عمل.</p>`],
  },
  tr: {
    about: ["Hakkımızda", `<p>${esc(CFG.nameTr)}, özel günler ve günlük duygular için özenle yazılmış kısa sözler ve tebrik mesajları sunan bağımsız bir sitedir: Ramazan ve bayramlar, cuma, günaydın ve iyi geceler, aşk, anne ve baba, dostluk, mezuniyet ve doğum günleri.</p><p>Site Türkçe, Arapça, Körfez Arapçası ve İngilizce bölümlerden oluşur. Sözler ekibimiz tarafından yazılır ve yayından önce gözden geçirilir.</p><h2>Ne sunuyoruz?</h2><ul><li>Özgün kısa sözler ve hazır cevaplar.</li><li>Ücretsiz araçlar: tek dokunuşla kopyalama, durum için resim ve video, linkle gönderilen hareketli tebrik kartı ve kısa bir test.</li></ul><p>Bir hata görürsen ya da sahibi belli bir söz fark edersen bize yaz; düzeltir, kaynak ekler ya da kaldırırız.</p>`],
    privacy: ["Gizlilik politikası", `<p>Son güncelleme: Aralık 2026.</p><h2>Topladığımız veriler</h2><p>Üyelik istemiyoruz; adını, e-postanı veya telefonunu toplamıyoruz. Kart yapıcıya ve tebrik kartına yazdığın metinler yalnızca tarayıcında işlenir; tebrik kartı linkin içinde saklanır ve sunucularımıza gönderilmez.</p><h2>Çerezler ve reklamlar</h2><p>Google AdSense reklamları gösteriyoruz. Google dahil üçüncü taraf sağlayıcılar, bu siteye ve diğer sitelere yaptığın önceki ziyaretlere göre reklam göstermek için çerez kullanır. Google'ın reklam çerezlerini kullanması, Google ve iş ortaklarının bu siteye ve/veya internetteki diğer sitelere yaptığın ziyaretlere göre sana reklam göstermesini sağlar.</p><p>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" rel="nofollow">Google Reklam Ayarları</a> üzerinden kapatabilirsin. Ayrıntılar: <a href="https://policies.google.com/technologies/ads" rel="nofollow">Google reklam politikası</a>.</p><h2>Yapay zekâ aracı</h2><p>"Bana yaz" aracını kullandığında yazdığın metin mesaj üretmek için Google Gemini'ye, resim için kısa bir sahne açıklaması Cloudflare Workers AI'ya gönderilir. Bu metni sitemizde saklamayız; ancak hizmet sağlayıcı kendi politikalarına göre işleyebilir. Hassas bilgi yazma.</p><h2>Yerel depolama</h2><p>Tarayıcında yalnızca bazı tercihleri (ör. resim yazı tipi) saklarız.</p><h2>İletişim</h2><p>${MAIL || "İletişim sayfası"}</p>`],
    terms: ["Kullanım koşulları", `<ul><li>Sözleri kişisel kullanım için (tebrik mesajları, sosyal medya durumları) kopyalayıp paylaşabilirsin.</li><li>Site içeriğinin toplu olarak başka bir sitede yeniden yayımlanması yazılı izin olmadan yasaktır.</li><li>Kart yapıcıda ve tebrik kartlarında yazdığın metinlerden sen sorumlusun; rahatsız etmek veya hakaret için kullanılamaz.</li><li>İçeriği ve bu koşulları istediğimiz zaman güncelleyebiliriz.</li></ul>`],
    contact: ["İletişim", `<p>Görüş, söz önerisi, düzeltme veya kaldırma talebi için bize yaz.</p><p><b>E-posta:</b> ${MAIL || "yakında"}</p><p>Genellikle 2–3 iş günü içinde cevap veririz.</p>`],
  },
  en: {
    about: ["About", `<p>${esc(CFG.nameEn)} is an independent site with short, carefully written quotes and wishes for the moments people want to say something: Ramadan and Eid, Fridays, good morning and good night, love, mothers and fathers, friendship, graduation and birthdays, plus classical Arabic poetry credited to its poets.</p><p>The site has Arabic, Gulf Arabic, Turkish and English sections. Our team writes the quotes and reviews them before publishing.</p><h2>What we offer</h2><ul><li>Original short quotes and ready replies.</li><li>Free tools: one-tap copy, status images and videos, animated greeting cards sent by link, and a short quiz.</li></ul><p>If you spot a mistake or a quote with a known author, write to us and we'll correct it, credit it or remove it.</p>`],
    privacy: ["Privacy policy", `<p>Last updated: December 2026.</p><h2>Data we collect</h2><p>We don't ask you to sign up and we don't collect your name, email or phone number. Text you type into the card maker or greeting cards is processed in your browser only; greeting cards are stored inside the link itself and never sent to our servers.</p><h2>Cookies and ads</h2><p>We show ads from Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the Internet.</p><p>You can opt out of personalized advertising in <a href="https://adssettings.google.com" rel="nofollow">Google Ads Settings</a>, or opt out of other vendors' cookies at <a href="https://www.aboutads.info" rel="nofollow">aboutads.info</a>. More: <a href="https://policies.google.com/technologies/ads" rel="nofollow">how Google uses cookies in advertising</a>.</p><h2>AI writer</h2><p>When you use the AI writer, your text is sent to Google Gemini to generate messages, and a short scene description is sent to Cloudflare Workers AI to paint the artwork. We don't store this text on our site, but the provider may process it under its own policies, so please don't include sensitive information.</p><h2>Local storage</h2><p>We store only a few preferences in your browser, such as your chosen image font.</p><h2>Contact</h2><p>${MAIL || "See our contact page"}</p>`],
    terms: ["Terms of use", `<ul><li>You may copy and share quotes for personal use, such as greetings and social media statuses.</li><li>Republishing the site's content in bulk on another website requires written permission.</li><li>You are responsible for text you write in the card maker and greeting cards; it may not be used to harass or insult anyone.</li><li>We may update the content and these terms at any time.</li></ul>`],
    contact: ["Contact", `<p>We'd love to hear from you: feedback, a quote suggestion, a correction or a removal request.</p><p><b>Email:</b> ${MAIL || "coming soon"}</p><p>We usually reply within 2–3 business days.</p>`],
  },
};
const LEGAL_SLUG = { about: "about", privacy: "privacy", terms: "terms", contact: "contact" };
const legalUrl = (lk, k) => `${L[L[lk].legal || lk].base}${LEGAL_SLUG[k]}.html`;

const FONTS = "https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;600&family=Noto+Serif:wght@500&family=Readex+Pro:wght@400;500;600;700&display=swap";
const I = {
  film: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M10 9l5 3-5 3z"/></svg>',
  font: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19l6-14 6 14M6.5 13.5h7"/><path d="M17 8c1.5 0 3 1 3 3v8"/></svg>',
  pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  hands: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21v-4l-3-4V7.5a1.5 1.5 0 0 1 3 0V12M16 21v-4l3-4V7.5a1.5 1.5 0 0 0-3 0V12"/><path d="M8 12l2.5 2.5M16 12l-2.5 2.5M12 3v3M9.5 4.5l1 1.5M14.5 4.5l-1 1.5"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
  env: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/><path d="M16 3.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  img: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M9 15l2.2-2.6 1.8 2 2.2-2.9L18 15"/><circle cx="10" cy="8" r="1.4"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  feather: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-6 0-12 4-13 12l-3 4"/><path d="M7 16c5 0 9-3 11-8"/><path d="M9 12h6"/></svg>',
  tash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16"/><path d="M8 6l3-2"/><path d="M14 10l3-2"/><circle cx="7" cy="14" r="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S9 9 12 9zm0 0c2-4 6-4 6-1.5S15 9 12 9z"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v3M15.5 4.5h3"/></svg>',
  tree: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-7M12 14l-4-3M12 14l4-3"/><circle cx="12" cy="7" r="4"/><circle cx="6" cy="10" r="2.5"/><circle cx="18" cy="10" r="2.5"/></svg>',
  pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4M4 20l1-4"/></svg>',
  calc: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11v6M8 14h2M12 14h2M8 17h2M12 17h2"/></svg>',
  brush: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c3 0 5-1.5 5-4 0-1.4-1.1-2.5-2.5-2.5S4 14.6 4 16v4z"/><path d="M8.5 13.5 19 3l2 2-10.5 10.5"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
};

// روابط الأقسام الرئيسية (للقائمة، الشريط، والرئيسية)
function linkFor(lk, key) {
  const l = L[lk];
  if (key === "ai") return `${invBase(lk)}${aiFor(lk).slug}.html${lk === "khaleeji" ? "?d=khaleeji" : ""}`;
  if (key === "vt") return `${invBase(lk)}${vtFor(lk).slug}.html`;
  if (key === "zk") return `${invBase(lk)}${zkFor(lk).slug}.html`;
  if (key === "sh" || key === "az" || key === "sadu") return `${invBase(lk) === "/tr/" || invBase(lk) === "/en/" ? "/" : invBase(lk)}${GULF[key].slug}.html`;
  if (key === "lt") return `${invBase(lk)}${ltFor(lk).hub.slug}.html`;
  if (key === "calc") return `${invBase(lk)}${calcFor(lk).hub.slug}.html`;
  if (key === "fq") return FQT[INV_HOST[lk]] ? `${invBase(lk)}${FQT[INV_HOST[lk]].slug}.html` : null;
  if (key === "tc") return TCT[INV_HOST[lk]] ? `${invBase(lk)}${TCT[INV_HOST[lk]].slug}.html` : null;
  if (key.startsWith("im_")) { const m = key.slice(3); return IMT[m] && IMT[m][INV_HOST[lk]] ? `${invBase(lk)}${IMT[m][INV_HOST[lk]].slug}.html` : null; }
  if (key === "preg" || key === "ovu") return PGT[key][INV_HOST[lk]] ? `${invBase(lk)}${PGT[key][INV_HOST[lk]].slug}.html` : null;
  if (key === "cd") return CDT[INV_HOST[lk]] ? `${invBase(lk)}${CDT[INV_HOST[lk]].slug}.html` : null;
  if (key === "lv") return LVT[INV_HOST[lk]] ? `${invBase(lk)}${LVT[INV_HOST[lk]].slug}.html` : null;
  if (key === "md") return MDT[INV_HOST[lk]] ? `${invBase(lk)}${MDT[INV_HOST[lk]].slug}.html` : null;
  if (key === "wd") return WDT[INV_HOST[lk]] && WORDS ? `${invBase(lk)}${WDT[INV_HOST[lk]].slug}.html` : null;
  if (key === "nm") return NMT[INV_HOST[lk]] ? `${invBase(lk)}${NMT[INV_HOST[lk]].hub}.html` : null;
  if (key === "ny") return NYT[INV_HOST[lk]] ? `${invBase(lk)}${NYT[INV_HOST[lk]].slug}.html` : null;
  if (key === "lan") return LANT[INV_HOST[lk]] ? `${invBase(lk)}${LANT[INV_HOST[lk]].slug}.html` : null;
  if (key === "sal") return SAL[INV_HOST[lk]] ? `${invBase(lk)}${SAL[INV_HOST[lk]].hub.slug}.html` : null;
  if (key === "qb") return SAL[INV_HOST[lk]] ? `${invBase(lk)}${SAL[INV_HOST[lk]].qhub.slug}.html` : null;
  if (key === "dr") return DRT[INV_HOST[lk]] ? `${invBase(lk)}${DRT[INV_HOST[lk]].slug}.html` : null;
  if (key === "lat") return INV_HOST[lk] === "ar" ? `/${LAT.slug}.html` : null;
  if (key === "ims") return IMS[INV_HOST[lk]] ? `${invBase(lk)}${IMS[INV_HOST[lk]].hub.slug}.html` : null;
  if (key.startsWith("sc:")) return `${invBase(lk)}${scFor(lk).pages[key.slice(3)].slug}.html`;
  if (key === "gb") return `${invBase(lk)}${gbFor(lk).slug}.html`;
  if (key === "ft") return `${invBase(lk)}${ftFor(lk).slug}.html`;
  if (key === "sc") return `${invBase(lk)}${scFor(lk).pages.secret.slug}.html`;
  if (key === "sky") return `${invBase(lk)}${skyFor(lk).slug}.html`;
  if (key === "kh") return `${invBase(lk)}${khFor(lk).slug}.html`;
  if (key === "inv") return `${invBase(lk)}${invFor(lk).hub.slug}.html`;
  if (key.startsWith("inv:")) { const t = invFor(lk).types[key.slice(4)]; return t ? `${invBase(lk)}${t.slug}.html` : null; }
  if (key === "card") return `${l.base}card.html`;
  if (key === "quiz") return `${l.base}quiz.html`;
  if (key === "maker") return `${l.base}maker.html`;
  if (key === "poetry") return POET_LANGS.includes(lk) ? poetUrl(POETRY.hub.slug) : null;
  if (key === "replies") return REPLIES[lk] ? `${l.base}${REPLIES[lk].hub.slug}.html` : null;
  if (key === "names") return nameHub(lk);
  if (key === "duas") return C[lk].duas ? catUrl(lk, "duas") : C.ar.duas ? catUrl("ar", "duas") : null;
  if (key.startsWith("t:")) { const k = key.slice(2); return C[lk][k] ? catUrl(lk, k) : null; }
  return null;
}
const ICO_FOR = { im_compress: "img", im_resize: "img", im_convert: "img", im_pdf: "img", preg: "calc", ovu: "calc", cd: "moon", lv: "gift", md: "spark", wd: "quiz", nm: "font", ny: "spark", fq: "quiz", tc: "gift", lan: "moon", ims: "moon", sal: "moon", qb: "moon", dr: "spark", lat: "font", sh: "feather", az: "env", sadu: "brush", lt: "pen", calc: "calc", gb: "chat", ft: "tree", sc: "gift", sky: "moon", kh: "brush", vt: "film", zk: "font", ai: "spark", inv: "env", card: "gift", duas: "hands", maker: "img", poetry: "feather", replies: "chat", quiz: "quiz", names: "feather" };
const icoFor = (key) => I[ICO_FOR[key]] || I[key.startsWith("inv") ? "env" : key === "t:kandil" ? "hands" : "feather"];

// أدوات الموقع داخل صفحات المحتوى (حتى يشوفها الزائر الجاي من جوجل)
const TOOLS_H = { ar: ["أدوات مجانية بالموقع", "جرّبها الآن"], tr: ["Sitedeki ücretsiz araçlar", "Hemen dene"], en: ["Free tools on this site", "Try it"] };
const toolsH = (lk) => TOOLS_H[lk] || TOOLS_H.ar;
const TOOL_KEYS = ["cd", "ny", "lv", "wd", "md", "im_compress", "im_pdf", "im_resize", "im_convert", "preg", "ovu", "nm", "fq", "lan", "tc", "ims", "dr", "sal", "qb", "lat", "ai", "sh", "az", "sadu", "lt", "calc", "sc", "gb", "ft", "sky", "kh", "vt", "inv", "card", "zk", "maker", "poetry", "replies"];
function spotKey(k) {
  if (["ramadan", "firstramadan", "ramadanduas", "iftar", "qadr", "shaban"].includes(k)) return "ims";
  if (/^bio/.test(k)) return "zk";
  if (["birthday", "love", "newborn"].includes(k)) return "sky";
  if (["mother", "father", "siblings", "friendship", "eid", "newyear", "ramadan"].includes(k)) return "card";
  if (["wedding", "engagement", "newborn", "graduation", "invtext"].includes(k)) return "inv";
  if (GROUPS.find(([g]) => g === "duas")[1].includes(k) || ["ramadanduas", "kandil", "jumuah"].includes(k)) return "vt";
  return "ai";
}
function spotHtml(lk, k) {
  const key = spotKey(k), it = UX[lk].intents.find(([x]) => x === key) || UX[lk].intents.find(([x]) => x === "ai");
  const u = it && linkFor(lk, it[0]); if (!u) return "";
  return `<a class="spot" data-k="${it[0]}" href="${u}"><span class="ii">${icoFor(it[0])}</span><span class="st"><b>${esc(it[0] === "ai" ? aiFor(lk).nav : it[1])}</b><small>${esc(it[2])}</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>`;
}
function poemSpot(lk) {
  const P = AIPOEM[INV_HOST[lk]]; if (!P) return "";
  return `<a class="spot" data-k="ai" href="${invBase(lk)}${P.slug}.html"><span class="ii">${I.spark}</span><span class="st"><b>${esc(P.h1)}</b><small>${esc(P.intro.split(/[،,.]/)[0])}</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>`;
}
function toolsHtml(lk, skip) {
  const items = UX[lk].intents.filter(([x]) => TOOL_KEYS.includes(x) && x !== skip).map(([x, t, sub]) => { const u = linkFor(lk, x); return u ? `<a class="intent" data-k="${x}" href="${u}"><span class="ii">${icoFor(x)}</span><b>${esc(t)}</b><small>${esc(sub)}</small></a>` : ""; }).join("");
  return items ? `<section class="intents tools"><h2>${esc(toolsH(lk)[0])}</h2><div class="igrid">${items}</div></section>` : "";
}
const ACTIVE_OF = { im_compress: "im_compress", im_resize: "im_resize", im_convert: "im_convert", im_pdf: "im_pdf", preg: "preg", ovu: "ovu", cd: "cd", lv: "lv", md: "md", wd: "wd", nm: "nm", ny: "ny", fq: "fq", tc: "tc", lan: "lan", ims: "ims", sal: "sal", qb: "qb", dr: "dr", lat: "lat", sh: "sh", az: "az", sadu: "sadu", lt: "lt", calc: "calc", gb: "gb", ft: "ft", sc: "sc", sky: "sky", kh: "kh", vt: "vt", zk: "zk", ai: "ai", inv: "invite", card: "card", quiz: "quiz", maker: "maker", poetry: "poetry", replies: "replies", names: "names" };
function menuHtml(lk) {
  const l = L[lk], U = UX[lk], FU = funFor(lk);
  const tools = [...(NY_SEASON && CDT[INV_HOST[lk]] ? [["cd", CDT[INV_HOST[lk]].nav]] : []), ...(NYT[INV_HOST[lk]] ? [["ny", NYT[INV_HOST[lk]].nav.replace("{y}", NY_Y)]] : []), ...(LVT[INV_HOST[lk]] ? [["lv", LVT[INV_HOST[lk]].nav], ["wd", WDT[INV_HOST[lk]].nav], ["md", MDT[INV_HOST[lk]].nav]] : []), ...(IML[INV_HOST[lk]] ? [...Object.keys(IMT).map((m) => [`im_${m}`, IMT[m][INV_HOST[lk]].nav]), ["preg", PGT.preg[INV_HOST[lk]].nav], ["ovu", PGT.ovu[INV_HOST[lk]].nav]] : []), ...(NMT[INV_HOST[lk]] ? [["nm", NMT[INV_HOST[lk]].nav]] : []), ...(FQT[INV_HOST[lk]] ? [["fq", FQT[INV_HOST[lk]].nav], ["lan", LANT[INV_HOST[lk]].nav], ["tc", TCT[INV_HOST[lk]].nav]] : []), ...(IMS[INV_HOST[lk]] ? [["ims", IMS[INV_HOST[lk]].hub.nav.replace("{gy}", "").trim()]] : []), ...(DRT[INV_HOST[lk]] ? [["dr", DRT[INV_HOST[lk]].nav]] : []), ...(SAL[INV_HOST[lk]] ? [["sal", SAL[INV_HOST[lk]].hub.nav], ["qb", SAL[INV_HOST[lk]].qhub.nav]] : []), ...(INV_HOST[lk] === "ar" ? [["lat", LAT.nav]] : []), ["ai", aiFor(lk).h1], ["vt", vtFor(lk).nav], ...(INV_HOST[lk] === "ar" ? [["sh", GULF.sh.nav], ["az", GULF.az.nav], ["sadu", GULF.sadu.nav]] : []), ["lt", ltFor(lk).hub.nav], ["calc", calcFor(lk).hub.nav], ["sc", scFor(lk).pages.secret.nav], ["gb", gbFor(lk).nav], ["sky", skyFor(lk).nav], ["ft", ftFor(lk).nav], ["kh", khFor(lk).nav], ["zk", zkFor(lk).nav], ["inv", invFor(lk).hub.h1], ["card", FU.card.h1], ["maker", l.ui.mk.nav], ["quiz", FU.quiz.nav], ["replies", REPLIES[lk] ? REPLIES[lk].hub.nav : ""], ["poetry", POETRY.hub.nav], ["names", NAMES[NAME_HOST[lk]] ? NAMES[NAME_HOST[lk]].hub.nav : ""]]
    .map(([k, t]) => { const u = linkFor(lk, k); return u && t ? `<a class="mt" href="${u}">${icoFor(k)}<span>${esc(t)}</span></a>` : ""; }).join("");
  const groups = GROUPS.map(([g, ks]) => { const list = ks.filter((k) => C[lk][k]); return list.length ? `<section><h3>${esc(l.ui.groups[g])}</h3><div class="mchips">${list.map((k) => `<a data-c="${k}" href="${catUrl(lk, k)}">${esc(C[lk][k].nav)}</a>`).join("")}</div></section>` : ""; }).join("");
  const poet = POET_LANGS.includes(lk) ? `<section><h3>${esc(U.poetry)}</h3><div class="mchips">${POETRY.themes.map((t) => `<a data-c="${t.color}" href="${poetUrl(t.slug)}">${esc(t.nav || t.h1)}</a>`).join("")}</div></section>` : "";
  const langs = LANGS.map((k) => `<a href="${L[k].base}"${k === lk ? ' aria-current="true"' : ""} lang="${L[k].lang}">${L[k].label}</a>`).join("");
  return `<dialog class="menu" id="menu" aria-label="${esc(U.menu)}"><div class="m-in">
<div class="m-head"><b>${esc(U.menu)}</b><button type="button" class="hbtn" data-close aria-label="${esc(U.close)}">${I.close}</button></div>
${searchBox(l)}
<section><h3>${esc(U.tools)}</h3><div class="mtools">${tools}</div></section>
${groups}${poet}
<section><h3>${esc(U.langs)}</h3><div class="mlangs">${langs}</div></section>
</div></dialog>`;
}

function footerHtml(lk) {
  const l = L[lk], U = UX[lk], FU = funFor(lk);
  const col = (title, links) => links.length ? `<details class="f-col"><summary>${esc(title)}</summary><ul>${links.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul></details>` : "";
  const tools = [...(NY_SEASON && CDT[INV_HOST[lk]] ? [["cd", CDT[INV_HOST[lk]].nav]] : []), ...(NYT[INV_HOST[lk]] ? [["ny", NYT[INV_HOST[lk]].nav.replace("{y}", NY_Y)]] : []), ...(LVT[INV_HOST[lk]] ? [["lv", LVT[INV_HOST[lk]].nav], ["wd", WDT[INV_HOST[lk]].nav], ["md", MDT[INV_HOST[lk]].nav]] : []), ...(IML[INV_HOST[lk]] ? [...Object.keys(IMT).map((m) => [`im_${m}`, IMT[m][INV_HOST[lk]].nav]), ["preg", PGT.preg[INV_HOST[lk]].nav], ["ovu", PGT.ovu[INV_HOST[lk]].nav]] : []), ...(NMT[INV_HOST[lk]] ? [["nm", NMT[INV_HOST[lk]].nav]] : []), ...(FQT[INV_HOST[lk]] ? [["fq", FQT[INV_HOST[lk]].nav], ["lan", LANT[INV_HOST[lk]].nav], ["tc", TCT[INV_HOST[lk]].nav]] : []), ...(IMS[INV_HOST[lk]] ? [["ims", IMS[INV_HOST[lk]].hub.nav.replace("{gy}", "").trim()]] : []), ...(DRT[INV_HOST[lk]] ? [["dr", DRT[INV_HOST[lk]].nav]] : []), ...(SAL[INV_HOST[lk]] ? [["sal", SAL[INV_HOST[lk]].hub.nav], ["qb", SAL[INV_HOST[lk]].qhub.nav]] : []), ...(INV_HOST[lk] === "ar" ? [["lat", LAT.nav]] : []), ["ai", aiFor(lk).h1], ["vt", vtFor(lk).nav], ...(INV_HOST[lk] === "ar" ? [["sh", GULF.sh.nav], ["az", GULF.az.nav], ["sadu", GULF.sadu.nav]] : []), ["lt", ltFor(lk).hub.nav], ["calc", calcFor(lk).hub.nav], ["sc", scFor(lk).pages.secret.nav], ["gb", gbFor(lk).nav], ["sky", skyFor(lk).nav], ["ft", ftFor(lk).nav], ["kh", khFor(lk).nav], ["zk", zkFor(lk).nav], ["inv", invFor(lk).hub.h1], ["card", FU.card.nav], ["maker", l.ui.mk.nav], ["quiz", FU.quiz.nav], ["replies", REPLIES[lk] ? REPLIES[lk].hub.nav : ""]].map(([k, t]) => [linkFor(lk, k), t]).filter(([u, t]) => u && t);
  const groups = GROUPS.map(([g, ks]) => col(l.ui.groups[g], ks.filter((k) => C[lk][k]).map((k) => [catUrl(lk, k), C[lk][k].nav]))).join("");
  const poet = POET_LANGS.includes(lk) ? col(U.poetry, POETRY.themes.map((t) => [poetUrl(t.slug), t.nav])) : "";
  const langs = LANGS.map((k) => `<a href="${L[k].base}"${k === lk ? ' aria-current="true"' : ""} lang="${L[k].lang}">${L[k].label}</a>`).join("");
  return `<footer class="foot"><div class="wrap">
<div class="f-top"><div class="f-brand"><a class="mark fm" href="${l.base}"><img class="logo" src="/favicon.svg?v=${V_ICO}" width="34" height="34" alt=""><span>${esc(l.name)}</span></a><p>${esc(U.tagline)}</p><nav class="f-langs" aria-label="${esc(U.langs)}">${langs}</nav></div>
<div class="f-cols">${col(U.tools, tools)}${groups}${poet}</div></div>
<div class="f-bot"><nav class="fl">${["about", "privacy", "terms", "contact"].map((k) => `<a href="${legalUrl(lk, k)}">${l.ui[k]}</a>`).join("")}${SUP[INV_HOST[lk]] ? `<a href="${L[INV_HOST[lk]].base}${SUP[INV_HOST[lk]].slug}.html">${esc(SUP[INV_HOST[lk]].nav)} ❤️</a>` : ""}</nav><p>© ${new Date().getFullYear()} ${esc(l.name)} · sozkalimat.com</p></div>
</div></footer>`;
}

function dialAlt(lk, k) {
  const o = lk === "ar" ? "khaleeji" : lk === "khaleeji" ? "ar" : null; if (!o || !C[o] || !C[o][k]) return "";
  return `<a class="dial-alt" href="${catUrl(o, k)}">${lk === "ar" ? "نفس العبارات باللهجة الخليجية" : "نفس الموضوع بالفصحى"}: ${esc(C[o][k].nav)}</a>`;
}
function sibsOf(lk, k) {
  const g = GROUPS.find(([, ks]) => ks.includes(k)); if (!g) return "";
  const ks = g[1].filter((x) => C[lk][x]); if (ks.length < 3) return "";
  return `<nav class="sibs" aria-label="${esc(L[lk].ui.groups[g[0]] || "")}">${ks.map((x) => x === k ? `<span aria-current="page">${esc(C[lk][x].nav)}</span>` : `<a data-c="${x}" href="${catUrl(lk, x)}">${esc(C[lk][x].nav)}</a>`).join("")}</nav>`;
}
function layout(lk, { url, title, desc, body, alts, color, schema, active, tash, noindex, extra, noads }) {
  const l = L[lk];
  if (!noindex) pages.push(url);
  const nav = LANGS.map((k) => `<a href="${L[k].base}"${k === lk ? ' aria-current="true"' : ""} lang="${L[k].lang}">${L[k].label}</a>`).join("");
  const hl = alts ? Object.entries(alts).map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${ORIGIN}${u}">`).join("") : "";
  const topics = ORDER.filter((k) => C[lk][k]);
  const U = UX[lk];
  const bar = U.intents.map(([k, t]) => { const u = linkFor(lk, k); if (!u) return ""; const cur = (ACTIVE_OF[k] && ACTIVE_OF[k] === active) || (k.startsWith("t:") && k.slice(2) === active) || (k === "duas" && active === "duas"); return `<a class="pt${k === "ai" ? " hot" : ""}" href="${u}"${cur ? ' aria-current="page"' : ""}>${icoFor(k)}${esc(k === "ai" ? aiFor(lk).nav : t)}</a>`; }).join("");
  const showTash = tash || lk === "ar";
  const K = { dir: l.dir, lang: l.lang, home: `${BASE}${l.base}`, ui: { copied: l.ui.copied, save: l.ui.save, none: l.ui.none, preparing: vidFor(lk)[1], noVideo: vidFor(lk)[2] }, serif: l.serif, domain: SHOWN, colors: COLORS, index: `${BASE}${l.base}search.json`, ai: { ep: CFG.aiEndpoint || "", d: { ar: "fusha", khaleeji: "khaleeji", tr: "tr", en: "en" }[lk], ...AIFILL[INV_HOST[lk]] } };
  return `<!doctype html>
<html lang="${l.lang}" dir="${l.dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${ORIGIN}${url}">${hl}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${ORIGIN}${url}"><meta property="og:site_name" content="${esc(l.name)}"><meta property="og:image" content="${ORIGIN}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ORIGIN}/og-image.png">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#161B26">
${CFG.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(CFG.googleSiteVerification)}">` : ""}${CFG.adsenseClient ? `<meta name="google-adsense-account" content="${esc(CFG.adsenseClient)}">${noads ? "" : `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CFG.adsenseClient)}" crossorigin="anonymous"></script>`}` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/assets/style.css?v=${V_CSS}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head>
<body class="${l.serif}"${color ? ` data-c="${color}"` : ""}${tash ? ' data-tash="on"' : ""}>
<header class="top"><div class="wrap top-in"><button type="button" class="hbtn" data-menu aria-label="${esc(U.menu)}" aria-controls="menu">${I.menu}</button><a class="mark" href="${l.base}"><img class="logo" src="/favicon.svg?v=${V_ICO}" width="34" height="34" alt=""><span>${esc(l.name)}</span></a><div class="hact">${showTash ? `<button type="button" class="tash" data-tash aria-pressed="true" title="إظهار التشكيل أو إخفاؤه">${I.tash}<span>التشكيل</span></button>` : ""}${SUP[INV_HOST[lk]] && active !== "sup" ? `<a class="hbtn hsup" href="${L[INV_HOST[lk]].base}${SUP[INV_HOST[lk]].slug}.html" aria-label="${esc(SUP[INV_HOST[lk]].nav)}">${HEART}</a>` : ""}<button type="button" class="hbtn" data-find aria-label="${esc(U.search)}">${I.search}</button><details class="lsel"><summary aria-label="${esc(U.langs)}">${I.globe}<span>${l.label}</span></summary><nav class="langs" aria-label="Language">${nav}</nav></details></div></div>
<nav class="bar" aria-label="${esc(U.menu)}"><div class="wrap bar-in">${bar}</div></nav></header>
<main class="wrap">${body}</main>
${SUP[INV_HOST[lk]] && active !== "sup" && !noindex ? `<aside class="wrap sup-band"><span class="sb-ic">${HEART}</span><p>${esc(SUP_BAND[INV_HOST[lk]][0])}</p><a href="${L[INV_HOST[lk]].base}${SUP[INV_HOST[lk]].slug}.html">${esc(SUP_BAND[INV_HOST[lk]][1])}</a></aside>` : ""}
${footerHtml(lk)}
<dialog class="img" id="imgdlg"><form method="dialog" class="dlg"><div class="fmt"><button type="button" data-f="story" aria-pressed="true">${l.ui.status}</button><button type="button" data-f="square" aria-pressed="false">${l.ui.square}</button></div>${fontRow(lk)}<canvas id="cv" width="1080" height="1920"></canvas><p class="hint">${l.ui.imgHint}</p><div class="row"><button type="button" class="pri" data-a="save">${l.ui.save}</button><button type="button" class="vid" data-a="video">${I.play}${vidFor(lk)[0]}</button><button value="close">${l.ui.close}</button></div></form></dialog>
${menuHtml(lk)}<button type="button" class="totop" data-totop aria-label="${esc(U.top)}" hidden>${I.up}</button>
<div class="toast" role="status" aria-live="polite"></div>
<script>window.__K=${JSON.stringify(K)}${extra || ""}</script><script src="/assets/app.js?v=${V_APP}" defer></script>
</body></html>`;
}

const acts = (l) => `<div class="acts"><button type="button" data-a="copy">${I.copy}<span>${l.ui.copy}</span></button><button type="button" data-a="img" class="hl">${I.img}<span>${l.ui.image}</span></button><button type="button" data-a="share">${I.share}<span>${l.ui.share}</span></button></div>`;
const quoteHtml = (lk, key, q, i) => `<figure class="q" id="${C[lk][key].slug}-${i + 1}"><blockquote>${esc(q)}</blockquote>${acts(L[lk])}</figure>`;
const verseHtml = (t, v, i) => `<figure class="q v" id="${t.slug}-${i + 1}" data-t="${esc(`${v[0]}\n${v[1]}\n— ${v[2]}`)}"><blockquote><span>${esc(v[0])}</span><span>${esc(v[1])}</span></blockquote><figcaption>${esc(v[2])}</figcaption>${acts(L.ar)}</figure>`;
const searchBox = (l) => `<div class="search" data-search><label class="sbox">${I.search}<input type="search" placeholder="${esc(l.ui.search)}" aria-label="${esc(l.ui.search)}" autocomplete="off" enterkeyhint="search"></label><div class="results" hidden></div></div>`;

const altsFor = (key) => {
  const a = {}; for (const k of LANGS) if (L[k].hreflang && C[k][key]) a[L[k].hreflang] = catUrl(k, key);
  if (Object.keys(a).length < 2) return null;
  a["x-default"] = C.ar[key] ? catUrl("ar", key) : Object.values(a)[0]; return a;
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
  { const U = UX[lk], pg = [];
    const add = (t, u, c, x) => { if (u) pg.push([t, `${BASE}${u}`, U.page, c || "", 1, x || ""]); };
    const IVx = invFor(lk); add(IVx.hub.h1, linkFor(lk, "inv"), "wedding", IVx.nav);
    Object.entries(IVx.types).forEach(([k, t]) => add(t.seo.h1, linkFor(lk, "inv:" + k), "wedding", `${t.label} ${IVx.nav}`));
    add(funFor(lk).card.h1, linkFor(lk, "card"), "birthday"); add(l.ui.mk.h1, linkFor(lk, "maker"), "deep"); add(funFor(lk).quiz.h1, linkFor(lk, "quiz"), "classy");
    cats.forEach((k) => add(C[lk][k].h1, catUrl(lk, k), k, C[lk][k].nav));
    if (REPLIES[lk]) { add(REPLIES[lk].hub.h1, linkFor(lk, "replies"), "friendship"); REPLIES[lk].items.forEach((it) => add(it.h1, `${l.base}${it.slug}.html`, it.color)); }
    if (POET_LANGS.includes(lk)) POETRY.themes.forEach((t) => add(t.h1, poetUrl(t.slug), t.color));
    idx.unshift(...pg); }
  write(path.join(l.base, "search.json"), JSON.stringify(idx));

  // الرئيسية
  const tile = (k) => { const c = C[lk][k]; return `<a class="tile" data-c="${k}" href="${catUrl(lk, k)}"><span class="tn">${esc(c.nav)}</span><span class="tq">${esc(c.quotes[0])}</span><span class="tc">${l.ui.count(c.quotes.length)}</span></a>`; };
  const groups = GROUPS.map(([g, ks]) => { const list = ks.filter((k) => C[lk][k]); return list.length ? `<section class="group"><h2>${esc(l.ui.groups[g])}</h2><div class="tiles">${list.map(tile).join("")}</div></section>` : ""; }).join("");
  const first = cats[0], fq = C[lk][first].quotes[0];
  const site = [{ "@context": "https://schema.org", "@type": "WebSite", name: l.name, alternateName: ["كلمات", "SözKalimat", "sozkalimat.com"], url: `${ORIGIN}${l.base}`, inLanguage: l.lang }, { "@context": "https://schema.org", "@type": "Organization", name: "SözKalimat", url: `${ORIGIN}/`, logo: `${ORIGIN}/icon-512.png` }];
  write(path.join(l.base, "index.html"), layout(lk, { url: l.base, title: l.homeTitle, desc: l.homeDesc, alts: l.hreflang ? homeAlts() : null, schema: site,
    body: `<section class="intro"><h1>${esc(l.homeH1)}</h1><p>${esc(l.homeIntro)} <span class="nb">${l.ui.count(total)}</span></p>${searchBox(l)}
<div class="pop"><span>${esc(UX[lk].popular)}</span>${UX[lk].chips.map(([k, t]) => { const u = linkFor(lk, k); return u ? `<a href="${u}">${esc(t)}</a>` : ""; }).join("")}</div></section>
<section class="intents"><h2>${esc(UX[lk].want)}</h2><div class="igrid">${UX[lk].intents.map(([k, t, sub]) => { const u = linkFor(lk, k); return u ? `<a class="intent" data-k="${k.replace(":", "-")}" href="${u}"><span class="ii">${icoFor(k)}</span><b>${esc(t)}</b><small>${esc(sub)}</small></a>` : ""; }).join("")}</div></section>
${groups.split("</section>")[0]}${groups ? "</section>" : ""}
<section class="qotd" data-qotd data-c="${first}"><h2>${l.ui.qotd}</h2><figure class="q" id="qotd"><blockquote>${esc(fq)}</blockquote>${acts(l)}</figure><a class="qsrc" href="${catUrl(lk, first)}">${esc(C[lk][first].h1)}</a></section>
${groups.split("</section>").slice(1).join("</section>")}
${POET_LANGS.includes(lk) ? `<section class="group poet"><h2>${I.feather}${esc(POETRY.hub.h1)}</h2><div class="ptiles">${POETRY.themes.map((t) => `<a class="ptile" data-c="${t.color}" href="${poetUrl(t.slug)}"><span class="tn">${esc(t.nav)}</span><span class="pv">${esc(t.verses[0][0])}<br>${esc(t.verses[0][1])}</span><span class="tc">${esc(t.verses[0][2])}</span></a>`).join("")}</div></section>` : ""}` }));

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
${toolsHtml(lk, "replies")}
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
      write(url, layout(lk, { url, title: `${fill(N.pageTitle)} | ${l.name}`, desc: fill(N.pageDesc), color: "birthday", active: "names", noindex: !CFG.indexNames,
        schema: { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: H.nav, item: `${ORIGIN}${hubUrl}` }, { "@type": "ListItem", position: 3, name: n, item: `${ORIGIN}${url}` }] },
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hubUrl}">${esc(H.nav)}</a><span aria-hidden="true">/</span><span>${esc(n)}</span></nav>
<section class="hero"><h1>${esc(fill(N.sections.birthday))}</h1><p>${esc(fill(N.pageIntro))}</p><a class="hcta" href="${l.base}maker.html?t=${encodeURIComponent(fill(N.sections.birthday))}">${I.img}${esc(fill(N.makeCta))}</a></section>
${secs}
<nav class="others"><h2>${esc(H.nav)}</h2><div class="nchips">${near}</div></nav>` }));
    }
  }

  // قوالب الفيديو
  if (INV_HOST[lk] === lk) {
    const Vv = VT[lk], u = `${l.base}${Vv.slug}.html`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: Vv.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    write(u, layout(lk, { url: u, title: `${Vv.title} | ${l.name}`, desc: Vv.desc, active: "vt", schema: faqLd, extra: `;window.__VT=${JSON.stringify({ l: Vv.l, lang: INV_HOST[lk], domain: SHOWN })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(Vv.nav)}</span></nav>
<section class="hero"><h1>${esc(Vv.h1)}</h1><p>${esc(Vv.intro)}</p></section>
<section class="vt" data-vt>
<div class="vt-head"><p class="mk-l">${esc(Vv.l.pick)}</p><span class="vt-count"></span></div>
<div class="vt-cats" role="tablist">${Vv.cats.map(([k, t], i) => `<button type="button" role="tab" data-vcat="${k}" aria-selected="${i === 0}">${esc(t)}</button>`).join("")}</div>
<div class="vt-grid"></div>
<div class="vt-ed">
<div class="vt-pv"><p class="mk-l">${esc(Vv.l.preview)}</p><canvas aria-label="${esc(Vv.l.preview)}"></canvas></div>
<div class="vt-form">
<label class="vt-add"><input type="file" name="photos" accept="image/*" multiple hidden>${I.img}<span class="vt-addl">${esc(Vv.l.addPhotos)}</span></label>
<div class="vt-thumbs"></div>
<label class="fld"><span>${esc(Vv.l.title)}</span><input name="title" maxlength="40" placeholder="${esc(Vv.l.titlePh)}" autocomplete="off"></label>
<label class="fld"><span>${esc(Vv.l.sub)}</span><input name="sub" maxlength="40" placeholder="${esc(Vv.l.subPh)}" autocomplete="off"></label>
<label class="fld"><span>${esc(Vv.l.msg)}</span><textarea name="msg" rows="2" maxlength="120"></textarea></label>
${aiFillBtn(lk, "card")}
<button type="button" class="mk-save" data-export>${I.film}<span>${esc(Vv.l.make)}</span></button>
<div class="vt-bar" hidden><i></i></div><p class="vt-st ai-st" hidden></p>
<div class="vt-res" hidden><video controls playsinline loop muted></video><div class="cres-b"><button type="button" data-save>${esc(Vv.l.save)}</button><button type="button" data-share>${esc(Vv.l.share)}</button></div></div>
<p class="ai-priv">${esc(Vv.l.privacy)}</p>
</div></div></section>
<section class="ivinfo"><h2>${esc(Vv.stepsH)}</h2><ol>${Vv.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(Vv.faqH)}</h2>${Vv.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<script src="/assets/vid.js?v=${V_VID}" defer></script>` }));
  }

  // أدوات خليجية (صفحات عربية يستعملها الخليجي)
  if (lk === "ar") {
    const B = l.base, faqLd = (X) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
    const faqH = (X) => `<section class="ivinfo">${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
    const crumb = (X) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.nav)}</span></nav>`;
    { const X = GULF.sh, u = `${B}${X.slug}.html`;
      write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "sh", schema: faqLd(X), extra: `;window.__SH=${JSON.stringify({ l: X.l, ep: CFG.aiEndpoint || "", domain: CFG.domain })}`,
        body: `${crumb(X)}<section class="aihero shero"><div class="aiglow" aria-hidden="true"></div><h1>${I.feather}<span>${esc(X.h1)}</span></h1><p>${esc(X.intro)}</p></section>
<section class="aibox" data-sh>
<label class="sky-f"><b>${esc(X.f.n)}</b><input name="n" maxlength="30" placeholder="${esc(X.f.nPh)}" autocomplete="off"></label>
<p class="mk-l">${esc(X.f.occ)}</p><div class="aichips">${Object.entries(X.l.occ).map(([k, v], i) => `<button type="button" data-occ="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div>
<label class="sky-f"><b>${esc(X.f.x)}</b><input name="x" maxlength="200" placeholder="${esc(X.f.xPh)}" autocomplete="off"></label>
<button type="button" class="aigo" data-go>${I.spark}<span>${esc(X.f.go)}</span></button><p class="ai-left sh-left"></p><p class="ai-st sh-st" hidden></p>
<div class="sh-out" aria-live="polite"></div><p class="ai-priv">${esc(X.f.note)}</p></section>${faqH(X)}${toolsHtml(lk, "sh")}
<dialog class="aidlg" id="shdlg"><div class="aid-in"><canvas width="1080" height="1920"></canvas><div class="row"><button type="button" class="pri" data-save>حفظ الصورة</button><button type="button" data-share>مشاركة</button><button type="button" data-x>${esc(l.ui.close)}</button></div></div></dialog>
<script src="/assets/sheila.js?v=${V_SH}" defer></script>` })); }
    { const X = GULF.az, u = `${B}${X.slug}.html`, view = `${B}z.html`, data = `;window.__AZ=${JSON.stringify({ l: X.l, view, make: u })}`, js = `<script src="/assets/az.js?v=${V_AZ}" defer></script>`, F = X.f;
      const fld = (n, lab, type = "text", ph = "") => `<label class="sky-f"><b>${esc(lab)}</b><input name="${n}" type="${type}"${ph ? ` placeholder="${esc(ph)}"` : ""} autocomplete="off"></label>`;
      write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "az", schema: faqLd(X), extra: data,
        body: `${crumb(X)}<section class="hero hgb"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="sc-mk" data-az-make><p class="mk-l">${esc(F.type)}</p><div class="sc-types">${Object.entries(X.l.types).map(([k, v], i) => `<button type="button" data-az-type="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div>
<div class="sc-two">${fld("h", F.h, "text", F.hPh)}${fld("g", F.g)}</div><div class="sc-two">${fld("d", F.d, "date")}${fld("tm", F.tm, "time")}</div>${fld("p", F.p, "text", F.pPh)}${fld("m", F.m, "url")}${fld("ph", F.ph, "tel", F.phPh)}${fld("n", F.n, "text", F.nPh)}
<button type="button" class="sc-go" data-go>${I.env}<span>${esc(F.go)}</span></button>
<div class="sc-out" hidden><p>${esc(F.ready)}</p><input readonly dir="ltr"><div class="sc-row"><a class="sc-wa" data-wa target="_blank" rel="noopener">${esc(F.wa)}</a><button type="button" data-copy>${esc(F.copy)}</button><a data-open target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;border:1.5px solid var(--night);border-radius:11px;text-decoration:none;color:var(--ink);font:600 14px var(--ui)">${esc(F.open)}</a></div></div></section>${faqH(X)}${toolsHtml(lk, "az")}${js}` }));
      write(view, layout(lk, { url: view, title: `${X.h1} | ${l.name}`, desc: X.desc, noindex: true, extra: data,
        body: `<section class="az-v" data-az-view><div class="az-scene" hidden>
<svg class="az-svg" viewBox="0 0 320 300" aria-hidden="true"><defs><linearGradient id="azg" x1="0" x2="1"><stop offset="0" stop-color="#8A6420"/><stop offset=".45" stop-color="#F6DE97"/><stop offset="1" stop-color="#B8862A"/></linearGradient></defs>
<g class="az-steam"><path d="M228 228c-6-10 6-14 0-24"/><path d="M237 226c-6-10 6-14 0-26"/><path d="M246 228c-6-10 6-14 0-24"/></g>
<path class="az-stream" d="M236 151 C238 185 236 205 236 238"/>
<g class="az-cup"><ellipse class="az-fill" cx="236" cy="240" rx="18" ry="3.2"/><path d="M215 238 L257 238 L250 262 Q236 268 222 262 Z" fill="#FBF4E2" stroke="#B8862A" stroke-width="2"/><path d="M219 246 L253 246" stroke="#B8862A" stroke-width="1.5"/></g>
<g class="az-dallah" fill="url(#azg)" stroke="#6B4A14" stroke-width="2"><path d="M85 130 C55 132 56 200 84 206" fill="none" stroke-width="6" stroke="#B8862A"/><path d="M80 232 C68 200 74 170 95 150 C85 140 88 120 104 112 L121 112 C137 120 140 140 130 150 C151 170 157 200 145 232 Z"/><path d="M135 160 C165 150 180 122 200 100 L207 104 C189 130 173 162 141 176 Z"/><path d="M99 112 L104 92 L121 92 L126 112 Z"/><path d="M104 92 Q112.5 70 121 92 Z"/><circle cx="112.5" cy="68" r="4.5"/><rect x="76" y="230" width="73" height="8" rx="3"/></g></svg>
<article class="az-card"></article></div>
<p class="cbad" hidden>${esc(X.l.bad)} <a href="${u}">${esc(X.l.own)}</a></p></section>${js}` })); }
    { const X = GULF.sadu, u = `${B}${X.slug}.html`, F = X.f;
      write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "sadu", schema: faqLd(X), extra: `;window.__SADU=${JSON.stringify({ sample: "محمد", domain: CFG.domain, shareText: F.shareText })}`,
        body: `${crumb(X)}<section class="hero hsadu"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="sadu" data-sadu><label class="sky-f"><b>${esc(F.n)}</b><input name="n" maxlength="20" placeholder="${esc(F.nPh)}" autocomplete="off" dir="auto"></label>
<div class="sky-stage"><canvas width="1080" height="1080"></canvas></div>
<div class="kh-ctl"><div class="kh-row"><b>${esc(F.pal)}</b><div>${Object.entries(F.pals).map(([k, v], i) => `<button type="button" class="kh-opt" data-o="pal:${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(F.size)}</b><div>${Object.entries(F.sizes).map(([k, v], i) => `<button type="button" class="kh-opt" data-o="size:${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div></div>
<label class="kh-sub"><input name="s" maxlength="40" placeholder="${esc(F.sPh)}" autocomplete="off"></label></div>
<div class="kh-act"><button type="button" data-save>${I.img || ""}${esc(F.save)}</button><button type="button" data-share>${esc(F.share)}</button></div></section>${faqH(X)}${toolsHtml(lk, "sadu")}
<script src="/assets/sadu.js?v=${V_SADU}" defer></script>` })); }
  }

  // أدوات اللغة
  if (INV_HOST[lk] === lk) {
    const X = LTT[lk], Lx = X.l, B = l.base, js = `<script src="/assets/lang.js?v=${V_LT}" defer></script>`, data = `;window.__LT=${JSON.stringify({ l: Lx, lang: lk, ep: CFG.aiEndpoint || "" })}`;
    const cards = (skip) => `<div class="igrid">${Object.values(X.tools).filter((t) => t !== skip).map((t) => `<a class="intent" href="${B}${t.slug}.html"><span class="ii">${I.pen}</span><b>${esc(t.nav)}</b><small>${esc(t.desc.split(/[.،:]/)[0])}</small></a>`).join("")}</div>`;
    write(`${B}${X.hub.slug}.html`, layout(lk, { url: `${B}${X.hub.slug}.html`, title: `${X.hub.title} | ${l.name}`, desc: X.hub.desc, active: "lt",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.hub.nav)}</span></nav><section class="aihero"><div class="aiglow" aria-hidden="true"></div><h1>${I.pen}<span>${esc(X.hub.h1)}</span></h1><p>${esc(X.hub.intro)}</p></section><section class="intents">${cards(null)}</section>${toolsHtml(lk, "lt")}` }));
    for (const [m, T] of Object.entries(X.tools)) {
      const u = `${B}${T.slug}.html`, faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: T.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
      write(u, layout(lk, { url: u, title: `${T.title} | ${l.name}`, desc: T.desc, active: "lt", extra: data, schema: faqLd, tash: m === "tashkeel",
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${B}${X.hub.slug}.html">${esc(X.hub.nav)}</a><span aria-hidden="true">/</span><span>${esc(T.nav)}</span></nav>
<section class="aihero"><div class="aiglow" aria-hidden="true"></div><h1>${I.pen}<span>${esc(T.h1)}</span></h1><p>${esc(T.intro)}</p></section>
<section class="aibox lt" data-lt="${m}">
<label class="aita"><textarea rows="${T.max > 400 ? 7 : 3}" maxlength="${T.max}" placeholder="${esc(T.ph)}" dir="auto"></textarea><span class="lt-count"></span></label>
${T.ex.length ? `<div class="ai-ex"><span>${esc(Lx.ex)}</span>${T.ex.map((x) => `<button type="button" data-ex>${esc(x)}</button>`).join("")}</div>` : ""}
${T.styles ? `<div class="aichips">${Object.entries(Lx.styles).map(([k, v], i) => `<button type="button" data-style="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div>` : ""}
<button type="button" class="aigo" data-go>${I.spark}<span>${esc(Lx.go)}</span></button>
<p class="ai-left lt-left"></p><p class="ai-st lt-st" hidden></p>
<div class="lt-out" aria-live="polite" hidden></div>
<p class="ai-priv">${esc(Lx.disc)}</p>
</section>
<section class="ivinfo">${T.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<section class="intents"><h2>${esc(X.hub.h1)}</h2>${cards(T)}</section>${js}` }));
    }
  }

  // الحاسبات
  if (INV_HOST[lk] === lk) {
    const X = CALC[lk], Lx = X.l, B = l.base, data = `;window.__CALC=${JSON.stringify({ l: Lx, lang: lk })}`, js = `<script src="/assets/calc.js?v=${V_CALC}" defer></script>`;
    const crumb = (name) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${B}${X.hub.slug}.html">${esc(X.hub.nav)}</a><span aria-hidden="true">/</span><span>${esc(name)}</span></nav>`;
    const faqH = (P) => P.faq ? `<section class="ivinfo">${P.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : "";
    const faqLd = (P) => P.faq ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: P.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;
    const DAY = 864e5, now = new Date(), t0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()), th = toHij(t0);
    const cdTarget = (k) => { if (k === "newyear") return Date.UTC(now.getUTCFullYear() + 1, 0, 1); const [m, d] = { ramadan: [9, 1], fitr: [10, 1], adha: [12, 10] }[k]; let ms = fromHij(th.y, m, d); if (ms == null || ms + DAY <= t0) ms = fromHij(th.y + 1, m, d); return ms; };
    const relName = (k) => k.startsWith("sc:") ? scFor(lk).pages[k.slice(3)].nav : (C[lk][k.slice(2)] || {}).nav;
    const rel = (keys) => { const a = keys.map((k) => [linkFor(lk, k), relName(k)]).filter(([u, n]) => u && n); return a.length ? `<nav class="others"><h2>${esc(Lx.related)}</h2><div>${a.map(([u, n]) => `<a href="${u}">${esc(n)}</a>`).join("")}</div></nav>` : ""; };
    const cards = [["age", X.age], ["conv", X.conv], ["bmi", X.bmi], ...Object.entries(X.cd).map(([k, v]) => ["cd", v])];
    const cardsHtml = (skip) => `<div class="igrid">${cards.filter(([, P]) => P !== skip).map(([k, P]) => `<a class="intent" href="${B}${P.slug}.html"><span class="ii">${I.calc}</span><b>${esc(P.nav)}</b></a>`).join("")}</div>`;
    const yrs = X.yr ? { h: Array.from({ length: 16 }, (_, i) => 1440 + i), g: Array.from({ length: 16 }, (_, i) => 2019 + i) } : null;
    const yH = (y) => `${B}${lk === "ar" ? `sana-hijriya-${y}` : `hicri-${y}`}.html`, yG = (y) => `${B}${lk === "ar" ? `sana-${y}-hijri` : `${y}-hicri`}.html`;
    const yearLinks = yrs ? `<nav class="others"><h2>${esc(X.yr.all)}</h2><div>${yrs.h.map((y) => `<a href="${yH(y)}">${y}</a>`).join("")}${yrs.g.map((y) => `<a href="${yG(y)}">${y}</a>`).join("")}</div></nav>` : "";
    // المحور
    write(`${B}${X.hub.slug}.html`, layout(lk, { url: `${B}${X.hub.slug}.html`, title: `${X.hub.title} | ${l.name}`, desc: X.hub.desc, active: "calc",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.hub.nav)}</span></nav>
<section class="hero hcalc"><h1>${esc(X.hub.h1)}</h1><p>${esc(X.hub.intro)}</p></section><section class="intents">${cardsHtml(null)}</section>${IMS[lk] ? spotHtml(lk, "ramadan") : ""}${yearLinks}${toolsHtml(lk, "calc")}` }));
    const page = (P, inner, extraTop = "") => write(`${B}${P.slug}.html`, layout(lk, { url: `${B}${P.slug}.html`, title: `${P.title} | ${l.name}`, desc: P.desc, active: "calc", extra: data, schema: faqLd(P),
      body: `${crumb(P.nav)}<section class="hero hcalc"><h1>${esc(P.h1)}</h1><p>${esc(P.intro)}</p></section>${extraTop}${inner}${faqH(P)}<section class="intents"><h2>${esc(X.hub.h1)}</h2>${cardsHtml(P)}</section>${js}` }));
    const sel = (n, lab) => `<label class="sky-f"><b>${esc(lab)}</b><select name="${n}"></select></label>`;
    page(X.age, `<section class="calc" data-age><div class="sc-types">${Object.entries(Lx.cal).map(([k, v], i) => `<button type="button" data-cal="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div><div class="calc-sel">${sel("d", Lx.d)}${sel("m", Lx.m)}${sel("y", Lx.y)}</div><button type="button" class="sc-go" data-go>${esc(Lx.go)}</button><div class="calc-out" hidden></div></section>`);
    page(X.conv, `<section class="calc" data-conv data-start="g2h"><div class="sc-types">${Object.entries(Lx.dir).map(([k, v], i) => `<button type="button" data-dir="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div><div class="calc-sel">${sel("d", Lx.d)}${sel("m", Lx.m)}${sel("y", Lx.y)}</div><div class="calc-out"></div></section>${yearLinks}`);
    page(X.bmi, `<section class="calc" data-bmi><div class="calc-sel two"><label class="sky-f"><b>${esc(Lx.h)}</b><input name="h" type="number" inputmode="decimal" min="90" max="250" placeholder="170"></label><label class="sky-f"><b>${esc(Lx.w)}</b><input name="w" type="number" inputmode="decimal" min="20" max="350" placeholder="70"></label></div><div class="calc-out" hidden></div><p class="calc-note">${esc(Lx.bmiNote)}</p></section>`);
    for (const [k, P0] of Object.entries(X.cd)) {
      const tg = cdTarget(k), hy = toHij(tg).y, gy = new Date(tg).getUTCFullYear(), P = { ...P0, title: P0.title.replace("{hy}", hy).replace("{gy}", gy), desc: "", intro: "" };
      const ev = P0.ev.replace("{hy}", hy).replace("{gy}", gy);
      P.intro = k === "newyear" ? X.cdIntroNY.replace("{d}", grgLong(lk, tg)) : X.cdIntro.replace("{ev}", ev).replace("{d}", grgLong(lk, tg)).replace("{h}", hijLong(lk, tg));
      P.desc = `${P.intro} ${k === "newyear" ? "" : X.cdSight}`.trim();
      page(P, `<section class="cd" data-cd="${k}"><div class="cd-box"></div><p class="cd-meta"><span>${esc(Lx.cdDate)}:</span> <b class="cd-date"></b><br><span class="cd-hdate"></span></p>${k === "newyear" ? "" : `<p class="calc-note">${esc(X.cdSight)}</p>`}</section>${k === "ramadan" && IMS[lk] ? spotHtml(lk, "ramadan") : ""}${rel(P0.t)}`);
    }
    // صفحات السنوات
    if (yrs) {
      const Y = X.yr, td = (ms) => grgLong(lk, ms);
      for (const y of yrs.h) {
        const st0 = fromHij(y, 1, 1), en = fromHij(y + 1, 1, 1) - DAY, rows = Array.from({ length: 12 }, (_, i) => { const a = fromHij(y, i + 1, 1), b = i < 11 ? fromHij(y, i + 2, 1) : fromHij(y + 1, 1, 1); return [hijMonth(lk, i + 1), td(a), Math.round((b - a) / DAY)]; });
        const gyrs = [...new Set([new Date(st0).getUTCFullYear(), new Date(en).getUTCFullYear()])].join(lk === "ar" ? " و" : "-");
        const P = { slug: yH(y).slice(B.length, -5), nav: String(y), title: Y.hTitle.replace(/\{y\}/g, y), h1: Y.hH1.replace("{y}", y), intro: Y.hIntro.replace("{y}", y).replace("{a}", td(st0)).replace("{b}", td(en)).replace("{g}", gyrs) }; P.desc = P.intro;
        const evs = `<h2>${esc(Y.events.replace("{y}", y))}</h2><ul class="calc-list">${Y.ev.map(([md, n]) => { const [m, d] = md.split("/").map(Number), ms = fromHij(y, m, d); return `<li><span>${esc(n)}</span><b>${esc(td(ms))}</b></li>`; }).join("")}</ul>`;
        page(P, `<section class="calc"><table class="calc-t"><thead><tr>${Y.th.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>${evs}<p class="calc-note">${esc(Lx.convNote)}</p><nav class="sibs">${y > 1440 ? `<a href="${yH(y - 1)}">${esc(Y.prev)}: ${y - 1}</a>` : ""}<a href="${B}${X.conv.slug}.html">${esc(X.conv.nav)}</a>${y < 1455 ? `<a href="${yH(y + 1)}">${esc(Y.next)}: ${y + 1}</a>` : ""}</nav></section>`);
      }
      for (const y of yrs.g) {
        const a = Date.UTC(y, 0, 1), b = Date.UTC(y, 11, 31), hys = [...new Set([toHij(a).y, toHij(b).y])].join(lk === "ar" ? " و" : "-");
        const P = { slug: yG(y).slice(B.length, -5), nav: String(y), title: Y.gTitle.replace(/\{y\}/g, y), h1: Y.gH1.replace("{y}", y), intro: Y.gIntro.replace(/\{y\}/g, y).replace("{a}", td(a)).replace("{ha}", hijLong(lk, a)).replace("{b}", td(b)).replace("{hb}", hijLong(lk, b)).replace("{h}", hys) }; P.desc = P.intro;
        const gm = (i) => new Intl.DateTimeFormat(`${lk}-u-nu-latn`, { timeZone: "UTC", month: "long" }).format(new Date(Date.UTC(y, i, 1)));
        const evl = []; for (const hy0 of [toHij(a).y, toHij(a).y + 1]) for (const [md, n] of Y.ev) { const [m, d] = md.split("/").map(Number), ms = fromHij(hy0, m, d); if (ms != null && ms >= a && ms <= b) evl.push([ms, n]); }
        page(P, `<section class="calc"><table class="calc-t"><thead><tr>${Y.gth.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: 12 }, (_, i) => `<tr><td>${esc(gm(i))}</td><td>${esc(hijLong(lk, Date.UTC(y, i, 1)))}</td></tr>`).join("")}</tbody></table><h2>${esc(Y.events.replace("{y}", y))}</h2><ul class="calc-list">${evl.sort((p, q) => p[0] - q[0]).map(([ms, n]) => `<li><span>${esc(n)}</span><b>${esc(td(ms))}</b></li>`).join("")}</ul><p class="calc-note">${esc(Lx.convNote)}</p><nav class="sibs">${y > 2019 ? `<a href="${yG(y - 1)}">${esc(Y.prev)}: ${y - 1}</a>` : ""}<a href="${B}${X.conv.slug}.html">${esc(X.conv.nav)}</a>${y < 2034 ? `<a href="${yG(y + 1)}">${esc(Y.next)}: ${y + 1}</a>` : ""}</nav></section>`);
      }
    }
  }

  // البطاقة الجماعية
  if (INV_HOST[lk] === lk) {
    const X = GBT[lk], u = `${l.base}${X.slug}.html`, view = `${l.base}g.html`;
    const data = `;window.__GB=${JSON.stringify({ l: X.l, occ: X.occ, lang: lk, view, ep: CFG.aiEndpoint || "" })}`, js = `<script src="/assets/gb.js?v=${V_GB}" defer></script>`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "gb", schema: faqLd, extra: data,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.nav)}</span></nav>
<section class="hero hgb"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="sc-mk" data-gb-make data-occ="birthday">
<label class="sky-f"><b>${esc(X.f.to)}</b><input name="to" maxlength="40" placeholder="${esc(X.f.toPh)}" autocomplete="off"></label>
<p class="mk-l">${esc(X.f.occ)}</p><div class="sc-types">${Object.entries(X.occ).map(([k, o], i) => `<button type="button" data-gb-occ="${k}" aria-pressed="${!i}">${esc(o.label)}</button>`).join("")}</div>
<label class="sky-f"><b>${esc(X.f.title)}</b><input name="title" maxlength="80" autocomplete="off"></label>
<label class="sky-f"><b>${esc(X.f.from)}</b><input name="from" maxlength="40" placeholder="${esc(X.f.fromPh)}" autocomplete="off"></label>
<button type="button" class="sc-go" data-gb-go>${I.chat || ""}<span>${esc(X.l.go)}</span></button><p class="gb-st" hidden></p>
<div class="sc-out gb-out" hidden>
<label class="sky-f"><b>${esc(X.l.friends)}</b><span class="gb-lk"><input readonly dir="ltr" data-gb-friends><button type="button" data-gb-copy>${esc(X.l.copy)}</button></span></label>
<a class="sc-go gb-wa" data-gb-wa target="_blank" rel="noopener">${esc(X.l.wa)}</a>
<label class="sky-f"><b>${esc(X.l.own)}</b><span class="gb-lk"><input readonly dir="ltr" data-gb-own><button type="button" data-gb-copy>${esc(X.l.copy)}</button></span></label>
<a class="sc-prev" data-gb-open>${esc(X.l.open)}</a></div>
</section>
<section class="ivinfo"><h2>${esc(X.stepsH)}</h2><ol>${X.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(X.faqH)}</h2>${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${toolsHtml(lk, "gb")}
${js}` }));
    write(view, layout(lk, { url: view, title: `${X.h1} | ${l.name}`, desc: X.desc, noindex: true, noads: true, extra: data,
      body: `<section class="gb-v" data-gb-view>
<div class="gb-main" hidden>
<header class="gb-head"><h1></h1><p class="gb-sub"></p></header>
<p class="gb-own ft-shared" hidden>${esc(X.l.ownNote)}</p>
<div class="gb-wall"></div>
<div class="gb-form"><h2>${esc(X.l.write)}</h2><input maxlength="30" placeholder="${esc(X.l.namePh)}"><textarea rows="3" maxlength="300" placeholder="${esc(X.l.msgPh)}"></textarea>
<div class="gb-cols">${["sun", "rose", "mint", "sky", "lav", "peach"].map((c) => `<button type="button" data-gb-c="${c}" aria-pressed="false" aria-label="${c}"></button>`).join("")}</div>
<button type="button" class="sc-go" data-gb-add>${esc(X.l.add)}</button><p class="gb-st" hidden></p><p class="gb-rules">${esc(X.l.rules)}</p></div>
<div class="gb-after" hidden><button type="button" class="sc-go" data-gb-share>${esc(X.l.share)}</button><a class="sc-prev" href="${u}">${esc(X.l.another)}</a></div>
</div>
<p class="cbad gb-bad" hidden>${esc(X.l.bad)} <a href="${u}">${esc(X.l.another)}</a></p>
</section>${js}` }));
  }

  // شجرة العائلة
  if (INV_HOST[lk] === lk) {
    const X = FTT[lk], u = `${l.base}${X.slug}.html`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const TH = { parch: ["#FBF4E2", "#6B4423"], navy: ["#16244A", "#E9C46A"], emerald: ["#0F4A3A", "#E2B556"], rose: ["#FFF3F1", "#A0525E"] };
    write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "ft", schema: faqLd, extra: `;window.__FT=${JSON.stringify({ l: X.l, sample: X.sample, domain: CFG.domain, lang: lk, ep: CFG.aiEndpoint || "" })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.nav)}</span></nav>
<section class="hero hft"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="ft" data-ft>
<p class="ft-shared" hidden>${esc(X.shared)}</p>
<div class="sky-form"><label class="sky-f sky-wide"><b>${esc(X.fTitle)}</b><input type="text" data-ft-title maxlength="50" dir="auto"></label><label class="sky-f sky-wide"><b>${esc(X.fSub)}</b><input type="text" data-ft-sub maxlength="60" placeholder="${esc(X.subPh)}" dir="auto"></label></div>
<div class="ft-edw"><div class="ft-eh"><b>${esc(X.edH)}</b><span data-ft-count></span><button type="button" data-ft-clear>${esc(X.clear)}</button></div><p class="ft-hint">${esc(X.edHint)}</p><div class="ft-ed" data-ft-ed></div></div>
<div class="sky-stage"><canvas data-ft-cv width="1080" height="1350"></canvas></div>
<div class="kh-ctl">
<div class="kh-row"><b>${esc(X.layoutH)}</b><div>${Object.entries(X.layouts).map(([k, t], i) => `<button type="button" class="kh-opt" data-ft-opt="layout:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
<div class="kh-row ft-bgrow"><b>${esc(X.bgH)}</b><div>${Object.entries(X.bgs).map(([k, t], i) => `<button type="button" class="kh-opt" data-ft-opt="bg:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div><button type="button" class="kh-trb" data-ft-fresh>${I.spark || ""}${esc(X.fresh)}</button><p class="kh-note" data-ft-bgst hidden></p></div>
<div class="kh-row ft-colrow" hidden><b>${esc(X.colorH)}</b><div>${Object.entries(TH).map(([k, [a, b]], i) => `<button type="button" class="kh-sw" data-ft-opt="theme:${k}" aria-pressed="${!i}" aria-label="${k}" style="background:linear-gradient(135deg,${a} 55%,${b} 55%)"></button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.sizeH)}</b><div>${Object.entries(X.sizes).map(([k, t], i) => `<button type="button" class="kh-opt" data-ft-opt="size:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
</div>
<div class="kh-act"><button type="button" data-ft-save>${I.img || ""}${esc(X.save)}</button><button type="button" data-ft-link>${esc(X.link)}</button></div>
</section>
<section class="ivinfo"><h2>${esc(X.stepsH)}</h2><ol>${X.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(X.faqH)}</h2>${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${toolsHtml(lk, "ft")}
<script src="/assets/ft.js?v=${V_FT}" defer></script>` }));
  }

  // رسالة سرّية بالخدش
  if (INV_HOST[lk] === lk) {
    const X = SCR[lk], view = `${l.base}s.html`;
    const data = `;window.__SC=${JSON.stringify({ l: X.l, types: X.types, lang: lk, dir: l.dir, view })}`;
    const scJs = `<script src="/assets/sc.js?v=${V_SC}" defer></script>`;
    for (const P of Object.values(X.pages)) {
      const u = `${l.base}${P.slug}.html`, others = Object.values(X.pages).filter((x) => x !== P);
      const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
      write(u, layout(lk, { url: u, title: `${P.title} | ${l.name}`, desc: P.desc, active: "sc", schema: faqLd, extra: data,
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(P.nav)}</span></nav>
<section class="hero hsc"><h1>${esc(P.h1)}</h1><p>${esc(P.intro)}</p></section>
<nav class="sibs">${Object.values(X.pages).map((x) => x === P ? `<span aria-current="page">${esc(x.nav)}</span>` : `<a href="${l.base}${x.slug}.html">${esc(x.nav)}</a>`).join("")}</nav>
<section class="sc-mk" data-sc-make data-type="${P.type}">
<p class="mk-l">${esc(X.f.type)}</p><div class="sc-types">${Object.entries(X.types).map(([k, t]) => `<button type="button" data-sc-type="${k}" aria-pressed="${k === P.type}">${esc(t.label)}</button>`).join("")}</div>
<div class="sc-two"><label class="sky-f"><b>${esc(X.f.a)}</b><input name="a" maxlength="40" autocomplete="off"></label><label class="sky-f"><b>${esc(X.f.f)}</b><input name="f" maxlength="40" autocomplete="off"></label></div>
<label class="sky-f"><b>${esc(X.f.q)}</b><input name="q" maxlength="120" autocomplete="off"></label>
<div class="sc-gen" hidden><p class="mk-l">${esc(X.f.g)}</p><div class="sc-types"><button type="button" data-sc-g="boy" aria-pressed="true">${esc(X.l.boy)}</button><button type="button" data-sc-g="girl" aria-pressed="false">${esc(X.l.girl)}</button></div></div>
<label class="sky-f sc-amt" hidden><b>${esc(X.f.m)}</b><input name="m" maxlength="40" autocomplete="off"></label>
<label class="sky-f sc-sec"><b>${esc(X.f.s)}</b><textarea name="s" rows="3" maxlength="400"></textarea></label>
<button type="button" class="sc-go" data-sc-go>${I.gift || ""}<span>${esc(X.l.gen)}</span></button>
<div class="sc-out" hidden><p>${esc(X.l.ready)}</p><input readonly dir="ltr"><div class="sc-row"><a class="sc-wa" data-sc-wa target="_blank" rel="noopener">${esc(X.l.wa)}</a><button type="button" data-sc-copy>${esc(X.l.copy)}</button><button type="button" data-sc-share>${esc(X.l.share)}</button></div><a class="sc-prev" data-sc-open target="_blank" rel="noopener">${esc(X.l.preview)}</a></div>
</section>
<section class="ivinfo"><h2>${esc(X.stepsH)}</h2><ol>${X.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(X.faqH)}</h2>${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${toolsHtml(lk, "sc")}
${scJs}` }));
    }
    write(view, layout(lk, { url: view, title: `${X.pages.secret.h1} | ${l.name}`, desc: X.pages.secret.desc, noindex: true, extra: data,
      body: `<section class="sc-v" data-sc-view>
<article class="sc-card" hidden><div class="sc-meta"><span class="sc-to"></span><span class="sc-from"></span></div><p class="sc-q"></p>
<div class="sc-box"><div class="sc-reveal"></div><canvas class="sc-foil"></canvas></div>
<button type="button" class="sc-all" data-sc-all>${esc(X.l.all)}</button></article>
<div class="sc-after" hidden><a class="sc-go" href="${l.base}${X.pages.secret.slug}.html">${esc(X.l.reply)}</a><a class="sc-prev" href="${l.base}${X.pages.eid.slug}.html">${esc(X.pages.eid.nav)}</a></div>
<p class="cbad sc-bad" hidden>${esc(X.l.bad)} <a href="${l.base}${X.pages.secret.slug}.html">${esc(X.l.own)}</a></p>
</section>${scJs}` }));
  }

  // سماء ليلة ميلادك
  if (INV_HOST[lk] === lk) {
    const X = SKYT[lk], u = `${l.base}${X.slug}.html`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const TH = { navy: ["#0A1430", "#D9B25A"], black: ["#050608", "#FFFFFF"], ivory: ["#F4EEDF", "#14254F"], rose: ["#2A1220", "#E8B49A"], emerald: ["#06231C", "#D9B25A"] };
    const defCity = Math.max(0, SKY_CITIES.findIndex((c) => c[2] === { ar: "Damascus", tr: "Istanbul", en: "London" }[lk]));
    write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "sky", schema: faqLd, extra: `;window.__SKY=${JSON.stringify({ lang: lk, data: `/assets/sky.json?v=${V_SKYD}`, cities: SKY_CITIES, defCity, defTitle: X.defTitle, defDate: "2000-01-01", myPlace: X.myPlace, card: X.card, phases: X.phases, lit: X.lit, moonLine: X.moonLine, infoLine: X.infoLine, copied: X.copied, shareText: X.shareText, domain: CFG.domain })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.nav)}</span></nav>
<section class="hero hsky"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="sky" data-sky>
<div class="sky-form">
<label class="sky-f sky-wide"><b>${esc(X.fTitle)}</b><input type="text" data-sky-title maxlength="60" dir="auto"></label>
<div class="sky-pre">${X.presets.map((p) => `<button type="button" data-sky-preset="${esc(p)}">${esc(p)}</button>`).join("")}</div>
<label class="sky-f sky-wide"><b>${esc(X.fSub)}</b><input type="text" data-sky-sub maxlength="40" placeholder="${esc(X.subPh)}" dir="auto"></label>
<label class="sky-f"><b>${esc(X.fDate)}</b><input type="date" data-sky-date min="1900-01-01" max="2100-12-31"></label>
<label class="sky-f"><b>${esc(X.fTime)}</b><input type="time" data-sky-time></label>
<label class="sky-f sky-wide"><b>${esc(X.fCity)}</b><span class="sky-city"><select data-sky-city></select><button type="button" data-sky-geo>${esc(X.geo)}</button></span></label>
</div>
<div class="sky-stage"><canvas data-sky-cv width="1080" height="1350"></canvas></div>
<p class="sky-info" data-sky-info aria-live="polite"></p>
<div class="kh-ctl">
<div class="kh-row"><b>${esc(X.layoutH)}</b><div>${Object.entries(X.layouts).map(([k, t], i) => `<button type="button" class="kh-opt" data-sky-opt="layout:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.colorH)}</b><div>${Object.entries(TH).map(([k, [a, b]], i) => `<button type="button" class="kh-sw" data-sky-opt="theme:${k}" aria-pressed="${!i}" aria-label="${k}" style="background:linear-gradient(135deg,${a} 55%,${b} 55%)"></button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.sizeH)}</b><div>${Object.entries(X.sizes).map(([k, t], i) => `<button type="button" class="kh-opt" data-sky-opt="size:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.showH)}</b><div>${Object.entries(X.tog).map(([k, t]) => `<button type="button" class="kh-opt" data-sky-tog="${k}" aria-pressed="${k !== "grid"}">${esc(t)}</button>`).join("")}</div></div>
</div>
<div class="kh-act"><button type="button" data-sky-save>${I.img || ""}${esc(X.save)}</button><button type="button" data-sky-share>${esc(X.share)}</button></div>
<p class="kh-note">${esc(X.note)}<br>${esc(X.credit)}</p>
</section>
<section class="ivinfo"><h2>${esc(X.stepsH)}</h2><ol>${X.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(X.faqH)}</h2>${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${toolsHtml(lk, "sky")}
<script src="/assets/sky.js?v=${V_SKY}" defer></script>` }));
  }

  // اسمك بالخط العربي
  if (INV_HOST[lk] === lk) {
    const X = KH[lk], u = `${l.base}${X.slug}.html`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const TH = { gold: ["#16244A", "#D9A93E"], black: ["#0d0b08", "#E0B14A"], emerald: ["#0F4A3A", "#E2B556"], ivory: ["#F3EAD3", "#14213F"], ruby: ["#6B1424", "#E8BB5A"], turq: ["#0F5866", "#CDEFF3"] };
    const FF = { ruqaa: "Aref Ruqaa", naskh: "Amiri", kufi: "Reem Kufi", nastaliq: "Noto Nastaliq Urdu", display: "Lalezar" };
    write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "kh", schema: faqLd, extra: `;window.__KH=${JSON.stringify({ sample: X.sample, styles: X.styles, copied: X.copied, shareText: X.shareText, domain: CFG.domain, ep: CFG.aiEndpoint || "", trWait: X.trWait, trErr: X.trErr, trLimit: X.trLimit })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(X.nav)}</span></nav>
<section class="hero hkh"><h1>${esc(X.h1)}</h1><p>${esc(X.intro)}</p></section>
<section class="kh" data-kh>
<div class="kh-in"><label><span class="sr">${esc(X.ph)}</span><input type="text" data-kh-name maxlength="24" placeholder="${esc(X.ph)}" autocomplete="off" dir="auto"></label>${X.tr ? `<button type="button" class="kh-trb" data-kh-tr>${I.spark || ""}${esc(X.tr)}</button><div class="kh-tro" data-kh-tro aria-live="polite"></div>` : ""}</div>
<div class="kh-stage"><canvas data-kh-big width="1080" height="1080"></canvas></div>
<h2 class="kh-h">${esc(X.stylesH)}</h2><div class="kh-grid" data-kh-grid></div>
<div class="kh-ctl">
<div class="kh-row"><b>${esc(X.fontH)}</b><div>${Object.entries(X.fonts).map(([k, t], i) => `<button type="button" class="kh-opt kh-f" data-kh-opt="font:${k}" aria-pressed="${!i}" style="font-family:'${FF[k]}',serif">${esc(t)}</button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.colorH)}</b><div>${Object.entries(TH).map(([k, [a, b]], i) => `<button type="button" class="kh-sw" data-kh-opt="theme:${k}" aria-pressed="${!i}" aria-label="${k}" style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></button>`).join("")}</div></div>
<div class="kh-row"><b>${esc(X.kashH)}</b><input type="range" min="0" max="3" step="1" value="1" data-kh-kash aria-label="${esc(X.kashH)}"></div>
<div class="kh-row"><b>${esc(X.sizeH)}</b><div>${Object.entries(X.sizes).map(([k, t], i) => `<button type="button" class="kh-opt" data-kh-opt="size:${k}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
<label class="kh-sub"><span class="sr">${esc(X.subPh)}</span><input type="text" data-kh-sub maxlength="40" placeholder="${esc(X.subPh)}" autocomplete="off" dir="auto"></label>
</div>
<div class="kh-act"><button type="button" class="btn pri" data-kh-save>${I.img || ""}${esc(X.save)}</button><button type="button" class="btn" data-kh-share>${esc(X.share)}</button></div>
<p class="kh-note">${esc(X.note)}</p>
</section>
<section class="ivinfo"><h2>${esc(X.stepsH)}</h2><ol>${X.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(X.faqH)}</h2>${X.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
${toolsHtml(lk, "kh")}
<script src="/assets/kht.js?v=${V_KH}" defer></script>` }));
  }

  // زخرفة الأسماء
  if (INV_HOST[lk] === lk) {
    const Zl = ZK[lk], u = `${l.base}${Zl.slug}.html`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: Zl.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    write(u, layout(lk, { url: u, title: `${Zl.title} | ${l.name}`, desc: Zl.desc, active: "zk", schema: faqLd, extra: `;window.__ZK=${JSON.stringify({ sample: Zl.sample, copy: Zl.copy, copied: Zl.copied })}`,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(Zl.nav)}</span></nav>
<section class="hero"><h1>${esc(Zl.h1)}</h1><p>${esc(Zl.intro)}</p></section>
<section class="zk" data-zk><label class="zk-in"><span class="sr">${esc(Zl.ph)}</span><input type="text" maxlength="40" placeholder="${esc(Zl.ph)}" autocomplete="off" dir="auto"></label>
<div class="zk-tabs" role="tablist">${Zl.tabs.map(([k, t], i) => `<button type="button" role="tab" data-ztab="${k}" aria-selected="${i === 0}">${esc(t)}</button>`).join("")}</div>
<div class="zk-out" aria-live="polite"></div></section>
<section class="ivinfo"><h2>${esc(Zl.stepsH)}</h2><ol>${Zl.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(Zl.faqH)}</h2>${Zl.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<script src="/assets/zkh.js?v=${V_ZK}" defer></script>` }));
  }

  // «اكتبلي» بالذكاء الاصطناعي
  if (INV_HOST[lk] === lk) for (const P of [null, AIPOEM[lk]]) {
    const X = P ? { ...AI[lk], ...P, examples: { ...AI[lk].examples, poem: P.examples } } : AI[lk], u = `${l.base}${X.slug}.html`, M0 = P ? "poem" : "write", T0 = X.tabs.find((t) => t[0] === M0) || X.tabs[0];
    const data = `;window.__AI=${JSON.stringify({ l: X.l, tabs: X.tabs, examples: X.examples, defDialect: X.defDialect, mode: M0, endpoint: CFG.aiEndpoint || "", domain: SHOWN })}`;
    const faqLd = { "@context": "https://schema.org", "@type": "WebApplication", name: X.h1, url: `${ORIGIN}${u}`, applicationCategory: "LifestyleApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0" }, inLanguage: l.lang };
    write(u, layout(lk, { url: u, title: `${X.title} | ${l.name}`, desc: X.desc, active: "ai", extra: data, schema: faqLd,
      body: `<section class="aihero"><div class="aiglow" aria-hidden="true"></div><h1>${I.spark}<span>${esc(X.h1)}</span></h1><p>${esc(X.intro)}</p>${P ? "" : `<a class="aialt" href="${l.base}${AIPOEM[lk].slug}.html">${esc(AIPOEM[lk].link)}</a>`}</section>
<section class="aibox" data-ai>
<div class="aitabs" role="tablist">${X.tabs.map(([k, t]) => `<button type="button" role="tab" data-mode="${k}" aria-selected="${k === M0}">${esc(t)}</button>`).join("")}</div>
<label class="aita"><textarea rows="4" maxlength="700" placeholder="${esc(T0[2])}"></textarea></label>
<div class="ai-ex"></div>
<p class="mk-l">${esc(X.l.dialect)}</p><div class="aichips">${X.dialects.map(([k, t]) => `<button type="button" data-d="${k}" aria-pressed="false">${esc(t)}</button>`).join("")}</div>
<div class="ai-tone"><p class="mk-l">${esc(X.l.tone)}</p><div class="aichips">${X.tones.map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="false">${esc(t)}</button>`).join("")}</div></div>
<button type="button" class="aigo" data-go>${I.spark}<span>${esc(X.l.go)}</span></button>
<p class="ai-left"></p><p class="ai-st" hidden></p>
<div class="ai-out" aria-live="polite"></div>
<p class="ai-priv">${esc(X.l.privacy)}</p>
</section>
<dialog class="aidlg" id="aidlg"><div class="aid-in"><div class="aid-wait"><div class="aid-orb"></div><p class="ai-dst"></p></div><canvas width="1080" height="1920"></canvas><div class="row"><button type="button" class="pri" data-save>${esc(X.l.save)}</button><button type="button" data-share>${esc(X.l.share)}</button><button type="button" data-x>${esc(l.ui.close)}</button></div></div></dialog>
${P ? `<section class="ivinfo"><h2>${esc(P.stepsH)}</h2><ol>${P.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><h2>${esc(P.faqH)}</h2>${P.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}
<script src="/assets/ai.js?v=${V_AI}" defer></script>` }));
  }

  // الدعوات الإلكترونية (العربي والخليجي بيشتركوا بصفحات العربي)
  if (INV_HOST[lk] === lk) {
    const V = INV[lk], Lv = V.l;
    const types = Object.fromEntries(Object.entries(V.types).map(([k, t]) => [k, { title: t.title, n1: t.n1, n2: t.n2, host: t.host, msg: t.msg, top: t.top, pt: t.pt, label: t.label }]));
    const ivData = `;window.__INV=${JSON.stringify({ l: Lv, types, lang: l.lang.split("-")[0], home: `${BASE}${l.base}` })}`;
    const ivJs = `<script src="/assets/invite.js?v=${V_INV}" defer></script>`;
    const tIcon = (k) => `<span class="ti" data-ti="${k}"></span>`;
    const maker = (type) => `<section class="ivmk" data-inv-make data-type="${type}" data-it="${type}">
<div class="ivmk-form">
<p class="mk-l">${esc(Lv.type)}</p><div class="ivtypes">${Object.entries(V.types).map(([k, t]) => `<button type="button" data-type="${k}" aria-pressed="${k === type}">${esc(t.label)}</button>`).join("")}</div>
<div class="ivrow"><label class="fld"><span class="l-a">${esc(V.types[type].n1)}</span><input name="a" maxlength="60" autocomplete="off"></label>
<label class="fld f-b"${V.types[type].n2 ? "" : " hidden"}><span class="l-b">${esc(V.types[type].n2 || "")}</span><input name="b" maxlength="60" autocomplete="off"></label></div>
<div class="ivrow"><label class="fld"><span>${esc(Lv.date)}</span><input name="d" type="date"></label><label class="fld"><span>${esc(Lv.time)}</span><input name="tm" type="time"></label></div>
<label class="fld"><span>${esc(Lv.venue)}</span><input name="v" maxlength="140" autocomplete="off"></label>
<label class="fld"><span>${esc(Lv.host)}</span><input name="h" maxlength="160" autocomplete="off"></label>
<label class="fld"><span>${esc(Lv.msg)}</span><textarea name="x" rows="3" maxlength="500"></textarea></label>
${aiFillBtn(lk, "invite")}
<details class="ivmore"><summary>${esc(Lv.optional)}</summary>
<label class="fld"><span>${lk === "ar" ? "سطر أعلى الدعوة (آية، بسملة…)" : lk === "tr" ? "Üst satır (isteğe bağlı)" : "Top line (optional)"}</span><input name="o" maxlength="200" autocomplete="off"></label>
<label class="fld"><span>${esc(Lv.map)}</span><input name="m" type="url" dir="ltr" placeholder="https://maps.app.goo.gl/…" autocomplete="off"></label>
<label class="fld"><span>${esc(Lv.phone)}</span><input name="p" type="tel" dir="ltr" placeholder="${esc(Lv.phonePh)}" autocomplete="off"></label>
<label class="fld"><span>${esc(Lv.photo)}</span><input name="i" type="url" dir="ltr" placeholder="${esc(Lv.photoPh)}" autocomplete="off"></label>
</details>
<button type="button" class="mk-save" data-make>${I.env}<span>${esc(Lv.make)}</span></button>
<div class="cres" hidden><p class="mk-l">${esc(Lv.ready)}</p><input readonly dir="ltr"><div class="cres-b"><button type="button" data-copylink>${esc(Lv.copy)}</button><a data-wa target="_blank" rel="noopener">${esc(Lv.send)}</a><a data-open target="_blank" rel="noopener">${esc(Lv.openIt)}</a></div></div>
</div>
<div class="ivmk-pv"><p class="mk-l">${esc(Lv.preview)}</p><article class="ivc"></article></div>
</section>`;
    const info = (t) => `<section class="ivinfo"><h2>${esc(Lv.stepsH)}</h2><ol>${Lv.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
<h2>${esc(Lv.faqH)}</h2>${Lv.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
<h2>${lk === "ar" ? "دعوات أخرى" : lk === "tr" ? "Diğer davetiyeler" : "More invitations"}</h2><div class="ivlinks">${Object.entries(V.types).filter(([k]) => k !== t).map(([k, x]) => `<a href="${l.base}${x.slug}.html">${esc(x.seo.h1)}</a>`).join("")}</div></section>`;
    const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: Lv.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const page = (url, sv, type, crumbName) => write(url, layout(lk, { url, title: `${sv.title} | ${l.name}`, desc: sv.desc, active: "invite", extra: ivData,
      schema: [faqLd, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.ui.home, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: crumbName, item: `${ORIGIN}${url}` }] }],
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(crumbName)}</span></nav>
<section class="hero"><h1>${esc(sv.h1)}</h1><p>${esc(sv.intro)}</p></section>
${maker(type)}${info(type)}${ivJs}` }));
    page(`${l.base}${V.hub.slug}.html`, V.hub, "wedding", V.nav);
    for (const [k, t] of Object.entries(V.types)) page(`${l.base}${t.slug}.html`, t.seo, k, t.seo.h1);
    const vu = `${l.base}i.html`;
    write(vu, layout(lk, { url: vu, title: `${Lv.inviteFor} | ${l.name}`, desc: V.hub.desc, noindex: true, extra: ivData,
      body: `<section class="iv" data-inv-view>
<div class="gate" role="button" tabindex="0" aria-label="${esc(Lv.tap)}"><div class="door l"></div><div class="door r"></div><div class="gate-seal"><b></b></div><div class="gate-cap"><span class="gate-ttl"></span><small>${esc(Lv.tap)}</small></div></div>
<article class="ivc" hidden></article>
<a class="mk-save iv-own" hidden href="${l.base}${V.hub.slug}.html">${I.env}<span>${esc(Lv.makeOwn)}</span></a>
<p class="cbad iv-bad" hidden>${esc(Lv.invalid)} <a href="${l.base}${V.hub.slug}.html">${esc(Lv.makeOwn)}</a></p>
</section>${ivJs}` }));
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
${aiFillBtn(lk, "card")}
<label class="fld"><span>${esc(Lb.from)}</span><input name="from" maxlength="40" placeholder="${esc(Lb.fromPh)}" autocomplete="off"></label>
<button type="button" class="mk-save" data-make>${I.gift}<span>${esc(Lb.make)}</span></button>
<div class="cres" hidden><p class="mk-l">${esc(Lb.ready)}</p><input readonly dir="ltr"><div class="cres-b"><button type="button" data-copylink>${esc(Lb.copy)}</button><a data-wa target="_blank" rel="noopener">${esc(Lb.send)}</a><a data-open target="_blank" rel="noopener">${esc(Lb.openIt)}</a></div></div>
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

  // إمساكية رمضان
  if (INV_HOST[lk] === lk && IMS[lk]) {
    const M = IMS[lk], B = l.base, DAY = 864e5, nowMs = Date.now(), t0 = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    let hy = toHij(t0).y; if (t0 >= fromHij(hy, 10, 1)) hy += 1;
    const st = fromHij(hy, 9, 1), nD = Math.round((fromHij(hy, 10, 1) - st) / DAY), gy = new Date(st).getUTCFullYear();
    const sub = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
    const tzOff = (ms, tz) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 6e4) * 6e4; };
    const h12 = lk !== "tr", hm = (ms, tz) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: h12 ? "numeric" : "2-digit", minute: "2-digit", hourCycle: h12 ? "h12" : "h23" }).format(new Date(ms)).replace(/\s?[ap]m/i, "");
    const hmTxt = (ms, tz) => { const am = new Date(ms + tzOff(ms, tz)).getUTCHours() < 12; return lk === "ar" ? `${hm(ms, tz)} ${am ? "صباحًا" : "مساءً"}` : lk === "en" ? `${hm(ms, tz)} ${am ? "am" : "pm"}` : hm(ms, tz); };
    const dDate = (ms) => new Intl.DateTimeFormat(M.loc, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(ms));
    const dShort = (ms) => new Intl.DateTimeFormat(M.loc, { timeZone: "UTC", day: "numeric", month: lk === "ar" ? "long" : "short" }).format(new Date(ms));
    const dur = (a, b) => { const m = Math.round((b - a) / 6e4); return M.dur(Math.floor(m / 60), m % 60); };
    const table = (c) => {
      const [, , lat, lng, tz, meth] = c, off = M.imsOff(meth);
      return Array.from({ length: nD }, (_, i) => { const d = st + i * DAY, t = PT.times(d, lat, lng, meth, true); return { i, d, t, ims: t.fajr - off * 6e4, start: d - tzOff(d, tz) }; });
    };
    const crumbs = (name) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span>${name ? `<a href="${B}${M.hub.slug}.html">${esc(sub(M.hub.nav, { gy }))}</a><span aria-hidden="true">/</span><span>${esc(name)}</span>` : `<span>${esc(sub(M.hub.nav, { gy }))}</span>`}</nav>`;
    const lv = (extra) => `;window.__IMS=${JSON.stringify({ l: M.l, ...extra })}`;
    const scripts = (geo) => `${geo ? `<script src="/assets/pt.js?v=${V_PT}" defer></script>` : ""}<script src="/assets/imsak.js?v=${V_IMS}" defer></script>`;
    const ramLinks = () => { const a = [["t:ramadanduas"], ["t:firstramadan"], ["t:iftar"], ["t:ramadan"]].map(([k]) => [linkFor(lk, k), (C[lk][k.slice(2)] || {}).nav]).filter(([u, n]) => u && n); const cd = CALC[lk] && CALC[lk].cd.ramadan; if (cd) a.unshift([`${B}${cd.slug}.html`, cd.nav]); if (lk === "ar") a.unshift([`${B}${RDAYS.hub.slug}.html`, RDAYS.hub.nav]); return a.length ? `<nav class="others"><h2>${esc(M.related)}</h2><div>${a.map(([u, n]) => `<a href="${u}">${esc(n)}</a>`).join("")}</div></nav>` : ""; };
    const byCo = {}; for (const c of M.cities) (byCo[c[6]] = byCo[c[6]] || []).push(c);
    const coName = (co) => (M.co || IMS_CO)[co];
    const cityGrid = (skip) => lk !== "tr" ? Object.entries(byCo).map(([co, cs]) => `<h3 class="ims-co">${esc(coName(co))}</h3><div class="ims-cities">${cs.filter((c) => c !== skip).map((c) => `<a href="${B}${M.slug(c[0])}.html">${esc(c[1])}</a>`).join("")}</div>`).join("") : `<div class="ims-cities">${M.cities.filter((c) => c !== skip).map((c) => `<a href="${B}${M.slug(c[0])}.html">${esc(c[1])}</a>`).join("")}</div>`;
    const live = `<section class="cd ims-live" data-ims-live><p class="ims-lbl"></p><div class="cd-box"></div><p class="cd-meta ims-today"></p></section>`;
    // المحور
    { const H = M.hub, url = `${B}${H.slug}.html`;
      write(url, layout(lk, { url, title: `${sub(H.title, { gy, hy })} | ${l.name}`, desc: sub(H.desc, { gy, hy }), active: "ims", extra: lv({ geo: 1, loc: M.loc, ar: lk === "ar" }),
        body: `${crumbs("")}<section class="hero hcalc"><h1>${esc(sub(H.h1, { gy, hy }))}</h1><p>${esc(H.intro)}</p></section>
<section class="ims-geo"><button type="button" class="sc-go" data-geo>${I.moon}<span>${esc(M.l.geo)}</span></button></section>${live.replace("data-ims-live", "data-ims-live hidden")}
<section class="ims-all"><h2>${esc(M.all)}</h2>${cityGrid(null)}</section>${ramLinks()}${toolsHtml(lk, "ims")}${scripts(true)}` })); }
    // صفحات المدن
    for (const c of M.cities) {
      const [s, name, , , tz, meth, co] = c, rows = table(c), a = rows[0], z = rows[rows.length - 1], url = `${B}${M.slug(s)}.html`;
      const v = { c: name, gy, hy, d: dDate(a.d), im: hmTxt(a.ims, tz), fj: hmTxt(a.t.fajr, tz), mg: hmTxt(a.t.maghrib, tz), mg2: hmTxt(z.t.maghrib, tz), fh: dur(a.t.fajr, a.t.maghrib), fh2: dur(z.t.fajr, z.t.maghrib) };
      const P = { title: sub(M.city.title, v), h1: sub(M.city.h1, v), desc: sub(M.city.desc, v), intro: sub(M.city.intro, v), faq: M.faq.map(([q, x]) => [sub(q, v), sub(x, v)]) };
      const m = PT.M[meth], note = sub(M.note, { f: m.f, i: typeof m.i === "number" ? `${m.i}°` : sub(M.ishaMin, { n: m.ir || m.i }), imn: M.imsOff(meth) ? M.imn : "" });
      const cell = (ms) => `<td>${hm(ms, tz)}</td>`;
      const tbl = `<div class="ims-tw"><table class="calc-t ims-t"><thead><tr>${M.th.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr data-day="${r.i}"${new Date(r.d).getUTCDay() === 5 ? ' class="fri"' : ""}><td>${lk === "ar" ? `<a href="${B}${RDAYS.slug(r.i + 1)}.html" title="${esc(M.duaDay)}">${r.i + 1}</a>` : r.i + 1}</td><td>${esc(dShort(r.d))}</td>${M.imsCol ? `<td class="ims-k">${hm(r.ims, tz)}</td>${cell(r.t.fajr)}` : `<td class="ims-k">${hm(r.t.fajr, tz)}${"</td>"}${cell(r.t.sunrise)}`}${cell(r.t.dhuhr)}${cell(r.t.asr)}<td class="ims-k">${hm(r.t.maghrib, tz)}</td>${cell(r.t.isha)}</tr>`).join("")}</tbody></table></div>`;
      const sibs = M.cities.filter((x) => x[6] === co && x !== c);
      const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: P.faq.map(([q, x]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: x } })) };
      write(url, layout(lk, { url, title: `${P.title} | ${l.name}`, desc: P.desc, active: "ims", schema: faqLd, extra: lv({ r: rows.map((r) => [r.start, r.ims, r.t.maghrib]), loc: M.loc, tz, ar: lk === "ar" }),
        body: `${crumbs(name)}<section class="hero hcalc"><h1>${esc(P.h1)}</h1><p>${esc(P.intro)}</p></section>${live}
<div class="ims-acts"><button type="button" class="sc-go" data-print>${esc(M.print)}</button><button type="button" class="sc-go alt" data-share>${esc(M.share)}</button></div>
<section class="calc ims">${tbl}<p class="calc-note">${esc(note)}</p></section>
<section class="ivinfo">${P.faq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</section>
${lk !== "tr" && sibs.length ? `<nav class="others"><h2>${esc(sub(M.others, { co: coName(co) }))}</h2><div>${sibs.map((x) => `<a href="${B}${M.slug(x[0])}.html">${esc(x[1])}</a>`).join("")}</div></nav>` : ""}
<section class="ims-all"><h2>${esc(M.all)}</h2>${cityGrid(c)}</section>${ramLinks()}${scripts(false)}` }));
    }
  }

  // أدعية أيام رمضان (عربي فقط)
  if (lk === "ar") {
    const R = RDAYS, B = l.base, DAY = 864e5, t0 = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    let hy = toHij(t0).y; if (t0 >= fromHij(hy, 10, 1)) hy += 1;
    const st = fromHij(hy, 9, 1), hubUrl = `${B}${R.hub.slug}.html`;
    const grid = (cur) => `<nav class="rd-grid" aria-label="${esc(R.hub.nav)}">${R.days.map((d, i) => i + 1 === cur ? `<span aria-current="page">${i + 1}</span>` : `<a href="${B}${R.slug(i + 1)}.html" title="${esc(`دعاء اليوم ${R.ord[i]} من رمضان`)}">${i + 1}</a>`).join("")}</nav>`;
    const imsU = linkFor(lk, "ims"), extraLinks = () => { const a = [[imsU, IMS.ar.hub.nav], [linkFor(lk, "t:ramadanduas"), (C[lk].ramadanduas || {}).nav], [linkFor(lk, "t:qadr"), (C[lk].qadr || {}).nav], [linkFor(lk, "t:iftar"), (C[lk].iftar || {}).nav]].filter(([u, n]) => u && n); return `<nav class="others"><h2>صفحات رمضان</h2><div>${a.map(([u, n]) => `<a href="${u}">${esc(n)}</a>`).join("")}</div></nav>`; };
    write(hubUrl, layout(lk, { url: hubUrl, title: `${R.hub.title.replace("{hy}", hy)} | ${l.name}`, desc: R.hub.desc, color: "ramadanduas", active: "ramadanduas", tash: true,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(R.hub.nav)}</span></nav>
<section class="hero"><h1>${esc(R.hub.h1)}</h1><p>${esc(R.hub.intro)}</p><span class="nb">30 يومًا</span></section>
<div class="rd-list">${R.days.map((d, i) => `<a class="rd-it" href="${B}${R.slug(i + 1)}.html"><b>${i + 1}</b><span><strong>دعاء اليوم ${esc(R.ord[i])}</strong><small>${esc(d.t)} · ${esc(grgLong("ar", st + i * DAY, true).replace(/\s\d{4}$/, ""))}</small></span></a>`).join("")}</div>
${extraLinks()}${toolsHtml(lk, "vt")}` }));
    R.days.forEach((d, i) => {
      const n = i + 1, url = `${B}${R.slug(n)}.html`, h1 = `دعاء اليوم ${R.ord[i]} من رمضان`, date = grgLong("ar", st + i * DAY, true);
      const intro = `${d.intro} يوافق هذا اليوم في رمضان ${hy} يوم ${date} حسب تقويم أم القرى.`;
      const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${B}` }, { "@type": "ListItem", position: 2, name: R.hub.nav, item: `${ORIGIN}${hubUrl}` }, { "@type": "ListItem", position: 3, name: h1, item: `${ORIGIN}${url}` }] };
      write(url, layout(lk, { url, title: `${h1} ${hy}: ${d.t} | ${l.name}`, desc: `${h1} مكتوب بالتشكيل: ${d.t}. ${d.duas[0].replace(/[\u064B-\u0652]/g, "").slice(0, 110).replace(/[،.]?\s*\S*$/, "")}…`, color: "ramadanduas", active: "ramadanduas", tash: true, schema: crumbs,
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hubUrl}">${esc(R.hub.nav)}</a><span aria-hidden="true">/</span><span>اليوم ${n}</span></nav>
<section class="hero"><h1>${esc(h1)}</h1><p>${esc(intro)}</p><span class="nb">${esc(d.t)}</span></section>
<section class="list">${d.duas.map((q, j) => `<figure class="q" id="d${n}-${j + 1}"><blockquote>${esc(q)}</blockquote>${acts(l)}</figure>${j === 3 && imsU ? `<a class="spot" data-k="ims" href="${imsU}"><span class="ii">${I.moon}</span><span class="st"><b>${esc(IMS.ar.hub.nav)}</b><small>موعد الإمساك والإفطار في مدينتك مع عدّاد مباشر</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>` : ""}`).join("")}</section>
<nav class="sibs rd-pn">${n > 1 ? `<a href="${B}${R.slug(n - 1)}.html">← دعاء اليوم ${esc(R.ord[n - 2])}</a>` : ""}${n < 30 ? `<a href="${B}${R.slug(n + 1)}.html">دعاء اليوم ${esc(R.ord[n])} →</a>` : ""}</nav>
<section class="intents"><h2>${esc(R.hub.h1)}</h2>${grid(n)}</section>${extraLinks()}${toolsHtml(lk, "vt")}` }));
    });
  }

  // مواقيت الصلاة واتجاه القبلة
  if (INV_HOST[lk] === lk && SAL[lk]) {
    const S = SAL[lk], M = IMS[lk], B = l.base, now = new Date();
    let RHY = toHij(now.getTime()).y; if (now.getTime() >= fromHij(RHY, 10, 1)) RHY += 1; const RGY = new Date(fromHij(RHY, 9, 1)).getUTCFullYear();
    const sub = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
    const tzOff = (ms, tz) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 6e4) * 6e4; };
    const h12 = lk !== "tr", hm = (ms, tz) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: h12 ? "numeric" : "2-digit", minute: "2-digit", hourCycle: h12 ? "h12" : "h23" }).format(new Date(ms)).replace(/\s?[ap]m/i, "");
    const hmTxt = (ms, tz) => { const am = new Date(ms + tzOff(ms, tz)).getUTCHours() < 12; return lk === "ar" ? `${hm(ms, tz)} ${am ? "ص" : "م"}` : lk === "en" ? `${hm(ms, tz)} ${am ? "am" : "pm"}` : hm(ms, tz); };
    const loc = M.loc, dLong = (ms) => new Intl.DateTimeFormat(loc, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(ms));
    const moName = (ms) => new Intl.DateTimeFormat(loc, { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(ms));
    const dRow = (ms) => new Intl.DateTimeFormat(loc, { timeZone: "UTC", weekday: "short", day: "numeric" }).format(new Date(ms));
    const isRam = (ms) => toHij(ms).m === 9;
    const KEYS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
    const dirOf = (deg) => S.dirs[Math.round(deg / 45) % 8];
    const coName = (co) => (M.co || IMS_CO)[co];
    const byCo = {}; for (const c of M.cities) (byCo[c[6]] = byCo[c[6]] || []).push(c);
    const grid = (skip, slugF, filt = () => true) => lk !== "tr" ? Object.entries(byCo).map(([co, cs]) => { const xs = cs.filter((c) => c !== skip && filt(c)); return xs.length ? `<h3 class="ims-co">${esc(coName(co))}</h3><div class="ims-cities">${xs.map((c) => `<a href="${B}${slugF(c[0])}.html">${esc(c[1])}</a>`).join("")}</div>` : ""; }).join("") : `<div class="ims-cities">${M.cities.filter((c) => c !== skip && filt(c)).map((c) => `<a href="${B}${slugF(c[0])}.html">${esc(c[1])}</a>`).join("")}</div>`;
    const crumbs = (hub, name) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span>${name ? `<a href="${B}${hub.slug}.html">${esc(hub.nav)}</a><span aria-hidden="true">/</span><span>${esc(name)}</span>` : `<span>${esc(hub.nav)}</span>`}</nav>`;
    const js = (geo) => `<script src="/assets/pt.js?v=${V_PT}" defer></script><script src="/assets/salah.js?v=${V_SAL}" defer></script>`;
    const data = (x) => `;window.__SAL=${JSON.stringify({ l: S.l, names: S.names, loc, ar: lk === "ar", tr: lk === "tr", ...x })}`;
    const faqBlock = (faq) => `<section class="ivinfo">${faq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</section>`;
    const faqLd = (faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, x]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: x } })) });
    const todayCard = (t, tz) => `<section class="sal-today" data-sal-live><p class="sal-next"></p><div class="sal-cd" hidden></div><ul class="sal-list">${KEYS.map((k, i) => `<li data-k="${k}"><span>${esc(S.names[i])}</span><b>${t ? hm(t[k], tz) : "--:--"}</b></li>`).join("")}</ul></section>`;
    const dial = (deg) => `<div class="qb"><div class="qb-dial" style="--r:0deg"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" class="qb-ring"/>${Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, r1 = i % 18 === 0 ? 76 : i % 2 ? 86 : 82; return `<line x1="${(100 + 90 * Math.sin(a)).toFixed(1)}" y1="${(100 - 90 * Math.cos(a)).toFixed(1)}" x2="${(100 + r1 * Math.sin(a)).toFixed(1)}" y2="${(100 - r1 * Math.cos(a)).toFixed(1)}" class="qb-tick"/>`; }).join("")}${["N", "E", "S", "W"].map((x, i) => `<text x="${100 + 64 * Math.sin(i * Math.PI / 2)}" y="${100 - 64 * Math.cos(i * Math.PI / 2) + 6}" class="qb-l${i ? "" : " n"}">${lk === "ar" ? ["ش", "ق", "ج", "غ"][i] : lk === "tr" ? ["K", "D", "G", "B"][i] : x}</text>`).join("")}<g class="qb-needle" style="transform:rotate(${deg}deg)"><line x1="100" y1="100" x2="100" y2="30"/><g transform="translate(100 22)"><rect x="-11" y="-11" width="22" height="22" rx="2" class="kb"/><rect x="-11" y="-5" width="22" height="3.5" class="kbb"/></g></g><circle cx="100" cy="100" r="6" class="qb-c"/></svg></div><span class="qb-top" aria-hidden="true"></span></div>`;
    // محاور
    write(`${B}${S.hub.slug}.html`, layout(lk, { url: `${B}${S.hub.slug}.html`, title: `${S.hub.title} | ${l.name}`, desc: S.hub.desc, active: "sal", extra: data({ geo: 1 }),
      body: `${crumbs(S.hub)}<section class="hero hcalc"><h1>${esc(S.hub.h1)}</h1><p>${esc(S.hub.intro)}</p></section><section class="ims-geo"><button type="button" class="sc-go" data-geo>${I.moon}<span>${esc(S.l.geo)}</span></button></section>${todayCard(null).replace("data-sal-live", "data-sal-live hidden")}
<section class="ims-all"><h2>${esc(S.all)}</h2>${grid(null, S.slug)}</section><nav class="others"><div><a href="${B}${S.qhub.slug}.html">${esc(S.qhub.nav)}</a><a href="${B}${M.hub.slug}.html">${esc(sub(M.hub.nav, { gy: "" }).trim())}</a></div></nav>${toolsHtml(lk, "sal")}${js(1)}` }));
    write(`${B}${S.qhub.slug}.html`, layout(lk, { url: `${B}${S.qhub.slug}.html`, title: `${S.qhub.title} | ${l.name}`, desc: S.qhub.desc, active: "qb", extra: data({ qb: 1, geo: 1 }),
      body: `${crumbs(S.qhub)}<section class="hero hcalc"><h1>${esc(S.qhub.h1)}</h1><p>${esc(S.qhub.intro)}</p></section>
<section class="qbox" data-qb>${dial(0)}<p class="qb-st">${esc(S.l.needLoc)}</p><div class="qb-info" hidden><div><small>${esc(S.l.deg)}</small><b data-deg></b></div><div><small>${esc(S.l.dist)}</small><b data-km></b></div></div><button type="button" class="sc-go" data-geo>${I.moon}<span>${esc(S.l.start)}</span></button><p class="calc-note">${esc(S.l.calib)}</p></section>
<section class="ims-all"><h2>${esc(S.all)}</h2>${grid(null, S.qslug, (c) => c[0] !== "makkah")}</section><nav class="others"><div><a href="${B}${S.hub.slug}.html">${esc(S.hub.nav)}</a></div></nav>${toolsHtml(lk, "qb")}${js(1)}` }));
    // صفحات المدن
    for (const c of M.cities) {
      const [s, name, lat, lng, tz, meth, co] = c, off = tzOff(now.getTime(), tz), ld = new Date(now.getTime() + off), d0 = Date.UTC(ld.getUTCFullYear(), ld.getUTCMonth(), ld.getUTCDate());
      const t0 = PT.times(d0, lat, lng, meth, isRam(d0)), y = ld.getUTCFullYear(), mo = ld.getUTCMonth(), nDays = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
      const q = qibla(lat, lng), v = { c: name, d: dLong(d0), mo: moName(d0), f: hmTxt(t0.fajr, tz), z: hmTxt(t0.dhuhr, tz), a: hmTxt(t0.asr, tz), m: hmTxt(t0.maghrib, tz), i: hmTxt(t0.isha, tz), deg: q.deg, km: q.km.toLocaleString(lk === "ar" ? "en" : loc), dir: dirOf(q.deg) };
      const mth = PT.M[meth], note = sub(S.note, { f: mth.f, i: typeof mth.i === "number" ? `${mth.i}°` : sub(S.ishaMin || "{n}", { n: mth.i }) });
      const rows = Array.from({ length: nDays }, (_, k) => { const dd = Date.UTC(y, mo, k + 1); return [dd, PT.times(dd, lat, lng, meth, isRam(dd))]; });
      const tbl = `<div class="ims-tw"><table class="calc-t ims-t"><thead><tr>${S.th.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(([dd, t]) => `<tr data-d="${dd}"${new Date(dd).getUTCDay() === 5 ? ' class="fri"' : ""}><td>${esc(dRow(dd))}</td>${KEYS.map((k) => `<td${k === "fajr" || k === "maghrib" ? ' class="ims-k"' : ""}>${hm(t[k], tz)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      const faq = S.faq.map(([x, yv]) => [sub(x, v), sub(yv, v)]), sibs = M.cities.filter((x) => x[6] === co && x !== c);
      const city = { lat, lng, meth, tz, off: lk === "ar" && meth !== "tr" ? 0 : 0 };
      const purl = `${B}${S.slug(s)}.html`, qurl = `${B}${S.qslug(s)}.html`;
      write(purl, layout(lk, { url: purl, title: `${sub(S.city.title, v)} | ${l.name}`, desc: sub(S.city.intro, v), active: "sal", schema: faqLd(faq), extra: data({ city }),
        body: `${crumbs(S.hub, name)}<section class="hero hcalc"><h1>${esc(sub(S.city.h1, v))}</h1><p>${esc(sub(S.city.intro, v))}</p></section>${todayCard(t0, tz)}
${s !== "makkah" ? `<a class="spot" data-k="qb" href="${qurl}"><span class="ii">${I.moon}</span><span class="st"><b>${esc(sub(S.qibla, v))}</b><small>${esc(sub(S.qdeg, v))} · ${esc(v.dir)}</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>` : ""}
<section class="calc ims"><h2>${esc(v.mo)}</h2>${tbl}<p class="calc-note">${esc(note)}</p></section>${faqBlock(faq)}
${lk !== "tr" && sibs.length ? `<nav class="others"><h2>${esc(sub(S.others, { co: coName(co) }))}</h2><div>${sibs.map((x) => `<a href="${B}${S.slug(x[0])}.html">${esc(x[1])}</a>`).join("")}</div></nav>` : ""}
<section class="ims-all"><h2>${esc(S.all)}</h2>${grid(c, S.slug)}</section><nav class="others"><div><a href="${B}${M.slug(s)}.html">${esc(sub(M.city.h1, { c: name, gy: RGY }))}</a></div></nav>${js()}` }));
      if (s === "makkah") continue;
      const qfaq = [[sub(S.faq[2][0], v), sub(S.faq[2][1], v)]];
      write(qurl, layout(lk, { url: qurl, title: `${sub(S.qcity.title, v)} | ${l.name}`, desc: sub(S.qcity.intro, v), active: "qb", schema: faqLd(qfaq), extra: data({ qb: 1, q: q.deg, km: q.km }),
        body: `${crumbs(S.qhub, name)}<section class="hero hcalc"><h1>${esc(sub(S.qcity.h1, v))}</h1><p>${esc(sub(S.qcity.intro, v))}</p></section>
<section class="qbox" data-qb>${dial(q.deg)}<div class="qb-info"><div><small>${esc(S.l.deg)}</small><b data-deg>${q.deg}° ${esc(S.l.from)}</b></div><div><small>${esc(S.l.dist)}</small><b data-km>${v.km} ${esc(S.l.km)}</b></div></div><p class="qb-st">${esc(v.dir)}</p><button type="button" class="sc-go" data-compass>${I.moon}<span>${esc(S.l.start)}</span></button><p class="calc-note">${esc(S.l.calib)}</p></section>
<section class="ivinfo"><h2>${esc(S.howH)}</h2><ol class="qb-how">${S.how.map((x) => `<li>${esc(sub(x, v))}</li>`).join("")}</ol></section>
<a class="spot" data-k="sal" href="${purl}"><span class="ii">${I.moon}</span><span class="st"><b>${esc(sub(S.prayerIn, v))}</b><small>${esc(S.names[0])} ${esc(hm(t0.fajr, tz))} · ${esc(S.names[4])} ${esc(hm(t0.maghrib, tz))}</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>
<section class="ims-all"><h2>${esc(S.all)}</h2>${grid(c, S.qslug, (x) => x[0] !== "makkah")}</section>${js()}` }));
    }
  }

  // تفسير الأحلام
  if (INV_HOST[lk] === lk && DRT[lk]) {
    const T = DRT[lk], B = l.base, hub = `${B}${T.slug}.html`, syms = DREAMS[lk] || [];
    const data = `;window.__DR=${JSON.stringify({ mode: "dream", l: { wait: T.wait, out: T.out, copy: T.copy, copied: T.copied, share: T.share, left: T.left, limit: T.limit, err: T.err, short: T.short }, lang: lk, ep: CFG.aiEndpoint || "" })}`;
    const tool = (pre) => `<section class="calc dr" data-dr><textarea rows="5" maxlength="1000" placeholder="${esc(T.ph)}">${pre ? esc(pre) : ""}</textarea><p class="mk-l">${esc(T.statusL)}</p><div class="sc-types dr-st">${Object.entries(T.status).map(([k, v], i) => `<button type="button" data-st="${k}" aria-pressed="${i === 0}">${esc(v)}</button>`).join("")}</div><button type="button" class="sc-go" data-go>${I.moon}<span>${esc(T.go)}</span></button><p class="lt-left dr-left"></p><div class="dr-out" hidden></div><p class="calc-note">${esc(T.disc)}</p></section>`;
    const faqLd = (faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, x]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: x } })) });
    const symGrid = (skip) => syms.length ? `<nav class="others"><h2>${esc(T.symH)}</h2><div>${syms.filter((x) => x !== skip).map((x) => `<a href="${B}${x.slug}.html">${esc(x.nav)}</a>`).join("")}</div></nav>` : "";
    const js = `<script src="/assets/dream.js?v=${V_DR}" defer></script>`;
    write(hub, layout(lk, { url: hub, title: `${T.title} | ${l.name}`, desc: T.desc, active: "dr", extra: data, schema: faqLd(T.faq),
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(T.nav)}</span></nav><section class="hero hai"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>${tool("")}
<section class="ivinfo">${T.faq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</section>${symGrid(null)}${toolsHtml(lk, "dr")}${js}` }));
    for (const x of syms) {
      const url = `${B}${x.slug}.html`, intro = T.symIntro.replace("{n}", lk === "ar" ? x.k : x.nav.toLowerCase());
      const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${B}` }, { "@type": "ListItem", position: 2, name: T.nav, item: `${ORIGIN}${hub}` }, { "@type": "ListItem", position: 3, name: x.h1, item: `${ORIGIN}${url}` }] };
      write(url, layout(lk, { url, title: `${x.title} | ${l.name}`, desc: `${x.items[0]} ${x.items[1]}`.slice(0, 158), active: "dr", extra: data, schema: crumbs,
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hub}">${esc(T.nav)}</a><span aria-hidden="true">/</span><span>${esc(x.nav)}</span></nav>
<section class="hero hai"><h1>${esc(x.h1)}</h1><p>${esc(intro)}</p></section><section class="dr-items">${x.items.map((t) => `<p>${esc(t)}</p>`).join("")}</section>
<h2 class="dr-try">${esc(T.tryIt)}</h2>${tool("")}${symGrid(x)}${toolsHtml(lk, "dr")}${js}` }));
    }
  }
  // أدوات الصور وحاسبات الحمل
  if (INV_HOST[lk] === lk && IML[lk]) {
    const B = l.base, faqLd = (f) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
    const faqHtml = (h, f) => `<section class="ivinfo"><h2>${esc(h)}</h2>${f.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
    const crumb = (t) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(t)}</span></nav>`;
    const O = IMO[lk], faqH = lk === "ar" ? "أسئلة شائعة" : lk === "tr" ? "Sık sorulan sorular" : "Frequently asked questions";
    const sel = (n, label, pairs, v) => `<label class="im-f"><span>${esc(label)}</span><select name="${n}">${pairs.map(([k, t]) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
    const optsFor = (m, T) => m === "compress" ? `<label class="im-f im-wide"><span>${esc(O.q)} <b class="im-qv">75%</b></span><input type="range" name="q" data-q min="10" max="95" value="75"></label><label class="im-f"><span>${esc(O.target)}</span><input type="number" name="target" min="10" max="20000" inputmode="numeric" placeholder="${esc(O.targetPh)}"></label>${sel("max", O.max, [["0", O.maxNo], ["4000", "4000 px"], ["2560", "2560 px"], ["1920", "1920 px"], ["1280", "1280 px"], ["1024", "1024 px"], ["800", "800 px"]], "0")}${sel("fmt", O.fmt, [["keep", O.keep], ["image/jpeg", "JPG"], ["image/webp", "WEBP"]], "keep")}`
      : m === "resize" ? `<div class="im-f im-wide im-by">${O.by.map((t, i) => `<label><input type="radio" name="by" value="${i ? "pct" : "px"}"${i ? "" : " checked"}> ${esc(t)}</label>`).join("")}</div><label class="im-f im-px"><span>${esc(O.w)}</span><input type="number" name="w" min="1" max="10000" inputmode="numeric"></label><label class="im-f im-px"><span>${esc(O.h)}</span><input type="number" name="h" min="1" max="10000" inputmode="numeric"></label><label class="im-f im-pc"><span>${esc(O.pct)}</span><input type="number" name="pct" min="1" max="500" value="50" inputmode="numeric"></label><label class="im-f im-chk im-px"><input type="checkbox" name="lock" checked> ${esc(O.lock)}</label>${sel("fit", O.fit, Object.entries(O.fits), "stretch")}<div class="im-f im-wide"><span>${esc(O.ps)}</span><div class="im-ps">${T.presets.map(([t, v]) => `<button type="button" data-ps="${v}">${esc(t)}</button>`).join("")}</div></div>`
      : m === "convert" ? sel("to", O.to, [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WEBP"]], "image/jpeg")
      : `${sel("page", O.page, Object.entries(O.pages), "a4")}${sel("margin", O.margin, Object.entries(O.margins), "20")}<label class="im-f im-wide"><span>${esc(O.name)}</span><input type="text" name="name" maxlength="60" placeholder="${esc(IML[lk].pdfName)}"></label>`;
    const others = (cur) => `<nav class="im-other">${Object.keys(IMT).filter((m) => m !== cur).map((m) => `<a href="${B}${IMT[m][lk].slug}.html">${esc(IMT[m][lk].nav)}</a>`).join("")}</nav>`;
    for (const m of Object.keys(IMT)) {
      const T = IMT[m][lk], url = `${B}${T.slug}.html`, data = `;window.__IM=${JSON.stringify({ l: IML[lk], mode: m })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: `im_${m}`, extra: data, schema: faqLd(T.faq),
        body: `${crumb(T.nav)}<section class="hero hcalc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="calc im" data-im><div class="im-drop" role="button" tabindex="0"><span class="im-ic">${m === "pdf" ? "📄" : "🖼️"}</span><b>${esc(IML[lk].drop)}</b><small>${esc(IML[lk].hint)}</small><input type="file" class="im-file" accept="image/*" multiple hidden></div>
<div class="im-list"></div><div class="im-opts">${optsFor(m, T)}</div><button type="button" class="sc-go im-go" data-run disabled>${esc(T.go)}</button><button type="button" class="sc-go alt" data-all hidden>${esc(IML[lk].dlAll)}</button>
<a class="sc-go im-pdf" hidden>📄 <span></span></a><p class="im-st calc-note" hidden></p></section>${others(m)}${faqHtml(faqH, T.faq)}${toolsHtml(lk, `im_${m}`)}<script src="/assets/img.js?v=${V_IM}" defer></script>` }));
    }
    for (const m of ["preg", "ovu"]) {
      const T = PGT[m][lk], url = `${B}${T.slug}.html`, o = PGT[m === "preg" ? "ovu" : "preg"][lk];
      const data = `;window.__PG=${JSON.stringify({ l: T.l, mode: m, lang: lk, weeks: PG_WEEKS[lk], wkStart: m === "ovu" ? T.wk : 1 })}`;
      const form = m === "preg" ? `${sel("method", T.l.method, Object.entries(T.l.methods), "lmp")}<label class="im-f"><span class="pg-dl">${esc(T.l.dateL.lmp)}</span><input type="date" required></label>`
        : `<label class="im-f im-wide"><span>${esc(T.l.date)}</span><input type="date" required></label><label class="im-f"><span>${esc(T.l.cycle)}</span><input type="number" name="cycle" min="21" max="45" value="28" inputmode="numeric"></label><label class="im-f"><span>${esc(T.l.period)}</span><input type="number" name="period" min="2" max="10" value="5" inputmode="numeric"></label>`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: m, extra: data, schema: faqLd(T.faq),
        body: `${crumb(T.nav)}<section class="hero hcalc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="calc pg" data-pg><div class="im-opts pg-form">${form}</div><button type="button" class="sc-go" data-go>${esc(T.l.go)}</button><p class="pg-st calc-note" hidden></p><div class="pg-out" hidden></div><p class="pg-note">⚕️ ${esc(T.note)}</p></section>
<div class="nm-more"><a class="spot" href="${B}${o.slug}.html"><span class="ii">${I.calc}</span><span class="st"><b>${esc(o.nav)}</b><small>${esc(o.sub)}</small></span></a></div>${faqHtml(faqH, T.faq)}${toolsHtml(lk, m)}<script src="/assets/preg.js?v=${V_PG}" defer></script>` }));
    }
  }
  // عدّاد رأس السنة
  if (INV_HOST[lk] === lk && CDT[lk]) {
    const T = CDT[lk], Y = CD_Y, yy = (x) => String(x).replace(/\{y\}/g, Y), url = `${l.base}${T.slug}.html`;
    const L2 = JSON.parse(yy(JSON.stringify(T.l))), data = `;window.__CD=${JSON.stringify({ l: T.l, cities: CD_TZ.map((z, i) => [z, T.cities[i]]) })}`;
    const faq = T.faq.map(([q, a]) => [yy(q), yy(a)]), faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const nyl = linkFor(lk, "t:newyear"), card = linkFor(lk, "ny");
    write(url, layout(lk, { url, title: `${yy(T.title)} | ${l.name}`, desc: yy(T.desc), active: "cd", extra: data, schema: faqLd,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(T.nav)}</span></nav>
<section class="cd" data-cd><canvas class="cd-fw" aria-hidden="true"></canvas><h1 class="cd-h1">${esc(yy(T.h1))}</h1><p class="cd-y"></p>
<div class="cd-nums" dir="ltr">${L2.units.map((u) => `<div class="cd-n"><b>00</b><span>${esc(u)}</span></div>`).join("")}</div><p class="cd-sub">${esc(L2.left)}</p>
<div class="cd-cel" hidden>🎆 ${esc(L2.happy)}</div><p class="cd-note">${esc(T.intro)}</p>
<div class="lan-btns"><button type="button" class="sc-go" data-share>${I.share}<span>${esc(L2.share)}</span></button><button type="button" class="sc-go alt" data-try><span>${esc(L2.try)}</span></button></div></section>
<div class="nm-more">${nyl ? `<a class="spot" href="${nyl}"><span class="ii">${I.chat}</span><span class="st"><b>${esc(L2.wish)}</b></span></a>` : ""}${card ? `<a class="spot" href="${card}"><span class="ii">${I.spark}</span><span class="st"><b>${esc(L2.card)}</b></span></a>` : ""}</div>
<section class="calc"><h2>${esc(L2.worldH)}</h2><ul class="cd-world"></ul></section>
<section class="ivinfo"><h2>${esc(T.faqH)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>${toolsHtml(lk, "cd")}<script src="/assets/nycd.js?v=${V_CD}" defer></script>` }));
  }
  // أدوات التسلية
  if (INV_HOST[lk] === lk && FUNJ && LVT[lk]) {
    const B = l.base, faqLd = (f) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
    const faqHtml = (T) => `<section class="ivinfo"><h2>${esc(T.faqH)}</h2>${T.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
    const fonts = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap">`;
    const crumb = (t) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(t)}</span></nav>`;
    { const T = LVT[lk], url = `${B}${T.slug}.html`, data = `;window.__LV=${JSON.stringify({ l: T.l, t: FUNJ.love[lk], lang: lk, file: T.file, domain: SHOWN })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: "lv", extra: data, schema: faqLd(T.faq),
        body: `${crumb(T.nav)}${fonts}<section class="hero hsky"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="maker lan lv" data-lv><div class="mk-in"><div class="lv-ins"><input class="fq-in" maxlength="20" placeholder="${esc(T.l.a)}" autocomplete="off" enterkeyhint="next"><span class="lv-h" aria-hidden="true">❤</span><input class="fq-in" maxlength="20" placeholder="${esc(T.l.b)}" autocomplete="off" enterkeyhint="go"></div>
<button type="button" class="sc-go lv-go" data-go>${esc(T.l.go)}</button><p class="lv-friend calc-note" hidden></p><p class="lv-st calc-note" hidden></p><div class="lv-out" hidden><b></b><p></p></div>
<div class="lan-btns"><button type="button" class="sc-go" data-share>${I.share}<span>${esc(T.l.share)}</span></button><button type="button" class="sc-go alt" data-img>${I.img}<span>${esc(T.l.img)}</span></button></div><p class="ny-fun">${esc(T.l.fun)}</p></div>
<canvas class="mk-cv lan-cv" width="1080" height="1920"></canvas></section>${faqHtml(T)}${toolsHtml(lk, "lv")}<script src="/assets/love.js?v=${V_LV}" defer></script>` })); }
    { const T = MDT[lk], url = `${B}${T.slug}.html`, M = FUNJ.mind[lk], data = `;window.__MD=${JSON.stringify({ l: T.l, q: M.q, res: M.res, lang: lk, file: T.file, domain: SHOWN })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: "md", extra: data, schema: faqLd(T.faq),
        body: `${crumb(T.nav)}${fonts}<section class="hero hsky"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="maker lan md" data-md><div class="mk-in"><p class="md-friend calc-note" hidden></p>
<div class="md-start"><input class="fq-in" maxlength="20" placeholder="${esc(T.l.name)}" autocomplete="off" enterkeyhint="go"><button type="button" class="sc-go" data-go>${esc(T.l.start)} 🧠</button></div>
<div class="md-q" hidden><div class="md-top"><button type="button" class="md-back" data-back>${esc(T.l.back)}</button><span class="md-n"></span></div><div class="md-bar"><i></i></div><h2 class="md-qt"></h2><div class="md-as"></div></div>
<div class="md-end" hidden><div class="lv-out"><b></b><p></p></div><div class="lan-btns"><button type="button" class="sc-go" data-share>${I.share}<span>${esc(T.l.share)}</span></button><button type="button" class="sc-go alt" data-img>${I.img}<span>${esc(T.l.img)}</span></button></div><button type="button" class="md-again" data-again>${esc(T.l.again)}</button></div><p class="ny-fun">${esc(T.l.fun)}</p></div>
<canvas class="mk-cv lan-cv" width="1080" height="1920"></canvas></section>${faqHtml(T)}${toolsHtml(lk, "md")}<script src="/assets/mind.js?v=${V_MD}" defer></script>` })); }
    if (WORDS && WORDS[lk]) { const T = WDT[lk], url = `${B}${T.slug}.html`, W = WORDS[lk];
      const ans = Buffer.from(W.ans.map((w) => [...w].reverse().join("")).join(","), "utf8").toString("base64");
      const data = `;window.__WD=${JSON.stringify({ l: T.l, kb: T.kb, lang: lk, ans, ok: W.ok, start: "2026-12-30" })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: "wd", extra: data, schema: faqLd(T.faq),
        body: `${crumb(T.nav)}<section class="wd" data-wd><div class="wd-head"><h1>${esc(T.h1)} <span class="wd-num" dir="ltr"></span></h1><button type="button" class="wd-hb" data-help aria-label="${esc(T.l.help)}">?</button></div>
<div class="wd-help" hidden><p>${esc(T.intro)}</p><ul>${T.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>
<div class="wd-grid" dir="${lk === "ar" ? "rtl" : "ltr"}"></div><div class="wd-toast" role="status" hidden></div>
<div class="wd-end" hidden><p class="wd-res"></p><div class="wd-stats">${T.l.st.map((x) => `<div class="wd-stat"><b>0</b><span>${esc(x)}</span></div>`).join("")}</div><h3>${esc(T.l.dist)}</h3><div class="wd-dist"></div>
<div class="wd-next"><span>${esc(T.l.next)}</span><b class="wd-cd">00:00:00</b></div><div class="lan-btns"><button type="button" class="sc-go" data-share>${I.share}<span>${esc(T.l.share)}</span></button><button type="button" class="sc-go alt" data-wa><span>${esc(T.l.wa)}</span></button></div></div>
<div class="wd-kb" dir="${lk === "ar" ? "rtl" : "ltr"}"></div></section>${faqHtml(T)}${toolsHtml(lk, "wd")}<script src="/assets/word.js?v=${V_WD}" defer></script>` })); }
  }
  // ادعم الموقع
  if (SUP[lk]) {
    const T = SUP[lk], url = `${l.base}${T.slug}.html`;
    const box = (h, img, code, hint, net) => `<section class="calc sup-box"><h2>${esc(h)}</h2><img src="/assets/${img}?v=${VER(img)}" width="420" height="420" alt="QR" loading="lazy"><div class="sup-code" dir="ltr"><code>${esc(code)}</code><button type="button" class="sc-go" data-copy="${esc(code)}">${esc(T.copy)}</button></div>${net ? `<p class="sup-net"><b>${esc(T.net)}:</b> <span dir="ltr">Tron (TRC20)</span></p>` : ""}<p class="calc-note">${esc(hint)}</p></section>`;
    const sham = box(T.sham, "qr-sham.png", SUP.sham, T.shamH), usdt = box(T.usdt, "qr-usdt.png", SUP.usdt, T.usdtH, 1);
    write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.intro.slice(0, 160), noads: true, active: "sup",
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(T.nav)}</span></nav><section class="hero hcalc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>${lk === "ar" ? sham + usdt : usdt + sham}<p class="sup-thx">${esc(T.thanks)}</p><script src="/assets/names.js?v=${V_NM}" defer></script><script>window.__NMC=${JSON.stringify(T.copied)}</script>` }));
  }
  // معاني الأسماء (عربي + تركي)
  if (NMT[lk] && NMJ[lk]) {
    const T = NMT[lk], t = T.t, B = l.base, D = NMJ[lk], hub = `${B}${T.hub}.html`, pu = (n) => `${B}${T.page(n)}.html`, js = `<script src="/assets/names.js?v=${V_NM}" defer></script>`;
    const LAT_BY = lk === "ar" ? Object.fromEntries(LATIN.map((n) => [n.s, n])) : {};
    const enOf = (n) => lk !== "ar" ? null : LAT_BY[n.s] ? [LAT_BY[n.s].main, LAT_BY[n.s].alts] : n.en ? [n.en, []] : null;
    const faqLd = (faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, x]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: x } })) });
    const crumbs = (last) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span>${last ? `<a href="${hub}">${esc(T.nav)}</a><span aria-hidden="true">/</span><span>${esc(last)}</span>` : `<span>${esc(T.nav)}</span>`}</nav>`;
    const chip = (x) => `<button type="button" class="nm-c" data-copy="${esc(x)}">${esc(x)}</button>`;
    const links = (arr) => `<div class="ims-cities">${arr.map((x) => `<a href="${pu(x)}">${esc(x.n)}</a>`).join("")}</div>`;
    const sorted = (g) => D.filter((x) => x.g === g).sort((a, b) => a.n.localeCompare(b.n, lk));
    const C = D.length, cs = (x) => x.replace("{c}", C);
    const hubFaq = lk === "en" ? [["How do I find the meaning of a name?", "Type the name in the search box at the top of the page, or pick it from the boy or girl names lists, to open a page with its meaning, origin, Arabic spelling and other spellings."], ["Where do the meanings come from?", "Meanings are based on Arabic dictionaries and well-known books of names. Where a meaning is disputed or the name is modern, we say so."]] : lk === "ar" ? [["كيف أعرف معنى اسمي؟", "اكتب اسمك في خانة البحث أعلى الصفحة، أو اختره من قائمة أسماء الأولاد أو البنات، لتفتح صفحة فيها معناه وأصله ودلعه وزخرفته."], ["هل المعاني مأخوذة من مصادر موثوقة؟", "اعتمدنا على معاجم اللغة العربية وما هو مشهور في كتب الأسماء، وذكرنا الخلاف في الأسماء غير العربية."]] : [["İsmimin anlamını nasıl öğrenirim?", "Sayfanın üstündeki arama kutusuna ismini yaz ya da kız ve erkek isimleri listesinden seç."], ["Anlamlar nereden alındı?", "Anlamlar sözlüklerde ve isim kaynaklarında yaygın olarak kabul edilen açıklamalara dayanır."]];
    write(hub, layout(lk, { url: hub, title: `${cs(T.title)} | ${l.name}`, desc: cs(T.desc), active: "nm", schema: faqLd(hubFaq),
      body: `${crumbs()}<section class="hero hcalc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="calc nm-find" data-nm><input type="search" placeholder="${esc(T.ph)}" autocomplete="off" enterkeyhint="search"><div class="nm-hits"></div><p class="calc-note" hidden>${esc(T.none)}</p></section>
<section class="ims-all nm-all"><h2 class="ims-co">${esc(T.male)}</h2>${links(sorted("m"))}<h2 class="ims-co">${esc(T.female)}</h2>${links(sorted("f"))}<h2 class="ims-co">${esc(T.quran)}</h2>${links(D.filter((x) => x.q))}</section>
<section class="ivinfo">${hubFaq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</section>${toolsHtml(lk, "nm")}${js}` }));
    D.forEach((x, i) => {
      const url = pu(x), en = enOf(x), sub = (s) => s.replace(/\{n\}/g, x.n).replace("{m}", x.m).replace("{gw}", lk === "ar" ? (x.g === "m" ? "مذكر" : "مؤنث") : lk === "en" ? (x.g === "m" ? "boy" : "girl") : (x.g === "m" ? "erkek" : "kız")).replace("{ow}", t.oW[x.o] || (lk === "en" ? `of ${x.o} origin` : x.o));
      const faq = t.faq(x.n, x, en);
      const sims = D.filter((y) => y !== x && y.g === x.g).map((y, j) => [y, (y.n[0] === x.n[0] ? 0 : 1000) + Math.abs(D.indexOf(y) - i)]).sort((a, b) => a[1] - b[1]).slice(0, 14).map((a) => a[0]);
      const rows = [[t.meaning, x.m], [t.origin, lk === "en" ? x.o : (t.oW[x.o] || x.o)], [t.gender, x.g === "m" ? t.gm : t.gf], ...(x.q ? [[t.quran, x.q === 1 ? t.q1 : t.q2]] : []), ...(en ? [[t.en, en[0]]] : []), ...(lk === "en" ? [[t.ar, x.ar], ...(x.alt && x.alt.length ? [[t.alt, x.alt.join(", ")]] : [])] : [])];
      const latin = lk === "ar" ? (en ? en[0] : null) : lk === "en" ? x.n : x.n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
      const latLink = lk === "ar" && LAT_BY[x.s] ? `${B}ism-${x.s}-bil-injilizi.html` : null;
      write(url, layout(lk, { url, title: `${sub(t.title)} | ${l.name}`, desc: sub(t.desc).slice(0, 300), active: "nm", schema: faqLd(faq),
        body: `${crumbs(x.n)}<section class="hero hcalc"><h1>${esc(sub(t.h1))}</h1><p>${esc(sub(t.lead))}</p></section>
<section class="calc nm-card"><h2>${esc(t.card)}</h2><dl>${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd${a === t.en ? ' dir="ltr"' : lk === "en" && a === t.ar ? ' dir="rtl" lang="ar"' : ""}>${esc(b)}</dd></div>`).join("")}</dl></section>
${lk === "ar" ? `<section class="calc"><h2>${esc(sub(t.dl))}</h2><div class="nm-chips">${x.dl.map(chip).join("")}</div><p class="calc-note">${esc(t.dlTip)}</p></section>` : ""}
${lk === "ar" ? `<section class="calc"><h2>${esc(sub(t.zk))}</h2><div class="nm-chips nm-zk">${zkAr(x.n).map(chip).join("")}</div></section>` : ""}
${latin ? `<section class="calc"><h2>${esc(sub(t.zkEn))}</h2><div class="lat-fancy">${FANCY.map((f) => { const v = f(latin); return `<button type="button" class="lat-f" data-copy="${esc(v)}"><span>${esc(v)}</span><small>${esc(t.copy)}</small></button>`; }).join("")}</div></section>` : ""}
<div class="nm-more"><a class="spot" href="${linkFor(lk, "zk")}?n=${encodeURIComponent(x.n)}"><span class="ii">${I.font}</span><span class="st"><b>${esc(sub(t.moreZk))}</b><small>${esc(zkFor(lk).nav)}</small></span></a>${lk === "en" ? `<a class="spot" href="${linkFor(lk, "kh")}"><span class="ii">${I.spark}</span><span class="st"><b>${esc(sub(t.cal))}</b><small>${esc(khFor(lk).nav)}</small></span></a>` : ""}${latLink ? `<a class="spot" href="${latLink}"><span class="ii">${I.globe}</span><span class="st"><b>${esc(sub(t.enMore))}</b><small>${esc(LAT.nav)}</small></span></a>` : ""}</div>
<section class="ivinfo">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<nav class="others"><h2>${esc(sub(t.sim))}</h2><div>${sims.map((y) => `<a href="${pu(y)}">${esc(y.n)}</a>`).join("")}</div><p><a href="${hub}">${esc(t.all)}</a></p></nav>${js}<script>window.__NMC=${JSON.stringify(t.copied)}</script>` }));
    });
  }
  // اسمك بالإنجليزي (عربي فقط)
  if (lk === "ar") {
    const T = LAT, B = l.base, hub = `${B}${T.slug}.html`, nUrl = (n) => `${B}ism-${n.s}-bil-injilizi.html`;
    const data = `;window.__DR=${JSON.stringify({ mode: "latin", l: T.l, lang: "ar", ep: CFG.aiEndpoint || "", names: Object.fromEntries(LATIN.map((n) => [n.ar.replace(/[أإآ]/g, "ا").replace(/ة$/, "ه").replace(/ى$/, "ي"), [n.main, n.alts, nUrl(n)]])) })}`;
    const fancy = (m) => `<section class="calc"><h2>${esc(T.l.fancy)}</h2><div class="lat-fancy">${FANCY.map((f) => { const t = f(m); return `<button type="button" class="lat-f" data-copy="${esc(t)}"><span>${esc(t)}</span><small>${esc(T.l.copy)}</small></button>`; }).join("")}</div></section>`;
    const list = (g) => `<h3 class="ims-co">${esc(g === "m" ? T.l.male : T.l.female)}</h3><div class="ims-cities">${LATIN.filter((n) => n.g === g).map((n) => `<a href="${nUrl(n)}">${esc(n.ar)}</a>`).join("")}</div>`;
    const faqLd = (faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, x]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: x } })) });
    const tool = `<section class="calc lat" data-lat><div class="lat-in"><input type="text" maxlength="40" placeholder="${esc(T.l.ph)}" autocomplete="off"><button type="button" class="sc-go" data-go>${esc(T.l.go)}</button></div><div class="lat-out" hidden></div></section>`;
    const js = `<script src="/assets/dream.js?v=${V_DR}" defer></script>`;
    write(hub, layout(lk, { url: hub, title: `${T.title} | ${l.name}`, desc: T.desc, active: "lat", extra: data, schema: faqLd(T.faq),
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(T.nav)}</span></nav><section class="hero hcalc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>${tool}
<section class="ims-all">${list("m")}${list("f")}</section><section class="ivinfo">${T.faq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</section>${toolsHtml(lk, "lat")}${js}` }));
    for (const n of LATIN) {
      const url = nUrl(n), v = { n: n.ar, m: n.main, alts: n.alts.join("، ") }, sub = (s) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
      const sibs = LATIN.filter((x) => x.g === n.g && x !== n);
      write(url, layout(lk, { url, title: `${sub(T.name.title)} | ${l.name}`, desc: sub(T.name.intro), active: "lat", extra: data,
        body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><a href="${hub}">${esc(T.nav)}</a><span aria-hidden="true">/</span><span>${esc(n.ar)}</span></nav>
<section class="hero hcalc"><h1>${esc(sub(T.name.h1))}</h1><p>${esc(sub(T.name.intro))}</p></section>
<section class="calc lat-res"><div class="lat-main"><small>${esc(T.l.main)}</small><b dir="ltr">${esc(n.main)}</b><button type="button" class="lt-copy" data-copy="${esc(n.main)}">${esc(T.l.copy)}</button></div><p class="mk-l">${esc(T.l.alts)}</p><div class="lat-alts" dir="ltr">${n.alts.map((a) => `<button type="button" data-copy="${esc(a)}">${esc(a)}</button>`).join("")}</div><p class="calc-note">${esc(T.l.note)}</p></section>
${fancy(n.main)}${NMJ.ar.some((y) => y.s === n.s) ? `<a class="spot" href="/${NMT.ar.page(n)}.html"><span class="ii">${I.spark}</span><span class="st"><b>معنى اسم ${esc(n.ar)}</b><small>أصله ودلعه وزخرفته</small></span></a>` : ""}<a class="spot" data-k="zk" href="${linkFor(lk, "zk")}"><span class="ii">${I.font}</span><span class="st"><b>${esc(zkFor(lk).nav)}</b><small>${esc(n.ar)} · ${esc(n.main)}</small></span><span class="sgo">${esc(toolsH(lk)[1])}</span></a>
<h2 class="dr-try">${esc(T.h1)}</h2>${tool}<nav class="others"><h2>${esc(n.g === "m" ? T.l.male : T.l.female)}</h2><div>${sibs.map((x) => `<a href="${nUrl(x)}">${esc(x.ar)}</a>`).join("")}</div></nav>${js}` }));
    }
  }

  // مين بيعرفني + رسالة بموعد + فانوس رمضان
  if (INV_HOST[lk] === lk && FQT[lk]) {
    const B = l.base, ep = CFG.aiEndpoint || "", crumb = (nav) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${B}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(nav)}</span></nav>`;
    // مين بيعرفني أكتر
    { const T = FQT[lk], url = `${B}${T.slug}.html`, view = `${B}f.html`, js = `<script src="/assets/fq.js?v=${V_FQ}" defer></script>`;
      const data = `;window.__FQ=${JSON.stringify({ l: T.l, qs: T.qs.map(([q, p, o]) => ({ q, p, o })), ep, lang: lk, view, make: url })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: "fq", extra: data,
        body: `${crumb(T.nav)}<section class="hero hgb"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section><section class="fq" data-fq="make"><div class="fq-card fq-intro"><span class="fq-emo">🤝</span><ol class="fq-steps">${(lk === "ar" ? ["جاوب عن حالك على 10 أسئلة", "ابعت الرابط لأصحابك أو حطه حالة", "شوف مين بيعرفك أكتر بالترتيب"] : lk === "tr" ? ["Kendinle ilgili 10 soruyu cevapla", "Linki arkadaşlarına gönder ya da durumuna koy", "Seni en iyi kimin tanıdığını sıralamada gör"] : ["Answer 10 questions about yourself", "Send the link to friends or post it on your status", "See who knows you best on the leaderboard"]).map((x) => `<li>${esc(x)}</li>`).join("")}</ol><button type="button" class="sc-go" data-start>${esc(T.l.start)}</button></div></section>${toolsHtml(lk, "fq")}${js}` }));
      write(view, layout(lk, { url: view, title: `${T.h1} | ${l.name}`, desc: T.desc, noindex: true, noads: true, extra: data, body: `<section class="fq" data-fq="play"><div class="fq-card"><p class="dr-wait">…</p></div></section>${js}` })); }
    // رسالة بتنفتح بموعد
    { const T = TCT[lk], url = `${B}${T.slug}.html`, view = `${B}t.html`, js = `<script src="/assets/tc.js?v=${V_TC}" defer></script>`;
      const t0 = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()), hy0 = toHij(t0).y;
      const nextH = (m, d) => { let ms = fromHij(hy0, m, d); if (ms == null || ms <= t0) ms = fromHij(hy0 + 1, m, d); return ms; };
      const ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
      const dates = { fitr: ymd(nextH(10, 1)), adha: ymd(nextH(12, 10)), ramadan: ymd(nextH(9, 1)), newyear: `${new Date(t0).getUTCFullYear() + 1}-01-01`, date: "" };
      const occ = Object.fromEntries(Object.entries(T.occ).map(([k, v]) => [k, [v, dates[k]]]));
      const data = `;window.__TC=${JSON.stringify({ l: T.l, occ, ep, lang: lk, view, make: url, loc: IMS[lk] ? IMS[lk].loc : lk })}`;
      write(url, layout(lk, { url, title: `${T.title} | ${l.name}`, desc: T.desc, active: "tc", extra: data,
        body: `${crumb(T.nav)}<section class="hero hsc"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="calc tc" data-tc="make"><div class="calc-sel two"><label class="sky-f"><b>${esc(T.l.to)}</b><input name="to" maxlength="40" placeholder="${esc(T.l.toPh)}"></label><label class="sky-f"><b>${esc(T.l.from)}</b><input name="from" maxlength="40" placeholder="${esc(T.l.fromPh)}"></label></div>
<label class="sky-f"><b>${esc(T.l.msg)}</b><textarea rows="5" maxlength="700" placeholder="${esc(T.l.msgPh)}"></textarea></label>
<p class="mk-l">${esc(T.l.when)}</p><div class="sc-types">${Object.entries(T.occ).map(([k, v], i) => `<button type="button" data-occ="${k}" aria-pressed="${!i}">${esc(v)}</button>`).join("")}</div>
<label class="sky-f tc-date" hidden><input type="date" name="date"></label><p class="tc-when"></p>
<button type="button" class="sc-go" data-go>🔒 ${esc(T.l.go)}</button><p class="calc-err" hidden></p></section>${toolsHtml(lk, "tc")}${js}` }));
      write(view, layout(lk, { url: view, title: `${T.h1} | ${l.name}`, desc: T.desc, noindex: true, noads: true, extra: data, body: `<section class="tc-view" data-tc="view"><div class="fq-card"><p class="dr-wait">…</p></div></section>${js}` })); }

    // سنتك الجديدة باسمك
    { const T = NYT[lk], Y = NY_Y, yy = (x) => String(x).replace(/\{y\}/g, Y), url = `${B}${T.slug}.html`, js = `<script src="/assets/ny.js?v=${V_NY}" defer></script>`;
      const lab = JSON.parse(yy(JSON.stringify(T.l)));
      const data = `;window.__NY=${JSON.stringify({ l: lab, d: NYJ[lk], y: Y, lang: lk, file: T.file, domain: SHOWN, ep: CFG.aiEndpoint || "" })}`;
      const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: T.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
      const nyl = linkFor(lk, "t:newyear");
      write(url, layout(lk, { url, title: `${yy(T.title)} | ${l.name}`, desc: yy(T.desc), active: "ny", extra: data, schema: faqLd,
        body: `${crumb(yy(T.nav))}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Cinzel:wght@700&display=swap"><section class="hero hsky"><h1>${esc(yy(T.h1))}</h1><p>${esc(yy(T.intro))}</p></section>
<section class="maker lan ny" data-ny><div class="mk-in"><div class="ny-row"><input class="fq-in" maxlength="24" placeholder="${esc(lab.namePh)}" autocomplete="off" enterkeyhint="go"><button type="button" class="sc-go" data-go>${esc(lab.go)}</button></div><p class="ny-friend calc-note" hidden></p>
<p class="mk-l">${esc(lab.style)}</p><div class="lan-g">${Object.entries(lab.styles).map(([g, n], i) => `<button type="button" data-g="${g}" aria-pressed="${!i}"><i></i>${esc(n)}</button>`).join("")}</div>
<div class="lan-btns"><button type="button" class="sc-go" data-vid>${I.play}<span>${esc(lab.vid)}</span></button><button type="button" class="sc-go alt" data-img>${I.img}<span>${esc(lab.img)}</span></button><button type="button" class="sc-go alt" data-share>${I.share}<span>${esc(lab.share)}</span></button></div><p class="lan-st calc-note" hidden></p><p class="ny-fun">${esc(lab.fun)}</p></div>
<canvas class="mk-cv lan-cv" width="1080" height="1920"></canvas></section>
<section class="ivinfo"><h2>${esc(T.faqH)}</h2>${T.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}${nyl ? `<p><a href="${nyl}">${esc(lk === "tr" ? "Yılbaşı mesajları" : lk === "en" ? "New Year wishes and messages" : "عبارات تهنئة برأس السنة")}</a></p>` : ""}</section>${toolsHtml(lk, "ny")}${js}` })); }
    // فانوس رمضان
    { const T = LANT[lk], url = `${B}${T.slug}.html`, js = `<script src="/assets/lantern.js?v=${V_LAN}" defer></script>`;
      let hy = toHij(Date.now()).y; if (Date.now() >= fromHij(hy, 10, 1)) hy += 1; const gy = new Date(fromHij(hy, 9, 1)).getUTCFullYear();
      const data = `;window.__LAN=${JSON.stringify({ l: T.l, lang: lk, file: T.file, domain: SHOWN, ep: CFG.aiEndpoint || "" })}`;
      write(url, layout(lk, { url, title: `${T.title.replace("{gy}", gy)} | ${l.name}`, desc: T.desc, active: "lan", extra: data,
        body: `${crumb(T.nav)}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap"><section class="hero hsky"><h1>${esc(T.h1)}</h1><p>${esc(T.intro)}</p></section>
<section class="maker lan" data-lan><div class="mk-in"><input class="fq-in" maxlength="24" placeholder="${esc(T.l.namePh)}" autocomplete="off">
<p class="mk-l">${esc(T.l.phrase)}</p><div class="sc-types">${T.l.phrases.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${!i}">${esc(p)}</button>`).join("")}</div>
<p class="mk-l">${esc(T.l.glass)}</p><div class="lan-g">${Object.entries(T.l.styles).map(([g, n], i) => `<button type="button" data-g="${g}" aria-pressed="${!i}"><i></i>${esc(n)}</button>`).join("")}</div>
<div class="lan-btns"><button type="button" class="sc-go" data-vid>${I.play}<span>${esc(T.l.vid)}</span></button><button type="button" class="sc-go alt" data-img>${I.img}<span>${esc(T.l.img)}</span></button><button type="button" class="sc-go alt" data-share>${I.share}<span>${esc(T.l.share)}</span></button></div><p class="lan-st calc-note" hidden></p></div>
<canvas class="mk-cv lan-cv" width="1080" height="1920"></canvas></section>${toolsHtml(lk, "lan")}${js}` })); }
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
<section class="list verses">${t.verses.map((v, i) => verseHtml(t, v, i) + (i === 3 ? poemSpot(lk) : "")).join("")}</section>
${toolsHtml(lk, "poetry")}
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
    }
  }

  // صفحات المواضيع
  for (const k of cats) {
    const c = C[lk][k], url = catUrl(lk, k); c.quotes = [...new Set(c.quotes)];
    const others = cats.filter((x) => x !== k).map((x) => `<a data-c="${x}" href="${catUrl(lk, x)}">${esc(C[lk][x].nav)}</a>`).join("");
    const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: c.h1, item: `${ORIGIN}${url}` }] };
    write(url, layout(lk, { url, title: `${boostTitle(lk, k, c.title, c.quotes.length)} | ${l.name}`, desc: c.desc, color: c.color, active: k, tash: lk === "ar" && TASH_ON.has(k), alts: l.hreflang ? altsFor(k) : null, schema: crumbs,
      body: `<nav class="crumbs" aria-label="breadcrumb"><a href="${l.base}">${l.ui.home}</a><span aria-hidden="true">/</span><span>${esc(c.nav)}</span></nav>
<section class="hero"><h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p><span class="nb">${l.ui.count(c.quotes.length)}</span></section>${sibsOf(lk, k)}${dialAlt(lk, k)}${k === "ramadanduas" && (lk === "ar" || lk === "khaleeji") ? `<a class="dial-alt" href="/${RDAYS.hub.slug}.html">دعاء لكل يوم من أيام رمضان: من اليوم الأول إلى الثلاثين</a>` : ""}
<section class="list">${c.quotes.map((q, i) => quoteHtml(lk, k, q, i) + (i === 4 && c.quotes.length > 8 ? spotHtml(lk, k) : "")).join("")}</section>
${toolsHtml(lk, spotKey(k))}
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
  }
  if (!l.legal) for (const [k, [h, html]] of Object.entries(LEGAL[lk])) {
    const url = legalUrl(lk, k);
    write(url, layout(lk, { url, title: `${h} | ${l.name}`, desc: `${h} | ${l.name}`, body: `<article class="legal"><h1>${esc(h)}</h1>${html}</article>` }));
  }
}

// 404، sitemap، robots، ads.txt، الأيقونة، والملفات الثابتة
write("404.html", layout("ar", { url: "/404.html", title: `الصفحة غير موجودة | ${CFG.nameAr}`, desc: "", body: `<section class="intro"><h1>الصفحة غير موجودة</h1><p>الرابط قديم أو فيه خطأ. <a href="/">ارجع للرئيسية</a> واختر موضوعًا.</p></section>` }));
pages.pop();
// تاريخ آخر تعديل حقيقي لكل صفحة (يقارن مع نسخة الموقع المنشورة) + قائمة التغييرات لـ IndexNow
const INDEXNOW_KEY = "107b3b6860bfc7744f83b5bff8df142a";
const PREV = (() => { try { return JSON.parse(fs.readFileSync("prev-manifest.json", "utf8")); } catch { return {}; } })();
const TODAY = new Date().toISOString().slice(0, 10), MAN = {}, CHANGED = [];
for (const u of pages) {
  const f = path.join(OUT, u.endsWith("/") ? u + "index.html" : u);
  let h = ""; try { h = crypto.createHash("sha1").update(fs.readFileSync(f, "utf8").replace(/\?v=[0-9a-z]+/g, "")).digest("hex").slice(0, 12); } catch {}
  const p = PREV[u]; MAN[u] = p && p[0] === h ? p : [h, TODAY];
  if (!p || p[0] !== h) CHANGED.push(ORIGIN + u);
}
write("indexnow-manifest.json", JSON.stringify(MAN));
write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
fs.writeFileSync("indexnow-changed.json", JSON.stringify({ host: new URL(ORIGIN).host, key: INDEXNOW_KEY, keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`, urlList: CHANGED.slice(0, 9000) }));
fs.writeFileSync("indexnow-all.json", JSON.stringify({ host: new URL(ORIGIN).host, key: INDEXNOW_KEY, keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`, urlList: pages.map((u) => ORIGIN + u) }));
console.log(`IndexNow: ${CHANGED.length} صفحة جديدة أو معدّلة`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${ORIGIN}${u}</loc><lastmod>${MAN[u][1]}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
if (CFG.adsenseClient) write("ads.txt", `google.com, ${CFG.adsenseClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
write("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F2942"/><stop offset="1" stop-color="#0E1322"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98321"/><stop offset=".45" stop-color="#E2AE3F"/><stop offset="1" stop-color="#F6D77B"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#bg)"/><rect x="3.5" y="3.5" width="57" height="57" rx="12" fill="none" stroke="#E2AE3F" stroke-opacity=".35" stroke-width="1"/><g transform="translate(9.68,102.99) scale(0.10704,-0.10704)"><path d="M307 503Q270 503 248.0 527.5Q226 552 226 594Q226 642 244.5 677.0Q263 712 293.5 744.0Q324 776 359 814L368 810Q346 784 328.0 765.0Q310 746 299.0 728.5Q288 711 288 689Q288 672 298.0 663.0Q308 654 322.5 648.5Q337 643 351.5 636.0Q366 629 376.0 616.0Q386 603 386 579Q386 544 364.0 523.5Q342 503 307 503ZM112 503Q75 503 53.0 527.5Q31 552 31 594Q31 642 49.5 677.0Q68 712 98.5 744.0Q129 776 164 814L173 810Q151 784 133.0 765.0Q115 746 104.0 728.5Q93 711 93 689Q93 672 103.0 663.0Q113 654 127.5 648.5Q142 643 156.5 636.0Q171 629 181.0 616.0Q191 603 191 579Q191 544 169.0 523.5Q147 503 112 503Z" fill="url(#gd)"/></g></svg>`);
for (const f of ["favicon.ico", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "og-image.png"]) { const src = SRC("assets", f); if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, f)); }
write("site.webmanifest", JSON.stringify({ name: L.ar.name, short_name: L.ar.name, icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }], theme_color: "#161B26", background_color: "#161B26", display: "standalone", start_url: "/" }));
if (!BASE) write("CNAME", `${CFG.domain}\n`);
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of ["style.css", "app.js", "invite.js", "ai.js", "zkh.js", "vid.js", "kht.js", "sky.js", "sky.json", "sc.js", "ft.js", "gb.js", "calc.js", "lang.js", "sheila.js", "az.js", "sadu.js", "pt.js", "imsak.js", "salah.js", "dream.js", "fq.js", "tc.js", "lantern.js", "ny.js", "names.js", "qr-usdt.png", "qr-sham.png", "love.js", "mind.js", "word.js", "nycd.js", "img.js", "preg.js"]) fs.copyFileSync(SRC("assets", f), path.join(OUT, "assets", f));
const cssColors = Object.entries(COLORS).map(([k, [a, b, c]]) => `[data-c="${k}"]{--c1:${a};--c2:${b};--c3:${c}}`).join("\n");
fs.appendFileSync(path.join(OUT, "assets", "style.css"), `\n${cssColors}\n`);
console.log(`✓ ${pages.length} صفحة → site/`);
