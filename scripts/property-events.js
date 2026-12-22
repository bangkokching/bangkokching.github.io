// GA4 property events, shared by index.html (copied inline), the project pages (scripts/build-project-cta.mjs) and the listing pages (scripts/build-listings.mjs).
// Set window.BC_ITEM={id,type,name} before it on a property's own page. Needs window.track (in every page's head).
/* property events for GA4, never with personal data: property_view once per property and page, property_inquiry or appointment_click on a property's own buttons, phone_click on tel: links */
(function(){var seen={},I=window.BC_ITEM||null;window.pview=function(id,type,name,area){if(!id||seen[id])return;seen[id]=1;track('property_view',{property_id:id,property_type:type,property_name:name||'',area_id:area||'(none)'})};if(I)pview(I.id,I.type,I.name,I.area);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-inq],[data-appt],a[href^="tel:"]');if(!a)return;var d=a.dataset,h=a.getAttribute('href')||'';
 if(h.indexOf('tel:')===0){track('phone_click',{page_path:location.pathname,property_id:(I&&I.id)||'(none)'});return}
 track(d.appt!=null?'appointment_click':'property_inquiry',{property_id:d.pid||(I&&I.id)||'(none)',property_type:d.ptype||(I&&I.type)||'(none)',property_name:d.pname||(I&&I.name)||'',method:d.inq||(h.indexOf('line.me')>-1?'line':'form'),cta:d.cta||'',area_id:d.parea||(I&&I.area)||'(none)',page_path:location.pathname})},true)})();
