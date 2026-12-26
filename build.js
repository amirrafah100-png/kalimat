// مولّد موقع «كلمات / Sözler / Kalimat» — صفحات ثابتة بأربع أقسام: عربي، خليجي، تركي، إنجليزي.
// التشغيل: node build.js  ← الناتج بمجلد site/
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "site");
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
// بدون دومين: الموقع بيشتغل على github.io تحت مسار الريبو (basePath)
const BASE = (CFG.basePath || "").replace(/\/$/, "");
const ORIGIN = `https://${CFG.domain}${BASE}`;
const SHOWN = `${CFG.domain}${BASE}`;
const ORDER = ["ramadan", "newyear", "love", "mother", "friendship", "sad", "graduation", "birthday"];

// ألوان كل تصنيف (الصفحة + خلفية الصورة)
export const COLORS = {
  ramadan: ["#0E5C55", "#0A3F3B", "#E3B55B"],
  newyear: ["#2B2F7A", "#171944", "#F2D98C"],
  love: ["#A3284E", "#6B1533", "#FFD3DE"],
  mother: ["#7E4378", "#4E2549", "#F6D7F0"],
  friendship: ["#16707F", "#0C4650", "#BDEFF5"],
  sad: ["#3B4658", "#1F2633", "#D5DCE8"],
  graduation: ["#25553B", "#133222", "#E7D58A"],
  birthday: ["#5B3FC4", "#33227A", "#FFE08A"],
};

const L = {
  ar: {
    lang: "ar", dir: "rtl", base: "/", hreflang: "ar", name: CFG.nameAr, label: "العربية", serif: "ar",
    ui: { copy: "نسخ", copied: "تم النسخ", image: "صورة", share: "مشاركة", status: "حالة", square: "مربع", save: "حفظ الصورة", close: "إغلاق", more: "مواضيع ثانية", about: "من نحن", privacy: "سياسة الخصوصية", contact: "تواصل معنا", count: (n) => `${n} عبارة`, imgHint: "الصورة بمقاس حالة واتساب والستوري" },
    homeTitle: `${CFG.nameAr}: عبارات قصيرة جاهزة للنسخ وصور للحالة`,
    homeDesc: "عبارات قصيرة لرمضان ورأس السنة والحب والأم والصداقة والتخرج وعيد الميلاد. انسخها بضغطة أو حمّلها صورة لحالة واتساب.",
    homeH1: "عبارات قصيرة، جاهزة للنسخ وللحالة",
    homeIntro: "اختر الموضوع، انسخ العبارة بضغطة، أو حمّلها صورة بمقاس حالة واتساب والستوري.",
  },
  khaleeji: {
    lang: "ar", dir: "rtl", base: "/khaleeji/", hreflang: null, name: CFG.nameAr, label: "خليجي", serif: "ar", legal: "ar",
    ui: { copy: "نسخ", copied: "تم النسخ", image: "صورة", share: "مشاركة", status: "حالة", square: "مربع", save: "حفظ الصورة", close: "إغلاق", more: "مواضيع ثانية", about: "من نحن", privacy: "سياسة الخصوصية", contact: "تواصل معنا", count: (n) => `${n} عبارة`, imgHint: "الصورة بمقاس الحالة والسناب" },
    homeTitle: `عبارات خليجية قصيرة: رمضان، حب، أم، الربع | ${CFG.nameAr}`,
    homeDesc: "عبارات باللهجة الخليجية لرمضان والسنة الجديدة والحب والأم والربع والتخرج وعيد الميلاد. انسخها أو حمّلها صورة للحالة.",
    homeH1: "عبارات باللهجة الخليجية",
    homeIntro: "كلام حلو مثل ما نقوله. اختر الموضوع، انسخ العبارة، أو حمّلها صورة جاهزة للحالة والسناب.",
  },
  tr: {
    lang: "tr", dir: "ltr", base: "/tr/", hreflang: "tr", name: CFG.nameTr, label: "Türkçe", serif: "lat",
    ui: { copy: "Kopyala", copied: "Kopyalandı", image: "Resim", share: "Paylaş", status: "Durum", square: "Kare", save: "Resmi kaydet", close: "Kapat", more: "Diğer konular", about: "Hakkımızda", privacy: "Gizlilik politikası", contact: "İletişim", count: (n) => `${n} söz`, imgHint: "WhatsApp durumu ve hikâye boyutunda" },
    homeTitle: `${CFG.nameTr}: Kısa Sözler ve Mesajlar, Durum İçin Resimli`,
    homeDesc: "Ramazan, yeni yıl, aşk, anne, dostluk, mezuniyet ve doğum günü için kısa sözler. Tek dokunuşla kopyala ya da durum resmi olarak indir.",
    homeH1: "Kısa sözler, kopyalamaya ve duruma hazır",
    homeIntro: "Konuyu seç, sözü tek dokunuşla kopyala ya da WhatsApp durumu boyutunda resim olarak indir.",
  },
  en: {
    lang: "en", dir: "ltr", base: "/en/", hreflang: "en", name: CFG.nameEn, label: "English", serif: "lat",
    ui: { copy: "Copy", copied: "Copied", image: "Image", share: "Share", status: "Status", square: "Square", save: "Save image", close: "Close", more: "More topics", about: "About", privacy: "Privacy policy", contact: "Contact", count: (n) => `${n} quotes`, imgHint: "Sized for WhatsApp status and stories" },
    homeTitle: `${CFG.nameEn}: Short Quotes and Wishes, Ready to Copy or Share as an Image`,
    homeDesc: "Short wishes and quotes for Ramadan, New Year, love, mom, friendship, graduation and birthdays. Copy in one tap or save as a status image.",
    homeH1: "Short quotes, ready to copy and share",
    homeIntro: "Pick a topic, copy a quote in one tap, or save it as an image sized for WhatsApp status and stories.",
  },
};
const LANGS = Object.keys(L);
const C = Object.fromEntries(LANGS.map((k) => [k, JSON.parse(fs.readFileSync(path.join(ROOT, "content", `${k}.json`), "utf8"))]));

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

