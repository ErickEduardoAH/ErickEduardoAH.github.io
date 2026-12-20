(function () {
    const root = document.documentElement;
    const theme = document.getElementById('theme-toggle');
    const topButton = document.getElementById('back-to-top');
    const progress = document.getElementById('reading-progress');
    const content = document.getElementById('content');

    function updateThemeButton() {
        const dark = root.dataset.theme === 'dark';
        theme.setAttribute('aria-pressed', String(dark));
        theme.title = dark ? 'Activar modo claro' : 'Activar modo oscuro';
        theme.firstElementChild.className = dark ? 'fa fa-sun-o' : 'fa fa-moon-o';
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

    function updatePosition() {
        topButton.hidden = window.scrollY < 400;
        if (progress.hidden) return;
        const end = content.offsetTop + content.offsetHeight - window.innerHeight;
        progress.value = end > 0 ? Math.min(1, window.scrollY / end) : 1;
    }

    function syncPage() {
        progress.hidden = !content.querySelector('.book-contents');
        updatePosition();
    }
    syncPage();
    if (content.hasAttribute('data-home')) {
        new MutationObserver(syncPage).observe(content, { childList: true });
    }
    window.addEventListener('pageshow', function () {
        try {
            root.dataset.theme = localStorage.getItem('theme') || 'light';
            updateThemeButton();
        } catch (error) { /* El almacenamiento puede estar desactivado. */ }
        updatePosition();
    });
    new ResizeObserver(updatePosition).observe(content);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
})();
