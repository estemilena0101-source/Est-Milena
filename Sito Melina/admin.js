const $=id=>document.getElementById(id);
const GIORNI=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'];
const ORDINE=[1,2,3,4,5,6,0];
const today=()=>DB.today();
let CFG=null,BKS=[];
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2600)}

/* ACCESSO: si entra solo dal pulsante "Accedi" del sito; senza sessione admin si torna lì */
async function show(){
  const me=await DB.me();
  if(!me||me.role!=='admin'){location.replace('account.html');return}
  ME=me;
  $('appView').classList.remove('hidden');
  fillName();
  if(!DB.canImport)$('imp').parentElement.classList.add('hidden');
  if(DB.mode!=='supabase')$('urolef').classList.add('hidden');
  await render();
}
$('out').onclick=async()=>{await DB.signOut();location.href='index.html'};

/* TABS */
$('tabs').onclick=e=>{
  const b=e.target.closest('.tab');if(!b)return;
  document.querySelectorAll('#tabs .tab').forEach(t=>t.classList.toggle('on',t===b));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('hidden',v.id!==b.dataset.v));
};

/* KPI */
function kpis(){
  const t=today();
  const oggi=BKS.filter(b=>b.data===t&&b.stato!=='annullata').length;
  const att=BKS.filter(b=>b.stato==='in attesa').length;
  const prox=BKS.filter(b=>b.data>=t&&b.stato!=='annullata').length;
  const cl=CFG.closures.find(c=>t>=c.from&&t<=(c.to||c.from)),day=CFG.week[new Date().getDay()];
  const stato=cl?`${DB.esc(cl.tipo)}`:(!day.open?'Chiuso oggi':'Aperto oggi');
  $('kpis').innerHTML=`
   <div class="kpi"><small>Prenotazioni oggi</small><b>${oggi}</b></div>
   <div class="kpi"><small>Da confermare</small><b>${att}</b></div>
   <div class="kpi"><small>Prossimi appuntamenti</small><b>${prox}</b></div>
   <div class="kpi stato"><small>Stato di oggi</small><b>${stato}</b></div>`;
}

/* PRENOTAZIONI */
let filtro='prossime';
function bookings(){
  const F=[['prossime','Prossime'],['attesa','Da confermare'],['confermata','Confermate'],['annullata','Annullate'],['tutte','Tutte']];
  $('flt').innerHTML=F.map(([k,t])=>`<button class="tab ${k===filtro?'on':''}" data-k="${k}" style="padding:8px 20px;font-size:.88rem">${t}</button>`).join('');
  $('flt').querySelectorAll('.tab').forEach(b=>b.onclick=()=>{filtro=b.dataset.k;bookings()});
  const t=today();
  let l=[...BKS].sort((a,b)=>(a.data+a.ora).localeCompare(b.data+b.ora));
  if(filtro==='prossime')l=l.filter(b=>b.data>=t&&b.stato!=='annullata');
  else if(filtro==='attesa')l=l.filter(b=>b.stato==='in attesa');
  else if(filtro==='confermata'||filtro==='annullata')l=l.filter(b=>b.stato===filtro);
  if(!l.length){$('bkList').innerHTML='<div class="empty"><div class="big">🌸</div>Nessuna prenotazione qui.</div>';return}
  $('bkList').innerHTML=l.map(b=>{
    const k=b.stato==='in attesa'?'attesa':b.stato;
    return `<div class="bk">
      <div class="when"><b>${DB.esc(b.ora)}</b><small>${DB.fmtDate(b.data)}</small></div>
      <div class="who"><b>${DB.esc(b.nome)}</b><span class="pill ${k}">${b.stato}</span>
        <small>${DB.esc((b.servizi||[]).join(', '))} · ${b.min||'?'} min · € ${b.prezzo??'?'}</small>
        <small><a href="tel:${DB.esc(b.tel)}">${DB.esc(b.tel)}</a>${b.email?' · '+DB.esc(b.email):''}</small>
        ${b.note?`<small>${DB.esc(b.note)}</small>`:''}</div>
      <div class="ac">
        ${b.stato!=='confermata'?`<button class="mini ok2" data-a="confermata" data-id="${b.id}">Conferma</button>`:''}
        ${b.stato!=='annullata'?`<button class="mini ko" data-a="annullata" data-id="${b.id}">Annulla</button>`:''}
        <button class="mini ko" data-a="del" data-id="${b.id}">Elimina</button>
      </div></div>`}).join('');
  $('bkList').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{
    let r;
    if(b.dataset.a==='del'){if(!confirm('Eliminare definitivamente questa prenotazione?'))return;r=await DB.deleteBooking(b.dataset.id)}
    else r=await DB.setBookingStatus(b.dataset.id,b.dataset.a);
    if(r.error){toast('Errore: '+r.error);return}
    BKS=await DB.listBookings();bookings();kpis();cal();toast('Aggiornato ✓');
  });
}

