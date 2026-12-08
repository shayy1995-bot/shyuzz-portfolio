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
    const lines = document.documentElement.lang === 'he'
        ? ['חזרו, יש לי חטיפים 🍬', 'פסססט… הדברים הטובים כאן 👀', 'אל תשאירו אותי על וי כחול 💌']
        : ['Come back, I have snacks 🍬', 'Psst… the good stuff is here 👀', 'Don’t leave me on read 💌'];
    document.addEventListener('visibilitychange', () => {
        document.title = document.hidden ? lines[Math.floor(Math.random() * lines.length)] : title;
    });

    if (reduced()) return;

    /* ---------- 2. Rubber stamps: click empty space and the studio stamps it ----------
       A real ink impression — rough edges, speckled ink, slight rotation — that slams
       down, sits for a beat and fades like drying ink. */
    const INK = ['#ff66d9', '#00e56d', '#feff00', '#73e6f1'];
    const ring = (id, text) => `<defs><path id="${id}" d="M70,70 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0"/></defs>
        <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" stroke-width="4"/>
        <circle cx="70" cy="70" r="37" fill="none" stroke="currentColor" stroke-width="2.5"/>
        <text font-size="11.5" font-weight="800" letter-spacing="2.2" fill="currentColor"><textPath href="#${id}" textLength="312" lengthAdjust="spacing">${text}</textPath></text>`;
    const STAMPS = [
        id => `<svg viewBox="0 0 140 140">${ring(id, 'SHYUZZ STUDIO ✦ CERTIFIED SASSY ✦ ')}
            <text x="70" y="81" text-anchor="middle" font-size="30" font-weight="800" textLength="44" lengthAdjust="spacingAndGlyphs" fill="currentColor">SY</text></svg>`,
        id => `<svg viewBox="0 0 140 140">${ring(id, 'HANDMADE IN HAIFA ✦ WITH LOVE ✦ ')}
            <path d="M70 92S48 78 48 63c0-8 6-13 12-13 5 0 8 3 10 6 2-3 5-6 10-6 6 0 12 5 12 13 0 15-22 29-22 29z" fill="currentColor"/></svg>`,
        () => `<svg viewBox="0 0 200 92">
            <rect x="4" y="4" width="192" height="84" rx="6" fill="none" stroke="currentColor" stroke-width="5"/>
            <rect x="12" y="12" width="176" height="68" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
            <text x="100" y="53" text-anchor="middle" font-size="30" font-weight="800" textLength="150" lengthAdjust="spacingAndGlyphs" fill="currentColor">APPROVED</text>
            <text x="100" y="71" text-anchor="middle" font-size="9.5" font-weight="700" textLength="96" lengthAdjust="spacingAndGlyphs" fill="currentColor">BY SHAY YUZ</text></svg>`,
        () => `<svg viewBox="0 0 200 92">
            <rect x="4" y="4" width="192" height="84" rx="44" fill="none" stroke="currentColor" stroke-width="5"/>
            <text x="100" y="51" text-anchor="middle" font-size="28" font-weight="800" textLength="140" lengthAdjust="spacingAndGlyphs" fill="currentColor">NO FILLER</text>
            <text x="100" y="69" text-anchor="middle" font-size="9.5" font-weight="700" textLength="120" lengthAdjust="spacingAndGlyphs" fill="currentColor">✦ 100% ORIGINAL ✦</text></svg>`
    ];
    // one shared ink filter: wobbly edges + speckled coverage
    const defs = document.createElement('div');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs.innerHTML = `<svg><filter id="stamp-ink" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="warp"/>
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" result="edge"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.55" result="speck"/>
        <feComposite in="edge" in2="speck" operator="in"/></filter></svg>`;
    document.body.appendChild(defs);

    let stampN = 0;
    const interactive = 'a, button, input, select, textarea, label, video, [data-project-id], [role="button"], .fb-book, .fb-ui, .project-modal, .mobile-menu-overlay, .copy-chip';
    document.addEventListener('click', e => {
        if (e.target.closest(interactive) || window.getSelection()?.toString()) return;
        const el = document.createElement('div');
        el.className = 'stamp';
        el.setAttribute('aria-hidden', 'true');
        el.style.color = INK[stampN % INK.length];
        el.innerHTML = STAMPS[stampN % STAMPS.length](`stamp-path-${stampN}`);
        el.firstElementChild.setAttribute('filter', 'url(#stamp-ink)');
        el.classList.toggle('stamp--wide', stampN % STAMPS.length >= 2);
        stampN++;
        el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`;
        document.body.appendChild(el);
        const rot = rand(-18, 18);
        if (window.gsap) {
            gsap.timeline({ onComplete: () => el.remove() })
                .fromTo(el, { scale: 1.9, rotate: rot - 6, opacity: 0 }, { scale: 1, rotate: rot, opacity: 0.95, duration: 0.14, ease: 'power4.in' })
                .to(el, { scale: 1.04, duration: 0.06, yoyo: true, repeat: 1, ease: 'power1.out' })
                .to(el, { opacity: 0, duration: 0.9, ease: 'power2.in' }, '+=0.9');
        } else {
            setTimeout(() => el.remove(), 1500);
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
    window.ShyuzzRain = rain;
    let typed = '';
    document.addEventListener('keydown', e => {
        if (e.target.closest('input, textarea, select') || e.key.length !== 1) return;
        typed = (typed + e.key.toLowerCase()).slice(-4);
        if (typed === 'shay') { rain(); window.ShyuzzStats?.event('easter-egg', 'typed'); }
    });
    // phones: triple-tap the big page title
    let taps = [];
    document.querySelector('.hero-title, .portfolio-heading')?.addEventListener('click', () => {
        const now = Date.now();
        taps = taps.filter(t => now - t < 900).concat(now);
        if (taps.length >= 3) { taps = []; rain(); window.ShyuzzStats?.event('easter-egg', 'tapped'); }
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
            // words stay whole (they only wrap between words); letters inside them can dodge
            text.split(/(\s+)/).forEach(part => {
                if (!part) return;
                if (!part.trim()) { line.appendChild(document.createTextNode(' ')); return; }
                const word = document.createElement('span');
                word.className = 'dodge-word';
                [...part].forEach(ch => {
                    const span = document.createElement('span');
                    span.className = 'dodge';
                    span.textContent = ch;
                    word.appendChild(span);
                    letters.push({ el: span, x: gsap.quickTo(span, 'x', { duration: 0.5, ease: 'power3.out' }), y: gsap.quickTo(span, 'y', { duration: 0.5, ease: 'power3.out' }), r: gsap.quickTo(span, 'rotate', { duration: 0.5, ease: 'power3.out' }) });
                });
                line.appendChild(word);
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
