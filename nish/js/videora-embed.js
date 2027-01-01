/* Videora integratsiyasi (8.9.35): paket Videora oynasi ichida (iframe) ochilganda «Videora Pro» bo'lib ko'rinmasin.
   - Videora Pro logosi, tepadagi panel va pastki menyu yashiriladi.
   - Paketning bosh sahifasiga o'tish (orqaga, «Bosh sahifa», tahrirlovchidan chiqish) o'rniga Videora'ga qaytiladi (parent'ga 'close').
   - «#long:heads» / «#shorts:sizeshorts» — ro'yxat sahifasisiz to'g'ridan-to'g'ri o'sha yo'nalish ochiladi.
   - Videora «Loyihalar» tugmasi → paketning loyihalar sahifasi.
   Paket o'zi alohida (to'g'ridan-to'g'ri) ochilsa — hech narsa o'zgarmaydi. Paketning boshqa kodiga tegilmagan. */
(function(){
  var embed=false;try{embed=window.top!==window.self;}catch(e){embed=true;}
  if(!embed)return;
  var de=document.documentElement;de.classList.add('vd-embed');
  var send=function(m){try{window.parent.postMessage({nish:m},'*');}catch(e){}};
  /* hash: «long:heads» → paket «#long» ni ochadi, keyin «heads» kartasi o'zi bosiladi */
  var h=location.hash.slice(1),auto='';
  if(h.indexOf(':')>0){auto=h.split(':')[1];
    /* birinchi ochilishda paket o'z service worker'ini o'rnatib sahifani bir marta qayta yuklaydi — qaysi karta ochilishi kerakligi
       qayta yuklanishda yo'qolmasin (sessionStorage, 10 soniya) */
    try{sessionStorage.setItem('vd-auto',auto+'|'+Date.now());}catch(e){}
    try{history.replaceState(null,'',location.pathname+location.search+'#'+h.split(':')[0]);}catch(e){location.hash=h.split(':')[0];}}
  else{try{var sv=(sessionStorage.getItem('vd-auto')||'').split('|');if(sv[0]&&Date.now()-(+sv[1])<10000)auto=sv[0];}catch(e){}}
  var entryEvo=location.hash==='#evo';
  var css=document.createElement('style');
  css.textContent='.vd-embed #topbar,.vd-embed #side,.vd-embed .follow{display:none!important}'+
    '.vd-embed .shell{grid-template-rows:1fr!important}'+
    '.vd-embed.vd-auto #view{visibility:hidden}';
  (document.head||de).appendChild(css);if(auto)de.classList.add('vd-auto');
  /* bosh sahifaga yo'l → Videora'ga qaytish */
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target:null;if(!t)return;
    var g=t.closest('[data-go="home"],[data-go="create"],[data-go="analytics"]');
    var gb=entryEvo&&t.closest('[data-grpback]');
    if(g||gb){e.preventDefault();e.stopPropagation();send('close');}},true);
  /* tahrirlovchidan chiqish ham bosh sahifani chizadi — chizilishi bilan Videora'ga qaytamiz */
  var done=false;
  /* karta bosish ishlovchisi sahifa chizilgandan keyin ulanadi — biroz kutib bosamiz, ochilmasa qayta urinamiz */
  function tryOpen(n){setTimeout(function(){var v=document.getElementById('view'),c=v&&v.querySelector('[data-open="'+auto+'"]');
    if(!c){de.classList.remove('vd-auto');return;}if(n>=30){de.classList.remove('vd-auto');return;}c.click();tryOpen(n+1);},n?300:150);}
  function watch(){var v=document.getElementById('view');if(!v)return;
    var check=function(){
      if(v.querySelector('.fmt-row')){send('close');return;}
      if(auto&&!done&&v.querySelector('[data-open="'+auto+'"]')){done=true;try{sessionStorage.removeItem('vd-auto');}catch(e){}tryOpen(0);}};
    new MutationObserver(check).observe(v,{childList:true,subtree:true});
    /* sahifa kuzatuv boshlanmasdan oldin chizilgan bo'lishi mumkin — darhol va biroz keyin ham tekshiramiz */
    check();setTimeout(check,200);setTimeout(check,800);
    setTimeout(function(){de.classList.remove('vd-auto');},4000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
  /* Videora'dan buyruqlar */
  window.addEventListener('message',function(e){if(e.source!==window.parent)return;var d=e.data||{};
    if(d.nish==='projects'){var b=document.querySelector('#side [data-go="projects"]');if(b)b.click();}
    /* 8.9.57: oyna yopilganda paket o'chirilmaydi — qayta ochilganda Videora qaysi yo'nalishni ochishni aytadi (qayta yuklanmaydi) */
    if(d.nish==='open'&&typeof d.h==='string'){var h=d.h,fmt=h==='evo'?'long':h.split(':')[0];
      entryEvo=h==='evo';auto=h==='evo'?'evogrp':(h.split(':')[1]||'');done=!auto;
      if(auto)de.classList.add('vd-auto');
      var tb=document.createElement('button');tb.type='button';tb.hidden=true;tb.setAttribute('data-go','format');tb.setAttribute('data-arg',fmt==='shorts'?'shorts':'long');
      document.body.appendChild(tb);tb.click();tb.remove();
      if(auto){setTimeout(function(){var v=document.getElementById('view');if(!done&&v&&v.querySelector('[data-open="'+auto+'"]')){done=true;tryOpen(0);}},60);
        setTimeout(function(){de.classList.remove('vd-auto');},4000);}
      send('opened');}});
})();
