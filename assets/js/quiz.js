/* Подбор ухода: 5 вопросов -> рутина утро/вечер -> «в корзину всё». */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = window.SORREL, U = window.SorrelUtil, C = window.SorrelCart, P = U.P, money = U.money;
  var Q = [
    { k: 'type', t: 'How does your skin feel by midday?', h: 'Think of a normal day, bare skin, no products since the morning.', o: [['dry', 'Tight or a little flaky', 'Dry'], ['oily', 'Shiny all over', 'Oily'], ['combination', 'Shiny in the T-zone, fine elsewhere', 'Combination'], ['normal', 'Comfortable, nothing to report', 'Normal'], ['sensitive', 'Easily stung, warm or red', 'Sensitive']] },
    { k: 'goal', t: 'What would you most like to change?', h: 'Pick the one that bothers you most. You can retake the quiz any time.', o: [['hydration', 'Skin feels tight and dull', 'Hydration'], ['shine', 'Shine and visible pores', 'Shine and pores'], ['tone', 'Uneven tone, no glow', 'Uneven tone'], ['texture', 'Rough texture and fine lines', 'Texture'], ['calm', 'Skin reacts easily and needs comfort', 'Comfort']] },
    { k: 'size', t: 'How many steps do you want?', h: 'More steps is not better. Most people stay with the short version.', o: [['simple', 'Short: cleanse, moisturize, protect', '3 steps'], ['full', 'Full: add a serum or treatment', '4 to 5 steps']] },
    { k: 'night', t: 'Do you want a night treatment?', h: 'Night Retinal works on the look of texture and fine lines. It is not for pregnancy, breastfeeding or irritated skin.', o: [['yes', 'Yes, add a retinal for evenings', 'Night Retinal'], ['no', 'Not now', 'Skip']] },
    { k: 'spf', t: 'Do you already wear sunscreen every morning?', h: 'Daily SPF protects skin from UV and keeps every other step working. If you have one you like, keep it.', o: [['yes', 'Yes, I have one', 'Skip ours'], ['no', 'No, add one to my routine', 'Mineral SPF 50']] }
  ];
  var root = $('#quiz'); if (!root) return;
  var ans = {}, step = 0;
  var LAB = { type: 'Skin type', goal: 'Main goal', size: 'Routine size', night: 'Night treatment', spf: 'Sunscreen' };
  function ansText(k) { var q = Q.filter(function (x) { return x.k === k; })[0], o = q.o.filter(function (x) { return x[0] === ans[k]; })[0]; return o ? o[2] : ''; }
  function qhtml() {
    var q = Q[step];
    root.innerHTML = '<div class="qbar" aria-hidden="true">' + Q.map(function (_, i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="qwrap"><form class="q" novalidate><p class="q-step">Question ' + (step + 1) + ' of ' + Q.length + '</p><h1 tabindex="-1" id="qh">' + q.t + '</h1><p>' + q.h + '</p>' +
      '<fieldset class="opts" style="border:0;padding:0;margin:28px 0"><legend class="vh">' + q.t + '</legend>' + q.o.map(function (o, i) {
        return '<label class="opt"><input type="radio" name="a" value="' + o[0] + '"' + (ans[q.k] === o[0] ? ' checked' : '') + '><span>' + o[1] + '<small>' + o[2] + '</small></span></label>';
      }).join('') + '</fieldset><div class="q-nav">' + (step ? '<button class="btn btn--line" type="button" id="qb">Back</button>' : '') +
      '<button class="btn" type="submit" id="qn"' + (ans[q.k] ? '' : ' disabled') + '>' + (step === Q.length - 1 ? 'See my routine' : 'Next') + '</button></div></form><aside class="qside" aria-label="Your answers so far"><h2>Your skin so far</h2><dl>' + Q.map(function (x) { return '<dt>' + LAB[x.k] + '</dt><dd data-k="' + x.k + '">' + ansText(x.k) + '</dd>'; }).join('') + '</dl></aside></div>';
    var f = $('form', root), nb = $('#qn');
    $$('input', f).forEach(function (i) { i.addEventListener('change', function () { ans[q.k] = i.value; nb.disabled = false; var d = $('[data-k=' + q.k + ']', root); if (d) d.textContent = ansText(q.k); }); });
    if ($('#qb')) $('#qb').addEventListener('click', function () { step--; qhtml(); focusH(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); if (!ans[q.k]) return; if (step < Q.length - 1) { step++; qhtml(); focusH(); } else { done(); } });
  }
  function focusH() { var h = $('#qh'); if (h) h.focus({ preventScroll: true }); scrollTo({ top: 0 }); }

  function build(a) {
    var dry = a.type === 'dry' || a.type === 'sensitive';
    var cleanser = dry ? 'milk-cleanser' : 'gel-cleanser';
    var moist = (a.type === 'oily' || a.type === 'combination' || (a.type === 'normal' && (a.goal === 'shine'))) ? 'gel-moisturizer' : 'barrier-cream';
    if (a.type === 'normal' && a.goal === 'texture') moist = 'gel-moisturizer';
    var amStep = { hydration: 'hydration', shine: 'niacinamide', tone: 'vitamin-c', texture: 'niacinamide', calm: 'hydration' }[a.goal];
    if (a.type === 'sensitive' && amStep === 'vitamin-c') amStep = 'hydration';
    if (a.type === 'sensitive' && amStep === 'niacinamide') amStep = 'hydration';
    if (a.type === 'dry' && amStep === 'niacinamide') amStep = 'hydration';
    var why = {
      'milk-cleanser': 'Cleans without foam. Leaves lipids behind so skin does not feel tight.',
      'gel-cleanser': 'Low-foam gel that lifts oil and sunscreen without stripping.',
      'hydration': 'Three weights of hyaluronic acid on damp skin. Works under any moisturizer.',
      'niacinamide': 'Evens the look of tone and helps shine stay calmer through the day.',
      'vitamin-c': 'Stable vitamin C for a brighter look. Morning only, under SPF.',
      'gel-moisturizer': 'Oil-free gel that sits well under sunscreen.',
      'barrier-cream': 'Ceramides and cholesterol for skin that feels exposed.',
      'spf': 'Mineral filter for daily UV. Reapply every two hours in the sun. One shade, best on light to medium skin.',
      'retinal': 'Start two nights a week and build up. Not for pregnancy or breastfeeding.',
      'toner': 'A gentle PHA exfoliant, 2 to 3 nights a week.'
    };
    var am = [['Cleanse', cleanser]], pm = [['Cleanse', cleanser]], notes = [];
    if (a.size === 'full') am.push(['Treat', amStep]);
    am.push(['Moisturize', moist]);
    if (a.spf === 'no') am.push(['Protect', 'spf']);
    var night = a.night === 'yes';
    if (night && a.type === 'sensitive') { night = false; notes.push('We left out Night Retinal because you said your skin reacts easily. Revisit it once your skin feels steady.'); }
    if (night) pm.push(['Treat', 'retinal']);
    else if (a.size === 'full') { if (a.goal === 'texture' && a.type !== 'sensitive') { pm.push(['Treat', 'toner']); notes.push('Smoothing Toner: use it two to three nights a week, not every night. Wear sunscreen the next morning.'); } else pm.push(['Treat', a.goal === 'shine' && !dry ? 'niacinamide' : 'hydration']); }
    pm.push(['Moisturize', moist]);
    if (night) notes.push('Night Retinal: start with two nights a week. Do not use it on the same night as the Smoothing Toner. Not for pregnancy or breastfeeding.');
    var seen = {}; am.concat(pm).forEach(function (s) { seen[s[1]] = 1; });
    return { am: am, pm: pm, ids: Object.keys(seen), why: why, notes: notes };
  }
  function row(s, why) {
    var p = P[s[1]];
    return '<li class="rstep"><img src="' + U.img(p.id, 400) + '" alt="" width="84" height="84"><div><small>' + s[0] + '</small><h3><a href="product-' + p.id + '.html">' + p.name + '</a></h3><p>' + why[p.id] + '</p></div><span class="price">' + money(p.price) + '</span></li>';
  }
  function done() {
    var r = build(ans), total = r.ids.reduce(function (a, id) { return a + P[id].price; }, 0);
    var tl = { dry: 'dry', oily: 'oily', combination: 'combination', normal: 'normal', sensitive: 'sensitive' }[ans.type];
    var goal = { hydration: 'hydration', shine: 'shine and pores', tone: 'even tone', texture: 'texture', calm: 'comfort' }[ans.goal];
    try { history.replaceState(null, '', '#r=' + ['type', 'goal', 'size', 'night', 'spf'].map(function (k) { return ans[k]; }).join('.')); } catch (e) {}
    var covered = r.ids.some(function (id) { return P[id].goals.indexOf(ans.goal) > -1; });
    if (!covered) r.notes.push('None of our products is built for ' + goal + ' on ' + tl + ' skin. This routine keeps your skin comfortable and protected; the <a href="ingredients.html">ingredient guide</a> explains what each step does.');
    var sug = ''; D.sets.forEach(function (s) { if (!sug && s.items.every(function (i) { return r.ids.indexOf(i) > -1; })) { var full = s.items.reduce(function (a, i) { return a + P[i].price; }, 0); sug = '<p class="rnote">Your routine includes everything in <a href="sets.html#' + s.id + '">' + s.name + '</a>: buy it as a set and save ' + money(full - s.price) + '.</p>'; } });
    root.innerHTML = '<div class="res"><h1 tabindex="-1" id="qh">Your routine</h1><p class="res-sum">For ' + tl + ' skin' + (covered ? ', working on ' + goal : '') + ': ' + r.ids.length + ' products, ' + (ans.size === 'simple' ? 'kept short' : 'with a treatment step') + '. Everything is fragrance-free.</p>' +
      '<div class="res-grid"><section class="rtime"><h2>Morning</h2><ul>' + r.am.map(function (s) { return row(s, r.why); }).join('') + '</ul></section>' +
      '<section class="rtime"><h2>Evening</h2><ul>' + r.pm.map(function (s) { return row(s, r.why); }).join('') + '</ul>' + r.notes.map(function (n) { return '<p class="rnote">' + n + '</p>'; }).join('') + sug + '</section></div>' +
      '<p><button class="btn btn--line" type="button" id="qr">Start over</button></p></div>' +
      '<div class="rbar"><div class="rbar-in"><div><b>' + money(total) + '</b><small>' + r.ids.length + ' products' + (total >= 50 ? ', free shipping' : ', free shipping from $50') + '</small></div><button class="btn" type="button" id="qadd">Add all to bag</button></div></div>';
    focusH();
    $('#qr').addEventListener('click', function () { ans = {}; step = 0; history.replaceState(null, '', location.pathname); qhtml(); focusH(); });
    $('#qadd').addEventListener('click', function () { C.addMany(r.ids); window.SorrelOpenCart(); });
  }
  var m = /r=([^&]+)/.exec(location.hash);
  if (m) { var v = m[1].split('.'); var ok = v.length === 5 && Q.every(function (x, i) { return x.o.some(function (o) { return o[0] === v[i]; }); }); if (ok) { ['type', 'goal', 'size', 'night', 'spf'].forEach(function (k, i) { ans[k] = v[i]; }); done(); return; } }
  qhtml();
})();
window.addEventListener('hashchange', function () { location.reload(); });
