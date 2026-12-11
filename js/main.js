/* ==========================================================================
   Leicon Notley & Leicon Electrical and Controls Engineering
   Shared Script (main.js) — common to both sites
   --------------------------------------------------------------------------
   - Site-agnostic: no domain, brand or page content is hard-coded.
   - Every module checks for its own elements first, so any page can omit
     any component without causing errors.
   - Works for multipage sites (active link = current page) and single-page
     sites (active link = section in view).
   ========================================================================== */

/* ===== 0. CONFIG / HELPERS ===== */
var LN_NAV_BREAKPOINT = 1220;   /* must match the mobile-nav @media in styles.css */

function lnCurrentPage() {
  var path = window.location.pathname;
  var last = path.substring(path.lastIndexOf('/') + 1);
  if (!last) return 'index';
  return last.replace(/\.html?$/i, '').toLowerCase() || 'index';
}

function lnLinkPage(href) {
  if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href)) return null;
  var file = href.split('#')[0].split('?')[0];
  file = file.substring(file.lastIndexOf('/') + 1);
  if (!file) return 'index';
  return file.replace(/\.html?$/i, '').toLowerCase();
}

/* Flag that JS is running (used by CSS for no-JS fallbacks) */
document.documentElement.classList.add('js');


/* ===== 1. HEADER, NAV, HAMBURGER, ACTIVE LINK, FADE-IN, FILTER, BACK-TO-TOP ===== */
(function () {
  'use strict';

  // ----- Header scroll shadow -----
  var header = document.getElementById('header');
  if (header) {
    var setHeader = function () { header.classList.toggle('scrolled', window.scrollY > 50); };
    window.addEventListener('scroll', setHeader, { passive: true });
    setHeader();
  }

  // ----- Hamburger menu -----
  var hamburger = document.getElementById('hamburger');
  var nav = document.getElementById('nav');
  if (hamburger && nav) {
    var closeMenu = function () {
      hamburger.classList.remove('active');
      nav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    };
    var toggleMenu = function () {
      var open = nav.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.addEventListener('click', toggleMenu);
    hamburger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMenu(); }
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  var navLinks = document.querySelectorAll('#nav a');

  // ----- Active nav link: current page (multipage sites) -----
  var page = lnCurrentPage();
  var pageMatched = false;
  navLinks.forEach(function (link) {
    var linkPage = lnLinkPage(link.getAttribute('href'));
    if (linkPage && linkPage === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      pageMatched = true;
    }
  });

  // ----- Active nav link: section in view (single-page sites / hash links) -----
  var trackedSections = [];
  navLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && href.indexOf('#') === 0 && href.length > 1) {
      var el = document.getElementById(href.substring(1));
      if (el && trackedSections.indexOf(el) === -1) trackedSections.push(el);
    }
  });

  if (trackedSections.length && !pageMatched) {
    window.addEventListener('scroll', function () {
      var current = '';
      trackedSections.forEach(function (section) {
        if (window.scrollY >= section.offsetTop - 120) current = section.id;
      });
      if (!current) return;
      navLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
      });
    }, { passive: true });
  }

  // ----- Fade-in animations on scroll -----
  var animateElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');
  if (animateElements.length) {
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
      animateElements.forEach(function (el) { observer.observe(el); });
    } else {
      animateElements.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  // ----- Project category filter -----
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.projects-grid .project-card');

  // Re-apply row alternation to only visible project cards
  function reapplyProjectAlternation() {
    var projectsSection = document.getElementById('projects');
    var isExpanded = projectsSection && projectsSection.classList.contains('projects-expanded');
    var visibleIndex = 0;

    projectCards.forEach(function (card) {
      card.classList.remove('project-row-left', 'project-row-right');
      var filteredOut = card.style.display === 'none';
      var collapsedHidden = card.classList.contains('project-hidden') && !isExpanded;
      if (!filteredOut && !collapsedHidden) {
        card.classList.add(visibleIndex % 2 === 0 ? 'project-row-left' : 'project-row-right');
        visibleIndex++;
      }
    });
  }
  window.reapplyProjectAlternation = reapplyProjectAlternation;
  if (projectCards.length) reapplyProjectAlternation();

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      var filter = btn.getAttribute('data-filter');
      var projectsSectionEl = document.getElementById('projects');
      if (projectsSectionEl && filter && filter !== 'all') {
        projectsSectionEl.classList.add('projects-expanded');
      }
      projectCards.forEach(function (card) {
        var cats = (card.getAttribute('data-category') || '').split(/\s+/);
        if (filter === 'all' || cats.indexOf(filter) !== -1) {
          card.classList.remove('hidden');
          card.style.display = '';
        } else {
          card.classList.add('hidden');
          card.style.display = 'none';
        }
      });
      reapplyProjectAlternation();
    });
  });

  // ----- Back to top button -----
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();


