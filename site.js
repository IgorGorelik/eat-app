// Eat: Back in Shape. Без скрипта каждая страница читается целиком.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, move = root.classList.contains('move');
  const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  root.classList.add('js');

  // Приложение для устройства читателя; на другом компьютере остаются обе кнопки.
  // Большой планшет Android называет себя компьютером с Linux, его выдаёт палец вместо мыши.
  const ua = navigator.userAgent, pad = /Linux/.test(ua) && navigator.maxTouchPoints > 1 && matchMedia('(hover: none)').matches;
  const mine = /Android/i.test(ua) || pad ? 'android' : /iPhone|iPad|iPod|Macintosh/.test(ua) ? 'apple' : '';
  if (mine) $$('[data-for]').forEach(x => { x.hidden = x.dataset.for !== mine; });

  // Другой язык предлагаем строкой сверху, не навязываем
  const bar = $('.suggest'), langs = $$('#langs a');
  if (!keep('site-lang')) {
    const have = Object.fromEntries(langs.map(a => [a.lang, a]));
    const pick = (navigator.languages || []).map(l => /^iw/.test(l) ? 'he' : l.slice(0, 2)).find(l => have[l]);
    if (pick && pick !== root.lang) {
      const a = $('a', bar);
      a.href = have[pick].href; a.lang = pick; a.textContent = have[pick].dataset.say; a.onclick = () => keep('site-lang', pick);
      $('button', bar).onclick = () => { keep('site-lang', root.lang); bar.hidden = true; };
      bar.hidden = false;
    }
  }
  langs.forEach(a => a.addEventListener('click', () => { keep('site-lang', a.lang); if (location.hash && !/^#g\d/.test(location.hash)) a.hash = location.hash; }));

  // Меню закрывается, когда пункт ведёт на эту же страницу
  $$('#menu a').forEach(a => a.addEventListener('click', () => $('#menu').hidePopover?.()));

  // Праздники языка и страны посетителя: FestiveKit. В обычный день ничего нет, кнопки тоже.
  addEventListener('DOMContentLoaded', () => {
    const hero = $('.hero'); if (!window.Festive || !hero) return;
    const fest = Festive.start({ hero, caps: '.pill,.soonpill', words: 'h1,.say>p,.sum,.how', dark: true, page: 'main > section:not(.hero) > .in, .others > *, .foot > .in', holiday: new URLSearchParams(location.search).get('holiday') || undefined });
    if (!fest.holiday) return;
    const all = ['.top nav', '#menu'].map(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fest'; b.setAttribute('role', 'switch'); b.textContent = fest.label; b.onclick = () => { fest.toggle(); show(); }; $(s).append(b); return b; });
    const show = () => { root.classList.toggle('lit', fest.on); all.forEach(b => b.setAttribute('aria-checked', fest.on)); }; show();
  });

  // Тарелка и день
  const days = $$('.days button');
  if (days.length) {
    const num = new Intl.NumberFormat(root.lang), out = $('#kcal'); let was = JSON.parse(days[1].dataset.v)[0], turn = 0;
    const show = i => {
      const v = JSON.parse(days[i].dataset.v), my = ++turn, from = was, t0 = performance.now(); was = v[0];
      days.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      $$('.bars i').forEach((b, j) => { b.style.width = v[j + 1] / 3.4 + '%'; }); $$('.bars b').forEach((b, j) => { b.textContent = v[j + 1]; });
      $$('.food').forEach(f => { const p = JSON.parse(f.dataset.p)[i]; f.classList.toggle('off', !p); if (p) Object.assign(f.style, { left: p[0] + '%', top: p[1] + '%', width: p[2] + '%', zIndex: p[1] }); else f.style.width = 0; });
      const step = t => { if (my !== turn) return; const k = Math.min(1, Math.max(0, (t - t0) / 600)); out.textContent = num.format(Math.round(from + (v[0] - from) * k)); if (k < 1) requestAnimationFrame(step); };
      move ? requestAnimationFrame(step) : out.textContent = num.format(v[0]);
    };
    let own = false; days.forEach((b, i) => b.onclick = () => { own = true; show(i); });
    if (move) { show(0); setTimeout(() => own || show(1), 1100); }
  }

  // Фраза печатается и превращается в продукты
  let tick; const type = o => { clearInterval(tick); const s = o.dataset.s ||= o.textContent; if (!move) return; let i = 0; o.textContent = ''; tick = setInterval(() => { o.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(tick); }, 35); };
  const says = $$('.phr button'), res = $$('.res');
  res.forEach(r => { const o = $('output', r); o.dataset.s = o.textContent; });
  says.forEach(b => b.onclick = () => { res.forEach(r => { const on = r.id === b.dataset.to, o = $('output', r); r.hidden = !on; o.textContent = o.dataset.s; if (on) type(o); }); says.forEach(x => x.setAttribute('aria-pressed', x === b)); });

  const sw = $('.switch'); if (sw) sw.onclick = () => { const on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', on); $('.swap').classList.toggle('num', on); };

  if (move) {
    const see = (els, f, m) => { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); f(x.target); } }), { rootMargin: m }); els.forEach(x => io.observe(x)); };
    see($$('.rv'), x => x.classList.add('seen'), '0px 0px -10% 0px');
    see($$('.slip'), () => type($('output', $('.res:not([hidden])'))), '0px 0px -25% 0px');
    see($$('.line li'), x => setTimeout(() => x.classList.add('on'), innerWidth > 820 ? [...x.parentElement.children].indexOf(x) * 420 : 0), '0px 0px -30% 0px');
  }

  // Руководство: тарелки, затем одна глава; поиск до пункта
  const chaps = $$('.chap');
  if (chaps.length) {
    const later = 'onbeforematch' in root, box = $('#find'), found = $('.found'), list = $('ol', found), none = $('.none'), toc = $$('aside a:not(.up)');
    const low = s => s.toLocaleLowerCase(root.lang).replaceAll('ё', 'е'); let at = -1;
    const clear = () => { root.classList.remove('seek'); found.hidden = true; box.value = ''; };
    const open = c => {
      root.classList.toggle('open', !!c); c?.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
      chaps.forEach(x => { x.classList.toggle('on', x === c); if (later) x === c ? x.removeAttribute('hidden') : x.setAttribute('hidden', 'until-found'); });
      toc.forEach(a => c && a.hash.slice(1) === c.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    let ready = false;
    const go = () => {
      const x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), c = x && x.closest('.chap');
      clear(); if (x && x.id === 'more') { if (!ready) open(null); ready = true; return x.scrollIntoView(); }
      ready = true; open(c || null);
      c && c !== x && !x.matches('h2') ? x.scrollIntoView({ behavior: 'instant', block: 'start' }) : scrollTo({ top: 0, behavior: 'instant' });
    };
    const points = chaps.flatMap(c => $$('.pt', c).map(s => ({ id: s.id, where: $('h2', c).textContent, head: ($('h3', s) || $('h2', c)).textContent, body: $$('p,li', $('.tx', s)).map(p => p.textContent).join(' ') })));
    points.forEach(p => p.low = low(`${p.where} ${p.head} ${p.body}`));
    const lit = (s, words) => {
      const f = document.createDocumentFragment(), l = low(s); let i = 0;
      while (i < s.length) {
        let best = -1, len = 0;
        for (const w of words) { const k = l.indexOf(w, i); if (k >= 0 && (best < 0 || k < best)) { best = k; len = w.length; } }
        if (best < 0) break;
        const m = document.createElement('mark'); m.textContent = s.slice(best, best + len); f.append(s.slice(i, best), m); i = best + len;
      }
      f.append(s.slice(i)); return f;
    };
    const near = (s, words) => { const l = low(s), k = Math.min(...words.map(w => l.indexOf(w)).filter(k => k >= 0)); return k > 90 && k < Infinity ? '…' + s.slice(s.indexOf(' ', k - 60) + 1) : s; };
    box.addEventListener('input', () => {
      // Окончания открыты: «тренировка» находит и «тренировки»
      const words = low(box.value).split(/\s+/).filter(Boolean).map(w => w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w); at = -1;
      root.classList.toggle('seek', words.length > 0); found.hidden = !words.length;
      if (!words.length) return;
      const rate = p => words.every(w => low(p.head).includes(w)) ? 0 : words.some(w => low(p.head + p.where).includes(w)) ? 1 : 2;
      const hits = points.filter(p => words.every(w => p.low.includes(w))).sort((a, b) => rate(a) - rate(b)).slice(0, 30);
      list.replaceChildren(...hits.map(p => {
        const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small'), b = document.createElement('b'), t = document.createElement('p');
        a.href = '#' + p.id; s.textContent = p.where; b.append(lit(p.head, words)); t.append(lit(near(p.body, words), words)); if (p.where !== p.head) a.append(s); a.append(b, t);
        a.onclick = () => { if (a.hash === location.hash) go(); }; li.append(a); return li;
      }));
      none.hidden = hits.length > 0;
    });
    box.addEventListener('keydown', ev => {
      const as = $$('a', list); if (ev.isComposing) return;
      if (ev.key === 'Escape') return clear();
      if (ev.key === 'Enter') return void as[Math.max(at, 0)]?.click();
      const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!d || !as.length) return;
      ev.preventDefault(); as[at]?.classList.remove('at'); at = at < 0 && d < 0 ? as.length - 1 : (at + d + as.length) % as.length; as[at].classList.add('at'); as[at].scrollIntoView({ block: 'nearest' });
    });
    chaps.forEach(c => c.addEventListener('beforematch', () => {
      const to = document.getElementById(location.hash.slice(1)); if (to && c.contains(to)) return;
      clear(); open(c); try { history.replaceState(null, '', '#' + c.id); } catch {}
    }));
    $('aside .up').onclick = ev => { ev.preventDefault(); location.hash ? location.hash = '' : go(); };
    go(); addEventListener('hashchange', go);
  }

  // Отчёт: адрес длиннее ~6000 знаков GitHub обрежет, а кириллица и иврит занимают по шесть
  const go = $('#go'), cp = $('#cp'), r = $('#r');
  if (go) {
    go.onclick = () => { const s = [...r.value]; while (encodeURIComponent(s.join('')).length > 5500) s.length = Math.floor(s.length * .95); open('https://github.com/IgorGorelik/eat-app/issues/new?title=Problem&body=' + encodeURIComponent(s.join('')), '_blank', 'noopener'); };
    cp.onclick = async () => { try { await navigator.clipboard.writeText(r.value); } catch { r.select(); document.execCommand('copy'); } cp.textContent = cp.dataset.done; };
  }
}
