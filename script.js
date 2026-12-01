(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* тема */
  var themeBtn = document.getElementById('themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var THEME_KEY = 'sprint-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему');
    }
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#F4F7FB' : '#0F172A');
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { savedTheme = null; }
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* хранилище недоступно */ }
    });
  }

  /* меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* вкладки услуг */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.setAttribute('tabindex', active ? '0' : '-1');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var idx = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else if (e.key === 'End') idx = tabs.length - 1;
      if (idx !== null) {
        e.preventDefault();
        selectTab(tabs[idx], true);
      }
    });
  });

  /* галерея */
  var spotImg = document.getElementById('spotImg');
  var spotCaption = document.getElementById('spotCaption');
  var spotCount = document.getElementById('spotCount');
  var spotStrip = document.getElementById('spotStrip');
  var thumbs = spotStrip ? Array.prototype.slice.call(spotStrip.querySelectorAll('.thumb')) : [];
  var current = 0;
  var swapTimer = null;

  function showSlide(index, focusThumb) {
    if (!thumbs.length || !spotImg) return;
    current = (index + thumbs.length) % thumbs.length;
    var thumb = thumbs[current];
    var full = thumb.getAttribute('data-full');
    var caption = thumb.getAttribute('data-caption');

    thumbs.forEach(function (t, i) {
      t.setAttribute('aria-current', i === current ? 'true' : 'false');
    });

    spotCaption.textContent = caption;
    spotCount.textContent = (current + 1) + ' / ' + thumbs.length;

    spotImg.classList.add('is-swapping');
    clearTimeout(swapTimer);
    var loader = new Image();
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      spotImg.src = full;
      spotImg.alt = caption;
      swapTimer = setTimeout(function () { spotImg.classList.remove('is-swapping'); }, 30);
    }
    loader.onload = finish;
    loader.onerror = finish;
    loader.src = full;
    setTimeout(finish, 1500);

    if (focusThumb) thumb.focus({ preventScroll: true });
    if (spotStrip.scrollWidth > spotStrip.clientWidth) {
      var left = thumb.offsetLeft - (spotStrip.clientWidth - thumb.offsetWidth) / 2;
      spotStrip.scrollTo({ left: left, behavior: 'smooth' });
    }
  }

  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener('click', function () { showSlide(i, false); });
    thumb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); showSlide(i + 1, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); showSlide(i - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); showSlide(0, true); }
      else if (e.key === 'End') { e.preventDefault(); showSlide(thumbs.length - 1, true); }
    });
  });

  var prev = document.getElementById('spotPrev');
  var next = document.getElementById('spotNext');
  if (prev) prev.addEventListener('click', function () { showSlide(current - 1, false); });
  if (next) next.addEventListener('click', function () { showSlide(current + 1, false); });

  /* форма заявки */
  var form = document.getElementById('leadForm');
  var statusEl = document.getElementById('formStatus');

  function setError(input, errEl, message) {
    errEl.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  if (form) {
    var nameInput = document.getElementById('f-name');
    var phoneInput = document.getElementById('f-phone');
    var carInput = document.getElementById('f-car');
    var msgInput = document.getElementById('f-msg');
    var errName = document.getElementById('err-name');
    var errPhone = document.getElementById('err-phone');

    nameInput.addEventListener('input', function () { setError(nameInput, errName, ''); });
    phoneInput.addEventListener('input', function () { setError(phoneInput, errPhone, ''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      var digits = phone.replace(/\D/g, '');
      var ok = true;

      if (name.length < 2) {
        setError(nameInput, errName, 'Укажите имя, чтобы мы знали, к кому обращаться.');
        ok = false;
      } else {
        setError(nameInput, errName, '');
      }

      if (digits.length < 10) {
        setError(phoneInput, errPhone, 'Введите телефон полностью, не меньше 10 цифр.');
        ok = false;
      } else {
        setError(phoneInput, errPhone, '');
      }

      if (!ok) {
        statusEl.textContent = '';
        (name.length < 2 ? nameInput : phoneInput).focus();
        return;
      }

      var lines = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Автомобиль: ' + (carInput.value.trim() || 'не указан'),
        'Что случилось: ' + (msgInput.value.trim() || 'не указано')
      ];
      var href = 'mailto:asurma72@mail.ru?cc=sprint74@mail.ru' +
        '&subject=' + encodeURIComponent('Заявка на ремонт с сайта') +
        '&body=' + encodeURIComponent(lines.join('\n'));

      statusEl.textContent = 'Открываем почтовую программу с готовым письмом. Если оно не открылось, позвоните: 8 (351) 726-09-09.';
      window.location.href = href;
    });
  }

  /* плавное появление секций */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { observer.observe(el); });
  }
})();
