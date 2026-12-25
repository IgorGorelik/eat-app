#!/usr/bin/env python3
"""Builds report.html in en (root), ru/, he/. Run: python3 build.py"""
import os
REPO = "https://github.com/IgorGorelik/eat-app"
CSS = """:root{--bg:#141013;--card:#211a1f;--text:#f5f0f2;--muted:#b3a6ac;--accent:#f08aa2;--on:#2a0d16}
@media (prefers-color-scheme:light){:root{--bg:#faf6f7;--card:#fff;--text:#221a1e;--muted:#6d5f65;--accent:#a3243f;--on:#fff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:17px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
main{max-width:720px;margin:0 auto;padding:24px 16px 64px}a{color:var(--accent)}nav{text-align:end;font-size:15px}h1{font-size:32px;line-height:1.2}
textarea{width:100%;min-height:200px;margin-top:8px;background:var(--card);color:var(--text);border:1px solid var(--muted);border-radius:14px;padding:14px;font:15px/1.5 ui-monospace,Menlo,monospace}
button{border:0;border-radius:999px;padding:12px 22px;margin:12px 0;margin-inline-end:10px;font:600 16px -apple-system,Arial,sans-serif;background:var(--accent);color:var(--on);cursor:pointer}
#cp{background:var(--card);color:var(--accent)}.note{color:var(--muted);font-size:15px}"""
# The button names repeat the app's window: change them together.
T = {
 "en": ("Report a problem", ["A report helps find out what went wrong. The app has it ready: the error window has “Report This Error” and “Copy Report”.",
        "It has the app version, the device, the system version, the language and the text of the error. Your food, weight and target are not in it."],
        "Paste the report here and add what you were doing", "Open on GitHub", "Copy", "Copied",
        "The report opens on GitHub, where everyone can see it, and you send it yourself. No GitHub account? Copy the text and send it any way you like. Please do not add health details."),
 "ru": ("Сообщить о проблеме", ["Отчёт помогает понять, что пошло не так. В приложении он уже готов: в окне ошибки есть «Сообщить об ошибке» и «Скопировать отчёт».",
        "В нём версия приложения, устройство, версия системы, язык и текст ошибки. Еды, веса и нормы в нём нет."],
        "Вставьте отчёт сюда и допишите, что вы делали", "Открыть на GitHub", "Скопировать", "Скопировано",
        "Отчёт открывается на GitHub, где его видят все, и отправляете его вы сами. Нет учётной записи GitHub? Скопируйте текст и пришлите любым способом. Пожалуйста, не пишите сюда сведения о здоровье."),
 "he": ("דיווח על בעיה", ["דיווח עוזר להבין מה השתבש. באפליקציה הוא כבר מוכן: בחלון השגיאה יש „דיווח על השגיאה” ו„העתקת הדיווח”.",
        "יש בו גרסת האפליקציה, המכשיר, גרסת המערכת, השפה ונוסח השגיאה. האוכל, המשקל והיעד לא נמצאים בו."],
        "הדביקו כאן את הדיווח והוסיפו מה עשיתם", "פתיחה ב־GitHub", "העתקה", "הועתק",
        "הדיווח נפתח ב־GitHub, שם כולם יכולים לראות אותו, ואתם שולחים אותו בעצמכם. אין חשבון GitHub? העתיקו את הטקסט ושלחו בכל דרך. נא לא לכתוב כאן מידע רפואי."),
}
# An address over ~6000 characters is cut by GitHub, and a Cyrillic or Hebrew letter takes six.
JS = """var t=document.getElementById('r'),c=document.getElementById('cp');
document.getElementById('go').onclick=function(){var s=Array.from(t.value);while(encodeURIComponent(s.join('')).length>5500)s.length=Math.floor(s.length*0.95);
window.open('%s/issues/new?title=Problem&body='+encodeURIComponent(s.join('')),'_blank')};
c.onclick=function(){var ok=function(){c.textContent=c.dataset.done},old=function(){t.select();document.execCommand('copy')&&ok()};
navigator.clipboard?navigator.clipboard.writeText(t.value).then(ok,old):old()};""" % REPO
root = os.path.dirname(os.path.abspath(__file__))
for lang, (title, text, paste, go, copy, done, note) in T.items():
    up = "" if lang == "en" else "../"
    langs = " ".join('<a href="%s%sreport.html" lang="%s">%s</a>' % (up, "" if l == "en" else l + "/", l, n) for l, n in (("en", "English"), ("ru", "Русский"), ("he", "עברית")))
    page = ('<!doctype html><html lang="%s" dir="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s — Eat</title><style>%s</style></head><body><main><nav>%s</nav><h1>%s</h1>%s'
            '<label for="r"><b>%s</b></label><textarea id="r" dir="auto"></textarea><button id="go">%s</button><button id="cp" data-done="%s">%s</button><p class="note">%s</p><script>%s</script></main></body></html>\n'
            % (lang, "rtl" if lang == "he" else "ltr", title, CSS, langs, title, "".join("<p>%s</p>" % p for p in text), paste, go, done, copy, note, JS))
    folder = os.path.join(root, "" if lang == "en" else lang); os.makedirs(folder, exist_ok=True)
    open(os.path.join(folder, "report.html"), "w", encoding="utf-8").write(page)
