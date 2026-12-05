#!/usr/bin/env python3
"""Check static SEO inventory; no network, secrets, dependencies or writes."""
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
import json
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.pablo-villalobos.com"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals, self.h1, self.schemas, self.links = [], 0, [], []
        self.in_schema = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical": self.canonicals.append(a.get("href"))
        if tag == "h1": self.h1 += 1
        if tag == "a": self.links.append(a.get("href", ""))
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_schema = True
            self.schemas.append("")
    def handle_data(self, data):
        if self.in_schema: self.schemas[-1] += data
    def handle_endtag(self, tag):
        if tag == "script": self.in_schema = False
def parse(path):
    p = Page()
    p.feed(path.read_text(encoding="utf-8"))
    return p
def main():
    locs = [e.text for e in ET.parse(ROOT / "sitemap.xml").findall("s:url/s:loc", NS)]
    errors = []
    if len(locs) != len(set(locs)): errors.append("duplicate sitemap URLs")
    index = parse(ROOT / "blog/index.html")
    for file in sorted((ROOT / "blog").glob("*/index.html")):
        route = "/" + file.parent.relative_to(ROOT).as_posix() + "/"
        p = parse(file)
        if BASE + route not in locs: errors.append(route + " missing from sitemap")
        if route not in index.links: errors.append(route + " missing from blog index")
        if p.canonicals != [BASE + route]: errors.append(route + " invalid canonical")
        if p.h1 != 1: errors.append(route + " expected exactly one H1")
        if not p.schemas: errors.append(route + " missing JSON-LD")
        for raw in p.schemas:
            try: json.loads(raw)
            except ValueError: errors.append(route + " invalid JSON-LD")
    for url in locs:
        if not url or not url.startswith(BASE + "/"): errors.append("noncanonical sitemap URL: " + str(url)); continue
        route = urlsplit(url).path
        target = ROOT / route.lstrip("/")
        if not (target.is_file() or (target / "index.html").is_file()): errors.append("missing sitemap file: " + route)
    print(f"{len(locs)} sitemap URLs; {len(errors)} errors")
    for err in errors: print(err)
    return int(bool(errors))
if __name__ == "__main__": raise SystemExit(main())
