# One spec per short: events (match story.js T), voice lines (at, dur, who, file, text, highlights), on-screen text and the SFX hits.
# vo tuple: (at, dur, who, file, text, hi)
SPECS = {}

SPECS['eid'] = dict(
    title='العيدية', ev={'cash': 0.2, 'give': 3.6, 'year': 4.6, 'ask': 5.6, 'innocent': 8.0, 'end': 9.8},
    vo=[(0.4, 1.87, 'hamoudi', 'l1', 'جمعت ميه ألف عيدية!', ['ميه', 'ألف']),
        (2.4, 1.27, 'mama', 'l2', 'انطيني أشيلهن إلك يمّه.', ['أشيلهن']),
        (5.75, 1.92, 'hamoudi', 'l3', 'ماما... وين العيدية؟', ['العيدية؟']),
        (8.15, 0.91, 'mama', 'l4', 'يا عيدية؟', ['عيدية؟'])],
    hook='كل عيد نفس القصة 💸', pops=[{'at': 4.65, 'dur': 0.95, 'text': 'بعد سنة... 📅', 'y': 520, 'col': '#FFFFFF', 'size': 96},
                                     {'at': 9.0, 'dur': 0.75, 'text': '💀', 'y': 560, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 4.6, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['أمك وين وديت عيديتك؟', 'اكتبها بالتعليقات 👇'], markers=['year', 'innocent'], genre='desi', chords='major',
    sound='a festive Eid groove, coins and a cash flutter; the year flips with a whoosh + page flip; it all stops for "يا عيدية؟" and a bwomp.',
    bed=[[0, 4.55], [5.6, 7.85]],
    sfx="""
for (let i = 0; i < 10; i++) add(fx, I.ting(m('A6') + (i % 3) * 3, { gap: 0.02, seed: i }), 0.2 + i * 0.09, 0.05);
for (let i = 0; i < 5; i++) add(fx, I.paperFwip(1 + i * 0.1, i), 0.3 + i * 0.18, 0.18);
add(fx, I.paperFwip(0.8, 7), ev.give, 0.35); add(fx, I.pop(1400), ev.give + 0.1, 0.3);
add(fx, I.noiseSweep(0.5, 300, 4000, { q: 1, pink: true, shape: (x) => x }), ev.year - 0.45, 0.3);
add(fx, I.thwack(), ev.year, 0.55); add(fx, I.paperFwip(1.4, 3), ev.year + 0.02, 0.4);
add(fx, I.woodTick(1.2), ev.ask, 0.3);
add(fx, I.thwack(), ev.innocent, 0.55); add(fx, I.subBoom(0.4, 80, 30), ev.innocent, 0.45);
add(fx, I.bwomp(), ev.innocent + 1.05, 0.45);
""")

SPECS['roach'] = dict(
    title='الصرصور الطاير', ev={'jump': 0.9, 'fly': 2.0, 'mama': 3.4, 'land': 5.2, 'throw': 5.6, 'hit': 6.6, 'blow': 7.0, 'end': 9.0},
    vo=[(0.2, 1.72, 'hamoudi', 'l1', 'ماما! صرصور!', ['صرصور!']),
        (3.6, 1.88, 'mama', 'l2', 'لا تتحرك.', ['تتحرك.'])],
    hook='أخطر شي بالبيت العراقي 🪳', pops=[{'at': 2.05, 'dur': 0.9, 'text': 'طـــار 😱', 'y': 520, 'col': '#FF4A4A', 'size': 130},
                                         {'at': 6.65, 'dur': 0.9, 'text': 'هيدشوت 🎯', 'y': 520, 'col': '#FFD23A', 'size': 120}],
    flashes=[{'at': 6.6, 'dur': 0.12, 'a': 0.45, 'col': '255,255,255'}],
    endq=['أمك شگد دقيقة بالنعال؟', 'من ١ إلى ١٠ 👇'], markers=['fly', 'hit'], genre='chiptune', bpm=128,
    sound='a tiny night chiptune; buzzing wings when it flies; the music cuts for "لا تتحرك"; a whistle on the throw, THWACK + splat on the hit, then a fanfare.',
    bed=[[0, 1.98], [7.0, 8.95]],
    sfx="""
for (let tt = 0.0; tt < 0.9; tt += 0.11) add(fx, I.woodTick(2.4 + (Math.round(tt * 9) % 2) * 0.3), tt, 0.06);
add(fx, I.boing(), ev.jump + 0.1, 0.35); add(fx, I.thwack(), ev.fly, 0.7); add(fx, I.subBoom(0.5, 80, 30), ev.fly, 0.6);
for (let tt = ev.fly + 0.3; tt < ev.land; tt += 0.06) add(fx, I.chipNoise('hat', Math.round(tt * 50)), tt, 0.05 + 0.04 * Math.sin(tt * 7) ** 2);
add(fx, I.heartbeat(), ev.mama + 0.2, 0.5); add(fx, I.heartbeat(), ev.mama + 1.1, 0.5);
add(fx, I.whistle(0.9), ev.throw, 0.35);
add(fx, I.thwack(), ev.hit, 0.8); add(fx, I.subBoom(0.5, 80, 30), ev.hit, 0.6); add(fx, I.glass(4, { size: 0.5 }), ev.hit + 0.02, 0.15);
for (const [i, n] of ['C5', 'E5', 'G5', 'C6'].entries()) add(keys, I.pulse(m(n), 0.18, { duty: 0.25, decay: 6 }), ev.blow + i * 0.12, 0.12);
""")

SPECS['thermo'] = dict(
    title='الترمومتر', ev={'give': 1.8, 'heat': 3.9, 'grin': 5.0, 'back': 5.6, 'read': 6.4, 'freeze': 8.7, 'end': 9.6},
    vo=[(0.1, 3.58, 'hamoudi', 'l1', 'ماما... آني مريض، ما أگدر أروح.', ['مريض،']),
        (6.7, 2.83, 'mama', 'l2', 'سبعين؟! يمّه انت ميت!', ['سبعين؟!', 'ميت!'])],
    hook='خطة الغياب عن المدرسة 🤒', hookOut=3.2,
    pops=[{'at': 3.95, 'dur': 1.0, 'text': 'الخطة 😏🔥', 'y': 520, 'col': '#FFD23A', 'size': 110},
          {'at': 8.75, 'dur': 0.8, 'text': '💀', 'y': 560, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 6.4, 'dur': 0.12, 'a': 0.4, 'col': '255,80,60'}],
    endq=['منو جرّب هالخطة؟', 'اعترف بالتعليقات 👇'], markers=['heat', 'read'], genre='lofi',
    sound='sad lofi for the fake sickness; a sneaky pizzicato while the thermometer cooks (rising whistle); a beep and a hit on 70°; silence for Mama.',
    bed=[[0, 3.85], [8.7, 9.55]],
    sfx="""
add(fx, I.thwack(), ev.heat, 0.6); add(fx, I.subBoom(0.5, 80, 30), ev.heat, 0.5);
for (let i = 0; i < 4; i++) add(fx, I.pizz(m(['E4', 'G4', 'A4', 'B4'][i]) + 12), ev.heat + 0.3 + i * 0.2, 0.2);
for (let i = 0; i < 6; i++) add(fx, I.pizz(m(['A3', 'C4', 'E4', 'A4', 'C5', 'E5'][i])), ev.heat + 1.1 + i * 0.12, 0.22);
add(fx, I.noiseSweep(2.4, 300, 3200, { q: 2, pink: false, shape: (x) => x * x }), ev.heat, 0.12);
add(fx, I.pop(1800), ev.grin, 0.25); add(fx, I.woodTick(1), ev.back, 0.3);
add(fx, I.bell(2400, 0.25), ev.read, 0.35); add(fx, I.bell(2400, 0.25), ev.read + 0.16, 0.35);
add(fx, I.thwack(), ev.read, 0.6); add(fx, I.subBoom(0.6, 70, 30), ev.read, 0.6);
add(fx, I.scratch(0.3), ev.freeze - 0.04, 0.5);
""")

SPECS['report'] = dict(
    title='الشهادة', ev={'write': 1.3, 'forged': 1.9, 'show': 2.3, 'mag': 4.6, 'look': 5.5, 'busted': 7.2, 'end': 9.2},
    vo=[(2.45, 2.16, 'hamoudi', 'l1', 'ماما! جبت تسعة بالرياضيات!', ['تسعة']),
        (5.6, 1.34, 'mama', 'l2', 'ليش التسعة لونها أزرق؟', ['أزرق؟'])],
    hook='صلّحت درجتي بالقلم الأزرق ✍️', hookOut=2.2,
    pops=[{'at': 1.9, 'dur': 0.6, 'text': '4 ← 9 ✅', 'y': 520, 'col': '#1E5BFF', 'size': 110},
          {'at': 4.65, 'dur': 0.8, 'text': '🔍', 'y': 520, 'col': '#FFFFFF', 'size': 140},
          {'at': 7.25, 'dur': 0.9, 'text': 'انكشف 💀', 'y': 520, 'col': '#FF4A4A', 'size': 120}],
    flashes=[{'at': 1.9, 'dur': 0.1, 'a': 0.3, 'col': '80,140,255'}, {'at': 7.2, 'dur': 0.12, 'a': 0.45, 'col': '255,60,60'}],
    endq=['منو صلّح درجته قبل؟', 'اكتب "آني" 👇'], markers=['forged', 'busted'], genre='boombap',
    sound='a nervous boom-bap; a scribble for the pen and a ding for the 9; tension on the magnifier; a hard hit + bwomp on BUSTED.',
    bed=[[0, 1.5], [2.3, 4.55], [7.45, 9.15]],
    sfx="""
add(fx, I.scribble(0.4), ev.write - 0.1, 0.4); add(fx, I.thwack(), ev.forged, 0.8); add(fx, I.ting(m('E6'), { gap: 0.03 }), ev.forged + 0.4, 0.15);
add(fx, I.paperFwip(1, 2), ev.show + 0.05, 0.35);
add(fx, I.noiseSweep(0.8, 200, 2400, { q: 1.5, pink: true, shape: (x) => x }), ev.mag, 0.15);
for (let i = 0; i < 6; i++) add(fx, I.heartbeat(), ev.look + i * 0.28, 0.3 + i * 0.05);
add(fx, I.thwack(), ev.busted, 0.7); add(fx, I.subBoom(0.6, 70, 28), ev.busted, 0.6);
add(fx, I.bwomp(), ev.busted + 0.5, 0.4); add(fx, I.thud(90, 0.12, 4), ev.busted + 0.45, 0.4);
""")

SPECS['pot'] = dict(
    title='القدر', ev={'leave': 2.0, 'burn': 3.4, 'mama': 5.4, 'grab': 7.2, 'spray': 7.8, 'foamed': 8.6, 'end': 9.4},
    vo=[(0.3, 1.58, 'mama', 'l1', 'راقب القدر خمس دقايق!', ['القدر', 'دقايق!']),
        (5.45, 2.09, 'mama', 'l2', 'حمودي! الدولمة احترگت!', ['الدولمة', 'احترگت!'])],
    hook='أمي قالتلي راقب القدر 🍲', hookOut=2.0,
    pops=[{'at': 2.05, 'dur': 1.2, 'text': 'بعد ساعة... ⏰', 'y': 520, 'col': '#FFFFFF', 'size': 96},
          {'at': 3.45, 'dur': 0.9, 'text': '🔥🔥🔥', 'y': 520, 'col': '#FFFFFF', 'size': 130},
          {'at': 8.65, 'dur': 0.7, 'text': 'أوبس 💀', 'y': 520, 'col': '#FFFFFF', 'size': 120}],
    flashes=[{'at': 7.8, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['منو حرگ أكل أمه قبل؟', 'اعترف 👇'], markers=['burn', 'spray'], genre='chiptune', bpm=128,
    sound='a happy gaming chiptune while the kitchen burns; crackling fire and a smoke-alarm beep; silence for Mama; a big PSHHH of foam, then a bwomp.',
    bed=[[0.0, 5.35]],
    sfx="""
add(fx, I.woodTick(1), ev.leave, 0.25);
for (let tt = 2.6; tt < ev.spray + 0.4; tt += 0.07) add(fx, I.chipNoise('hat', Math.round(tt * 97)), tt, 0.03 + 0.05 * Math.min(1, (tt - 2.6) / 2));
add(fx, I.thwack(), ev.burn, 0.5); add(fx, I.subBoom(0.6, 70, 30), ev.burn, 0.45);
for (let tt = ev.burn + 0.1; tt < ev.spray; tt += 0.5) add(fx, I.bell(3100, 0.12), tt, 0.12);
add(fx, I.thud(70, 0.12, 3), ev.mama + 0.2, 0.5); add(fx, I.thud(70, 0.12, 5), ev.mama + 0.45, 0.5);
add(fx, I.woodTick(1.3), ev.grab, 0.35);
add(fx, I.noiseSweep(0.85, 5000, 1500, { q: 0.7, pink: false, shape: (x) => Math.min(1, x * 12) * (1 - x * 0.5) }), ev.spray, 0.45);
add(fx, I.thwack(), ev.spray, 0.4);
add(fx, I.bwomp(), ev.foamed + 0.1, 0.45);
""")

SPECS['bill'] = dict(
    title='فاتورة الروبوكس', ev={'grab': 2.4, 'robux': 3.2, 'explain': 4.0, 'chase': 5.8, 'leap': 7.6, 'land': 8.3, 'end': 9.4},
    vo=[(0.3, 2.25, 'mama', 'l1', 'خمسمية ألف؟! على شنو؟!', ['خمسمية', 'ألف؟!']),
        (4.1, 1.77, 'hamoudi', 'l2', 'ماما... خليني أفهمج!', ['أفهمج!'])],
    hook='شحنت روبوكس من رصيد ماما 💎', hookOut=2.2,
    pops=[{'at': 5.85, 'dur': 1.0, 'text': 'مطاردة 🏃‍♂️🩴', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 8.35, 'dur': 0.95, 'text': 'ماما أسرع 💀', 'y': 520, 'col': '#FFD23A', 'size': 110}],
    flashes=[{'at': 3.2, 'dur': 0.12, 'a': 0.35, 'col': '120,255,140'}],
    endq=['منو شحن من رصيد أمه؟', 'اعترف 👇'], markers=['robux', 'land'], genre='edm', bpm=128,
    sound='shock stab on the bill, a cash-register ding for ROBUX, silence for the excuse, then a pumping EDM chase; a whoosh for her flip and a slam on the landing.',
    bed=[[5.8, 8.15], [8.5, 9.35]],
    sfx="""
add(fx, I.subBoom(0.6, 70, 30), 0.25, 0.4);
add(fx, I.paperFwip(1.2, 4), ev.grab, 0.4);
add(fx, I.thwack(), ev.robux, 0.6); add(fx, I.bell(2600, 0.3), ev.robux, 0.35); add(fx, I.ting(m('E7'), { gap: 0.03 }), ev.robux + 0.12, 0.2);
add(fx, I.woodTick(1.1), ev.explain, 0.3);
add(fx, I.noiseSweep(0.7, 300, 3000, { q: 1.2, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.leap, 0.35);
add(fx, I.thwack(), ev.land, 0.8); add(fx, I.subBoom(0.6, 75, 28), ev.land, 0.6);
""")

SPECS['wifi'] = dict(
    title='الواي فاي', ev={'cut': 0.8, 'tries': 3.4, 'mama': 5.8, 'type': 7.0, 'connect': 8.8, 'unplug': 9.3, 'end': 10.2},
    vo=[(1.05, 2.21, 'hamoudi', 'l1', 'ماما! غيرتي باسورد الواي فاي؟!', ['باسورد']),
        (5.85, 2.70, 'mama', 'l2', 'الباسورد: حمودي ما يلعب.', ['حمودي', 'يلعب.'])],
    hook='ماما غيرت باسورد الواي فاي 🔐', hookOut=2.4,
    pops=[{'at': 3.45, 'dur': 1.1, 'text': 'محاولة 100 😩', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 8.85, 'dur': 0.4, 'text': '✅', 'y': 520, 'col': '#FFFFFF', 'size': 140},
          {'at': 9.3, 'dur': 0.8, 'text': '💀', 'y': 520, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 9.3, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['شنو باسورد الواي فاي عدكم؟', 'اكتبه 👇'], markers=['cut', 'unplug'], genre='chiptune', bpm=128,
    sound='a game tune that dies with the internet; keyboard clatter and an error buzz per wrong password; a little win arpeggio on CONNECTED, and the plug pulled with a slam.',
    bed=[[0, 0.7], [8.85, 9.25]],
    sfx="""
add(fx, I.noiseSweep(0.5, 2500, 90, { q: 0.9, pink: true, shape: (x) => Math.exp(-x * 3) }), ev.cut, 0.45); add(fx, I.subBoom(0.6, 70, 28), ev.cut, 0.55); add(fx, I.thwack(), ev.cut, 0.55);
for (let tt = ev.tries; tt < ev.mama - 0.1; tt += 1 / 6) { for (let k = 0; k < 3; k++) add(fx, I.woodTick(2 + k * 0.2), tt + k * 0.035, 0.12); add(fx, I.pulse(m('A2'), 0.06, { duty: 0.5, decay: 12 }), tt + 0.12, 0.08); }
for (let tt = ev.type; tt < ev.connect - 0.2; tt += 0.11) add(fx, I.woodTick(2.2), tt, 0.1);
for (const [i, n] of ['C5', 'E5', 'G5'].entries()) add(keys, I.pulse(m(n), 0.12, { duty: 0.25, decay: 8 }), ev.connect + i * 0.08, 0.1);
add(fx, I.thwack(), ev.unplug, 0.8); add(fx, I.subBoom(0.6, 70, 28), ev.unplug, 0.6); add(fx, I.bwomp(), ev.unplug + 0.25, 0.4);
""")

SPECS['robrun'] = dict(
    title='روب رن ويا ماما', ev={'mama': 1.2, 'flip': 3.4, 'land': 4.4, 'fall': 5.2, 'dive': 5.6, 'catch': 6.4, 'safe': 7.2, 'end': 8.8},
    vo=[(0.3, 1.98, 'hamoudi', 'l1', 'ماما وگفي! بس جولة وحدة!', ['وگفي!', 'وحدة!']),
        (2.45, 0.68, 'mama', 'l2', 'تعال هنا!', ['هنا!'])],
    hook='روب رن.. بس ماما تلاحگك 🩴', hookOut=2.2,
    pops=[{'at': 3.45, 'dur': 0.9, 'text': 'ماما باركور 😳', 'y': 520, 'col': '#FFD23A', 'size': 100},
          {'at': 6.45, 'dur': 0.9, 'text': 'انلزم 💀', 'y': 520, 'col': '#FFFFFF', 'size': 120}],
    flashes=[{'at': 6.4, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['أمك تلحگك لو لا؟', 'اكتبها 👇'], markers=['flip', 'catch'], genre='edm', bpm=132,
    sound='a running EDM beat; whoosh + hit on the triple flip; a falling whistle over the lava; a hard catch slam and a sad bwomp.',
    bed=[[0, 3.3], [3.6, 5.1], [7.3, 8.75]],
    sfx="""
add(fx, I.thwack(), ev.flip, 0.7); add(fx, I.subBoom(0.5, 80, 30), ev.flip, 0.5); add(fx, I.noiseSweep(0.9, 300, 3200, { q: 1.2, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.flip + 0.05, 0.3);
add(fx, I.thud(80, 0.12, 2), ev.land, 0.5);
add(fx, I.whistle(1.1), ev.fall, 0.3); add(fx, I.subBoom(1.0, 50, 30), ev.fall + 0.2, 0.25);
add(fx, I.thwack(), ev.catch, 0.8); add(fx, I.subBoom(0.6, 75, 28), ev.catch, 0.6);
add(fx, I.bwomp(), ev.safe + 0.15, 0.45);
""")

SPECS['cold'] = dict(
    title='البرد', ev={'dress': 1.7, 'stuck': 4.4, 'tip': 6.8, 'land': 8.6, 'end': 9.6},
    vo=[(0.2, 1.36, 'mama', 'l1', 'البس يمّه، برد اليوم!', ['برد']),
        (4.35, 2.19, 'hamoudi', 'l2', 'ماما... ما أگدر أتحرك!', ['أتحرك!'])],
    hook='ماما لبستني 7 بلوزات 🥶', hookOut=1.6,
    pops=[{'at': 1.7 + i * 0.36, 'dur': 0.33, 'text': f'🧥 x{i + 1}', 'y': 520, 'col': '#FFFFFF', 'size': 90 + i * 8} for i in range(7)] +
         [{'at': 8.65, 'dur': 0.9, 'text': 'صرت كرة ⚽💀', 'y': 520, 'col': '#FFD23A', 'size': 110}],
    flashes=[{'at': 8.6, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['أمك تلبسك هيچ بالشتا؟', 'اكتب كم بلوزة 👇'], markers=['dress', 'land'], genre='lofi',
    sound='a sleepy winter lofi; a puffy pop that climbs in pitch with every sweater; bumps down every stair; a heavy thud at the bottom.',
    bed=[[0, 1.6], [8.7, 9.55]],
    sfx="""
for (let i = 0; i < 7; i++) { add(fx, I.pop(900 + i * 220, i), ev.dress + i * 0.36, 0.45); add(fx, I.paperFwip(0.8 + i * 0.1, i), ev.dress + i * 0.36 + 0.02, 0.2); }
add(fx, I.thwack(), ev.dress, 0.5);
add(fx, I.noiseSweep(0.4, 1500, 300, { q: 1, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.tip, 0.25);
for (let i = 0; i < 9; i++) add(fx, I.thud(70 + (i % 3) * 10, 0.1, i), ev.tip + 0.25 + i * 0.17, 0.4);
add(fx, I.thwack(), ev.land, 0.7); add(fx, I.subBoom(0.6, 70, 28), ev.land, 0.6); add(fx, I.boing(), ev.land + 0.2, 0.3);
""")

SPECS['aunt'] = dict(
    title='الخالة', ev={'aunt': 1.0, 'hello': 2.1, 'hug': 4.0, 'kiss': 4.4, 'pinch': 6.8, 'drop': 8.0, 'end': 9.2},
    vo=[(0.2, 1.64, 'mama', 'l1', 'حمودي، سلّم على خالتك!', ['خالتك!']),
        (2.15, 1.74, 'aunt', 'l2', 'يا عيني! شكد كبرت!', ['كبرت!'])],
    hook='زيارة الخالة العراقية 💋', hookOut=2.0,
    pops=[{'at': 6.2, 'dur': 0.6, 'text': '💋 x10', 'y': 520, 'col': '#FF4F9A', 'size': 120},
          {'at': 8.05, 'dur': 1.0, 'text': 'K.O 💀', 'y': 520, 'col': '#FFFFFF', 'size': 130}],
    flashes=[{'at': 8.5, 'dur': 0.12, 'a': 0.35, 'col': '255,120,180'}],
    endq=['خالتك هم تسويها؟', 'تاگ خالتك 👇'], markers=['hug', 'drop'], genre='desi', chords='major',
    sound='a sweet family tune; a crushing hug squeeze; ten smacking kiss pops; a stretchy boing for the pinch; a knock-out thud.',
    bed=[[0, 3.9], [8.6, 9.15]],
    sfx="""
for (let i = 0; i < 4; i++) add(fx, I.woodTick(1 + i * 0.1), ev.aunt + i * 0.25, 0.15);
add(fx, I.thwack(), ev.hug, 0.6); add(fx, I.subBoom(0.4, 80, 30), ev.hug, 0.5);
for (let i = 0; i < 10; i++) add(fx, I.pop(2400 + (i % 3) * 300, i), ev.kiss + i * 0.24, 0.4);
add(fx, I.boing(), ev.pinch, 0.45); add(fx, I.boing(), ev.pinch + 0.5, 0.35);
add(fx, I.thwack(), ev.drop, 0.6); add(fx, I.thud(60, 0.2, 4), ev.drop + 0.5, 0.6); add(fx, I.subBoom(0.5, 70, 28), ev.drop + 0.5, 0.5);
for (let i = 0; i < 3; i++) add(fx, I.ting(m('C7') + i * 4, { gap: 0.03 }), ev.drop + 0.8 + i * 0.12, 0.1);
""")

SPECS['market'] = dict(
    title='المفاصلة', ev={'night': 2.6, 'plead': 4.6, 'give': 7.4, 'drag': 7.9, 'end': 9.6},
    vo=[(0.2, 2.11, 'mama', 'l1', 'بألف؟ لا، بخمسمية!', ['بخمسمية!']),
        (4.55, 2.57, 'hamoudi', 'l2', 'خذيه كله ببلاش، بس روحي!', ['ببلاش،', 'روحي!'])],
    hook='ماما تفاصل على طماطة وحدة 🍅', hookOut=2.2,
    pops=[{'at': 2.7, 'dur': 1.4, 'text': '⏰ بعد 5 ساعات', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 7.95, 'dur': 1.0, 'text': 'اشترت المحل 😂', 'y': 520, 'col': '#FFD23A', 'size': 110}],
    flashes=[{'at': 7.4, 'dur': 0.12, 'a': 0.35, 'col': '255,255,255'}],
    endq=['أمك تفاصل هيچ؟', 'اكتب أقوى مفاصلة 👇'], markers=['night', 'give'], genre='desi',
    sound='a bazaar desi groove; a clock tick-tock through the time-lapse; a hit when he gives up the whole stall; wheels rumbling away.',
    bed=[[0, 2.5], [7.5, 9.55]],
    sfx="""
add(fx, I.thwack(), ev.night, 0.5); add(fx, I.subBoom(0.4, 80, 30), ev.night, 0.4);
for (let tt = ev.night + 0.2; tt < ev.plead; tt += 0.25) add(fx, I.woodTick(1 + ((tt * 4) % 2) * 0.3), tt, 0.18);
add(fx, I.thwack(), ev.give, 0.7); add(fx, I.subBoom(0.5, 75, 28), ev.give, 0.6);
for (let i = 0; i < 8; i++) add(fx, I.thud(90 + (i % 2) * 20, 0.08, i), ev.drag + 0.1 + i * 0.2, 0.25);
""")

SPECS['amper'] = dict(
    title='الأمبيرات', ev={'cut': 1.0, 'out': 2.4, 'arrive': 4.4, 'stare': 4.6, 'pull': 6.0, 'start': 6.6, 'end': 8.6},
    vo=[(1.15, 1.60, 'hamoudi', 'l1', 'المولدجي گطع الأمبير!', ['الأمبير!']),
        (4.75, 0.82, 'mama', 'l2', 'روح شغّل المولدة.', ['شغّل'])],
    hook='المولدجي گطع الأمبير.. ماما طلعتله 😤⚡', hookOut=1.0,
    pops=[{'at': 4.65, 'dur': 1.2, 'text': '👁️👁️', 'y': 520, 'col': '#FF4040', 'size': 130},
          {'at': 6.7, 'dur': 1.0, 'text': 'رجعت الكهرباء ⚡', 'y': 520, 'col': '#FFD23A', 'size': 110}],
    flashes=[{'at': 6.6, 'dur': 0.12, 'a': 0.35, 'col': '255,230,160'}],
    endq=['مولدجيتكم يخاف من أمك؟', 'اكتبها 👇'], markers=['cut', 'start'], genre='boombap', bpm=90,
    sound='a boom-bap beat that dies with the power; dark hum and footsteps; a low drone under the look; the generator roars back to life.',
    bed=[[0, 0.95], [6.7, 8.55]],
    sfx="""
add(fx, I.thwack(), ev.cut, 0.7); add(fx, I.subBoom(0.6, 60, 25), ev.cut, 0.6); add(fx, I.bwomp(), ev.cut + 0.2, 0.35);
for (let i = 0; i < 7; i++) add(fx, I.thud(90, 0.07, i), ev.out + 0.15 + i * 0.28, 0.25);
add(fx, I.subBoom(1.3, 45, 30), ev.stare, 0.35);
for (let i = 0; i < 4; i++) add(fx, I.noiseSweep(0.18, 200, 1200, { q: 1, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.pull + i * 0.14, 0.25);
add(fx, I.thwack(), ev.start, 0.8); add(fx, I.subBoom(0.7, 55, 25), ev.start, 0.6);
for (let tt = ev.start + 0.1; tt < ev.end; tt += 0.06) add(fx, I.thud(55, 0.05, tt * 10), tt, 0.12);
""")

SPECS['guest'] = dict(
    title='الضيف الثقيل', ev={'arrive': 0.2, 'stay': 1.8, 'days': 3.4, 'ask': 6.0, 'frame': 8.3, 'end': 9.4},
    vo=[(0.3, 1.36, 'aunt', 'l1', 'بس خمس دقايق وأمشي!', ['دقايق']),
        (1.7, 1.45, 'mama', 'l2', 'لا والله، ابقى للعشا!', ['للعشا!']),
        (6.0, 2.00, 'hamoudi', 'l3', 'عمو... انت ساكن ويانا؟', ['ساكن'])],
    hook='ضيف گال 5 دقايق.. صارله 3 أيام 💀', hookOut=1.6,
    pops=[{'at': 3.45 + i * 0.85, 'dur': 0.7, 'text': f'📅 اليوم {i + 1}', 'y': 520, 'col': '#FFFFFF', 'size': 100} for i in range(3)] +
         [{'at': 8.35, 'dur': 1.0, 'text': 'صار صاحب البيت 🏠', 'y': 520, 'col': '#FFD23A', 'size': 100}],
    flashes=[{'at': 8.3, 'dur': 0.12, 'a': 0.35, 'col': '255,255,255'}],
    endq=['عدكم ضيف هيچ؟', 'تاگه 👇'], markers=['days', 'frame'], genre='lofi', chords='major',
    sound='a homey lofi tune; a ding for each new day; tea glass clinks; a framed-picture clunk and a dramatic sting at the end.',
    bed=[[0, 3.3], [8.4, 9.35]],
    sfx="""
add(fx, I.woodTick(1.2), ev.arrive, 0.3); add(fx, I.woodTick(1.0), ev.arrive + 0.2, 0.3);
for (let i = 0; i < 3; i++) { add(fx, I.ting(m('E6') + i * 3, { gap: 0.04 }), ev.days + i * 0.85, 0.25); add(fx, I.pop(1600, i), ev.days + i * 0.85 + 0.4, 0.2); }
add(fx, I.thwack(), ev.days, 0.5); add(fx, I.subBoom(0.4, 80, 30), ev.days, 0.4);
add(fx, I.thwack(), ev.frame, 0.7); add(fx, I.subBoom(0.6, 65, 28), ev.frame, 0.6); add(fx, I.bwomp(), ev.frame + 0.3, 0.35);
""")

SPECS['tiktok'] = dict(
    title='ماما والتيك توك', ev={'spy': 0.2, 'dance': 2.0, 'viral': 4.2, 'ask': 5.6, 'fans': 7.6, 'end': 9.4},
    vo=[(5.55, 1.79, 'hamoudi', 'l1', 'ماما! انتي صرتي ترند؟!', ['ترند؟!']),
        (7.8, 1.38, 'mama', 'l2', 'مليون لايك يمّه!', ['مليون'])],
    hook='ماما فتحت تيك توك حتى تراقبني 👀', hookOut=1.9,
    pops=[{'at': 4.25, 'dur': 1.2, 'text': '❤️ 1M', 'y': 520, 'col': '#FF2D6F', 'size': 130},
          {'at': 7.65, 'dur': 1.0, 'text': 'صارت مشهورة 😎', 'y': 520, 'col': '#25F4EE', 'size': 100}],
    flashes=[{'at': 4.2, 'dur': 0.12, 'a': 0.35, 'col': '255,80,140'}],
    endq=['أمك عدها تيك توك؟', 'اكتب يوزرها 👇'], markers=['viral', 'fans'], genre='edm', bpm=124,
    sound='a sneaky pizzicato spy bit, then a viral dance EDM beat; a pop storm of likes; crowd camera clicks at the end.',
    bed=[[2.0, 4.1], [4.5, 7.5]], bedGain=0.38,
    sfx="""
for (let i = 0; i < 6; i++) add(fx, I.woodTick(1.4 - (i % 2) * 0.3), ev.spy + 0.1 + i * 0.3, 0.2);
add(fx, I.thwack(), ev.viral, 0.7); add(fx, I.subBoom(0.6, 75, 28), ev.viral, 0.6);
for (let i = 0; i < 14; i++) add(fx, I.pop(1800 + (i % 4) * 350, i), ev.viral + 0.15 + i * 0.07, 0.3);
add(fx, I.thwack(), ev.fans, 0.6); add(fx, I.subBoom(0.5, 80, 30), ev.fans, 0.5);
for (let i = 0; i < 8; i++) add(fx, I.paperFwip(1.6, i), ev.fans + 0.5 + i * 0.16, 0.25);
""")

SPECS['gift'] = dict(
    title='هدية الدرجة الكاملة', ev={'run': 0.2, 'show': 1.4, 'promise': 2.4, 'dream': 3.8, 'box': 5.6, 'open': 6.4, 'ask': 7.0, 'end': 9.2},
    vo=[(0.2, 1.95, 'hamoudi', 'l1', 'ماما! جبت ميه!', ['ميه!']),
        (2.4, 1.09, 'mama', 'l2', 'تستاهل سيارة!', ['سيارة!']),
        (6.6, 1.60, 'hamoudi', 'l3', 'هاي... سيارة؟', ['سيارة؟'])],
    hook='ماما وعدتني بسيارة إذا جبت 100 🚗', hookOut=2.2,
    pops=[{'at': 3.85, 'dur': 1.4, 'text': '🚗✨ حلم', 'y': 520, 'col': '#FFFFFF', 'size': 110},
          {'at': 8.3, 'dur': 0.8, 'text': '🚗 صغيرونة 💀', 'y': 520, 'col': '#FFD23A', 'size': 100}],
    flashes=[{'at': 3.8, 'dur': 0.12, 'a': 0.35, 'col': '255,220,140'}],
    endq=['أمك شنو وعدتك؟', 'واشنو طلعت؟ 👇'], markers=['dream', 'open'], genre='chiptune', chords='major',
    sound='a happy chiptune for the 100; a dreamy shimmer for the dream car; a gift-box pop and a tiny toy-car squeak; a sad trombone.',
    bed=[[0, 3.7], [3.95, 5.5]],
    sfx="""
add(fx, I.paperFwip(1, 1), ev.show, 0.4); add(fx, I.ting(m('G6'), { gap: 0.03 }), ev.show + 0.1, 0.25);
add(fx, I.thwack(), ev.dream, 0.6); add(fx, I.subBoom(0.5, 80, 30), ev.dream, 0.5);
for (let i = 0; i < 6; i++) add(fx, I.ting(m('C6') + i * 2, { gap: 0.03 }), ev.dream + 0.15 + i * 0.12, 0.15);
add(fx, I.pop(700, 1), ev.box, 0.4);
add(fx, I.thwack(), ev.open, 0.6); add(fx, I.subBoom(0.4, 90, 30), ev.open, 0.5); add(fx, I.pop(3200, 2), ev.open + 0.5, 0.3);
add(fx, I.bwomp(), ev.ask + 1.3, 0.45);
""")

SPECS['thief2'] = dict(
    title='الحرامي جزء 2', ev={'come': 0.2, 'door': 3.6, 'throw': 5.4, 'hit': 6.0, 'flee': 6.8, 'end': 9.0},
    vo=[(0.8, 2.40, 'hamoudi', 'l1', 'ماما... الحرامي رجع ويا جماعته!', ['جماعته!']),
        (3.8, 1.09, 'mama', 'l2', 'وآني جبت خواتي.', ['خواتي.'])],
    hook='الحرامي رجع ويا جماعته 🦹🦹🦹', hookOut=2.0,
    pops=[{'at': 4.0, 'dur': 1.2, 'text': '🩴🩴🩴🩴', 'y': 520, 'col': '#FFFFFF', 'size': 110},
          {'at': 6.85, 'dur': 1.0, 'text': 'انهزموا 😂', 'y': 520, 'col': '#FFD23A', 'size': 120}],
    flashes=[{'at': 6.0, 'dur': 0.12, 'a': 0.4, 'col': '255,255,255'}],
    endq=['خالاتك يجون وياكم؟', 'تاگهم 👇'], markers=['door', 'hit'], genre='boombap', bpm=92,
    sound='a sneaky heist beat; a door slam and a hero sting for the sisters; four whooshing slippers then a big four-way smack; running feet.',
    bed=[[0, 3.5], [6.9, 8.95]],
    sfx="""
add(fx, I.thwack(), ev.door, 0.7); add(fx, I.subBoom(0.6, 70, 28), ev.door, 0.6);
for (let i = 0; i < 4; i++) add(fx, I.woodTick(0.9), ev.door + 0.25 + i * 0.18, 0.3);
for (let i = 0; i < 4; i++) add(fx, I.noiseSweep(0.45, 400, 2600, { q: 1.4, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.throw + i * 0.03, 0.18);
add(fx, I.thwack(), ev.hit, 0.9); add(fx, I.subBoom(0.6, 75, 28), ev.hit, 0.6);
for (let i = 1; i < 4; i++) add(fx, I.thwack(), ev.hit + i * 0.07, 0.4);
for (let i = 0; i < 10; i++) add(fx, I.thud(110, 0.05, i), ev.flee + i * 0.12, 0.22);
""")

SPECS['newyear'] = dict(
    title='راس السنة', ev={'light': 0.4, 'launch': 2.2, 'burst': 3.0, 'rocket2': 4.0, 'crash': 5.2, 'mama': 6.2, 'end': 8.8},
    vo=[(0.2, 1.76, 'hamoudi', 'l1', 'سنة حلوة يا عراق!', ['عراق!']),
        (6.6, 0.63, 'mama', 'l2', 'حمـــودي!', ['حمـــودي!'])],
    hook='ألعاب نارية راس السنة 🎆', hookOut=2.0,
    pops=[{'at': 4.1, 'dur': 1.0, 'text': 'لا لا لا 😨', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 7.0, 'dur': 1.1, 'text': 'دخلت غرفة ماما 💀', 'y': 520, 'col': '#FF4A4A', 'size': 100}],
    flashes=[{'at': 3.0, 'dur': 0.12, 'a': 0.3, 'col': '255,230,180'}, {'at': 5.2, 'dur': 0.12, 'a': 0.4, 'col': '255,180,120'}],
    endq=['شنو سويت براس السنة؟', 'اعترف 👇'], markers=['burst', 'crash'], genre='edm', bpm=128, chords='major',
    sound='a festive EDM countdown; a rocket whistle and a big firework crackle; a wobbly whistle then a window crash boom; silence for Mama.',
    bed=[[0, 1.5]],
    sfx="""
add(fx, I.noiseSweep(0.5, 500, 4000, { q: 1.4, pink: true, shape: (x) => x }), ev.light, 0.15);
add(fx, I.whistle(0.6), ev.launch, 0.25);
add(fx, I.thwack(), ev.burst, 0.9);
for (let i = 0; i < 12; i++) add(fx, I.pop(2600 + (i % 4) * 400, i), ev.burst + 0.1 + i * 0.06, 0.18);
add(fx, I.noiseSweep(0.7, 2400, 600, { q: 2, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.rocket2 + 0.1, 0.25);
add(fx, I.thwack(), ev.crash, 0.9); add(fx, I.bwomp(), ev.crash + 0.35, 0.35);
add(fx, I.thud(80, 0.12, 3), ev.mama + 0.3, 0.4);
""")

SPECS['suhoor'] = dict(
    title='السحور', ev={'wake': 0.2, 'sleep': 1.8, 'lapse': 2.4, 'up': 5.6, 'answer': 8.4, 'end': 9.6},
    vo=[(0.3, 1.23, 'mama', 'l1', 'گوم للسحور!', ['للسحور!']),
        (5.8, 2.51, 'hamoudi', 'l2', 'ماما... وصل السحور؟', ['السحور؟']),
        (8.45, 0.87, 'mama', 'l3', 'هسه المغرب!', ['المغرب!'])],
    hook='ماما گعدتني للسحور 🌙', hookOut=1.6,
    pops=[{'at': 2.45, 'dur': 1.2, 'text': '5 دقايق بس 😴', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 8.5, 'dur': 1.0, 'text': 'نام يوم كامل 💀', 'y': 520, 'col': '#FFD23A', 'size': 100}],
    flashes=[{'at': 5.6, 'dur': 0.12, 'a': 0.3, 'col': '255,200,140'}],
    endq=['منو ينام على السحور؟', 'اعترف 👇'], markers=['lapse', 'up'], genre='lofi', chords='major',
    sound='a soft Ramadan lofi; snores; a ticking clock that speeds up through the day; an alarm jolt when he sits up; a cannon boom for maghrib.',
    bed=[[0, 2.3], [2.5, 5.5]], bedGain=0.36,
    sfx="""
for (let i = 0; i < 3; i++) add(fx, I.noiseSweep(0.6, 200, 500, { q: 1, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.sleep + i * 0.9, 0.12);
add(fx, I.thwack(), ev.lapse, 0.5); add(fx, I.subBoom(0.4, 85, 30), ev.lapse, 0.4);
for (let tt = ev.lapse + 0.15, g = 0.3; tt < ev.up - 0.35; tt += g, g = Math.max(0.07, g * 0.9)) add(fx, I.woodTick(1.3), tt, 0.2);
add(fx, I.thwack(), ev.up, 0.7); add(fx, I.subBoom(0.5, 75, 28), ev.up, 0.5);
for (let i = 0; i < 4; i++) add(fx, I.ting(m('A6'), { gap: 0.02 }), ev.up + 0.05 + i * 0.1, 0.12);
add(fx, I.subBoom(0.9, 45, 25), ev.answer + 0.95, 0.5);
""")

SPECS['hide'] = dict(
    title='المخبأ', ev={'climb': 0.2, 'hide': 1.8, 'mama': 3.2, 'on': 4.0, 'fly': 5.0, 'land': 6.0, 'end': 9.0},
    vo=[(0.3, 1.80, 'hamoudi', 'l1', 'هنا محد يلگاها.', ['محد']),
        (6.3, 2.48, 'mama', 'l2', 'حمودي... ليش الشهادة بالمروحة؟', ['بالمروحة؟'])],
    hook='خبيت الشهادة بمكان محد يلگاه 🤫', hookOut=1.9,
    pops=[{'at': 4.0, 'dur': 0.9, 'text': 'شغلت المروحة 😨', 'y': 520, 'col': '#FFFFFF', 'size': 100},
          {'at': 6.05, 'dur': 0.8, 'text': '3/10 ❌', 'y': 520, 'col': '#FF4A4A', 'size': 120}],
    flashes=[{'at': 6.0, 'dur': 0.12, 'a': 0.35, 'col': '255,255,255'}],
    endq=['وين تخبي الشهادة؟', 'اكتب مخبأك 👇'], markers=['on', 'land'], genre='chiptune',
    sound='a sneaky chiptune; a chair creak; the fan clicks on and whirs up; the paper flutters around; a slap of paper in Mama\'s hand.',
    bed=[[0, 3.9], [4.1, 5.9]], bedGain=0.38,
    sfx="""
add(fx, I.woodTick(0.8), ev.climb, 0.3); add(fx, I.paperFwip(1, 1), ev.hide - 0.4, 0.35);
add(fx, I.thwack(), ev.on, 0.6); add(fx, I.subBoom(0.4, 85, 30), ev.on, 0.5);
for (let i = 0; i < 14; i++) add(fx, I.noiseSweep(0.12, 300 + i * 40, 900 + i * 90, { q: 1, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.on + 0.2 + i * 0.13, 0.12);
for (let i = 0; i < 5; i++) add(fx, I.paperFwip(1.3, i), ev.fly + i * 0.18, 0.25);
add(fx, I.thwack(), ev.land, 0.7); add(fx, I.subBoom(0.5, 75, 28), ev.land, 0.5);
""")

SPECS['valentine'] = dict(
    title='عيد الحب', ev={'enter': 0.2, 'give': 2.0, 'sus': 2.6, 'look': 4.0, 'reveal': 5.6, 'rage': 6.8, 'end': 8.4},
    vo=[(0.1, 1.63, 'hamoudi', 'l1', 'ماما، هذا الورد إلج!', ['الورد']),
        (2.65, 0.75, 'mama', 'l2', 'شمكسر؟!', ['شمكسر؟!'])],
    hook='جبت ورد لماما بعيد الحب 🌹', hookOut=1.8,
    pops=[{'at': 3.45, 'dur': 0.9, 'text': '🤨', 'y': 520, 'col': '#FFFFFF', 'size': 150},
          {'at': 5.65, 'dur': 1.0, 'text': 'التلفزيون 💀', 'y': 520, 'col': '#FF4A4A', 'size': 110}],
    flashes=[{'at': 5.6, 'dur': 0.12, 'a': 0.35, 'col': '255,255,255'}],
    endq=['أمك تعرف من تجيبلها هدية؟', 'اكتب شنو كسرت 👇'], markers=['give', 'reveal'], genre='desi', chords='major',
    sound='a sweet romantic tune; a sparkle when he presents the roses; a record-scratch silence; a glass crack sting on the TV reveal.',
    bed=[[0, 1.95], [2.15, 2.55]],
    sfx="""
add(fx, I.thwack(), ev.give, 0.45); add(fx, I.subBoom(0.3, 90, 30), ev.give, 0.35);
for (let i = 0; i < 5; i++) add(fx, I.ting(m('E6') + i * 3, { gap: 0.03 }), ev.give + 0.08 + i * 0.08, 0.15);
for (let i = 0; i < 5; i++) add(fx, I.heartbeat(), ev.look + i * 0.26, 0.25 + i * 0.04);
add(fx, I.thwack(), ev.reveal, 0.8); add(fx, I.subBoom(0.6, 70, 28), ev.reveal, 0.6);
for (let i = 0; i < 6; i++) add(fx, I.ting(m('C7') + (i % 3) * 5, { gap: 0.02 }), ev.reveal + 0.05 + i * 0.05, 0.12);
add(fx, I.thud(70, 0.15, 4), ev.rage, 0.5); add(fx, I.bwomp(), ev.rage + 0.3, 0.35);
""")

# ---------------- rb15: five 15-second shorts with the cinematic look (look.js) ----------------
SPECS['exam'] = dict(
    title='ليلة الامتحان', gate=True, bpm=96,
    ev={'study': 0.2, 'phone': 3.4, 'lapse': 5.4, 'door': 7.6, 'grab': 10.0, 'flip': 12.6, 'end': 14.4},
    vo=[(0.3, 2.90, 'hamoudi', 'l1', 'باچر امتحان... لازم أدرس للصبح!', ['أدرس']),
        (3.6, 1.68, 'hamoudi', 'l2', 'بس دقيقة وحدة تيك توك.', ['تيك', 'توك.']),
        (7.8, 2.22, 'mama', 'l3', 'حمودي! دا تدرس لو نايم؟', ['تدرس']),
        (10.1, 2.46, 'hamoudi', 'l4', 'أدرس ماما... أدرس!', ['أدرس!']),
        (12.7, 1.63, 'mama', 'l5', 'زين ليش الكتاب مگلوب؟!', ['مگلوب؟!'])],
    hook='ليلة الامتحان بالعراق 📚', hookOut=2.0,
    pops=[{'at': 5.5, 'dur': 1.8, 'text': '⏰ 3:00 الفجر', 'y': 520, 'col': '#FFFFFF', 'size': 96},
          {'at': 12.65, 'dur': 0.9, 'text': '🙃📕', 'y': 520, 'col': '#FFFFFF', 'size': 140}],
    flashes=[{'at': 7.6, 'dur': 0.16, 'a': 0.25, 'col': '255,236,200'}],
    endq=['انت هم تدرس هيچ؟', 'اكتب كم ساعة تدرس 👇'], markers=['phone', 'door', 'flip'], genre='lofi',
    sound='a sleepy lo-fi study beat; a phone unlock chime; a fast clock tick time-lapse; the door bangs open; a record stop on the upside-down book.',
    bed=[[0, 3.3], [3.5, 7.5]], bedGain=0.36,
    sfx="""
add(fx, I.woodTick(1.3), ev.study + 0.6, 0.2); add(fx, I.paperFwip(1, 3), ev.study + 1.6, 0.25);
add(fx, I.thwack(), ev.phone, 0.6); for (let i = 0; i < 3; i++) add(fx, I.ting(m('E6') + i * 4, { gap: 0.03 }), ev.phone + 0.12 + i * 0.07, 0.12);
for (let i = 0; i < 16; i++) add(fx, I.woodTick(1.6 + (i % 2) * 0.3), ev.lapse + 0.15 + i * 0.12, 0.16);
add(fx, I.thwack(), ev.door, 0.85); add(fx, I.subBoom(0.4, 80, 30), ev.door, 0.4);
add(fx, I.paperFwip(1.2, 5), ev.grab - 0.05, 0.35);
add(fx, I.thwack(), ev.flip, 0.8); add(fx, I.scratch(0.3), ev.flip + 0.35, 0.3);
""")

SPECS['rain'] = dict(
    title='أول مطرة', gate=True, bpm=110,
    ev={'look': 0.2, 'run': 2.8, 'splash': 4.2, 'ping': 6.4, 'bolt': 8.8, 'lie': 9.1, 'mama': 11.6, 'end': 14.4},
    vo=[(0.4, 2.19, 'hamoudi', 'l1', 'مطر! يعني باچر عطلة!', ['عطلة!']),
        (6.7, 1.92, 'hamoudi', 'l2', 'شنوو؟ الدوام رسمي؟!', ['رسمي؟!']),
        (9.3, 3.16, 'hamoudi', 'l3', 'ماما... آني مريض...', ['مريض...']),
        (12.1, 2.19, 'mama', 'l4', 'گوم! حتى لو تغرگ تروح للمدرسة!', ['للمدرسة!'])],
    hook='أول مطرة ببغداد 🌧️', hookOut=2.2,
    pops=[{'at': 6.45, 'dur': 1.2, 'text': 'الدوام رسمي ✅', 'y': 520, 'col': '#FF4A4A', 'size': 100}],
    flashes=[{'at': 8.8, 'dur': 0.14, 'a': 0.3, 'col': '210,225,255'}],
    endq=['انتو المطر عدكم عطلة؟', 'اكتب محافظتك 👇'], markers=['splash', 'ping'], genre='afrobeats', chords='major',
    sound='steady rain and distant thunder; a happy bouncy beat while he dances; a big splash; a phone ping kills the music; thunder; Mama is unimpressed.',
    bed=[[2.8, 6.3]], bedGain=0.36,
    sfx="""
for (let i = 0; i < 60; i++) add(fx, I.noiseSweep(0.4, 2500, 3500, { q: 0.6, pink: true, seed: 40 + i }), i * 0.24, 0.06);
add(fx, I.subBoom(1.6, 55, 25), 0.15, 0.25);
add(fx, I.tvClick(), ev.run, 0.3);
add(fx, I.thwack(), ev.splash, 0.75); add(fx, I.noiseSweep(0.5, 3000, 500, { q: 0.8, pink: true }), ev.splash + 0.02, 0.4);
add(fx, I.thwack(), ev.ping, 0.55); for (let i = 0; i < 2; i++) add(fx, I.ting(m('A6') + i * 5, { gap: 0.04 }), ev.ping + 0.06 + i * 0.09, 0.2);
add(fx, I.subBoom(1.8, 50, 22), ev.bolt, 0.6); add(fx, I.noiseSweep(1.2, 4000, 200, { q: 0.5, pink: true }), ev.bolt, 0.25);
add(fx, I.noiseSweep(0.4, 2400, 600, { q: 0.8, pink: true }), ev.lie, 0.3);
add(fx, I.thud(80, 0.12, 3), ev.mama, 0.4);
""")

SPECS['cake'] = dict(
    title='كيكة ماما', gate=True, bpm=104,
    ev={'mix': 0.2, 'boom': 3.6, 'oven': 5.2, 'dark': 7.0, 'enter': 7.5, 'wish': 8.0, 'lights': 11.2, 'blow': 13.0, 'end': 14.4},
    vo=[(0.3, 2.52, 'hamoudi', 'l1', 'اليوم عيد ميلاد ماما... راح أسويلها كيكة!', ['كيكة!']),
        (3.95, 0.97, 'hamoudi', 'l2', 'لا لا لا لا!', ['لا!']),
        (8.0, 1.36, 'hamoudi', 'l3', 'عيد ميلاد سعيد ماما!', ['سعيد']),
        (9.6, 1.10, 'mama', 'l4', 'يا روحي حمودي...', ['روحي']),
        (11.5, 1.22, 'mama', 'l5', 'منو راح ينظف المطبخ؟!', ['المطبخ؟!'])],
    hook='سويت كيكة لعيد ميلاد ماما 🎂', hookOut=2.4,
    pops=[{'at': 3.65, 'dur': 0.9, 'text': '💥', 'y': 520, 'col': '#FFFFFF', 'size': 150},
          {'at': 11.25, 'dur': 1.0, 'text': 'المطبخ 💀', 'y': 520, 'col': '#FF4A4A', 'size': 110}],
    flashes=[{'at': 3.6, 'dur': 0.14, 'a': 0.35, 'col': '255,255,255'}],
    endq=['شنو سويت لأمك بعيد ميلادها؟', 'اكتب هديتك 👇'], markers=['boom', 'dark', 'lights'], genre='desi', chords='major',
    sound='a cheerful baking tune; a mixer whirr that explodes into a flour poof; an oven ding with smoke; the lights click off, a soft music-box happy birthday by candlelight; lights click on to a stinger.',
    bed=[[0, 3.5], [7.9, 11.1]], bedGain=0.36,
    sfx="""
add(fx, I.noiseSweep(1.4, 300, 900, { q: 2, pink: false, shape: (x) => x }), ev.boom - 1.45, 0.2);
add(fx, I.thwack(), ev.boom, 0.85); add(fx, I.subBoom(0.6, 75, 28), ev.boom, 0.5); add(fx, I.noiseSweep(0.8, 4000, 600, { q: 0.6, pink: true }), ev.boom + 0.03, 0.3);
add(fx, I.ting(m('C6'), { gap: 0.2 }), ev.oven, 0.3); add(fx, I.noiseSweep(1.2, 200, 1200, { q: 0.7, pink: true }), ev.oven + 0.2, 0.15);
add(fx, I.thwack(), ev.dark, 0.6);
for (let i = 0; i < 4; i++) add(fx, I.ting(m('G5') + [0, 2, 4, 7][i], { gap: 0.05 }), ev.enter + i * 0.12, 0.12);
add(fx, I.thwack(), ev.lights, 0.8); add(fx, I.subBoom(0.5, 70, 28), ev.lights, 0.45);
add(fx, I.noiseSweep(0.5, 1200, 300, { q: 0.8, pink: true }), ev.blow, 0.35);
""")

SPECS['phone'] = dict(
    title='الموبايل الجديد', gate=True, bpm=100,
    ev={'box': 0.2, 'open': 2.8, 'tea': 5.8, 'walk': 7.6, 'trip': 8.6, 'splash': 10.0, 'cry': 10.3, 'rice': 12.2, 'end': 14.4},
    vo=[(0.3, 2.19, 'hamoudi', 'l1', 'أخيراً... الموبايل الجديد وصل!', ['الموبايل']),
        (5.9, 1.72, 'mama', 'l2', 'حمودي، تعال اشرب چاي.', ['چاي.']),
        (10.3, 1.83, 'hamoudi', 'l3', 'لاااااا!', ['لاااااا!']),
        (12.3, 1.77, 'mama', 'l4', 'ولا يهمك... ذبه بالتمن!', ['بالتمن!'])],
    hook='وصلني موبايل جديد 📱✨', hookOut=2.4,
    pops=[{'at': 10.05, 'dur': 1.0, 'text': '☕📱', 'y': 520, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 2.8, 'dur': 0.18, 'a': 0.3, 'col': '255,230,170'}],
    endq=['شكم موبايل وگع منك؟', 'اكتب العدد 👇'], markers=['open', 'splash'], genre='orchestral', chords='major',
    sound='an epic angelic reveal as the box opens; a calm tea tune; a slow-motion whoosh as he trips; a plop into the tea; sad violin; Mama shrugs.',
    bed=[[2.8, 5.7], [5.8, 8.5]], bedGain=0.38,
    sfx="""
add(fx, I.noiseSweep(1.2, 400, 3000, { q: 1.4, pink: true, shape: (x) => x * x }), ev.open - 1.2, 0.15);
add(fx, I.thwack(), ev.open, 0.6); for (let i = 0; i < 6; i++) add(fx, I.ting(m('C6') + [0, 4, 7, 12, 16, 19][i], { gap: 0.04 }), ev.open + 0.08 + i * 0.09, 0.14);
add(fx, I.woodTick(1.1), ev.walk, 0.2);
add(fx, I.thud(90, 0.1, 5), ev.trip, 0.5); add(fx, I.noiseSweep(1.3, 300, 1500, { q: 0.8, pink: true }), ev.trip + 0.1, 0.25);
add(fx, I.thwack(), ev.splash, 0.75); add(fx, I.noiseSweep(0.35, 2500, 500, { q: 0.8, pink: true }), ev.splash + 0.02, 0.35);
add(fx, I.thud(70, 0.15, 4), ev.rice, 0.35);
""")

SPECS['haircut'] = dict(
    title='الحلاقة بالبيت', gate=True, bpm=112,
    ev={'mama': 0.2, 'sit': 2.8, 'buzz': 5.0, 'oops': 7.5, 'mirror': 10.3, 'smug': 12.0, 'end': 14.4},
    vo=[(0.3, 2.31, 'mama', 'l1', 'ليش تروح للحلاق؟ آني أحلگلك!', ['أحلگلك!']),
        (2.9, 1.83, 'hamoudi', 'l2', 'خفيف ماما... خفيف!', ['خفيف!']),
        (7.65, 0.46, 'mama', 'l3', 'اوووه.', ['اوووه.']),
        (8.4, 1.61, 'hamoudi', 'l4', 'شنو اوووه؟!', ['اوووه؟!']),
        (10.6, 1.00, 'hamoudi', 'l5', 'ماما!!', ['ماما!!']),
        (12.1, 0.92, 'mama', 'l6', 'هسه هاي موضة!', ['موضة!'])],
    hook='ماما حلگتلي بالبيت 💇‍♂️', hookOut=2.4,
    pops=[{'at': 7.55, 'dur': 0.8, 'text': '😬', 'y': 520, 'col': '#FFFFFF', 'size': 150},
          {'at': 10.35, 'dur': 1.0, 'text': '💀', 'y': 520, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 10.3, 'dur': 0.14, 'a': 0.3, 'col': '255,255,255'}],
    endq=['أمك حلگتلك يوم؟', 'اكتب شلون طلعت 👇'], markers=['buzz', 'oops', 'mirror'], genre='chiptune',
    sound='a playful barbershop-ish chiptune; the clipper buzzes on; snips; it cuts out on the oops; a dramatic sting on the mirror.',
    bed=[[0, 4.9], [12.0, 14.3]], bedGain=0.36,
    sfx="""
add(fx, I.thwack(), ev.buzz, 0.55);
for (let i = 0; i < 25; i++) add(fx, I.noiseSweep(0.1, 180, 220, { q: 6, pink: false, shape: (x) => 1 }), ev.buzz + 0.05 + i * 0.098, 0.12);
add(fx, I.thwack(), ev.oops, 0.7); add(fx, I.tvClick(), ev.oops + 0.02, 0.3);
for (let i = 0; i < 4; i++) add(fx, I.heartbeat(), ev.oops + 1.0 + i * 0.4, 0.22);
add(fx, I.thwack(), ev.mirror, 0.85); add(fx, I.subBoom(0.6, 70, 28), ev.mirror, 0.5);
add(fx, I.boing(), ev.smug + 1.1, 0.3);
""")
