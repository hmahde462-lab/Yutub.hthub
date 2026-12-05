import json, os
from mapgeo import F
C = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, detailed flat-shaded cartoon clothes and chunky cartoon boots, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
HERO = ("The hero (a young Iraqi special forces soldier): messy curly dark-brown hair showing under a black combat helmet, thin mustache and small chin beard, all-black Iraqi special forces uniform with a black tactical vest, black gloves and boots. His teammates wear the same all-black uniforms and black helmets. ")
FAMM = ("A Mosul family: the father Abu Younis, middle-aged, short black beard, grey dishdasha; the mother, black abaya and black headscarf; their daughter Rahaf, an 8-year-old girl with two black pigtails and a faded pink dress. ")
MUS = "Mustafa: a cheerful cartoon soldier with a thick black mustache and a big smile, same all-black uniform and helmet. "
CMD = "The commander: an older cartoon officer with a grey mustache, black uniform and black beret. "
SIL = "The militants appear only as small faceless pitch-black shadow silhouettes far away, no flags, no symbols, no text. "
BAG = ("The hero (civilian, in 2014): messy curly dark-brown hair on the white round head, thin mustache, small chin beard, grey t-shirt, dark blue jeans. His mother: black abaya and black headscarf. His grandfather: short white beard, white dishdasha, grey jacket, white skullcap. ")
BGM = " Background: photorealistic Mosul, Iraq, old stone houses with arches. Cinematic dramatic lighting, dust in the air. Wide shot, 16:9, no readable text, no logos, no flags with writing, no blood, no gore. One single scene, not a collage."
BGB = " Background: photorealistic Baghdad, Iraq. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NO = " Photorealistic Mosul, Iraq. Cinematic dramatic lighting, 16:9, no readable text, no logos, no people, no blood. One single scene, not a collage."
CH = {1: HERO, 2: "", 4: FAMM, 5: HERO + FAMM, 6: SIL, 7: BAG, 8: HERO + CMD, 9: HERO + MUS}
def kw(t, at=0.35): return {"t": "kw", "text": t, "at": at}
def cnt(a, b, suf, at=0.4, dur=1.6): return {"t": "count", "from": a, "to": b, "suffix": suf, "at": at, "dur": dur}
def mk(name, lab=None, at=0.4, ldy=58):
    x, y = F(*{'mosul': (43.13, 36.34), 'baghdad': (44.36, 33.31), 'tikrit': (43.68, 34.6), 'ramadi': (43.3, 33.42), 'fallujah': (43.78, 33.35)}[name])
    e = {"t": "marker", "x": x, "y": y, "at": at, "ldy": ldy}
    if lab: e["label"] = lab
    return e
