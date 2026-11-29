import sys, re
from pypdf import PdfReader
for p in sys.argv[1:]:
    r = PdfReader(p)
    print("==", p[-28:], len(r.pages), "pages")
    for i, pg in enumerate(r.pages):
        t = pg.extract_text() or ""
        for m in re.finditer(r"[^\n]*(minute|video|Video|subtitle|caption|AI voice|AI-generated|length|duration|naming|file name)[^\n]*", t):
            print(f"p{i+1}: {m.group(0).strip()[:230]}")
