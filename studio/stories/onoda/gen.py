import json
G = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, "
 "thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, "
 "detailed flat-shaded cartoon clothes and chunky cartoon shoes, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
SOL = "Japanese WWII soldiers in worn, patched khaki Imperial Japanese Army uniforms and field caps with old bolt-action rifles. Lieutenant Hiroo Onoda is thin, short black hair, a serious determined face. "
POST = " Historically accurate. Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
NOCH = " Cinematic, photorealistic, historically accurate, 16:9, no readable text, no logos, no people."
S = [
(1,"تخيّل... جندي يعيش بالغابة، ويقاتل حرب... خلصت من ثلاثين سنة. وهو ما يدري.","A lone thin soldier in a ragged old uniform hiding in thick tropical jungle, rifle in hand, watching carefully.",1,{}),
(1,"الناس صعدت للقمر، والتلفزيون صار ملوّن... وهو بعده يحرس الغابة.","A small black and white television in a 1970s living room showing the Moon landing, warm lamp light.",0,{}),
(1,"هيرو أونودا... الجندي اللي ما استسلم.","",0,{"hud":"title","sfx":"boom"}),
(1,"تسعة وعشرين سنة بالغابة... ليش؟ ومنو اللي طلّعه؟ هاي قصة حقيقية.","Dense green jungle on a tropical island seen from a hill, mist between the trees, mysterious.",0,{}),
(2,"سنة ألف وتسعمية وأربعة وأربعين... الحرب العالمية الثانية بآخرها، واليابان دا تخسر.","Japanese army training ground in 1944 with soldiers marching in rows, grey sky, flags.",1,{"hud":"day","day":"١٩٤٤م"}),
(2,"وبمدرسة سرية للجيش، تدرب ضابط شاب اسمه هيرو أونودا... على حرب العصابات، والتخفي، والصبر.","Young Lieutenant Hiroo Onoda in a secret training school classroom studying maps and guerrilla tactics.",1,{}),
(2,"ودزّوه لجزيرة صغيرة بالفلبين، اسمها لوبانغ.","A small military boat approaching a green tropical island in the Philippines at dawn.",1,{}),
(2,"وقائده گاله جملة غيّرت حياته: ممنوع تستسلم... وممنوع تموّت نفسك. ومهما صار، راح نرجعلك.","A Japanese major giving firm orders to young Onoda who stands at attention and salutes.",1,{}),
(3,"وبعد كم شهر، الأمريكان نزلوا على الجزيرة بقوة... وأغلب الجنود اليابانيين انقتلوا لو استسلموا.","American soldiers landing on a tropical beach in 1945 with landing boats, smoke on the shore.",0,{}),
(3,"بس أونودا وثلاث جنود هربوا للجبال... وصاروا يعيشون بالغابة.","Onoda and three Japanese soldiers running uphill into the jungle, carrying rifles and packs.",1,{}),
(3,"آب ألف وتسعمية وخمسة وأربعين... اليابان استسلمت، والحرب خلصت رسمياً.","A crowd listening to a radio announcement in a 1945 Japanese street, people bowing their heads.",3,{}),
(3,"بس بالغابة... محد وصلهم الخبر.","Four soldiers sitting quietly in a jungle camp at night around a tiny fire, unaware.",1,{}),
(4,"وبعد شهرين، لگوا أوراق مرميّة من الطيارات: الحرب خلصت، انزلوا من الجبال.","Paper leaflets falling from the sky over the jungle canopy, one stuck on a branch.",0,{}),
(4,"أونودا قرا الورقة، وضحك... وگال: هاي خدعة من العدو. قائدنا ما گال نستسلم.","Onoda reading a leaflet with a suspicious smile while the other soldiers look at him.",1,{}),
(4,"وقرر يكمل المهمة: يتخفى، ويراقب، ويهاجم... ويستنى الجيش يرجع.","Onoda crouching behind big jungle leaves observing a distant village through the trees.",1,{}),
(4,"فصاروا يعيشون على الموز وجوز الهند، ويسرقون الرز والبقر من الفلاحين... ويبدلون مكان نومهم كل كم يوم، حتى محد يلگاهم.","Two soldiers secretly collecting bananas and coconuts in the jungle at sunrise.",1,{}),
(5,"السنين تمشي... والمطر ما يوقف، والبعوض ياكل الجلد، والجوع ما يفارقهم. وكل ليلة يناموا والبندقية بحضنهم.","Heavy tropical rain pouring on a tiny hidden jungle shelter made of leaves and sticks.",0,{}),
(5,"أونودا جان يصلّح سلاحه كل يوم، وينظف الطلقات... كأن الحرب بعدها حامية.","Onoda carefully cleaning his old rifle and bullets on a cloth in a dim jungle hideout.",1,{}),
(5,"وبسنة ألف وتسعمية وتسعة وأربعين... واحد من الجنود تعب، وهرب، واستسلم.","A tired soldier walking alone out of the jungle toward a village with his hands raised.",1,{}),
(5,"بس أونودا ما صدّق... گال: أكيد العدو أسره، ودا يجبره يحجي.","Onoda and his two remaining comrades watching from the jungle, angry and distrustful.",1,{}),
(6,"والأهالي بالجزيرة صاروا يخافون من الأشباح اللي بالجبل... لأن المواجهات صارت تخلّف قتلى.","Frightened Filipino villagers in a small farming village looking toward the dark jungle hills.",3,{}),
(6,"وبالخمسينات، عوايلهم باليابان دزّولهم رسايل وصور... ورموها من الطيارات.","A propeller plane flying low over the jungle dropping bundles of letters and photographs.",0,{}),
(6,"أونودا شاف صور أهله، وقرا الرسايل... وگال: مزورة. هذا شغل مخابرات.","Onoda holding a family photograph in the jungle, shaking his head in disbelief.",1,{}),
(6,"حتى الجرايد اللي لگاها... جان يقراها ويگول: الأخبار مكذوبة، والحرب بعدها مستمرة.","Onoda reading an old newspaper in the jungle hideout, frowning, a rifle beside him.",1,{}),
(7,"وبسنة ألف وتسعمية وأربعة وخمسين، رفيقه الثاني انقتل بمواجهة مع الشرطة.","A gunfight in the jungle at dusk, smoke and muzzle flashes between the trees.",0,{}),
(7,"وباليابان... أعلنوا رسمياً إن أونودا ميت.","An old Japanese family house with an incense stick burning beside a framed soldier photograph.",0,{}),
(7,"بس هو جان عايش... ويا رفيق واحد بس، اسمه كوزوكا.","Onoda and his last comrade Kozuka walking together through the jungle, older and thinner.",1,{}),
(7,"ثمنطعش سنة بعد... هم الثنين، ويا الغابة.","Two silhouetted soldiers sitting on a jungle hilltop at sunset looking at the sea.",1,{}),
(8,"وبسنة ألف وتسعمية واثنين وسبعين، كوزوكا انقتل هو هم... وأونودا بقى وحيد.","Onoda alone in the jungle at night, sad face, holding his comrade's cap.",1,{}),
(8,"عمره صار خمسين... وبعده يلبس نفس البدلة المرگعة، ويحمل نفس البندقية.","Close-up of Onoda older with grey hair in a heavily patched uniform, holding his rifle.",1,{}),
(8,"العالم برّه تغيّر كله... صارت طيارات نفاثة، وكومبيوترات، وأغاني جديدة. بس بالغابة، الوقت واگف من ثلاثين سنة.","Split cinematic view of a modern 1970s city with cars and lights versus a dark silent jungle.",0,{}),
(8,"ثلاثين سنة... ما شاف أمه، ولا بيته، ولا سمع واحد يحجي ياباني... غير نفسه.","Onoda writing in a tiny worn notebook by candlelight inside a jungle hideout, lonely.",1,{}),
(9,"وبسنة ألف وتسعمية وأربعة وسبعين... وصل للجزيرة شاب ياباني مغامر، اسمه سوزوكي.","A young Japanese backpacker with long hair and a big backpack arriving on the island by boat.",3,{}),
(9,"سوزوكي گال لأصدقائه: آني رايح أدوّر على ثلاث شغلات: باندا، ورجل الثلج، وأونودا!","The young backpacker laughing with friends in a Japanese cafe, pointing at a map.",3,{}),
(9,"ونصب خيمته بنص الغابة... ويستنى.","A small tent glowing at night in a jungle clearing with a tiny campfire.",3,{}),
(9,"وبليلة... طلع عليه أونودا، والبندقية بإيده.","Onoda stepping out of the dark jungle pointing his rifle at the startled young backpacker by the fire.",1,{}),
(10,"سوزوكي ما خاف... رفع إيده وگاله بالياباني: أونودا، الإمبراطور والشعب كلهم قلقانين عليك. والحرب خلصت من زمان.","The young backpacker calmly talking to Onoda by the campfire, Onoda listening suspiciously.",1,{}),
(10,"وصاروا أصدقاء... بس أونودا گاله: ما أنزل... إلا إذا قائدي جه بنفسه وأمرني.","Onoda and the backpacker sitting together by the fire, Onoda shaking his head firmly.",1,{}),
(10,"فسوزوكي رجع لليابان... ودوّر على القائد القديم. لگاه... يبيع كتب.","An old man in glasses in a small Japanese bookshop surrounded by books, surprised.",3,{}),
(10,"آذار، ألف وتسعمية وأربعة وسبعين... القائد طار للجزيرة، وصعد للجبل.","The old former major walking into the jungle with a small group, wearing a hat.",3,{}),
(11,"وقف گدام أونودا... وقرا عليه الأوامر: العمليات العسكرية انتهت.","The old major reading a paper order aloud to Onoda who stands at attention in the jungle.",1,{}),
(11,"أونودا وگف ساكت... وبعدين فتح البندقية، وطلّع الطلقات.","Close-up of Onoda's hands opening his rifle and removing the bullets slowly.",1,{}),
(11,"وگال بعدين: بهديك اللحظة... حسيت كل السنين اللي فاتت... راحت هوا.","Onoda standing alone in the jungle with tears in his eyes, sunlight through the trees.",1,{}),
(11,"وسلّم سيفه لرئيس الفلبين... والرئيس سامحه.","Onoda in his old uniform handing his sword to an official at a formal ceremony with soldiers watching.",1,{}),
(12,"رجع لليابان، والناس استقبلوه بالآلاف كأنه بطل... بس هو ما عرف بلده. ناطحات سحاب، وسيارات، وتلفزيونات بكل مكان، والشباب ما يعرفون شنو يعني حرب.","Onoda in a crowded 1970s Tokyo street full of neon signs and cars, looking lost.",1,{}),
(12,"فسافر للبرازيل، واشتغل بمزرعة... وبعدين فتح مدرسة يعلّم بيها الأطفال يعيشون بالطبيعة.","Old Onoda teaching a group of kids outdoors at a nature camp, smiling, green hills behind.",3,{}),
(12,"ومات سنة ألفين وأربعطعش... عمره واحد وتسعين سنة.","A quiet Japanese garden at sunset with a stone lantern and falling leaves.",0,{}),
(12,"وانت؟ لو جنت مكانه... جان صدّقت الأوراق، لو كمّلت؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out = []
for p, vo, img, ch, ex in S:
    d = {"vo": vo, "img": img, "part": p}
    if img:
        if ch == 1: d["prompt"] = G + SOL + img + POST
        elif ch == 3: d["prompt"] = G + img + " Cinematic lighting. Wide shot, 16:9, no readable text, no logos."
        else: d["prompt"] = img + NOCH
    d.update(ex); out.append(d)
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
print(len(out), sum(len(x['vo']) for x in out))
