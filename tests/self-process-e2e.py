"""Read-only browser fixture: Digital Self process copy and responsive layout."""
from playwright.sync_api import sync_playwright, expect

base = 'http://localhost:4200'
topics = ['Ideas & inspiration', 'Experiments & iterations', 'Craft & making',
          'Tools & creative decisions', 'The human behind the work']
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    context = browser.new_context(reduced_motion='reduce')
    works = context.request.post(base+'/api/rpc/creative/list', data={'json':None}).json()['json']
    profile = next(w['creator'] for w in works if not w['demo'] and w['profileId']==5)
    live = [w for w in works if w['profileId']==5 and not w['demo'] and not w['hidden']]
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    session = {'session':{'id':'browser-fixture','userId':profile['userId'],'expiresAt':'2099-01-01T00:00:00.000Z'}, 'user':{'id':profile['userId'],'name':profile['name'],'email':'fixture@example.invalid','emailVerified':False}}
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=session))
    page.route('**/api/rpc/creative/mine',lambda r:r.fulfill(json={'json':profile}))
    page.route('**/api/rpc/creative/myWorks',lambda r:r.fulfill(json={'json':live}))
    page.route('**/api/rpc/process/mine',lambda r:r.fulfill(json={'json':[]}))
    for route in ['/self', '/self-preview']:
        for width in [1440, 390, 320]:
            page.set_viewport_size({'width':width,'height':1000})
            page.goto(base+route)
            section = page.locator('.self-process')
            section.wait_for()
            assert section.locator('h2').inner_text() == 'What creators could share on MESH'
            rail = section.get_by_role('region', name='Creative chapters. Drag or use arrow keys.', exact=True)
            active = section.locator('.process-chapter-panel:visible')
            heading = active.locator('.process-panel-heading')
            expect(heading).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
            if route == '/self':
                expect(heading.locator('h3')).to_have_css('color', 'rgb(255, 249, 236)')
                expect(heading.locator('.process-number')).to_have_css('color', 'rgb(200, 255, 53)')
            for i, topic in enumerate(topics):
                expect(active.locator('h3')).to_have_text(topic)
                expect(rail.locator('[data-rail-active]')).to_have_accessible_name(topic)
                expect(active.locator('.process-number')).to_have_text(f'{i+1:02d}')
                expect(active).to_have_count(1)
                section.get_by_role('button', name='Next chapter', exact=True).click()
            expect(active.locator('h3')).to_have_text(topics[0])
            active.get_by_role('button', name='+ Text', exact=True).click()
            active.get_by_role('textbox', name='Text', exact=True).fill('Unsaved chapter draft')
            rail.press('ArrowRight')
            expect(active.locator('h3')).to_have_text(topics[1])
            expect(active.get_by_role('textbox', name='Text', exact=True)).to_have_count(0)
            rail.press('ArrowLeft')
            expect(active.get_by_role('textbox', name='Text', exact=True)).to_have_value('Unsaved chapter draft')
            rail.locator('[data-rail-active]').click()
            expect(active.locator('h3')).to_be_focused()
            assert not section.get_by_role('button', name='Play gallery', exact=True).count()
            assert 'a living record of your creativity.' in section.inner_text()
            assert section.locator('strong').inner_text() == 'The process reveals why it’s yours.'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert section.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
            assert page.locator('.self-bottom p').inner_text() == 'Your own space.\nA connection to who you are.'
            rail.scroll_into_view_if_needed()
            page.screenshot(path=f'/home/user/mesh-process-{route[1:]}-{width}.png')
    page.goto(base+'/')
    assert page.locator('.self-process').count() == 0
    assert not errors, errors
    browser.close()
    print('Five topics, wraparound, keyboard, draft retention, card focus, responsive real/preview layout and homepage isolation passed; no data writes.')