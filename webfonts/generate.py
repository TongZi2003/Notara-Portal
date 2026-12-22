"""Rebuild the portal's WOFF2 subsets after running node build.mjs.

Run locally with fonttools[woff]; the normal ESA build only copies the results.
"""
import html
from io import BytesIO
import json
from pathlib import Path
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.woff2 import decompress


OUT = Path(__file__).resolve().parent
DIST = OUT.parent / "dist"
FONTS = DIST / "assets" / "fonts"


def characters(file):
    return set(html.unescape(file.read_text(encoding="utf-8")))


def ranges(codes):
    """Compact adjacent code points into CSS unicode-range intervals."""
    intervals = []
    for code in sorted(codes):
        if intervals and intervals[-1][1] + 1 == code:
            intervals[-1][1] = code
        else:
            intervals.append([code, code])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in intervals)


def make_face(source, groups, prefix="wenkai"):
    faces = {}
    taken = set()
    # Decode each large WOFF2 once, then subset independent copies.
    raw = BytesIO()
    decompress(FONTS / source, raw)
    for label, chars in groups:
        with TTFont(BytesIO(raw.getvalue()), recalcTimestamp=False) as font:
            codes = (set(map(ord, chars)) & font.getBestCmap().keys()) - taken
            options = subset.Options()
            options.name_IDs += [13, 14]  # retain embedded license and URL
            options.name_languages = ["*"]
            sub = subset.Subsetter(options=options)
            sub.populate(unicodes=codes)
            sub.subset(font)
            # FontTools may also retain mirrored punctuation for bidi text.
            if not codes or not codes.issubset(font.getBestCmap()):
                raise ValueError(f"Unexpected glyph coverage: {label}")
            file = f"{prefix}-{label}.woff2"
            font.flavor = "woff2"
            font.save(OUT / file)
            faces[file] = ranges(codes)
            taken.update(codes)
            print(f"{file}: {len(codes)} code points, {(OUT / file).stat().st_size:,} bytes")
    return faces


def main():
    # Read the published pages, including inline copy and interaction strings.
    # Never ingest notes, downloaded packs, or private learning data.
    # During a rollout the two published builds can still serve different copy.
    home, guide, site = set(), set(), set()
    for root in [DIST, *map(Path, sys.argv[1:])]:
        guide.update(characters(root / "guide" / "index.html"))
        home.update(characters(root / "index.html"))
        for page in [*root.rglob("index.html"), root / "404.html", root / "study.mjs",
                     root / "site.css", root / "portal.css", root / "pa-themes.css"]:
            if page != root / "graph" / "index.html":
                site.update(characters(page))

    # The embedded library bundles UI strings as JS escapes. Keep long-tail
    # library controls out of the main download; its initial view shares the face.
    library = (DIST / "real-library-frame.html").read_text(encoding="utf-8")
    first_view = {c for c in site if ord(c) < 0x3000} | (site & set(library))
    library = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m[1], 16)), library)
    # Graph labels consist of card titles, progress annotations and step numbers.
    first_view.update("".join(re.findall(r"^title: .+$|（[\u4e00-\u9fff]{1,12}）|[①-⑳]", library, re.M)))
    # Route badges and breadcrumb arrows are generated at interaction time.
    graph_chars = {c for c in set(library) if "\u3000" <= c <= "\u9fff" or "\uff01" <= c <= "\uffef"}
    graph_chars.update("‹›①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳")
    regular = make_face("wenkai.woff2", [
        ("home", home | guide | first_view),
        ("pages", site),
        ("library", graph_chars),
    ])
    emphasis = make_face("wenkai-bold.woff2", [
        ("guide-bold", guide),
        ("pages-bold", site),
    ])
    make_face("NewsreaderVariable.woff2", [("brand", "Notara")], prefix="newsreader")
    frame_file = "wenkai-library.woff2"
    frame_only = {frame_file: regular.pop(frame_file)}
    (OUT / "ranges.json").write_text(
        json.dumps({"regular": regular, "emphasis": emphasis, "library": frame_only}, indent=2) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
