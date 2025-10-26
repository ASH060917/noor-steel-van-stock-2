// Noor Steel — Van Stock (Mobile-first, bilingual user UI)
const LS_ITEMS='ns_items_mob_v1',LS_DAYS='ns_days_mob_v1',LS_ACCTS='ns_acc_mob_v1';
let me=null;
const $=s=>document.querySelector(s);
const today=()=>new Date().toISOString().slice(0,10);

// ---- Storage helpers ----
function seedAccounts(){
  if(!localStorage.getItem(LS_ACCTS)){
    localStorage.setItem(LS_ACCTS, JSON.stringify([{username:'admin',password:'admin123',role:'admin'}]));
  }
}
function loadAccounts(){ seedAccounts(); return JSON.parse(localStorage.getItem(LS_ACCTS)||'[]'); }
function saveAccounts(list){ localStorage.setItem(LS_ACCTS, JSON.stringify(list)); }

function defaultItems(){
  return [
"BOX 2\" (1.2mm)","BOX 1'1/2 X 3 (1.2mm)","BOX 1'1/2 (1.2mm)",
"BOX 1'1/2 x 3/4 (1.2mm)","BOX 1\" (1.2mm)","BOX 3/4\" 1.2mm",
"BOX 16 X 16","BOX 1/2\"","ANGLE 1'1/2 3mm","ANGLE 1\" 3mm",
"FLAT BAR 1'1/2\" 3mm","FLAT BAR 1\"","FLAT BAR 3/4","FLAT BAR 1/2",
"GI PIPE 2\" (1.2mm)","GI PIPE 1'1/2\" (1.2mm)","GI PIPE 1'1/4\" (1.2mm)",
"GI PIPE 1\" (1.2mm)","GI PIPE 3/4\" (1.2mm)","GI PIPE 1/2\" (1.2mm)",
"ROD 6mm","ROD 8mm","ROD 10mm","ROD 12mm","ROD 14mm","ROD 16mm",
"NET 1\" LIGHT","ROLL NET 1.6mm","MS SHEET 0.7mm","GI SHEET 22G"
  ].map(n=>({name:n, opening:0}));
}
function loadItems(){
  const raw=localStorage.getItem(LS_ITEMS);
  if(raw) return JSON.parse(raw);
  const seed=defaultItems();
  localStorage.setItem(LS_ITEMS, JSON.stringify(seed));
  return seed;
}
function saveItems(list){ localStorage.setItem(LS_ITEMS, JSON.stringify(list)); }

function loadDays(){ return JSON.parse(localStorage.getItem(LS_DAYS)||'{}'); }
function saveDays(d){ localStorage.setItem(LS_DAYS, JSON.stringify(d)); }

// ---- Login ----
$('#btnLogin').addEventListener('click', () => {
  const u = $('#loginUser').value.trim();
  const p = $('#loginPass').value;
  if(!u || !p){ alert('Enter username and password'); return; }
  const accounts = loadAccounts();
  const found = accounts.find(a => a.username===u && a.password===p);
  if(!found){ alert('Invalid credentials'); return; }
  me = found;
  $('#userBadge').textContent = `${me.username} • ${me.role}`;
  $('#btnLogout').classList.remove('hidden');
  $('#loginView').classList.add('hidden');
  if(me.role==='admin') renderAdmin(); else renderUser();
});

$('#btnLogout').addEventListener('click', () => { me=null; location.reload(); });

// ---- ADMIN ----
function renderAdmin(){
  $('#adminView').classList.remove('hidden');
  drawAccounts();
  drawItems();
  // hooks
  $('#btnAddAccount').onclick = addAccount;
  $('#btnAddItem').onclick = addItem;
  $('#btnResetItems').onclick = () => {
    if(confirm('Reset all items to Noor Steel defaults?')){
      saveItems(defaultItems()); drawItems();
    }
  };
  $('#btnDayReport').onclick = dayReport;
  $('#btnRangeReport').onclick = rangeReport;
  $('#dayReportDate').value = today();
  $('#startDate').value = today();
  $('#endDate').value = today();
}

