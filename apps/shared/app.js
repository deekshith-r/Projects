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

/* Responsive canvases. A canvas marked data-fit gets a narrower drawing width on small screens
   (its drawing code scales with canvas.width), so labels stay readable instead of shrinking. */
(function () {
  var cs = document.querySelectorAll('canvas[data-fit]');
  if (!cs.length) return;
  var est = Math.max(260, Math.min(window.innerWidth, document.documentElement.clientWidth) * 0.94 - 34);
  cs.forEach(function (c) {
    var w0 = c.width, shown = c.getBoundingClientRect().width || est;
    if (shown >= w0 * 0.8) return;
    var min = +c.dataset.min || 320;
    c.width = Math.round(Math.min(w0, Math.max(min, shown * 1.15)));
  });
})();
