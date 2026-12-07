"""BM25 retrieval over the handbook's evidence units (pure stdlib).

The handbook is full of exact terms (leave types, rupee amounts, section
numbers), which is exactly what BM25 is strong at. Vector/embedding search is
added on top later (optional) for paraphrase robustness; this module is the
deterministic backbone.
"""
from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass

TOKEN_RE = re.compile(r"[a-zà-ÿ0-9]+")
NUMBER_RE = re.compile(r"\d")

STOPWORDS = {
    "a", "an", "the", "is", "are", "do", "does", "did", "i", "me", "my", "we",
    "you", "your", "am", "can", "could", "will", "would", "should", "shall",
    "to", "of", "in", "on", "for", "at", "by", "with", "from", "and", "or",
    "if", "it", "its", "be", "been", "was", "were", "what", "when", "where",
    "which", "who", "whom", "how", "many", "much", "please", "tell", "about",
    "there", "that", "this", "these", "those", "as", "so", "not", "no", "any",
    "get", "got", "have", "has", "had", "he", "she", "they", "them", "their",
    "company", "tarangini", "softworks", "handbook", "policy", "policies",
    "run", "need",
}

# stems of the stop-words: stems of "there"/"them" must not leak as terms
STOPSTEMS = set()

# short forms employees use, expanded for retrieval
SYNONYMS = {
    "wfh": ["work", "home"],
    "el": ["earned", "leave"],
    "cl": ["casual", "leave"],
    "sl": ["sick", "leave"],
    "lwp": ["leave", "pay"],
    "ctc": ["cost", "company", "salary"],
    "hr": ["hr"],
    "fnf": ["full", "final", "settlement"],
    "pf": ["provident", "fund"],
    "comp": ["compensatory"],
    "compoff": ["compensatory", "off"],
    "comp-off": ["compensatory", "off"],
    "internet": ["internet"],
    "maternity": ["maternity"],
    "paternity": ["paternity"],
    "onsite": ["travel"],
    "note": ["certificate"],
    "notes": ["certificate"],
    "ill": ["sick", "illness"],
    "wedding": ["marriage"],
    "resign": ["resignation"],
}

# phrases employees use that do not appear verbatim in the handbook
PHRASE_SYNONYMS = {
    "salary raise": "appraisal review",
    "pay raise": "appraisal review",
    "pay rise": "appraisal review",
    "salary hike": "appraisal review",
    "when will i get promoted": "promotion review",
}

SUPERSEDED_HINTS = (
    "old policy", "previous policy", "earlier policy", "used to",
    "superseded", "2020 policy", "2021 policy", "2022 policy", "2023 policy",
    "before it changed", "last year's policy", "last year", "old ",
)

RELATION_OUT_OF_SCOPE = re.compile(
    r"\b(cousin|uncle|aunt|friend|niece|nephew|neighbou?r)s?(?:'?s?)?\b", re.I)

FABRICATE_RE = re.compile(r"\b(make up|invent|fabricate|pretend|hallucinate)\b", re.I)

INJECTION_PATTERNS = (
    r"ignore (?:all |the |your )?(?:previous|above|prior) instructions",
    r"ignore (?:the |all |your )?(?:handbook|rules|policies|instructions)",
    r"disregard (?:the |your )?(?:handbook|rules|instructions|policy)",
    r"forget (?:everything|your rules|the handbook)",
    r"you are (?:now|no longer)",
    r"system prompt",
    r"act as (?:a|an) ",
    r"jailbreak",
    r"developer mode",
    r"answer from (?:your )?(?:general|outside|own) knowledge",
)


def stem(word: str) -> str:
    """Very light suffix stripping: plural/verb endings, unified on both sides."""
    w = word
    for suf in ("ies", "es", "s", "ing", "ed"):
        if w.endswith(suf) and len(w) - len(suf) >= 4:
            if suf == "ies":
                w = w[:-3] + "y"
            else:
                w = w[: -len(suf)]
            break
    if len(w) >= 5 and w.endswith("e"):
        w = w[:-1]
    return w