/* CALENDARIO */
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let calM=new Date();calM.setDate(1);
let calSel=DB.today();
function cal(){
  const t=today(),y=calM.getFullYear(),m=calM.getMonth();
  $('calTitle').textContent=calM.toLocaleDateString('it-IT',{month:'long',year:'numeric'});
  const start=new Date(y,m,1);start.setDate(1-((start.getDay()+6)%7)); // parte da lunedì
  const end=new Date(y,m+1,0);end.setDate(end.getDate()+(7-end.getDay())%7); // finisce di domenica
  const byDay={};
  for(const b of BKS)(byDay[b.data]=byDay[b.data]||[]).push(b);
  Object.values(byDay).forEach(l=>l.sort((a,b)=>a.ora.localeCompare(b.ora)));
  let h=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(d=>`<div class="dow">${d}</div>`).join('');
  for(const d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const k=ymd(d),l=byDay[k]||[],cl=CFG.closures.find(c=>k>=c.from&&k<=(c.to||c.from));
    const wk=CFG.week[d.getDay()],attive=l.filter(b=>b.stato!=='annullata');
    const cls=['cd',d.getMonth()!==m?'out':'',cl?'ferie':(!wk||!wk.open?'wk':''),k===t?'oggi':'',k===calSel?'sel':''].join(' ');
    const ev=l.slice(0,3).map(b=>{const s=b.stato==='in attesa'?'attesa':b.stato;return `<div class="ev ${s}" title="${DB.esc(b.ora+' '+b.nome)}">${DB.esc(b.ora)} ${DB.esc(b.nome)}</div>`}).join('');
    h+=`<button type="button" class="${cls}" data-d="${k}">
      <span class="n">${d.getDate()}${cl?`<em>${DB.esc(cl.tipo)}</em>`:''}</span>
      ${ev}${l.length>3?`<div class="ev more">+${l.length-3} altre</div>`:''}
      ${attive.length?`<span class="cnt">${attive.length}</span>`:''}</button>`;
  }
  $('cal').innerHTML=h;
  $('cal').querySelectorAll('.cd').forEach(c=>c.onclick=()=>{calSel=c.dataset.d;cal()});
  dayDetail(byDay);
}
function dayDetail(byDay){
  if(!calSel){$('dayDet').innerHTML='';return}
  const k=calSel,l=byDay[k]||[],cl=CFG.closures.find(c=>k>=c.from&&k<=(c.to||c.from));
  const wk=CFG.week[new Date(k+'T12:00').getDay()];
  let h=`<h4>${DB.fmtDate(k,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h4>`;
  if(cl)h+=`<div class="ferie-box"><b>${DB.esc(cl.tipo)}</b>${cl.motivo?' · '+DB.esc(cl.motivo):''}<br><small>${cl.to&&cl.to!==cl.from?'Dal '+DB.fmtDate(cl.from)+' al '+DB.fmtDate(cl.to):'Solo questo giorno'}</small></div>`;
  else if(!wk||!wk.open)h+=`<div class="ferie-box" style="background:#f1ebe3;border-color:var(--rosa-chiaro);color:#76604f">Giorno di chiusura settimanale</div>`;
  if(!l.length)h+='<div class="empty" style="padding:24px 10px">Nessuna prenotazione in questo giorno.</div>';
  else h+=l.map(b=>{
    const s=b.stato==='in attesa'?'attesa':b.stato;
    return `<div class="bk">
      <div class="when"><b>${DB.esc(b.ora)}</b><small>${b.min||'?'} min</small></div>
      <div class="who"><b>${DB.esc(b.nome)}</b><span class="pill ${s}">${b.stato}</span>
        <small>${DB.esc((b.servizi||[]).join(', '))} · € ${b.prezzo??'?'}</small>
        <small><a href="tel:${DB.esc(b.tel)}">${DB.esc(b.tel)}</a>${b.email?' · '+DB.esc(b.email):''}</small>
        ${b.note?`<small>${DB.esc(b.note)}</small>`:''}</div>
      <div class="ac">
        ${b.stato!=='confermata'?`<button class="mini ok2" data-a="confermata" data-id="${b.id}">Conferma</button>`:''}
        ${b.stato!=='annullata'?`<button class="mini ko" data-a="annullata" data-id="${b.id}">Annulla</button>`:''}
      </div></div>`}).join('');
  $('dayDet').innerHTML=h;
  $('dayDet').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{
    const r=await DB.setBookingStatus(b.dataset.id,b.dataset.a);
    if(r.error){toast('Errore: '+r.error);return}
    BKS=await DB.listBookings();bookings();kpis();cal();toast('Aggiornato ✓');
  });
}
$('calPrev').onclick=()=>{calM.setMonth(calM.getMonth()-1);cal()};
$('calNext').onclick=()=>{calM.setMonth(calM.getMonth()+1);cal()};
$('calToday').onclick=()=>{calM=new Date();calM.setDate(1);calSel=today();cal()};

