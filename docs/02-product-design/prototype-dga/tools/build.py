# CR-05 DGA prototype, round 1 (new layout, DC-10 / D-124): writes the static pages (AR + EN) and index.html.
# Texts come from the app's catalogs (web/src/i18n/ar.json, en.json); the few new texts (prototype only) are in EXTRA
# and are listed on the index page. Run from the repository root:
#   python docs/02-product-design/prototype-dga/tools/art.py      (artwork)
#   python docs/02-product-design/prototype-dga/tools/build.py    (pages)
import html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).resolve().parents[1]
EXTRA = {
    'ar': {'home': 'الرئيسية', 'breadcrumb': 'مسار التنقل', 'sheet': 'مكوّنات DGA المستخدمة', 'tKpi': 'المؤشرات', 'tDetails': 'التفاصيل',
           'collapse': 'طيّ اللوحة', 'expand': 'توسيع اللوحة', 'zoomIn': 'تكبير', 'zoomOut': 'تصغير', 'userMenu': 'قائمة المستخدم',
           'sheetToggle': 'إظهار اللوحة أو إخفاؤها', 'mainNav': 'التنقل الرئيسي', 'proto': 'نموذج أولي — CR-05 الجولة 1 (تخطيط جديد)',
           'sample': 'بيانات تجريبية', 'other': 'English', 'otherFile': 'en', 'mapAttr': 'خريطة توضيحية (عنصر نائب)'},
    'en': {'home': 'Home', 'breadcrumb': 'Breadcrumb', 'sheet': 'DGA components used', 'tKpi': 'Indicators', 'tDetails': 'Details',
           'collapse': 'Collapse panel', 'expand': 'Expand panel', 'zoomIn': 'Zoom in', 'zoomOut': 'Zoom out', 'userMenu': 'User menu',
           'sheetToggle': 'Show or hide the panel', 'mainNav': 'Main navigation', 'proto': 'Prototype — CR-05 round 1 (new layout)',
           'sample': 'Sample data', 'other': 'العربية', 'otherFile': 'ar', 'mapAttr': 'Illustrative map (placeholder)'},
}
ASSETS = [  # id, number, name, category EN, category AR, status, date, marker class
    (8, 'GA-000008', 'عمود إنارة – الكورنيش', 'Street lights', 'أعمدة الإنارة', 'good', '29/12/2026', 'm1'),
    (7, 'GA-000007', 'Light Pole 12', 'Street lights', 'أعمدة الإنارة', 'out', '29/12/2026', 'm2'),
    (6, 'GA-000006', 'عمود إنارة – حي النخيل', 'Street lights', 'أعمدة الإنارة', 'maint', '28/12/2026', 'm3'),
    (5, 'GA-000005', 'شجرة نخيل – الحديقة العامة', 'Trees', 'الأشجار', 'good', '27/12/2026', 'm4'),
    (4, 'GA-000004', 'لوحة إرشادية – الطريق الدائري', 'Signs', 'اللوحات', 'maint', '27/12/2026', 'm5'),
    (3, 'GA-000003', 'عمود إنارة – الطريق الدائري', 'Street lights', 'أعمدة الإنارة', 'good', '26/12/2026', 'm6'),
]
USERS = [  # full name AR, EN, username, role, active, you
    ('سارة العتيبي', 'Sara Alotaibi', 'sara.o', 'rAdmin', True, True),
    ('محمد القحطاني', 'Mohammed Alqahtani', 'm.qahtani', 'rViewer', True, False),
    ('نورة الشهري', 'Noura Alshehri', 'n.shehri', 'rViewer', False, False),
    ('خالد الدوسري', 'Khalid Aldosari', 'k.dosari', 'rAdmin', True, False),
]
STATUS_CLS = {'good': 's-good', 'maint': 's-maint', 'out': 's-out'}
ME_AR = 'سارة العتيبي'


