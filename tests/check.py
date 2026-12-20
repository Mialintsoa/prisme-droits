"""Browser checks. Uses a private loopback server and the production security headers."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import os, json, shutil, sys, secrets, subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
headers=json.loads((root/'vercel.json').read_text())['headers'][0]['headers']
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=str(root/'public'),**k)
    def log_message(self,*args): pass
    def end_headers(self):
        for h in headers:self.send_header(h['key'],h['value'])
        super().end_headers()

def check(url,temp=None):
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True)
    ctx=browser.new_context(locale='fr-FR',reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(5000)
    errors=[]; network=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.on('request',lambda req: network.append(req.url))
    def snap(label):
        if d:=os.getenv('TEST_SHOTS'): page.screenshot(path=f'{d}/{label}.png')
    def fit(label):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),label
        assert page.evaluate('[...document.querySelectorAll(".panelbody,.panelbar,.bar")].every(x=>x.scrollWidth<=x.clientWidth+1)'),label
    page.goto(url,wait_until='networkidle')
    print('startup',errors,flush=True)
    assert page.locator('.card').count()==0
    assert not page.evaluate('navigator.serviceWorker.controller')
    assert page.evaluate('localStorage.length+sessionStorage.length')==0
    assert page.locator('.gate').count()==1
    assert page.evaluate('Object.values(GATE).every(t=>Object.keys(t).join()==="ui")')
    for code in ['es','en','fr']:
        page.select_option('header select',code)
        page.click('[data-area=admin]')
        assert page.input_value('#username')=='admin'
        page.click('[data-area=member]')
        fit(code)
    if not temp:
        assert not errors,errors
        print('Private login page OK')
        browser.close()
        return
    page.click('[data-area=admin]')
    page.fill('#password',temp)
    page.click('#account-form [type=submit]')
    page.fill('#current',temp)
    pw=secrets.token_urlsafe(25)
    page.fill('#password',pw)
    page.fill('#confirm',pw)
    page.click('#account-form [type=submit]')
    page.wait_for_selector('#recovery-key')
    page.click('#close')
    assert page.locator('.card').count()==4
    page.set_viewport_size({'width':1390,'height':970})
    snap('desktop')
    for lang in ('fr','es','en'):
        page.select_option('header select',lang)
        for width in [1440,1280,1180,1095,961,768,640,430,390,360,320]:
            page.set_viewport_size({'width':width,'height':840})
            fit((lang,width))
            if width==390:snap(lang)
        page.click('.guides-toggle')
        assert page.locator('.card').count()==10
        page.fill('#query','deepfake')
        assert page.locator('.card').count()>=1
        page.click('[data-open="guide8"]')
        fit('guide')
        page.click('#close')
        page.click('.guides-toggle')
        page.click('.intro [data-open="rights"]')
        page.fill('#search','rdc')
        page.press('#search','Enter')
        assert page.locator('.change').inner_text().lower().count('congo')
        page.click('.change')
        page.fill('#search','cameroun')
        page.click('[data-select="CM"]')
        assert '296' in page.locator('.panelbody').inner_text()
        page.click('dialog [data-open="urgent"]')
        assert page.locator('[href="tel:112"]').count()
        fit('urgent')
        page.click('.change')
        page.fill('#search','france')
        page.click('[data-select="FR"]')
        assert page.locator('[href="sms:114"]').count()
        page.click('#close')
        page.click('[data-open="plan"]')
        page.check('[data-step="1"]')
        assert '1 / 6' in page.inner_text('#progress')
        page.click('#reset')
        page.click('dialog [data-open="cards"]')
        page.click('[data-phrase="2"]')
        page.select_option('#target-language','es')
        assert 'médica' in page.inner_text('#message')
        page.press('#target-language','Escape')
        page.wait_for_selector('.clock')
        assert page.locator('#root').count()==0
        assert page.evaluate('sessionStorage.length')==0
        page.reload(wait_until='networkidle')
        page.click('[data-area=admin]')
        page.fill('#password',pw)
        page.click('#account-form [type=submit]')
        page.wait_for_selector('#signout')
        page.click('#close')
    result=page.evaluate("""() => {
      let errors=[],n=0;
      for (const l of locales){
        lang=l;render();
        for(const c of ordered){
          country=c;
          for(const page of ['rights','urgent','help']){
            const html=view(page);
            if(!html||html.includes('undefined')||html.includes('NaN')||!html.includes(nameOf(c)))errors.push([l,c,page]);
            n++;
          }
        }
      }
      return [n,errors]
    }""")
    print('Directory checks',result[0],result[1][:5],flush=True)
    assert result==[2160,[]]
    assert page.evaluate('localStorage.length')==0
    assert not any('cameroun' in v or 'france' in v for v in network)
    page.click('.toolbox [data-open="offline"]')
    assert not page.locator('#offline-toggle').count()
    assert page.evaluate('caches.keys()')==[]
    assert not errors,errors[:4]
    print('Passed mobile, desktop, navigation, languages, privacy and gated checks.')
    browser.close()
if __name__=='__main__':
 if len(sys.argv)>1:check(sys.argv[1])
 else:
    temp=secrets.token_urlsafe(24)
    with subprocess.Popen(['node','tests/loopback.mjs'],cwd=root,env={**os.environ,'TEST_ADMIN':temp},stdout=subprocess.PIPE,text=True) as proc:
        try:check(proc.stdout.readline().strip()+'/',temp)
        finally:proc.terminate()
