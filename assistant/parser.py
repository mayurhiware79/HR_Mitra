"""Parse the handbook Markdown into structured sections and evidence units.

The parser reads whatever document is behind HANDBOOK_PATH and derives its
structure from the headings it finds. It makes no assumptions about policy
content.

- Section: a "### 4.2 Earned leave" (or appendix "A.1") block.
- Unit: a sentence, table row, or list item inside a section. Units carry
  character offsets back into the original text so evidence can be highlighted.
- Superseded content (Appendix A, or sections whose title says so) is flagged
  and kept out of current-policy retrieval.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

CHAPTER_RE = re.compile(r"^## (\d+)\. (.+?)\s*$")
APPENDIX_RE = re.compile(r"^## (Appendix [A-Z]): (.+?)\s*$")
SECTION_RE = re.compile(r"^### (\d+\.\d+|[A-Z]\.\d+) (.+?)\s*$")
TABLE_ROW_RE = re.compile(r"^\s*\|.*\|\s*$")
SEP_ROW_RE = re.compile(r"^\s*\|?\s*:?-{2,}.*$")
SUPERSEDED_WORDS = ("superseded", "no longer in force", "old policy")
SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9₹\-“(\"])")


@dataclass
class Unit:
    """One retrievable piece of evidence: sentence, table row, or list item."""
    text: str
    kind: str = "sentence"        # sentence | table_row | list_item | example
    start: int = 0
    end: int = 0

    @property
    def is_example(self) -> bool:
        t = self.text.lstrip().lower()
        return t.startswith("example") or t.startswith("how to") or "example:" in t[:80]


@dataclass
class Section:
    section_id: str               # "4.2" or "A.1"
    title: str
    chapter: str                  # "4" or "A"
    chapter_title: str
    start: int                    # offset of the "###" line in the full text
    end: int
    superseded: bool
    body: str = ""
    units: list[Unit] = field(default_factory=list)

    @property
    def label(self) -> str:
        return f"{self.section_id} {self.title}".strip()


@dataclass
class ParsedHandbook:
    sections: list[Section]
    text: str

    def current(self) -> list[Section]:
        return [s for s in self.sections if not s.superseded]

    def superseded(self) -> list[Section]:
        return [s for s in self.sections if s.superseded]

    def by_id(self, section_id: str):
        return next((s for s in self.sections if s.section_id == section_id), None)


def _offsets_for(sentences: list[str], text: str, base: int) -> list[Unit]:
    """Attach offsets by locating each sentence in order after `base`."""
    units, cursor = [], base
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        idx = text.find(s, cursor)
        start = idx if idx >= 0 else cursor
        units.append(Unit(text=s, start=start, end=start + len(s)))
        cursor = start + len(s)
    return units


def _table_units(body: str) -> list[Unit]:
    """Markdown table -> one readable text unit per data row, headers repeated."""
    rows = [ln for ln in body.split("\n") if TABLE_ROW_RE.match(ln)]
    parsed: list[list[str]] = []
    for ln in rows:
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        if all(re.match(r"^:?-{2,}:?$", c or "-") for c in cells):
            continue
        parsed.append(cells)
    if len(parsed) < 2:
        return []
    header, data = parsed[0], parsed[1:]
    out = []
    for row in data:
        if len(row) == len(header) and any(c for c in row):
            text = "; ".join(f"{h} {v}" for h, v in zip(header, row) if v)
            out.append(Unit(text=text, kind="table_row"))
    return out


def _list_items(body: str) -> list[str]:
    out = []
    for line in body.split("\n"):
        m = re.match(r"^\s*[-*]\s+(.+)$", line) or re.match(r"^\s*\d+\.\s+(.+)$", line)
        if m:
            out.append(m.group(1).strip())
    return out


def _build_units(section: Section, text: str, body_start: int) -> list[Unit]:
    units: list[Unit] = [Unit(text=section.label, kind="heading", start=section.start,
                              end=section.start + len(section.label))]
    body_lines = section.body.split("\n")
    for u in _table_units(section.body):
        # locate the first data row's distinctive cell to anchor the offset
        anchor = u.text.split(";")[0].split()[-1] if u.text else ""
        row_off = body_start
        for i, ln in enumerate(body_lines):
            if anchor and anchor in ln:
                row_off = body_start + sum(len(l) + 1 for l in body_lines[:i])
                break
        u.start, u.end = row_off, row_off + 200
        units.append(u)
    # sentences from non-table body; drop example blocks and their step lists
    cleaned_lines = []
    for ln in section.body.split("\n"):
        if TABLE_ROW_RE.match(ln):
            continue
        cleaned_lines.append(ln)
    blocks = "\n".join(cleaned_lines).split("\n\n")
    kept: list[str] = []
    skip_lists = False
    for blk in blocks:
        stripped = blk.strip()
        low = stripped.lower()
        is_list_block = bool(stripped) and all(
            re.match(r"^([-*]|\d+\.)\s", line) for line in stripped.split("\n") if line.strip())
        if low.startswith("example") or low.startswith("how to"):
            skip_lists = True
            continue
        if skip_lists and is_list_block:
            continue
        if stripped and not is_list_block:
            skip_lists = False
        kept.append(stripped)
    cleaned = "\n\n".join(kept)
    sents = [s for para in cleaned.split("\n\n") for s in SENTENCE_SPLIT.split(para.strip()) if s.strip()]
    for li in _list_items(cleaned):
        sents.append(li)
    for u in _offsets_for(sents, text, body_start):
        if u.is_example:
            u.kind = "example"
        elif re.match(r"^[-*]\s", u.text) or re.match(r"^\d+\.\s", u.text):
            u.kind = "list_item"
        units.append(u)
    return units


def parse_handbook(text: str) -> ParsedHandbook:
    lines = text.split("\n")
    sections: list[Section] = []
    chapter, chapter_title = "", ""
    cur: Section | None = None
    body_start = 0
    pos = 0

    def finalize(sec: Section):
        sec.end = pos
        sec.units = _build_units(sec, text, sec._body_start)  # type: ignore[attr-defined]

    for line in lines:
        m_sec = SECTION_RE.match(line)
        m_ch = CHAPTER_RE.match(line)
        m_app = APPENDIX_RE.match(line)
        if m_sec or m_ch or m_app:
            if cur is not None:
                finalize(cur)
                cur = None
        if m_ch:
            chapter, chapter_title = m_ch.group(1), m_ch.group(2)
        elif m_app:
            chapter, chapter_title = m_app.group(1).split()[-1], m_app.group(2)
        elif m_sec:
            superseded = chapter == "A" or any(w in m_sec.group(2).lower() for w in SUPERSEDED_WORDS)
            cur = Section(section_id=m_sec.group(1), title=m_sec.group(2), chapter=chapter,
                          chapter_title=chapter_title, start=pos, end=pos, superseded=superseded)
            cur._body_start = pos + len(line) + 1  # type: ignore[attr-defined]
            body_start = cur._body_start  # type: ignore[attr-defined]
            sections.append(cur)
        elif cur is not None:
            cur.body += line + "\n"
        pos += len(line) + 1
    if cur is not None:
        finalize(cur)

    return ParsedHandbook(sections=sections, text=text)
