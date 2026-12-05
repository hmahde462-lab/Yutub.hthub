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
}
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
(1, "يمّه! الحنفية... ولا قطرة!", "Hamoudi standing at a kitchen sink turning the tap, only air comes out, shocked face, sweat on his forehead.", ['hamoudi'], {**ch("hamoudi", "Shout in shock and panic"), "sfx": "hit"}),
(1, "بغداد... تموز. الحرارة خمسين درجة، واليوم الرابع... بدون ماي.", "Baghdad rooftops under a blazing sun, heat haze, empty water tanks on the roofs.", [], {**day("٤"), "fx": [cnt(30, 50, " درجة", 1.0)], "snd": HEAT}),
(1, "الحنفيات ناشفة، والتانكي اللي فوگ السطح... فارغ.", "Close view of a black plastic water tank on a Baghdad rooftop, its lid open and the inside empty and dry.", [], {"snd": HEAT}),
(1, "لا تفتح التانكي يا حمودي... ضل بيه بس شوية للشرب!", "The mother on the rooftop stopping Hamoudi from opening the tank valve, worried.", ['umm', 'hamoudi'], ch("umm", "Say it urgently and worried, like a strict loving mother")),
(1, "شلون وصلنا لهنا؟ شلون بلد بيه نهرين... يصير بدون ماي؟", "The Tigris river in Baghdad shrunk to a narrow stream, wide dry cracked banks, bridges above.", [], {"snd": HEAT}),
(1, "العراق بدون ماي... ثلاثين يوم. الجزء الأول.", "", [], {"hud": "title", "sfx": "boom"}),
# day 1
(2, "خلّي نرجع أربع أيام... اليوم الأول.", "A normal sunny morning in a Baghdad neighborhood, houses with gardens, palm trees.", [], {**day("١"), "sfx": "whoosh"}),
(2, "صبح عادي ببيت حمودي... أمه تغسل، وزينب أخته الزغيرة تلعب بالماي بالحديقة.", "The mother washing clothes in the yard while Zainab happily plays with a garden hose spraying water.", ['umm', 'zainab'], {"snd": [["kids", 0, -30]]}),
(2, "حمودي! تعال رشّني بالصوندة... والله حر!", {}, ['zainab'], {**R, **ch("zainab", "Say it playfully and excitedly, like a happy little girl")}),
(2, "زينب! سدّي الصوندة... خطية الماي، لا تضيعيه!", "The mother waving her finger at Zainab and pointing at the running garden hose, scolding her.", ['umm', 'zainab'], ch("umm", "Scold gently")),
(2, "وجدّه گاعد بالظل، يسمع الراديو.", "The grandfather sitting in the shade of a palm tree in the yard listening to an old radio.", ['grandpa'], {}),
(2, "وزارة الموارد المائية تحذّر: مناسيب دجلة والفرات وصلت لأدنى مستوى منذ عقود.", "Close-up of an old radio on a small table next to a glass of tea, morning light.", [], ch("news", "Read it like a formal radio news anchor in Modern Standard Arabic")),
(2, "الله يستر... آني عمري ثمانين سنة، وهيچ دجلة ما شفته.", {}, ['grandpa'], {"img2": "وجدّه گاعد", **ch("grandpa", "Say it slowly and worried, like a wise old man")}),
(2, "جدو، كل صيف نفس الكلام... وبالأخير الماي يرجع!", "Hamoudi laughing and waving his hand carelessly next to his grandfather in the yard.", ['hamoudi', 'grandpa'], ch("hamoudi", "Say it casually and laughing, not worried at all")),
(2, "بس هالمرة... جانت غير.", "Storm-like heat haze over Baghdad with a blood-red sun, ominous.", [], {"sfx": "boom"}),
(2, "لأن أغلب ماي دجلة والفرات... يجي من برّا العراق، من تركيا وإيران.", "", [], {"map": "iraq", "fx": [{"t": "arrow", "x1": F(41.6, 38.3)[0], "y1": 0.0, "x2": F(42.8, 36.8)[0], "y2": F(42.8, 36.8)[1], "label": "تركيا", "at": 0.4, "dur": 1.0}, {"t": "arrow", "x1": F(39.4, 35.6)[0], "y1": F(39.4, 35.6)[1], "x2": F(41.4, 34.4)[0], "y2": F(41.4, 34.4)[1], "label": "سوريا", "at": 1.3, "dur": 1.0}, {"t": "arrow", "x1": F(48.0, 35.0)[0], "y1": F(48.0, 35.0)[1], "x2": F(46.0, 34.2)[0], "y2": F(46.0, 34.2)[1], "label": "إيران", "at": 2.2, "dur": 1.0}]}),
(2, "والسدود، والجفاف، وقلة المطر... خلّت الماي اللي يوصل يقل سنة ورا سنة.", "A huge concrete dam holding back a reservoir in the mountains, with a thin trickle of water flowing out below.", [], {"fx": [kw("سدود... جفاف... قلة مطر")]}),
(2, "والأمم المتحدة تعتبر العراق... من أكثر خمس دول بالعالم تتأثر بالتغير المناخي.", "A dry cracked riverbed in southern Iraq with a stranded old wooden boat, scorching sun.", [], {"fx": [kw("من أكثر ٥ دول تأثراً")], "snd": HEAT}),
(2, "وبالليل... صار الشي اللي محد توقّعه.", "A water treatment plant by the river at night with its lights going off one by one, eerie.", [], {"sfx": "heart"}),
# day 2
(3, "اليوم الثاني... الصبح.", "A Baghdad bathroom in the morning light with a dripping tap.", [], day("٢")),
(3, "يمّه! ليش الماي ضعيف هيچ؟ ديگطّر تگطير!", "Hamoudi with a toothbrush in his mouth looking angrily at a tap that only drips, in the bathroom.", ['hamoudi'], ch("hamoudi", "Say it annoyed and confused, mouth half full")),
(3, "محطات تصفية الماي ما گدرت تسحب... لأن مستوى النهر نزل تحت الأنابيب.", "The water intake pipes of a pumping station sticking out of the river above the low water line, exposed and dry.", [], {}),
(3, "والدولة أعلنت: الماي راح ينگطع عن مناطق كاملة... لحد إشعار آخر.", "A TV screen in a living room showing an official press conference, blurred, family silhouettes watching.", [], {"fx": [kw("لحد إشعار آخر")]}),
(3, "حمودي! سمعت الخبر؟ يگولون الماي راح ينگطع عن المنطقة كلها!", "Abu Ali knocking at the front door, sweating and alarmed, Hamoudi opening it.", ['abuali', 'hamoudi'], ch("abuali", "Say it loudly and alarmed, out of breath")),
(3, "شلون ينگطع؟ والتانكي شيكفينا؟", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it shocked and worried")}),
(3, "حمودي، روح املي كل الجليكانات والقدور اللي بالبيت... هسه!", "Hamoudi rushing to fill pots, buckets and yellow jerrycans from a weak kitchen tap while his mother points.", ['hamoudi', 'umm'], ch("umm", "Order urgently")),
(3, "التانكي ألف لتر... وبهالحر، ما يكفي العيلة يومين.", "", [], {"hud": "", "img2": "الحنفيات ناشفة", "fx": [cnt(1000, 0, " لتر", 0.4, 2.2)]}),
(3, "وبنفس اليوم... المحلات انمسحت من قناني الماي.", "Empty supermarket shelves where water bottles used to be, a few torn plastic wraps, Baghdad.", [], {}),
(3, "حمودي! لحگ! كرتونة الماي صارت بعشرين ألف... وبعد شوية تخلص!", "Ali running toward Hamoudi on a hot street waving his arms, shouting.", ['ali', 'hamoudi'], ch("ali", "Shout it fast and urgent, like warning a friend")),
(3, "وركضوا للسوق... والطابور طويل.", "A long line of sweating people outside a small grocery shop in the heat, holding money.", ['crowd'], {"snd": [["crowd", 0, -26]]}),
(3, "آخر كرتونتين... كرتونة لكل بيت. لا تتعاركون!", "The shopkeeper standing behind his counter holding up the last two packs of water bottles, people pushing.", ['shop'], ch("shop", "Say it loudly and tired, like an old shopkeeper calming a crowd")),
(3, "عمي، الله يخليك... عدنا جدو كبير بالعمر، بس كرتونة!", "Hamoudi pleading with the shopkeeper across the counter, hands together.", ['hamoudi', 'shop'], ch("hamoudi", "Plead politely")),
# day 3
(4, "اليوم الثالث... البيت صار بيه قوانين جديدة.", "A paper list stuck on a fridge door with a magnet, kitchen in summer light.", [], day("٣")),
(4, "الحمّام مرة بالأسبوع، والصحون بطشت واحد... وماي الغسيل نسگي بيه الشجر.", "The mother counting rules on her fingers in the kitchen in front of the family.", ['umm', 'hamoudi', 'zainab'], {**ch("umm", "Say it firmly like a mother announcing house rules"), "fx": [kw("قوانين جديدة")]}),
(4, "يعني ما أسبح؟ ماما الدنيا خمسين درجة!", "Zainab crossing her arms and complaining, sweaty and red-faced.", ['zainab'], ch("zainab", "Whine it like an upset little girl")),
(4, "بابا زينب، احنا جنا نسبح بالشط... بس هسه الشط هم عطشان.", "The grandfather sitting and patting Zainab's head gently, smiling sadly.", ['grandpa', 'zainab'], ch("grandpa", "Say it tenderly")),
(4, "والجد طلّع شي من المخزن... حِب فخاري عتيق.", "The grandfather carrying a big old clay water jar out of a storage room, proudly.", ['grandpa'], {}),
(4, "هذا الحِب جان ببيتنا قبل ستين سنة... يبرّد الماي بلا كهرباء.", "The old clay water jar on a metal stand in the shade, beads of water on its surface, a metal cup hanging on it, the grandfather patting it.", ['grandpa'], ch("grandpa", "Say it proudly and nostalgically, like an old man telling a story")),
(4, "وبالليل، الكهرباء انگطعت هم... والمبردة بلا ماي ما تبرّد.", "A dark hot living room at night, a silent air cooler, the family fanning themselves with hand fans.", ['hamoudi', 'umm', 'zainab'], {"snd": [["crickets", 0, -30]]}),
(4, "فالعيلة طلعت تنام عالسطح... مثل أيام زمان.", "The family sleeping on mattresses on the rooftop at night under the stars, Baghdad skyline.", ['hamoudi', 'umm', 'zainab', 'grandpa'], {"snd": [["crickets", 0, -26]]}),
(4, "جدو... شلون جنتو تعيشون قبل، بدون ماي إسالة؟", "Hamoudi lying on a mattress on the rooftop at night, turning to his grandfather.", ['hamoudi', 'grandpa'], {**ch("hamoudi", "Say it softly and curious at night"), "snd": [["crickets", 0, -30]]}),
(4, "جنا نجيب الماي من الشط بالسطول... بس وقتها الشط جان مليان.", {}, ['grandpa'], {**R, **ch("grandpa", "Say it softly and sadly, remembering old days"), "snd": [["crickets", 0, -30]]}),
# day 4
(5, "ورجعنا لليوم الرابع... الحنفية ناشفة تماماً.", "Extreme close-up of a dry metal tap with no water, a single dry drop mark below.", [], {**day("٤"), "sfx": "hit"}),
(5, "وبالشارع، وصل أول تنكر ماي.", "A water tanker truck arriving on a hot Baghdad street, people coming out of their houses.", ['driver'], {"snd": [["city", 0, -26]]}),
(5, "والناس ركضت... كل واحد بيده جليكان.", "Many people running toward the water tanker holding yellow plastic jerrycans, dust and heat.", ['crowd'], {"snd": [["crowd", 0, -20]]}),
(5, "صفّوا! صفّوا بالدور! كل بيت جليكانين بس!", "The tanker driver standing on the truck shouting and pointing at the crowd.", ['driver'], ch("driver", "Shout it loudly and roughly over a noisy crowd")),
(5, "حمودي! حجزتلك مكان وراي بالطابور... بسرعة تعال!", "Ali in the middle of the water queue waving Hamoudi over, holding a jerrycan.", ['ali', 'hamoudi', 'crowd'], ch("ali", "Call out")),
(5, "شنو جليكانين؟ آني عندي عشرة بالبيت!", "Abu Ali arguing angrily with many jerrycans in his hands in the queue.", ['abuali'], ch("abuali", "Say it angrily and loudly, arguing")),
(5, "عمي الماي ما يكفي الكل! باچر يمكن ما أجي!", {}, ['driver'], {"img2": "صفّوا!", **ch("driver", "Shout it back, frustrated and rough")}),
(5, "وحمودي واگف بالطابور ساعتين... تحت الشمس.", "Hamoudi standing in a long queue under the burning sun holding two jerrycans, sweating heavily.", ['hamoudi'], {"fx": [cnt(0, 2, " ساعة", 0.4, 1.5)], "snd": HEAT}),
(5, "خلص! التنكر فرغ... باچر!", "The driver closing the empty tanker's tap and waving people away, people disappointed.", ['driver'], ch("driver", "Say it bluntly and loudly")),
(5, "باچر؟! ساعتين واگف!", "Hamoudi at the front of the queue with his empty jerrycans, furious and exhausted.", ['hamoudi'], ch("hamoudi", "Shout it in frustration and disbelief")),
(5, "اصبر يا ابني... كلنا بنفس المصيبة.", "Abu Ali putting his hand on Hamoudi's shoulder next to the empty tanker, both exhausted.", ['abuali', 'hamoudi'], ch("abuali", "Say it tiredly")),
# day 5-6
(6, "اليوم الخامس... الحر يزيد، والماي يقل.", "An empty hot Baghdad street at noon, heat haze, a dog lying in the shade.", [], {**day("٥"), "snd": HEAT}),
(6, "أسعار التنكرات صارت نار... والقناني صارت تنباع بالسوق السودة.", "A man selling water bottles from the trunk of a car in a back alley at a high price, buyers waiting.", ['crowd'], {"fx": [kw("سوق سودة")]}),
(6, "وعلي اكتشف شي غريب.", "Ali in his kitchen holding up a plastic bottle of water to the light, frowning.", ['ali'], {}),
(6, "حمودي، شوف هالماي اللي اشتريته... لونه مصفر وريحته مو طبيعية!", "Ali showing Hamoudi a glass of cloudy yellowish water, disgusted.", ['ali', 'hamoudi'], ch("ali", "Say it disgusted and worried")),
(6, "لا تشربه! هذا ممكن يمرّضك!", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it sharply as a warning")}),
(6, "وباليوم السادس... زينب صارت تشكي من بطنها.", "Zainab lying on a mattress holding her stomach in pain, the mother putting a wet cloth on her forehead.", ['zainab', 'umm'], {**day("٦"), "sfx": "heart"}),
(6, "حمودي! زينب حرارتها عالية... شربت من الماي اللي جابه علي!", "The mother turning to Hamoudi in panic, holding Zainab's hand.", ['umm', 'hamoudi', 'zainab'], ch("umm", "Shout it in panic and fear, like a terrified mother")),
(6, "ماما... بطني يوجعني...", {}, ['zainab'], {**R, **ch("zainab", "weakly")}),
(6, "وحمودي شال أخته... وركض للمستشفى.", "Hamoudi carrying his little sister in his arms, running down a hot street at dusk.", ['hamoudi', 'zainab'], {"sfx": "heart", "snd": [["city", 0, -26]]}),
(6, "وهناك... المستشفى مليان ناس، وكلهم نفس المشكلة.", "A crowded Iraqi hospital emergency room full of patients, many children, nurses rushing.", ['crowd'], {"snd": [["crowd", 0, -24]]}),
(6, "دكتور! أختي... ساعدها الله يخليك!", "Hamoudi holding Zainab and pleading with a doctor (a doctor with short grey hair and a white coat) in the crowded emergency room.", ['hamoudi', 'zainab'], ch("hamoudi", "Plead desperately and emotionally")),
(6, "لازم مغذي هسه... بس حتى المستشفى ما بيه ماي نظيف!", "The doctor examining Zainab on a hospital bed with an IV stand, looking worried, Hamoudi beside him.", ['doctor', 'zainab', 'hamoudi'], ch("doctor", "Say it worried and tired")),
(6, "وهنا حمودي فهم... إن الأزمة بعدها بالبداية.", "Hamoudi sitting alone on a hospital bench at night with his head in his hands.", ['hamoudi'], {}),
(6, "شنو راح يصير بزينب؟ وشلون العيلة راح تكمل باقي الأيام؟ اكتبولي بالتعليقات: شنو أول شي تسوّيه إذا انگطع الماي؟", "", [], {"hud": "black", "sfx": "boom"}),
]
out = []; snd = {}
for i, (p, vo, img, ppl, ex) in enumerate(S):
    if isinstance(img, dict): img = ""
    d = {"vo": vo, "img": img, "part": p}
    if img and not ex.get("map"):
        if ppl:
            who = [P[k] for k in ppl if k in P]
            crowd = "Other people around are cartoon Iraqi men and women, each with visible hair, headscarves or keffiyehs. " if 'crowd' in ppl or len(who) < 2 else ""
            d["prompt"] = C + ("Characters: " + "; ".join(who) + ". " if who else "") + crowd + img + BG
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
os.makedirs('../../sfx/mayy1', exist_ok=True)
json.dump(snd, open('../../sfx/mayy1/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'), 'charlen', sum(len(x['vo']) for x in out if x.get('v') == 'C'))
