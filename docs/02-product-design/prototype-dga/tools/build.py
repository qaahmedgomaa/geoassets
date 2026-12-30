# CR-05 DGA prototype — round 2 (D-126: round 1 direction approved by the user; BO review pending).
# Writes every screen and state of design.md (sections 1.1, 1.4, 4.0 – 4.9) in the approved style, AR + EN, plus
# index.html (grouped by area, with a traceability table) and pages.json (the page list read by the check scripts).
# Texts come from the app's catalogs (web/src/i18n/ar.json, en.json); the few prototype-only texts are in EXTRA.
# Static HTML + our CSS + proto.js / drag.js: no inline script, no style attribute. Run from the repository root:
#   python docs/02-product-design/prototype-dga/tools/art.py      (artwork)
#   python docs/02-product-design/prototype-dga/tools/build.py    (pages)
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).resolve().parents[1]
EXTRA = {
    'ar': {'home': 'الرئيسية', 'breadcrumb': 'مسار التنقل', 'sheet': 'مكوّنات DGA المستخدمة',
           'collapse': 'طيّ اللوحة', 'expand': 'توسيع اللوحة', 'zoomIn': 'تكبير', 'zoomOut': 'تصغير', 'userMenu': 'قائمة المستخدم',
           'sheetToggle': 'إظهار اللوحة أو إخفاؤها', 'hidePanels': 'إخفاء البطاقات', 'showPanels': 'إظهار البطاقات',
           'resetLayout': 'استعادة الترتيب الافتراضي', 'move': 'نقل البطاقة',
           'moveHint': 'اسحب أو استخدم مفاتيح الأسهم لنقل البطاقة. زر «استعادة الترتيب الافتراضي» يعيد كل البطاقات إلى أماكنها.',
           'mainNav': 'التنقل الرئيسي', 'other': 'English', 'otherFile': 'en', 'mapAttr': 'خريطة توضيحية (عنصر نائب)',
           'popup': 'الأصل المحدد', 'closePopup': 'إغلاق', 'tDetails': 'تفاصيل الأصل', 'tImage': 'الصورة',
           'tLocImg': 'الموقع والصورة', 'tForm': 'البيانات'},
    'en': {'home': 'Home', 'breadcrumb': 'Breadcrumb', 'sheet': 'DGA components used',
           'collapse': 'Collapse panel', 'expand': 'Expand panel', 'zoomIn': 'Zoom in', 'zoomOut': 'Zoom out', 'userMenu': 'User menu',
           'sheetToggle': 'Show or hide the panel', 'hidePanels': 'Hide panels', 'showPanels': 'Show panels',
           'resetLayout': 'Reset layout', 'move': 'Move panel',
           'moveHint': 'Drag, or use the arrow keys, to move the panel. “Reset layout” puts all panels back in their places.',
           'mainNav': 'Main navigation', 'other': 'العربية', 'otherFile': 'ar', 'mapAttr': 'Illustrative map (placeholder)',
           'popup': 'Selected asset', 'closePopup': 'Close', 'tDetails': 'Asset details', 'tImage': 'Image',
           'tLocImg': 'Location and image', 'tForm': 'Details'},
}
ASSETS = [  # id, number, name, category EN, category AR, status, date, marker position class
    (8, 'GA-000008', 'عمود إنارة – الكورنيش', 'Street lights', 'أعمدة الإنارة', 'good', '29/12/2026', 'm1'),
    (7, 'GA-000007', 'Light Pole 12', 'Street lights', 'أعمدة الإنارة', 'out', '29/12/2026', 'm2'),
    (6, 'GA-000006', 'عمود إنارة – حي النخيل', 'Street lights', 'أعمدة الإنارة', 'maint', '28/12/2026', 'm3'),
    (5, 'GA-000005', 'شجرة نخيل – الحديقة العامة', 'Trees', 'الأشجار', 'good', '27/12/2026', 'm4'),
    (4, 'GA-000004', 'لوحة إرشادية – الطريق الدائري', 'Signs', 'اللوحات', 'maint', '27/12/2026', 'm5'),
    (3, 'GA-000003', 'عمود إنارة – الطريق الدائري', 'Street lights', 'أعمدة الإنارة', 'good', '26/12/2026', 'm6'),
]
CATS = [('أعمدة الإنارة', 'Street lights', 24), ('الأشجار', 'Trees', 14), ('اللوحات', 'Signs', 8)]  # sample, sums to 46
STATUS_N = [('good', 31), ('maint', 9), ('out', 6)]                                                  # sample, sums to 46
USERS = [  # full name AR, EN, username, role, active, you
    ('سارة العتيبي', 'Sara Alotaibi', 'sara.o', 'rAdmin', True, True),
    ('محمد القحطاني', 'Mohammed Alqahtani', 'm.qahtani', 'rViewer', True, False),
    ('نورة الشهري', 'Noura Alshehri', 'n.shehri', 'rViewer', False, False),
    ('خالد الدوسري', 'Khalid Aldosari', 'k.dosari', 'rAdmin', True, False),
]
ME = {'admin': (('سارة العتيبي', 'Sara Alotaibi'), 'rAdmin'), 'viewer': (('محمد القحطاني', 'Mohammed Alqahtani'), 'rViewer')}
STATUS_CLS = {'good': 's-good', 'maint': 's-maint', 'out': 's-out'}
NOTE = {'ar': 'قرب البوابة الشمالية', 'en': 'Near the north gate'}
REQ = ' <span class="req" aria-hidden="true">*</span>'
FAV = ('<link rel="icon" href="img/logo/favicon.svg" type="image/svg+xml"><link rel="icon" href="img/logo/favicon-32.png" sizes="32x32" type="image/png">'
       '<link rel="icon" href="img/logo/favicon-16.png" sizes="16x16" type="image/png">')


def _ico(inner, fill=False):  # 20 px line icons drawn here (decoration: aria-hidden)
    a = 'fill="currentColor"' if fill else 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'
    return f'<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g {a}>{inner}</g></svg>'


GLOBE = _ico('<circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.2 3.2 4.7 3.2 7.5S12.2 15.3 10 17.5M10 2.5C7.8 4.7 6.8 7.2 6.8 10s1 5.3 3.2 7.5"/>')
CHEVRON = _ico('<path d="M5.5 7.75 10 12.25l4.5-4.5"/>')
GRIP = _ico(''.join(f'<circle cx="{x}" cy="{y}" r="1.5"/>' for x in (7, 13) for y in (5, 10, 15)), fill=True)
EYE = _ico('<path d="M1.8 10s3-5.5 8.2-5.5 8.2 5.5 8.2 5.5-3 5.5-8.2 5.5S1.8 10 1.8 10z"/><circle cx="10" cy="10" r="2.5"/>')
RESET = _ico('<path d="M4 10a6 6 0 1 0 1.8-4.3"/><path d="M4 3.5v3h3"/>')
CAL = _ico('<rect x="3" y="4.5" width="14" height="12.5" rx="1.5"/><path d="M3 8.5h14M7 2.5v4M13 2.5v4"/>')
TARGET = _ico('<circle cx="10" cy="10" r="6"/><circle cx="10" cy="10" r="1.5"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"/>')
CLOSE = _ico('<path d="M5 5l10 10M15 5 5 15"/>')
MENU = _ico('<path d="M3 5.5h14M3 10h14M3 14.5h14"/>')
GRID = _ico('<rect x="3" y="3" width="14" height="14" rx="1.5"/><path d="M3 8h14M3 12.5h14M8 3v14"/>')


def esc(s):
    return html.escape(s)


def load(lang):
    t = json.loads((ROOT / f'web/src/i18n/{lang}.json').read_text(encoding='utf-8'))
    t.update(EXTRA[lang])
    t = {k: html.escape(v) for k, v in t.items()}
    t['_lang'] = lang
    return t


def fn(sid, state, lang):
    return f'{sid}-{state}.{lang}.html'


def badge(t, s):
    return f'<span class="badge {STATUS_CLS[s]}"><span class="shape" aria-hidden="true"></span><span>{t[s]}</span></span>'


def L(t, ar, en):
    return ar if t['_lang'] == 'ar' else en


def cat_name(t, a):
    return L(t, a[4], a[3])


def head(lang, title, drag=False):
    d = 'rtl' if lang == 'ar' else 'ltr'
    js = '<script src="proto.js" defer></script>' + ('<script src="drag.js" defer></script>' if drag else '')
    return (f'<!DOCTYPE html>\n<html lang="{lang}" dir="{d}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} — GeoAssets</title>'
            f'{FAV}<link rel="stylesheet" href="css/index.css">{js}</head>\n')


# ---------- shared blocks (C-21 toast, C-22 banner, C-26 loading, C-28 error, C-32 dialog, form fields) ----------
def loading(t, lines=4):
    sk = ''.join(f'<div class="skeleton-line{" short" if i == lines - 1 else ""}"></div>' for i in range(lines))
    return (f'<div class="state-loading"><p class="loading" role="status"><span class="spinner tiny" aria-hidden="true"></span>{t["loading"]}</p>'
            f'<div class="skeleton" aria-hidden="true">{sk}</div></div>')


def error_box(t, extra=''):
    return (f'<div class="banner error" role="alert"><p>{t["MSG-28"]}</p><div class="row">'
            f'<button type="button" class="btn">{t["tryAgain"]}</button>{extra}</div></div>')


def toast(t, key):
    return (f'<div id="toast-host"><div class="toast" role="status"><span class="toast-msg">{t[key]}</span>'
            f'<button type="button" class="toast-close" aria-label="{t["closeMsg"]}" title="{t["closeMsg"]}">{CLOSE}</button></div></div>\n')


def dialog(title, body, actions, did='dlg'):
    i = actions.rfind('<a ')  # the last action is always Cancel / Stay: Esc follows it (design 4.9)
    actions = actions[:i] + '<a data-cancel ' + actions[i + 3:]
    return (f'<div class="dim"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="{did}-t">'
            f'<h2 id="{did}-t">{title}</h2>{body}<div class="actions">{actions}</div></div></div>\n')


