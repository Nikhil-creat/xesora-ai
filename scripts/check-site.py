import sys,pathlib
from html.parser import HTMLParser
D=pathlib.Path("dist");bad=[];titles=set()
class P(HTMLParser):
    def __init__(s):super().__init__();s.h1=0;s.links=[];s.title="";s.meta={};s.imgs=[];s.t=False;s.canon=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=="h1":s.h1+=1
        if t=="title":s.t=True
        if t=="meta" and a.get("name"):s.meta[a["name"]]=a.get("content","")
        if t=="link" and a.get("rel")=="canonical":s.canon=a.get("href")
        if t=="img":s.imgs.append(a)
        for k in("href","src"):
            if a.get(k):s.links.append(a[k])
    def handle_data(s,d):
        if s.t:s.title+=d
    def handle_endtag(s,t):
        if t=="title":s.t=False
for f in sorted(D.rglob("*.html")):
    p=P();p.feed(f.read_text(encoding="utf-8"));n=str(f.relative_to(D))
    if p.h1!=1:bad.append(n+": h1 count %d"%p.h1)
    if not 10<len(p.title)<=65:bad.append(n+": title length %d"%len(p.title))
    if p.title in titles:bad.append(n+": duplicate title")
    titles.add(p.title)
    if not 50<len(p.meta.get("description",""))<=175:bad.append(n+": description length")
    if n!="404.html" and not p.canon:bad.append(n+": no canonical")
    bad+=[n+": img without alt" for i in p.imgs if not i.get("alt")]
    for l in p.links:
        if l.startswith(("http","mailto:","#","data:")):continue
        t=D/l.split("#")[0].split("?")[0].lstrip("/")
        if not(t.is_file() or (t/"index.html").is_file()):bad.append(n+": broken link "+l)
import json
for j in("openapi.json","manifest.webmanifest"):
    try:json.loads((D/j).read_text())
    except Exception:bad.append(j+": invalid JSON")
print("\n".join(bad) or "site checks passed");sys.exit(1 if bad else 0)
