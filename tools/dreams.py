import json
AR = [
 ("althuban", "الثعبان", "الثعبان (الحية)", [
  "الحية في المنام عند أكثر المفسرين رمز لعدو، وقوتها وحجمها على قدر قوة هذا العدو.",
  "قتل الثعبان أو التغلب عليه يدل على النصر على العدو والنجاة من شر كان يُخاف.",
  "لدغة الثعبان قد تشير إلى أذى يصيب الرائي من شخص قريب، أو همّ يمر به ثم يزول.",
  "الثعبان داخل البيت قد يرمز إلى خلاف أو عداوة من الأقارب أو من يدخلون البيت.",
  "الثعبان الصغير أو الذي لا يؤذي قد يدل على عدو ضعيف أو خلاف بسيط ينتهي سريعًا.",
  "للعزباء قد يرمز إلى شخص غير صادق في حياتها فتحتاط، وللمتزوجة إلى غيرة أو خلافات تحتاج حكمة، وللحامل غالبًا من مخاوف الحمل وهواجسه."]),
 ("suqut-alasnan", "سقوط الأسنان", "سقوط الأسنان", [
  "الأسنان في المنام ترمز عند المفسرين إلى الأهل والأقارب: العليا للرجال ومن جهة الأب، والسفلى للنساء ومن جهة الأم.",
  "سقوط السن قد يدل على غياب قريب أو فراقه، وقال بعضهم إنه طول عمر للرائي.",
  "سقوط الأسنان في اليد أو الحِجر يُفسَّر بالخير: مال أو مولود أو قضاء دين.",
  "سقوط الأسنان بلا ألم ولا دم قد يدل على التخلص من همّ أو انتهاء مرحلة صعبة.",
  "تكسّر الأسنان أو تسوّسها قد يرمز إلى خلاف عائلي أو تعب يصيب أحد الأهل.",
  "في علم النفس يرتبط هذا الحلم كثيرًا بالقلق والخوف من فقدان السيطرة أو من نظرة الناس."]),
 ("alhaml", "الحمل", "الحمل", [
  "الحمل في المنام للمرأة المتزوجة قد يكون بشارة بخير أو رزق، وقد يكون حديث نفس إذا كانت تنتظره.",
  "للعزباء قد يرمز إلى هموم ومسؤوليات تحملها، أو إلى أمر جديد يقترب في حياتها.",
  "للرجل قد يدل الحمل على همّ يحمله، أو مال يجمعه ويحرص عليه.",
  "رؤية الولادة بعد الحمل تدل غالبًا على الفرج والخروج من الضيق.",
  "إذا كانت المرأة حاملًا فعلًا، فأحلام الحمل والولادة غالبًا من أفكارها اليومية وانشغالها بالحمل."]),
 ("aldhahab", "الذهب", "الذهب", [
  "الذهب للمرأة في المنام زينة وفرح، وقد يدل على زواج أو مناسبة سعيدة.",
  "للرجل كرهه بعض المفسرين لأنه لا يلبسه في الواقع، فقالوا إنه يدل على همّ أو غرامة.",
  "العثور على الذهب قد يرمز إلى فرصة أو خير بعد تعب، وضياعه إلى فوات فرصة.",
  "إهداء الذهب يدل على مودة ومكانة بين الرائي ومن أهداه.",
  "خاتم الذهب قد يرمز إلى ارتباط أو مسؤولية جديدة."]),
 ("almayyit", "الميت", "الموت ورؤية الميت", [
  "رؤية الموت في المنام لا تعني الموت في الواقع، وكثير من المفسرين قالوا إنها تدل على طول العمر أو تغيّر في الحال.",
  "رؤية الميت مبتسمًا أو في حال حسنة تُفسَّر بحسن حاله، وهي طمأنينة لأهله.",
  "إذا طلب الميت شيئًا فقد يحتاج إلى دعاء أو صدقة من أهله.",
  "أن يعطي الميتُ الرائي شيئًا يُفسَّر بالخير غالبًا.",
  "البكاء على الميت بلا صراخ قد يدل على فرج بعد همّ.",
  "من فقد عزيزًا حديثًا تكثر رؤيته له في المنام من شدة الشوق، وهذا أمر طبيعي."]),
 ("albahr", "البحر", "البحر والماء", [
  "الماء الصافي في المنام رمز للحياة والرزق والعلم.",
  "البحر الهادئ قد يرمز إلى سعة الرزق، والبحر الهائج إلى فتن ومشكلات.",
  "الشرب من ماء عذب يدل على خير ونفع، والماء العكر على همّ.",
  "السباحة بمهارة تدل على النجاح في أمر صعب، والغرق على ضيق أو انشغال بالدنيا.",
  "النجاة من الغرق تدل على الخروج من أزمة."]),
 ("almatar", "المطر", "المطر", [
  "المطر في المنام غالبًا رحمة وفرج وغيث بعد شدة.",
  "المطر الخفيف الهادئ رزق وخير عام، والمطر مع الصواعق والسيول قد يرمز إلى خوف أو بلاء.",
  "الوقوف تحت المطر والاغتسال به قد يدل على توبة وتطهّر من الذنوب.",
  "المطر في غير وقته قد يدل على أخبار مفاجئة.",
  "للعزباء قد يكون بشارة بفرح قريب، وللمتزوجة استقرار وبركة في البيت."]),
 ("alnar", "النار", "النار", [
  "النار في المنام لها وجهان: نار الدفء والنور هداية وعلم، ونار الحريق فتنة أو خصام.",
  "النار المشتعلة في البيت قد ترمز إلى خلافات شديدة بين أهله.",
  "إطفاء النار يدل على إخماد فتنة أو حلّ مشكلة.",
  "الاحتراق بالنار قد يشير إلى ضرر أو كلام مؤذٍ من الناس.",
  "النار بلا دخان قد ترمز إلى منفعة أو قرب من صاحب سلطان."]),
 ("alzawaj", "الزواج", "الزواج", [
  "الزواج في المنام يرمز إلى ارتباط جديد أو مسؤولية أو بداية مرحلة.",
  "للعزباء قد يكون بشارة بخطبة أو فرح، أو حديث نفس إذا كانت تفكر بالزواج.",
  "للمتزوجة رؤية زواجها مرة أخرى قد تدل على تجدد المودة أو رزق جديد.",
  "للأعزب قد يدل على عمل أو منصب جديد، أو زواج قريب.",
  "العرس مع الطبول والغناء الصاخب كرهه بعض المفسرين وقالوا إنه قد يدل على همّ."]),
 ("altifl", "الطفل", "الطفل والمولود", [
  "الطفل الرضيع في المنام قد يرمز إلى همّ صغير يحمله الرائي، أو إلى بداية جديدة.",
  "الطفلة البنت يفسرها كثير من المفسرين بالخير والفرج وسعة الدنيا.",
  "الطفل الذكر قد يدل على مسؤولية أو همّ يعقبه خير.",
  "الطفل الجميل الضاحك بشارة وطمأنينة، والطفل الباكي قد يرمز إلى قلق.",
  "للمتزوجة التي تتمنى الأولاد قد يكون من حديث النفس أو بشارة."]),
 ("alqitat", "القطط", "القطط", [
  "القطة في المنام عند بعض المفسرين ترمز إلى شخص قريب من البيت.",
  "القطة الأليفة الهادئة قد تدل على راحة وأُنس في البيت.",
  "القطة المتوحشة أو التي تخمش قد ترمز إلى شخص مخادع أو حسد.",
  "القطة السوداء يفسرها بعضهم بأمر خفي يحتاج انتباهًا، وليست شؤمًا في ذاتها.",
  "إطعام القطط يدل على عمل خير ورحمة."]),
 ("alkilab", "الكلاب", "الكلاب", [
  "الكلب في المنام غالبًا رمز لعدو ضعيف، وقد يرمز إلى الوفاء إذا كان كلب حراسة أو صيد.",
  "عضة الكلب قد تشير إلى أذى أو كلام سيئ من شخص لا قيمة له.",
  "نباح الكلب قد يدل على سماع كلام مزعج.",
  "الكلب الأليف المرافق قد يرمز إلى صديق وفيّ.",
  "طرد الكلب أو النجاة منه يدل على السلامة من شر."]),
 ("albuka", "البكاء", "البكاء", [
  "البكاء بلا صوت ولا صراخ يُفسَّر عند المفسرين بالفرج والسرور بعد همّ.",
  "البكاء مع الصراخ واللطم قد يدل على حزن أو مصيبة.",
  "البكاء من خشية الله أو عند قراءة القرآن بشارة بتوبة ونور.",
  "بكاء شخص تعرفه قد يدل على انفراج همّه.",
  "كثيرًا ما يعبّر البكاء في الحلم عن مشاعر مكبوتة في الواقع."]),
 ("altayaran", "الطيران", "الطيران", [
  "الطيران في المنام يرمز إلى الطموح والسفر وتحقيق الأماني.",
  "الطيران بأجنحة قد يدل على سفر أو ارتقاء في العمل.",
  "الطيران المنخفض أو الصعب قد يعبّر عن طموح تعترضه عقبات.",
  "السقوط أثناء الطيران قد يدل على خيبة أمل أو خوف من الفشل.",
  "في علم النفس يرتبط حلم الطيران بالرغبة في التحرر من الضغوط."]),
 ("alaqrab", "العقرب", "العقرب", [
  "العقرب في المنام رمز لعدو خبيث قريب، أو لشخص كثير النميمة.",
  "لدغة العقرب قد تدل على أذى من كلام أو مكيدة.",
  "قتل العقرب نصر على عدو وزوال شر.",
  "العقرب في الفراش أو البيت قد يرمز إلى خلاف داخل الأسرة.",
  "يُستحب لمن رأى ذلك أن يكثر من الأذكار والتحصين ولا يقلق."]),
 ("alshaar", "الشعر", "الشعر وقصّه", [
  "الشعر الطويل الجميل للمرأة زينة وعزّ ومال.",
  "قص الشعر للمرأة قد يرمز إلى تغيير في حياتها أو التخلص من همّ.",
  "حلق الرأس أو تقصيره للرجل في الحج والعمرة أمن وقضاء دين.",
  "تساقط الشعر قد يدل على نقص مال أو همّ.",
  "الشعر الأبيض قد يرمز إلى الوقار أو طول العمر."]),
 ("almal", "الفلوس", "المال والفلوس", [
  "المال الورقي في المنام قد يرمز إلى هموم أو كلام، والعملات المعدنية إلى مشاغل صغيرة.",
  "العثور على المال قد يدل على فرصة أو خير غير متوقع.",
  "ضياع المال أو سرقته قد يعبّر عن خوف من خسارة أو قلق مالي.",
  "إعطاء المال للناس يدل على عطاء وخير وزوال همّ.",
  "كثيرًا ما يكون حلم المال انعكاسًا لانشغال الرائي بأموره المادية."]),
 ("alsamak", "السمك", "السمك", [
  "السمك في المنام رزق وخير، وكثرته سعة في الرزق.",
  "السمك الطري الكبير مال حلال، والمملّح قد يرمز إلى همّ أو تعب.",
  "صيد السمك يدل على سعي يثمر رزقًا.",
  "للمتزوجة قد يكون بشارة بحمل أو خير في البيت.",
  "أكل السمك المشوي قد يرمز إلى سفر أو استجابة دعاء."]),
]
TR = [
 ("yilan", "Rüyada yılan görmek", [
  "Rüyada yılan görmek çoğu tabirciye göre düşmana işarettir; yılanın büyüklüğü düşmanın gücünü gösterir.",
  "Yılanı öldürmek, düşmana galip gelmek ve bir kötülükten kurtulmak diye yorumlanır.",
  "Yılanın sokması, yakın birinden gelecek bir zarara ya da geçici bir sıkıntıya işaret edebilir.",
  "Evde yılan görmek, akraba ya da eve girip çıkan biriyle yaşanacak bir anlaşmazlığa yorulur.",
  "Küçük ve zararsız yılan, zayıf bir düşman ya da kısa sürecek küçük bir tartışma demektir."]),
 ("dis-dusmesi", "Rüyada diş düşmesi", [
  "Dişler rüyada aile ve akrabaları temsil eder: üst dişler baba tarafını, alt dişler anne tarafını.",
  "Diş düşmesi bir yakının uzaklaşması ya da ayrılık diye yorumlanır; bazı tabirciler uzun ömre yorar.",
  "Dişin ele ya da kucağa düşmesi hayra; mala, evlada ya da borcun ödenmesine işarettir.",
  "Acısız ve kansız diş düşmesi bir dertten kurtulmaya yorulur.",
  "Psikolojide bu rüya kaygı ve kontrolü kaybetme korkusuyla ilişkilendirilir."]),
 ("hamile-olmak", "Rüyada hamile olmak", [
  "Evli bir kadın için rüyada hamile olmak hayır ve bereket müjdesi olabilir; çocuk bekleyen için iç sesidir.",
  "Bekâr bir kız için taşıdığı sorumluluklara ya da hayatına girecek yeni bir şeye işaret edebilir.",
  "Erkek için hamilelik, taşıdığı bir yük ya da biriktirdiği bir mal diye yorumlanır.",
  "Hamilelikten sonra doğum görmek genellikle ferahlığa ve sıkıntıdan çıkmaya işarettir."]),
 ("altin", "Rüyada altın görmek", [
  "Kadın için rüyada altın süs ve sevinçtir; evlilik ya da mutlu bir habere yorulur.",
  "Erkek için bazı tabirciler altını sıkıntı ya da ziyan olarak yorumlamıştır.",
  "Altın bulmak emeğin karşılığı bir fırsata, altın kaybetmek kaçan bir fırsata işaret edebilir.",
  "Altın hediye almak, hediye edenle arada sevgi ve değer olduğunu gösterir."]),
 ("olu-gormek", "Rüyada ölü görmek", [
  "Rüyada ölüm görmek gerçek ölüm anlamına gelmez; çoğu tabirci uzun ömre ya da hâlin değişmesine yorar.",
  "Ölüyü güler yüzlü ve iyi hâlde görmek, onun iyi hâlde olduğuna işaret sayılır.",
  "Ölü bir şey isterse dua ve sadakaya ihtiyacı olduğu düşünülür.",
  "Yakınını yeni kaybedenlerin onu rüyada sık görmesi özlemdendir ve doğaldır."]),
 ("deniz", "Rüyada deniz görmek", [
  "Durgun ve berrak deniz bolluğa ve rızka; dalgalı deniz sıkıntı ve karışıklığa yorulur.",
  "Denizde rahatça yüzmek zor bir işte başarıya işarettir.",
  "Boğulmak dünya işlerine dalmak ya da darlık; boğulmaktan kurtulmak bir krizden çıkmak demektir.",
  "Temiz su içmek hayır ve faydaya işarettir."]),
 ("yagmur", "Rüyada yağmur görmek", [
  "Yağmur rüyada çoğunlukla rahmet, bereket ve ferahlık demektir.",
  "Hafif ve sakin yağmur genel bir hayra; şimşekli ve sel getiren yağmur korku ve sıkıntıya yorulur.",
  "Yağmur altında yıkanmak tövbe ve arınma diye yorumlanır.",
  "Mevsimsiz yağmur beklenmedik haberlere işaret edebilir."]),
 ("kedi", "Rüyada kedi görmek", [
  "Uysal kedi evde huzur ve yakınlık; saldırgan ya da tırmalayan kedi hile ya da kıskançlık demektir.",
  "Siyah kedi bazı tabircilere göre gizli bir işe dikkat etmeye işarettir; kendi başına uğursuzluk değildir.",
  "Kedileri beslemek iyilik ve merhamete yorulur.",
  "Kediden kurtulmak bir sıkıntının geçmesi diye yorumlanır."]),
 ("kopek", "Rüyada köpek görmek", [
  "Köpek çoğunlukla zayıf bir düşmana; bekçi köpeği ise sadakate yorulur.",
  "Köpeğin ısırması değersiz birinden gelecek bir söz ya da zarara işaret edebilir.",
  "Havlayan köpek rahatsız edici sözler duymak demektir.",
  "Uysal ve yanında yürüyen köpek sadık bir dosta işarettir."]),
 ("evlenmek", "Rüyada evlenmek", [
  "Rüyada evlenmek yeni bir bağlılık, sorumluluk ya da hayatta yeni bir dönem demektir.",
  "Bekâr için yakın bir nişan ya da sevince; evli için sevginin tazelenmesine yorulur.",
  "Davullu ve çok gürültülü düğünü bazı tabirciler sıkıntıya yormuştur.",
  "Evlilik düşüncesiyle yatan kişinin bu rüyası iç sesi de olabilir."]),
 ("para", "Rüyada para görmek", [
  "Kâğıt para bazı tabircilere göre dert ve söz, bozuk para küçük meşguliyetlerdir.",
  "Para bulmak beklenmedik bir fırsata işaret edebilir.",
  "Para kaybetmek ya da çaldırmak maddi kaygıyı yansıtır.",
  "Başkalarına para vermek cömertliğe ve dertten kurtulmaya yorulur."]),
 ("balik", "Rüyada balık görmek", [
  "Balık rüyada rızık ve hayırdır; çok balık bol rızık demektir.",
  "Taze ve büyük balık helal kazanç; tuzlu balık yorgunluk ya da sıkıntıya yorulur.",
  "Balık tutmak emeğin karşılığını almaktır.",
  "Evli bir kadın için hamileliğe ya da evde hayra işaret edebilir."]),
]
out = {"ar": [{"slug": f"tafsir-hilm-{s}", "k": k, "nav": f"تفسير حلم {n}", "h1": f"تفسير حلم {n} في المنام", "title": f"تفسير حلم {n} في المنام للعزباء والمتزوجة والحامل والرجل", "items": it} for s, k, n, it in AR],
       "tr": [{"slug": f"ruyada-{s}", "k": n, "nav": n, "h1": f"{n} ne anlama gelir?", "title": f"{n}: Rüya Tabiri ve Anlamı", "items": it} for s, n, it in TR]}
json.dump(out, open("dreams.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out["ar"]), len(out["tr"]))
