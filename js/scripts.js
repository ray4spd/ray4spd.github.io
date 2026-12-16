/*!
    Portfolio scripts: theme toggle, mobile menu, nav state, scroll reveal.
*/

(function () {
    var root = document.documentElement;
    root.classList.add('js');

    // Footer year
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // Theme toggle (initial theme is set inline in <head> to avoid a flash)
    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }

    // Follow system changes until the visitor picks a theme explicitly
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!localStorage.getItem('theme')) {
            root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        }
    });

    // Mobile menu
    var menuToggle = document.getElementById('menu-toggle');
    var menu = document.getElementById('menu');

    function setMenu(open) {
        menu.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    if (menuToggle && menu) {
        menuToggle.addEventListener('click', function () {
            setMenu(!menu.classList.contains('open'));
        });
        menu.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') setMenu(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
    }

    var nav = document.getElementById('nav');

    if (!('IntersectionObserver' in window)) {
        nav.classList.add('scrolled');
        document.querySelectorAll('.reveal').forEach(function (el) {
            el.classList.add('visible');
        });
        return;
    }

    // Nav border once the top of the hero leaves the viewport
    // (observer instead of a scroll listener: no work on every scroll frame)
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:10px;pointer-events:none';
    document.body.prepend(sentinel);
    new IntersectionObserver(function (entries) {
        nav.classList.toggle('scrolled', !entries[0].isIntersecting);
    }).observe(sentinel);

    // Reveal sections as they scroll into view
    var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -10% 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) {
        revealObserver.observe(el);
    });

    // Highlight the nav link for the section in view
    var links = {};
    document.querySelectorAll('.nav-links a').forEach(function (a) {
        links[a.getAttribute('href').slice(1)] = a;
    });

    var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            var link = links[entry.target.id];
            if (link && entry.isIntersecting) {
                Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
                link.classList.add('active');
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (s) {
        sectionObserver.observe(s);
    });
})();
