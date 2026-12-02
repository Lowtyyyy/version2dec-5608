import json
from playwright.sync_api import sync_playwright

base='http://localhost:4200'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000})
    before=context.request.post(base+'/api/rpc/creative/list',data={'json':None}).json()['json']
    live=[w for w in before if not w['demo'] and not w['creator']['demo'] and w['mediaType'].startswith('image/')]
    expected={str(w['id']) for w in live}
    assert len(expected)==6 and all(w['profileId']==5 for w in live)
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'/creativity')
    page.wait_for_function('()=>document.querySelectorAll(".buyer-visual").length===12 && [...document.querySelectorAll(".buyer-visual")].every(e=>e.complete && e.naturalWidth>0)')
    assert set(page.locator('.buyer-visual').evaluate_all('(es)=>es.map(e=>e.dataset.creationId)'))==expected
    assert page.locator('.buyer-hero-bottom a[href="/creator/5"]').count()==1
    assert page.locator('.buyer-page img[src^="/images/"]').count()==0
    original_ids=page.locator('.buyer-visual').evaluate_all('(es)=>es.map(e=>e.dataset.creationId)')
    # Actual pointer parallax and hover remain functional after asynchronously loading the pool.
    page.mouse.move(1200,600)
    page.wait_for_function('()=>[...document.querySelectorAll(".buyer-visual")].some(e=>e.style.translate && e.style.translate!=="0px 0px")')
    page.locator('.buyer-visual-4').hover(force=True)
    page.wait_for_function('()=>Number(getComputedStyle(document.querySelector(".buyer-hero-copy")).opacity)<0.5')
    assert page.locator('.buyer-visual').evaluate_all('(es)=>es.map(e=>e.dataset.creationId)')==original_ids
    page.mouse.move(700,900)
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000});page.evaluate('window.scrollTo(0,0)')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('.buyer-nav a[href="/explore"]').count()==2
        page.screenshot(path=f'/home/user/mesh-buyer-live-hero-{width}.png')
        page.locator('.buyer-showcase').scroll_into_view_if_needed()
        page.wait_for_function('()=>[...document.querySelectorAll(".buyer-showcase img")].every(e=>e.complete && e.naturalWidth>0)')
        assert page.locator('.buyer-showcase-work').count()==2
        for link in page.locator('.buyer-showcase-work').all():
            assert link.get_attribute('data-creation-id') in expected
            assert link.get_attribute('href')=='/creation/'+link.get_attribute('data-creation-id')
            assert 'Lowty' in link.inner_text()
        page.screenshot(path=f'/home/user/mesh-buyer-live-showcase-{width}.png')
    # Reduced motion resets translations and disables ambient/hover animation.
    page.emulate_media(reduced_motion='reduce');page.evaluate('window.scrollTo(0,0)')
    assert page.locator('.buyer-visual').first.evaluate('(e)=>getComputedStyle(e).animationName')=='none'
    assert page.locator('.buyer-visual').first.evaluate('(e)=>e.style.translate')==''
    # Simulated future data is intercepted only in this browser; no database writes.
    page.set_viewport_size({'width':1440,'height':1000})
    future={**live[0],'id':1000,'profileId':1000,'creator':{**live[0]['creator'],'id':1000,'name':'Mock future creator'}}
    page.route('**/api/rpc/creative/list',lambda r:r.fulfill(json={'json':[*before,future]}))
    page.reload();page.wait_for_function('()=>[...document.querySelectorAll(".buyer-visual")].some(e=>e.dataset.creationId==="1000")')
    page.evaluate('window.scrollTo(0,0)')
    page.get_by_text('IMAGES FROM THE MESH COMMUNITY',exact=True).scroll_into_view_if_needed()
    assert page.get_by_text('IMAGES FROM THE MESH COMMUNITY',exact=True).is_visible()
    assert set(page.locator('.buyer-visual').evaluate_all('(es)=>es.map(e=>e.dataset.creationId)'))==expected|{'1000'}
    page.unroute('**/api/rpc/creative/list')
    page.route('**/api/rpc/creative/list',lambda r:r.fulfill(json={'json':[]}))
    page.reload();page.get_by_text('The next creative connection starts in the catalogue.',exact=True).wait_for(state='attached')
    assert page.locator('.buyer-page img').count()==0
    page.unroute('**/api/rpc/creative/list')
    page.route('**/api/rpc/creative/list',lambda r:r.fulfill(status=500,json={'json':{'defined':False,'code':'INTERNAL_SERVER_ERROR','status':500,'message':'Test unavailable'}}))
    page.reload();page.get_by_text('CREATOR IMAGES UNAVAILABLE',exact=True).wait_for(timeout=30000)
    assert page.locator('.buyer-page img').count()==0
    assert not errors,errors
    after=context.request.post(base+'/api/rpc/creative/list',data={'json':None}).json()['json']
    def snapshot(rows):return [{k:v for k,v in w.items() if k!='url'} for w in rows]
    assert snapshot(before)==snapshot(after),'Creator records changed'
    browser.close()
    print('Live images loaded, all six Lowty works included, responsive hero/showcase credits, CTA routes, parallax/hover/reduced-motion, mocked future inclusion/empty/error states passed. Existing records unchanged; no data writes.')