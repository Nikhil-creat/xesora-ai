import pathlib,sys
D=pathlib.Path("dist");bad=[];js=sum(f.stat().st_size for f in D.rglob("*.js"));css=sum(f.stat().st_size for f in D.rglob("*.css"))
print("JS %.1f KB, CSS %.1f KB"%(js/1024,css/1024))
if js>20*1024:bad.append("JavaScript over 20 KB")
if css>16*1024:bad.append("CSS over 16 KB")
bad+=["html over 40 KB: "+str(f) for f in D.rglob("*.html") if f.stat().st_size>40*1024]
bad+=["source map shipped: "+str(f) for f in D.rglob("*.map")]
print("\n".join(bad) or "size budget passed");sys.exit(1 if bad else 0)
