/**
 * Restu Bunda Copy Center — Vanilla JS (Zero Dependencies)
 * Features:
 * 1. System-aware 2-state Dark/Light Mode Toggle with cross-tab sync
 * 2. Accessible Mobile Navigation Drawer
 * 3. Scroll Reveal & Active Navigation Tracking (IntersectionObserver)
 * 4. Sticky Navbar Shadow & Scroll-to-Top (rAF-throttled passive scroll)
 */

'use strict';

(() => {
    const STORAGE_KEY = 'restubunda_color_scheme';
    const root = document.documentElement;
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    const themeToggleBtn = document.getElementById('themeToggle');
    const navbar = document.getElementById('mainNavbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const navLinks = Array.from(document.querySelectorAll('.right a[href^="#"]'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const prefersDarkMedia = window.matchMedia('(prefers-color-scheme: dark)');

    // =========================================================================
    // 1. Color Scheme Toggle (Follows OS by default, reverts when matching OS)
    // =========================================================================
    const getStoredScheme = () => {
        try {
            const value = localStorage.getItem(STORAGE_KEY);
            return value === 'light' || value === 'dark' ? value : null;
        } catch {
            return null;
        }
    };

    const getResolvedScheme = () => {
        return getStoredScheme() ?? (prefersDarkMedia.matches ? 'dark' : 'light');
    };

    const applyScheme = (storedValue) => {
        if (storedValue === 'light' || storedValue === 'dark') {
            if (colorSchemeMeta) colorSchemeMeta.content = storedValue;
            root.setAttribute('data-theme', storedValue);
        } else {
            if (colorSchemeMeta) colorSchemeMeta.content = 'light dark';
            root.removeAttribute('data-theme');
        }
    };

    applyScheme(getStoredScheme());

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentResolved = getResolvedScheme();
            const targetScheme = currentResolved === 'dark' ? 'light' : 'dark';
            const systemScheme = prefersDarkMedia.matches ? 'dark' : 'light';

            if (targetScheme === systemScheme) {
                try {
                    localStorage.removeItem(STORAGE_KEY);
                } catch {}
                applyScheme(null);
            } else {
                try {
                    localStorage.setItem(STORAGE_KEY, targetScheme);
                } catch {}
                applyScheme(targetScheme);
            }
        });
    }

    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) {
            applyScheme(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null);
        }
    });

    // =========================================================================
    // 2. Accessible Mobile Navigation Toggle
    // =========================================================================
    const closeMobileMenu = () => {
        if (!navMenu || !navToggle) return;
        navMenu.classList.remove('show-nav');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Buka menu navigasi');
    };

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('show-nav');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) closeMobileMenu();
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('show-nav')) {
                closeMobileMenu();
                navToggle.focus();
            }
        });
    }

    // =========================================================================
    // 3. Scroll Reveal Animation
    // =========================================================================
    const revealElements = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
        );
        revealElements.forEach((el) => revealObserver.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('active'));
    }

    // =========================================================================
    // 4. Active Section Highlighting via IntersectionObserver
    // =========================================================================
    if ('IntersectionObserver' in window && sections.length > 0) {
        const setActiveLink = (id) => {
            navLinks.forEach((link) => {
                const isMatch = link.getAttribute('href') === `#${id}`;
                link.classList.toggle('active', isMatch);
                if (isMatch) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        };

        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveLink(entry.target.id);
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );

        sections.forEach((sec) => sectionObserver.observe(sec));
    }

    // =========================================================================
    // 5. Passive rAF-Throttled Scroll Handling (Navbar + Scroll-to-Top)
    // =========================================================================
    let scrollTicking = false;

    const handleScroll = () => {
        const y = window.scrollY;
        if (navbar) {
            navbar.classList.toggle('scrolled', y > 20);
        }
        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('visible', y > 350);
        }
        if (y < 180) {
            navLinks.forEach((link) => {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            });
        }
        scrollTicking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!scrollTicking) {
                window.requestAnimationFrame(handleScroll);
                scrollTicking = true;
            }
        },
        { passive: true }
    );

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // =========================================================================
    // 6. Click-to-Load Interactive Google Maps Facade (Zero 3P Overhead on Load)
    // =========================================================================
    const loadMapBtn = document.getElementById('loadMapBtn');
    const mapContainer = document.getElementById('mapContainer');

    if (loadMapBtn && mapContainer) {
        loadMapBtn.addEventListener('click', () => {
            const src = mapContainer.getAttribute('data-map-src');
            if (!src) return;
            const iframe = document.createElement('iframe');
            iframe.title = 'Peta Lokasi Google Maps Photo Copy Restu Bunda Tarub Tegal';
            iframe.src = src;
            iframe.width = '600';
            iframe.height = '400';
            iframe.allowFullscreen = true;
            iframe.loading = 'eager';
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            mapContainer.replaceWith(iframe);
        });
    }
})();
