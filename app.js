(function(){
  var K='minha-';
  function get(k,d){try{var v=localStorage.getItem(K+k);return v?JSON.parse(v):d}catch(e){return d}}
  function set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var ch=document.body.getAttribute('data-ch');
  var CH=window.CHAPTERS||[], TI=window.TITLES||{};

  // Thème
  var tb=$('#theme');
  if(tb) tb.onclick=function(){var d=document.documentElement.classList.toggle('dark');try{localStorage.setItem(K+'theme',d?'dark':'light')}catch(e){}};

  // Menu mobile
  var mb=$('#menu'); if(mb) mb.onclick=function(e){e.stopPropagation();document.body.classList.toggle('open')};
  document.addEventListener('click',function(e){if(document.body.classList.contains('open')&&!e.target.closest('#toc'))document.body.classList.remove('open')});

  // Fenêtre modale
  var modal=$('#modal');
  function show(html){$('.c',modal).innerHTML=html;modal.hidden=false}
  function hide(){modal.hidden=true}
  if(modal){$('.x',modal).onclick=hide;modal.addEventListener('click',function(e){if(e.target===modal)hide()})}
  document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
  function toast(t){var el=$('#toast');if(!el)return;el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('show')},1600)}

  // Notes
  $$('sup.nref').forEach(function(s){
    function open(){var n=s.getAttribute('data-n'),li=document.getElementById('n'+n);show('<p><b>Note '+n+'</b></p><p>'+(li?li.innerHTML:'')+'</p>')}
    s.onclick=open; s.onkeydown=function(e){if(e.key==='Enter')open()};
  });

  // Progression
  var prog=get('progress',{});
  function pct(){var h=document.documentElement.scrollHeight-innerHeight;return h<=0?1:Math.min(1,scrollY/h)}
  function refreshToc(){
    $$('a[data-ch]').forEach(function(a){var c=a.getAttribute('data-ch');a.classList.toggle('isdone',(prog[c]||0)>=0.95)});
    var tot=0;CH.forEach(function(c){tot+=Math.min(1,prog[c]||0)});
    var g=CH.length?Math.round(100*tot/CH.length):0; var el=$('#gpct'); if(el) el.textContent=g+' %';
  }
  if(ch){
    var bf=$('#barfill'), t=null;
    var onS=function(){var p=pct();if(bf)bf.style.width=(p*100)+'%';
      clearTimeout(t);t=setTimeout(function(){if(p>(prog[ch]||0)){prog[ch]=p;set('progress',prog);refreshToc()}set('last',{ch:ch,y:scrollY})},250)};
    addEventListener('scroll',onS,{passive:true}); onS();
    var last=get('last',null);
    if(location.hash){var tg=document.getElementById(location.hash.slice(1));if(tg){setTimeout(function(){tg.scrollIntoView({block:'center'});tg.classList.add('flash')},80)}}
    else if(last&&last.ch===ch&&sessionStorage.getItem(K+'resume')==='1'){setTimeout(function(){scrollTo(0,last.y)},60)}
    try{sessionStorage.removeItem(K+'resume')}catch(e){}
  }
  refreshToc();

  // Reprise de lecture (accueil)
  var rs=$('#resume'), last0=get('last',null);
  if(rs&&last0&&TI[last0.ch]){rs.innerHTML='<a href="'+last0.ch+'">Reprendre : '+TI[last0.ch]+'</a>';rs.firstChild.onclick=function(){try{sessionStorage.setItem(K+'resume','1')}catch(e){}}}

  // Marque-pages
  var bms=get('bookmarks',[]);
  function has(id){return bms.some(function(b){return b.ch===ch&&b.id===id})}
  if(ch){
    $$('article p[id], article h2[id], article h3[id]').forEach(function(el){
      var b=document.createElement('button');b.className='bm'+(has(el.id)?' on':'');b.title='Marque-page';b.textContent='🔖';
      b.onclick=function(e){e.stopPropagation();
        if(has(el.id)){bms=bms.filter(function(x){return !(x.ch===ch&&x.id===el.id)});b.classList.remove('on');toast('Marque-page retiré')}
        else{var txt=el.textContent.replace('🔖','').trim().slice(0,110);bms.push({ch:ch,id:el.id,t:txt,d:Date.now()});b.classList.add('on');toast('Marque-page ajouté')}
        set('bookmarks',bms)};
      el.insertBefore(b,el.firstChild);
    });
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function listBm(){
    if(!bms.length){show('<h3>Marque-pages</h3><p>Aucun marque-page. Survolez (ou touchez) un paragraphe puis cliquez sur 🔖 pour le marquer.</p>');return}
    var h='<h3>Marque-pages</h3><ul>'+bms.slice().sort(function(a,b){return b.d-a.d}).map(function(b){
      return '<li><a href="'+b.ch+'#'+b.id+'"><b>'+esc(TI[b.ch]||b.ch)+'</b><br>'+esc(b.t)+'…</a><button class="del" data-k="'+b.ch+'#'+b.id+'" title="Supprimer">✕</button></li>'}).join('')+'</ul>';
    show(h);
    $$('.del',modal).forEach(function(d){d.onclick=function(){var k=d.getAttribute('data-k');bms=bms.filter(function(x){return x.ch+'#'+x.id!==k});set('bookmarks',bms);
      var el=k.split('#')[0]===ch?document.getElementById(k.split('#')[1]):null;if(el){var bb=$('.bm',el);if(bb)bb.classList.remove('on')}listBm()}});
  }
  var bl=$('#bm-list'); if(bl) bl.onclick=listBm;

  // Réinitialisation
  var rb=$('#reset');
  if(rb) rb.onclick=function(){
    show('<h3>Réinitialiser</h3><p>Effacer la progression de lecture et tous les marque-pages ?</p><div class="btns"><button id="no">Annuler</button><button id="yes" class="danger">Réinitialiser</button></div>');
    $('#no').onclick=hide;
    $('#yes').onclick=function(){prog={};bms=[];set('progress',prog);set('bookmarks',bms);try{localStorage.removeItem(K+'last')}catch(e){}
      $$('.bm.on').forEach(function(b){b.classList.remove('on')});refreshToc();if(rs)rs.innerHTML='';hide();toast('Progression réinitialisée')};
  };

  // ===== Web app : service worker, état hors connexion, installation =====
  var isStandalone=function(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true};
  var st=$('#offline-status');
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    navigator.serviceWorker.register('sw.js').then(function(reg){
      if(!st) return;
      var timer=null;
      function ask(){var w=reg.active||reg.waiting||reg.installing;if(w)w.postMessage({type:'status'})}
      navigator.serviceWorker.addEventListener('message',function(e){
        var d=e.data;if(!d||d.type!=='status')return;
        if(d.done>=d.total){st.textContent='✓ Site entier disponible hors connexion';st.classList.add('ok');clearInterval(timer)}
        else st.textContent='Téléchargement pour la lecture hors connexion… '+Math.floor(100*d.done/d.total)+' %';
      });
      st.textContent='Téléchargement pour la lecture hors connexion… 0 %';
      ask();timer=setInterval(ask,700);
    }).catch(function(e){if(st)st.textContent=''});
  }

  var deferred=null, inst=$$('.toc-install'), ih=$('#install-home'), done=$('#installed-msg');
  var ua=navigator.userAgent||'';
  var isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var btns=inst.concat(ih?[ih]:[]);
  function showBtns(v){btns.forEach(function(b){b.hidden=!v})}
  function installed(){showBtns(false);if(done)done.hidden=false;toast('✓ Application installée')}
  function helpIOS(){show('<h3>Installer l\'application</h3><p>Sur iPhone ou iPad, avec Safari :</p><ol class="steps">'+
    '<li>Touchez l\'icône <b>Partager</b> <span class="sym" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span> (carré avec une flèche vers le haut) ;</li>'+
    '<li>choisissez <b>« Sur l\'écran d\'accueil »</b> <span class="sym" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span> ;</li>'+
    '<li>touchez <b>« Ajouter »</b>.</li></ol><p class="hint">L\'application s\'ouvrira ensuite depuis son icône, même sans connexion.</p>')}
  function helpOther(){show('<h3>Installer l\'application</h3><p>Ouvrez le <b>menu du navigateur</b> (⋮ ou ☰), puis choisissez <b>« Ajouter à l\'écran d\'accueil »</b>, <b>« Installer »</b> ou <b>« Installer cette page en tant qu\'application »</b> selon votre navigateur.</p><p class="hint">Sous Firefox pour ordinateur, l\'installation n\'est pas proposée : utilisez Chrome ou Edge, ou ajoutez la page à vos favoris. Le site reste lisible hors connexion une fois ouvert.</p>')}
  function onClick(){
    document.body.classList.remove('open');
    if(deferred){var d=deferred;deferred=null;d.prompt();
      d.userChoice.then(function(c){if(c&&c.outcome==='accepted')installed()}).catch(function(){});}
    else if(isIOS) helpIOS(); else helpOther();
  }
  btns.forEach(function(b){b.addEventListener('click',onClick)});
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;if(!isStandalone())showBtns(true)});
  window.addEventListener('appinstalled',function(){deferred=null;installed()});
  if(!isStandalone()){
    if(isIOS) showBtns(true);
    else if(!('onbeforeinstallprompt' in window)) showBtns(true); // Firefox, Safari ordinateur…
  }
  if(window.matchMedia){var mq=matchMedia('(display-mode: standalone)');var f=function(){if(mq.matches)showBtns(false)};mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f)}
  if(isStandalone()) document.documentElement.classList.add('standalone');
})();
