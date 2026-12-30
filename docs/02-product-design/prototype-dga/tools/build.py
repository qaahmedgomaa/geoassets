# CR-05 DGA prototype, round 1: writes the static pages (AR + EN) from one template per screen.
# Texts come from the app's catalogs (web/src/i18n/ar.json, en.json); the few new texts are in EXTRA.
# Run from the repository root: python docs/02-product-design/prototype-dga/tools/build.py
import html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).resolve().parents[1]
EXTRA = {
    'ar': {'home': 'الرئيسية', 'breadcrumb': 'مسار التنقل', 'sheet': 'مكوّنات DGA المستخدمة', 'mapBox': 'منطقة الخريطة (عنصر نائب في النموذج)',
           'proto': 'نموذج أولي — CR-05 الجولة 1', 'sample': 'بيانات تجريبية', 'saved': 'تم حفظ الأصل.', 'other': 'English', 'otherFile': 'en'},
    'en': {'home': 'Home', 'breadcrumb': 'Breadcrumb', 'sheet': 'DGA components used', 'mapBox': 'Map area (placeholder in the prototype)',
           'proto': 'Prototype — CR-05 round 1', 'sample': 'Sample data', 'saved': 'Asset saved.', 'other': 'العربية', 'otherFile': 'ar'},
}
ASSETS = [  # sample rows (same names as the visual-capture test data)
    ('GA-000008', 'عمود إنارة – الكورنيش', 'Street lights', 'أعمدة الإنارة', 'good', '29/12/2026'),
    ('GA-000007', 'Light Pole 12', 'Street lights', 'أعمدة الإنارة', 'out', '29/12/2026'),
    ('GA-000006', 'عمود إنارة – حي النخيل', 'Street lights', 'أعمدة الإنارة', 'maint', '28/12/2026'),
    ('GA-000005', 'شجرة نخيل – حديقة الملك عبدالله', 'Trees', 'الأشجار', 'good', '27/12/2026'),
    ('GA-000004', 'لوحة إرشادية – طريق الملك فهد', 'Signs', 'اللوحات', 'maint', '27/12/2026'),
    ('GA-000003', 'عمود إنارة – طريق الملك فهد', 'Street lights', 'أعمدة الإنارة', 'good', '26/12/2026'),
]
STATUS_CLS = {'good': 's-good', 'maint': 's-maint', 'out': 's-out'}


def load(lang):
    t = json.loads((ROOT / f'web/src/i18n/{lang}.json').read_text(encoding='utf-8'))
    t.update(EXTRA[lang])
    return {k: html.escape(v) for k, v in t.items()}


def badge(t, s):
    return f'<span class="badge {STATUS_CLS[s]}"><span class="shape" aria-hidden="true"></span><span>{t[s]}</span></span>'


def page(lang, t, name, title, body, frame=True, current=''):
    d = 'rtl' if lang == 'ar' else 'ltr'
    other = f'{name}.{t["otherFile"]}.html'
    brand = f'<span class="brand"><span class="brand-mark" aria-hidden="true">G</span><span>{t["app"]}</span></span>'
    lang_link = f'<a class="btn lang-top" href="{other}" lang="{t["otherFile"]}">{t["other"]}</a>'
    if not frame:
        return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{d}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — GeoAssets</title><link rel="stylesheet" href="css/index.css"></head>
<body><a class="skip" href="#main">{t["skip"]}</a>
<header class="topbar">{brand}</header>
{body}
<footer class="footer"><div class="footer-content"><span>{t["app"]}</span><span class="proto-note">{t["proto"]}</span></div></footer>
</body></html>
'''
    menu = [('dashboard', 'mDash'), ('assets', 'mList'), ('assets', 'mMap'), ('#', 'mAdd'), ('#', 'mCats'), ('#', 'mUsers')]
    links = ''.join(
        f'<a href="{(h + "." + lang + ".html") if h != "#" else "#"}"{" aria-current=\"page\"" if k == current else ""}>{t[k]}</a>'
        for h, k in menu)
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{d}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — GeoAssets</title><link rel="stylesheet" href="css/index.css"><script src="proto.js" defer></script></head>
<body><a class="skip" href="#main">{t["skip"]}</a>
<header class="topbar">
  <button type="button" class="btn icon menu-btn" aria-label="{t["menu"]}" title="{t["menu"]}" aria-expanded="false" aria-controls="main-menu"><span aria-hidden="true">☰</span></button>
  {brand}
  <span class="who"><bdi>سارة العتيبي</bdi><span>{t["rAdmin"]}</span></span>
  {lang_link}
  <a class="btn logout-top" href="login.{lang}.html">{t["logout"]}</a>
</header>
<div class="layout">
  <div class="backdrop" aria-hidden="true"></div>
  <nav id="main-menu" class="side" aria-label="{t["menu"]}">
    <div class="drawer-close"><button type="button" class="btn icon" aria-label="{t["closeMenu"]}" title="{t["closeMenu"]}"><span aria-hidden="true">✕</span></button></div>
    {links}
    <div class="drawer-extra"><div class="hint"><bdi>سارة العتيبي</bdi></div>
      <a class="side-action" href="{other}" lang="{t["otherFile"]}">{t["other"]}</a>
      <a class="side-action" href="login.{lang}.html">{t["logout"]}</a></div>
  </nav>
  <div class="main-col">
    <main class="content" id="main" tabindex="-1">
{body}
    </main>
    <footer class="footer"><div class="footer-content"><span>{t["app"]}</span><span class="proto-note">{t["proto"]}</span></div></footer>
  </div>
</div>
</body></html>
'''


