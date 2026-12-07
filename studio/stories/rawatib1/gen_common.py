import json, os
C = ("A 2D cartoon character composited into a photorealistic cinematic scene. Character style: perfectly round plain white head with no ears and no nose, thick clean black outline, simple black oval eyes with thick angled black eyebrows, small expressive mouth, thin black stick arms and stick legs, black mitten-like hands, detailed flat-shaded cartoon clothes and chunky cartoon boots, clean vector cel shading. All people in the image are drawn as these cartoon characters, and every person has clearly visible hair or headwear. ")
P = {
 'hamoudi': "Hamoudi: young man with thick messy curly dark-brown hair on top of his head, thin mustache, small chin beard, dark green zip-up winter jacket over a grey t-shirt, dark blue jeans, brown boots",
 'umm': "his mother: black abaya, black headscarf, round gold-rimmed glasses, a grey wool shawl",
 'grandpa': "his grandfather: old man, short white beard, white dishdasha, grey jacket, white skullcap, wooden walking cane",
 'zainab': "his little sister Zainab: 10-year-old girl with long black hair in a high ponytail with a yellow hair clip, pink puffy winter jacket over a yellow dress",
 'ali': "Ali: skinny young man with short spiky black hair, black leather jacket over a white shirt, silver wristwatch",
 'abuali': "Abu Ali: chubby middle-aged man, bald on top with black hair on the sides, thick black mustache, brown dishdasha with a dark brown wool cloak",
 'shop': "Abu Jassim the grocer: old man with a white mustache, grey hair, checkered red keffiyeh on his shoulders, beige cardigan",
 'gen': "the generator owner: stocky man with short black hair, black goatee, oil-stained navy work jacket, wrench in his pocket",
 'foreman': "the construction foreman: big-bellied man with greasy wavy black hair, thick mustache, brown leather jacket, gold chain",
 'official': "the municipality officer: thin man with neat short grey hair, small mustache, orange reflective vest over a blue shirt, clipboard",
 'kadhim': "Hajji Kadhim, the old mosque caretaker: old man with grey hair and a long grey beard, beige dishdasha, black wool cloak, prayer beads in his hand",
 'news': "the TV news anchor: man with neat short black hair, dark suit and red tie, sitting at a news desk",
 'pharm': "the pharmacist: young man with short wavy brown hair, rectangular black glasses, white coat",
 'jeweler': "the jeweler: middle-aged man with slicked grey hair, grey beard, black vest, magnifier on his forehead",
}
E = " Cinematic lighting. Wide shot, 16:9, no readable text, no logos. One single scene, not a collage."
BG = " Background: photorealistic Baghdad neighborhood alley, Iraq, cold cloudy winter day, grey overcast sky, wet ground." + E
HOME = " Background: photorealistic modest Baghdad home living room in winter, old carpet, floor cushions, a kerosene heater, dim cold light." + E
KIT = " Background: photorealistic modest Baghdad home kitchen in winter, old gas stove, steam, warm window light." + E
NIGHT = " Background: photorealistic dark Baghdad home interior at night, power cut, only candle light, cold blue shadows." + E
SHOP = " Background: photorealistic small old Baghdad grocery shop with crowded shelves, sacks of rice and beans, winter." + E
STREET = " Background: photorealistic Baghdad market street, cold cloudy winter day, mostly empty, shop shutters half closed." + E
DAWN = " Background: photorealistic Baghdad roadside at cold winter dawn, foggy, orange street lights still on." + E
ROOF = " Background: photorealistic flat rooftop in Baghdad on a cold cloudy winter evening." + E
SCHOOL = " Background: photorealistic Baghdad primary school gate and courtyard on a cold winter morning, students in jackets." + E
MOSQUE = " Background: photorealistic Baghdad neighborhood mosque courtyard in winter, evening, warm lamps." + E
TV = " Background: TV news studio with blue screens. Cinematic lighting. 16:9, no readable text, no logos. One single scene, not a collage."
NO = " Photorealistic Baghdad, Iraq, cold winter. Cinematic lighting, 16:9, no readable text, no logos, no people. One single scene, not a collage."
def kw(t, at=0.35): return {"t": "kw", "text": t, "at": at}
def cnt(a, b, suf, at=0.4, dur=1.6): return {"t": "count", "from": a, "to": b, "suffix": suf, "at": at, "dur": dur}
def day(n): return {"hud": "day", "day": "اليوم " + n}
R = {"reuse": True}
def ch(who, say): return {"v": "C", "who": who, "say": say}

def build(S, slug):
    out = []; snd = {}
    for i, (p, vo, img, ppl, ex) in enumerate(S):
        ex = dict(ex)
        if isinstance(img, dict): img = ""
        bg = ex.pop("bg", BG)
        d = {"vo": vo, "img": img, "part": p}
        if img:
            if ppl:
                who = [P[k] for k in ppl if k in P]
                crowd = "Other people around are cartoon Iraqi men and women in winter clothes, each with visible hair, headscarves or keffiyehs. " if 'crowd' in ppl else ""
                d["prompt"] = C + ("Characters: " + "; ".join(who) + ". " if who else "") + crowd + img + bg
            else:
                d["prompt"] = img + NO
        e = {k: v for k, v in ex.items() if k not in ("snd", "img2")}
        d.update(e); out.append(d)
        if ex.get("snd"): snd[str(i)] = ex["snd"]
        if ex.get("img2") is not None: d["copy"] = ex["img2"]
    pn = 0
    for d in out:
        if d.get('hud') in ('title', 'day') or pn == 0: pn += 1
        d['part'] = pn
    for d in out:
        if isinstance(d.get("copy"), str): d["copy"] = next(j for j, y in enumerate(out) if y["vo"].startswith(d["copy"]))
    json.dump(out, open('script.json', 'w'), ensure_ascii=False, indent=1)
    open('vo.txt', 'w').write('\n\n'.join(x['vo'] for x in out) + '\n')
    json.dump(snd, open(f'../../sfx/{slug}/map.json', 'w'))
    print(len(out), 'chars', sum(len(x['vo']) for x in out), 'imgs', sum(1 for x in out if x.get('prompt')), 'charlines', sum(1 for x in out if x.get('v') == 'C'))
