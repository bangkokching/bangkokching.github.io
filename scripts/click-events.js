// GA4 click events for every page (line_click, whatsapp_click (English pages), consult_click, project_view, social_click,
// content_to_project, area_to_search, article_cta_click, rental_listing_entry_click). scripts/sync-tracking.mjs copies it into each page's
// inline script, so change it here only, then run node scripts/sync-tracking.mjs.
// One click sends one of these events at most. Three of them (content_to_project, area_to_search, article_cta_click) follow a reader from an article, area guide, e-book or the FAQ to the next page
// (destination = its path); a LINE button in an article is line_click with page_type=article, not an event of its own.
// rental_listing_entry_click is a click towards the rental units: a link to the rental part of the listings (/listings/#rent), the rental tab on the home page, or a
// link to one rental unit, whose number is its file name in capitals. page_type says from where: home, listings (the list), listing (another unit), area.
// Opening the unit is property_view and its LINE button line_click with property_inquiry or appointment_click, all with property_type=rental where they name a unit.
// They and line_click, consult_click and project_view carry where the click happened: page_type, area_id and project_id ("(none)" when there is none) and cta_location:
// the button's own data-cta, or the part of the page it sits in. On an area page area_id is that area, elsewhere the area of the project or unit. Never personal data.
// source_page is the page the click happened on, the same parameter the form events use, so one report shows which pages lead to LINE and to the form.
// On the search page they also carry filters, the search the visitor had on screen (BC_SEARCH, build-search.mjs).
// line_message_type says what kind of LINE button it was, from a fixed list (lineType below, values in ga4-events.json). The message the button writes
// for the visitor is never read into an event: on the calculator and the search page it holds what the visitor typed or chose.
// The links inside the desktop QR code window (#lineqr) are not counted: the LINE button that opened it already was.
// Every event and parameter is listed in scripts/ga4-events.json; scripts/check-tracking.mjs fails when a page sends one that is not.
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a,button');if(!a)return;var h=a.getAttribute('href')||'',t=(a.textContent||'').trim().slice(0,40);
 if(a.closest('#lineqr'))return;
 if(h.indexOf('line.me')>-1){var l=where(a,h,{link_text:t,page_path:location.pathname});l.line_message_type=lineType(a,h,l);track('line_click',l);}
 else if(h.indexOf('wa.me/')>-1){track('whatsapp_click',where(a,h,{link_text:t,page_path:location.pathname}));}
 else if(/#contact$/.test(h)){track('consult_click',where(a,h,{link_text:t,page_path:location.pathname}));}
 else if(a.hasAttribute('data-open')){var v=where(a,h,{view_type:'home_popup',page_path:location.pathname}),y=a.getAttribute('data-open');v.project_id=y;v.area_id=(typeof PAREA!=='undefined'&&PAREA[y])||'(none)';track('project_view',v);}
 else if(/instagram\.com|facebook\.com|youtube\.com/.test(h)&&!a.closest('.vid')){track('social_click',{link_url:h});}
 else if(a.href&&a.origin===location.origin){var o=where(a,h,{page_path:location.pathname}),d=a.pathname.replace(/^\/en\//,'/'),j=(d.match(/^\/projects\/([\w-]+)\.html$/)||[])[1];o.destination=d+(a.hash==='#calc'?a.hash:'');
  if(j&&j!=='index'&&/^(article|area|ebook|faq)$/.test(o.page_type)){o.project_id=j;track('content_to_project',o);}
  else if(o.page_type==='area'&&d==='/search/'){track('area_to_search',o);}
  else if(o.page_type==='article'&&/^article_/.test(o.cta_location)){track('article_cta_click',o);}
  else if(/^\/listings\/rent\/./.test(d)||d==='/listings/'&&a.hash==='#rent')rentalEntry(o,d);}
 else if(a.dataset.m==='rent'&&a.closest('#ls-mode')&&a.getAttribute('aria-pressed')!=='true')rentalEntry(where(a,h,{page_path:location.pathname}),'/');
},true);
function rentalEntry(o,d){var u=(d.match(/^\/listings\/rent\/([\w-]+)\.html$/)||[])[1];o.destination=d;o.property_type='rental';o.property_id=u?u.toUpperCase():'(none)';track('rental_listing_entry_click',o)}
function where(a,h,o){var p=location.pathname.replace(/^\/en\//,'/').replace(/index\.html$/,''),I=window.BC_ITEM||{},c=a.closest('[data-pid]'),q=h.match(/[?&]project=([\w-]+)/),x=function(s){return a.closest(s)},s;
 o.page_type=p==='/'?'home':/^\/projects\/./.test(p)?'project':/^\/areas\/./.test(p)?'area':/^\/blog\/./.test(p)?'article':/^\/listings\/./.test(p)?'listing':p.replace(/^\/|\/$|\.html$/g,'').replace(/\/.*/,'')||'other';
 o.project_id=a.dataset.ask||(c?(c.dataset.ptype==='new_project'?c.dataset.pid:''):q?q[1]:I.type==='new_project'?I.id:'')||'(none)';
 o.area_id=(p.match(/^\/areas\/([\w-]+)\.html/)||[])[1]||(c&&c.dataset.parea)||(typeof PAREA!=='undefined'&&PAREA[o.project_id])||I.area||'(none)';
 o.cta_location=a.dataset.cta||(x('.mbar')?'mbar':x('dialog')?'dialog':x('footer')?'footer':x('header')?'header':x('nav')?'nav':x('.dbc,.pc,.proj,.ls')?'card':x('.faq')?'faq':(s=x('section[id]'))?'section_'+s.id:'body');
 o.source_page=location.pathname;
 if(window.BC_SEARCH)o.filters=BC_SEARCH();
 return o}
function lineType(a,h,o){var m=h.split('oaMessage/')[1];
 return !m?(/\/ti\/p\//.test(h)?'add_friend':'other'):a.id==='c-line'?'calculator':o.page_type==='search'?'search_result':/\?\d+$/.test(m)?'keyword':
 o.project_id!=='(none)'?'project_inquiry':a.dataset.pid||(window.BC_ITEM&&BC_ITEM.type!=='new_project')?'listing_inquiry':/\?./.test(m)?'general_inquiry':'other'}
