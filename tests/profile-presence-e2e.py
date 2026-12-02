"""Live profile flow against a disposable test account; cleanup metadata stays in /tmp."""
import io, json, secrets, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

base = 'http://localhost:4200'
metadata = Path('/tmp/mesh-profile-test-account.json')
photo = '/tmp/mesh-profile-test-avatar.png'
fixture = Image.new('RGB', (600, 200), '#2449a0')
fixture.paste('#edc83e', (0, 0, 200, 200))
fixture.paste('#b32a32', (400, 0, 600, 200))
fixture.save(photo)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    # Snapshot via the public RPC request shape.
    lowty = context.request.post(base+'/api/rpc/creative/creators', data={'json':None}).json()['json']
    original = next(x for x in lowty if x['id']==5)
    email = f'mesh-profile-test-{time.time_ns()}@example.invalid'
    response = context.request.post(base+'/api/auth/sign-up/email', data={'name':'Mesh Profile Test','email':email,'password':secrets.token_urlsafe(24)}, headers={'Origin':base})
    assert response.ok, (response.status, response.text())
    account = response.json()
    metadata.write_text(json.dumps({'userId':account['user']['id'], 'email':email, 'keys':[], 'lowtyBefore':original}))
    page = context.new_page()
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base+'/self');page.wait_for_load_state('networkidle')
    assert page.get_by_role('heading',name='Connect your digital self.',exact=True).is_visible()
    assert page.locator('.self-connections-empty').is_visible()
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-connections-empty-{width}.png')
    page.set_viewport_size({'width':1440,'height':1000})
    page.get_by_role('button', name='Add connection', exact=True).click()
    dialog=page.locator('dialog[open]')
    assert '/images/mesh-self-aura.jpg' in dialog.evaluate('(e)=>getComputedStyle(e).backgroundImage')
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        bounds=dialog.bounding_box();assert bounds['x']>0 and bounds['x']+bounds['width']<=width
        assert dialog.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
    page.set_viewport_size({'width':1440,'height':1000})
    dialog.get_by_role('textbox',name='location',exact=True).fill('Barcelona')
    dialog.get_by_role('textbox',name='disciplines',exact=True).fill('Music · Photography')
    dialog.get_by_role('textbox',name='bio',exact=True).fill('Disposable automated test profile.')
    dialog.get_by_label('Confirm public profile and rights responsibility').check()
    for i,(platform,url,embed) in enumerate([
        ('Website','https://example.com',False),
        ('SoundCloud','https://soundcloud.com/mesh-profile-test/test-track',True),
        ('Bandcamp','https://example.bandcamp.com',False),
        ('Vimeo','https://vimeo.com/76979871',True),
        ('Behance','https://www.behance.net/example',False),
        ('Instagram','https://www.instagram.com/example/',False),
    ],1):
        dialog.get_by_role('button',name='Add portfolio link',exact=True).click()
        dialog.get_by_label(f'Portfolio {i} platform',exact=True).select_option(platform)
        dialog.get_by_label(f'Portfolio {i} URL',exact=True).fill(url)
        if embed:dialog.get_by_label(f'Embed portfolio {i}',exact=True).check()
    portrait='/tmp/mesh-profile-test-portrait.png'
    Image.new('RGB',(200,600),'#2449a0').save(portrait)
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files(portrait)
    dialog.get_by_role('button',name='Move crop circle',exact=True).wait_for()
    page.set_viewport_size({'width':390,'height':1000})
    dialog.locator('.avatar-crop-stage').scroll_into_view_if_needed()
    assert dialog.locator('.avatar-crop-stage').bounding_box()['height']<=361
    page.screenshot(path='/home/user/mesh-avatar-crop-portrait.png')
    dialog.get_by_role('button',name='Cancel crop',exact=True).click()
    page.set_viewport_size({'width':1440,'height':1000})
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files(photo)
    circle = dialog.get_by_role('button',name='Move crop circle',exact=True)
    circle.wait_for()
    assert dialog.get_by_role('button',name='SAVE YOUR IDENTITY',exact=True).is_disabled()
    slider = dialog.get_by_role('slider',name='Crop circle size',exact=True)
    slider.fill('60')
    before = circle.bounding_box()
    circle.focus();circle.press('ArrowLeft')
    assert circle.bounding_box()['x'] < before['x']
    before = circle.bounding_box()
    page.mouse.move(before['x']+before['width']/2,before['y']+before['height']/2)
    page.mouse.down();page.mouse.move(before['x']-1000,before['y']+before['height']/2,steps=10);page.mouse.up()
    stage = dialog.locator('.avatar-crop-stage')
    assert abs(circle.bounding_box()['x']-stage.bounding_box()['x'])<2
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        stage.scroll_into_view_if_needed()
        assert dialog.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
        bounds=stage.bounding_box();selection=circle.bounding_box()
        assert abs(selection['width']-selection['height'])<1
        assert bounds['x']>=0 and bounds['x']+bounds['width']<=width
        if width==390:
            cdp=context.new_cdp_session(page)
            cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True})
            x=selection['x']+selection['width']/2;y=selection['y']+selection['height']/2
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+25,'y':y}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            page.wait_for_function('(x)=>document.querySelector(".avatar-crop-circle").getBoundingClientRect().x>x+10',arg=selection['x'])
            circle.focus()
            for _ in range(15):circle.press('Shift+ArrowLeft')
            assert abs(circle.bounding_box()['x']-bounds['x'])<2
            cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':False})
            cdp.detach()
        page.screenshot(path=f'/home/user/mesh-avatar-crop-{width}.png')
    page.set_viewport_size({'width':1440,'height':1000})
    dialog.get_by_role('button',name='Use this crop',exact=True).click()
    dialog.locator('.profile-photo img').wait_for()
    dialog.evaluate('(e)=>e.scrollTop=0')
    page.screenshot(path='/home/user/mesh-profile-setup-desktop.png')
    with page.expect_response(lambda r: '/api/rpc/creative/saveProfile' in r.url,timeout=60000) as saved:
        dialog.get_by_role('button',name='SAVE YOUR IDENTITY',exact=True).click()
    result=saved.value.json()
    assert saved.value.ok, result
    profile=result['json'];meta=json.loads(metadata.read_text());meta['keys'].append(profile['avatarAsset']);meta['profileId']=profile['id'];metadata.write_text(json.dumps(meta))
    assert len(profile['portfolioLinks'])==6 and profile['avatarUrl']
    dialog.wait_for(state='hidden');assert page.url.endswith('/self')
    image=page.locator('.self-profile-photo-button img');image.wait_for()
    page.wait_for_function('()=>{const e=document.querySelector(".self-profile-photo-button img");return e && e.complete && e.naturalWidth==120}')
    uploaded=Image.open(io.BytesIO(context.request.get(profile['avatarUrl']).body())).convert('RGB')
    assert uploaded.size==(120,120) and uploaded.getpixel((60,60))==(237,200,62)
    print('Draggable circle, bounds, slider, keyboard, responsive crop and saved selected pixels passed')
    assert page.locator('.self-connected-portfolios iframe').count()==0
    print('Live signup, profile setup, photo upload/public fetch and six portfolio links passed')
    page.reload();page.wait_for_load_state('networkidle');assert page.locator('.self-connected-portfolios .portfolio-links a').count()==6
    page.get_by_role('button',name='Update profile picture',exact=True).click()
    assert dialog.get_by_label('Portfolio 2 URL').input_value().startswith('https://soundcloud.com/')
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files({'name':'unsafe.svg','mimeType':'image/svg+xml','buffer':b'<svg />'})
    assert 'Choose a JPG' in dialog.locator('.notice').inner_text()
    dialog.get_by_role('button',name='Close dialog').click()
    print('Reload persistence and invalid-photo rejection passed')
    page.get_by_role('button',name='Update profile picture',exact=True).click()
    existing=dialog.locator('.profile-photo img').get_attribute('src')
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files(photo)
    circle.wait_for()
    dialog.get_by_role('button',name='Cancel crop',exact=True).click()
    assert dialog.locator('.profile-photo img').get_attribute('src')==existing
    assert dialog.get_by_role('button',name='SAVE YOUR IDENTITY',exact=True).is_enabled()
    # The same file can be selected again after cancelling.
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files(photo)
    circle.wait_for()
    dialog.get_by_role('button',name='Cancel crop',exact=True).click()
    Image.new('RGB', (128,128), '#edc83e').save(photo)
    dialog.get_by_label('Upload profile picture',exact=True).set_input_files(photo)
    circle.wait_for()
    slider.fill('100')
    dialog.get_by_role('button',name='Use this crop',exact=True).click()
    page.wait_for_function('()=>document.querySelector("dialog .profile-photo img")?.src.startsWith("blob:")')
    with page.expect_response(lambda r:'/api/rpc/creative/saveProfile' in r.url,timeout=60000) as changed:
        dialog.get_by_role('button',name='SAVE YOUR IDENTITY',exact=True).click()
    replacement=changed.value.json()['json'];assert replacement['avatarAsset']!=profile['avatarAsset']
    meta=json.loads(metadata.read_text());meta['keys'].append(replacement['avatarAsset']);metadata.write_text(json.dumps(meta))
    dialog.wait_for(state='hidden')
    print('Profile photo replacement saved with a new URL')
    # Direct connections editor preserves identity/photo, and cancelling discards edits.
    page.get_by_role('button',name='Edit connections',exact=True).click()
    assert dialog.get_by_role('heading',name='Your work, connected.',exact=True).is_visible()
    dialog.get_by_label('Portfolio 1 URL',exact=True).fill('https://example.com/cancelled')
    dialog.get_by_role('button',name='CANCEL',exact=True).click()
    page.get_by_role('button',name='Edit connections',exact=True).click()
    assert dialog.get_by_label('Portfolio 1 URL',exact=True).input_value()=='https://example.com'
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        assert dialog.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
        bounds=dialog.bounding_box();assert bounds['x']>0 and bounds['x']+bounds['width']<=width
        dialog.evaluate('(e)=>e.scrollTop=0')
        page.screenshot(path=f'/home/user/mesh-connections-editor-{width}.png')
    dialog.get_by_label('Portfolio 1 URL',exact=True).fill('https://example.com/portfolio')
    with page.expect_response(lambda r:'/api/rpc/creative/saveProfile' in r.url,timeout=60000) as connected:
        dialog.get_by_role('button',name='SAVE CONNECTIONS',exact=True).click()
    linked=connected.value.json()['json'];assert connected.value.ok
    for field in ['name','location','disciplines','bio','available','avatarAsset']:
        assert linked[field]==replacement[field],field
    dialog.wait_for(state='hidden')
    page.reload();page.wait_for_load_state('networkidle')
    assert page.locator('.self-connected-portfolios a').first.get_attribute('href')=='https://example.com/portfolio'
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        assert page.get_by_role('button',name='Edit connections',exact=True).is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/home/user/mesh-connections-saved-{width}.png')
    print('Visible empty/populated section and dedicated editor, cancellation, saved links and unchanged identity/photo passed')
    # Public presentation and visitor-consented embeds, without contacting third parties.
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        page.goto(base+f'/creator/{profile["id"]}');page.wait_for_load_state('networkidle')
        assert page.locator('.portfolio-links a').count()==6
        assert page.locator('.portfolio-player iframe').count()==0
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.route('https://w.soundcloud.com/**', lambda route:route.fulfill(status=200,body='Test player'))
        page.get_by_role('button',name='Load SoundCloud player',exact=True).click()
        assert page.locator('iframe').get_attribute('src').startswith('https://w.soundcloud.com/player/')
        page.screenshot(path=f'/home/user/mesh-profile-public-test-{width}.png')
    page.goto(base+'/explore?view=creators');page.wait_for_load_state('networkidle')
    page.get_by_role('textbox',name='Search creations or creators',exact=True).fill('Mesh Profile Test')
    card=page.locator('.arc-card[data-active="true"]')
    assert card.locator('img').count()==1 and page.locator('.arc-selection .portfolio-links a').count()==6
    page.get_by_role('textbox',name='Search creations or creators',exact=True).fill('Lowty')
    assert page.locator('.arc-card[data-slide-id="5"]').count()==1
    print('Public creator photo/links, consented player and creator carousel passed at 1440/390/320')
    page.goto(base+'/self');page.wait_for_load_state('networkidle')
    page.get_by_role('button',name='Update profile picture',exact=True).click()
    dialog.get_by_role('button',name='Remove photo',exact=True).click()
    dialog.get_by_role('button',name='Remove portfolio 6',exact=True).click()
    dialog.get_by_role('button',name='SAVE YOUR IDENTITY',exact=True).click();dialog.wait_for(state='hidden')
    page.reload();page.wait_for_load_state('networkidle')
    assert page.locator('.self-profile-photo-button img').count()==0
    assert page.locator('.self-connected-portfolios .portfolio-links a').count()==5
    payload={k:replacement[k] for k in ['name','location','disciplines','bio','available']}
    rejected=context.request.post(base+'/api/rpc/creative/saveProfile',data={'json':{**payload,'avatarAsset':'avatars/someone-else/test.png'}})
    assert rejected.status==403, rejected.text()
    rejected=context.request.post(base+'/api/rpc/creative/saveProfile',data={'json':{**payload,'portfolioLinks':[{'platform':'Website','url':'javascript:alert(1)','embed':False}]}})
    assert rejected.status==400
    rejected=context.request.post(base+'/api/rpc/creative/saveProfile',data={'json':{**payload,'portfolioLinks':[{'platform':'Vimeo','url':'https://evil.example/123','embed':True}]}})
    assert rejected.status==400
    rejected=context.request.post(base+'/api/rpc/creative/presignAvatar',data={'json':{'filename':'large.png','contentType':'image/png','size':6*1024*1024}})
    assert rejected.status==400
    anonymous=p.request.new_context()
    rejected=anonymous.post(base+'/api/rpc/creative/saveProfile',data={'json':payload});assert rejected.status==401
    print('Ownership enforcement, unsafe links/embeds, size limit and unauthenticated save rejected')
    page.get_by_role('button',name='Edit connections',exact=True).click()
    for i in range(5,0,-1):dialog.get_by_role('button',name=f'Remove portfolio {i}',exact=True).click()
    dialog.get_by_role('button',name='SAVE CONNECTIONS',exact=True).click();dialog.wait_for(state='hidden')
    page.reload();page.wait_for_load_state('networkidle')
    assert page.locator('.self-connections-empty').is_visible()
    page.get_by_role('button',name='Add connection',exact=True).click()
    assert dialog.get_by_label('Portfolio 1 platform',exact=True).input_value()=='Website'
    dialog.get_by_label('Portfolio 1 URL',exact=True).fill('https://example.com/new')
    dialog.get_by_role('button',name='SAVE CONNECTIONS',exact=True).click();dialog.wait_for(state='hidden')
    page.reload();page.wait_for_load_state('networkidle')
    assert page.locator('.self-connected-portfolios .portfolio-links a').count()==1
    print('Remove-all empty state and add-first-connection persistence passed')
    assert not errors, errors
    print('Photo/link removal persisted, no browser exceptions')
    browser.close()