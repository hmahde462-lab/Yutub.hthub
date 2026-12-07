import sys; sys.path.insert(0, '../rawatib1')
from gen_common import *
SCH = SCHOOL
S = [
(1, "بالجزء الأول... الرواتب وگفت، والدفتر ثخن، والمولدة انگطعت، وأم حمودي باعت محبسها.", "The family sitting in a cold dark living room around a single candle, wrapped in blankets, sad.", ['hamoudi', 'umm', 'grandpa', 'zainab'], {"bg": NIGHT}),
(1, "وجد حمودي... دوايته خلصت، وحمودي ما بجيبه شي.", "The grandfather lying weak on a mattress on the floor, Hamoudi sitting beside him holding his hand, candle light.", ['grandpa', 'hamoudi'], {"bg": NIGHT, "sfx": "heart"}),
(1, "خل نشوف... شلون راح يطلعون منها.", "", [], {"hud": "title", "title": ["الرواتب انگطعت", "الجزء الثاني", "شلون يطلعون منها؟"], "sfx": "boom"}),
# day 46
(2, "اليوم السادس والأربعين... بالفجر، دگّ الباب.", "An old metal house door in a Baghdad alley at cold foggy dawn.", [], {**day("٤٦"), "sfx": "knock"}),
(2, "حمودي! سمعت عن جدّك... خذ، هاي دوايته. ابني صيدلي ولگاها.", "Abu Ali at the door at dawn holding out a small medicine box to Hamoudi.", ['abuali', 'hamoudi'], {**ch("abuali", "Say it warm and caring, a bit out of breath"), "bg": DAWN}),
(2, "عمّي أبو علي... بس انت هم ما عندك راتب!", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it moved, surprised")}),
(2, "اليوم إلك، وباچر إلي... هيچ المحلّة.", {}, ['abuali'], {**R, **ch("abuali", "Say it warm and simple, smiling")}),
(2, "وحمودي... فهم شي ما جان يعرفه.", "Hamoudi standing at the door holding the medicine box, looking at it thoughtfully, Abu Ali walking away in the fog.", ['hamoudi', 'abuali'], {"bg": DAWN}),
(2, "الله يخلّي أبو علي... شفت يا حمودي؟ الدنيا بعدها بخير.", "The grandfather sitting up on his mattress taking a pill with a glass of water, smiling weakly at Hamoudi.", ['grandpa', 'hamoudi'], {**ch("grandpa", "Say it weak but grateful, smiling"), "bg": HOME}),
# day 50
(3, "اليوم الخمسين... أم حمودي طبخت لبلبي، بآخر كيلو حمّص بالبيت.", "The mother cooking chickpeas in a big steaming pot on an old gas stove.", ['umm'], {**day("٥٠"), "bg": KIT}),
(3, "ماما... هذا أطيب لبلبي بالدنيا!", "Zainab eating a steaming bowl of chickpeas happily on the floor, cheeks full.", ['zainab'], {**ch("zainab", "Say it happy with her mouth full"), "bg": KIT}),
(3, "يمّه! إذا احنا نحبّه هيچ، الناس هم تحبّه! خل نبيعه!", "Hamoudi jumping up excited in the kitchen holding a bowl, a big idea on his face.", ['hamoudi', 'umm'], {**ch("hamoudi", "Say it excited, sudden idea"), "bg": KIT}),
(3, "نبيعه؟ وين؟ وبيش نشتري حمّص؟", {}, ['umm'], {**R, **ch("umm", "Ask it hesitant and doubtful")}),
(3, "حمودي گعد يحسبها: كيلو الحمّص بألفين، ويطلع منه عشرين كاسة... كل كاسة بألف. يعني ربح، حتى لو صغير.", "Hamoudi sitting on the kitchen floor writing numbers on a small paper with a pencil, chickpea sack beside him.", ['hamoudi'], {"bg": KIT, "fx": [cnt(0, 20, " كاسة", 1.2, 1.4)]}),
(3, "وهنا... علي باع موبايله الثاني، وأبو جاسم انطاهم كيس حمّص... وسجّله بالدفتر.", "Ali handing money to Hamoudi while the old grocer carries a big sack of chickpeas to them, laughing.", ['ali', 'hamoudi', 'shop'], {"bg": SHOP}),
(3, "إذا ربحتوا... الدفتر أول واحد ينتظر!", {}, ['shop'], {**R, **ch("shop", "Say it laughing, teasing")}),
# day 52
(4, "اليوم الثاني والخمسين... عربانة قديمة، وجدر كبير، ونار.", "Hamoudi and Ali fixing an old wooden push cart in the alley, a big pot and a small gas burner on it.", ['hamoudi', 'ali'], {**day("٥٢")}),
(4, "وزينب... هم ما رادت تبقى بالبيت.", "Zainab running to the cart carrying a stack of paper cups, smiling.", ['zainab', 'hamoudi'], {}),
(4, "آني أوزّع الكاسات! وأحسب الفلوس هم!", {}, ['zainab'], {**R, **ch("zainab", "Say it proud and excited")}),
(4, "ووگفوا بالبرد گدّام المدرسة، والبخار يطلع من الجدر.", "The wooden cart with a big steaming pot of chickpeas at a school gate on a cold morning, kids in jackets gathering.", ['hamoudi', 'ali', 'crowd'], {"bg": SCH, "snd": [["kids", 0, -26]]}),
(4, "لبلبي حار! بس بألف! والي ما عنده... ياخذ ويدفع بعدين!", "Hamoudi behind the steaming cart calling out happily with a ladle raised, kids crowding.", ['hamoudi', 'crowd'], {**ch("hamoudi", "Call it out loud like a happy street vendor"), "bg": SCH}),
(4, "حمودي! شدتسوّي؟ هيچ نخسر!", "Ali grabbing Hamoudi's arm beside the cart, alarmed.", ['ali', 'hamoudi'], {**ch("ali", "Say it alarmed, whispering loudly"), "bg": SCH}),
(4, "علي... كلنا بنفس الدفتر.", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it calm and kind")}),
(4, "وبأول يوم... الجدر خلص بساعة.", "An empty big pot on the cart, happy kids holding steaming paper cups around it.", ['crowd'], {"bg": SCH, "fx": [cnt(0, 120, " كاسة", 0.6, 1.6)]}),
# day 55
(5, "اليوم الخامس والخمسين... الخبر انتشر بالمحلّة.", "Teachers in coats and neighbors queuing happily at the steaming chickpea cart at the school gate.", ['hamoudi', 'crowd'], {**day("٥٥"), "bg": SCH, "snd": [["crowd", 0, -28]]}),
(5, "المعلّمين يشترون، والجيران يشترون... وكل يوم، ألف وألفين يرجعون لدفتر أبو جاسم.", "Hamoudi handing a few banknotes to the old grocer at his shop counter, both smiling.", ['hamoudi', 'shop'], {"bg": SHOP}),
(5, "وعلي حطّ يمّه چاي... والعربانة صارت مكان تتجمّع بيه المحلّة كل صبح.", "Ali pouring tea from a big kettle into small glasses next to the chickpea cart, neighbors chatting around in the morning.", ['ali', 'hamoudi', 'crowd'], {"bg": SCH}),
(5, "حمودي! صرنا شركة!", {}, ['ali'], {**R, **ch("ali", "Say it laughing, proud")}),
# day 60
(5, "اليوم الستين... بس مو كلشي حلو.", "A municipality pickup truck stopping next to the chickpea cart in front of the school.", ['crowd'], {**day("٦٠"), "bg": SCH, "sfx": "hit"}),
(5, "شيلها! ممنوع العربانة هنا بلا إجازة... لو نصادرها!", "The municipality officer pointing at the chickpea cart with his clipboard, strict.", ['official', 'hamoudi'], {**ch("official", "Say it strict and loud, bureaucratic"), "bg": SCH}),
(5, "عمّي، آني ما دا أبوگ... دا أطعم ناس ما عدها!", {}, ['hamoudi'], {**R, **ch("hamoudi", "Say it pleading, honest")}),
(5, "وهنا... طلعت مديرة المدرسة، وگالت: خلّوه جوّة الساحة... نص الأطفال يجون بلا ريوگ.", "A school principal woman in a navy headscarf and long coat coming out of the gate, gesturing kindly to bring the cart inside the courtyard.", ['official', 'hamoudi'], {"bg": SCH}),
(5, "والموظف... سكت، وأخذ كاسة لبلبي.", "The municipality officer quietly holding a steaming cup of chickpeas, half smiling, Hamoudi smiling back.", ['official', 'hamoudi'], {"bg": SCH}),
# day 65
(6, "اليوم الخامس والستين... وگف گدّام العربانة واحد يعرفه زين.", "The construction foreman, looking thin and tired with a worn jacket, standing shyly in front of the chickpea cart.", ['foreman', 'hamoudi'], {**day("٦٥"), "bg": SCH, "sfx": "hit"}),
(6, "المقاول! اللي أكل يوميته.", {}, ['foreman'], {**R}),
(6, "حمودي... آني هم صاحب الشغل ما انطاني فلوسي. والله ما جنت أبوگك... سامحني.", {}, ['foreman'], {**R, **ch("foreman", "Say it ashamed and quiet, broken")}),
(6, "خذ... الكاسة الأولى عليّ. بس اليومية، ترجعها لمن ينزل الراتب.", "Hamoudi handing a steaming cup of chickpeas to the ashamed foreman, small smile.", ['hamoudi', 'foreman'], {**ch("hamoudi", "Say it calm, forgiving but firm"), "bg": SCH}),
# day 70
(6, "اليوم السبعين... الفكرة كبرت.", "Neighbors gathering in the mosque courtyard in the evening, curious.", ['crowd'], {**day("٧٠"), "bg": MOSQUE}),
(6, "حجي كاظم فتح صندوگ للمحلّة بالجامع: الي عنده يحط، والي ما عنده ياخذ.", "The old mosque caretaker standing next to a wooden box while neighbors drop money and food bags into it.", ['kadhim', 'crowd'], {"bg": MOSQUE, "snd": [["crowd", 0, -26]]}),
(6, "محد ينام جوعان بمحلّتنا... هاي أمانة برگبتنا كلنا.", {}, ['kadhim'], {**R, **ch("kadhim", "Say it slow, wise and warm")}),
(6, "وصاحب المولدة... رجّع الخط، وگال: ادفعوا لمن ينزل الراتب.", "The generator owner reconnecting a power cable on a pole in the alley, the mother watching from the door.", ['gen', 'umm'], {}),
(6, "آني هم عندي جهال... بس ما أخلّي بيت بالظلمة بهالبرد.", {}, ['gen'], {**R, **ch("gen", "Say it gruff but softer, a bit ashamed")}),
(6, "وبالليل... الضوّة رجعت، والصوبة اشتغلت.", "The family sitting warm around a glowing kerosene heater, lights on, smiling.", ['hamoudi', 'umm', 'grandpa', 'zainab'], {"bg": HOME}),
(6, "ماما! دافية!", "Zainab spreading her hands in front of the glowing heater, laughing.", ['zainab'], {**ch("zainab", "Say it with pure joy"), "bg": HOME}),
# day 90
(7, "اليوم التسعين... رنّ موبايل أم حمودي.", "The mother in the kitchen looking at her phone screen, eyes wide.", ['umm'], {**day("٩٠"), "bg": KIT, "sfx": "sms"}),
(7, "حمودي! نزل الراتب! نزل!", {}, ['umm'], {**R, **ch("umm", "Shout it crying with joy")}),
(7, "وأول مكان راحوله... مو السوق. راحوا لأبو جاسم.", "Hamoudi and his mother walking into the small grocery shop, smiling.", ['hamoudi', 'umm', 'shop'], {"bg": SHOP}),
(7, "وسدّوا الدفتر.", "The old grocer drawing a line across a page in the thick worn debt notebook, smiling, close-up.", ['shop'], {"bg": SHOP}),
(7, "والله... هذا أول حساب ينسد بالدفتر هالشهر.", {}, ['shop'], {**R, **ch("shop", "Say it moved and happy")}),
(7, "عمّي... والعربانة باقية. الراتب زين، بس ما نرجع نعيش عليه بس.", "Hamoudi at the steaming chickpea cart in the alley at sunset, confident smile.", ['hamoudi'], {**ch("hamoudi", "Say it confident and mature")}),
(7, "هسه صرت رجّال يا حمودي... الراتب ينگطع، بس الجيران ما ينگطعون.", "The grandfather, healthy again, patting Hamoudi's shoulder proudly next to the cart.", ['grandpa', 'hamoudi'], {**ch("grandpa", "Say it proud and emotional, slow")}),
# reality
(8, "وهاي قصة خيال... بس أكثر من تسعين بالمية من فلوس دولة العراق تجي من النفط. وإذا نزل سعره، الرواتب تتأثر.", "Oil field flare stacks burning at dusk in southern Iraq desert, pipelines.", [], {"fx": [kw("٩٠٪ من النفط")]}),
(8, "وبسنة ألفين وعشرين، لما انهار سعر النفط، الرواتب فعلاً تأخّرت... وموظفين بإقليم كردستان تأخّرت رواتبهم شهور، أكثر من مرة.", "A long queue of people in winter jackets in front of a closed bank door on a grey day.", ['crowd'], {"bg": STREET, "fx": [kw("٢٠٢٠")]}),
(8, "والخبراء يگولون: البلد اللي كل شي بيه معلّگ براتب الدولة... أي هزّة بالنفط، توگّف حياة ملايين.", "A wide view of Baghdad at dusk in winter with the Tigris river and city lights turning on.", [], {}),
(8, "وسؤالي إلكم: لو راتبكم انگطع ثلاث شهور... شلون تدبّرون؟ اكتبولي بالتعليقات.", "Hamoudi facing the camera on a rooftop in winter evening, thinking pose, smiling.", ['hamoudi'], {"bg": ROOF}),
(8, "وبالحلقة الجاية... ورطة جديدة لحمودي!", "", [], {"hud": "black", "end": ["الحلقة الجاية...", "ورطة جديدة لحمودي!"], "sfx": "boom"}),
]
build(S, 'rawatib2')
