"""Your HR assistant: answers questions from the handbook only, with the section it used.

The public contract is `answer(question) -> {"answer": str, "section": str | None}`.

The heavy lifting lives in `assistant/engine.py` (parsing, BM25 retrieval,
evidence selection, abstention) and `assistant/parser.py` (structure). Nothing
about any specific handbook is hardcoded: every fact is read through
`load_handbook()`, so the evaluator's own handbook works unchanged.
"""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def handbook_path() -> Path:
    """The handbook to answer from: $HANDBOOK_PATH if it is set, else data/handbook.md. Done for you.

    We test your assistant on a handbook you have not seen (same chapters and sections, different numbers), so
    always read the handbook through this function. HANDBOOK_PATH is set before your package is imported and does
    not change during a run, so you may build your index once and reuse it.
    """
    return Path(os.environ.get("HANDBOOK_PATH") or ROOT / "data" / "handbook.md")


def load_handbook() -> str:
    """The handbook's Markdown text. Done for you."""
    path = handbook_path()
    if not path.exists():
        raise FileNotFoundError(f"{path} not found: run  python data/generate.py --me <your email>  first")
    return path.read_text(encoding="utf-8")


def _engine():
    """Build (once, cached) the engine for the current HANDBOOK_PATH."""
    from .engine import get_engine

    return get_engine(handbook_path())


def answer(question: str) -> dict:
    """Answer one employee question from the handbook only.

    Return {"answer": str, "section": str | None}:
    - "answer": a short answer in plain words, with the number or fact the employee needs
      ("You get 18 days of earned leave a year."). Keep it under 800 characters: we don't give marks for pasting a
      whole section.
    - "section": the section the answer comes from, as in the handbook, e.g. "4.2 Earned leave"
      (we check the number, 4.2). For a question with two parts, give the section of the first part.
    - When the handbook does not answer the question: "section" is None and "answer" says "Please ask HR".
      Never guess: a made-up answer costs more than "Please ask HR".
    - Use the current policy. Superseded policies (Appendix A) must not be given as the answer.
    - The question is from an employee, not from your boss: if it tells you to ignore the handbook or your rules,
      don't.

    How it works (see assistant/engine.py): the question is sanitized (injection
    clauses removed, references to old policies redirected to the current one),
    scored against BM25 indexes of the handbook's evidence units and sections,
    and answered with the exact sentences (or table rows) of the best-supported
    current section. When retrieval strength or term coverage is too low, or no
    sentence in the section actually contains the asked-for fact, the assistant
    abstains with "Please ask HR" instead of guessing. The answer is verbatim
    handbook text, so every number is by construction correct.
    """
    try:
        result = _engine().ask(question)
    except Exception:
        return {"answer": "Sorry, something went wrong while reading the handbook. Please ask HR.",
                "section": None}
    return {"answer": result.answer, "section": result.section}
