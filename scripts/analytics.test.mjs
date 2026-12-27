import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {createAnalyticsController,granted,cleanReferrer,MEASUREMENT_ID,DATA_LAYER} from '../src/analytics.ts'
function fake(status=0){
 const callbacks=[],scripts=[],listeners={}
 let listener
 const w={googlefc:{callbackQueue:{push: item=>callbacks.push(item)},getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:status})},__tcfapi:(command,version,fn)=>{assert.equal(command,'addEventListener');if(!Number.isInteger(version)||version!==2){fn(null,false);return}listener=fn}}
 const d={referrer:'https://search.example/path?q=FAKE-PERSON%40example.test#PRIVATE',head:{appendChild:script=>scripts.push(script)},createElement:()=>({}),addEventListener:(name,fn)=>{listeners[name]=fn},visibilityState:'visible'}
 const controller=createAnalyticsController(w,d)
 // Real callback execution is asynchronous; simulate native consent lifecycle.
 function api(){const next=callbacks.find(x=>x.CONSENT_API_READY);next.CONSENT_API_READY();listener?.({eventStatus:'tcloaded'},true)}
 function mode(value=status){status=value;const next=callbacks.find(x=>x.CONSENT_MODE_DATA_READY);if(next){callbacks.splice(callbacks.indexOf(next),1);next.CONSENT_MODE_DATA_READY()}}
 return {w,d,controller,api,mode,scripts,callbacks,update:(eventStatus)=>listener({eventStatus},true),listeners}
}
test('only explicit CMP grant permits new direct tag',()=>{for(const status of [0,2,3,4,undefined]){assert.equal(granted({analyticsStoragePurposeConsentStatus:status}),false);const x=fake(status);x.api();x.controller.page('/','ToolNest');x.mode();assert.equal(x.scripts.length,0);assert.equal(x.w['ga-disable-'+MEASUREMENT_ID],true)}})
test('missing CMP listener remains blocked even if status claims grant',()=>{const x=fake(1);x.controller.page('/','ToolNest');x.mode();assert.equal(x.scripts.length,0)})
test('granted direct measurement: one scoped clean page view, no duplicate on repeated effect, SPA previous route only',()=>{
 const x=fake(1);x.api();x.controller.page('/search','Search Tools');x.mode();assert.equal(x.scripts.length,1);assert.ok(x.scripts[0].src.endsWith('id='+MEASUREMENT_ID+'&l='+DATA_LAYER));assert.equal(x.w['ga-disable-'+MEASUREMENT_ID],false)
 x.controller.page('/search','Search Tools');x.mode();x.controller.page('/tools/image-to-text','Image to Text');x.mode()
 const events=x.w.toolnestAnalyticsLayer.filter(c=>c[0]==='event')
 assert.equal(events.length,2);assert.equal(events[0][2].page_location,'https://www.onlinetoolnest.tech/search');assert.equal(events[0][2].page_referrer,'https://search.example/');assert.equal(events[1][2].page_referrer,'https://www.onlinetoolnest.tech/search');assert.equal(events[1][2].send_to,MEASUREMENT_ID)
 assert.equal(x.w.toolnestAnalyticsLayer.find(c=>c[0]==='config')[2].send_page_view,false);assert.ok(!JSON.stringify(x.w.toolnestAnalyticsLayer).includes('FAKE-PERSON'))
 x.controller.page('/search?q=not-allowed','Unsafe');assert.equal(x.callbacks.filter(c=>c.CONSENT_MODE_DATA_READY).length,0)
})
test('revocation or reopening CMP disables direct stream until full reload',()=>{const x=fake(1);x.api();x.controller.page('/','Home');x.mode();x.update('cmpuishown');x.controller.page('/search','Search');x.update('useractioncomplete');x.mode();assert.equal(x.w['ga-disable-'+MEASUREMENT_ID],true);assert.equal(x.w.toolnestAnalyticsLayer.filter(c=>c[0]==='event').length,1)})
test('clean referrer strips path, user info and query',()=>{assert.equal(cleanReferrer('https://person:secret@example.test/something?q=private'),'https://example.test/');assert.equal(cleanReferrer('javascript:private'),'');assert.equal(cleanReferrer(''),'')})
test('entry bootstrap consumes legacy query before any third-party tags, no query in history',()=>{
 const html=readFileSync('index.html','utf8'),first=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert.ok(html.indexOf('window.history.replaceState')<html.indexOf('gtm.start'));assert.ok(html.indexOf('window.history.replaceState')<html.indexOf('pagead2.googlesyndication.com'))
 const window={location:{href:'https://www.onlinetoolnest.tech/?q=FAKE%40example.test'},history:{replaceState:(state,title,path)=>{assert.equal(state,null);window.location.href='https://www.onlinetoolnest.tech'+path}}}
 vm.runInNewContext(first,{window,URL})
 assert.equal(window.location.href,'https://www.onlinetoolnest.tech/search');assert.equal(window.__toolnestTakeLegacySearch(),'FAKE@example.test');assert.equal(window.__toolnestTakeLegacySearch,undefined)
 assert.equal(window['ga-disable-'+MEASUREMENT_ID],true);const consent=Array.from(window.dataLayer[0]);assert.equal(consent[0],'consent');assert.equal(consent[2].analytics_storage,'denied');assert.ok(!html.includes('G-F7TQPVRMR1'))
})
test('application search and contact retry do not serialize user inputs to page URLs or links',()=>{
 const app=readFileSync('src/App.tsx','utf8'),meta=readFileSync('src/seoMetadata.ts','utf8'),contact=readFileSync('src/components/legal/LegalPages.tsx','utf8')
 assert.ok(!app.includes('?q='));assert.ok(!meta.includes('${searchQueryParam}'));assert.ok(!contact.includes('href={draftUrl}'));assert.ok(contact.includes("onClick={() => window.open(draftUrl, '_blank', 'noopener,noreferrer')}"))
})

test('a stale grant cannot start measurement while CMP UI is open',()=>{const x=fake(1);x.api();x.controller.page('/','Home');x.update('cmpuishown');x.mode(1);assert.equal(x.scripts.length,0);x.update('useractioncomplete');x.mode(2);assert.equal(x.scripts.length,0)})

test('integer v2 listener works with a spec-compatible CMP and explicit analytics grant',()=>{const x=fake(1);x.api();x.controller.page('/','Home');x.mode(1);assert.equal(x.scripts.length,1);assert.equal(x.w.toolnestAnalyticsLayer.filter(c=>c[0]==='event').length,1)})
