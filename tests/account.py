"""Exercise a throwaway account from registration to deletion. Local by default."""
import os, secrets, shutil, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(url,owner_temp):
    name='check_'+secrets.token_hex(8)
    password, second, third=[secrets.token_urlsafe(23) for _ in range(3)]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        ctx=browser.new_context(locale='fr-FR',reduced_motion='reduce')
        page=ctx.new_page()
        page.set_default_timeout(18000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(type(e).__name__))
        def report(resp):
            if resp.url.endswith('/api/account'):
                print('Account API',resp.status,flush=True)
                assert 'no-store' in resp.headers.get('cache-control','')
        page.on('response',report)
        def go(sel): page.locator(sel).click()
        def fit():
            assert page.evaluate('[...document.querySelectorAll(".panelbody,.panelbar,.bar")].every(x=>x.scrollWidth<=x.clientWidth+1)')
        def submit(expected):
            go('#account-form [type=submit]')
            page.wait_for_selector(expected+', #auth-error:not(:empty)')
            if page.locator('#auth-error:not(:empty)').count():
                raise AssertionError(page.inner_text('#auth-error'))
        def signin(pw):
            page.fill('#username',name)
            page.fill('#password',pw)
            submit('.rightbar .connected')
            go('.rightbar .account-btn')
        def newpass(pw):
            page.fill('#password',pw)
            page.fill('#confirm',pw)
            submit('#recovery-key')
            code=page.inner_text('#recovery-key')
            assert len(code)==43
            go('[data-mode-auth=profile]')
            return code
        page.goto(url,wait_until='networkidle')
        assert not page.locator('.card').count()
        if d:=os.getenv('TEST_SHOTS'):page.screenshot(path=f'{d}/login.png')
        for lang in ['en','es','fr']:
            page.select_option('header select',lang)
            for width in [320,390,620,1091,1180,1251,1400]:
                page.set_viewport_size({'width':width,'height':800})
                fit()
        page.set_viewport_size({'width':390,'height':844})
        go('[data-area=admin]')
        page.fill('#password',owner_temp)
        submit('#current')
        page.fill('#current',owner_temp)
        newpass(secrets.token_urlsafe(24))
        go('#issue')
        page.wait_for_selector('#invitation-key')
        invitation=page.inner_text('#invitation-key')
        with page.expect_response('**/api/account'):go('#signout')
        go('[data-area=member]')
        go('[data-mode-auth=register]')
        page.fill('#invitation',invitation)
        if d:=os.getenv('TEST_SHOTS'):page.screenshot(path=f'{d}/register.png')
        go('[data-reveal=password]')
        assert page.get_attribute('#password','type')=='text'
        go('[data-reveal=password]')
        page.fill('#username',name)
        code=newpass(password)
        assert page.inner_text('.who strong')==name
        assert not page.evaluate('document.cookie.includes("__Host-prisme")')
        assert page.evaluate('sessionStorage.length===1 && localStorage.length===0')
        fit()
        go('#browse-guides')
        go('.card[data-open=guide1]')
        go('[data-save="1"]')
        page.wait_for_selector('.favorite[aria-pressed=true]')
        go('#close')
        page.reload(wait_until='networkidle')
        page.wait_for_selector('.rightbar .connected')
        go('.rightbar .account-btn')
        go('dialog [data-open=guide1]')
        go('.favorite')
        page.wait_for_selector('.favorite[aria-pressed=false]')
        go('#back')
        go('[data-mode-auth=change]')
        page.fill('#current',password)
        code2=newpass(second)
        assert code2!=code
        with page.expect_response('**/api/account') as response:go('#signout')
        assert response.value.status==200
        assert page.evaluate('sessionStorage.length===0')
        signin(second)
        ctx.set_offline(True)
        page.keyboard.press('Escape')
        page.wait_for_selector('.clock')
        assert page.evaluate('sessionStorage.length===0')
        ctx.set_offline(False)
        page.reload(wait_until='networkidle')
        assert not page.locator('.connected').count()
        go('[data-mode-auth=recover]')
        page.fill('#username',name)
        page.fill('#recovery',code2)
        assert newpass(third)!=code2
        go('[data-mode-auth=delete]')
        page.fill('#password',third)
        submit('#username')
        assert 'supprimé' in page.inner_text('.gate')
        assert not page.evaluate('sessionStorage.length+localStorage.length')
        assert not errors,errors
        print('Sign-up, bookmarks, change, sign-out, login, offline quick exit, recovery and deletion OK.')
        browser.close()

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    temp=secrets.token_urlsafe(24)
    with subprocess.Popen(['node','tests/loopback.mjs'],cwd=root,env={**os.environ,'TEST_ADMIN':temp},stdout=subprocess.PIPE,text=True) as proc:
        try: check(proc.stdout.readline().strip()+'/',temp)
        finally: proc.terminate()
