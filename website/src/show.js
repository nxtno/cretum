// Cretum for BlackBerry 10, made by nxtno. MIT license.
// The app shows itself: a marked finger taps through menu, Pockets and the Sunday routine. It uses the same touches as a
// visitor, so what it shows is the real app. The scenes of the page (story.js) use the same finger. As soon as somebody touches the phone, it stops and leaves the phone to them.
var show = (function () {
  var run = 0, on = false, mark = div('mark', page), told = null;
  mark.style.display = 'none';
  function word(de) { return Logic.text(de, device.lang); }
  // the last visible control with that text, on the topmost layer
  function find(text) {
    var layers = screen.querySelectorAll(':scope > .layer'), root = layers[layers.length - 1] || screen, all = root.querySelectorAll('div'), i, hit = null;
    for (i = 0; i < all.length; i++) { if (!all[i].children.length && all[i].textContent === text && all[i].getBoundingClientRect().width) { hit = all[i]; } }
    return hit;
  }
  function field(n) { var layers = screen.querySelectorAll(':scope > .layer'), all = [].filter.call(layers[layers.length - 1].querySelectorAll('input'), function (e) { return e.getBoundingClientRect().width; }); return all[n < 0 ? all.length + n : n]; }
  function middle(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function point(x, y) { var r = screen.getBoundingClientRect(); return { x: r.left + x * r.width / 1440, y: r.top + y * r.height / 1440 }; }
  function put(p) { var r = page.getBoundingClientRect(), k = r.width / 1696; mark.style.left = (p.x - r.left) / k + 'px'; mark.style.top = (p.y - r.top) / k + 'px'; }
  // plays a list of steps with the marked finger until the next one begins. make gets the kinds of steps there are.
  function play(make, x, y) {
    var id = ++run;
    mark.style.display = ''; mark.className = 'mark'; put(point(x || 720, y || 900));
    function wait(ms) { return new Promise(function (go, stop) { setTimeout(function () { if (id === run) { digits(); go(); } else { stop(show); } }, ms); }); }
    function press(e, where) {   // move there, press, let go
      if (!e && !where) { return Promise.reject(new Error('the show does not find its next step')); }
      var target = e;
      put(where || middle(e));
      return wait(650).then(function () {
        var p = where || middle(target), own = target && above(target, function (o) { return o.$tap || o.$input; });
        put(p); mark.classList.add('press');
        return wait(260).then(function () {
          mark.classList.remove('press');
          if (own && own.$input) { focusOn(own); } else if (own && own.$tap) { own.$tap.tapped({}); }
          flush();
          return wait(750);
        });
      });
    }
    function tap(de) { return function () { return press(find(word(de))); }; }
    function look(ms) { return function () { return wait(ms); }; }
    // icons without a text: the control that lies at this place
    function icon(x, y) { return function () { var p = point(x, y), all = [].filter.call(screen.querySelectorAll('.stage *'), function (e) { var r = e.getBoundingClientRect(); return e.$o && e.$o.$tap && r.width && r.left <= p.x && r.right >= p.x && r.top <= p.y && r.bottom >= p.y; }); return press(all[all.length - 1]); }; }
    function write(text, finish) {   // on the drawn keys and the row of digits, \n is Enter. finish: runs just before Enter
      return function () {
        digits();
        return text.split('').reduce(function (before, c) {
          return before.then(function () { if (c === '\n') { return wait(320).then(finish); } }).then(function () {
            var e = /[0-9.,-]/.test(c) ? [].filter.call(numbers.children, function (d) { return d.textContent === c; })[0] : document.getElementById('key-' + ({ ' ': 'space', '\n': 'enter' }[c] || c));
            mark.classList.add('quick'); put(middle(e));
            return wait(210).then(function () { mark.classList.add('press'); e.classList.add('down'); return wait(130); }).then(function () { e.classList.remove('down'); mark.classList.remove('press'); type(c); flush(); return wait(60); });
          });
        }, Promise.resolve()).then(function () { return wait(500); }).then(function () { mark.classList.remove('quick'); });
      };
    }
    function type(c) { var e = typing(); if (e && c === '\n') { focused.$submit(); } else if (e) { insert(e, c); } }
    function scroll(by) {
      return function () {
        var l = screen.querySelectorAll(':scope > .layer'), box = [].filter.call((l[l.length - 1] || screen).querySelectorAll('.scroll'), function (e) { return e.scrollHeight > e.clientHeight + 4; })[0], from, n = 0;
        if (!box) { return wait(0); }
        from = box.scrollTop; put(point(1150, 950));
        return wait(600).then(function () { mark.classList.add('press', 'drag'); return step(); });
        function step() { n++; box.scrollTop = from + by * n / 24; put(point(1150, 950 - Math.min(by, box.scrollHeight - box.clientHeight - from) * n / 24)); return wait(20).then(n < 24 ? step : function () { mark.classList.remove('press', 'drag'); return wait(700); }); }
      };
    }
    function answer(row, de) { return function () { var all = [].filter.call(screen.querySelectorAll('.sheet .label'), function (e) { return e.textContent === word(de) && e.getBoundingClientRect().width; }); return all[row] ? press(all[row]) : wait(0); }; }
    return make({ tap: tap, touch: function (text) { return function () { return press(find(text)); }; }, look: look, icon: icon, write: write, scroll: scroll, answer: answer, press: press, field: field }).reduce(function (before, step) { return before.then(step); }, wait(300)).catch(function (e) { if (e !== show) { problem(e); } return Promise.reject(e); });
  }
  function start() {
    var id;
    launch(device.lang); on = true;
    play(function (s) { var look = s.look, icon = s.icon, tap = s.tap, press = s.press, write = s.write, scroll = s.scroll, answer = s.answer; return [look(1600),
      // Pockets
      icon(60, 1370), tap('Pockets'), look(1300), tap('Alltag'), look(1800), icon(60, 1370), look(400),
      // the Sunday routine
      icon(60, 1370), tap('Sonntag'), look(1000), tap('Routine starten'), look(900), tap('Alle leeren Tage'), look(700), tap('Weiter'), look(1000), tap('Weiter'),
      function () { return press(field(0)); }, write('715'), tap('Weiter'), look(900), scroll(500), look(700), tap('Weiter'),
      answer(0, 'Ja'), answer(1, 'Nein'), answer(2, 'Ja'), look(500), tap('Weiter'), look(700), scroll(700),
      function () { return press(field(-1)); }, write(device.lang === 'de' ? 'kaffee von zuhause' : 'coffee from home'), tap('Fertig'), look(2200),
      // back, the task is done
      icon(60, 1370), tap('Übersicht'), look(3200)]; }).then(start, function () { if (id === run) { stop(); } });
    id = run; tell();
  }
  function stop() { run++; on = false; mark.style.display = 'none'; [].forEach.call(frame.querySelectorAll('.down'), function (e) { e.classList.remove('down'); }); digits(); tell(); }
  function tell() { if (told) { told(on); } }
  page.addEventListener('pointerdown', function (ev) { if (on && ev.isTrusted) { stop(); } }, true);
  document.addEventListener('keydown', function (ev) { if (on && ev.isTrusted && !ev.target.closest('.do')) { stop(); } }, true);
  return { start: start, stop: stop, play: play, get on() { return on; }, set told(f) { told = f; tell(); } };
})();
(function () {
  var b = document.getElementById('do-show');
  if (b) { show.told = function (on) { b.setAttribute('aria-pressed', on); b.textContent = b.getAttribute((on ? 'data-stop-' : 'data-start-') + document.documentElement.lang); }; b.addEventListener('click', function () { if (show.on) { show.stop(); } else { show.start(); } }); }
  window.cretum.show = show;
})();
