import math,os,re,collections
import httpx
from fastapi import FastAPI,HTTPException,Request,UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel,Field
KB=[("Agentic routing","The agent reads each request, plans steps, then routes it to retrieval, the CNN vision tool or direct reasoning. The plan is returned with every answer."),
("RAG pipeline","Documents are split into passages and ranked with BM25. The top passages are returned as sources and used to ground the answer, so every claim can be traced."),
("CNN vision","Images are classified by MobileNetV3-Small, a convolutional neural network, and the API returns the top three labels with confidence scores."),
("Docker deployment","One image serves the website and the API. It runs as a non-root user, exposes a health check and sets strict security headers."),
("LLM generation","When GROQ_API_KEY is set, the retrieved passages are sent to a Groq-hosted Llama model to write a grounded answer. Without a key the best passage is returned."),
("Security","Inputs are length limited, uploads are capped at 5 MB, the CSP blocks third-party scripts and no source maps ship in production.")]
tok=lambda s:re.findall(r"[a-z0-9]+",s.lower())
DOCS=[tok(t+" "+x) for t,x in KB];AVG=sum(map(len,DOCS))/len(DOCS)
DF=collections.Counter(w for d in DOCS for w in set(d))
def search(q,k=3):
    r=[]
    for i,d in enumerate(DOCS):
        c=collections.Counter(d);s=sum(math.log(1+(len(DOCS)-DF[w]+.5)/(DF[w]+.5))*c[w]*2.2/(c[w]+1.2*(.25+.75*len(d)/AVG)) for w in tok(q) if w in c)
        if s>0:r.append((round(s,2),i))
    return sorted(r,reverse=True)[:k]
class Ask(BaseModel):question:str=Field(min_length=3,max_length=300)
app=FastAPI(title="Xesora AI",docs_url=None,redoc_url=None)
@app.middleware("http")
async def sec(req:Request,call):
    r=await call(req)
    r.headers.update({"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin","Strict-Transport-Security":"max-age=31536000; includeSubDomains","Permissions-Policy":"camera=(), microphone=(self), geolocation=()","Content-Security-Policy":"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'"})
    if req.url.path.startswith("/assets/"):r.headers["Cache-Control"]="public, max-age=86400"
    return r
@app.get("/api/health")
def health():return {"status":"ok","vision":os.getenv("ENABLE_VISION")=="1","llm":bool(os.getenv("GROQ_API_KEY"))}
@app.post("/api/chat")
async def chat(a:Ask):
    hits=search(a.question);plan=["understand request","route: retrieval (RAG)"]
    if not hits:return {"plan":plan+["no relevant passage"],"answer":"I could not find that in the knowledge base. Try asking about RAG, the CNN, Docker, security or the agent.","sources":[]}
    src=[{"title":KB[i][0],"score":s} for s,i in hits];ctx="\n".join(KB[i][1] for _,i in hits);ans=KB[hits[0][1]][1]
    k=os.getenv("GROQ_API_KEY")
    if k:
        try:
            async with httpx.AsyncClient(timeout=20) as c:
                r=await c.post("https://api.groq.com/openai/v1/chat/completions",headers={"Authorization":"Bearer "+k},json={"model":"llama-3.1-8b-instant","messages":[{"role":"system","content":"Answer only from the context. Be concise."},{"role":"user","content":"Context:\n"+ctx+"\n\nQuestion: "+a.question}]})
            r.raise_for_status();ans=r.json()["choices"][0]["message"]["content"];plan.append("generate with Groq LLM")
        except Exception:plan.append("LLM unavailable, returned best passage")
    else:plan.append("return best passage")
    return {"plan":plan,"answer":ans,"sources":src}
@app.post("/api/vision")
async def vision(file:UploadFile):
    if os.getenv("ENABLE_VISION")!="1":raise HTTPException(503,"Vision model is not enabled. Rebuild with VISION=1.")
    b=await file.read()
    if len(b)>5_000_000:raise HTTPException(413,"Image larger than 5 MB.")
    from .vision import classify
    try:return classify(b)
    except Exception:raise HTTPException(400,"Could not read that image.")
EVAL=[("How does the agent decide what to do","Agentic routing"),("How are passages ranked and cited","RAG pipeline"),("Which model classifies images","CNN vision"),("Does it run as a non-root container","Docker deployment"),("How are answers generated with Groq","LLM generation"),("What limits protect uploads","Security")]
def reindex():
    global DOCS,AVG,DF
    DOCS=[tok(t+" "+x) for t,x in KB];AVG=sum(map(len,DOCS))/len(DOCS);DF=collections.Counter(w for d in DOCS for w in set(d))
class Doc(BaseModel):title:str=Field(min_length=2,max_length=80);text:str=Field(min_length=20,max_length=20000)
@app.post("/api/ingest")
async def ingest(d:Doc,req:Request):
    t=os.getenv("ADMIN_TOKEN")
    if not t:raise HTTPException(503,"Ingestion is disabled. Set ADMIN_TOKEN to enable it.")
    if req.headers.get("authorization")!="Bearer "+t:raise HTTPException(401,"Invalid token.")
    parts=[d.text[i:i+700] for i in range(0,len(d.text),600)]
    if len(KB)+len(parts)>200:raise HTTPException(413,"Knowledge base is full (200 passages).")
    for n,p in enumerate(parts,1):KB.append((d.title+(" (part %d/%d)"%(n,len(parts)) if len(parts)>1 else ""),p))
    reindex();return {"ok":True,"documents":len(KB),"added":len(parts)}
@app.get("/api/eval")
def ev():
    h1=h3=mrr=0
    for q,t in EVAL:
        r=[KB[i][0] for _,i in search(q,6)]
        h1+=bool(r and r[0]==t);h3+=t in r[:3];mrr+=1/(r.index(t)+1) if t in r else 0
    n=len(EVAL);return {"n":n,"results":[{"mode":"bm25","hit1":round(h1/n,2),"hit3":round(h3/n,2),"mrr":round(mrr/n,2)}]}
@app.post("/api/feedback")
async def feedback(req:Request):
    try:b=await req.json()
    except Exception:raise HTTPException(400,"Invalid JSON.")
    if b.get("rating") not in(1,-1):raise HTTPException(422,"Rating must be 1 or -1.")
    return {"ok":True}
app.mount("/",StaticFiles(directory=os.getenv("SITE_DIR","dist"),html=True),name="site")
