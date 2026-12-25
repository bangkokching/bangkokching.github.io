// The GA4 set-up in the head of every page. scripts/sync-tracking.mjs copies it there, so change it here only.
//  - Test copies of the site (localhost, raw.githack.com and other preview addresses) send nothing. It is a list of known test addresses and not
//    "everything but bangkokching.com", so real visitors who come through a translated or cached copy are still counted. bangkokching.github.io is
//    not on it: it was the live address until 2026-12-20 and has redirected to bangkokching.com since.
//  - The team's own devices: open any page once with ?bc_team=1 (?bc_team=0 undoes it). The browser remembers it and marks its hits traffic_type=internal,
//    which GA4's data filter "Internal Traffic" reads. Until that filter is set to Active in GA4 nothing is left out. The address is cleaned at once,
//    so a copied link never marks a customer.
//    Why it takes more than a parameter of config: the Google tag has 'ignore duplicate instances of on-page configuration' switched on (seen in gtag.js on
//    2026-12-23), so it sets itself up, sends the first page_view and ignores what config says. On a team device GA4 is therefore held back until the tag has
//    loaded, then the page_view and the events that waited go out, all marked. It works the same when that setting is switched off.
//  - Pages that only send the visitor on: the home page of an old listing link, /?listing=<code> (index.html), and a Chinese page for somebody who chose English
//    before or follows a ?lang=en link (js/i18n.js). Such a page is held back in the same way so it is not counted as a visit, and hands over the address the
//    visitor came from (sessionStorage bc-ref). The page they arrive on gives that to GA4 as page_referrer; without it GA4 would see bangkokching.com as the
//    referrer and lose Google, Facebook ... as the source. bcOld=false, set by index.html when the listing has no page, or 10 seconds, ends the wait.
//  - Every other visitor gets the plain config of the last line.
gtag('js', new Date());
  if(/^$|^localhost$|^127\.|^\[::1\]$|\.githack\.com$|^htmlpreview\.github\.io$|\.github\.dev$|\.claudeusercontent\.com$/.test(location.hostname))window['ga-disable-G-R05R8MS127']=true;
  var bcTeam=false;try{var bcQ=new URL(location.href),bcT=bcQ.searchParams.get('bc_team');if(bcT!==null){bcT==='1'?localStorage.setItem('bc-team','1'):localStorage.removeItem('bc-team');bcQ.searchParams.delete('bc_team');history.replaceState(history.state,'',bcQ.pathname+bcQ.search+bcQ.hash)}bcTeam=localStorage.getItem('bc-team')==='1'}catch(e){}
  var bcOld=false,bcRef=null;try{var bcP=location.pathname,bcS=sessionStorage,bcL=(location.search.match(/[?&]lang=(en|zh)\b/)||[])[1]||localStorage.getItem('bc-lang');
    bcOld=/^\/(en\/)?(index\.html)?$/.test(bcP)&&/[?&]listing=[^&]/.test(location.search)||bcL==='en'&&!/^\/en(\/|$)/.test(bcP);
    if(document.referrer.indexOf(location.origin+'/')===0)bcRef=bcS.getItem('bc-ref');if(bcOld)bcS.setItem('bc-ref',bcRef||document.referrer);else bcS.removeItem('bc-ref')}catch(e){}
  if((bcTeam||bcOld||bcRef)&&!window['ga-disable-G-R05R8MS127'])(function(k,g,q,n){window[k]=true;gtag=function(){q.push(arguments)};if(bcTeam)g('set',{traffic_type:'internal'});if(bcRef)g('set',{page_referrer:bcRef});g('config','G-R05R8MS127',bcTeam?{traffic_type:'internal',send_page_view:false}:{send_page_view:false});
    var t=setInterval(function(){if((bcOld||!(window.google_tag_manager&&google_tag_manager['G-R05R8MS127']))&&++n<100)return;clearInterval(t);if(bcOld)try{sessionStorage.removeItem('bc-ref')}catch(e){}setTimeout(function(){window[k]=false;gtag=g;g('event','page_view');q.forEach(function(a){g.apply(null,a)})},300)},100)})('ga-disable-G-R05R8MS127',gtag,[],0);
  else gtag('config', 'G-R05R8MS127', {});
