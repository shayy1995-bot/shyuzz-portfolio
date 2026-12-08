/* Shyuzz Studio — private stats.
   Sends anonymous page views and a few clicks to Shay's own Google Sheet (Apps Script web app).
   No cookies, no IP addresses, no third parties. A per-tab session id lives in sessionStorage only.
   To stop counting your own visits on a device, open the site once with ?notrack (?track turns it back on). */
(() => {
    const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyULmyA6TWp0mr9ZCOvtlHJI4I-CO3jGYSpsjWWM-eU6kA9SqsxkUDO2Q5jsJtBWuCN/exec';
    const noop = { event() {} };
    window.ShyuzzStats = noop;
    try {
        const q = new URLSearchParams(location.search);
        if (q.has('notrack')) localStorage.setItem('shyuzz-notrack', '1');
        if (q.has('track')) localStorage.removeItem('shyuzz-notrack');
        if (localStorage.getItem('shyuzz-notrack')) return;
    } catch (e) { /* storage blocked: just count */ }
    if (!/^https:\/\/script\.google\.com\//.test(ENDPOINT)) return;
    if (!/(^|\.)shyuzzstudio\.com$/.test(location.hostname) || navigator.webdriver) return;

    let sid = '';
    try { sid = sessionStorage.getItem('shyuzz-s') || ''; if (!sid) { sid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('shyuzz-s', sid); } } catch (e) { sid = Math.random().toString(36).slice(2, 12); }
    const w = window.innerWidth;
    const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    const device = coarse ? (w < 768 ? 'mobile' : 'tablet') : (w < 600 ? 'mobile' : 'desktop');
    let ref = '';
    try { const r = document.referrer && new URL(document.referrer); if (r && r.hostname !== location.hostname) ref = r.hostname; } catch (e) {}
    const is404 = !!document.querySelector('.lost__title');
    const base = {
        h: location.hostname, p: is404 ? '/404' : location.pathname, l: document.documentElement.lang === 'he' ? 'he' : 'en',
        dv: device, w, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), s: sid,
        u: (() => { try { return new URLSearchParams(location.search).get('utm_source') || ''; } catch (e) { return ''; } })()
    };
    const send = d => {
        const body = JSON.stringify(Object.assign({}, base, d));
        try { fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }); }
        catch (e) { try { navigator.sendBeacon(ENDPOINT, body); } catch (_) {} }
    };
    send({ t: 'pageview', r: ref, x: is404 ? location.pathname : '' });
    window.ShyuzzStats = { event: (name, label, detail) => send({ t: 'event', n: name, d: label || '', x: detail || '' }) };

    // clicks worth knowing about
    document.addEventListener('click', e => {
        const el = e.target.closest('a, button');
        if (!el) return;
        const href = el.getAttribute('href') || '';
        const ev = window.ShyuzzStats.event;
        if (/wa\.me|whatsapp/.test(href)) ev('whatsapp');
        else if (href.startsWith('mailto:')) ev('email');
        else if (/instagram\.com/.test(href)) ev('instagram');
        else if (/facebook\.com/.test(href)) ev('facebook');
        else if (el.matches('.lang-switch, .mobile-lang')) ev('lang-switch', el.getAttribute('hreflang') || '');
        else if (el.matches('.copy-chip')) ev('copy-email');
        else if (el.matches('.books-tab')) ev('book', el.textContent.trim());
        else if (/dont-click-this/.test(href)) ev('secret-link');
    }, { capture: true, passive: true });
})();