/* ===== 2. SPLASH + HERO STATS COUNTER ===== */
/* Splash plays once per browser session, only on pages that contain #splashScreen.
   Counter suffix comes from the HTML: <span class="number" data-target="300" data-suffix="+">  */
(function () {
  'use strict';

  var splash = document.getElementById('splashScreen');
  var hero = document.getElementById('home');
  var countersAnimated = false;
  var SPLASH_KEY = 'splashSeen';

  function formatValue(value, target, suffix) {
    return String(value) + (value === target && suffix ? suffix : '');
  }

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    var counters = document.querySelectorAll('.hero-stat .number[data-target]');
    counters.forEach(function (counter) {
      var target = parseInt(counter.getAttribute('data-target'), 10);
      var suffix = counter.getAttribute('data-suffix') || '';
      if (isNaN(target)) return;

      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        counter.textContent = formatValue(target, target, suffix);
        return;
      }

      var duration = 2000;
      var startTime = performance.now();
      function update(now) {
        var progress = Math.min((now - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = formatValue(Math.floor(eased * target), target, suffix);
        if (progress < 1) requestAnimationFrame(update);
        else counter.textContent = formatValue(target, target, suffix);
      }
      requestAnimationFrame(update);
    });
  }

  function revealHero(delay) {
    document.body.classList.remove('splash-loading');
    document.body.classList.add('hero-visible');
    setTimeout(animateCounters, delay);
  }

  var seen = false;
  try { seen = sessionStorage.getItem(SPLASH_KEY) === '1'; } catch (e) { /* storage blocked */ }

  // No splash on this page, mobile, or already seen this session
  if (!splash || window.innerWidth <= 920 || seen) {
    if (splash) splash.remove();
    revealHero(hero ? 400 : 0);
    return;
  }

  try { sessionStorage.setItem(SPLASH_KEY, '1'); } catch (e) { /* storage blocked */ }

  var finished = false;
  function finishSplash() {
    if (finished) return;
    finished = true;
    splash.classList.add('done');
    revealHero(1200);   // wait for hero cascade before counting
  }

  document.body.classList.add('splash-loading');
  setTimeout(finishSplash, 3600);
  splash.addEventListener('click', finishSplash);

  // Safety net
  setTimeout(function () { if (!countersAnimated) animateCounters(); }, 8000);
})();


/* ===== 3. PROJECT SLIDESHOW ===== */
(function () {
  'use strict';

  document.querySelectorAll('.project-slideshow').forEach(function (slideshow) {
    var track = slideshow.querySelector('.slideshow-track');
    if (!track) return;
    var slides = track.querySelectorAll('img');
    var prevBtn = slideshow.querySelector('.slide-prev');
    var nextBtn = slideshow.querySelector('.slide-next');
    var dotsContainer = slideshow.querySelector('.slide-dots');
    var counter = slideshow.querySelector('.slide-counter');
    var currentIndex = 0;

    if (slides.length <= 1) {
      slideshow.classList.add('single-image');
      return;
    }

    if (dotsContainer) {
      slides.forEach(function (_, index) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slide-dot' + (index === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (index + 1));
        dot.addEventListener('click', function (e) {
          e.stopPropagation();
          goToSlide(index);
        });
        dotsContainer.appendChild(dot);
      });
    }
    var dots = dotsContainer ? dotsContainer.querySelectorAll('.slide-dot') : [];

    function goToSlide(index) {
      currentIndex = index;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (dot, i) { dot.classList.toggle('active', i === index); });
      if (counter) counter.textContent = (index + 1) + ' / ' + slides.length;
    }
    function nextSlide() { goToSlide((currentIndex + 1) % slides.length); }
    function prevSlide() { goToSlide((currentIndex - 1 + slides.length) % slides.length); }

    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prevSlide(); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); nextSlide(); });

    var touchStartX = 0;
    slideshow.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    slideshow.addEventListener('touchend', function (e) {
      var diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) { if (diff > 0) nextSlide(); else prevSlide(); }
    }, { passive: true });

    if (counter) counter.textContent = '1 / ' + slides.length;
  });
})();


