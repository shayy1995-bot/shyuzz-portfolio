/* ==========================================================================
   Shyuzz Studio — 3D flipbook
   A right-to-left (Hebrew) book: the spine sits in the middle, unread pages
   wait on the left and every leaf turns over its right edge onto the right.

   Flipbook.create(container, book, { mode: 'buttons' | 'scroll' })
     book = { dir, ratio, cover?, back?, spreads: [file, ...] }
     - spreads are full two-page images (left half | right half)
     - ratio is the width/height of a single page
   The returned object exposes go(view), setProgress(p) and destroy().
   ========================================================================== */

(() => {
    const BASE = document.body.dataset.base || '';
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HE = document.documentElement.lang === 'he';
    const url = (dir, file) => `url("${encodeURI(BASE + dir + file)}")`;

    function create(root, book, { mode = 'buttons', label = 'Book' } = {}) {
        const n = book.spreads.length;
        const hasCover = !!book.cover;
        const hasBack = !!book.back;
        // Views: 0 = closed cover, k = spread k open, n+1 = closed back cover
        const minView = hasCover ? 0 : 1;
        const maxView = hasBack ? n + 1 : n;
        const leafCount = n + 1;

        root.classList.add('fb', `fb--${mode}`);
        root.style.setProperty('--ar', (book.ratio * 2).toFixed(4));
        root.innerHTML = '';

        const stage = document.createElement('div');
        stage.className = 'fb-stage';
        const bookEl = document.createElement('div');
        bookEl.className = 'fb-book';
        bookEl.setAttribute('role', 'img');
        bookEl.setAttribute('aria-label', label);
        stage.appendChild(bookEl);
        root.appendChild(stage);

        // Faces get their image only when they are about to be seen
        const faces = []; // [{el, bg, pos}]
        const face = (side, src) => {
            const el = document.createElement('div');
            el.className = `fb-face fb-face--${side}`;
            if (src) faces.push({ el, ...src, loaded: false });
            else el.classList.add('fb-face--blank');
            const shade = document.createElement('i');
            shade.className = 'fb-shade';
            el.appendChild(shade);
            return el;
        };

        const leaves = [];
        for (let k = 0; k < leafCount; k++) {
            const leaf = document.createElement('div');
            leaf.className = 'fb-leaf';
            let front = null, back = null;
            if (k === 0) front = hasCover ? { bg: book.cover, pos: 'cover', view: 0 } : null;
            else front = { bg: book.spreads[k - 1], pos: 'left', view: k };
            if (k < n) back = { bg: book.spreads[k], pos: 'right', view: k + 1 };
            else back = hasBack ? { bg: book.back, pos: 'cover', view: n + 1 } : null;
            if (k === 0 && front) leaf.classList.add('fb-leaf--cover');
            if (k === n && back) leaf.classList.add('fb-leaf--backcover');
            leaf.append(face('front', front), face('back', back));
            bookEl.appendChild(leaf);
            leaves.push(leaf);
        }

        const loadAround = view => {
            faces.forEach(f => {
                if (f.loaded || Math.abs(f.view - view) > 2) return;
                f.el.style.backgroundImage = url(book.dir, f.bg);
                f.el.dataset.pos = f.pos;
                f.loaded = true;
            });
        };

        /* ---------- UI: arrows, counter, progress ---------- */
        let counter, bar, prevBtn, nextBtn;
        if (mode === 'buttons') {
            const ui = document.createElement('div');
            ui.className = 'fb-ui';
            ui.innerHTML = `
                <button class="fb-btn fb-btn--next" type="button" aria-label="${HE ? 'העמוד הבא' : 'Next page'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
                <span class="fb-count" aria-live="polite"></span>
                <button class="fb-btn fb-btn--prev" type="button" aria-label="${HE ? 'העמוד הקודם' : 'Previous page'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
                <input class="fb-range" type="range" min="${minView}" max="${maxView}" step="1" value="${minView}" aria-label="${HE ? 'מעבר לעמוד' : 'Jump to page'}">`;
            root.appendChild(ui);
            counter = ui.querySelector('.fb-count');
            bar = ui.querySelector('.fb-range');
            prevBtn = ui.querySelector('.fb-btn--prev');
            nextBtn = ui.querySelector('.fb-btn--next');
        }

        /* ---------- Render a (fractional) progress through the book ---------- */
        const state = { p: minView };
        const pad = v => String(v).padStart(2, '0');

        const render = () => {
            const p = state.p;
            leaves.forEach((leaf, k) => {
                const t = Math.min(Math.max(p - k, 0), 1);
                const angle = t * 180;
                // Turning leaves rise a little and bend, like real paper
                const lift = Math.sin(t * Math.PI);
                leaf.style.transform = `rotateY(${angle}deg) translateZ(${lift * 2}px) skewY(${lift * -1.5}deg)`;
                leaf.style.zIndex = t > 0.5 ? k + 1 : leafCount - k;
                leaf.style.setProperty('--shade', lift.toFixed(3));
                leaf.classList.toggle('is-turning', t > 0 && t < 1);
                // Show the right face ourselves — Safari ignores backface-visibility here
                leaf.classList.toggle('is-flipped', t > 0.5);
            });
            // A closed book sits centred; it slides over as it opens / closes
            let shift = 0;
            if (hasCover && p < 1) shift = 25 * (1 - p);
            if (hasBack && p > n) shift = -25 * (p - n);
            bookEl.style.setProperty('--shift', `${shift}%`);
            // pages still waiting on the left (none once the back cover starts to close)
            bookEl.style.setProperty('--left', Math.max(0, n - p + (hasBack ? 0 : 1)) / leafCount);
            bookEl.style.setProperty('--right', Math.max(0, p - (hasCover ? 1 : 0)) / leafCount);

            const view = Math.round(p);
            loadAround(view);
            root.classList.toggle('is-closed', (hasCover && p < 0.5) || (hasBack && p > n + 0.5));
            if (counter) {
                counter.textContent = view === 0 ? (HE ? 'כריכה' : 'Cover') : view > n ? (HE ? 'גב' : 'Back') : `${pad(view)} / ${pad(n)}`;
                if (document.activeElement !== bar) bar.value = view;
                bar.style.setProperty('--fill', `${((p - minView) / (maxView - minView)) * 100}%`);
                prevBtn.disabled = view <= minView;
                nextBtn.disabled = view >= maxView;
            }
        };

        let tween = null;
        let target = minView;
        let touched = false; // stops the "peel" hint once the visitor turns a page
        const go = view => {
            touched = true;
            target = Math.min(Math.max(view, minView), maxView);
            tween?.kill();
            if (window.gsap && !reduced()) {
                tween = gsap.to(state, { p: target, duration: 0.9 + Math.min(Math.abs(target - state.p) - 1, 3) * 0.25, ease: 'power2.inOut', onUpdate: render });
            } else {
                state.p = target;
                render();
            }
        };
        const setProgress = t => { state.p = minView + t * (maxView - minView); render(); };

        /* ---------- Input ---------- */
        const cleanups = [];
        const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };

        if (mode === 'buttons') {
            on(nextBtn, 'click', () => go(target + 1));
            // Scrub straight to any spread (long books have 100+ spreads)
            on(bar, 'input', () => { touched = true; tween?.kill(); target = +bar.value; state.p = target; render(); });
            on(prevBtn, 'click', () => go(target - 1));
            // Clicking the left page reads on, the right page goes back (RTL)
            on(bookEl, 'click', e => {
                if (moved) return;
                const r = bookEl.getBoundingClientRect();
                go(target + (e.clientX < r.left + r.width / 2 ? 1 : -1));
            });
            root.tabIndex = 0;
            on(root, 'keydown', e => {
                if (e.key === 'ArrowLeft') { go(target + 1); e.preventDefault(); }
                if (e.key === 'ArrowRight') { go(target - 1); e.preventDefault(); }
            });
            // Swipe: drag the page towards the spine to turn it
            let startX = null, startY = 0, moved = false;
            on(bookEl, 'pointerdown', e => { startX = e.clientX; startY = e.clientY; moved = false; });
            on(bookEl, 'pointermove', e => {
                if (startX !== null && Math.abs(e.clientX - startX) > 12) moved = true;
            });
            on(window, 'pointerup', e => {
                if (startX === null) return;
                const dx = e.clientX - startX, dy = e.clientY - startY;
                startX = null;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(target + (dx > 0 ? 1 : -1));
                setTimeout(() => { moved = false; }, 0);
            });
        }

        render();

        /* ---------- Hint: the next page lifts at the corner while the book waits ---------- */
        let peelTimer = null, peelIO = null;
        if (mode === 'buttons' && window.gsap && !reduced()) {
            let visible = false;
            const schedule = () => { clearTimeout(peelTimer); if (!touched) peelTimer = setTimeout(peel, 3200); };
            const peel = () => {
                if (touched) return;
                if (visible && !tween?.isActive() && target < maxView) {
                    const base = target;
                    tween = gsap.timeline({ onUpdate: render })
                        .to(state, { p: base + 0.12, duration: 0.55, ease: 'power2.out' })
                        .to(state, { p: base, duration: 0.8, ease: 'power3.inOut' });
                }
                schedule();
            };
            peelIO = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, { threshold: 0.6 });
            peelIO.observe(bookEl);
            on(bookEl, 'pointerdown', () => { touched = true; });
        }

        return {
            go, setProgress,
            get view() { return target; },
            destroy() { tween?.kill(); clearTimeout(peelTimer); peelIO?.disconnect(); cleanups.forEach(fn => fn()); root.innerHTML = ''; }
        };
    }

    window.Flipbook = { create };

    /* ---------- Home: "Turn the pages" — scroll through a book ---------- */
    const section = document.getElementById('books');
    const PROJECTS = window.SHYUZZ_PROJECTS || {};
    if (!section) return;

    const stage = section.querySelector('.books-stage');
    const tabs = [...section.querySelectorAll('.books-tab')];
    const openBtn = section.querySelector('.books-open');
    const progressBar = section.querySelector('.books-progress i');
    const scrollDriven = !!(window.gsap && window.ScrollTrigger) && !reduced();
    if (!scrollDriven) section.classList.add('is-static');

    let current = null, fb = null, t = 0, st = null, proxy = null;
    const show = id => {
        const data = PROJECTS[id];
        if (!data?.book) return;
        current = id;
        tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.book === id)));
        fb?.destroy();
        const host = document.createElement('div');
        stage.replaceChildren(host);
        let book = data.book;
        if (scrollDriven && book.spreads.length > 14) {
            const n = book.spreads.length, picks = [];
            for (let i = 0; i < 14; i++) picks.push(book.spreads[Math.round(i * (n - 1) / 13)]);
            book = { ...book, spreads: picks };
        }
        fb = create(host, book, { mode: scrollDriven ? 'scroll' : 'buttons', label: data.title });
        if (scrollDriven) fb.setProgress(t);
        if (window.gsap && !reduced()) gsap.fromTo(host, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
    };

    // Picking a book always opens it from the cover, not where the previous book was left
    const restart = id => {
        if (scrollDriven && st) {
            gsap.killTweensOf(proxy);
            proxy.t = 0; t = 0;
            // jump to the start of the pinned section; the pinned view looks the same, only the book resets
            if (st.progress > 0) window.scrollTo({ top: st.start, behavior: 'instant' });
        }
        show(id);
    };
    tabs.forEach(b => b.addEventListener('click', () => b.dataset.book !== current && restart(b.dataset.book)));
    openBtn.addEventListener('click', () => window.Shyuzz?.openProject?.(current));
    show(tabs[0].dataset.book);

    if (scrollDriven) {
        gsap.registerPlugin(ScrollTrigger);
        proxy = { t: 0 };
        const smooth = gsap.quickTo(proxy, 't', {
            duration: 0.6, ease: 'power2.out',
            onUpdate: () => { t = proxy.t; fb?.setProgress(t); }
        });
        st = ScrollTrigger.create({
            trigger: section, start: 'top top', end: 'bottom bottom',
            pin: section.querySelector('.books-sticky'), pinSpacing: false,
            onUpdate: self => {
                // hold the closed book for a beat at both ends
                const p = Math.min(Math.max((self.progress - 0.06) / 0.86, 0), 1);
                smooth(p);
                progressBar.style.transform = `scaleX(${self.progress})`;
            }
        });
    }
})();
