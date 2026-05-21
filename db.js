// ============================================================
// FITNESS DASH — LOCAL DATABASE (localStorage, no Firebase)
// ============================================================
const LocalDB = (() => {
  const P = 'fd_';
  const getCol = n => { try { return JSON.parse(localStorage.getItem(P+n)||'[]'); } catch { return []; } };
  const saveCol = (n,d) => localStorage.setItem(P+n, JSON.stringify(d));
  const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);

  const members = {
    add(data) {
      const col = getCol('members');
      const doc = {...data, id:uid(), createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()};
      col.unshift(doc); saveCol('members',col); return doc;
    },
    update(id,data) {
      const col = getCol('members'), i = col.findIndex(m=>m.id===id);
      if(i===-1) throw new Error('Member not found');
      col[i] = {...col[i],...data, updatedAt:new Date().toISOString()};
      saveCol('members',col); return col[i];
    },
    remove(id) { saveCol('members', getCol('members').filter(m=>m.id!==id)); },
    getById(id) { return getCol('members').find(m=>m.id===id)||null; },
    getAll() { return getCol('members'); }
  };

  const users = {
    getAll() { return getCol('users'); },
    getById(id) { return getCol('users').find(u=>u.id===id)||null; },
    findByEmail(e) { return getCol('users').find(u=>u.email.toLowerCase()===e.toLowerCase())||null; },
    add(data) {
      const col=getCol('users');
      const doc={...data,id:uid(),createdAt:new Date().toISOString()};
      col.push(doc); saveCol('users',col); return doc;
    },
    update(id,data) {
      const col=getCol('users'), i=col.findIndex(u=>u.id===id);
      if(i!==-1){col[i]={...col[i],...data};saveCol('users',col);}
    },
    remove(id) { saveCol('users',getCol('users').filter(u=>u.id!==id)); }
  };

  const settings = {
    get() { try{return JSON.parse(localStorage.getItem(P+'settings')||'{}');}catch{return {};} },
    save(data) { const c=this.get(); localStorage.setItem(P+'settings',JSON.stringify({...c,...data})); }
  };

  const auth = {
    login(email,password) {
      const u=users.findByEmail(email);
      if(!u) throw new Error('No account found with this email.');
      if(u.password!==btoa(password)) throw new Error('Incorrect password. Please try again.');
      const session={id:u.id,email:u.email,role:u.role,displayName:u.displayName||'User'};
      sessionStorage.setItem('fd_session',JSON.stringify(session)); return session;
    },
    logout() { sessionStorage.removeItem('fd_session'); window.location.href='index.html'; },
    current() { try{return JSON.parse(sessionStorage.getItem('fd_session'));}catch{return null;} },
    isLoggedIn() { return !!this.current(); },
    updateSession(data) {
      const c=this.current(); if(c) sessionStorage.setItem('fd_session',JSON.stringify({...c,...data}));
    }
  };

  // Seed default admin on first run
  if(getCol('users').length===0) {
    users.add({email:'admin@fitnessdash.com',password:btoa('admin123'),displayName:'Admin',role:'admin'});
  }

  return {members,users,settings,auth};
})();
