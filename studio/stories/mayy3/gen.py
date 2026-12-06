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
P['news'] = "the TV news anchor: man with neat short black hair, dark suit and red tie, sitting at a news desk"
ROOF = " Background: photorealistic flat rooftops of a Baghdad neighborhood, blazing sun, heat haze. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
FIRE = " Background: photorealistic Baghdad alley at night lit by orange fire glow and smoke. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
RIVER = " Background: photorealistic Tigris river bank in Baghdad, palm trees, morning light. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
S = [
# hook
(1, "آني ما أطلع من بيتي... هنا خلگت، وهنا أموت.", "The grandfather sitting firmly on his old chair in the courtyard, gripping his cane, refusing to move, while packed bags lie on the floor.", ['grandpa'], {**ch("grandpa", "Say it stubbornly and proudly, voice trembling"), "bg": HOME}),
(1, "اليوم السادس عشر... والعيلة لازم تقرر: تطلع من بغداد، لو تبقى؟", "The family standing around packed suitcases and water jerrycans in the living room, looking at each other undecided.", ['hamoudi', 'umm', 'zainab'], {**day("١٦"), "bg": HOME}),
(1, "وبالشوارع... السيارات طالعة محمّلة، والكل رايح للشمال.", "A long line of overloaded cars with mattresses tied on their roofs leaving Baghdad on a dusty highway.", ['crowd'], {"snd": [["city", 0, -26]]}),
(1, "العراق بدون ماي... ثلاثين يوم. الجزء الثالث والأخير.", "", [], {"hud": "title", "title": ["العراق بدون ماي", "٣٠ يوم", "الجزء الثالث والأخير"], "sfx": "boom"}),
# recap
(2, "بالجزء الثاني... زينب نامت بالمستشفى من الماي الملوّث.", "@1", [], {"sfx": "whoosh"}),
(2, "والجيران تعاركوا على الماي... وبعدين اتّحدوا على بير الجامع.", "@31", [], {}),
(2, "وأبو حسن إجه من الهور... وگال: بغداد هي الجاية.", "@68", [], {}),
# decision
(3, "عمّي... خل نروح لأختي بأربيل، هناك اكو ماي.", "The mother kneeling beside the grandfather's chair, pleading with him gently.", ['umm', 'grandpa'], {**ch("umm", "Say it pleading softly"), "bg": HOME}),
(3, "يمّه، جدو... إذا نبقى، نبقى سوا. ومحد يطلع بروحه.", "Hamoudi putting his hand on his grandfather's shoulder, looking at his mother.", ['hamoudi', 'grandpa', 'umm'], {**ch("hamoudi", "Say it calmly and firmly, like a grown man"), "bg": HOME}),
(3, "وبعد سكوت طويل... حمودي گال جملة غيّرت كلشي.", "Hamoudi standing at the window looking out at the hot empty street, thinking.", ['hamoudi'], {"bg": HOME}),
(3, "إذا الماي ما يجينا... احنا نسوّي ماينا!", "Hamoudi turning to his family with a determined smile, fist raised.", ['hamoudi', 'umm', 'zainab', 'grandpa'], {**ch("hamoudi", "Say it determined and excited"), "bg": HOME}),
(3, "هذا حفيدي... هذا ابن أبوه.", "The grandfather looking proudly at Hamoudi, smiling with wet eyes.", ['grandpa'], {**ch("grandpa", "Say it proudly and emotional"), "bg": HOME}),
# day 17 alum
(4, "اليوم السابع عشر... ماي البير صار عكر، لونه مثل الچاي.", "A plastic bucket full of cloudy brown well water in the courtyard.", [], {**day("١٧")}),
(4, "جدو... هذا الماي بيه طين! ما أشربه!", "Zainab holding her nose and pointing at the bucket of muddy water, disgusted.", ['zainab'], ch("zainab", "Say it disgusted, like a little girl")),
(4, "جيبولي شب من العطار... أيام زمان چنا نصفّي ماي دجلة بيه.", "The grandfather sitting by the bucket, smiling knowingly, raising one finger.", ['grandpa'], ch("grandpa", "Say it wisely, like an old man remembering the old days")),
(4, "والشب... ملح أبيض، من تخلطه بالماي العكر، يلم الطين وينزّله للگاع.", "The grandfather stirring a lump of white alum crystal into a bucket of muddy water with a wooden stick, Hamoudi and Zainab watching.", ['grandpa', 'hamoudi', 'zainab'], {}),
(4, "وهاي مو خرافة... نفس الفكرة يستعملوها لليوم بمحطات تصفية الماي.", "A modern water treatment plant with large round settling tanks, aerial view.", [], {"fx": [kw("الشب = تصفية")]}),
(4, "وبعد ساعة... الماي صفى، والطين گعد جوّه. بس لازم بعد يغلونه.", "Close-up of a bucket of now clear water with a layer of brown mud settled at the bottom.", [], {}),
(4, "والغاز جان خالص... فصاروا يغلون الماي على سعف النخل اليابس.", "A big pot of water boiling over a small fire of dry palm fronds in the courtyard, the mother fanning the flames.", ['umm'], {}),
(4, "واو! صار مثل ماي القناني!", "Zainab looking into the clear water bucket with wide amazed eyes.", ['zainab'], ch("zainab", "Say it amazed and happy")),
# day 19 solar still
(5, "اليوم التاسع عشر... حمودي وعلي صعدوا للسطح، وياهم نايلون وطشوت.", "Hamoudi and Ali carrying clear plastic sheets and metal basins up to the rooftop.", ['hamoudi', 'ali'], {**day("١٩"), "bg": ROOF}),
(5, "حمودي، شنو هالاختراع؟ ناوي تطبخ الشمس؟", "Ali holding a plastic sheet, looking confused and laughing.", ['ali'], {**ch("ali", "Say it teasing and laughing"), "bg": ROOF}),
(5, "الشمس تبخّر الماي المالح... والبخار يتجمّع على النايلون ويصير ماي حلو!", "Hamoudi kneeling on the rooftop explaining with his hands, a metal basin in front of him.", ['hamoudi'], {**ch("hamoudi", "Explain it excitedly, like a proud inventor"), "bg": ROOF}),
(5, "وسوّوا مقطّر شمسي: طشت بيه ماي مالح، وبنصه طاسة فارغة، وفوگه نايلون، وبنص النايلون حجارة صغيرة.", "A homemade solar water still on a rooftop: a wide metal basin with salty water, a small empty bowl in the middle, covered with clear plastic sheet weighed down by a small stone in the center, water droplets on the plastic.", [], {"snd": HEAT}),
(5, "والحر اللي جان يموّتهم... صار هو اللي ينقذهم.", "Hamoudi and Ali sitting in the shade of a water tank on the roof, sweating, watching their solar still in the blazing sun.", ['hamoudi', 'ali'], {"bg": ROOF}),
(5, "وهاي الطريقة حقيقية... تستعملها ناس بالصحاري حتى تطلّع ماي حلو من الماي المالح.", "A simple solar still with a plastic sheet dug into desert sand under a bright sun, photoreal.", [], {}),
(5, "وبآخر النهار... بالطاسة شوية ماي حلو.", "Close-up of a small bowl with a little clear water inside the solar still at sunset.", [], {}),
(5, "بس هذا؟! هذا ما يكفي عصفور!", "Ali holding up the small bowl with a little water, making a disappointed funny face, sunset on the roof.", ['ali'], {**ch("ali", "Say it disappointed and funny"), "bg": ROOF}),
(5, "زين... وإذا سوّينا عشرة؟ وكل سطوح المحلة سوّت مثلنا؟", "Hamoudi grinning at Ali on the rooftop at sunset, pointing at the other rooftops.", ['hamoudi', 'ali'], {**ch("hamoudi", "Say it smart and hopeful"), "bg": ROOF}),
(5, "وبعد يومين... نص سطوح المحلة صارت تلمع بالنايلون.", "Many Baghdad rooftops covered with shiny plastic solar stills glittering in the sun, wide aerial view.", [], {}),
(5, "اليوم العشرين... أبو سجاد، صاحب التنكر، رجع للمحلة.", "The tanker driver leaning on his water tanker truck in the alley, smiling greedily.", ['driver'], {**day("٢٠")}),
(5, "تنكر ماي بمية وخمسين ألف! منو يريد؟", {}, ['driver'], {**R, **ch("driver", "Shout it loudly like a greedy street seller")}),
(5, "ما نريد! عدنا بيرنا ومقطّراتنا... روح بيعه بمكان ثاني!", "Abu Ali standing in front of the tanker with neighbors behind him, arms crossed, proud.", ['abuali', 'driver', 'crowd'], ch("abuali", "Say it proud and defiant")),
(5, "ولأول مرة... محد اشترى من أبو سجاد.", "The tanker driver driving away alone down the empty alley, neighbors watching.", ['driver'], {}),
# day 22 fire
(6, "اليوم الثاني والعشرين... بنص الليل، صياح.", "A dark Baghdad alley at night, orange glow rising behind a house.", [], {**day("٢٢"), "sfx": "heart"}),
(6, "حريگ! حريگ! الجهال جوّه!", "Abu Ali in front of his burning house at night screaming for help with his arms up.", ['abuali'], {**ch("abuali", "Scream it in total panic"), "bg": FIRE}),
(6, "سلك كهرباء ولّع ببيت أبو علي... والإطفائية؟ ما عدها ماي.", "A fire truck parked in a smoky alley at night, a firefighter holding an empty dry hose.", [], {"bg": FIRE, "snd": [["crowd", 0, -22]]}),
(6, "كل واحد يجيب جليكانه! بسرعة!", "Hamoudi running in the smoky alley at night shouting at neighbors, holding a yellow jerrycan.", ['hamoudi'], {**ch("hamoudi", "Shout it urgently"), "bg": FIRE}),
(6, "حمودي! هذا ماي شربنا!", "The mother at the door at night holding the last water jerrycan tightly, scared.", ['umm'], {**ch("umm", "Shout it scared"), "bg": FIRE}),
(6, "يمّه... الماي يرجع، بس الجهال ما يرجعون.", "Hamoudi gently taking the jerrycan from his mother's hands at night, fire glow on their faces.", ['hamoudi', 'umm'], {**ch("hamoudi", "Say it quickly but softly and firmly"), "bg": FIRE}),
(6, "وسوّوا سلسلة... من بيت لبيت، والسطول تمشي من إيد لإيد.", "A human chain of neighbors passing buckets of water hand to hand toward a burning house at night.", ['crowd', 'hamoudi', 'abuhassan'], {"bg": FIRE}),
(6, "حتى ماي المقطّرات... وماي الحِب... كله راح للنار.", "Zainab and the grandfather carrying the old clay water jar together toward the fire at night.", ['zainab', 'grandpa'], {"bg": FIRE}),
(6, "وطلع آخر طفل... بإيد علي.", "Ali running out of thick smoke at night carrying a small boy in his arms.", ['ali'], {"bg": FIRE, "sfx": "boom"}),
(6, "يا ناس... يا أهلي... ما أنسالكم هالجميلة طول عمري.", "Abu Ali on his knees in the alley hugging his children, crying, neighbors around, smoke fading at dawn.", ['abuali', 'crowd'], {**ch("abuali", "Say it crying with gratitude"), "bg": FIRE}),
(6, "بالهور تعلّمنا... الماي ينشف، بس الناس اللي تشيل بعض ما تنشف.", "Abu Hassan with soot on his face sitting on the doorstep at dawn, speaking wisely to Hamoudi.", ['abuhassan', 'hamoudi'], {**ch("abuhassan", "Say it slowly and wisely, like a tired southern farmer")}),
(6, "النار انطفت... بس الصبح، ولا بيت بالمحلة بقت بيه قطرة ماي.", "Empty yellow jerrycans and buckets scattered in the alley at dawn, a burnt house wall behind.", [], {}),
# day 24 news
(7, "اليوم الرابع والعشرين... والأخبار جابت شي محد توقّعه.", "The family gathered around a small battery TV in the dim living room.", ['hamoudi', 'umm', 'grandpa', 'zainab'], {**day("٢٤"), "bg": HOME}),
(7, "عاجل... اتفاق على إطلاقات مائية إضافية بنهر دجلة، والماي يوصل بغداد خلال أيام.", "The TV news anchor at his desk reading urgent news, a blue river graphic behind him.", ['news'], {**ch("news", "Read it like a formal Arabic TV news anchor with urgent breaking news"), "bg": " Background: TV news studio with blue screens. Cinematic lighting. 16:9, no readable text, no logos. One single scene, not a collage."}),
(7, "لأن أكثر من سبعين بالمية من ماي العراق... يجي من برّا حدوده.", "", [], {"map": "iraq", "fx": [{"t": "arrow", "x1": 0.43, "y1": 0.02, "x2": F(44.36, 33.31)[0], "y2": F(44.36, 33.31)[1] - 0.03, "label": "الماي يجي من برّا", "at": 0.5, "dur": 1.4}, cnt(0, 70, "٪ من برّا", 1.4, 1.6)]}),
(7, "يعني حنفية العراق... مو بس بإيده.", {}, [], {**R}),
(7, "سمعتوا؟ ... گتلكم، الصبر مفتاح الفرج.", "The grandfather smiling with tears in his eyes in front of the TV, raising his hands to the sky.", ['grandpa'], {**ch("grandpa", "Say it emotional and relieved, smiling"), "bg": HOME}),
# day 27 river
(8, "اليوم السابع والعشرين... حمودي وزينب ركضوا لدجلة.", "Hamoudi and Zainab running toward the low Tigris river with exposed muddy banks at sunrise.", ['hamoudi', 'zainab'], {**day("٢٧"), "bg": RIVER}),
(8, "وشافوا الماي... ديرتفع، شبر بشبر.", "Close-up of river water slowly rising over dry cracked mud on the Tigris bank.", [], {}),
(8, "حمودي! النهر ديكبر! النهر رجع!", "Zainab jumping with joy at the river bank pointing at the water, Hamoudi laughing behind her.", ['zainab', 'hamoudi'], {**ch("zainab", "Shout it overjoyed"), "bg": RIVER}),
(8, "والناس نزلت للشاطئ... تصفّگ، وتبچي.", "Crowds of people on the Tigris river bank cheering and clapping, some crying with joy.", ['crowd'], {"bg": RIVER, "snd": [["crowd", 0, -20]]}),
# day 30
(9, "اليوم الثلاثين... الساعة سبعة الصبح.", "The family kitchen in the early morning light, everyone gathered around the sink.", ['hamoudi', 'umm', 'zainab', 'grandpa'], {**day("٣٠"), "bg": HOME}),
(9, "الحنفية كحّت... مرة... مرتين...", "Extreme close-up of a kitchen tap sputtering air and a few drops, morning light.", [], {"sfx": "hit"}),
(9, "ونزل الماي... صافي.", "Clear clean water flowing strongly from the kitchen tap, sparkling in the morning sunlight.", [], {"sfx": "whoosh"}),
(9, "الحمد لله... الحمد لله يا رب!", "The mother crying with joy, hands raised, in front of the running kitchen tap.", ['umm'], {**ch("umm", "Say it crying with joy and gratitude"), "bg": HOME}),
(9, "وبكل البيت... ضحك، وزغاريد، وماي يرشّونه على بعض.", "The whole family laughing and splashing water on each other in the courtyard, Abu Hassan's family joining.", ['hamoudi', 'zainab', 'umm', 'abuhassan'], {}),
(9, "بس حمودي... سدّ الحنفية بسرعة.", "Hamoudi closing the courtyard tap with a serious face while others are still laughing.", ['hamoudi'], {}),
(9, "ليش سدّيتها؟ خلّيها تنزل!", "Zainab looking up at Hamoudi confused, wet hair.", ['zainab', 'hamoudi'], ch("zainab", "Ask it confused, like a little girl")),
(9, "لأن هسه عرفنا... شگد كل قطرة غالية.", "Hamoudi kneeling to Zainab's height, holding a single drop of water on his finger, smiling wisely.", ['hamoudi', 'zainab'], ch("hamoudi", "Say it softly and wisely")),
# reality
(10, "وهاي القصة خيال... بس الخطر حقيقي.", "The dried, cracked riverbed of a shrinking river in Iraq with a stranded old wooden boat.", [], {"snd": HEAT}),
(10, "دجلة والفرات منسوبهم ديقل سنة بعد سنة... والأمم المتحدة تعدّ العراق من أكثر خمس دول بالعالم تأثّراً بتغيّر المناخ.", "Aerial view of the Euphrates river very narrow and low between wide dry banks and farmland turned to desert.", [], {"fx": [kw("من أكثر ٥ دول مهددة")]}),
(10, "وكل واحد بينا يگدر يساعد... حنفية مسدودة، ودوش أقصر، وماي ما ينذب.", "Zainab brushing her teeth at the bathroom sink and turning off the running tap, smiling.", ['zainab'], {"bg": HOME}),
(10, "ثلاثين يوم بدون ماي خلصت... بس شنو لو الإنترنت انگطع بنص امتحانات الوزاري؟ اشتركوا حتى تشوفون ورطة حمودي الجاية.", "", [], {"hud": "black", "end": ["ورطة حمودي الجاية...", "الإنترنت ينگطع بالوزاري!"], "sfx": "boom"}),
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
os.makedirs('../../sfx/mayy3', exist_ok=True)
json.dump(snd, open('../../sfx/mayy3/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