R = {"reuse": True}
# voices: narrator = Algieba; characters below. "say" = style instruction for the TTS.
SH = "Shout urgently and loudly, like a soldier in the middle of a battle, in Iraqi Arabic dialect"
def ch(who, say="Say it naturally in Iraqi Arabic dialect"): return {"v": "C", "who": who, "say": say}
# amb/sfx -> studio/sfx/mosul/map.json entries [name, offset, dB]
BAT = [["gunfire", 0, -22]]; BATC = [["gunfire", 0, -17], ["ak", 0.6, -13]]
S = [
# 1 cold open
(1, "دير بالك! قناص بالشباك!", "A very narrow alley in the old city of Mosul full of smoke, the hero crouching behind a broken stone wall pointing up at a window, two teammates behind him.", 1, {**ch("hamoudi", SH), "snd": BATC + [["sniper", 0.9, -12]], "shake": 1.0}),
(1, "الموصل... المدينة القديمة. حزيران، ألفين وسبعطعش.", "Aerial view of the destroyed old city of Mosul with columns of smoke rising at sunset.", 0, {"hud": "day", "day": "حزيران ٢٠١٧", "snd": BAT}),
(1, "أزقة ضيقة، ما تدخلها سيارة... وبكل شباك ممكن يكون اكو خطر.", "An extremely narrow old stone alley in Mosul with arched doorways and dark windows, dust and rubble, eerie light.", 0, {"snd": [["gunfire", 0, -26], ["wind", 0, -28]]}),
(1, "تقدموا! تقدموا وخلّوا راسكم واطي!", "Soldiers in black running in single file through a narrow smoky alley, the hero in front waving them forward.", 1, {**ch("hamoudi", SH), "snd": BATC + [["lmg", 1.2, -14]]}),
(1, "وهذا حمودي... جندي بجهاز مكافحة الإرهاب، اللي العراقيين يسمّوه: الفرقة الذهبية.", "Close-up portrait of the hero in his black helmet, dust on his face, determined eyes, smoke behind.", 1, {"fx": [kw("الفرقة الذهبية")], "snd": BAT}),
(1, "بس شلون وصلنا لهنا؟ شلون مدينة بيها ملايين الناس... صارت ساحة حرب؟", "The skyline of Mosul with the Tigris river and smoke rising in the distance at dusk.", 0, {"snd": [["gunfire", 0, -27]]}),
(1, "تحرير الموصل... مئتين وستة وستين يوم، غيّرت تاريخ العراق.", "", 0, {"hud": "title", "sfx": "boom"}),
# 2 fall of mosul 2014
(2, "خلّي نرجع ثلاث سنين لورا... الموصل، ألفين وأربعطعش.", "Peaceful sunny Mosul before the war, the Tigris river, old houses and the famous leaning al-Hadba minaret in the distance.", 0, {"hud": "day", "day": "٢٠١٤", "snd": [["market", 0, -28]]}),
(2, "ثاني أكبر مدينة بالعراق... يسمّوها أم الربيعين، لأن ربيعها وخريفها حلوين.", "A busy traditional market in Mosul with shoppers, spices, fabrics and sweets, warm daylight.", 2, {"fx": [kw("أم الربيعين")], "snd": [["market", 0, -24]]}),
(2, "وبقلبها منارة الحدباء... مايلة من مئات السنين، ورمز يعرفه كل العراق.", "Close view of the leaning brick al-Hadba minaret of the al-Nuri mosque in Mosul at golden hour, pigeons flying.", 0, {"fx": [kw("منارة الحدباء")], "snd": [["wind", 0, -30]]}),
(2, "وبالمدينة القديمة، بيت أبو يونس... بيت عتيق من الحجر، بيه حوش وشجرة نارنج.", "The courtyard of an old Mosul stone house with an orange tree, the family sitting together happily drinking tea.", 4, {"snd": [["crickets", 0, -32]]}),
(2, "ورهف، بنته الزغيرة، تلعب بالحوش... وأبوها عنده محل قماش بالسوق.", "The little girl playing with a ball in the courtyard while her father watches smiling.", 4, {"snd": [["kids", 0, -30]]}),
(2, "بس بعشرة حزيران، ألفين وأربعطعش... كلشي تغيّر.", "Dark storm clouds gathering over the city of Mosul, black smoke on the horizon, ominous atmosphere.", 0, {"hud": "day", "day": "١٠ حزيران ٢٠١٤", "sfx": "boom", "shake": 0.3}),
(2, "مسلحين داعش دخلوا المدينة... وخلال أيام صارت الموصل كلها تحت سيطرتهم.", "A dusty empty street of Mosul at dusk with pickup trucks far away.", 6, {"snd": [["gunfire", 0, -24]]}),
(2, "وآلاف العوايل طلعت تركض... بالسيارات وعلى رجليها، بس حتى تنجى.", "Many families fleeing on a highway with bags and children, long queue of cars, dust.", 2, {"snd": [["city", 0, -26]]}),
(2, "وبأسابيع... صار تنظيم داعش مسيطر تقريباً على ثلث العراق.", "", 0, {"map": "isis", "fx": [mk('mosul', 'الموصل'), kw("ثلث العراق", 1.2)], "sfx": "whoosh"}),
(2, "وبيت أبو يونس... صار يعيش بالخوف.", "Inside the dim old house, the family sitting close together, windows shut with curtains, scared faces.", 4, {"sfx": "heart"}),
(2, "منعوا الستلايت والموبايلات، وغيّروا مناهج المدارس... وأبو يونس سدّ محله.", "Rooftops of Mosul with satellite dishes thrown down and broken, grey sky.", 0, {"snd": [["wind", 0, -27]]}),
(2, "ما راح أبعث رهف للمدرسة... تبقى بالبيت أحسن.", "The father kneeling and hugging his little daughter at the door of their house, sad and protective.", 4, ch("abuyounis", "Say it quietly and sadly, like a worried father, in Iraqi Arabic dialect")),
(2, "ومرّت سنتين... سنتين والموصل محبوسة بالخوف.", "An empty grey street in old Mosul, closed shops, a lonely cat, gloomy light.", 0, {"snd": [["wind", 0, -26]]}),
# 3 hamoudi joins
(3, "وببغداد... حمودي جان يتابع الأخبار كل ليلة.", "The hero at home in Baghdad at night watching the news on TV with his mother and grandfather, worried faces lit by the screen.", 7, {"bg": "bgd"}),
(3, "آلاف الشباب تطوعوا، والجيش رجع يرتّب صفوفه.", "A long line of young Iraqi volunteers at a recruitment center, determined.", 2, {"bg": "bgd", "snd": [["crowd", 0, -26]]}),
(3, "يمّه... آني لازم أروح. الموصل مو بس إلهم... الموصل إلنا كلنا.", "The hero holding his crying mother's hands at the door of their Baghdad house, a backpack on his shoulder, his grandfather behind.", 7, {**ch("hamoudi", "Say it with emotion and determination, softly to his mother, in Iraqi Arabic dialect"), "bg": "bgd"}),
(3, "روح يا ابني... الله وياك، وارجعلنا سالم.", {}, 7, {**R, **ch("grandpa", "Say it slowly and warmly, like a proud old grandfather holding back tears, in Iraqi Arabic dialect")}),
(3, "ودخل حمودي جهاز مكافحة الإرهاب... تدريب قاسي، ليل ونهار.", "Special forces training camp in the desert, the hero and other soldiers in black crawling under wire and running an obstacle course.", 1, {"snd": [["march", 0, -22]]}),
(3, "بدلات سودة... وهمرات سودة... ومن هنا إجى اسم الفرقة الذهبية.", "A row of black armored Humvees with soldiers in black uniforms standing proudly in front at sunrise.", 1, {"fx": [kw("الفرقة الذهبية")], "snd": [["march", 0, -24]]}),
(3, "وبدت المدن تتحرر وحدة ورا الثانية: تكريت، والرمادي، والفلوجة.", "", 0, {"map": "isis", "fx": [mk('tikrit', 'تكريت ٢٠١٥', 0.4), mk('ramadi', 'الرمادي ٢٠١٥', 1.6, -58), mk('fallujah', 'الفلوجة ٢٠١٦', 2.8)]}),
(3, "وبقت المعركة الأكبر... الموصل.", "", 0, {"map": "isis", "fx": [{"t": "circle", "x": F(43.13, 36.34)[0], "y": F(43.13, 36.34)[1], "r": 0.07, "at": 0.4}, kw("الموصل", 0.6)], "sfx": "boom"}),
# 4 offensive / left bank
(4, "سبعطعش تشرين الأول، ألفين وستطعش... الساعة وحدة بالليل.", "A long military convoy with headlights moving through the desert at night under the stars.", 2, {"hud": "day", "day": "١٧ تشرين الأول ٢٠١٦", "snd": [["march", 0, -22]]}),
(4, "رئيس الوزراء حيدر العبادي يعلن بداية عمليات تحرير نينوى... باسم: قادمون يا نينوى.", "A massive column of military vehicles at dawn advancing toward a distant city, dust clouds.", 2, {"fx": [kw("قادمون يا نينوى")], "snd": [["march", 0, -20]], "sfx": "whoosh"}),
(4, "الجيش، والشرطة الاتحادية، وجهاز مكافحة الإرهاب، وقوات من كل العراق... وطيران التحالف بالسما.", "Military helicopters flying low over a desert road with an army convoy at sunrise.", 0, {"snd": [["heli", 0, -18]]}),
(4, "والخطة: يدخلون من الشرق والجنوب... للساحل الأيسر من دجلة.", "", 0, {"map": "mosul", "fx": [{"t": "arrow", "x1": 0.97, "y1": 0.46, "x2": 0.74, "y2": 0.46, "label": "الفرقة الذهبية", "at": 0.4, "dur": 1.2}, {"t": "arrow", "x1": 0.72, "y1": 0.99, "x2": 0.64, "y2": 0.74, "label": "الجيش", "at": 1.6, "dur": 1.2}]}),
(4, "وحمودي گاعد بالهمر، يشد خوذته... وقلبه يدگ.", "Inside a military Humvee, the hero tightening the strap of his helmet, teammates sitting quietly, dim light.", 1, {"sfx": "heart", "snd": [["march", 0, -30]]}),
(4, "يا شباب! ديروا بالكم على المدنيين... هذولة أهلنا!", "The commander addressing a group of soldiers in black next to black Humvees at dawn, the hero listening.", 8, ch("commander", "Say it firmly and loudly, like a military commander giving orders before battle, in Iraqi Arabic dialect")),
(4, "وبأول تشرين الثاني... دخلت الفرقة الذهبية أول أحياء الموصل، من جهة گوگجلي.", "Black armored Humvees entering the outskirts of a city with smoke rising, soldiers walking beside them.", 1, {"hud": "day", "day": "١ تشرين الثاني ٢٠١٦", "snd": BATC}),
(4, "بس داعش ما جانوا ينتظرون بالشوارع... جانوا يهاجمون بسيارات مفخخة.", "A dark armored car speeding down a dusty street toward the camera, smoke and debris around it.", 0, {"snd": [["gunfire", 0, -20]]}),
(4, "مفخخة! مفخخة! اضربوها!", "The hero shouting and pointing down the street, teammates aiming from behind a wall.", 1, {**ch("hamoudi", SH), "snd": [["lmg", 0.3, -12], ["explosion", 1.6, -10]], "shake": 1.9}),
(4, "وطيارات صغيرة، درونات، يرمون منها قنابل... وأنفاق تحت البيوت.", "A small drone in the hazy sky above the rooftops of Mosul, smoke rising.", 0, {"snd": BAT + [["boom", 1.5, -14]]}),
(4, "والقتال صار... بيت ببيت، وشارع بشارع.", "Soldiers in black moving carefully along a street from cover to cover between damaged houses.", 1, {"snd": BATC}),
(4, "والأصعب... إن المدنيين بعدهم بالبيوت. والحكومة طلبت منهم يبقون، حتى ما يصيرون وسط النار.", "Civilians peeking out from behind curtains of windows in a damaged street, a white cloth hanging from a window.", 2, {"snd": [["gunfire", 0, -25]]}),
(4, "وحمودي شاف شايب ما يگدر يمشي...", "The hero carrying a frail old man on his back through a smoky street, a teammate covering them.", 1, {"snd": BAT}),
(4, "لا تخاف حجي... تمسّك بيّه، إحنا ولدك!", {}, 1, {**R, **ch("hamoudi", "Say it warmly and reassuringly while out of breath, in Iraqi Arabic dialect"), "snd": BAT}),
(4, "شهر... وشهرين... والتقدم بطيء، بس ثابت.", "Soldiers in black resting at night around a small fire inside a ruined house, exhausted.", 1, {"fx": [cnt(1, 99, " يوم", 0.3, 2.2)], "snd": [["fire", 0, -24], ["gunfire", 0, -32]]}),
(4, "وبأربعة وعشرين كانون الثاني، ألفين وسبعطعش... أعلنوا تحرير الساحل الأيسر بالكامل!", "Soldiers in black raising an Iraqi flag on top of a building, cheering civilians below.", 1, {"hud": "day", "day": "٢٤ كانون الثاني ٢٠١٧", "fx": [kw("تحرر الساحل الأيسر!", 1.6)], "snd": [["cheer", 0.5, -18]]}),
(4, "والناس طلعت للشوارع... رجال يحلگون لحاهم، وأطفال يركضون ورا الهمرات.", "Happy civilians celebrating in a street around black Humvees, children running and waving, a man getting a shave at a street barber.", 2, {"snd": [["crowd", 0, -18], ["cheer", 1.0, -20]]}),
(4, "بس الحرب ما خلصت... نص المدينة بعده بالضفة الثانية من دجلة.", "", 0, {"map": "mosul", "fx": [{"t": "marker", "x": 0.25, "y": 0.5, "label": "بعده تحت سيطرتهم", "at": 0.5}, kw("الساحل الأيمن", 1.2)]}),
# 5 west side / family
(5, "وبالساحل الأيمن... بيت أبو يونس، بالمدينة القديمة.", "The family hiding in a dark basement lit by one candle, blankets, a few water jugs.", 4, {"snd": [["gunfire", 0, -28]]}),
(5, "الأكل صار قليل... وكيلو الطحين صار يتباع بأسعار خيالية.", "A nearly empty kitchen with a small bag of flour and an empty pot on an old stove, dim light.", 0, {"fx": [kw("الطحين... بأسعار خيالية")]}),
(5, "والماي... من بير عتيق بالحوش.", "The father pulling a bucket of water from an old stone well in the courtyard at dawn, smoke in the sky.", 4, {"snd": [["gunfire", 0, -30], ["wind", 0, -30]]}),
(5, "يا رب... بس خلّي ولادنا سالمين. ما نريد شي ثاني.", "The mother praying with raised hands in the dark basement, the girl sleeping on her lap.", 4, ch("umyounis", "Say it softly, praying with a trembling voice, like a scared mother, in Iraqi Arabic dialect")),
(5, "ماما... هاي الأصوات شنو؟ راح يجون لعدنا؟", "The little girl hugging her mother tightly, looking up at the ceiling with fear as dust falls.", 4, {**ch("rahaf", "Say it in a small scared whisper, like a frightened little girl, in Iraqi Arabic dialect"), "snd": [["gunfire", 0, -24], ["boom", 1.2, -18]], "shake": 1.3}),
(5, "وبتسعطعش شباط، ألفين وسبعطعش... بدت معركة الساحل الأيمن.", "A military advance at dawn across open ground toward the western side of a city, helicopters above, dust.", 2, {"hud": "day", "day": "١٩ شباط ٢٠١٧", "snd": [["heli", 0, -20], ["gunfire", 0, -22]], "sfx": "boom"}),
(5, "تحرّر المطار... بس الجسور كلها مدمّرة، فالجيش نصب جسور عائمة على دجلة.", "A military pontoon bridge across the Tigris river with army vehicles crossing, destroyed concrete bridge in the background.", 2, {"snd": [["march", 0, -24]]}),
(5, "ويوم ورا يوم، الطوق يضيق... لحد ما بقت المدينة القديمة.", "", 0, {"map": "mosul", "fx": [{"t": "arrow", "x1": 0.34, "y1": 0.97, "x2": 0.40, "y2": 0.64, "at": 0.3, "dur": 1.0}, {"t": "arrow", "x1": 0.03, "y1": 0.52, "x2": 0.33, "y2": 0.52, "at": 0.9, "dur": 1.0}, {"t": "arrow", "x1": 0.28, "y1": 0.03, "x2": 0.39, "y2": 0.40, "at": 1.5, "dur": 1.0}, {"t": "marker", "x": 0.43, "y": 0.52, "label": "المدينة القديمة", "at": 2.4}]}),
(5, "وهنا بدت معركة... وصفها خبراء عسكريين بأنها من أصعب معارك المدن من بعد الحرب العالمية الثانية.", "Aerial view of a dense old city with many columns of smoke rising, a river beside it, dramatic.", 0, {"fx": [kw("من أصعب معارك المدن")], "snd": BAT + [["boom", 2.0, -16]]}),
# 6 old city battle
(6, "الأزقة ضيقة لدرجة إن اثنين بالكاد يمشون جنب بعض... والهمرات ما تدخل.", "Soldiers in black walking in single file in an extremely narrow stone alley, a Humvee stopped at the entrance behind them.", 1, {"snd": BAT}),
(6, "فالجنود صاروا يفتحون فتحات بحيطان البيوت... ويعبرون من بيت لبيت.", "Soldiers in black climbing through a hole broken in a thick stone wall between two old houses, dust in the air.", 1, {"snd": [["collapse", 0, -22], ["gunfire", 0, -26]]}),
(6, "انبطحوا! قناص فوگ السطح!", "The hero and his teammates ducking down behind rubble, the hero shouting with his hand raised.", 1, {**ch("hamoudi", SH), "snd": [["sniper", 0.2, -11], ["ak", 1.2, -12]], "shake": 0.3}),
(6, "والغبار، والدخان، وصوت الرصاص... ما يوگف لا ليل ولا نهار.", "A smoke-filled alley at night lit by orange fire glow and flashes in the distance.", 0, {"snd": BATC + [["lmg", 2.0, -15]]}),
(6, "وبالفريق ويا حمودي، صديقه مصطفى... من البصرة، ودايماً يضحّك الكل.", "The hero and Mustafa sitting against a wall during a pause, Mustafa telling a joke and the hero laughing.", 9, {"snd": [["gunfire", 0, -30]]}),
(6, "حمودي! من نخلص... أعزمك على سمچ مسگوف بالبصرة!", {}, 9, {**R, **ch("mustafa", "Say it cheerfully and jokingly, like a funny friend, in Iraqi southern Arabic dialect")}),
(6, "وبنفس الليلة... انفجار قريب.", "A bright explosion flash lighting up a dark alley at night, dust and debris flying, no people.", 0, {"snd": [["explosion2", 0.1, -8]], "shake": 0.2}),
(6, "مصطفى! مصطفى انصاب! إسعاف! إسعاف!", "The hero dragging Mustafa by his vest behind a wall in a dusty alley at night, Mustafa holding his leg, no blood.", 9, {**ch("hamoudi", "Scream desperately and loudly, calling for a medic in the middle of a battle, in Iraqi Arabic dialect"), "snd": BATC}),
(6, "مصطفى انصاب برجله... وطلعوه للخطوط الخلفية. وحمودي رجع يكمل.", "Two medics carrying a soldier on a stretcher through a narrow alley at night, the hero watching them go.", 1, {"snd": BAT}),
(6, "وبواحد وعشرين حزيران... صوت انفجار هزّ المدينة كلها.", "A huge cloud of dust rising over the old city skyline at night, lit by fires.", 0, {"hud": "day", "day": "٢١ حزيران ٢٠١٧", "snd": [["explosion3", 0.4, -8]], "shake": 0.5}),
(6, "داعش فجّروا جامع النوري... ومنارة الحدباء.", "The ruins of the famous leaning minaret in Mosul, only a broken brick stump left, dust settling, sad dawn light.", 0, {"fx": [kw("جامع النوري... والحدباء")], "snd": [["wind", 0, -24]]}),
(6, "منارة صمدت ثمنمية وخمسة وأربعين سنة... وگعت بلحظة.", {}, 0, {**R, "fx": [cnt(0, 845, " سنة", 0.3, 2.0)], "snd": [["wind", 0, -26]]}),
(6, "الحدباء... راحت الحدباء.", "The father looking out through a cracked window toward a dust cloud, tears in his eyes, the girl beside him.", 4, ch("abuyounis", "Say it in a broken heartbroken voice, almost crying, in Iraqi Arabic dialect")),
# 7 rescue
(7, "وبعد أيام... وصل فريق حمودي لزقاق بيت أبو يونس.", "Soldiers in black carefully entering the damaged courtyard of an old stone house with an orange tree.", 1, {"snd": [["gunfire", 0, -26], ["steps", 0, -22]]}),
(7, "اكو أحد هنا؟ إحنا الجيش العراقي! لا تخافون!", "The hero standing at the top of dark basement stairs calling down, holding a flashlight.", 1, {**ch("hamoudi", "Call out loudly but kindly into a dark basement, in Iraqi Arabic dialect"), "snd": [["gunfire", 0, -30]]}),
(7, "سكوت... وبعدين صوت طفلة تبچي من السرداب.", "Dark basement stairs with the faint glow of a candle at the bottom, dust floating in the flashlight beam.", 0, {"sfx": "heart"}),
(7, "نزل حمودي... ولگى أبو يونس وأم يونس ورهف، ووجوههم صفرة من الجوع والخوف.", "The family huddled together in a dark basement, the hero at the bottom of the stairs with a flashlight, surprised and gentle.", 5, {}),
(7, "عمو... إنتو منو؟", {}, 5, {**R, **ch("rahaf", "Say it in a tiny shy scared voice, like a little girl, in Iraqi Arabic dialect")}),
(7, "آني حمودي، من بغداد... جيت أطلعكم. خلاص... انتهى الخوف.", "The hero kneeling down and smiling at the little girl, handing her a bottle of water in the basement.", 5, ch("hamoudi", "Say it gently and kindly, with a warm smile in the voice, in Iraqi Arabic dialect")),
(7, "طلّع من جنطته قطعة شوكولاتة... ورهف ابتسمت، لأول مرة من شهور.", {}, 5, R),
(7, "وطلعوا بين الأنقاض... وحمودي شايل رهف على كتفه.", "The hero carrying the little girl on his shoulders walking through the rubble of the old city, her parents and soldiers behind.", 5, {"snd": [["gunfire", 0, -28], ["steps", 0, -24]]}),
(7, "وآلاف المدنيين طلعوا من نفس الطريق... والجنود يشيلون الكبار والأطفال.", "A long column of civilians walking out of the ruined old city, soldiers in black helping old people and carrying children.", 2, {"snd": [["crowd", 0, -26], ["gunfire", 0, -30]]}),
(7, "الله يحفظكم... الله يحفظكم يا ابني. إنتو رجّعتولنا الحياة.", "The mother thanking the hero with tears of joy, holding her hands up, the father shaking his hand.", 5, ch("umyounis", "Say it with tears of gratitude and relief, emotional, in Iraqi Arabic dialect")),
# 8 victory
(8, "وبتسعة وعشرين حزيران... وصلت القوات لموقع جامع النوري.", "Soldiers in black standing at the ruins of the al-Nuri mosque at sunset, dust in the air.", 1, {"hud": "day", "day": "٢٩ حزيران ٢٠١٧", "snd": [["wind", 0, -26]]}),
(8, "وبعشرة تموز، ألفين وسبعطعش... إعلان تحرير الموصل.", "Soldiers in black celebrating in the ruins of the old city, waving Iraqi flags high, golden light.", 1, {"hud": "day", "day": "١٠ تموز ٢٠١٧", "fx": [kw("تحررت الموصل!", 1.8)], "sfx": "boom", "snd": [["cheer", 0.3, -16]]}),
(8, "الموصل رجعت! الموصل رجعت لأهلها!", "The hero shouting with joy, raising an Iraqi flag high on a rooftop over the old city, teammates cheering.", 1, {**ch("hamoudi", "Shout with overwhelming joy and victory, in Iraqi Arabic dialect"), "snd": [["cheer", 0, -14], ["crowd", 0, -20]]}),
(8, "وبكل العراق، الناس طلعت للشوارع... هلاهل وأعلام، من البصرة لدهوك.", "A huge celebration in Tahrir Square in Baghdad at night, crowds waving many Iraqi flags, fireworks.", 2, {"bg": "bgd", "snd": [["crowd", 0, -16], ["cheer", 0.8, -18]]}),
(8, "وببغداد... أم حمودي سمعت صوته بالتلفون، وبچت من الفرحة.", "The hero's mother on the phone crying with joy at home, the grandfather smiling beside her.", 7, {"bg": "bgd"}),
(8, "وبعد خمس شهور، بتسعة كانون الأول، أعلن العراق النصر على داعش... وصار عشرة كانون الأول: يوم النصر.", "", 0, {"map": "iraq", "fx": [mk('baghdad', None, 0.3), kw("١٠ كانون الأول... يوم النصر", 1.4)], "sfx": "boom"}),
(8, "بس النصر جان بثمن غالي... آلاف الشهداء من الأبطال والمدنيين، ومدينة قديمة أغلبها تهدّم.", "A memorial with rows of candles and Iraqi flags at night, framed photos as silhouettes, quiet and respectful.", 0, {"snd": [["wind", 0, -30]]}),
(8, "ومصطفى؟ رجع يمشي... بعكاز. ويضحك ويگول: بعدني أعزمك على المسگوف!", "The hero (now in civilian clothes) and Mustafa (with a crutch, civilian clothes) laughing at a riverside restaurant in Basra with grilled masgouf fish on the table.", 9, {"bg": "bsr"}),
(8, "واليوم... الموصل رجعت تعيش. الأسواق فتحت، والجامعة رجعت، ومنارة الحدباء رجعت تنبني من جديد.", "Rebuilt old city of Mosul on a sunny day with people walking, shops open, and the rebuilt leaning al-Hadba minaret in the background.", 2, {"snd": [["market", 0, -24]]}),
(8, "ورهف... صارت بالسادس الإعدادي، وتحلم تصير طبيبة.", "Rahaf grown up as a 17-year-old student with a pink headscarf, holding books in front of a school in Mosul, smiling.", 2, {"snd": [["kids", 0, -30]]}),
(8, "وكل سنة، بعشرة كانون الأول... ترسل لحمودي رسالة وحدة: شكراً.", "Close-up of a phone screen in a hand showing a message bubble with a heart, warm light, no readable text.", 0, {"fx": [kw("شكراً")]}),
(8, "هاي القصة شخصياتها خيالية... بس الأحداث والتواريخ حقيقية. وورا كل بطل بيها... آلاف الأبطال الحقيقيين.", "Silhouettes of soldiers standing on a hill at sunset looking at the city of Mosul, an Iraqi flag waving.", 0, {"snd": [["wind", 0, -28]]}),
(8, "إذا أحد بعيلتكم شارك بتحرير الموصل... اكتبوا اسمه بالتعليقات، حتى نشكره... أو نترحّم عليه.", "", 0, {"hud": "black", "sfx": "boom"}),
]
out = []; snd = {}
for i, (p, vo, img, c, ex) in enumerate(S):
    if isinstance(img, dict): img = ""
    d = {"vo": vo, "img": img, "part": p}
    bg = {"bgd": BGB, "bsr": BGB.replace("Baghdad", "Basra, by the Shatt al-Arab river")}.get(ex.get("bg"), BGM)
    if img and not ex.get("map"):
        d["prompt"] = (C + CH[c] + img + bg) if c else (img + NO)
    e = {k: v for k, v in ex.items() if k not in ("snd", "bg")}
    d.update(e); out.append(d)
    if ex.get("snd"): snd[str(i)] = ex["snd"]
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
os.makedirs('../../sfx/mosul', exist_ok=True)
json.dump(snd, open('../../sfx/mosul/map.json', 'w'))
print(len(out), sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'chars', sum(1 for x in out if x.get('v') == 'C'))
