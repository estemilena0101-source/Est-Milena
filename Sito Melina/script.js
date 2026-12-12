const IG='https://www.instagram.com/estemelinaconforto/?hl=en';
const FB='https://www.facebook.com/estemelinaconforto/?ref=NONE_xav_ig_profile_page_web#';
const igSvg='<svg viewBox="0 0 24 24"><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c-.1-1.4-.4-2.6-1.4-3.6S18.4 3 17 2.9C15.5 2.8 8.500 2.800 7 2.900 5.600 3 4.400 3.300 3.400 4.300S2.100 6.600 2 8c-.1 1.500-.1 6.500 0 8 .1 1.400.4 2.600 1.400 3.600s2.200 1.300 3.600 1.400c1.500.1 8.500.1 10 0 1.400-.1 2.600-.4 3.600-1.400s1.300-2.200 1.400-3.600c.1-1.500.1-6.500-.1-8zm-2 10.900a2.900 2.900 0 0 1-1.600 1.600c-1.100.4-3.800.3-6.300.3s-5.200.1-6.300-.3a2.900 2.900 0 0 1-1.600-1.600c-.4-1.100-.3-3.800-.3-6.300s-.1-5.200.3-6.300A2.900 2.900 0 0 1 5.700 4.700c1.100-.4 3.800-.3 6.300-.3s5.200-.1 6.300.3a2.900 2.900 0 0 1 1.600 1.600c.4 1.100.3 3.800.3 6.300s.1 5.200-.3 6.300z"/></svg>';
const fbSvg='<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.600 9.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.300c-1.200 0-1.600.8-1.600 1.600V12h2.800l-.4 2.900h-2.300v7A10 10 0 0 0 22 12z"/></svg>';

const pages=[['index.html','Home'],['servizi.html','Servizi'],['dimagrimento.html','Dimagrimento'],['chi-siamo.html','Chi siamo'],['contatti.html','Contatti']];
const cur=location.pathname.split('/').pop()||'index.html';

document.body.insertAdjacentHTML('afterbegin',`
<header id="hd"><div class="container nav">
  <a href="index.html" class="logo">Estè<span>Centro Estetico</span></a>
  <button class="burger" id="bg" aria-label="Menu"><span></span><span></span><span></span></button>
  <ul class="menu" id="mn">
    ${pages.map(([h,t])=>`<li><a href="${h}" class="${h===cur?'active':''}">${t}</a></li>`).join('')}
    <li id="liAcc" hidden><a href="account.html" class="btn sm outline" id="navAcc">Accedi</a></li>
    <li><a href="prenotazioni.html" class="btn sm">Prenota ora</a></li>
  </ul>
</div></header>`);

