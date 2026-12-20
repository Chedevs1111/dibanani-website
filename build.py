"""Assemble pages from src/ into the site root. LOGOS maps output folder ("" = root) to logo."""
import pathlib, re
root = pathlib.Path(__file__).parent
LOGOS = {
    "": ("dibanani", "Original logo, redrawn"),
}
p = {n: (root / "src/partials" / f"{n}.html").read_text() for n in ("head", "header", "footer")}

for folder, (num, _) in LOGOS.items():
    out = root / folder
    out.mkdir(exist_ok=True)
    svg = (root / f"logo/{num}/logo-inline.svg").read_text()
    for src in sorted((root / "src").glob("*.html")):
        html = src.read_text()
        m = re.search(r"\{\{header:(\w+)\}\}", html)
        page = m.group(1) if m else ""
        hdr = re.sub(r"\{\{cur:(\w+)\}\}", lambda c: 'aria-current="page"' if c.group(1) == page else "", p["header"])
        hdr = re.sub(r" +>", ">", hdr)
        html = html.replace("{{head}}", p["head"]).replace("{{footer}}", p["footer"])
        html = re.sub(r"\{\{header:\w+\}\}", lambda _: hdr, html)
        html = html.replace("{{logo:h}}", svg.replace("PFX", "h")).replace("{{logo:f}}", svg.replace("PFX", "f")).replace("{{favicon}}", f"{num}/favicon.svg")
        if folder:
            html = re.sub(r'(href|src|poster)="(css|js|img|video|logo)/', r'\1="../\2/', html)
        (out / src.name).write_text(html)
    print("built", folder or "root", "with logo", num)
