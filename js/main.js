// IMD318 - shared scripts: clock, greeting, toast notification, text-only mode
(function(){
  var clock=document.getElementById('clock'),greet=document.getElementById('greeting');
  function tick(){
    var d=new Date(),h=d.getHours();
    if(clock){clock.textContent=d.toLocaleTimeString('en-GB');}
    if(greet){greet.textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
  }
  tick();if(clock){setInterval(tick,1000);}  // greeting shows once; clock (if present) updates every second
  var up=document.getElementById('updated');
  if(up){up.textContent=new Date(document.lastModified).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
  // Text-only option (accessibility)
  var key='textonly';
  if(location.search.indexOf('text=1')>-1){localStorage.setItem(key,'1');}
  if(localStorage.getItem(key)==='1'){document.documentElement.classList.add('textonly');
    var l=document.getElementById('textonly');if(l){l.textContent='Switch to normal view';l.onclick=function(e){e.preventDefault();localStorage.removeItem(key);location.href=location.pathname;};}}
  // Welcome notification, once per visit
  if(greet&&!sessionStorage.getItem('welcomed')){
    sessionStorage.setItem('welcomed','1');
    var t=document.createElement('div');t.className='toast';t.setAttribute('role','status');
    t.textContent='Welcome! Try the clickable cards below.';
    document.body.appendChild(t);setTimeout(function(){t.remove();},5000);
  }
  // Image map: keep clickable areas aligned when the picture is scaled to fit the screen
  var plan=document.querySelector('img.plan'),areas=document.querySelectorAll('map area');
  if(plan&&areas.length){
    for(var i=0;i<areas.length;i++){areas[i].setAttribute('data-orig',areas[i].getAttribute('coords'));}
    var fit=function(){
      var w=plan.clientWidth,n=parseInt(plan.getAttribute('width'),10);
      if(!w){return;}
      for(var k=0;k<areas.length;k++){
        areas[k].coords=areas[k].getAttribute('data-orig').split(',').map(function(v){return Math.round(v*w/n);}).join(',');
      }
    };
    window.addEventListener('load',fit);window.addEventListener('resize',fit);window.addEventListener('hashchange',fit);
  }
})();

// Favourite-song player: play/pause, seek, restart, and resumes from where she stopped
(function(){
  var a=document.getElementById('paudio'),btn=document.getElementById('pplay');
  if(!a||!btn){return;}
  var bar=document.getElementById('pbar'),cur=document.getElementById('pcur'),dur=document.getElementById('pdur'),
      cover=document.getElementById('pcover'),box=document.getElementById('player'),key='favSongTime';
  function fmt(t){t=Math.floor(t||0);return Math.floor(t/60)+':'+('0'+(t%60)).slice(-2);}
  function label(){var p=!a.paused;btn.innerHTML=p?'&#10074;&#10074; Pause':(a.currentTime>1?'&#9654; Resume':'&#9654; Play');
    btn.setAttribute('aria-label',p?'Pause':'Play');box.classList.toggle('playing',p);}
  a.addEventListener('loadedmetadata',function(){
    dur.textContent=fmt(a.duration);
    try{var t=parseFloat(localStorage.getItem(key));if(t>0&&t<a.duration-2){a.currentTime=t;}}catch(e){}
    label();
  });
  a.addEventListener('timeupdate',function(){
    cur.textContent=fmt(a.currentTime);
    if(a.duration){bar.value=a.currentTime/a.duration*100;}
    try{localStorage.setItem(key,a.currentTime);}catch(e){}
  });
  a.addEventListener('ended',function(){try{localStorage.removeItem(key);}catch(e){}a.currentTime=0;label();});
  a.addEventListener('play',label);a.addEventListener('pause',label);
  a.addEventListener('error',function(){btn.disabled=true;btn.textContent='Add audio/favourite-song.mp3';});
  btn.addEventListener('click',function(){if(a.paused){a.play();}else{a.pause();}});
  document.getElementById('prestart').addEventListener('click',function(){a.currentTime=0;a.play();});
  bar.addEventListener('input',function(){if(a.duration){a.currentTime=bar.value/100*a.duration;}});
})();

// "Me in numbers": count up from 0 when the cards scroll into view (skipped if reduced motion is on)
(function(){
  var nums=document.querySelectorAll('[data-count]');
  if(!nums.length||window.matchMedia('(prefers-reduced-motion: reduce)').matches){return;}
  function run(el){
    var to=parseInt(el.getAttribute('data-count'),10),n=0;
    el.textContent='0';
    var timer=setInterval(function(){n++;el.textContent=n;if(n>=to){clearInterval(timer);}},350);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target);}});},{threshold:.6});
    nums.forEach(function(el){io.observe(el);});
  }
})();

