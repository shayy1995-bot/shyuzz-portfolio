/* ==========================================================================
   Shyuzz Studio — home page motion
   Everything here only runs when the visitor allows motion.
   ========================================================================== */

/* ---------- Cut-out objects: a line of text that travels around each one ----------
   Always visible (desktop and mobile). The ellipse hugs the object; the text slides
   along it, faster on hover. Runs without GSAP; static for reduced motion. */
(() => {
    const items = [...document.querySelectorAll('.image-marquee__item')];
    if (!items.length) return;
    const NS = 'http://www.w3.org/2000/svg';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rings = [];
    let uid = 0;

    const build = item => {
        const img = item.querySelector('.cutout-img');
        const label = item.querySelector('.cutout-label');
        if (!img || !label) return;
        item.querySelector('.cutout-ring')?.remove();
        const w = img.offsetWidth, h = img.offsetHeight;
        if (!w || !h) return;
        const small = innerWidth < 769;
        const pad = small ? 30 : 52, fs = small ? 10.5 : 13;
        const rx = w / 2 + pad, ry = h / 2 + pad, W = 2 * rx + 2 * fs + 8, H = 2 * ry + 2 * fs + 8;
        const cx = W / 2, cy = H / 2;
        const P = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
        // ring copy: no trailing full stops (in Hebrew they jump to the wrong end of the line)
        const clean = s => s.trim().replace(/[.。]+$/, '').toUpperCase();
        const title = clean(label.childNodes[0].textContent);
        const sub = clean(label.querySelector('span')?.textContent || '');
        const id = `ring-${uid++}`;

        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'cutout-ring'); svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
        svg.innerHTML = `<defs><path id="${id}" d="M ${cx - rx},${cy} a ${rx},${ry} 0 1,1 ${2 * rx},0 a ${rx},${ry} 0 1,1 ${-2 * rx},0"/></defs>`;
        const text = document.createElementNS(NS, 'text');
        text.setAttribute('font-size', fs);
        svg.appendChild(text);
        item.prepend(svg);
        // measure the real phrase width (fonts differ a lot between languages), then repeat it to fill the ring
        const measure = s => { text.textContent = s; const l = text.getComputedTextLength(); text.textContent = ''; return l || s.length * fs * 0.72; };
        let phrase = `${title}  ✦  ${sub}  ✦  `;
        let len = measure(phrase);
        if (len > P * 1.05) { phrase = `${title}  ✦  `; len = measure(phrase); }
        const reps = Math.max(1, Math.round(P / len));
        const paths = [0, 1].map(() => {
            const tp = document.createElementNS(NS, 'textPath');
            tp.setAttribute('href', `#${id}`);
            tp.setAttribute('textLength', P.toFixed(1)); tp.setAttribute('lengthAdjust', 'spacing');
            tp.innerHTML = phrase.repeat(reps).replace(/✦/g, '<tspan class="cutout-ring__star">✦</tspan>');
            text.appendChild(tp);
            return tp;
        });
        rings.push({ item, paths, P, offset: Math.random() * P, visible: true, fast: false });
    };

    const buildAll = () => { rings.length = 0; items.forEach(build); observe(); };
    let io;
    const observe = () => {
        io?.disconnect();
        io = new IntersectionObserver(entries => entries.forEach(e => {
            const r = rings.find(x => x.item === e.target); if (r) r.visible = e.isIntersecting;
        }), { rootMargin: '100px' });
        rings.forEach(r => io.observe(r.item));
    };
    const place = r => {
        r.paths[0].setAttribute('startOffset', r.offset.toFixed(1));
        r.paths[1].setAttribute('startOffset', (r.offset - r.P).toFixed(1));
    };

    Promise.all([document.fonts?.ready, ...items.map(it => { const im = it.querySelector('img'); return im.complete ? 0 : new Promise(res => { im.onload = im.onerror = res; }); })])
        .then(() => { buildAll(); rings.forEach(place); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { buildAll(); rings.forEach(place); }, 200); });

    items.forEach(it => {
        it.addEventListener('pointerenter', () => { const r = rings.find(x => x.item === it); if (r) r.fast = true; });
        it.addEventListener('pointerleave', () => { const r = rings.find(x => x.item === it); if (r) r.fast = false; });
    });
    if (still) return;
    // scrolling speeds the strip and its text up for a moment
    let boost = 1, lastY = scrollY;
    const track = document.querySelector('.image-marquee__track');
    addEventListener('scroll', () => { boost = Math.min(5, boost + Math.abs(scrollY - lastY) / 60); lastY = scrollY; }, { passive: true });
    let last = performance.now();
    const tick = now => {
        const dt = Math.min(now - last, 50) / 1000; last = now;
        boost += (1 - boost) * Math.min(1, dt * 2.5);
        const anim = track?.getAnimations?.()[0]; if (anim) anim.playbackRate = boost;
        for (const r of rings) {
            if (!r.visible) continue;
            r.offset = (r.offset + dt * (r.fast ? 170 : 70) * boost) % r.P;
            place(r);
        }
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
})();