def field(fid, label, value='', req=False, err=None, hint=None, counter=None, area=False, dir_=None, ac=None, focus=False):
    desc = [i for i, on in ((f'{fid}-h', hint), (f'{fid}-c', counter), (f'{fid}-e', err)) if on]
    a = (f' id="{fid}"' + (' autofocus' if focus else '') + (' aria-required="true"' if req else '')
         + (' class="invalid" aria-invalid="true"' if err else '') + (f' aria-describedby="{" ".join(desc)}"' if desc else '')
         + (f' dir="{dir_}"' if dir_ else '') + (f' autocomplete="{ac}"' if ac else ''))
    ctl = f'<textarea{a} rows="3">{value}</textarea>' if area else f'<input type="text"{a} value="{value}">'
    out = f'<div class="fld"><label for="{fid}">{label}{REQ if req else ""}</label>{ctl}'
    if hint: out += f'<div class="hint" id="{fid}-h">{hint}</div>'
    if counter: out += f'<div class="hint counter" id="{fid}-c">{counter}</div>'
    if err: out += f'<div class="err" id="{fid}-e">{err}</div>'
    return out + '</div>'


def select(fid, label, options, chosen=None, req=False, err=None, first=None):
    a = (f' id="{fid}"' + (' aria-required="true"' if req else '')
         + (f' class="invalid" aria-invalid="true" aria-describedby="{fid}-e"' if err else ''))
    opts = (f'<option>{first}</option>' if first else '') + ''.join(f'<option{" selected" if o == chosen else ""}>{o}</option>' for o in options)
    out = f'<div class="fld"><label for="{fid}">{label}{REQ if req else ""}</label><select{a}>{opts}</select>'
    return out + (f'<div class="err" id="{fid}-e">{err}</div>' if err else '') + '</div>'


def password(t, fid, label, req=True, err=None, ac='current-password', hint=None):
    desc = [i for i, on in ((f'{fid}-h', hint), (f'{fid}-e', err)) if on]
    a = (f' id="{fid}" autocomplete="{ac}"' + (' aria-required="true"' if req else '')
         + (' class="invalid" aria-invalid="true"' if err else '') + (f' aria-describedby="{" ".join(desc)}"' if desc else ''))
    out = (f'<div class="fld"><label for="{fid}">{label}{REQ if req else ""}</label><div class="pw"><input type="password"{a}>'
           f'<button type="button" class="pw-toggle" aria-label="{t["showPw"]}" title="{t["showPw"]}">{EYE}</button></div>')
    if hint: out += f'<div class="hint" id="{fid}-h">{hint}</div>'
    return out + (f'<div class="err" id="{fid}-e">{err}</div>' if err else '') + '</div>'


def datefield(t, fid, label, value='', err=None):
    a = (f' id="{fid}" dir="ltr" placeholder="{t["dateFmt"]}" value="{value}"'
         + (f' class="invalid" aria-invalid="true" aria-describedby="{fid}-e"' if err else ''))
    out = (f'<div class="fld"><label for="{fid}">{label}</label><div class="datefield" dir="ltr"><input type="text"{a}>'
           f'<button type="button" class="date-btn" aria-label="{t["calOpen"]}" title="{t["calOpen"]}">{CAL}</button></div>')
    return out + (f'<div class="err" id="{fid}-e">{err}</div>' if err else '') + '</div>'


def busy_btn(label):
    return f'<button type="button" class="btn primary" aria-disabled="true" aria-busy="true">{label}</button>'


# ---------- top bar (C-30, approved DC-10 … DC-13): 6 links for Admin, 4 for Viewer (design 1.4) ----------
def nav(t, page_sid, page_state, current, role):
    lang, other = t['_lang'], t['otherFile']
    v = role == 'viewer'
    links = [('scr02', 'viewer' if v else 'default', 'mDash'), ('scr03', 'viewer' if v else 'admin', 'mList'),
             ('scr04', 'viewer' if v else 'admin', 'mMap')]
    if not v: links.append(('scr06', 'add', 'mAdd'))
    links.append(('scr07', 'viewer' if v else 'admin', 'mCats'))
    if not v: links.append(('scr08', 'default', 'mUsers'))

    def a(s, st, k):
        return f'<a href="{fn(s, st, lang)}"{" aria-current=\"page\"" if k == current else ""}>{t[k]}</a>'
    names, rk = ME[role]
    name = L(t, *names)
    home = fn('scr02', 'viewer' if v else 'default', lang)
    return f'''<header class="nav">
  <a class="brand" href="{home}"><img src="img/logo/geoassets-icon.svg" alt=""><span class="brand-text"><span class="brand-name">GeoAssets</span><span class="brand-sub">{t["app"].split(" — ", 1)[1]}</span></span></a>
  <nav aria-label="{t["mainNav"]}" class="nav-links-wrap"><ul class="nav-links">{"".join(f"<li>{a(*x)}</li>" for x in links)}</ul></nav>
  <div class="nav-actions">
    <a class="nav-btn lang" href="{fn(page_sid, page_state, other)}" lang="{other}"><span class="face">{GLOBE}<span>{t["other"]}</span></span></a>
    <div class="user-menu">
      <button type="button" class="nav-btn user-btn" data-menu aria-expanded="false" aria-controls="user-pop"><span class="face"><span class="avatar" aria-hidden="true">{name[0]}</span><span class="visually-hidden">{t["userMenu"]}: </span><bdi class="user-name">{name}</bdi>{CHEVRON}</span></button>
      <div class="menu-pop" id="user-pop" hidden><div class="who-line"><bdi>{name}</bdi>{t[rk]}</div><a href="{fn("scr01", "default", lang)}">{t["logout"]}</a></div>
    </div>
    <button type="button" class="btn icon menu-btn" data-menu aria-expanded="false" aria-controls="mobile-menu" aria-label="{t["menu"]}" title="{t["menu"]}">{MENU}</button>
  </div>
</header>
<nav class="nav-mobile-links" id="mobile-menu" aria-label="{t["menu"]}" hidden>{"".join(a(*x) for x in links)}</nav>
'''


# ---------- map shell: floating glass panels over the map (DC-10, DC-13, DC-14) ----------
def handle(t, pid, name):
    return (f'<button type="button" class="drag-handle" data-drag="{pid}" aria-label="{t["move"]}: {name}" title="{t["move"]}" '
            f'aria-describedby="drag-hint">{GRIP}</button>')


def collapse(t, bid):
    return (f'<button type="button" class="btn icon" data-collapse aria-expanded="true" aria-controls="{bid}" '
            f'data-hide="{t["collapse"]}" data-show="{t["expand"]}" aria-label="{t["collapse"]}" title="{t["collapse"]}"><span aria-hidden="true">−</span></button>')


def panel(t, pid, title, body, head_extra='', cls='', title_html=None, busy=False):
    b = ' aria-busy="true"' if busy else ''
    return (f'<section class="panel float {cls}" id="{pid}" role="tabpanel" aria-labelledby="h-{pid}"{b}>'
            f'<div class="panel-head">{handle(t, pid, title)}<h2 id="h-{pid}">{title_html or title}</h2>{head_extra}{collapse(t, f"b-{pid}")}</div>'
            f'<div class="panel-body" id="b-{pid}">{body}</div></section>')


def markers(t, mode, role='admin'):
    if mode == 'all':
        m = ''.join(f'<button type="button" class="mk {a[5] if a[5] != "good" else ""} {a[7]}{" sel" if i == 0 else ""}" aria-label="{esc(a[2])} — {t[a[5]]}"></button>'
                    for i, a in enumerate(ASSETS))
        return m + f'<button type="button" class="mk cluster m8" aria-label="{t["count"].replace("{n}", "12")}">12</button>'
    if mode == 'one':
        a = ASSETS[0]
        return f'<span class="mk sel m1" role="img" aria-label="{esc(a[2])} — {t[a[5]]}"></span>'
    if mode == 'pin':
        return f'<span class="mk pin m1" role="img" aria-label="{t["location"]}: 24.713600, 46.675300"></span>'
    if mode == 'outside':
        return f'<span class="mk pin bad m9" role="img" aria-label="{t["location"]}: 26.100000, 34.200000 — {t["MSG-06"]}"></span>'
    return ''


def map_controls(t):
    return (f'<div class="map-controls"><button type="button" class="btn" aria-label="{t["zoomIn"]}" title="{t["zoomIn"]}">+</button>'
            f'<button type="button" class="btn" aria-label="{t["zoomOut"]}" title="{t["zoomOut"]}">−</button>'
            f'<button type="button" class="btn" aria-label="{t["myLoc"]}" title="{t["myLoc"]}">{TARGET}</button></div>')


def float_page(t, sid, state, role, title, current, regions, tabs, mode='none', controls=True, map_msg='',
               toast_key=None, dlg='', map_failed=False):
    """regions: the panels (inside .sheet, placed in the grid regions); tabs: [(panel id, label)] for the phone sheet.
    The first tab's panel is the active one on phones."""
    lang = t['_lang']
    inert = ' inert' if dlg else ''
    first = tabs[0][0]
    regions = re.sub(rf'class="([^"]*)" id="{first}"', rf'class="\1 is-active" id="{first}"', regions, count=1)
    tab_html = ''
    if len(tabs) > 1:
        tab_html = (f'<div class="sheet-tabs seg" role="tablist" aria-label="{title}">' + ''.join(
            f'<button type="button" role="tab" id="tab-{p}" aria-controls="{p}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{lab}</button>'
            for i, (p, lab) in enumerate(tabs)) + '</div>')
    body_cls = 'app has-toast' if toast_key else 'app'
    stage_cls = 'stage map-failed' if map_failed else 'stage'
    stage = (f'<div class="{stage_cls}" role="region" aria-label="{t["mapAttr"]}"{inert}>{markers(t, mode, role)}'
             + (map_controls(t) if controls and not map_failed else '') + f'<span class="attribution">{t["mapAttr"]}</span></div>')
    return head(lang, title, drag=True) + f'''<body class="{body_cls}"><a class="skip" href="#main"{inert}>{t["skip"]}</a>
<div class="chrome"{inert}>{nav(t, sid, state, current, role)}</div>
<main class="overlay" id="main" tabindex="-1"{inert}>
  <h1 class="visually-hidden">{title}</h1>
  <p class="visually-hidden" id="drag-hint">{t["moveHint"]}</p>
  <div class="map-tools"><button type="button" class="btn tool" id="toggle-panels" aria-pressed="false" data-hide="{t["hidePanels"]}" data-show="{t["showPanels"]}">{EYE}<span>{t["hidePanels"]}</span></button><button type="button" class="btn tool" id="reset-layout">{RESET}<span>{t["resetLayout"]}</span></button></div>
  <div class="sheet">
    <div class="sheet-handle"><button type="button" aria-expanded="true" aria-label="{t["sheetToggle"]}" title="{t["sheetToggle"]}"></button></div>
    {tab_html}
    {regions}
  </div>
  {map_msg}
</main>
{stage}
{toast(t, toast_key) if toast_key else ""}{dlg}</body></html>
'''


