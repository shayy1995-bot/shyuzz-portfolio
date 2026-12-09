#!/usr/bin/env python3
"""Build the Hebrew site (/he/ and /he/work/) from the English pages.

Run from the repo root after changing index.html or work/index.html:
    python3 tools/build_he.py
Every English string below must still exist in the source page, otherwise the
script stops and names it, so the translation never silently falls behind.
Project titles/descriptions live in js/projects.he.js.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HE_FONTS = '<link href="https://fonts.googleapis.com/css2?family=Varela+Round&family=Rubik:wght@300;400;500;700;800;900&family=Frank+Ruhl+Libre:wght@400;700&family=Playpen+Sans+Hebrew:wght@400;700;800&family=Karantina:wght@700&display=swap" rel="stylesheet">'


def projects_he():
    js = (ROOT / 'js/projects.he.js').read_text(encoding='utf8')
    out = subprocess.run(['node', '-e', 'global.window={};' + js + ';console.log(JSON.stringify(window.SHYUZZ_PROJECTS_HE))'],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def swap(html, pairs, page):
    for en, he in pairs:
        if en not in html:
            sys.exit(f'[{page}] English text not found (update tools/build_he.py): {en[:90]!r}')
        html = html.replace(en, he)
    return html


COMMON = [
    ('https://wa.me/972526502054?text=Hi%20Shay%21%20I%20saw%20your%20portfolio%20and%20I%27d%20love%20to%20talk%20about%20a%20project.', 'https://wa.me/972526502054?text=%D7%94%D7%99%D7%99%20%D7%A9%D7%99%21%20%D7%A8%D7%90%D7%99%D7%AA%D7%99%20%D7%90%D7%AA%20%D7%94%D7%90%D7%AA%D7%A8%20%D7%A9%D7%9C%D7%9A%20%D7%95%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%93%D7%91%D7%A8%20%D7%A2%D7%9C%20%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98.'),
    ('<span class="cursor-text">VIEW</span>', '<span class="cursor-text">צפייה</span>'),
    ('<html lang="en" dir="ltr">', '<html lang="he" dir="rtl">'),
    ('<a class="skip-link" href="#main">Skip to content</a>', '<a class="skip-link" href="#main">דילוג לתוכן</a>'),
    ('aria-label="Main navigation"', 'aria-label="ניווט ראשי"'),
    ('aria-label="Mobile navigation"', 'aria-label="ניווט בנייד"'),
    ('aria-label="Open menu"', 'aria-label="פתיחת תפריט"'),
    ('aria-label="Close case study"', 'aria-label="סגירת הפרויקט"'),
    ('class="mobile-nav-link">Work</a>', 'class="mobile-nav-link">עבודות</a>'),
    ('class="mobile-nav-link">About</a>', 'class="mobile-nav-link">עליי</a>'),
    ('class="mobile-nav-link">Contact</a>', 'class="mobile-nav-link">צור קשר</a>'),
]

HOME = [
    ('<title>Shay Yuz — Brand & Graphic Designer in Haifa | Shyuzz Studio</title>', '<title>שי יוז — מעצבת גרפית ומיתוג בחיפה | Shyuzz Studio</title>'),
    ('content="Shay Yuz (Shyuzz Studio) — brand &amp; graphic designer in Haifa, Israel. Bold brand identities, campaigns, book design, posters and murals."',
     'content="תיק העבודות של שי יוז, מעצבת גרפית ומיתוג מחיפה: זהויות מותג נועזות, קמפיינים, ספרים, תערוכות וציורי קיר."'),
    ('<meta property="og:title" content="Shyuzz Studio — Shay Yuz, brand &amp; graphic designer">', '<meta property="og:title" content="Shyuzz Studio — שי יוז, מעצבת גרפית ומיתוג">'),
    ('<meta name="twitter:title" content="Shyuzz Studio — Shay Yuz, brand &amp; graphic designer">', '<meta name="twitter:title" content="Shyuzz Studio — שי יוז, מעצבת גרפית ומיתוג">'),
    ('content="Bold branding, campaigns, books and murals by Shay Yuz, a brand &amp; graphic designer in Haifa."', 'content="מיתוג נועז, קמפיינים, ספרים וציורי קיר — שי יוז, מעצבת גרפית ומיתוג מחיפה."'),
    ('<meta property="og:url" content="https://shyuzzstudio.com/">', '<meta property="og:url" content="https://shyuzzstudio.com/he/">'),
    ('<link rel="canonical" href="https://shyuzzstudio.com/">', '<link rel="canonical" href="https://shyuzzstudio.com/he/">'),
    ('<a href="/" class="logo">shyuzz studio</a>', '<a href="/he/" class="logo">shyuzz studio</a>'),
    ('<a href="#work" class="nav-link">Work</a>', '<a href="#work" class="nav-link">עבודות</a>'),
    ('<a href="#about" class="nav-link">About</a>', '<a href="#about" class="nav-link">עליי</a>'),
    ('<a href="#contact" class="nav-link">Contact</a>', '<a href="#contact" class="nav-link">צור קשר</a>'),
    ('<a class="lang-switch" href="/he/" hreflang="he" lang="he" aria-label="לגרסה העברית">עב</a>', '<a class="lang-switch" href="/" hreflang="en" lang="en" aria-label="English version">EN</a>'),
    ('<a href="/he/" class="mobile-nav-link mobile-lang" hreflang="he" lang="he">עברית</a>', '<a href="/" class="mobile-nav-link mobile-lang" hreflang="en" lang="en">English</a>'),
    ('<p class="hero-sub">Brand &amp; graphic designer <span aria-hidden="true">✦</span> Haifa</p>', '<p class="hero-sub">מעצבת גרפית ומיתוג <span aria-hidden="true">✦</span> חיפה</p>'),
    ('aria-label="Scroll to selected work"', 'aria-label="גלילה לעבודות נבחרות"'),
    # the Hebrew line is much shorter, so each half repeats it 3x to stay wider than any screen
    ('Branding & Identity — Graphic Design — Murals & Wall Art — Illustration — Book Design — Creative Strategy — Custom Typography —',
     'מיתוג וזהות — עיצוב גרפי — ציורי קיר — איור — עיצוב ספרים — אסטרטגיה קריאייטיבית — טיפוגרפיה — מיתוג וזהות — עיצוב גרפי — ציורי קיר — איור — עיצוב ספרים — אסטרטגיה קריאייטיבית — טיפוגרפיה — מיתוג וזהות — עיצוב גרפי — ציורי קיר — איור — עיצוב ספרים — אסטרטגיה קריאייטיבית — טיפוגרפיה —'),
    ('''                I shape brands with a<br>
                <em class="magnificent-text">pretty attitude</em> and a<br>
                <em class="magnificent-text">Disruptive</em> mindset.''',
     '''                אני בונה מותגים עם<br>
                <em class="magnificent-text">אטיטיוד</em> וראש<br>
                <em class="magnificent-text">שובר שגרה</em>.'''),
    ('aria-label="Selected work"', 'aria-label="עבודות נבחרות"'),
    ('<div class="work-background-text" aria-hidden="true">Work</div>', '<div class="work-background-text" aria-hidden="true">עבודות</div>'),
    ('alt="“Purim in Haifa 2026” campaign"', 'alt="קמפיין פורים בחיפה 2026"'),
    ('<span class="work-title">Purim in Haifa</span><span class="work-tag">Campaign & Event Branding</span>', '<span class="work-title">פורים בחיפה</span><span class="work-tag">קמפיין ומיתוג אירוע</span>'),
    ('alt="Rona Gold — “Flowers for Myself” album art"', 'alt="רונה גולד — עטיפת האלבום פרחים לעצמי"'),
    ('<span class="work-title">Rona Gold</span><span class="work-tag">Album Art & Music Branding</span>', '<span class="work-title">רונה גולד</span><span class="work-tag">עטיפת אלבום ומיתוג מוזיקה</span>'),
    ('alt="Brigade 215 commemorative book"', 'alt="ספר ההנצחה של חטיבה 215"'),
    ('<span class="work-title">Brigade 215</span><span class="work-tag">Book & Editorial Design</span>', '<span class="work-title">חטיבה 215</span><span class="work-tag">עיצוב ספרים ועימוד</span>'),
    ('alt="Dog Market brand identity"', 'alt="זהות המותג של Dog Market"'),
    ('<span class="work-title">Dog Market</span><span class="work-tag">Brand Identity</span>', '<span class="work-title">Dog Market</span><span class="work-tag">זהות מותג</span>'),
    ('alt="Schnitt × Google Shopping IL campaign"', 'alt="קמפיין שניט × גוגל Shopping IL"'),
    ('<span class="work-title">Schnitt × Google</span><span class="work-tag">Digital Campaign & Print</span>', '<span class="work-title">שניט × גוגל</span><span class="work-tag">קמפיין דיגיטלי והדפסה</span>'),
    ('alt="“Motherland” poster series"', 'alt="סדרת הפוסטרים לסרט מולדת"'),
    ('<span class="work-title">Motherland</span><span class="work-tag">Film Posters</span>', '<span class="work-title">מולדת</span><span class="work-tag">פוסטרים לסרט</span>'),
    ('alt="“Dreamy Summer in Haifa” campaign"', 'alt="קמפיין קיץ חלומי בחיפה"'),
    ('<span class="work-title">Dreamy Summer</span><span class="work-tag">Tourism Campaign</span>', '<span class="work-title">קיץ חלומי</span><span class="work-tag">קמפיין תיירות</span>'),
    ('aria-label="View all work"', 'aria-label="לכל העבודות"'),
    ('''font-family="'Outfit', sans-serif" font-size="21" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="2">VIEW ALL</text>''',
     '''font-family="'Rubik', sans-serif" font-size="23" font-weight="800" fill="#ffffff" text-anchor="middle">לכל העבודות</text>'''),
    ('<h2 class="books-title" id="books-title">Turn the <em>pages</em></h2>', '<h2 class="books-title" id="books-title">מדפדפים <em>בעמודים</em></h2>'),
    ('aria-label="Choose a book"', 'aria-label="בחירת ספר"'),
    ('aria-pressed="true">Brigade 215</button>', 'aria-pressed="true">חטיבה 215</button>'),
    ('aria-pressed="false">Yiftach</button>', 'aria-pressed="false">יפתח</button>'),
    ('aria-pressed="false">German Colony</button>', 'aria-pressed="false">המושבה הגרמנית</button>'),
    ('aria-pressed="false">Little Big</button>', 'aria-pressed="false">קטנה גדולה</button>'),
    ('aria-pressed="false">Pillowcase</button>', 'aria-pressed="false">ציפית</button>'),
    ('aria-pressed="false">Strange Addiction</button>', 'aria-pressed="false">אנחנו המתמכרים</button>'),
    ('<button class="books-open" type="button">Open the case study <span aria-hidden="true">→</span></button>', '<button class="books-open" type="button">לפרויקט המלא <span aria-hidden="true">←</span></button>'),
    ('<h2 class="clients-title" id="clients-title">Partners in <span class="circled">crime', '<h2 class="clients-title" id="clients-title">שותפים <span class="circled">לפשע'),
    ('<span class="client">Haifa Municipality</span>', '<span class="client">עיריית חיפה</span>'),
    ('<span class="client">Haifa Tourism</span>', '<span class="client">תיירות חיפה</span>'),
    ('<span class="client">Haifa Museums</span>', '<span class="client">מוזיאוני חיפה</span>'),
    ('<span class="client">Metayelim Hotels</span>', '<span class="client">מלונות מטיילים</span>'),
    ('<span class="client">Bar-Ilan University</span>', '<span class="client">אוניברסיטת בר-אילן</span>'),
    ('<span class="client">Ministry of Tourism</span>', '<span class="client">משרד התיירות</span>'),
    ('<span class="client">Agma</span>', '<span class="client">אגמא</span>'),
    ('<span class="client">Rona Gold</span>', '<span class="client">רונה גולד</span>'),
    ('<span class="client">Ministry of Aliyah &amp; Integration</span>', '<span class="client">משרד העלייה והקליטה</span>'),
    ('<span class="client">Schnitt Brewing Co.</span>', '<span class="client">מבשלת שניט</span>'),
    ('<span class="client">Sarigim Brewery</span>', '<span class="client">מבשלת שריגים</span>'),
    ('<span class="client">Schnitt Bazaar</span>', '<span class="client">שניטבאזר</span>'),
    ('<span class="client">Sharks Association of Israel</span>', '<span class="client">עמותת הכרישים בישראל</span>'),
    ('<span class="client">Garin Tzabar</span>', '<span class="client">גרעין צבר</span>'),
    ('<span class="eyebrow">My manifesto</span>', '<span class="eyebrow">המניפסט שלי</span>'),
    ('<span class="reveal-line"><span class="reveal-text">Destined for more</span></span>', '<span class="reveal-line"><span class="reveal-text">החיים קצרים מדי</span></span>'),
    ('<span class="reveal-line"><span class="reveal-text">than just average.</span></span>', '<span class="reveal-line"><span class="reveal-text">לעיצוב ממוצע.</span></span>'),
    ("<p class=\"reveal-paragraph\">You are in a world full of noise. Everyone else is shouting loudly at the top of their lungs, so your first instinct is to yell back, right? Well, bad news... you cannot out-shout them. And quite frankly, I don't think you should even try. The loudest person in the room isn't the best; they are just... well... loud. I believe in another path.</p>",
     '<p class="reveal-paragraph">אתם בעולם מלא רעש. כולם צועקים בכל הכוח, אז האינסטינקט הראשון הוא לצעוק בחזרה, נכון? ובכן, חדשות רעות... אי אפשר לצעוק חזק יותר מכולם. ובכנות, אני לא חושבת שכדאי בכלל לנסות. האדם הכי רועש בחדר הוא לא הכי טוב; הוא פשוט... נו... רועש. אני מאמינה בדרך אחרת.</p>'),
    ("<p class=\"reveal-paragraph\">Shyuzz Studio is here to help you disrupt, leaving your competitors speechless. Because the world doesn't need another echo — it needs a voice. I design graphics, branding campaigns, and murals that capture attention, build deep visual tension, and hold it. No templates, no average layouts. Only raw creative strategy.</p>",
     '<p class="reveal-paragraph">Shyuzz Studio כאן כדי לעזור לכם לטלטל את השוק ולהשאיר את המתחרים בלי מילים. כי העולם לא צריך עוד הד — הוא צריך קול. אני מעצבת גרפיקה, קמפיינים של מיתוג וציורי קיר שתופסים את העין, בונים מתח חזותי עמוק ומחזיקים אותו. בלי תבניות, בלי עימודים ממוצעים. רק אסטרטגיה קריאייטיבית גולמית.</p>'),
    ('<span class="about-badge">A peek inside my brain</span>', '<span class="about-badge">הצצה לתוך הראש שלי</span>'),
    ('<h2 class="about-intro-title">Welcome to my slightly chaotic creative space.</h2>', '<h2 class="about-intro-title">ברוכים הבאים לחלל היצירה הקצת כאוטי שלי.</h2>'),
    ('''                        Where design rules get bent, typography is treated like royalty, and boring minimalism is banned.
                        I'm Shay, a graphic and brand designer passionate about turning stories into unforgettable visual experiences.
                        I believe great design should stand out, surprise, and balance clear aesthetic rules with a healthy dose of sass and creativity.''',
     '''                        כאן כללי העיצוב מתכופפים, הטיפוגרפיה מקבלת יחס של מלוכה ומינימליזם משעמם אסור בכניסה.
                        אני שי, מעצבת גרפית ומיתוג שמתלהבת להפוך סיפורים לחוויות חזותיות שלא שוכחים.
                        אני מאמינה שעיצוב טוב צריך לבלוט, להפתיע ולאזן בין חוקים אסתטיים ברורים למנה בריאה של חוצפה ויצירתיות.'''),
    ('alt="Animated illustration: the director"', 'alt="איור מונפש: הבמאית"'),
    ('<h4 class="person__name">The Director</h4>', '<h4 class="person__name">הבמאית</h4>'),
    ('<p class="person__position">Creative Vision & Chaos</p>', '<p class="person__position">חזון קריאייטיבי וכאוס</p>'),
    ('<p class="person__fact">Translates big ideas into bold layouts</p>', '<p class="person__fact">מתרגמת רעיונות גדולים לעימודים נועזים</p>'),
    ('alt="Animated illustration: the typographer"', 'alt="איור מונפש: הטיפוגרפית"'),
    ('<h4 class="person__name">The Typographer</h4>', '<h4 class="person__name">הטיפוגרפית</h4>'),
    ('<p class="person__position">Pixel-Perfect Layouts</p>', '<p class="person__position">עימודים מדויקים עד הפיקסל</p>'),
    ('<p class="person__fact">Physically hurts when seeing bad kerning</p>', '<p class="person__fact">כואב לה פיזית לראות קרנינג גרוע</p>'),
    ('alt="Animated illustration: the sassy mind"', 'alt="איור מונפש: המוח החצוף"'),
    ('<h4 class="person__name">The Sassy Mind</h4>', '<h4 class="person__name">המוח החצוף</h4>'),
    ('<p class="person__position">Coffee & Sarcasm Injector</p>', '<p class="person__position">מזרקת קפה וסרקזם</p>'),
    ('<p class="person__fact">Fueled by double espressos & disruption</p>', '<p class="person__fact">רצה על אספרסו כפול ושבירת חוקים</p>'),
    ('<span class="skill-chip">Branding & Identity</span>', '<span class="skill-chip">מיתוג וזהות</span>'),
    ('<span class="skill-chip">Exhibition & Spatial Design</span>', '<span class="skill-chip">עיצוב תערוכות וחללים</span>'),
    ('<span class="skill-chip">Book & Editorial Design</span>', '<span class="skill-chip">עיצוב ספרים ועימוד</span>'),
    ('<span class="skill-chip">Typography</span>', '<span class="skill-chip">טיפוגרפיה</span>'),
    ('<span class="skill-chip">Digital Illustration</span>', '<span class="skill-chip">איור דיגיטלי</span>'),
    ('aria-label="Selected objects"', 'aria-label="אובייקטים נבחרים"'),
    ('alt="Haifa City Tour Bus"', 'alt="אוטובוס הסיורים של חיפה"'),
    ('<div class="cutout-label">Haifa on wheels<span>I wrapped a double-decker in the whole city</span></div>', '<div class="cutout-label">חיפה על גלגלים<span>עטפתי דאבל-דקר בכל העיר</span></div>'),
    ('alt="Andy Warhol Banana Rug"', 'alt="שטיח הבננה בהשראת אנדי וורהול"'),
    ('<div class="cutout-label">Made this rug<span>then tattooed it on my body. Commitment.</span></div>', '<div class="cutout-label">הכנתי את השטיח הזה<span>ואז קעקעתי אותו על הגוף. מחויבות.</span></div>'),
    ('alt="Scuba Diving Illustration"', 'alt="איור צלילה"'),
    ('<div class="cutout-label">Deep dive<span>hand-drawn, salt water included</span></div>', '<div class="cutout-label">צלילה לעומק<span>מצויר ביד, מי מלח כלולים</span></div>'),
    ('alt="Vintage Telma Candy Box"', 'alt="קופסת עלמה וינטג׳"'),
    ('<div class="cutout-label">Old-school sweet<span>a love letter to retro Israeli packaging</span></div>', '<div class="cutout-label">מתוק של פעם<span>מכתב אהבה לאריזות ישראליות ישנות</span></div>'),
    ('alt="Gumball Machine Graphic"', 'alt="מכונת מסטיקים"'),
    ('<div class="cutout-label">Pop goes the candy<span>pop-art festival, served by the handful</span></div>', '<div class="cutout-label">פופ במכונה<span>פסטיבל פופ-ארט, חופן בכל פעם</span></div>'),
    ('alt="Pink Duck with Golden Crown"', 'alt="ברווז ורוד עם כתר זהב"'),
    ('<div class="cutout-label">Queen of the pond<span>pop-art attitude, crown included</span></div>', '<div class="cutout-label">מלכת הבריכה<span>אטיטיוד של פופ-ארט, כולל כתר</span></div>'),
    ('<span class="reveal-text">Things my resume conveniently omitted...</span>', '<span class="reveal-text">דברים שקורות החיים שלי שכחו לציין...</span>'),
    ('>Any form of dancing</span>', '>כל סוג של ריקוד</span>'),
    ('>Limiting screentime</span>', '>להגביל זמן מסך</span>'),
    ('>Saying no to coffee</span>', '>לסרב לקפה</span>'),
    ('>Closing browser tabs</span>', '>לסגור טאבים בדפדפן</span>'),
    ('>Going to bed before 2 AM</span>', '>ללכת לישון לפני 2 בלילה</span>'),
    ('>Keeping a tidy studio</span>', '>לשמור על סטודיו מסודר</span>'),
    ('>Listening to music after the 2000s</span>', '>להקשיב למוזיקה אחרי שנות ה-2000</span>'),
    ('>Keeping a clean desktop</span>', '>לשמור על דסקטופ נקי</span>'),
    ('>Rollerblade coordination</span>', '>קואורדינציה על רולרבליידס</span>'),
    ('>Getting rid of plants</span>', '>להיפטר מעציצים</span>'),
    ('>Keeping a tidy wardrobe</span>', '>לשמור על ארון מסודר</span>'),
    ('>Pretending to like boring minimalism</span>', '>להעמיד פנים שאני אוהבת מינימליזם משעמם</span>'),
    ('<span class="availability"><i aria-hidden="true"></i>Available for freelance</span>', '<span class="availability"><i aria-hidden="true"></i>פנויה לפרילנס</span>'),
    ('<span class="reveal-line"><span class="reveal-text">Wham bam,</span></span>', '<span class="reveal-line"><span class="reveal-text">וואם באם,</span></span>'),
    ('<span class="reveal-line"><span class="reveal-text">hide the boring</span></span>', '<span class="reveal-line"><span class="reveal-text">את כל המשעמם</span></span>'),
    ('<span class="reveal-line"><span class="reveal-text">stuff in the ceiling!</span></span>', '<span class="reveal-line"><span class="reveal-text">מחביאים בתקרה!</span></span>'),
    ('<span class="contact-link-label">Email</span>', '<span class="contact-link-label">מייל</span>'),
    ('<span class="contact-link-label">WhatsApp</span>', '<span class="contact-link-label">וואטסאפ</span>'),
    ('data-cursor="CHAT"', 'data-cursor="צ׳אט"'),
    ('<span class="contact-link-label">Instagram</span>', '<span class="contact-link-label">אינסטגרם</span>'),
    ('<p class="footer-copy">© All rights reserved to Shay Yuz • Shyuzz Studio 2026</p>', '<p class="footer-copy">© כל הזכויות שמורות לשי יוז • Shyuzz Studio 2026</p>'),
    ('data-cursor="DON’T">Don’t click this 🙈</a> <span aria-hidden="true">·</span> psst… type <kbd>shay</kbd> anywhere on the site</p>', 'data-cursor="לא!">לא ללחוץ פה 🙈</a> <span aria-hidden="true">·</span> פססט… תקלידו <kbd>shay</kbd> בכל מקום באתר</p>'),
]

WORK = [
    ('<title>All Work — Shay Yuz, Brand & Graphic Designer | Shyuzz Studio</title>', '<title>כל העבודות — שי יוז, מעצבת גרפית ומיתוג | Shyuzz Studio</title>'),
    ('content="All projects by Shay Yuz, brand &amp; graphic designer in Haifa — branding, campaigns, book design, posters, murals and motion."', 'content="כל הפרויקטים של שי יוז, מעצבת גרפית ומיתוג מחיפה — מיתוג, קמפיינים, עיצוב ספרים, פוסטרים, ציורי קיר ומושן."'),
    ('<meta property="og:title" content="All the work — Shyuzz Studio">', '<meta property="og:title" content="כל העבודות — Shyuzz Studio">'),
    ('<meta name="twitter:title" content="All the work — Shyuzz Studio">', '<meta name="twitter:title" content="כל העבודות — Shyuzz Studio">'),
    ('content="Branding, campaigns, books, posters, murals and motion by Shay Yuz — filter by category or roll the dice."', 'content="מיתוג, קמפיינים, ספרים, פוסטרים, ציורי קיר ומושן של שי יוז — סננו לפי קטגוריה או גלגלו קובייה."'),
    ('<meta property="og:url" content="https://shyuzzstudio.com/work/">', '<meta property="og:url" content="https://shyuzzstudio.com/he/work/">'),
    ('<link rel="canonical" href="https://shyuzzstudio.com/work/">', '<link rel="canonical" href="https://shyuzzstudio.com/he/work/">'),
    ('<a class="lang-switch" href="/he/work/" hreflang="he" lang="he" aria-label="לגרסה העברית">עב</a>', '<a class="lang-switch" href="/work/" hreflang="en" lang="en" aria-label="English version">EN</a>'),
    ('<a href="/he/work/" class="mobile-nav-link mobile-lang" hreflang="he" lang="he">עברית</a>', '<a href="/work/" class="mobile-nav-link mobile-lang" hreflang="en" lang="en">English</a>'),
    ('<a href="../#work" class="nav-link">Work</a>', '<a href="../#work" class="nav-link">עבודות</a>'),
    ('<a href="../#about" class="nav-link">About</a>', '<a href="../#about" class="nav-link">עליי</a>'),
    ('<a href="../#contact" class="nav-link">Contact</a>', '<a href="../#contact" class="nav-link">צור קשר</a>'),
    ('<h1 class="portfolio-heading">All the work. No filler.</h1>', '<h1 class="portfolio-heading">כל העבודות. בלי חפירות.</h1>'),
    ('<label class="sr-only" for="filter-category">Filter by category</label>', '<label class="sr-only" for="filter-category">סינון לפי קטגוריה</label>'),
    ('<option value="all">Category: All</option>', '<option value="all">קטגוריה: הכל</option>'),
    ('<option value="branding">Branding & Identity</option>', '<option value="branding">מיתוג וזהות</option>'),
    ('<option value="campaigns">Campaigns & Social</option>', '<option value="campaigns">קמפיינים וסושיאל</option>'),
    ('<option value="books">Books & Editorial</option>', '<option value="books">ספרים ועימוד</option>'),
    ('<option value="posters">Posters</option>', '<option value="posters">פוסטרים</option>'),
    ('<option value="illustration">Illustration</option>', '<option value="illustration">איור</option>'),
    ('<option value="murals">Murals & Spaces</option>', '<option value="murals">ציורי קיר וחללים</option>'),
    ('<option value="exhibitions">Exhibitions</option>', '<option value="exhibitions">תערוכות</option>'),
    ('<option value="motion">Motion</option>', '<option value="motion">מושן</option>'),
    ('<label class="sr-only" for="filter-context">Filter by type of work</label>', '<label class="sr-only" for="filter-context">סינון לפי סוג עבודה</label>'),
    ('<option value="all">Work: All</option>', '<option value="all">עבודה: הכל</option>'),
    ('<option value="studio">At Dotan-Lidgi Studio</option>', '<option value="studio">בסטודיו דותן-לידגי</option>'),
    ('<option value="client">Client & Freelance</option>', '<option value="client">לקוחות ופרילנס</option>'),
    ('<option value="personal">Personal & Academic</option>', '<option value="personal">אישי ואקדמי</option>'),
    ('aria-label="Layout"', 'aria-label="תצוגה"'),
    ('</svg>Grid</button>', '</svg>גריד</button>'),
    ('</svg>List</button>', '</svg>רשימה</button>'),
    ('aria-label="Surprise me: open a random project"', 'aria-label="תפתיעו אותי: פתיחת פרויקט אקראי"'),
    ('<span class="surprise-label">Surprise me</span>', '<span class="surprise-label">תפתיעו אותי</span>'),
]


def relpaths(html, depth):
    up = '../' * depth
    html = re.sub(r'(src|href|poster|srcset)="(?!https?:|/|#|mailto:|tel:|\.\./\.\./)(\.\./)?', lambda m: f'{m.group(1)}="{up}{m.group(2) or ""}', html)
    html = re.sub(r'(, )(\.\./)?(assets/)', lambda m: f'{m.group(1)}{up}{m.group(2) or ""}{m.group(3)}', html)  # second srcset candidate
    return html


def build_home():
    src = (ROOT / 'index.html').read_text(encoding='utf8')
    html = swap(src, COMMON + HOME, 'home')
    html = relpaths(html, 1)
    html = html.replace('<body>', '<body data-base="../">', 1)
    html = html.replace('href="../work/', 'href="work/')  # keep links inside /he/
    html = re.sub(r'(\n\s*<link rel="stylesheet" href="\.\./main-theme\.css)', '\n    ' + HE_FONTS + r'\1', html, count=1)
    html = html.replace('<script src="../js/projects.js', '<script src="../js/projects.he.js?v=2"></script>\n    <script src="../js/projects.js', 1)
    out = ROOT / 'he/index.html'; out.parent.mkdir(exist_ok=True); out.write_text(html, encoding='utf8')


def build_work():
    src = (ROOT / 'work/index.html').read_text(encoding='utf8')
    html = swap(src, COMMON + WORK, 'work')
    # cards: Hebrew name + tags for every project
    he = projects_he()
    def card(m):
        t = he.get(m.group(2))
        if not t: sys.exit(f'[work] no Hebrew card text for {m.group(2)}')
        return f'{m.group(1)}{t["name"]}{m.group(4)}{t["tags"]}'
    html = re.sub(r'(data-project-id="([^"]+)">.*?<span class="name">\s*)([^<]+?)(\s*<span class="tags">)([^<]*)', card, html, flags=re.S)
    html = relpaths(html, 1)
    html = html.replace('href="../../#', 'href="../#').replace('href="../../"', 'href="../"')  # links back to /he/
    html = html.replace('<body data-base="../"', '<body data-base="../../"', 1)
    html = html.replace('href="/" class="logo"', 'href="/he/" class="logo"')
    html = re.sub(r'(\n\s*<link rel="stylesheet" href="\.\./\.\./main-theme\.css)', '\n    ' + HE_FONTS + r'\1', html, count=1)
    html = html.replace('<script src="../../js/projects.js', '<script src="../../js/projects.he.js?v=2"></script>\n    <script src="../../js/projects.js', 1)
    out = ROOT / 'he/work/index.html'; out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html, encoding='utf8')


if __name__ == '__main__':
    build_home(); build_work()
    print('built he/index.html and he/work/index.html')
