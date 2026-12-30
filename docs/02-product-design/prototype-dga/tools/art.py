# CR-05 prototype: original abstract artwork, drawn by code (no web images, no real place, no logos or names).
#  img/map-base.svg  — map-like base layer (land, sea, parks, blocks, roads) for the map shell placeholder
#  img/login-geo.svg — login visual: simplified outline of Saudi Arabia (illustrative, not an official boundary),
#                       map grid, pins, routes, Sadu-inspired band, generic line-art skyline (no emblem, flag or logo)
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

# Simplified outline of the Kingdom of Saudi Arabia (lon, lat), hand-reduced to ~70 points: illustrative only, NOT an
# official boundary. Drawn by this script; no map data, emblem, flag or logo is used.
KSA = [(34.95, 29.36), (36.07, 29.19), (36.75, 29.86), (37.5, 30.0), (37.67, 30.33), (37.0, 31.5), (38.0, 31.85), (39.2, 32.16),
       (40.4, 31.95), (42.0, 31.1), (43.3, 30.2), (44.7, 29.2), (46.55, 29.1), (47.46, 29.0), (47.7, 28.53), (48.42, 28.55),
       (48.8, 27.7), (49.3, 27.4), (49.6, 27.0), (50.15, 26.6), (50.05, 26.2), (50.2, 25.7), (50.55, 25.1), (50.8, 24.75),
       (51.0, 24.6), (51.58, 24.25), (52.58, 22.94), (55.13, 22.63), (55.67, 22.0), (55.0, 20.0), (52.0, 19.0), (49.1, 18.6),
       (48.2, 18.2), (47.6, 17.5), (46.7, 17.3), (45.4, 17.4), (44.0, 17.4), (43.3, 17.6), (43.1, 17.1), (42.78, 16.4),
       (42.6, 16.9), (42.25, 17.5), (41.55, 18.5), (41.08, 19.13), (40.27, 20.15), (39.8, 20.8), (39.17, 21.5), (39.0, 22.6),
       (38.5, 23.6), (38.06, 24.09), (37.25, 25.05), (36.45, 26.2), (35.7, 27.35), (35.2, 28.05), (34.8, 28.4)]
GREEN, LIGHT, GOLD = '#1B8354', '#54C08A', '#DBA102'

def proj(lon, lat):
    return 72 + (lon - 34.6) * 31, 210 + (32.2 - lat) * 34

def sadu_band(y, h, w):  # Sadu-inspired weaving band: zigzag rows, diamonds with centre dots (geometric, abstract)
    s = [f'<rect x="0" y="{y}" width="{w}" height="{h}" fill="#0B3324"/>']
    zig = lambda yy, amp, c, sw: ('<path d="M0 ' + str(yy) + ''.join(f' L{x} {yy - amp if (x // 12) % 2 else yy}' for x in range(12, w + 13, 12))
                                  + f'" fill="none" stroke="{c}" stroke-width="{sw}" opacity=".7"/>')
    s.append(zig(y + 14, 8, LIGHT, 2)); s.append(zig(y + h - 6, 8, LIGHT, 2))
    cy = y + h / 2 + 4
    for x in range(20, w, 40):
        s.append(f'<path d="M{x} {cy - 16} L{x + 14} {cy} L{x} {cy + 16} L{x - 14} {cy}Z" fill="none" stroke="{LIGHT}" stroke-width="2" opacity=".75"/>')
        s.append(f'<path d="M{x} {cy - 7} L{x + 7} {cy} L{x} {cy + 7} L{x - 7} {cy}Z" fill="{GOLD}" opacity=".85"/>')
        s.append(f'<path d="M{x + 20} {cy - 5} L{x + 25} {cy} L{x + 20} {cy + 5} L{x + 15} {cy}Z" fill="#FFFFFF" opacity=".45"/>')
    return s

def skyline(base, w):  # generic line-art towers (no real landmark)
    s, x = [], 30
    random.seed(11)
    d = ''
    while x < w - 40:
        bw, bh = random.randint(26, 54), random.randint(30, 120)
        top = base - bh
        if random.random() < 0.25:   # stepped top
            d += f' M{x} {base} V{top + 14} H{x + 6} V{top} H{x + bw - 6} V{top + 14} H{x + bw} V{base}'
        elif random.random() < 0.3:  # spire
            d += f' M{x} {base} V{top} H{x + bw} V{base} M{x + bw / 2} {top} V{top - 26}'
        else:
            d += f' M{x} {base} V{top} H{x + bw} V{base}'
        for wy in range(int(top) + 10, base - 6, 14):  # window lines
            d += f' M{x + 6} {wy} H{x + bw - 6}'
        x += bw + random.randint(4, 14)
    s.append(f'<path d="M10 {base} H{w - 10}" stroke="{LIGHT}" stroke-width="2" opacity=".6"/>')
    s.append(f'<path d="{d}" fill="none" stroke="{LIGHT}" stroke-width="1.6" stroke-linejoin="round" opacity=".55"/>')
    return s