def load(lang):
    t = json.loads((ROOT / f'web/src/i18n/{lang}.json').read_text(encoding='utf-8'))
    t.update(EXTRA[lang])
    t = {k: html.escape(v) for k, v in t.items()}
    t['_lang'] = lang
    return t


def badge(t, s):
    return f'<span class="badge {STATUS_CLS[s]}"><span class="shape" aria-hidden="true"></span><span>{t[s]}</span></span>'


def head(lang, title, script=True):
    d = 'rtl' if lang == 'ar' else 'ltr'
    js = '<script src="proto.js" defer></script>' if script else ''
    return (f'<!DOCTYPE html>\n<html lang="{lang}" dir="{d}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} — GeoAssets</title>'
            f'<link rel="stylesheet" href="css/index.css">{js}</head>\n')


def nav(t, name, current):
    lang, other = t['_lang'], t['otherFile']
    links = [('map', 'mDash'), ('#', 'mAdd'), ('#', 'mCats'), ('users', 'mUsers')]

    def a(h, k):
        href = f'{h}.{lang}.html' if h != '#' else '#'
        cur = ' aria-current="page"' if k == current else ''
        return f'<a href="{href}"{cur}>{t[k]}</a>'
    items = ''.join(f'<li>{a(h, k)}</li>' for h, k in links)
    return f'''<header class="nav">
  <a class="brand" href="map.{lang}.html"><span class="brand-mark" aria-hidden="true">G</span><span>{t["app"]}</span></a>
  <nav aria-label="{t["mainNav"]}" class="nav-links-wrap"><ul class="nav-links">{items}</ul></nav>
  <div class="nav-actions">
    <a class="btn lang" href="{name}.{other}.html" lang="{other}">{t["other"]}</a>
    <div class="user-menu">
      <button type="button" class="btn user-btn" data-menu aria-expanded="false" aria-controls="user-pop"><span class="avatar" aria-hidden="true">س</span><span class="visually-hidden">{t["userMenu"]}: </span><bdi>{ME_AR}</bdi><span aria-hidden="true">▾</span></button>
      <div class="menu-pop" id="user-pop" hidden><div class="who-line"><bdi>{ME_AR}</bdi>{t["rAdmin"]}</div><a href="login.{lang}.html">{t["logout"]}</a></div>
    </div>
    <button type="button" class="btn icon menu-btn" data-menu aria-expanded="false" aria-controls="mobile-menu" aria-label="{t["menu"]}" title="{t["menu"]}"><span aria-hidden="true">☰</span></button>
  </div>
</header>
<nav class="nav-mobile-links" id="mobile-menu" aria-label="{t["menu"]}" hidden>{"".join(a(h, k) for h, k in links)}
  <a href="{name}.{other}.html" lang="{other}">{t["other"]}</a>
  <div class="who-line"><bdi>{ME_AR}</bdi> · {t["rAdmin"]}</div><a href="login.{lang}.html">{t["logout"]}</a></nav>
'''


def login(t):
    lang, other = t['_lang'], t['otherFile']
    return head(lang, t['loginTitle'], script=False) + f'''<body><a class="skip" href="#main">{t["skip"]}</a>
<div class="split">
  <main class="split-form" id="main" tabindex="-1">
    <div class="login-card">
      <div class="row"><h1 class="spacer">{t["loginTitle"]}</h1><a class="btn lang-top" href="login.{other}.html" lang="{other}">{t["other"]}</a></div>
      <p class="lead">{t["app"]}</p>
      <form action="map.{lang}.html" novalidate>
        <label for="u">{t["username"]} <span class="req" aria-hidden="true">*</span></label>
        <input type="text" id="u" dir="ltr" autocomplete="username" aria-required="true" value="sara.o">
        <label for="p">{t["password"]} <span class="req" aria-hidden="true">*</span></label>
        <div class="pw"><input type="password" id="p" class="invalid" autocomplete="current-password" aria-required="true" aria-invalid="true" aria-describedby="p-err">
          <button type="button" class="pw-toggle" aria-label="{t["showPw"]}" title="{t["showPw"]}"><span aria-hidden="true">👁</span></button></div>
        <div class="err" id="p-err">{t["MSG-01"]}</div>
        <div class="actions"><button type="submit" class="btn primary full">{t["loginBtn"]}</button></div>
      </form>
      <p class="login-foot">{t["proto"]}</p>
    </div>
  </main>
  <div class="split-visual" aria-hidden="true"><div class="brand-line"><span class="brand-mark">G</span><span>GeoAssets</span></div></div>
</div>
</body></html>
'''