function drawAccounts(){
  const list = loadAccounts();
  const box = $('#accountsList'); box.innerHTML='';
  list.forEach((acc,i)=>{
    const row = document.createElement('div');
    row.className='itemRow';
    row.innerHTML = `
      <div><input class="accUser" data-i="${i}" value="${acc.username}"></div>
      <div><input class="accPass" data-i="${i}" value="${acc.password}"></div>
      <div>
        <select class="accRole" data-i="${i}">
          <option value="user" ${acc.role==='user'?'selected':''}>User</option>
          <option value="admin" ${acc.role==='admin'?'selected':''}>Admin</option>
        </select>
      </div>
      <div>
        <button class="btn btn-ghost accSave" data-i="${i}">💾</button>
        <button class="btn btn-ghost accDel" data-i="${i}">🗑</button>
      </div>`;
    box.appendChild(row);
  });

  box.onclick = (e)=>{
    const i = +e.target.dataset.i;
    if(Number.isNaN(i)) return;
    const list = loadAccounts();
    if(e.target.classList.contains('accSave')){
      const u = document.querySelector(`.accUser[data-i="${i}"]`).value.trim();
      const p = document.querySelector(`.accPass[data-i="${i}"]`).value;
      const r = document.querySelector(`.accRole[data-i="${i}"]`).value;
      if(!u || !p){ alert('Username and password required'); return; }
      if(list.some((a,idx)=> idx!==i && a.username===u)){ alert('Username already exists'); return; }
      const wasMe = me && list[i].username===me.username;
      list[i] = {username:u, password:p, role:r}; saveAccounts(list);
      if(wasMe){ me = {username:u, password:p, role:r}; $('#userBadge').textContent = `${me.username} • ${me.role}`; }
      alert('Saved');
    }
    if(e.target.classList.contains('accDel')){
      const admins = list.filter(a=>a.role==='admin');
      if(list[i].role==='admin' && admins.length<=1){ alert('Cannot delete last admin'); return; }
      if(me && list[i].username===me.username){
        if(!confirm('Delete your own account and logout?')) return;
        list.splice(i,1); saveAccounts(list); location.reload(); return;
      }
      list.splice(i,1); saveAccounts(list); drawAccounts();
    }
  };
}

function addAccount(){
  const u = $('#newAccUsername').value.trim();
  const p = $('#newAccPassword').value;
  const r = $('#newAccRole').value;
  if(!u || !p){ alert('Fill all fields'); return; }
  const list = loadAccounts();
  if(list.some(a=>a.username===u)){ alert('Username exists'); return; }
  list.push({username:u, password:p, role:r}); saveAccounts(list);
  $('#newAccUsername').value=''; $('#newAccPassword').value='';
  drawAccounts();
}

function drawItems(){
  const items = loadItems();
  const box = $('#itemsList'); box.innerHTML='';
  items.forEach((it,i)=>{
    const row = document.createElement('div');
    row.className='itemRow';
    row.innerHTML = `
      <div><input class="editName" data-i="${i}" value="${it.name}"></div>
      <div><input class="editOpen" data-i="${i}" type="number" min="0" value="${it.opening||0}"></div>
      <div><button class="btn btn-ghost saveItem" data-i="${i}">💾</button></div>
      <div><button class="btn btn-ghost delItem" data-i="${i}">🗑</button></div>`;
    box.appendChild(row);
  });

  box.onclick = (e)=>{
    const i = +e.target.dataset.i;
    if(Number.isNaN(i)) return;
    const list = loadItems();
    if(e.target.classList.contains('delItem')){
      list.splice(i,1); saveItems(list); drawItems();
    }
    if(e.target.classList.contains('saveItem')){
      const name = document.querySelector(`.editName[data-i="${i}"]`).value.trim();
      const op = Math.max(0, Number(document.querySelector(`.editOpen[data-i="${i}"]`).value||0));
      list[i] = {name, opening:op}; saveItems(list); alert('Saved');
    }
  };
}

function addItem(){
  const name = $('#newItemName').value.trim();
  const open = Math.max(0, Number($('#newItemOpening').value||0));
  if(!name) return;
  const items = loadItems(); items.push({name, opening:open}); saveItems(items);
  $('#newItemName').value=''; $('#newItemOpening').value=''; drawItems();
}

