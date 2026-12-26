#!/usr/bin/env python3
"""Writes every review into the page HTML as real text (for Google), using assets/voices.js as the single source.
Also copies the list into assets/menu.js (which keeps its own copy) and refreshes the ?v= cache hashes.
Run from the repo root:  python3 tools/prerender-reviews.py"""
import re,json,html,hashlib,glob
PAGES={'en':['en/english/index.html','en/business-english-santiago/index.html'],'es':['ingles/index.html','ingles-para-empresas-santiago/index.html']}
MO={'en':['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],'es':['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']}
v=open('assets/voices.js',encoding='utf8').read()
a=v.index('var R=[')+6;b=v.index('],PAL')+1
R=json.loads(v[a:b])
PAL=re.findall(r"\['(#[0-9A-Fa-f]{6})','(#[0-9A-Fa-f]{6})'\]",v[b:b+400])
def pal(n):
    h=0
    u=n.encode('utf-16-le')
    for i in range(0,len(u),2): h=(h*31+(u[i]|u[i+1]<<8))&0xFFFFFFFF
    return PAL[h%len(PAL)]
def card(r,i,lang):
    p=pal(r['n'])
    if r.get('p'): st="background:#e8e4dc url(%s) center/cover no-repeat"%r['p']; ch=''
    else: st="background:%s;color:%s"%(p[0],p[1]); ch=html.escape(r['n'][0].upper())
    y,m=r['d'].split('-'); d=MO[lang][int(m)-1]+' '+y
    fl=''
    if r.get('k'): fl='<img src="/assets/flags/%s.svg" alt=""> %s \u00b7 '%(r['k'],html.escape(r['ce'] if lang=='es' else r['c']))
    return ('<button class="cardb" style="--d: %d;" data-i="%d"><div class="hd"><div class="av" style="%s">%s</div><div><div class="nm">%s</div><div class="fl">%s%s</div></div></div><p class="q">%s</p><div class="st">\u2605\u2605\u2605\u2605\u2605</div></button>'
        %(min(i,10),i,st,ch,html.escape(r['n']),fl,d,html.escape(r['t'])))
for lang,files in PAGES.items():
    block='<!--vx-->'+''.join(card(r,i,lang) for i,r in enumerate(R))+'<!--/vx-->'
    for f in files:
        s=open(f,encoding='utf8').read()
        if '<!--vx-->' in s: s=re.sub(r'<!--vx-->.*?<!--/vx-->',lambda m:block,s,flags=re.S)
        else:
            assert s.count('id="vxtrack"></div>')==1,f
            s=s.replace('id="vxtrack"></div>','id="vxtrack">'+block+'</div>')
        open(f,'w',encoding='utf8').write(s)
m=open('assets/menu.js',encoding='utf8').read()
a2=m.index('var R=[')+6;b2=m.index('],PAL',a2)+1
open('assets/menu.js','w',encoding='utf8').write(m[:a2]+v[a:b]+m[b2:])
h={n:hashlib.md5(open('assets/'+n,'rb').read()).hexdigest()[:8] for n in ('menu.js','voices.js')}
for f in glob.glob('**/*.html',recursive=True):
    s=open(f,encoding='utf8').read();t=s
    for n,x in h.items(): t=re.sub(re.escape(n)+r'\?v=[0-9a-f]+',n+'?v='+x,t)
    if t!=s: open(f,'w',encoding='utf8').write(t)
print(len(R),'reviews written into',sum(len(x) for x in PAGES.values()),'pages')