def mapscreen(t):
    lang = t['_lang']
    cat = lambda a: a[4] if lang == 'ar' else a[3]
    markers = ''.join(
        f'<button type="button" class="mk {a[5] if a[5] != "good" else ""} {a[7]}{" sel" if i == 0 else ""}" data-asset="{a[0]}" aria-label="{html.escape(a[2])} — {t[a[5]]}"></button>'
        for i, a in enumerate(ASSETS))
    markers += f'<button type="button" class="mk cluster m8" aria-label="{t["count"].replace("{n}", "12")}">12</button>'
    kpis = [('▦', t['total'], 46, '')] + [(None, '', n, s) for s, n in (('good', 31), ('maint', 9), ('out', 6))]
    kpi_html = ''.join(
        (f'<div class="kpi panel"><span class="metric-icon" aria-hidden="true">{ic}</span><div><div class="kpi-label">{lb}</div><div class="big">{n}</div></div></div>' if ic else
         f'<div class="kpi panel"><div><div class="kpi-label">{badge(t, s)}</div><div class="big">{n}</div></div></div>')
        for ic, lb, n, s in kpis)
    rows = ''.join(
        f'<li><a href="#" data-asset="{a[0]}" aria-current="{"true" if i == 0 else "false"}"><span class="nm"><bdi>{html.escape(a[2])}</bdi></span>{badge(t, a[5])}'
        f'<span class="meta"><span class="num" dir="ltr">{a[1]}</span> · <bdi>{cat(a)}</bdi> · <span class="num" dir="ltr">{a[6]}</span></span></a></li>'
        for i, a in enumerate(ASSETS))

    def collapse(pid, open_=True):
        lab = t['collapse'] if open_ else t['expand']
        return (f'<button type="button" class="btn icon" data-collapse aria-expanded="{"true" if open_ else "false"}" aria-controls="{pid}" data-hide="{t["collapse"]}" '
                f'data-show="{t["expand"]}" aria-label="{lab}" title="{lab}"><span aria-hidden="true">{"−" if open_ else "+"}</span></button>')

    def sel(i, k, opts):
        o = ''.join(f'<option>{x}</option>' for x in opts)
        return f'<div><label for="{i}">{t[k]}</label><select id="{i}"><option>{t["all"]}</option>{o}</select></div>'

    def date(i, k):
        return (f'<div><label for="{i}">{t[k]}</label><div class="datefield" dir="ltr"><input type="text" id="{i}" dir="ltr" placeholder="{t["dateFmt"]}">'
                f'<button type="button" class="date-btn" aria-label="{t["calOpen"]}" title="{t["calOpen"]}"><span aria-hidden="true">📅</span></button></div></div>')
    a = ASSETS[0]
    page_label = t['page'].replace('{p}', '1').replace('{n}', '8')
    tabs = [('p-kpi', 'tKpi'), ('p-filters', 'filters'), ('p-list', 'vList'), ('p-details', 'tDetails')]
    tab_html = ''.join(
        f'<button type="button" role="tab" id="tab-{p}" aria-controls="{p}" aria-selected="{"true" if p == "p-list" else "false"}" tabindex="{0 if p == "p-list" else -1}">{t[k]}</button>'
        for p, k in tabs)
    cats = [('أعمدة الإنارة' if lang == 'ar' else 'Street lights'), ('الأشجار' if lang == 'ar' else 'Trees')]
    return head(lang, t['mDash']) + f'''<body><a class="skip" href="#main">{t["skip"]}</a>
{nav(t, "map", "mDash")}
<main class="overlay" id="main" tabindex="-1">
  <h1 class="visually-hidden">{t["mDash"]}</h1>
  <div class="sheet">
    <div class="sheet-handle"><button type="button" aria-expanded="true" aria-label="{t["sheetToggle"]}" title="{t["sheetToggle"]}"></button></div>
    <div class="sheet-tabs seg" role="tablist" aria-label="{t["mDash"]}">{tab_html}</div>
    <section class="kpi-strip" id="p-kpi" role="tabpanel" aria-labelledby="tab-p-kpi">{kpi_html}</section>
    <div class="col col-start">
      <section class="panel" id="p-filters" role="tabpanel" aria-labelledby="h-filters">
        <div class="panel-head"><h2 id="h-filters">{t["filters"]}</h2>{collapse("b-filters", False)}</div>
        <div class="panel-body" id="b-filters" hidden><div class="filters-grid">
          <div class="span2"><label for="q">{t["searchPh"]}</label><input type="search" id="q" placeholder="{t["searchPh"]}"></div>
          {sel("c", "category", cats)}
          {sel("s", "status", [t["good"], t["maint"], t["out"]])}
          {date("f", "from")}{date("to", "to")}
          <div class="row span2"><button type="button" class="btn primary">{t["apply"]}</button><button type="button" class="btn">{t["clear"]}</button></div>
        </div></div>
      </section>
      <section class="panel list is-active" id="p-list" role="tabpanel" aria-labelledby="h-list">
        <div class="panel-head"><h2 id="h-list">{t["vList"]} <span class="hint">{t["count"].replace("{n}", "46")}</span></h2><a class="btn primary" href="#">{t["mAdd"]}</a>{collapse("b-list")}</div>
        <div class="panel-body" id="b-list"><ul class="slist">{rows}</ul>
          <div class="list-foot"><nav class="row pager" aria-label="{page_label}"><button type="button" class="btn" disabled>{t["prev"]}</button><span>{page_label}</span><button type="button" class="btn">{t["next"]}</button></nav></div></div>
      </section>
    </div>
    <div class="col col-end">
      <section class="panel details" id="p-details" role="tabpanel" aria-labelledby="h-details" tabindex="-1">
        <div class="panel-head"><h2 id="h-details"><bdi>{html.escape(a[2])}</bdi></h2>{collapse("b-details")}</div>
        <div class="panel-body" id="b-details">
          {badge(t, a[5])}
          <div class="photo">{t["image"]}: {t["none"]}</div>
          <dl class="dl"><dt>{t["number"]}</dt><dd><span class="num" dir="ltr">{a[1]}</span></dd><dt>{t["category"]}</dt><dd><bdi>{cat(a)}</bdi></dd>
          <dt>{t["coords"]}</dt><dd><span class="num" dir="ltr">24.713600, 46.675300</span></dd><dt>{t["regDate"]}</dt><dd><span class="num" dir="ltr">{a[6]}</span></dd>
          <dt>{t["notes"]}</dt><dd>قرب البوابة الشمالية</dd></dl>
          <div class="actions"><a class="btn primary" href="#">{t["details"]}</a><a class="btn" href="#">{t["edit"]}</a><button type="button" class="btn danger">{t["del"]}</button></div>
        </div>
      </section>
    </div>
  </div>
</main>
<div class="stage" role="region" aria-label="{t["mapAttr"]}">
  {markers}
  <div class="map-controls"><button type="button" class="btn" aria-label="{t["zoomIn"]}" title="{t["zoomIn"]}">+</button><button type="button" class="btn" aria-label="{t["zoomOut"]}" title="{t["zoomOut"]}">−</button><button type="button" class="btn" aria-label="{t["myLoc"]}" title="{t["myLoc"]}">◎</button></div>
  <span class="attribution">{t["mapAttr"]}</span>
</div>
</body></html>
'''


