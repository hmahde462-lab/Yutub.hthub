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
    bed=[[0, 4.55], [5.6, 7.95]],
    sfx="""
for (let i = 0; i < 10; i++) add(fx, I.ting(m('A6') + (i % 3) * 3, { gap: 0.02, seed: i }), 0.2 + i * 0.09, 0.05);
for (let i = 0; i < 5; i++) add(fx, I.paperFwip(1 + i * 0.1, i), 0.3 + i * 0.18, 0.18);
add(fx, I.paperFwip(0.8, 7), ev.give, 0.35); add(fx, I.pop(1400), ev.give + 0.1, 0.3);
add(fx, I.noiseSweep(0.5, 300, 4000, { q: 1, pink: true, shape: (x) => x }), ev.year - 0.45, 0.3);
add(fx, I.thwack(), ev.year, 0.55); add(fx, I.paperFwip(1.4, 3), ev.year + 0.02, 0.4);
add(fx, I.woodTick(1.2), ev.ask, 0.3);
add(fx, I.scratch(0.3), ev.innocent - 0.05, 0.55);
add(fx, I.bwomp(), ev.innocent + 1.05, 0.45);
""")

SPECS['roach'] = dict(
    title='الصرصور الطاير', ev={'jump': 0.9, 'fly': 2.0, 'mama': 3.4, 'land': 5.2, 'throw': 5.6, 'hit': 6.6, 'blow': 7.0, 'end': 9.0},
    vo=[(1.0, 1.72, 'hamoudi', 'l1', 'ماما! صرصور!', ['صرصور!']),
        (3.6, 1.88, 'mama', 'l2', 'لا تتحرك.', ['تتحرك.'])],
    hook='أخطر شي بالبيت العراقي 🪳', pops=[{'at': 2.05, 'dur': 0.9, 'text': 'طـــار 😱', 'y': 520, 'col': '#FF4A4A', 'size': 130},
                                         {'at': 6.65, 'dur': 0.9, 'text': 'هيدشوت 🎯', 'y': 520, 'col': '#FFD23A', 'size': 120}],
    flashes=[{'at': 6.6, 'dur': 0.12, 'a': 0.45, 'col': '255,255,255'}],
    endq=['أمك شگد دقيقة بالنعال؟', 'من ١ إلى ١٠ 👇'], markers=['fly', 'hit'], genre='chiptune', bpm=128,
    sound='a tiny night chiptune; buzzing wings when it flies; the music cuts for "لا تتحرك"; a whistle on the throw, THWACK + splat on the hit, then a fanfare.',
    bed=[[0, 3.35], [7.0, 8.95]],
    sfx="""
for (let tt = 0.0; tt < 0.9; tt += 0.11) add(fx, I.woodTick(2.4 + (Math.round(tt * 9) % 2) * 0.3), tt, 0.06);
add(fx, I.boing(), ev.jump + 0.1, 0.35); add(fx, I.thud(70, 0.12, 3), ev.fly - 0.15, 0.5);
for (let tt = ev.fly; tt < ev.land; tt += 0.06) add(fx, I.chipNoise('hat', Math.round(tt * 50)), tt, 0.05 + 0.04 * Math.sin(tt * 7) ** 2);
add(fx, I.subBoom(0.6, 60, 30), ev.fly, 0.4);
add(fx, I.heartbeat(), ev.mama + 0.2, 0.5); add(fx, I.heartbeat(), ev.mama + 1.1, 0.5);
add(fx, I.whistle(0.9), ev.throw, 0.35);
add(fx, I.thwack(), ev.hit, 0.8); add(fx, I.subBoom(0.5, 80, 30), ev.hit, 0.6); add(fx, I.glass(4, { size: 0.5 }), ev.hit + 0.02, 0.15);
for (const [i, n] of ['C5', 'E5', 'G5', 'C6'].entries()) add(keys, I.pulse(m(n), 0.18, { duty: 0.25, decay: 6 }), ev.blow + i * 0.12, 0.12);
""")

