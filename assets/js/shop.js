/* Каталог: фильтры (тип кожи, задача, категория, область) и сортировка. Состояние в адресе. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var grid = $('#grid'); if (!grid) return;
  var tiles = $$('.tile', grid), st = { area: '', type: '', goal: '', cat: '', sort: 'featured' };
  var q = new URLSearchParams(location.search);
  ['area', 'type', 'goal', 'cat', 'sort'].forEach(function (k) { var v = q.get(k); if (!v) return; if (k === 'sort' ? ['featured', 'low', 'high', 'name'].indexOf(v) > -1 : $$('.chip[data-f=' + k + '][data-v="' + v + '"]').length) st[k] = v; });
  var orig = tiles.slice();
  function apply(push) {
    var n = 0;
    tiles.forEach(function (t) {
      var ok = (!st.area || t.dataset.area === st.area) && (!st.type || t.dataset.types.split(' ').indexOf(st.type) > -1) &&
        (!st.goal || t.dataset.goals.split(' ').indexOf(st.goal) > -1) && (!st.cat || t.dataset.cat === st.cat);
      t.hidden = !ok; if (ok) n++;
    });
    var order = orig.slice();
    if (st.sort === 'low') order.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
    if (st.sort === 'high') order.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
    if (st.sort === 'name') order.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name); });
    order.forEach(function (t) { grid.appendChild(t); });
    var e = $('#empty'); e.hidden = n > 0; grid.appendChild(e);
    $('#count').textContent = n + (n === 1 ? ' product' : ' products');
    $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', st[c.dataset.f] === c.dataset.v ? 'true' : 'false'); });
    $('#sort').value = st.sort;
    var any = st.area || st.type || st.goal || st.cat; var r = $('#reset'); if (r) r.hidden = !any;
    var p = new URLSearchParams(); Object.keys(st).forEach(function (k) { if (st[k] && !(k === 'sort' && st[k] === 'featured')) p.set(k, st[k]); });
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    var lab = $('#fcount'); if (lab) { var c = ['area', 'type', 'goal', 'cat'].filter(function (k) { return st[k]; }).length; lab.textContent = c ? c + ' selected' : ''; }
  }
  $$('.chip').forEach(function (c) { c.addEventListener('click', function () { st[c.dataset.f] = st[c.dataset.f] === c.dataset.v ? '' : c.dataset.v; apply(); }); });
  $('#sort').addEventListener('change', function (e) { st.sort = e.target.value; apply(); });
  $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { st.area = st.type = st.goal = st.cat = ''; apply(); }); });
  var fl = $('.filters'); if (fl) { fl.open = innerWidth >= 960; addEventListener('resize', function () { if (innerWidth >= 960) fl.open = true; }); }
  apply();
})();