def users(t):
    lang = t['_lang']
    nm = lambda u: u[0] if lang == 'ar' else u[1]
    def act_btn(u, cls):
        if u[5]:
            return ''
        k = 'deactivate' if u[4] else 'reactivate'
        return f'<button type="button" class="btn {cls}" aria-label="{t[k]} {nm(u)}">{t[k]}</button>'
    def stat(u):
        return f'<span class="ustat {"on" if u[4] else "off"}">{t["active" if u[4] else "inactive"]}</span>'
    you = lambda u: f' <span class="hint">{t["you"]}</span>' if u[5] else ''
    rows = ''.join(
        f'<tr><td><bdi>{nm(u)}</bdi>{you(u)}</td><td><span class="num" dir="ltr">{u[2]}</span></td><td>{t[u[3]]}</td><td>{stat(u)}</td>'
        f'<td><div class="row"><button type="button" class="btn link" aria-label="{t["edit"]} {nm(u)}">{t["edit"]}</button>{act_btn(u, "link")}</div></td></tr>'
        for u in USERS)
    cards = ''.join(
        f'<li class="item"><div class="row"><b class="spacer"><bdi>{nm(u)}</bdi>{you(u)}</b>{stat(u)}</div>'
        f'<div class="hint"><span class="num" dir="ltr">{u[2]}</span> · {t[u[3]]}</div>'
        f'<div class="row"><button type="button" class="btn" aria-label="{t["edit"]} {nm(u)}">{t["edit"]}</button>{act_btn(u, "")}</div></li>'
        for u in USERS)
    return head(lang, t['usersTitle']) + f'''<body><a class="skip" href="#main">{t["skip"]}</a>
{nav(t, "users", "mUsers")}
<div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap">
<main class="panel page-panel" id="main" tabindex="-1">
  <nav class="breadcrumbs" aria-label="{t["breadcrumb"]}"><ol><li><a href="map.{lang}.html">{t["home"]}</a></li><li aria-current="page">{t["usersTitle"]}</li></ol></nav>
  <div class="row title-row"><h1 class="spacer">{t["usersTitle"]}</h1><button type="button" class="btn primary">{t["createUser"]}</button></div>
  <table class="only-desktop"><thead><tr><th scope="col">{t["fullName"]}</th><th scope="col">{t["username"]}</th><th scope="col">{t["role"]}</th><th scope="col">{t["status"]}</th><th scope="col">{t["actions"]}</th></tr></thead><tbody>{rows}</tbody></table>
  <ul class="cards only-mobile">{cards}</ul>
  <p class="proto-note">{t["sample"]}</p>
</main>
</div>
</body></html>
'''


