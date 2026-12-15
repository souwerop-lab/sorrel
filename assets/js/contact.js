/* Форма контакта: проверка полей и состояние «готово». Ничего не отправляется (демо). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var f = $('#ct'); if (!f) return;
  var R = { name: [function (v) { return v.trim().length > 1; }, 'Enter your name.'], email: [function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, 'Enter an email like name@example.com.'], topic: [function (v) { return v !== ''; }, 'Choose a topic.'], msg: [function (v) { return v.trim().length >= 10; }, 'Write at least 10 characters.'] };
  function check(el) { var ok = R[el.name][0](el.value), fl = el.closest('.field'); fl.classList.toggle('bad', !ok); $('.err', fl).textContent = ok ? '' : R[el.name][1]; el.setAttribute('aria-invalid', ok ? 'false' : 'true'); return ok; }
  $$('[data-v]', f).forEach(function (el) { el.addEventListener('blur', function () { if (el.value) check(el); }); el.addEventListener('input', function () { if (el.closest('.field').classList.contains('bad')) check(el); }); });
  f.addEventListener('submit', function (e) { e.preventDefault(); var bad = $$('[data-v]', f).filter(function (el) { return !check(el); }); if (bad.length) { bad[0].focus(); return; } $('#ct-wrap').hidden = true; $('#ct-ok').hidden = false; $('#ct-ok h2').focus(); });
  $('#ct-again').addEventListener('click', function () { f.reset(); $('#ct-ok').hidden = true; $('#ct-wrap').hidden = false; $('input', f).focus(); });
})();
