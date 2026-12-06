import json, os
from mapgeo import F
C = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, detailed flat-shaded cartoon clothes and chunky cartoon boots, clean vector cel shading. All people in the image are drawn as these cartoon characters, and every person has clearly visible hair or headwear. ")
# fixed, distinctive looks (same words every time)
P = {
 'hamoudi': "Hamoudi: young man with thick messy curly dark-brown hair on top of his head, thin mustache, small chin beard, grey t-shirt, dark blue jeans, brown boots",
 'umm': "his mother: black abaya, black headscarf, round gold-rimmed glasses",
 'grandpa': "his grandfather: old man, short white beard, white dishdasha, grey jacket, white skullcap, wooden walking cane",
 'zainab': "his little sister Zainab: 10-year-old girl with long black hair in a high ponytail with a yellow hair clip, yellow dress",
 'ali': "Ali: skinny young man with short spiky black hair, white shirt, silver wristwatch",
 'abuali': "Abu Ali: chubby middle-aged man, bald on top with black hair on the sides, thick black mustache, brown dishdasha",
 'driver': "the tanker driver: burly man with curly black hair, thick black beard, orange safety vest, sunglasses on his head",
 'shop': "the shopkeeper: old man with a white mustache, grey hair, checkered red keffiyeh on his shoulders",
 'doctor': "the doctor: middle-aged man with short grey hair, white coat, stethoscope around his neck",
 'nurse': "the nurse: young woman with a light blue headscarf, blue scrubs, a pen in her chest pocket",
 'kadhim': "Hajji Kadhim, the old mosque caretaker: old man with grey hair and a long grey beard, beige dishdasha, prayer beads in his hand",
 'abuhassan': "Abu Hassan, a farmer from the southern marshes: thin sun-tanned man with grey stubble, black-and-white checkered keffiyeh wrapped around his head, dark brown dishdasha",
}
HOSP = " Background: photorealistic busy Iraqi public hospital, fluorescent lights. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NIGHT = " Background: photorealistic Baghdad neighborhood at night, warm street lights, dark sky. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
HOME = " Background: photorealistic modest Baghdad home interior, hot summer, dim light. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."