(() => {
    if (!window.gsap || !window.ScrollTrigger) {
        document.documentElement.classList.remove('motion');
        return;
    }

    const mm = gsap.matchMedia();

    mm.add({
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 769px) and (hover: hover)'
    }, ({ conditions: { motion, desktop } }) => {
        if (!motion) {
            document.documentElement.classList.remove('motion');
            return;
        }

        /* ---------- 1. Hero: the two title lines close in from top & bottom ---------- */
        const heroTitle = document.querySelector('.hero-title');
        const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
        intro
            .from('.hero-video-bg', { opacity: 0, scale: 1.15, duration: 1.6, ease: 'power2.out' })
            .fromTo('.hero-line--top img', { yPercent: 50 }, { yPercent: 0, duration: 1.3 }, 0.25)
            .fromTo('.hero-line--bottom img', { yPercent: -50 }, { yPercent: 0, duration: 1.3 }, 0.25)
            .from('.main-header', { y: -40, autoAlpha: 0, duration: 1, clearProps: 'all' }, 0.9)
            .from('.top-marquee-section', { yPercent: 100, opacity: 0, duration: 0.9 }, 1);
        gsap.set(heroTitle, { autoAlpha: 1 });

        // Hero sinks back as you scroll away
        gsap.to(heroTitle, {
            yPercent: 18, scale: 0.9, opacity: 0.35, ease: 'none',
            scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true }
        });

        /* ---------- 2. Masked line reveals for headings ---------- */
        gsap.utils.toArray('.reveal-text').forEach(line => {
            gsap.from(line, {
                yPercent: 105, duration: 1.1, ease: 'expo.out',
                scrollTrigger: { trigger: line.parentElement, start: 'top 88%' }
            });
        });

        /* ---------- 3. Manifesto: words light up as you read ---------- */
        document.querySelectorAll('.reveal-paragraph').forEach(p => {
            const words = splitWords(p);
            gsap.fromTo(words, { opacity: 0.15 }, {
                opacity: 1, stagger: 0.05, ease: 'none',
                scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true }
            });
        });

        /* ---------- 4. Cut-out stickers drop in ---------- */
        gsap.from('.image-marquee__item', {
            y: 80, rotate: i => (i % 2 ? 8 : -8), opacity: 0, stagger: 0.06, duration: 0.9, ease: 'back.out(1.6)',
            scrollTrigger: { trigger: '.cutout-marquee-section', start: 'top 80%' }
        });

        if (desktop) {
            // 3D tilt that follows the mouse
            document.querySelectorAll('.image-marquee__item').forEach((item, i) => {
                const rx = gsap.quickTo(item, 'rotateX', { duration: 0.4, ease: 'power2.out' });
                const ry = gsap.quickTo(item, 'rotateY', { duration: 0.4, ease: 'power2.out' });
                gsap.set(item, { transformPerspective: 800 });
                item.addEventListener('pointermove', e => {
                    const r = item.getBoundingClientRect();
                    rx(-(e.clientY - r.top - r.height / 2) * 0.12);
                    ry((e.clientX - r.left - r.width / 2) * 0.12);
                });
                item.addEventListener('pointerenter', () => gsap.to(item, { y: -14, rotate: i % 2 ? 4 : -4, duration: 0.35 }));
                item.addEventListener('pointerleave', () => {
                    rx(0); ry(0);
                    gsap.to(item, { y: 0, rotate: 0, duration: 0.6, ease: 'power3.out' });
                });
            });
        }

        /* ---------- 5. "Things my resume omitted" — loops that react to scroll speed ---------- */
        const lanes = gsap.utils.toArray('#notgoodat .marquee-lane__inner');
        const loops = lanes.map((lane, i) => gsap.fromTo(lane,
            { xPercent: i ? -50 : 0 },
            { xPercent: i ? 0 : -50, duration: 70, ease: 'none', repeat: -1 }));

        const skewLanes = gsap.quickTo('#notgoodat .marquee-lane', 'skewX', { duration: 0.5, ease: 'power3.out' });
        ScrollTrigger.create({
            trigger: '#notgoodat', start: 'top bottom', end: 'bottom top',
            onUpdate: self => {
                const v = self.getVelocity();
                skewLanes(gsap.utils.clamp(-10, 10, v / -250));
                loops.forEach(loop => gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(v) / 300, 6), duration: 0.2, overwrite: true }));
            },
            onLeave: () => skewLanes(0),
            onLeaveBack: () => skewLanes(0)
        });
        // Ease the speed back to normal once scrolling stops
        ScrollTrigger.addEventListener('scrollEnd', () => {
            skewLanes(0);
            loops.forEach(loop => gsap.to(loop, { timeScale: 1, duration: 0.8, overwrite: true }));
        });

        /* ---------- 6. Script words keep writing themselves: write → hold → wipe → again ---------- */
        const scriptWords = gsap.utils.toArray('.magnificent-text');
        const writing = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true });
        const rtl = document.documentElement.dir === 'rtl';
        const hidden = rtl ? 'inset(-30% -10% -30% 100%)' : 'inset(-30% 100% -30% -10%)';   // ink starts on the reading side
        const wiped = rtl ? 'inset(-30% 100% -30% -10%)' : 'inset(-30% -10% -30% 100%)';
        scriptWords.forEach((word, i) => {
            const at = i * 0.35;
            writing
                .fromTo(word,
                    { clipPath: hidden, rotate: -6, y: 10 },
                    { clipPath: 'inset(-30% -10% -30% -10%)', rotate: 0, y: 0, duration: 1.2, ease: 'power2.inOut' }, at)
                // a little bounce while it sits there, like fresh ink
                .to(word, { rotate: i % 2 ? 2.5 : -2.5, scale: 1.04, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 3 }, at + 1.3)
                .to(word, { clipPath: wiped, rotate: 4, y: -6, duration: 0.8, ease: 'power2.in' }, at + 4);
        });
        ScrollTrigger.create({
            trigger: '.massive-text', start: 'top 85%', end: 'bottom 10%',
            onToggle: self => self.isActive ? writing.play() : writing.pause()
        });
        gsap.from('.massive-text', {
            scale: 0.92, ease: 'none',
            scrollTrigger: { trigger: '.massive-banner-section', start: 'top bottom', end: 'center center', scrub: true }
        });

        /* ---------- 7a. Selected work cards flip through their project's mockups ---------- */
        {
            const P = window.SHYUZZ_PROJECTS || {};
            const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
            const timers = new Map();
            const play = item => {
                if (timers.has(item)) return;
                const own = item.querySelector('img').getAttribute('src');
                const srcs = [own, ...((P[item.dataset.projectId] || {}).media || []).filter(m => typeof m === 'string').map(m => encodeURI((document.body.dataset.base || '') + m))].slice(0, 5);
                if (srcs.length < 2) return;
                const frame = item.querySelector('.work-media');
                const layer = document.createElement('img');
                layer.className = 'cycle-img'; layer.alt = '';
                frame.appendChild(layer);
                let i = 0;
                const step = () => {
                    i = (i + 1) % srcs.length;
                    const pre = new Image();
                    pre.onload = () => { layer.src = srcs[i]; gsap.fromTo(layer, { opacity: 0 }, { opacity: i === 0 ? 0 : 1, duration: 0.5 }); };
                    pre.src = srcs[i];
                };
                step();
                timers.set(item, { t: setInterval(step, 1100), layer });
            };
            const stop = item => {
                const s = timers.get(item); if (!s) return;
                clearInterval(s.t); gsap.to(s.layer, { opacity: 0, duration: 0.3, onComplete: () => s.layer.remove() }); timers.delete(item);
            };
            document.querySelectorAll('.work-item').forEach(item => {
                if (fine) { item.addEventListener('pointerenter', () => play(item)); item.addEventListener('pointerleave', () => stop(item)); }
            });
            if (!fine) {
                const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play(e.target) : stop(e.target)), { rootMargin: '-40% 0px -40% 0px' });
                document.querySelectorAll('.work-item').forEach(item => io.observe(item));
            }
        }

        /* ---------- 7. Selected work: curtain reveal + depth ---------- */
        gsap.utils.toArray('.work-item').forEach((item, i) => {
            const frame = item.querySelector('.work-media');
            const img = frame.querySelector('img');
            gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 90%' } })
                .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' })
                .from(img, { scale: 1.35, duration: 1.6, ease: 'expo.out' }, 0.1)
                .from(item.querySelector('.work-caption'), { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.7);

            if (desktop) {
                gsap.to(item, {
                    y: [-30, -80, -20, -60][i % 4], ease: 'none',
                    scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true }
                });
            }
        });

        if (desktop) {
            // Giant "Work" word fades in behind the projects and drifts sideways
            const bgWord = document.querySelector('.work-background-text');
            ScrollTrigger.create({
                trigger: '.portsection', start: 'top center', end: 'bottom center',
                onToggle: self => gsap.to(bgWord, { autoAlpha: self.isActive ? 0.2 : 0, duration: 0.5 })
            });
            gsap.fromTo(bgWord, { xPercent: 12 }, {
                xPercent: -12, ease: 'none',
                scrollTrigger: { trigger: '.portsection', start: 'top bottom', end: 'bottom top', scrub: true }
            });
        }

        gsap.fromTo('.view-more-custom-btn', { x: -120, rotate: -8, opacity: 0 }, {
            x: 0, rotate: 0, opacity: 1, duration: 1, ease: 'back.out(1.4)', clearProps: 'transform',
            scrollTrigger: { trigger: '.view-more-btn-container', start: 'top 90%' }
        });

        /* ---------- 8. About ---------- */
        gsap.from('.about-intro-wrap > *', {
            y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: '.about-intro-wrap', start: 'top 80%' }
        });
        gsap.from('.person', {
            y: 100, rotate: i => [-6, 4, -3][i % 3], opacity: 0, stagger: 0.15, duration: 1, ease: 'back.out(1.4)',
            scrollTrigger: { trigger: '.people__row', start: 'top 85%' }
        });
        gsap.fromTo('.skill-chip', { scale: 0.4, opacity: 0 }, {
            scale: 1, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'back.out(2)', clearProps: 'transform',
            scrollTrigger: { trigger: '.skills-chips', start: 'top 92%' }
        });

        /* ---------- 9. Contact ---------- */
        gsap.from('.contact-link-row', {
            x: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: '.contact-links-list', start: 'top 90%' }
        });
    });

    // Splits a paragraph into word spans; a hidden copy keeps it readable for screen readers
    function splitWords(el) {
        const text = el.textContent.trim();
        const srCopy = document.createElement('span');
        srCopy.className = 'sr-only';
        srCopy.textContent = text;
        el.replaceChildren(srCopy);
        return text.split(/\s+/).map((word, i, all) => {
            const span = document.createElement('span');
            span.className = 'word';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = word;
            el.append(span, i < all.length - 1 ? ' ' : '');
            return span;
        });
    }

    // "Partners in crime": the pink loop draws itself each time the clients section comes into view
    const partners = document.querySelector('.clients-title');
    if (partners) {
        if (!('IntersectionObserver' in window)) partners.classList.add('is-drawn');
        else new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting && e.intersectionRatio > 0.6) partners.classList.add('is-drawn');
            else if (!e.isIntersecting) partners.classList.remove('is-drawn');
        }), { threshold: [0, 0.6] }).observe(partners);
    }
})();