def map_msg_box(inner, busy=False):
    return f'<div class="map-msg panel"{" aria-busy=\"true\"" if busy else ""}>{inner}</div>'


# ---------- page shell: one large panel over the faded map (DC-10: admin pages) ----------
def page(t, sid, state, role, title, current, body, toast_key=None, dlg='', crumbs=True):
    lang = t['_lang']
    inert = ' inert' if dlg else ''
    home = fn('scr02', 'viewer' if role == 'viewer' else 'default', lang)
    bc = (f'<nav class="breadcrumbs" aria-label="{t["breadcrumb"]}"><ol><li><a href="{home}">{t["home"]}</a></li>'
          f'<li aria-current="page">{title}</li></ol></nav>') if crumbs else ''
    return head(lang, title) + f'''<body class="{"app has-toast" if toast_key else "app"}"><a class="skip" href="#main"{inert}>{t["skip"]}</a>
<div class="chrome"{inert}>{nav(t, sid, state, current, role)}</div>
<div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap"{inert}><main class="panel page-panel" id="main" tabindex="-1">{bc}{body}</main></div>
{toast(t, toast_key) if toast_key else ""}{dlg}</body></html>
'''


# ---------- SCR-01 Login ----------
def scr01(t, state, role):
    lang, other = t['_lang'], t['otherFile']
    banner = {'wrong': f'<div class="banner error" role="alert">{t["MSG-03"]}</div>',
              'inactive': f'<div class="banner error" role="alert">{t["MSG-04"]}</div>',
              'ended': f'<div class="banner info" role="status">{t["MSG-05"]}</div>'}.get(state, '')
    E = state == 'errors'
    uval = {'errors': '', 'inactive': 'n.shehri', 'ended': ''}.get(state, 'sara.o')
    btn = (busy_btn(t['loginBtn']).replace('class="btn primary"', 'class="btn primary full"') if state == 'busy'
           else f'<button type="submit" class="btn primary full">{t["loginBtn"]}</button>')
    return head(lang, t['loginTitle']) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
<div class="split">
  <main class="split-form" id="main" tabindex="-1">
    <div class="login-card">
      <img class="login-logo" src="img/logo/geoassets-{lang}.svg" alt="{t["app"]}">
      <div class="row"><h1 class="spacer">{t["loginTitle"]}</h1><a class="btn lang-top" href="{fn("scr01", state, other)}" lang="{other}">{t["other"]}</a></div>
      {banner}
      <form action="{fn("scr02", "default", lang)}" novalidate>
        {field("u", t["username"], uval, req=True, err=t["MSG-01"] if E else None, dir_="ltr", ac="username")}
        {password(t, "p", t["password"], err=t["MSG-01"] if E else None)}
        <div class="actions">{btn}</div>
      </form>
    </div>
  </main>
  <div class="split-visual" aria-hidden="true"></div>
