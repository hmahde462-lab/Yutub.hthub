import json
G = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, "
 "thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, "
 "detailed flat-shaded cartoon clothes and chunky cartoon shoes, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
AND = "9th-century Cordoba in al-Andalus: people in long robes, turbans and cloaks, Andalusian arches and courtyards. Abbas ibn Firnas is an older man with a grey beard, a white turban and a dark green robe, curious bright eyes. "
POST = " Historically accurate 9th century al-Andalus. Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
NOCH = " Cinematic, photorealistic, historically accurate, 16:9, no readable text, no logos, no people."
S = [
(1,"تخيّل... رجال عمره فوق الستين، يلبس جناحين من ريش، ويوگف على راس جبل... وكل المدينة تباوعله.","An old bearded man wearing large handmade feathered wings standing on a hilltop, a crowd watching below.",1,{}),
(1,"قبل الأخوين رايت بألف سنة... واحد قرر يطير.","Birds flying over an ancient Andalusian city at sunrise, golden light on domes and minarets.",0,{}),
(1,"عباس بن فرناس... أول واحد حاول يطير.","",0,{"hud":"title","sfx":"boom"}),
(1,"مجنون؟ لو عبقري سبق زمانه؟ هاي قصته، مثل ما وصلتنا من كتب التاريخ.","Old Arabic manuscripts and an ink pot on a wooden desk lit by an oil lamp.",0,{}),
(2,"القرن التاسع... قرطبة، بالأندلس. أكبر وأجمل مدينة بأوروبا كلها.","A panoramic view of 9th century Cordoba with its great mosque, bridge over the river and busy streets.",0,{"hud":"day","day":"٨٧٥م"}),
(2,"شوارعها مبلطة ومضوية بالليل، وبيها مكتبات بيها آلاف الكتب... ولندن وباريس بوقتها جانن قرى طين.","Lantern-lit paved streets of Cordoba at night with people walking past a library full of books.",1,{}),
(2,"وبهاي المدينة، عاش رجال ما يگعد ساكت... اسمه عباس بن فرناس.","Abbas ibn Firnas walking through a busy Cordoba market, looking at everything with curiosity.",1,{}),
(2,"شاعر، وموسيقي، وفلكي، وكيميائي، ومخترع... كل شي يحبه، وكل شي يجربه.","Abbas ibn Firnas in his workshop surrounded by an oud, star charts, glass bottles and tools.",1,{}),
(3,"أول شي سوّاه... لگى طريقة يگص بيها الكريستال الصخري، بعد ما جانوا يدزوه لمصر حتى يگصوه.","Abbas ibn Firnas cutting a clear rock crystal with a small tool in his workshop, sparks of light.",1,{}),
(3,"وسوّى زجاج من الرمل والحجر... وصنع عدسات تكبّر الكلام، حتى يقرون الكتب اللي خطها ناعم.","Abbas ibn Firnas holding a glass lens over a manuscript, the letters looking bigger.",1,{}),
(3,"وصنع ساعة مائية، اسمها الميقاتة... تگلك وقت الصلاة حتى بليالي الغيم.","An elegant brass and copper water clock with flowing water in an Andalusian courtyard.",0,{}),
(3,"وبنى غرفة بالبيت... إذا تدخلها، تشوف النجوم والغيوم، وتسمع رعد، وتشوف برق!","A dark room with a painted starry ceiling, glowing stars and artificial lightning, people amazed inside.",1,{}),
(4,"الناس انبهروا... وبعضهم خافوا، وگالوا: هذا يسوي سحر، ويلعب بالسما! وانحجى عليه بالمجالس، وصار اسمه على كل لسان بقرطبة.","Townspeople whispering and pointing at Abbas ibn Firnas in the street, some scared.",1,{}),
(4,"بس هو ما يهتم... لأن عنده حلم واحد، يشغل باله من زمان: الطيور.","Abbas ibn Firnas sitting on a rooftop watching birds fly across the sunset sky.",1,{}),
(4,"جان يگعد ساعات يباوع على الطيور... شلون تفتح جناحها، وشلون تنزل، وشلون تلف بالهوا.","Close-up of a large bird spreading its wings in slow motion against the blue sky.",0,{}),
(4,"ويرسم، ويحسب، ويجرب... يقيس طول الجناح، ووزن الريشة، وقوة الريح. أسابيع، وأشهر، وسنين... وهو ما يمل.","Abbas ibn Firnas drawing bird wing sketches on parchment by candlelight, many papers around.",1,{}),
(5,"وبعض الكتب تحجي عن قصة قبلها... رجال قفز من فوق منارة، لابس عباية كبيرة مثل المظلة.","A man jumping from a tall minaret wearing a huge flowing cloak like a parachute, crowd below.",1,{}),
(5,"والعباية بطّأت نزوله... ونزل بجروح بسيطة. ويگولون ابن فرناس جان واگف يباوع.","The man landing softly on the ground with his cloak around him, people rushing to him.",1,{}),
(5,"وهنا انولدت الفكرة براسه: إذا القماش يبطّئ الطيحة... الجناح يگدر يطيّر.","Abbas ibn Firnas looking up thoughtfully with a sudden idea, eyes wide, holding a feather.",1,{}),
(5,"وبدا يشتغل على أكبر مشروع بحياته.","A cluttered workshop with a large wooden frame being built, feathers and silk everywhere.",0,{}),
(6,"جاب خشب خفيف، وسوّى منه هيكل... وغطاه بالحرير، ولزگ عليه الريش، ريشة ريشة.","Abbas ibn Firnas gluing feathers one by one onto a big wooden wing frame covered in silk.",1,{}),
(6,"وسوّى جناحين يتحركن ويا إيده... وجربهن بالريح، مرة بعد مرة.","Abbas ibn Firnas testing a feathered wing against the wind in his courtyard, robes flying.",1,{}),
(6,"والناس يضحكون عليه: الشيخ خرّف... يريد يصير طير! وحتى أصدقاؤه گالوله: يا عباس، اترك هالسالفة، راح تموّت نفسك.","A group of men laughing and mocking near the workshop door.",1,{}),
(6,"بس هو جان مصمم... وعمره، حسب الروايات، صار فوق الخمسة وستين.","Close-up of the old Abbas ibn Firnas with determined eyes and a grey beard.",1,{}),
(7,"وبيوم من الأيام... أعلن بالمدينة: تعالوا شوفوني... راح أطير.","A town crier announcing in a crowded Cordoba square, people turning heads in surprise.",1,{}),
(7,"وتجمعت الناس بالمئات، تحت جبل قريب من قرطبة.","Hundreds of people gathering at the foot of a hill outside Cordoba, excited and curious.",1,{}),
(7,"وصعد للقمة... ولبس الجناحين، وربطهن على جسمه زين.","Abbas ibn Firnas on the hilltop strapping the feathered wings to his arms and body.",1,{}),
(7,"الهوا يلعب بالريش... والناس ساكتة. وهو يتنفس... ويباوع لبعيد.","Wind blowing through the feathers of the wings, the old man taking a deep breath at the edge.",1,{}),
(8,"وفجأة... ركض، وقفز!","Abbas ibn Firnas leaping off the hill with his wings spread wide, dramatic low angle.",1,{}),
(8,"والروايات تگول: ما وگع... طار! جناحينه انفتحن، والهوا شاله.","The old man gliding through the air above the valley with spread wings, people looking up amazed.",1,{}),
(8,"ثواني... وبعدين، حسب الروايات، مسافة طويلة، يرفرف ويلف فوگ روس الناس، والكل يصيح: طار! والله طار!","A crowd cheering and pointing at the sky as a winged man glides above them.",1,{}),
(8,"عباس بن فرناس جان يطير... قبل أي إنسان بالتاريخ المكتوب.","Wide cinematic shot of a man with feathered wings gliding over green Andalusian hills at sunset.",1,{}),
(9,"بس جه وقت النزول... وهنا صارت المشكلة.","The winged man descending quickly toward the ground, wings tilting, wind turbulence.",1,{}),
(9,"ما عرف شلون يبطّئ... ونزل بقوة على الگاع، وانضرب ظهره.","The old man crashing onto the ground in a cloud of dust and scattered feathers.",1,{}),
(9,"الناس ركضت عليه... وهو يتوجع، بس يبتسم.","People running toward the injured old man lying among broken wings, worried faces.",1,{}),
(9,"وگال جملة صارت مشهورة: نسيت أسوي ذيل... الطير ينزل على ذيله، وآني ما عندي ذيل.","Abbas ibn Firnas smiling in pain and pointing at a bird landing on its tail feathers.",1,{}),
(10,"تخيّل... بعد ألف سنة، العلماء اكتشفوا إن الذيل فعلاً هو اللي يخلي الطيارة تتوازن وتنزل بأمان.","The tail of a modern airplane in close-up against the sky, elegant and clean.",0,{}),
(10,"ابن فرناس فهمها بعقله... بس ما لحگ يصلحها.","Abbas ibn Firnas resting in bed, a sketch of a wing with a tail next to him.",1,{}),
(10,"ما رجع يطير مرة لخ، لأن ظهره ما رجع مثل قبل... بس ما وقف. عاش بقية حياته يعلّم الطلاب، ويخترع، ويكتب شعر.","The old Abbas ibn Firnas teaching young students in a courtyard, books around them.",1,{}),
(10,"وتوفّى سنة ثمنمية وسبعة وثمانين، بقرطبة.","A quiet Andalusian courtyard at dusk with a fountain and falling orange blossom petals.",0,{}),
(11,"بس قصته ما ماتت... بعد ستمية سنة، دافنشي رسم أجنحة مثل اللي سوّاها.","Old Renaissance sketches of flying machines and wings on parchment with a quill.",0,{}),
(11,"وبعدها جه الأخوين رايت... وطاروا بأول طيارة بمحرك.","An early 1903 biplane taking off over sand dunes, historic moment.",0,{}),
(11,"واليوم... أكو حفرة على سطح القمر اسمها على اسمه: ابن فرناس.","A detailed view of craters on the Moon's surface with Earth rising in the background.",0,{}),
(11,"وأكو جسر بقرطبة باسمه... وتمثال إله بطريق مطار بغداد، لابس جناحينه.","A statue of a man with spread wings on a tall pedestal beside a road, at golden hour.",0,{}),
(12,"ابن فرناس ما طار بعيد... بس فتح الطريق لكل اللي جوا بعده.","A modern passenger airplane flying above the clouds at sunset.",0,{}),
(12,"وعلّمنا إن الفشل مو نهاية... الفشل خطوة. وكل اختراع عظيم بالدنيا، بدا بواحد الناس ضحكت عليه.","A feather slowly falling in golden light, symbolic and calm.",0,{}),
(12,"وكل ما تصعد طيارة، تذكّر إن رجال بقرطبة... حلم قبلك بألف سنة.","A child looking out of an airplane window at the clouds, smiling.",3,{}),
(12,"وانت؟ لو جنت بقرطبة بذاك اليوم... جان ضحكت عليه، لو صفگتله؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out = []
for p, vo, img, ch, ex in S:
    d = {"vo": vo, "img": img, "part": p}
    if img:
        if ch == 1: d["prompt"] = G + AND + img + POST
        elif ch == 3: d["prompt"] = G + img + " Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
        else: d["prompt"] = img + NOCH
    d.update(ex); out.append(d)
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
print(len(out), sum(len(x['vo']) for x in out))