BG = " Background: photorealistic Baghdad, Iraq, scorching summer heat, harsh sunlight and heat haze. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NO = " Photorealistic Iraq, scorching summer. Cinematic lighting, 16:9, no readable text, no logos, no people. One single scene, not a collage."
def kw(t, at=0.35): return {"t": "kw", "text": t, "at": at}
def cnt(a, b, suf, at=0.4, dur=1.6): return {"t": "count", "from": a, "to": b, "suffix": suf, "at": at, "dur": dur}
def day(n): return {"hud": "day", "day": "اليوم " + n}
R = {"reuse": True}
def ch(who, say): return {"v": "C", "who": who, "say": say}
HEAT = [["wind", 0, -30]]
P['smuggler'] = "the smuggler: thin man with greasy slicked-back black hair, thin pencil mustache, black leather jacket, gold chain, always holding two phones"
P['karrar'] = "Karrar, a young Iraqi migrant: young man with a shaved head and a short black beard, red puffer jacket, grey beanie in his hand"
P['whamoudi'] = "Hamoudi: young man with thick messy curly dark-brown hair on top of his head, thin mustache, small chin beard, now wearing a thick dark green winter jacket over his grey t-shirt, dark blue jeans, brown boots, a backpack"
FOREST = " Background: photorealistic dark frozen pine forest in winter, snow on the ground, freezing fog, night, cold blue light. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
FDAY = " Background: photorealistic frozen pine forest in winter, snow on the ground, grey cloudy sky, cold mist. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
CAFE = " Background: photorealistic old Baghdad coffee house with tea glasses, hookahs, wooden benches. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
AIR = " Background: photorealistic modern airport terminal hall, departure gates, large windows. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
COLD = [["wind", 0, -18]]
S = [
(1, "حمودي ملّ... لا شغل، ولا فلوس، ولا أمل. وكل يوم يشوف صور ناس بأوروبا، بالتيك توك.", "Hamoudi lying on his bed at night scrolling his phone, the screen glowing with photos of a European city.", ['hamoudi'], {"bg": HOME}),
(1, "خلاص! آني رايح لأوروبا! هناك الحياة حلوة، والفلوس بالشارع!", "Hamoudi jumping up from his bed excited, fist in the air.", ['hamoudi'], {**ch("hamoudi", "Say it excited and dreaming"), "bg": HOME}),
(1, "بس الطريق... مو مثل التيك توك.", "", [], {"hud": "title", "title": ["حمودي يهاجر", "٣٠ يوم", "شنو راح يصير؟"], "sfx": "boom"}),
# day 1 smuggler
(2, "اليوم الأول... علي عرّفه على واحد بالگهوة، يگولون عنده طريق.", "Ali and Hamoudi sitting in an old Baghdad coffee house across from the smuggler, who has two phones on the table.", ['ali', 'hamoudi', 'smuggler'], {**day("١"), "bg": CAFE}),
(2, "طريق مضمون مية بالمية! طيارة، وبعدين مشي ساعتين بالغابة، وتصير بأوروبا.", "The smuggler leaning forward smiling, making a flying airplane gesture with his hand.", ['smuggler'], {**ch("smuggler", "Say it smooth and convincing, like a con man"), "bg": CAFE}),
(2, "ساعتين بس؟! شگد الكلفة؟", {}, ['hamoudi'], {"img2": "اليوم الأول", **ch("hamoudi", "Ask it eager")}),
(2, "سبعة آلاف دولار... والدفع مقدّم.", {}, ['smuggler'], {"img2": "طريق مضمون", **ch("smuggler", "Say it calm and greedy"), "fx": [cnt(0, 7000, " $", 0.3, 1.4)]}),
(2, "حمودي، والله ما مرتاحله لهالرجال...", "Ali whispering to Hamoudi worried, the smuggler busy on his phone.", ['ali', 'hamoudi'], {**ch("ali", "Whisper it, worried"), "bg": CAFE}),
# day 3 money
(3, "اليوم الثالث... حمودي باع موبايله، واستدان من الكل... وبعد ناقصه.", "Hamoudi counting a small stack of banknotes on his bed, looking stressed.", ['hamoudi'], {**day("٣"), "bg": HOME}),
(3, "وبالليل... أمه طلّعت ذهبها، اللي شالته من يوم عرسها.", "The mother at night quietly holding out her small box of gold bracelets to Hamoudi, sad eyes.", ['umm', 'hamoudi'], {"bg": HOME}),
(3, "خذه يمّه... بس ديربالك على نفسك.", {}, ['umm'], {"img2": "وبالليل...", **ch("umm", "Say it softly, sad, holding back tears")}),
(3, "يا ابني... اللي يطلع من بيته بالحرام، ما يوصل بالحلال. فكّر زين.", "The grandfather sitting in the courtyard, looking at Hamoudi with a heavy heart.", ['grandpa', 'hamoudi'], {**ch("grandpa", "Say it slowly, worried and wise")}),
(3, "جدو... هنا ماكو مستقبل. خلّيني أجرّب.", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it stubborn but sad")}),
# day 5 flight
(4, "اليوم الخامس... المطار.", "Hamoudi in a winter jacket with a backpack in an airport terminal, looking back.", ['whamoudi'], {**day("٥"), "bg": AIR}),
(4, "حمودي! تجيبلي هدية من أوروبا؟", "Zainab hugging Hamoudi's leg at the airport, the mother crying behind.", ['zainab', 'whamoudi', 'umm'], {**ch("zainab", "Ask it sweet and innocent"), "bg": AIR}),
(4, "وطار حمودي... لمدينة باردة ما يعرف بيها أحد.", "An airplane window view of a snowy grey foreign city below.", [], {}),
(4, "ونزل بفندق... ويّاه عشرات الشباب، كلهم ينتظرون نفس المهرّب.", "A cramped cheap hotel room full of young men with backpacks sitting on beds and the floor, waiting.", ['whamoudi', 'karrar', 'crowd'], {"bg": HOME}),
(4, "إنت هم ويّا أبو الجاكيت الجلد؟ آني كرار، من البصرة.", "Karrar shaking hands with Hamoudi in the crowded hotel room, smiling.", ['karrar', 'whamoudi'], {**ch("karrar", "Say it friendly"), "bg": HOME}),
# day 8 forest
(5, "اليوم الثامن... بنص الليل، سيارة نزّلتهم بطرف غابة، وگالولهم: امشوا لگدّام.", "A van driving away in the dark at the edge of a snowy forest, a group of young men with backpacks left standing.", ['crowd'], {**day("٨"), "bg": FOREST, "snd": COLD}),
(5, "ساعتين؟! صارلنا ست ساعات نمشي!", "Hamoudi walking through deep snow among the trees at night, breathing frost, exhausted.", ['whamoudi'], {**ch("hamoudi", "Say it exhausted and cold, out of breath"), "bg": FOREST, "snd": COLD}),
(5, "والبرد... تحت الصفر.", "Close view of Hamoudi's shaking hands with frost on his jacket.", ['whamoudi'], {"bg": FOREST, "snd": COLD, "fx": [cnt(0, -10, "°", 0.3, 1.4)]}),
(5, "ووصلوا لسياج عالي... وأضواء، وكلاب، وحرس حدود.", "A tall barbed-wire border fence in the snowy forest at night lit by harsh floodlights.", [], {"bg": FOREST, "sfx": "heart"}),
(5, "رجعوهم... للغابة.", "Hamoudi and Karrar walking back into the dark forest, heads down.", ['whamoudi', 'karrar'], {"bg": FOREST, "snd": COLD}),
# day 10-15
(6, "اليوم العاشر... الأكل خلص، والماي يذوّبوه من الثلج.", "Hamoudi and Karrar sitting by a tiny campfire in the snowy forest, melting snow in a metal cup.", ['whamoudi', 'karrar'], {**day("١٠"), "bg": FDAY, "snd": COLD}),
(6, "حمودي... آني بردان كلش. ما أحس برجليني.", "Karrar wrapped in a thin blanket, shivering badly, lips blue.", ['karrar'], {**ch("karrar", "Say it weak and shivering"), "bg": FDAY, "snd": COLD}),
(6, "اصبر كرار... هسه نوصل. هسه.", {}, ['whamoudi'], {"img2": "اليوم العاشر", **ch("hamoudi", "Say it trying to be strong, scared")}),
(6, "والموبايل... بقى بيه عشرة بالمية شحن.", "A cracked phone screen in snowy hands showing a low battery icon, no readable text.", [], {"bg": FDAY, "snd": COLD}),
(6, "ورنّ... أمه.", "Hamoudi holding the phone to his ear in the snowy forest, tears freezing on his cheeks.", ['whamoudi'], {"bg": FDAY, "snd": COLD}),
(6, "حمودي يمّه! وصلت؟ طمّني عليك!", "The mother at home holding her phone to her ear, anxious, at night.", ['umm'], {**ch("umm", "Say it anxious and loving"), "bg": HOME}),
(6, "إي يمّه... وصلت. كلشي زين.", {}, ['whamoudi'], {"img2": "ورنّ", **ch("hamoudi", "Say it lying, voice cracking, hiding that he is crying")}),
(6, "وطفى الموبايل.", "The phone screen going black in the snow.", [], {"bg": FDAY, "sfx": "hit"}),
# day 15 karrar sick
(7, "اليوم الخامس عشر... كرار ما گدر يگوم.", "Hamoudi kneeling in the snow beside Karrar who is lying down unconscious, at dawn.", ['whamoudi', 'karrar'], {**day("١٥"), "bg": FDAY, "snd": COLD, "sfx": "heart"}),
(7, "حمودي شالَه على ظهره... ومشى.", "Hamoudi carrying Karrar on his back through the snowy forest, struggling.", ['whamoudi', 'karrar'], {"bg": FDAY, "snd": COLD}),
(7, "بهاللحظة... حمودي فهم: أوروبا مو بالتيك توك. والمهرّب ما همّه غير الفلوس.", "Hamoudi stopping to rest against a tree, looking up at the grey sky, broken.", ['whamoudi'], {"bg": FDAY, "snd": COLD}),
(7, "الله يخلّيكم... أريد أرجع لأهلي بس.", {}, ['whamoudi'], {**R, **ch("hamoudi", "Say it crying, desperate, praying")}),
(7, "ولگتهم فرقة إغاثة... وانطوهم بطانيات وشاي حار.", "Aid workers in bright jackets wrapping Hamoudi and Karrar in emergency blankets in the snow, giving them hot tea.", ['whamoudi', 'karrar', 'crowd'], {"bg": FDAY}),
(7, "كرار انقذوه بالمستشفى... بس فقد أصابع رجله من البرد.", "Karrar lying in a hospital bed with bandaged feet, Hamoudi sitting beside him.", ['karrar', 'whamoudi'], {"bg": HOSP}),
(7, "حمودي... لو باقين بالبصرة، چان أحسن. الحمد لله إنّا عايشين.", {}, ['karrar'], {**R, **ch("karrar", "Say it weak, sad but grateful")}),
# day 25 return
(8, "اليوم الخامس والعشرين... رحلة عودة لبغداد. وبالطيارة، مئات الشباب... ويّا نفس الحلم المكسور.", "Hamoudi sitting in an airplane seat by the window, many other young men around him, all silent and tired.", ['whamoudi', 'crowd'], {**day("٢٥")}),
(8, "ونزل ببغداد... بدون فلوس، وبدون ذهب أمه.", "Hamoudi walking out of Baghdad airport arrivals with an empty backpack, head down.", ['whamoudi'], {"bg": AIR}),
(8, "يمّه... آني آسف. ضيّعت ذهبچ.", "Hamoudi standing in front of his mother at the house door, ashamed, eyes down.", ['whamoudi', 'umm'], {**ch("hamoudi", "Say it ashamed and crying")}),
(8, "الذهب يرجع يمّه... بس إنت لو راحيت، منين أجيبك؟!", "The mother hugging Hamoudi tightly at the door, crying.", ['umm', 'whamoudi'], {**ch("umm", "Say it crying with relief, hugging")}),
(8, "حمودي رجع! وين هديتي؟", "Zainab running toward Hamoudi happily in the courtyard.", ['zainab'], {**ch("zainab", "Shout it happy and innocent")}),
(8, "هديتچ... إني رجعت.", {}, ['whamoudi'], {"img2": "حمودي رجع", **ch("hamoudi", "Say it softly, smiling through tears")}),
# day 30
(9, "اليوم الثلاثين... حمودي فتح بسطية صغيرة يبيع شاي بالسوق.", "Hamoudi in his grey t-shirt standing behind a small tea stall in a busy Baghdad market, pouring tea, smiling.", ['hamoudi', 'crowd'], {**day("٣٠")}),
(9, "يمكن مو أوروبا... بس على الأقل، أنام وأمي تدري وين آني.", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it calm and thoughtful")}),
(9, "ابني... الغربة الحقيقية، إنك تبيع أمانك عشان حلم ما تعرفه.", "The grandfather sitting next to Hamoudi's tea stall, drinking tea, smiling proudly.", ['grandpa', 'hamoudi'], {**ch("grandpa", "Say it slowly, warm and wise")}),
# reality
(10, "وهاي قصة خيال... بس سنة ألفين وواحد وعشرين، آلاف العراقيين علقوا بغابات متجمّدة على حدود بيلاروسيا وبولندا، وناس ماتوا من البرد.", "An empty snowy forest at the edge of a tall border fence at dawn, abandoned backpacks in the snow, photoreal, no people.", [], {"bg": FDAY, "snd": COLD, "fx": [kw("٢٠٢١")]}),
(10, "والعراق سيّر رحلات عودة لآلاف منهم... رجعوا بلا فلوس، وكثير منهم خسر كلشي.", "A plane on a runway at night with passengers walking toward it, photoreal, seen from far.", [], {}),
(10, "الهجرة مو حرام... بس الطريق غير الشرعي، تبيع بيه حياتك لمهرّب ما يعرف اسمك.", "Hamoudi facing the camera on a Baghdad rooftop at sunset, serious face.", ['hamoudi'], {"bg": " Background: photorealistic flat rooftop in Baghdad at sunset. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."}),
(10, "وسؤالي إلكم: لو انطوك فرصة تطلع... تطلع لو تبقى؟ اكتبولي بالتعليقات. وگولولي، شنو الورطة الجاية؟", "", [], {"hud": "black", "end": ["شنو الورطة الجاية؟", "اكتبولي بالتعليقات!"], "sfx": "boom"}),
]
out = []; snd = {}
for i, (p, vo, img, ppl, ex) in enumerate(S):
    if isinstance(img, dict): img = ""
    bg = ex.pop("bg", BG)
    if img.startswith("@"): ex["src1"] = int(img[1:]); img = ""
    d = {"vo": vo, "img": img, "part": p}
    if img and not ex.get("map"):
        if ppl:
            who = [P[k] for k in ppl if k in P]
            crowd = "Other people around are cartoon Iraqi men and women, each with visible hair, headscarves or keffiyehs. " if 'crowd' in ppl else ""
            d["prompt"] = C + ("Characters: " + "; ".join(who) + ". " if who else "") + crowd + img + bg
        else:
            d["prompt"] = img + NO
    e = {k: v for k, v in ex.items() if k not in ("snd", "img2")}
    d.update(e); out.append(d)
    if ex.get("snd"): snd[str(i)] = ex["snd"]
    if ex.get("img2") is not None: d["copy"] = ex["img2"]
for d in out:
    if isinstance(d.get("copy"), str): d["copy"] = next(j for j, y in enumerate(out) if y["vo"].startswith(d["copy"]))
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
os.makedirs('../../sfx/hijra', exist_ok=True)
json.dump(snd, open('../../sfx/hijra/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
