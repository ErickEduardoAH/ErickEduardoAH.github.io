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
    function showPage(link) {
        currentLink = link;
        fetch(link.href, { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) throw new Error(response.status);
                return response.text();
            })
            .then(function (html) {
                if (currentLink !== link) return;
                var page = new DOMParser().parseFromString(html, 'text/html');
                content.replaceChildren(page.querySelector('.fullscreen'), page.querySelector('.sections-wrapper'));
                window.dispatchEvent(new Event('resize'));
            })
            .catch(function () {
                if (currentLink === link) window.location.assign(link.href);
            });
    }

    menu.addEventListener('click', function (event) {
        var link = event.target.closest('a');
        if (!link) return;
        closeMenu();
        if (!link.hasAttribute('data-content') || location.protocol === 'file:' ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        showPage(link);
    });

    if (location.protocol !== 'file:') showPage(menu.querySelector('a[data-content]'));
})();
