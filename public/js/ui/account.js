// MANGOs account chip: "Log in with MANGOs" or the signed-in name + avatar. Talks only to /api/mangos/* (the token never reaches the page).
(() => {
  const el = document.getElementById('account');
  if (!el) return;
  const draw = (user) => {
    el.textContent = '';
    if (user) {
      if (user.avatar) { const i = document.createElement('img'); i.src = user.avatar; i.alt = ''; el.appendChild(i); }
      const n = document.createElement('span'); n.textContent = user.name; el.appendChild(n);
      const b = document.createElement('button'); b.textContent = 'Log out';
      b.onclick = async () => { await fetch('/api/mangos/logout', { method: 'POST' }).catch(() => {}); draw(null); };
      el.appendChild(b);
    } else {
      const a = document.createElement('a'); a.href = '/api/mangos/login'; a.textContent = 'Log in with MANGOs'; el.appendChild(a);
    }
    el.hidden = false;
  };
  fetch('/api/mangos/me', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.configured) draw(d.user); })   // no backend (local server.py) or not configured: stay hidden
    .catch(() => {});
})();
