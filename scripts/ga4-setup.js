// The GA4 set-up in the head of every page. scripts/sync-tracking.mjs copies it there, so change it here only.
//  - Test copies of the site (localhost, raw.githack.com and other preview addresses) send nothing. It is a list of known test addresses and not
//    "everything but bangkokching.com", so real visitors who come through a translated or cached copy are still counted. bangkokching.github.io is
//    not on it: it was the live address until 2026-12-20 and has redirected to bangkokching.com since.
//  - The team's own devices: open any page once with ?bc_team=1 (?bc_team=0 undoes it). The browser remembers it and marks its hits traffic_type=internal,
//    which GA4's data filter "Internal Traffic" reads. Until that filter is set to Active in GA4 nothing is left out. The address is cleaned at once,
//    so a copied link never marks a customer.
gtag('js', new Date());
  if(/^$|^localhost$|^127\.|^\[::1\]$|\.githack\.com$|^htmlpreview\.github\.io$|\.github\.dev$|\.claudeusercontent\.com$/.test(location.hostname))window['ga-disable-G-R05R8MS127']=true;
  var bcTeam=false;try{var bcQ=new URL(location.href),bcT=bcQ.searchParams.get('bc_team');if(bcT!==null){bcT==='1'?localStorage.setItem('bc-team','1'):localStorage.removeItem('bc-team');bcQ.searchParams.delete('bc_team');history.replaceState(history.state,'',bcQ.pathname+bcQ.search+bcQ.hash)}bcTeam=localStorage.getItem('bc-team')==='1'}catch(e){}
  gtag('config', 'G-R05R8MS127', bcTeam?{traffic_type:'internal'}:{});
