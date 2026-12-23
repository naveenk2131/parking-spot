from playwright.sync_api import sync_playwright
import time,json
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-gpu'])
 c=b.new_context(geolocation={'latitude':12.97,'longitude':77.59,'accuracy':16},permissions=['geolocation'],viewport={'width':1440,'height':910})
 p=c.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 base='http://127.0.0.1:4173'
 p.set_default_timeout(60000)
 def handle(r):
  if r.request.url.startswith(base):return r.continue_()
  if '/functions/v1/parking/' not in r.request.url:return r.abort()
  lots=[dict(_id=str(i),name=n,availableSlots=qty,pricing=dict(basePrice=cost),address=dict(street='Road',city='Bengaluru'),location=dict(coordinates=[77.59,12.97])) for i,(n,qty,cost) in enumerate([('River',2,70),('Park',3,30),('Full',0,10)])]
  data=dict(health=dict(occupancyRate=10),reservations=[],dashboard=dict(gmv=50,platformRevenue=5,users=1,lots=1,slots=4,totalBookings=1,activeBookings=1,owners=1),insights=[],user=user,parkingLots=lots,lots=[],unread=0,reservation=dict(_id='r',parkingSlot=dict(slotNumber='A12',type='regular'),parkingLot=lots[0],startTime='2027-02-19T10:00:00Z',endTime='2027-02-19T12:00:00Z',status='active',passCode='placeholder',totalAmount=100,paymentStatus='paid'))
  r.fulfill(json=dict(success=True,data=data),headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'})
 user=dict(_id='fixture',email='driver@example.org',role='commuter',firstName='Test',lastName='Driver')
 p.route('**/*',handle)
 def button(label):p.locator('.return-card button').filter(has_text=label).first.click()
 p.goto(base);p.wait_for_selector('.highway');p.wait_for_timeout(700)
 assert p.locator('.highway img').evaluate('e=>e.naturalWidth')>0
 for width in [768,360]:
  p.set_viewport_size(dict(width=width,height=820))
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.locator('.pin-link').click()
 button('Save my spot');p.get_by_role('alert').wait_for()
 p.locator('.return-card input').fill('P2 near lift')
 button('Add GPS pin');p.get_by_text('GPS accuracy',exact=False).wait_for()
 button('Save my spot')
 p.reload();p.get_by_text('P2 near lift',exact=True).wait_for()
 assert 'destination=12.97,77.59' in p.get_by_text('Walk to car',exact=False).get_attribute('href')
 with p.expect_download() as pending:button('Add to calendar')
 ics=pending.value.path().read_text()
 assert 'TRIGGER:-PT10M' in ics and 'P2 near lift' not in ics and '12.97' not in ics
 button('Edit');button('Remove pin');button('Save my spot');button('Clear')
 c.clear_permissions();button('Add GPS pin');p.get_by_text('Location unavailable',exact=False).wait_for()
 p.locator('.return-card input').fill('Floor B');button('Save my spot');p.reload();p.get_by_text('Floor B',exact=True).wait_for()
 print('PASS hero, widths, empty input, GPS, reload, walking URL, ICS, edit, clear, denied GPS, manual save',flush=True)
 p.evaluate('(s)=>localStorage.setItem("sb-mulajtrwbbjvbetblcbk-auth-token",s)',json.dumps(dict(user=user,access_token='fixture',refresh_token='fixture',expires_at=int(time.time())+3500,token_type='bearer')))
 p.goto(base+'/commuter/find-parking')
 p.wait_for_selector('.offer-grid a')
 assert p.locator('.offer-grid a').count()==2
 assert p.locator('.offer-grid a').first.get_attribute('href')=='/commuter/parking/1'
 p.locator('.compare-stay select').select_option('4')
 assert '₹120' in p.locator('.offer-grid strong').first.inner_text()
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('PASS cost comparison and links',flush=True)
 p.goto(base+'/commuter/booking-success/r')
 p.locator('.return-card input').fill('Level 3');button('Save my spot')
 with p.expect_download() as d:button('Add to calendar')
 assert 'DTSTART:20270219T120000Z' in d.value.path().read_text()
 print('PASS booking calendar',errors,flush=True)
 for role in ['owner','admin','commuter']:
  user['role']=role
  p.evaluate('(s)=>localStorage.setItem("sb-mulajtrwbbjvbetblcbk-auth-token",s)',json.dumps(dict(user=user,access_token='fixture',refresh_token='fixture',expires_at=int(time.time())+3500,token_type='bearer')))
  p.set_viewport_size(dict(width=1366,height=850))
  p.goto(base+'/'+role);p.wait_for_selector('.overview-heading');p.wait_for_timeout(460)
  p.set_viewport_size(dict(width=360,height=800))
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print('PASS '+role,flush=True)
 assert not errors,errors
 b.close()
