// The new direct GA4 destination is deliberately separate from the existing GTM
// container's global data layer. Google Privacy & messaging is the consent source.
export const MEASUREMENT_ID = 'G-9P5DBRBD7H'
export const DATA_LAYER = 'toolnestAnalyticsLayer'
const SITE_ORIGIN = 'https://www.onlinetoolnest.tech'
type Consent = { analyticsStoragePurposeConsentStatus?: number }
type Queue = { push: (item: Record<string, () => void>) => unknown }
type GoogleFC = { callbackQueue: Queue; getGoogleConsentModeValues?: () => Consent }
type TCF = (command: string, version: number, callback: (data: {eventStatus?:string}|null, success:boolean) => void) => void
type AnalyticsWindow = Window & {
  googlefc?: GoogleFC
  __tcfapi?: TCF
  toolnestAnalyticsLayer?: unknown[]
  'ga-disable-G-9P5DBRBD7H'?: boolean
}

export function granted(consent: Consent | undefined) {
  // Official GoogleFcConsentModeUserStatus enum: GRANTED = 1.
  // NOT_APPLICABLE, NOT_CONFIGURED, unknown, denied and missing are not consent.
  return consent?.analyticsStoragePurposeConsentStatus === 1
}
export function cleanReferrer(raw: string) {
  try {
    const url = new URL(raw)
    return (url.protocol === 'https:' || url.protocol === 'http:') ? url.origin + '/' : ''
  } catch { return '' }
}

type Page={page_location:string;page_title:string}
export function createAnalyticsController(w:AnalyticsWindow, d:Document) {
  let loaded=false, pending=false, suspended=false, consentEventsReady=false
  let current:Page|undefined
  let previous=''
  let last=''
  const initialReferrer=cleanReferrer(d.referrer)
  const disable=()=>{w[`ga-disable-${MEASUREMENT_ID}`]=true}
  disable()
  // Only the native CMP callback grants permission; no timeouts assume consent.
  const stopAfterConsentChange=()=>{if(loaded){suspended=true;disable()}}
  const send=function(..._args:unknown[]){
    (w.toolnestAnalyticsLayer ||= []).push(arguments)
  }
  function start() {
    if(!current || !consentEventsReady)return
    if(!loaded){
      w[`ga-disable-${MEASUREMENT_ID}`]=false
      send('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
      send('consent','update',{analytics_storage:'granted'})
      send('js',new Date())
      send('config',MEASUREMENT_ID,{
        send_page_view:false,
        allow_google_signals:false,
        allow_ad_personalization_signals:false,
        page_location:current.page_location,
        page_title:current.page_title,
        page_referrer:initialReferrer,
      })
      const script=d.createElement('script')
      script.async=true
      script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID+'&l='+DATA_LAYER
      d.head.appendChild(script)
      loaded=true
    }
    if(last===current.page_location)return
    send('event','page_view',{
      send_to:MEASUREMENT_ID,
      page_location:current.page_location,
      page_title:current.page_title,
      page_referrer:previous||initialReferrer,
    })
    previous=current.page_location
    last=current.page_location
  }
  function requestConsent() {
    if(suspended||pending)return
    const fc=w.googlefc
    if(!fc?.callbackQueue)return
    pending=true
    try {
      fc.callbackQueue.push({CONSENT_MODE_DATA_READY:()=>{
        pending=false
        if(suspended)return
        try {
          if(granted(w.googlefc?.getGoogleConsentModeValues?.()))start()
          else if(loaded){suspended=true;disable()}
        } catch {if(loaded){suspended=true;disable()}}
      }})
    } catch {pending=false;stopAfterConsentChange()}
  }
  // The TCF listener is the documented consent change notification mechanism.
  // After a grant, suspend this destination as soon as the consent UI is reopened
  // or an updated decision arrives; the next actual page reload can re-evaluate it.
  try {
    w.googlefc?.callbackQueue.push({CONSENT_API_READY:()=>{
      // The CMP API expects the integer API generation (2), not the TCF policy revision (2.2).
      w.__tcfapi?.('addEventListener',2,(data,success)=>{
        if(!success||!data){consentEventsReady=false;stopAfterConsentChange();return}
        if(data.eventStatus==='cmpuishown'){consentEventsReady=false;stopAfterConsentChange();return}
        if(data.eventStatus!=='tcloaded'&&data.eventStatus!=='useractioncomplete'){consentEventsReady=false;stopAfterConsentChange();return}
        consentEventsReady=true
        if(data.eventStatus==='useractioncomplete'&&loaded){stopAfterConsentChange();return}
        requestConsent()
      })
    }})
  } catch { /* no consent signal, no new direct collection */ }
  d.addEventListener('visibilitychange',()=>{if(d.visibilityState==='visible')requestConsent()})
  return {
    page(route:string,title:string){
      // Callers pass only catalogued paths and metadata from the app, not visitor input.
      if(!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(route))return
      current={page_location:SITE_ORIGIN+route,page_title:title}
      requestConsent()
    },
  }
}
let controller:ReturnType<typeof createAnalyticsController>|undefined
export function recordAnalyticsPage(route:string,title:string) {
  if(typeof window==='undefined')return
  controller ||= createAnalyticsController(window as AnalyticsWindow,document)
  controller.page(route,title)
}
