from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4200'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/api/auth/get-session**',lambda r:r.fulfill(json=None))
    # Never create a real account or send a real login request in this visual test.
    page.route('**/api/auth/sign-up/email',lambda r:r.fulfill(status=400,json={'code':'TEST_ERROR','message':'Browser-only signup error'}))
    page.route('**/api/auth/sign-in/email',lambda r:r.fulfill(status=401,json={'code':'INVALID_EMAIL_OR_PASSWORD','message':'Browser-only sign-in error'}))
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.goto(BASE+'/join')
        page.get_by_role('heading',name='Your digital self starts here.').wait_for()
        page.wait_for_load_state('networkidle')
        photo=page.locator('.creator-photo')
        assert 'mesh-self-aura.jpg' in photo.evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')
        assert 'linear-gradient' in photo.evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')
        assert page.locator('.auth-visual img').count()==0
        assert page.locator('.auth-visual').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
        for element in ['.auth-visual > div','footer','input[name="email"]']:
            assert page.locator(element).evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)'
        assert page.locator('.auth-form > p').first.evaluate('(e)=>getComputedStyle(e).color')=='rgb(225, 228, 230)'
        assert page.locator('.view-tabs button.selected').evaluate('(e)=>getComputedStyle(e).color')=='rgb(16, 28, 41)'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-join-photo-top-{width}.png')
        page.get_by_label('name',exact=True).fill('Browser-only creator')
        page.get_by_label('email',exact=True).fill('browser@example.invalid')
        page.get_by_label('password',exact=True).fill('Browser-only-password')
        page.get_by_role('button',name='Show or hide password').click()
        assert page.get_by_label('password',exact=True).get_attribute('type')=='text'
        page.get_by_role('button',name='Show or hide password').click()
        page.get_by_label('Confirm public profile and rights responsibility').check()
        page.get_by_role('button',name='CREATE ACCOUNT',exact=True).click()
        page.get_by_text('Browser-only signup error',exact=True).wait_for()
        assert page.get_by_role('button',name='CREATE ACCOUNT',exact=True).is_enabled()
        page.screenshot(path=f'/home/user/mesh-join-photo-form-{width}.png')
        page.get_by_role('button',name='Sign in',exact=True).first.click()
        page.get_by_role('heading',name='Good to have you back.').wait_for()
        assert page.get_by_label('name',exact=True).count()==0
        page.get_by_role('button',name='SIGN IN',exact=True).last.click()
        page.get_by_text('Browser-only sign-in error',exact=True).wait_for()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.goto(BASE+'/join?mode=signin')
    page.get_by_role('heading',name='Good to have you back.').wait_for()
    assert page.locator('.creator-photo').count()==1
    assert page.get_by_role('button',name='CONTINUE WITH GOOGLE').is_enabled()
    for route in ['/explore','/about','/creativity','/self-preview','/create','/messages']:
        page.goto(BASE+route);page.wait_for_load_state('networkidle')
        assert page.locator('.creator-photo').count()==(1 if route=='/explore' else 0),route
    assert not errors,errors
    browser.close()
    print('Logged-out join/sign-in Aura cover, light text/forms/header/footer, 1440/390/320 bounds, password toggle, tabs, mock-only submission/errors, Google control and route isolation passed.')