(function () {
    const table = document.querySelector('.book-contents table');
    if (!table) return;

    // Reutilizamos una sola fila y creamos el iframe únicamente al abrir un tema.
    const row = document.createElement('tr');
    row.className = 'notebook-row';
    const cell = row.insertCell();
    cell.colSpan = table.tHead.rows[0].cells.length;
    cell.innerHTML = `
        <div id="notebook-viewer" class="notebook-viewer">
            <div class="notebook-tools">
                <button type="button" class="notebook-expand" aria-pressed="false">
                    <i class="fa fa-expand" aria-hidden="true"></i> <span>Pantalla completa</span>
                </button>
                <a target="_blank" rel="noopener"><i class="fa fa-external-link" aria-hidden="true"></i> Abrir en otra pestaña</a>
                <button type="button" class="notebook-close" aria-label="Cerrar cuaderno" title="Cerrar cuaderno">
                    <i class="fa fa-times" aria-hidden="true"></i>
                </button>
            </div>
        </div>`;
    const viewer = cell.firstElementChild;
    const expand = viewer.querySelector('.notebook-expand');
    const external = viewer.querySelector('a');
    let active = null;

    function setExpanded(full) {
        viewer.classList.toggle('expanded', full);
        document.documentElement.classList.toggle('notebook-open', full);
        expand.setAttribute('aria-pressed', String(full));
        expand.querySelector('i').className = full ? 'fa fa-compress' : 'fa fa-expand';
        expand.querySelector('span').textContent = full ? 'Salir de pantalla completa' : 'Pantalla completa';
    }

    function exit() {
        if (document.fullscreenElement === viewer) document.exitFullscreen();
        setExpanded(false);
    }

    expand.addEventListener('click', async function () {
        if (viewer.classList.contains('expanded')) return exit();
        // Si Safari no admite pantalla completa para este elemento, ocupa la ventana.
        setExpanded(true);
        if (viewer.requestFullscreen && document.fullscreenEnabled) {
            try {
                await viewer.requestFullscreen();
            } catch (error) { /* La vista ampliada por CSS sigue disponible. */ }
        }
    });
    document.addEventListener('fullscreenchange', function () {
        setExpanded(document.fullscreenElement === viewer);
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && viewer.classList.contains('expanded')) exit();
    });

    function closeViewer() {
        exit();
        active.setOpen(false);
        viewer.querySelector('iframe').remove();
        row.remove();
        if (active.heading) {
            active.heading.rowSpan = 0;
            if (active.spacer) active.spacer.remove();
        }
        active = null;
    }
    viewer.querySelector('.notebook-close').addEventListener('click', function () {
        const button = active.button;
        closeViewer();
        button.focus();
    });

    table.querySelectorAll('tbody a[href*="/cuaderno/"]').forEach(function (link) {
        const topic = link.closest('tr');
        const title = topic.cells[topic.cells.length - 2].textContent.trim();
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn-sm notebook-toggle';
        function setOpen(open) {
            const label = open ? 'Ocultar cuaderno' : 'Ver cuaderno';
            button.textContent = label;
            button.setAttribute('aria-label', label + ' de ' + title);
            button.setAttribute('aria-expanded', String(open));
            if (open) button.setAttribute('aria-controls', viewer.id);
            else button.removeAttribute('aria-controls');
        }
        setOpen(false);
        link.replaceWith(button);
        button.addEventListener('click', function () {
            const same = active && active.button === button;
            if (active) closeViewer();
            if (same) return;

            active = { button, setOpen };
            setOpen(true);
            external.href = link.href;
            const frame = document.createElement('iframe');
            frame.title = 'Cuaderno de ' + title;
            frame.src = link.href;
            viewer.appendChild(frame);
            // Interrumpir la celda del tema para que el visor ocupe toda la tabla.
            const heading = topic.parentElement.querySelector('th[scope="rowgroup"]');
            const next = topic.nextElementSibling;
            if (heading) {
                active.heading = heading;
                heading.rowSpan = topic.sectionRowIndex + 1;
            }
            if (heading && next) {
                active.spacer = next.insertCell(0);
                active.spacer.rowSpan = 0;
                active.spacer.className = 'topic-spacer';
                active.spacer.setAttribute('aria-hidden', 'true');
            }
            topic.after(row);
            topic.scrollIntoView({ block: 'start' });
        });
    });
})();
