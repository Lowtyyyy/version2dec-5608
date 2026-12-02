"""Read-only live catalogue and browser fixtures; never publish/edit real work."""
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4200'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1440,'height':1000}, reduced_motion='reduce')
    source = context.request.post(BASE+'/api/rpc/creative/list',data={'json':None}).json()['json']
    sample = next(w for w in source if not w['demo'] and not w['hidden'] and not w['creator']['demo'])
    page = context.new_page(); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE+'/explore')
    page.locator('.arc-stage').wait_for()
    assert context.request.get(BASE+'/images/mesh-self-aura.jpg').ok
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_function('()=>document.fonts.status==="loaded"')
        bg=page.locator('.creator-photo').evaluate('(e)=>{const s=getComputedStyle(e,"::before");return [s.backgroundImage,s.backgroundSize,s.position,s.pointerEvents]}')
        assert 'mesh-self-aura.jpg' in bg[0] and 'linear-gradient' in bg[0]
        assert 'cover' in bg[1] and bg[2:] == ['fixed','none']
        for selector in ['header','footer']:
            assert page.locator(selector).evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
        for selector in ['.explore h1','.search input','.categories button','.arc-transport button']:
            assert page.locator(selector).first.evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)'
        for selector in ['.explore-heading p','.results-bar','.arc-hint','.arc-selection p','.collection-note']:
            assert page.locator(selector).first.evaluate('(e)=>getComputedStyle(e).color')=='rgb(225, 228, 230)'
        assert page.locator('.view-tabs button.selected').evaluate('(e)=>getComputedStyle(e).color')=='rgb(16, 28, 41)'
        assert page.locator('.arc-stage').evaluate('(e)=>getComputedStyle(e,"::after").backgroundImage')=='none'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-explore-photo-top-{width}.png')
        for category in ['FOOD','ARCHITECTURE']:
            button=page.get_by_role('button',name=category,exact=True)
            button.click()
            assert 'selected' in button.get_attribute('class')
            page.get_by_text('No creations match these filters.',exact=True).wait_for()
            assert page.locator('.empty p').evaluate('(e)=>getComputedStyle(e).color')=='rgb(225, 228, 230)'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.get_by_role('button',name='RESET FILTERS',exact=True).click()
            page.locator('.arc-stage').wait_for()
        page.locator('.arc-stage').scroll_into_view_if_needed()
        page.wait_for_function('()=>[...document.querySelectorAll(".arc-card img")].every(e=>e.complete&&e.naturalWidth>0)')
        page.screenshot(path=f'/home/user/mesh-explore-photo-gallery-{width}.png')

    # Exact category matching, hidden exclusions and combined filters, without adding records.
    mockworks=[{**sample,'id':900+i,'title':f'Category fixture {i}','category':category,'ai':ai,'commercial':i==0,'hidden':i==3}
        for i,(category,ai) in enumerate([('FOOD','AI-ASSISTED'),('ARCHITECTURE','AI-GENERATED'),('ART','HUMAN-MADE'),('FOOD','HUMAN-MADE')])]
    page.route('**/api/rpc/creative/list',lambda r:r.fulfill(json={'json':mockworks}))
    page.goto(BASE+'/explore')
    def expect_ids(ids):
        page.wait_for_function('(ids)=>JSON.stringify([...document.querySelectorAll(".arc-card")].map(e=>Number(e.dataset.slideId)).sort())===JSON.stringify(ids.sort())',arg=ids)
    expect_ids([900,901,902])
    page.get_by_role('button',name='FOOD',exact=True).click();expect_ids([900])
    page.get_by_label('AI-assisted',exact=True).check();expect_ids([900])
    page.get_by_label('Commercial licensing',exact=True).check();expect_ids([900])
    page.get_by_label('Commercial licensing',exact=True).uncheck()
    page.get_by_label('AI-assisted',exact=True).uncheck()
    page.get_by_role('button',name='ARCHITECTURE',exact=True).click();expect_ids([901])
    page.get_by_label('AI-generated',exact=True).check();expect_ids([901])
    assert page.locator('.arc-selection a[href="/creation/901"]').count()==1

    # Form choices use the same catalogue; preview only, no submission or data writes.
    profile=sample['creator']
    session={'session':{'id':'browser-fixture','userId':profile['userId'],'expiresAt':'2099-01-01T00:00:00.000Z'},'user':{'id':profile['userId'],'name':profile['name'],'email':'fixture@example.invalid','emailVerified':False}}
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=session))
    page.route('**/api/rpc/creative/mine',lambda r:r.fulfill(json={'json':profile}))
    page.route('**/api/rpc/creative/myWorks',lambda r:r.fulfill(json={'json':[sample]}))
    page.goto(BASE+'/create')
    select=page.locator('select[name="category"]')
    select.wait_for()
    options=select.locator('option').all_text_contents()
    assert options==['ART','DESIGN','PHOTOGRAPHY','MUSIC','VIDEO','3D','AI','FASHION','FOOD','ARCHITECTURE','OTHER']
    for category in ['FOOD','ARCHITECTURE']:
        select.select_option(category); assert select.input_value()==category
    page.goto(BASE+'/self')
    page.get_by_role('button',name='EDIT DETAILS',exact=True).click()
    select=page.locator('dialog select[name="category"]')
    assert select.locator('option').all_text_contents()==options
    for category in ['FOOD','ARCHITECTURE']:
        select.select_option(category); assert select.input_value()==category
    page.get_by_role('button',name='Close dialog',exact=True).click()
    assert not errors,errors
    print('Explore Aura photo/contrast/responsive widths and FOOD/ARCHITECTURE filtering/upload/edit choices passed. Fixtures only; no data writes.')
    browser.close()