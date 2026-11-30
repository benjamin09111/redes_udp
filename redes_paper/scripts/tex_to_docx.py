import os
import re
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

tex_path = r"c:\Users\Benjamin\Desktop\redes_paper\main.tex"
bib_path = r"c:\Users\Benjamin\Desktop\redes_paper\referencias.bib"
docx_out_path = r"c:\Users\Benjamin\Desktop\redes_paper\redes_paper.docx"

with open(tex_path, "r", encoding="utf-8") as f:
    raw_tex = f.read()

# Parse bibliography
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
        ref_str = f"{author} ({year}). {title}."
        if journal:
            ref_str += f" {journal}."
        if url:
            ref_str += f" Disponible en: {url}"
        bib_entries[key.strip()] = ref_str

citation_order = []
citation_map = {}
for match in re.finditer(r'\\cite[a-z]*\{([^}]+)\}', raw_tex):
    keys = [k.strip() for k in match.group(1).split(",")]
    for k in keys:
        if k not in citation_map:
            citation_order.append(k)
            citation_map[k] = len(citation_order)

def clean_latex(s):
    s = re.sub(r'\\cite[a-z]*\{([^}]+)\}', lambda m: f"[{', '.join(str(citation_map.get(k.strip(), '?')) for k in m.group(1).split(','))}]", s)
    s = re.sub(r'\\cref\{([^}]+)\}', r'ver referencia', s)
    s = re.sub(r'\\Cref\{([^}]+)\}', r'Ver referencia', s)
    s = re.sub(r'\\label\{[^}]+\}', '', s)
    s = re.sub(r'\\qty\{([^}]+)\}\{([^}]+)\}', r'\1 \2', s)
    s = re.sub(r'\\num\{([^}]+)\}', r'\1', s)
    s = re.sub(r'\\ang\{([^}]+)\}', r'\1°', s)
    s = re.sub(r'\\text(?:subscript|superscript)?\{([^}]+)\}', r'\1', s)
    s = re.sub(r'\\texttt\{([^}]+)\}', r'\1', s)
    s = re.sub(r'\\textbf\{([^}]+)\}', r'**\1**', s)
    s = re.sub(r'\\emph\{([^}]+)\}', r'*\1*', s)
    s = re.sub(r'\\textit\{([^}]+)\}', r'*\1*', s)
    s = re.sub(r'\\url\{([^}]+)\}', r'\1', s)
    s = s.replace(r'\%', '%').replace(r'\&', '&').replace(r'\_', '_').replace(r'\#', '#')
    s = s.replace(r'\G', 'G').replace(r'\V', 'V').replace(r'\E', 'E')
    s = s.replace(r'\Lmax', 'L_max').replace(r'\hmix', 'h_mix').replace(r'\tnoventa', 't_90')
    s = s.replace(r'~', ' ').replace(r'\quad', ' ').replace(r'\dots', '...')
    s = s.replace(r'\,', ' ').replace(r'---', '—').replace(r'--', '–')
    s = s.replace(r'``', '"').replace(r"''", '"')
    s = s.replace(r'\medskip', '').replace(r'\noindent', '')
    return s.strip()

doc = docx.Document()
for sec in doc.sections:
    sec.top_margin = Inches(1.0)
    sec.bottom_margin = Inches(1.0)
    sec.left_margin = Inches(1.0)
    sec.right_margin = Inches(1.0)

normal_style = doc.styles['Normal']
normal_style.font.name = 'Calibri'
normal_style.font.size = Pt(11)
normal_style.font.color.rgb = RGBColor(0x22, 0x22, 0x22)
normal_style.paragraph_format.line_spacing = 1.15
normal_style.paragraph_format.space_after = Pt(6)

