(() => {
    const base = new URL('../../', document.currentScript.src);
    const main = document.querySelector('main');
    const en = document.documentElement.lang === 'en';
    const name = 'Erick Eduardo Aguilar Hernández';
    const authorTag = main.hasAttribute('data-home') || main.querySelector('.quotation') ? 'h1' : 'div';
    const mail = 'mat.ErickAguilar@ciencias.unam.mx';
    const profile = 'contents/aboutme/acerca.html';
    const icon = key => `<span aria-hidden="true" class="section-icon icon-${key}"></span>`;
    const link = (file, key, text, subtitle = '') =>
        `<a href="${new URL(file, base)}">${icon(key)}<span>${text}<small>${subtitle}</small></span></a>`;
    const drawing = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

    main.insertAdjacentHTML('beforebegin', `
        <a class="skip" href="#content">${en ? 'Skip to content' : 'Saltar al contenido'}</a>
        <header class="header" tabindex="-1">
            <div class="identity">
                <a href="${base}"><img width="196" height="196" src="${base}assets/images/profile.webp" alt="${en ? 'Home' : 'Inicio'}"></a>
                <div>
                    <${authorTag} class="author">${name}</${authorTag}>
                    <div class="segment" aria-hidden="true"></div>
                    <p lang="en">AI Data Scientist · Engineer &amp; Mathematician · Educator</p>
                </div>
            </div>
            <div class="toolbar">
                <nav class="menus" lang="es" aria-label="Navegación principal">
                    <details name="pages">
                        <summary>${icon('user-round')}Personal</summary>
                        <div class="panel">
                            ${link(profile, 'user-round', 'Acerca de mí', 'Español')}
                            ${link('contents/aboutme/about.html', 'user-round', 'About me', 'English')}
                        </div>
                    </details>
                    <details name="pages">
                        <summary>${icon('library')}Espacio de conocimiento</summary>
                        <div class="panel">
                            <div><strong>Producción académica</strong>
                                ${link('contents/academy/produccion_academica/tesis.html', 'graduation-cap', 'Tesis y publicaciones')}
                            </div>
                            <div><strong>Divulgación</strong>
                                ${link('contents/laboratorio/index.html', 'flask-conical', 'Laboratorio de ideas', 'Matemáticas y divulgación')}
                                ${link('contents/laboratorio/ideas-lab.html', 'flask-conical', 'Ideas Lab', 'Math and interactive experiments')}
                            </div>
                        </div>
                    </details>
                </nav>
                <div class="social">
                    <a href="https://www.linkedin.com/in/erick-eduardo-aguilar-hern%C3%A1ndez-b19604114/" aria-label="LinkedIn">in</a>
                    <a href="https://github.com/ErickEduardoAH" aria-label="GitHub">${drawing('M9 21v-3c0-1 .2-1.6 1-2-4-.5-7-2-7-7 0-1.4.6-2.6 1.5-3.6L4.3 2l4 1.6a14 14 0 0 1 7.4 0l4-1.6-.2 3.4C20.4 6.4 21 7.6 21 9c0 5-3 6.5-7 7 .8.4 1 1 1 2v3M9 19c-5 1-4-3-7-3')}</a>
                    <button id="theme-toggle" aria-label="${en ? 'Dark mode' : 'Modo oscuro'}"><span aria-hidden="true"></span></button>
                </div>
            </div>
        </header>`);

    main.insertAdjacentHTML('afterend', `
        <progress id="reading-progress" hidden aria-label="${en ? 'Reading progress' : 'Progreso de lectura'}"></progress>
        <button id="back-to-top" hidden aria-label="${en ? 'Back to top' : 'Volver al inicio'}">${drawing('M12 21V3m-8 8 8-8 8 8')}</button>
        <footer class="contact">
            <p>${drawing('M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}${en ? 'Mexico City, Mexico' : 'Ciudad de México, México'}</p>
            <a href="mailto:${mail}">${drawing('M2 5h20v14H2zM2 5l10 8L22 5')}${mail}</a>
            <details>
                <summary>© ${name} · ${en ? 'Terms of use' : 'Condiciones de uso'}</summary>
                <p>${en ? 'Original site code and notebooks marked MIT are covered by the' : 'El código original del sitio y los cuadernos identificados como MIT se distribuyen bajo la'} <a href="${base}LICENSE.txt">${en ? 'MIT License' : 'licencia MIT'}</a>.</p>
                <p>${en ? 'All rights reserved for original texts, books, illustrations and covers. You may quote excerpts for teaching and research with credit to the authors and a citation to the source. See each work for its terms of use.' : 'Todos los derechos reservados sobre los textos, libros, ilustraciones y portadas originales. Puedes usar fragmentos con fines educativos y de investigación si reconoces la autoría y citas la fuente. Consulta las condiciones de cada obra.'}</p>
            </details>
        </footer>`);

    const menus = document.querySelector('.menus');
    const close = () => menus.querySelectorAll('[open]').forEach(item => item.open = false);
    for (const item of menus.children) {
        item.addEventListener('toggle', () => {
            if (item.open) for (const other of menus.children) if (other !== item) other.open = false;
        });
    }
    for (const a of menus.querySelectorAll('a')) {
        if (a.pathname === location.pathname) a.setAttribute('aria-current', 'page');
        if (matchMedia('(max-width: 760px), (pointer: coarse)').matches) a.hash = 'content';
        if (a.pathname === location.pathname) a.addEventListener('click', close);
    }
    document.addEventListener('click', event => {
        if (!menus.contains(event.target)) close();
    });
    document.addEventListener('focusin', event => {
        // WebKit puede enfocar la cabecera antes de enviar el clic al enlace tocado.
        if (!menus.contains(event.target) && event.target !== menus.closest('.header')) close();
    });
    menus.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        menus.querySelector('[open] summary')?.focus();
        close();
    });
    window.addEventListener('pageshow', close);

    if (main.hasAttribute('data-home')) {
        const home = new URL(profile, base);
        fetch(home).then(response => {
            if (!response.ok) throw new Error(response.status);
            return response.text();
        }).then(html => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const source = doc.querySelector('main');
            for (const img of source.querySelectorAll('img')) img.src = new URL(img.getAttribute('src'), home);
            main.replaceChildren(...source.children);
        }).catch(() => location.replace(home));
    }
})();
