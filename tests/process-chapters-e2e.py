"""Live disposable-account mixed-media persistence and owner/public behavior."""
import json, secrets, time, uuid
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
base = 'http://localhost:4200'
metadata = Path('/tmp/mesh-chapter-test.json')
def record_account(account):
    meta = json.loads(metadata.read_text()); meta['accounts'].append(account); metadata.write_text(json.dumps(meta))
def record_key(user_id, key):
    meta = json.loads(metadata.read_text())
    next(a for a in meta['accounts'] if a['userId']==user_id)['keys'].append(key)
    metadata.write_text(json.dumps(meta))
def rpc(request, action, data=None):
    return request.post(base+'/api/rpc/'+action,data={'json':data})
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    email = f'mesh-chapter-test-{time.time_ns()}@example.invalid'
    signed = context.request.post(base+'/api/auth/sign-up/email',data={'email':email,'name':'Chapter Test','password':secrets.token_urlsafe(24)},headers={'Origin':base})
    assert signed.ok, signed.text()
    uid = signed.json()['user']['id']; record_account({'email':email,'userId':uid,'keys':[]})
    profile_resp = rpc(context.request,'creative/saveProfile',{'name':'Chapter Test','location':'Test city','disciplines':'Testing','bio':'Disposable test record','available':''})
    assert profile_resp.ok,profile_resp.text()
    profile = profile_resp.json()['json']; pid = profile['id']
    page = context.new_page(); errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def track(response):
        if '/api/rpc/process/presign' in response.url and response.ok:
            record_key(uid,response.json()['json']['key'])
    page.on('response',track)
    page.goto(base+'/self'); page.locator('.process-chapter').first.wait_for()
    chapter = page.locator('.process-chapter').first
    chapter.get_by_role('button',name='+ Text',exact=True).click()
    chapter.get_by_label('Text',exact=True).fill('The idea began with a shadow.\nThen a sketch.')
    assert rpc(p.request.new_context(),'process/public',{'profileId':pid}).json()['json']==[]
    chapter.get_by_role('button',name='+ Link',exact=True).click()
    chapter.get_by_label('Link URL',exact=True).fill('javascript:alert(1)')
    chapter.get_by_role('button',name='Save to public profile',exact=True).click()
    assert chapter.get_by_role('alert').is_visible()
    chapter.get_by_label('Link URL',exact=True).fill('https://example.com/reference')
    chapter.get_by_label('Link title or context',exact=True).fill('Reference and context')
    chapter.get_by_label('Upload images',exact=True).set_input_files(['/tmp/chapter-test-a.png','/tmp/chapter-test-b.png'])
    try:
        chapter.locator('.process-edit-block').nth(2).get_by_label('Caption 2').wait_for(timeout=60000)
    except Exception:
        print('Upload diagnostics:',chapter.inner_text(),errors)
        page.screenshot(path='/tmp/chapter-error.png')
        raise
    gallery = chapter.locator('.process-edit-block').nth(2)
    gallery.get_by_label('Caption 1',exact=True).fill('First sketch')
    gallery.get_by_label('Caption 2',exact=True).fill('Second sketch')
    gallery.get_by_role('button',name='Move image 2 earlier',exact=True).click()
    assert gallery.get_by_label('Caption 1').input_value()=='Second sketch'
    gallery.get_by_label('Context',exact=True).fill('Two iterations, side by side.')
    chapter.get_by_label('Upload video',exact=True).set_input_files('/tmp/chapter-test.mp4')
    chapter.locator('video').wait_for(timeout=60000)
    chapter.get_by_label('Upload audio',exact=True).set_input_files('/tmp/chapter-test.wav')
    chapter.locator('audio').wait_for(timeout=60000)
    chapter.get_by_role('button',name='Move block 2 up',exact=True).click()
    assert 'LINK' in chapter.locator('.process-edit-block').first.inner_text()
    for width in [1440,390,320]:
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert chapter.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
        chapter.locator('h3').scroll_into_view_if_needed()
        page.screenshot(path=f'/home/user/mesh-chapter-editor-{width}.png')
    with page.expect_response(lambda r:'/api/rpc/process/save' in r.url,timeout=60000) as saved:
        chapter.get_by_role('button',name='Save to public profile',exact=True).click()
    assert saved.value.ok, saved.value.text()
    payload = saved.value.json()['json']
    assert [b['kind'] for b in payload['blocks']]==['link','text','gallery','video','audio']
    chapter.get_by_text('Saved to your public profile.',exact=True).wait_for()
    page.reload();chapter=page.locator('.process-chapter').first
    assert chapter.get_by_label('Text',exact=True).input_value().startswith('The idea began')
    assert chapter.locator('img').count()==2 and chapter.locator('video').count()==1 and chapter.locator('audio').count()==1
    chapter.get_by_label('Text',exact=True).fill('Unsaved change')
    page.on('dialog',lambda d:d.accept())
    chapter.get_by_role('button',name='Discard changes',exact=True).click()
    assert chapter.get_by_label('Text',exact=True).input_value().startswith('The idea began')
    visitor = browser.new_context(viewport={'width':390,'height':1000},reduced_motion='reduce')
    public = visitor.new_page()
    for width in [1440,390,320]:
        public.set_viewport_size({'width':width,'height':1000})
        public.goto(base+f'/creator/{pid}');public.locator('.public-process summary').click()
        public.wait_for_function('()=>[...document.querySelectorAll(".public-process img")].every(e=>e.complete&&e.naturalWidth>0)')
        assert public.locator('.public-process img').count()==2
        assert public.locator('.public-process video').get_attribute('autoplay') is None
        assert public.locator('.public-process audio').count()==1
        assert public.locator('.public-process a').get_attribute('href')=='https://example.com/reference'
        assert public.locator('.public-process button').count()==0
        assert public.evaluate('document.documentElement.scrollWidth<=innerWidth')
        public.locator('.public-process').scroll_into_view_if_needed()
        public.screenshot(path=f'/home/user/mesh-chapter-public-{width}.png')
    # Other topics save independently; clearing a topic removes it from public view.
    for topic in range(1,5):
        r=rpc(context.request,'process/save',{'topic':topic,'blocks':[{'id':str(uuid.uuid4()),'kind':'text','text':f'Chapter {topic}'}]});assert r.ok,r.text()
    assert len(rpc(visitor.request,'process/public',{'profileId':pid}).json()['json'])==5
    r=rpc(context.request,'process/save',{'topic':1,'blocks':[]});assert r.ok
    assert len(rpc(visitor.request,'process/public',{'profileId':pid}).json()['json'])==4
    # Delete/edit blocks, save and reload.
    chapter.get_by_role('button',name='Remove block 1',exact=True).click()
    chapter.get_by_label('Text',exact=True).fill('A revised process note.')
    with page.expect_response(lambda r:'/api/rpc/process/save' in r.url,timeout=60000) as changed:
        chapter.get_by_role('button',name='Save to public profile',exact=True).click()
    assert changed.value.ok
    page.reload();chapter=page.locator('.process-chapter').first
    assert chapter.locator('.process-edit-block').count()==4
    assert chapter.get_by_label('Text',exact=True).input_value()=='A revised process note.'
    # Invalid inputs and owner/auth boundaries.
    bad={'topic':0,'blocks':[{'id':str(uuid.uuid4()),'kind':'link','url':'javascript:alert(1)','text':''}]}
    assert rpc(context.request,'process/save',bad).status==400
    assert rpc(context.request,'process/save',{'topic':5,'blocks':[]}).status==400
    assert rpc(context.request,'process/presign',{'filename':'x','contentType':'text/html','size':10}).status==400
    assert rpc(context.request,'process/presign',{'filename':'x.png','contentType':'image/png','size':51*1024*1024}).status==400
    assert rpc(visitor.request,'process/save',{'topic':0,'blocks':[]}).status==401
    assert rpc(visitor.request,'process/mine').status==401
    other=p.request.new_context()
    email2=f'mesh-chapter-test-{time.time_ns()}@example.invalid'
    a=other.post(base+'/api/auth/sign-up/email',data={'email':email2,'name':'Other Test','password':secrets.token_urlsafe(24)},headers={'Origin':base});assert a.ok
    record_account({'email':email2,'userId':a.json()['user']['id'],'keys':[]})
    assert rpc(other,'creative/saveProfile',{'name':'Other Test','location':'Test city','disciplines':'Testing','bio':'','available':''}).ok
    assert rpc(other,'process/save',{'topic':0,'blocks':[payload['blocks'][2]]}).status==403
    original=rpc(visitor.request,'process/public',{'profileId':pid}).json()['json']
    assert rpc(other,'process/save',{'topic':0,'blocks':[{'id':str(uuid.uuid4()),'kind':'text','text':'Own chapter'}]}).ok
    assert rpc(visitor.request,'process/public',{'profileId':pid}).json()['json']==original
    assert not errors,errors
    print('Real text/link/gallery/video/audio uploads, reorder/edit/remove/discard/reload/public rendering, all five topics and owner/auth/size/URL validation passed at 1440/390/320.')
    browser.close()