SPECS['thermo'] = dict(
    title='الترمومتر', ev={'give': 1.8, 'heat': 3.9, 'grin': 5.0, 'back': 5.6, 'read': 6.4, 'freeze': 8.7, 'end': 9.6},
    vo=[(0.2, 3.58, 'hamoudi', 'l1', 'ماما... آني مريض، ما أگدر أروح.', ['مريض،']),
        (6.55, 2.83, 'mama', 'l2', 'سبعين؟! يمّه انت ميت!', ['سبعين؟!', 'ميت!'])],
    hook='خطة الغياب عن المدرسة 🤒', hookOut=3.2,
    pops=[{'at': 3.95, 'dur': 1.0, 'text': 'الخطة 😏🔥', 'y': 520, 'col': '#FFD23A', 'size': 110},
          {'at': 8.75, 'dur': 0.8, 'text': '💀', 'y': 560, 'col': '#FFFFFF', 'size': 150}],
    flashes=[{'at': 6.4, 'dur': 0.12, 'a': 0.4, 'col': '255,80,60'}],
    endq=['منو جرّب هالخطة؟', 'اعترف بالتعليقات 👇'], markers=['heat', 'read'], genre='lofi',
    sound='sad lofi for the fake sickness; a sneaky pizzicato while the thermometer cooks (rising whistle); a beep and a hit on 70°; silence for Mama.',
    bed=[[0, 3.85], [8.7, 9.55]],
    sfx="""
for (let i = 0; i < 4; i++) add(fx, I.pizz(m(['E4', 'G4', 'A4', 'B4'][i] ) + 12), ev.heat + 0.05 + i * 0.25, 0.25);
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
    pops=[{'at': 1.95, 'dur': 0.6, 'text': '4 ← 9 ✅', 'y': 520, 'col': '#1E5BFF', 'size': 110},
          {'at': 4.65, 'dur': 0.8, 'text': '🔍', 'y': 520, 'col': '#FFFFFF', 'size': 140},
          {'at': 7.25, 'dur': 0.9, 'text': 'انكشف 💀', 'y': 520, 'col': '#FF4A4A', 'size': 120}],
    flashes=[{'at': 7.2, 'dur': 0.12, 'a': 0.45, 'col': '255,60,60'}],
    endq=['منو صلّح درجته قبل؟', 'اكتب "آني" 👇'], markers=['forged', 'busted'], genre='boombap',
    sound='a nervous boom-bap; a scribble for the pen and a ding for the 9; tension on the magnifier; a hard hit + bwomp on BUSTED.',
    bed=[[0, 4.55], [7.2, 9.15]],
    sfx="""
add(fx, I.scribble(0.55), ev.write, 0.4); add(fx, I.ting(m('E6'), { gap: 0.03 }), ev.forged, 0.25);
add(fx, I.paperFwip(1, 2), ev.show - 0.1, 0.35);
add(fx, I.noiseSweep(0.8, 200, 2400, { q: 1.5, pink: true, shape: (x) => x }), ev.mag, 0.15);
for (let i = 0; i < 6; i++) add(fx, I.heartbeat(), ev.look + i * 0.28, 0.3 + i * 0.05);
add(fx, I.thwack(), ev.busted, 0.7); add(fx, I.subBoom(0.6, 70, 28), ev.busted, 0.6);
add(fx, I.bwomp(), ev.busted + 0.5, 0.4); add(fx, I.thud(90, 0.12, 4), ev.busted + 0.45, 0.4);
""")

SPECS['pot'] = dict(
    title='القدر', ev={'leave': 2.0, 'burn': 3.4, 'mama': 5.4, 'grab': 7.2, 'spray': 7.8, 'foamed': 8.6, 'end': 9.4},
    vo=[(0.3, 1.58, 'mama', 'l1', 'راقب القدر خمس دقايق!', ['القدر', 'دقايق!']),
        (5.6, 2.09, 'mama', 'l2', 'حمودي! الدولمة احترگت!', ['الدولمة', 'احترگت!'])],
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
