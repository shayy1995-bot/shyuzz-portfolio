/* ==========================================================================
   Shyuzz Studio — shared behaviour for every page
   Cursor · mobile menu · smart header · case-study modal
   ========================================================================== */

(() => {
    const root = document.documentElement;
    const BASE = document.body.dataset.base || '';
    const PROJECTS = window.SHYUZZ_PROJECTS || {};

    const media = {
        reduce: window.matchMedia('(prefers-reduced-motion: reduce)'),
        finePointer: window.matchMedia('(hover: hover) and (pointer: fine)'),
        compact: window.matchMedia('(max-width: 768px), (max-width: 960px) and (max-height: 500px) and (hover: none)')
    };
    const reduced = () => media.reduce.matches;

    // Exposed for the page scripts (home.js / work.js)
    // Hebrew pages (/he/) read their texts from js/projects.he.js
    const HE = document.documentElement.lang === 'he';
    if (HE && window.SHYUZZ_PROJECTS_HE) {
        Object.entries(window.SHYUZZ_PROJECTS_HE).forEach(([id, t]) => {
            if (PROJECTS[id]) Object.assign(PROJECTS[id], { tag: t.tag, title: t.title, desc: t.desc });
        });
    }
    const T = (en, he) => (HE ? he : en);
    window.Shyuzz = { media, reduced, PROJECTS, BASE, HE, T };

    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    /* ---------- Custom cursor (desktop mouse only) ----------
       A dot that inverts against whatever is under it, a ring on links, and a
       labelled bubble that says what a click will do (VIEW, FLIP, SCROLL, COPY).
       The shape stretches and leans with the speed of the mouse. */
    const cursor = document.querySelector('.custom-cursor');
    if (cursor && media.finePointer.matches && !reduced() && window.gsap) {
        const label = cursor.querySelector('.cursor-text');
        const shape = cursor.querySelector('.cursor-shape');
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
        let shown = false, lastX = 0, lastY = 0, lastT = 0, stretch = 0, angle = 0;

        window.addEventListener('pointermove', e => {
            if (!shown) { gsap.set(cursor, { x: e.clientX, y: e.clientY }); gsap.to(cursor, { opacity: 1, duration: 0.3 }); shown = true; }
            moveX(e.clientX); moveY(e.clientY);
            const now = performance.now(), dt = Math.max(now - lastT, 8);
            const dx = e.clientX - lastX, dy = e.clientY - lastY;
            const speed = Math.min(Math.hypot(dx, dy) / dt, 3);
            stretch = Math.min(speed * 0.18, 0.45);
            if (speed > 0.05) angle = Math.atan2(dy, dx) * 180 / Math.PI;
            lastX = e.clientX; lastY = e.clientY; lastT = now;
        }, { passive: true });
        // ease the stretch back to a circle every frame
        gsap.ticker.add(() => {
            stretch *= 0.86;
            shape.style.transform = `rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * 0.5})`;
        });
        document.addEventListener('pointerleave', () => gsap.to(cursor, { opacity: 0, duration: 0.3 }));
        document.addEventListener('pointerenter', () => gsap.to(cursor, { opacity: 1, duration: 0.3 }));
        window.addEventListener('pointerdown', () => gsap.fromTo(shape, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'scale' }));

        // What a click will do here — event delegation covers the modal and filters too
        const labelFor = el => {
            if (!el) return null;
            const tagged = el.closest('[data-cursor]');
            if (tagged) return tagged.dataset.cursor;
            if (el.closest('.copy-chip')) return T('COPY', 'העתקה');
            if (el.closest('.fb--buttons .fb-book')) return T('FLIP', 'דפדוף');
            if (el.closest('.fb--scroll .fb-book')) return T('SCROLL', 'גלילה');
            if (el.closest('[data-project-id]')) return T('VIEW', 'צפייה');
            return null;
        };
        document.addEventListener('pointerover', e => {
            const text = labelFor(e.target);
            const link = !text && e.target.closest('a, button, select, input[type="range"]');
            cursor.classList.toggle('hovered', Boolean(text));
            cursor.classList.toggle('on-link', Boolean(link));
            if (text) label.textContent = text;
        });
    } else if (cursor) {
        cursor.remove();
    }

    /* ---------- Page transition: a pink curtain between the home page and /work ---------- */
    if (window.gsap && !reduced()) {
        const curtain = document.createElement('div');
        curtain.className = 'page-curtain';
        curtain.setAttribute('aria-hidden', 'true');
        curtain.innerHTML = '<span class="page-curtain__logo">shyuzz studio</span>';
        document.body.appendChild(curtain);
        const logo = curtain.firstElementChild;
        gsap.set(curtain, { y: 0, yPercent: 100, visibility: 'visible' });

        // Arriving from the other page: start covered, then lift away
        if (sessionStorage.getItem('shyuzz-curtain')) {
            sessionStorage.removeItem('shyuzz-curtain');
            gsap.set(curtain, { yPercent: 0 }); gsap.set(logo, { opacity: 1 });
            document.documentElement.classList.remove('curtain-arrive');
            gsap.timeline({ delay: 0.15 })
                .to(logo, { yPercent: -120, opacity: 0, duration: 0.45, ease: 'power3.in' })
                .to(curtain, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '-=0.15')
                .set(curtain, { yPercent: 100 });
        } else {
            gsap.set(curtain, { yPercent: 100 });
        }
        window.addEventListener('pageshow', e => { if (e.persisted) gsap.set(curtain, { yPercent: 100 }); });

        document.addEventListener('click', e => {
            const a = e.target.closest('a[href]');
            if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (a.target && a.target !== '_self') return;
            const url = new URL(a.href, location.href);
            if (url.origin !== location.origin || a.hasAttribute('download')) return;
            if (url.pathname === location.pathname) return; // same page (hash links scroll as usual)
            e.preventDefault();
            sessionStorage.setItem('shyuzz-curtain', '1');
            gsap.timeline({ onComplete: () => { location.href = url.href; } })
                .fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' })
                .fromTo(logo, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, '-=0.25');
        });
    }

    /* ---------- Mobile menu ---------- */
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const menu = document.querySelector('.mobile-menu-overlay');
    const menuLinks = [...document.querySelectorAll('.mobile-nav-link')];
    let menuReturnFocus = null;

    const setMenu = (open, restoreFocus = true) => {
        menuBtn.classList.toggle('active', open);
        menu.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.setAttribute('aria-hidden', String(!open));
        menu.inert = !open;

        if (open) {
            menuReturnFocus = document.activeElement;
            if (window.gsap && !reduced()) {
                gsap.fromTo(menuLinks,
                    { yPercent: 110, rotate: 4 },
                    { yPercent: 0, rotate: 0, stagger: 0.08, duration: 0.7, ease: 'expo.out', delay: 0.15 });
            }
            setTimeout(() => menuLinks[0]?.focus(), 80);
        } else if (restoreFocus) {
            menuReturnFocus?.focus?.();
        }
    };

    if (menuBtn && menu) {
        menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
        menuLinks.forEach(link => link.addEventListener('click', () => setMenu(false, false)));
        document.addEventListener('keydown', e => {
            if (!menu.classList.contains('active')) return;
            if (e.key === 'Escape') setMenu(false);
            if (e.key === 'Tab') trapFocus(e, [menuBtn, ...menuLinks]);
        });
        media.compact.addEventListener('change', e => { if (!e.matches) setMenu(false, false); });
    }

    /* ---------- Header hides on scroll down, returns on scroll up ---------- */
    const header = document.querySelector('.main-header');
    if (header) {
        let lastY = window.scrollY;
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            const hide = y > 80 && y > lastY && !document.body.classList.contains('menu-open');
            header.classList.toggle('header-hidden', hide);
            lastY = y;
        }, { passive: true });
    }

    /* ---------- Case-study modal ---------- */
    const modal = document.getElementById('project-modal');
    const scroller = modal?.querySelector('.modal-scroll-container');
    const closeBtn = modal?.querySelector('.modal-close-btn');
    const gallery = document.getElementById('modal-gallery');
    let modalReturnFocus = null;
    let galleryObserver = null;
    let flipbook = null;

    const buildMedia = (item, title) => {
        const fig = document.createElement('figure');
        fig.className = 'modal-media';
        let el;
        if (typeof item === 'string') {
            el = document.createElement('img');
            el.src = encodeURI(BASE + item);
            if (window.SHYUZZ_SMALL?.has(item)) {
                el.srcset = `${encodeURI(BASE + item.replace(/\.(webp|jpe?g|png)$/i, '-1200.webp'))} 1200w, ${encodeURI(BASE + item)} 2400w`;
                el.sizes = '(max-width: 1100px) 100vw, 1000px';
            }
            el.alt = title;
            el.loading = 'lazy';
            el.decoding = 'async';
        } else {
            el = document.createElement('video');
            el.src = encodeURI(BASE + item.video) + '#t=0.1';   // shows the first frame instead of a black box while it loads
            Object.assign(el, { controls: true, muted: true, loop: true, playsInline: true, preload: 'metadata' });
        }
        fig.appendChild(el);
        return fig;
    };

    // Order for "next project": the visible cards on /work (respects filters), otherwise the data order
    const projectOrder = () => {
        const cards = [...document.querySelectorAll('.grid-item:not([hidden]) [data-project-id]')].map(a => a.dataset.projectId);
        return cards.length ? cards : Object.keys(PROJECTS);
    };
    const thumbFor = id => {
        const card = document.querySelector(`.grid-item [data-project-id="${id}"] img, .grid-item [data-project-id="${id}"] video`);
        if (card) return `<${card.tagName === 'VIDEO' ? 'video muted autoplay loop playsinline' : 'img alt=""'} src="${card.getAttribute('src')}"${card.tagName === 'VIDEO' ? '></video>' : '>'}`;
        const d = PROJECTS[id];
        const img = d.media.find(m => typeof m === 'string');
        const vid = d.media.find(m => typeof m !== 'string');
        if (img) return `<img alt="" src="${encodeURI(BASE + img)}">`;
        if (d.book) return `<img alt="" src="${encodeURI(BASE + d.book.dir + (d.book.cover || d.book.spreads[0]))}">`;
        return vid ? `<video muted autoplay loop playsinline src="${encodeURI(BASE + vid.video)}"></video>` : '';
    };
    const nextCard = id => {
        const order = projectOrder();
        const next = order[(order.indexOf(id) + 1) % order.length];
        if (!next || next === id) return null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'next-project';
        btn.innerHTML = `<span class="next-project__media">${thumbFor(next)}</span>
            <span class="next-project__text"><span class="next-project__eyebrow">${T('Next project →', 'לפרויקט הבא ←')}</span>
            <span class="next-project__title"></span><span class="next-project__tag"></span></span>`;
        btn.querySelector('.next-project__title').textContent = PROJECTS[next].title;
        btn.querySelector('.next-project__tag').textContent = PROJECTS[next].tag;
        btn.addEventListener('click', () => {
            openProject(next);
            if (document.body.dataset.base) history.replaceState(null, '', `#${next}`);
        });
        return btn;
    };

    let closing = null;
    const openProject = id => {
        const data = PROJECTS[id];
        if (!data || !modal) return;
        window.ShyuzzStats?.event('project', id, data.title);
        // opening again while the previous one is still closing: cancel that close
        if (closing) { closing.kill(); closing = null; }
        if (modal.hidden) modalReturnFocus = document.activeElement;

        document.getElementById('modal-tag').textContent = data.tag;
        document.getElementById('modal-title').textContent = data.title;
        document.getElementById('modal-desc').textContent = data.desc;
        gallery.replaceChildren(...data.media.map(item => buildMedia(item, data.title)));
        flipbook?.destroy();
        flipbook = null;
        if (data.book && window.Flipbook) {
            // Books open with a page-turning copy of the real thing
            const wrap = document.createElement('figure');
            wrap.className = 'modal-flipbook';
            const hint = document.createElement('figcaption');
            hint.className = 'fb-hint';
            hint.textContent = T('Click, swipe or use the arrows to turn the pages', 'לחצו, החליקו או השתמשו בחיצים כדי לדפדף');
            const host = document.createElement('div');
            const head = document.createElement('h3');
            head.className = 'books-title modal-flipbook__title';
            head.innerHTML = T('Turn the <em>pages</em>', 'מדפדפים <em>בעמודים</em>');
            wrap.append(head, host, hint);
            gallery.prepend(wrap);
            flipbook = window.Flipbook.create(host, data.book, { mode: 'buttons', label: data.title });
        }
        scroller.scrollTop = 0;

        // Reveal each gallery item as it scrolls into view inside the modal
        galleryObserver?.disconnect();
        galleryObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                entry.target.querySelector('video')?.play().catch(() => {});
                galleryObserver.unobserve(entry.target);
            });
        }, { root: scroller, rootMargin: '0px 0px -10% 0px' });
        gallery.querySelectorAll('.modal-media').forEach(fig => galleryObserver.observe(fig));
        const nxt = nextCard(id);
        if (nxt) gallery.appendChild(nxt);

        document.body.classList.add('modal-open');
        modal.hidden = false;
        modal.setAttribute('aria-hidden', 'false');
        closeBtn.focus({ preventScroll: true });

        if (window.gsap && !reduced()) {
            gsap.timeline()
                .fromTo(modal, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' })
                .from('.modal-header > *', { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, '-=0.3');
        }
    };

    const closeProject = () => {
        if (!modal || modal.hidden || closing) return;
        const finish = () => {
            closing = null;
            modal.hidden = true;
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            gallery.querySelectorAll('video').forEach(v => v.pause());
            flipbook?.destroy();
            flipbook = null;
            gallery.replaceChildren();
            if (location.hash) history.replaceState(null, '', location.pathname + location.search);
            modalReturnFocus?.focus?.({ preventScroll: true });
        };
        if (window.gsap && !reduced()) {
            closing = gsap.to(modal, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut', onComplete: finish });
        } else {
            finish();
        }
    };

    // Any element with data-project-id opens its case study
    document.querySelectorAll('[data-project-id]').forEach(el => {
        const id = el.dataset.projectId;
        if (!PROJECTS[id]) { el.removeAttribute('data-project-id'); return; }
        if (el.closest('[aria-hidden="true"]')) {
            el.tabIndex = -1; // decorative duplicate (marquee loop)
        } else if (el.tagName !== 'A' && el.tagName !== 'BUTTON') {
            el.setAttribute('role', 'button');
            el.tabIndex = 0;
        }
        el.setAttribute('aria-haspopup', 'dialog');
        el.addEventListener('click', e => { e.preventDefault(); openProject(id); });
        el.addEventListener('keydown', e => {
            if (el.tagName === 'A' || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            openProject(id);
        });
    });

    if (modal) {
        closeBtn.addEventListener('click', closeProject);
        document.addEventListener('keydown', e => {
            if (modal.hidden) return;
            if (e.key === 'Escape') closeProject();
            if (e.key === 'Tab') trapFocus(e, [...modal.querySelectorAll('button, a[href], video')]);
        });
    }

    window.Shyuzz.openProject = openProject;

    /* ---------- Helpers ---------- */
    function trapFocus(e, items) {
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    // Respect reduced-motion for background videos
    const syncVideos = () => document.querySelectorAll('video[autoplay]').forEach(v => {
        if (reduced()) v.pause(); else v.play().catch(() => {});
    });
    media.reduce.addEventListener('change', syncVideos);
    syncVideos();
})();
