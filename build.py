"""Generate Prisme with Python 3.10+ and its standard library. Only the server returns the protected directory."""
import json, shutil, re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SRC, OUT = ROOT/'src', ROOT/'public'
LANGS = ('fr','en','es')

def read(p):
    return p.read_text(encoding='utf8')

def load(name):
    return json.loads(read(SRC/(name+'.json')))

def compact(data):
    return json.dumps(data, ensure_ascii=False, separators=(',',':'))

def check(condition, label):
    if not condition:
        raise ValueError(label)

def validate_url(link):
    u = urlsplit(link)
    check(u.scheme == 'https' and u.hostname and not u.username and not u.password, link)

def validate_text(item):
    if isinstance(item,dict):
        for x in item.values(): validate_text(x)
    elif isinstance(item,list):
        for x in item: validate_text(x)
    else:
        check(isinstance(item,str) and item.strip() and not re.search(r'[<>"]', item),repr(item))

def build():
    OUT.mkdir(exist_ok=True)
    lang = {k:json.loads(read(ROOT/f'i18n/{k}.json')) for k in LANGS}
    ui = {k:{} for k in LANGS}
    for row in read(ROOT/'i18n/ui.txt').splitlines():
        if not row.strip() or row.startswith('#'): continue
        k,*values=row.split('|')
        check(len(values)==3 and k not in ui['fr'], k)
        for code,v in zip(LANGS,values): ui[code][k]=v
    rules=load('rules')
    urls=load('sources')
    overrides=load('translated-links')
    regions=load('regions')
    local=load('local-help')
    for code,content in lang.items():
        content['ui']=ui[code]
        validate_text(content)
        for k in ('guides','texts','faq'):
            check(len(rules[k])==len(content[k]),f'{code} {k}')
        for k in ('risks','laws'):
            check(content[k].keys()==rules[k].keys(),f'{code} {k}')
        for k,v in content['laws'].items():
            check(len(v)==len(rules['laws'][k]),k)
        for i,g in enumerate(content['guides']):
            check(len(g)==4 and len(g[3])==len(lang['fr']['guides'][i][3]),f'{code} guide {i}')
        check(content['sources'].keys()==urls.keys(),f'{code} sources')
        content['urls']={**urls,**overrides.get(code,{})}
        for v in content['urls'].values(): validate_url(v)
    phone_names={ui['fr'][key]: key for key in ('amb','pol','ems','both','samu','mobile','land','pamb','afire','sim','roam','fire','amob','pmob','town','victim','child','rainn')}
    for k,v in regions.items():
        check(re.fullmatch('[A-Z]{2}',k), k)
        for slug in ('uk','ilga','hdt'):
            if slug in v: check(re.fullmatch(r'[\w-]+',v[slug]), k)
        if 'numbers' in v:
            for number in v['numbers'].values(): check(re.fullmatch(r'[0-9 ]+',number),k)
            v['numbers']=[[phone_names[n],s] for n,s in v['numbers'].items()]
    for h in local.values():
        if 'calls' in h:h['calls']=[[phone_names.get(k,k),v] for k,v in h['calls']]
    data=dict(lang=lang,regions=regions,local=local,rules=rules)
    (ROOT/'server').mkdir(exist_ok=True)
    (ROOT/'server/content.json').write_text(compact(data)+'\n',encoding='utf8')
    # The static shell has only the labels needed by the access screen.
    gate_keys = set('''title home exit escape language privacy sessionPrivacy accountPrivacy sharedP
        login account signIn register forgot recover changePass loginP registerP username nameHint
        password oldPass newPass passHint retype passMismatch showPass hidePass codeTitle codeP codeDone
        recoverP changeP logout loggedOut deleteAccount deleteP deleted cancel sessionP authDenied authTaken
        authExpired authSlow authError authConflict authOffline authWait'''.split())
    gate_keys.update(k for k in ui['fr'] if k.startswith('gate'))
    gate={l:{'ui':{k:ui[l][k] for k in sorted(gate_keys)}} for l in LANGS}
    code='const GATE='+compact(gate)+';\n'
    files={'data.js':code,'account.js':read(SRC/'account.js'),'app.js':read(SRC/'app.js'),'style.css':read(SRC/'style.css'),
           'index.html':read(SRC/'index.html'),'manifest.webmanifest':read(SRC/'manifest.webmanifest')}
    assets=sorted((SRC/'assets').iterdir())
    check(all(p.is_file() and not p.is_symlink() for p in assets),'Unexpected asset')
    (OUT/'assets').mkdir(exist_ok=True)
    for p in assets:shutil.copyfile(p,OUT/'assets'/p.name)
    for name,value in files.items():(OUT/name).write_text(value,encoding='utf8')
    (OUT/'sw.js').write_text(read(SRC/'sw.js'),encoding='utf8')
    print(len(regions),'countries and territories,',len(rules['guides']),'guides,',len(urls),'sources,',len(lang),'languages')
if __name__=='__main__': build()
