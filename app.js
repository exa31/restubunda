/**
 * Restubunda Copy Center - Main Application Script
 * Features:
 * 1. Dark Mode / Light Mode Switcher with localStorage persistence
 * 2. FAQ Accordion Interaction
 * 3. Scroll Reveal Animation (IntersectionObserver)
 * 4. Sticky Navbar & Active Section Tracking
 * 5. Scroll To Top Action & Mobile Menu Toggle
 */

$(document).ready(function () {
    // =========================================================================
    // 1. Dark Mode / Light Mode Toggle (Fitur 5)
    // =========================================================================
    const $themeToggle = $('#themeToggle');
    const $themeIcon = $themeToggle.find('i');
    const savedTheme = localStorage.getItem('restubunda_theme');

    // Check saved theme or system preference
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        enableDarkMode();
    } else {
        enableLightMode();
    }

    $themeToggle.on('click', function () {
        const isDark = $('html').attr('data-theme') === 'dark';
        if (isDark) {
            enableLightMode();
        } else {
            enableDarkMode();
        }
    });

    function enableDarkMode() {
        $('html').attr('data-theme', 'dark');
        $themeIcon.removeClass('fa-moon').addClass('fa-sun');
        localStorage.setItem('restubunda_theme', 'dark');
    }

    function enableLightMode() {
        $('html').removeAttr('data-theme');
        $themeIcon.removeClass('fa-sun').addClass('fa-moon');
        localStorage.setItem('restubunda_theme', 'light');
    }

    // =========================================================================
    // 2. FAQ Accordion (Fitur 3)
    // =========================================================================
    $('.faq-question').on('click', function () {
        const $currentItem = $(this).closest('.faq-item');
        const isActive = $currentItem.hasClass('active');

        // Close other items
        $('.faq-item').removeClass('active');
        $('.faq-question').attr('aria-expanded', 'false');

        // Toggle current item
        if (!isActive) {
            $currentItem.addClass('active');
            $(this).attr('aria-expanded', 'true');
        }
    });

    // =========================================================================
    // 3. Scroll Reveal Animation (Fitur 4)
    // =========================================================================
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        // Fallback for older browsers
        $('.reveal').addClass('active');
    }

    // =========================================================================
    // 4. Scroll To Top Button (Fitur 4)
    // =========================================================================
    const $scrollTopBtn = $('#scrollTopBtn');

    $scrollTopBtn.on('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // =========================================================================
    // 5. Navbar Sticky & Scroll Handling
    // =========================================================================
    $(window).on('scroll', function () {
        const scrollTop = $(this).scrollTop();

        // Navbar shadow transition
        if (scrollTop > 20) {
            $('.navbar').addClass('scrolled');
        } else {
            $('.navbar').removeClass('scrolled');
        }

        // Show/Hide Scroll to Top button
        if (scrollTop > 350) {
            $scrollTopBtn.addClass('visible');
        } else {
            $scrollTopBtn.removeClass('visible');
        }

        // Active link tracking
        highlightActiveSection(scrollTop);
    });

    // Mobile Menu Toggle
    $('.toggle-nav').on('click', function () {
        const isOpen = $('.right').hasClass('show-nav');
        if (isOpen) {
            $('.right').removeClass('show-nav');
            $('.closeNav').removeClass('active-nav').hide();
            $('.openNav').addClass('active-nav').show();
        } else {
            $('.right').addClass('show-nav');
            $('.openNav').removeClass('active-nav').hide();
            $('.closeNav').addClass('active-nav').show();
        }
    });

    // Close mobile menu on link click
    $('.right a').on('click', function () {
        if ($(window).width() <= 768) {
            $('.right').removeClass('show-nav');
            $('.closeNav').removeClass('active-nav').hide();
            $('.openNav').addClass('active-nav').show();
        }
    });

    // Highlight active section on scroll
    function highlightActiveSection(currentScroll) {
        const scrollPosition = currentScroll + 120;
        $('section[id]').each(function () {
            const sectionTop = $(this).offset().top;
            const sectionHeight = $(this).outerHeight();
            const sectionId = $(this).attr('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                $('.right a').removeClass('active');
                $('.right a[href="#' + sectionId + '"]').addClass('active');
            }
        });

        if (currentScroll < 200) {
            $('.right a').removeClass('active');
        }
    }
});