</div>
</body></html>
'''


# ---------- SCR-02 Dashboard ----------
def bars(rows, total):
    out = ''
    for label, n in rows:
        w = round(n * 100 / total) if total else 0
        out += f'<div class="bar-row"><span>{label}</span><b>{n}</b><div class="bar" aria-hidden="true"><i class="w{w}"></i></div></div>'
    return out


def scr02(t, state, role):
    zero = state == 'noassets'
    total = 0 if zero else 46
    if state == 'loading':
        kpi_body, sbody, cbody = loading(t, 1), loading(t), loading(t)
    elif state == 'error':
        kpi_body, sbody, cbody = None, error_box(t), error_box(t)
    else:
        kpi_body = None
        sbody = bars([(badge(t, s), 0 if zero else n) for s, n in STATUS_N], total)
        cbody = (f'<p class="dash-none">{t["none"]}</p>' if state == 'nocats' else
                 bars([(f'<bdi>{L(t, c[0], c[1])}</bdi>', 0 if zero else c[2]) for c in CATS], total))
    if state == 'error':
        value = t['none']
    else:
        value = total
    kpi = (f'<div class="kpi panel"><span class="metric-icon" aria-hidden="true">{GRID}</span><div><div class="kpi-label">{t["total"]}</div>'
           + (kpi_body if kpi_body else f'<div class="big">{value}</div>') + '</div></div>')
    regions = (f'<section class="kpi-strip float one" id="p-kpi" role="tabpanel" aria-label="{t["total"]}">{handle(t, "p-kpi", t["total"])}{kpi}</section>'
               f'<div class="col col-start">{panel(t, "p-status", t["byStatus"], sbody, busy=state == "loading")}</div>'
               f'<div class="col col-end">{panel(t, "p-cats", t["byCat"], cbody, busy=state == "loading")}</div>')
    tabs = [('p-kpi', t['total']), ('p-status', t['byStatus']), ('p-cats', t['byCat'])]
    return float_page(t, 'scr02', state, role, t['mDash'], 'mDash', regions, tabs, mode='all' if total else 'none', controls=True)


# ---------- SCR-03 / SCR-04: shared search + filter panel with the List | Map switch (C-04, C-20) ----------
def filters_panel(t, role, view, state, extra_head='', info=''):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    nores, ferr = state == 'noresults', state == 'filtererr'

    def seg(v, s, k):
        on = view == v
        return f'<a href="{fn(s, st, lang)}"{" class=\"on\" aria-current=\"page\"" if on else ""}>{t[k]}</a>'
    switch = f'<nav class="seg view-switch" aria-label="{t["assets"]}">{seg("list", "scr03", "vList")}{seg("map", "scr04", "vMap")}</nav>'
    cats = [L(t, c[0], c[1]) for c in CATS]
    stats = [t['good'], t['maint'], t['out']]
    body = (f'{switch}{info}<div class="filters-grid">'
            f'<div class="span2">{field("q", t["searchPh"], "Pole 99" if nores else "")}</div>'
            f'{select("c", t["category"], cats, first=t["all"])}'
            f'{select("s", t["status"], stats, first=t["all"], chosen=t["out"] if nores else None)}'
            f'{datefield(t, "f", t["from"], "31/12/2026" if ferr else "", err=t["MSG-15"] if ferr else None)}'
            f'{datefield(t, "to", t["to"], "32/01/2026" if ferr else "", err=t["MSG-39"] if ferr else None)}'
            f'<div class="row span2"><button type="button" class="btn primary">{t["apply"]}</button><button type="button" class="btn">{t["clear"]}</button></div>'
            f'</div>')
    n = 2 if (nores or ferr) else 0
    title = t['filtersN'].replace('{n}', str(n)) if n else t['filters']
    return panel(t, 'p-filters', title, body, head_extra=extra_head), title


def add_btn(t, role):
    return '' if role == 'viewer' else f'<a class="btn primary" href="{fn("scr06", "add", t["_lang"])}">{t["mAdd"]}</a>'


def pager(t):
    lab = t['page'].replace('{p}', '1').replace('{n}', '3')
    return (f'<div class="list-foot"><nav class="row pager" aria-label="{lab}"><button type="button" class="btn" disabled>{t["prev"]}</button>'
            f'<span>{lab}</span><button type="button" class="btn">{t["next"]}</button></nav></div>')


def asset_table(t, role):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    rows = ''.join(f'<tr><td><a href="{fn("scr05", st, lang)}"><span class="num" dir="ltr">{a[1]}</span></a></td><td><bdi>{esc(a[2])}</bdi></td>'
                   f'<td><bdi>{cat_name(t, a)}</bdi></td><td>{badge(t, a[5])}</td><td><span class="num" dir="ltr">{a[6]}</span></td></tr>' for a in ASSETS)
    table = (f'<div class="table-scroll only-desktop"><table><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th>'
             f'<th scope="col">{t["category"]}</th><th scope="col">{t["status"]}</th><th scope="col">{t["regDate"]}</th></tr></thead><tbody>{rows}</tbody></table></div>')
    cards = ''.join(f'<li class="item"><div class="row"><a class="spacer nm" href="{fn("scr05", st, lang)}"><bdi>{esc(a[2])}</bdi></a>{badge(t, a[5])}</div>'
                    f'<div class="meta"><span class="num" dir="ltr">{a[1]}</span> · <bdi>{cat_name(t, a)}</bdi> · <span class="num" dir="ltr">{a[6]}</span></div></li>'
                    for a in ASSETS)
    return table + f'<ul class="cards only-mobile">{cards}</ul>' + pager(t)


# ---------- SCR-03 Asset list ----------
def scr03(t, state, role):
    fp, ftitle = filters_panel(t, role, 'list', state)
    n = 0 if state in ('empty', 'noresults') else 46
    body = {'loading': lambda: loading(t, 6), 'error': lambda: error_box(t),
            'empty': lambda: f'<div class="empty"><p>{t["MSG-13"]}</p>{add_btn(t, role)}</div>',
            'noresults': lambda: f'<div class="empty"><p>{t["MSG-14"]}</p><button type="button" class="btn">{t["clear"]}</button></div>'
            }.get(state, lambda: asset_table(t, role))()
    count = '' if state in ('loading', 'error') else f' <span class="hint">{t["count"].replace("{n}", str(n))}</span>'
    lp = panel(t, 'p-list', t['mList'], body, head_extra='' if state == 'empty' else add_btn(t, role),
               cls='list', title_html=t['mList'] + count, busy=state == 'loading')
    regions = f'<div class="col col-start full">{fp}</div><div class="col col-wide">{lp}</div>'
    tabs = [('p-list', t['mList']), ('p-filters', ftitle)]
    if state == 'filtererr': tabs.reverse()  # phones: open the tab that shows the state
    return float_page(t, 'scr03', state, role, t['mList'], 'mList', regions, tabs, mode='none', controls=False,
                      toast_key='MSG-12' if state == 'deleted' else None)


# ---------- SCR-04 Map ----------
def scr04(t, state, role):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    count = 0 if state in ('empty', 'noresults') else 46
    info = '' if state in ('loading', 'maperror') else f'<p class="hint result-count">{t["count"].replace("{n}", str(count))}</p>'
    fp, ftitle = filters_panel(t, role, 'map', state, extra_head=add_btn(t, role), info=info)
    legend = panel(t, 'p-legend', t['legend'], '<ul class="legend legend-list">' + ''.join(f'<li>{badge(t, s)}</li>' for s in ('good', 'maint', 'out'))
                   + '</ul>')
    regions = f'<div class="col col-start">{fp}</div><div class="col col-end">{legend}</div>'
    tabs = [('p-filters', ftitle), ('p-legend', t['legend'])]
    mode, msg = 'all', ''
    if state in ('admin', 'viewer'):
        a = ASSETS[0]  # C-36 popup: number, name, category, status, thumbnail, "View details"; no Edit / Delete (REQ-MAP-04)
        regions += (f'<section class="panel float map-popup" id="p-popup" role="tabpanel" aria-labelledby="h-p-popup">'
                    f'<div class="panel-head"><h2 id="h-p-popup"><bdi>{esc(a[2])}</bdi></h2>'
                    f'<button type="button" class="btn icon" aria-label="{t["closePopup"]}" title="{t["closePopup"]}">{CLOSE}</button></div>'
                    f'<div class="panel-body"><div class="popup-grid"><div class="photo thumb"><img src="img/sample-photo.svg" alt="{t["photoOf"].replace("{name}", esc(a[2]))}"></div>'
                    f'<div><div class="meta"><span class="num" dir="ltr">{a[1]}</span> · <bdi>{cat_name(t, a)}</bdi></div>{badge(t, a[5])}</div></div>'
                    f'<div class="actions"><a class="btn primary" href="{fn("scr05", st, lang)}">{t["details"]}</a></div></div></section>')
        tabs = [('p-popup', t['popup'])] + tabs
    elif state == 'loading':
        mode, msg = 'none', map_msg_box(loading(t, 2), busy=True)
    elif state == 'maperror':
        mode, msg = 'none', map_msg_box(f'<div class="banner error" role="alert"><p>{t["MSG-29"]}</p><div class="row">'
                                        f'<button type="button" class="btn">{t["tryAgain"]}</button><a class="btn" href="{fn("scr03", st, lang)}">{t["useList"]}</a></div></div>')
    elif state == 'empty':
        mode, msg = 'none', map_msg_box(f'<div class="empty"><p>{t["MSG-13"]}</p>{add_btn(t, role)}</div>')
    elif state == 'noresults':
        mode, msg = 'none', map_msg_box(f'<div class="empty"><p>{t["MSG-14"]}</p><button type="button" class="btn">{t["clear"]}</button></div>')
    return float_page(t, 'scr04', state, role, t['mMap'], 'mMap', regions, tabs, mode=mode, map_msg=msg,
                      map_failed=state == 'maperror')


# ---------- SCR-05 Asset details (+ DLG-02) ----------
def scr05(t, state, role):
    lang = t['_lang']
    a = ASSETS[0]
    st = 'viewer' if role == 'viewer' else 'admin'
    back = f'<a class="back-link" href="{fn("scr03", st, lang)}">{t["back"]}</a>'
    actions = '' if role == 'viewer' else (f'<div class="row detail-actions"><a class="btn" href="{fn("scr06", "edit", lang)}">{t["edit"]}</a>'
                                           f'<a class="btn danger" href="{fn("scr05", "delete", lang)}">{t["del"]}</a></div>')
    name = esc(a[2])
    if state == 'loading':
        dbody, ibody = loading(t, 6), loading(t, 2)
    elif state == 'error':
        dbody, ibody = back + error_box(t), error_box(t)
    else:
        dbody = (f'{back}<div class="title-line">{badge(t, a[5])}</div>{actions}'
                 f'<dl class="dl"><dt>{t["number"]}</dt><dd><span class="num" dir="ltr">{a[1]}</span></dd><dt>{t["category"]}</dt><dd><bdi>{cat_name(t, a)}</bdi></dd>'
                 f'<dt>{t["status"]}</dt><dd>{t[a[5]]}</dd><dt>{t["coords"]}</dt><dd><span class="num" dir="ltr">24.713600, 46.675300</span></dd>'
                 f'<dt>{t["regDate"]}</dt><dd><span class="num" dir="ltr">{a[6]}</span></dd><dt>{t["notes"]}</dt><dd>{NOTE[lang]}</dd></dl>')
        ibody = (f'<div class="photo detail-photo">{t["MSG-31"]}</div>' if state == 'noimage' else
                 f'<div class="photo detail-photo"><img src="img/sample-photo.svg" alt="{t["photoOf"].replace("{name}", name)}"></div>')
    title_html = t['tDetails'] if state in ('loading', 'error') else f'<bdi>{name}</bdi>'
    regions = (f'<div class="col col-start full">{panel(t, "p-details", t["tDetails"], dbody, title_html=title_html, busy=state == "loading")}</div>'
               f'<div class="col col-end">{panel(t, "p-image", t["tImage"], ibody)}</div>')
    tabs = [('p-details', t['tDetails']), ('p-image', t['tImage'])]
    if state == 'noimage': tabs.reverse()  # phones: open the tab that shows the state
    msg = ''
    if state == 'maperror':  # DR-07: the map fails, all other data stays
        msg = map_msg_box(f'<div class="banner error" role="alert"><p>{t["MSG-29"]}</p><div class="row"><button type="button" class="btn">{t["tryAgain"]}</button></div></div>')
    dlg = ''
    if state == 'delete':
        dlg = dialog(t['delAssetTitle'], f'<p>{t["MSG-11"].replace("{number}", a[1]).replace("{name}", name)}</p>',
                     f'<a class="btn danger" href="{fn("scr03", "deleted", lang)}">{t["del"]}</a><a class="btn" href="{fn("scr05", "admin", lang)}" autofocus>{t["cancel"]}</a>')
    return float_page(t, 'scr05', state, role, f'{t["tDetails"]}', '', regions, tabs,
                      mode='none' if state in ('loading', 'error', 'maperror') else 'one', map_msg=msg,
                      toast_key={'added': 'MSG-10', 'saved': 'MSG-30'}.get(state), dlg=dlg, map_failed=state == 'maperror')


# ---------- SCR-06 Asset form (+ DLG-01, DLG-07) ----------
def scr06(t, state, role):
    lang = t['_lang']
    a = ASSETS[0]
    edit = state in ('edit', 'discard')
    title = t['editTitle'] if edit else t['addTitle']
    cur = '' if edit else 'mAdd'
    if state == 'nocats':  # DQ-09: instead of the form
        body = f'<div class="empty"><p>{t["MSG-27"]}</p><a class="btn primary" href="{fn("scr07", "admin", lang)}">{t["goCats"]}</a></div>'
        regions = f'<div class="col col-start full">{panel(t, "p-form", title, body)}</div>'
        return float_page(t, 'scr06', state, role, title, cur, regions, [('p-form', title)])
    cats = [L(t, c[0], c[1]) for c in CATS]
    E = state == 'errors'
    blank = state in ('add', 'errors')
    name = '' if blank else esc(a[2])
    ro = (f'<dl class="dl ro"><dt>{t["number"]}</dt><dd><span class="num" dir="ltr">{a[1]}</span></dd>'
          f'<dt>{t["regDate"]}</dt><dd><span class="num" dir="ltr">{a[6]}</span></dd></dl>') if edit else ''
    if state == 'busy':
        save = busy_btn(t['save'])
    else:
        nxt = {'add': fn('scr06', 'errors', lang), 'errors': fn('scr06', 'errors', lang), 'filled': fn('scr06', 'nearby', lang),
               'edit': fn('scr05', 'saved', lang)}.get(state, fn('scr06', 'busy', lang))
        save = f'<a class="btn primary" href="{nxt}">{t["save"]}</a>'
    cancel = f'<a class="btn" href="{fn("scr06", "discard", lang) if edit else fn("scr03", "admin", lang)}">{t["cancel"]}</a>'
    fbody = ((error_box(t) if state == 'servererr' else '') + ro
             + field('n', t['name'], name, req=True, err=t['MSG-01'] if E else None,
                     counter=t['chars'].replace('{n}', str(len(a[2]) if name else 0)).replace('{max}', '100'))
             + select('c', t['category'], cats, chosen=None if blank else cats[0], first=t['choose'], req=True, err=t['MSG-01'] if E else None)
             + select('s', t['status'], [t['good'], t['maint'], t['out']], chosen=None if blank else t['good'], first=t['choose'], req=True,
                      err=t['MSG-01'] if E else None)
             + field('o', t['notes'], '' if blank else NOTE[lang], area=True,
                     counter=t['chars'].replace('{n}', '0' if blank else str(len(NOTE[lang]))).replace('{max}', '1000'))
             + f'<div class="row form-actions">{save}{cancel}</div>')
    # location (C-37) + image (C-11)
    coords = {'errors': t['none'], 'add': t['none'], 'outside': '<span class="num" dir="ltr">26.100000, 34.200000</span>'}.get(
        state, '<span class="num" dir="ltr">24.713600, 46.675300</span>')
    loc_err = {'errors': t['MSG-07'], 'outside': t['MSG-06']}.get(state)
    if state == 'maperror':
        loc_top = (f'<div class="banner error" role="alert"><p>{t["MSG-29"]}</p><div class="row">'
                   f'<button type="button" class="btn">{t["tryAgain"]}</button></div></div>')
    else:
        loc_top = f'<p class="hint">{t["mapHint"]}</p>'
    loc = (f'<h3 class="sub">{t["location"]}{REQ}</h3>{loc_top}'
           f'<dl class="dl"><dt>{t["coords"]}</dt><dd>{coords}</dd></dl>'
           + (f'<div class="err" id="loc-e">{loc_err}</div>' if loc_err else '')
           + (f'<div class="banner warning" role="status">{t["MSG-32"]}</div>' if state == 'nolocation' else '')
           + f'<div class="row"><button type="button" class="btn">{TARGET}<span>{t["myLoc"]}</span></button></div>')
    img_desc = 'img-h img-e' if state == 'imgerr' else 'img-h'
    preview = (f'<div class="photo form-photo"><img src="img/sample-photo.svg" alt="{t["photoOf"].replace("{name}", name)}"></div>'
               f'<button type="button" class="btn link">{t["removeImg"]}</button>') if not blank else ''
    img = (f'<h3 class="sub">{t["image"]}</h3>{preview}<div class="row"><button type="button" class="btn" aria-describedby="{img_desc}">{t["photo"]}</button>'
           f'<button type="button" class="btn">{t["takePhoto"]}</button></div><div class="hint" id="img-h">{t["imgHint"]}</div>'
           + (f'<div class="err" id="img-e">{t["MSG-08"]}</div>' if state == 'imgerr' else ''))
    regions = (f'<div class="col col-start full">{panel(t, "p-form", title, fbody, busy=state == "busy")}</div>'
               f'<div class="col col-end">{panel(t, "p-loc", t["tLocImg"], loc + img)}</div>')
    tabs = [('p-form', t['tForm']), ('p-loc', t['tLocImg'])]
    if state in ('outside', 'imgerr', 'nolocation', 'maperror'): tabs.reverse()  # phones: open the tab that shows the state
    dlg = ''
    if state == 'nearby':
        rows = ''.join(f'<tr><td><span class="num" dir="ltr">{x[1]}</span></td><td><bdi>{esc(x[2])}</bdi></td><td>{t["meters"].replace("{n}", d)}</td></tr>'
                       for x, d in ((ASSETS[0], '4'), (ASSETS[5], '9')))
        dlg = dialog(t['MSG-09-title'], f'<p>{t["MSG-09"]}</p><table class="nearby"><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th>'
                     f'<th scope="col">{t["distance"]}</th></tr></thead><tbody>{rows}</tbody></table>',
                     f'<a class="btn" href="{fn("scr05", "added", lang)}">{t["saveAnyway"]}</a><a class="btn primary" href="{fn("scr06", "filled", lang)}" autofocus>{t["cancel"]}</a>')
    if state == 'discard':
        dlg = dialog(t['unsavedTitle'], f'<p>{t["MSG-26"]}</p>',
                     f'<a class="btn danger" href="{fn("scr05", "admin", lang)}">{t["discard"]}</a><a class="btn primary" href="{fn("scr06", "edit", lang)}" autofocus>{t["stay"]}</a>')
    mode = {'add': 'none', 'errors': 'none', 'maperror': 'none', 'outside': 'outside'}.get(state, 'pin')
    return float_page(t, 'scr06', state, role, title, cur, regions, tabs, mode=mode, dlg=dlg, map_failed=state == 'maperror')


# ---------- SCR-07 Categories (+ DLG-03, DLG-04) ----------
def scr07(t, state, role):
    lang = t['_lang']
    v = role == 'viewer'
    add = '' if v else f'<a class="btn primary" href="{fn("scr07", "add", lang)}">{t["addCat"]}</a>'
    top = f'<div class="row title-row"><h1 class="spacer">{t["catsTitle"]}</h1>{"" if state == "empty" else add}</div>'
    if state == 'loading':
        body = loading(t, 4)
    elif state == 'error':
        body = error_box(t)
    elif state == 'empty':
        body = f'<div class="empty"><p>{t["noCatsYet"]}</p>{add}</div>'
    else:
        def acts(c, cls):
            if v: return ''
            nm = L(t, c[0], c[1])
            return (f'<div class="row"><a class="btn {cls}" href="{fn("scr07", "rename", lang)}" aria-label="{t["rename"]}: {nm}">{t["rename"]}</a>'
                    f'<a class="btn {cls} danger" href="{fn("scr07", "delete", lang)}" aria-label="{t["del"]}: {nm}">{t["del"]}</a></div>')
        rows = ''.join(f'<tr><td lang="ar" dir="rtl">{c[0]}</td><td lang="en" dir="ltr">{c[1]}</td>{"" if v else f"<td>{acts(c, chr(32))}</td>"}</tr>' for c in CATS)
        th = '' if v else f'<th scope="col">{t["actions"]}</th>'
        table = f'<div class="table-scroll only-desktop"><table><thead><tr><th scope="col">{t["nameAr"]}</th><th scope="col">{t["nameEn"]}</th>{th}</tr></thead><tbody>{rows}</tbody></table></div>'
        cards = ''.join(f'<li class="item"><b><bdi>{L(t, c[0], c[1])}</bdi></b><div class="meta"><bdi>{L(t, c[1], c[0])}</bdi></div>{acts(c, "")}</li>' for c in CATS)
        body = (f'<div class="banner error" role="alert">{t["MSG-19"]}</div>' if state == 'inuse' else '') + table + f'<ul class="cards only-mobile">{cards}</ul>'
    dlg = ''
    if state in ('add', 'rename'):
        E = state == 'add'
        c = CATS[0]
        f = (field('ca', t['nameAr'], '' if E else c[0], req=True, err=t['MSG-01'] if E else None, dir_='rtl', focus=True,
                   counter=t['chars'].replace('{n}', '0' if E else str(len(c[0]))).replace('{max}', '50'))
             + field('ce', t['nameEn'], 'Trees' if E else c[1], req=True, err=t['MSG-18'] if E else None, dir_='ltr',
                     counter=t['chars'].replace('{n}', '5' if E else str(len(c[1]))).replace('{max}', '50')))
        dlg = dialog(t['addCat'] if E else t['renameCat'], f,
                     f'<a class="btn primary" href="{fn("scr07", "added", lang)}">{t["save"]}</a><a class="btn" href="{fn("scr07", "admin", lang)}">{t["cancel"]}</a>')
    if state == 'delete':
        dlg = dialog(t['delCatTitle'], f'<p>{t["MSG-20"].replace("{name}", L(t, CATS[0][0], CATS[0][1]))}</p>',
                     f'<a class="btn danger" href="{fn("scr07", "inuse", lang)}">{t["del"]}</a><a class="btn" href="{fn("scr07", "admin", lang)}" autofocus>{t["cancel"]}</a>')
    return page(t, 'scr07', state, role, t['catsTitle'], 'mCats', top + body, toast_key='MSG-33' if state == 'added' else None, dlg=dlg)


# ---------- SCR-08 Users (+ DLG-05, DLG-06) ----------
def scr08(t, state, role):
    lang = t['_lang']
    nm = lambda u: L(t, u[0], u[1])
    top = f'<div class="row title-row"><h1 class="spacer">{t["usersTitle"]}</h1><a class="btn primary" href="{fn("scr08", "create", lang)}">{t["createUser"]}</a></div>'

    def acts(u, cls):
        e = f'<a class="btn {cls}" href="{fn("scr08", "editown" if u[5] else "default", lang)}" aria-label="{t["edit"]}: {nm(u)}">{t["edit"]}</a>'
        if u[5]: return e  # own row: no Deactivate (BR-17)
        if u[4]: return e + f'<a class="btn {cls} danger" href="{fn("scr08", "deactivate", lang)}" aria-label="{t["deactivate"]}: {nm(u)}">{t["deactivate"]}</a>'
        return e + f'<a class="btn {cls}" href="{fn("scr08", "reactivated", lang)}" aria-label="{t["reactivate"]}: {nm(u)}">{t["reactivate"]}</a>'
    stat = lambda u: f'<span class="ustat {"on" if u[4] else "off"}">{t["active" if u[4] else "inactive"]}</span>'
    you = lambda u: f' <span class="hint">{t["you"]}</span>' if u[5] else ''
    if state == 'loading':
        body = loading(t, 5)
    elif state == 'error':
        body = error_box(t)
    else:
        rows = ''.join(f'<tr><td><bdi>{nm(u)}</bdi>{you(u)}</td><td><span class="num" dir="ltr">{u[2]}</span></td><td>{t[u[3]]}</td><td>{stat(u)}</td>'
                       f'<td><div class="row">{acts(u, "")}</div></td></tr>' for u in USERS)
        cards = ''.join(f'<li class="item"><div class="row"><b class="spacer"><bdi>{nm(u)}</bdi>{you(u)}</b>{stat(u)}</div>'
                        f'<div class="meta"><span class="num" dir="ltr">{u[2]}</span> · {t[u[3]]}</div><div class="row">{acts(u, "")}</div></li>' for u in USERS)
        body = ((f'<div class="banner error" role="alert">{t["MSG-24"]}</div>' if state == 'refused' else '')
                + f'<div class="table-scroll only-desktop"><table><thead><tr><th scope="col">{t["fullName"]}</th><th scope="col">{t["username"]}</th><th scope="col">{t["role"]}</th>'
                f'<th scope="col">{t["status"]}</th><th scope="col">{t["actions"]}</th></tr></thead><tbody>{rows}</tbody></table></div><ul class="cards only-mobile">{cards}</ul>')
    dlg = ''
    if state == 'create':
        f = (field('fn', t['fullName'], '', req=True, err=t['MSG-01'], focus=True)
             + field('un', t['username'], 'Sara.O', req=True, err=t['MSG-21'], dir_='ltr', ac='off')
             + password(t, 'pw', t['password'], err=t['MSG-22'], ac='new-password')
             + select('ro', t['role'], [t['rAdmin'], t['rViewer']], chosen=t['rViewer'], req=True))
        dlg = dialog(t['createUser'], f, f'<a class="btn primary" href="{fn("scr08", "created", lang)}">{t["save"]}</a><a class="btn" href="{fn("scr08", "default", lang)}">{t["cancel"]}</a>')
    if state == 'editown':
        u = USERS[0]
        f = (field('fn', t['fullName'], nm(u), req=True, focus=True) + field('un', t['username'], u[2], req=True, dir_='ltr', ac='off')
             + password(t, 'pw', t['newPw'], req=False, ac='new-password')
             + f'<dl class="dl ro"><dt>{t["role"]}</dt><dd>{t[u[3]]}</dd></dl><p class="hint">{t["MSG-23"]}</p>')
        dlg = dialog(t['editUser'], f, f'<a class="btn primary" href="{fn("scr08", "saved", lang)}">{t["save"]}</a><a class="btn" href="{fn("scr08", "default", lang)}">{t["cancel"]}</a>')
    if state == 'deactivate':
        dlg = dialog(t['deactTitle'], f'<p>{t["MSG-25"].replace("{name}", nm(USERS[1]))}</p>',
                     f'<a class="btn danger" href="{fn("scr08", "deactivated", lang)}">{t["deactivate"]}</a><a class="btn" href="{fn("scr08", "default", lang)}" autofocus>{t["cancel"]}</a>')
    tk = {'created': 'MSG-36', 'saved': 'MSG-30', 'deactivated': 'MSG-37', 'reactivated': 'MSG-38'}.get(state)
    return page(t, 'scr08', state, role, t['usersTitle'], 'mUsers', top + body, toast_key=tk, dlg=dlg)


# ---------- SCR-09 Message pages (C-29) ----------
def scr09(t, state, role):
    lang = t['_lang']
    v = role == 'viewer'
    msg, btn, href = {'notfound': ('MSG-16', 'back', fn('scr03', 'viewer' if v else 'admin', lang)),
                      'denied': ('MSG-17', 'backDash', fn('scr02', 'viewer' if v else 'default', lang)),
                      'nopage': ('MSG-40', 'backDash', fn('scr02', 'viewer' if v else 'default', lang))}[state]
    body = f'<div class="empty msg-page"><h1>{t[msg]}</h1><a class="btn primary" href="{href}">{t[btn]}</a></div>'
    return page(t, 'scr09', state, role, t[msg], '', body, crumbs=False)


# ---------- component sheet, logo sheet ----------
def components(t, state, role):
    lang = t['_lang']
    body = (f'<h1>{t["sheet"]}</h1><div class="sheet-demo">'
            f'<section><h2>Button</h2><div class="demo"><button type="button" class="btn primary">{t["save"]}</button><button type="button" class="btn">{t["cancel"]}</button>'
            f'<button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn link">{t["clear"]}</button>'
            f'<button type="button" class="btn primary" disabled>{t["save"]}</button>{busy_btn(t["save"])}</div></section>'
            f'<section><h2>Text field, select, date field</h2><div class="fields">{field("c1", t["name"], esc(ASSETS[0][2]), req=True, counter=t["chars"].replace("{n}", "21").replace("{max}", "100"))}'
            f'{field("c2", t["name"], "", req=True, err=t["MSG-01"])}{select("c3", t["category"], [L(t, c[0], c[1]) for c in CATS], first=t["choose"])}{datefield(t, "c4", t["from"])}</div></section>'
            f'<section><h2>Tag</h2><div class="demo">{badge(t, "good")}{badge(t, "maint")}{badge(t, "out")}<span class="ustat on">{t["active"]}</span><span class="ustat off">{t["inactive"]}</span></div></section>'
            f'<section><h2>Inline alert</h2><div class="banner error" role="alert"><p>{t["MSG-28"]}</p></div><div class="banner info" role="status">{t["MSG-05"]}</div>'
            f'<div class="banner warning" role="status">{t["MSG-32"]}</div></section>'
            f'<section><h2>Loading + skeleton</h2>{loading(t, 3)}</section></div>')
    return page(t, 'components', state, role, t['sheet'], '', body)


def logo_sheet():
    v = [('geoassets-ar.svg', 'Full — Arabic, on light', 'light', 'h52'), ('geoassets-en.svg', 'Full — English, on light', 'light', 'h52'),
         ('geoassets-ar-white.svg', 'Full — Arabic, on dark (white)', 'dark', 'h52'), ('geoassets-en-white.svg', 'Full — English, on dark (white)', 'dark', 'h52'),
         ('geoassets-icon.svg', 'Icon only, on light', 'light', 'h64'), ('geoassets-icon-white.svg', 'Icon only, on dark (white)', 'dark', 'h64')]
    cells = ''.join(f'<figure class="logo-cell {bg}"><img class="{h}" src="img/logo/{f}" alt="{lab}"><figcaption>{lab}<br><code>img/logo/{f}</code></figcaption></figure>' for f, lab, bg, h in v)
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
<p>An original mark for GeoAssets, drawn by <code>tools/logo.py</code>: a map pin (location) holding three rising bars (asset data), on a small gold ground line. DGA primary greens, neutral text, a touch of gold (decoration only). It is not based on the DGA logo or any government emblem. The wordmark is IBM Plex Sans Arabic Bold (OFL-1.1), embedded in the full SVG files.</p>
<section><h2>Variants</h2><div class="logo-grid">{cells}</div></section>
<section><h2>Favicon</h2><div class="logo-grid">{favs}</div></section>
<section><h2>Minimum size and clear space</h2><ul>
<li>Full logo: minimum height <b>32 px</b>. Below that, use the icon only. Icon: minimum <b>20 px</b>; 16 px only as the favicon.</li>
<li>Clear space on every side: at least the width of the pin's white circle (about ⅓ of the icon height). White variants on dark backgrounds.</li></ul>
<figure class="logo-cell light"><div class="logo-min"><img class="h32" src="img/logo/geoassets-en.svg" alt="English full logo at its minimum height, 32 px"><img class="h32" src="img/logo/geoassets-ar.svg" alt="Arabic full logo at its minimum height, 32 px"><img class="h20" src="img/logo/geoassets-icon.svg" alt="Icon at its minimum height, 20 px"></div>
<figcaption>Minimum sizes at actual size</figcaption></figure></section>
<section><h2>Open point</h2><p>Arabic product name: open, the BO decides (D-125). “GeoAssets” in both languages until then.</p></section>
</main></div>
</body></html>
'''


