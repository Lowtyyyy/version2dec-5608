"""Read-only checks for Why we exist's original photographic background."""
from hashlib import sha256
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE='http://localhost:4200'
source=Path('/home/user/Attachments/DTS_TACTILE_Maresa_Smith_Photos_ID2224_mkBiMD.jpg')
asset=Path('/home/user/self/packages/web/public/images/mesh-about-tactile.jpg')
assert sha256(source.read_bytes()).digest()==sha256(asset.read_bytes()).digest()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    page=browser.new_page(reduced_motion='reduce');errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.goto(BASE+'/about');page.locator('.about-photo').wait_for()
        page.wait_for_load_state('networkidle')
        response=page.request.get(BASE+'/images/mesh-about-tactile.jpg')
        assert response.ok and response.headers['content-type'].startswith('image/')
        headline="Creativity is human. Let's bring back transparency and trust as some of the pillar of the creation process."
        assert page.get_by_role('heading',name=headline,exact=True).is_visible()
        assert page.locator('.about-hero h1').inner_text()==headline
        assert page.get_by_text('The AI economy should belong to everyone.',exact=True).count()==0
        assert page.locator('.about-hero h1').evaluate('(e)=>e.scrollWidth<=e.clientWidth')
        assert page.locator('.about-intro p').inner_text()=='AI has made creative tools accessible to almost everyone. But where does the value of that creativity go?'
        assert 'extraordinary' not in page.locator('main').inner_text()
        assert page.locator('.about-story h2').inner_text()=='MESH is built around you'
        assert page.locator('.about-story h3').inner_text()=='New age of creativity.'
        bg=page.locator('.about-photo').evaluate('(e)=>{const s=getComputedStyle(e,"::before");return [s.backgroundImage,s.backgroundSize,s.position,s.pointerEvents,s.zIndex]}')
        assert 'mesh-about-tactile.jpg' in bg[0] and 'linear-gradient' in bg[0]
        assert 'mesh-about-nick-fancher' not in bg[0]
        assert 'cover' in bg[1] and bg[2:]==['fixed','none','-1']
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-about-photo-hero-{width}.png')
        for selector in ['header','.about-hero','.about-story','.principles','.product-notes','.closing','footer']:
            section=page.locator(selector);section.scroll_into_view_if_needed()
            assert section.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)',selector
            assert section.evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 249, 236)',selector
            assert page.locator('.about-photo').evaluate('(e)=>getComputedStyle(e,"::before").backgroundImage')==bg[0]
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if selector in ['.about-story','.product-notes']:page.screenshot(path=f'/home/user/mesh-about-photo-{selector[1:]}-{width}.png')
        for selector in ['.about-intro p','.editorial-side p','.principle p','.product-notes p']:
            assert page.locator(selector).first.evaluate('(e)=>getComputedStyle(e).color')=='rgb(225, 228, 230)'
        for symbol in page.locator('.mesh-logo-symbol').all():
            assert symbol.evaluate('(e)=>getComputedStyle(e).color')=='rgb(200, 255, 53)'
        cta=page.get_by_role('link',name='CREATE YOUR DIGITAL SELF',exact=True)
        assert cta.get_attribute('href')=='/join'
        assert cta.evaluate('(e)=>getComputedStyle(e).color')=='rgb(22, 23, 27)'
    cta.click();page.wait_for_url('**/join')
    for route in ['/join','/explore','/creativity','/self-preview','/creator/5','/']:
        page.goto(BASE+route);page.wait_for_load_state('networkidle')
        assert page.locator('.about-photo').count()==0,route
        assert page.evaluate('()=>![...document.querySelectorAll("body *")].some(e=>getComputedStyle(e,"::before").backgroundImage.includes("mesh-about-tactile"))'),route
    assert not errors,errors
    browser.close()
    print('Why we exist: original photo, full-page overlay/continuity, readable text/CTA/logo, 1440/390/320 bounds, navigation and route isolation passed. No data writes.')