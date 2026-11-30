import os
import re

tex_path = r"c:\Users\Benjamin\Desktop\redes_paper\main.tex"
bib_path = r"c:\Users\Benjamin\Desktop\redes_paper\referencias.bib"
html_out_path = r"c:\Users\Benjamin\Desktop\redes_paper\redes_paper.html"

with open(tex_path, "r", encoding="utf-8") as f:
    raw_tex = f.read()

bib_entries = {}
if os.path.exists(bib_path):
    with open(bib_path, "r", encoding="utf-8") as f:
        bib_text = f.read()
    raw_entries = re.findall(r'@(\w+)\{([^,]+),\s*(.*?)\n\}', bib_text, re.DOTALL)
    for entry_type, key, body in raw_entries:
        fields = {}
        for line in body.splitlines():
            line = line.strip()
            if "=" in line:
                k, v = line.split("=", 1)
                k = k.strip().lower()
                v = v.strip().strip(",").strip('"').strip("{").strip("}")
                fields[k] = v
        author = fields.get("author", "Anon.")
        title = fields.get("title", "Sin título")
        year = fields.get("year", fields.get("date", ""))
        journal = fields.get("journal", fields.get("booktitle", fields.get("publisher", "")))
        url = fields.get("url", "")
        ref_str = f"<strong>{author}</strong> ({year}). <em>{title}</em>."
        if journal:
            ref_str += f" <em>{journal}</em>."
        if url:
            ref_str += f' Disponible en: <a href="{url}">{url}</a>'
        bib_entries[key.strip()] = ref_str

citation_order = []
citation_map = {}
for match in re.finditer(r'\\cite[a-z]*\{([^}]+)\}', raw_tex):
    keys = [k.strip() for k in match.group(1).split(",")]
    for k in keys:
        if k not in citation_map:
            citation_order.append(k)
            citation_map[k] = len(citation_order)

def clean_inline(s):
    s = re.sub(r'\\cite[a-z]*\{([^}]+)\}', lambda m: f"<sup>[{', '.join(str(citation_map.get(k.strip(), '?')) for k in m.group(1).split(','))}]</sup>", s)
    s = re.sub(r'\\label\{[^}]+\}', '', s)
    s = re.sub(r'\\qty\{([^}]+)\}\{([^}]+)\}', r'\1 \2', s)
    s = re.sub(r'\\num\{([^}]+)\}', r'\1', s)
    s = re.sub(r'\\ang\{([^}]+)\}', r'\1°', s)
    s = re.sub(r'\\text(?:subscript|superscript)?\{([^}]+)\}', r'\1', s)
    s = re.sub(r'\\texttt\{([^}]+)\}', r'<code>\1</code>', s)
    s = re.sub(r'\\textbf\{([^}]+)\}', r'<strong>\1</strong>', s)
    s = re.sub(r'\\emph\{([^}]+)\}', r'<em>\1</em>', s)
    s = re.sub(r'\\textit\{([^}]+)\}', r'<em>\1</em>', s)
    s = re.sub(r'\\url\{([^}]+)\}', r'<a href="\1">\1</a>', s)
    s = s.replace(r'\%', '%').replace(r'\&', '&').replace(r'\_', '_').replace(r'\#', '#')
    s = s.replace(r'\G', 'G').replace(r'\V', 'V').replace(r'\E', 'E')
    s = s.replace(r'\Lmax', 'L<sub>max</sub>').replace(r'\hmix', 'h<sub>mix</sub>').replace(r'\tnoventa', 't<sub>90</sub>')
    s = s.replace(r'~', ' ').replace(r'\quad', '&nbsp;&nbsp;').replace(r'\dots', '...')
    s = s.replace(r'\,', ' ').replace(r'---', '&mdash;').replace(r'--', '&ndash;')
    s = s.replace(r'``', '&ldquo;').replace(r"''", '&rdquo;')
    return s.strip()

html = []
html.append("""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Ruteo Resiliente de UAV - Bahía Quintero</title>
<style>
body { font-family: Calibri, 'Segoe UI', Arial, sans-serif; max-width: 900px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #222; }
h1.title { color: #003366; text-align: center; font-size: 26px; margin-bottom: 8px; }
.authors { text-align: center; font-weight: bold; margin-bottom: 4px; font-size: 15px; }
.affiliation { text-align: center; font-size: 13px; color: #555; margin-bottom: 25px; }
.abstract-box { background: #f8fafc; border-left: 4px solid #003366; padding: 15px 20px; margin: 25px 0; font-size: 14px; }
h2 { color: #003366; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin-top: 30px; font-size: 20px; }
h3 { color: #1b4f72; margin-top: 22px; font-size: 16px; }
h4 { color: #333; margin-top: 16px; font-size: 14px; }
table { border-collapse: collapse; width: 100%; margin: 20px 0; font-size: 13px; }
th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
th { background-color: #ebf2f7; font-weight: bold; }
caption { caption-side: top; text-align: left; font-weight: bold; font-size: 13px; padding-bottom: 6px; }
pre { background: #f1f5f9; padding: 12px; border-radius: 4px; font-family: Consolas, monospace; font-size: 13px; overflow-x: auto; }
code { font-family: Consolas, monospace; background: #f1f5f9; padding: 2px 4px; border-radius: 3px; font-size: 13px; }
ul, ol { padding-left: 24px; }
li { margin-bottom: 6px; }
.ref-list { font-size: 13px; list-style: none; padding-left: 0; }
.ref-list li { margin-bottom: 8px; text-indent: -24px; padding-left: 24px; }
</style>
</head>
<body>
""")

