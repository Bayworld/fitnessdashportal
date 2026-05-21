// ============================================================
// FITNESS DASH — UTILITIES
// ============================================================

// --- TOAST ---
const Toast = (() => {
  function show(msg,type='info',dur=4000){
    let c=document.getElementById('toast-container');
    if(!c){c=document.createElement('div');c.id='toast-container';document.body.appendChild(c);}
    const t=document.createElement('div'); t.className=`toast toast-${type}`;
    const icons={success:'✓',error:'✕',warning:'⚠',info:'ℹ'};
    t.innerHTML=`<span class="toast-icon">${icons[type]||'ℹ'}</span><span class="toast-msg">${msg}</span><button class="toast-close" onclick="this.parentElement.remove()">×</button>`;
    c.appendChild(t);
    requestAnimationFrame(()=>t.classList.add('toast-show'));
    setTimeout(()=>{t.classList.remove('toast-show');t.classList.add('toast-hide');setTimeout(()=>t.remove(),400);},dur);
  }
  return {success:(m,d)=>show(m,'success',d),error:(m,d)=>show(m,'error',d),warning:(m,d)=>show(m,'warning',d),info:(m,d)=>show(m,'info',d)};
})();

// --- LOADER ---
const Loader = {
  show(text='Loading...'){
    let o=document.getElementById('global-loader');
    if(!o){o=document.createElement('div');o.id='global-loader';o.innerHTML=`<div class="loader-box"><div class="loader-spinner"></div><p class="loader-text">${text}</p></div>`;document.body.appendChild(o);}
    else{o.querySelector('.loader-text').textContent=text;o.style.display='flex';}
  },
  hide(){const o=document.getElementById('global-loader');if(o)o.style.display='none';}
};

