const app=document.querySelector('#app');
let store, personal = null, storageError = '', activityType = 'expense', sheetType = '', saving = false, returnFocus = null;
const $ = selector => document.querySelector(selector);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
function storageNotice() { return storageError ? `<div class="storage-error" role="alert"><p>${escapeHTML(storageError)}</p><button data-reload class="secondary">Reload saved data</button></div>` : ''; }
function personalHome() {
  if (!personal) return `<section class="setup-card"><small class="eyebrow">YOUR PERSONAL BUDGET</small><h1>Start with your accounts.</h1><p>Enter your own opening balances for Cash, GCash and Bank. No sample money is added.</p><button data-open="setup" ${storageError?'disabled':''}>Set up accounts</button></section>`;
  return `<section class="personal-hero"><small class="eyebrow">TOTAL BALANCE</small><div class="amount">${money(BudgetLedger.total(personal.accounts))}</div><div class="pills" aria-label="Personal accounts">${personal.accounts.map(a=>`<div class="account-pill"><span>${escapeHTML(a.name)}</span><strong>${money(a.balance)}</strong></div>`).join('')}<button class="account-pill add" data-open="account" aria-label="Add an account" ${storageError?'disabled':''}>+</button></div><p>Your recorded personal money. Group funds are excluded.</p></section><a class="quiet-link" href="#activity">View activity</a>`;
}
let updateBusy = false, updateMessage = '', updateAvailable = false;
const androidApp = () => location.hostname === 'appassets.androidplatform.net';
function updatePanel() {
  return `<section class="update-card" aria-labelledby="update-title"><h2 id="update-title">App updates</h2><p>Installed interface: ${BudgetUpdates.current.webVersion}</p><button class="secondary" data-check-update ${updateBusy?'disabled':''}>${updateBusy?'Checking...':'Check for updates'}</button><p role="status" aria-live="polite">${escapeHTML(updateMessage)}</p>${updateAvailable?(androidApp()?'<a class="button" href="https://barkada-budget-prototype.onrender.com/">Open download page</a><p>Install the update over this app. Do not uninstall: that removes saved records.</p>':'<button data-apply-update>Reload to update</button><p>Saved records stay in this browser. Finish any entry before reloading.</p>'):''}<small>Checks version information only. Your accounts and transactions stay on this device.</small></section>`;
}
async function checkForUpdate() {
  if(updateBusy)return;
  updateBusy=true;updateAvailable=false;updateMessage='';render();
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),12000);
  try {
    const release=await BudgetUpdates.check(fetch,controller.signal);
    const comparison=androidApp()?Math.sign(release.android.versionCode-BudgetUpdates.current.androidCode):BudgetUpdates.compare(release.webVersion,BudgetUpdates.current.webVersion);
    updateAvailable=comparison>0;
    updateMessage=updateAvailable?`Version ${androidApp()?release.android.version:release.webVersion} is available.`:comparison===0?'You have the latest published version.':'This test build is newer than the published version.';
  } catch {updateMessage='Could not check for updates. Check your connection and try again. Your saved records are unchanged.';}
  finally {clearTimeout(timer);updateBusy=false;render();}
}
function activity() {
  const records = personal ? (activityType==='expense'?personal.expenses:personal.income) : [];
  const columns = activityType==='expense'?['Date','Particular','Cost','Remarks','Account']:['Date','Particular','Amount'];
  return `<h1>Activity</h1><div class="segmented" aria-label="Activity type"><button data-activity="expense" aria-pressed="${activityType==='expense'}">Expenses</button><button data-activity="income" aria-pressed="${activityType==='income'}">Money Recieved</button></div>${records.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="${activityType==='expense'?'Expenses':'Money Recieved'} table, scroll horizontally"><table class="activity-table"><thead><tr>${columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${[...records].reverse().map(r=>`<tr><td>${escapeHTML(r.date)}</td><td>${escapeHTML(r.particular)}</td><td>${money(activityType==='expense'?r.totalCost:r.totalAmount)}</td>${activityType==='expense'?`<td>${escapeHTML(r.remarks)||'—'}</td><td>${escapeHTML(r.account)}</td>`:''}</tr>`).join('')}</tbody></table></div>`:`<p class="empty-state">${personal?'No records yet. Tap + to add one.':'Set up your accounts on Home first.'}</p>`}`;
}
function render() {
  const page = location.hash.slice(1)||'opening';
  const demo = ['groups','group-weekend','group-office','abuno'].includes(page);
  $('.phone-shell').classList.toggle('is-opening',page==='opening');
  if (page==='opening') app.innerHTML=`<section class="opening"><div class="opening-brand"><img src="/logo.png" alt="Barkada Budget monogram"><h1>Barkada Budget <small>0.2.1-test</small></h1><p>Save today, Buy Later</p><a class="button enter-button" href="#personal">Open my budget →</a></div><small>Personal records stay on this device. Barkada is a separate synthetic demo. No login, sync or real money movement.</small></section>`;
  else if (page==='personal'||page==='activity') app.innerHTML=storageNotice()+(page==='personal'?personalHome()+updatePanel():activity());
  else if (demo) {
    renderDemo();
    app.insertAdjacentHTML('afterbegin',`<div class="note"><strong>Barkada placeholder - Synthetic demo</strong><br>These sample balances and repayments never affect your personal records.</div>`);
    if (page==='abuno') app.insertAdjacentHTML('beforeend',`<section class="demo-balance" aria-label="Synthetic personal balances"><div>Ana’s demo cash<strong>${money(cash)}</strong></div><div>Ana’s demo GCash<strong>${money(wallet)}</strong></div></section>`);
  } else { location.hash='personal'; return; }
  document.querySelectorAll('.switcher a').forEach(a=>a.classList.toggle('active',a.hash===(demo?'#groups':'#personal')));
  document.querySelectorAll('.bottom-nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
  $('#footer-note').innerHTML=demo?'Synthetic data · Resets on refresh.<br><button id="reset">Reset demo</button>':'Personal records are saved only on this browser/device.<br>No backup or sync. Clearing app/browser data removes them.';
  $('#quick-add').disabled=Boolean(storageError);
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(b.dataset.open));
  document.querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>{activityType=b.dataset.activity;render();$(`[data-activity="${activityType}"]`).focus();});
  $('[data-reload]')?.addEventListener('click',()=>location.reload());
  $('[data-check-update]')?.addEventListener('click',checkForUpdate);
  $('[data-apply-update]')?.addEventListener('click',()=>{if(!saving && !sheetType)location.reload();});
  $('#reset')?.addEventListener('click',()=>{if(confirm('Reset synthetic demo repayments and balances? Your personal records will not be changed.')){cash=150000;wallet=200000;payments=[];selected=null;render();notify('Demo reset. Personal records unchanged.');}});
}
function radios(name, values, label) { return `<fieldset><legend>${label}</legend><div class="pills">${values.map(v=>`<label class="choice"><input type="radio" name="${name}" value="${escapeHTML(v)}" required><span>${escapeHTML(v)}</span></label>`).join('')}</div></fieldset>`; }
function showSheet(type) {
  sheetType=type;
  const title = {setup:'Set up accounts',account:'Add account',expense:'Expense',income:'Money Recieved'}[type];
  let content='';
  if(type==='setup') content=`<p class="sheet-intro">Enter each opening balance in pesos. Enter 0 explicitly for an empty account.</p>${['Cash','GCash','Bank'].map(name=>`<label>${name}<input name="${name}" inputmode="decimal" autocomplete="off" required placeholder="Opening balance (₱)"></label>`).join('')}`;
  else if(type==='account') content='<label>Account name<input name="name" maxlength="40" autocomplete="off" required></label><label>Opening balance (₱)<input name="balance" inputmode="decimal" autocomplete="off" required placeholder="Enter 0 for an empty account"></label>';
  else content=`<label class="amount-label">${type==='expense'?'Total Cost':'Total Amount'} (₱)<input class="amount-input" name="amount" inputmode="decimal" autocomplete="off" required placeholder="0.00"></label><label>Date<input type="date" name="date" value="${today()}" required></label><label>Particular<input name="particular" maxlength="100" required autocomplete="off" placeholder="${type==='expense'?'Lunch':'Allowance'}"></label>${radios('account',personal.accounts.map(a=>a.name),'Account')}${type==='expense'?radios('category',BudgetLedger.categories,'Category')+'<label>Remarks (optional)<input name="remarks" maxlength="200" autocomplete="off"></label>':''}`;
  $('#sheet').innerHTML=`<div class="sheet-heading"><h2 id="sheet-title">${title}</h2><button type="button" class="close-sheet" aria-label="Close sheet">×</button></div>${['expense','income'].includes(type)?`<div class="segmented" aria-label="Transaction type"><button data-type="expense" aria-pressed="${type==='expense'}">Expense</button><button data-type="income" aria-pressed="${type==='income'}">Money Recieved</button></div>`:''}<form id="personal-form">${content}<div class="form-error" role="alert" tabindex="-1"></div><button type="submit">${type==='setup'?'Save opening balances':'Save'}</button></form>`;
  $('.close-sheet').onclick=closeSheet;
  document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{if(!saving){showSheet(b.dataset.type);$('#sheet').querySelector('input')?.focus();}});
  $('#personal-form').addEventListener('submit',savePersonal);
}
function openSheet(type) {
  if(storageError){notify('Resolve the personal storage issue first.');return;}
  if(!personal && type!=='setup')type='setup';
  returnFocus=document.activeElement; showSheet(type);
  $('#sheet-overlay').hidden=false; $('.phone-shell').inert=true; document.body.classList.add('sheet-open');
  $('#sheet').querySelector('input')?.focus();
}
function closeSheet() {
  if(saving)return;
  $('#sheet-overlay').hidden=true; $('.phone-shell').inert=false; document.body.classList.remove('sheet-open');sheetType='';
  if(returnFocus?.isConnected)returnFocus.focus(); else $('#quick-add').focus();
}
async function savePersonal(event) {
  event.preventDefault(); if(saving||storageError)return;
  const form=event.target, data=new FormData(form), type=sheetType;
  if(!form.reportValidity())return;
  saving=true; form.querySelector('button[type="submit"]').disabled=true;
  try {
    if(type==='setup') personal=await store.setup(['Cash','GCash','Bank'].map(name=>({name,balance:String(data.get(name))})));
    else if(type==='account')personal=await store.addAccount(String(data.get('name')),String(data.get('balance')));
    else personal=await store.addTransaction({type,amount:String(data.get('amount')),date:String(data.get('date')),particular:String(data.get('particular')),account:data.get('account'),category:data.get('category'),remarks:String(data.get('remarks')??'')});
    saving=false;closeSheet();render();$('#quick-add').focus();notify('Saved on this device.');
  }catch(error){
    saving=false;
    if(['STORAGE','CORRUPT','STALE','UNSUPPORTED'].includes(error.code)){storageError=error.message;closeSheet();render();notify('Personal changes are blocked until this issue is resolved.');}
    else{const box=$('.form-error');box.textContent=error.message;box.focus();form.querySelector('button[type="submit"]').disabled=false;}
  }
}
function start() {
  try {store=BudgetLedger.createStore(window.localStorage,navigator.locks);personal=store.load();}
  catch(error){storageError=error.message||'Personal storage is unavailable. Restore access and reload.';}
  $('#quick-add').onclick=()=>openSheet(personal?'expense':'setup');
  $('#sheet-overlay').addEventListener('click',event=>{if(event.target===$('#sheet-overlay'))closeSheet();});
  document.addEventListener('keydown',event=>{
    if($('#sheet-overlay').hidden)return;
    if(event.key==='Escape'){event.preventDefault();closeSheet();}
    if(event.key==='Tab'){
      const controls=[...$('#sheet').querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')];
      const first=controls[0],last=controls[controls.length-1];
      if(event.shiftKey&&(document.activeElement===first||!$('#sheet').contains(document.activeElement))){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&(document.activeElement===last||!$('#sheet').contains(document.activeElement))){event.preventDefault();first?.focus();}
    }
  });
  window.addEventListener('hashchange',()=>{selected=null;if(!saving)closeSheet();render();window.scrollTo(0,0);});
  window.addEventListener('storage',event=>{if(event.key===BudgetLedger.STORAGE_KEY||event.key===null){storageError='Personal data changed in another tab. Reload saved data before adding more records.';if(!saving)closeSheet();render();}});
  render();
}
window.addEventListener('DOMContentLoaded',start);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cash=150000,wallet=200000,payments=[],selected=null;
const names=['Ben','Carla','Dan','Ella'];
const money=n=>'\u20b1'+new Intl.NumberFormat('en-PH',{maximumFractionDigits:0}).format(BigInt(n)/100n)+'.'+String(BigInt(n)%100n).padStart(2,'0');
const paid=name=>payments.filter(p=>p.name===name).reduce((a,p)=>a+p.amount,0);
const received=()=>payments.reduce((a,p)=>a+p.amount,0);
const outstanding=()=>40000-received();
function notify(s){const t=document.querySelector('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3500)}
function groupCard(name,pool,hash,members){return `<a class="card group-link" href="#${hash}"><div class="icon">♧</div><h2>${name} <span style="float:right">↗</span></h2><small>${members} members · Separate group pool</small><div class="amount">${money(pool)}</div><span class="muted">Group-owned money, separate from yours</span></a>`}
function renderDemo(){let page=location.hash.slice(1)||'opening';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page.startsWith('group')?'groups':page)));document.querySelector('.phone-shell').classList.toggle('is-opening',page==='opening');let content='';
if(page==='groups'){content=`<h1>Good company. Clear budgets.</h1><p>Your groups, with a separate pool for every circle.</p><div class="grid">${groupCard('Weekend Barkada',120000,'group-weekend',5)}${groupCard('Office Lunch',60000,'group-office',3)}</div><div class="note">Even when held in the same physical wallet, group money stays separate from personal money.</div>`}
else if(page==='group-weekend'||page==='group-office'){let weekend=page==='group-weekend';content=`<a class="back" href="#groups">← All groups</a><h1>${weekend?'Weekend Barkada':'Office Lunch'}</h1><p>${weekend?'Ana, Ben, Carla, Dan & Ella':'Ana, Mia & Luis'} · Shared budget</p><div class="grid"><section class="card hero"><small>GROUP POOL</small><div class="amount">${money(weekend?120000:60000)}</div><p>Held for this group. Never part of your personal balance.</p></section><section class="card"><h2>Pool & personal payments</h2><p>Money in the pool and expenses paid personally are tracked separately.</p><span class="badge">Manual tracking only</span></section></div><section class="card section"><h2>Personally paid group expenses</h2>${weekend?`<a class="row" href="#abuno"><span><strong>Dinner with the barkada</strong><p>Ana paid personally · 5 equal shares</p></span><span><strong>₱500.00</strong><small>* Abuno · ${money(outstanding())} owed →</small></span></a><p class="muted" style="margin-top:16px">The dinner did not use the group pool. Repayments go directly to Ana.</p>`:'<p>No personally paid expenses in this demo group.</p>'}</section>`}
else if(page==='abuno'){content=`<a class="back" href="#group-weekend">← Weekend Barkada</a><h1>A little abuno. All accounted for.</h1><p>Dinner with the barkada · Paid personally by Ana</p><div class="grid"><section class="card"><small>ORIGINAL GROUP EXPENSE</small><div class="amount">₱500.00</div><div class="row"><span>5 members, equal shares</span><strong>₱100 each</strong></div><div class="row"><span>Ana's own share</span><span class="badge">₱100 covered</span></div></section><section class="card"><small>STILL OWED TO ANA</small><div class="amount">${money(outstanding())}</div><progress value="${received()}" max="40000" aria-label="Repayment progress"></progress><p style="font-size:12px;margin:12px 0">${money(received())} of ₱400.00 reimbursed</p><small>Paid directly to Ana. Group pool remains ₱1,200.</small></section></div><section class="card section"><h2>Who's settling up?</h2><div class="members">${names.map(n=>`<div class="member"><span class="avatar">${n[0]}</span><div class="details"><strong>${n}</strong><small>${paid(n)===10000?'Settled':money(10000-paid(n))+' still owed to Ana'}</small></div><button data-member="${n}" ${paid(n)===10000?'disabled':''}>${paid(n)===10000?'Paid ✓':'Record payment'}</button></div>`).join('')}</div>${selected?`<section class="form-card"><h2>Record ${selected}'s payment</h2><p class="muted">Simulation only. Record money received directly by Ana.</p><form id="repayment"><label>Amount (₱)<input name="amount" type="number" min="0.01" max="${(10000-paid(selected))/100}" step="0.01" value="${(10000-paid(selected))/100}" required></label><label>Received into<select name="account"><option value="cash">Ana's cash</option><option value="wallet">Ana's GCash</option></select></label><button type="submit">Record demo receipt</button><button type="button" id="cancel">Cancel</button></form></section>`:''}</section><section class="card section"><h2>Repayment receipts</h2>${payments.length?payments.map(p=>`<div class="receipt"><strong>${p.name} → Ana · ${money(p.amount)}</strong><small>Received into ${p.account==='cash'?'cash':'GCash'} · Settlement, not a new expense</small></div>`).join(''):'<p>No repayments recorded yet.</p>'}</section><div class="note"><strong>Workflow decision pending</strong><br>This screen demonstrates the requested direct-expense example. Whether abuno supports advances into a pool, direct payments, or both is not finalized. Pool-advance entry is not implemented.</div>`}
else{location.hash='personal';return}app.innerHTML=content;document.querySelectorAll('[data-member]').forEach(b=>b.onclick=()=>{selected=b.dataset.member;render();document.querySelector('[name="amount"]').focus();document.querySelector('.form-card').scrollIntoView?.({block:'center',behavior:'smooth'})});document.querySelector('#cancel')?.addEventListener('click',()=>{selected=null;render()});document.querySelector('#repayment')?.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.target),raw=String(data.get('amount'));const amount=Math.round(Number(raw)*100),account=data.get('account');if(!selected||!names.includes(selected)||!/^\d+(\.\d{1,2})?$/.test(raw)||!Number.isSafeInteger(amount)||amount<=0||amount>10000-paid(selected)||!['cash','wallet'].includes(account)){notify('Enter a valid amount within the outstanding share.');return}payments.push({name:selected,amount,account});if(account==='cash')cash+=amount;else wallet+=amount;selected=null;render();notify('Demo repayment recorded. Group pool unchanged.');});}
