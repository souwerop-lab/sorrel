/* Sorrel: меню, корзина, мелкие приёмы. Демо: ничего не отправляется. */
(function () {
  'use strict';
  var D = window.SORREL, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); };
  var P = {}; D.products.forEach(function (p) { P[p.id] = p; });
  var S = {}; D.sets.forEach(function (s) { S[s.id] = s; });
  window.SorrelUtil = { money: money, P: P, S: S, img: function (id, w) { return 'assets/img/p-' + id + '-' + (w || 400) + '.webp'; } };

  /* --- меню --- */
  var menu = $('#menu'), mbtn = $('.menu-btn'), lastFocus;
  function openMenu() { lastFocus = document.activeElement; menu.hidden = false; document.body.classList.add('lock'); mbtn.setAttribute('aria-expanded', 'true'); $('.menu-close', menu).focus(); }
  function closeMenu() { menu.hidden = true; document.body.classList.remove('lock'); mbtn.setAttribute('aria-expanded', 'false'); if (lastFocus) lastFocus.focus(); }
  if (menu && mbtn) {
    mbtn.addEventListener('click', openMenu);
    $('.menu-close', menu).addEventListener('click', closeMenu);
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) closeMenu(); });
    window.addEventListener('resize', function () { if (!menu.hidden && innerWidth >= 960) closeMenu(); });
  }

  /* --- шапка поверх первого экрана --- */
  var nav = $('.nav--over');
  if (nav) { var f = function () { nav.classList.toggle('solid', scrollY > 24); }; f(); addEventListener('scroll', f, { passive: true }); }

  /* --- корзина --- */
  var KEY = 'sorrel-bag-v1', PKEY = 'sorrel-promo-v1';
  var load = function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  var lines = load();
  var promoOn = false; try { promoOn = localStorage.getItem(PKEY) === D.promo.code; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) {} }
  function info(l) {
    if (l.k.indexOf('set:') === 0) { var s = S[l.k.slice(4)]; return s && { name: s.name, sub: s.items.length + ' products', price: s.price, img: 'assets/img/set-' + s.id + '-400.webp', href: 'sets.html#' + s.id }; }
    var p = P[l.k]; return p && { name: p.name, sub: p.size, price: p.price, img: window.SorrelUtil.img(p.id, 400), href: 'product-' + p.id + '.html' };
  }
  var Cart = {
    lines: function () { return lines.filter(function (l) { return info(l); }); },
    count: function () { return lines.reduce(function (a, l) { return a + l.q; }, 0); },
    sub: function () { return Cart.lines().reduce(function (a, l) { return a + info(l).price * l.q; }, 0); },
    discount: function () { return promoOn ? Math.round(Cart.sub() * D.promo.rate * 100) / 100 : 0; },
    after: function () { return Cart.sub() - Cart.discount(); },
    ship: function (kind) { if (!Cart.count()) return 0; if (kind === 'express') return D.fees.express; return Cart.sub() >= D.fees.freeFrom ? 0 : D.fees.standard; },
    add: function (k, q) { var l = lines.filter(function (x) { return x.k === k; })[0]; if (l) l.q = Math.min(l.q + (q || 1), 9); else lines.push({ k: k, q: q || 1 }); save(); render(true); },
    addMany: function (ks) { ks.forEach(function (k) { var l = lines.filter(function (x) { return x.k === k; })[0]; if (!l) lines.push({ k: k, q: 1 }); }); save(); render(true); },
    setQ: function (k, q) { lines = lines.filter(function (l) { if (l.k === k) { l.q = q; } return l.q > 0; }); save(); render(); },
    clear: function () { lines = []; promoOn = false; save(); try { localStorage.removeItem(PKEY); } catch (e) {} render(); },
    promo: function (code) { if (String(code).trim().toUpperCase() === D.promo.code) { promoOn = true; try { localStorage.setItem(PKEY, D.promo.code); } catch (e) {} render(); return true; } return false; },
    promoOn: function () { return promoOn; },
    info: info
  };
  window.SorrelCart = Cart;

  var drawer = $('#cart'), scrim = $('#scrim'), cLast;
  function openCart() { cLast = document.activeElement; if (!cLast || cLast === document.body) cLast = $('.bag-btn'); drawer.classList.add('on'); scrim.classList.add('on'); drawer.removeAttribute('inert'); document.body.classList.add('lock'); $('.cart-x', drawer).focus(); }
  function closeCart() { drawer.classList.remove('on'); scrim.classList.remove('on'); drawer.setAttribute('inert', ''); document.body.classList.remove('lock'); var t = (cLast && cLast !== document.body && document.contains(cLast) && cLast.offsetParent) ? cLast : $('.bag-btn'); if (t) t.focus(); }
  window.SorrelOpenCart = openCart;
  function render(bump) {
    var n = Cart.count();
    $$('.bag-btn b').forEach(function (b) { b.textContent = n; });
    if (bump) $$('.bag-btn').forEach(function (b) { b.classList.add('bump'); setTimeout(function () { b.classList.remove('bump'); }, 360); });
    if (!drawer) return;
    var ls = Cart.lines(), list = $('.cart-list', drawer), foot = $('.cart-foot', drawer), ship = $('.cart-ship', drawer);
    if (!ls.length) {
      list.innerHTML = '<div class="cart-empty"><p>Your bag is empty.</p><a class="btn btn--line" href="shop.html">Shop all products</a><br><a class="link" style="display:inline-block;margin-top:16px" href="routine.html">Or build a routine in 5 questions</a></div>';
      foot.hidden = true; ship.hidden = true; return;
    }
    foot.hidden = false; ship.hidden = false;
    list.innerHTML = ls.map(function (l) {
      var i = info(l);
      return '<div class="cl"><img src="' + i.img + '" alt="" width="76" height="76"><div><div class="cl-name"><a href="' + i.href + '">' + i.name + '</a></div><div class="cl-sub">' + i.sub + '</div>' +
        '<div class="qty" role="group" aria-label="Quantity for ' + i.name + '"><button type="button" data-q="' + l.k + '" data-d="-1" aria-label="Decrease quantity of ' + i.name + '">−</button><span aria-live="polite">' + l.q + '</span><button type="button" data-q="' + l.k + '" data-d="1" aria-label="Increase quantity of ' + i.name + '">+</button></div></div>' +
        '<div class="cl-end"><span>' + money(i.price * l.q) + '</span><button type="button" class="cl-rm" data-q="' + l.k + '" data-d="-99">Remove</button></div></div>';
    }).join('');
    var after = Cart.after(), left = D.fees.freeFrom - Cart.sub();
    ship.firstElementChild.textContent = left > 0 ? 'You are ' + money(left) + ' away from free shipping.' : 'Free standard shipping unlocked.';
    $('i span', ship).style.width = Math.min(100, Cart.sub() / D.fees.freeFrom * 100) + '%';
    $('.cart-sum', foot).innerHTML = '<div><span>Subtotal</span><span>' + money(Cart.sub()) + '</span></div>' +
      (promoOn ? '<div class="off"><span>Code ' + D.promo.code + '</span><span>−' + money(Cart.discount()) + '</span></div>' : '') +
      '<div><span>Shipping</span><span>' + (Cart.ship() ? money(Cart.ship()) : 'Free') + '</span></div>' +
      '<div class="tot"><span>Total</span><span>' + money(after + Cart.ship()) + '</span></div>';
    $('.cart-code', foot).hidden = promoOn;
  }
  if (drawer) {
    drawer.setAttribute('inert', '');
    $$('.bag-btn').forEach(function (b) { b.addEventListener('click', openCart); });
    $('.cart-x', drawer).addEventListener('click', closeCart);
    scrim.addEventListener('click', closeCart);
    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('on')) return;
      if (e.key === 'Escape') closeCart();
      if (e.key === 'Tab') { var f = $$('a[href],button:not([disabled]),input', drawer).filter(function (x) { return x.offsetParent; }); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    drawer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (!b) return;
      var l = lines.filter(function (x) { return x.k === b.dataset.q; })[0]; if (!l) return;
      var d = +b.dataset.d; Cart.setQ(l.k, d === -99 ? 0 : Math.min(9, l.q + d));
      if (d === -99 || !lines.length) $('.cart-x', drawer).focus();
    });
    var cf = $('.cart-code', drawer);
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('input', cf).value;
      var ok = Cart.promo(v); if (!ok) { $('.hint', cf).textContent = 'That code is not valid. Try ' + D.promo.code + '.'; }
    });
  }
  var toastT; function toast(msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  window.SorrelToast = toast;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]'); if (!a) return;
    var k = a.dataset.add, q = a.dataset.qty ? +$(a.dataset.qty).textContent : 1;
    Cart.add(k, q); var i = info({ k: k });
    if (a.hasAttribute('data-open')) openCart(); else toast('Added to bag: ' + i.name);
  });
  render();

  /* --- первый экран: появление ленты --- */
  var cats = $('.cats');
  if (cats) {
    var show = function () { cats.classList.add('in'); };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { show(); io.disconnect(); } }, { threshold: .1 }); io.observe(cats); } else show();
    setTimeout(show, 1500);
  }
  /* --- ленты со стрелками --- */
  $$('[data-rail]').forEach(function (w) {
    var r = $('.rail', w);
    $$('[data-dir]', w).forEach(function (b) { b.addEventListener('click', function () { r.scrollBy({ left: +b.dataset.dir * (r.firstElementChild.getBoundingClientRect().width + 16) * 2, behavior: 'smooth' }); }); });
  });
})();

/* Окно открыто: страница под ним заблокирована (html/body {overflow:hidden}), полоса прокрутки исчезает, вёрстка не должна ехать.
   Пока блокировка включена, вместо полосы ставим отступ справа такой же ширины. Следит за class/style у html и body,
   поэтому работает с любым способом блокировки (стиль, класс). Источник: tools/site/scroll-lock-pad.snippet.js (2026-12-14). */
(function () {
  var h = document.documentElement, b, sw = 0, on = false;
  function locked() { return /hidden|clip/.test(getComputedStyle(h).overflowY) || /hidden|clip/.test(getComputedStyle(b).overflowY); }
  function measure() { if (!on) sw = Math.max(0, innerWidth - h.clientWidth); }
  function sync() {
    var l = locked();
    if (l && !on) { on = true; h.style.paddingRight = sw ? sw + 'px' : ''; }
    else if (!l && on) { on = false; h.style.paddingRight = ''; measure(); }
  }
  function start() {
    b = document.body; measure();
    var mo = new MutationObserver(sync), cfg = { attributes: true, attributeFilter: ['class', 'style'] };
    mo.observe(h, cfg); mo.observe(b, cfg);
    addEventListener('resize', measure);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