def loginsvg():
    w, h = 800, 1000
    outline = 'M' + ' L'.join('%.1f,%.1f' % proj(*p) for p in KSA) + 'Z'
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">',
         '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14573A"/><stop offset="1" stop-color="#092A1E"/></linearGradient>',
         f'<clipPath id="ksa"><path d="{outline}"/></clipPath></defs>',
         '<rect width="100%" height="100%" fill="url(#g)"/>']
    s += sadu_band(0, 44, w)
    # graticule every 2 degrees over the panel
    for lon in range(30, 62, 2):
        x, _ = proj(lon, 0); s.append(f'<path d="M{x:.0f} 44 V{h}" stroke="{LIGHT}" stroke-width="1" opacity=".14"/>')
    for lat in range(12, 36, 2):
        _, y = proj(0, lat); s.append(f'<path d="M0 {y:.0f} H{w}" stroke="{LIGHT}" stroke-width="1" opacity=".14"/>')
    # the outline: soft fill, finer grid inside, light stroke
    s.append(f'<path d="{outline}" fill="{GREEN}" opacity=".38"/>')
    s.append('<g clip-path="url(#ksa)">')
    for lon in range(34, 57):
        x, _ = proj(lon, 0); s.append(f'<path d="M{x:.1f} 0 V{h}" stroke="{LIGHT}" stroke-width="1" opacity=".28"/>')
    for lat in range(16, 33):
        _, y = proj(0, lat); s.append(f'<path d="M0 {y:.1f} H{w}" stroke="{LIGHT}" stroke-width="1" opacity=".28"/>')
    s.append('</g>')
    s.append(f'<path d="{outline}" fill="none" stroke="{LIGHT}" stroke-width="2.5" stroke-linejoin="round"/>')
    # routes from a hub (dashed curves) and pins (unnamed positions)
    hub = proj(46.7, 24.7)
    spots = [(39.2, 21.5), (50.1, 26.4), (36.6, 28.4), (42.5, 18.2), (41.7, 27.5), (44.2, 17.6)]
    for lon, lat in spots:
        x, y = proj(lon, lat); mx, my = (hub[0] + x) / 2, (hub[1] + y) / 2 - 40
        s.append(f'<path d="M{hub[0]:.0f} {hub[1]:.0f} Q{mx:.0f} {my:.0f} {x:.0f} {y:.0f}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="5 7" opacity=".7"/>')
    def pin(x, y, c, sc=1.0):
        return (f'<g transform="translate({x:.0f} {y:.0f}) scale({sc})"><path d="M0 0c-10-13-16-21-16-30a16 16 0 0 1 32 0c0 9-6 17-16 30z" fill="{c}"/>'
                f'<circle cx="0" cy="-30" r="6" fill="#0B3324"/></g>')
    for i, (lon, lat) in enumerate(spots):
        s.append(pin(*proj(lon, lat), ['#B8EACB', '#FFFFFF', '#88D8AD'][i % 3], 0.8))
    s.append(f'<circle cx="{hub[0]:.0f}" cy="{hub[1]:.0f}" r="26" fill="none" stroke="{GOLD}" stroke-width="2.5" opacity=".9"/>')
    s.append(f'<circle cx="{hub[0]:.0f}" cy="{hub[1]:.0f}" r="40" fill="none" stroke="{GOLD}" stroke-width="1.5" opacity=".45"/>')
    s.append(pin(*hub, '#FFFFFF', 1.15))
    s += skyline(900, w)
    s += sadu_band(912, 88, w)
    s.append('</svg>')
    return '\n'.join(s)

OUT.mkdir(exist_ok=True)
(OUT / 'map-base.svg').write_text(mapsvg(), encoding='utf-8', newline='\n')
(OUT / 'login-geo.svg').write_text(loginsvg(), encoding='utf-8', newline='\n')
print('art written')
