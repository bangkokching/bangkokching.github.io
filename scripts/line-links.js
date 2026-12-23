// Opens every LINE link: the LINE app on a phone, a window with the QR code and the message to copy on a computer. scripts/sync-tracking.mjs copies it into
// every page's inline script, so change it here only, then run node scripts/sync-tracking.mjs.
// It runs in the capture phase (the true at the end) and always takes the click over (preventDefault). GA4 has its own 'outbound clicks' measurement, which would
// send the whole link, and with it the message written for the visitor. It skips a click a page has already taken over, but only when that happened before
// GA4's own listener ran, and that listener can be there first when gtag.js comes from the browser's cache.
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="https://line.me/R/"]');if(!a||a.closest('#lineqr')||e.defaultPrevented)return;
 e.preventDefault();var web=a.href;if(e.metaKey||e.ctrlKey){window.open(web,'_blank','noopener');return}
 var path=web.split('/R/')[1],app='line://'+path;
 if(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)){var t=setTimeout(function(){if(!document.hidden)location.href=web},1600);
  document.addEventListener('visibilitychange',function v(){if(document.hidden){clearTimeout(t);document.removeEventListener('visibilitychange',v)}});
  location.href=app;return;}
 // desktop: show QR code + message to copy
 var m=(path.split('oaMessage/@bkkhouse/?')[1]||'');try{m=decodeURIComponent(m)}catch(_){}
 var d=document.getElementById('lineqr');
 if(!d){d=document.createElement('dialog');d.id='lineqr';
  d.style.cssText='border:0;border-radius:18px;padding:28px 26px 22px;max-width:360px;width:calc(100% - 32px);text-align:center;font-family:inherit;color:#0c1a33;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.35)';
  d.innerHTML='<button type="button" data-x aria-label="關閉" style="position:absolute;top:10px;right:12px;border:0;background:none;font-size:24px;cursor:pointer;color:#667">×</button>'+
  '<p style="margin:0 0 4px;font-weight:700;font-size:19px">用手機 LINE 掃描加好友</p><p style="margin:0 0 14px;color:#5b6577;font-size:14px">LINE ID：@bkkhouse</p>'+
  '<img src="/img/line-qr.png" alt="小靖 LINE QR Code" width="220" height="220" style="display:block;margin:0 auto 14px;width:220px;height:220px">'+
  '<div data-mw style="display:none;background:#f4f1ea;border-radius:12px;padding:10px 12px;margin:0 0 12px;text-align:left;font-size:14px"><div style="color:#5b6577;font-size:12px;margin-bottom:4px">加好友後傳這句給小靖：</div><div data-m style="font-weight:600;word-break:break-all"></div><button type="button" data-c style="margin-top:8px;border:1px solid #c99b46;background:#fff;color:#8a6420;border-radius:999px;padding:5px 14px;font-size:13px;cursor:pointer">複製訊息</button></div>'+
  '<a data-app style="display:block;background:#06c755;color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:11px 0;margin-bottom:8px">已安裝電腦版 LINE？直接開啟</a>'+
  '<a data-web target="_blank" rel="noopener" style="font-size:13px;color:#5b6577">開啟 LINE 加好友網頁</a>';
  d.addEventListener('click',function(ev){var l=ev.target.closest('[data-app]');if(l){ev.preventDefault();location.href=l.href;return}
   if(ev.target===d||ev.target.closest('[data-x]'))d.close();
   var c=ev.target.closest('[data-c]');if(c){var tx=d.querySelector('[data-m]').textContent;(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(function(){c.textContent='已複製 ✓'},function(){var r=document.createRange();r.selectNodeContents(d.querySelector('[data-m]'));var s=getSelection();s.removeAllRanges();s.addRange(r);c.textContent='請按 Ctrl+C 複製'});}});
  document.body.appendChild(d);}
 d.querySelector('[data-mw]').style.display=m?'block':'none';d.querySelector('[data-m]').textContent=m;d.querySelector('[data-c]').textContent='複製訊息';
 d.querySelector('[data-app]').href=app;d.querySelector('[data-web]').href='https://line.me/R/ti/p/@bkkhouse';
 d.showModal();
},true);