const FONTS = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;600&family=IBM+Plex+Sans:wght@400;600&family=Lora:wght@500&display=swap";

function layout(lk, { url, title, desc, body, alts, color, schema }) {
  const l = L[lk];
  pages.push(url);
  const nav = LANGS.map((k) => `<a href="${L[k].base}"${k === lk ? ' aria-current="true"' : ""} lang="${L[k].lang}">${L[k].label}</a>`).join("");
  const hl = alts ? Object.entries(alts).map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${ORIGIN}${u}">`).join("") : "";
  const K = { dir: l.dir, ui: { copy: l.ui.copy, copied: l.ui.copied, status: l.ui.status, square: l.ui.square, save: l.ui.save, close: l.ui.close, imgHint: l.ui.imgHint, share: l.ui.share }, serif: l.serif, domain: SHOWN, colors: COLORS };
  return `<!doctype html>
<html lang="${l.lang}" dir="${l.dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ORIGIN}${url}">${hl}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${ORIGIN}${url}">
<meta name="theme-color" content="${color ? COLORS[color][0] : "#1D2433"}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${CFG.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(CFG.googleSiteVerification)}">` : ""}${CFG.adsenseClient ? `<meta name="google-adsense-account" content="${esc(CFG.adsenseClient)}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CFG.adsenseClient)}" crossorigin="anonymous"></script>` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/assets/style.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head>
<body class="${l.serif}"${color ? ` data-c="${color}"` : ""}>
<header class="top"><a class="mark" href="${l.base}">${esc(l.name)}</a><nav class="langs" aria-label="Language">${nav}</nav></header>
<main>${body}</main>
<footer class="foot"><nav>${["about", "privacy", "contact"].map((k) => `<a href="${legalUrl(lk, k)}">${l.ui[k]}</a>`).join("")}</nav><p>© ${new Date().getFullYear()} ${esc(l.name)} · ${esc(SHOWN)}</p></footer>
<dialog class="img" id="imgdlg"><form method="dialog" class="dlg"><div class="fmt" role="radiogroup"><button type="button" data-f="story" aria-pressed="true">${l.ui.status}</button><button type="button" data-f="square" aria-pressed="false">${l.ui.square}</button></div><canvas id="cv" width="1080" height="1920"></canvas><p class="hint">${l.ui.imgHint}</p><div class="row"><button type="button" class="pri" data-a="save">${l.ui.save}</button><button value="close">${l.ui.close}</button></div></form></dialog>
<script>window.__K=${JSON.stringify(K)}</script><script src="/assets/app.js" defer></script>
</body></html>`;
}

const quoteHtml = (lk, key, q, i) => `<figure class="q" id="${C[lk][key].slug}-${i + 1}"><blockquote>${esc(q)}</blockquote><div class="acts"><button type="button" data-a="copy">${L[lk].ui.copy}</button><button type="button" data-a="img">${L[lk].ui.image}</button><button type="button" data-a="share">${L[lk].ui.share}</button></div></figure>`;

const altsFor = (key) => {
  const a = {}; for (const k of LANGS) if (L[k].hreflang && C[k][key]) a[L[k].hreflang] = catUrl(k, key);
  a["x-default"] = catUrl("ar", key); return a;
};
const homeAlts = () => { const a = {}; for (const k of LANGS) if (L[k].hreflang) a[L[k].hreflang] = L[k].base; a["x-default"] = "/"; return a; };

fs.rmSync(OUT, { recursive: true, force: true });

for (const lk of LANGS) {
  const l = L[lk], cats = ORDER.filter((k) => C[lk][k]);
  // الرئيسية: لوحات المواضيع، كل لوحة بلونها وأول عبارة منها
  const tiles = cats.map((k) => { const c = C[lk][k]; return `<a class="tile" data-c="${k}" href="${catUrl(lk, k)}"><span class="tn">${esc(c.nav)}</span><span class="tq">${esc(c.quotes[0])}</span><span class="tc">${l.ui.count(c.quotes.length)}</span></a>`; }).join("");
  const site = { "@context": "https://schema.org", "@type": "WebSite", name: l.name, url: `${ORIGIN}${l.base}`, inLanguage: l.lang };
  write(path.join(l.base, "index.html"), layout(lk, { url: l.base, title: l.homeTitle, desc: l.homeDesc, alts: l.hreflang ? homeAlts() : null, schema: site,
    body: `<section class="intro"><h1>${esc(l.homeH1)}</h1><p>${esc(l.homeIntro)}</p></section><section class="tiles">${tiles}</section>` }));

  for (const k of cats) {
    const c = C[lk][k], url = catUrl(lk, k);
    const others = cats.filter((x) => x !== k).map((x) => `<a data-c="${x}" href="${catUrl(lk, x)}">${esc(C[lk][x].nav)}</a>`).join("");
    const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: l.name, item: `${ORIGIN}${l.base}` }, { "@type": "ListItem", position: 2, name: c.h1, item: `${ORIGIN}${url}` }] };
    write(url, layout(lk, { url, title: `${c.title} | ${l.name}`, desc: c.desc, color: c.color, alts: l.hreflang ? altsFor(k) : null, schema: crumbs,
      body: `<section class="hero"><h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p></section>
<section class="list" data-c="${c.color}">${c.quotes.map((q, i) => quoteHtml(lk, k, q, i)).join("")}</section>
<nav class="others" aria-label="${l.ui.more}"><h2>${l.ui.more}</h2><div>${others}</div></nav>` }));
  }
  if (!l.legal) for (const [k, [h, html]] of Object.entries(LEGAL[lk])) {
    const url = legalUrl(lk, k);
    write(url, layout(lk, { url, title: `${h} | ${l.name}`, desc: `${h} — ${l.name}`, body: `<article class="legal"><h1>${esc(h)}</h1>${html}</article>` }));
  }
}

// 404، sitemap، robots، ads.txt، الأيقونة، والملفات الثابتة
write("404.html", layout("ar", { url: "/404.html", title: `الصفحة غير موجودة | ${CFG.nameAr}`, desc: "", body: `<section class="intro"><h1>الصفحة غير موجودة</h1><p><a href="/">ارجع للرئيسية</a> واختر موضوعًا.</p></section>` }));
pages.pop();
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
if (CFG.adsenseClient) write("ads.txt", `google.com, ${CFG.adsenseClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
write("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1D2433"/><text x="32" y="44" font-size="34" text-anchor="middle" fill="#E3B55B" font-family="serif">ك</text></svg>`);
if (!BASE) write("CNAME", `${CFG.domain}\n`);
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of ["style.css", "app.js"]) fs.copyFileSync(path.join(ROOT, "assets", f), path.join(OUT, "assets", f));
const cssColors = Object.entries(COLORS).map(([k, [a, b, c]]) => `[data-c="${k}"]{--c1:${a};--c2:${b};--c3:${c}}`).join("\n");
fs.appendFileSync(path.join(OUT, "assets", "style.css"), `\n${cssColors}\n`);
console.log(`✓ ${pages.length} صفحة → site/`);
