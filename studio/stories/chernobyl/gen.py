import json
G = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, "
 "thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, "
 "detailed flat-shaded cartoon clothes and chunky cartoon shoes, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
SOV = "Soviet Union in 1986: nuclear plant workers in white coats and white caps, firefighters in heavy canvas uniforms and helmets, a 1980s Soviet control room with grey panels and many dials. "
POST = " Historically accurate 1986. Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
NOCH = " Cinematic, photorealistic, historically accurate, 16:9, no readable text, no logos, no people."
S = [
(1,"تخيّل... الساعة وحدة ونص بالليل، والمدينة كلها نايمة. وفجأة... انفجار يهز الأرض.","A huge nuclear power plant at night with a sudden bright explosion lighting the sky.",0,{}),
(1,"وبالسما ضو أزرق غريب، والناس واگفين بالبلكونات يباوعون... وما يدرون إن الموت بالهوا.","People standing on apartment balconies at night watching a strange blue glow in the distance.",1,{}),
(1,"تشيرنوبل... الليلة اللي احترگت بيها الدنيا.","",0,{"hud":"title","sfx":"boom"}),
(1,"أخطر كارثة نووية بالتاريخ... شلون صارت؟ ومنو اللي أنقذ أوروبا؟ هاي قصة حقيقية.","An abandoned Ferris wheel in a ghost town under a grey sky, silent.",0,{}),
(2,"ستة وعشرين نيسان، ألف وتسعمية وستة وثمانين... الاتحاد السوفيتي، بأوكرانيا.","The Chernobyl nuclear power plant on a calm spring day in 1986, cooling towers and blocks.",0,{"hud":"day","day":"١٩٨٦م"}),
(2,"محطة تشيرنوبل النووية... وقربها مدينة جديدة وحلوة اسمها بريبيات، بيها خمسين ألف إنسان.","A modern Soviet city with apartment blocks, parks and families walking, 1986.",1,{}),
(2,"بهديك الليلة، المهندسين جانوا يسوّون تجربة على المفاعل الرابع... تجربة أمان.","Engineers in white coats in the reactor control room preparing a test, focused.",1,{}),
(2,"بس التجربة تأخرت ساعات... والفريق الليلي ما جان مستعد إلها زين.","A tired night-shift engineer rubbing his eyes in front of a control panel full of dials.",1,{}),
(3,"خففوا طاقة المفاعل لدرجة خطرة... وطفّوا أنظمة الأمان حتى تكمل التجربة.","Close-up of hands switching off safety switches on a 1980s control panel.",1,{}),
(3,"والمفاعل نفسه بيه عيب بالتصميم... محد گالهم عليه.","A technical diagram of reactor control rods inside a dark reactor core, ominous glow.",0,{}),
(3,"الساعة وحدة وثلث... الطاقة صعدت مرة وحدة، بسرعة جنونية.","A control panel needle jumping into the red zone, warning lights flashing.",0,{}),
(3,"واحد من المهندسين ضغط زر الطوارئ... بس فات الوقت.","An engineer slamming a big red emergency button, alarm lights all around.",1,{}),
(4,"انفجاران... وغطا المفاعل، وزنه ألف طن، طار بالهوا مثل الورقة.","The reactor building exploding, a massive concrete lid flying up in fire and smoke.",0,{}),
(4,"والنار طلعت، ودخان مشع صعد للسما... أكثر من أربعمية مرة من قنبلة هيروشيما.","A column of glowing smoke rising from the destroyed reactor into the night sky.",0,{}),
(4,"وبغرفة التحكم... المسؤولين ما صدقوا. گالوا: المفاعل سليم، بس الخزان انفجر.","Shocked officials in the control room arguing, one shaking his head in denial.",1,{}),
(4,"وجهاز قياس الإشعاع وگف على أعلى رقم عنده... لأن الإشعاع جان أكبر من قدرته.","Close-up of an old Soviet radiation meter with its needle stuck at maximum.",0,{}),
(5,"وصلوا رجال الإطفاء بدقايق... بدون أي حماية، بس بدلات القماش.","Firefighters in canvas uniforms jumping out of red fire trucks near the burning reactor.",1,{}),
(5,"صعدوا فوق السطح يطفون النار... ومحد گالهم إنهم دا يمشون على قطع مشعة.","Firefighters on the roof spraying water at fires among glowing debris at night.",1,{}),
(5,"بعد ساعة، صاروا يتقيأون... ووجوههم احمرت، كأنها محروقة بالشمس.","A firefighter kneeling on the ground, sick, while his comrade holds his shoulder.",1,{}),
(5,"وأغلبهم... ماتوا بالأسابيع اللي بعدها. بس النار انطفت.","A row of firefighter helmets placed on a bench in a quiet hospital corridor.",0,{}),
(6,"وبالصبح... بريبيات صحت عادي. الأطفال بالمدارس، وأعراس، والناس يتمشون.","Children walking to school in Pripyat on a sunny morning, unaware of danger.",1,{}),
(6,"والحكومة ساكتة... ما گالت للناس أي شي. يوم كامل، والناس يتنفسون الإشعاع.","Soviet officials in a closed meeting room smoking and talking quietly.",1,{}),
(6,"وباليوم الثاني... جت مئات الباصات. گالولهم: خذوا أغراض لثلاث أيام بس.","Hundreds of buses lined up on a city street with families carrying small bags.",1,{}),
(6,"طلعوا الناس... وما رجعوا أبد. خمسين ألف إنسان تركوا بيوتهم بساعات.","A long line of buses leaving the city, a woman looking back through the window.",1,{}),
(7,"وبعد يومين، بالسويد... محطة نووية بعيدة ألف كيلومتر، صفّرت إنذاراتها.","A Swedish nuclear plant worker setting off a radiation alarm at the entrance gate.",1,{}),
(7,"فحصوا... ولگوا الإشعاع جاي من الاتحاد السوفيتي. وهنا العالم كله عرف.","Scientists in Sweden looking at a weather map showing wind coming from the east.",3,{}),
(7,"والسوفييت اضطروا يعترفون... بخبر قصير بالتلفزيون، عشرين ثانية بس.","A 1980s Soviet TV news anchor reading a short announcement in a studio.",1,{}),
(7,"بس الكارثة الحقيقية... جانت بعدها جاية.","Dark clouds over the damaged reactor, an ominous red glow inside.",0,{}),
(8,"لگوا إن المفاعل بعده يحترگ... وتحته مسبح مي ضخم.","Underground flooded basement corridors beneath the reactor, dark water reflecting light.",0,{}),
(8,"إذا الحمم النووية وصلت للمي... انفجار ثاني، أكبر بكثير، يمكن يخلي نص أوروبا ما ينسكن.","A glowing lava-like nuclear mass slowly creeping down a concrete corridor.",0,{}),
(8,"لازم أحد ينزل بالمي، بالظلام، ويفتح الصمامات حتى تفرغ... ومحد يدري إذا يرجع.","Three men in rubber suits looking at a dark flooded tunnel entrance, flashlights in hand.",1,{}),
(8,"وتطوعوا ثلاث رجال... مهندسين عاديين. نزلوا، ولگوا الصمامات، وفتحوها.","Three men wading through dark waist-deep water in a tunnel, flashlights shining.",1,{}),
(9,"والكل يتوقع يموتون بأيام... بس اثنين منهم عاشوا لسنين طويلة بعدها.","Three men in rubber suits walking out of a tunnel into daylight, exhausted but alive.",1,{}),
(9,"وبعدهم جوا مئات الآلاف... سمّوهم المصفّين.","Thousands of workers in protective suits and masks gathering near the plant.",1,{}),
(9,"عمال المناجم حفروا نفق تحت المفاعل... بالحر، وبدون ملابس، لأن الحر لا يُطاق.","Coal miners digging a tunnel underground in extreme heat, sweaty, lit by headlamps.",1,{}),
(9,"والروبوتات خربت من الإشعاع على السطح... فدزّوا بشر. كل واحد عنده تسعين ثانية بس.","Men in heavy lead aprons shoveling radioactive debris on a rooftop, racing against time.",1,{}),
(10,"تسعين ثانية... يرمي كم كرك من الركام، ويركض. وهاي كانت حصته من الإشعاع لكل حياته.","A worker running back from the roof edge after throwing debris, a supervisor holding a stopwatch.",1,{}),
(10,"وبنوا تابوت كونكريت ضخم فوق المفاعل... حتى يدفنون الوحش.","A giant concrete sarcophagus being built over the destroyed reactor with cranes.",0,{}),
(10,"وسيّجوا منطقة ثلاثين كيلومتر حوالين المحطة... ممنوع أي إنسان يسكن بيها.","A rusty fence with radiation warning signs at the edge of a forest exclusion zone.",0,{}),
(10,"بريبيات صارت مدينة أشباح... الدمى بالصفوف، والصحون على الميز، والساعات واگفة.","An abandoned classroom in Pripyat with dusty desks, an old doll and gas masks on the floor.",0,{}),
(11,"رسمياً، ماتوا واحد وثلاثين إنسان بالأيام الأولى... بس آلاف غيرهم مرضوا بالسنين اللي بعدها.","A quiet memorial with flowers and candles in front of a monument at dusk.",0,{}),
(11,"والغريب... إن الطبيعة رجعت. ذياب، وخيول، وغزلان، تعيش هسه بالمدينة المهجورة.","Wild horses and deer walking through overgrown empty streets of a ghost town.",0,{}),
(11,"وبسنة ألفين وستطعش، غطوا التابوت القديم بقبة حديد عملاقة... حتى تحمي العالم مية سنة لگدام.","A gigantic steel arch structure sliding over the old reactor building, sunny day.",0,{}),
(11,"وصارت تشيرنوبل درس للعالم كله: الكذب ممكن يكون أخطر من أي انفجار.","A dramatic view of the plant behind the new giant arch at sunset, birds flying.",0,{}),
(12,"رجال الإطفاء، والغطاسين الثلاثة، وعمال المناجم... ناس عاديين، أنقذوا ملايين ما يعرفوهم.","A group of tired workers and firefighters standing together, looking at the sunrise.",1,{}),
(12,"واليوم، أكو سياح يزورون المنطقة... يمشون بنفس الشوارع، وبإيدهم جهاز يقيس الإشعاع، ويطگطگ كل ما يقربون.","Tourists with a guide holding a Geiger counter walking through an abandoned street of Pripyat.",3,{}),
(12,"بس بعض الأماكن هناك... راح تبقى خطرة عشرين ألف سنة. يعني أطول من كل تاريخ البشر المكتوب.","Close-up of a rusty radiation warning sign on a dark misty forest path.",0,{}),
(12,"وانت؟ لو گالولك: انزل للمي المشع حتى تنقذ الملايين... تنزل، لو ترفض؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out = []
for p, vo, img, ch, ex in S:
    d = {"vo": vo, "img": img, "part": p}
    if img:
        if ch == 1: d["prompt"] = G + SOV + img + POST
        elif ch == 3: d["prompt"] = G + img + " Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
        else: d["prompt"] = img + NOCH
    d.update(ex); out.append(d)
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
print(len(out), sum(len(x['vo']) for x in out))