def components(t):
    lang = t['_lang']
    msg11 = t['MSG-11'].replace('{number}', 'GA-000008').replace('{name}', 'عمود إنارة – الكورنيش')
    body = f'''<nav class="breadcrumbs" aria-label="{t["breadcrumb"]}"><ol><li><a href="map.{lang}.html">{t["home"]}</a></li><li aria-current="page">{t["sheet"]}</li></ol></nav>
  <h1>{t["sheet"]}</h1>
  <div class="sheet-demo">
  <section><h2>Button</h2><div class="demo"><button type="button" class="btn primary">{t["save"]}</button><button type="button" class="btn">{t["cancel"]}</button><button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn link">{t["clear"]}</button><button type="button" class="btn primary" disabled>{t["save"]}</button><button type="button" class="btn primary" aria-busy="true" disabled>{t["save"]}</button></div></section>
  <section><h2>Inputs</h2><div class="fields">
    <div><label for="c1">{t["name"]} <span class="req" aria-hidden="true">*</span></label><input type="text" id="c1" value="عمود إنارة – الكورنيش"><div class="hint counter">{t["chars"].replace("{n}", "21").replace("{max}", "100")}</div></div>
    <div><label for="c2">{t["name"]} <span class="req" aria-hidden="true">*</span></label><input type="text" id="c2" class="invalid" aria-invalid="true" aria-describedby="c2e"><div class="err" id="c2e">{t["MSG-01"]}</div></div>
    <div><label for="c3">{t["category"]}</label><select id="c3"><option>{t["choose"]}</option></select></div>
    <div><label for="c4">{t["from"]}</label><div class="datefield" dir="ltr"><input type="text" id="c4" dir="ltr" placeholder="{t["dateFmt"]}"><button type="button" class="date-btn" aria-label="{t["calOpen"]}" title="{t["calOpen"]}"><span aria-hidden="true">📅</span></button></div></div>
  </div></section>
  <section><h2>Table</h2><table><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th><th scope="col">{t["status"]}</th></tr></thead><tbody>
    <tr><td><span class="num" dir="ltr">GA-000008</span></td><td><bdi>عمود إنارة – الكورنيش</bdi></td><td>{badge(t, "good")}</td></tr>
    <tr><td><span class="num" dir="ltr">GA-000007</span></td><td><bdi>Light Pole 12</bdi></td><td>{badge(t, "out")}</td></tr></tbody></table></section>
  <section><h2>Tags</h2><div class="demo">{badge(t, "good")}{badge(t, "maint")}{badge(t, "out")}<span class="ustat on">{t["active"]}</span><span class="ustat off">{t["inactive"]}</span></div></section>
  <section><h2>Metric (KPI)</h2><div class="metrics"><div class="kpi panel"><span class="metric-icon" aria-hidden="true">▦</span><div><div class="kpi-label">{t["total"]}</div><div class="big">46</div></div></div><div class="kpi panel"><div><div class="kpi-label">{badge(t, "maint")}</div><div class="big">9</div></div></div></div></section>
  <section><h2>Notification</h2><div class="banner error" role="alert"><p>{t["MSG-28"]}</p><button type="button" class="btn">{t["tryAgain"]}</button></div><div class="banner info" role="status">{t["MSG-05"]}</div>
    <div class="toast-demo"><div class="toast" role="status"><span class="toast-msg">{t["MSG-10"]}</span><button type="button" class="toast-close" aria-label="{t["closeMsg"]}" title="{t["closeMsg"]}">✕</button></div></div></section>
  <section><h2>Modal</h2><div class="dim"><div class="dialog" role="dialog" aria-modal="false" aria-labelledby="dl1"><h2 id="dl1">{t["delAssetTitle"]}</h2><p>{msg11}</p>
    <div class="actions"><button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn">{t["cancel"]}</button></div></div></div></section>
  </div>'''
    return head(lang, t['sheet']) + f'''<body><a class="skip" href="#main">{t["skip"]}</a>
{nav(t, "components", "")}
<div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap"><main class="panel page-panel" id="main" tabindex="-1">{body}</main></div>
</body></html>
'''


