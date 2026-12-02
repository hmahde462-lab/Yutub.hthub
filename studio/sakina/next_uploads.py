#!/usr/bin/env python3
"""يطبع الفيديوهات الجاية للرفع (حسب موعد النشر) مع بياناتها. python3 next_uploads.py [عدد]"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
p = json.load(open(os.path.join(H, 'plan.json')))
up = json.load(open(os.path.join(H, 'uploaded.json')))
# المستخدم طلب: بس الفيديوهات الطويلة، ولا شورت أبداً
jobs = sorted(p['long'], key=lambda j: j['publishAt'])
todo = [j for j in jobs if j['tag'] not in up]
print(f'{len(up)} uploaded, {len(todo)} left')
for j in todo[:int(sys.argv[1]) if len(sys.argv) > 1 else 3]:
    base = f"https://raw.githubusercontent.com/hmahde462-lab/Yutub.hthub/main/videos/sakina/{j['folder']}/{j['tag']}"
    ready = os.path.exists(os.path.join(H, '..', '..', 'videos', 'sakina', j['folder'], j['tag'] + '.mp4'))
    print(json.dumps({'tag': j['tag'], 'ready': ready, 'url': base + '.mp4',
                      'thumb': base + '.jpg' if j['long'] else None, 'title': j['title'], 'text': j['desc'],
                      'tags': j['tags'], 'publishAt': j['publishAt']}, ensure_ascii=False))