def crumbs(t, items):
    lis = [f'<li><a href="dashboard.{t["_lang"]}.html">{t["home"]}</a></li>']
    lis += [f'<li aria-current="page">{x}</li>' for x in items]
    return f'<nav class="breadcrumbs" aria-label="{t["breadcrumb"]}"><ol>{"".join(lis)}</ol></nav>'


def login(lang, t):
    body = f'''<main class="login-wrap" id="main" tabindex="-1">
  <div class="card">
    <div class="row title-row"><h1 class="spacer">{t["loginTitle"]}</h1><a class="btn lang-top" href="login.{t["otherFile"]}.html" lang="{t["otherFile"]}">{t["other"]}</a></div>
    <div class="banner info" role="status">{t["MSG-05"]}</div>
    <form action="dashboard.{lang}.html" novalidate>
      <label for="u">{t["username"]} <span class="req" aria-hidden="true">*</span></label>
      <input type="text" id="u" dir="ltr" autocomplete="username" aria-required="true">
      <label for="p">{t["password"]} <span class="req" aria-hidden="true">*</span></label>
      <div class="pw"><input type="password" id="p" autocomplete="current-password" aria-required="true">
        <button type="button" class="pw-toggle" aria-label="{t["showPw"]}" title="{t["showPw"]}"><span aria-hidden="true">👁</span></button></div>
      <div class="actions"><button type="submit" class="btn primary full">{t["loginBtn"]}</button></div>
    </form>
  </div>
</main>'''
    return page(lang, t, 'login', t['loginTitle'], body, frame=False)


def dashboard(lang, t):
    total = 46
    by = {'good': 31, 'maint': 9, 'out': 6}
    cats = [('أعمدة الإنارة', 'Street lights', 24), ('الأشجار', 'Trees', 14), ('اللوحات', 'Signs', 8)]
    def bar(label, n):
        return f'<div class="bar-row"><span>{label}</span><b>{n}</b><div class="bar" aria-hidden="true"><i class="w{round(n * 100 / total)}"></i></div></div>'
    metrics = f'''<div class="metric"><div class="metric-head"><span class="metric-icon" aria-hidden="true">▦</span><span>{t["total"]}</span></div><div class="big">{total}</div></div>'''
    status_metrics = ''.join(
        f'<div class="metric"><div class="metric-head">{badge(t, s)}</div><div class="big">{n}</div></div>' for s, n in by.items())
    body = f'''      <div class="row title-row"><h1 class="spacer">{t["mDash"]}</h1></div>
      <div class="kpis">{metrics}{status_metrics}</div>
      <div class="grid2">
        <section class="card"><h2>{t["byStatus"]}</h2>{"".join(bar(badge(t, s), n) for s, n in by.items())}</section>
        <section class="card"><h2>{t["byCat"]}</h2>{"".join(bar(f"<bdi>{a if lang == 'ar' else e}</bdi>", n) for a, e, n in cats)}</section>
      </div>
      <p class="proto-note">{t["sample"]}</p>'''
    return page(lang, t, 'dashboard', t['mDash'], body, current='mDash')