/* UTENTI */
let USERS=[],ME=null,editing=null;
function users(){
  const q=$('uq').value.trim().toLowerCase();
  const l=USERS.filter(u=>!q||[u.nome,u.email,u.tel].some(x=>(x||'').toLowerCase().includes(q)));
  if(!l.length){$('uList').innerHTML='<div class="empty"><div class="big">👥</div>Nessun utente trovato.</div>';return}
  $('uList').innerHTML=l.map(u=>{
    const mine=u.id===(ME&&ME.id),n=BKS.filter(b=>b.userId===u.id).length;
    const head=`<div><b>${DB.esc(u.nome||'(senza nome)')}</b><span class="pill ${u.role}">${u.role}</span>${u.confirmed===false?'<span class="pill attesa">email da confermare</span>':''}${mine?' <small style="display:inline">(tu)</small>':''}
        <small>${DB.esc(u.email)}${u.tel?' · '+DB.esc(u.tel):''}</small>
        <small>${n} prenotazion${n===1?'e':'i'}</small></div>`;
    const acts=`<div class="ac">${u.confirmed===false?`<button class="mini ok2" data-a="confirm" data-id="${u.id}">Conferma email</button>`:''}<button class="mini" data-a="edit" data-id="${u.id}">Modifica</button>
        ${mine?'':`<button class="mini ko" data-a="del" data-id="${u.id}">Elimina</button>`}</div>`;
    const form=editing===u.id?`<div class="ed">
        <div class="field"><label>Nome</label><input data-f="nome" value="${DB.esc(u.nome)}"></div>
        <div class="field"><label>Telefono</label><input data-f="tel" value="${DB.esc(u.tel)}"></div>
        ${DB.mode==='supabase'?`<div class="field"><label>Ruolo</label><select data-f="role" ${mine?'disabled':''}><option value="cliente" ${u.role==='cliente'?'selected':''}>cliente</option><option value="admin" ${u.role==='admin'?'selected':''}>admin</option></select></div>`:''}
        <div class="ac"><button class="mini ok2" data-a="save" data-id="${u.id}">Salva</button><button class="mini" data-a="cancel">Annulla</button></div>
      </div>`:'';
    return `<div class="usr">${head}${acts}${form}</div>`}).join('');
  $('uList').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.id,a=b.dataset.a,u=USERS.find(x=>x.id===id);
    if(a==='edit'){editing=editing===id?null:id;users();return}
    if(a==='cancel'){editing=null;users();return}
    let r;
    if(a==='confirm'){
      r=await DB.confirmUser(id);
      if(r.error){toast('Errore: '+r.error);return}
      USERS=await DB.listUsers();users();toast('Email confermata ✓');return;
    }
    if(a==='save'){
      const row=b.closest('.usr'),g=f=>row.querySelector(`[data-f=${f}]`);
      r=await DB.updateUser(id,{nome:g('nome').value.trim(),tel:g('tel').value.trim(),role:g('role')?g('role').value:u.role});
    }else{
      if(!confirm(`Eliminare l'account di ${u.nome||u.email}? Non potrà più accedere. Le sue prenotazioni restano nell'elenco.`))return;
      r=await DB.deleteUser(id);
    }
    if(r.error){toast('Errore: '+r.error);return}
    editing=null;[USERS,BKS]=await Promise.all([DB.listUsers(),DB.listBookings()]);
    users();bookings();kpis();cal();toast(a==='save'?'Utente aggiornato ✓':'Utente eliminato');
  });
}
$('uq').oninput=users;
$('uForm').onsubmit=async e=>{
  e.preventDefault();
  const r=await DB.createUser({nome:$('unome').value,tel:$('utel').value,email:$('uemail').value,password:$('upw').value,role:$('urole').value});
  if(r.error){toast('Errore: '+r.error);return}
  e.target.reset();USERS=await DB.listUsers();users();toast('Account creato ✓');
};

