from playwright.sync_api import sync_playwright

base='http://localhost:4200'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000})
    works=context.request.post(base+'/api/rpc/creative/list',data={'json':None}).json()['json']
    creators=context.request.post(base+'/api/rpc/creative/creators',data={'json':None}).json()['json']
    live=[w for w in works if not w['demo'] and not w['creator']['demo'] and not w['hidden']]
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'/explore')
    page.wait_for_function('()=>document.querySelectorAll(".arc-card img").length && [...document.querySelectorAll(".arc-card img")].every(e=>e.complete&&e.naturalWidth>0)')
    assert page.get_by_role('heading',name='Explore what’s possible.',exact=True).is_visible()
    assert page.get_by_text('Original ideas made by humans, no matter which tools they use.',exact=False).count()==1
    assert page.locator('.art-grid, .creator-grid').count()==0
    assert set(page.locator('.arc-card').evaluate_all('(es)=>es.map(e=>Number(e.dataset.slideId))'))=={w['id'] for w in live}
    stage=page.locator('.arc-stage');active=page.locator('.arc-card[data-active="true"]')
    first=active.get_attribute('data-slide-id')
    page.get_by_role('button',name='Next creation',exact=True).click()
    page.wait_for_function('(id)=>document.querySelector(".arc-card[data-active=true]").dataset.slideId!==id',arg=first)
    stage.focus();stage.press('ArrowLeft')
    page.wait_for_function('(id)=>document.querySelector(".arc-card[data-active=true]").dataset.slideId===id',arg=first)
    # Drag advances the rail without opening a link; horizontal wheel works too.
    stage.scroll_into_view_if_needed();bounds=stage.bounding_box();x=bounds['x']+bounds['width']/2;y=bounds['y']+bounds['height']/2
    before=active.get_attribute('style')
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-220,y,steps=15);page.mouse.up()
    assert page.url==base+'/explore'
    page.wait_for_function('(s)=>document.querySelector(".arc-card[data-active=true]").getAttribute("style")!==s',arg=before)
    page.mouse.move(x,y);before=active.get_attribute('style');page.mouse.wheel(400,0)
    page.wait_for_function('(s)=>document.querySelector(".arc-card[data-active=true]").getAttribute("style")!==s',arg=before)
    # Autoplay is opt-in and can be paused.
    page.get_by_role('button',name='Play carousel',exact=True).click()
    assert page.get_by_role('button',name='Pause carousel',exact=True).get_attribute('aria-pressed')=='true'
    page.get_by_role('button',name='Pause carousel',exact=True).click()
    page.emulate_media(reduced_motion='reduce')
    page.get_by_role('button',name='Play carousel',exact=True).wait_for(state='hidden')
    assert page.get_by_role('button',name='Play carousel',exact=True).count()==0
    # Search/category/AI/licensing continue to filter the source, and reset restores it.
    search=page.get_by_role('textbox',name='Search creations or creators',exact=True)
    search.fill(live[0]['title']);page.wait_for_function('()=>document.querySelectorAll(".arc-card").length===1')
    assert active.get_attribute('data-slide-id')==str(live[0]['id'])
    search.fill('no-matching-creation-xyz');page.get_by_text('No creations match these filters.',exact=True).wait_for()
    page.get_by_role('button',name='RESET FILTERS',exact=True).click();page.locator('.arc-stage').wait_for()
    page.get_by_role('button',name='MUSIC',exact=True).click();page.get_by_text('No creations match these filters.',exact=True).wait_for()
    page.get_by_role('button',name='RESET FILTERS',exact=True).click()
    page.get_by_label('AI-assisted',exact=True).check()
    expected={w['id'] for w in live if w['ai']=='AI-ASSISTED'}
    if expected:
        page.wait_for_function('(n)=>document.querySelectorAll(".arc-card").length===n',arg=len(expected))
        assert set(page.locator('.arc-card').evaluate_all('(es)=>es.map(e=>Number(e.dataset.slideId))'))==expected
    page.get_by_label('AI-assisted',exact=True).uncheck()
    page.get_by_label('Commercial licensing',exact=True).check()
    expected={w['id'] for w in live if w['commercial']}
    if expected:
        page.wait_for_function('(n)=>document.querySelectorAll(".arc-card").length===n',arg=len(expected))
        assert set(page.locator('.arc-card').evaluate_all('(es)=>es.map(e=>Number(e.dataset.slideId))'))==expected
    page.get_by_label('Commercial licensing',exact=True).uncheck()
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=f'/home/user/mesh-explore-arc-header-{width}.png')
        stage.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-explore-arc-gallery-{width}.png')
    # Real touch pointer capture and drag cancellation on the narrow viewport.
    page.emulate_media(reduced_motion='no-preference');stage.scroll_into_view_if_needed()
    bounds=stage.bounding_box();x=bounds['x']+bounds['width']/2;y=bounds['y']+bounds['height']/2
    cdp=context.new_cdp_session(page);cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True})
    before=active.get_attribute('style')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-90,'y':y}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.wait_for_function('(s)=>document.querySelector(".arc-card[data-active=true]").getAttribute("style")!==s',arg=before)
    assert page.url==base+'/explore';cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':False});cdp.detach()
    page.emulate_media(reduced_motion='reduce')
    page.get_by_role('button',name='Creators',exact=True).click()
    page.wait_for_function('()=>document.querySelectorAll(".arc-card").length===1')
    assert active.get_attribute('href')=='/creator/5'
    assert page.get_by_role('button',name='Next creator',exact=True).is_disabled()
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000});stage.scroll_into_view_if_needed()
        page.wait_for_function('()=>[...document.querySelectorAll(".arc-card img")].every(e=>e.complete&&e.naturalWidth>0)')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-explore-arc-creator-{width}.png')
    page.get_by_label('Creator location',exact=True).select_option('Berlin');page.get_by_text('No creators match these filters.',exact=True).wait_for()
    page.get_by_label('Creator location',exact=True).select_option('All locations');active.wait_for()
    active.focus();active.press('Enter');page.wait_for_url(base+'/creator/5')
    # Mock future creators, unpublished placeholders and mixed audio/video. No data writes.
    future=[{**creators[-1],'id':900+i,'name':f'Mock Creator {i}','avatarUrl':'','demo':False,'portfolioLinks':[{'platform':'Website','url':'https://example.com','embed':False}]} for i in range(5)]
    mockworks=[*works,{**live[0],'id':900,'profileId':900,'creator':future[0]}, {**live[0],'id':950,'title':'Mock audio','category':'MUSIC','mediaType':'audio/mpeg','url':'data:audio/mpeg;base64,'}, {**live[0],'id':951,'title':'Mock video','category':'VIDEO','mediaType':'video/mp4','url':'data:video/mp4;base64,'}, {**live[0],'id':952,'title':'Hidden test','hidden':True}]
    page.route('**/api/rpc/creative/creators',lambda r:r.fulfill(json={'json':future}))
    page.route('**/api/rpc/creative/list',lambda r:r.fulfill(json={'json':mockworks}))
    page.goto(base+'/explore?view=creators');page.wait_for_function('()=>document.querySelectorAll(".arc-card").length===5')
    assert page.locator('.arc-card .creator-placeholder').count()==4
    assert page.locator('.arc-selection .portfolio-links a').count()==1
    stage.focus();stage.press('ArrowRight');page.wait_for_function('()=>document.querySelector(".arc-card[data-active=true]").dataset.slideId==="901"')
    assert page.locator('.arc-selection a[href="/creator/901"]').count()==1
    page.get_by_role('button',name='Creations',exact=True).click();search.fill('Mock audio');page.locator('.arc-card .audio-art').wait_for()
    search.fill('Mock video');page.locator('.arc-card video').wait_for(state='attached')
    search.fill('Hidden test');page.get_by_text('No creations match these filters.',exact=True).wait_for()
    assert not errors,errors
    after=context.request.post(base+'/api/rpc/creative/list',data={'json':None}).json()['json']
    assert [{k:v for k,v in w.items() if k!='url'} for w in works]==[{k:v for k,v in w.items() if k!='url'} for w in after]
    print('Explore arc: live images, header/filters, mouse/touch drag, wheel/keyboard, autoplay toggle/reduced motion, real profile navigation, responsive layouts, single creator and mock future/mixed media/hidden cases passed. No data writes or browser exceptions.')
    browser.close()