from playwright.sync_api import sync_playwright

base='http://localhost:4200'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    works=context.request.post(base+'/api/rpc/creative/list',data={'json':None}).json()['json']
    work=next(w for w in works if not w['demo'] and w['profileId']==5)
    profile=work['creator']
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    session={'session':{'id':'browser-fixture','userId':profile['userId'],'expiresAt':'2099-01-01T00:00:00.000Z'},'user':{'id':profile['userId'],'name':profile['name'],'email':'fixture@example.invalid','emailVerified':False}}
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=session))
    page.route('**/api/rpc/creative/mine',lambda r:r.fulfill(json={'json':profile}))
    page.route('**/api/rpc/creative/myWorks',lambda r:r.fulfill(json={'json':[work]}))
    inbox=[{'id':900,'profileId':5,'creationId':work['id'],'kind':'license','name':'Browser test inquiry','email':'fixture@example.invalid','message':'Mock-only inquiry for checking the private messages layout.','createdAt':'2026-11-11T00:00:00Z'}]
    page.route('**/api/rpc/creative/inbox',lambda r:r.fulfill(json={'json':inbox}))
    for route in ['/join','/create','/messages','/explore']:
        for width in [1440,390,320]:
            page.set_viewport_size({'width':width,'height':1000})
            page.goto(base+route);page.locator('.creator-photo').wait_for()
            page.wait_for_load_state('networkidle')
            assert '/images/mesh-self-aura.jpg' in page.locator('.creator-photo').evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,width)
            assert page.locator('header').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
            assert page.locator('footer').evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)'
            if route=='/join':
                assert page.get_by_role('link',name='MY DIGITAL SELF',exact=True).get_attribute('href')=='/self'
            if route=='/create':
                page.get_by_label('title',exact=True).fill('Browser-only preview')
                page.locator('select[name="ai"]').select_option('AI-GENERATED')
                assert page.locator('select[name="ai"]').input_value()=='AI-GENERATED'
                assert page.get_by_label('title',exact=True).evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)'
            page.screenshot(path=f'/home/user/mesh-creator-photo-{route[1:]}-{width}.png')
    page.goto(base+'/create')
    page.get_by_label('Upload creation file',exact=True).set_input_files('/home/user/self/packages/web/public/images/mesh-self-aura.jpg')
    page.get_by_alt_text('Your creation preview').wait_for()
    page.get_by_role('button',name='Remove file',exact=True).click()
    assert page.get_by_role('button',name='CLAIM & PUBLISH CREATION',exact=True).is_disabled()
    page.goto(base+'/self');page.get_by_role('button',name='Edit your identity',exact=True).click()
    dialog=page.locator('dialog[open]')
    assert '/images/mesh-self-aura.jpg' in dialog.evaluate('(e)=>getComputedStyle(e).backgroundImage')
    page.get_by_role('button',name='Close dialog',exact=True).click()
    page.get_by_role('button',name='EDIT DETAILS',exact=True).click()
    assert '/images/mesh-self-aura.jpg' in dialog.evaluate('(e)=>getComputedStyle(e).backgroundImage')
    page.wait_for_function('()=>{const e=document.querySelector("dialog .self-dialog-media img");return e&&e.complete&&e.naturalWidth>0}')
    page.screenshot(path='/home/user/mesh-creator-photo-work-dialog.png')
    page.get_by_role('button',name='Close dialog',exact=True).click()
    for route in ['/creator/5','/creation/'+str(work['id']),'/about','/creativity','/self-preview','/']:
        page.goto(base+route);page.wait_for_load_state('networkidle')
        assert page.locator('.creator-photo').count()==0,route
    anonymous=browser.new_page()
    for route in ['/join','/explore','/self','/create','/messages']:
        anonymous.goto(base+route);anonymous.wait_for_load_state('networkidle')
        if route in ['/join','/explore']:
            assert anonymous.locator('.creator-photo').count()==1
            assert 'mesh-self-aura.jpg' in anonymous.locator('.creator-photo').evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')
        else:
            assert anonymous.locator('.creator-photo,.self-photo').count()==0,route
    assert not errors,errors
    print('Creator photo passed: signed-in welcome/upload/messages, exact photo, readable fields, AI selection, local preview/remove, work/identity dialogs, mobile widths and public/logged-out isolation. Mock-only; no writes.')
    browser.close()