/* Shared helpers: theme toggle with circular reveal, toast, storage. */
(function () {
  var root = document.documentElement;
  function setTheme(t) { root.dataset.theme = t; try { localStorage.setItem('dr-theme', t); } catch (e) {} document.dispatchEvent(new CustomEvent('themechange', { detail: t })); }
  window.DR = {
    theme: function () { return root.dataset.theme === 'light' ? 'light' : 'dark'; },
    toast: function (msg) {
      var t = document.querySelector('.toast');
      if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
      t.textContent = msg; t.classList.add('on'); clearTimeout(t._h);
      t._h = setTimeout(function () { t.classList.remove('on'); }, 2200);
    },
    load: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    save: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    css: function (name) { return getComputedStyle(root).getPropertyValue(name).trim(); },
    download: function (name, text, type) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
      a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.theme-btn'); if (!b) return;
    var next = DR.theme() === 'light' ? 'dark' : 'light';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { setTheme(next); return; }
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { setTheme(next); }).ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
    });
  });
})();