SAMPLE_PHOTO = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><title>Sample photo (illustration)</title>
<rect width="320" height="200" fill="#DCEFE4"/><rect y="150" width="320" height="50" fill="#C9D3C2"/>
<rect x="0" y="146" width="320" height="6" fill="#A9B4A3"/><circle cx="262" cy="44" r="18" fill="#F8E7B0"/>
<rect x="148" y="40" width="8" height="112" fill="#4D5761"/><path d="M152 44 q0-12 30-12 h12 v8 h-12 q-22 0-22 8z" fill="#4D5761"/>
<rect x="186" y="38" width="22" height="8" rx="3" fill="#384250"/><path d="M188 46 h18 l-4 6 h-10z" fill="#FFF4C2"/>
<rect x="138" y="148" width="28" height="6" rx="2" fill="#384250"/>
<path d="M40 150 q14-40 28 0z" fill="#86B79B"/><path d="M60 150 q12-30 24 0z" fill="#6FA587"/></svg>
'''

# ---------- registry: every screen and state (design.md 1.1, 1.4, 4.0 – 4.9) ----------
# (screen id, state, role, builder, state label, requirement / rule IDs)
S = [
    ('scr01', 'default', 'admin', scr01, 'Default', 'REQ-USR-01, BR-10, BR-22, NFR-02'),
    ('scr01', 'errors', 'admin', scr01, 'Field errors (MSG-01)', 'REQ-USR-01'),
    ('scr01', 'wrong', 'admin', scr01, 'Wrong credentials (MSG-03)', 'REQ-USR-01, BR-22'),
    ('scr01', 'inactive', 'admin', scr01, 'Deactivated user (MSG-04)', 'REQ-USR-05, BR-19'),
    ('scr01', 'ended', 'admin', scr01, 'Session ended (MSG-05)', 'REQ-USR-02, DQ-06, DQ-07'),
    ('scr01', 'busy', 'admin', scr01, 'Busy while checking', 'REQ-USR-01'),
    ('scr02', 'default', 'admin', scr02, 'Default (Admin)', 'REQ-DSH-01, -02, -03, BR-04'),
    ('scr02', 'viewer', 'viewer', scr02, 'Viewer (menu without Add asset, Users)', 'REQ-DSH-01 … 03, design 1.4'),
    ('scr02', 'loading', 'admin', scr02, 'Loading (skeleton)', 'design 4.0'),
    ('scr02', 'error', 'admin', scr02, 'Error (MSG-28)', 'design 4.0'),
    ('scr02', 'noassets', 'admin', scr02, 'No assets (all 0)', 'REQ-DSH-01 AC2, REQ-DSH-02 AC2'),
    ('scr02', 'nocats', 'admin', scr02, 'No categories (“—”)', 'REQ-DSH-03'),
    ('scr03', 'admin', 'admin', scr03, 'Default (Admin, “Add asset”)', 'REQ-AST-03, -08, -09, REQ-AST-01 (entry), BR-04, BR-20'),
    ('scr03', 'viewer', 'viewer', scr03, 'Viewer (no “Add asset”)', 'REQ-AST-03, design 1.4'),
    ('scr03', 'loading', 'admin', scr03, 'Loading (skeleton)', 'design 4.0'),
    ('scr03', 'error', 'admin', scr03, 'Error (MSG-28)', 'design 4.0'),
    ('scr03', 'empty', 'admin', scr03, 'Empty (MSG-13 + “Add asset”)', 'REQ-AST-03'),
    ('scr03', 'noresults', 'admin', scr03, 'No results (MSG-14), “Filters (2)”', 'REQ-AST-08, -09, DR-35'),
    ('scr03', 'filtererr', 'admin', scr03, 'Filter validation errors (MSG-15, MSG-39)', 'REQ-AST-09 AC4, DR-12'),
    ('scr03', 'deleted', 'admin', scr03, 'After delete — toast MSG-12', 'REQ-AST-06'),
    ('scr04', 'admin', 'admin', scr04, 'Default + marker popup (Admin)', 'REQ-MAP-02, -03, -04, -05, NFR-04'),
    ('scr04', 'viewer', 'viewer', scr04, 'Viewer + popup (no “Add asset”)', 'REQ-MAP-04 AC2, design 1.4'),
    ('scr04', 'loading', 'admin', scr04, 'Loading', 'design 4.0'),
    ('scr04', 'maperror', 'admin', scr04, 'Map could not load (MSG-29 + “Use the list”)', 'DR-07, DR-15'),
    ('scr04', 'empty', 'admin', scr04, 'Empty (MSG-13)', 'REQ-MAP-02'),
    ('scr04', 'noresults', 'admin', scr04, 'No results (MSG-14)', 'REQ-MAP-05'),
    ('scr05', 'admin', 'admin', scr05, 'Default (Admin: Edit, Delete)', 'REQ-AST-04, -05 (entry), -06 (entry)'),
    ('scr05', 'viewer', 'viewer', scr05, 'Viewer (read-only)', 'REQ-AST-04, design 1.4'),
    ('scr05', 'loading', 'admin', scr05, 'Loading (skeleton)', 'design 4.0'),
    ('scr05', 'error', 'admin', scr05, 'Error (MSG-28)', 'design 4.0'),
    ('scr05', 'noimage', 'admin', scr05, 'No image (MSG-31)', 'REQ-AST-04 AC2'),
    ('scr05', 'maperror', 'admin', scr05, 'Map could not load (MSG-29), data still shown', 'DR-07, DR-15'),
    ('scr05', 'added', 'admin', scr05, 'After add — toast MSG-10', 'REQ-AST-01, DR-09'),
    ('scr05', 'saved', 'admin', scr05, 'After edit — toast MSG-30', 'REQ-AST-05, DR-09'),
    ('scr05', 'delete', 'admin', scr05, 'DLG-02 Delete asset (confirm)', 'REQ-AST-06'),
    ('scr06', 'add', 'admin', scr06, 'Add (empty form)', 'REQ-AST-01, -02, REQ-MAP-01, DR-10'),
    ('scr06', 'edit', 'admin', scr06, 'Edit (number + date read-only)', 'REQ-AST-05, BR-01, BR-14'),
    ('scr06', 'errors', 'admin', scr06, 'Field errors (MSG-01, MSG-07)', 'REQ-AST-01, REQ-MAP-01, BR-13'),
    ('scr06', 'outside', 'admin', scr06, 'Location outside Saudi Arabia (MSG-06)', 'BR-16'),
    ('scr06', 'imgerr', 'admin', scr06, 'Image error (MSG-08)', 'REQ-AST-07, BR-03'),
    ('scr06', 'busy', 'admin', scr06, 'Busy while saving', 'design 4.0'),
    ('scr06', 'servererr', 'admin', scr06, 'Server error (MSG-28, data kept)', 'design 4.0'),
    ('scr06', 'nocats', 'admin', scr06, 'No categories (MSG-27)', 'DQ-09'),
    ('scr06', 'maperror', 'admin', scr06, 'Map could not load (MSG-29)', 'DR-07, DR-15'),
    ('scr06', 'nolocation', 'admin', scr06, '“My location” not available (MSG-32) — Could, F-11', 'REQ-MAP-01 AC3 (Could)'),
    ('scr06', 'nearby', 'admin', scr06, 'DLG-01 Nearby assets warning', 'REQ-MAP-06, BR-07 … 09, BR-21'),
    ('scr06', 'filled', 'admin', scr06, 'After “Cancel” in DLG-01 (data kept)', 'REQ-MAP-06 AC2'),
    ('scr06', 'discard', 'admin', scr06, 'DLG-07 Unsaved changes', 'DQ-05'),
    ('scr07', 'admin', 'admin', scr07, 'Default (Admin)', 'REQ-CAT-01 … 04'),
    ('scr07', 'viewer', 'viewer', scr07, 'Viewer (read-only)', 'REQ-CAT-01 AC2'),
    ('scr07', 'loading', 'admin', scr07, 'Loading (skeleton)', 'design 4.0'),
    ('scr07', 'error', 'admin', scr07, 'Error (MSG-28)', 'design 4.0'),
    ('scr07', 'empty', 'admin', scr07, 'Empty (“No categories yet.”)', 'REQ-CAT-01'),
    ('scr07', 'add', 'admin', scr07, 'DLG-03 Add category, errors (MSG-01, MSG-18)', 'REQ-CAT-02, BR-15'),
    ('scr07', 'rename', 'admin', scr07, 'DLG-03 Rename category', 'REQ-CAT-03'),
    ('scr07', 'delete', 'admin', scr07, 'DLG-04 Delete category (confirm)', 'REQ-CAT-04'),
    ('scr07', 'inuse', 'admin', scr07, 'Category in use (MSG-19)', 'REQ-CAT-04, BR-11'),
    ('scr07', 'added', 'admin', scr07, 'After add — toast MSG-33', 'REQ-CAT-02, DR-09'),
    ('scr08', 'default', 'admin', scr08, 'Default (own row: no Deactivate)', 'REQ-USR-03, -04, -05, BR-17, BR-19, BR-22'),
    ('scr08', 'loading', 'admin', scr08, 'Loading (skeleton)', 'design 4.0'),
    ('scr08', 'error', 'admin', scr08, 'Error (MSG-28)', 'design 4.0'),
    ('scr08', 'create', 'admin', scr08, 'DLG-05 Create user, errors (MSG-01, MSG-21, MSG-22)', 'REQ-USR-03, BR-22'),
    ('scr08', 'editown', 'admin', scr08, 'DLG-05 Edit own account (role read-only, MSG-23)', 'REQ-USR-04, BR-17'),
    ('scr08', 'deactivate', 'admin', scr08, 'DLG-06 Deactivate user (confirm)', 'REQ-USR-05, DQ-08'),
    ('scr08', 'refused', 'admin', scr08, 'Change refused (MSG-24)', 'BR-18'),
    ('scr08', 'created', 'admin', scr08, 'After create — toast MSG-36', 'REQ-USR-03, DR-09'),
    ('scr08', 'saved', 'admin', scr08, 'After edit — toast MSG-30', 'REQ-USR-04, DR-09'),
    ('scr08', 'deactivated', 'admin', scr08, 'After deactivate — toast MSG-37', 'REQ-USR-05, DR-09'),
    ('scr08', 'reactivated', 'admin', scr08, 'After reactivate (no confirm) — toast MSG-38', 'REQ-USR-05, DQ-08'),
    ('scr09', 'notfound', 'admin', scr09, 'Asset not found (MSG-16)', 'REQ-AST-04 AC3'),
    ('scr09', 'denied', 'viewer', scr09, 'Access denied — Viewer opens SCR-06 / SCR-08 (MSG-17)', 'BR-12, NFR-07'),
    ('scr09', 'nopage', 'admin', scr09, 'Page not found (MSG-40)', 'P-10, D-40'),
    ('components', 'sheet', 'admin', components, 'DGA components used', 'design-system.md'),
]
SCREENS = {  # id: (area, name, Arabic name, Features / requirement IDs, kind)
    'scr01': ('Access', 'SCR-01 Login', 'تسجيل الدخول', 'F-01, F-10 · REQ-USR-01, REQ-USR-02 AC1–AC2, BR-10, BR-19, BR-22, NFR-02', 'login'),
    'scr09': ('Access', 'SCR-09 Message pages', 'صفحات الرسائل', 'F-01, F-07 · REQ-AST-04 AC3, BR-12, NFR-07, P-10', 'page'),
    'scr02': ('Assets', 'SCR-02 Dashboard', 'لوحة المؤشرات', 'F-09 · REQ-DSH-01, REQ-DSH-02, REQ-DSH-03, BR-04', 'float'),
    'scr03': ('Assets', 'SCR-03 Assets — List view', 'الأصول — قائمة', 'F-07 (F-04 entry) · REQ-AST-03, -08, -09, REQ-AST-01 (entry), REQ-MAP-05', 'float'),
    'scr04': ('Assets', 'SCR-04 Assets — Map view', 'الأصول — خريطة', 'F-08, F-05 · REQ-MAP-02, -03, -04, -05, NFR-04, NFR-06', 'float'),
    'scr05': ('Assets', 'SCR-05 Asset details + DLG-02', 'تفاصيل الأصل', 'F-07, F-05, F-04 · REQ-AST-04, REQ-AST-05 (entry), REQ-AST-06', 'float'),
    'scr06': ('Assets', 'SCR-06 Asset form + DLG-01, DLG-07', 'نموذج الأصل', 'F-04, F-05, F-06, F-11 (Could) · REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06', 'float'),
    'scr07': ('Administration', 'SCR-07 Categories + DLG-03, DLG-04', 'التصنيفات', 'F-03 · REQ-CAT-01 … 04, BR-11, BR-15', 'page'),
    'scr08': ('Administration', 'SCR-08 Users + DLG-05, DLG-06', 'المستخدمون', 'F-02 · REQ-USR-03, -04, -05, BR-17, BR-18, BR-19, BR-22', 'page'),
    'components': ('Reference', 'Component sheet', 'ورقة المكوّنات', 'design-system.md', 'page'),
}


def index():
    groups = {}
    for sid, state, role, _, label, req in S:
        groups.setdefault(SCREENS[sid][0], {}).setdefault(sid, []).append((state, role, label, req))
    toc = ''.join(f'<li><a href="#{a.lower()}">{a}</a></li>' for a in groups)
    secs = ''
    for area, screens in groups.items():
        secs += f'<section><h2 id="{area.lower()}">{area}</h2>'
        for sid, rows in screens.items():
            _, name, ar, reqs, _ = SCREENS[sid]
            trs = ''.join(f'<tr><td>{label}</td><td>{"Viewer" if role == "viewer" else "Admin"}</td><td>{req}</td>'
                          f'<td class="nowrap"><a href="{fn(sid, st, "ar")}">AR<span class="visually-hidden">: {name}, {label}, Arabic</span></a> · '
                          f'<a href="{fn(sid, st, "en")}">EN<span class="visually-hidden">: {name}, {label}, English</span></a></td></tr>'
                          for st, role, label, req in rows)
            secs += (f'<h3>{name} <span lang="ar" dir="rtl">— {ar}</span></h3><p class="hint">{reqs}</p>'
                     f'<div class="table-scroll"><table><thead><tr><th scope="col">State</th><th scope="col">Role</th><th scope="col">Requirement / rule IDs</th>'
                     f'<th scope="col">Open</th></tr></thead><tbody>{trs}</tbody></table></div>')
        secs += '</section>'
    n_states = len([x for x in S if x[0] != 'components'])
    return f'''<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CR-05 DGA prototype — round 2</title>{FAV}<link rel="stylesheet" href="css/index.css"></head>
