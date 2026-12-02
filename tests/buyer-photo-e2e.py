from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4200'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE + '/creativity')
    page.wait_for_function('()=>document.querySelectorAll(".buyer-visual").length===12')
    response = page.request.get(BASE + '/images/mesh-buyer-tactile.jpg')
    assert response.ok and response.headers['content-type'].startswith('image/')
    for width in [1440, 390, 320]:
        page.set_viewport_size({'width': width, 'height': 900})
        page.evaluate('window.scrollTo(0,0)')
        page.mouse.move(0, 0)
        page.wait_for_function('()=>Number(getComputedStyle(document.querySelector(".buyer-hero-copy")).opacity)===1')
        background = page.locator('.buyer-page').evaluate('(e)=>{const s=getComputedStyle(e,"::before");return {image:s.backgroundImage,position:s.position,size:s.backgroundSize,pointer:s.pointerEvents,z:s.zIndex}}')
        assert 'mesh-buyer-tactile.jpg' in background['image'] and 'linear-gradient' in background['image']
        assert background['position'] == 'fixed' and 'cover' in background['size']
        assert background['pointer'] == 'none' and background['z'] == '-1'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-buyer-photo-hero-{width}.png')
        for section in ['intro', 'benefits', 'showcase', 'how', 'faq', 'final', 'footer']:
            element = page.locator('.buyer-' + section)
            element.scroll_into_view_if_needed()
            assert element.evaluate('(e)=>getComputedStyle(e).backgroundColor') == 'rgba(0, 0, 0, 0)'
            assert element.evaluate('(e)=>getComputedStyle(e).color') == 'rgb(245, 243, 236)'
            assert page.locator('.buyer-page').evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage') == background['image']
            if section in ['intro', 'showcase', 'faq']:
                page.screenshot(path=f'/home/user/mesh-buyer-photo-{section}-{width}.png')
        summary = page.locator('.buyer-faq summary').first
        summary.click()
        assert page.locator('.buyer-faq details').first.get_attribute('open') is not None
        assert page.locator('.buyer-faq details p').first.evaluate('(e)=>getComputedStyle(e).color') == 'rgb(200, 200, 193)'
        summary.press('Enter')
        assert page.locator('.buyer-faq details').first.get_attribute('open') is None
        assert page.locator('.buyer-oval').first.evaluate('(e)=>getComputedStyle(e).color') == 'rgb(9, 9, 9)'
        assert page.locator('.buyer-intro h2 span').evaluate('(e)=>getComputedStyle(e).color') == 'rgb(196, 255, 0)'
    page.locator('.buyer-final a').click()
    page.wait_for_url('**/explore')
    assert page.locator('.buyer-page').count() == 0
    assert page.locator('.creator-photo').count() == 1
    for route in ['/', '/about', '/join', '/self-preview']:
        page.goto(BASE + route)
        assert page.locator('.buyer-page').count() == 0
        assert page.evaluate('()=>![...document.querySelectorAll("body *")].some(e=>getComputedStyle(e,"::before").backgroundImage.includes("mesh-buyer-tactile"))')
    assert not errors, errors
    browser.close()
    print('Buyer original photo/overlay, continuous transparent sections, light text/lime controls, desktop/mobile bounds, mouse/keyboard FAQ, CTA navigation and other-route isolation passed.')