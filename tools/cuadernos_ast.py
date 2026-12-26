"""Regenera los HTML sin ejecutar código. Uso: python3 tools/cuadernos_ast.py /ruta/Analisis-de-Series-de-Tiempo
Dependencias: nbconvert 7, nbformat y beautifulsoup4.
El índice de la web define los títulos y los archivos que se publican.
"""
from pathlib import Path
import sys
import base64
import re
from html import escape
import nbformat
from bs4 import BeautifulSoup
from nbconvert import HTMLExporter

site = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).resolve() / 'volumen_I'
folder = site / 'contents/academy/aprendizaje/series-de-tiempo'
index = BeautifulSoup((folder/'series-de-tiempo.html').read_text(), 'html.parser')
repo = 'ErickEduardoAH/Analisis-de-Series-de-Tiempo'
exporter = HTMLExporter(template_name='lab', exclude_input_prompt=True,
                        exclude_output_prompt=True, embed_images=True)
def protect_boxes(nb):
    """Conservar los límites HTML mientras nbconvert interpreta el Markdown interior."""
    tags = {}
    for cell in nb.cells:
        if cell.cell_type != 'markdown' or '<div' not in cell.source:
            continue
        stack = []
        def marker(match):
            tag = match.group()
            if tag.startswith('</'):
                if not stack:  # cierre sobrante en algunos originales
                    return '\n\n'
                stack.pop()
            else:
                stack.append(tag)
                if 'border-left' in tag:
                    tag = tag.replace('<div ', '<div class="ast-box" ', 1)
            key = f'ASTBOXMARKER{len(tags)}END'
            tags[key] = tag
            return '\n\n'+key+'\n\n'
        cell.source = re.sub(r'<div\b[^>]*>|</div>',marker,cell.source)
        if stack:
            raise ValueError('Caja sin cierre en '+cell.source[:80])
    return tags

for link in index.select('a[href^="./cuaderno/"]'):
    name = Path(link['href']).stem
    title = escape(link.find_parent('tr').td.get_text(strip=True))
    path = source / (name+'.ipynb')
    nb = nbformat.read(path, as_version=4)
    # Sustituir la cabecera de imagen y conservar el aviso legal al pie.
    if nb.cells[0].source.startswith('![Cabecera'):
        nb.cells.pop(0)
    if nb.cells[0].source.startswith('**Licencia**'):
        nb.cells.append(nb.cells.pop(0))
    first = nb.cells[0]
    first.source = re.sub(r'^\s*<h1\b.*?</h1>\s*<h2\b.*?</h2>\s*','', first.source, count=1, flags=re.S)
    tags = protect_boxes(nb)
    html, _ = exporter.from_notebook_node(nb, resources={'metadata':{'path':str(source),'name':name}})
    html = re.sub(r'<p>(ASTBOXMARKER\d+END)</p>',lambda m: tags.pop(m[1]),html)
    if tags:
        raise ValueError(f'Caja incompleta en {name}: {tags}')
    image = '../Recursos/Vol1/valcross.png'
    if image in html:
        data = base64.b64encode((source/image).read_bytes()).decode()
        html = html.replace('src="'+image+'"', 'src="data:image/png;base64,'+data+'"')
    html = re.sub(r'<title>.*?</title>',f'<title>{title} · Análisis de Series de Tiempo</title>',html,count=1)
    html = html.replace('lang="en"','lang="es"',1).replace('</head>',
        '<link rel="stylesheet" href="../../../../../assets/css/cuadernos-ast.css?v=2"></head>')
    header = f"""<header class="ast">
      <a class="volume" href="../series-de-tiempo.html" target="_top">Análisis de Series de Tiempo · Volumen I</a>
      <h1>{title}</h1>
      <div class="byline"><span>Erick Eduardo Aguilar Hernández</span>
      <nav><a download href="https://raw.githubusercontent.com/{repo}/main/volumen_I/{path.name}">Descargar notebook</a>
      <a href="https://github.com/{repo}/blob/main/volumen_I/{path.name}" target="_blank" rel="noopener">Ver en GitHub ↗</a></nav></div>
    </header>
    <script>
    const download = document.querySelector('.ast a[download]');
    download.onclick = async event => {{
      event.preventDefault();
      try {{
        const response = await fetch(download.href);
        if (!response.ok) throw Error();
        const file = document.createElement('a');
        file.href = URL.createObjectURL(await response.blob());
        file.download = '{path.name}';
        file.click();
        setTimeout(() => URL.revokeObjectURL(file.href), 30000);
      }} catch {{ location.href = download.href; }}
    }};
    </script>"""
    assert '<main>' in html
    (folder/link['href']).write_text(html.replace('<main>', '<main>'+header,1))
    print(name,flush=True)