def assets(lang, t):
    rows = ''.join(f'''<tr><td><a class="num" dir="ltr" href="#">{n}</a></td><td><bdi>{nm}</bdi></td><td><bdi>{ca if lang == "ar" else ce}</bdi></td><td>{badge(t, s)}</td><td><span class="num" dir="ltr">{dt}</span></td></tr>'''
                   for n, nm, ce, ca, s, dt in ASSETS)
    cards = ''.join(f'''<li class="item"><div class="row"><a class="num" dir="ltr" href="#">{n}</a><span class="spacer"></span>{badge(t, s)}</div><div><bdi>{nm}</bdi></div><div class="hint"><bdi>{ca if lang == "ar" else ce}</bdi> · <span class="num" dir="ltr">{dt}</span></div></li>'''
                    for n, nm, ce, ca, s, dt in ASSETS)
    sel = lambda i, k, opts: f'<div><label for="{i}">{t[k]}</label><select id="{i}"><option>{t["all"]}</option>{"".join(f"<option>{o}</option>" for o in opts)}</select></div>'
    date = lambda i, k: f'''<div><label for="{i}">{t[k]}</label><div class="datefield" dir="ltr"><input type="text" id="{i}" dir="ltr" placeholder="{t["dateFmt"]}"><button type="button" class="date-btn" aria-label="{t["calOpen"]}" title="{t["calOpen"]}"><span aria-hidden="true">📅</span></button></div></div>'''
    body = f'''      {crumbs(t, [t["assets"]])}
      <div class="row title-row"><h1 class="spacer">{t["assets"]}</h1>
        <span class="seg"><a class="on" aria-current="page" href="#">{t["vList"]}</a><a href="#map">{t["vMap"]}</a></span>
        <a class="btn primary" href="#">{t["mAdd"]}</a></div>
      <div class="row filters-row"><button type="button" class="btn filters-toggle" aria-expanded="false" aria-controls="filters">{t["filters"]}</button></div>
      <div class="filters" id="filters">
        <div class="f-q"><label for="q">{t["searchPh"]}</label><input type="search" id="q" placeholder="{t["searchPh"]}"></div>
        {sel("c", "category", [("أعمدة الإنارة" if lang == "ar" else "Street lights"), ("الأشجار" if lang == "ar" else "Trees")])}
        {sel("s", "status", [t["good"], t["maint"], t["out"]])}
        {date("f", "from")}{date("to", "to")}
        <div class="row f-actions"><button type="button" class="btn primary">{t["apply"]}</button><button type="button" class="btn">{t["clear"]}</button></div>
      </div>
      <p class="hint">{t["count"].replace("{n}", "46")}</p>
      <table class="only-desktop"><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th><th scope="col">{t["category"]}</th><th scope="col">{t["status"]}</th><th scope="col">{t["regDate"]}</th></tr></thead><tbody>{rows}</tbody></table>
      <ul class="cards only-mobile">{cards}</ul>
      <nav class="row pager" aria-label="{t["page"].replace("{p}", "1").replace("{n}", "8")}"><button type="button" class="btn" disabled>{t["prev"]}</button><span>{t["page"].replace("{p}", "1").replace("{n}", "8")}</span><button type="button" class="btn">{t["next"]}</button></nav>
      <h2 id="map">{t["vMap"]}</h2>
      <div class="legend" aria-label="{t["legend"]}">{badge(t, "good")}{badge(t, "maint")}{badge(t, "out")}</div>
      <div class="map-ph">{t["mapBox"]}</div>
      <p class="proto-note">{t["sample"]}</p>'''
    return page(lang, t, 'assets', t['assets'], body, current='mList')


