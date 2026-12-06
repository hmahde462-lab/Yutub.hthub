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
P['guard'] = "the bodyguard: huge muscular man with a shaved head, short black beard, black sunglasses, black suit, earpiece"
P['contractor'] = "a slick businessman: man with slicked-back shiny black hair, thin trimmed beard, shiny grey suit, gold watch and gold rings"
P['clerk'] = "a tired government clerk: bald man with a thick black mustache, round glasses, beige short-sleeved shirt"
P['mphamoudi'] = "Hamoudi: young man with thick messy curly dark-brown hair on top of his head, thin mustache, small chin beard, now wearing a navy blue suit with a loose tie and brown boots"
PARL = " Background: photorealistic large modern parliament assembly hall with rows of curved desks and microphones. Cinematic lighting. Wide shot, 16:9, no readable text, no logos, no flags with text. One single scene, not a collage."
OFFICE = " Background: photorealistic fancy government office with a big wooden desk, leather chair, heavy curtains. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
DEPT = " Background: photorealistic crowded old Iraqi government office with piles of paper files and a ceiling fan. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
TV = " Background: TV news studio with blue screens. Cinematic lighting. 16:9, no readable text, no logos. One single scene, not a collage."
S = [
(1, "وفي مفاجأة انتخابية... الشاب حمودي، صاحب الفيديوهات الساخرة، يفوز بمقعد بالبرلمان!", "The TV news anchor at his desk announcing breaking election news, a photo frame of a curly-haired cartoon young man on the screen behind him.", ['news'], {**ch("news", "Read it like an excited formal Arabic TV news anchor"), "bg": TV}),
(1, "آني؟! نائب؟! والله بس نزّلت فيديو أتشاقة!", "Hamoudi in the living room in pajamas, dropping his tea glass in shock, staring at the TV.", ['hamoudi'], {**ch("hamoudi", "Shout it in total shock"), "bg": HOME, "sfx": "boom"}),
(1, "حمودي نزّل فيديو يتشاقة بيه: لو صرت نائب، أول شي أصلّح الكهرباء والماي... والفيديو ضرب ملايين المشاهدات.", "Hamoudi recording a funny selfie video on his phone on the rooftop, making a big speech gesture.", ['hamoudi'], {"bg": " Background: photorealistic flat rooftop in Baghdad at sunset. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage.", "fx": [cnt(0, 5, " مليون مشاهدة", 1.0, 1.6)]}),
(1, "والناس صوّتتله... حمودي صار نائب. ثلاثين يوم، خل نشوف شنو يصير.", "", [], {"hud": "title", "title": ["حمودي صار نائب", "٣٠ يوم", "شنو راح يصير؟"], "sfx": "boom"}),
# day 1
(2, "اليوم الأول... وگفت بباب البيت سيارة مصفّحة سودة، ووياها أربع حمايات.", "A big black armored SUV parked in a narrow poor Baghdad alley, four bodyguards in black suits standing beside it, neighbors staring from doorways.", ['guard', 'crowd'], {**day("١")}),
(2, "تفضّل أستاذ... هاي سيارتك، واحنا حمايتك.", "The bodyguard opening the SUV door respectfully for Hamoudi at the house door.", ['guard', 'mphamoudi'], {**ch("guard", "Say it in a deep serious respectful voice")}),
(2, "أستاذ؟! البارحة أبو علي جان يصيحني: حمودي، جيب الصمّون!", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Say it laughing in disbelief")}),
(2, "يمّه... هذوله الرجال المسلّحين شيسوّون بباب بيتنا؟!", "The mother peeking out of the front door, scared, at the bodyguards.", ['umm', 'guard'], {**ch("umm", "Say it scared and confused")}),
(2, "ابني... الكرسي يغيّر الناس. لا تخلّيه يغيّرك.", "The grandfather holding Hamoudi's hands seriously at the door, looking into his eyes.", ['grandpa', 'mphamoudi'], {**ch("grandpa", "Say it slowly and seriously, like important advice")}),
# day 2 parliament
(3, "اليوم الثاني... أول جلسة بالبرلمان.", "Hamoudi in a navy suit walking into a huge parliament hall, looking around amazed.", ['mphamoudi'], {**day("٢"), "bg": PARL}),
(3, "مجلس النواب العراقي بيه ثلاثمية وتسعة وعشرين مقعد... وحمودي لگه نفسه گاعد بواحد منهم.", "Hamoudi sitting at one desk among many in the parliament hall, adjusting his microphone nervously.", ['mphamoudi', 'crowd'], {"bg": PARL, "fx": [cnt(0, 329, " مقعد", 1.2, 1.6)]}),
(3, "وأول ما گعد... انرفعت الجلسة، لعدم اكتمال النصاب.", "A nearly empty parliament hall, only a few members sitting, the speaker banging a gavel.", ['crowd'], {"bg": PARL, "sfx": "hit"}),
(3, "شنو؟! بس هيچ؟ جيت من الفجر حتى أگعد خمس دقايق؟!", "Hamoudi alone standing in the empty parliament hall with his arms open, confused.", ['mphamoudi'], {**ch("hamoudi", "Say it confused and frustrated, funny"), "bg": PARL}),
# day 3 salary
(4, "اليوم الثالث... وصله أول راتب.", "Hamoudi in a fancy office opening an envelope stuffed with banknotes, eyes wide.", ['mphamoudi'], {**day("٣"), "bg": OFFICE}),
(4, "هذا راتب شهر؟! هذا يكفي أهل المحلة كلهم!", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Say it shocked")}),
(4, "وفوگه مخصّصات، وسكن، وحمايات... وحمودي بدا يحس بشي غريب.", "Hamoudi sitting in a huge leather chair behind a big desk, looking small and uncomfortable.", ['mphamoudi'], {"bg": OFFICE}),
(4, "حمودي! صرت كبير ها! بس لا تنسانا!", "Ali visiting Hamoudi's fancy office, laughing and pointing at the big leather chair.", ['ali', 'mphamoudi'], {**ch("ali", "Say it teasing and happy"), "bg": OFFICE}),
# day 5 bribe
(5, "اليوم الخامس... دخل عليه رجل أعمال، لابس بدلة تلمع.", "The slick businessman entering Hamoudi's office with a big fake smile and open arms.", ['contractor', 'mphamoudi'], {**day("٥"), "bg": OFFICE}),
(5, "أستاذ حمودي... عندي مشروع مدرسة بمنطقتك. بس توقّع هنا... وإلك نسبة حلوة.", "The slick businessman sliding a contract paper and a gold pen across the desk toward Hamoudi.", ['contractor', 'mphamoudi'], {**ch("contractor", "Say it smooth and sly, like a corrupt businessman"), "bg": OFFICE}),
(5, "والمدرسة؟ موجودة بس على الورق... بالواقع، ولا طابوگة.", "An empty dusty plot of land with only a rusty project sign with no text, no building at all.", [], {"snd": HEAT}),
(5, "يعني الفلوس تنصرف... والمدرسة ما تنبني؟", "Hamoudi frowning at the contract paper, the businessman smiling across the desk.", ['mphamoudi', 'contractor'], {**ch("hamoudi", "Ask it slowly and suspicious"), "bg": OFFICE}),
(5, "هيچ الشغل يمشي أستاذ... الكل ياخذ حصته.", {}, ['contractor'], {**R, **ch("contractor", "Say it calm and sly, with a smile")}),
(5, "وحط حقيبة فلوس على الميز... وطلع.", "An open briefcase full of stacks of money on a big wooden desk, Hamoudi staring at it.", ['mphamoudi'], {"bg": OFFICE, "sfx": "hit"}),
(5, "وحمودي بقى الليل كله... يباوع على الحقيبة.", "Hamoudi sitting alone at night in a dark office lit only by a desk lamp, staring at the briefcase.", ['mphamoudi'], {"bg": OFFICE}),
(5, "بهالفلوس... أشتري لأمي بيت، وأعالج جدو...", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Whisper it, tempted and conflicted")}),
# day 6 grandpa
(6, "اليوم السادس... رجع للبيت، والحقيبة ويّاه.", "Hamoudi walking into the family courtyard carrying the briefcase, looking guilty.", ['mphamoudi'], {**day("٦")}),
(6, "منين هالفلوس يا حمودي؟", "The grandfather sitting in the courtyard looking at the open briefcase, then up at Hamoudi, serious.", ['grandpa', 'mphamoudi'], {**ch("grandpa", "Ask it calmly but suspicious")}),
(6, "جدو... هاي... هدية.", {}, ['mphamoudi'], {"img2": "منين هالفلوس", **ch("hamoudi", "Say it nervously, lying")}),
(6, "الهدية اللي تجي بحقيبة... مو هدية. هاي حق جهال ما راح يگرون.", "The grandfather pointing his cane at the briefcase, stern and disappointed.", ['grandpa'], {**ch("grandpa", "Say it stern and disappointed, slowly")}),
(6, "وحمودي... نزّل راسه.", "Hamoudi with his head down in shame in the courtyard.", ['mphamoudi'], {}),
(6, "وباچر... رجّع الحقيبة، وصوّر كلشي بموبايله، ونشره.", "Hamoudi in his office holding his phone up, recording a video with the closed briefcase on the desk.", ['mphamoudi'], {"bg": OFFICE}),
(6, "هاي الحقيبة إجتني رشوة... والمدرسة لازم تنبني صدگ، مو على الورق!", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Say it brave and firm, like a public statement")}),
(6, "والفيديو... ضرب عشرة ملايين مشاهدة.", "Many people in a Baghdad cafe and street watching the same video on their phones, surprised.", ['crowd'], {"fx": [cnt(0, 10, " مليون", 0.8, 1.6)]}),
# day 10 threats
(7, "اليوم العاشر... وبدت المشاكل.", "A dark bedroom at night, a phone ringing on the bedside table with an unknown number glow.", [], {**day("١٠"), "sfx": "heart"}),
(7, "تلفونات بنص الليل... وناس تهدد.", "Hamoudi sitting up in bed at night holding the phone to his ear, scared face.", ['hamoudi'], {"bg": HOME}),
(7, "حمودي يمّه... والله خايفة عليك. اترك هالشغلة!", "The mother sitting beside Hamoudi on the bed at night, holding his arm, crying.", ['umm', 'hamoudi'], {**ch("umm", "Say it crying and scared"), "bg": HOME}),
(7, "يمّه... إذا آني تركت، منو يبقى؟", {}, ['hamoudi'], {"img2": "تلفونات بنص", **ch("hamoudi", "Say it softly but firm")}),
# day 15 transformer
(8, "اليوم الخامس عشر... حمودي قرر يصلّح محوّلة الكهرباء مال المحلة، اللي صارلها سنة عاطلة.", "A burnt-out electrical transformer on a pole in a Baghdad alley with tangled wires.", [], {**day("١٥")}),
(8, "وراح لدائرة الكهرباء...", "Hamoudi in a navy suit standing in front of a tired government clerk's desk piled with files.", ['mphamoudi', 'clerk'], {"bg": DEPT}),
(8, "أستاذ، هذا يحتاج موافقة المدير، والمدير يحتاج موافقة الوزارة، والوزارة تحتاج لجنة...", "The tired government clerk counting on his fingers, bored, files piled around him.", ['clerk'], {**ch("clerk", "Say it bored and slow, like a tired bureaucrat"), "bg": DEPT}),
(8, "يعني شگد ياخذ وقت؟", {}, ['mphamoudi'], {"img2": "وراح لدائرة", **ch("hamoudi", "Ask it impatient")}),
(8, "إن شاء الله... السنة الجاية.", {}, ['clerk'], {"img2": "أستاذ، هذا يحتاج", **ch("clerk", "Say it bored and indifferent")}),
(8, "فحمودي سوّى شي محد توقّعه.", "Hamoudi taking off his suit jacket and rolling up his sleeves in the alley, determined.", ['mphamoudi'], {}),
(8, "جمع شباب المحلة... وراتبه كله راح للقطع، وصلّحوا المحوّلة بأيديهم.", "Young men of the neighborhood on ladders repairing the transformer with an electrician, Hamoudi passing them tools.", ['hamoudi', 'ali', 'crowd'], {}),
(8, "وبالليل... المحلة كلها ضوّت.", "A Baghdad alley at night suddenly lit up with all house lights on, people cheering in the street.", ['crowd'], {"bg": NIGHT, "snd": [["crowd", 0, -22]]}),
(8, "حمودي! الكهرباء إجت! والمبرّدة اشتغلت!", "Zainab dancing happily in front of an air cooler blowing her hair.", ['zainab'], {**ch("zainab", "Shout it with pure joy"), "bg": HOME}),
# day 25 smear
(9, "اليوم الخامس والعشرين... انتشرت إشاعات، وصور مفبركة، وحملة حتى يطلّعوه.", "A phone screen in someone's hand showing a social media feed full of blurry fake photos, angry emoji reactions, no readable text.", [], {**day("٢٥"), "sfx": "heart"}),
(9, "حمودي، شوف شنو دينشرون عنك! يگولون انت بايع ضميرك!", "Ali showing his phone to Hamoudi in the alley, angry.", ['ali', 'hamoudi'], {**ch("ali", "Say it angry and worried")}),
(9, "خلّيهم يگولون... الناس تعرف الحقيقة.", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it calm and confident")}),
# day 30
(10, "اليوم الثلاثين... حمودي وگف بالبرلمان، وطلب الكلمة.", "Hamoudi in a navy suit standing at a microphone in the parliament hall, other members watching.", ['mphamoudi', 'crowd'], {**day("٣٠"), "bg": PARL}),
(10, "آني ما جيت أصير غني... جيت أوصّل صوت المحلة. وإذا ما گدرت أوصّله من هنا... أرجع أوصّله من الشارع.", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Say it like a passionate brave speech, emotional")}),
(10, "وطلع... بدون سيارة مصفّحة، وبدون حمايات.", "Hamoudi walking alone out of a big government building gate, the black SUV and bodyguards left behind.", ['mphamoudi', 'guard'], {}),
(10, "ورجع للمحلة... ماشي.", "Hamoudi with his jacket over his shoulder walking into his alley at sunset, neighbors waving and smiling from doors.", ['mphamoudi', 'crowd'], {}),
(10, "هذا ابني... رجع مثل ما طلع.", "The grandfather hugging Hamoudi at the house door, the mother and Zainab smiling behind.", ['grandpa', 'mphamoudi', 'umm', 'zainab'], {**ch("grandpa", "Say it proud and emotional")}),
(10, "جدو... الكرسي ما غيّرني. بس عرفت شگد صعب... إنك تبقى نظيف.", {}, ['mphamoudi'], {**R, **ch("hamoudi", "Say it tired but proud, softly")}),
# reality
(11, "وهاي قصة خيال... بس منظمة الشفافية الدولية تحط العراق كل سنة بمراتب متأخرة بمؤشر مكافحة الفساد.", "Stacks of money and official papers on a dark desk under a single lamp, photoreal, moody.", [], {"fx": [kw("مؤشر الفساد")]}),
(11, "وسؤالي إلكم: لو انت صرت نائب ثلاثين يوم... شنو أول شي تسوّيه؟ اكتبولي بالتعليقات.", "Hamoudi in his grey t-shirt again facing the camera on the rooftop with a thinking pose, sunset.", ['hamoudi'], {"bg": " Background: photorealistic flat rooftop in Baghdad at sunset. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."}),
(11, "وبالحلقة الجاية... حمودي يقرر يهاجر!", "", [], {"hud": "black", "end": ["الحلقة الجاية...", "حمودي يهاجر!"], "sfx": "boom"}),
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
os.makedirs('../../sfx/naib', exist_ok=True)
json.dump(snd, open('../../sfx/naib/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