/* ===== 4. PROJECTS "SEE MORE / SEE LESS" TOGGLE + LAZY LOAD ===== */
(function () {
  'use strict';

  var projectsSection = document.getElementById('projects');
  var toggleBtn = document.getElementById('projectsToggle');
  if (!projectsSection || !toggleBtn) return;

  var toggleText = toggleBtn.querySelector('.toggle-text');

  // Load ONLY the first frame of each hidden project card (others load just-in-time, Section 6)
  function loadHiddenProjectImages() {
    projectsSection.querySelectorAll('.project-card.project-hidden').forEach(function (card) {
      var firstImg = card.querySelector('.slideshow-track img[data-src]');
      if (firstImg) {
        firstImg.src = firstImg.getAttribute('data-src');
        firstImg.removeAttribute('data-src');
      }
    });
  }

  function setExpanded(expanded) {
    toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    if (toggleText) toggleText.textContent = expanded ? 'See Less Projects' : 'See More Projects';
    if (expanded) loadHiddenProjectImages();
  }

  toggleBtn.addEventListener('click', function () {
    var expanded = projectsSection.classList.toggle('projects-expanded');
    setExpanded(expanded);
    if (!expanded) projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof window.reapplyProjectAlternation === 'function') window.reapplyProjectAlternation();
  });

  projectsSection.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.dataset.filter && btn.dataset.filter !== 'all') {
        projectsSection.classList.add('projects-expanded');
        setExpanded(true);
      }
    });
  });
})();


/* ===== 5. FLOATING CONTACT FAB VISIBILITY ===== */
/* Shows once the page hero (#home or .page-hero) has scrolled away; hides over #contact. */
(function () {
  'use strict';

  var fab = document.getElementById('contactFab');
  var heroEl = document.getElementById('home') || document.querySelector('.page-hero');
  var contactSection = document.getElementById('contact');
  if (!fab || !heroEl || !('IntersectionObserver' in window)) return;

  var heroOut = false;
  var inContact = false;
  function updateFab() { fab.classList.toggle('is-visible', heroOut && !inContact); }

  new IntersectionObserver(function (entries) {
    heroOut = !entries[0].isIntersecting;
    updateFab();
  }, { threshold: 0.1 }).observe(heroEl);

  if (contactSection) {
    new IntersectionObserver(function (entries) {
      inContact = entries[0].isIntersecting;
      updateFab();
    }, { threshold: 0.2 }).observe(contactSection);
  }
})();


/* ===== 6. SLIDESHOW JUST-IN-TIME FRAME LAZY LOAD ===== */
(function () {
  'use strict';

  var tracks = document.querySelectorAll('.project-slideshow .slideshow-track');
  if (!tracks.length) return;

  function loadImg(img) {
    if (img && img.hasAttribute('data-src')) {
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
    }
  }

  function isCardVisible(track) {
    var card = track.closest('.project-card');
    if (!card || !card.classList.contains('project-hidden')) return true;
    var section = card.closest('#projects');
    return !!(section && section.classList.contains('projects-expanded'));
  }

  function ensureFramesLoaded(track, index) {
    if (!isCardVisible(track)) return;
    var imgs = track.querySelectorAll('img');
    if (!imgs.length) return;
    loadImg(imgs[index]);
    if (index + 1 < imgs.length) loadImg(imgs[index + 1]);
    if (index - 1 >= 0) loadImg(imgs[index - 1]);
  }

  function getActiveIndex(track) {
    var m = (track.style.transform || '').match(/translateX\(\s*-?(\d+(?:\.\d+)?)%\s*\)/);
    return m ? Math.round(parseFloat(m[1]) / 100) : 0;
  }

  tracks.forEach(function (track) {
    ensureFramesLoaded(track, getActiveIndex(track));
    new MutationObserver(function () {
      ensureFramesLoaded(track, getActiveIndex(track));
    }).observe(track, { attributes: true, attributeFilter: ['style'] });
  });

  var projectsSection = document.getElementById('projects');
  if (projectsSection) {
    new MutationObserver(function () {
      if (projectsSection.classList.contains('projects-expanded')) {
        projectsSection.querySelectorAll('.project-card.project-hidden .slideshow-track').forEach(function (track) {
          ensureFramesLoaded(track, getActiveIndex(track));
        });
      }
    }).observe(projectsSection, { attributes: true, attributeFilter: ['class'] });
  }
})();