def components(lang, t):
    body = f'''      {crumbs(t, [t["sheet"]])}
      <div class="row title-row"><h1 class="spacer">{t["sheet"]}</h1></div>
      <div class="sheet">
      <section><h2>Button — dga-button.css</h2>
        <div class="demo"><button type="button" class="btn primary">{t["save"]}</button><button type="button" class="btn">{t["cancel"]}</button>
        <button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn link">{t["clear"]}</button>
        <button type="button" class="btn icon" aria-label="{t["menu"]}" title="{t["menu"]}"><span aria-hidden="true">☰</span></button>
        <button type="button" class="btn primary" disabled>{t["save"]}</button><button type="button" class="btn primary" aria-busy="true" disabled>{t["save"]}</button></div></section>
      <section><h2>Inputs — core.css .input, dga-dropdown, dga-date-field, dga-checkbox, dga-switch, dga-file-upload</h2>
        <div class="fields">
          <div><label for="c1">{t["name"]} <span class="req" aria-hidden="true">*</span></label><input type="text" id="c1" value="عمود إنارة – الكورنيش"><div class="hint counter">{t["chars"].replace("{n}", "21").replace("{max}", "100")}</div></div>
          <div><label for="c2">{t["name"]} <span class="req" aria-hidden="true">*</span></label><input type="text" id="c2" class="invalid" aria-invalid="true" aria-describedby="c2e"><div class="err" id="c2e">{t["MSG-01"]}</div></div>
          <div><label for="c3">{t["category"]}</label><select id="c3"><option>{t["choose"]}</option></select></div>
          <div><label for="c4">{t["from"]}</label><div class="datefield" dir="ltr"><input type="text" id="c4" dir="ltr" placeholder="{t["dateFmt"]}"><button type="button" class="date-btn" aria-label="{t["calOpen"]}" title="{t["calOpen"]}"><span aria-hidden="true">📅</span></button></div></div>
          <div><label for="c5">{t["password"]}</label><div class="pw"><input type="password" id="c5" value="secret-demo"><button type="button" class="pw-toggle" aria-label="{t["showPw"]}" title="{t["showPw"]}"><span aria-hidden="true">👁</span></button></div></div>
          <div><label for="c6">{t["notes"]}</label><input type="text" id="c6" disabled value="—"></div>
        </div>
        <div class="demo"><label class="checkbox"><input type="checkbox" checked><span>{t["active"]}</span></label><label class="switch"><input type="checkbox" role="switch" checked><span>{t["active"]}</span></label><label class="switch"><input type="checkbox" role="switch"><span>{t["inactive"]}</span></label></div>
        <div class="file-upload"><input type="file" id="c7" class="file-input" accept="image/jpeg,image/png" aria-describedby="c7h"><label for="c7" class="btn file-btn">{t["photo"]}</label><p class="hint" id="c7h">{t["imgHint"]}</p></div></section>
      <section><h2>Data table + pagination — core.css .azm-table, dga-pagination</h2>
        <table><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th><th scope="col">{t["status"]}</th></tr></thead><tbody>
        <tr><td><a class="num" dir="ltr" href="#">GA-000008</a></td><td><bdi>عمود إنارة – الكورنيش</bdi></td><td>{badge(t, "good")}</td></tr>
        <tr><td><a class="num" dir="ltr" href="#">GA-000007</a></td><td><bdi>Light Pole 12</bdi></td><td>{badge(t, "out")}</td></tr></tbody></table>
        <nav class="row pager" aria-label="{t["page"].replace("{p}", "2").replace("{n}", "8")}"><button type="button" class="btn">{t["prev"]}</button><span>{t["page"].replace("{p}", "2").replace("{n}", "8")}</span><button type="button" class="btn">{t["next"]}</button></nav></section>
      <section><h2>Tags — dga-tag.css</h2>
        <div class="demo">{badge(t, "good")}{badge(t, "maint")}{badge(t, "out")}<span class="ustat on">{t["active"]}</span><span class="ustat off">{t["inactive"]}</span></div></section>
      <section><h2>Metric (KPI) + card — dga-metric.css, dga-card.css</h2>
        <div class="metrics"><div class="metric"><div class="metric-head"><span class="metric-icon" aria-hidden="true">▦</span><span>{t["total"]}</span></div><div class="big">46</div></div>
        <div class="card"><h2>{t["byStatus"]}</h2><div class="bar-row"><span>{badge(t, "good")}</span><b>31</b><div class="bar" aria-hidden="true"><i class="w67"></i></div></div></div></div></section>
      <section><h2>Notification — dga-inline-alert.css, dga-notification-toast.css</h2>
        <div class="banner error" role="alert"><p>{t["MSG-28"]}</p><button type="button" class="btn">{t["tryAgain"]}</button></div>
        <div class="banner info" role="status">{t["MSG-05"]}</div>
        <div class="banner warning" role="status">{t["MSG-27"]}</div>
        <div id="toast-host"><div class="toast" role="status"><span class="toast-msg">{t["saved"]}</span><button type="button" class="toast-close" aria-label="{t["closeMsg"]}" title="{t["closeMsg"]}">✕</button></div></div></section>
      <section><h2>Breadcrumbs, tabs, loading, skeleton — dga-breadcrumbs, dga-tabs, dga-loading, dga-skeleton</h2>
        {crumbs(t, [t["assets"]])}
        <span class="seg"><a class="on" aria-current="page" href="#">{t["vList"]}</a><a href="#">{t["vMap"]}</a></span>
        <div class="loading" role="status"><span class="spinner" aria-hidden="true"></span><span>{t["loading"]}</span></div>
        <div class="skeleton" aria-hidden="true"><div class="skeleton-line"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div></section>
      <section><h2>Modal — dga-modal.css</h2>
        <div class="dim"><div class="dialog" role="dialog" aria-modal="false" aria-labelledby="dl1"><h2 id="dl1">{t["delAssetTitle"]}</h2><p>{t["MSG-11"].replace("{number}", "GA-000008").replace("{name}", "عمود إنارة – الكورنيش")}</p>
        <div class="actions"><button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn">{t["cancel"]}</button></div></div></div></section>
      </div>'''
    return page(lang, t, 'components', t['sheet'], body)


def main():
    for lang in ('ar', 'en'):
        t = load(lang)
        t['_lang'] = lang
        for name, fn in (('login', login), ('dashboard', dashboard), ('assets', assets), ('components', components)):
            (OUT / f'{name}.{lang}.html').write_text(fn(lang, t), encoding='utf-8', newline='\n')
    print('written to', OUT)


main()