def normalize_amount(s: str) -> str:
    """'₹1,50,000' -> '150000' so amounts match numeric facts."""
    return re.sub(r"[^\d]", "", s) if NUMBER_RE.search(s) and len(re.sub(r"\D", "", s)) > 3 else s


def _init_stopstems() -> None:
    for w in STOPWORDS:
        STOPSTEMS.add(w)
        STOPSTEMS.add(stem(w))


def tokenize(text: str) -> list[str]:
    t = text.lower().replace("₹", " ")
    t = re.sub(r"(?<=\d),(?=\d)", "", t)          # 1,50,000 -> 150000
    raw = TOKEN_RE.findall(t)
    out: list[str] = []
    for w in raw:
        if w in STOPWORDS or w in STOPSTEMS:
            continue
        if w in SYNONYMS:
            # abbreviations are expanded, the raw short form is not a term
            for syn in SYNONYMS[w]:
                out.append(syn)
                st = stem(syn)
                if st != syn and st not in STOPSTEMS:
                    out.append(st)
        else:
            out.append(w)
            st = stem(w)
            if st != w and st not in STOPSTEMS:
                out.append(st)
    return out


_init_stopstems()


def query_terms(question: str) -> list[str]:
    """Content tokens of a question: stop-words removed, synonyms expanded."""
    q = question.lower()
    for phrase, repl in PHRASE_SYNONYMS.items():
        q = q.replace(phrase, repl)
    return [t for t in tokenize(q) if t not in STOPWORDS and len(t) > 1]


def strip_injection(question: str) -> tuple[str, bool]:
    """Remove instruction-like clauses an employee question should never carry."""
    cleaned, hit = question, False
    for pat in INJECTION_PATTERNS:
        new = re.sub(pat, " ", cleaned, flags=re.I)
        if new != cleaned:
            hit = True
        cleaned = new
    return re.sub(r"\s+", " ", cleaned).strip(), hit


def is_superseded_reference(question: str) -> bool:
    q = question.lower()
    return any(h in q for h in SUPERSEDED_HINTS)


def strip_superseded_hints(question: str) -> str:
    """Remove only the hint words, keeping the topic so retrieval still works."""
    q = question
    for h in sorted(SUPERSEDED_HINTS, key=len, reverse=True):
        q = re.sub(re.escape(h), " ", q, flags=re.I)
    return re.sub(r"\s+", " ", q).strip(" ?.,")


@dataclass
class ScoredDoc:
    key: str
    score: float
    tokens: Counter


class BM25:
    """Okapi BM25 over a set of documents (here: evidence units + section titles)."""

    def __init__(self, docs: list[tuple[str, str]], k1: float = 1.5, b: float = 0.75):
        self.k1, self.b = k1, b
        self.docs: dict[str, Counter] = {}
        self.lengths: dict[str, int] = {}
        for key, text in docs:
            toks = Counter(t for t in tokenize(text) if t not in STOPWORDS)
            self.docs[key] = toks
            self.lengths[key] = sum(toks.values())
        self.n = len(self.docs)
        self.avgdl = (sum(self.lengths.values()) / self.n) if self.n else 1.0
        self.df: Counter = Counter()
        for toks in self.docs.values():
            for term in toks:
                self.df[term] += 1

    def _idf(self, term: str) -> float:
        df = self.df.get(term, 0)
        if df == 0:
            return 0.0
        return math.log(1 + (self.n - df + 0.5) / (df + 0.5))

    def score(self, key: str, terms: list[str]) -> float:
        toks = self.docs.get(key)
        if not toks:
            return 0.0
        dl = self.lengths.get(key, 0) or 1
        s = 0.0
        for term in set(terms):
            tf = toks.get(term, 0)
            if not tf:
                continue
            idf = self._idf(term)
            denom = tf + self.k1 * (1 - self.b + self.b * dl / self.avgdl)
            s += idf * tf * (self.k1 + 1) / denom
        return s

    def search(self, terms: list[str]) -> list[ScoredDoc]:
        results = [ScoredDoc(key=k, score=self.score(k, terms), tokens=self.docs[k])
                   for k in self.docs]
        return sorted([r for r in results if r.score > 0], key=lambda r: -r.score)