document.body.insertAdjacentHTML('beforeend',`
<footer><div class="container">
  <div class="foot">
    <div><a href="index.html" class="logo">Estè<span>Centro Estetico</span></a>
      <p>Bellezza, benessere e cura di sé in un ambiente moderno, pulito e accogliente.</p>
      <div class="social"><a href="${IG}" target="_blank" rel="noopener" aria-label="Instagram">${igSvg}</a><a href="${FB}" target="_blank" rel="noopener" aria-label="Facebook">${fbSvg}</a></div></div>
    <div><h4>Menu</h4><ul>${pages.map(([h,t])=>`<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="prenotazioni.html">Prenotazioni</a></li></ul></div>
    <div><h4>Orari</h4><ul><li>Lun – Ven: 9:00 – 19:00</li><li>Sabato: 9:00 – 17:00</li><li>Domenica: chiuso</li></ul></div>
    <div><h4>Seguici</h4><ul><li><a href="${IG}" target="_blank" rel="noopener">Instagram @estemelinaconforto</a></li><li><a href="${FB}" target="_blank" rel="noopener">Facebook <span class="este">Estè</span></a></li></ul></div>
  </div>
  <div class="copy">© ${new Date().getFullYear()} <span class="este">Estè</span> Centro Estetico · Tutti i diritti riservati · P. IVA <span class="todo-f">[da inserire]</span> · <a href="note-legali.html">Note legali</a> · <a href="privacy.html">Privacy Policy</a> · <a href="cookie.html">Cookie Policy</a></div>
</div></footer>
<div class="float-social"><a class="ig" href="${IG}" target="_blank" rel="noopener" aria-label="Instagram">${igSvg}</a><a class="fb" href="${FB}" target="_blank" rel="noopener" aria-label="Facebook">${fbSvg}</a></div>${/dimagrimento\.html/.test(location.pathname)?"":`<a class="ba-mini" href="dimagrimento.html" aria-label="Risultati dimagrimento: prima e dopo"><span class="ba-mini-tag">Prima &amp; Dopo</span><img class="on" src="assets/risultati/ba-1.jpg" alt="Prima e dopo Estè" loading="lazy"><img src="assets/risultati/ba-5.jpg" alt="Prima e dopo Estè" loading="lazy"><img src="assets/risultati/ba-6.jpg" alt="Prima e dopo Estè" loading="lazy"><img src="assets/risultati/ba-8.jpg" alt="Prima e dopo Estè" loading="lazy"></a>`}`);
// slide automatica del mini riquadro prima/dopo
(function(){const im=document.querySelectorAll(".ba-mini img");if(im.length<2)return;let i=0;setInterval(()=>{im[i].classList.remove("on");i=(i+1)%im.length;im[i].classList.add("on")},2800)})();

// Menu: "Accedi" compare solo sui dispositivi dei gestori.
// Si attiva aprendo il sito con ?staff (una volta sola), si spegne con ?staff=off
try{
  const q=new URLSearchParams(location.search);
  if(q.has('staff')){q.get('staff')==='off'?localStorage.removeItem('este_staff'):localStorage.setItem('este_staff','1')}
  const n=JSON.parse(localStorage.getItem("este_nav")||"null"),a=document.getElementById("navAcc");
  if(n&&n.role==="admin"){localStorage.setItem('este_staff','1');a.textContent=n.name;a.href="admin.html"}
  document.getElementById('liAcc').hidden=!localStorage.getItem('este_staff');
}catch(e){}

const hd=document.getElementById('hd'),bg=document.getElementById('bg'),mn=document.getElementById('mn');
addEventListener('scroll',()=>hd.classList.toggle('scrolled',scrollY>30));
hd.classList.toggle('scrolled',scrollY>30);
bg.onclick=()=>{bg.classList.toggle('open');mn.classList.toggle('open')};

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Filtro servizi
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));t.classList.add('on');
  const c=t.dataset.cat;
  document.querySelectorAll('.item').forEach(i=>i.classList.toggle('hide',c!=='tutti'&&i.dataset.cat!==c));
});

// Form prenotazione / contatti
const f=document.getElementById('bookForm');
if(f){
  const d=f.querySelector('input[type=date]');
  if(d){const t=new Date();d.min=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
  const q=new URLSearchParams(location.search).get('servizio');
  const s=f.querySelector('select[name=servizio]');
  if(q&&s)s.value=q;
  if(!f.dataset.custom)f.addEventListener('submit',e=>{
    e.preventDefault();
    // TODO: collegare a un servizio reale (email, WhatsApp, Formspree, gestionale) per ricevere le richieste
    f.style.display='none';
    const ok=document.getElementById('ok');
    ok.style.display='block';
    const n=f.querySelector('[name=nome]').value;
    document.getElementById('okName').textContent=n;
  });
}

// Lightbox prima/dopo: frecce, tastiera e scorrimento col dito
(function(){
  const items=document.querySelectorAll('.ba-item[data-full]');
  if(!items.length)return;
  const freccia=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
  const lb=document.createElement('div');lb.className='lightbox';
  lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
  lb.innerHTML='<button type="button" class="lb-x" aria-label="Chiudi">×</button>'+
    '<button type="button" class="lb-nav lb-prev" aria-label="Foto precedente">'+freccia('M15 5l-7 7 7 7')+'</button>'+
    '<img alt="">'+
    '<button type="button" class="lb-nav lb-next" aria-label="Foto successiva">'+freccia('M9 5l7 7-7 7')+'</button>'+
    '<span class="lb-conta"></span>';
  document.body.appendChild(lb);
  const im=lb.querySelector('img'),conta=lb.querySelector('.lb-conta');
  let gruppo=[],i=0;
  const aperto=()=>lb.classList.contains('open');
  const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // da dove entra la foto: dal riquadro toccato, da destra o da sinistra
  function anima(da){
    im.classList.add('on');
    if(calmo||!im.animate)return;
    let inizio='scale(.96)';
    if(da===1)inizio='translateX(60px) scale(.97)';
    else if(da===-1)inizio='translateX(-60px) scale(.97)';
    else if(da){
      const r=da.getBoundingClientRect(),f=im.getBoundingClientRect();
      if(f.width)inizio='translate('+(r.left+r.width/2-f.left-f.width/2)+'px,'+(r.top+r.height/2-f.top-f.height/2)+'px) scale('+(r.width/f.width)+')';
    }
    im.animate([{transform:inizio,opacity:da&&da.nodeType?.4:0},{transform:'none',opacity:1}],
      {duration:da&&da.nodeType?520:340,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  function mostra(n,da){
    i=(n+gruppo.length)%gruppo.length;
    im.classList.remove('on');
    const url=gruppo[i].dataset.full;
    im.alt=gruppo[i].querySelector('img').alt;
    conta.textContent=(i+1)+' / '+gruppo.length;
    const pronta=new Image();
    pronta.onload=()=>{
      if(gruppo[i].dataset.full!==url)return;
      im.src=url;
      (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>anima(da));
    };
    pronta.src=url;
    [1,-1].forEach(d=>{new Image().src=gruppo[(i+d+gruppo.length)%gruppo.length].dataset.full});
  }
  const chiudi=()=>{lb.classList.remove('open');document.body.classList.remove('lb-open')};
  items.forEach(b=>b.addEventListener('click',()=>{
    gruppo=[...b.parentNode.querySelectorAll('.ba-item[data-full]')];
    lb.classList.toggle('sola',gruppo.length<2);
    im.removeAttribute('src');lb.classList.add('open');document.body.classList.add('lb-open');mostra(gruppo.indexOf(b),b);
  }));
  lb.querySelector('.lb-prev').addEventListener('click',()=>mostra(i-1,-1));
  lb.querySelector('.lb-next').addEventListener('click',()=>mostra(i+1,1));
  lb.querySelector('.lb-x').addEventListener('click',chiudi);
  lb.addEventListener('click',e=>{if(e.target===lb)chiudi()});
  addEventListener('keydown',e=>{
    if(!aperto())return;
    if(e.key==='Escape')chiudi();
    else if(e.key==='ArrowLeft')mostra(i-1,-1);
    else if(e.key==='ArrowRight')mostra(i+1,1);
  });
  let x0=null;
  lb.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  lb.addEventListener('touchend',e=>{
    if(x0===null)return;
    const dx=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(dx)>45&&gruppo.length>1)mostra(i+(dx<0?1:-1),dx<0?1:-1);
  },{passive:true});
})();

// Dissolvenza quando si passa da una pagina all'altra
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href]');
  if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
  const h=a.getAttribute('href');
  if(!h||h.charAt(0)==='#'||/^(mailto:|tel:|javascript:)/i.test(h))return;
  let u;try{u=new URL(a.href,location.href)}catch(_){return}
  if(u.origin!==location.origin||(u.pathname===location.pathname&&u.search===location.search))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  e.preventDefault();document.body.classList.add('leaving');
  setTimeout(()=>{location.href=a.href},280);
});
addEventListener('pageshow',e=>{if(e.persisted)document.body.classList.remove('leaving')});

// Aspetta il carattere del logo prima di mostrarlo (evita lo scatto grande -> piccolo)
(function(){
  const ok=()=>document.documentElement.classList.add('fonts-ready');
  if(!(document.fonts&&document.fonts.load)){ok();return}
  Promise.race([
    Promise.all([document.fonts.load('italic 600 100px "Cormorant Garamond"'),document.fonts.ready]),
    new Promise(r=>setTimeout(r,1800))
  ]).then(ok,ok);
})();

// Informativa cookie (solo strumenti tecnici: nessun consenso preventivo richiesto)
(function(){try{if(localStorage.getItem("este_cookie_ok"))return}catch(e){}
  const b=document.createElement("div");b.className="ck-bar";b.setAttribute("role","dialog");b.setAttribute("aria-label","Informativa cookie");
  b.innerHTML='<p>Questo sito usa solo cookie e strumenti <b>tecnici</b>, necessari al funzionamento: nessun cookie di profilazione e nessun servizio esterno. Leggi la <a href="cookie.html">Cookie Policy</a> e la <a href="privacy.html">Privacy Policy</a>.</p><button type="button" class="btn sm">Ho capito</button>';
  b.querySelector("button").onclick=()=>{try{localStorage.setItem("este_cookie_ok","1")}catch(e){}b.remove()};
  document.body.appendChild(b);
})();