// Perfume picker button on Home: chooses a perfume from my collection each time it is pressed
(function(){
  var btn=document.getElementById('factbtn'),out=document.getElementById('factout');
  if(!btn||!out){return;}
  var scents=[
    'Today I am wearing Coco Mademoiselle.',
    'Today I am wearing L\'Amour.',
    'Today I am wearing Miss Dior.'
  ],last=-1;
  btn.addEventListener('click',function(){
    var n;
    do{n=Math.floor(Math.random()*scents.length);}while(n===last&&scents.length>1);
    last=n;
    out.textContent=scents[n];
    out.classList.remove('pop');void out.offsetWidth;out.classList.add('pop');
  });
})();

// Surprise button on Gallery: shows a random picture from the gallery grid
(function(){
  var btn=document.getElementById('surprisebtn'),out=document.getElementById('surpriseout');
  if(!btn||!out){return;}
  var figs=document.querySelectorAll('.grid figure'),last=-1;
  btn.addEventListener('click',function(){
    if(!figs.length){return;}
    var n;do{n=Math.floor(Math.random()*figs.length);}while(n===last&&figs.length>1);
    last=n;
    var src=figs[n].querySelector('img'),cap=figs[n].querySelector('figcaption');
    var img=out.querySelector('img');
    img.src=src.getAttribute('src');img.alt=src.getAttribute('alt')||'';
    out.querySelector('figcaption').textContent=cap?cap.textContent:'';
    out.hidden=false;
    out.classList.remove('pop');void out.offsetWidth;out.classList.add('pop');
    btn.textContent='Show me another one';
  });
})();

// Reveal button on Biodata: perfume photos appear only after the button is pressed
(function(){
  var btn=document.getElementById('revealbtn'),box=document.getElementById('perfumegrid');
  if(!btn||!box){return;}
  var items=box.querySelectorAll('figure');
  box.hidden=true;btn.parentNode.hidden=false;
  btn.addEventListener('click',function(){
    var open=btn.getAttribute('aria-expanded')==='true';
    box.hidden=open;
    btn.setAttribute('aria-expanded',open?'false':'true');
    btn.textContent=open?'Show my perfume collection':'Hide my perfume collection';
    if(!open){for(var i=0;i<items.length;i++){items[i].classList.remove('pop');void items[i].offsetWidth;items[i].classList.add('pop');}}
  });
})();

