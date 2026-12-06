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
P['teacher'] = "Ustadh Jabbar, a retired math teacher: old man with thick grey hair combed back, thick black-framed glasses, grey mustache, brown cardigan over a white shirt"
P['students'] = "Other students are cartoon Iraqi teenagers, boys with visible black hair and girls in white headscarves, school uniforms"
CAFE = " Background: photorealistic old traditional Baghdad coffee house with wooden benches and hanging lamps. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
HALL = " Background: photorealistic Iraqi school exam hall with rows of wooden desks, ceiling fans. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
TV = " Background: TV news studio with blue screens. Cinematic lighting. 16:9, no readable text, no logos. One single scene, not a collage."
S = [
(1, "قررت الحكومة قطع الإنترنت بشكل كامل... لمدة ثلاثين يوم، طول فترة الامتحانات الوزارية.", "The TV news anchor at his desk reading an official announcement, a crossed-out wifi symbol on the screen behind him.", ['news'], {**ch("news", "Read it like a formal Arabic TV news anchor"), "bg": TV}),
(1, "ثلاثين يوم؟! لا لا لا... هاي نهاية العالم!", "Hamoudi in the living room holding his phone, staring at the TV in horror, hands on his head.", ['hamoudi'], {**ch("hamoudi", "Shout it in comic horror"), "bg": HOME, "sfx": "boom"}),
(1, "بالعراق، الإنترنت ينگطع كل سنة ساعات الصبح، بأيام الامتحانات الوزارية... حتى محد يغش.", "A home wifi router on a shelf with all its lights turned off, a phone beside it showing no signal.", [], {"fx": [kw("قطع الإنترنت = امتحانات")]}),
(1, "بس شنو لو انگطع... شهر كامل؟", "", [], {"hud": "title", "title": ["الإنترنت انگطع", "٣٠ يوم", "بنص الوزاري"], "sfx": "boom"}),
# setup
(2, "حمودي... راسب بالسادس الإعدادي مرتين.", "Hamoudi sitting at a messy desk piled with school books, chin on his hand, bored and sad.", ['hamoudi'], {"bg": HOME}),
(2, "وهالسنة آخر فرصة إله... والامتحان الأول بعد سبع أيام.", "A wall calendar with one date circled in red, Hamoudi looking at it nervously.", ['hamoudi'], {"bg": HOME, "sfx": "heart"}),
(2, "بس حمودي ما جان يدرس من الكتب... جان يدرس من فيديوهات يوتيوب، وملازم التلغرام.", "Hamoudi lying on his bed watching a math lesson video on his phone, books closed on the floor.", ['hamoudi'], {"bg": HOME}),
(2, "گتلك اشتري الملازم ورق! هسه شراح تسوّي؟", "The mother standing at Hamoudi's bedroom door with her hands on her hips, scolding him.", ['umm', 'hamoudi'], {**ch("umm", "Say it scolding, like an angry mother"), "bg": HOME}),
(2, "يمّه منو بعد يدرس من الورق بهالزمن؟!", {}, ['hamoudi'], {"img2": "حمودي... راسب", **ch("hamoudi", "Say it defensive and funny")}),
# day 1
(3, "اليوم الأول بلا إنترنت... الشارع صار غريب.", "A Baghdad street with many people holding their phones up to the sky looking for signal, confused faces.", ['crowd'], {**day("١"), "snd": [["city", 0, -26]]}),
(3, "حمودي! محلّي مات! كل طلباتي جانت أونلاين!", "Ali in his small watch shop holding his dead phone in despair, empty shop.", ['ali'], {**ch("ali", "Say it in panic and despair"), "bg": " Background: photorealistic small Baghdad shop selling wristwatches. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."}),
(3, "علي جان يبيع ساعات أونلاين... وبيوم واحد، صفّر.", {}, ['ali'], {**R}),
(3, "والراتب؟ بطاقة الراتب ما تشتغل، والصرّاف عاطل!", "The mother standing in front of a dark out-of-service ATM machine holding her card, frustrated.", ['umm'], {**ch("umm", "Say it frustrated and worried")}),
(3, "لأن الصرافات، ومكاتب الدفع، وحتى بعض الدوائر... كلها تحتاج إنترنت.", "A long queue of frustrated people in front of a closed payment office in the heat.", ['crowd'], {"snd": [["crowd", 0, -26]]}),
(3, "هه! أيام زمان ما جان عدنا هالخرابيط... وعايشين أحسن منكم!", "The grandfather sitting on a mattress in the courtyard drinking tea, laughing at everyone.", ['grandpa'], ch("grandpa", "Say it laughing and teasing, like a happy old man")),
# day 2
(4, "اليوم الثاني... حمودي فتح كتاب الرياضيات، لأول مرة بحياته.", "Hamoudi blowing dust off a thick math textbook, a cloud of dust in the air.", ['hamoudi'], {**day("٢"), "bg": HOME}),
(4, "هاي شنو؟ اللوغاريتمات؟ منو اخترع هالشي؟!", "Hamoudi staring at an open math book with a totally confused face, question marks of steam above his head.", ['hamoudi'], {**ch("hamoudi", "Say it totally confused and funny"), "bg": HOME}),
(4, "حمودي... هذا كتاب الفيزياء، مو الرياضيات.", "Zainab peeking over Hamoudi's shoulder, pointing at the book cover, smirking.", ['zainab', 'hamoudi'], {**ch("zainab", "Say it teasing, like a smart little girl"), "bg": HOME}),
(4, "وحمودي اكتشف... إنه ما يعرف أي شي.", "Hamoudi with his face flat down on the open book in despair.", ['hamoudi'], {"bg": HOME}),
(4, "روح للأستاذ جبار... صارله أربعين سنة يدرّس رياضيات بالمحلة، وما يعرف شنو يعني إنترنت.", "The grandfather pointing his cane toward the street, advising Hamoudi.", ['grandpa', 'hamoudi'], {**ch("grandpa", "Say it wisely with a smile"), "bg": HOME}),
(4, "الأستاذ جبار... متقاعد، يگعد كل يوم بالگهوة، ويّاه دفتره العتيگ.", "Ustadh Jabbar sitting alone at a wooden bench in an old coffee house with a small tea glass and an old notebook.", ['teacher'], {"bg": CAFE}),
(4, "تريد تنجح؟ أربعة الصبح تجيني... وبلا موبايل.", "Ustadh Jabbar looking at Hamoudi over his glasses, serious, Hamoudi standing in front of him.", ['teacher', 'hamoudi'], {**ch("teacher", "Say it strict and calm, like an old strict teacher"), "bg": CAFE}),
(4, "أربعة الصبح؟! أستاذ، آني أربعة الصبح نايم من ساعتين!", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it shocked and funny")}),
# day 3 study
(5, "اليوم الثالث... أربعة الصبح، وحمودي واگف بباب الأستاذ.", "Hamoudi yawning in front of an old wooden door in a dark Baghdad alley before dawn, holding a notebook.", ['hamoudi'], {**day("٣"), "bg": NIGHT}),
(5, "وما جان بروحه... عشرين طالب، كلهم ضاعوا بلا يوتيوب.", "A group of sleepy teenage students arriving at an old coffee house before dawn with notebooks.", ['hamoudi', 'students'], {"bg": CAFE}),
(5, "والأستاذ حوّل الگهوة... لصف دراسي، على سبورة خشب.", "Ustadh Jabbar teaching in front of an old wooden blackboard in the coffee house, students sitting on wooden benches taking notes.", ['teacher', 'students'], {"bg": CAFE}),
(5, "الرياضيات مو حفظ يا ولدي... الرياضيات فهم. ارفع راسك، وشوف السبورة.", "Ustadh Jabbar tapping the blackboard with chalk, looking at the students.", ['teacher'], {**ch("teacher", "Say it warmly but firmly, like a wise teacher"), "bg": CAFE}),
(5, "ولأول مرة... حمودي فهم معادلة بلا فيديو.", "Hamoudi writing in his notebook with a lit-up face of understanding, sunrise light through the coffee house window.", ['hamoudi'], {"bg": CAFE}),
(5, "أستاذ! طلع الجواب ستة! صح؟!", "Hamoudi standing up excitedly holding his notebook up toward the teacher.", ['hamoudi', 'teacher'], {**ch("hamoudi", "Shout it excited and proud"), "bg": CAFE}),
(5, "صح... شفت؟ مخّك يشتغل بلا شحن.", {}, ['teacher'], {"img2": "الرياضيات مو حفظ", **ch("teacher", "Say it smiling and proud")}),
# day 7 leak
(6, "اليوم السابع... ليلة امتحان الرياضيات.", "Hamoudi studying at night by a small lamp, tired eyes.", ['hamoudi'], {**day("٧"), "bg": HOME}),
(6, "ودار خبر بالمحلة: الأسئلة متسرّبة، ورقة مصوّرة تنباع بخمسين ألف.", "A shady young man in a dark alley at night secretly selling photocopied papers to students.", ['crowd'], {"bg": NIGHT}),
(6, "حمودي، الكل اشترى! خذ وحدة... ضمان نجاح!", "Ali at night handing Hamoudi a folded photocopied paper, whispering.", ['ali', 'hamoudi'], {**ch("ali", "Whisper it excitedly, like sharing a secret"), "bg": NIGHT}),
(6, "خمسين ألف... وأنجح بلا تعب؟", "Hamoudi in his room at night holding the folded paper in one hand and his math book in the other, torn.", ['hamoudi'], {**ch("hamoudi", "Say it slowly, tempted and unsure"), "bg": HOME}),
(6, "لا... الأستاذ ما گعد أربعة الصبح ويّاي، حتى آني أغش.", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it firm and decided")}),
(6, "ومزّگ الورقة... ورجع للكتاب.", "Hamoudi tearing the photocopied paper in half and throwing it in the trash, then opening his book.", ['hamoudi'], {"bg": HOME}),
# day 8 exam
(7, "اليوم الثامن... قاعة الامتحان.", "Students sitting at rows of desks in an exam hall, a strict monitor walking between them.", ['hamoudi', 'students'], {**day("٨"), "bg": HALL}),
(7, "وفتحوا الأسئلة...", "Close-up of Hamoudi's hands turning over an exam paper on a wooden desk.", ['hamoudi'], {"bg": HALL, "sfx": "heart"}),
(7, "والأسئلة... ولا وحدة تشبه الورقة المتسرّبة! جانت كذبة.", "Students in the exam hall looking shocked and pale at their exam papers.", ['students'], {"bg": HALL, "sfx": "hit"}),
(7, "حمودي... الورقة طلعت مزوّرة! راحت الخمسين ألف، وما أعرف أحل شي!", "Ali outside the school gate holding his head in despair, talking to Hamoudi.", ['ali', 'hamoudi'], {**ch("ali", "Say it desperate and crying")}),
(7, "وآني... حلّيت كلشي!", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it happy and surprised at himself")}),
(7, "لأن أغلب اللي يبيعون أسئلة متسرّبة... يبيعون وهم.", "A pile of torn fake photocopied exam papers blowing in the wind in an empty street.", [], {}),
# montage
(8, "وبالأيام اللي بعدها... المحلة تغيّرت.", "A Baghdad alley in the late afternoon, neighbors sitting outside their doors chatting.", ['crowd'], {}),
(8, "الشباب رجعوا يلعبون طوبة بالشارع... بدل الببجي.", "Teenagers playing street football in a dusty alley, laughing.", ['crowd'], {"snd": [["kids", 0, -24]]}),
(8, "جدو! علّمني لعبة الدعبل!", "Zainab tugging the grandfather's sleeve, holding colorful glass marbles.", ['zainab', 'grandpa'], ch("zainab", "Say it excited, like a little girl")),
(8, "والجد صار نجم المحلة... يعلّم الجهال ألعاب زمان.", "The grandfather kneeling in the alley teaching a circle of kids to play marbles, everyone laughing.", ['grandpa', 'zainab', 'crowd'], {"snd": [["kids", 0, -26]]}),
(8, "والعيلة رجعت تتعشّى سوا... وتسولف، بلا ولا شاشة.", "The family sitting together on the floor around a dinner spread, laughing and talking, no phones.", ['hamoudi', 'umm', 'zainab', 'grandpa'], {"bg": HOME}),
(8, "والله صار البيت أحلى... بس اشتاقيت لأختي، ما أگدر أحاچيها فيديو.", "The mother smiling but a little sad, holding an old printed family photo.", ['umm'], {**ch("umm", "Say it warm then a little sad"), "bg": HOME}),
(8, "بس مو كلشي حلو... ناس خسرت شغلها، ومستشفيات ودوائر رجعت للورق والطوابير.", "A crowded government office with piles of paper files and a long tired queue.", ['crowd'], {}),
# day 30
(9, "اليوم الثلاثين... آخر امتحان خلص، والإنترنت رجع.", "Hamoudi walking out of the school gate with his arms raised in relief, sunset.", ['hamoudi'], {**day("٣٠")}),
(9, "وموبايلات بغداد كلها... صاحت بنفس اللحظة.", "A whole Baghdad street of people whose phones light up at once, everyone looking down at their screens.", ['crowd'], {"sfx": "sms"}),
(9, "وبعد أسابيع... طلعت النتائج.", "Hamoudi at home nervously looking at a results page on a phone, the family gathered behind him.", ['hamoudi', 'umm', 'zainab', 'grandpa'], {"bg": HOME, "sfx": "heart"}),
(9, "يمّه! نجحت! نجحت بالرياضيات بتسعين!", "Hamoudi jumping with joy in the living room holding his phone up.", ['hamoudi'], {**ch("hamoudi", "Shout it with pure joy"), "bg": HOME}),
(9, "يا ميت هلا! ألف مبروك يمّه!", "The mother hugging Hamoudi tightly, crying with joy.", ['umm', 'hamoudi'], {**ch("umm", "Say it crying with joy"), "bg": HOME}),
(9, "أستاذ... هاي النتيجة إلك، مو إلي.", "Hamoudi at the coffee house shaking hands with Ustadh Jabbar and giving him a box of sweets.", ['hamoudi', 'teacher'], {**ch("hamoudi", "Say it grateful and emotional"), "bg": CAFE}),
(9, "لا يا ولدي... هاي إلك. آني بس طفّيت موبايلك.", {}, ['teacher'], {**R, **ch("teacher", "Say it warmly with a little laugh")}),
# reality
(10, "بالحقيقة... العراق يقطع الإنترنت ساعات بكل امتحان وزاري من سنين، ومنظمات دولية تنتقد هالشي لأنه يضر الشغل والاقتصاد.", "Rows of Iraqi students walking into a school for exams in the early morning, photoreal.", ['students'], {}),
(10, "والسؤال: قطع الإنترنت فعلاً يمنع الغش؟ لو اكو حلول أذكى؟ اكتبولي رأيكم بالتعليقات.", "Hamoudi facing the camera with a thinking pose, hand on chin, coffee house behind.", ['hamoudi'], {"bg": CAFE}),
(10, "وبالحلقة الجاية... حمودي يصير نائب بالبرلمان، ثلاثين يوم!", "", [], {"hud": "black", "end": ["الحلقة الجاية...", "حمودي صار نائب!"], "sfx": "boom"}),
]
out = []; snd = {}
for i, (p, vo, img, ppl, ex) in enumerate(S):
    if isinstance(img, dict): img = ""
    bg = ex.pop("bg", BG)
    if img.startswith("@"): ex["src1"] = int(img[1:]); img = ""
    d = {"vo": vo, "img": img, "part": p}
    if img and not ex.get("map"):
        if ppl:
            who = [P[k] for k in ppl if k in P and k != 'students']
            crowd = ("Other people around are cartoon Iraqi men and women, each with visible hair, headscarves or keffiyehs. " if 'crowd' in ppl else "") + (P['students'] + ". " if 'students' in ppl else "")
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
os.makedirs('../../sfx/net', exist_ok=True)
json.dump(snd, open('../../sfx/net/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