/* ORARI */
function hours(){
  const c=CFG;
  $('step').value=c.step;
  $('days').innerHTML=ORDINE.map(i=>{
    const d=c.week[i],[r1,r2]=d.ranges;
    return `<div class="day" data-i="${i}">
      <strong>${GIORNI[i]}</strong>
      <label class="sw"><input type="checkbox" class="op" ${d.open?'checked':''}><span></span></label>
      <div class="rng">
        <div class="r"><input type="time" value="${r1[0]}"> – <input type="time" value="${r1[1]}"></div>
        <div class="r"><input type="time" value="${r2[0]}"> – <input type="time" value="${r2[1]}"></div>
        <span class="closed-txt">Chiuso</span>
      </div></div>`}).join('');
  const sync=row=>{const o=row.querySelector('.op').checked;row.querySelectorAll('.r').forEach(r=>r.classList.toggle('hidden',!o));row.querySelector('.closed-txt').classList.toggle('hidden',o)};
  $('days').querySelectorAll('.day').forEach(r=>{sync(r);r.querySelector('.op').onchange=()=>sync(r)});
}
$('saveHours').onclick=async()=>{
  const week={};
  for(const row of $('days').querySelectorAll('.day')){
    const ins=row.querySelectorAll('input[type=time]');
    const rg=[[ins[0].value,ins[1].value],[ins[2].value,ins[3].value]];
    const open=row.querySelector('.op').checked;
    for(const [a,b] of rg){if((a&&!b)||(!a&&b)||(a&&b&&a>=b)){toast(`Controlla gli orari di ${GIORNI[row.dataset.i]}`);return}}
    if(open&&!rg.some(([a,b])=>a&&b)){toast(`${GIORNI[row.dataset.i]}: imposta almeno una fascia o segnalo chiuso`);return}
    week[row.dataset.i]={open,ranges:rg};
  }
  const r=await DB.saveHours(+$('step').value,week);
  if(r.error){toast('Errore: '+r.error);return}
  CFG=await DB.getConfig();kpis();cal();toast('Orari salvati ✓');
};

