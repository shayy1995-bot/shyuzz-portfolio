/* ==========================================================================
   Shyuzz Studio Javascript - Case Studies, Modals & Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactLayoutQuery = window.matchMedia(
        '(max-width: 768px), (max-width: 960px) and (max-height: 500px) and (hover: none)'
    );
    let prefersReducedMotion = reducedMotionQuery.matches;

    // 1. Projects Database (Real local assets from assets/ folders)
    const projectsData = {
        'gil-goren': {
            tag: 'Exhibition Design • Branding',
            title: '“Can You See The Beauty” — Gil Goren',
            desc: 'Exhibition design for artist Gil Goren at the “Hermann Struck” Museum. The exhibition title, “Can You See The Beauty”, is taken from a poem by Nathan Alterman, reflecting the poetic dialogue between past and present that runs through the show. Goren’s work references the legacy of Hermann Struck in Eretz Israel while introducing a contemporary visual language defined by bold, saturated colors. Following in-depth research into the artist’s practice, the exhibition space was divided into RGB zones with an additional green axis, echoing the chromatic structure of the artworks.',
            media: [
                { type: 'image', path: 'assets/branding/“Can You See The Beauty” — Exhibition Design for Artist Gil Goren/rotator.png' },
                { type: 'image', path: 'assets/branding/“Can You See The Beauty” — Exhibition Design for Artist Gil Goren/Colbo and Yediot.jpg' },
                { type: 'image', path: 'assets/branding/“Can You See The Beauty” — Exhibition Design for Artist Gil Goren/לוגו הראית איזה יופי.png' },
                { type: 'image', path: 'assets/branding/“Can You See The Beauty” — Exhibition Design for Artist Gil Goren/לוגו הראית איזה יופי2.png' }
            ]
        },
        'red-bus': {
            tag: 'Branding • Transport Design',
            title: 'Haifa Tourism: The Red Bus Design',
            desc: 'Visual concept and detailed graphic design mapping for Haifa\'s official tourism double-decker bus, adding character and vibrant local identity to the streetscape. The wrapping layout integrates illustrative and graphic elements, showing the historical tourist attractions of the city of Haifa.',
            media: [
                { type: 'image', path: 'assets/branding/Haifa Tourism The Red Bus Design/qr sticker_Page_1_Image_0001.png' },
                { type: 'image', path: 'assets/branding/Haifa Tourism The Red Bus Design/qr sticker_Page_2_Image_0001.png' }
            ]
        },
        'branding-myself': {
            tag: 'Branding • Self-Identity',
            title: 'Branding Myself: The Difficult Client',
            desc: 'Developing a cheeky, bold, and sassy visual identity for Shyuzz Studio. Infused with neon hues, custom icons, and interactive digital layout concepts, this branding showcases the studio\'s refusal of the ordinary, turning corporate assets into visual statements.',
            media: [
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/04e3a117-75b8-497b-804b-d801a6688faa.png' },
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/17098fc3-75af-48f3-ae47-b4b0984c7085.png' },
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/4cd3f586-5cc3-41f5-965a-b4cbdc8aa031.png' },
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/58eb96eb-8e10-480d-9229-abde0d5e0b2d.png' },
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/b296aaaf-5b68-4137-ac32-71a4af69a99b.png' },
                { type: 'image', path: 'assets/branding/branding Myself The Most Difficult Client/e7184cae-b7fc-47e1-884e-caa9c4c74cb8.png' }
            ]
        },
        'garin-tzabar': {
            tag: 'Environmental Art • Mural Design',
            title: 'Garin Tzabar: Community Wall Art',
            desc: 'A large-scale public mural design created for Garin Tzabar, blending illustrative community symbols with bold graphic elements to revitalize a shared urban space. The project features hand-painted walls and interactive digital templates designed in collaboration with the community members.',
            media: [
                { type: 'image', path: 'assets/murals/Garin Tzabar | Community Wall Art/540514125_1171119641713980_4907827523360123064_n.jpg' },
                { type: 'image', path: 'assets/murals/Garin Tzabar | Community Wall Art/538530753_1171119625047315_2672241607695226882_n.jpg' },
                { type: 'image', path: 'assets/murals/Garin Tzabar | Community Wall Art/sdסופי.png' }
            ]
        },
        'papa-bakery': {
            tag: 'Mural • Commercial Spaces',
            title: 'Papa Bakery Murals',
            desc: 'Handcrafted interior mural designs created for Papa Bakery, establishing a warm, artisanal brand story through typographic painting and illustrations. Designed to draw visual interest and set an inviting, premium tone for visiting customers.',
            media: [
                { type: 'image', path: 'assets/murals/Papa Bakery/IMG_3312.jpeg' },
                { type: 'image', path: 'assets/murals/Papa Bakery/IMG_3322 Large.jpeg' },
                { type: 'image', path: 'assets/murals/Papa Bakery/image-fc8d0ba0-5e5b-4c6a-97ac-a17c7a12f967.webp' }
            ]
        },
        'pop-art': {
            tag: 'Identity • Event Branding',
            title: 'Pop Art Family Festival',
            desc: 'Visual language, logo, and marketing banner suites developed for the Pop Art Family Festival. The design incorporates high-contrast illustration style, bringing comic-style branding elements to print billboards, online banners, and spatial layouts.',
            media: [
                { type: 'image', path: 'assets/branding/Pop Art Family Festival/DL-56246 POP ART FAMILIES.png' },
                { type: 'image', path: 'assets/branding/Pop Art Family Festival/DL-56246 POP ART FAMILIES banners - Social-Cover 851-315.jpg' },
                { type: 'image', path: 'assets/branding/Pop Art Family Festival/DL-56246 POP ART FAMILIES banners - Social-Insta 1080x1920.jpg' },
                { type: 'image', path: 'assets/branding/Pop Art Family Festival/standing-billboard-template-front-shop.png' },
                { type: 'image', path: 'assets/branding/Pop Art Family Festival/סמי עופר.jpg' }
            ]
        },
        'museums-campaign': {
            tag: 'Campaign • Editorial Poster',
            title: 'Haifa Museums Campaign Series',
            desc: 'A series of high-energy exhibition promotional posters and outdoor mockups designed for Haifa Museums. This campaign uses bold, structured colorblocking and clean typography layouts to capture attention in metropolitan environments.',
            media: [
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-57304 Passover HMS Banners פלזמה 1600x916.png' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-00000 Africa Day Ad.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-55961 Beit Hahm Rottetors.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-56083 Japan Craft post.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-56083 Japan Craft post2.jpeg' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-56421 41th Film Festival Ad.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Museums Promotional Poster Series/DL-56422 Tisrei Holiday AD.jpg' }
            ]
        },
        'strange-addiction': {
            tag: 'Book & Editorial Design',
            title: '“Strange Addiction” Book Design',
            desc: 'This project hilariously unravels the tapestry of everyday addictions we all secretly nurture. As naughty as they may be, we\'ve got these tiny obsessions we wish we could bid farewell. Yet, here we are, cheers to persistently indulging in these quirks that make life amusingly unpredictable!',
            media: [
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_01.png' },
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_03.png' },
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_04.png' },
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_06.png' },
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_07.png' },
                { type: 'image', path: 'assets/books/starnge eddiction/Book_Mockup_08.png' }
            ]
        },
        'motherland': {
            tag: 'Poster Series',
            title: '“Motherland” Poster Series',
            desc: 'A conceptual set of multilingual graphic posters exploring visual tension and identity. Integrates Hebrew and English typographic hierarchies with structured vector design blocks to represent historical dialogues.',
            media: [
                { type: 'image', path: 'assets/posters/Motherland/ENGLISH POSTERS.png' },
                { type: 'image', path: 'assets/posters/Motherland/ENGLISH POSTERS2.png' },
                { type: 'image', path: 'assets/posters/Motherland/ENGLISH POSTERS3.png' },
                { type: 'image', path: 'assets/posters/Motherland/ENGLISH POSTERS5.png' },
                { type: 'image', path: 'assets/posters/Motherland/HEBREW POSTERS .png' },
                { type: 'image', path: 'assets/posters/Motherland/HEBREW POSTERS 2.png' },
                { type: 'image', path: 'assets/posters/Motherland/HEBREW POSTERS 3.png' },
                { type: 'image', path: 'assets/posters/Motherland/HEBREW POSTERS 5.png' }
            ]
        },
        'job-leap': {
            tag: 'Identity • Event Branding',
            title: 'Job Leap Conference Branding',
            desc: 'Event branding and visual design created for the Ministry of Aliyah and Integration. The conference focused on job searching and professional integration for new immigrants, connecting them with diverse industries. Designed as part of my work at “Dotan-Lidgi” Studio.',
            media: [
                { type: 'image', path: 'assets/branding/job-leap-branding/map-folded-flyer-mockup.jpg' },
                { type: 'image', path: 'assets/branding/job-leap-branding/flyer-multi-language.png' },
                { type: 'image', path: 'assets/branding/job-leap-branding/artboard-1.png' },
                { type: 'image', path: 'assets/branding/job-leap-branding/flyer-mockup.jpg' }
            ]
        },
        'bayer': {
            tag: 'Identity • Marketing Suite',
            title: 'Bayer: Annual Cycle 2026',
            desc: 'Branding campaign and marketing materials designed for Bayer\'s 2026 Annual Cycle, creating a consistent and premium visual identity for corporate communications. Developed as part of my work at “Dotan-Lidgi” Studio.',
            media: [
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-24 at 16.20.58.jpeg' },
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-24 at 16.20.59.jpeg' },
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-13 at 09.28.03.jpeg' },
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-24 at 16.22.20.jpeg' },
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-24 at 16.22.20 (1).jpeg' },
                { type: 'image', path: 'assets/branding/bayer/Annual Cycle 2026/WhatsApp Image 2026-05-24 at 16.22.20 (2).jpeg' }
            ]
        },
        'haifa-magical-summer': {
            tag: 'Identity • Campaign Design',
            title: 'Haifa Tourism: Magical Summer',
            desc: 'Visual language and marketing materials created for Haifa\'s Magical Summer campaign, inviting locals and tourists to experience the city\'s enchanting summer events. Developed as part of my work at “Dotan-Lidgi” Studio.',
            media: [
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/DL-57593 Summer 2026 - Facebook.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/DL-57593 Summer 2026 - Facebook3.png' },
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/DL-57593 Summer 2026 - Facebook6.png' },
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/ChatGPT Image Jun 30, 2026, 01_18_03 PM.png' },
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/DL-00000 Summer 2026 - Posts & Stories July 13.jpg' },
                { type: 'image', path: 'assets/branding/Haifa Tourism magical summer/DL-00000 Summer 2026 - Posts & Stories July 15.jpg' }
            ]
        }
    };

    // 2. Custom Cursor Follower
    const cursor = document.querySelector('.custom-cursor');
    const cursorText = document.querySelector('.cursor-text');
    const useCustomCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches
        && !prefersReducedMotion;

    if (cursor && cursorText && useCustomCursor) {
        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;

        document.addEventListener('mousemove', event => {
            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        const updateCursor = () => {
            cursorX += (mouseX - cursorX) * 0.15;
            cursorY += (mouseY - cursorY) * 0.15;
            gsap.set(cursor, { x: cursorX, y: cursorY });
            requestAnimationFrame(updateCursor);
        };
        requestAnimationFrame(updateCursor);

        document.querySelectorAll('a, button, .filter-btn, .project-block').forEach(element => {
            element.addEventListener('mouseenter', () => {
                cursor.classList.add('hovered');
                cursorText.innerText = element.classList.contains('project-block') ? 'VIEW' : 'GO';
                cursorText.style.color = '#0b0b0d';
            });

            element.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
        });

        document.addEventListener('mouseleave', () => {
            gsap.to(cursor, { opacity: 0, duration: 0.3 });
        });
        document.addEventListener('mouseenter', () => {
            gsap.to(cursor, { opacity: 1, duration: 0.3 });
        });
    } else if (cursor) {
        cursor.hidden = true;
    }

    // 3. Hamburger Menu Toggle (Native Scroll)
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const menuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileLinks = [...document.querySelectorAll('.mobile-nav-link')];
    let menuLastFocused = null;
    let menuFocusTimer = null;

    const setMenuState = (open, { restoreFocus = true } = {}) => {
        if (menuFocusTimer !== null) {
            window.clearTimeout(menuFocusTimer);
            menuFocusTimer = null;
        }

        menuBtn.classList.toggle('active', open);
        menuOverlay.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuOverlay.setAttribute('aria-hidden', String(!open));
        menuOverlay.inert = !open;

        if (open) {
            menuLastFocused = document.activeElement;
            document.querySelector('.main-header')?.classList.remove('header-hidden');

            if (!prefersReducedMotion) {
                gsap.fromTo(
                    mobileLinks,
                    { opacity: 0, y: 30, skewY: 5 },
                    { opacity: 1, y: 0, skewY: 0, stagger: 0.1, duration: 0.6, ease: 'power4.out', delay: 0.2 }
                );
            } else {
                gsap.set(mobileLinks, { clearProps: 'all' });
            }

            menuFocusTimer = window.setTimeout(() => {
                mobileLinks[0]?.focus();
                menuFocusTimer = null;
            }, 80);
        } else {
            gsap.set(mobileLinks, { clearProps: 'opacity,transform' });
            if (restoreFocus && menuLastFocused instanceof HTMLElement) {
                menuLastFocused.focus();
            }
        }
    };

    menuBtn.addEventListener('click', () => {
        setMenuState(!menuOverlay.classList.contains('active'));
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => setMenuState(false, { restoreFocus: false }));
    });

    document.addEventListener('keydown', event => {
        if (!menuOverlay.classList.contains('active')) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            setMenuState(false);
            return;
        }

        if (event.key !== 'Tab') return;
        const focusable = [menuBtn, ...mobileLinks];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (!compactLayoutQuery.matches && menuOverlay.classList.contains('active')) {
            setMenuState(false, { restoreFocus: false });
        }
    }, { passive: true });

    // 4. Hero Section Animations (Text & Sticker)
    const animateIfPresent = (selector, vars) => {
        if (document.querySelector(selector)) {
            gsap.from(selector, vars);
        }
    };

    animateIfPresent('.title-line', {
        yPercent: 100,
        stagger: 0.15,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.2
    });

    animateIfPresent('.hero-subtitle', {
        opacity: 0,
        y: 20,
        duration: 1,
        ease: 'power3.out',
        delay: 1
    });

    animateIfPresent('.hero-brand-sticker', {
        scale: 0.8,
        opacity: 0,
        rotation: -10,
        duration: 1.2,
        ease: 'power3.out',
        delay: 1.2
    });

    animateIfPresent('.hero-text-card', {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power3.out',
        delay: 1.4
    });

    // 5. Work Section Filtering Logic
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectBlocks = document.querySelectorAll('.project-block');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            const showExtra = (filterValue !== 'all') || (document.getElementById('toggle-projects-btn')?.classList.contains('expanded'));

            gsap.to('.portsection', {
                opacity: 0,
                y: 15,
                duration: 0.3,
                onComplete: () => {
                    projectBlocks.forEach(card => {
                        const category = card.getAttribute('data-category');
                        const panel = card.closest('.panelc');
                        const isExtra = panel && panel.classList.contains('extra-project');
                        
                        const matchesFilter = (filterValue === 'all' || category === filterValue);
                        const shouldShow = matchesFilter && (!isExtra || showExtra);
                        
                        if (shouldShow) {
                            card.classList.remove('hide');
                            if (panel) {
                                panel.classList.remove('hide');
                                if (isExtra) {
                                    panel.style.display = 'block';
                                    panel.style.opacity = '1';
                                }
                            }
                        } else {
                            card.classList.add('hide');
                            if (panel) {
                                panel.classList.add('hide');
                                if (isExtra && filterValue === 'all') {
                                    panel.style.display = 'none';
                                    panel.style.opacity = '0';
                                }
                            }
                        }
                    });
                    
                    // Re-calculate ScrollTrigger positions
                    ScrollTrigger.refresh();
                    
                    gsap.to('.portsection', {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                        ease: 'power3.out'
                    });
                }
            });
        });
    });

    // 6. No GSAP parallax on images — matching Idyllic's natural scroll behavior

    // Mask Text Reveal animations for Titles
    const revealTexts = document.querySelectorAll('.reveal-text');
    revealTexts.forEach((text) => {
        gsap.to(text, {
            y: 0,
            duration: 1.2,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: text.parentElement,
                start: 'top 88%',
                toggleActions: 'play none none none'
            }
        });
    });

    // 3D Card Hover Tilt gesture for Marquee Cutout items
    const marqueeItems = document.querySelectorAll('.image-marquee__item');
    if (useCustomCursor) marqueeItems.forEach(item => {
        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            // Get mouse position relative to center of the card
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Calculate rotational values
            const rotateX = -y * 0.12;
            const rotateY = x * 0.12;
            
            gsap.to(item, {
                rotateX: rotateX,
                rotateY: rotateY,
                translateY: -15,
                transformPerspective: 800,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto'
            });
        });
        
        item.addEventListener('mouseleave', () => {
            gsap.to(item, {
                rotateX: 0,
                rotateY: 0,
                translateY: 0,
                duration: 0.6,
                ease: 'power3.out',
                overwrite: 'auto'
            });
        });
    });

    // Story paragraphs fade & slide up on scroll (Idyllic fixed-scroll style)
    const scrollRevealBlocks = document.querySelectorAll('.scroll-reveal-block');
    scrollRevealBlocks.forEach((block) => {
        const paragraph = block.querySelector('.reveal-paragraph');
        if (paragraph) {
            gsap.fromTo(paragraph, 
                { opacity: 0.1, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: block,
                        start: 'top 85%',
                        end: 'bottom 45%',
                        scrub: true
                    }
                }
            );
        }
    });

    // Cutout marquee entry reveal
    gsap.from('.image-marquee', {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.cutout-marquee-section',
            start: 'top 75%'
        }
    });

    // Helper function to split text into individual spans for character-level animations
    const splitTextIntoChars = (element) => {
        const text = element.innerText;
        element.innerHTML = '';
        [...text].forEach(char => {
            const span = document.createElement('span');
            span.className = 'char-anim';
            if (char === ' ') {
                span.innerHTML = '&nbsp;';
            } else {
                span.innerText = char;
            }
            element.appendChild(span);
        });
    };

    // Apply Idyllic-style "MAGNIFICENT" text distortion to .magnificent-text items
    const magnificentTexts = document.querySelectorAll('.magnificent-text');
    magnificentTexts.forEach(el => {
        splitTextIntoChars(el);
        const chars = el.querySelectorAll('.char-anim');
        
        chars.forEach((char, index) => {
            // Sinusoidal wave vertical offsets (wavy initial baseline)
            const initialY = index % 2 === 0 ? -28 : 28;
            // Outward/inward rotations
            const initialRotate = index % 2 === 0 ? -16 : 16;
            
            gsap.fromTo(char, 
                {
                    scaleX: 0.12,          // Squeezed paper-thin horizontally
                    rotate: initialRotate, // Tilted
                    y: initialY,           // Alternating baseline offset
                    opacity: 0.3
                },
                {
                    scaleX: 1,             // Expanded to full width
                    rotate: 0,             // Fully upright
                    y: 0,                  // Perfectly aligned
                    opacity: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 92%',   // Animates as it scrolls into screen
                        end: 'bottom 52%', // Fully upright at 52% of viewport
                        scrub: true
                    }
                }
            );
        });
    });

    // Massive Banner Scroll Zoom Reveal (for the non-distorted baseline)
    gsap.from('.massive-text', {
        scale: 0.94,
        opacity: 0.6,
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.massive-banner-section',
            start: 'top 90%',
            end: 'bottom 55%',
            scrub: true
        }
    });

    // Mapped inner tracks for continuous slow auto-scrolling
    const marqueeLanes = document.querySelectorAll('#notgoodat .marquee-lane__inner');
    const lane1Inner = marqueeLanes[0];
    const lane2Inner = marqueeLanes[1];

    if (lane1Inner && !prefersReducedMotion) {
        gsap.to(lane1Inner, {
            xPercent: -50,
            ease: 'none',
            duration: 80, // Very slow constant auto-scroll
            repeat: -1
        });
    }

    if (lane2Inner && !prefersReducedMotion) {
        gsap.fromTo(lane2Inner, 
            { xPercent: -50 },
            {
                xPercent: 0,
                ease: 'none',
                duration: 80,
                repeat: -1
            }
        );
    }

    // Scroll-bound parallax drift on the parent containers (slowing down and adding interactivity)
    const parentLane1 = document.querySelector('#notgoodat .marquee-lane:not(.alternating)');
    const parentLane2 = document.querySelector('#notgoodat .marquee-lane.alternating');

    if (parentLane1 && !prefersReducedMotion) {
        gsap.fromTo(parentLane1, 
            { x: 180 },
            {
                x: -180,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#notgoodat',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.5 // Smooth momentum lag
                }
            }
        );
    }

    if (parentLane2 && !prefersReducedMotion) {
        gsap.fromTo(parentLane2, 
            { x: -180 },
            {
                x: 180,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#notgoodat',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.5
                }
            }
        );
    }

    // About Section paragraphs fade reveal
    gsap.from('.about-p, .skills-chips', {
        opacity: 0,
        y: 30,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.about-section',
            start: 'top 75%'
        }
    });

    // 7. Case Study Modal Popup System
    const modal = document.getElementById('project-modal');
    const modalTag = document.getElementById('modal-tag');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalGallery = document.getElementById('modal-gallery');
    const closeBtn = document.querySelector('.modal-close-btn');
    let modalLastFocused = null;

    const openCaseStudy = (projectId) => {
        const data = projectsData[projectId];
        if (!data) return;
        modalLastFocused = document.activeElement;

        // Populate header details
        modalTag.innerText = data.tag;
        modalTitle.innerText = data.title;
        modalDesc.innerText = data.desc;

        // Clear previous images and load new ones
        modalGallery.innerHTML = '';
        data.media.forEach(item => {
            if (item.type === 'image') {
                const img = document.createElement('img');
                img.src = encodeURI(item.path);
                img.alt = data.title;
                img.loading = 'lazy';
                modalGallery.appendChild(img);
            } else if (item.type === 'video') {
                const video = document.createElement('video');
                video.src = encodeURI(item.path);
                video.controls = true;
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;
                modalGallery.appendChild(video);
            }
        });

        // Block background scroll
        document.documentElement.style.overflow = 'hidden';
        document.body.classList.add('modal-open');
        modal.setAttribute('aria-hidden', 'false');

        // Animate modal open
        gsap.set(modal, { display: 'block' });
        gsap.fromTo(modal, 
            { opacity: 0, yPercent: 40 },
            {
                opacity: 1,
                yPercent: 0,
                duration: prefersReducedMotion ? 0 : 0.6,
                ease: 'power3.out'
            }
        );
        window.requestAnimationFrame(() => closeBtn.focus());
    };

    const closeCaseStudy = () => {
        gsap.to(modal, {
            opacity: 0,
            yPercent: 40,
            duration: prefersReducedMotion ? 0 : 0.4,
            ease: 'power3.in',
            onComplete: () => {
                gsap.set(modal, { display: 'none' });
                // Restore scroll
                document.documentElement.style.overflow = '';
                document.body.classList.remove('modal-open');
                modal.setAttribute('aria-hidden', 'true');
                if (modalLastFocused instanceof HTMLElement) {
                    modalLastFocused.focus();
                }
            }
        });
    };

    // Attach click events to project blocks and marquee cutout items
    const allProjectTriggers = document.querySelectorAll(
        '.project-block, .image-marquee__item:not([aria-hidden="true"])'
    );
    allProjectTriggers.forEach(block => {
        const projectId = block.getAttribute('data-project-id')
            || block.closest('[data-project-id]')?.getAttribute('data-project-id');
        if (!projectId || !projectsData[projectId]) return;

        block.setAttribute('role', 'button');
        block.setAttribute('tabindex', '0');
        block.setAttribute('aria-haspopup', 'dialog');
        block.setAttribute('aria-controls', 'project-modal');
        block.setAttribute('aria-label', `View case study: ${projectsData[projectId].title}`);

        const activateProject = () => {
            if (projectId) {
                openCaseStudy(projectId);
            }
        };

        block.addEventListener('click', activateProject);
        block.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            activateProject();
        });
    });

    closeBtn.addEventListener('click', closeCaseStudy);

    // Close on pressing Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeCaseStudy();
            return;
        }

        if (e.key === 'Tab' && modal.style.display === 'block') {
            const focusable = [...modal.querySelectorAll(
                'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])'
            )].filter(element => !element.hasAttribute('hidden'));
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last?.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first?.focus();
            }
        }
    });

    // Smart revealing header scroll handler (inspired by Idyllic)
    const header = document.querySelector('.main-header');
    if (header) {
        let lastScrollY = window.scrollY;
        const scrollThreshold = 80;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (document.body.classList.contains('menu-open')) {
                header.classList.remove('header-hidden');
                lastScrollY = currentScrollY;
                return;
            }
            
            if (currentScrollY > scrollThreshold) {
                if (currentScrollY > lastScrollY) {
                    header.classList.add('header-hidden');
                } else {
                    header.classList.remove('header-hidden');
                }
            } else {
                header.classList.remove('header-hidden');
            }
            
            lastScrollY = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    // Scroll-activated environmental background color switcher
    const panels = document.querySelectorAll('.scroll-color-panel');
    panels.forEach((panel) => {
        const bgColor = panel.getAttribute('data-bg-color');
        ScrollTrigger.create({
            trigger: panel,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => {
                document.body.style.backgroundColor = bgColor;
            },
            onEnterBack: () => {
                document.body.style.backgroundColor = bgColor;
            }
        });
    });
    // =========================================================================
    // Fixed Background "Work" Text — Idyllic Exact Scroll Gesture
    // Fades in when scroll is between .workon and .workoff thresholds
    // =========================================================================
    function check_portfolio() {
        const workon = document.querySelector('.workon');
        const workoff = document.querySelector('.workoff');
        const workText = document.querySelector('.work-background-text');
        
        if (!workon || !workoff || !workText) return;
        
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        
        const workonTop = workon.getBoundingClientRect().top + scrollTop;
        const workoffTop = workoff.getBoundingClientRect().top + scrollTop;
        
        const startThreshold = workonTop - (windowHeight / 2);
        const endThreshold = workoffTop - (windowHeight / 2);
        
        if (scrollTop > startThreshold && scrollTop < endThreshold) {
            if (workText.style.display !== 'block' && !workText.isFadingIn) {
                workText.isFadingIn = true;
                workText.isFadingOut = false;
                workText.style.display = 'block';
                gsap.to(workText, { 
                    opacity: 0.2, 
                    duration: 0.5, 
                    ease: 'power2.out', 
                    overwrite: 'auto',
                    onComplete: () => { workText.isFadingIn = false; }
                });
            }
        } else {
            if (workText.style.display !== 'none' && !workText.isFadingOut) {
                workText.isFadingOut = true;
                workText.isFadingIn = false;
                gsap.to(workText, { 
                    opacity: 0, 
                    duration: 0.4, 
                    ease: 'power2.in', 
                    overwrite: 'auto',
                    onComplete: () => {
                        workText.style.display = 'none';
                        workText.isFadingOut = false;
                    }
                });
            }
        }
    }

    window.addEventListener('scroll', check_portfolio, { passive: true });
    window.addEventListener('resize', check_portfolio, { passive: true });
    check_portfolio();
    // Matches Idyllic layout reveal with buttery smooth performance
    // =========================================================================
    document.querySelectorAll('.panelc').forEach((panel) => {
        const galleryWrap = panel.querySelector('.gallery-wrap');
        if (galleryWrap) {
            const isMobile = compactLayoutQuery.matches;
            gsap.fromTo(galleryWrap, 
                { opacity: 0, y: isMobile ? 40 : 80 },
                {
                    opacity: 1,
                    y: 0,
                    duration: isMobile ? 0.6 : 1.0,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: panel,
                        start: 'top 92%', // start reveal when panel is near bottom of viewport
                        toggleActions: 'play none none none'
                    }
                }
            );
        }
    });

    const autoplayVideos = [...document.querySelectorAll('video[autoplay]')];
    const syncMotionPreference = event => {
        prefersReducedMotion = event?.matches ?? reducedMotionQuery.matches;
        document.documentElement.classList.toggle('reduce-motion', prefersReducedMotion);

        autoplayVideos.forEach(video => {
            if (prefersReducedMotion) {
                video.pause();
            } else {
                video.play().catch(() => {});
            }
        });

        if (prefersReducedMotion) {
            gsap.set(
                '.reveal-text, .gallery-wrap, .massive-text, .char-anim, .image-marquee, .about-p, .skills-chips',
                { clearProps: 'opacity,transform' }
            );
        }
    };

    syncMotionPreference(reducedMotionQuery);
    reducedMotionQuery.addEventListener?.('change', syncMotionPreference);

    // Toggle Projects Button click handler removed — button now acts as a direct anchor link to work.html


});
