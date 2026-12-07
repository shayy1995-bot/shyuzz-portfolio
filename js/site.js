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
    window.Shyuzz = { media, reduced, PROJECTS, BASE };

    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    /* ---------- Custom cursor (desktop mouse only) ---------- */
    const cursor = document.querySelector('.custom-cursor');
    if (cursor && media.finePointer.matches && !reduced() && window.gsap) {
        const label = cursor.querySelector('.cursor-text');
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });

        let shown = false;
        window.addEventListener('pointermove', e => {
            if (!shown) { gsap.set(cursor, { x: e.clientX, y: e.clientY }); gsap.to(cursor, { opacity: 1, duration: 0.3 }); shown = true; }
            moveX(e.clientX); moveY(e.clientY);
        }, { passive: true });
        document.addEventListener('pointerleave', () => gsap.to(cursor, { opacity: 0, duration: 0.3 }));
        document.addEventListener('pointerenter', () => gsap.to(cursor, { opacity: 1, duration: 0.3 }));

        // Event delegation: works for elements added later (modal, filters)
        document.addEventListener('pointerover', e => {
            const target = e.target.closest('[data-project-id], a, button, select');
            const isProject = Boolean(target?.matches('[data-project-id]'));
            cursor.classList.toggle('hovered', isProject);           // big "VIEW" bubble on projects
            cursor.classList.toggle('on-link', Boolean(target) && !isProject); // thin ring on links/buttons
            if (isProject) label.textContent = 'VIEW';
        });
    } else if (cursor) {
        cursor.remove();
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
            el.alt = title;
            el.loading = 'lazy';
            el.decoding = 'async';
        } else {
            el = document.createElement('video');
            el.src = encodeURI(BASE + item.video);
            Object.assign(el, { controls: true, muted: true, loop: true, playsInline: true, preload: 'metadata' });
        }
        fig.appendChild(el);
        return fig;
    };

    const openProject = id => {
        const data = PROJECTS[id];
        if (!data || !modal) return;
        modalReturnFocus = document.activeElement;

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
            hint.textContent = 'Click, swipe or use the arrows to turn the pages';
            const host = document.createElement('div');
            const head = document.createElement('h3');
            head.className = 'books-title modal-flipbook__title';
            head.innerHTML = 'Turn the <em>pages</em>';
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
        if (!modal || modal.hidden) return;
        const finish = () => {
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
            gsap.to(modal, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut', onComplete: finish });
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
