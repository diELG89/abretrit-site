/*
 * Виджет «Ближайшие мероприятия» для abretrit.ru
 * Стилистика: тёмное стекло, бирюзовый акцент #4fd1c5, лаванда #7c6af7, шрифт Inter.
 *
 * Подключение (перед закрывающим </body>, порядок важен):
 *   <script src="events-data.js"></script>
 *   <script src="events-widget.js"></script>
 *
 * Данные — в файле events-data.js. Этот файл трогать не нужно.
 */
(function () {
  'use strict';

  var CONFIG = {
    title: 'Ближайшие мероприятия',
    storageKey: 'abretrit_events_collapsed',
    zIndex: 960,
    hideWhenEmpty: true,
    refreshEveryMs: 30000
  };

  var MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

  var CSS = [
    ':host {',
    '  all: initial;',
    '  position: fixed;',
    '  right: 20px;',
    '  bottom: 20px;',
    '  z-index: ' + CONFIG.zIndex + ';',
    "  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif;",
    '  color: #f2f2f7;',
    '  line-height: 1.45;',
    '  -webkit-font-smoothing: antialiased;',
    '  text-align: left;',
    '}',
    '*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }',
    'button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }',
    'a { text-decoration: none; }',
    '.wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }',
    '.pulse {',
    '  width: 8px; height: 8px; border-radius: 50%; flex: none;',
    '  background: #4fd1c5;',
    '  box-shadow: 0 0 0 0 rgba(79,209,197,.55);',
    '  animation: ew-pulse 2.2s ease-out infinite;',
    '}',
    '@keyframes ew-pulse {',
    '  0% { box-shadow: 0 0 0 0 rgba(79,209,197,.5); }',
    '  70%, 100% { box-shadow: 0 0 0 8px rgba(79,209,197,0); }',
    '}',
    '.pill {',
    '  display: inline-flex; align-items: center; gap: 9px;',
    '  padding: 11px 16px;',
    '  border-radius: 100px;',
    '  background: rgba(10,22,40,.82);',
    '  -webkit-backdrop-filter: blur(20px) saturate(160%);',
    '  backdrop-filter: blur(20px) saturate(160%);',
    '  border: 1px solid rgba(79,209,197,.32);',
    '  box-shadow: 0 8px 28px rgba(0,0,0,.4);',
    '  font-size: 12.5px; font-weight: 600; letter-spacing: .01em;',
    '  transition: border-color .2s ease, transform .2s ease, background .2s ease;',
    '}',
    '.pill:hover {',
    '  border-color: rgba(79,209,197,.65);',
    '  background: rgba(10,22,40,.95);',
    '  transform: translateY(-1px);',
    '}',
    '.pill[hidden] { display: none; }',
    '.count {',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  min-width: 20px; height: 20px; padding: 0 6px;',
    '  border-radius: 100px;',
    '  background: rgba(79,209,197,.18);',
    '  border: 1px solid rgba(79,209,197,.38);',
    '  color: #8ee7dd;',
    '  font-size: 11px; font-weight: 700;',
    '}',
    '.panel {',
    '  width: 360px;',
    '  max-width: calc(100vw - 32px);',
    '  max-height: calc(100vh - 110px);',
    '  display: flex; flex-direction: column;',
    '  background: linear-gradient(165deg, rgba(13,26,48,.9), rgba(6,13,26,.92));',
    '  -webkit-backdrop-filter: blur(24px) saturate(170%);',
    '  backdrop-filter: blur(24px) saturate(170%);',
    '  border: 1px solid rgba(255,255,255,.15);',
    '  border-radius: 24px;',
    '  box-shadow: 0 22px 56px rgba(0,0,0,.5);',
    '  overflow: hidden;',
    '  animation: ew-in .28s cubic-bezier(.2,.7,.3,1) both;',
    '}',
    '.panel[hidden] { display: none; }',
    '@keyframes ew-in {',
    '  from { opacity: 0; transform: translateY(10px) scale(.98); }',
    '  to { opacity: 1; transform: none; }',
    '}',
    '.head {',
    '  position: relative;',
    '  display: flex; align-items: center; justify-content: space-between; gap: 10px;',
    '  padding: 15px 16px 13px;',
    '  border-bottom: 1px solid rgba(255,255,255,.08);',
    '}',
    '.head::after {',
    "  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px;",
    '  background: linear-gradient(90deg, #4fd1c5, #7c6af7, transparent);',
    '  opacity: .75;',
    '}',
    '.head-title {',
    '  display: flex; align-items: center; gap: 9px;',
    '  font-size: 11.5px; font-weight: 600; letter-spacing: .06em;',
    '  text-transform: uppercase; color: #f2f2f7;',
    '}',
    '.close {',
    '  width: 28px; height: 28px; flex: none;',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  border-radius: 50%;',
    '  border: 1px solid rgba(255,255,255,.12);',
    '  color: rgba(180,235,230,.75);',
    '  transition: background .2s ease, color .2s ease;',
    '}',
    '.close:hover { background: rgba(255,255,255,.08); color: #f2f2f7; }',
    '.close svg { width: 12px; height: 12px; display: block; }',
    '.list {',
    '  display: flex; flex-direction: column; gap: 10px;',
    '  padding: 12px;',
    '  overflow-y: auto;',
    '  overscroll-behavior: contain;',
    '}',
    '.list::-webkit-scrollbar { width: 6px; }',
    '.list::-webkit-scrollbar-thumb { background: rgba(255,255,255,.18); border-radius: 100px; }',
    '.list::-webkit-scrollbar-track { background: transparent; }',
    '.item {',
    '  display: flex; gap: 12px;',
    '  padding: 12px;',
    '  border-radius: 18px;',
    '  background: rgba(255,255,255,.05);',
    '  border: 1px solid rgba(255,255,255,.08);',
    '  transition: background .2s ease, border-color .2s ease;',
    '}',
    '.item:hover { background: rgba(255,255,255,.08); border-color: rgba(79,209,197,.3); }',
    '.badge {',
    '  flex: none; width: 52px; align-self: flex-start;',
    '  display: flex; flex-direction: column; align-items: center;',
    '  padding: 8px 4px 7px;',
    '  border-radius: 14px;',
    '  background: rgba(79,209,197,.12);',
    '  border: 1px solid rgba(79,209,197,.3);',
    '}',
    '.day { font-size: 21px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: #f2f2f7; }',
    '.month { margin-top: 2px; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: #7de3d9; }',
    '.body { min-width: 0; display: flex; flex-direction: column; gap: 3px; }',
    '.meta { font-size: 10.5px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; color: rgba(180,235,230,.55); }',
    '.title { font-size: 13.5px; font-weight: 600; line-height: 1.35; color: #f2f2f7; overflow-wrap: anywhere; }',
    '.desc {',
    '  font-size: 12px; line-height: 1.5; color: rgba(180,235,230,.75);',
    '  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical;',
    '  overflow: hidden; overflow-wrap: anywhere;',
    '}',
    '.cta {',
    '  display: inline-flex; align-items: center; gap: 5px;',
    '  margin-top: 5px; align-self: flex-start;',
    '  font-size: 11.5px; font-weight: 600; color: #4fd1c5;',
    '  transition: color .2s ease;',
    '}',
    '.cta:hover { color: #8ee7dd; }',
    '.cta .arrow { transition: transform .2s ease; }',
    '.cta:hover .arrow { transform: translateX(2px); }',
    '.pill:focus-visible, .close:focus-visible, .cta:focus-visible { outline: 2px solid #4fd1c5; outline-offset: 2px; }',
    '@media (max-width: 640px) {',
    '  :host { right: 12px; bottom: 12px; }',
    '  .panel { width: calc(100vw - 24px); max-height: calc(100vh - 90px); }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  .panel { animation: none; }',
    '  .pulse { animation: none; }',
    '  .pill, .cta, .cta .arrow { transition: none; }',
    '}'
  ].join('\n');

  var ICON_COLLAPSE =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true">' +
    '<path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ── Даты ── */

  function startOfToday() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseDate(str) {
    if (str === null || str === undefined) return null;
    var s = String(str).trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    return null;
  }

  function timeToMinutes(str) {
    var m = /^(\d{1,2})[:.](\d{2})$/.exec(String(str || '').trim());
    if (!m) return Infinity;
    return (+m[1]) * 60 + (+m[2]);
  }

  function normalize(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    list.forEach(function (raw, i) {
      if (!raw || typeof raw !== 'object') return;
      var start = parseDate(raw.date);
      if (!start || isNaN(start.getTime())) {
        if (window.console) console.warn('[events-widget] Мероприятие №' + (i + 1) + ': неверная дата "' + raw.date + '". Используйте "2027-01-15" или "15.01.2027".');
        return;
      }
      var end = raw.end ? parseDate(raw.end) : null;
      if (raw.end && (!end || isNaN(end.getTime()))) {
        if (window.console) console.warn('[events-widget] Мероприятие №' + (i + 1) + ': неверная дата окончания "' + raw.end + '", она проигнорирована.');
        end = null;
      }
      if (end && end < start) end = start;
      out.push({
        start: start,
        end: end || start,
        time: raw.time ? String(raw.time).trim() : '',
        title: raw.title ? String(raw.title).trim() : 'Мероприятие',
        description: raw.description ? String(raw.description).trim() : '',
        link: sanitizeLink(raw.link),
        linkText: raw.linkText ? String(raw.linkText).trim() : 'Записаться'
      });
    });
    out.sort(function (a, b) {
      var d = a.start - b.start;
      if (d !== 0) return d;
      return timeToMinutes(a.time) - timeToMinutes(b.time);
    });
    return out;
  }

  function sanitizeLink(link) {
    if (!link) return '';
    var s = String(link).trim();
    if (/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.slice(0, 2) === '//') return '';
    return s;
  }

  function upcoming(list, today) {
    return list.filter(function (ev) {
      return ev.end.getTime() >= today.getTime();
    });
  }

  /* ── DOM ── */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function formatMeta(ev) {
    var parts = [];
    parts.push(WEEKDAYS[ev.start.getDay()]);
    if (ev.time) parts.push(ev.time);
    if (ev.end.getTime() > ev.start.getTime()) {
      parts.push('до ' + ev.end.getDate() + ' ' + MONTHS_SHORT[ev.end.getMonth()]);
    }
    return parts.join(' · ');
  }

  function buildItem(ev) {
    var item = el('article', 'item');

    var badge = el('div', 'badge');
    badge.setAttribute('aria-hidden', 'true');
    badge.appendChild(el('span', 'day', String(ev.start.getDate())));
    badge.appendChild(el('span', 'month', MONTHS_SHORT[ev.start.getMonth()]));
    item.appendChild(badge);

    var body = el('div', 'body');
    body.appendChild(el('div', 'meta', formatMeta(ev)));
    body.appendChild(el('div', 'title', ev.title));
    if (ev.description) body.appendChild(el('p', 'desc', ev.description));

    if (ev.link) {
      var a = el('a', 'cta');
      a.href = ev.link;
      if (/^https?:\/\//i.test(ev.link)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.appendChild(el('span', '', ev.linkText));
      var arrow = el('span', 'arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      a.appendChild(arrow);
      body.appendChild(a);
    }

    item.appendChild(body);
    return item;
  }

  /* ── Виджет ── */

  function init() {
    if (document.getElementById('abretrit-events-widget')) return;

    var all = normalize(window.ABRETRIT_EVENTS);
    if (!all.length && CONFIG.hideWhenEmpty) {
      if (window.console) console.warn('[events-widget] Нет корректных мероприятий в events-data.js — виджет скрыт.');
      return;
    }

    var today = startOfToday();
    var alive = upcoming(all, today);
    if (!alive.length && CONFIG.hideWhenEmpty) return;

    var host = document.createElement('div');
    host.id = 'abretrit-events-widget';
    document.body.appendChild(host);
    var shadow = host.attachShadow({ mode: 'open' });

    var style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);

    var wrap = el('div', 'wrap');
    shadow.appendChild(wrap);

    var pill = el('button', 'pill');
    pill.type = 'button';
    pill.setAttribute('aria-expanded', 'false');
    pill.appendChild(el('span', 'pulse'));
    pill.appendChild(el('span', 'pill-text', CONFIG.title));
    var pillCount = el('span', 'count', '0');
    pill.appendChild(pillCount);
    wrap.appendChild(pill);

    var panel = el('section', 'panel');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', CONFIG.title);
    wrap.appendChild(panel);

    var head = el('header', 'head');
    var headTitle = el('div', 'head-title');
    headTitle.appendChild(el('span', 'pulse'));
    headTitle.appendChild(el('span', '', CONFIG.title));
    var headCount = el('span', 'count', '0');
    headTitle.appendChild(headCount);
    head.appendChild(headTitle);

    var closeBtn = el('button', 'close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Свернуть виджет');
    closeBtn.innerHTML = ICON_COLLAPSE;
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var listEl = el('div', 'list');
    panel.appendChild(listEl);

    /* Состояние: свёрнуто/развёрнуто */
    var open = loadOpenState();

    function loadOpenState() {
      try {
        var saved = window.localStorage.getItem(CONFIG.storageKey);
        if (saved === '1') return true;
        if (saved === '0') return false;
      } catch (e) {}
      return !isMobile();
    }

    function saveOpenState(isOpen) {
      try {
        window.localStorage.setItem(CONFIG.storageKey, isOpen ? '1' : '0');
      } catch (e) {}
    }

    function isMobile() {
      return !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
    }

    function applyOpenState() {
      panel.hidden = !open;
      pill.hidden = open;
      pill.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function setOpen(next) {
      open = !!next;
      saveOpenState(open);
      applyOpenState();
    }

    pill.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });

    /* Рендер списка */
    function render() {
      var todayNow = startOfToday();
      var current = upcoming(all, todayNow);
      if (!current.length) {
        if (CONFIG.hideWhenEmpty) {
          host.remove();
          if (timer) window.clearInterval(timer);
          return;
        }
      }
      var count = String(current.length);
      pillCount.textContent = count;
      headCount.textContent = count;
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      current.forEach(function (ev) { listEl.appendChild(buildItem(ev)); });
    }

    render();
    if (!host.isConnected) return;
    applyOpenState();

    var renderedKey = '';
    function currentKey() {
      return upcoming(all, startOfToday()).map(function (ev) { return ev.start.getTime() + '|' + ev.title; }).join(';');
    }
    renderedKey = currentKey();

    var timer = window.setInterval(function () {
      if (currentKey() !== renderedKey) {
        renderedKey = currentKey();
        render();
      }
    }, CONFIG.refreshEveryMs);
    if (timer && typeof timer.unref === 'function') timer.unref();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