/* ===== 7. CURRENT VACANCIES ACCORDION ===== */
(function () {
  'use strict';
  var headers = document.querySelectorAll('.vacancy-header');
  if (!headers.length) return;

  function closeCard(card) {
    var header = card.querySelector('.vacancy-header');
    var body = card.querySelector('.vacancy-body');
    if (!header || !body) return;
    card.classList.remove('open');
    header.setAttribute('aria-expanded', 'false');
    body.style.maxHeight = null;
    setTimeout(function () {
      if (!card.classList.contains('open')) body.setAttribute('hidden', '');
    }, 400);
  }

  function openCard(card) {
    var header = card.querySelector('.vacancy-header');
    var body = card.querySelector('.vacancy-body');
    if (!header || !body) return;
    body.removeAttribute('hidden');
    card.classList.add('open');
    header.setAttribute('aria-expanded', 'true');
    body.style.maxHeight = body.scrollHeight + 'px';
  }

  headers.forEach(function (header) {
    header.addEventListener('click', function () {
      var card = header.closest('.vacancy-card');
      if (!card) return;
      var isOpen = card.classList.contains('open');
      // Single-open accordion: close the others
      document.querySelectorAll('.vacancy-card.open').forEach(function (other) {
        if (other !== card) closeCard(other);
      });
      if (isOpen) closeCard(card); else openCard(card);
    });
  });

  window.addEventListener('resize', function () {
    document.querySelectorAll('.vacancy-card.open .vacancy-body').forEach(function (body) {
      body.style.maxHeight = body.scrollHeight + 'px';
    });
  });
})();


/* ===== 8. SERVICES DROPDOWN ===== */
/* Desktop with mouse: hover opens (CSS), click goes to the parent page.
   Desktop touch screens: first tap opens the menu, second tap goes to the page.
   Mobile panel (<= LN_NAV_BREAKPOINT): sub-menu is always expanded (CSS), link navigates. */
(function () {
  'use strict';
  var parents = document.querySelectorAll('#nav .has-dropdown');
  if (!parents.length) return;

  var noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;

  function closeAll(except) {
    document.querySelectorAll('#nav .has-dropdown.open').forEach(function (el) {
      if (el === except) return;
      el.classList.remove('open');
      var a = el.querySelector(':scope > a');
      if (a) { a.setAttribute('aria-expanded', 'false'); a.dataset.held = ''; }
    });
  }

  parents.forEach(function (li) {
    var link = li.querySelector(':scope > a');
    if (!link) return;

    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href') || '';
      var isDesktop = window.innerWidth > LN_NAV_BREAKPOINT;
      var hashOnly = href.charAt(0) === '#';

      if (isDesktop && (noHover || hashOnly) && !li.classList.contains('open')) {
        e.preventDefault();
        closeAll(li);
        li.classList.add('open');
        link.setAttribute('aria-expanded', 'true');
        link.dataset.held = '1';
        return;
      }
      link.dataset.held = '';
    });

    li.addEventListener('mouseenter', function () { link.setAttribute('aria-expanded', 'true'); });
    li.addEventListener('mouseleave', function () {
      if (!li.classList.contains('open')) link.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('#nav .has-dropdown')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });
})();


/* ===== 9. JOB POST DATES + COPYRIGHT YEAR ===== */
/* Vacancy date: add data-posted="YYYY-MM-DD" to a .job-post-date span to show a fixed date.
   Without it, the original behaviour is kept (today minus 3 days). */
