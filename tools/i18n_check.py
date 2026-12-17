"""Check that the French and English texts of index.html match.

Usage:  python tools/i18n_check.py   (prints "ok" or the problems, exit code 1 on problems)

- every key of I18N.fr exists in I18N.en and the other way round;
- every data-i18n="key" used in the HTML exists in both languages.
"""
import pathlib
import re
import sys

html = (pathlib.Path(__file__).resolve().parent.parent / "index.html").read_text(encoding="utf-8")

start = html.index("const I18N = {")
fr_at = html.index("\n  fr: {", start)
en_at = html.index("\n  en: {", fr_at)
end = html.index("\n};", en_at)

KEY = re.compile(r"(?:^|[\s{,])([A-Za-z_]\w*)\s*:", re.M)


def keys(block: str) -> set:
    # drop string contents so "a: b" inside a text is not read as a key
    block = re.sub(r"'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\"(?:\\.|[^\"\\])*\"", "''", block)
    return set(KEY.findall(block)) - {"fr", "en"}


fr = keys(html[fr_at + 8:en_at])
en = keys(html[en_at + 8:end])
used = set(re.findall(r'data-i18n="([^"]+)"', html))

problems = []
problems += [f"missing in en: {k}" for k in sorted(fr - en)]
problems += [f"missing in fr: {k}" for k in sorted(en - fr)]
problems += [f"data-i18n without text: {k}" for k in sorted(used - (fr & en))]

print("\n".join(problems) if problems else f"ok ({len(fr)} keys, {len(used)} data-i18n)")
sys.exit(1 if problems else 0)
