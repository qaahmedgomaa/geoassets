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
           'sheetToggle': 'إظهار اللوحة أو إخفاؤها', 'hidePanels': 'إخفاء البطاقات', 'showPanels': 'إظهار البطاقات', 'resetLayout': 'استعادة الترتيب الافتراضي', 'move': 'نقل البطاقة', 'moveHint': 'اسحب أو استخدم مفاتيح الأسهم لنقل البطاقة. زر «استعادة الترتيب الافتراضي» يعيد كل البطاقات إلى أماكنها.', 'mainNav': 'التنقل الرئيسي', 'proto': 'نموذج أولي — CR-05 الجولة 1 (تخطيط جديد)',
           'sample': 'بيانات تجريبية', 'other': 'English', 'otherFile': 'en', 'mapAttr': 'خريطة توضيحية (عنصر نائب)'},
    'en': {'home': 'Home', 'breadcrumb': 'Breadcrumb', 'sheet': 'DGA components used', 'tKpi': 'Indicators', 'tDetails': 'Details',
           'collapse': 'Collapse panel', 'expand': 'Expand panel', 'zoomIn': 'Zoom in', 'zoomOut': 'Zoom out', 'userMenu': 'User menu',
           'sheetToggle': 'Show or hide the panel', 'hidePanels': 'Hide panels', 'showPanels': 'Show panels', 'resetLayout': 'Reset layout', 'move': 'Move panel', 'moveHint': 'Drag, or use the arrow keys, to move the panel. “Reset layout” puts all panels back in their places.', 'mainNav': 'Main navigation', 'proto': 'Prototype — CR-05 round 1 (new layout)',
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


def head(lang, title, script=True, drag=False):
    d = 'rtl' if lang == 'ar' else 'ltr'
    js = ('<script src="proto.js" defer></script>' if script else '') + ('<script src="drag.js" defer></script>' if drag else '')
    return (f'<!DOCTYPE html>\n<html lang="{lang}" dir="{d}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} — GeoAssets</title>'
            f'{FAV}<link rel="stylesheet" href="css/index.css">{js}</head>\n')


# 20 px line icons (drawn here, decoration: aria-hidden)
GLOBE = ('<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5">'
         '<circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.2 3.2 4.7 3.2 7.5S12.2 15.3 10 17.5M10 2.5C7.8 4.7 6.8 7.2 6.8 10s1 5.3 3.2 7.5"/></g></svg>')
CHEVRON = ('<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5.5 7.75 10 12.25l4.5-4.5" fill="none" stroke="currentColor" '
           'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')


GRIP = ('<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g fill="currentColor">'
        + ''.join(f'<circle cx="{x}" cy="{y}" r="1.5"/>' for x in (7, 13) for y in (5, 10, 15)) + '</g></svg>')
EYE = ('<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5">'
       '<rect x="2.5" y="3.5" width="6" height="5" rx="1"/><rect x="11.5" y="3.5" width="6" height="5" rx="1"/><rect x="2.5" y="11.5" width="15" height="5" rx="1"/></g></svg>')
RESET = ('<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
         '<path d="M4 10a6 6 0 1 0 1.8-4.3"/><path d="M4 3.5v3h3"/></g></svg>')


def nav(t, name, current):
    lang, other = t['_lang'], t['otherFile']
    links = [('#', 'mDash'), ('#', 'mList'), ('map', 'mMap'), ('#', 'mAdd'), ('#', 'mCats'), ('users', 'mUsers')]  # 6 links (D-125; PRO-23 not approved)

    def a(h, k):
        href = f'{h}.{lang}.html' if h != '#' else '#'
        cur = ' aria-current="page"' if k == current else ''
        return f'<a href="{href}"{cur}>{t[k]}</a>'
    items = ''.join(f'<li>{a(h, k)}</li>' for h, k in links)
    return f'''<header class="nav">
  <a class="brand" href="map.{lang}.html"><img src="img/logo/geoassets-icon.svg" alt=""><span class="brand-text"><span class="brand-name">GeoAssets</span><span class="brand-sub">{t["app"].split(" — ", 1)[1]}</span></span></a>
  <nav aria-label="{t["mainNav"]}" class="nav-links-wrap"><ul class="nav-links">{items}</ul></nav>
  <div class="nav-actions">
    <a class="nav-btn lang" href="{name}.{other}.html" lang="{other}"><span class="face">{GLOBE}<span>{t["other"]}</span></span></a>
    <div class="user-menu">
      <button type="button" class="nav-btn user-btn" data-menu aria-expanded="false" aria-controls="user-pop"><span class="face"><span class="avatar" aria-hidden="true">س</span><span class="visually-hidden">{t["userMenu"]}: </span><bdi class="user-name">{ME_AR}</bdi>{CHEVRON}</span></button>
      <div class="menu-pop" id="user-pop" hidden><div class="who-line"><bdi>{ME_AR}</bdi>{t["rAdmin"]}</div><a href="login.{lang}.html">{t["logout"]}</a></div>
    </div>
    <button type="button" class="btn icon menu-btn" data-menu aria-expanded="false" aria-controls="mobile-menu" aria-label="{t["menu"]}" title="{t["menu"]}"><span aria-hidden="true">☰</span></button>
  </div>
</header>
<nav class="nav-mobile-links" id="mobile-menu" aria-label="{t["menu"]}" hidden>{"".join(a(h, k) for h, k in links)}</nav>
'''


def login(t):
    lang, other = t['_lang'], t['otherFile']
    return head(lang, t['loginTitle'], script=False) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
<div class="split">
  <main class="split-form" id="main" tabindex="-1">
    <div class="login-card">
      <img class="login-logo" src="img/logo/geoassets-{lang}.svg" alt="{t["app"]}">
      <div class="row"><h1 class="spacer">{t["loginTitle"]}</h1><a class="btn lang-top" href="login.{other}.html" lang="{other}">{t["other"]}</a></div>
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
  <div class="split-visual" aria-hidden="true"></div>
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

    def handle(pid, name):
        return (f'<button type="button" class="drag-handle" data-drag="{pid}" aria-label="{t["move"]}: {name}" title="{t["move"]}" '
                f'aria-describedby="drag-hint">{GRIP}</button>')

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
    return head(lang, t['mMap'], drag=True) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
{nav(t, "map", "mMap")}
<main class="overlay" id="main" tabindex="-1">
  <h1 class="visually-hidden">{t["mMap"]}</h1>
  <p class="visually-hidden" id="drag-hint">{t["moveHint"]}</p>
  <div class="map-tools"><button type="button" class="btn tool" id="toggle-panels" aria-pressed="false" data-hide="{t["hidePanels"]}" data-show="{t["showPanels"]}">{EYE}<span>{t["hidePanels"]}</span></button><button type="button" class="btn tool" id="reset-layout">{RESET}<span>{t["resetLayout"]}</span></button></div>
  <div class="sheet">
    <div class="sheet-handle"><button type="button" aria-expanded="true" aria-label="{t["sheetToggle"]}" title="{t["sheetToggle"]}"></button></div>
    <div class="sheet-tabs seg" role="tablist" aria-label="{t["mDash"]}">{tab_html}</div>
    <section class="kpi-strip float" id="p-kpi" role="tabpanel" aria-labelledby="tab-p-kpi">{handle("p-kpi", t["tKpi"])}{kpi_html}</section>
    <div class="col col-start">
      <section class="panel float" id="p-filters" role="tabpanel" aria-labelledby="h-filters">
        <div class="panel-head">{handle("p-filters", t["filters"])}<h2 id="h-filters">{t["filters"]}</h2>{collapse("b-filters", False)}</div>
        <div class="panel-body" id="b-filters" hidden><div class="filters-grid">
          <div class="span2"><label for="q">{t["searchPh"]}</label><input type="search" id="q" placeholder="{t["searchPh"]}"></div>
          {sel("c", "category", cats)}
          {sel("s", "status", [t["good"], t["maint"], t["out"]])}
          {date("f", "from")}{date("to", "to")}
          <div class="row span2"><button type="button" class="btn primary">{t["apply"]}</button><button type="button" class="btn">{t["clear"]}</button></div>
        </div></div>
      </section>
      <section class="panel list float is-active" id="p-list" role="tabpanel" aria-labelledby="h-list">
        <div class="panel-head">{handle("p-list", t["vList"])}<h2 id="h-list">{t["vList"]} <span class="hint">{t["count"].replace("{n}", "46")}</span></h2><a class="btn primary" href="#">{t["mAdd"]}</a>{collapse("b-list")}</div>
        <div class="panel-body" id="b-list"><ul class="slist">{rows}</ul>
          <div class="list-foot"><nav class="row pager" aria-label="{page_label}"><button type="button" class="btn" disabled>{t["prev"]}</button><span>{page_label}</span><button type="button" class="btn">{t["next"]}</button></nav></div></div>
      </section>
    </div>
    <div class="col col-end">
      <section class="panel details float" id="p-details" role="tabpanel" aria-labelledby="h-details" tabindex="-1">
        <div class="panel-head">{handle("p-details", t["tDetails"])}<h2 id="h-details"><bdi>{html.escape(a[2])}</bdi></h2>{collapse("b-details")}</div>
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
    return head(lang, t['usersTitle']) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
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
    return head(lang, t['sheet']) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
{nav(t, "components", "")}
<div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap"><main class="panel page-panel" id="main" tabindex="-1">{body}</main></div>
</body></html>
'''


FAV = ('<link rel="icon" href="img/logo/favicon.svg" type="image/svg+xml"><link rel="icon" href="img/logo/favicon-32.png" sizes="32x32" type="image/png">'
       '<link rel="icon" href="img/logo/favicon-16.png" sizes="16x16" type="image/png">')


def logo_sheet():
    v = [('geoassets-ar.svg', 'Full — Arabic, on light', 'light', 'h52'), ('geoassets-en.svg', 'Full — English, on light', 'light', 'h52'),
         ('geoassets-ar-white.svg', 'Full — Arabic, on dark (white)', 'dark', 'h52'), ('geoassets-en-white.svg', 'Full — English, on dark (white)', 'dark', 'h52'),
         ('geoassets-icon.svg', 'Icon only, on light', 'light', 'h64'), ('geoassets-icon-white.svg', 'Icon only, on dark (white)', 'dark', 'h64')]
    cells = ''.join(f'<figure class="logo-cell {bg}"><img class="{h}" src="img/logo/{f}" alt="{lab}"><figcaption>{lab}<br><code>img/logo/{f}</code></figcaption></figure>'
                    for f, lab, bg, h in v)
    favs = ''.join(f'<figure class="logo-cell light"><div class="fav-row"><img src="img/logo/favicon-{n}.png" alt="Favicon {n} px, actual size" width="{n}" height="{n}">'
                   f'<img class="pixel" src="img/logo/favicon-{n}.png" alt="Favicon {n} px, enlarged 4 times" width="{n * 4}" height="{n * 4}"></div>'
                   f'<figcaption>Favicon {n} × {n} px — actual size and 4×<br><code>img/logo/favicon-{n}.png</code></figcaption></figure>' for n in (32, 16))
    return f'''<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Logo sheet — GeoAssets</title>
{FAV}<link rel="stylesheet" href="css/index.css"></head>
<body><a class="skip" href="#main">Skip to content</a>
<div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap"><main class="panel page-panel" id="main" tabindex="-1">
<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Prototype index</a></li><li aria-current="page">Logo sheet</li></ol></nav>
<h1>GeoAssets logo sheet (DC-11)</h1>
<p>An original mark for GeoAssets, drawn by <code>tools/logo.py</code>: a map pin (location) holding three rising bars (asset data), on a small gold ground line. DGA primary greens, neutral text, a touch of gold (decoration only). It is not based on the DGA logo or any government emblem. The wordmark is IBM Plex Sans Arabic Bold (OFL-1.1), embedded in the full SVG files so they look the same everywhere.</p>
<section><h2>Variants</h2><div class="logo-grid">{cells}</div></section>
<section><h2>Favicon</h2><p>A rounded green square with a white pin. The bars are left out at 16 and 32 px because they would blur. Files: <code>img/logo/favicon.svg</code> and PNG 32 / 16.</p><div class="logo-grid">{favs}</div></section>
<section><h2>Minimum size and clear space</h2><ul>
<li>Full logo: minimum height <b>32 px</b> on screen (the subtitle is still readable). Below that, use the icon only.</li>
<li>Icon: minimum <b>20 px</b> high in the interface; 16 px only as the favicon variant.</li>
<li>Clear space on every side: at least the width of the pin's white circle (about ⅓ of the icon height).</li>
<li>On dark or photo backgrounds use the white variants. Do not recolour, stretch, rotate or add effects, and do not place the mark inside another emblem.</li></ul>
<figure class="logo-cell light"><div class="logo-min"><img class="h32" src="img/logo/geoassets-en.svg" alt="English full logo at its minimum height, 32 px"><img class="h32" src="img/logo/geoassets-ar.svg" alt="Arabic full logo at its minimum height, 32 px"><img class="h20" src="img/logo/geoassets-icon.svg" alt="Icon at its minimum height, 20 px"></div>
<figcaption>Minimum sizes at actual size: full EN / AR 32 px, icon 20 px</figcaption></figure></section>
<section><h2>Where it is used</h2><ul><li>Top bar: icon + wordmark as HTML text (follows the page language and font).</li><li>Login card: the full logo in the page language.</li><li>Favicon: every prototype page.</li></ul></section>
<section><h2>Open point</h2><p>The Arabic lockup keeps the Latin name “GeoAssets” with the Arabic subtitle from the app catalog. An Arabic product name (for example a transliteration) is not in the input; that is the BO’s choice.</p></section>
</main></div>
</body></html>
'''


def index():
    names = [('login', 'SCR-01 Login — split screen', 'تسجيل الدخول'),
             ('map', 'Main screen — full-screen map, top navigation, floating panels (KPI strip, filters, list, details)', 'الشاشة الرئيسية'),
             ('users', 'Admin / list screen — Users (panel over the faded map)', 'المستخدمون'),
             ('components', 'Component sheet', 'ورقة المكوّنات')]
    logo_card = ('<section class="card"><h2>Logo sheet (DC-11)</h2><p>All logo variants, favicon and minimum sizes.</p>'
                 '<p class="row"><a class="btn primary" href="logo.html">Open the logo sheet</a></p><div class="shots">'
                 '<a href="screens/logo_1440.png"><img src="screens/logo_1440.png" alt="Logo sheet — 1440 px"></a><a href="screens/logo_375.png" class="narrow"><img src="screens/logo_375.png" alt="Logo sheet — 375 px"></a></div></section>\n')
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
<title>CR-05 DGA prototype — round 1 (new layout)</title>{FAV}<link rel="stylesheet" href="css/index.css"></head>
<body><div class="stage faded" aria-hidden="true"></div>
<header class="nav"><span class="brand"><img src="img/logo/geoassets-icon.svg" alt=""><span class="brand-text"><span class="brand-name">GeoAssets</span><span class="brand-sub">CR-05 DGA prototype</span></span></span></header>
<div class="page-wrap"><main class="panel page-panel" id="main">
<h1>CR-05 DGA prototype — round 1, new layout (DC-10, D-124), revision 5 (DC-11 … DC-14)</h1>
<div class="banner info" role="status"><p><strong>For the user's review.</strong> Layout change only: same features, data and permissions. The implementation on <code>feature/cr05-dga-b2</code> stays paused. Round 2 only after approval.</p></div>
<section><h2>Revision 5 — glass panels (DC-14, addition to review 3)</h2><ol>
<li>KPI cards, filters, list and details at rest: white at <b>80 %</b> + backdrop blur 8 px + neutral-200 border; on hover and focus-within: <b>96 %</b> + shadow-lg, 150 ms (no transition with reduced motion). CSS only.</li>
<li><b>Contrast: 80 % passes, no raise needed.</b> The palest text on the panel is #4D5761 (disabled pager button). Worst case per pixel — the darkest thing a dragged panel can cover, the #161616 selection ring of the selected marker: <b>4.79 : 1</b> (minimum opacity for 4.5 : 1 would be 78 %); over the map itself 6.86 : 1 or more. Real render with the list panel over the busiest marker area: <b>6.14 : 1</b> (EN), <b>6.21 : 1</b> (AR). Details: <a href="screens/glass-contrast.txt">glass-contrast.txt</a>, <a href="screens/glass-check.txt">glass-check.txt</a> (13 / 13 passed), screenshots <a href="screens/glass_busiest_en_1440.png">EN</a> · <a href="screens/glass_busiest_ar_1440.png">AR</a>.</li>
<li>Opaque white when <code>backdrop-filter</code> is not supported (<code>@supports</code>), with <code>prefers-reduced-transparency: reduce</code>, and in the bottom sheet below 1024 px.</li>
</ol></section>
<section><h2>Revision 4 — your review 3 (DC-13, D-125)</h2><ol>
<li><b>Bug fixed — panels overlapped</b> (EN: filters over the KPI cards): the map screen now uses fixed layout regions in one CSS grid with logical columns — KPI strip at the top (inline-start), filters + list in the inline-start column below it, details in the inline-end column; the column on the map-controls side stops above the controls. Checked by <code>tools/capture.js</code>: no two panels overlap, and no panel covers the top bar or the map controls, AR + EN at 1440, 1280, 960 and 375 (see <a href="screens/capture-report.json">capture-report.json</a>, field <code>overlaps</code>). Proof: <a href="screens/map_ar_1440.png">AR 1440</a>, <a href="screens/map_en_1440.png">EN 1440</a>.</li>
<li><b>Dragging</b> (<code>drag.js</code>, separate self-hosted file): KPI strip, filters, list and details move by the grip handle in their header (pointer or arrow keys, Shift = bigger steps); they stay inside the map area. Moved with <code>element.style.transform</code> (CSSOM) only — no inline script, no <code>style=""</code>, no <code>setAttribute('style')</code>. Positions kept for the session (<code>sessionStorage</code>, in try / catch). <b>Reset layout</b> puts every panel back (WCAG 2.5.7 alternative).</li>
<li><b>Animation:</b> show / hide and collapse use opacity + translate, 200 ms ease-out; with <code>prefers-reduced-motion: reduce</code> the change is instant.</li>
<li><b>Show / hide toggle</b> on the map: “Hide panels” / “Show panels” (AR “إخفاء البطاقات” / “إظهار البطاقات”), <code>aria-pressed</code>, keyboard, visible focus; each panel keeps its own collapse button.</li>
<li><b>Below 1024 px</b> (960, 375): bottom sheet as before, no dragging; the toggle hides / shows the sheet.</li>
<li>KPI cards now 180 px (top of your 160–180 range): at 168 px the “Needs maintenance” tag wrapped onto two lines. From 1024 to 1279 px the KPI cards are 2 × 2 so the regions still fit.</li>
<li>Sizes (D-125): top bar 56 px at all widths; inputs 16 px below 600 px, 14 px from 600 px; buttons, breadcrumb, top-bar links 14 px; status tags 12 px. 6 navigation links kept.</li>
<li><b>Behaviour test</b> (<code>tools/behaviour.js</code>, page served with our production CSP header on 127.0.0.1:5057): 25 / 25 passed, AR + EN — pointer drag, clamping inside the map area (not under the top bar), keyboard moves, <code>style.transform</code> only, sessionStorage after reload, Reset layout, Hide / Show (mouse and keyboard, hidden panels not focusable), animated collapse, reduced motion = instant, 375 px no drag + toggle, <b>0 CSP violations</b>. Report: <a href="screens/behaviour-report.txt">behaviour-report.txt</a>.</li>
</ol></section>
<section><h2>Revision 3 — your review 2, exact values (DC-12)</h2><ol>
<li><b>Text scale (app screens):</b> body, cells, list items 14/20; labels, helper, table headers, meta 12/18; panel titles 16/24 600; page / section titles 18/28 600; KPI value 24/32 600, KPI label 12/18; login card title 20/30 600. Checked by <code>tools/capture.js</code>: the largest visible text on every app screen is ≤ 24 px. Not in the list, so unchanged: inputs (16), buttons, breadcrumb (14), tags, top-bar links.</li>
<li><b>Map panels:</b> KPI cards 168 px, padding 12, gap 8; filters / list / details 340 px at 1440 (320 px from 1024 to 1279), padding 16; radius 12 px; shadow-lg. The list rows scroll inside the panel; the pager stays visible.</li>
<li><b>Top bar:</b> 56 px on desktop (64 px below 1024, not specified — unchanged). Language and profile are compact buttons: 36 px visual face, 20 px icon, text-sm; the profile is a 32 px avatar + name, name hidden below 960 px. Both buttons are 44 px high hit areas (padding around the 36 px face) and stay in the bar on phones; the links go into the menu button.</li>
<li>Font check removed from the capture: IBM Plex Sans Arabic verified by the user on 2026-12-30.</li>
</ol></section>
<section><h2>Revision 2 — changes from your round 1 review (DC-11)</h2><ol>
<li><b>Top bar:</b> language switch + user menu at the inline end (far left in Arabic, far right in English), by <code>margin-inline-start: auto</code> — no fixed left / right.</li>
<li><b>Map panels more compact:</b> width 320 / 296 px (was 400 / 360), spacing 12 / 16 px, text 14 px, metric value 18 px; KPI strip is a compact row at the start corner, not full width; the details panel starts at the top; 44 px touch targets kept.</li>
<li><b>Login:</b> the form is a self-contained card (max 400 px, radius-xl, shadow-lg) on a neutral background.</li>
<li><b>Login illustration</b> (<code>img/login-geo.svg</code>, <code>tools/art.py</code>): simplified outline of the Kingdom (hand-reduced, illustrative — not an official boundary) with a map grid, unnamed pins and dashed routes from a hub, a Sadu-inspired band (zigzags and diamonds), a generic line-art skyline; DGA greens, neutral, a touch of gold. No emblem, flag, DGA or government logo, entity name or web photo.</li>
<li><b>New GeoAssets logo</b> (<code>img/logo/</code>, <code>tools/logo.py</code>): pin + data bars mark with a wordmark; full AR / EN, icon only, favicon 32 / 16, on light / on dark. Used in the top bar, the login card and the favicon. <a href="logo.html">Logo sheet</a>.</li>
</ol></section>
<section><h2>Layout (round 1, DC-10)</h2><ul>
<li><b>Login:</b> split screen, illustration + form card (RTL: form on the right; LTR mirrored). 375 px: the illustration becomes a short band above the form.</li>
<li><b>Main screen:</b> full-screen static map (original <code>img/map-base.svg</code>, no live tiles); DGA navigation header (no side drawer); floating white panels: KPI strip, filters + search, asset list (structured list + pagination), details of the selected asset. Panels collapse (− / +), follow a logical Tab order and never cover the map controls (bottom-right; the map is not mirrored). Below 1024 px: a bottom sheet with tabs (Indicators · Filters · List · Details); the top bar becomes a menu button.</li>
<li><b>Admin / list screen (Users):</b> one large panel over the faded map: breadcrumb, title, primary action, DGA table (cards on phones).</li>
</ul></section>
<section><h2>Points for your review</h2><ul>
<li><b>Navigation:</b> 6 links kept (D-125). Merging Dashboard + Asset list + Map into one screen is proposal <b>PRO-23</b> — open for the BO. The prototype main screen is the <i>Map</i> link; the Dashboard and Asset list screens come in round 2.</li>
<li><b>Arabic logo name: OPEN (BO decides, D-125).</b> “GeoAssets” in both languages until then.</li>
<li><b>ARIA note:</b> the toggle uses <code>aria-pressed</code> as you asked, and its label also changes (Hide ↔ Show). The ARIA guidance prefers one of the two (a fixed label with <code>aria-pressed</code>, or a changing label without it), because a screen reader may say “Show panels, pressed”. Your choice; it is a one-line change.</li>
<li><b>Prototype-only texts</b> (not yet in the app catalogs):<ul>{new_texts}</ul></li>
<li><b>Check</b> (<code>tools/capture.js</code>): axe-core WCAG 2.0 / 2.1 A + AA on every page × width; report <a href="screens/capture-report.json">capture-report.json</a>.</li>
</ul></section>
<div class="index-grid">
{cards}{logo_card}</div>
</main></div>
</body></html>
'''


def main():
    for lang in ('ar', 'en'):
        t = load(lang)
        for name, fn in (('login', login), ('map', mapscreen), ('users', users), ('components', components)):
            (OUT / f'{name}.{lang}.html').write_text(fn(t), encoding='utf-8', newline='\n')
    (OUT / 'logo.html').write_text(logo_sheet(), encoding='utf-8', newline='\n')
    (OUT / 'index.html').write_text(index(), encoding='utf-8', newline='\n')
    print('written to', OUT)


main()
