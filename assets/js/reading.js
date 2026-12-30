(function () {
    const root = document.documentElement;
    const theme = document.getElementById('theme-toggle');
    const topButton = document.getElementById('back-to-top');
    const progress = document.getElementById('reading-progress');
    const content = document.getElementById('content');

    function updateThemeButton() {
        const dark = root.dataset.theme === 'dark';
        theme.setAttribute('aria-pressed', String(dark));
        theme.title = root.lang === 'en'
            ? (dark ? 'Use light mode' : 'Use dark mode')
            : (dark ? 'Activar modo claro' : 'Activar modo oscuro');
        if (theme.firstElementChild.matches('i')) theme.firstElementChild.className = dark ? 'fa fa-sun-o' : 'fa fa-moon-o';
    }
    updateThemeButton();
    theme.addEventListener('click', function () {
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        updateThemeButton();
        try {
            localStorage.setItem('theme', root.dataset.theme);
        } catch (error) { /* El tema sigue activo durante la visita. */ }
    });

    topButton.addEventListener('click', function () {
        document.querySelector('.header').focus({ preventScroll: true });
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    });

    const nav = document.createElement('nav');
    const navTitle = root.lang === 'en' ? 'Page sections' : 'Secciones de la página';
    nav.className = 'section-nav';
    nav.setAttribute('aria-label', navTitle);
    nav.innerHTML = '<button type="button" aria-controls="section-list" aria-expanded="false">' +
        '<span class="section-icon icon-list-ordered" aria-hidden="true"></span></button>' +
        '<div id="section-list" hidden></div>';
    const toggle = nav.firstElementChild;
    const list = nav.lastElementChild;
    toggle.setAttribute('aria-label', navTitle);
    content.before(nav);
    let sections = [];
    let current;
    const touch = matchMedia('(pointer: coarse)');

    function expand(open) {
        list.hidden = !toggle.hidden && !open;
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => expand(toggle.getAttribute('aria-expanded') !== 'true'));
    function closeOutside(event) {
        if (!nav.contains(event.target)) expand(false);
    }
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    nav.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !toggle.hidden) {
            expand(false);
            toggle.focus();
        }
    });

    function fitNav() {
        const gutter = content.getBoundingClientRect().left;
        const left = gutter >= 60 ? gutter - 54 : 12;
        topButton.style.left = left + 'px';
        if (nav.hidden) return;
        const compact = touch.matches || gutter < 60 || innerHeight < sections.length * 46 + 144;
        if (toggle.hidden === compact) {
            toggle.hidden = !compact;
            expand(false);
        }
        nav.classList.toggle('compact', compact);
        nav.style.left = (compact ? left : left + 4) + 'px';
    }

    function buildNav() {
        list.replaceChildren();
        current = null;
        sections = Array.from(content.querySelectorAll('.section .heading'), heading => {
            const button = document.createElement('button');
            button.type = 'button';
            const icon = heading.querySelector('.section-icon');
            const symbol = icon ? icon.cloneNode(false) : document.createElement('span');
            if (!icon) symbol.className = 'section-icon icon-book-open';
            symbol.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.textContent = heading.textContent.trim().replace(/\.$/, '');
            button.setAttribute('aria-label', label.textContent);
            button.append(symbol, label);
            list.append(button);
            const section = heading.closest('section') || heading;
            button.addEventListener('click', () => {
                expand(false);
                heading.tabIndex = -1;
                heading.focus({preventScroll: true});
                section.scrollIntoView({block: 'start', behavior:
                    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
            });
            return {section, button};
        });
        nav.hidden = sections.length < 2;
        fitNav();
    }

    function markSection() {
        if (nav.hidden) return;
        const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
        let active = sections[0];
        for (const item of sections) {
            if (!bottom && item.section.getBoundingClientRect().top > innerHeight * .25) break;
            active = item;
        }
        if (current === active) return;
        if (current) current.button.removeAttribute('aria-current');
        active.button.setAttribute('aria-current', 'location');
        current = active;
    }

    function updatePosition() {
        markSection();
        topButton.hidden = window.scrollY < 400;
        if (progress.hidden) return;
        const end = content.offsetTop + content.offsetHeight - window.innerHeight;
        progress.value = end > 0 ? Math.min(1, window.scrollY / end) : 1;
    }

    function syncPage() {
        buildNav();
        expand(false);
        progress.hidden = !content.querySelector('.book-contents');
        updatePosition();
    }
    syncPage();
    if (content.hasAttribute('data-home')) {
        new MutationObserver(syncPage).observe(content, { childList: true });
    }
    window.addEventListener('pageshow', function () {
        fitNav();
        expand(false);
        try {
            root.dataset.theme = localStorage.getItem('theme') || 'light';
            updateThemeButton();
        } catch (error) { /* El almacenamiento puede estar desactivado. */ }
        updatePosition();
    });
    new ResizeObserver(updatePosition).observe(content);
    window.addEventListener('resize', fitNav);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
})();
