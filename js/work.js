/* ==========================================================================
   Shyuzz Studio — /work page: filters + grid motion
   ========================================================================== */

(() => {
    const { reduced, openProject, PROJECTS } = window.Shyuzz;
    const grid = document.getElementById('portfolio-grid');
    const items = [...grid.querySelectorAll('.grid-item')];
    const category = document.getElementById('filter-category');
    const style = document.getElementById('filter-style');
    const animate = Boolean(window.gsap) && !reduced();

    const applyFilter = () => {
        const visible = items.filter(item => {
            const show = (category.value === 'all' || item.dataset.category === category.value)
                && (style.value === 'all' || item.dataset.style === style.value);
            item.hidden = !show;
            return show;
        });
        if (animate) {
            gsap.fromTo(visible, { y: 40, opacity: 0 }, { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', stagger: 0.04, duration: 0.6, ease: 'power3.out', overwrite: true });
        }
    };
    category.addEventListener('change', applyFilter);
    style.addEventListener('change', applyFilter);

    if (animate) {
        gsap.from('.portfolio-heading', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out' });
        gsap.from('.filter-group', { y: 20, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', delay: 0.3 });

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