(function () {
  'use strict';
  var fmt = { day: 'numeric', month: 'short', year: 'numeric' };

  document.querySelectorAll('.job-post-date').forEach(function (el) {
    var posted = el.getAttribute('data-posted');
    var d;
    if (posted && /^\d{4}-\d{2}-\d{2}$/.test(posted)) {
      var p = posted.split('-');
      d = new Date(+p[0], +p[1] - 1, +p[2]);
    } else {
      d = new Date();
      d.setDate(d.getDate() - 3);
    }
    el.textContent = d.toLocaleDateString('en-AU', fmt);
  });

  var yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();


/* ===== 10. EXPANDING SERVICE CARDS (.services-grid--expand) ===== */
/* Mouse: opens after a short hover delay, closes on leave.
   Touch: first tap opens; tap again (or elsewhere) closes; on link cards the second tap navigates.
   Keyboard: opens on focus, closes on blur or Escape. */
(function () {
  'use strict';
  var grid = document.querySelector('.services-grid--expand');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.service-card'));
  if (!cards.length) return;

  var OPEN_DELAY = 150;   // ms, stops cards flashing open as the mouse crosses the grid
  var CLOSE_MS = 450;     // keep in step with --svc-dur in styles.css     // matches the CSS transition

  // Measure how tall the open panel needs to be at its expanded width
  var measurer = document.createElement('div');
  measurer.className = 'svc-measure';
  measurer.setAttribute('aria-hidden', 'true');
  grid.appendChild(measurer);

  function setOpenHeight(card) {
    if (window.innerWidth <= 1024) return;          // single column: CSS uses height:auto
    var panel = card.querySelector('.svc-panel');
    if (!panel) return;
    var styles = getComputedStyle(grid);
    var grow = parseFloat(styles.getPropertyValue('--svc-grow')) || 0;
    var gap = parseFloat(styles.getPropertyValue('--svc-gap')) || 0;
    var w = card.offsetWidth + (card.offsetWidth + gap) * grow;
    var h3 = panel.querySelector('h3');
    var p = panel.querySelector('p');
    measurer.style.width = w + 'px';
    measurer.innerHTML = (h3 ? '<h3>' + h3.innerHTML + '</h3>' : '') + (p ? '<p>' + p.innerHTML + '</p>' : '');
    card.style.setProperty('--svc-open-h', Math.ceil(measurer.offsetHeight + 8) + 'px');
  }

  window.addEventListener('resize', function () {
    cards.forEach(function (c) { if (c.classList.contains('is-open')) setOpenHeight(c); });
  });

  function openCard(card) {
    cards.forEach(function (c) { if (c !== card) closeCard(c); });
    setOpenHeight(card);
    clearTimeout(card._svcClose);
    card.classList.remove('is-closing');
    card.classList.add('is-open');
  }

  function closeCard(card) {
    clearTimeout(card._svcOpen);
    if (!card.classList.contains('is-open')) return;
    card.classList.remove('is-open');
    card.classList.add('is-closing');      // stays above neighbours while shrinking
    clearTimeout(card._svcClose);
    card._svcClose = setTimeout(function () { card.classList.remove('is-closing'); }, CLOSE_MS);
  }

  function isFocusVisible(el) {
    try { return el.matches(':focus-visible'); } catch (e) { return true; }
  }

  cards.forEach(function (card) {
    card.addEventListener('pointerdown', function (e) { card._svcPointer = e.pointerType; });

    card.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(card._svcOpen);
      card._svcOpen = setTimeout(function () { openCard(card); }, OPEN_DELAY);
    });

    card.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      closeCard(card);
    });

    card.addEventListener('click', function (e) {
      var type = card._svcPointer;
      card._svcPointer = '';
      if (type === 'mouse' || type === 'keyboard') return;   // hover/focus already handled it
      var isOpen = card.classList.contains('is-open');
      if (!isOpen) {
        e.preventDefault();                                   // first tap: open (don't follow link yet)
        openCard(card);
      } else if (card.tagName !== 'A') {
        closeCard(card);
      }
    });

    card.addEventListener('keydown', function (e) {
      card._svcPointer = 'keyboard';
      if (card.tagName !== 'A' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if (card.classList.contains('is-open')) closeCard(card); else openCard(card);
      }
    });

    card.addEventListener('focus', function () {
      if (isFocusVisible(card)) openCard(card);
    });

    card.addEventListener('blur', function () { closeCard(card); });
  });

  // Tap outside the cards closes any open card
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    if (!e.target.closest('.services-grid--expand .service-card')) cards.forEach(closeCard);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cards.forEach(closeCard);
  });
})();