<body class="app"><div class="stage faded" aria-hidden="true"></div>
<div class="page-wrap"><main class="panel page-panel index-page" id="main">
<h1>CR-05 DGA prototype — round 2: all screens and states</h1>
<div class="banner info" role="status"><p><strong>For the BO's approval before any implementation.</strong> Round 1 direction approved by the user on 2026-12-30 (D-126; layout DC-10 … DC-14). BO review pending. Prototype only: <code>web/src</code> and the API are untouched; implementation on <code>feature/cr05-dga-b2</code> stays paused.</p></div>
<section><h2>Scope</h2><p>Every screen, dialog and state of <code>design.md</code> 1.1, 1.4 and 4.0 – 4.9: 9 screens (SCR-01 … SCR-09), 7 dialogs (DLG-01 … DLG-07), {n_states} states, each in Arabic (RTL) and English (LTR); checked at 1440 and 375 px (map-shell screens also at 1280 and 960). Nothing outside the specs. Sample data only. Links inside the pages go to the next state (static prototype, no back end).</p>
<p>Areas: </p><ul>{toc}</ul>
<p>Other pages: <a href="logo.html">logo sheet</a>. Checks and screenshots: <code>screens/</code> — <a href="screens/capture-report.json">capture-report.json</a> (axe, overlaps, text size), <a href="screens/behaviour-report.txt">behaviour-report.txt</a>, <a href="screens/glass-check.txt">glass-check.txt</a>; screenshot names <code>&lt;page&gt;_&lt;lang&gt;_&lt;width&gt;.png</code>.</p></section>
<section><h2>How the specs map onto the approved layout (points for the BO)</h2><ul>
<li><b>Menu:</b> the side menu of design 1.2 is the approved top bar (DC-10, 6 links, D-125). The Viewer does not see “Add asset” and “Users” (1.4).</li>
<li><b>SCR-03 / SCR-04:</b> one Assets screen with two views; the List | Map switch is in the shared filter panel. The round 1 map page also held the KPIs, the list and Edit / Delete; in round 2 the KPIs are on the Dashboard, the list on SCR-03, and the map popup has <b>no Edit / Delete for any role</b> (REQ-MAP-04).</li>
<li><b>Legend (DR-06: “not drawn over the map”, a row above it):</b> in the map shell it is a floating panel, always fully visible. <b>BO to confirm</b> this deviation, or the legend moves into the filter panel.</li>
<li><b>Small map (SCR-05) and location picker (SCR-06):</b> the full-screen map behind the panels shows the asset marker / the placed pin. Coordinates stay read-only text (DQ-04).</li>
<li><b>Toast (DR-03, 5.9):</b> top centre under the top bar; while it shows, the panels start below it, so it never covers a title or main action.</li>
<li><b>Dialogs:</b> DGA modal, centred on desktop (max 480 px), a bottom sheet on phones; focus starts on the safe button or the first field; the page behind is inert.</li>
<li><b>Base map:</b> an illustrative placeholder; the real initial view covers Saudi Arabia (NFR-04). Clusters are drawn as one sample cluster (REQ-MAP-02 AC2).</li>
</ul></section>
<section><h2>Traceability: screen → state → requirement IDs → AR / EN</h2>{secs}</section>
</main></div>
</body></html>
'''


def main():
    pages = []
    (OUT / 'img/sample-photo.svg').write_text(SAMPLE_PHOTO, encoding='utf-8', newline='\n')
    for old in list(OUT.glob('*.ar.html')) + list(OUT.glob('*.en.html')):
        old.unlink()  # round 1 pages (login / map / users / components) are replaced by the per-state pages
    for lang in ('ar', 'en'):
        t = load(lang)
        for sid, state, role, builder, label, req in S:
            name = fn(sid, state, lang)
            (OUT / name).write_text(builder(t, state, role), encoding='utf-8', newline='\n')
            pages.append({'file': name, 'kind': SCREENS[sid][4], 'sid': sid, 'state': state, 'lang': lang})
    (OUT / 'logo.html').write_text(logo_sheet(), encoding='utf-8', newline='\n')
    pages.append({'file': 'logo.html', 'kind': 'page', 'sid': 'logo', 'state': 'sheet', 'lang': 'en'})
    pages.append({'file': 'index.html', 'kind': 'page', 'sid': 'index', 'state': 'index', 'lang': 'en'})
    (OUT / 'index.html').write_text(index(), encoding='utf-8', newline='\n')
    (OUT / 'tools/pages.json').write_text(json.dumps(pages, indent=1), encoding='utf-8', newline='\n')
    print(len(pages), 'pages written to', OUT)


# ---------- single-file review copy (IN ADDITION to the multi-file prototype, which stays the reference) ----------
# Built from the pages written above, never edited by hand. All CSS + JS inline, IBM Plex Sans Arabic as base64 woff2,
# every image as a data URI stored once; hash navigation (#<page>, e.g. #scr05-admin.en). Not CSP-compliant by design.
RV_BANNER = ('<div class="rv-banner" role="note"><p lang="en" dir="ltr">Review copy — single file for sharing. Not CSP-compliant by design; '
             'the multi-file prototype is the reference.</p><p lang="ar" dir="rtl">نسخة للمراجعة — ملف واحد للمشاركة. لا تلتزم بسياسة أمان المحتوى (CSP) عن قصد؛ '
             'النموذج متعدد الملفات هو المرجع.</p></div>')
RV_CSS = """
/* review copy only: banner at the top; fixed layers start below it */
:root { --rb: 44px; }
@media (max-width: 899px) { :root { --rb: 80px; } }
@media (max-width: 599px) { :root { --rb: 116px; } }
.rv-banner { position: fixed; inset: 0 0 auto 0; height: var(--rb); z-index: 45; overflow: hidden; display: flex; flex-direction: column;
  justify-content: center; padding: 2px var(--space-4); background: var(--dga-warning-50); color: var(--dga-neutral-900);
  border-bottom: 1px solid var(--dga-warning-200); font-size: 12px; line-height: 18px; font-weight: 600; }
.rv-banner p { margin: 0; }
body { padding-top: var(--rb); }
.nav { top: var(--rb); }
.stage, .overlay { top: calc(var(--nav-h) + var(--rb)); }
.has-toast .overlay { top: calc(var(--nav-h) + 76px + var(--rb)); }
#toast-host { top: calc(var(--nav-h) + var(--space-3) + var(--rb)); }
.nav-mobile-links { top: calc(var(--nav-h) + var(--rb)); }
.split { min-height: calc(100vh - var(--rb)); }
.skip:focus { top: calc(var(--rb) + var(--space-2)); }
@media (max-width: 599px) { .map-msg { padding: var(--space-1); } .map-msg .banner { padding: var(--space-3); padding-inline-start: var(--space-5); } } /* taller banner: less map height on phones */
.rv-licence pre { overflow-wrap: anywhere; white-space: pre-wrap; font-size: 12px; line-height: 18px; background: var(--dga-neutral-50); padding: var(--space-3); border-radius: var(--radius-sm); }
"""
RV_JS = """
(function () {
  var T = {}; document.querySelectorAll('template[data-page]').forEach(function (t) { T[t.dataset.page] = t; });
  var A = JSON.parse(document.getElementById('rv-assets').textContent);
  var key = decodeURIComponent(location.hash.slice(1)); var anchor = null;
  if (!T[key]) { anchor = key; key = 'index'; }
  var t = T[key];
  document.documentElement.lang = t.dataset.lang; document.documentElement.dir = t.dataset.dir;
  document.title = t.dataset.title; document.body.className = t.dataset.bodyClass;
  document.body.innerHTML = BANNER + t.innerHTML;
  document.querySelectorAll('img[data-asset]').forEach(function (i) { i.src = A[i.dataset.asset]; });
  if (anchor && document.getElementById(anchor)) document.getElementById(anchor).scrollIntoView();
  // another page = a new hash: reload, so every page starts clean (in-page anchors such as #main are left alone)
  window.addEventListener('hashchange', function () { if (T[decodeURIComponent(location.hash.slice(1))] || location.hash === '') location.reload(); });
})();
"""


def review():
    import base64, re as _re
    b64 = lambda path: base64.b64encode(path.read_bytes()).decode('ascii')
    mime = {'.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'}
    uri = lambda path: f'data:{mime[path.suffix]};base64,{b64(path)}'
    # CSS: index.css imports in order; url() → data URIs
    css = ''
    for name in _re.findall(r"@import '\./([\w-]+\.css)';", (OUT / 'css/index.css').read_text(encoding='utf-8')):
        c = (OUT / 'css' / name).read_text(encoding='utf-8')
        c = _re.sub(r"url\('\./(fonts/[^']+)'\)", lambda m: f"url('{uri(OUT / 'css' / m.group(1))}')", c)
        c = _re.sub(r"url\('\.\./(img/[^']+)'\)", lambda m: f"url('{uri(OUT / m.group(1))}')", c)
        css += f'\n/* ---- css/{name} ---- */\n{c}'
    css += RV_CSS
    notice = (OUT / 'THIRD-PARTY-NOTICES.txt').read_text(encoding='utf-8')
    assets = {f'img/{p.relative_to(OUT / "img").as_posix()}': uri(p) for p in (OUT / 'img').rglob('*') if p.suffix in mime}
    keys = [p['file'][:-5] for p in json.loads((OUT / 'tools/pages.json').read_text(encoding='utf-8'))]
    tpls = []
    for k in keys:
        doc = (OUT / f'{k}.html').read_text(encoding='utf-8')
        lang, d = _re.search(r'<html lang="(\w+)" dir="(\w+)"', doc).groups()
        title = _re.search(r'<title>(.*?)</title>', doc).group(1)
        m = _re.search(r'<body(?: class="([^"]*)")?>(.*)</body>', doc, _re.S)
        body = m.group(2)
        body = _re.sub(r'(href|action)="([\w-]+(?:\.(?:ar|en))?)\.html"', r'\1="#\2"', body)
        body = _re.sub(r'<a href="(screens/[^"]+)">([^<]*)</a>', r'<code>\1</code>', body)  # files beside the prototype: names only
        body = _re.sub(r'src="(img/[^"]+)"', r'data-asset="\1"', body)
        if k == 'index':
            body = body.replace('<h1>CR-05 DGA prototype — round 2: all screens and states</h1>',
                                '<h1>CR-05 DGA prototype — round 2: all screens and states (single-file review copy)</h1>'
                                '<p>This file is generated by <code>tools/build.py</code> from the multi-file prototype in '
                                '<code>docs/02-product-design/prototype-dga/</code>, which is the reference. Navigation inside the file: '
                                '<code>#&lt;page&gt;</code>, for example <code>#scr05-admin.en</code>.</p>', 1)
            body = body.replace('</main></div>', f'<section class="rv-licence"><h2>Licences</h2><p>MIT notice of the ported DGA component CSS and the OFL of '
                                f'IBM Plex Sans Arabic (embedded in this file):</p><pre>{html.escape(notice)}</pre></section></main></div>', 1)
        tpls.append(f'<template data-page="{k}" data-lang="{lang}" data-dir="{d}" data-title="{html.escape(title, quote=True)}" '
                    f'data-body-class="{m.group(1) or ""}">{body}</template>')
    js = (RV_JS.replace('BANNER', json.dumps(RV_BANNER, ensure_ascii=False))
          + '\n' + (OUT / 'proto.js').read_text(encoding='utf-8') + '\n' + (OUT / 'drag.js').read_text(encoding='utf-8'))
    fav = f'<link rel="icon" href="{assets["img/logo/favicon.svg"]}" type="image/svg+xml">'
    out = (f'<!DOCTYPE html>\n<!--\nGeoAssets — CR-05 DGA prototype, single-file REVIEW COPY (generated by tools/build.py; do not edit).\n'
           f'Not CSP-compliant by design; the multi-file prototype is the reference.\n\n{notice.replace("--", "—")}\n-->\n'
           f'<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
           f'<title>GeoAssets — CR-05 prototype (review copy)</title>{fav}\n<style>\n/*\n{notice.replace("*/", "* /")}\n*/\n{css}\n</style>\n'
           f'<script type="application/json" id="rv-assets">{json.dumps(assets)}</script>\n</head>\n<body>\n{RV_BANNER}\n'
           + '\n'.join(tpls) + f'\n<script>\n{js}\n</script>\n</body></html>\n')
    (OUT / 'review').mkdir(exist_ok=True)
    f = OUT / 'review/GeoAssets-prototype-review.html'
    f.write_text(out, encoding='utf-8', newline='\n')
    print('review copy', f, f'{f.stat().st_size / 1024 / 1024:.2f} MiB')


main()
review()
