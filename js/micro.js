/* ==========================================================================
   Shyuzz Studio — micro-interactions (both pages)
   Small touches: scroll progress, rolling nav links, magnetic buttons,
   copy-email, back-to-top, playful hovers. All skipped for reduced motion.
   ========================================================================== */

(() => {
    const { media, reduced } = window.Shyuzz;
    const hasGsap = Boolean(window.gsap);
    const canHover = media.finePointer.matches;

    /* ---------- Scroll progress bar (top of the page) ---------- */
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    /* ---------- Back-to-top button ---------- */
    const toTop = document.createElement('button');
    toTop.className = 'to-top';
    toTop.type = 'button';
    toTop.setAttribute('aria-label', 'Back to top');
    toTop.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.append(toTop);
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }));

    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - innerHeight;
            const progress = max > 0 ? scrollY / max : 0;
            bar.style.transform = `scaleX(${progress})`;
            toTop.classList.toggle('is-visible', scrollY > innerHeight * 1.2);
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Copy email (keeps the mailto link, adds a copy chip) ---------- */
    const HEB = document.documentElement.lang === 'he';
    const COPY = HEB ? 'העתקה' : 'Copy', COPIED = HEB ? 'הועתק!' : 'Copied!';
    document.querySelectorAll('a[href^="mailto:"].contact-link-value').forEach(link => {
        const email = link.getAttribute('href').replace('mailto:', '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-chip';
        btn.innerHTML = `<span class="copy-chip__label">${COPY}</span>`;
        btn.setAttribute('aria-label', `${COPY} ${email}`);
        link.parentElement.append(btn);

        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(email);
            } catch {
                const tmp = Object.assign(document.createElement('textarea'), { value: email });
                document.body.append(tmp); tmp.select(); document.execCommand('copy'); tmp.remove();
            }
            btn.classList.add('is-done');
            btn.querySelector('.copy-chip__label').textContent = COPIED;
            if (hasGsap && !reduced()) burst(btn);
            setTimeout(() => {
                btn.classList.remove('is-done');
                btn.querySelector('.copy-chip__label').textContent = COPY;
            }, 1800);
        });
    });

    // Tiny confetti burst in brand colours
    function burst(origin) {
        const r = origin.getBoundingClientRect();
        const colors = ['#ff66d9', '#00e56d', '#feff00', '#73e6f1', '#020203'];
        for (let i = 0; i < 14; i++) {
            const dot = document.createElement('span');
            dot.className = 'confetti';
            dot.style.background = colors[i % colors.length];
            dot.style.left = `${r.left + r.width / 2}px`;
            dot.style.top = `${r.top + r.height / 2}px`;
            document.body.append(dot);
            const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
            const dist = 40 + Math.random() * 50;
            gsap.to(dot, {
                x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 20,
                rotate: Math.random() * 360, opacity: 0, scale: 0.4,
                duration: 0.8 + Math.random() * 0.4, ease: 'power3.out',
                onComplete: () => dot.remove()
            });
        }
    }

    if (!hasGsap || reduced()) return;

    /* ---------- Nav links roll to a second copy of the word on hover ---------- */
    document.querySelectorAll('.nav-link').forEach(link => {
        const text = link.textContent.trim();
        link.innerHTML = `<span class="roll" aria-hidden="true"><span>${text}</span><span>${text}</span></span><span class="sr-only">${text}</span>`;
    });

    if (canHover) {
        /* ---------- Magnetic pull on key buttons ---------- */
        document.querySelectorAll('.view-more-custom-btn, .social-links a, .to-top, .copy-chip').forEach(el => {
            const strength = el.matches('.view-more-custom-btn') ? 0.25 : 0.4;
            const grow = el.matches('.view-more-custom-btn') ? 1.06 : 1.12;
            el.addEventListener('pointerenter', () => gsap.to(el, { scale: grow, duration: 0.4, ease: 'back.out(2)' }));
            const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
            const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                x((e.clientX - r.left - r.width / 2) * strength);
                y((e.clientY - r.top - r.height / 2) * strength);
            });
            el.addEventListener('pointerleave', () => { x(0); y(0); gsap.to(el, { scale: 1, duration: 0.4 }); });
        });

        /* ---------- Devil icon does a little spin ---------- */
        const devil = document.querySelector('.mini-gif-icon');
        devil?.addEventListener('pointerenter', () => {
            gsap.fromTo(devil, { rotate: 0 }, { rotate: 360, duration: 0.8, ease: 'back.out(1.7)' });
        });

        /* ---------- Logo letters wave on hover ---------- */
        const logo = document.querySelector('.logo');
        if (logo) {
            const text = logo.textContent;
            logo.setAttribute('aria-label', text);
            logo.innerHTML = [...text].map(ch => `<span class="logo-char" aria-hidden="true">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
            const chars = logo.querySelectorAll('.logo-char');
            logo.addEventListener('pointerenter', () => {
                gsap.fromTo(chars, { y: 0 }, { y: -6, duration: 0.18, stagger: 0.03, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
            });
        }

        /* ---------- Skill chips get a random little tilt ---------- */
        document.querySelectorAll('.skill-chip').forEach(chip => {
            chip.addEventListener('pointerenter', () => gsap.to(chip, { rotate: gsap.utils.random(-6, 6), y: -3, duration: 0.3, ease: 'back.out(3)' }));
            chip.addEventListener('pointerleave', () => gsap.to(chip, { rotate: 0, y: 0, duration: 0.4 }));
        });

        /* ---------- About cards: image follows the mouse in 3D ---------- */
        document.querySelectorAll('.person').forEach(card => {
            const img = card.querySelector('.person__image');
            const rx = gsap.quickTo(img, 'rotateX', { duration: 0.5, ease: 'power3.out' });
            const ry = gsap.quickTo(img, 'rotateY', { duration: 0.5, ease: 'power3.out' });
            const tilt = gsap.getProperty(img, 'rotate');
            gsap.set(img, { transformPerspective: 600 });
            card.addEventListener('pointerenter', () => gsap.to(img, { rotate: 0, scale: 1.04, duration: 0.5, ease: 'power3.out' }));
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
                ry(((e.clientX - r.left) / r.width - 0.5) * 16);
            });
            card.addEventListener('pointerleave', () => { rx(0); ry(0); gsap.to(img, { rotate: tilt, scale: 1, duration: 0.6, ease: 'power3.out' }); });
        });

        /* ---------- Hero title leans toward the mouse ---------- */
        const hero = document.querySelector('.hero-section');
        const title = document.querySelector('.hero-title');
        if (hero && title) {
            const tx = gsap.quickTo(title, 'rotateY', { duration: 1, ease: 'power3.out' });
            const ty = gsap.quickTo(title, 'rotateX', { duration: 1, ease: 'power3.out' });
            gsap.set(title, { transformPerspective: 1200 });
            hero.addEventListener('pointermove', e => {
                tx((e.clientX / innerWidth - 0.5) * 10);
                ty(-(e.clientY / innerHeight - 0.5) * 8);
            });
            hero.addEventListener('pointerleave', () => { tx(0); ty(0); });
        }
    }

    /* ---------- Modal: reading progress line ---------- */
    const scroller = document.querySelector('.modal-scroll-container');
    if (scroller) {
        const line = document.createElement('div');
        line.className = 'modal-progress';
        line.setAttribute('aria-hidden', 'true');
        scroller.parentElement.append(line);
        scroller.addEventListener('scroll', () => {
            const max = scroller.scrollHeight - scroller.clientHeight;
            line.style.transform = `scaleX(${max > 0 ? scroller.scrollTop / max : 0})`;
        }, { passive: true });
    }
})();
