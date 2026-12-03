# -*- coding: utf-8 -*-
"""
万逸泽的电影 —— 本地海报 / 头像生成脚本
程序化设计风格海报（渐变 + 几何构图 + 片名排版），输出 SVG 到 front/assets/images/
"""
import os, math, json

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "front", "assets", "images")
POSTER_DIR = os.path.join(OUT, "posters")
AVATAR_DIR = os.path.join(OUT, "avatars")
os.makedirs(POSTER_DIR, exist_ok=True)
os.makedirs(AVATAR_DIR, exist_ok=True)

W, H = 270, 378

# (id, 片名, 原名/英文, 年份, 主色, 深色, 构图编号)
MOVIES = [
    (1,  "肖申克的救赎", "The Shawshank Redemption", 1994, "#2c3e50", "#0f1a24", 1),
    (2,  "霸王别姬",     "Farewell My Concubine",    1993, "#8e2360", "#3d0f2a", 2),
    (3,  "千与千寻",     "Spirited Away",            2001, "#2e7d8c", "#0e3742", 3),
    (4,  "阿甘正传",     "Forrest Gump",             1994, "#4a7c59", "#1d3a26", 4),
    (5,  "泰坦尼克号",   "Titanic",                  1997, "#34558b", "#141f3d", 5),
    (6,  "这个杀手不太冷","Leon: The Professional",  1994, "#5b6d3f", "#232b16", 6),
    (7,  "盗梦空间",     "Inception",                2010, "#31517d", "#101f38", 7),
    (8,  "星际穿越",     "Interstellar",             2014, "#1c2f52", "#080f1f", 8),
    (9,  "流浪地球2",    "The Wandering Earth II",   2023, "#3a5a68", "#12242c", 7),
    (10, "你好，李焕英", "Hi, Mom",                  2021, "#c0623f", "#4b1f12", 4),
    (11, "哪吒之魔童降世","Ne Zha",                  2019, "#b3342e", "#40100e", 6),
    (12, "我不是药神",   "Dying to Survive",         2018, "#4a7c8c", "#16303a", 2),
    (13, "让子弹飞",     "Let the Bullets Fly",      2010, "#8a5a2b", "#33200d", 5),
    (14, "无间道",       "Infernal Affairs",         2002, "#2b2b3d", "#0c0c16", 1),
    (15, "大话西游之大圣娶亲","A Chinese Odyssey",   1995, "#a8552e", "#3d1d0d", 3),
    (16, "楚门的世界",   "The Truman Show",          1998, "#3d8ea6", "#0f3a46", 8),
    (17, "疯狂动物城",   "Zootopia",                 2016, "#3f9e6c", "#0f3a22", 4),
    (18, "寻梦环游记",   "Coco",                     2017, "#9e5fa8", "#37103d", 3),
    (19, "头号玩家",     "Ready Player One",         2018, "#3454a8", "#101b45", 7),
    (20, "满江红",       "Full River Red",           2023, "#7d1f24", "#2a0a0c", 2),
    (21, "长安三万里",   "Chang'an",                 2023, "#1f6a5a", "#0a2b23", 5),
    (22, "封神第一部",   "Creation of the Gods I",   2023, "#6b4a2c", "#241808", 6),
    (23, "孤注一掷",     "No More Bets",             2023, "#2f4a5c", "#0c1a24", 1),
    (24, "消失的她",     "Lost in the Stars",        2023, "#553a7d", "#1c1030", 8),
]

