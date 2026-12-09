/* ==========================================================================
   Shyuzz Studio — /work page
   Filters (cards reshuffle with GSAP Flip) · grid / list view · hover preview
   that flips through each project's mockups · "Surprise me" · deep links
   ========================================================================== */

(() => {
    const { reduced, openProject, PROJECTS, BASE } = window.Shyuzz;
    const grid = document.getElementById('portfolio-grid');
    const items = [...grid.querySelectorAll('.grid-item')];
    const category = document.getElementById('filter-category');
    const context = document.getElementById('filter-context');
    const status = document.getElementById('filter-status');
    const animate = Boolean(window.gsap) && !reduced();
    const canFlip = animate && Boolean(window.Flip);
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    if (canFlip) gsap.registerPlugin(Flip);

    const idOf = item => item.querySelector('[data-project-id]')?.dataset.projectId;
    const imagesOf = item => {
        const d = PROJECTS[idOf(item)];
        if (!d) return [];
        const list = d.media.filter(m => typeof m === 'string').map(m => encodeURI(BASE + m));
        const own = item.querySelector('img')?.getAttribute('src');
        return [...new Set([own, ...list].filter(Boolean))].slice(0, 5);
    };

    /* ---------- Filters: a project can sit in several categories ---------- */
    const matches = (item, select, key) =>
        select.value === 'all' || (item.dataset[key] || '').split(' ').includes(select.value);
    let revealed = false;
    const applyFilter = () => {
        // once the visitor filters, every card counts as revealed
        if (animate && !revealed) { gsap.set(items, { clipPath: 'none' }); revealed = true; }
        const state = canFlip ? Flip.getState(items) : null;
        const visible = items.filter(item => {
            const show = matches(item, category, 'category') && matches(item, context, 'context');
            item.hidden = !show;
            return show;
        });
        const filtered = category.value !== 'all' || context.value !== 'all';
        const HE = document.documentElement.lang === 'he';
        status.textContent = !filtered ? '' : visible.length
            ? (HE ? `${visible.length} פרויקטים` : `${visible.length} project${visible.length === 1 ? '' : 's'}`)
            : (HE ? 'עוד אין פרויקטים שמתאימים לסינון הזה — נסו שילוב אחר.' : 'No projects match these filters yet — try another combination.');
        if (canFlip) {
            Flip.from(state, {
                duration: 0.7, ease: 'power3.inOut', absolute: true, scale: true, nested: true,
                onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }),
                onLeave: els => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.45, ease: 'power2.in' }),
                onComplete: () => ScrollTrigger.refresh()
            });
        }
    };
    category.addEventListener('change', applyFilter);
    context.addEventListener('change', applyFilter);

    /* ---------- Grid / list view ---------- */
    const viewBtns = [...document.querySelectorAll('.view-btn')];
    const preview = document.createElement('div');
    preview.className = 'list-preview';
    preview.setAttribute('aria-hidden', 'true');
    preview.innerHTML = '<img alt=""><video muted loop playsinline></video>';
    document.body.appendChild(preview);
    const previewImg = preview.querySelector('img');
    const previewVid = preview.querySelector('video');
    const setView = (view, save = true) => {
        const list = view === 'list';
        viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
        const swap = () => {
            grid.classList.toggle('is-list', list);
            if (animate && !revealed) { gsap.set(items, { clipPath: 'none' }); revealed = true; }
            ScrollTrigger?.refresh?.();
        };
        if (animate) gsap.timeline().to(grid, { opacity: 0, y: 20, duration: 0.25, ease: 'power2.in', onComplete: swap }).to(grid, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
        else swap();
        if (save) try { localStorage.setItem('shyuzz-view', view); } catch (e) {}
    };
    viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    try { if (localStorage.getItem('shyuzz-view') === 'list') setView('list', false); } catch (e) {}

    // list view: the hovered row's project floats next to the cursor
    if (fine.matches && window.gsap) {
        const px = gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3.out' });
        const py = gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3.out' });
        const rot = gsap.quickTo(preview, 'rotate', { duration: 0.6, ease: 'power3.out' });
        let lastX = 0;
        grid.addEventListener('pointermove', e => {
            if (!grid.classList.contains('is-list')) return;
            px(e.clientX + 60); py(e.clientY - 250); rot(Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.6))); lastX = e.clientX;
        });
        items.forEach(item => {
            item.addEventListener('pointerenter', () => {
                if (!grid.classList.contains('is-list')) return;
                const media = item.querySelector('img, video');
                if (!media) return;
                const isVid = media.tagName === 'VIDEO';
                preview.classList.toggle('is-video', isVid);
                if (isVid) { previewVid.src = media.getAttribute('src'); previewVid.play().catch(() => {}); }
                else previewImg.src = media.getAttribute('src');
                gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
            });
            item.addEventListener('pointerleave', () => gsap.to(preview, { autoAlpha: 0, scale: 0.85, duration: 0.3 }));
        });
        gsap.set(preview, { autoAlpha: 0, scale: 0.85 });
    }

    /* ---------- Grid view: hovering a card flips through its mockups ---------- */
    const cycles = new Map();
    const startCycle = item => {
        if (cycles.has(item) || grid.classList.contains('is-list') || !animate) return;
        const srcs = imagesOf(item);
        if (srcs.length < 2) return;
        const link = item.querySelector('a');
        const layer = document.createElement('img');
        layer.className = 'cycle-img'; layer.alt = '';
        link.insertBefore(layer, link.querySelector('.name'));
        let i = 0;
        const step = () => {
            i = (i + 1) % srcs.length;
            const pre = new Image();
            pre.onload = () => {
                layer.src = srcs[i];
                gsap.fromTo(layer, { opacity: 0, scale: 1.04 }, { opacity: i === 0 ? 0 : 1, scale: 1.01, duration: 0.9, ease: 'power2.out' });
            };
            pre.src = srcs[i];
        };
        const timer = setInterval(step, 2600);   // slow enough to actually look at each mockup
        step();
        cycles.set(item, { timer, layer });
    };
    const stopCycle = item => {
        const c = cycles.get(item);
        if (!c) return;
        clearInterval(c.timer);
        gsap.to(c.layer, { opacity: 0, duration: 0.35, onComplete: () => c.layer.remove() });
        cycles.delete(item);
    };
    if (fine.matches) {
        items.forEach(item => {
            item.addEventListener('pointerenter', () => startCycle(item));
            item.addEventListener('pointerleave', () => stopCycle(item));
        });
    } else if (animate) {
        // phones: the card in the middle of the screen plays its mockups
        const io = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting ? startCycle(e.target) : stopCycle(e.target)),
            { rootMargin: '-42% 0px -42% 0px' });
        items.forEach(item => io.observe(item));
    }

    /* ---------- Surprise me ---------- */
    const surprise = document.querySelector('.surprise-btn');
    const cube = surprise?.querySelector('.cube');
    if (cube && animate) gsap.set(cube, { rotationX: -22, rotationY: 32 });
    surprise?.addEventListener('click', () => {
        const pool = items.filter(i => !i.hidden).map(idOf).filter(Boolean);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (!pick) return;
        window.ShyuzzStats?.event('dice', pick);
        const go = () => { openProject(pick); history.replaceState(null, '', `#${pick}`); };
        if (animate) {
            // roll: two-plus full turns, landing square on a random face, with a little hop
            const turn = () => 720 + 90 * Math.floor(Math.random() * 4);
            gsap.timeline({ onComplete: go })
                .to(cube, { y: -26, duration: 0.3, ease: 'power2.out' })
                .to(cube, { rotationX: `+=${turn()}`, rotationY: `+=${turn()}`, duration: 0.75, ease: 'power3.out' }, 0)
                .to(cube, { y: 0, duration: 0.45, ease: 'bounce.out' }, 0.3);
        }
        else go();
    });

    /* ---------- Entrance ---------- */
    if (animate) {
        gsap.from('.portfolio-heading', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out' });
        gsap.from('.filter-group, .work-tools', { y: 20, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.3, clearProps: 'all' });

        // Each card wipes in as it enters the viewport
        gsap.set(items, { clipPath: 'inset(100% 0% 0% 0%)' });
        ScrollTrigger.batch(items, {
            start: 'top 92%',
            once: true,
            onEnter: batch => gsap.fromTo(batch,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', stagger: 0.1, duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' })
        });
    }

    // Deep links: /work/#motherland opens that case study directly
    const openFromHash = () => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (PROJECTS[id]) openProject(id);
    };
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
})();
