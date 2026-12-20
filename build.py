"""Assemble pages from src/ into the site root. LOGOS maps output folder ("" = root) to logo."""
import pathlib, re
root = pathlib.Path(__file__).parent
SITE = "https://dibanani.co.za/"
# WhatsApp Business number, international format without "+". Change it here only, then rebuild.
WA = "27227140455"
WA_SHOW = "022 714 0455"
# Pages listed in sitemap.xml (privacy and the brand documents stay out of search)
SITEMAP = ["index.html", "quote.html", "careers.html", "senior-occupational-health-nurse.html"]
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
        url = SITE + ("" if src.name == "index.html" else src.name)
        html = html.replace("{{url}}", url).replace("{{wa}}", WA).replace("{{wa_show}}", WA_SHOW)
        html = html.replace("{{logo:h}}", svg.replace("PFX", "h")).replace("{{logo:f}}", svg.replace("PFX", "f")).replace("{{favicon}}", f"{num}/favicon.svg")
        if folder:
            html = re.sub(r'(href|src|poster)="(css|js|img|video|logo)/', r'\1="../\2/', html)
        (out / src.name).write_text(html)
    print("built", folder or "root", "with logo", num)

import datetime
today = datetime.date.today().isoformat()
urls = "".join(f"<url><loc>{SITE}{'' if n == 'index.html' else n}</loc><lastmod>{today}</lastmod></url>\n" for n in SITEMAP)
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
(root / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /login.php\nSitemap: {SITE}sitemap.xml\n")
print("wrote sitemap.xml and robots.txt")
