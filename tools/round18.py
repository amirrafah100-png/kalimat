import json
AR = {
"classy": """أَنَا لَا أُنَافِسُ أَحَدًا، أَنَا فَقَطْ أَتَفَوَّقُ عَلَى نَفْسِي كُلَّ يَوْمٍ.
هُدُوئِي لَيْسَ ضَعْفًا، بَلْ لِأَنِّي أَعْرِفُ قِيمَةَ كَلَامِي.
مَنْ عَرَفَ قَدْرَ نَفْسِهِ لَمْ يَنْتَظِرْ تَصْفِيقَ أَحَدٍ.
أَمْشِي بِهُدُوءٍ، لَكِنَّ أَثَرِي يَبْقَى طَوِيلًا.
لَسْتُ مُضْطَرًّا لِشَرْحِ نَفْسِي لِمَنْ قَرَّرَ أَلَّا يَفْهَمَ.
الْأَنَاقَةُ أَنْ تَكُونَ حَاضِرًا دُونَ أَنْ تَرْفَعَ صَوْتَكَ.
أَحْتَرِمُ الْجَمِيعَ، وَلَا أَرْكُضُ خَلْفَ أَحَدٍ.
مَكَانِي لَا يَأْخُذُهُ أَحَدٌ، لِأَنِّي لَا أُشْبِهُ أَحَدًا.
قَلِيلٌ مِنَ الْكَلَامِ، كَثِيرٌ مِنَ الْإِنْجَازِ.
الثِّقَةُ لَا تُشْتَرَى، بَلْ تُبْنَى بِالْخُطُوَاتِ الصَّغِيرَةِ.
لَا أَلْتَفِتُ إِلَى الْخَلْفِ، فَمَا يَنْتَظِرُنِي أَجْمَلُ.
كُنْ رَاقِيًا حَتَّى مَعَ مَنْ خَذَلَكَ، فَأَخْلَاقُكَ تُعَرِّفُ بِكَ أَنْتَ.
بَعْضُ الصَّمْتِ رَدٌّ لَا يَفْهَمُهُ إِلَّا الْكِبَارُ.
أَنَا نُسْخَةٌ وَاحِدَةٌ، وَلَا أَنْوِي أَنْ أَتَكَرَّرَ.
مَنْ يُرِيدُ الْقِمَّةَ لَا يَلْتَفِتُ لِضَجِيجِ السَّفْحِ.
أُعْطِي بِكَرَمٍ، وَأَنْسَحِبُ بِكَرَامَةٍ.
لَا أُجَادِلُ كَثِيرًا، فَالْأَيَّامُ تَتَكَفَّلُ بِالرَّدِّ.
قِيمَتِي لَا تَنْقُصُ لِأَنَّ أَحَدًا لَمْ يَرَهَا.
الْهَيْبَةُ لَيْسَتْ فِي الْمَلَابِسِ، بَلْ فِي الْمَوَاقِفِ.
أَخْتَارُ مَعَارِكِي بِعِنَايَةٍ، وَأَكْثَرُهَا لَا يَسْتَحِقُّ.
حِينَ تَعْرِفُ مَنْ أَنْتَ، لَا تُؤْذِيكَ آرَاءُ النَّاسِ.
أَبْتَسِمُ لِلْجَمِيعِ، وَلَا يَدْخُلُ قَلْبِي إِلَّا الْقَلِيلُ.
الْكِبْرِيَاءُ أَنْ تَبْتَعِدَ حِينَ يُصْبِحُ الْبَقَاءُ إِهَانَةً.
لَا أَرْفَعُ صَوْتِي، أَرْفَعُ مُسْتَوَايَ.
أَحْلَامِي أَكْبَرُ مِنْ أَنْ تُوقِفَهَا كَلِمَةٌ.
الْوَاثِقُ لَا يَحْتَاجُ إِلَى إِثْبَاتِ شَيْءٍ لِأَحَدٍ.
خُلِقْتُ لِأَتْرُكَ أَثَرًا، لَا لِأَمُرَّ مُرُورًا.
هَادِئٌ كَالْبَحْرِ، لَكِنْ لَا تَخْتَبِرْ عُمْقِي.""",
"friendship": """الصَّدِيقُ الَّذِي يَضْحَكُ مَعَكَ كَثِيرٌ، وَالَّذِي يَبْقَى مَعَكَ فِي الْحُزْنِ نَادِرٌ.
صَدِيقُ الْعُمُرِ هُوَ الَّذِي تَعُودُ إِلَيْهِ بَعْدَ سَنَوَاتٍ فَتَجِدُهُ كَمَا تَرَكْتَهُ.
مَعَ الصَّدِيقِ الْحَقِيقِيِّ لَا تَحْتَاجُ إِلَى تَبْرِيرٍ وَلَا مُجَامَلَةٍ.
أَجْمَلُ مَا فِي الصَّدَاقَةِ أَنَّهَا اخْتِيَارٌ لَا قَرَابَةٌ.
شُكْرًا لِأَنَّكَ كُنْتَ الْأَخَ الَّذِي اخْتَرْتُهُ بِنَفْسِي.
الْأَصْدِقَاءُ الْحَقِيقِيُّونَ قَلِيلُونَ، لَكِنَّهُمْ يَكْفُونَ.
صَدِيقِي مِرْآتِي: يُرِينِي عُيُوبِي بِلُطْفٍ، وَيَذْكُرُ مَحَاسِنِي أَمَامَ النَّاسِ.
لَيْسَ الصَّدِيقُ مَنْ يَعْرِفُ عَنْكَ كُلَّ شَيْءٍ، بَلْ مَنْ يَحْفَظُ مَا يَعْرِفُ.
كَمْ مِنْ صَدِيقٍ كَانَ أَقْرَبَ إِلَيْنَا مِنْ أَنْفُسِنَا.
الصَّدَاقَةُ لَا تُقَاسُ بِطُولِ الْمُدَّةِ، بَلْ بِصِدْقِ الْمَوَاقِفِ.
صَدِيقُ الشِّدَّةِ يُكْتَبُ اسْمُهُ فِي الْقَلْبِ بِالذَّهَبِ.
إِذَا وَجَدْتَ صَدِيقًا وَفِيًّا فَتَمَسَّكْ بِهِ، فَالْوَفَاءُ صَارَ نَادِرًا.
مَعَكَ يَصِيرُ الْكَلَامُ أَسْهَلَ، وَالضَّحِكُ أَصْدَقَ، وَالْحُزْنُ أَخَفَّ.
لَا تَخْسَرْ صَدِيقًا بِسَبَبِ كَلِمَةٍ، فَالْأَصْدِقَاءُ لَا يُعَوَّضُونَ.
الصَّدِيقُ الْحَقُّ يَفْرَحُ لِنَجَاحِكَ كَأَنَّهُ نَجَاحُهُ.
بَعْضُ الْأَصْدِقَاءِ عَائِلَةٌ ثَانِيَةٌ، وَبَعْضُهُمْ وَطَنٌ.
فَرَّقَتْنَا الْمَسَافَاتُ، وَجَمَعَتْنَا الذِّكْرَيَاتُ.
الصَّاحِبُ سَاحِبٌ، فَاخْتَرْ مَنْ يَسْحَبُكَ إِلَى الْخَيْرِ.
لَا يَعْرِفُ قِيمَةَ الصَّدِيقِ إِلَّا مَنْ وَقَفَ وَحْدَهُ يَوْمًا.
دُمْتَ لِي صَدِيقًا، وَدُمْتُ لَكَ سَنَدًا.""",
"motivation": """ابْدَأْ صَغِيرًا، وَلَكِنِ ابْدَأِ الْيَوْمَ.
كُلُّ خُطْوَةٍ صَغِيرَةٍ تُقَرِّبُكَ مِنْ حُلْمٍ كَبِيرٍ.
لَا يَهُمُّ كَمْ تَتَأَخَّرُ، الْمُهِمُّ أَلَّا تَتَوَقَّفَ.
التَّعَبُ الْيَوْمَ هُوَ رَاحَتُكَ غَدًا.
لَمْ يُولَدْ أَحَدٌ نَاجِحًا، بَلْ صَنَعُوا نَجَاحَهُمْ بِالصَّبْرِ.
إِذَا سَقَطْتَ فَانْهَضْ، فَالسُّقُوطُ دَرْسٌ لَا نِهَايَةٌ.
أَنْتَ أَقْوَى مِنَ الظُّرُوفِ الَّتِي تَمُرُّ بِهَا.
النَّجَاحُ لَا يَحْتَاجُ إِلَى مُعْجِزَةٍ، بَلْ إِلَى اسْتِمْرَارٍ.
حَوِّلْ كَلَامَ الْمُحْبِطِينَ إِلَى وَقُودٍ.
لَا تُقَارِنْ بِدَايَتَكَ بِنِهَايَةِ غَيْرِكَ.
الْيَوْمُ فُرْصَةٌ جَدِيدَةٌ، فَلَا تُضَيِّعْهَا فِي الْحُزْنِ عَلَى الْأَمْسِ.
اعْمَلْ بِصَمْتٍ، وَدَعْ نَتَائِجَكَ تَتَكَلَّمُ.
الْحُلْمُ بِلَا خُطَّةٍ أُمْنِيَةٌ، وَبِالْخُطَّةِ هَدَفٌ.
الصُّعُوبَاتُ تَصْنَعُ الْأَقْوِيَاءَ.
اسْتَعِنْ بِاللَّهِ وَلَا تَعْجِزْ.
كُلُّ مُحَاوَلَةٍ فَاشِلَةٍ تُعَلِّمُكَ طَرِيقًا لَا يُوصِلُ.
لَنْ يُصَدِّقَ النَّاسُ حُلْمَكَ حَتَّى تُصَدِّقَهُ أَنْتَ.
الِالْتِزَامُ يَغْلِبُ الْمَوْهِبَةَ حِينَ لَا تَلْتَزِمُ الْمَوْهِبَةُ.
اجْعَلْ نَفْسَكَ مَشْرُوعَكَ الْأَوَّلَ.
مَا دَامَ فِيكَ نَفَسٌ، فَفِيكَ فُرْصَةٌ.""",
"bio": """أَعِيشُ بِهُدُوءٍ وَأَحْلُمُ بِصَوْتٍ عَالٍ.
قَلْبٌ طَيِّبٌ، وَعَقْلٌ لَا يُخْدَعُ.
بِدَايَتِي هُنَا، وَنِهَايَتِي فِي الْقِمَّةِ.
أَصْنَعُ أَيَّامِي بِيَدِي.
الْحَمْدُ لِلَّهِ عَلَى كُلِّ شَيْءٍ.
بَسِيطٌ، لَكِنْ لَا أُشْبِهُ أَحَدًا.
أُحِبُّ الْقَهْوَةَ وَالْهُدُوءَ وَالنَّاسَ الصَّادِقِينَ.
فِي طَرِيقِي إِلَى نُسْخَةٍ أَفْضَلَ مِنِّي.
لَا أَشْرَحُ نَفْسِي، أَنَا وَاضِحٌ لِمَنْ يَفْهَمُ.
سَأَصِلُ، وَلَوْ بَعْدَ حِينٍ.
رِضَا اللَّهِ ثُمَّ رِضَا الْوَالِدَيْنِ.
عَيْنٌ عَلَى الْحُلْمِ، وَقَدَمٌ عَلَى الطَّرِيقِ.
لَسْتُ مِثَالِيًّا، لَكِنِّي حَقِيقِيٌّ.
أُفَضِّلُ الْأَثَرَ عَلَى الشُّهْرَةِ.
قَلِيلُ الْكَلَامِ، كَثِيرُ التَّأَمُّلِ.
أَبْتَسِمُ لِأَنَّ اللَّهَ مَعِي.
عِشْ كَمَا تُحِبُّ، لَا كَمَا يُرِيدُونَ.
مُسَافِرٌ بَيْنَ الْكُتُبِ وَالْأَحْلَامِ.
الصَّمْتُ لُغَتِي الْمُفَضَّلَةُ.
هُنَا أَشْيَاءُ أُحِبُّهَا، وَذِكْرَيَاتٌ لَا تُنْسَى.
مُتَفَائِلٌ رَغْمَ كُلِّ شَيْءٍ.
أَنَا كَمَا أَنَا، وَهَذَا يَكْفِي.
خُطْوَةً خُطْوَةً، حَتَّى الْحُلْمِ.""",
"funny": """قُلْتُ سَأَبْدَأُ الرِّجِيمَ يَوْمَ الِاثْنَيْنِ، وَلَمْ أُحَدِّدْ أَيَّ اثْنَيْنِ.
الْحَيَاةُ قَصِيرَةٌ، لِذَلِكَ أَنَامُ كَثِيرًا حَتَّى لَا تَمُرَّ بِسُرْعَةٍ.
أَنَا لَسْتُ كَسُولًا، أَنَا فِي وَضْعِ تَوْفِيرِ الطَّاقَةِ.
رَاتِبِي مِثْلُ الْقَمَرِ: يَبْدَأُ بَدْرًا وَيَنْتَهِي هِلَالًا.
أَصْعَبُ قَرَارٍ فِي يَوْمِي: مَاذَا سَنَأْكُلُ الْيَوْمَ؟
الْمُنَبِّهُ يَرِنُّ، وَأَنَا أُفَاوِضُهُ عَلَى خَمْسِ دَقَائِقَ أُخْرَى كُلَّ صَبَاحٍ.
عِنْدِي ذَاكِرَةٌ قَوِيَّةٌ جِدًّا، لَكِنَّهَا قَصِيرَةٌ.
أُخَطِّطُ لِيَوْمِي بِدِقَّةٍ، ثُمَّ أَقْضِيهِ عَلَى الْهَاتِفِ.
لَا تَحْزَنْ إِذَا فَشِلْتَ فِي الرِّجِيمِ، فَالثَّلَّاجَةُ أَيْضًا لَهَا مَشَاعِرُ.
كُنْتُ أَظُنُّ الْكِبَارَ يَعْرِفُونَ كُلَّ شَيْءٍ، ثُمَّ كَبِرْتُ.
أَمْشِي فِي الْبَيْتِ لِأُحْضِرَ شَيْئًا، وَأَصِلُ فَأَنْسَى لِمَاذَا جِئْتُ.
أَحْسَنُ رِيَاضَةٍ أُمَارِسُهَا: الْقَفْزُ إِلَى الِاسْتِنْتَاجَاتِ.
حِسَابِي فِي الْبَنْكِ هَادِئٌ جِدًّا، لَا يَحْدُثُ فِيهِ شَيْءٌ.
قَالُوا: الصَّبْرُ مِفْتَاحُ الْفَرَجِ، وَأَنَا أَضَعْتُ الْمَفَاتِيحَ مِنْ زَمَانٍ.
أَنَا وَالنَّوْمُ قِصَّةُ حُبٍّ، يُفَرِّقُنَا الْمُنَبِّهُ كُلَّ صَبَاحٍ.""",
}
TR = {
"eid": """Bayramınız mübarek olsun; sofranız bereketli, gönlünüz huzurlu olsun.
Bu bayram kırgınlıklar bitsin, sevgiler büyüsün. İyi bayramlar!
Ellerinden öpüyorum, bayramın hayırlara vesile olsun.
Nice sağlıklı ve mutlu bayramlara, sevdiklerinle birlikte.
Bayram sabahının neşesi bütün yılına yayılsın. Bayramın kutlu olsun.
Uzakta olsak da gönlümüz bir; iyi bayramlar canım ailem.
Kapın şenlikli, sofran kalabalık, yüzün hep gülsün. Hayırlı bayramlar.
Bayram; küslerin barıştığı, büyüklerin ellerinin öpüldüğü gündür. Bayramınız mübarek olsun.
Allah bu bayramı hepimiz için af, rahmet ve bereket vesilesi eylesin.
Çocukların sevinci, büyüklerin duası seninle olsun. İyi bayramlar.
Bayram tatlısı gibi tatlı günler dilerim. Bayramın mübarek olsun!
Dostum, bu bayram da yanımda olduğun için şükrediyorum. İyi bayramlar.
Sevdiklerinizle sağlık ve huzur içinde nice bayramlara.
Gönül sofranız hiç boş kalmasın. Bayramınız kutlu olsun.
Bayramın ilk mesajı senin için: mutlu, huzurlu ve bereketli bir bayram dilerim.
Kalbimizi kirleten ne varsa bu bayramla birlikte silinsin. Hayırlı bayramlar.
Annemin bayram sofrasının kokusu, babamın duası... Herkese iyi bayramlar.
Hastalara şifa, yalnızlara dost, herkese huzur dolu bir bayram diliyorum.
Bayram sevinci evinizden hiç eksik olmasın. Bayramınız mübarek olsun.
Bu bayram, özlediklerimize kavuştuğumuz bir bayram olsun.
Nice bayramlara sağlıkla, sevgiyle, birlikte. İyi bayramlar.
Bayram namazının huzuru gününüze, ikram edilen şekerin tadı ömrünüze olsun.
Uzaktan bir bayram kucaklaması gönderiyorum, kabul et! İyi bayramlar.
Bayramlar paylaşınca güzel; sofranı ve kalbini açık tut. Hayırlı bayramlar.
Rabbim tuttuğumuz oruçları, kestiğimiz kurbanları kabul etsin. Bayramınız mübarek olsun.""",
"sad": """Bazı insanlar gider ama bıraktıkları boşluk hiç gitmez.
Gülüyorum ama içimdeki yorgunluğu kimse görmüyor.
İnsan en çok güvendiği yerden yorulur.
Sustum, çünkü anlatınca anlaşılmayacağını biliyordum.
Bazen en kalabalık yerde en yalnız sensin.
Özlemek, kalbin sessizce ağlamasıdır.
Kırıldım ama kimseyi kırmadım; belki de en çok buna üzülüyorum.
Zaman her şeyi iyileştirmiyor, sadece alışmayı öğretiyor.
Gidenin arkasından bakmayı bıraktım, kalanlara sarılıyorum.
Kalbimin yükünü kimseye anlatamadım, sadece Allah'a açtım.
Bazı vedalar hiç söylenmez, sadece yaşanır.
Herkes iyi misin diye sordu, kimse cevabı beklemedi.
Hatıralar güzel ama geri gelmeyecek olmaları acı.
Yorgunum; uykusuzluktan değil, hayal kırıklığından.
Bir zamanlar her şeyimdin, şimdi sadece bir anısın.
Gözyaşlarım sessiz, ama kalbim çok konuşuyor.
Beklediğim mesaj hiç gelmedi, ben yine de bekledim.
Değer vermeyi öğrettin, sonra değersiz hissettirdin.
Bazen güçlü görünmek, ağlamaktan daha çok yorar.
İçimdeki çocuk hâlâ bir sarılma bekliyor.
Kaybettiklerim bana kimin gerçek olduğunu öğretti.
Sessizliğim kabullenmek değil, yorgunluk.
Anlatacak çok şey var ama dinleyecek kimse yok.
Unutmadım, sadece hatırlamamayı seçtim.
Her şeye rağmen umudum var; çünkü Rabbim var.""",
"graduation": """Tebrikler mezun! Emeklerinin karşılığını aldığın bu güzel gün kutlu olsun.
Uykusuz gecelerin, yorgun sabahların bugün diplomaya dönüştü. Seninle gurur duyuyoruz!
Mezuniyetin hayırlı olsun; önün açık, yolun aydınlık olsun.
Bir sayfa kapandı, yepyeni bir hikâye başlıyor. Başarıların daim olsun.
Bu diploma sadece bir kâğıt değil, azminin belgesi. Tebrikler!
Kep fırlatma vakti! Hayallerine bir adım daha yaklaştın.
Mezuniyetin kutlu, mesleğin hayırlı olsun.
Okul bitti ama öğrenmek bitmez; yeni başarılara doğru yolun açık olsun.
Annenin duası, babanın emeği ve senin çaban bugün karşılığını buldu. Tebrikler!
Mezun oldun, şimdi dünyayı biraz daha güzelleştirme zamanı.
Bugün diploma, yarın başarı hikâyesi. Tebrikler sevgili mezun!
Yıllarca çalıştın, bugün gülümseme sırası sende. Mezuniyetin kutlu olsun.
Hedeflerine bir adım daha yaklaştığın bu günde seni tebrik ediyorum.
Kardeşim, mezuniyetin hepimizin gururu. İyi ki varsın!
Allah bundan sonraki her adımını hayırlı ve başarılı eylesin.
Zorlu sınavları geride bıraktın; şimdi hayat sınavında da başarılar.
Mezuniyet bir son değil, büyük bir başlangıç. Tebrikler!
Emeğin, sabrın ve inancın bugün diploma oldu. Nice başarılara!
Bu güzel günü seninle paylaşmak çok güzel. Mezuniyetin mübarek olsun.
Yıllarca birlikte koştuk; şimdi herkese kendi yolunda başarılar. Tebrikler sınıf arkadaşım!""",
"kandil": """Kandiliniz mübarek olsun; dualarınız kabul, gönlünüz huzurlu olsun.
Bu mübarek gecede dualarımızı birleştirelim. Hayırlı kandiller.
Rabbim bu kandil gecesinin hürmetine kalplerimize huzur, evlerimize bereket versin.
Kandil gecesinin nuru evinize, rahmeti gönlünüze dolsun.
Bu gece af kapılarının açıldığı gecedir; beni de dualarına ekle. Kandilin mübarek olsun.
Hastalara şifa, dertlilere deva, hepimize af niyazıyla... Hayırlı kandiller.
Kandil gecesi bir mum gibi kalbimizi aydınlatsın. Kandiliniz kutlu olsun.
Allah bu geceyi hakkımızda hayırlara vesile kılsın. Kandiliniz mübarek olsun.
Uzakta da olsak aynı gecede aynı dualarla buluşalım. Hayırlı kandiller.
Rabbim gönlünüzdeki güzel dilekleri bu mübarek gecenin hürmetine kabul etsin.
Ailemize, dostlarımıza ve tüm ümmete hayırlı kandiller dilerim.
Bu kandil, kırgınlıkların bittiği, gönüllerin barıştığı bir gece olsun.
Kandil gecesi; şükür, tövbe ve dua gecesi. Kandiliniz mübarek olsun.
Rabbim ahiretinizi dünyanızdan güzel eylesin. Hayırlı kandiller.
Annemin kandil simidi gibi sıcak, babamın duası gibi bereketli bir gece dilerim.""",
"siblings": """Kardeşim, sen benim ilk arkadaşım ve son sığınağımsın.
Kardeş, aynı sofrada büyüyüp aynı dertte ağlayan kişidir.
Ne kadar kavga etsek de ilk koşacağım kişi sensin kardeşim.
Kardeşim varsa yalnız değilim.
Çocukluğumun en güzel tanığı, kardeşim.
Bir kardeşin sarılması, bin teselliden iyidir.
Ablam, annemden sonra en çok güvendiğim kalp.
Abim, korkularımın önünde duran duvar.
Küçük kardeşim, büyüdün ama benim için hep o tatlı çocuksun.
Kardeşin kıymeti, uzaklaşınca anlaşılır.
Sırtımı yasladığım dağ kardeşimdir.
Seninle büyümek, hayatımın en güzel şansı.
Kardeşler arasında küslük uzun sürmez, sevgi her zaman kazanır.
Dünyanın bütün zenginliği bir kardeş gülüşü etmez.
Allah kardeşlerimi başımdan eksik etmesin.
Kardeşim, iyi ki aynı annenin evladıyız.""",
"deep": """İnsan, kaybettiği şeyin değerini en son öğrenir.
Sabır, acının içinden geçerken susabilmektir.
Herkes konuşur, ama azı gerçekten dinler.
Bazı cevaplar zamanla gelir, acele etme.
Mutluluk, sahip olduklarını sevmektir.
Kalabalıklar seni tanımaz; seni tanıyan birkaç kişi yeter.
Kendiyle barışık olan, kimseyle savaşmaz.
Söz uçar ama kırılan kalp kalır.
Her son, kılık değiştirmiş bir başlangıçtır.
Değer görmediğin yerde fazla durma.
İnsanı yoran yük değil, taşıma biçimidir.
Sessizlik bazen en yüksek sesle söylenen cevaptır.
Hayat geri sarılmaz, ama yeniden başlanabilir.
Gerçek zenginlik, huzurla uyuyabilmektir.
Herkes iyi niyetli değildir; ama sen iyi kalmaktan vazgeçme.
Yavaş git ama geri dönme.
Kalbin temiz olsun, gerisini Allah halleder.""",
}
EN = {
"eid": """Eid Mubarak! May your home be full of laughter, your table full of blessings and your heart full of peace.
Wishing you and your family a joyful Eid. May Allah accept your fasts and prayers.
Eid Mubarak, my friend! Thank you for being part of every happy memory.
May this Eid bring you closer to the people you love and to the things that matter.
Sending you warm hugs and sweet wishes this Eid. Have a blessed day!
Eid Mubarak! May Allah fill your life with ease, your days with barakah and your heart with gratitude.
To my favourite person to celebrate with: Eid Mubarak and many happy returns.
May the spirit of Eid stay with you long after the sweets are gone.
Eid Mubarak to you and yours. May every prayer you made this Ramadan be answered.
Happy Eid! Wishing you new clothes, full plates and the company of good people.
Distance can't stop my wishes: Eid Mubarak from miles away.
May Allah accept from us and from you. Taqabbal Allahu minna wa minkum!
Eid Mubarak to the friend who feels like family.
On this blessed day, I pray for your health, happiness and success. Eid Mubarak!
May your Eid be as bright as the morning sun and as sweet as the first date after a long fast.
Eid Mubarak! Here's to forgiving, forgetting and starting fresh.
Wishing you an Eid full of family dinners, long calls and endless smiles.
Eid Mubarak, bestie! Save me a plate of something sweet.
May the blessings of Eid fill your home today and every day after.
Eid Mubarak to my colleagues: wishing you a peaceful break with your loved ones.
This Eid, may Allah heal what hurts, mend what's broken and bless what's good.
Eid Mubarak, Mum and Dad. Every Eid is special because of you.
Wishing you a blessed Eid filled with gratitude for every small mercy.
Eid Mubarak! May your duas be answered and your worries disappear.
Short and sweet: Eid Mubarak, may Allah bless you always.
To everyone celebrating far from home: may your Eid still feel like home. Eid Mubarak!
May this Eid mark the start of better days for you and your family.
Eid Mubarak! Thank you for the laughs, the support and the friendship all year round.
Wishing you peace in your heart and joy in your home this Eid.
Eid Mubarak to the whole family: may we celebrate many more together.""",
"birthday": """Happy birthday! Wishing you a year full of good news.
Happy birthday to someone who makes life brighter.
Another year older, another year wiser. Happy birthday!
Wishing you health, happiness and lots of cake today.
Happy birthday! May all your wishes come true.
Cheers to you and to another amazing year ahead.
Happy birthday to my favourite person. Enjoy every moment!
Sending you love and the biggest smile on your special day.
Happy birthday! Keep shining the way you always do.
May this year bring you everything you've been hoping for.
Happy birthday, friend! Thanks for always being there.
Today is all about you. Have the best birthday ever!
Wishing you a simple, beautiful birthday with the people you love.
Happy birthday! May your coffee be strong and your day be stress-free.
Here's to more laughter, more adventures and more memories together.
Happy birthday to the kindest heart I know.
May your new year of life be gentle, joyful and full of surprises.
Happy birthday, Mum! Thank you for everything you do.
Happy birthday, Dad! You're my hero, today and always.
Happy birthday to my brother: older, but never wiser than me!
Happy birthday, sister! You're my forever best friend.
Wishing you a birthday as wonderful as you are.
Happy birthday! Don't count the years, count the blessings.
May Allah bless you with a long, healthy and happy life. Happy birthday!
Happy birthday to you! Enjoy your day and have the extra slice.
Another trip around the sun! Happy birthday and many more.""",
"deep": """Some people come into your life as blessings, others as lessons.
Silence is sometimes the loudest answer.
Healing is not linear, but it is possible.
You can't pour from an empty cup.
Not everything that weighs you down is yours to carry.
The right people will never make you beg for their time.
Peace is choosing what not to react to.
Growth often feels like losing something at first.
What is meant for you will never pass you by.
Your worth doesn't decrease because someone can't see it.
Be the energy you want to attract.
Some goodbyes are a gift.
Comparison steals the joy from your own journey.
Small steps every day still take you far.
People forget what you said, but they remember how you made them feel.
The heart knows things the mind can't explain.
Kindness costs nothing and means everything.
You don't have to have it all figured out to move forward.
Sometimes letting go is the strongest thing you can do.
A quiet mind is a rich mind.
Time reveals everything; be patient.
Pain teaches what comfort never could.
The best views come after the hardest climbs.
Not every storm comes to ruin your life; some come to clear your path.
Respect yourself enough to walk away.
What you allow is what will continue.
Grateful hearts see more blessings.
You are allowed to outgrow people.
Faith makes things possible, not easy.""",
"long": """There will be days when you feel like you're not doing enough, when everyone else seems to be moving faster. On those days, remember that growth is quiet. Roots grow in the dark before anything shows above the ground, and you are growing too, even when no one can see it.
The people who truly love you are not the ones who stay when everything is easy. They are the ones who sit with you in silence when you have nothing to say, who notice when your smile doesn't reach your eyes, and who stay anyway.
Life is not about waiting for the storm to pass. It is about learning to keep walking in the rain, holding on to what matters, letting go of what doesn't, and trusting that the sun has never once failed to rise.
A mother's love is the first home we ever know. Long after we leave her house, we carry her prayers in our pockets, her advice in our heads and her warmth in every hug we give to someone else.
Some chapters of our lives have to close without closure. You don't need an apology or an explanation to move on. You only need to decide that your peace is more important than the answers you never got.
Be gentle with yourself. You are doing the best you can with what you have, where you are. One day you will look back and realize that the version of you who kept going on the hardest days was the bravest of all.
Real friendship is not measured by how often you talk but by how easily you pick up where you left off. Years can pass, and with the right person it still feels like only yesterday.
Gratitude turns what we have into enough. When you stop counting what is missing and start noticing what is already here, you find that your life was full of small miracles all along.
Love is not only the grand gestures. It is the cup of tea made without asking, the message that says 'did you get home safe?', and the quiet promise to choose each other again every single day.
Don't let one bad day convince you that you have a bad life. Rest if you must, cry if you need to, but tomorrow, get up and try again. The story isn't over yet.""",
}
for fn, D in [("ar-18.json", AR), ("tr-13.json", TR), ("en-11.json", EN)]:
    json.dump({"more": {k: [x.strip() for x in v.strip().split("\n") if x.strip()] for k, v in D.items()}}, open(fn, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(fn, {k: len(v.strip().split("\n")) for k, v in D.items()})