// Site search (Site Map page): looks through a small keyword index of every page
(function(){
  var box=document.getElementById('q'),out=document.getElementById('results'),btn=document.getElementById('qbtn');
  if(!box||!out){return;}
  // [page title, url, [[section, "keywords"], ...]]
  var index=[
    ['Home','index.html',[['Welcome','home welcome hello shasha greeting explore'],['Quote and reading','quote quran surah baqarah verse arabic reading allah']]],
    ['Biodata','biodata.html',[['Profile','profile name nur farisha eryna binti che ahmad zahari id 2024267978 birthday born date of birth august 2006 email phone programme im110 class c'],['Hobbies','hobbies swimming swim journalling journal travelling travel perfume perfumes collecting eiffel paris waterfall'],['Fun facts','fun fact facts button about me'],['Strengths','strengths strength']]],
    ['Experience','experience.html',[['Internship','internship intern ilkkmjb government institution systems system work']]],
    ['Education','education.html',[['Diploma','diploma uitm segamat information management cgpa university'],['Secondary school','school secondary spm smk mohd khalid cluster kecemerlangan graduation johor bahru'],['Primary school','primary sk taman impian emas'],['Courses','courses course imd318 subjects']]],
    ['Family','family.html',[['Family photos','family photos pictures throwback childhood'],['Thank you note','thank you backbone only daughter papa mama mother father brothers brother love quote home']]],
    ['Gallery','gallery.html',[['Photos','gallery photos pictures'],['Favourite song','song music favourite american wedding frank ocean play']]],
    ['Contact','contact.html',[['Contact details','contact email phone campus github reach']]],
    ['Site Map','sitemap.html',[['Site map','site map pages links search stations']]]
  ];
  function run(){
    var q=box.value.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
    out.innerHTML='';
    if(!q.length){return;}
    var found=0;
    index.forEach(function(p){
      var hits=[];
      p[2].forEach(function(sec){
        var ok=q.every(function(w){return (sec[1]+' '+sec[0].toLowerCase()+' '+p[0].toLowerCase()).indexOf(w)>-1;});
        if(ok){hits.push(sec[0]);}
      });
      if(hits.length){
        found++;
        var li=document.createElement('li'),a=document.createElement('a');
        a.href=p[1];a.innerHTML='<strong>'+p[0]+'</strong> <span>in '+hits.join(', ')+'</span>';
        li.appendChild(a);out.appendChild(li);
      }
    });
    if(!found){var li=document.createElement('li');li.className='none';li.textContent='Nothing found for "'+box.value+'". Try another word, like family or perfume.';out.appendChild(li);}
  }
  box.addEventListener('input',run);
  btn.addEventListener('click',run);
  box.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();run();}});
})();