def art(c1, c2, kind, seed):
    """按构图编号返回装饰图形 SVG 片段"""
    frags = []
    if kind == 1:      # 上升光柱（希望/越狱）
        for i in range(6):
            x = 30 + i * 42
            h = 90 + ((seed * (i + 3)) % 120)
            op = 0.10 + (i % 3) * 0.05
            frags.append(f'<rect x="{x}" y="{H - 70 - h}" width="10" height="{h}" rx="5" fill="#ffffff" opacity="{op:.2f}"/>')
        frags.append(f'<circle cx="{W/2}" cy="120" r="46" fill="#ffffff" opacity="0.14"/>')
        frags.append(f'<circle cx="{W/2}" cy="120" r="26" fill="#ffffff" opacity="0.2"/>')
    elif kind == 2:    # 环形（舞台/宿命）
        cx, cy = W / 2, 118
        for i in range(4):
            r = 30 + i * 26
            op = 0.24 - i * 0.05
            frags.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="{op:.2f}"/>')
        frags.append(f'<circle cx="{cx}" cy="{cy}" r="14" fill="#ffffff" opacity="0.35"/>')
    elif kind == 3:    # 波浪（水/旅程）
        for i, y in enumerate([200, 236, 272, 308]):
            op = 0.12 + i * 0.04
            path = f'M -20 {y} Q 67 {y - 26} 135 {y} T 290 {y}'
            frags.append(f'<path d="{path}" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="{op:.2f}"/>')
        frags.append(f'<circle cx="200" cy="96" r="34" fill="#ffffff" opacity="0.22"/>')
    elif kind == 4:    # 远山（人生长路）
        p1 = f'M 0 190 L 45 130 L 100 190 L 150 118 L 210 190 L 270 140 L 270 260 L 0 260 Z'
        frags.append(f'<path d="{p1}" fill="#000000" opacity="0.22"/>')
        p2 = f'M 0 216 L 60 168 L 130 216 L 200 162 L 270 216 L 270 280 L 0 280 Z'
        frags.append(f'<path d="{p2}" fill="#000000" opacity="0.34"/>')
        frags.append(f'<circle cx="66" cy="82" r="22" fill="#ffffff" opacity="0.3"/>')
    elif kind == 5:    # 对角斜带（动作/冲突）
        for i in range(-3, 8):
            x = i * 58
            op = 0.10 if i % 2 == 0 else 0.2
            frags.append(f'<path d="M {x} 260 L {x + 34} 260 L {x + 120} 0 L {x + 86} 0 Z" fill="#ffffff" opacity="{op:.2f}"/>')
    elif kind == 6:    # 大圆偏置（暴力/炽烈）
        frags.append(f'<circle cx="{W * 0.72}" cy="104" r="74" fill="#ffffff" opacity="0.13"/>')
        frags.append(f'<circle cx="{W * 0.62}" cy="130" r="40" fill="#ffffff" opacity="0.2"/>')
        frags.append(f'<circle cx="{W * 0.30}" cy="76" r="14" fill="#ffffff" opacity="0.4"/>')
        for i in range(10):
            x = 16 + i * 26
            y = 300 + (i % 2) * 10
            frags.append(f'<circle cx="{x}" cy="{y}" r="3.4" fill="#ffffff" opacity="0.32"/>')
    elif kind == 7:    # 网格空间（科幻/迷宫）
        for i in range(1, 7):
            x = i * 38
            frags.append(f'<line x1="{x}" y1="70" x2="{x}" y2="300" stroke="#ffffff" stroke-width="0.8" opacity="0.14"/>')
        for i in range(1, 7):
            y = 70 + i * 38
            op = 0.16 if (i + 2) % 3 else 0.3
            frags.append(f'<line x1="10" y1="{y}" x2="{W - 10}" y2="{y}" stroke="#ffffff" stroke-width="0.8" opacity="{op:.2f}"/>')
        frags.append(f'<circle cx="{W/2}" cy="150" r="30" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.5"/>')
        frags.append(f'<circle cx="{W/2}" cy="150" r="9" fill="#ffffff" opacity="0.7"/>')
    else:              # 星点（宇宙/梦境）
        import random
        rnd = random.Random(seed)
        for i in range(26):
            x = rnd.uniform(14, W - 14); y = rnd.uniform(20, 250)
            r = rnd.uniform(1.2, 3.2);  op = rnd.uniform(0.2, 0.65)
            frags.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#ffffff" opacity="{op:.2f}"/>')
        frags.append(f'<circle cx="{W/2}" cy="140" r="42" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.4"/>')
        frags.append(f'<ellipse cx="{W/2}" cy="140" rx="62" ry="18" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.3" transform="rotate(-18 {W/2} 140)"/>')
    return "\n    ".join(frags)

