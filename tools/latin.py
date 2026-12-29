import json
M = """محمد|mohammed|Mohammed|Muhammad,Mohamed,Mohammad,Mohamad
أحمد|ahmed|Ahmed|Ahmad
علي|ali|Ali|Aly
عمر|omar|Omar|Umar
يوسف|youssef|Yousef|Youssef,Yusuf,Yousif
خالد|khaled|Khaled|Khalid
عبدالله|abdullah|Abdullah|Abdallah,Abdulla,Abdellah
إبراهيم|ibrahim|Ibrahim|Ebrahim,Ibraheem
حسن|hassan|Hassan|Hasan
حسين|hussein|Hussein|Hussain,Husain,Hossein
مصطفى|mustafa|Mustafa|Mostafa,Moustafa
محمود|mahmoud|Mahmoud|Mahmud,Mahmood
سعيد|saeed|Saeed|Said,Saied
كريم|karim|Karim|Kareem
طارق|tariq|Tariq|Tarek,Tareq
ياسر|yasser|Yasser|Yaser,Yasir
سامي|sami|Sami|Samy
رامي|rami|Rami|Ramy
فادي|fadi|Fadi|Fady
مازن|mazen|Mazen|Mazin
زياد|ziad|Ziad|Ziyad,Zeyad
حمزة|hamza|Hamza|Hamzah
أنس|anas|Anas|Anes
آدم|adam|Adam|Aadam
إياد|iyad|Iyad|Eyad,Iyaad
عمار|ammar|Ammar|Amar
بلال|bilal|Bilal|Belal
سليمان|suleiman|Suleiman|Sulaiman,Soliman,Sulayman
فيصل|faisal|Faisal|Faysal,Feisal
فهد|fahad|Fahad|Fahd
سلطان|sultan|Sultan|Soltan
ماجد|majed|Majed|Majid
راشد|rashid|Rashid|Rashed
سالم|salem|Salem|Salim
ناصر|nasser|Nasser|Naser,Nasir
جاسم|jassim|Jassim|Jasim,Jassem
عبدالرحمن|abdulrahman|Abdulrahman|Abdelrahman,Abdul Rahman,Abdurrahman
عبدالعزيز|abdulaziz|Abdulaziz|Abdelaziz,Abdul Aziz
تركي|turki|Turki|Torki
نواف|nawaf|Nawaf|Nawwaf
بدر|bader|Bader|Badr
هشام|hisham|Hisham|Hesham
وليد|waleed|Waleed|Walid
ماهر|maher|Maher|Mahir
جمال|jamal|Jamal|Gamal
أيمن|ayman|Ayman|Aiman
باسل|basel|Basel|Basil
رياض|riyad|Riyad|Riad,Riyadh
يحيى|yahya|Yahya|Yehia,Yahia
زكريا|zakaria|Zakaria|Zakariya,Zakariyya
إسماعيل|ismail|Ismail|Ismael,Esmail
موسى|musa|Musa|Mousa,Moussa
عيسى|issa|Issa|Eisa,Isa
هادي|hadi|Hadi|Hady
مالك|malek|Malek|Malik
تيم|taim|Taim|Taym,Teem
كنان|kinan|Kinan|Kenan
سيف|saif|Saif|Seif,Sayf
غيث|ghaith|Ghaith|Gaith,Ghayth
ليث|laith|Laith|Layth,Leith
عثمان|othman|Othman|Osman,Uthman
نزار|nizar|Nizar|Nezar
وسيم|waseem|Waseem|Wasim
أسامة|osama|Osama|Usama,Osamah""".strip().split("\n")
F = """فاطمة|fatima|Fatima|Fatma,Fatimah,Fatemah
عائشة|aisha|Aisha|Aysha,Aicha,Ayesha
مريم|maryam|Maryam|Mariam,Meryem
سارة|sara|Sara|Sarah
نور|nour|Nour|Noor,Nur
ليلى|layla|Layla|Leila,Laila,Leyla
هبة|heba|Heba|Hiba,Hibah
رنا|rana|Rana|Ranaa
ريم|reem|Reem|Rim,Riem
دانة|dana|Dana|Danah
جنى|jana|Jana|Janaa
لين|leen|Leen|Lin,Lean
ملك|malak|Malak|Malek
رغد|raghad|Raghad|Rghad
شهد|shahad|Shahad|Shahd
لمى|lama|Lama|Lamaa
هيا|haya|Haya|Hayaa
أمل|amal|Amal|Amel
سلمى|salma|Salma|Selma
يارا|yara|Yara|Yarah
تالا|tala|Tala|Talaa
ميار|mayar|Mayar|Mayyar
غلا|ghala|Ghala|Ghla
جود|joud|Joud|Jood,Jude
رهف|rahaf|Rahaf|Rahf
ديما|dima|Dima|Deema
رزان|razan|Razan|Razane
لانا|lana|Lana|Lanaa
بيان|bayan|Bayan|Bayane
آية|aya|Aya|Ayah,Aia
زينب|zainab|Zainab|Zaynab,Zeinab
خديجة|khadija|Khadija|Khadijah,Khadeeja
حلا|hala|Hala|Halaa
روان|rawan|Rawan|Rawane
هند|hind|Hind|Hend
نادية|nadia|Nadia|Nadiya
منى|mona|Mona|Muna
ياسمين|yasmin|Yasmin|Yasmine,Yasmeen,Jasmine
إسراء|israa|Israa|Esraa,Isra
آلاء|alaa|Alaa|Ala'a,Alaa'
أسماء|asmaa|Asmaa|Asma,Asmaa'
رحمة|rahma|Rahma|Rahmah
سلوى|salwa|Salwa|Salwaa
لجين|lujain|Lujain|Loujain,Lojain
جميلة|jamila|Jamila|Jamilah,Jameela
حنان|hanan|Hanan|Hanane
إيمان|iman|Iman|Eman,Imane
ريما|rima|Rima|Reema
سدرة|sidra|Sidra|Sedra
تسنيم|tasneem|Tasneem|Tasnim
لينا|lina|Lina|Leena
رؤى|roaa|Roaa|Ruaa,Ruba? 
شيماء|shaimaa|Shaimaa|Shaima,Shaymaa
دعاء|duaa|Duaa|Doaa,Dua
بتول|batoul|Batoul|Batool,Batul
غدير|ghadeer|Ghadeer|Ghadir
لبنى|lubna|Lubna|Lobna
عبير|abeer|Abeer|Abir
نسرين|nesreen|Nesreen|Nisrin,Nasrin
ولاء|walaa|Walaa|Wala'a""".strip().split("\n")
def parse(lines, g):
    out = []
    for ln in lines:
        a, s, m, alts = ln.split("|")
        alts = [x.strip() for x in alts.split(",") if x.strip() and "?" not in x]
        out.append({"ar": a, "s": s, "main": m, "alts": alts, "g": g})
    return out
names = parse(M, "m") + parse(F, "f")
assert len({n["s"] for n in names}) == len(names)
json.dump(names, open("latin-names.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(names))
