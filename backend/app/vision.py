import io,torch
from PIL import Image
from torchvision.models import mobilenet_v3_small,MobileNet_V3_Small_Weights as W
w=W.DEFAULT;m=mobilenet_v3_small(weights=w).eval();tf=w.transforms();cat=w.meta["categories"]
def classify(b):
    x=tf(Image.open(io.BytesIO(b)).convert("RGB")).unsqueeze(0)
    with torch.no_grad():p=m(x).softmax(1)[0]
    v,i=p.topk(3)
    return {"model":"MobileNetV3-Small (CNN)","top":[{"label":cat[j],"score":round(float(s),4)} for s,j in zip(v,i)]}