# Title & Authors
title_m = re.search(r'\\title\{([^}]+)\}', raw_tex)
doc_title = title_m.group(1).replace('--', '&ndash;') if title_m else "Ruteo resiliente de UAV para muestreo atmosférico"
html.append(f'<h1 class="title">{doc_title}</h1>')
html.append('<div class="authors">Benjamín Aceituno · Aldo Morales · Benjamín Morales · Benjamín Polanco</div>')
html.append('<div class="affiliation">Escuela de Informática y Telecomunicaciones, Facultad de Ingeniería y Ciencias<br>Universidad Diego Portales, Santiago, Chile<br>CIT3435 Algoritmos de Ruteo y Redes Resilientes — Prof. Nicolás Boettcher — Noviembre de 2026</div>')

# Abstract
abstract_m = re.search(r'\\begin\{abstract\}(.*?)\\end\{abstract\}', raw_tex, re.DOTALL)
if abstract_m:
    html.append('<div class="abstract-box"><strong>RESUMEN</strong><br>')
    for p in abstract_m.group(1).strip().split("\n\n"):
        if p.strip():
            html.append(f'<p>{clean_inline(p.strip())}</p>')
    html.append('</div>')

lines = raw_tex.splitlines()
in_abstract = False
in_table = False
table_lines = []
table_caption = ""
in_listing = False
listing_lines = []

for line in lines:
    stripped = line.strip()
    if r'\begin{abstract}' in stripped:
        in_abstract = True
        continue
    if r'\end{abstract}' in stripped:
        in_abstract = False
        continue
    if in_abstract:
        continue

    if r'\begin{table}' in stripped:
        in_table = True
        table_lines = []
        table_caption = ""
        continue
    if r'\end{table}' in stripped:
        in_table = False
        html.append('<table>')
        if table_caption:
            html.append(f'<caption>Tabla: {clean_inline(table_caption)}</caption>')
        header_done = False
        for tl in table_lines:
            tl = tl.strip()
            if not tl or any(tl.startswith(x) for x in [r'\toprule', r'\midrule', r'\bottomrule', r'\addlinespace', r'\begin{tabular', r'\end{tabular']):
                continue
            if '&' in tl:
                cells = [clean_inline(c.strip().replace(r'\\', '')) for c in tl.split('&')]
                if not header_done:
                    html.append('<thead><tr>' + ''.join(f'<th>{c}</th>' for c in cells) + '</tr></thead><tbody>')
                    header_done = True
                else:
                    html.append('<tr>' + ''.join(f'<td>{c}</td>' for c in cells) + '</tr>')
        if header_done:
            html.append('</tbody>')
        html.append('</table>')
        continue

    if in_table:
        if r'\caption{' in stripped:
            cap_m = re.search(r'\\caption\{([^}]+)\}', stripped)
            if cap_m:
                table_caption = cap_m.group(1)
        table_lines.append(stripped)
        continue

    if r'\begin{lstlisting}' in stripped:
        in_listing = True
        listing_lines = []
        continue
    if r'\end{lstlisting}' in stripped:
        in_listing = False
        html.append('<pre><code>' + '\n'.join(listing_lines) + '</code></pre>')
        continue
    if in_listing:
        listing_lines.append(stripped)
        continue

    if stripped.startswith('%') or not stripped:
        continue
    if any(stripped.startswith(x) for x in [r'\documentclass', r'\usepackage', r'\addbibresource', r'\begin{document}', r'\maketitle', r'\end{document}', r'\printbibliography']):
        continue

    if stripped.startswith(r'\section*{') or stripped.startswith(r'\section{'):
        sec_title = re.search(r'\\section\*?\{([^}]+)\}', stripped).group(1)
        html.append(f'<h2>{clean_inline(sec_title)}</h2>')
        continue
    if stripped.startswith(r'\subsection*{') or stripped.startswith(r'\subsection{'):
        subsec_title = re.search(r'\\subsection\*?\{([^}]+)\}', stripped).group(1)
        html.append(f'<h3>{clean_inline(subsec_title)}</h3>')
        continue
    if stripped.startswith(r'\subsubsection{'):
        subsubsec_title = re.search(r'\\subsubsection\{([^}]+)\}', stripped).group(1)
        html.append(f'<h4>{clean_inline(subsubsec_title)}</h4>')
        continue

    if stripped.startswith(r'\item'):
        item_text = stripped[5:].strip()
        m_custom = re.match(r'\[([^\]]+)\]\s*(.*)', item_text)
        if m_custom:
            lbl, rst = m_custom.groups()
            html.append(f'<p style="padding-left: 20px;"><strong>{clean_inline(lbl)}</strong> {clean_inline(rst)}</p>')
        else:
            html.append(f'<ul><li>{clean_inline(item_text)}</li></ul>')
        continue

    if any(stripped.startswith(x) for x in [r'\begin{equation}', r'\end{equation}', r'\begin{align}', r'\end{align}', r'\begin{enumerate}', r'\end{enumerate}', r'\begin{itemize}', r'\end{itemize}']):
        continue

    cl = clean_inline(stripped)
    if cl:
        html.append(f'<p>{cl}</p>')

# Bibliography
html.append('<h2>Referencias</h2><ol class="ref-list">')
for idx, key in enumerate(citation_order, 1):
    ref_body = bib_entries.get(key, f"Referencia: {key}")
    html.append(f'<li>[{idx}] {ref_body}</li>')
html.append('</ol>')

html.append('</body></html>')

with open(html_out_path, "w", encoding="utf-8") as f:
    f.write('\n'.join(html))

print(f"Successfully generated HTML at: {html_out_path}")