// ---- Reports ----
function dayReport(){
  const d = $('#dayReportDate').value;
  if(!d){ alert('Select a date'); return; }
  const rec = loadDays()[d];
  const items = loadItems();
  const mapOpen = Object.fromEntries(items.map(it=>[it.name, it.opening||0]));
  const lines = [];
  lines.push('```');
  lines.push(`Noor Steel — Day Report`);
  lines.push(`Date: ${d}`);
  lines.push(`----------------------------------------------`);
  lines.push(`Item                        Open  Remain  Restock`);
  lines.push(`----------------------------------------------`);
  if(rec){
    rec.rows.forEach(r=>{
      const nm = r.item.padEnd(26);
      const op = String(mapOpen[r.item] ?? r.opening ?? 0).padStart(4);
      const rm = String(r.remaining ?? 0).padStart(7);
      const rs = String(r.restock   ?? 0).padStart(8);
      lines.push(`${nm}${op}${rm}${rs}`);
    });
  }else{
    lines.push('(no data)');
  }
  lines.push(`----------------------------------------------`);
  lines.push('```');
  $('#dayReportBox').textContent = lines.join('\\n');
}

function rangeReport(){
  const s = $('#startDate').value, e = $('#endDate').value;
  if(!s||!e){ alert('Pick start and end'); return; }
  const days = loadDays();
  const totals = {}; loadItems().forEach(i=>totals[i.name]=0);
  Object.values(days).forEach(rec=>{
    if(rec.date>=s && rec.date<=e){
      rec.rows.forEach(r=> totals[r.item] = (totals[r.item]||0) + (Number(r.restock)||0) );
    }
  });
  const sorted = Object.entries(totals).sort((a,b)=> a[1]-b[1]);
  const lines = [];
  lines.push('```');
  lines.push(`Noor Steel — Moving Stock`);
  lines.push(`Range: ${s} → ${e}`);
  lines.push(`--------------------------------`);
  lines.push(`Item                    Total`);
  lines.push(`--------------------------------`);
  sorted.forEach(([name,val])=> lines.push(`${name.padEnd(22)} ${String(val).padStart(5)}`) );
  lines.push('```');
  $('#rangeReportBox').textContent = lines.join('\\n');
}

// ---- USER ----
function renderUser(){
  $('#userView').classList.remove('hidden');
  $('#workDate').value = today();
  $('#employeeName').value = me?.username || '';
  const items = loadItems();
  const wrap = $('#userItems'); wrap.innerHTML='';
  items.forEach((it,i)=>{
    const row = document.createElement('div');
    row.className='itemRow';
    row.innerHTML = `
      <div>${it.name}</div>
      <div><input class="open" data-i="${i}" value="${it.opening||0}" disabled></div>
      <div><input class="remain" data-i="${i}" type="number" min="0" placeholder="0"></div>
      <div><input class="restock" data-i="${i}" type="number" min="0" value="0" disabled></div>`;
    wrap.appendChild(row);
  });

  wrap.oninput = (e)=>{
    if(!e.target.classList.contains('remain')) return;
    const i = +e.target.dataset.i;
    const open = Number(loadItems()[i].opening||0);
    const remain = Math.max(0, Number(e.target.value||0));
    const restock = Math.max(0, open - remain);
    document.querySelector(`.restock[data-i="${i}"]`).value = restock;
  };

  $('#btnComplete').onclick = completeDay;
}

function completeDay(){
  const date = $('#workDate').value;
  if(!date){ alert('Pick a date'); return; }
  const emp = $('#employeeName').value.trim();
  const items = loadItems();
  const rows = items.map((it,i)=>{
    const opening = Number(it.opening||0);
    const remaining = Math.max(0, Number(document.querySelector(`.remain[data-i="${i}"]`).value||0));
    const restock = Math.max(0, opening - remaining);
    return { item: it.name, opening, remaining, restock };
  });
  const days = loadDays(); days[date] = { date, employee: emp, rows }; saveDays(days);
  const msg = makeWhatsApp(date, emp, rows);
  const url = `https://wa.me/96892922306?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  if(navigator.clipboard){ navigator.clipboard.writeText(msg).catch(()=>{}); }
}

function makeWhatsApp(date, emp, rows){
  const lines = [];
  lines.push('```');
  lines.push('Noor Steel — Van Stock');
  lines.push(`Date: ${date}`);
  lines.push(`User: ${emp||'-'}`);
  lines.push('----------------------------------------------');
  lines.push('Item                        Open  Remain  Restock');
  lines.push('----------------------------------------------');
  rows.forEach(r=>{
    const nm = r.item.padEnd(26);
    const op = String(r.opening).padStart(4);
    const rm = String(r.remaining).padStart(7);
    const rs = String(r.restock).padStart(8);
    lines.push(`${nm}${op}${rm}${rs}`);
  });
  lines.push('----------------------------------------------');
  lines.push('(Auto report)');
  lines.push('```');
  return lines.join('\\n');
}

// seed base admin
seedAccounts();
