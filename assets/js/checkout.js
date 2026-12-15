/* Оформление: сводка корзины, доставка, проверка полей, подтверждение. Оплаты нет (демо). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var C = window.SorrelCart, U = window.SorrelUtil, money = U.money, D = window.SORREL;
  var form = $('#co-form'); if (!form) return;
  function shipKind() { return ($('input[name=ship]:checked') || {}).value || 'standard'; }
  function sum() {
    var ls = C.lines(), box = $('#co-lines');
    if (!ls.length) { $('#co-wrap').hidden = true; $('#co-empty').hidden = false; return; }
    $('#co-wrap').hidden = false; $('#co-empty').hidden = true;
    box.innerHTML = ls.map(function (l) { var i = C.info(l); return '<div class="cl"><img src="' + i.img + '" alt="" width="60" height="60"><div><div class="cl-name">' + i.name + '</div><div class="cl-sub">' + i.sub + ' · Qty ' + l.q + '</div></div><div class="cl-end"><span>' + money(i.price * l.q) + '</span></div></div>'; }).join('');
    var sk = shipKind(), sh = C.ship(sk);
    $('#co-std').textContent = C.sub() >= D.fees.freeFrom ? 'Free' : money(D.fees.standard);
    $('#co-sums').innerHTML = '<div><span>Subtotal</span><span>' + money(C.sub()) + '</span></div>' + (C.promoOn() ? '<div class="off"><span>Code ' + D.promo.code + '</span><span>−' + money(C.discount()) + '</span></div>' : '') +
      '<div><span>Shipping</span><span>' + (sh ? money(sh) : 'Free') + '</span></div><div class="tot"><span>Total</span><span>' + money(C.after() + sh) + '</span></div>';
    $('#co-code').hidden = C.promoOn(); var t2 = $('#co-tot2'); if (t2) t2.textContent = money(C.after() + sh);
  }
  $$('input[name=ship]').forEach(function (r) { r.addEventListener('change', sum); });
  var cf = $('#co-code'); cf.addEventListener('submit', function (e) { e.preventDefault(); if (C.promo($('input', cf).value)) sum(); else $('.hint', cf).textContent = 'That code is not valid. Try ' + D.promo.code + '.'; });
  var rules = {
    email: [function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, 'Enter an email like name@example.com.'],
    fname: [function (v) { return v.trim().length > 1; }, 'Enter your first name.'],
    lname: [function (v) { return v.trim().length > 1; }, 'Enter your last name.'],
    addr: [function (v) { return v.trim().length > 4; }, 'Enter your street address.'],
    city: [function (v) { return v.trim().length > 1; }, 'Enter your city.'],
    state: [function (v) { return v !== ''; }, 'Choose your state.'],
    zip: [function (v) { return /^\d{5}(-\d{4})?$/.test(v.trim()) && v.trim().slice(0, 5) !== '00000'; }, 'Enter a 5-digit ZIP code, like 78701.'],
    phone: [function (v) { var d = v.replace(/\D/g, ''); return v.trim() === '' || d.length === 10 || (d.length === 11 && d[0] === '1'); }, 'Enter a US phone number with 10 digits, or leave it empty.'],
    card: [function (v) { return v.replace(/\s/g, '').length === 16 && /^\d+$/.test(v.replace(/\s/g, '')); }, 'Enter 16 digits. Demo: use 4242 4242 4242 4242.'],
    exp: [function (v) { var m = /^(\d{2})\s?\/\s?(\d{2})$/.exec(v); if (!m || +m[1] < 1 || +m[1] > 12) return false; var n = new Date(), y = +m[2] + 2000; return y > n.getFullYear() || (y === n.getFullYear() && +m[1] >= n.getMonth() + 1); }, 'Use the format MM / YY, with a date that has not passed.'],
    cvc: [function (v) { return /^\d{3,4}$/.test(v); }, 'Enter the 3 or 4 digit code.']
  };
  function check(el) {
    var r = rules[el.name], f = el.closest('.field'), ok = r[0](el.value);
    f.classList.toggle('bad', !ok); $('.err', f).textContent = ok ? '' : r[1]; el.setAttribute('aria-invalid', ok ? 'false' : 'true'); return ok;
  }
  $$('[data-v]', form).forEach(function (el) { el.addEventListener('blur', function () { if (el.value || el.closest('.field').classList.contains('bad')) check(el); }); el.addEventListener('input', function () { if (el.closest('.field').classList.contains('bad')) check(el); }); });
  $('input[name=card]').addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = v.replace(/(.{4})/g, '$1 ').trim(); });
  $('input[name=exp]').addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('[data-v]', form).filter(function (el) { return !check(el); });
    if (bad.length) { bad[0].focus(); $('#co-err').textContent = bad.length + (bad.length === 1 ? ' field needs' : ' fields need') + ' attention.'; return; }
    $('#co-err').textContent = '';
    var ls = C.lines(), sk = shipKind(), sh = C.ship(sk), total = C.after() + sh, n = 'SOR-' + String(Math.floor(10000 + Math.random() * 89999));
    $('#co-num').textContent = n; $('#co-mail').textContent = $('input[name=email]').value; $('#co-total').textContent = money(total);
    $('#co-eta').textContent = sk === 'express' ? 'Express: arrives in 1 to 2 business days.' : 'Standard: arrives in 3 to 5 business days.';
    $('#co-items').innerHTML = ls.map(function (l) { var i = C.info(l); return '<li><span>' + i.name + ' × ' + l.q + '</span><span>' + money(i.price * l.q) + '</span></li>'; }).join('');
    $('#co-main').hidden = true; $('#co-done').hidden = false; C.clear(); scrollTo({ top: 0 }); $('#co-done h1').focus();
  });
  sum();
})();
