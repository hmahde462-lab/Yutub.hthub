import json
C = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, detailed flat-shaded cartoon clothes and chunky cartoon boots, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
FAM = ("The hero: messy curly dark-brown hair on top of the white round head, a thin mustache and a small chin beard, grey t-shirt, dark blue jeans, brown boots. His mother: black abaya and black headscarf. His grandfather: old man, short white beard, white dishdasha, grey jacket, white skullcap. Ali the neighbor: skinny teenage boy, short black hair, white shirt. Abu Ali: chubby middle-aged man with black mustache, brown dishdasha. ")
BG = " Background: photorealistic Baghdad, Iraq, winter-spring rainy season. Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NO = " Photorealistic Baghdad, Iraq. Cinematic, 16:9, no readable text, no logos, no people. One single scene, not a collage."
def kw(t,at=0.35): return {"t":"kw","text":t,"at":at}
def cnt(a,b,suf,at=0.4,dur=1.5): return {"t":"count","from":a,"to":b,"suffix":suf,"at":at,"dur":dur}
S = [
# 1 intro
(1,"تخيّل... تگعد الصبح، وتطلع من باب البيت... وتلگى الشارع صار نهر.","The hero opening his front door in the morning, shocked, the alley outside completely flooded with brown water up to the steps.",1,{"fx":[kw("الشارع صار نهر!")]}),
(1,"الماي واصل للركبة، والسيارات طايفة، وأبو علي واگف على سطح بيته يصيح.","A flooded Baghdad alley with cars half underwater, Abu Ali standing on his flat rooftop shouting and waving.",1,{}),
(1,"دجلة... فاض.","",0,{"hud":"title","sfx":"boom"}),
(1,"وهاي مو خيال بس... بغداد عاشتها قبل. خلي نشوف شنو يصير، يوم بيوم.","An aerial view of the Tigris river curving through Baghdad under heavy grey storm clouds, water very high near the banks.",0,{}),
# 2 history hook
(2,"سنة ألف وتسعمية وأربعة وخمسين... دجلة ارتفع لدرجة إن بغداد كلها صارت جزيرة.","An old 1950s style photograph look of Baghdad surrounded by flood water, old buildings, sepia tones.",0,{"hud":"day","day":"١٩٥٤م"}),
(2,"الناس طلعت بالليل، تشيل تراب وأكياس، تبني سدود بإيديها حتى تحمي المدينة.","Crowds of 1950s Iraqi men carrying sandbags and shovels at night along a river embankment, lanterns.",2,{}),
(2,"ومن بعدها، العراق بنى سدود وبحيرات حتى يلزم الماي... ومن يومها بغداد ما غرگت مثلها.","A huge modern dam on a river in Iraq with water flowing through gates, wide landscape.",0,{"fx":[kw("سدود وبحيرات")]}),
(2,"بس شنو لو... سنة ممطرة كلش، والثلج ذاب بسرعة بجبال تركيا، والسدود تروس؟","Snowy mountains melting under warm rain, rushing streams pouring down into a river valley.",0,{"fx":[kw("شنو لو…؟")]}),
# 3 day 1
(3,"اليوم الأول. المطر صار له ثلث أيام ما وگف.","Heavy rain falling on a Baghdad street at dusk, puddles everywhere, people with umbrellas.",2,{"hud":"day","day":"اليوم ١"}),
(3,"وبالتلفزيون، المذيع يگول: منسوب دجلة ارتفع مترين بيوم واحد.","The family sitting in the living room watching a TV news broadcast showing a swollen river, worried faces.",1,{"fx":[cnt(0,2," متر")]}),
(3,"جدك يضحك ويگول: هاي ولا شي... آني شفت فيضان الأربعة وخمسين بعيني.","The grandfather laughing and waving his hand dismissively on the sofa, the hero listening.",1,{}),
(3,"بس أمك ما مرتاحة... تشيل الصور القديمة والأوراق من الرفوف التحتانية.","The mother taking old photo albums and documents off low shelves and putting them in a bag, anxious.",1,{}),
(3,"وبالليل، تسمع صوت غريب... مثل هدير بعيد.","The hero lying awake in bed at night listening, rain on the window, dark room.",1,{"sfx":"heart"}),
(3,"تطلع للسطح... وتشوف دجلة من بعيد، أعلى من كل مرة شفته.","The hero on the rooftop at night looking at the distant river glowing under city lights, very high and wide.",1,{}),
# 4 day 2
(4,"اليوم الثاني. الحكومة تعلن: حالة طوارئ.","A government official at a press podium with microphones, serious, flash cameras.",2,{"hud":"day","day":"اليوم ٢","fx":[kw("حالة طوارئ!")]}),
(4,"الدوام عطلة، والمدارس عطلة... والشباب فرحانين، ما يدرون شنو جاي.","Kids cheering in the rain in an alley, splashing in puddles, carefree.",2,{}),
(4,"بالشوارع، الناس تشتري كلشي: خبز، ماي، شموع، بطاريات.","A crowded small grocery shop in Baghdad with people grabbing bread, water bottles and candles, chaotic.",2,{}),
(4,"وانت تروح ويا أبو علي للسدّة اللي يم النهر... وتشوف شي يخوّف.","The hero and Abu Ali walking on a dirt embankment next to a swollen fast brown river.",1,{}),
(4,"الماي واصل لحافة السدّة... وبعد شبر واحد، يعبر.","Close-up of brown river water reaching the very top edge of a dirt embankment, small trickles spilling over.",0,{"fx":[kw("باقي شبر!")]}),
(4,"وتحس الأرض تحت رجلك رطبة... كأن الماي دا يتسرب من تحت التراب.","",0,{"reuse":True}),
(4,"وأبو علي يگول بصوت واطي: إذا انكسرت هاي... المحلة كلها تروح.","Abu Ali whispering to the hero with a worried face on the embankment, river behind.",1,{}),
# 5 day 2 night sandbags
(5,"فبالليل، كل المحلة طلعت.","Many neighbors coming out of their houses at night in the rain with shovels and empty sacks, determined.",2,{}),
(5,"شباب وشيّاب، كل واحد بيده كيس يعبيه تراب.","Men filling sandbags with dirt at night under a street lamp, teamwork, rain.",2,{}),
(5,"وحتى جدك... رغم عمره، گام يشيل وياكم.","The grandfather carrying a small sandbag with effort, the hero helping him, rain at night.",1,{}),
(5,"وعلي ابن الجيران، يركض بين البيوت يجيب أكياس الطحين الفارغة.","Ali the skinny teenage neighbor running in the rain carrying a stack of empty flour sacks.",1,{}),
(5,"بنيتوا جدار من الأكياس، طوله مية متر... وايديكم تنزف من البرد.","A long wall of sandbags along the river bank at night, tired men leaning on shovels.",2,{"fx":[cnt(0,100," متر")]}),
(5,"وكل ما تخلص كيس، تسمع النهر يهدر وراك... كأنه يضحك عليكم.","",0,{"reuse":True}),
(5,"وگبل الفجر بشوية... گعدتوا على الأكياس، تراقبون الماي.","Exhausted men sitting on sandbags at dawn, watching the high river, misty blue light.",2,{}),
# 6 day 3 breach
(6,"اليوم الثالث. الساعة أربعة الفجر.","A dark alarm clock showing early morning in a dark bedroom, rain outside.",0,{"hud":"day","day":"اليوم ٣"}),
(6,"صوت يصيح بالمحلة: انكسرت! انكسرت السدّة!","A man running through a dark alley shouting with his hands around his mouth, people opening windows.",2,{"fx":[kw("انكسرت السدّة!")],"sfx":"boom"}),
(6,"تطلع تركض... وتشوف الماي جاي من آخر الشارع، مثل موجة.","A wave of brown flood water rushing down a Baghdad street at dawn toward the camera.",0,{}),
(6,"بدقايق، الماي صار للركبة... وبعدها للخصر.","The hero standing in waist-deep brown water in the alley, shocked, holding the door frame.",1,{"fx":[cnt(0,80," سم")]}),
(6,"أمك تصيح: الجدّ! وين الجدّ؟","The mother shouting inside the flooded ground floor of the house, water rising.",1,{}),
(6,"تلگاه بغرفته، گاعد على السرير، والماي يدخل من تحت الباب.","The grandfather sitting on his bed as water flows under the door into his room.",1,{}),
(6,"تشيله على ظهرك، وتصعد الدرج... وكل خطوة أثگل من اللي گبلها.","The hero carrying the grandfather on his back up an indoor staircase, water below.",1,{}),
# 7 roof
(7,"وصلتوا للسطح. أمك، وجدك، وانت... وتلفون بنص شحن.","The family huddled on the flat rooftop under grey sky, the mother holding a phone, flooded alley below.",1,{"fx":[cnt(100,50,"% شحن",dur=1.2)]}),
(7,"ومن فوگ، تشوف المحلة كلها... بيوت طالعة من الماي مثل جزر.","Aerial view of a flooded Baghdad neighborhood, houses sticking out of brown water like islands.",0,{}),
(7,"صوت الماي، وصوت الريح، وصوت مولدة بعيدة تطفي... وبعدها سكوت.","",0,{"reuse":True}),
(7,"والجيران كلهم على السطوح، يأشرون لبعض، يتأكدون الكل بخير.","Neighbors on different rooftops waving to each other across the flooded alley.",2,{}),
(7,"أبو علي يصيح من سطحه: علي وياكم؟ علي ما رجع للبيت!","Abu Ali on his rooftop shouting desperately with his hands on his head.",1,{"fx":[kw("وين علي؟!")]}),
(7,"تتذكر... علي جان آخر واحد بالسدّة.","Flashback mood: Ali standing alone at the broken embankment in the dark rain.",1,{"sfx":"heart"}),
# 8 rescue Ali
(8,"بدون ما تفكر، تنزل للماي.","The hero climbing down from the roof into chest-deep brown flood water, determined.",1,{}),
(8,"الماي بارد، وجاري بقوة، ويسحب وياه كلشي: كراسي، وبراميل، وحتى سيارة.","Floating debris in the flooded street: plastic chairs, barrels, a car drifting, strong current.",0,{}),
(8,"تمسك بالشبابيك، وبأعمدة الكهرباء، وتمشي شوية شوية.","The hero holding onto an electric pole in the strong current, struggling forward.",1,{}),
(8,"مرة رجلك زلقت، والماي سحبك مترين... بس لزمت حديد شباك، وطلّعت راسك وتنفست.","",0,{"reuse":True}),
(8,"وبعدين تسمع صوت ضعيف: ساعدوني...","A faint figure clinging to a tree in the flooded street far away, misty.",0,{}),
(8,"علي... متعلق بشجرة النخل، ومتجمد من البرد.","Ali clinging to a palm tree trunk above the water, shivering, scared.",1,{}),
(8,"تمد إيدك... وتسحبه. وترجعون سوا للسطح، والمحلة كلها تصفق.","The hero pulling Ali through the water to the house while neighbors on rooftops cheer.",1,{"fx":[kw("رجع علي!")]}),
# 9 day 4 boats
(9,"اليوم الرابع. الماي ما نزل... بالعكس، زاد.","The flooded neighborhood under a grey sky, water higher, first floor windows submerged.",0,{"hud":"day","day":"اليوم ٤"}),
(9,"الأكل خلص، والماي اللي حواليكم... ما تگدر تشربه.","The mother showing an empty pot and an empty water bottle on the rooftop, worried.",1,{"fx":[kw("ماي بكل مكان… ولا قطرة للشرب")]}),
(9,"وفجأة، تسمع صوت محرك... زورق الدفاع المدني.","A civil defense rescue boat with orange-vested crew moving through a flooded Baghdad street.",2,{"sfx":"whoosh"}),
(9,"يوزعون ماي وخبز، ويگولون: اللي عنده مريض أو شايب، ننقله هسه.","Rescue crew handing water bottles and bread up to people on a rooftop from a boat.",2,{}),
(9,"جدك يرفض: آني ما أطلع من بيتي! هذا بيت أبويه!","The grandfather crossing his arms stubbornly on the rooftop, refusing, the hero pleading.",1,{}),
(9,"بس أمك تبچي، وتگله: يابه، البيت يرجع... انت ما ترجع.","The mother crying and holding the grandfather's hand on the rooftop.",1,{}),
(9,"وأخيراً... يوافق، وينزل ويّاكم للزورق.","The family climbing down into the rescue boat, the grandfather helped carefully.",1,{}),
# 10 boat through baghdad
(10,"والزورق يمشي بشوارع بغداد... شوارع جنت تمشيها كل يوم.","A rescue boat moving down a flooded main street of Baghdad, shop signs half underwater.",1,{}),
(10,"المطعم اللي تاكل بيه... غرقان. المدرسة اللي درست بيها... الماي لنص الصف.","A flooded school classroom with desks floating, chalkboard half underwater.",0,{}),
(10,"وجامع المحلة... الناس فاتحين أبوابه، وصاير ملجأ.","A mosque courtyard on higher ground full of families with blankets and bags, sheltering.",2,{}),
(10,"وصلتوا لمدرسة على منطقة عالية... صارت مخيم.","A school building on higher ground turned into a shelter, tents in the yard, families arriving.",2,{}),
(10,"مية عائلة بمدرسة وحدة. كل صف بيه خمس عوايل.","A classroom crowded with several families sitting on mattresses and blankets.",2,{"fx":[cnt(0,100," عائلة")]}),
(10,"ناس ما تعرفهم، بس صاروا أهلك: واحد يعطيك بطانية، وواحدة تعطيك استكان چاي حار.","",0,{"reuse":True}),
(10,"بس الغريب؟ الكل يبتسم... لأن الكل عايش.","Families in the shelter sharing tea and bread, smiling despite everything.",2,{}),
# 11 day 5 shelter life
(11,"اليوم الخامس. الحياة بالمخيم صارت لها روتين.","Morning in the shelter school yard, people hanging wet clothes, kids playing.",2,{"hud":"day","day":"اليوم ٥"}),
(11,"النسوان يطبخون سوا بقدور كبيرة، والريحة تملي المدرسة.","Women cooking together in huge pots over gas burners in the school yard, steam rising.",2,{}),
(11,"والشباب ينظمون الماي والدوا، وكل واحد عنده شغلة.","Young men organizing boxes of water and medicine in a school hallway, a list on the wall.",2,{}),
(11,"وعلي؟ صار ظلّك... ما يفارقك، ويگول للكل: هذا اللي طلّعني من الماي.","Ali proudly pointing at the hero while telling other kids the story, the hero embarrassed.",1,{}),
(11,"وبالليل، جدك يگعد ويحچي للأطفال عن فيضان الأربعة وخمسين.","The grandfather sitting on a mattress telling a story to a circle of children at night, lantern light.",1,{}),
(11,"ويگول: وگتها گالوا بغداد انتهت... بس بغداد ما تنتهي.","Close-up of the grandfather smiling wisely, children listening in the dim light.",1,{"fx":[kw("بغداد ما تنتهي")]}),
# 12 day 6 dangers
(12,"اليوم السادس. بس الخطر ما خلص.","A flooded street under a pale sun, still water with floating garbage.",0,{"hud":"day","day":"اليوم ٦"}),
(12,"الماي الواگف صار وسخ، والبعوض بكل مكان، وأطفال بدوا يمرضون.","A doctor in a makeshift clinic in a classroom checking a sick child, mosquito net.",2,{}),
(12,"وانت وعلي تطوعتوا... تمشون بين الصفوف، توزعون الحبوب، وتشرحون للناس شلون يغلون الماي.","",0,{"reuse":True}),
(12,"ووصلت فرق طبية، ولقاحات، وحبوب تعقيم للماي.","Medical team unloading boxes of medicine from a truck at the shelter.",2,{}),
(12,"وبنفس اليوم... خبر حلو: السدود فتحت الماي على البحيرات، ومنسوب دجلة بدأ ينزل.","The family gathered around a small radio in the shelter, hopeful faces.",1,{"fx":[kw("دجلة بدأ ينزل!")]}),
(12,"والكل صفّق، وحتى جدك... دمعت عينه.","People in the shelter clapping and hugging, the grandfather wiping a tear.",1,{}),
# 13 day 7 return
(13,"اليوم السابع. رجعتوا للمحلة.","The family walking back through a muddy alley as the water recedes, sunlight breaking through clouds.",1,{"hud":"day","day":"اليوم ٧"}),
(13,"الماي نزل... بس خلّى وراه طين، لنص الحايط.","The inside of the family house covered in thick mud halfway up the walls, ruined furniture.",0,{}),
(13,"الأثاث خربان، والسجاد غرقان، والصور... اللي ما شالتها أمك، راحت.","The mother picking up a ruined wet photo from the mud, sad.",1,{}),
(13,"بس جدك يدخل، ويحط إيده على الحايط، ويگول: البيت واگف. والباقي يتصلح.","The grandfather placing his hand on the muddy wall of the house, calm and proud.",1,{"fx":[kw("البيت واگف")]}),
(13,"وطلعت المحلة كلها... تنظف بيت بيت، سوا.","Neighbors together shoveling mud out of houses into the alley, teamwork, sunny.",2,{}),
(13,"وشباب ما تعرفهم إجوا من مناطق ثانية، بالمكانس والمجارف، يساعدون... بدون ما أحد يطلب منهم.","",0,{"reuse":True}),
(13,"وأبو علي يجيب قدر دولمة كبير، ويگول: أول أكلة بعد الفيضان... على حسابي!","Abu Ali proudly carrying a huge pot of dolma into the alley, neighbors cheering.",1,{}),
# 14 ending
(14,"بالليل، گعدت على السطح... وشفت دجلة من بعيد، راجع هادي.","The hero on the rooftop at night looking at the calm Tigris river reflecting city lights.",1,{}),
(14,"نفس النهر اللي يعطينا الحياة من آلاف السنين... ونفس النهر اللي يگدر ياخذها.","A beautiful wide shot of the Tigris at sunset with palm trees along the bank.",0,{}),
(14,"وجدك يگلك: النهر مو عدو يا ابني... بس لازم نحترمه، ونبني صح، وما نسد مجاريه.","",0,{"reuse":True}),
(14,"وفهمت شي واحد: البيوت تغرگ، والأثاث يخرب... بس الناس اللي توگف ويه بعض، ما تغرگ.","The whole neighborhood gathered on rooftops and in the alley at sunset, together.",2,{}),
(14,"وانت؟ لو صار فيضان بمنطقتك... أول شي تشيله وياك شنو؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out=[]
for p,vo,img,ch,ex in S:
    d={"vo":vo,"img":img,"part":p}
    if img:
        d["prompt"]=(C+FAM+img+BG) if ch==1 else (C+img+BG) if ch==2 else (img+NO)
    d.update(ex); out.append(d)
json.dump(out,open('script.json','w'),ensure_ascii=False,indent=1)
open('vo.txt','w').write('\n\n'.join(x['vo'] for x in out)+'\n')
print(len(out),sum(len(x['vo']) for x in out), sum(1 for x in out if x['img']))