def make_poster(mid, title, en, year, c1, c2, kind):
    art_svg = art(c1, c2, kind, mid)
    # 标题字号：长片名缩小
    size = 30 if len(title) <= 7 else (24 if len(title) <= 10 else 20)
    title_x = W / 2
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
  <defs>
    <linearGradient id="g{mid}" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="{c1}"/>
      <stop offset="1" stop-color="{c2}"/>
    </linearGradient>
  </defs>
  <rect width="{W}" height="{H}" fill="url(#g{mid})"/>
  <rect x="8" y="8" width="{W - 16}" height="{H - 16}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.25" rx="6"/>
  <g>
    {art_svg}
  </g>
  <rect x="0" y="{H - 118}" width="{W}" height="118" fill="#000000" opacity="0.42"/>
  <rect x="26" y="{H - 108}" width="34" height="3" fill="#ffffff" opacity="0.85"/>
  <text x="{title_x}" y="{H - 68}" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif"
        font-size="{size}" font-weight="700" fill="#ffffff" letter-spacing="2">{title}</text>
  <text x="{title_x}" y="{H - 40}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif"
        font-size="11.5" fill="#ffffff" opacity="0.75" letter-spacing="1">{en}</text>
  <text x="{title_x}" y="{H - 18}" text-anchor="middle" font-family="'Microsoft YaHei',sans-serif"
        font-size="10.5" fill="#ffffff" opacity="0.6" letter-spacing="3">{year}</text>
</svg>'''
    with open(os.path.join(POSTER_DIR, f"{mid}.svg"), "w", encoding="utf-8") as f:
        f.write(svg)

CELEBS = [
    (1, "陈凯歌", "Chen Kaige"), (2, "张国荣", "Leslie Cheung"),
    (3, "宫崎骏", "Hayao Miyazaki"), (4, "诺兰", "Christopher Nolan"),
    (5, "周星驰", "Stephen Chow"), (6, "姜文", "Jiang Wen"),
    (7, "刘德华", "Andy Lau"), (8, "梁朝伟", "Tony Leung"),
    (9, "徐峥", "Xu Zheng"), (10, "吴京", "Wu Jing"),
]

def make_avatar(cid, name, en):
    hues = [12, 205, 130, 265, 30, 172, 95, 320, 45, 240]
    hue = hues[(cid - 1) % len(hues)]
    letter = name[0]
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="a{cid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl({hue}, 62%, 52%)"/>
      <stop offset="1" stop-color="hsl({hue}, 58%, 30%)"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#a{cid})"/>
  <circle cx="150" cy="52" r="64" fill="#ffffff" opacity="0.1"/>
  <circle cx="42" cy="168" r="40" fill="#ffffff" opacity="0.08"/>
  <text x="100" y="118" text-anchor="middle" font-family="'Microsoft YaHei',sans-serif"
        font-size="64" font-weight="700" fill="#ffffff">{letter}</text>
  <text x="100" y="152" text-anchor="middle" font-family="Georgia,serif"
        font-size="15" fill="#ffffff" opacity="0.7" letter-spacing="1">{en}</text>
</svg>'''
    with open(os.path.join(AVATAR_DIR, f"{cid}.svg"), "w", encoding="utf-8") as f:
        f.write(svg)

if __name__ == "__main__":
    for m in MOVIES:
        make_poster(*m)
    for c in CELEBS:
        make_avatar(*c)
    print(f"生成海报 {len(MOVIES)} 张 → {POSTER_DIR}")
    print(f"生成头像 {len(CELEBS)} 张 → {AVATAR_DIR}")
    # 输出电影数据 JSON 供后端种子使用
    data = [
        dict(id=m[0], title=m[1], original_title=m[2], year=m[3]) for m in MOVIES
    ]
    with open(os.path.join(OUT, "movie_index.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("电影索引 → movie_index.json")
