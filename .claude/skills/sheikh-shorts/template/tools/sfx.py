# real recordings: python3 sfx.py name "query" [min max]   CC0 only, from Freesound; keeps source and licence in assets/sfx/credits.json
import sys,re,json,subprocess,urllib.parse,html,os,time
def curl(u,o=None):
    for i in range(4):
        r=subprocess.run(['curl','-sL','-m','25','-A','Mozilla/5.0',u]+(['-o',o] if o else []),capture_output=True)
        if r.returncode==0 and (o is None or os.path.getsize(o)>2000): return r.stdout.decode('utf8','ignore')
        time.sleep(1.5)
    return ''
def search(q,a,b):
    f=urllib.parse.quote(f'license:"Creative Commons 0" duration:[{a} TO {b}]');h=curl(f'https://freesound.org/search/?q={urllib.parse.quote(q)}&f={f}&s={urllib.parse.quote("Rating (highest first)")}');out=[]
    for m in h.split('data-sound-id=')[1:]:
        d=dict(re.findall(r'data-([\w-]+)="([^"]*)"','data-sound-id='+m[:3000])[::-1]);d={k:html.unescape(v) for k,v in d.items()}
        if d.get('ogg') or d.get('mp3'): out.append(dict(id=d.get('sound-id'),title=d.get('title'),dur=float(d.get('duration',0)),url=(d.get('mp3') or d.get('ogg')).replace('-lq.','-hq.'),n=int(d.get('num-ratings') or 0)))
    return out
if __name__=='__main__':
    os.makedirs('assets/sfx/cand',exist_ok=True);n,q=sys.argv[1:3];a,b=(sys.argv[3:5]+[1,30])[:2] if len(sys.argv)>4 else (1,30)
    for i,x in enumerate(search(q,a,b)[:5]):
        o=f'assets/sfx/cand/{n}-{x["id"]}.{x["url"][-3:]}'
        if not os.path.exists(o): curl(x['url'],o);time.sleep(.4)
        json.dump(x|{'licence':'CC0','query':q},open(o+'.json','w'));print(n,x['id'],round(x['dur'],1),x['title'][:60],flush=True)
