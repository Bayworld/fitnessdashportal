// ============================================================
// FITNESS DASH — LAYOUT (Sidebar + Topbar)
// ============================================================
const Layout = {
  render(options={}){
    const {title='Dashboard',user=null}=options;
    const ini=initials(user?.displayName||user?.email||'U');
    const nav=[
      {href:'dashboard.html',icon:'📊',label:'Dashboard',sec:'main'},
      {href:'members.html',icon:'👥',label:'Members',sec:'main'},
      {href:'add-member.html',icon:'➕',label:'Add Member',sec:'main'},
      {href:'analytics.html',icon:'📈',label:'Analytics',sec:'reports'},
      {href:'settings.html',icon:'⚙️',label:'Settings',sec:'system'},
    ];
    const navHTML=sec=>nav.filter(n=>n.sec===sec).map(n=>`<a href="${n.href}" class="sidebar-link"><span class="link-icon">${n.icon}</span><span>${n.label}</span></a>`).join('');

    document.body.insertAdjacentHTML('afterbegin',`
<div class="app-shell">
  <div class="sidebar-overlay" id="sidebar-overlay" onclick="Layout.close()"></div>
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-logo">
      <div class="sidebar-logo-icon">🏋️</div>
      <div class="sidebar-logo-text">Fitness<span>Dash</span></div>
    </div>
    <nav class="sidebar-nav">
      <div class="sidebar-section"><div class="sidebar-section-label">Main</div>${navHTML('main')}</div>
      <div class="sidebar-section"><div class="sidebar-section-label">Reports</div>${navHTML('reports')}</div>
      <div class="sidebar-section"><div class="sidebar-section-label">System</div>${navHTML('system')}</div>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user" onclick="LocalDB.auth.logout()">
        <div class="sidebar-avatar">${ini}</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">${user?.displayName||'User'}</div>
          <div class="sidebar-user-role">${user?.role==='admin'?'🔑 Admin':'📋 Secretary'}</div>
        </div>
        <span class="sidebar-logout-icon">↩</span>
      </div>
    </div>
  </aside>
  <div class="main-content">
    <header class="topbar">
      <button class="topbar-hamburger" id="hamburger-btn" onclick="Layout.open()">☰</button>
      <div class="topbar-title">${title}</div>
      <div class="topbar-actions">
        <button class="topbar-btn" id="theme-toggle" onclick="Theme.toggle()" title="Toggle theme">☀️</button>
      </div>
    </header>
    <div class="page-content" id="page-content">`);

    document.body.insertAdjacentHTML('beforeend',`</div></div></div>`);
    setActiveSidebarLink();
    Theme.init();
  },
  open(){
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-overlay').classList.add('active');
    document.body.style.overflow='hidden';
  },
  close(){
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('active');
    document.body.style.overflow='';
  }
};
