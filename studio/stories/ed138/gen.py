import json
G = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, "
 "thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, "
 "detailed flat-shaded cartoon clothes and chunky cartoon shoes, clean vector cel shading. All people in the image are drawn as these cartoon characters. ")
POST = " Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
NOCH = " Cinematic, photorealistic space art, scientifically plausible, 16:9, no readable text, no logos, no people. One single scene, not a collage."
S = [
(1,"تشرين الأول، ألفين وستة وعشرين... خبر ينتشر بكل مكان: اكتشفوا كوكب جديد... ورا آخر كوكب بالمجموعة الشمسية!","A person scrolling a phone in a dark room, the screen glowing with a picture of a distant icy world.",1,{}),
(1,"ناس گالوا: الكوكب التاسع! وناس گالوا: المجموعة الشمسية راح تتغير!","A crowd of people in a busy street all looking up at a giant screen showing a mysterious planet, shocked faces.",1,{}),
(1,"العالم الجديد... ورا بلوتو.","",0,{"hud":"title","sfx":"boom"}),
(1,"بس شنو الحقيقة؟ شنو هو هذا الشي؟ وليش بلوتو نفسه طردوه من الكواكب؟ خلّي نبدي من البداية.","A small icy dwarf planet far from a tiny distant Sun, dark space, faint stars.",0,{}),
(2,"بجبال چيلي، بأمريكا الجنوبية، اكو مرصد جديد اسمه فيرا روبين.","The Vera Rubin Observatory dome on top of a mountain in Chile under a starry Milky Way sky.",0,{}),
(2,"عنده أكبر كاميرا رقمية سووها البشر... كل ليلة يصوّر السما كلها، ويدوّر على أي شي يتحرك.","A giant telescope camera inside an observatory with engineers in white suits next to it.",1,{}),
(2,"وبهالسنة، من آذار لتموز، شاف نقطة صغيرة... ثلاثين مرة، بعشرين ليلة.","A computer screen in a dark control room showing star fields with a tiny moving dot circled, an astronomer leaning in.",1,{}),
(2,"العالم ماثيو هولمن گعد يحسب حركتها... وطلع إنها مو نجمة، ولا مذنّب... جرم كبير يدور حول الشمس.","An astronomer at a desk with orbital diagrams and a glowing computer, excited expression, night.",1,{}),
(3,"سمّوه: ألفين وستة وعشرين، إي دي مية وثمنية وثلاثين.","A mysterious icy reddish world floating in deep space, lit faintly by a very distant Sun.",0,{"sfx":"whoosh"}),
(3,"وين هو؟ بعيد... بعيد كلش. ستة وأربعين مرة أبعد من المسافة بيناتنا وبين الشمس.","A view of the solar system from far away, the Sun a bright star, a tiny icy world in the foreground.",0,{}),
(3,"يعني الضوه يحتاج تقريباً ست ساعات حتى يوصله من الشمس... وهناك، الشمس تبين بس نجمة لامعة.","The Sun appearing as just a bright star in a black sky above an icy frozen surface.",0,{}),
(3,"وحجمه؟ يگولون بين ستمية لألف وخمسمية كيلومتر... يعني ممكن يكون بحجم العراق، أو أكبر.","A comparison scene: a small icy round world beside a cartoon globe of Earth for scale, in space.",0,{}),
(4,"بس هنا تجي المشكلة. هذا مو كوكب... هذا مرشّح يكون كوكب قزم.","A cartoon astronomer holding a magnifying glass up to a small icy world in space, thinking.",1,{}),
(4,"وحتى تفتهم الفرق... لازم نرجع لقصة بلوتو.","Pluto with its heart-shaped bright region, seen from space, detailed and beautiful.",0,{}),
(4,"سنة ألف وتسعمية وثلاثين، شاب أمريكي عمره أربعة وعشرين سنة، اسمه كلايد تومبو...","A young 1930 astronomer at an old wooden telescope inside an observatory at night, wearing a vest.",1,{"hud":"day","day":"١٩٣٠م"}),
(4,"گعد شهور يقارن صور السما، صورة بصورة... ولگى نقطة تتحرك. وصار عدنا كوكب تاسع: بلوتو.","The young astronomer comparing two glass photographic plates under a lamp, excited, 1930 office.",1,{}),
(5,"وسبعين سنة، أطفال العالم كله يدرسون: تسع كواكب.","A 1990s school classroom with a solar system model hanging from the ceiling and kids looking up.",1,{}),
(5,"بس سنة ألفين وخمسة، عالم اسمه مايك براون لگى جرم ورا بلوتو... كتلته أكبر من بلوتو!","An astronomer in 2005 at a computer surrounded by sky images, a shocked expression.",1,{}),
(5,"سمّوه إيريس... والعلماء صار عدهم سؤال كبير: إذا بلوتو كوكب، إيريس هم كوكب؟ وشكد كوكب بعد راح نلگى؟","A distant icy world named Eris in deep space, with a tiny moon nearby.",0,{}),
(5,"لأن ورا نبتون، اكو حزام كامل من الأجرام الثلجية... آلاف.","The Kuiper belt: countless icy rocks and small worlds orbiting in a wide band, Neptune far in the background.",0,{}),
(6,"سنة ألفين وستة، بمؤتمر بمدينة براغ... العلماء صوّتوا.","A large conference hall in Prague with hundreds of astronomers raising yellow voting cards.",1,{"hud":"day","day":"٢٠٠٦م"}),
(6,"وگالوا: الكوكب لازم ثلث شروط: يدور حول الشمس، ويكون مدوّر، و... ينظّف طريقه من كل الأجرام اللي حواليه.","A cartoon professor pointing at three big glowing icons on a screen in a lecture hall: an orbit, a sphere, and a cleared path.",1,{}),
(6,"بلوتو نجح بأول شرطين... بس رسب بالثالث، لأن طريقه مليان أجرام ثانية.","Pluto in space surrounded by many icy Kuiper belt objects crossing its path.",0,{}),
(6,"وبهاليوم، بلوتو انطرد... وصار اسمه: كوكب قزم.","A sad cartoon Pluto-like icy world drifting alone in space, a small tear of ice, emotional.",0,{"sfx":"boom"}),
(7,"ناس زعلت كلش، وطلعت مظاهرات تگول: رجّعوا بلوتو!","People holding blank protest signs outside a planetarium, cartoon characters looking upset.",1,{}),
(7,"بس من يومها، الرقم ثابت: ثمن كواكب، وخمس كواكب قزمة معترف بيها.","A neat lineup of the eight planets of the solar system in a row against black space, the Sun on the left.",0,{}),
(7,"سيريس، وبلوتو، وإيريس، وهاوميا، وماكيماكي.","Five small dwarf worlds of different colors floating together in space, icy and rocky.",0,{}),
(7,"والجرم الجديد؟ إذا تأكد إنه مدوّر... يصير الكوكب القزم السادس.","A new small reddish icy world joining a group of five dwarf worlds in space.",0,{}),
(8,"يعني لا، ما راح يغيّر عدد الكواكب... وتبقى ثمنية.","A cartoon teacher in a classroom pointing at a poster of eight planets, smiling, kids relieved.",1,{}),
(8,"بس ليش العلماء متحمسين؟ لأن مداره مايل... خمسة وعشرين درجة.","A tilted elliptical orbit drawn across the outer solar system, glowing line, icy world on it.",0,{}),
(8,"ويگولون: من زمان، نبتون سحبه بجاذبيته وغيّر طريقه.","Neptune glowing blue in the foreground with its gravity pulling a small icy world, dramatic.",0,{}),
(8,"وليش ما شافوه من قبل؟ لأنه بمنطقة بالسما مليانة نجوم... مخفي وسطها.","A dense field of stars of the Milky Way with a tiny faint object hidden among them.",0,{}),
(9,"وهنا تجي القصة الأكبر... لغز الكوكب التاسع الحقيقي.","A dark mysterious shadow of a large planet at the edge of the solar system, barely visible.",0,{"sfx":"whoosh"}),
(9,"سنة ألفين وستطعش، علماء لاحظوا إن مجموعة أجرام بعيدة... تدور بنفس الاتجاه، كأن شي يسحبها.","Astronomers looking at a screen with several orbits all pointing the same direction, puzzled.",1,{}),
(9,"وگالوا: ممكن اكو كوكب حقيقي، أكبر من الأرض بخمس لعشر مرات... مخفي بالظلام.","A huge dark ice giant planet hidden in the darkness at the far edge of the solar system.",0,{}),
(9,"بس لحد اليوم... محد شافه.","An empty patch of black space with faint stars, a telescope pointing at it from below.",0,{}),
(10,"وهنا دور مرصد روبين. هذا المرصد راح يصوّر السما عشر سنين.","The Rubin Observatory at night, its dome open, a beam of light pointing into the Milky Way.",0,{}),
(10,"وإذا الكوكب التاسع موجود... يمكن هو اللي يلگاه.","A telescope view revealing a faint large planet in the dark, glowing slightly, discovery moment.",0,{}),
(10,"ووقتها... صدگ راح تتغير المجموعة الشمسية.","The full solar system with nine planets, a new ninth giant planet at the far edge, epic wide view.",0,{}),
(10,"أما هسه، الجرم الجديد ينتظر تلسكوب جيمس ويب... حتى يشوفه بالأشعة تحت الحمرا ويقرر.","The James Webb Space Telescope with its gold mirrors floating in space, the Sun far behind.",0,{}),
(11,"فلما تشوف خبر يگول: كوكب جديد راح يغيّر كلشي...","A person reading a sensational headline on a phone with a skeptical raised eyebrow.",1,{}),
(11,"تذكّر: العلم يمشي على مهل... ويتأكد، ويرجع يتأكد.","A calm observatory at sunrise on a mountain, peaceful, scientists walking in.",1,{}),
(11,"بس الحلو؟ إن مجموعتنا الشمسية... بعدها مليانة أسرار ما نعرفها.","The outer solar system full of mysterious icy worlds glowing faintly, wide cosmic view.",0,{}),
(12,"والعالم الجديد هذا... كان هناك قبل ما يكون اكو بشر. ينتظر أحد يشوفه.","A lonely icy world under a sky full of stars, the Milky Way arching above, serene.",0,{}),
(12,"وانت؟ تتوقع اكو كوكب تاسع مخفي... لو بلوتو لازم يرجع كوكب؟ اكتبها بالتعليقات.","",0,{"hud":"black","sfx":"boom"}),
]
out = []
for p, vo, img, ch, ex in S:
    d = {"vo": vo, "img": img, "part": p}
    if img:
        d["prompt"] = (G + img + POST) if ch == 1 else (img + NOCH)
    d.update(ex); out.append(d)
json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
print(len(out), sum(len(x['vo']) for x in out))
