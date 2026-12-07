/* ==========================================================================
   Shyuzz Studio — little delights
   1. "Come back" tab title     3. Easter egg: type "shay" (or triple-tap the big title)
   2. Click stamps on empty space   4. Contact heading letters that dodge the cursor
   (The pop-art halftone hover on work cards is pure CSS.)
   ========================================================================== */

(() => {
    const BASE = document.body.dataset.base || '';
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const rand = (a, b) => a + Math.random() * (b - a);

    /* ---------- 1. Tab title misses you ---------- */
    const title = document.title;
    const lines = ['Come back, I have snacks 🍬', 'Psst… the good stuff is here 👀', 'Don’t leave me on read 💌'];
    document.addEventListener('visibilitychange', () => {
        document.title = document.hidden ? lines[Math.floor(Math.random() * lines.length)] : title;
    });

    if (reduced()) return;

    /* ---------- 2. Click stamps on empty space ---------- */
    const SHAPES = [
        { fill: '#feff00', d: 'M50 4l12 31 33 2-26 21 9 32-28-18-28 18 9-32L5 37l33-2z' },                                           // star
        { fill: '#ff66d9', d: 'M50 88S8 62 8 34C8 18 20 8 33 8c8 0 14 4 17 10 3-6 9-10 17-10 13 0 25 10 25 26 0 28-42 54-42 54z' },   // heart
        { fill: '#00e56d', d: 'M58 4L18 56h26l-8 40 46-58H54z' },                                                                     // bolt
        { fill: '#73e6f1', d: 'M50 6l9 27h29L64 50l9 28-23-17-23 17 9-28L12 33h29z' }                                                // sparkle
    ];
    const interactive = 'a, button, input, select, textarea, label, video, [data-project-id], [role="button"], .fb-book, .fb-ui, .project-modal, .mobile-menu-overlay, .copy-chip';
    document.addEventListener('click', e => {
        if (e.target.closest(interactive) || window.getSelection()?.toString()) return;
        const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const el = document.createElement('div');
        el.className = 'stamp';
        el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${s.d}" fill="${s.fill}" stroke="#020203" stroke-width="5" stroke-linejoin="round"/></svg>`;
        el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`;
        document.body.appendChild(el);
        const rot = rand(-30, 30);
        if (window.gsap) {
            gsap.timeline({ onComplete: () => el.remove() })
                .fromTo(el, { scale: 0, rotate: rot - 40 }, { scale: 1, rotate: rot, duration: 0.45, ease: 'back.out(3)' })
                .to(el, { y: -40, opacity: 0, scale: 0.7, duration: 0.6, ease: 'power2.in' }, '+=0.35');
        } else {
            setTimeout(() => el.remove(), 900);
        }
    });

    /* ---------- 3. Easter egg: a rain of objects ---------- */
    const OBJECTS = ['bus', 'rug', 'scuba', 'telma', 'gumball', 'duck'].map(n => `${BASE}assets/home/cutout-${n}.webp?v=2`);
    let raining = false;
    const rain = () => {
        if (raining) return;
        raining = true;
        const layer = document.createElement('div');
        layer.className = 'object-rain';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);
        const W = innerWidth, H = innerHeight, size = Math.max(70, Math.min(140, W / 9));
        const bodies = Array.from({ length: 22 }, (_, i) => {
            const img = new Image();
            img.src = OBJECTS[i % OBJECTS.length];
            img.style.width = `${size * rand(0.7, 1.2)}px`;
            layer.appendChild(img);
            return { img, x: rand(0, W - size), y: rand(-H * 1.4, -size), vx: rand(-60, 60), vy: rand(0, 120), r: rand(-40, 40), vr: rand(-180, 180) };
        });
        let last = performance.now(), t = 0;
        const step = now => {
            const dt = Math.min(now - last, 40) / 1000; last = now; t += dt;
            for (const b of bodies) {
                b.vy += 1400 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
                const floor = H - b.img.offsetHeight;
                if (b.y > floor) { b.y = floor; b.vy *= -0.42; b.vx *= 0.8; b.vr *= 0.6; }
                if (b.x < 0 || b.x > W - b.img.offsetWidth) b.vx *= -1;
                b.img.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.r}deg)`;
            }
            if (t < 5) requestAnimationFrame(step);
            else {
                layer.classList.add('is-leaving');
                setTimeout(() => { layer.remove(); raining = false; }, 700);
            }
        };
        requestAnimationFrame(step);
    };
    let typed = '';
    document.addEventListener('keydown', e => {
        if (e.target.closest('input, textarea, select') || e.key.length !== 1) return;
        typed = (typed + e.key.toLowerCase()).slice(-4);
        if (typed === 'shay') rain();
    });
    // phones: triple-tap the big page title
    let taps = [];
    document.querySelector('.hero-title, .portfolio-heading')?.addEventListener('click', () => {
        const now = Date.now();
        taps = taps.filter(t => now - t < 900).concat(now);
        if (taps.length >= 3) { taps = []; rain(); }
    });

    /* ---------- 4. Contact heading: letters dodge the cursor ---------- */
    const heading = document.querySelector('.contact-split-heading');
    if (heading && fine.matches && window.gsap) {
        heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
        const letters = [];
        heading.querySelectorAll('.reveal-text').forEach(line => {
            const text = line.textContent;
            line.textContent = '';
            line.setAttribute('aria-hidden', 'true');
            [...text].forEach(ch => {
                const span = document.createElement('span');
                span.className = 'dodge';
                span.textContent = ch;
                line.appendChild(span);
                if (ch.trim()) letters.push({ el: span, x: gsap.quickTo(span, 'x', { duration: 0.5, ease: 'power3.out' }), y: gsap.quickTo(span, 'y', { duration: 0.5, ease: 'power3.out' }), r: gsap.quickTo(span, 'rotate', { duration: 0.5, ease: 'power3.out' }) });
            });
        });
        const zone = heading.closest('.contact-info-column') || heading;
        zone.addEventListener('pointermove', e => {
            for (const l of letters) {
                const b = l.el.getBoundingClientRect();
                const dx = b.left + b.width / 2 - e.clientX, dy = b.top + b.height / 2 - e.clientY;
                const d = Math.hypot(dx, dy), reach = 130;
                if (d < reach) {
                    const f = (1 - d / reach) * 26;
                    l.x(dx / (d || 1) * f); l.y(dy / (d || 1) * f); l.r(dx > 0 ? f * 0.6 : -f * 0.6);
                } else { l.x(0); l.y(0); l.r(0); }
            }
        });
        zone.addEventListener('pointerleave', () => letters.forEach(l => { l.x(0); l.y(0); l.r(0); }));
    }
})();
