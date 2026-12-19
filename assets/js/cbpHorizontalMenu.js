(function () {
    var menu = document.getElementById('cbp-hrmenu');
    var content = document.getElementById('content');
    if (!menu || !content) return;

    function closeMenu() {
        var open = menu.querySelector('details[open]');
        if (open) open.open = false;
    }

    menu.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        var summary = menu.querySelector('details[open] > summary');
        if (summary) summary.focus();
        closeMenu();
    });

    function closeOutside(event) {
        if (!menu.contains(event.target)) closeMenu();
    }

    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);

    // Keep the latest language selection if two requests finish out of order.
    var currentLink;
    function showPage(link, fromMenu) {
        currentLink = link;
        fetch(link.href, { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) throw new Error(response.status);
                return response.text();
            })
            .then(function (html) {
                if (currentLink !== link) return;
                var page = new DOMParser().parseFromString(html, 'text/html');
                var banner = page.querySelector('.fullscreen');
                var sections = page.querySelector('.sections-wrapper');
                if (!banner || !sections) throw new Error('Página incompleta');
                content.replaceChildren(banner, sections);
                window.dispatchEvent(new Event('resize'));
                if (fromMenu && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches) {
                    content.scrollIntoView({ block: 'start' });
                }
            })
            .catch(function () {
                if (currentLink === link) window.location.assign(link.href);
            });
    }

    if (location.protocol === 'file:' || !window.fetch) return;

    var links = menu.querySelectorAll('a[data-content]');
    links.forEach(function (link) {
        link.addEventListener('click', function (event) {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
            event.preventDefault();
            showPage(link, true);
            closeMenu();
        });
    });

    showPage(links[0], false);
})();