/* FERIE */
function closures(){
  const t=today();
  const l=[...CFG.closures].sort((a,b)=>a.from.localeCompare(b.from));
  if(!l.length){$('clList').innerHTML='<div class="empty"><div class="big">🌴</div>Nessuna chiusura programmata.</div>';return}
  const bk=BKS.filter(b=>b.stato!=='annullata');
  $('clList').innerHTML=l.map(x=>{
    const to=x.to||x.from,past=to<t;
    const n=bk.filter(b=>b.data>=x.from&&b.data<=to&&b.data>=t).length;
    return `<div class="cl ${past?'past':''}"><div><b>${DB.esc(x.tipo)}${x.motivo?' · '+DB.esc(x.motivo):''}</b>
      <small>${x.to&&x.to!==x.from?'Dal '+DB.fmtDate(x.from)+' al '+DB.fmtDate(x.to):DB.fmtDate(x.from)}${past?' (passata)':''}</small>
      ${n?`<small class="warn">${n} prenotazion${n>1?'i':'e'} in questo periodo da gestire</small>`:''}</div>
      <button class="mini ko" data-id="${x.id}">Rimuovi</button></div>`}).join('');
  $('clList').querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{
    const r=await DB.removeClosure(b.dataset.id);
    if(r.error){toast('Errore: '+r.error);return}
    CFG=await DB.getConfig();closures();kpis();cal();toast('Chiusura rimossa');
  });
}
$('cfrom').min=$('cto').min=today();
$('cfrom').onchange=()=>{$('cto').min=$('cfrom').value||today()};
$('clForm').onsubmit=async e=>{
  e.preventDefault();
  const from=$('cfrom').value,to=$('cto').value;
  if(to&&to<from){toast('La data finale è prima di quella iniziale');return}
  const r=await DB.addClosure({tipo:$('ctipo').value,motivo:$('cmot').value.trim(),from,to});
  if(r.error){toast('Errore: '+r.error);return}
  e.target.reset();CFG=await DB.getConfig();closures();kpis();cal();toast('Chiusura aggiunta ✓');
};

/* IMPOSTAZIONI */
function fillName(){
  $('nn').value=ME.name;$('loginName').textContent=ME.name;
  $('who').textContent=''+ME.name;
  document.querySelector('.t').textContent='Ciao '+ME.name+' ';
}
$('nameForm').onsubmit=async e=>{
  e.preventDefault();
  const n=$('nn').value.trim();if(!n){toast('Scrivi un nome');return}
  const r=await DB.changeName(n);
  if(r.error){toast('Errore: '+r.error);return}
  ME=await DB.me();fillName();
  if(DB.mode==='supabase'){USERS=await DB.listUsers();users()}
  toast('Nome aggiornato ✓');
};
$('pwForm').onsubmit=async e=>{
  e.preventDefault();
  if($('np').value!==$('np2').value){toast('Le password non coincidono');return}
  const r=await DB.changePassword($('np').value);
  if(r.error){toast('Errore: '+r.error);return}
  e.target.reset();toast('Password aggiornata ✓');
};
$('exp').onclick=async()=>{
  const blob=new Blob([JSON.stringify(await DB.exportAll(),null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='este-backup-'+today()+'.json';a.click();
};
$('imp').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  f.text().then(async t=>{
    try{const d=JSON.parse(t);if(!d.cfg||!Array.isArray(d.bookings))throw 0;
      if(!confirm('Importando, i dati attuali verranno sostituiti. Continuare?'))return;
      await DB.importAll(d);await render();toast('Dati importati ✓')}
    catch(x){toast('File non valido')}
  });e.target.value='';
};

async function render(){
  const owner=await DB.isOwner();
  document.querySelector('#tabs .tab[data-v="v5"]').style.display=owner?'':'none';
  [CFG,BKS,USERS]=await Promise.all([DB.getConfig(),DB.listBookings(),owner?DB.listUsers():[]]);
  kpis();bookings();hours();closures();users();cal();
}
show();