/* Education photo viewer: click a photo to enlarge, arrows / keys to flip through */
(function () {
  var wall = document.querySelector('.edu-wall');
  if (!wall) return;
  var figs = Array.prototype.slice.call(wall.querySelectorAll('figure'));
  var idx = 0, box = document.createElement('div');
  box.className = 'viewer'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<button class="v-close" aria-label="Close">&times;</button>' +
    '<button class="v-prev" aria-label="Previous photo">&#10094;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="v-next" aria-label="Next photo">&#10095;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('figcaption');
  function show(i) {
    idx = (i + figs.length) % figs.length;
    var f = figs[idx].querySelector('img');
    img.src = f.src; img.alt = f.alt;
    cap.textContent = figs[idx].querySelector('figcaption').textContent;
  }
  function open(i) { show(i); box.hidden = false; box.querySelector('.v-close').focus(); }
  function close() { box.hidden = true; figs[idx].focus(); }
  figs.forEach(function (f, i) {
    f.tabIndex = 0; f.setAttribute('role', 'button');
    f.setAttribute('aria-label', 'Enlarge photo: ' + f.querySelector('figcaption').textContent);
    f.addEventListener('click', function () { open(i); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  box.querySelector('.v-prev').addEventListener('click', function () { show(idx - 1); });
  box.querySelector('.v-next').addEventListener('click', function () { show(idx + 1); });
  box.querySelector('.v-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

// Fade-in on scroll: blocks below the first screen glide up when they come into view
(function(){
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('textonly')){return;}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}});
  },{rootMargin:'0px 0px -8% 0px'});
  [].forEach.call(document.querySelectorAll('main > *'),function(el){
    if(el.getBoundingClientRect().top<window.innerHeight){return;}  // already on screen: leave as is
    el.classList.add('fade-up');io.observe(el);
  });
})();

// Family envelope: the heart seal opens the flap and pulls the letter out; "Fold the letter" seals it again
(function(){
  var box=document.getElementById('envelope');
  if(!box||document.documentElement.classList.contains('textonly')){return;}
  var seal=box.querySelector('.env-seal'),fold=box.querySelector('.letter-fold');
  box.classList.add('js','sealed');
  seal.addEventListener('click',function(){
    box.classList.add('opening');seal.setAttribute('aria-expanded','true');
    setTimeout(function(){box.classList.remove('sealed','opening');box.classList.add('open');fold.focus({preventScroll:true});},900);
  });
  fold.addEventListener('click',function(){
    box.classList.remove('open');box.classList.add('sealed');seal.setAttribute('aria-expanded','false');seal.focus();
  });
})();

// Home extras: loading screen memory, falling petals and a typing welcome line
(function(){
  var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('textonly');
  var loader=document.querySelector('.loader');
  var loaderShowing=loader&&getComputedStyle(loader).display!=='none';
  try{sessionStorage.setItem('loaderSeen','1');}catch(e){}
  if(calm||!document.querySelector('.hero')){return;}
  // Petals: a dozen pink petals drift down the screen
  var box=document.createElement('div');box.className='petals';box.setAttribute('aria-hidden','true');
  for(var i=0;i<12;i++){
    var p=document.createElement('span');p.className='petal';
    var size=10+Math.random()*9;
    p.style.left=Math.random()*100+'%';p.style.width=size+'px';p.style.height=size*.85+'px';
    p.style.animationDuration=9+Math.random()*7+'s';p.style.animationDelay=-Math.random()*14+'s';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  // Typing: screen readers get the full sentence at once, the visible copy is typed letter by letter
  var w=document.querySelector('.pinkword');
  if(!w){return;}
  var full=w.textContent;
  w.textContent='';
  var sr=document.createElement('span');sr.className='vh';sr.textContent=full;
  var shown=document.createElement('span');shown.setAttribute('aria-hidden','true');shown.className='typing';
  w.appendChild(sr);w.appendChild(shown);
  var n=0;
  setTimeout(function type(){
    shown.textContent=full.slice(0,++n);
    if(n<full.length){setTimeout(type,55);}else{setTimeout(function(){shown.className='';},1500);}
  },loaderShowing?3100:600);
})();

// Sparkle trail behind the mouse pointer (mouse only, every page)
(function(){
  if(!window.matchMedia('(pointer: fine)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('textonly')){return;}
  var last=0,colors=['#e07a9b','#f5b5c6','#e8b923','#a63a5f'];
  document.addEventListener('mousemove',function(e){
    var now=Date.now();if(now-last<45){return;}last=now;
    var s=document.createElement('span');s.className='sparkle';s.setAttribute('aria-hidden','true');s.textContent='✦';
    s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.color=colors[Math.floor(Math.random()*colors.length)];
    document.body.appendChild(s);
    s.addEventListener('animationend',function(){s.remove();});
  });
})();

// Floating buttons: dark mode toggle, music player and back-to-top heart
(function(){
  var root=document.documentElement;
  if(root.classList.contains('textonly')){root.removeAttribute('data-theme');return;}
  var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Dark mode: moon/sun button, remembered between pages and visits
  var t=document.createElement('button');t.type='button';t.className='fab theme-toggle';
  t.setAttribute('aria-label','Dark mode');
  var sync=function(){var d=root.getAttribute('data-theme')==='dark';t.innerHTML='<span aria-hidden="true">'+(d?'&#9728;&#65038;':'&#9790;')+'</span>';t.title=d?'Switch to light mode':'Switch to dark mode';t.setAttribute('aria-pressed',d?'true':'false');};
  t.addEventListener('click',function(){
    var d=root.getAttribute('data-theme')!=='dark';
    if(d){root.setAttribute('data-theme','dark');}else{root.removeAttribute('data-theme');}
    try{localStorage.setItem('theme',d?'dark':'light');}catch(e){}
    sync();
  });
  sync();document.body.appendChild(t);
  // Keep pages in step: a page restored with the Back button, or open in another tab, follows the saved choice
  var follow=function(){var want=null;try{want=localStorage.getItem('theme');}catch(e){}
    if(want==='dark'){root.setAttribute('data-theme','dark');}else if(want==='light'){root.removeAttribute('data-theme');}sync();};
  window.addEventListener('pageshow',follow);window.addEventListener('storage',function(e){if(e.key==='theme'){follow();}});
  // Back to top: appears after scrolling down
  var up=document.createElement('button');up.type='button';up.className='fab to-top';
  up.setAttribute('aria-label','Back to top');up.innerHTML='<span aria-hidden="true"><small>&#8593;</small>&#9829;</span>';
  document.body.appendChild(up);
  var onScroll=function(){up.classList.toggle('show',window.scrollY>400);};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  up.addEventListener('click',function(){
    window.scrollTo({top:0,behavior:calm?'auto':'smooth'});
    var m=document.getElementById('main');if(m){m.setAttribute('tabindex','-1');m.focus({preventScroll:true});}
  });
  // Music: a mini Spotify player of my favourite song
  var mb=document.createElement('button');mb.type='button';mb.className='fab music-btn';
  mb.setAttribute('aria-label','Show my favourite song');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-controls','music-pop');
  mb.innerHTML='<span aria-hidden="true">&#9835;</span>';
  var pop=document.createElement('div');pop.id='music-pop';pop.className='music-pop';pop.hidden=true;
  document.body.appendChild(pop);document.body.appendChild(mb);
  mb.addEventListener('click',function(){
    var open=pop.hidden;pop.hidden=!open;
    mb.setAttribute('aria-expanded',open?'true':'false');mb.classList.toggle('on',open);
    if(open&&!pop.firstChild){  // load the player only the first time it is opened
      pop.innerHTML='<p>My favourite song &#9829;</p><iframe src="https://open.spotify.com/embed/track/2lpygKqzPFtItQ4ss3cgfb" title="Cinderella by Mac Miller (Spotify player)" width="100%" height="80" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
    }
  });
})();

// Text size buttons (accessibility): A- smaller, A normal, A+ bigger; remembered on every page, also in text-only mode
(function(){
  var root=document.documentElement,steps=[87.5,100,112.5,125],cur=100;
  try{cur=parseFloat(localStorage.getItem('textSize'))||100;}catch(e){}
  var box=document.querySelector('.text-size');
  if(!box){return;}
  var plain=box.querySelector('[data-size="reset"]');
  var set=function(v){cur=v;root.style.fontSize=v===100?'':v+'%';try{localStorage.setItem('textSize',v);}catch(e){}plain.setAttribute('aria-pressed',v===100?'true':'false');};
  box.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b){return;}
    var i=steps.indexOf(cur);if(i<0){i=1;}
    var act=b.getAttribute('data-size');
    set(act==='up'?steps[Math.min(steps.length-1,i+1)]:act==='down'?steps[Math.max(0,i-1)]:100);
  });
  plain.setAttribute('aria-pressed',cur===100?'true':'false');
})();

/* Photo viewer for linked pictures (Gallery, Family, Experience): opens on the page with an X, arrows and Esc */
(function () {
  if (document.querySelector('.edu-wall') || document.documentElement.classList.contains('textonly')) return;
  var links = Array.prototype.filter.call(document.querySelectorAll('main a[href^="images/"]'), function (a) {
    return /\.(jpe?g|png|webp)(\?.*)?$/i.test(a.getAttribute('href')) && a.querySelector('img');
  });
  if (!links.length) return;
  var idx = 0, last = null, box = document.createElement('div');
  box.className = 'viewer'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<button class="v-close" aria-label="Close">&times;</button>' +
    '<button class="v-prev" aria-label="Previous photo">&#10094;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="v-next" aria-label="Next photo">&#10095;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('figcaption');
  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx], f = a.querySelector('img'), c = a.parentNode.querySelector('figcaption');
    img.src = a.getAttribute('href'); img.alt = f.alt;
    cap.textContent = c ? c.textContent : '';
  }
  function open(i, trigger) { last = trigger; show(i); box.hidden = false; document.body.style.overflow = 'hidden'; box.querySelector('.v-close').focus(); }
  function close() { box.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(i, a); });
  });
  box.querySelector('.v-prev').addEventListener('click', function () { show(idx - 1); });
  box.querySelector('.v-next').addEventListener('click', function () { show(idx + 1); });
  box.querySelector('.v-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
