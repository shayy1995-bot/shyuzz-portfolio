/* ==========================================================================
   Shyuzz Studio — home page motion
   Everything here only runs when the visitor allows motion.
   ========================================================================== */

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

        /* ---------- 6. Script words are "written" left to right ---------- */
        gsap.utils.toArray('.magnificent-text').forEach((word, i) => {
            gsap.fromTo(word,
                { clipPath: 'inset(-30% 100% -30% -10%)', rotate: -6, y: 10 },
                {
                    clipPath: 'inset(-30% -10% -30% -10%)', rotate: 0, y: 0, duration: 1.2, ease: 'power2.inOut',
                    delay: i * 0.25,
                    scrollTrigger: { trigger: '.massive-text', start: 'top 75%' }
                });
        });
        gsap.from('.massive-text', {
            scale: 0.92, ease: 'none',
            scrollTrigger: { trigger: '.massive-banner-section', start: 'top bottom', end: 'center center', scrub: true }
        });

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
})();
