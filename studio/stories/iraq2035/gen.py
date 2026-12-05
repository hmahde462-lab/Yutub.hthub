import json
C = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, detailed flat-shaded cartoon clothes and chunky cartoon boots, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
FAM = ("The hero: messy curly dark-brown hair on top of the white round head, a thin mustache and a small chin beard, grey t-shirt, dark blue jeans, brown boots. His mother: black abaya and black headscarf. His grandfather: old man, short white beard, white dishdasha, grey jacket, white skullcap. Ali: skinny young man, short black hair, white shirt. ")
LEAD = "The leader: a generic cartoon man in a dark suit with short dark hair, seen mostly from behind or far away. "
BG = " Background: photorealistic Baghdad, Iraq. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
FUT = " Background: photorealistic futuristic Baghdad, Iraq in 2035, bright hopeful golden light, clean and modern. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NO = " Photorealistic Iraq. Cinematic, 16:9, no readable text, no logos, no people. One single scene, not a collage."
NOF = " Photorealistic futuristic Iraq in 2035, bright hopeful light. Cinematic, 16:9, no readable text, no logos, no people. One single scene, not a collage."
def kw(t,at=0.35): return {"t":"kw","text":t,"at":at}
def cnt(a,b,suf,at=0.4,dur=1.5): return {"t":"count","from":a,"to":b,"suffix":suf,"at":at,"dur":dur}
R={"reuse":True}
S=[
(1,"بغداد... ليلة الخميس، ثلاثة كانون الأول، ألفين وستة وعشرين.","Baghdad at night from the air, Tahrir Square glowing with lights and crowds, the Freedom Monument.",0,{"hud":"day","day":"٣ كانون الأول ٢٠٢٦"}),
(1,"ساحة التحرير مليانة... أعلام عراقية بكل مكان، وناس إجت من كل المحافظات.","A huge crowd of Iraqi people in Tahrir Square at night waving many Iraqi flags, the Freedom Monument behind.",2,{}),
(1,"وفجأة... يوصل رئيس الوزراء علي الزيدي للساحة.","The leader arriving and walking into a crowded square at night, seen from behind, guards around, flags waving.",3,{"sfx":"boom"}),
(1,"يوگف گدام الناس... والساحة كلها تسكت.","The leader standing at a podium from behind facing a silent huge crowd under night lights, flags.",3,{}),
(1,"العراق... إلى وين؟","",0,{"hud":"title","sfx":"boom"}),
(2,"ويحچي للعراقيين... وگال: لا مكان للفاسدين بمسيرة بناء الدولة.","Wide shot of the crowd listening intently at night, the podium far in the distance, spotlights.",2,{"fx":[kw("لا مكان للفاسدين")]}),
(2,"وگال: راح نكمل الإصلاح، ونحارب الفساد والتهريب، ونثبّت سلطة القانون.","Close shot of Iraqi people in the crowd nodding, some holding flags, faces lit by stage lights.",2,{"fx":[kw("الإصلاح… القانون")]}),
(2,"وگال جملة الناس صفّگت إلها: البلد ما يمشي بالإملاءات الخارجية... والقرار يبقى عراقي.","The crowd erupting in applause and cheering at night, flags raised high, confetti of lights.",2,{"fx":[kw("القرار يبقى عراقي")]}),
(2,"وحمودي، واگف بنص الناس ويا جدّه، گال: إذا صرنا إيد وحدة... محد يگدر يوگفنا.","The hero and his grandfather standing in the crowd at night holding an Iraqi flag, the hero speaking with determination.",1,{"fx":[kw("إيد وحدة")]}),
(2,"جدّه ابتسم وگال: يا ابني، سمعنا هواية كلام بهالساحة... خلّي نشوف الفعل.","Close-up of the grandfather smiling wisely but skeptical in the crowd at night.",1,{}),
(2,"وهنا السؤال: هاي بداية مرحلة جديدة؟ لو وعود جديدة ننتظر نتايجها؟","Tahrir Square at night slowly emptying, flags left on the ground, the monument lit.",0,{}),
# 3 reality
(3,"خلّي نطلع من الساحة... ونشوف العراق مثل ما هو اليوم.","Morning traffic jam in Baghdad, hundreds of cars, dust and heat, crowded roads.",0,{}),
(3,"بلد عنده نفط، من أكبر احتياطيات العالم.","Oil fields in southern Iraq at sunset with gas flares and pumpjacks.",0,{"fx":[kw("من أكبر احتياطيات النفط")]}),
(3,"وعنده دجلة والفرات، وأرض خصبة من آلاف السنين.","The Tigris river with green farmland and palm groves on both banks, aerial.",0,{}),
(3,"وعنده شباب... ملايين الشباب.","A crowded Baghdad street full of young Iraqi people walking, busy market.",2,{}),
(3,"بس بنفس الوقت... الكهرباء تنگطع بالصيف.","A dark Baghdad street at night during a power cut, only a few generator lights.",0,{}),
(3,"والمستشفيات مزدحمة، والمدارس صفوفها مليانة.","A crowded old Iraqi hospital corridor with patients waiting on chairs.",2,{}),
(3,"وهواية خريجين... گاعدين بالبيت بلا شغل.","Young Iraqi graduates in caps holding diplomas standing sadly outside a closed office.",2,{}),
(3,"وبين حي فقير وحي حديث... شارع واحد.","Split view in one scene: a poor neighborhood with old houses next to a modern glass building across a street in Baghdad.",0,{}),
# 4 voices
(4,"وبيت حمودي... مثل ملايين البيوت.","The hero's family home in Baghdad, simple living room, evening, the family sitting.",1,{}),
(4,"حمودي يضرب إيده على الميز ويگول: إحنا شنو ناقصنا؟ عدنا نفط وثروات وشباب وعقول!","The hero angrily hitting the table with his hand at home, the family watching.",1,{"fx":[kw("شنو ناقصنا؟!")],"sfx":"hit"}),
(4,"ليش المواطن بعده يركض حتى ياخذ أبسط حقوقه؟",{},0,R),
(4,"أمه تگول بهدوء: آني ما أريد المستحيل... أريد أطفال المحلة يدرسون بمدارس زينة.","The mother speaking calmly and sadly at home, holding a cup of tea.",1,{}),
(4,"وإذا واحد مرض، يلگى مستشفى يعالجه... وأعيش ببلد أحس بيه بالأمان.",{},0,R),
(4,"وعلي ابن الجيران يدخل ويگول: والله نريد فرصة نشتغل... مو كل أحلامنا تصير نطلع من العراق.","Ali the young neighbor entering the house holding his CV papers, frustrated.",1,{"fx":[kw("نريد فرصة")]}),
(4,"وجدّه يسمع... ويگول: هاي مو شكاوى يا ولدي، هاي أسئلة... وتنتظر جواب من الدولة.","The grandfather listening seriously in his armchair, raising a finger.",1,{}),
# 5 haybah
(5,"بس شنو يعني هيبة الدولة؟","The Iraqi flag waving on a tall pole over Baghdad at sunrise.",0,{"fx":[kw("هيبة الدولة؟")]}),
(5,"مو صورة قائد، ولا خطاب قوي، ولا ساحة مليانة.","An empty podium with microphones in an empty square at dawn.",0,{}),
(5,"الهيبة تبدي لما المواطن يحس إن القانون يحميه... مو يخوّفه.","An Iraqi policeman helping an old man cross a street politely, Baghdad.",2,{}),
(5,"لما يراجع دائرة حكومية ويخلص معاملته بيوم... بلا واسطة، وبلا رشوة.","A clean modern government office with an Iraqi employee smiling and serving a citizen at a counter.",2,{"fx":[kw("بلا واسطة… بلا رشوة")]}),
(5,"لما الحدود محمية، والسلاح بس بيد الدولة.","Iraqi army soldiers guarding a desert border post at sunset, Iraqi flag.",2,{"fx":[kw("السلاح بيد الدولة")]}),
(5,"والقانون ينطبق على الكل... على الكبير قبل الصغير.","A courtroom in Iraq with a judge, scales of justice, serious atmosphere.",2,{}),
(5,"وعلي يگول: نريد نشوف الدولة بكل مكان... مو بس وقت الانتخابات!","Ali speaking passionately on a Baghdad street with election posters peeling off the wall behind him.",1,{}),
# 6 saddam
(6,"ويا ظهور الزيدي... بدت مقارنات بالسوشيال ميديا.","Close-up of a phone screen in a hand scrolling social media comments with many reactions, dark room.",0,{}),
(6,"ناس گالوا: صورته تذكّرنا بصدام... بالقائد القوي.","Old black and white archive-style photos of 1980s Baghdad scattered on a table under a lamp.",0,{}),
(6,"وناس رفضوا... وگالوا ما ينحكم على أحد من شكله.","Two Iraqi young men arguing politely in a cafe over phones, tea glasses on the table.",2,{}),
(6,"بس التاريخ لازم نشوفه كامل... عهد صدام بيه حروب طويلة، وقمع، وحصار جوّع الناس سنين.","Old ruined buildings and an empty market in 1990s Iraq, sepia tones, sad atmosphere.",0,{"fx":[kw("حروب… قمع… حصار")]}),
(6,"ملايين عوايل خسرت ولد، لو أب، لو بيت.","A row of old framed portraits of young men on a wall in an Iraqi home, candles, sorrow.",0,{}),
(6,"فالسؤال الحقيقي مو: هل يشبه صدام؟","Close-up of an old mirror reflecting an empty chair, dramatic shadows.",0,{}),
(6,"السؤال: نگدر نبني دولة قوية... تحترم شعبها وقانونها، وما ترجع لأخطاء الماضي؟","The Freedom Monument in Baghdad at dawn, symbolic, birds flying.",0,{"fx":[kw("قوة الدولة… لو قوة الأشخاص؟")]}),
# 7 test
(7,"والاختبار الحقيقي ما يبدي بالوعود... يبدي بالنتايج.","A big wall calendar with pages flying off, an office in Baghdad, symbolizing time passing.",0,{}),
(7,"أول ملف: الفساد والمال العام.","Stacks of money and documents on a desk under a spotlight, investigators' hands.",0,{}),
(7,"ثاني ملف: السلاح المنفلت.","Confiscated weapons laid out in rows on a table in a police storage room.",0,{}),
(7,"ثالث ملف: الكهرباء والخدمات.","New electric power lines and towers being installed in the Iraqi desert at sunset.",0,{}),
(7,"وبعدها: شغل للشباب، ومدارس وجامعات، ومستشفيات.","Young Iraqi workers in helmets at a construction site, sunny.",2,{}),
(7,"واقتصاد ما يعتمد بس على النفط... وزراعة وصناعة ترجع تعيش.","An old Iraqi factory being renovated, workers repairing machines.",2,{"fx":[kw("مو بس نفط")]}),
(7,"وعلاقات زينة ويا الدول... بس القرار يبقى عراقي.","Iraqi diplomats shaking hands at an international meeting table with flags.",2,{}),
(7,"علي يسأل حمودي: إذا الحكومة نجحت، شنو يتغير بحياتنا؟","Ali and the hero sitting on a Baghdad riverside wall at sunset talking.",1,{}),
(7,"وحمودي يگله: راح نعرف من الكهرباء، ومن الشغل، ومن المستشفى... مو من الكلام.",{},0,R),
(7,"وجدّه يكمل: والنجاح يحتاج خطة، ورقابة، وشفافية... وصبر سنين.","The grandfather standing with the two young men by the river, pointing to the city.",1,{}),
(7,"بس شنو لو... الوعود صارت حقيقة؟ شنو لو العراقيين صاروا صدگ... إيد وحدة؟","The hero closing his eyes and imagining, golden light starting to glow around him at dusk.",1,{"fx":[kw("شنو لو…؟")],"sfx":"whoosh"}),
# 8 2035 baghdad
(8,"خلّي نغمّض عيوننا... ونطير عشر سنين لگدّام.","A magical golden light transition over the Tigris river, the city transforming.",0,{}),
(8,"سنة ألفين وخمسة وثلاثين.","A breathtaking aerial view of a futuristic Baghdad skyline with modern skyscrapers along the Tigris at sunrise.",0,{"hud":"day","day":"٢٠٣٥"}),
(8,"تخيّلوا بغداد... ناطحات سحاب على دجلة، وجسور حديثة، وحدايق تمتد على الضفاف.","Modern elegant bridges over the Tigris in futuristic Baghdad with lush green riverside parks.",0,{}),
(8,"شوارع نظيفة، ومترو يمشي تحت الأرض، وما اكو زحمة.","A clean modern metro train arriving at a bright station in futuristic Baghdad.",2,{}),
(8,"وحمودي، صار عمره بالأربعين، يمشي ويا ولده بالحديقة.","The hero at age 40, slightly grey hair, walking with his young son in a beautiful green park in futuristic Baghdad.",1,{}),
(8,"وولده يسأله: بابا، صدگ قبل جانت الكهرباء تنگطع؟ ويضحك... كأنها حكاية من زمان.",{},0,R),
(8,"والسياح... من كل العالم، يجون يشوفون بابل وأور والزقورة.","Tourists from around the world visiting the restored ancient ziggurat of Ur with a modern visitor center.",2,{}),
# 9 economy
(9,"تخيّلوا اقتصاد... ما يعتمد بس على النفط.","A modern Iraqi factory assembly line with robots building cars, bright and clean.",0,{"fx":[kw("اقتصاد جديد")]}),
(9,"مصانع سيارات ومعدات... صنع بالعراق.","Brand new cars lined up outside a modern factory in Iraq, workers celebrating.",2,{"fx":[kw("صنع في العراق")]}),
(9,"وشركات تكنولوجيا، وشباب عراقيين يسوّون تطبيقات يستخدمها العالم.","Young Iraqi tech workers in a bright modern startup office with screens, smiling.",2,{}),
(9,"وعلي... اللي جان يدوّر شغل، صار عنده شركته، وبيها مية موظف.","Ali older, confident, in a suit in his own modern office with a team of employees.",1,{"fx":[cnt(0,100," موظف")]}),
(9,"ويگول للشباب الجداد: لا تطلعون... البلد يحتاجكم.",{},0,R),
# 10 agriculture
(10,"والأرض... ترجع خضرة.","Vast green wheat fields in Iraq under a blue sky, modern irrigation pivots.",0,{}),
(10,"حقول قمح تمتد لآخر النظر، وأنظمة ري حديثة توفّر الماي.","Modern drip irrigation pipes in an Iraqi farm with green crops and date palms.",0,{}),
(10,"والتمر العراقي... يرجع الأول بالعالم.","Workers packing high-quality Iraqi dates into boxes for export in a modern facility.",2,{}),
(10,"وجدّ حمودي، رغم عمره، يگعد بالبستان ويگول: أخيراً... رجعت الأرض تعطي.","The grandfather, very old now, sitting happily in a lush green orchard of palms, smiling.",1,{}),
(10,"بدل ما نستورد كلشي... صرنا نصدّر للعالم.","Cargo ships at a modern Iraqi port loading containers, sunny.",0,{"fx":[kw("نصدّر للعالم")]}),
# 11 edu health security
(11,"والجامعات... مختبرات حديثة، وباحثين عراقيين ينشرون للعالم.","A modern Iraqi university laboratory with young researchers in white coats.",2,{}),
(11,"والمدارس... صفوف نظيفة، وأطفال يتعلمون بفرح.","Happy Iraqi children in a bright modern classroom with tablets and a smiling teacher.",2,{}),
(11,"وأم حمودي... تشوف حفيدها بمدرسة جنت تحلم بيها.","The mother, older, watching proudly through a classroom window as her grandson learns.",1,{}),
(11,"والمستشفيات... بمستوى عالمي، والمريض ما يحتاج يسافر برّا حتى يتعالج.","A modern world-class hospital in Baghdad with Iraqi doctors and advanced equipment.",2,{}),
(11,"والأمن... مؤسسات محترفة، والقانون فوق الكل.","Professional modern Iraqi police officers in a clean city, citizens walking calmly at night.",2,{}),
(11,"والمواطن ما يخاف من القانون... يلگى بيه حمايته.","Families having a picnic at night by the Tigris in futuristic Baghdad, safe and joyful.",2,{"fx":[kw("القانون يحمي الكل")]}),
# 12 region
(12,"وشنو لو العراق صار من أقوى اقتصادات الشرق الأوسط؟","A grand international economic conference in a modern Baghdad hall with many flags.",2,{}),
(12,"مطارات حديثة، ومؤتمرات عالمية، واستثمار يجي من كل مكان.","A stunning modern airport terminal in Baghdad with planes outside at sunset.",0,{}),
(12,"وعلي يصيح من فرحته: هذا العراق اللي نريده! نريد نرفع راسنا ببلدنا!","Ali shouting joyfully with raised arms on a rooftop overlooking futuristic Baghdad at sunset.",1,{"fx":[kw("نرفع راسنا!")],"sfx":"boom"}),
(12,"مو مستحيل... بس يحتاج شغل حقيقي، وإصلاح يستمر سنين.","Futuristic Baghdad at golden hour with the Tigris shining, epic wide view.",0,{}),
# 13 what if not
(13,"بس... الأحلام وحدها ما تبني دول.","The hero opening his eyes back in present-day Baghdad, dusty street, the golden light fading.",1,{"sfx":"boom"}),
(13,"شنو لو الفساد بقى؟ شنو لو الإصلاح وگف؟","A Baghdad street at dusk with piles of trash and broken streetlights.",0,{"fx":[kw("شنو لو ما تحقق؟")]}),
(13,"شنو لو بقينا نعيش على النفط وحده... والوعود تخلص ويا الخطابات؟","Old rusted pipes and a lonely oil pump in the desert at dusk, grey sky.",0,{}),
(13,"حمودي يگول بصوت تعبان: تعبنا من الانتظار... نريد نشوف التغيير بعيوننا، ونعيش بكرامة.","The hero sitting tired on the curb of a busy Baghdad street, looking at the traffic.",1,{}),
(13,"المستقبل مو مضمون... وما يصنعه شخص واحد.","The hero standing up and looking at many different Iraqi people passing by on the street.",1,{}),
(13,"يصنعه القرار، والمؤسسات، والشغل، والمحاسبة... ويصنعه الناس لما يصيرون إيد وحدة.","Many Iraqi hands of different people joining together on top of each other, Iraqi flag background.",2,{"fx":[kw("إيد وحدة")]}),
# 14 ending
(14,"هذا هو العراق... أرض الحضارات، وبلد الخيرات.","The ancient ziggurat of Ur at sunset, majestic.",0,{}),
(14,"ووطن ملايين... بعدهم يآمنون إن باچر يگدر يكون أحسن.","Iraqi children laughing and running with a big Iraqi flag along the Tigris riverbank at sunset.",2,{}),
(14,"يمكن الزيدي عنده فرصة لبداية جديدة... بس الحكم ما تصنعه الكلمات، يصنعه اللي يصير على الأرض.","Tahrir Square in daylight with ordinary life, people walking, the Freedom Monument.",2,{}),
(14,"والجواب ما تكتبه الكاميرات... يكتبه المستقبل.","A cinematic aerial view of Baghdad at night with the Tigris shining and city lights.",0,{}),
(14,"وانتم؟ شلون تتخيلون عراق ألفين وخمسة وثلاثين؟ اكتبوها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out=[]
for p,vo,img,ch,ex in S:
    if isinstance(img,dict): img=""
    d={"vo":vo,"img":img,"part":p}
    fut = p in (8,9,10,11,12)
    if img:
        if ch==1: d["prompt"]=C+FAM+img+(FUT if fut else BG)
        elif ch==2: d["prompt"]=C+img+(FUT if fut else BG)
        elif ch==3: d["prompt"]=C+LEAD+img+BG
        else: d["prompt"]=img+(NOF if fut else NO)
    d.update(ex); out.append(d)
json.dump(out,open('script.json','w'),ensure_ascii=False,indent=1)
open('vo.txt','w').write('\n\n'.join(x['vo'] for x in out)+'\n')
print(len(out),sum(len(x['vo']) for x in out),sum(1 for x in out if x.get('prompt')))
