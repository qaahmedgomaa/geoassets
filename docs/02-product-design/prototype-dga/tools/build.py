# CR-05 DGA prototype — round 3 (D-127: new visual direction approved by the user, supersedes the round 2 visual
# layout; BO review pending). Reference: docs/02-product-design/references/dga-direction/ (values taken from the 4
# reference pages; rebuilt here CSP-safe: external CSS, self-hosted font and images, no inline script or style).
# Same screen inventory, states, requirement IDs and rules as round 2 (design.md 1.1, 1.4, 4.0 – 4.9).
# Shell: 56 px top bar + full-height map (light basemap); ONE docked side panel at the inline-start (360 px) or a large
# sheet beside the map (lists); bottom sheet with tabs below 1024 px. Every screen fills the window (100vh, min 560 px);
# only inner areas scroll. Writes the AR + EN pages, index.html, logo.html, tools/pages.json and the single-file review
# copy. Run from the repository root:
#   python docs/02-product-design/prototype-dga/tools/build.py
import html, json, pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).resolve().parents[1]
REF = ROOT / 'docs/02-product-design/references/dga-direction'
EXTRA = {  # prototype-only texts (not in the app catalogs yet; BO / catalog review)
    'ar': {'home': 'الرئيسية', 'breadcrumb': 'مسار التنقل', 'sheet': 'مكوّنات DGA المستخدمة',
           'zoomIn': 'تكبير', 'zoomOut': 'تصغير', 'userMenu': 'قائمة المستخدم', 'sheetToggle': 'تصغير اللوحة أو توسيعها',
           'dockPanel': 'اللوحة الجانبية', 'mainNav': 'التنقل الرئيسي', 'other': 'English', 'otherFile': 'en',
           'mapAttr': 'خريطة توضيحية', 'popup': 'الأصل المحدد', 'tDetails': 'تفاصيل الأصل', 'tImage': 'الصورة',
           'tLocImg': 'الموقع والصورة', 'tForm': 'البيانات', 'dashTitle': 'الأصول على الخريطة', 'registered': 'أصلًا مسجّلًا',
           'tOverview': 'نظرة عامة', 'viewList': 'عرض قائمة الأصول', 'mapShows': 'الخريطة تعرض الآن: {s} فقط',
           'mapShowsAll': 'الخريطة تعرض الآن كل الأصول', 'loginHead': 'كل أصولك الميدانية على خريطة واحدة.',
           'loginLead': 'سجّل الأصل في موقعه، وتابع حالته، واعرف ما يحتاج إلى صيانة قبل أن يتعطل.',
           'loginSub': 'ادخل بالحساب الذي أنشأه لك مسؤول النظام.', 'tAssets': 'الأصول', 'pager': 'ترقيم الصفحات'},
    'en': {'home': 'Home', 'breadcrumb': 'Breadcrumb', 'sheet': 'DGA components used',
           'zoomIn': 'Zoom in', 'zoomOut': 'Zoom out', 'userMenu': 'User menu', 'sheetToggle': 'Shrink or expand the panel',
           'dockPanel': 'Side panel', 'mainNav': 'Main navigation', 'other': 'العربية', 'otherFile': 'ar',
           'mapAttr': 'Illustrative map', 'popup': 'Selected asset', 'tDetails': 'Asset details', 'tImage': 'Image',
           'tLocImg': 'Location and image', 'tForm': 'Details', 'dashTitle': 'Assets on the map', 'registered': 'assets registered',
           'tOverview': 'Overview', 'viewList': 'View asset list', 'mapShows': 'The map now shows only: {s}',
           'mapShowsAll': 'The map now shows all assets', 'loginHead': 'All your field assets on one map.',
           'loginLead': 'Register each asset at its location, follow its condition, and know what needs maintenance before it fails.',
           'loginSub': 'Sign in with the account your system administrator created for you.', 'tAssets': 'Assets', 'pager': 'Pagination'},
}
ASSETS = [  # id, number, name, category EN, category AR, status, date (sample data; rows 1 and 2 from the reference mockup)
    (8, 'GA-000008', 'عمود إنارة – الكورنيش', 'Street lights', 'أعمدة الإنارة', 'good', '29/12/2026'),
    (7, 'GA-000007', 'Light Pole 12', 'Street lights', 'أعمدة الإنارة', 'out', '29/12/2026'),
    (6, 'GA-000006', 'عمود إنارة – حي النخيل', 'Street lights', 'أعمدة الإنارة', 'maint', '28/12/2026'),
    (5, 'GA-000005', 'شجرة نخيل – الحديقة العامة', 'Trees', 'الأشجار', 'good', '27/12/2026'),
    (4, 'GA-000004', 'لوحة إرشادية – الطريق الدائري', 'Signs', 'اللوحات', 'maint', '27/12/2026'),
    (3, 'GA-000003', 'عمود إنارة – الطريق الدائري', 'Street lights', 'أعمدة الإنارة', 'good', '26/12/2026'),
    (2, 'GA-000002', 'شجرة سدر – الممشى', 'Trees', 'الأشجار', 'good', '25/12/2026'),
    (1, 'GA-000001', 'لوحة تعريفية – المدخل الرئيسي', 'Signs', 'اللوحات', 'good', '24/12/2026'),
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


def _ico(inner, fill=False, cls='ico'):  # line icons drawn here (decoration: aria-hidden)
    a = 'fill="currentColor"' if fill else 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"'
    return f'<svg class="{cls}" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g {a}>{inner}</g></svg>'


CHEVRON = _ico('<path d="M5.5 7.75 10 12.25l4.5-4.5"/>', cls='ico sm')
SIDE = _ico('<path d="m7.5 5 5 5-5 5"/>', cls='ico dside')          # points right; mirrored in LTR (CSS)
EYE = _ico('<path d="M1.8 10s3-5.5 8.2-5.5 8.2 5.5 8.2 5.5-3 5.5-8.2 5.5S1.8 10 1.8 10z"/><circle cx="10" cy="10" r="2.5"/>')
CAL = _ico('<rect x="3" y="4.5" width="14" height="12.5" rx="1.5"/><path d="M3 8.5h14M7 2.5v4M13 2.5v4"/>')
TARGET = _ico('<circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"/>')
PLUS = _ico('<path d="M10 4v12M4 10h12"/>')
MINUS = _ico('<path d="M4 10h12"/>')
CLOSE = _ico('<path d="M5 5l10 10M15 5 5 15"/>')
MENU = _ico('<path d="M3 5.5h14M3 10h14M3 14.5h14"/>')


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


def head(lang, title):
    d = 'rtl' if lang == 'ar' else 'ltr'
    return (f'<!DOCTYPE html>\n<html lang="{lang}" dir="{d}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} — GeoAssets</title>'
            f'{FAV}<link rel="stylesheet" href="css/index.css"><script src="proto.js" defer></script></head>\n')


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


def field(fid, label, value='', req=False, err=None, hint=None, counter=None, area=False, dir_=None, ac=None, focus=False, ph=None):
    desc = [i for i, on in ((f'{fid}-h', hint), (f'{fid}-c', counter), (f'{fid}-e', err)) if on]
    a = (f' id="{fid}"' + (' autofocus' if focus else '') + (' aria-required="true"' if req else '')
         + (' class="invalid" aria-invalid="true"' if err else '') + (f' aria-describedby="{" ".join(desc)}"' if desc else '')
         + (f' dir="{dir_}"' if dir_ else '') + (f' autocomplete="{ac}"' if ac else '') + (f' placeholder="{ph}"' if ph else ''))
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


def busy_btn(label, cls='btn primary'):
    return f'<button type="button" class="{cls}" aria-disabled="true" aria-busy="true">{label}</button>'


# ---------- top bar (reference 01 / 04): 56 px; 6 links for Admin, 4 for Viewer (design 1.4) ----------
def nav(t, page_sid, page_state, current, role):
    lang, other = t['_lang'], t['otherFile']
    v = role == 'viewer'
    links = [('scr02', 'viewer' if v else 'default', 'mDash'), ('scr04', 'viewer' if v else 'admin', 'mMap'),
             ('scr03', 'viewer' if v else 'admin', 'mList')]
    if not v: links.append(('scr06', 'add', 'mAdd'))
    links.append(('scr07', 'viewer' if v else 'admin', 'mCats'))
    if not v: links.append(('scr08', 'default', 'mUsers'))

    def a(s, st, k):
        return f'<a href="{fn(s, st, lang)}"{" aria-current=\"page\"" if k == current else ""}>{t[k]}</a>'
    names, rk = ME[role]
    name = L(t, *names)
    home = fn('scr02', 'viewer' if v else 'default', lang)
    return f'''<header class="nav">
  <button type="button" class="nav-btn menu-btn" data-menu aria-expanded="false" aria-controls="mobile-menu" aria-label="{t["menu"]}" title="{t["menu"]}"><span class="face">{MENU}</span></button>
  <a class="brand" href="{home}"><img src="img/logo/geoassets-icon.svg" alt=""><span class="brand-text"><span class="brand-name">GeoAssets</span><span class="brand-sub">{t["app"].split(" — ", 1)[1]}</span></span></a>
  <nav aria-label="{t["mainNav"]}" class="nav-links-wrap"><ul class="nav-links">{"".join(f"<li>{a(*x)}</li>" for x in links)}</ul></nav>
  <div class="nav-actions">
    <a class="nav-btn lang" href="{fn(page_sid, page_state, other)}" lang="{other}"><span class="face">{t["other"]}</span></a>
    <div class="user-menu">
      <button type="button" class="nav-btn user-btn" data-menu aria-expanded="false" aria-controls="user-pop"><span class="face"><span class="avatar" aria-hidden="true">{name[0]}</span><span class="visually-hidden">{t["userMenu"]}: </span><bdi class="user-name">{name}</bdi>{CHEVRON}</span></button>
      <div class="menu-pop" id="user-pop" hidden><div class="who-line"><bdi>{name}</bdi>{t[rk]}</div><a href="{fn("scr01", "default", lang)}">{t["logout"]}</a></div>
    </div>
  </div>
  <nav class="nav-mobile-links" id="mobile-menu" aria-label="{t["menu"]}" hidden>{"".join(a(*x) for x in links)}</nav>
</header>
'''


# ---------- map (reference 01): light basemap, markers by status = shape + colour, cluster, selected ring ----------
def markers(t, mode):
    if mode == 'all':  # interactive markers (dashboard, map view); GA-000008 is the selected one
        m = ''.join(f'<button type="button" class="mk {a[5]} a{a[0]}{" sel" if a[0] == 8 else ""}" aria-label="{esc(a[2])} — {t[a[5]]}"></button>' for a in ASSETS)
        return m + f'<button type="button" class="mk cluster ac" aria-label="{t["count"].replace("{n}", "12")}">12</button>'
    if mode == 'decor':  # map beside a large sheet: decoration only
        return ('<div aria-hidden="true">' + ''.join(f'<span class="mk {s} d{i}"></span>' for i, s in enumerate(('good', 'out', 'maint', 'good', 'good'), 1))
                + '<span class="mk sel d6"></span></div>')
    a = ASSETS[0]
    if mode == 'one':
        return f'<span class="mk sel a8" role="img" aria-label="{esc(a[2])} — {t[a[5]]}"></span>'
    if mode == 'pin':
        return f'<span class="mk sel a8" role="img" aria-label="{t["location"]}: 24.713600, 46.675300"></span>'
    if mode == 'outside':
        return f'<span class="mk sel bad pout" role="img" aria-label="{t["location"]}: 26.100000, 34.200000 — {t["MSG-06"]}"></span>'
    return ''


def map_controls(t):
    return (f'<div class="map-controls"><button type="button" aria-label="{t["zoomIn"]}" title="{t["zoomIn"]}">{PLUS}</button>'
            f'<button type="button" aria-label="{t["zoomOut"]}" title="{t["zoomOut"]}">{MINUS}</button>'
            f'<button type="button" aria-label="{t["myLoc"]}" title="{t["myLoc"]}">{TARGET}</button></div>')


def popup(t, role):  # C-36 (reference 01): number, status, name, category · note, thumbnail, "View details"; no Edit / Delete (REQ-MAP-04)
    a = ASSETS[0]
    st = 'viewer' if role == 'viewer' else 'admin'
    return (f'<section class="map-popup {a[5]}" aria-labelledby="pop-t"><div class="pop-top"><span class="num" dir="ltr">{a[1]}</span>{badge(t, a[5])}</div>'
            f'<div class="pop-main"><div><h2 class="pop-name" id="pop-t"><bdi>{esc(a[2])}</bdi></h2><p class="pop-meta"><bdi>{cat_name(t, a)}</bdi> · {NOTE[t["_lang"]]}</p></div>'
            f'<div class="photo thumb"><img src="img/sample-photo.svg" alt="{t["photoOf"].replace("{name}", esc(a[2]))}"></div></div>'
            f'<a class="pop-link" href="{fn("scr05", st, t["_lang"])}">{t["details"]}</a></section>')


def map_msg(inner, busy=False):
    return f'<div class="map-msg-wrap"><div class="map-msg"{" aria-busy=\"true\"" if busy else ""}>{inner}</div></div>'


def stage(t, mode='none', pop='', msg='', failed=False, live=False):
    return (f'<div class="stage{" map-failed" if failed else ""}" role="region" aria-label="{t["mapAttr"]}">{markers(t, mode)}{pop}{msg}'
            + ('' if failed else map_controls(t)) + f'<span class="attribution">{t["mapAttr"]}</span>'
            + (f'<p class="visually-hidden" role="status" id="map-live" data-one="{t["mapShows"]}" data-all="{t["mapShowsAll"]}"></p>' if live else '') + '</div>')


# ---------- the docked side panel (reference 01) / the large sheet (reference 03) ----------
def dock(t, title, secs, tabs=None, foot='', sub='', head_act='', head_extra='', cls='', toggle=True, head_sr=False):
    """secs: [(id, html, h2 or None, h2 hidden?)]; tabs: [(id, label)] in phone order (bottom sheet < 1024 px)."""
    first = tabs[0][0] if tabs else (secs[0][0] if secs else '')
    multi = bool(tabs) and len(tabs) > 1
    tab_html = ''
    if multi:
        tab_html = (f'<div class="dock-tabs" role="tablist" aria-label="{title}">' + ''.join(
            f'<button type="button" role="tab" id="tab-{p}" aria-controls="{p}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{lab}</button>'
            for i, (p, lab) in enumerate(tabs)) + '</div>')
    body = ''
    for s in secs:
        sid, inner, h2 = s[0], s[1], s[2]
        hid = len(s) > 3 and s[3]
        attrs = f' role="tabpanel" aria-labelledby="tab-{sid}"' if multi else (f' aria-labelledby="h-{sid}"' if h2 else '')
        h = f'<h2 id="h-{sid}"{" class=\"visually-hidden\"" if hid else ""}>{h2}</h2>' if h2 else ''
        body += f'<section class="dock-sec {sid}{" is-active" if sid == first else ""}" id="{sid}"{attrs}>{h}{inner}</section>'
    tg = (f'<button type="button" class="btn dock-toggle" aria-expanded="true" aria-controls="dock-body" aria-label="{t["dockPanel"]}" '
          f'title="{t["dockPanel"]}">{SIDE}</button>') if toggle else ''
    foot_html = f'<div class="dock-foot">{foot}{tg}</div>' if (foot or tg) else ''
    return (f'<main class="dock {cls}" id="main" tabindex="-1" aria-labelledby="dock-t">'
            f'<div class="dock-grip"><button type="button" aria-expanded="true" aria-controls="dock-body" aria-label="{t["sheetToggle"]}" title="{t["sheetToggle"]}"></button></div>'
            f'<div class="dock-head{" head-sr" if head_sr else ""}"><div class="dock-title"><h1 id="dock-t">{title}</h1>{head_extra}</div>'
            + (f'<p class="dock-sub">{sub}</p>' if sub else '') + (f'<div class="head-act">{head_act}</div>' if head_act else '') + '</div>'
            + tab_html + (f'<div class="dock-body" id="dock-body">{body}</div>' if body else '<div class="dock-body empty" id="dock-body"></div>')
            + foot_html + '</main>')


def app_page(t, sid, state, role, title, current, dock_html, stage_html, toast_key=None, dlg='', tall=False):
    lang = t['_lang']
    inert = ' inert' if dlg else ''
    cls = 'app' + (' has-toast' if toast_key else '') + (' sheet-tall' if tall else '')
    return head(lang, title) + f'''<body class="{cls}"><a class="skip" href="#main"{inert}>{t["skip"]}</a>
<div class="shell"{inert}>
{nav(t, sid, state, current, role)}<div class="mapwrap">{dock_html}
{stage_html}</div>
</div>
{toast(t, toast_key) if toast_key else ""}{dlg}</body></html>
'''


# ---------- SCR-01 Login (reference 02): dark basemap, Kingdom outline with routes, copy, Sadu band, 400 px card ----------
KSA = ('<svg class="ksa" viewBox="0 0 440 360" aria-hidden="true" focusable="false">'
       '<path d="M40 44 L150 20 L232 52 L300 108 L302 140 L322 168 L338 172 L334 192 L384 208 L394 232 L362 300 L252 334 L172 322 L152 302 L112 232 L72 150 Z" '
       'fill="rgba(27,131,84,.16)" stroke="#54C08A" stroke-width="1.5" stroke-linejoin="round"/>'
       '<path d="M110 120 Q190 140 228 176 M228 176 Q300 168 336 182 M228 176 Q210 250 168 300" fill="none" stroke="#DBA102" stroke-width="1.5" stroke-dasharray="4 5"/>'
       '<circle class="pulse" cx="228" cy="176" r="12" fill="none" stroke="#88D8AD" stroke-width="2"/>'
       '<circle cx="228" cy="176" r="7" fill="#fff"/><circle cx="228" cy="176" r="12" fill="none" stroke="#fff" stroke-opacity=".5"/>'
       '<circle cx="110" cy="120" r="5" fill="#88D8AD"/><circle cx="336" cy="182" r="5" fill="#88D8AD"/><circle cx="168" cy="300" r="5" fill="#88D8AD"/></svg>')


def scr01(t, state, role):
    lang, other = t['_lang'], t['otherFile']
    banner = {'wrong': f'<div class="banner error" role="alert">{t["MSG-03"]}</div>',
              'inactive': f'<div class="banner error" role="alert">{t["MSG-04"]}</div>',
              'ended': f'<div class="banner info" role="status">{t["MSG-05"]}</div>'}.get(state, '')
    E = state == 'errors'
    uval = {'errors': '', 'inactive': 'n.shehri', 'ended': ''}.get(state, 'sara.o')
    btn = (busy_btn(t['loginBtn'], 'btn primary full') if state == 'busy'
           else f'<button type="submit" class="btn primary full">{t["loginBtn"]}</button>')
    return head(lang, t['loginTitle']) + f'''<body class="app"><a class="skip" href="#main">{t["skip"]}</a>
<div class="login">
  {KSA}
  <div class="login-copy"><p class="lc-head">{t["loginHead"]}</p><p class="lc-lead">{t["loginLead"]}</p></div>
  <div class="sadu" aria-hidden="true"></div>
  <main class="login-card" id="main" tabindex="-1">
    <div class="login-top"><span class="brand"><img src="img/logo/geoassets-icon.svg" alt=""><span class="brand-text"><span class="brand-name">GeoAssets</span><span class="brand-sub">{t["app"].split(" — ", 1)[1]}</span></span></span>
      <a class="lang-link" href="{fn("scr01", state, other)}" lang="{other}">{t["other"]}</a></div>
    <div><h1>{t["loginTitle"]}</h1><p class="login-sub">{t["loginSub"]}</p></div>
    {banner}
    <form action="{fn("scr02", "default", lang)}" novalidate>
      {field("u", t["username"], uval, req=True, err=t["MSG-01"] if E else None, dir_="ltr", ac="username")}
      {password(t, "p", t["password"], err=t["MSG-01"] if E else None)}
      {btn}
    </form>
  </main>
</div>
</body></html>
'''


# ---------- SCR-02 Dashboard (reference 01): map + docked panel ----------
def pct(t, n, total):
    p = round(n * 100 / total) if total else 0
    return f'{p}٪' if t['_lang'] == 'ar' else f'{p}%'


def scr02(t, state, role):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    zero = state == 'noassets'
    total = 0 if zero else 46
    rows_on = state not in ('loading', 'error')
    if state == 'loading':
        ov, cats = loading(t, 4), loading(t, 3)
    elif state == 'error':
        ov, cats = error_box(t), error_box(t)
    else:
        counts = [(s, 0 if zero else n) for s, n in STATUS_N]
        sep = '، ' if lang == 'ar' else ', '
        segs = ''.join(f'<i class="{s} w{round(n * 100 / total)}"></i>' for s, n in counts if n) if total else ''
        bar = (f'<div class="sbar{"" if total else " empty"}" role="img" aria-label="{sep.join(f"{n} {t[s]}" for s, n in counts)}">{segs}</div>')
        rows = ''.join(f'<button type="button" class="srow" data-filter="{s}" data-label="{t[s]}" aria-pressed="false"><span class="shp {s}" aria-hidden="true"></span>'
                       f'<span class="lbl">{t[s]}</span><b>{n}</b><span class="pct">{pct(t, n, total)}</span></button>' for s, n in counts)
        ov = (f'<div class="total"><b>{total}</b><span>{t["registered"]}</span></div>{bar}'
              f'<div class="srows" role="group" aria-label="{t["byStatus"]}">{rows}</div>')
        cats = (f'<p class="dash-none">{t["none"]}</p>' if state == 'nocats' else
                '<ul class="cats">' + ''.join(f'<li><div class="top"><bdi>{L(t, c[0], c[1])}</bdi><b>{0 if zero else c[2]}</b></div>'
                                              f'<div class="cbar" aria-hidden="true"><i class="w{0 if zero else round(c[2] * 100 / 46)}"></i></div></li>' for c in CATS) + '</ul>')
    secs = [('s-status', ov, t['byStatus'], True), ('s-cats', cats, t['byCat'])]
    d = dock(t, t['dashTitle'], secs, tabs=[('s-status', t['tOverview']), ('s-cats', t['byCat'])], head_sr=True,
             foot=f'<a class="btn primary" href="{fn("scr03", st, lang)}">{t["viewList"]}</a>')
    pop = popup(t, role) if state in ('default', 'viewer') else ''
    return app_page(t, 'scr02', state, role, t['mDash'], 'mDash', d, stage(t, 'all' if total and state != 'loading' else 'none', pop, live=rows_on))


# ---------- SCR-03 / SCR-04: shared search + filters, List | Map switch (C-04, C-20; design 2: one Assets screen) ----------
def view_switch(t, role, view):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'

    def seg(v, s, k):
        on = view == v
        return f'<a href="{fn(s, st, lang)}"{" class=\"on\" aria-current=\"page\"" if on else ""}>{t[k]}</a>'
    return f'<nav class="seg view-switch" aria-label="{t["assets"]}">{seg("list", "scr03", "vList")}{seg("map", "scr04", "vMap")}</nav>'


def filter_fields(t, state):
    nores, ferr = state == 'noresults', state == 'filtererr'
    cats = [L(t, c[0], c[1]) for c in CATS]
    stats = [t['good'], t['maint'], t['out']]
    return (f'<div class="fq">{field("q", t["searchPh"], "Pole 99" if nores else "")}</div>'
            f'<div class="fs">{select("c", t["category"], cats, first=t["all"])}</div>'
            f'<div class="fs">{select("s", t["status"], stats, first=t["all"], chosen=t["out"] if nores else None)}</div>'
            f'<div class="fs">{datefield(t, "f", t["from"], "31/12/2026" if ferr else "", err=t["MSG-15"] if ferr else None)}</div>'
            f'<div class="fs">{datefield(t, "to", t["to"], "32/01/2026" if ferr else "", err=t["MSG-39"] if ferr else None)}</div>'
            f'<div class="fbtn"><button type="button" class="btn">{t["apply"]}</button><button type="button" class="btn link">{t["clear"]}</button></div>')


def filters_title(t, state):
    return t['filtersN'].replace('{n}', '2') if state in ('noresults', 'filtererr') else t['filters']


def add_btn(t, role, plus=True):
    return '' if role == 'viewer' else f'<a class="btn primary" href="{fn("scr06", "add", t["_lang"])}">{PLUS if plus else ""}<span>{t["mAdd"]}</span></a>'


def pager(t):
    lab = t['page'].replace('{p}', '1').replace('{n}', '3')
    return (f'<nav class="pager2" aria-label="{t["pager"]}"><span>{lab}</span><span class="pg-btns"><button type="button" class="btn" disabled>{t["prev"]}</button>'
            f'<button type="button" class="btn">{t["next"]}</button></span></nav>')


def asset_table(t, role):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    rows = ''.join(f'<tr><td><a href="{fn("scr05", st, lang)}"><span class="num" dir="ltr">{a[1]}</span></a></td><td class="nm"><bdi>{esc(a[2])}</bdi></td>'
                   f'<td><bdi>{cat_name(t, a)}</bdi></td><td>{badge(t, a[5])}</td><td class="dt"><span class="num" dir="ltr">{a[6]}</span></td></tr>' for a in ASSETS)
    table = (f'<div class="tbl only-desktop"><table><thead><tr><th scope="col" class="c16">{t["number"]}</th><th scope="col" class="c34">{t["name"]}</th>'
             f'<th scope="col" class="c17">{t["category"]}</th><th scope="col" class="c18">{t["status"]}</th><th scope="col" class="c15">{t["regDate"]}</th></tr></thead><tbody>{rows}</tbody></table></div>')
    cards = ''.join(f'<li class="item"><div class="row"><a class="spacer nm" href="{fn("scr05", st, lang)}"><bdi>{esc(a[2])}</bdi></a>{badge(t, a[5])}</div>'
                    f'<div class="meta"><span class="num" dir="ltr">{a[1]}</span> · <bdi>{cat_name(t, a)}</bdi> · <span class="num" dir="ltr">{a[6]}</span></div></li>'
                    for a in ASSETS)
    return table + f'<ul class="cards only-mobile">{cards}</ul>'


# ---------- SCR-03 Asset list (reference 03): one large sheet beside the visible map ----------
def scr03(t, state, role):
    n = 0 if state in ('empty', 'noresults') else 46
    body = {'loading': lambda: loading(t, 6), 'error': lambda: error_box(t),
            'empty': lambda: f'<div class="empty"><p>{t["MSG-13"]}</p>{add_btn(t, role, False)}</div>',
            'noresults': lambda: f'<div class="empty"><p>{t["MSG-14"]}</p><button type="button" class="btn">{t["clear"]}</button></div>'
            }.get(state, lambda: asset_table(t, role))()
    pill = '' if state in ('loading', 'error') else f'<span class="pill">{t["count"].replace("{n}", str(n))}</span>'
    ftitle = filters_title(t, state)
    secs = [('s-filters', f'<div class="frow" role="search" aria-label="{ftitle}">{filter_fields(t, state)}</div>', ftitle, True),
            ('s-list', body, t['mList'], True)]
    tabs = [('s-list', t['tAssets']), ('s-filters', ftitle)]
    if state == 'filtererr': tabs.reverse()  # phones: open the tab that shows the state
    foot = pager(t) if state in ('admin', 'viewer', 'deleted') else ''
    d = dock(t, t['mList'], secs, tabs=tabs, foot=foot, head_extra=pill + view_switch(t, role, 'list'),
             head_act='' if state == 'empty' else add_btn(t, role), cls='wide', toggle=False)
    return app_page(t, 'scr03', state, role, t['mList'], 'mList', d, stage(t, 'decor'), toast_key='MSG-12' if state == 'deleted' else None, tall=True)


# ---------- SCR-04 Map: docked panel with the filters + legend; popup over the map ----------
def scr04(t, state, role):
    lang = t['_lang']
    st = 'viewer' if role == 'viewer' else 'admin'
    count = 0 if state in ('empty', 'noresults') else 46
    info = '' if state in ('loading', 'maperror') else f'<p class="hint result-count">{t["count"].replace("{n}", str(count))}</p>'
    ftitle = filters_title(t, state)
    fsec = f'{view_switch(t, role, "map")}<div class="filters-grid" role="search" aria-label="{ftitle}">{filter_fields(t, state)}</div>{info}'
    legend = '<ul class="legend-list">' + ''.join(f'<li><span class="shp {s}" aria-hidden="true"></span>{t[s]}</li>' for s in ('good', 'maint', 'out')) + '</ul>'
    secs = [('s-filters', fsec, ftitle), ('s-legend', legend, t['legend'])]
    mode, msg, pop = 'all', '', ''
    if state in ('admin', 'viewer'):
        pop = popup(t, role)
    elif state == 'loading':
        mode, msg = 'none', map_msg(loading(t, 2), busy=True)
    elif state == 'maperror':
        mode, msg = 'none', map_msg(f'<div class="banner error" role="alert"><p>{t["MSG-29"]}</p><div class="row">'
                                    f'<button type="button" class="btn">{t["tryAgain"]}</button><a class="btn" href="{fn("scr03", st, lang)}">{t["useList"]}</a></div></div>')
    elif state == 'empty':
        mode, msg = 'none', map_msg(f'<div class="empty"><p>{t["MSG-13"]}</p>{add_btn(t, role, False)}</div>')
    elif state == 'noresults':
        mode, msg = 'none', map_msg(f'<div class="empty"><p>{t["MSG-14"]}</p><button type="button" class="btn">{t["clear"]}</button></div>')
    d = dock(t, t['mMap'], secs, tabs=[('s-filters', ftitle), ('s-legend', t['legend'])], foot=add_btn(t, role))
    return app_page(t, 'scr04', state, role, t['mMap'], 'mMap', d, stage(t, mode, pop, msg, failed=state == 'maperror'))


# ---------- SCR-05 Asset details (+ DLG-02): docked panel, the asset on the map ----------
def scr05(t, state, role):
    lang = t['_lang']
    a = ASSETS[0]
    st = 'viewer' if role == 'viewer' else 'admin'
    actions = '' if role == 'viewer' else (f'<div class="row detail-actions"><a class="btn" href="{fn("scr06", "edit", lang)}">{t["edit"]}</a>'
                                           f'<a class="btn danger" href="{fn("scr05", "delete", lang)}">{t["del"]}</a></div>')
    name = esc(a[2])
    if state == 'loading':
        dbody, ibody = loading(t, 6), loading(t, 2)
    elif state == 'error':
        dbody, ibody = error_box(t), error_box(t)
    else:
        dbody = (f'<div class="title-line">{badge(t, a[5])}</div>{actions}'
                 f'<dl class="dl"><dt>{t["number"]}</dt><dd><span class="num" dir="ltr">{a[1]}</span></dd><dt>{t["category"]}</dt><dd><bdi>{cat_name(t, a)}</bdi></dd>'
                 f'<dt>{t["status"]}</dt><dd>{t[a[5]]}</dd><dt>{t["coords"]}</dt><dd><span class="num" dir="ltr">24.713600, 46.675300</span></dd>'
                 f'<dt>{t["regDate"]}</dt><dd><span class="num" dir="ltr">{a[6]}</span></dd><dt>{t["notes"]}</dt><dd>{NOTE[lang]}</dd></dl>')
        ibody = (f'<div class="photo detail-photo">{t["MSG-31"]}</div>' if state == 'noimage' else
                 f'<div class="photo detail-photo"><img src="img/sample-photo.svg" alt="{t["photoOf"].replace("{name}", name)}"></div>')
    plain = state in ('loading', 'error')
    title = t['tDetails'] if plain else f'<bdi>{name}</bdi>'
    sub = '' if plain else f'<span class="num" dir="ltr">{a[1]}</span> · <bdi>{cat_name(t, a)}</bdi>'
    tabs = [('s-details', t['tDetails']), ('s-image', t['tImage'])]
    if state == 'noimage': tabs.reverse()  # phones: open the tab that shows the state
    d = dock(t, title, [('s-details', dbody, t['tDetails'], True), ('s-image', ibody, t['tImage'])], tabs=tabs, sub=sub,
             foot=f'<a class="btn" href="{fn("scr03", st, lang)}">{t["back"]}</a>')
    msg = ''
    if state == 'maperror':  # DR-07: the map fails, all other data stays
        msg = map_msg(f'<div class="banner error" role="alert"><p>{t["MSG-29"]}</p><div class="row"><button type="button" class="btn">{t["tryAgain"]}</button></div></div>')
    dlg = ''
    if state == 'delete':
        dlg = dialog(t['delAssetTitle'], f'<p>{t["MSG-11"].replace("{number}", a[1]).replace("{name}", name)}</p>',
                     f'<a class="btn danger" href="{fn("scr03", "deleted", lang)}">{t["del"]}</a><a class="btn" href="{fn("scr05", "admin", lang)}" autofocus>{t["cancel"]}</a>')
    return app_page(t, 'scr05', state, role, t['tDetails'], '', d,
                    stage(t, 'none' if state in ('loading', 'error', 'maperror') else 'one', msg=msg, failed=state == 'maperror'),
                    toast_key={'added': 'MSG-10', 'saved': 'MSG-30'}.get(state), dlg=dlg)


# ---------- SCR-06 Asset form (+ DLG-01, DLG-07): docked panel; the location is picked on the map ----------
def scr06(t, state, role):
    lang = t['_lang']
    a = ASSETS[0]
    edit = state in ('edit', 'discard')
    title = t['editTitle'] if edit else t['addTitle']
    cur = '' if edit else 'mAdd'
    if state == 'nocats':  # DQ-09: instead of the form
        d = dock(t, title, [('s-form', f'<p class="dash-none">{t["MSG-27"]}</p>', None)], cls='fit',
                 foot=f'<a class="btn primary" href="{fn("scr07", "admin", lang)}">{t["goCats"]}</a>')
        return app_page(t, 'scr06', state, role, title, cur, d, stage(t))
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
                     counter=t['chars'].replace('{n}', '0' if blank else str(len(NOTE[lang]))).replace('{max}', '1000')))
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
    tabs = [('s-form', t['tForm']), ('s-loc', t['tLocImg'])]
    if state in ('outside', 'imgerr', 'nolocation', 'maperror'): tabs.reverse()  # phones: open the tab that shows the state
    d = dock(t, title, [('s-form', fbody, t['tForm'], True), ('s-loc', loc + img, t['tLocImg'], True)], tabs=tabs, foot=save + cancel)
    if state == 'busy':
        d = d.replace('id="s-form"', 'id="s-form" aria-busy="true"', 1)
    dlg = ''
    if state == 'nearby':
        rows = ''.join(f'<tr><td><span class="num" dir="ltr">{x[1]}</span></td><td><bdi>{esc(x[2])}</bdi></td><td>{t["meters"].replace("{n}", dd)}</td></tr>'
                       for x, dd in ((ASSETS[0], '4'), (ASSETS[5], '9')))
        dlg = dialog(t['MSG-09-title'], f'<p>{t["MSG-09"]}</p><table class="nearby"><thead><tr><th scope="col">{t["number"]}</th><th scope="col">{t["name"]}</th>'
                     f'<th scope="col">{t["distance"]}</th></tr></thead><tbody>{rows}</tbody></table>',
                     f'<a class="btn" href="{fn("scr05", "added", lang)}">{t["saveAnyway"]}</a><a class="btn primary" href="{fn("scr06", "filled", lang)}" autofocus>{t["cancel"]}</a>')
    if state == 'discard':
        dlg = dialog(t['unsavedTitle'], f'<p>{t["MSG-26"]}</p>',
                     f'<a class="btn danger" href="{fn("scr05", "admin", lang)}">{t["discard"]}</a><a class="btn primary" href="{fn("scr06", "edit", lang)}" autofocus>{t["stay"]}</a>')
    mode = {'add': 'none', 'errors': 'none', 'maperror': 'none', 'outside': 'outside'}.get(state, 'pin')
    return app_page(t, 'scr06', state, role, title, cur, d, stage(t, mode, failed=state == 'maperror'), dlg=dlg, tall=True)


