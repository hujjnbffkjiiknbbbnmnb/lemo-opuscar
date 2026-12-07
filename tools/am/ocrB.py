import json,sys,re
from multiprocessing import Pool
from PIL import Image
import pytesseract, numpy as np
L=[l.split() for l in open('/tmp/amimg/list.txt')]
big=[(int(a),int(p)) for a,p,w,h in L if int(w)>=1900 and int(p)!=2]
def dewhite(im):
    a=np.array(im).astype(int);R,G,B=a[...,0],a[...,1],a[...,2]
    m=(R>170)&(G>170)&(B<G-35)&(abs(R-G)<60)
    a[m]=255
    return Image.fromarray(a.astype('uint8'))
def lines_of(path):
    im=dewhite(Image.open(path).convert('RGB'))
    d=pytesseract.image_to_data(im,lang='ita',config='--psm 6',output_type=pytesseract.Output.DICT)
    rows={}
    for i,t in enumerate(d['text']):
        if not t.strip(): continue
        k=(d['block_num'][i],d['par_num'][i],d['line_num'][i])
        r=rows.setdefault(k,{'w':[],'x0':10**9,'y0':10**9,'x1':0,'y1':0})
        r['w'].append(t);r['x0']=min(r['x0'],d['left'][i]);r['y0']=min(r['y0'],d['top'][i])
        r['x1']=max(r['x1'],d['left'][i]+d['width'][i]);r['y1']=max(r['y1'],d['top'][i]+d['height'][i])
    a=np.array(im).astype(int);out=[]
    for k,r in sorted(rows.items(),key=lambda kv:kv[1]['y0']):
        box=a[r['y0']:r['y1'],r['x0']:r['x1']].reshape(-1,3)
        dark=box[box.sum(1)<400]
        col=dark.mean(0).tolist() if len(dark)>20 else [0,0,0]
        out.append({'t':' '.join(r['w']),'y':r['y0'],'x':r['x0'],'rgb':[round(c) for c in col]})
    return out
def work(job):
    n,(a,p)=job
    return {'n':n,'img':a,'page':p,'lines':lines_of(f'/tmp/amimg/i-{a:03d}.png')}
if __name__=='__main__':
    jobs=list(enumerate(big))
    res=[]
    with Pool(2) as pool:
        for k,r in enumerate(pool.imap(work,jobs,chunksize=2)):
            res.append(r)
            if k%20==0: print(k,flush=True); json.dump(res,open('/home/claude/am/ocrB.json','w'),ensure_ascii=False)
    json.dump(res,open('/home/claude/am/ocrB.json','w'),ensure_ascii=False);print('FATTO',len(res),flush=True)
