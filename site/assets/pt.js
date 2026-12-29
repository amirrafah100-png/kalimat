// حساب مواقيت الصلاة فلكيًا (طريقة PrayTimes المعروفة) — يعمل في المتصفح وفي build.js
(function (g) {
  const R = Math.PI / 180, sin = (d) => Math.sin(d * R), cos = (d) => Math.cos(d * R), tan = (d) => Math.tan(d * R);
  const asin = (x) => Math.asin(x) / R, acos = (x) => Math.acos(x) / R, atan2 = (y, x) => Math.atan2(y, x) / R, acot = (x) => Math.atan(1 / x) / R;
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  // طرق الحساب: زاوية الفجر، والعشاء (زاوية أو دقائق بعد المغرب)
  const M = {
    umm: { f: 18.5, i: "90", ir: "120", adj: {} }, // أم القرى (رمضان: 120 دقيقة)
    mwl: { f: 18, i: 17 }, egypt: { f: 19.5, i: 17.5 }, gulf: { f: 18.2, i: 18.2 }, kw: { f: 18, i: 17.5 },
    qa: { f: 18, i: "90" }, isna: { f: 15, i: 15 }, kar: { f: 18, i: 18 }, jakim: { f: 20, i: 18 }, jo: { f: 18, i: 18 }, ma: { f: 19, i: 17 }, tn: { f: 18, i: 18 }, tr: { f: 18, i: 17, adj: { f: 0.5, sr: -6.5, z: 5, a: 4, m: 6, i: -0.5 } }, // مع «تمكين» ديانت
  };
  function sun(jd) {
    const D = jd - 2451545, gg = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(gg) + 0.02 * sin(2 * gg), 360), e = 23.439 - 0.00000036 * D;
    const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    return { d: asin(sin(e) * sin(L)), eq: q / 15 - RA };
  }
  // dayMs: منتصف ليل اليوم بتوقيت UTC. النتيجة: لحظات UTC بالميلي ثانية
  function times(dayMs, lat, lng, method, ramadan) {
    const m = M[method] || M.mwl, jd0 = dayMs / 864e5 + 2440587.5 - lng / 360;
    const noon = (t) => fix(12 - sun(jd0 + t).eq, 24);
    const ang = (a, t, ccw) => { const s = sun(jd0 + t), n = noon(t), T = acos((-sin(a) - sin(s.d) * sin(lat)) / (cos(s.d) * cos(lat))) / 15; return n + (ccw ? -T : T); };
    const asr = (t) => { const s = sun(jd0 + t), a = -acot(1 + tan(Math.abs(lat - s.d))); return ang(a, t, false); };
    let T = { f: 5, sr: 6, z: 12, a: 13, ss: 18, i: 18 };
    for (let k = 0; k < 2; k++) {
      const p = (h) => h / 24;
      T = { f: ang(m.f, p(T.f), true), sr: ang(0.833, p(T.sr), true), z: noon(p(T.z)), a: asr(p(T.a)), ss: ang(0.833, p(T.ss), false), i: typeof m.i === "number" ? ang(m.i, p(T.i), false) : 0 };
    }
    const isha = typeof m.i === "number" ? T.i : T.ss + (+(ramadan && m.ir ? m.ir : m.i)) / 60;
    const ms = (h) => dayMs + Math.round((h - lng / 15) * 60) * 60000;
    // دقيقة احتياط للظهر والمغرب كما تفعل معظم التقاويم، إلا إن حددت الطريقة غير ذلك
    const A = m.adj || { z: 1, m: 1 }, a = (k) => (A[k] || 0) / 60;
    return { fajr: ms(T.f + a("f")), sunrise: ms(T.sr + a("sr")), dhuhr: ms(T.z + a("z")), asr: ms(T.a + a("a")), maghrib: ms(T.ss + a("m")), isha: ms(isha + a("i")) };
  }
  g.PT = { times, M };
})(typeof window !== "undefined" ? window : globalThis);
