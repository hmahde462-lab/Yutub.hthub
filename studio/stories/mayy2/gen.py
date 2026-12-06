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
# (part, vo, img, people, extra)   people = list of character keys shown (or 'crowd'), [] = no people
S = [
# hook
(1, "دكتور... زينب راح تصير زينة؟", "Hamoudi standing next to his little sister lying on a hospital bed with an IV drip, asking the doctor anxiously.", ['hamoudi', 'zainab', 'doctor'], {**ch("hamoudi", "Ask it anxiously, voice shaking"), "sfx": "heart", "bg": HOSP}),
(1, "اليوم السابع بدون ماي... وزينب نايمة بالمستشفى، والمغذي بإيدها.", "Zainab asleep on a hospital bed at night with an IV drip in her small hand, monitor glowing.", ['zainab'], {**day("٧"), "bg": HOSP}),
(1, "والمستشفى كله... أطفال، وكلهم شربوا ماي ملوّث.", "A crowded children's hospital ward, many kids on beds and worried mothers sitting beside them.", ['crowd'], {"bg": HOSP, "snd": [["crowd", 0, -28]]}),
(1, "العراق بدون ماي... ثلاثين يوم. الجزء الثاني.", "", [], {"hud": "title", "sfx": "boom"}),
# recap
(2, "بالجزء الأول... الحنفيات نشفت، والتانكي خلص، والناس صارت تركض ورا التنكرات.", "@44", [], {"sfx": "whoosh"}),
(2, "وحمودي وگف ساعات بالطابور... ورجع بجليكانات فارغة.", "@51", [], {}),
(2, "وعلي اشترى ماي من السوق السودة... وزينب شربت منه.", "@58", [], {}),
(2, "دكتور، شنو عندها بالضبط؟", "Hamoudi talking to the doctor in a busy hospital corridor, worried.", ['hamoudi', 'doctor'], {**ch("hamoudi", "Ask it worried and tired"), "bg": HOSP}),
(2, "تسمم من الماي... وهاي عاشر حالة اليوم، بس من منطقتكم.", {}, ['doctor'], {**R, **ch("doctor", "Say it tired and serious, like an exhausted doctor")}),
(2, "لأن من يقل الماي النظيف... الناس تشرب أي شي تلگاه.", "A woman filling a plastic bucket from a dirty green canal at the edge of a poor neighborhood.", ['crowd'], {}),
(2, "وهذا مو خيال... بصيف ألفين وثمنطعش بالبصرة، الماي الملوّث دخّل أكثر من مية ألف واحد للمستشفيات.", "The Shatt al-Arab river in Basra with polluted greenish water, floating garbage, palm trees on the banks.", [], {"fx": [cnt(0, 100, " ألف بالمستشفيات", 1.2, 2.0)]}),
(2, "حمودي... عطشانة... جيبلي ماي...", "Zainab on the hospital bed, weak, reaching her hand toward Hamoudi.", ['zainab', 'hamoudi'], {**ch("zainab", "Say it very weakly and sleepily, like a sick little girl"), "bg": HOSP}),
(2, "هسه أجيبلج حبيبتي... بس ماي معقّم.", "Hamoudi kneeling beside Zainab's bed holding a sealed water bottle, smiling gently.", ['hamoudi', 'zainab'], {**ch("hamoudi", "Say it tenderly, like a loving big brother"), "bg": HOSP}),
(2, "والممرضة جابت آخر قنينة ماي معقّم... بالجناح كله.", "The nurse handing a single sealed water bottle to Hamoudi in the ward.", ['nurse', 'hamoudi'], {"bg": HOSP}),
(2, "هاي آخر وحدة... دير بالك عليها، اكو أطفال بعد ينتظرون.", {}, ['nurse'], {**R, **ch("nurse", "Say it kindly but tired, like an overworked nurse")}),
# day 8
(3, "اليوم الثامن... زينب طلعت من المستشفى، بس بعدها ضعيفة.", "Hamoudi carrying Zainab into the house while the mother runs to them with tears of relief.", ['hamoudi', 'zainab', 'umm'], {**day("٨"), "bg": HOME}),
(3, "الحمد لله على سلامتج يمّه... من اليوم ولا قطرة تدخل البيت إلا مغلية.", "The mother hugging Zainab tightly in the living room, eyes closed.", ['umm', 'zainab'], {**ch("umm", "Say it emotional and relieved, then firm"), "bg": HOME}),
(3, "بس بالليل... حمودي سمع صوت غريب بالشارع.", "A dark residential street at night, a strange glow and humming noise near one house wall.", [], {"sfx": "heart", "snd": [["crickets", 0, -30]]}),
(3, "ماطور سحب... أبو علي ربطه على أنبوب الإسالة، ديسحب الماي القليل اللي بالشبكة لبيته بس.", "Abu Ali at night crouching next to a small electric water pump connected to the street water pipe by his house wall.", ['abuali'], {"bg": NIGHT}),
(3, "أبو علي! انت دتسحب ماي الشارع كله لبيتك!", "Hamoudi confronting Abu Ali angrily at night next to the water pump, pointing at it.", ['hamoudi', 'abuali'], {**ch("hamoudi", "Shout it angrily, accusing"), "bg": NIGHT}),
(3, "عندي سبع جهال يا حمودي! تريدهم يموتون من العطش؟", {}, ['abuali'], {**R, **ch("abuali", "Shout it back defensively, desperate and angry")}),
(3, "وأختي شربت ماي وسخ ونامت بالمستشفى! احنا مو بشر؟", {}, ['hamoudi'], {"img2": "أبو علي! انت", **ch("hamoudi", "Shout it with pain and anger")}),
(3, "والجيران طلعوا... والصياح صار بكل الشارع.", "Many neighbors in pajamas arguing loudly in the street at night under a street light.", ['crowd'], {"bg": NIGHT, "snd": [["crowd", 0, -22]]}),
(3, "يا جماعة اهدوا! إذا تعاركنا بيناتنا، محد راح يطلع منها!", "Ali stepping between Hamoudi and Abu Ali with his arms spread out, calming everyone at night.", ['ali', 'hamoudi', 'abuali'], {**ch("ali", "Shout it to calm everyone down, firm"), "bg": NIGHT}),
# day 9 well
(4, "اليوم التاسع... الجد جمع أهل الشارع.", "The grandfather standing with his cane speaking to neighbors gathered in the shade of a narrow alley.", ['grandpa', 'crowd'], day("٩")),
(4, "بجامع المحلة اكو بير عتيگ... سدّوه من جابوا الإسالة. خل نفتحه.", {}, ['grandpa'], {"img2": "اليوم التاسع", **ch("grandpa", "Say it wisely and calmly, like an old man with an idea")}),
(4, "والحجي كاظم، خادم الجامع، جاب المفتاح.", "Hajji Kadhim holding a big old iron key in the courtyard of a small old neighborhood mosque.", ['kadhim'], {}),
(4, "والله يا حجي، هالبير صارله خمسين سنة محد فتحه... الله كريم.", {}, ['kadhim'], {**R, **ch("kadhim", "Say it slowly and kindly, like a pious old man")}),
(4, "وشالوا الغطا الحديد... والكل سكت.", "Several men lifting a heavy rusty iron cover off an old stone well in a mosque courtyard.", ['hamoudi', 'ali', 'abuali'], {"sfx": "hit"}),
(4, "اكو ماي! اكو ماي يا جماعة!", "Ali pulling up a bucket of water on a rope from the old well, overjoyed.", ['ali'], ch("ali", "Shout it overjoyed and excited")),
(4, "بس الماي جان مالح شوية... ولازم يغلونه قبل الشرب.", "Hamoudi tasting water from a bucket by the old well and making a sour face.", ['hamoudi'], {}),
(4, "فسوّوا جدول: كل بيت إله دور... ومحد ياخذ أكثر من حصته.", "An orderly queue of neighbors with yellow jerrycans waiting at the old mosque well, calm and patient.", ['crowd'], {"snd": [["crowd", 0, -30]]}),
(4, "وحتى أبو علي... فصل الماطور.", "Abu Ali unplugging the small water pump from the street pipe, embarrassed.", ['abuali'], {}),
(4, "حمودي... حقك عليّ. الخوف يعمي.", "Abu Ali with his hand on his chest apologizing to Hamoudi in the alley.", ['abuali', 'hamoudi'], ch("abuali", "Say it softly and ashamed, apologizing")),
(4, "ولا يهمك عمي... احنا أهل.", "Hamoudi and Abu Ali hugging in the alley, neighbors smiling.", ['hamoudi', 'abuali'], ch("hamoudi", "Say it warmly")),
# day 10 south
(5, "اليوم العاشر... الأخبار من الجنوب جانت أسوأ.", "The family sitting in front of a TV in the living room, watching worried.", ['hamoudi', 'umm', 'grandpa'], {**day("١٠"), "bg": HOME}),
(5, "بالبصرة، ماي البحر المالح دخل بشط العرب... لأن الماي الحلو اللي ينزل من فوگ ما بقى يدفعه.", "", [], {"map": "iraq", "src_map": 1, "fx": [{"t": "arrow", "x1": F(48.9, 29.3)[0], "y1": F(48.9, 29.3)[1], "x2": F(47.8, 30.55)[0], "y2": F(47.8, 30.55)[1], "label": "ماي مالح", "at": 0.6, "dur": 1.4}]}),
(5, "والأهوار... صارت أرض ناشفة متشققة، والجاموس ديموت من العطش.", "Dried-out southern Iraqi marshes, cracked earth, dead reeds, a few thin water buffalo standing in the heat.", [], {"snd": HEAT}),
(5, "وآلاف العوائل بالجنوب... تركت گراها وزرعها، وراحت للمدن.", "Families loading their belongings onto old pickup trucks, leaving a dry village with dead palm trees.", ['crowd'], {}),
(5, "وبنفس الليلة... انطرق الباب.", "The front door of a Baghdad house at night under a porch light.", [], {"sfx": "hit"}),
(5, "أبو حسن! ابن عمي من الهور... شجابك هالوكت؟", "The grandfather opening the front door at night, surprised to see Abu Hassan, dusty and tired, with his wife and two kids behind him.", ['grandpa', 'abuhassan'], {**ch("grandpa", "Say it surprised and happy, then worried"), "bg": NIGHT}),
(5, "الهور نشف يا عمي... الجاموس مات، والزرع مات. ما بقى إلنا شي هناك.", {}, ['abuhassan'], {**R, **ch("abuhassan", "Say it sadly and tired, like a broken farmer from the south of Iraq")}),
(5, "تفضلوا... البيت بيتكم. اللي ياكله سبعة، ياكله عشرة.", "The mother welcoming Abu Hassan's family into the house with open arms.", ['umm', 'abuhassan'], {**ch("umm", "Say it warmly and generously"), "bg": HOME}),
(5, "وهيچ صار البيت... عشر نفوس، على نفس الحصة من البير.", "Two families sitting together on the floor of a crowded living room sharing a small meal and one jug of water.", ['crowd'], {"bg": HOME}),
# day 11 protest
(6, "اليوم الحادي عشر... الشباب طلعوا للشارع.", "Young men protesting peacefully in a Baghdad square, raising empty water bottles and yellow jerrycans, Iraqi flags.", ['crowd'], {**day("١١"), "snd": [["crowd", 0, -20]]}),
(6, "حمودي! كل الشباب بالساحة... تعال وياي، لازم صوتنا يوصل!", "Ali at the front door excitedly calling Hamoudi, holding an empty water bottle.", ['ali', 'hamoudi'], ch("ali", "Say it excited and passionate")),
(6, "لا والله ما تطلع! ما أريد أخسرك!", "The mother grabbing Hamoudi's arm at the door, scared.", ['umm', 'hamoudi'], ch("umm", "Say it firmly and scared, like a terrified mother")),
(6, "يمّه... احنا بس نريد ماي، مو أكثر.", {}, ['hamoudi'], {"img2": "لا والله", **ch("hamoudi", "Say it calmly and sadly")}),
(6, "وحمودي بقى بالبيت... بس گلبه ويا علي.", "Hamoudi alone on the rooftop at sunset looking toward a distant crowd in the city.", ['hamoudi'], {}),
# day 13 money
(7, "اليوم الثالث عشر... حتى ماي البير صار يقل، والتنكر صار بمية ألف.", "The tanker driver holding out his hand for money next to his water tanker on a hot street.", ['driver'], {**day("١٣"), "fx": [cnt(0, 100, " ألف", 0.8, 1.6)]}),
(7, "مية ألف؟! عمي هذا ربع راتبي!", "Hamoudi shocked in front of the tanker driver, holding a few banknotes.", ['hamoudi', 'driver'], ch("hamoudi", "Shout it shocked and angry")),
(7, "إذا ما تريده... اكو غيرك يشتريه.", {}, ['driver'], {"img2": "اليوم الثالث عشر", **ch("driver", "Say it cold and indifferent")}),
(7, "فحمودي سوّى شي ما جان يتخيله.", "Hamoudi in his small bedroom looking sadly at his game console and controller on a shelf.", ['hamoudi'], {"bg": HOME}),
(7, "بلايستيشني... الله وياك يا صاحبي.", "Hamoudi handing his game console to a buyer at a small electronics shop, holding back tears.", ['hamoudi'], ch("hamoudi", "Say it sadly but funny, like saying goodbye to a best friend")),
(7, "وباعه... بتنكر ماي واحد.", "Water flowing from a tanker hose into the family's rooftop tank, Hamoudi watching with a bittersweet smile.", ['hamoudi'], {}),
# day 14 grandpa
(8, "اليوم الرابع عشر... الحرارة وصلت اثنين وخمسين.", "A blazing white sun over Baghdad rooftops, extreme heat haze, empty streets.", [], {**day("١٤"), "fx": [cnt(45, 52, " درجة", 0.8)], "snd": HEAT}),
(8, "والجد... وگع.", "The grandfather collapsed on the floor of the courtyard, his wooden cane fallen beside him.", ['grandpa'], {"sfx": "boom"}),
(8, "جدو! جدو گوم! يمّه جيبي ماي بارد بسرعة!", "Hamoudi kneeling beside his collapsed grandfather in the courtyard, shouting toward the house.", ['hamoudi', 'grandpa'], ch("hamoudi", "Shout it in panic")),
(8, "ماكو ماي بارد! الكهرباء مگطوعة والثلاجة حارة!", "The mother standing at an open dark fridge in panic.", ['umm'], {**ch("umm", "Shout it in panic and despair"), "bg": HOME}),
(8, "الحِب! ماي الحِب بارد!", "Zainab pointing excitedly at the old clay water jar in the shade of the courtyard.", ['zainab'], ch("zainab", "Shout it excitedly, like a little girl with a great idea")),
(8, "وماي الحِب الفخاري... اللي طلّعه الجد بإيده، هو اللي برّده.", "Hamoudi placing a wet cloth from the clay water jar on his grandfather's forehead in the shade.", ['hamoudi', 'grandpa'], {}),
(8, "شفتوا؟ ... گتلكم الحِب ما يخذل.", "The grandfather lying on a mattress in the shade, weak but smiling, a wet cloth on his forehead.", ['grandpa'], ch("grandpa", "Say it weakly but smiling, proud")),
# day 15
(9, "اليوم الخامس عشر... نص الأزمة.", "A Baghdad street at night with dark houses and a few lanterns in windows.", [], day("١٥")),
(9, "وانتشر خبر بالمحلة: الماي راجع الليلة!", "Neighbors in the street at night looking at their phones excitedly and telling each other.", ['crowd'], {"bg": NIGHT, "snd": [["crowd", 0, -28]]}),
(9, "والكل سهر... يمّ الحنفيات.", "The family sitting on the kitchen floor at night around a lantern, all staring at the tap.", ['hamoudi', 'umm', 'zainab'], {"bg": HOME}),
(9, "وبعد نص الليل... الحنفية بدت تكح.", "Extreme close-up of a kitchen tap at night sputtering air bubbles, lit by a lantern.", [], {"sfx": "hit"}),
(9, "ماي! إجه الماي!", "Zainab jumping happily in front of the kitchen tap at night, hands up.", ['zainab'], {**ch("zainab", "Shout it with pure joy"), "bg": HOME}),
(9, "بس اللي نزل... جان طين. وبعدين... سكتت.", "Close-up of thick muddy brown water dripping from a tap into a sink at night, lantern light.", [], {"sfx": "heart"}),
(9, "يا عمي... البصرة خلصت، والناس طالعة للشمال. وبغداد... هي الجاية.", "Abu Hassan sitting in the dim kitchen by lantern light, speaking grimly.", ['abuhassan'], {**ch("abuhassan", "Say it grimly and quietly"), "bg": HOME}),
(9, "يعني... لازم نطلع من بغداد؟", "The mother and Hamoudi looking at each other in shock in the lantern light.", ['umm', 'hamoudi'], {**ch("umm", "Whisper it in shock"), "bg": HOME}),
(9, "لو انت مكان حمودي... تطلع من بغداد، لو تبقى وتقاوم؟ اكتبولي بالتعليقات.", "", [], {"hud": "black", "sfx": "boom"}),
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
os.makedirs('../../sfx/mayy2', exist_ok=True)
json.dump(snd, open('../../sfx/mayy2/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
