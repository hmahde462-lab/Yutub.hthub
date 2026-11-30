import json
G = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, "
 "thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, "
 "detailed flat-shaded cartoon clothes and chunky cartoon shoes, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
FR = "Frank is a slim confident teenage boy with neat short black hair and a sly smile, 1960s style. "
POST = " 1960s America, historically styled. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NOCH = " Cinematic, photorealistic, 1960s, 16:9, no readable text, no logos, no people. One single scene, not a collage."
S = [
(1,"تخيّل... ولد عمره ستطعش سنة، يلبس بدلة طيار، ويصعد للطيارة... وهو ما يعرف يسوق حتى سيارة.","Frank as a teen wearing a crisp 1960s airline pilot uniform and cap, walking confidently through a busy airport terminal.",1,{}),
(1,"وبعدها صار دكتور بمستشفى... ومحامي... وكل الناس صدّقوه.","Frank wearing a white doctor coat with a stethoscope in a 1960s hospital corridor, nurses around him.",1,{}),
(1,"فرانك أباگنيل... أشهر نصّاب بالتاريخ.","",0,{"hud":"title","sfx":"boom"}),
(1,"بس انتظر... لأن بآخر القصة، اكو مفاجأة محد يتوقعها. هاي قصة حقيقية.","A dark 1960s office desk with scattered cheques, a pilot cap and a magnifying glass under a desk lamp.",0,{}),
(2,"نيويورك، سنة ألف وتسعمية وأربعة وستين.","A 1960s New York street with yellow cabs and tall buildings at golden hour.",0,{"hud":"day","day":"١٩٦٤م"}),
(2,"فرانك ولد عادي، أبوه عنده محل، وعايش ويا عيلته بهدوء.","Frank as a boy with his parents in a cozy 1960s family living room.",1,{}),
(2,"بس فجأة... أهله تطلّگوا، والمحكمة گالتله: اختار... ويا أبوك لو ويا أمك؟","Frank sitting alone on a bench in a 1960s courthouse hallway, sad, parents arguing in the background.",1,{}),
(2,"فرانك ما گدر يختار... فشال جنطته، وطلع من البيت... وعمره ستطعش سنة.","Frank walking away from a suburban house at dawn carrying a small suitcase.",1,{}),
(3,"بالشارع، اكتشف شغلة مهمة: الناس يصدّقون الملابس... أكثر من الكلام.","Frank standing on a busy city sidewalk watching people in uniforms walk past, thinking.",1,{}),
(3,"شاف طيارين ماشين بالشارع، والناس تبتسملهم وتفتحلهم الطريق... وگال: ليش لا؟","A group of 1960s airline pilots and stewardesses walking through a street, people admiring them, Frank watching from the side.",1,{}),
(3,"فاتصل بشركة طيران، وگال: آني طيار، وبدلتي ضاعت بالغسالة. وين أگدر أشتري وحدة جديدة؟","Frank on a 1960s payphone in a phone booth, talking with a confident grin.",1,{}),
(3,"ودزّوه للخياط... وطلع لابس بدلة طيار حقيقية.","Frank in front of a mirror at a tailor shop trying on a pilot uniform, the tailor measuring his sleeve.",1,{}),
(4,"بهذاك الوقت، اكو قانون بالطيران: أي طيار يگدر يركب ويه أي شركة ببلاش... حتى يرجع لبيته.","Inside a 1960s airliner cabin with passengers and a stewardess serving drinks.",1,{}),
(4,"ففرانك صار يطير ببلاش... مية وخمسين رحلة، لعشرين دولة.","Frank in the cockpit jump seat behind two pilots, clouds visible through the windshield.",1,{}),
(4,"وبيوم، الطيار گاله: تفضل، سوگ انت شوية... فرانك خاف، بس شغّل الطيار الآلي وگعد ساكت.","Frank sitting nervously in the captain seat of a 1960s cockpit, hands hovering over the controls, sweat drop.",1,{"sfx":"whoosh"}),
(4,"وبكل مدينة يوصلها، يصرف شيكات مزورة... بالبنوك والفنادق.","Frank at a hotel front desk handing over a cheque to a smiling clerk, 1960s hotel lobby.",1,{}),
(5,"بس الشيكات تتكشف، فلازم يغيّر شخصيته كل شوية.","A wall covered with different fake ID cards and uniforms in a small motel room.",0,{}),
(5,"بولاية جورجيا، أجّر شقة، وگال للجيران: آني دكتور أطفال.","Frank introducing himself to friendly neighbors in an apartment building hallway in Georgia.",1,{}),
(5,"وجاره جان دكتور حقيقي... وعزمه يشتغل ويّاه بالمستشفى بالليل.","Frank and a real doctor in white coats walking into a hospital at night.",1,{}),
(5,"وفرانك ما يعرف شي بالطب... فكل ما تجي حالة، يگول للممرضة: انتي شنو رأيچ؟ وهي تسوّي الشغل.","Frank in a doctor coat nodding while a nurse treats a child patient in a 1960s hospital room.",1,{}),
(6,"وبعدين صار محامي... وگالوا إنه نجح بامتحان المحاماة بالدراسة بس.","Frank in a suit sitting an exam in a large hall full of desks, studying papers intensely.",1,{}),
(6,"وصار أستاذ بالجامعة، يدرّس طلاب أكبر منه بالعمر.","Frank lecturing in front of a chalkboard to university students in a 1960s classroom.",1,{}),
(6,"وبكل هالفترة، يصرف ملايين الدولارات بشيكات مزوّرة.","A pile of cheques and cash flying in the air above a bank counter.",0,{"sfx":"cash"}),
(6,"بس منو دا يلاحگه؟","A shadowy figure in a trench coat and hat standing under a street lamp in the rain.",0,{}),
(7,"شرطي بمكتب التحقيقات الفيدرالي، الـ FBI... صمّم يلزمه مهما صار.","An FBI agent in a 1960s office with case files, a map with pins and a photo board.",3,{}),
(7,"بس كل مرة يوصل... يلگى فرانك طاير.","FBI agents bursting into an empty hotel room with an open window and curtains blowing.",3,{}),
(7,"وبمرة، الشرطي دخل لغرفة فرانك بالفندق... وفرانك گاله بكل برود: آني من الخدمة السرية، المجرم هرب من الشباك!","Frank in a suit flashing a fake badge at a surprised FBI agent in a hotel room doorway.",1,{}),
(7,"والشرطي صدّقه... وطلع يركض وراه.","An FBI agent running down a hotel corridor while Frank calmly walks the other way.",1,{}),
(8,"بس اللعبة ما تدوم. سنة ألف وتسعمية وتسعة وستين، بفرنسا...","A small French village street in the 1960s with old stone houses.",0,{"hud":"day","day":"١٩٦٩م"}),
(8,"وحدة من صديقاته تعرّفت على صورته... واتصلت بالشرطة.","A young woman looking shocked at a newspaper with a wanted poster, picking up an old phone.",1,{}),
(8,"والشرطة الفرنسية لزمته... وحطّوه بسجن قديم، صغير، وظلم.","French policemen arresting Frank in a small shop, handcuffs.",1,{"sfx":"door"}),
(8,"وبعدها انتقل للسويد... وبعدين لأمريكا، وانحكم اثنعش سنة.","Frank in a gray prison uniform behind bars, looking down, dim cell.",1,{}),
(9,"وهنا... الحكومة سوّت شي غريب.","An FBI building exterior in Washington at dusk.",0,{}),
(9,"بعد خمس سنين بالسجن، گالوله: انت تعرف كل حيل التزوير... تعال اشتغل ويّانه.","Two FBI agents offering Frank a deal at a table in a prison visiting room.",1,{}),
(9,"وطلع من السجن... وصار يعلّم البنوك والشرطة شلون يكشفون المزوّرين.","Frank as an adult in a suit teaching bankers about fake cheques at a training seminar.",3,{}),
(9,"وصار غني ومشهور... وكتب كتاب عن حياته، وهوليوود سوّت عنه فيلم.","A movie theater marquee lit up at night with a crowd outside, glamorous 1990s premiere vibe.",0,{}),
(10,"لهنا القصة حلوة... بس هسه تجي المفاجأة.","A spotlight on an empty stage with a single chair, dramatic mood.",0,{"sfx":"boom"}),
(10,"سنة ألفين وعشرين، باحث اسمه آلن لوگن قرر يتأكد من القصة... من الأوراق الحقيقية.","A researcher in a library surrounded by old newspapers and archive boxes, reading with a lamp.",3,{}),
(10,"وگلب الأرشيف، والجرايد القديمة، وسجلات السجون... واكتشف شي صدم الكل.","Close-up of old yellowed newspaper archives and prison records spread on a table.",0,{}),
(10,"بنفس الفترة اللي فرانك يگول بيها جان طيار ودكتور... جان بالسجن بأمريكا!","Split scene: left a pilot cap on a cockpit seat, right an empty 1960s prison cell with bars.",0,{}),
(11,"والمستشفى؟ ماكو أي سجل إنه اشتغل بيه. والمحاماة؟ ماكو أي دليل.","An old hospital records room with filing cabinets, empty and dusty.",0,{}),
(11,"وطلع... أكبر كذبة سوّاها فرانك، مو على البنوك... على العالم كله.","Frank as an older man smiling on a TV talk show stage with an audience.",3,{}),
(11,"صحيح هو زوّر شيكات وانسجن... بس أغلب القصة الكبيرة؟ گالوا ما صارت.","A stack of books with blank covers next to a fake pilot badge on a desk.",0,{}),
(11,"يعني الرجال اللي نصب على الناس... نصب عليهم مرة ثانية بقصته.","Frank as an older man winking at the camera in a dim studio.",3,{}),
(12,"وهو لليوم يگول: قصتي صحيحة.","An old typewriter with a blank page in a quiet room at night.",0,{}),
(12,"فمنو نصدّق؟ النصّاب... لو الأوراق؟","A courtroom gavel on a wooden desk next to old documents, soft light.",0,{}),
(12,"وانت؟ تصدّق قصة فرانك... لو تصدّق الأرشيف؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out = []
for p, vo, img, ch, ex in S:
    d = {"vo": vo, "img": img, "part": p}
    if img:
        if ch == 1: d["prompt"] = G + FR + img + POST
        elif ch == 3: d["prompt"] = G + img + " Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
        else: d["prompt"] = img + NOCH
    d.update(ex); out.append(d)
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
print(len(out), sum(len(x['vo']) for x in out))
