"""Logo accent regression; read-only API and browser-only session fixtures."""
from playwright.sync_api import sync_playwright

BASE='http://localhost:4200'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    page=context.new_page(); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    works=context.request.post(BASE+'/api/rpc/creative/list',data={'json':None}).json()['json']
    work=next(w for w in works if not w['demo'] and not w['hidden'] and not w['creator']['demo'])
    profile=work['creator']
    routes=['/','/explore','/join','/about','/creativity','/self-preview',f'/creator/{profile["id"]}',f'/creation/{work["id"]}','/transition-options']
    def check(route,width):
        page.goto(BASE+route)
        page.locator('.mesh-logo-symbol').first.wait_for(state='attached')
        page.wait_for_load_state('networkidle')
        symbols=page.locator('.mesh-logo-symbol')
        assert symbols.count()>0,route
        for symbol in symbols.all():
            assert symbol.evaluate('(e)=>getComputedStyle(e).color')=='rgb(200, 255, 53)',(route,symbol.text_content())
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,width)
        assert page.locator('.logo-star:not(.mesh-logo-symbol),.heat-trademark:not(.mesh-logo-symbol)').count()==0
        if route=='/creativity':
            mark=page.locator('.buyer-footer .mesh-logo-symbol')
            assert mark.evaluate('(e)=>getComputedStyle(e).fontSize===getComputedStyle(e.parentElement).fontSize')
        if route=='/explore':
            page.screenshot(path=f'/home/user/mesh-logo-colour-{width}.png')
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        for route in routes:check(route,width)
    session={'session':{'id':'browser-fixture','userId':profile['userId'],'expiresAt':'2099-01-01T00:00:00.000Z'},'user':{'id':profile['userId'],'name':profile['name'],'email':'fixture@example.invalid','emailVerified':False}}
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=session))
    page.route('**/api/rpc/creative/mine',lambda r:r.fulfill(json={'json':profile}))
    page.route('**/api/rpc/creative/myWorks',lambda r:r.fulfill(json={'json':[work]}))
    page.route('**/api/rpc/creative/inbox',lambda r:r.fulfill(json={'json':[]}))
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        for route in ['/self','/create','/messages','/join']:check(route,width)
    assert not errors,errors
    browser.close()
    print('All logo stars/trademarks/registered marks are #C8FF35 across public and fixture-signed-in pages at 1440/390/320; footer type and layouts preserved. No data writes.')