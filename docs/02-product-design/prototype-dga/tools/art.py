# CR-05 prototype: original abstract artwork, drawn by code (no web images, no real place, no logos or names).
#  img/map-base.svg  — map-like base layer (land, sea, parks, blocks, roads) for the map shell placeholder
#  img/login-geo.svg — abstract contour lines + grid + pins for the login visual panel
import math, pathlib, random
OUT = pathlib.Path(__file__).resolve().parents[1] / 'img'
random.seed(7)
W, H = 1600, 1000

def coast():  # wavy shoreline near the left edge
    pts = [(0, 0)]
    for y in range(0, H + 1, 40):
        pts.append((150 + 40 * math.sin(y / 90) + 20 * math.sin(y / 33), y))
    pts.append((0, H))
    return 'M' + ' L'.join(f'{x:.0f},{y:.0f}' for x, y in pts) + 'Z'

def road(points, w, color):
    d = 'M' + ' L'.join(f'{x:.0f},{y:.0f}' for x, y in points)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

def mapsvg():
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">',
         '<rect width="100%" height="100%" fill="#F3F1EA"/>']
    # blocks on a slightly rotated grid
    s.append('<g transform="rotate(-8 800 500)">')
    for gx in range(160, 1800, 90):
        for gy in range(-200, 1250, 80):
            if random.random() < 0.82:
                w, h = random.randint(50, 76), random.randint(42, 62)
                fill = random.choice(['#E8E6DD', '#ECEAE2', '#E4E2D9'])
                s.append(f'<rect x="{gx}" y="{gy}" width="{w}" height="{h}" rx="3" fill="{fill}"/>')
    s.append('</g>')
    # parks
    for cx, cy, rx, ry in [(620, 300, 120, 70), (1180, 640, 150, 90), (900, 860, 90, 60), (1400, 220, 80, 110)]:
        s.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#DFF0DF"/>')
    # sea
    s.append(f'<path d="{coast()}" fill="#D6E6F2"/>')
    # roads: minor, then main (casing + fill), ring road
    for y in range(60, H, 140):
        s.append(road([(160, y), (W, y - 120)], 6, '#FFFFFF'))
    for x in range(260, W, 180):
        s.append(road([(x, 0), (x + 90, H)], 6, '#FFFFFF'))
    for pts in ([(170, 520), (600, 470), (1000, 520), (1600, 430)], [(700, 0), (760, 400), (720, 700), (800, 1000)]):
        s.append(road(pts, 18, '#D9D6CC')); s.append(road(pts, 13, '#FFFFFF'))
    s.append('<ellipse cx="900" cy="480" rx="420" ry="300" fill="none" stroke="#D9D6CC" stroke-width="14"/>')
    s.append('<ellipse cx="900" cy="480" rx="420" ry="300" fill="none" stroke="#FCE9B8" stroke-width="9"/>')
    s.append('</svg>')
    return '\n'.join(s)

def blob(cx, cy, r, k, phase):
    pts = []
    for i in range(73):
        a = i / 72 * 2 * math.pi
        rr = r * (1 + 0.16 * math.sin(3 * a + phase) + 0.08 * math.sin(5 * a + k))
        pts.append((cx + rr * math.cos(a), cy + rr * 0.8 * math.sin(a)))
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z'

def loginsvg():
    w, h = 800, 1000
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">',
         '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14573A"/><stop offset="1" stop-color="#092A1E"/></linearGradient></defs>',
         '<rect width="100%" height="100%" fill="url(#g)"/>']
    for x in range(0, w, 40):
        for y in range(0, h, 40):
            s.append(f'<circle cx="{x}" cy="{y}" r="1.2" fill="#25935F" opacity=".45"/>')
    for (cx, cy, n, ph) in [(250, 330, 9, 0.3), (600, 720, 8, 1.7), (680, 180, 5, 2.4)]:
        for i in range(1, n + 1):
            s.append(f'<path d="{blob(cx, cy, 24 * i, i * 0.4, ph)}" fill="none" stroke="#54C08A" stroke-width="1.4" opacity="{0.25 + 0.06 * (n - i)}"/>')
    def pin(x, y, c):
        return (f'<g transform="translate({x} {y})"><path d="M0 0c-14-18-22-30-22-42a22 22 0 0 1 44 0c0 12-8 24-22 42z" fill="{c}"/>'
                f'<circle cx="0" cy="-42" r="8" fill="#FFFFFF"/></g>')
    s += [pin(250, 330, '#FFFFFF'), pin(560, 690, '#B8EACB'), pin(690, 200, '#88D8AD')]
    s.append('<path d="M250 330 C 380 420, 470 560, 560 690" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 8" opacity=".7"/>')
    s.append('</svg>')
    return '\n'.join(s)

OUT.mkdir(exist_ok=True)
(OUT / 'map-base.svg').write_text(mapsvg(), encoding='utf-8', newline='\n')
(OUT / 'login-geo.svg').write_text(loginsvg(), encoding='utf-8', newline='\n')
print('art written')
