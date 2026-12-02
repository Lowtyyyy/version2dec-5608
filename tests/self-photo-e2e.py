"""Read-only source plus browser-only session fixtures; no account/data writes."""
from playwright.sync_api import sync_playwright

base = 'http://localhost:4200'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1440,'height':1000}, reduced_motion='reduce')
    works = context.request.post(base+'/api/rpc/creative/list', data={'json':None}).json()['json']
    profile = next(w['creator'] for w in works if not w['demo'] and w['profileId']==5)
    live = [w for w in works if w['profileId']==5 and not w['demo'] and not w['hidden']]
    page = context.new_page(); errors=[]
    page.on('pageerror', lambda e:errors.append(str(e)))
    session = {'session':{'id':'browser-fixture','userId':profile['userId'],'expiresAt':'2099-01-01T00:00:00.000Z'}, 'user':{'id':profile['userId'],'name':profile['name'],'email':'fixture@example.invalid','emailVerified':False}}
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=session))
    page.route('**/api/rpc/creative/mine',lambda r:r.fulfill(json={'json':profile}))
    page.route('**/api/rpc/creative/myWorks',lambda r:r.fulfill(json={'json':live}))
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.goto(base+'/self');page.locator('.self-photo .self-heading').wait_for()
        page.wait_for_function('()=>[...document.querySelectorAll(".self-flow-card img")].every(e=>e.complete&&e.naturalWidth>0)')
        background = page.locator('.self-photo').evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')
        assert '/images/mesh-self-aura.jpg' in background and 'linear-gradient' in background
        assert page.locator('.self-photo').evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('.self-flow-card img').count()>0
        assert page.locator('.self-bottom a').get_attribute('href')=='/creator/5'
        page.screenshot(path=f'/home/user/mesh-self-photo-real-{width}.png')
        page.locator('.self-gallery').first.scroll_into_view_if_needed()
        page.screenshot(path=f'/home/user/mesh-self-photo-gallery-{width}.png')
        page.get_by_role('button',name='Edit your identity',exact=True).click()
        dialog=page.locator('dialog[open]')
        assert '/images/mesh-self-aura.jpg' in dialog.evaluate('(e)=>getComputedStyle(e).backgroundImage')
        assert dialog.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
        page.get_by_role('button',name='Close dialog',exact=True).click()
    for route in ['/self-preview','/explore','/creator/5','/']:
        page.goto(base+route);page.wait_for_load_state('networkidle')
        assert page.locator('.self-photo').count()==0,route
        assert page.locator('.creator-photo').count()==(1 if route=='/explore' else 0),route
    anonymous=browser.new_page()
    anonymous.goto(base+'/self');anonymous.get_by_role('link',name='JOIN MESH',exact=True).wait_for()
    assert anonymous.locator('.self-photo').count()==0
    response=context.request.get(base+'/images/mesh-self-aura.jpg')
    assert response.ok and response.headers['content-type'].startswith('image/')
    assert not errors,errors
    print('Photo/overlay, real gallery fixtures, photo dialogs, responsive widths, public-route and logged-out isolation passed. Browser fixtures only; no data writes.')
    browser.close()