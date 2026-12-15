/* Страница товара: галерея, количество, нижняя панель покупки на телефоне. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var thumbs = $$('.pp-thumb'), views = $$('.pp-main > *');
  thumbs.forEach(function (t, i) { t.addEventListener('click', function () { views.forEach(function (v, j) { v.classList.toggle('on', i === j); }); thumbs.forEach(function (x, j) { x.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }); });
  var qn = $('#qn');
  $$('[data-qd]').forEach(function (b) { b.addEventListener('click', function () { qn.textContent = Math.max(1, Math.min(9, +qn.textContent + +b.dataset.qd)); }); });
  var bar = $('.buybar'), main = $('#buy');
  if (bar && main && 'IntersectionObserver' in window) {
    document.body.classList.add('has-buybar');
    new IntersectionObserver(function (en) { bar.classList.toggle('on', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }, { threshold: 0 }).observe(main);
  }
  if (location.hash === '#reviews') { var r = $('#reviews'); if (r) r.scrollIntoView(); }
})();
