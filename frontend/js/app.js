const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let me=JSON.parse(sessionStorage.getItem('me')||'null'),timer,scanner,busy=false,lastMy='';
const say=t=>{$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',4000)};
async function api(url,body){
  const help='Server not reached. Run "npm start" and open http://localhost:3000 (not Live Server or the HTML file).';
  let r,d;
  try{
    r=await fetch('/api/'+url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:me?.token||''},body:body&&JSON.stringify(body)});
    d=await r.json();
  }catch{throw new Error(help+(r?' (status '+r.status+')':''))}
  if(!r.ok){if(r.status===401&&me)logout();throw new Error(d.error)}
  return d;
}
const run=fn=>async()=>{try{await fn()}catch(e){say(e.message)}};
function logout(){sessionStorage.clear();location.reload()}
async function refresh(){
  const slots=await api('slots'),count=s=>slots.filter(x=>x.status===s).length;
  $('stats').innerHTML=[['Total',slots.length],['Available',count('AVAILABLE')],['Reserved',count('RESERVED')],['Occupied',count('OCCUPIED')]].map(([k,v])=>`<div class="stat">${k}<b>${v}</b></div>`).join('');
  $('slots').innerHTML=slots.map(s=>`<div class="slot ${s.status}"><b>${esc(s.slot_number)}</b><br>${s.status}</div>`).join('');
  if(me.role==='driver'){
    const keep=$('slot').value;
    $('slot').innerHTML=slots.filter(s=>s.status==='AVAILABLE').map(s=>`<option value="${s.slot_id}">${esc(s.slot_number)}</option>`).join('');
    if([...$('slot').options].some(o=>o.value===keep))$('slot').value=keep;
    const rows=await api('my'),html=rows.map(b=>`<p><b>${b.slot_number}</b> ${esc(b.vehicle_number)} — ${b.status}${b.amount?` — ₹${b.amount} (${b.payment_status})`:''}${b.qr?`<br><img src="${b.qr}" alt="QR code"><br><small style="word-break:break-all">${b.qr_token}</small>`:''}${b.status==='RESERVED'?`<br><button data-cancel="${b.booking_id}">Cancel</button>`:''}</p>`).join('')||'No bookings yet';
    if(html!==lastMy)$('my').innerHTML=lastMy=html;
  }else{
    const d=await api('dashboard'),used=count('OCCUPIED'),pct=slots.length?Math.round(used*100/slots.length):0;
    $('stats').innerHTML+=`<div class="stat">Paid today<b>₹${d.revenue}</b></div>`;
    $('pct').textContent=pct+'%';$('donut').style.background=`conic-gradient(#ef4444 ${pct}%,#22c55e 0)`;
    $('types').textContent=d.types.map(t=>`${t.type}: ${t.n}`).join(' · ')||'No vehicles parked';
    const time=t=>t?new Date(t).toLocaleString():'-';
    $('hist').innerHTML='<tr><th>Vehicle<th>Slot<th>Status<th>Entry<th>Exit<th>Payment<th></tr>'+d.bookings.map(b=>`<tr><td>${esc(b.vehicle_number)}<td>${b.slot_number}<td>${b.status}<td>${time(b.start_time)}<td>${time(b.end_time)}<td>${b.amount?`₹${b.amount} ${b.payment_status}`:'-'}<td>${b.payment_status==='PENDING'?`<button data-pay="${b.booking_id}">Mark paid</button>`:''}${b.status==='RESERVED'&&me.role==='admin'?`<button data-cancel="${b.booking_id}">Cancel</button>`:''}</tr>`).join('');
    $('users').innerHTML=d.users.map(u=>`<tr><td>${esc(u.name)}<td>${esc(u.email)}<td>${esc(u.phone)}<td>${u.role}</tr>`).join('');
  }
}
async function scan(code){
  if(busy)return;busy=true;
  try{say((await api('scan',{code,action:$('action').value})).message);await refresh()}
  catch(e){say(e.message)}
  setTimeout(()=>busy=false,3000);
}
$('loginBtn').onclick=run(async()=>{me=await api('login',{email:$('le').value.trim(),password:$('lp').value});sessionStorage.setItem('me',JSON.stringify(me));start()});
$('regBtn').onclick=run(async()=>{await api('register',{name:$('rn').value,email:$('re').value.trim(),phone:$('rph').value,password:$('rp').value});say('Registered. Now log in.')});
$('bookBtn').onclick=run(async()=>{await api('book',{slotId:$('slot').value,vehicle:$('vehicle').value,type:$('type').value});say('Booked');await refresh()});
$('slotBtn').onclick=run(async()=>{await api('slots',{number:$('newSlot').value});await refresh()});
$('codeBtn').onclick=()=>scan($('code').value);
$('camBtn').onclick=run(async()=>{
  if(scanner)return;
  const s=new Html5Qrcode('reader');
  await s.start({facingMode:'environment'},{fps:10,qrbox:220},scan);
  scanner=s;
});
$('logout').onclick=logout;
document.addEventListener('click',e=>{
  const {cancel,pay}=e.target.dataset;
  if(cancel||pay)run(async()=>{await api(cancel?'cancel/'+cancel:'pay/'+pay,{});await refresh()})();
});
function start(){
  $('login').hidden=true;$('app').hidden=$('logout').hidden=false;$('who').textContent=`${me.name} (${me.role})${me.demo?' · Demo Mode':''}`;
  const driver=me.role==='driver';
  ['bookBox','myBox'].forEach(i=>$(i).hidden=!driver);
  ['scanBox','utilBox','histBox'].forEach(i=>$(i).hidden=driver);
  $('adminBox').hidden=me.role!=='admin';
  const tick=async()=>{await run(refresh)();timer=setTimeout(tick,3000)};tick();
}
setInterval(()=>$('clock').textContent=new Date().toLocaleTimeString(),1000);
if(me)start();
