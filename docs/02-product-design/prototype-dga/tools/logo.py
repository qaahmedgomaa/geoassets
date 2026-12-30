# CR-05 prototype (DC-11): original GeoAssets logo, drawn by this script.
# Mark = a map pin (geo) holding three rising bars (data / assets) on a small gold ground line. Not derived from the DGA
# logo or any government emblem. Writes img/logo/*.svg; tools/logo-fit.js then fits the lockups' viewBox to the text
# and renders the favicon PNGs (32 / 16).
# Wordmark: "GeoAssets" + the app's subtitle from web/src/i18n/{ar,en}.json. The Arabic lockup keeps the Latin name
# (no Arabic brand name exists in the input). Font: IBM Plex Sans Arabic Bold (OFL-1.1, css/fonts/), embedded as
# base64 in the lockups so the files render the same as an <img> or on their own.
import base64, json, pathlib

HERE = pathlib.Path(__file__).resolve().parents[1]
ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = HERE / 'img' / 'logo'
P600, P700, P800, GOLD, P900 = '#1B8354', '#166A45', '#14573A', '#DBA102', '#104631'
FONT = base64.b64encode((HERE / 'css/fonts/IBMPlexSansArabic-Bold.woff2').read_bytes()).decode()

PIN = 'M24 52C24 52 6 33 6 22A18 18 0 0 1 42 22C42 33 24 52 24 52Z'
HOLE = 'M13 22A11 11 0 1 0 35 22A11 11 0 1 0 13 22Z'
BARS = [(17.4, 25, 5), (22.2, 20.5, 9.5), (27, 16, 14)]  # x, y, h (width 3.6, rounded)


def mark(on_dark=False):
    """The 48 x 56 mark as SVG elements."""
    if on_dark:
        body = f'<path d="{PIN} {HOLE}" fill="#FFFFFF" fill-rule="evenodd"/>'
        bar, ground = '#FFFFFF', '#FFFFFF" opacity=".7'
    else:
        body = f'<path d="{PIN}" fill="{P600}"/><circle cx="24" cy="22" r="11" fill="#FFFFFF"/>'
        bar, ground = P700, GOLD
    bars = ''.join(f'<rect x="{x}" y="{y}" width="3.6" height="{h}" rx="1.2" fill="{bar}"/>' for x, y, h in BARS)
    return f'<ellipse cx="24" cy="53.2" rx="10" ry="2" fill="{ground}"/>{body}{bars}'


def icon(on_dark=False):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 56" role="img"><title>GeoAssets</title>'
            f'{mark(on_dark)}</svg>\n')


def favicon():
    # rounded square app icon; at 16 / 32 px the bars are left out (they would blur): white pin, green hole
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>GeoAssets</title>'
            f'<rect width="32" height="32" rx="7" fill="{P600}"/>'
            f'<g transform="translate(5.2 3.4) scale(0.45)"><path d="{PIN} {HOLE}" fill="#FFFFFF" fill-rule="evenodd"/>'
            f'<circle cx="24" cy="22" r="4.5" fill="#FFFFFF"/></g>'
            f'<rect x="10" y="27.4" width="12" height="1.6" rx=".8" fill="{GOLD}"/></svg>\n')


def lockup(lang, on_dark=False):
    sub = json.loads((ROOT / f'web/src/i18n/{lang}.json').read_text(encoding='utf-8'))['app'].split(' — ', 1)[1]
    name_c, sub_c = ('#FFFFFF', '#FFFFFF') if on_dark else (P800, '#4D5761')
    style = (f'<style>@font-face{{font-family:"GA Plex";font-weight:700;src:url(data:font/woff2;base64,{FONT}) format("woff2")}}'
             'text{font-family:"GA Plex","IBM Plex Sans Arabic",sans-serif;font-weight:700}</style>')
    if lang == 'en':  # mark left, text left-aligned
        g = (f'<g id="lockup">{mark(on_dark)}<text x="60" y="31" font-size="30" fill="{name_c}">GeoAssets</text>'
             f'<text x="61" y="50" font-size="11.5" letter-spacing="1.4" fill="{sub_c}">{sub.upper()}</text></g>')
    else:  # mark right, text right-aligned (with direction="rtl", text-anchor "start" is the right edge); the Latin name stays the product name
        g = (f'<g id="lockup"><g transform="translate(532 0)">{mark(on_dark)}</g>'
             f'<text x="520" y="31" font-size="30" text-anchor="end" fill="{name_c}">GeoAssets</text>'
             f'<text x="520" y="51" font-size="14" text-anchor="start" direction="rtl" fill="{sub_c}">{sub}</text></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 58" role="img" lang="{lang}"><title>GeoAssets — {sub}</title>'
            f'{style}{g}</svg>\n')


OUT.mkdir(parents=True, exist_ok=True)
files = {'geoassets-icon.svg': icon(), 'geoassets-icon-white.svg': icon(True), 'favicon.svg': favicon()}
for lang in ('ar', 'en'):
    files[f'geoassets-{lang}.svg'] = lockup(lang)
    files[f'geoassets-{lang}-white.svg'] = lockup(lang, True)
for name, svg in files.items():
    (OUT / name).write_text(svg, encoding='utf-8', newline='\n')
print('logo files:', ', '.join(files))
