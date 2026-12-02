from playwright.sync_api import sync_playwright

base = 'http://localhost:4200'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1440,'height':1000}, reduced_motion='reduce')
    source = context.request.post(base+'/api/rpc/creative/list', data={'json':None}).json()['json']
    sample = next(w for w in source if not w['demo'] and not w['hidden'] and not w['creator']['demo'])
    people = [{**sample['creator'], 'id':800+i, 'name':f'AI filter test {i}', 'demo':False} for i in range(5)]
    types = ['HUMAN-MADE','AI-ASSISTED','AI-GENERATED','AI-GENERATED','AI-ASSISTED']
    works = [{**sample, 'id':800+i, 'profileId':people[i]['id'], 'creator':people[i], 'title':f'AI filter work {i}', 'ai':kind, 'hidden':i==3, 'demo':i==4} for i,kind in enumerate(types)]
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/api/rpc/creative/list', lambda r:r.fulfill(json={'json':works}))
    page.route('**/api/rpc/creative/creators', lambda r:r.fulfill(json={'json':people}))
    page.goto(base+'/explore')
    def expect_ids(ids):
        page.wait_for_function('(ids)=>JSON.stringify([...document.querySelectorAll(".arc-card")].map(e=>Number(e.dataset.slideId)).sort())===JSON.stringify(ids.sort())', arg=ids)
    assisted = page.get_by_label('AI-assisted', exact=True)
    generated = page.get_by_label('AI-generated', exact=True)
    for tab, unfiltered in [('Creations',[800,801,802]),('Creators',[800,801,802,803,804])]:
        page.get_by_role('button',name=tab,exact=True).click()
        expect_ids(unfiltered)
        assisted.check(); expect_ids([801])
        generated.check(); expect_ids([801,802])
        assisted.uncheck(); expect_ids([802])
        for width in [1440,390,320]:
            page.set_viewport_size({'width':width,'height':1000})
            generated.scroll_into_view_if_needed()
            assert generated.is_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        generated.uncheck(); expect_ids(unfiltered)
    page.get_by_role('button',name='Creations',exact=True).click()
    generated.check()
    page.get_by_role('textbox',name='Search creations or creators',exact=True).fill('no match')
    page.get_by_role('button',name='RESET FILTERS',exact=True).click()
    expect_ids([800,801,802])
    assert not assisted.is_checked() and not generated.is_checked()
    assert not errors, errors
    print('AI filters passed: exact assisted/generated, combined union, both tabs, hidden/demo exclusion, reset and responsive widths. Mock-only; no data writes.')
    browser.close()