def index():
    names = [('login', 'SCR-01 Login — split screen', 'تسجيل الدخول'),
             ('map', 'Main screen — full-screen map, top navigation, floating panels (KPI strip, filters, list, details)', 'الشاشة الرئيسية'),
             ('users', 'Admin / list screen — Users (panel over the faded map)', 'المستخدمون'),
             ('components', 'Component sheet', 'ورقة المكوّنات')]
    cards = ''
    for n, en, ar in names:
        shots = ''.join(f'<a href="screens/{n}_{l}_{w}.png" class="{"narrow" if w == 375 else ""}"><img src="screens/{n}_{l}_{w}.png" alt="{en} — {l.upper()} {w} px"></a>'
                        for l in ('ar', 'en') for w in (1440, 375))
        cards += (f'<section class="card"><h2>{en}</h2><p lang="ar" dir="rtl">{ar}</p>'
                  f'<p class="row"><a class="btn primary" href="{n}.ar.html" lang="ar">العربية (RTL)</a><a class="btn" href="{n}.en.html">English (LTR)</a></p>'
                  f'<p class="hint">Screenshots: AR 1440 · AR 375 · EN 1440 · EN 375</p><div class="shots">{shots}</div></section>\n')
    new_texts = ''.join(f'<li><code>{k}</code>: <span lang="ar" dir="rtl">{html.escape(EXTRA["ar"][k])}</span> / {html.escape(EXTRA["en"][k])}</li>'
                        for k in EXTRA['en'] if k not in ('other', 'otherFile', 'proto', 'sample', 'sheet'))
    return f'''<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CR-05 DGA prototype — round 1 (new layout)</title><link rel="stylesheet" href="css/index.css"></head>
<body><div class="stage faded" aria-hidden="true"></div>
<header class="nav"><span class="brand"><span class="brand-mark" aria-hidden="true">G</span><span>GeoAssets — CR-05 DGA prototype</span></span></header>
<div class="page-wrap"><main class="panel page-panel" id="main">
<h1>CR-05 DGA prototype — round 1, new layout (DC-10, D-124)</h1>
<div class="banner info" role="status"><p><strong>For the user's review.</strong> Layout change only: same features, data and permissions. The implementation on <code>feature/cr05-dga-b2</code> stays paused. Round 2 only after approval.</p></div>
<section><h2>What is new</h2><ul>
<li><b>Login:</b> split screen — an original abstract contour / pin illustration (<code>img/login-geo.svg</code>, drawn by <code>tools/art.py</code>; no web images, no logos, emblems, banners or entity names) and the DGA form card (RTL: form on the right; LTR mirrored). 375 px: the illustration becomes a short band above the form.</li>
<li><b>Main screen:</b> full-screen map as the base layer (static original <code>img/map-base.svg</code>, no live tiles); DGA navigation header (product name, links, language switch, user menu; no side drawer); floating opaque panels (white, shadow-lg, radius-xl): KPI strip, filters + search, asset list (structured list + pagination), details of the selected asset. Panels collapse (− / +), follow a logical Tab order and never cover the map controls (bottom-right; the map is not mirrored). Below 1024 px: one bottom sheet with tabs (Indicators · Filters · List · Details) and a handle; the top bar becomes a menu button.</li>
<li><b>Admin / list screen (Users):</b> one large panel over the faded map: breadcrumb, title, primary action, DGA table (cards on phones).</li>
</ul></section>
<section><h2>Points for your review</h2><ul>
<li><b>Navigation:</b> Dashboard, Asset list and Map become one main screen (KPI strip + list panel + map), so the top bar has 4 links (Dashboard = main screen, Add asset, Categories, Users) instead of 6. Alternative: keep 6 links, where Asset list and Map open the same screen with the list or the map in focus.</li>
<li><b>Prototype-only texts</b> (not yet in the app catalogs):<ul>{new_texts}</ul></li>
<li><b>Check</b> (<code>tools/capture.js</code>): axe-core WCAG 2.0 / 2.1 A + AA on every page × width; report <a href="screens/capture-report.json">capture-report.json</a>.</li>
</ul></section>
<div class="index-grid">
{cards}</div>
</main></div>
</body></html>
'''


def main():
    for lang in ('ar', 'en'):
        t = load(lang)
        for name, fn in (('login', login), ('map', mapscreen), ('users', users), ('components', components)):
            (OUT / f'{name}.{lang}.html').write_text(fn(t), encoding='utf-8', newline='\n')
    (OUT / 'index.html').write_text(index(), encoding='utf-8', newline='\n')
    print('written to', OUT)


main()
