from __future__ import annotations

import re
import sys
from pathlib import Path

try:
    from docx import Document
    from docx.enum.section import WD_ORIENT
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Cm, Mm, Pt, RGBColor
except ImportError:
    print(
        "Не установлен пакет python-docx.\n"
        "Установите его командой:\n\n"
        "  python3 -m pip install python-docx\n"
    )
    sys.exit(1)


PROJECT_ROOT = Path(__file__).resolve().parents[1]
SOURCE_FILE = PROJECT_ROOT / "ПЗ_XPARK"
OUTPUT_FILE = PROJECT_ROOT / "ПЗ_XPARK.docx"

FONT_NAME = "Times New Roman"
FONT_SIZE = Pt(14)

SECTION_TITLES = {
    "АННОТАЦИЯ",
    "СОДЕРЖАНИЕ",
    "ВВЕДЕНИЕ",
    "ЗАКЛЮЧЕНИЕ",
    "СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ",
    "ПЕРЕЧЕНЬ ПРИНЯТЫХ СОКРАЩЕНИЙ",
    "ПРИЛОЖЕНИЕ 1(ОБЯЗАТЕЛЬНОЕ) – ЛИСТИНГ ПРОГРАММЫ",
}


def configure_document(document: Document) -> None:
    section = document.sections[0]
    section.orientation = WD_ORIENT.PORTRAIT
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.left_margin = Mm(30)
    section.right_margin = Mm(15)
    section.top_margin = Mm(20)
    section.bottom_margin = Mm(20)

    normal_style = document.styles["Normal"]
    normal_style.font.name = FONT_NAME
    normal_style.font.size = FONT_SIZE
    normal_style.font.color.rgb = RGBColor(0, 0, 0)
    normal_style.element.rPr.rFonts.set(qn("w:eastAsia"), FONT_NAME)

    paragraph_format = normal_style.paragraph_format
    paragraph_format.line_spacing = 1.5
    paragraph_format.first_line_indent = Cm(1.25)
    paragraph_format.space_before = Pt(0)
    paragraph_format.space_after = Pt(0)


def set_run_font(paragraph) -> None:
    for run in paragraph.runs:
        run.font.name = FONT_NAME
        run.font.size = FONT_SIZE
        run.font.color.rgb = RGBColor(0, 0, 0)
        run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_NAME)


def set_paragraph_format(paragraph, *, first_line: bool = True) -> None:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    paragraph.paragraph_format.line_spacing = 1.5
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.first_line_indent = Cm(1.25) if first_line else Cm(0)


def set_cell_borders(table) -> None:
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)

    for border_name in ("top", "left", "bottom", "right", "insideH", "insideV"):
        border = OxmlElement(f"w:{border_name}")
        border.set(qn("w:val"), "single")
        border.set(qn("w:sz"), "4")
        border.set(qn("w:space"), "0")
        border.set(qn("w:color"), "000000")
        borders.append(border)


def normalize_list_line(line: str) -> str:
    stripped = line.strip()

    if stripped.startswith(""):
        return f"– {stripped[1:].strip()}"

    if re.match(r"^\d+\)\s*", stripped):
        return re.sub(r"^\d+\)\s*", "– ", stripped)

    return line


def is_title(line: str) -> bool:
    stripped = line.strip()
    if stripped in SECTION_TITLES:
        return True
    return bool(re.match(r"^\d+\.\s+[А-ЯЁA-Z][А-ЯЁA-Z\s]+$", stripped))


def is_subtitle(line: str) -> bool:
    return bool(re.match(r"^\d+\.\d+\.\s+", line.strip()))


def is_table_title(line: str) -> bool:
    return bool(re.match(r"^Таблица\s+\d+\.\d+\s+", line.strip()))


def is_table_header(line: str) -> bool:
    return line.strip() == "Поле\tТип данных\tОписание"


def parse_table(lines: list[str], start_index: int) -> tuple[list[list[str]], int]:
    rows = [["Поле", "Тип данных", "Описание"]]
    index = start_index + 1

    while index < len(lines):
        line = lines[index].strip()
        if not line:
            break
        if line.startswith("Таблица ") or is_title(line) or is_subtitle(line):
            break

        cells = line.split("\t")
        if len(cells) == 3:
            rows.append(cells)
            index += 1
            continue

        break

    return rows, index


def add_table(document: Document, rows: list[list[str]]) -> None:
    table = document.add_table(rows=len(rows), cols=3)
    set_cell_borders(table)

    for row_index, row in enumerate(rows):
        for cell_index, value in enumerate(row):
            cell = table.cell(row_index, cell_index)
            cell.text = value
            for paragraph in cell.paragraphs:
                set_paragraph_format(paragraph, first_line=False)
                paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
                set_run_font(paragraph)
                if row_index == 0:
                    for run in paragraph.runs:
                        run.bold = True


def add_heading_paragraph(document: Document, text: str, *, subtitle: bool = False) -> None:
    paragraph = document.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER if not subtitle else WD_ALIGN_PARAGRAPH.LEFT
    set_paragraph_format(paragraph, first_line=False)

    run = paragraph.add_run(text)
    run.bold = True
    run.font.name = FONT_NAME
    run.font.size = FONT_SIZE
    run.font.color.rgb = RGBColor(0, 0, 0)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_NAME)


def add_text_paragraph(document: Document, text: str) -> None:
    text = normalize_list_line(text)
    paragraph = document.add_paragraph()

    is_list = text.strip().startswith("– ")
    set_paragraph_format(paragraph, first_line=not is_list)

    if is_list:
        paragraph.paragraph_format.left_indent = Cm(1.25)
        paragraph.paragraph_format.first_line_indent = Cm(-0.5)

    run = paragraph.add_run(text.strip())
    run.font.name = FONT_NAME
    run.font.size = FONT_SIZE
    run.font.color.rgb = RGBColor(0, 0, 0)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_NAME)


def build_document(source: Path, output: Path) -> None:
    if not source.exists():
        raise FileNotFoundError(f"Файл не найден: {source}")

    lines = source.read_text(encoding="utf-8").splitlines()
    document = Document()
    configure_document(document)

    index = 0
    while index < len(lines):
        raw_line = lines[index]
        line = raw_line.strip()

        if not line or line == " ":
            index += 1
            continue

        if is_table_title(line):
            add_heading_paragraph(document, line, subtitle=True)
            index += 1
            continue

        if is_table_header(line):
            table_rows, next_index = parse_table(lines, index)
            add_table(document, table_rows)
            index = next_index
            continue

        if is_subtitle(line):
            add_heading_paragraph(document, line, subtitle=True)
            index += 1
            continue

        if is_title(line):
            add_heading_paragraph(document, line)
            index += 1
            continue

        add_text_paragraph(document, raw_line)
        index += 1

    document.save(output)


def main() -> None:
    build_document(SOURCE_FILE, OUTPUT_FILE)
    print(f"Word-документ создан: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
