# -*- coding: utf-8 -*-
"""万逸泽的电影 —— 首页轮播 banner 生成脚本（1500x500 SVG，程序化设计）"""
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "front", "assets", "images", "banners")
os.makedirs(OUT, exist_ok=True)
W, H = 1500, 500

def head(bid, c1, c2):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
  <defs>
    <linearGradient id="bg{bid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/>
    </linearGradient>
    <radialGradient id="glow{bid}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="{W}" height="{H}" fill="url(#bg{bid})"/>'''

def tail():
    return "</svg>"

def text_block(title, sub, tag):
    return f'''
  <rect x="96" y="186" width="52" height="4" fill="#ffffff" opacity="0.9"/>
  <text x="96" y="252" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="58" font-weight="700"
        fill="#ffffff" letter-spacing="6">{title}</text>
  <text x="98" y="306" font-family="'Microsoft YaHei',sans-serif" font-size="22" fill="#ffffff" opacity="0.82" letter-spacing="2">{sub}</text>
  <text x="98" y="352" font-family="'Microsoft YaHei',sans-serif" font-size="15" fill="#ffffff" opacity="0.6" letter-spacing="3">{tag}</text>'''

BANNERS = [
  # (文件名, 主色, 深色, 装饰, 标题, 副标题, 角标)
  ("b1.svg", "#12325c", "#050b18", "space",  "流浪地球2",  "太阳危机之下 · 人类带着地球去流浪", "2023 科幻巨制 · 正在热映"),
  ("b2.svg", "#14483c", "#04211a", "moon",   "长安三万里", "只要诗在、书在，长安就会在",          "2023 · 国风动画史诗"),
  ("b3.svg", "#0d1b45", "#020617", "planet", "星际穿越",   "穿越虫洞，为人类寻找新家园",          "2014 诺兰烧脑神作"),
  ("b4.svg", "#8e2020", "#2a0606", "flame",  "哪吒之魔童降世", "我命由我不由天",                    "2019 · 国漫之光"),
  ("b5.svg", "#6e1519", "#1e0507", "ink",    "满江红",     "一刀入局，局中有局",                  "2023 · 悬疑喜剧"),
]

def deco(kind):
    f = []
    if kind == "space":
        f.append(f'<circle cx="1180" cy="250" r="200" fill="url(#glow0)"/>')
        f.append(f'<circle cx="1180" cy="250" r="130" fill="#3b6ea5" opacity="0.85"/>')
        f.append(f'<circle cx="1130" cy="200" r="26" fill="#1c3554" opacity="0.9"/>')
        f.append(f'<circle cx="1235" cy="300" r="18" fill="#1c3554" opacity="0.9"/>')
        f.append(f'<ellipse cx="1180" cy="250" rx="235" ry="52" fill="none" stroke="#9fd8ff" stroke-width="2.5" opacity="0.55" transform="rotate(-16 1180 250)"/>')
        for i in range(40):
            x = (i * 137) % 1500; y = (i * 89) % 500
            f.append(f'<circle cx="{x}" cy="{y}" r="{1.2 + (i % 3) * 0.9}" fill="#ffffff" opacity="{0.18 + (i % 4) * 0.09:.2f}"/>')
    elif kind == "moon":
        f.append(f'<circle cx="1150" cy="180" r="90" fill="#f3e9c8" opacity="0.92"/>')
        f.append(f'<circle cx="1120" cy="150" r="12" fill="#d9caa4" opacity="0.7"/>')
        f.append(f'<circle cx="1180" cy="205" r="9" fill="#d9caa4" opacity="0.7"/>')
        f.append(f'<path d="M 0 500 L 0 330 Q 220 240 430 320 T 900 340 T 1500 300 L 1500 500 Z" fill="#000000" opacity="0.35"/>')
        f.append(f'<path d="M 0 500 L 0 400 Q 300 320 620 395 T 1500 380 L 1500 500 Z" fill="#000000" opacity="0.45"/>')
        f.append(f'<path d="M 640 130 q 8 -28 16 0 q 8 -22 16 0" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.3"/>')
        f.append(f'<path d="M 700 96 q 8 -26 16 0 q 8 -20 16 0" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.25"/>')
    elif kind == "planet":
        f.append(f'<circle cx="1200" cy="260" r="95" fill="#e8b25a" opacity="0.9"/>')
        f.append(f'<ellipse cx="1200" cy="260" rx="190" ry="44" fill="none" stroke="#ffe1a8" stroke-width="10" opacity="0.4" transform="rotate(-14 1200 260)"/>')
        f.append(f'<ellipse cx="1200" cy="260" rx="230" ry="54" fill="none" stroke="#ffd27e" stroke-width="2.5" opacity="0.5" transform="rotate(-14 1200 260)"/>')
        f.append(f'<circle cx="1200" cy="100" r="4" fill="#ffffff" opacity="0.9"/>')
        f.append(f'<circle cx="860" cy="420" r="3" fill="#ffffff" opacity="0.8"/>')
        for i in range(30):
            x = (i * 211) % 1500; y = (i * 157) % 500
            f.append(f'<circle cx="{x}" cy="{y}" r="{1 + (i % 3) * 0.8}" fill="#ffffff" opacity="{0.15 + (i % 5) * 0.08:.2f}"/>')
    elif kind == "flame":
        for i, (cx, r, op) in enumerate([(1050, 190, 0.25), (1150, 150, 0.35), (1240, 110, 0.5), (1310, 70, 0.65)]):
            f.append(f'<circle cx="{cx}" cy="260" r="{r}" fill="#ff7a2e" opacity="{op}"/>')
        f.append(f'<path d="M 1010 330 Q 1160 130 1310 320 Q 1240 430 1100 400 Z" fill="#ffb35c" opacity="0.35"/>')
        f.append(f'<circle cx="1180" cy="255" r="52" fill="#ffe9c2" opacity="0.85"/>')
        for i in range(8):
            x = 980 + i * 78; h = 30 + (i * 47) % 80
            f.append(f'<rect x="{x}" y="{500 - h}" width="4" height="{h}" fill="#ffffff" opacity="0.12"/>')
    else:  # ink
        f.append(f'<path d="M 980 60 Q 1200 120 1420 60 Q 1320 240 1440 430 Q 1160 400 950 440 Q 1060 240 980 60 Z" fill="#000000" opacity="0.3"/>')
        f.append(f'<path d="M 1040 120 Q 1210 160 1380 120 Q 1300 280 1390 400 Q 1170 380 1020 410 Q 1120 260 1040 120 Z" fill="#c9302c" opacity="0.4"/>')
        for i in range(14):
            x = 940 + i * 44
            f.append(f'<line x1="{x}" y1="{40 + (i * 37) % 60}" x2="{x - 18}" y2="470" stroke="#ffffff" stroke-width="1.4" opacity="0.1"/>')
        f.append(f'<circle cx="1150" cy="250" r="7" fill="#ffffff" opacity="0.65"/>')
    return "\n  ".join(f)

for idx, (fn, c1, c2, kind, title, sub, tag) in enumerate(BANNERS):
    svg = head(idx, c1, c2) + "\n  " + deco(kind) + text_block(title, sub, tag) + "\n" + tail()
    with open(os.path.join(OUT, fn), "w", encoding="utf-8") as fp:
        fp.write(svg)
    print("banner →", fn)
print("完成：", len(BANNERS), "张轮播图")