# ---------- SCR-07 Categories (+ DLG-03, DLG-04): large sheet ----------
def scr07(t, state, role):
    lang = t['_lang']
    v = role == 'viewer'
    add = '' if v else f'<a class="btn primary" href="{fn("scr07", "add", lang)}">{PLUS}<span>{t["addCat"]}</span></a>'
    if state == 'loading':
        body = loading(t, 4)
    elif state == 'error':
        body = error_box(t)
    elif state == 'empty':
        body = f'<div class="empty"><p>{t["noCatsYet"]}</p>{add.replace(PLUS, "")}</div>'
    else:
        def acts(c, cls):
            if v: return ''
            nm = L(t, c[0], c[1])
            return (f'<div class="row"><a class="btn {cls}" href="{fn("scr07", "rename", lang)}" aria-label="{t["rename"]}: {nm}">{t["rename"]}</a>'
                    f'<a class="btn {cls} danger" href="{fn("scr07", "delete", lang)}" aria-label="{t["del"]}: {nm}">{t["del"]}</a></div>')
        rows = ''.join(f'<tr><td lang="ar" dir="rtl">{c[0]}</td><td lang="en" dir="ltr">{c[1]}</td>{"" if v else f"<td>{acts(c, chr(32))}</td>"}</tr>' for c in CATS)
        th = '' if v else f'<th scope="col">{t["actions"]}</th>'
        table = f'<div class="tbl only-desktop"><table><thead><tr><th scope="col">{t["nameAr"]}</th><th scope="col">{t["nameEn"]}</th>{th}</tr></thead><tbody>{rows}</tbody></table></div>'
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
    d = dock(t, t['catsTitle'], [('s-list', body, t['catsTitle'], True)], head_act='' if state == 'empty' else add, cls='wide', toggle=False)
    return app_page(t, 'scr07', state, role, t['catsTitle'], 'mCats', d, stage(t, 'decor'), toast_key='MSG-33' if state == 'added' else None, dlg=dlg, tall=True)