def add_p(doc, text, bold=False, italic=False, space_after=6, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    if align:
        p.alignment = align
    parts = re.split(r'(\*\*.*?\*\*|\*.*?\*)', text)
    for part in parts:
        if part.startswith('**') and part.endswith('**'):
            run = p.add_run(part[2:-2])
            run.bold = True
        elif part.startswith('*') and part.endswith('*'):
            run = p.add_run(part[1:-1])
            run.italic = True
        else:
            run = p.add_run(part)
            if bold:
                run.bold = True
            if italic:
                run.italic = True
    return p

# Extract Title
title_m = re.search(r'\\title\{([^}]+)\}', raw_tex)
doc_title = title_m.group(1).replace('--', '–') if title_m else "Ruteo resiliente de UAV para muestreo atmosférico en la bahía de Quintero–Puchuncaví"

p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_after = Pt(12)
r_t = p_title.add_run(clean_latex(doc_title))
r_t.font.name = 'Calibri'
r_t.font.size = Pt(18)
r_t.font.bold = True
r_t.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

p_auth = doc.add_paragraph()
p_auth.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_auth.paragraph_format.space_after = Pt(16)
r_a = p_auth.add_run("Benjamín Aceituno · Aldo Morales · Benjamín Morales · Benjamín Polanco\n")
r_a.font.size = Pt(11)
r_a.bold = True
r_aff = p_auth.add_run("Escuela de Informática y Telecomunicaciones, Facultad de Ingeniería y Ciencias\nUniversidad Diego Portales, Santiago, Chile\nCIT3435 Algoritmos de Ruteo y Redes Resilientes — Prof. Nicolás Boettcher — Noviembre de 2026")
r_aff.font.size = Pt(9.5)
r_aff.font.color.rgb = RGBColor(0x55, 0x55, 0x55)

# Abstract
abs_m = re.search(r'\\begin\{abstract\}(.*?)\\end\{abstract\}', raw_tex, re.DOTALL)
if abs_m:
    p_abs_h = doc.add_paragraph()
    p_abs_h.paragraph_format.space_before = Pt(8)
    p_abs_h.paragraph_format.space_after = Pt(4)
    r_ah = p_abs_h.add_run("RESUMEN")
    r_ah.bold = True
    r_ah.font.size = Pt(11)
    r_ah.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
    
    for sub_p in abs_m.group(1).strip().split("\n\n"):
        if sub_p.strip():
            p_ab = add_p(doc, clean_latex(sub_p.strip()), space_after=6)
            p_ab.paragraph_format.left_indent = Inches(0.4)
            p_ab.paragraph_format.right_indent = Inches(0.4)

doc.add_paragraph().paragraph_format.space_after = Pt(10)

# Process only body between \maketitle and \printbibliography or \end{document}
body_start = raw_tex.find(r'\maketitle')
if body_start != -1:
    body_text = raw_tex[body_start + len(r'\maketitle'):]
else:
    body_text = raw_tex

lines = body_text.splitlines()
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
        if table_lines:
            if table_caption:
                p_c = doc.add_paragraph()
                p_c.paragraph_format.space_before = Pt(8)
                p_c.paragraph_format.space_after = Pt(4)
                r_c = p_c.add_run(f"Tabla: {clean_latex(table_caption)}")
                r_c.bold = True
                r_c.font.size = Pt(9.5)
            
            rows_data = []
            for tl in table_lines:
                tl = tl.strip()
                if not tl or any(tl.startswith(x) for x in [r'\toprule', r'\midrule', r'\bottomrule', r'\addlinespace', r'\begin{tabular', r'\end{tabular']):
                    continue
                if '&' in tl:
                    cells = [clean_latex(c.strip().replace(r'\\', '')) for c in tl.split('&')]
                    rows_data.append(cells)
            
            if rows_data:
                col_count = max(len(r) for r in rows_data)
                tbl = doc.add_table(rows=len(rows_data), cols=col_count)
                tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
                for r_idx, row_vals in enumerate(rows_data):
                    for c_idx, val in enumerate(row_vals):
                        if c_idx < col_count:
                            cell = tbl.cell(r_idx, c_idx)
                            cell.text = val
                            if r_idx == 0:
                                for p in cell.paragraphs:
                                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                                    for r in p.runs:
                                        r.bold = True
                                        r.font.size = Pt(9)
                                tcPr = cell._element.get_or_add_tcPr()
                                shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="EBF2F7"/>')
                                tcPr.append(shd)
                            else:
                                for p in cell.paragraphs:
                                    for r in p.runs:
                                        r.font.size = Pt(9)
                doc.add_paragraph().paragraph_format.space_after = Pt(6)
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
        p_code = doc.add_paragraph()
        p_code.paragraph_format.left_indent = Inches(0.4)
        p_code.paragraph_format.space_before = Pt(4)
        p_code.paragraph_format.space_after = Pt(6)
        r_code = p_code.add_run('\n'.join(listing_lines))
        r_code.font.name = 'Consolas'
        r_code.font.size = Pt(9)
        r_code.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
        continue
    if in_listing:
        listing_lines.append(stripped)
        continue

    if stripped.startswith('%') or not stripped:
        continue
    if any(stripped.startswith(x) for x in [r'\documentclass', r'\usepackage', r'\addbibresource', r'\begin{document}', r'\maketitle', r'\end{document}', r'\printbibliography', r'\PassOptionsToPackage', r'\setlength', r'\sisetup', r'\graphicspath', r'\usetikzlibrary', r'\floatname', r'\renewcommand', r'\algrenewcommand', r'\lstset', r'\crefname', r'\Crefname', r'\newcolumntype', r'\date']):
        continue

    # Headings
    if stripped.startswith(r'\section*{') or stripped.startswith(r'\section{'):
        sec_m = re.search(r'\\section\*?\{([^}]+)\}', stripped)
        if sec_m:
            h = doc.add_heading(level=1)
            h.paragraph_format.space_before = Pt(14)
            h.paragraph_format.space_after = Pt(4)
            r = h.add_run(clean_latex(sec_m.group(1)))
            r.font.name = 'Calibri'
            r.font.size = Pt(14)
            r.bold = True
            r.font.color.rgb = RGBColor(0x00, 0x33, 0x66)
            continue

    if stripped.startswith(r'\subsection*{') or stripped.startswith(r'\subsection{'):
        subsec_m = re.search(r'\\subsection\*?\{([^}]+)\}', stripped)
        if subsec_m:
            h = doc.add_heading(level=2)
            h.paragraph_format.space_before = Pt(10)
            h.paragraph_format.space_after = Pt(3)
            r = h.add_run(clean_latex(subsec_m.group(1)))
            r.font.name = 'Calibri'
            r.font.size = Pt(12)
            r.bold = True
            r.font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)
            continue

    if stripped.startswith(r'\subsubsection{'):
        subsubsec_m = re.search(r'\\subsubsection\{([^}]+)\}', stripped)
        if subsubsec_m:
            h = doc.add_heading(level=3)
            h.paragraph_format.space_before = Pt(8)
            h.paragraph_format.space_after = Pt(2)
            r = h.add_run(clean_latex(subsubsec_m.group(1)))
            r.font.name = 'Calibri'
            r.font.size = Pt(11)
            r.bold = True
            r.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
            continue

    if stripped.startswith(r'\item'):
        item_text = stripped[5:].strip()
        m_custom = re.match(r'\[([^\]]+)\]\s*(.*)', item_text)
        if m_custom:
            lbl, rst = m_custom.groups()
            p_i = add_p(doc, f"{clean_latex(lbl)} {clean_latex(rst)}", space_after=4)
            p_i.paragraph_format.left_indent = Inches(0.3)
        else:
            p_i = add_p(doc, f"• {clean_latex(item_text)}", space_after=4)
            p_i.paragraph_format.left_indent = Inches(0.3)
        continue

    if any(stripped.startswith(x) for x in [r'\begin{equation}', r'\end{equation}', r'\begin{align}', r'\end{align}', r'\begin{enumerate}', r'\end{enumerate}', r'\begin{itemize}', r'\end{itemize}']):
        continue

    cl = clean_latex(stripped)
    if cl:
        add_p(doc, cl, space_after=6)

# Append References
h_ref = doc.add_heading(level=1)
h_ref.paragraph_format.space_before = Pt(16)
h_ref.paragraph_format.space_after = Pt(6)
r_ref = h_ref.add_run("Referencias")
r_ref.font.name = 'Calibri'
r_ref.font.size = Pt(14)
r_ref.bold = True
r_ref.font.color.rgb = RGBColor(0x00, 0x33, 0x66)

for idx, key in enumerate(citation_order, 1):
    ref_body = bib_entries.get(key, f"Referencia: {key}")
    p_ref = add_p(doc, f"[{idx}] {clean_latex(ref_body)}", space_after=4)
    p_ref.paragraph_format.left_indent = Inches(0.3)
    p_ref.paragraph_format.first_line_indent = Inches(-0.3)
    for r in p_ref.runs:
        r.font.size = Pt(9.5)

doc.save(docx_out_path)
print(f"Updated DOCX cleanly at: {docx_out_path}")
