/* Free campaign audit popup (Google Ads, Meta Ads, influencer marketing).
   Shows once the visitor has spent at least 12 seconds on the page AND
   scrolled 2 times (or 2 screens). Links to the Google Calendar booking page.
   Added to every page by build.py. Text lives here, in all four languages,
   because assets are not run through the translation catalogues. */
(function () {
  'use strict';

  var BOOKING_URL = 'https://calendar.app.google/R5N6rvQit2iCQBvT7';
  var MIN_MS = 12000;          // minimum time on page
  var MIN_SCROLLS = 2;         // separate scroll gestures...
  var MIN_SCREENS = 2;         // ...or this many screen heights scrolled
  var SNOOZE_DAYS = 3;         // after closing it
  var BOOKED_DAYS = 30;        // after clicking through to book
  var KEY = 'nm-audit-popup';

  var T = {
    en: { role: 'Growth strategist', title: 'Free Google, Meta & influencer marketing audit',
          body: 'Book a free call. We audit your Google Ads, Meta Ads and influencer marketing campaigns and show you where your biggest opportunities are.',
          slots: 'Limited audit slots each week', pick: 'Pick a day',
          cta: 'Book your free audit', foot: 'Booking via Google Calendar',
          close: 'Close', open: 'Book a free campaign audit' },
    fr: { role: 'Growth strategist', title: 'Audit offert de vos campagnes Google, Meta et influence',
          body: "Réservez un appel gratuit. Nous auditons vos campagnes Google Ads, Meta Ads et de marketing d'influence, et nous vous montrons où se trouvent vos plus grandes opportunités.",
          slots: "Créneaux d'audit limités chaque semaine", pick: 'Choisissez un jour',
          cta: 'Réserver mon audit gratuit', foot: 'Réservation via Google Agenda',
          close: 'Fermer', open: 'Réserver un audit de campagnes offert' },
    it: { role: 'Growth strategist', title: 'Audit gratuito delle campagne Google, Meta e influencer marketing',
          body: 'Prenota una call gratuita. Analizziamo le vostre campagne Google Ads, Meta Ads e di influencer marketing e vi mostriamo dove sono le opportunità più grandi.',
          slots: 'Slot per gli audit limitati ogni settimana', pick: 'Scegli un giorno',
          cta: "Prenota l'audit gratuito", foot: 'Prenotazione tramite Google Calendar',
          close: 'Chiudi', open: 'Prenota un audit gratuito delle campagne' },
    de: { role: 'Growth-Strategin', title: 'Kostenloses Audit Ihrer Google-, Meta- und Influencer-Kampagnen',
          body: 'Buchen Sie ein kostenloses Gespräch. Wir prüfen Ihre Google-Ads-, Meta-Ads- und Influencer-Marketing-Kampagnen und zeigen Ihnen, wo Ihre größten Chancen liegen.',
          slots: 'Begrenzte Audit-Termine pro Woche', pick: 'Tag wählen',
          cta: 'Kostenloses Audit buchen', foot: 'Buchung über Google Kalender',
          close: 'Schließen', open: 'Kostenloses Kampagnen-Audit buchen' }
  };
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  if (!T[lang]) lang = 'en';
  var t = T[lang];

  // Not on the contact page: the visitor is already there to get in touch.
  if (/\/contact\/?$/.test(location.pathname)) return;

  function store(kind) { try { return kind === 's' ? sessionStorage : localStorage; } catch (e) { return null; } }
  function get(kind, k) { var s = store(kind); try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function set(kind, k, v) { var s = store(kind); try { if (s) s.setItem(k, v); } catch (e) {} }

  // Preview for testing: add ?audit-popup to any page URL to open it at once.
  var preview = /[?&]audit-popup\b/.test(location.search);

  var until = +get('l', KEY + ':until') || 0;
  if (!preview && Date.now() < until) return;            // snoozed or already booked
  if (!preview && get('s', KEY + ':shown')) return;      // once per visit

  // ---- trigger: 12 s on page AND 2 scrolls (or 2 screens) ----
  var start = Date.now(), gestures = 0, inGesture = false, idle, shown = false, startY = window.scrollY || 0;
  function ready() {
    var far = Math.abs((window.scrollY || 0) - startY) >= MIN_SCREENS * window.innerHeight;
    return Date.now() - start >= MIN_MS && (gestures >= MIN_SCROLLS || far);
  }
  function check() { if (!shown && ready()) show(); }
  function onScroll() {
    if (!inGesture) { inGesture = true; gestures++; }
    clearTimeout(idle);
    idle = setTimeout(function () { inGesture = false; }, 250);
    check();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  var timer = setInterval(check, 1000);

  // ---- build ----
  var css =
    '.nmap{position:fixed;right:24px;bottom:24px;z-index:2147483000;font-family:var(--f-body,"Instrument Sans","Helvetica Neue",Arial,sans-serif);color:var(--ink,#0F0F0D)}' +
    '.nmap-card{width:min(380px,calc(100vw - 32px));background:var(--surface,#fff);border:1px solid var(--line,#E7DDE7);border-radius:18px;box-shadow:0 24px 60px -18px rgba(15,15,13,.35),0 4px 14px rgba(15,15,13,.08);overflow:hidden;' +
      'transform:translateY(16px) scale(.98);opacity:0;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s ease}' +
    '.nmap.is-open .nmap-card{transform:none;opacity:1}' +
    '.nmap-in{padding:22px 22px 18px}' +
    '.nmap-head{display:flex;align-items:center;gap:12px;margin-bottom:16px;padding-right:28px}' +
    '.nmap-av{position:relative;flex:none;width:46px;height:46px}' +
    '.nmap-av img{width:46px;height:46px;border-radius:50%;object-fit:cover;display:block}' +
    '.nmap-av:after{content:"";position:absolute;right:0;top:1px;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid var(--surface,#fff)}' +
    '.nmap-name{font-weight:600;font-size:16px;line-height:1.2}' +
    '.nmap-role{font-size:13.5px;color:var(--muted,#6A6470);line-height:1.3;margin-top:2px}' +
    '.nmap-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--muted,#6A6470);cursor:pointer;display:grid;place-items:center}' +
    '.nmap-x:hover{background:var(--surface-2,#F4EEF4);color:var(--ink,#0F0F0D)}' +
    '.nmap-t{margin:0 0 6px;font-family:var(--f-display,"Archivo",Arial,sans-serif);font-weight:700;font-size:19px;line-height:1.2;letter-spacing:-.01em}' +
    '.nmap-b{margin:0;font-size:14.5px;line-height:1.5;color:var(--ink-2,#3B3840)}' +
    '.nmap-slots{position:relative;margin:16px 0 14px;padding:13px 14px;border:1px solid var(--line,#E7DDE7);border-radius:12px;background:var(--paper,#FAF5FA);font-size:14px;font-weight:500;overflow:hidden}' +
    '.nmap-slots:before{content:"";position:absolute;left:0;top:0;height:4px;width:88%;border-radius:0 4px 4px 0;background:linear-gradient(90deg,var(--accent,#2F55DC),#E563B1)}' +
    '.nmap-pick{font-family:var(--f-mono,"IBM Plex Mono",monospace);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#6A6470);margin:0 0 8px}' +
    '.nmap-days{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:16px}' +
    '.nmap-day{min-height:58px;border:1px solid var(--line,#E7DDE7);border-radius:12px;background:var(--surface,#fff);color:var(--ink,#0F0F0D);font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.25;padding:6px 2px}' +
    '.nmap-day span{font-size:13px;color:var(--ink-2,#3B3840)}.nmap-day b{font-size:17px;font-weight:600}' +
    '.nmap-day:hover{border-color:var(--line-strong,#CFC3CF)}' +
    '.nmap-day[aria-pressed="true"]{border:2px solid var(--ink,#0F0F0D)}' +
    '.nmap-cta{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;background:var(--accent,#2F55DC);color:var(--accent-ink,#fff);font-weight:600;font-size:16px;text-decoration:none;transition:background .2s ease}' +
    '.nmap-cta:hover{background:var(--accent-hover,#2445BD);color:var(--accent-ink,#fff)}' +
    '.nmap-foot{border-top:1px solid var(--line,#E7DDE7);padding:11px 16px;text-align:center;font-size:12.5px;color:var(--muted,#6A6470)}' +
    '.nmap-fab{position:fixed;right:24px;bottom:24px;z-index:2147483000;width:60px;height:60px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--accent,#2F55DC);box-shadow:0 12px 30px -10px rgba(15,15,13,.45);display:grid;place-items:center;color:var(--accent-ink,#fff)}' +
    '.nmap-fab img{width:54px;height:54px;border-radius:50%;object-fit:cover;border:2px solid var(--surface,#fff)}' +
    '.nmap-x:focus-visible,.nmap-day:focus-visible,.nmap-cta:focus-visible,.nmap-fab:focus-visible{outline:2px solid var(--accent,#2F55DC);outline-offset:3px}' +
    '@media (max-width:520px){.nmap{left:12px;right:12px;bottom:12px}.nmap-card{width:auto}.nmap-fab{right:16px;bottom:16px}}' +
    '@media (prefers-reduced-motion:reduce){.nmap-card{transition:none}}';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function weekdays() {
    var out = [], d = new Date();
    d.setHours(12, 0, 0, 0);
    while (out.length < 5) {
      var w = d.getDay();
      if (w !== 0 && w !== 6) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  var root, fab;

  function build() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);

    root = el('div', 'nmap');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-labelledby', 'nmap-title');
    root.setAttribute('aria-describedby', 'nmap-desc');

    var card = el('div', 'nmap-card'), inner = el('div', 'nmap-in');

    var x = el('button', 'nmap-x'); x.type = 'button'; x.setAttribute('aria-label', t.close);
    x.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    x.addEventListener('click', function () { close(true); });

    var head = el('div', 'nmap-head'), av = el('div', 'nmap-av'), img = el('img');
    img.src = '/assets/negin-avatar.webp'; img.alt = ''; img.width = 46; img.height = 46;
    av.appendChild(img);
    var who = el('div'); who.appendChild(el('div', 'nmap-name', 'Negin Rostampour')); who.appendChild(el('div', 'nmap-role', t.role));
    head.appendChild(av); head.appendChild(who);

    var title = el('p', 'nmap-t', t.title); title.id = 'nmap-title';
    var body = el('p', 'nmap-b', t.body); body.id = 'nmap-desc';
    var slots = el('div', 'nmap-slots', t.slots);

    var pick = el('p', 'nmap-pick', t.pick);
    var days = el('div', 'nmap-days'); days.setAttribute('role', 'group'); days.setAttribute('aria-label', t.pick);
    var fmtW = new Intl.DateTimeFormat(lang, { weekday: 'short' });
    var fmtL = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' });
    weekdays().forEach(function (d, i) {
      var b = el('button', 'nmap-day'); b.type = 'button';
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', fmtL.format(d));
      var w = fmtW.format(d).replace('.', '');
      b.appendChild(el('span', '', w.charAt(0).toUpperCase() + w.slice(1)));
      b.appendChild(el('b', '', String(d.getDate())));
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(days.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      });
      days.appendChild(b);
    });

    var cta = el('a', 'nmap-cta', t.cta);
    cta.href = BOOKING_URL; cta.target = '_blank'; cta.rel = 'noopener';
    cta.addEventListener('click', function () {
      set('l', KEY + ':until', String(Date.now() + BOOKED_DAYS * 864e5));
      if (window.gtag) { try { window.gtag('event', 'audit_popup_book'); } catch (e) {} }
      setTimeout(function () { close(false); }, 300);
    });

    inner.appendChild(x); inner.appendChild(head); inner.appendChild(title); inner.appendChild(body);
    inner.appendChild(slots); inner.appendChild(pick); inner.appendChild(days); inner.appendChild(cta);
    card.appendChild(inner); card.appendChild(el('div', 'nmap-foot', t.foot));
    root.appendChild(card);
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    document.body.appendChild(root);

    fab = el('button', 'nmap-fab'); fab.type = 'button'; fab.hidden = true;
    fab.setAttribute('aria-label', t.open);
    var fimg = el('img'); fimg.src = '/assets/negin-avatar.webp'; fimg.alt = ''; fab.appendChild(fimg);
    fab.addEventListener('click', open);
    document.body.appendChild(fab);
  }

  function open() {
    if (!root) build();
    fab.hidden = true;
    root.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-open'); }); });
  }

  function close(snooze) {
    if (snooze) set('l', KEY + ':until', String(Date.now() + SNOOZE_DAYS * 864e5));
    root.classList.remove('is-open');
    setTimeout(function () { root.hidden = true; fab.hidden = false; }, 250);
  }

  function show() {
    shown = true;
    clearInterval(timer);
    window.removeEventListener('scroll', onScroll);
    set('s', KEY + ':shown', '1');
    open();
  }

  if (preview) {
    var go = function () { show(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
