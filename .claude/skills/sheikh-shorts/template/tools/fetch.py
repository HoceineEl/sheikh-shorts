# fetch.py m:<model>@1k t:<material> h:<sky>@2k : free CC0 scans from polyhaven.com into assets/
import os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
import json,os,subprocess,concurrent.futures as cf
B='https://dl.polyhaven.org/file/ph-assets/'
def get(u,o,n=5):
    if os.path.exists(o) and os.path.getsize(o)>200: return True
    os.makedirs(os.path.dirname(o),exist_ok=True)
    for i in range(n):
        r=subprocess.run(['curl','-sL','-m','60','-A','Mozilla/5.0','-o',o,'-w','%{http_code}',u],capture_output=True,text=True).stdout
        if r=='200': return True
        if r in('404','403'): break
    if os.path.exists(o): os.remove(o)
    return False
def one(a):
    k,s=a.split(':',1)
    if k=='u': o,u=s.split('=',1); return a[:60],get(u,'assets/'+o)
    s,_,r=s.partition('@');r=r or '2k'
    if k=='h': return a,get(f'{B}HDRIs/hdr/{r}/{s}_{r}.hdr',f'assets/h/{s}.hdr')
    if k=='t': return a,{n:get(f'{B}Textures/jpg/{r}/{s}/{s}_{f}_{r}.jpg',f'assets/t/{s}_{n}.jpg',2) for n,f in(('diff','diff'),('nor','nor_gl'),('arm','arm'))}
    g=f'assets/m/{s}/{s}.gltf'
    if not get(f'{B}Models/gltf/{r}/{s}/{s}_{r}.gltf',g): return a,False
    d=json.load(open(g));ok=[]
    for b in d.get('buffers',[]): ok.append(get(f'{B}Models/gltf/{r}/{s}/{b["uri"]}',f'assets/m/{s}/{b["uri"]}',2) or get(f'{B}Models/gltf/8k/{s}/{b["uri"]}',f'assets/m/{s}/{b["uri"]}',2) or get(f'{B}Models/gltf/4k/{s}/{b["uri"]}',f'assets/m/{s}/{b["uri"]}',2))
    for i in d.get('images',[]): f=i['uri'].split('/')[-1];ok.append(get(f'{B}Models/jpg/{r}/{s}/{f}',f'assets/m/{s}/{i["uri"]}',2) or get(f'{B}Models/png/{r}/{s}/{f}',f'assets/m/{s}/{i["uri"]}',2))
    return a,all(ok) or ok
with cf.ThreadPoolExecutor(8) as ex:
    for a,r in ex.map(one,sys.argv[1:]):
        bad=r is not True and not(isinstance(r,dict) and all(r.values())); print('MISSING' if bad else 'ok',a,r if bad else '',flush=True)