# ---------- SCR-08 Users (+ DLG-05, DLG-06): large sheet ----------
def scr08(t, state, role):
    lang = t['_lang']
    nm = lambda u: L(t, u[0], u[1])

    def acts(u):
        e = f'<a class="btn" href="{fn("scr08", "editown" if u[5] else "default", lang)}" aria-label="{t["edit"]}: {nm(u)}">{t["edit"]}</a>'
        if u[5]: return e  # own row: no Deactivate (BR-17)
        if u[4]: return e + f'<a class="btn danger" href="{fn("scr08", "deactivate", lang)}" aria-label="{t["deactivate"]}: {nm(u)}">{t["deactivate"]}</a>'
        return e + f'<a class="btn" href="{fn("scr08", "reactivated", lang)}" aria-label="{t["reactivate"]}: {nm(u)}">{t["reactivate"]}</a>'
    stat = lambda u: f'<span class="ustat {"on" if u[4] else "off"}">{t["active" if u[4] else "inactive"]}</span>'
    you = lambda u: f' <span class="hint">{t["you"]}</span>' if u[5] else ''
    if state == 'loading':
        body = loading(t, 5)
    elif state == 'error':
        body = error_box(t)
    else:
        rows = ''.join(f'<tr><td><bdi>{nm(u)}</bdi>{you(u)}</td><td><span class="num" dir="ltr">{u[2]}</span></td><td>{t[u[3]]}</td><td>{stat(u)}</td>'
                       f'<td><div class="row">{acts(u)}</div></td></tr>' for u in USERS)
        cards = ''.join(f'<li class="item"><div class="row"><b class="spacer"><bdi>{nm(u)}</bdi>{you(u)}</b>{stat(u)}</div>'
                        f'<div class="meta"><span class="num" dir="ltr">{u[2]}</span> · {t[u[3]]}</div><div class="row">{acts(u)}</div></li>' for u in USERS)
        body = ((f'<div class="banner error" role="alert">{t["MSG-24"]}</div>' if state == 'refused' else '')
                + f'<div class="tbl only-desktop"><table><thead><tr><th scope="col">{t["fullName"]}</th><th scope="col">{t["username"]}</th><th scope="col">{t["role"]}</th>'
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
    add = f'<a class="btn primary" href="{fn("scr08", "create", lang)}">{PLUS}<span>{t["createUser"]}</span></a>'
    d = dock(t, t['usersTitle'], [('s-list', body, t['usersTitle'], True)], head_act=add, cls='wide', toggle=False)
    return app_page(t, 'scr08', state, role, t['usersTitle'], 'mUsers', d, stage(t, 'decor'), toast_key=tk, dlg=dlg, tall=True)


# ---------- SCR-09 Message pages (C-29): docked panel ----------
def scr09(t, state, role):
    lang = t['_lang']
    v = role == 'viewer'
    msg, btn, href = {'notfound': ('MSG-16', 'back', fn('scr03', 'viewer' if v else 'admin', lang)),
                      'denied': ('MSG-17', 'backDash', fn('scr02', 'viewer' if v else 'default', lang)),
                      'nopage': ('MSG-40', 'backDash', fn('scr02', 'viewer' if v else 'default', lang))}[state]
    d = dock(t, t[msg], [], cls='fit', foot=f'<a class="btn primary" href="{href}">{t[btn]}</a>')
    return app_page(t, 'scr09', state, role, t[msg], '', d, stage(t))


# ---------- component sheet ----------
def components(t, state, role):
    body = (f'<div class="sheet-demo">'
            f'<section><h2>Button</h2><div class="demo"><button type="button" class="btn primary">{t["save"]}</button><button type="button" class="btn">{t["cancel"]}</button>'
            f'<button type="button" class="btn danger">{t["del"]}</button><button type="button" class="btn link">{t["clear"]}</button>'
            f'<button type="button" class="btn primary" disabled>{t["save"]}</button>{busy_btn(t["save"])}</div></section>'
            f'<section><h2>Text field, select, date field</h2><div class="fields">{field("c1", t["name"], esc(ASSETS[0][2]), req=True, counter=t["chars"].replace("{n}", "21").replace("{max}", "100"))}'
            f'{field("c2", t["name"], "", req=True, err=t["MSG-01"])}{select("c3", t["category"], [L(t, c[0], c[1]) for c in CATS], first=t["choose"])}{datefield(t, "c4", t["from"])}</div></section>'
            f'<section><h2>Status tag, user status, map marker shapes</h2><div class="demo">{badge(t, "good")}{badge(t, "maint")}{badge(t, "out")}<span class="ustat on">{t["active"]}</span><span class="ustat off">{t["inactive"]}</span></div>'
            f'<ul class="legend-list inline">' + ''.join(f'<li><span class="shp {s}" aria-hidden="true"></span>{t[s]}</li>' for s in ('good', 'maint', 'out')) + '</ul></section>'
            f'<section><h2>Inline alert</h2><div class="banner error" role="alert"><p>{t["MSG-28"]}</p></div><div class="banner info" role="status">{t["MSG-05"]}</div>'
            f'<div class="banner warning" role="status">{t["MSG-32"]}</div></section>'
            f'<section><h2>Loading + skeleton</h2>{loading(t, 3)}</section></div>')
    d = dock(t, t['sheet'], [('s-list', body, None)], cls='wide', toggle=False)
    return app_page(t, 'components', state, role, t['sheet'], '', d, stage(t, 'decor'), tall=True)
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
<body class="doc"><a class="skip" href="#main">Skip to content</a>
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
    'scr09': ('Access', 'SCR-09 Message pages', 'صفحات الرسائل', 'F-01, F-07 · REQ-AST-04 AC3, BR-12, NFR-07, P-10', 'map'),
    'scr02': ('Assets', 'SCR-02 Dashboard', 'لوحة المؤشرات', 'F-09 · REQ-DSH-01, REQ-DSH-02, REQ-DSH-03, BR-04', 'map'),
    'scr03': ('Assets', 'SCR-03 Assets — List view', 'الأصول — قائمة', 'F-07 (F-04 entry) · REQ-AST-03, -08, -09, REQ-AST-01 (entry), REQ-MAP-05', 'map'),
    'scr04': ('Assets', 'SCR-04 Assets — Map view', 'الأصول — خريطة', 'F-08, F-05 · REQ-MAP-02, -03, -04, -05, NFR-04, NFR-06', 'map'),
    'scr05': ('Assets', 'SCR-05 Asset details + DLG-02', 'تفاصيل الأصل', 'F-07, F-05, F-04 · REQ-AST-04, REQ-AST-05 (entry), REQ-AST-06', 'map'),
    'scr06': ('Assets', 'SCR-06 Asset form + DLG-01, DLG-07', 'نموذج الأصل', 'F-04, F-05, F-06, F-11 (Could) · REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06', 'map'),
    'scr07': ('Administration', 'SCR-07 Categories + DLG-03, DLG-04', 'التصنيفات', 'F-03 · REQ-CAT-01 … 04, BR-11, BR-15', 'map'),
    'scr08': ('Administration', 'SCR-08 Users + DLG-05, DLG-06', 'المستخدمون', 'F-02 · REQ-USR-03, -04, -05, BR-17, BR-18, BR-19, BR-22', 'map'),
    'components': ('Reference', 'Component sheet', 'ورقة المكوّنات', 'design-system.md', 'map'),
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
<title>CR-05 DGA prototype — round 3</title>{FAV}<link rel="stylesheet" href="css/index.css"></head>
<body class="app doc">
<div class="page-wrap"><main class="page-panel index-page" id="main">
<h1>CR-05 DGA prototype — round 3: all screens and states</h1>
<div class="banner info" role="status"><p><strong>For the BO's approval before any implementation.</strong> New visual direction approved by the user on 2026-12-30 (D-127, supersedes the round 2 visual layout; reference <code>docs/02-product-design/references/dga-direction/</code>). BO review pending. Prototype only: <code>web/src</code> and the API are untouched; implementation on <code>feature/cr05-dga-b2</code> stays paused.</p></div>
<section><h2>Scope</h2><p>Every screen, dialog and state of <code>design.md</code> 1.1, 1.4 and 4.0 – 4.9 — the same inventory as round 2: 9 screens (SCR-01 … SCR-09), 7 dialogs (DLG-01 … DLG-07), {n_states} states, each in Arabic (RTL) and English (LTR). Checked at 1440 × 900, 1366 × 660 and 375 × 812 (app screens also at 960 × 900). Every app screen fills the window (no page scroll; only panel content and tables scroll). Sample data only. Links inside the pages go to the next state (static prototype, no back end).</p>
<p>Areas: </p><ul>{toc}</ul>
<p>Other pages: <a href="logo.html">logo sheet</a>. Checks and screenshots: <code>screens/</code> — <a href="screens/capture-report.json">capture-report.json</a> (axe, overlaps, page scroll, text size), <a href="screens/behaviour-report.txt">behaviour-report.txt</a>; screenshot names <code>&lt;page&gt;_&lt;lang&gt;_&lt;width&gt;[x&lt;height&gt;].png</code>.</p></section>
<section><h2>How the specs map onto the new direction (points for the BO)</h2><ul>
<li><b>Shell:</b> 56 px top bar (6 links for Admin, 4 for Viewer — design 1.4) and a full-height map. One docked side panel at the inline-start (right in Arabic, left in English), 360 px; the large sheet beside the visible map for the list, categories, users. No floating cards, no dragging, no “Reset layout”. The panel collapses from the button in its footer.</li>
<li><b>Dashboard:</b> total, one status bar, three status rows (marker shapes), categories with thin bars. <b>A status row filters the map by that status</b> (the existing status filter, DC-15) — <b>BO to confirm</b>.</li>
<li><b>Map popup (C-36):</b> number, status, name, category, thumbnail, “View details”. <b>No Edit / Delete for any role</b> (REQ-MAP-04).</li>
<li><b>Legend (DR-06):</b> inside the docked panel of the Map view, never over the map.</li>
<li><b>Markers:</b> status by shape and colour (BR-02) — good = circle, needs maintenance = triangle, out of service = square, white outline; cluster with its count; selected = white ring with a dark green border.</li>
<li><b>SCR-03 / SCR-04:</b> one Assets screen with two views (design 2); the List | Map switch is kept in both.</li>
<li><b>Small map (SCR-05) and location picker (SCR-06):</b> the full-height map beside the panel shows the asset / the placed location. Coordinates stay read-only text (DQ-04).</li>
<li><b>Toast (DR-03):</b> top centre under the top bar; the panel starts below it while it shows.</li>
<li><b>Phones (&lt; 1024 px):</b> top bar, map, bottom sheet with tabs.</li>
<li><b>Base maps:</b> stylized placeholders from the reference; the real initial view covers Saudi Arabia (NFR-04). One sample cluster (REQ-MAP-02 AC2).</li>
</ul></section>
<section><h2>Traceability: screen → state → requirement IDs → AR / EN</h2>{secs}</section>
</main></div>
</body></html>
'''


def main():
    pages = []
    (OUT / 'img/sample-photo.svg').write_text(SAMPLE_PHOTO, encoding='utf-8', newline='\n')
    for b in ('basemap-light.svg', 'basemap-dark.svg'):  # stylized placeholder basemaps from the approved reference (self-hosted copies)
        shutil.copyfile(REF / b, OUT / 'img' / b)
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
/* review copy only: banner at the top; the full-height shell starts below it */
:root { --rb: 44px; }
@media (max-width: 899px) { :root { --rb: 80px; } }
@media (max-width: 599px) { :root { --rb: 116px; } }
.rv-banner { position: fixed; inset: 0 0 auto 0; height: var(--rb); z-index: 45; overflow: hidden; display: flex; flex-direction: column;
  justify-content: center; padding: 2px var(--space-4); background: var(--dga-warning-50); color: var(--dga-neutral-900);
  border-bottom: 1px solid var(--dga-warning-200); font-size: 12px; line-height: 18px; font-weight: 600; }
.rv-banner p { margin: 0; }
body { padding-top: var(--rb); }
.shell, .login { height: calc(100vh - var(--rb)); }
#toast-host { top: calc(var(--nav-h) + var(--space-3) + var(--rb)); }
.skip:focus { top: calc(var(--rb) + var(--space-2)); }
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
            body = body.replace('<h1>CR-05 DGA prototype — round 3: all screens and states</h1>',
                                '<h1>CR-05 DGA prototype — round 3: all screens and states (single-file review copy)</h1>'
                                '<p>This file is generated by <code>tools/build.py</code> from the multi-file prototype in '
                                '<code>docs/02-product-design/prototype-dga/</code>, which is the reference. Navigation inside the file: '
                                '<code>#&lt;page&gt;</code>, for example <code>#scr05-admin.en</code>.</p>', 1)
            body = body.replace('</main></div>', f'<section class="rv-licence"><h2>Licences</h2><p>MIT notice of the ported DGA component CSS and the OFL of '
                                f'IBM Plex Sans Arabic (embedded in this file):</p><pre>{html.escape(notice)}</pre></section></main></div>', 1)
        tpls.append(f'<template data-page="{k}" data-lang="{lang}" data-dir="{d}" data-title="{html.escape(title, quote=True)}" '
                    f'data-body-class="{m.group(1) or ""}">{body}</template>')
    js = (RV_JS.replace('BANNER', json.dumps(RV_BANNER, ensure_ascii=False))
          + '\n' + (OUT / 'proto.js').read_text(encoding='utf-8') )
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
