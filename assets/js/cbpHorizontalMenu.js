(function () {
    const root = new URL('../../', document.currentScript.src).href;
    const content = document.getElementById('content');
    content.insertAdjacentHTML('beforebegin', `<header class="header" tabindex="-1">
        <div class="container profile-layout">
            <img class="profile-image img-responsive" src="${root}assets/images/profile.png" width="135" height="135" alt="Erick Eduardo Aguilar Hernández" />
            <div class="profile-content">
                <h1 class="name">Erick Eduardo Aguilar Hernández</h1>
                <p class="desc" lang="en">AI Data Scientist · Engineer &amp; Mathematician · Educator</p>
                <ul class="social list-inline">
                    <li><a href="https://www.linkedin.com/in/erick-eduardo-aguilar-hern%C3%A1ndez-b19604114/" target="_blank" rel="noopener" aria-label="LinkedIn"><i class="fa fa-linkedin" aria-hidden="true"></i></a></li>
                    <li><a href="https://github.com/ErickEduardoAH" target="_blank" rel="noopener" aria-label="GitHub"><i class="fa fa-github-alt" aria-hidden="true"></i></a></li>
                    <li><button id="theme-toggle" type="button" aria-label="Modo oscuro" aria-pressed="false" lang="es"><i class="fa fa-moon-o" aria-hidden="true"></i></button></li>
                </ul>
            </div><!--//profile-->
            <nav id="cbp-hrmenu" class="cbp-hrmenu" lang="es" aria-label="Navegación principal">
                <ul>
                    <li>
                        <button type="button" aria-expanded="false" aria-controls="personal">Personal</button>
                        <div id="personal" class="cbp-hrsub" hidden>
                            <div class="cbp-hrsub-inner">
                                <div>
                                    <ul>
                                        <li><a href="${root}contents/aboutme/acerca.html">Acerca de mí <small>Español</small></a></li>
                                        <li><a href="${root}contents/aboutme/about.html">About me <small>English</small></a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </li>
                    <li>
                        <button type="button" aria-expanded="false" aria-controls="academia">Espacio de conocimiento</button>
                        <div id="academia" class="cbp-hrsub" hidden>
                            <div class="cbp-hrsub-inner">
                                <div>
                                    <h4>Enseñanza y aprendizaje</h4>
                                    <ul>
                                        <li><a href="${root}contents/academy/aprendizaje/modelos-basados-en-arboles/modelos-basados-en-arboles.html">Introducción al aprendizaje máquina <small>Modelos basados en árboles</small></a></li>
                                        <li><a href="${root}contents/academy/aprendizaje/series-de-tiempo/series-de-tiempo.html">Análisis de series de tiempo</a></li>
                                        <li><a href="${root}contents/academy/aprendizaje/tecnicas-de-analisis-multivariado/tecnicas-de-analisis-multivariado.html">Técnicas de análisis multivariado</a></li>
                                        <li><a href="${root}contents/academy/aprendizaje/modelos-lineales-para-el-analisis-de-datos/modelos-lineales-para-el-analisis-de-datos.html">Modelos lineales para el análisis de datos</a></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4>Producción académica</h4>
                                    <ul>
                                        <li><a href="${root}contents/academy/produccion_academica/tesis.html">Tesis y Publicaciones</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </li>
                </ul>
            </nav>
        </div>
    </header><!--//header-->`);
    content.insertAdjacentHTML('afterend', `<progress id="reading-progress" lang="es" aria-label="Progreso de lectura" value="0" hidden></progress>
    <button type="button" id="back-to-top" lang="es" aria-label="Volver al inicio" title="Volver al inicio" hidden><i class="fa fa-arrow-up" aria-hidden="true"></i></button>

    <!-- ******FOOTER****** -->
    <footer class="footer">
        <div class="container text-center">
          <i class="fa fa-envelope-o"></i>
          <p class="desc"><strong>Contact</strong></p>
          <ul class="list-unstyled">
                <li><span class="level"> Mexico, Mexico city</span></li>
                <li><span class="level"> mat.ErickAguilar@ciencias.unam.mx</span></li>
          </ul>
                <!--/* This template is released under the Creative Commons Attribution 3.0 License. Please keep the attribution link below when using for your own project. Thank you for your support. :) If you'd like to use the template without the attribution, you can check out other license options via our website: themes.3rdwavemedia.com */-->
          <!--small class="copyright">Designed with <i class="fa fa-heart"></i> by <a href="https://themes.3rdwavemedia.com" target="_blank">Xiaoying Riley</a> for developers</small-->
        </div><!--//container-->
    </footer><!--//footer-->`);

    const menu = document.getElementById('cbp-hrmenu');
    const buttons = menu.querySelectorAll('button[aria-controls]');
    function openPanel(active) {
        buttons.forEach(function (button) {
            const open = button === active;
            button.setAttribute('aria-expanded', String(open));
            document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
        });
    }

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            openPanel(button.getAttribute('aria-expanded') === 'true' ? null : button);
        });
    });
    menu.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        const active = menu.querySelector('button[aria-expanded="true"]');
        openPanel(null);
        if (active) active.focus();
    });
    function closeOutside(event) {
        if (!menu.contains(event.target)) openPanel(null);
    }
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('pageshow', function () { openPanel(null); });

    // Los enlaces conservan la navegación nativa, incluso al volver con Atrás.
    const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)');
    menu.querySelectorAll('a').forEach(function (link) {
        if (mobile.matches) link.hash = 'content';
        if (link.pathname === location.pathname) {
            link.setAttribute('aria-current', 'page');
            link.addEventListener('click', function () { openPanel(null); });
        }
    });

    // Solo la portada reutiliza la biografía en español.
    if (content.hasAttribute('data-home')) {
        const home = menu.querySelector('a').href;
        fetch(home).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.text();
        }).then(function (html) {
            const page = new DOMParser().parseFromString(html, 'text/html');
            content.replaceChildren(...page.getElementById('content').children);
        }).catch(function () { location.replace(home); });
    }
})();