// --- MODAL ---
const Modal = {
  open(id){const m=document.getElementById(id);if(m){m.classList.add('modal-active');document.body.style.overflow='hidden';}},
  close(id){const m=document.getElementById(id);if(m){m.classList.remove('modal-active');document.body.style.overflow='';}},
  closeAll(){document.querySelectorAll('.modal.modal-active').forEach(m=>{m.classList.remove('modal-active');});document.body.style.overflow='';}
};
document.addEventListener('click',e=>{if(e.target.classList.contains('modal'))Modal.closeAll();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')Modal.closeAll();});

// --- DATES ---
const D = {
  fmt(s,style='medium'){
    if(!s)return '—';
    const opts={short:{month:'short',day:'numeric',year:'numeric'},medium:{month:'long',day:'numeric',year:'numeric'}};
    return new Date(s).toLocaleDateString('en-US',opts[style]||opts.medium);
  },
  daysUntil(s){if(!s)return null;const n=new Date();n.setHours(0,0,0,0);return Math.round((new Date(s)-n)/86400000);},
  isExpired(s){return this.daysUntil(s)<0;},
  isExpiringSoon(s,d=7){const x=this.daysUntil(s);return x!==null&&x>=0&&x<=d;},
  addMonths(s,m){const d=new Date(s);d.setMonth(d.getMonth()+m);return d.toISOString().split('T')[0];},
  today(){return new Date().toISOString().split('T')[0];}
};

// --- SUBSCRIPTION ---
const Sub = {
  status(exp){
    if(!exp)return{label:'Unknown',cls:'badge-gray'};
    const d=D.daysUntil(exp);
    if(d<0)return{label:'Expired',cls:'badge-red'};
    if(d<=7)return{label:`Expires in ${d}d`,cls:'badge-orange'};
    if(d<=30)return{label:'Expiring Soon',cls:'badge-yellow'};
    return{label:'Active',cls:'badge-green'};
  },
  months(plan){return{monthly:1,quarterly:3,biannual:6,annual:12}[plan]||1;},
  expiry(start,plan){return D.addMonths(start,this.months(plan));}
};

// --- ID GEN ---
const IDGen={membership(){const y=new Date().getFullYear().toString().slice(-2);return`FD-${y}-${Math.floor(10000+Math.random()*90000)}`;}}

// --- EXPORT ---
const Exporter = {
  toCSV(members){
    const h=['Membership ID','Full Name','Email','Phone','Gender','DOB','Plan','Start Date','Expiry','Payment','Date Joined'];
    const rows=members.map(m=>[m.membershipId,m.fullName,m.email,m.phone,m.gender,m.dob,m.subscriptionPlan,m.subscriptionStart,m.subscriptionExpiry,m.paymentStatus,m.dateJoined].map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(','));
    const csv=[h.join(','),...rows].join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    a.download=`members-${D.today()}.csv`;a.click();Toast.success('Exported to CSV');
  },
  toPDF(m){
    const st=Sub.status(m.subscriptionExpiry);
    const w=window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>${m.fullName}</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#1a1a2e}h1{color:#6c63ff;margin-bottom:4px}.meta{color:#666;font-size:13px;margin-bottom:20px}table{width:100%;border-collapse:collapse}td{padding:9px 8px;border-bottom:1px solid #eee;font-size:13px}td:first-child{font-weight:bold;color:#444;width:170px}.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:bold}.g{background:#d4edda;color:#155724}.r{background:#f8d7da;color:#721c24}.o{background:#ffe5d0;color:#c05200}.logo{font-size:20px;font-weight:900;color:#6c63ff;margin-bottom:12px}</style></head><body>
    <div class="logo">🏋️ Fitness Dash</div><h1>${m.fullName}</h1>
    <div class="meta">ID: ${m.membershipId} · Joined: ${D.fmt(m.dateJoined)}</div>
    ${m.profileImage?`<img src="${m.profileImage}" style="width:75px;height:75px;border-radius:50%;object-fit:cover;border:3px solid #6c63ff;margin-bottom:16px">`:''}
    <table>
    <tr><td>Email</td><td>${m.email||'—'}</td></tr><tr><td>Phone</td><td>${m.phone||'—'}</td></tr>
    <tr><td>Gender</td><td>${m.gender||'—'}</td></tr><tr><td>Date of Birth</td><td>${D.fmt(m.dob)}</td></tr>
    <tr><td>Address</td><td>${m.address||'—'}</td></tr><tr><td>Emergency Contact</td><td>${m.emergencyContact||'—'}</td></tr>
    <tr><td>Plan</td><td style="text-transform:capitalize">${m.subscriptionPlan||'—'}</td></tr>
    <tr><td>Start Date</td><td>${D.fmt(m.subscriptionStart)}</td></tr><tr><td>Expiry</td><td>${D.fmt(m.subscriptionExpiry)}</td></tr>
    <tr><td>Status</td><td><span class="badge ${st.cls==='badge-green'?'g':st.cls==='badge-red'?'r':'o'}">${st.label}</span></td></tr>
    <tr><td>Payment</td><td style="text-transform:capitalize">${m.paymentStatus||'—'}</td></tr>
    <tr><td>Notes</td><td>${m.notes||'—'}</td></tr>
    </table><p style="margin-top:36px;font-size:11px;color:#999">Printed from Fitness Dash · ${new Date().toLocaleString()}</p>
    </body></html>`);
    w.document.close();w.print();
  }
};

// --- THEME ---
const Theme = {
  init(){
    const s=localStorage.getItem('fd-theme')||'dark';
    document.documentElement.setAttribute('data-theme',s);
    const b=document.getElementById('theme-toggle');
    if(b)b.textContent=s==='dark'?'☀️':'🌙';
  },
  toggle(){
    const c=document.documentElement.getAttribute('data-theme');
    const n=c==='dark'?'light':'dark';
    document.documentElement.setAttribute('data-theme',n);
    localStorage.setItem('fd-theme',n);
    const b=document.getElementById('theme-toggle');
    if(b)b.textContent=n==='dark'?'☀️':'🌙';
  }
};

// --- ACTIVE SIDEBAR ---
function setActiveSidebarLink(){
  const cur=window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-link').forEach(l=>{
    l.classList.toggle('active',l.getAttribute('href')?.split('/').pop()===cur);
  });
}

// --- AUTH GUARD ---
function requireAuth(cb){
  const u=LocalDB.auth.current();
  if(!u){window.location.href='index.html';return;}
  if(cb)cb(u);
}

// --- INITIALS ---
function initials(name){return(name||'?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();}
