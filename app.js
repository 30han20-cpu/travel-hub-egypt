/* TRAVEL HUB EGYPT — interactions */
(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* ---------- mobile nav ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- الخطوة الأولى: اسم الشركة + الباقة → صفحة الدفع ---------- */
  var form = document.getElementById('subForm');
  var company = document.getElementById('companyName');
  var select = document.getElementById('packageSelect');
  var payBtn = document.getElementById('payBtn');
  var hint = document.getElementById('formHint');

  function payLink() {
    var companyName = (company && company.value.trim()) || '';
    var pkg = (select && select.value) || '';
    var url = '/pay?company=' + encodeURIComponent(companyName) + '&pkg=' + encodeURIComponent(pkg);
    return url;
  }

  function refreshPay() {
    if (!payBtn) return;
    var companyName = company ? company.value.trim() : '';
    var pkg = select ? select.value : '';
    payBtn.href = (companyName && pkg) ? payLink() : '/pay';
  }

  if (company) {
    company.addEventListener('input', function () {
      company.classList.remove('invalid');
      refreshPay();
    });
  }
  if (select) {
    select.addEventListener('change', function () {
      select.classList.remove('invalid');
      refreshPay();
    });
  }

  if (payBtn) {
    payBtn.addEventListener('click', function (e) {
      var companyName = company ? company.value.trim() : '';
      var pkg = select ? select.value : '';
      if (!companyName || !pkg) {
        e.preventDefault();
        if (!companyName && company) company.classList.add('invalid');
        if (!pkg && select) select.classList.add('invalid');
        if (hint) hint.textContent = 'اكتب اسم الشركة واختار الباقة الأول عشان تفتح صفحة الدفع.';
        toast('اكتب اسم الشركة واختار الباقة الأول');
        return;
      }
      payBtn.href = payLink();
    });
  }

  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

  Array.prototype.forEach.call(document.querySelectorAll('.pick'), function (btn) {
    btn.addEventListener('click', function () {
      var pkg = btn.getAttribute('data-package');
      if (select && pkg) {
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].value === pkg) {
            select.selectedIndex = i;
            break;
          }
        }
        select.classList.remove('invalid');
        refreshPay();
      }
      var target = document.getElementById('payment');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('اتاختارت باقة ' + pkg + ' — كمّل اسم الشركة');
    });
  });

  refreshPay();

  /* ---------- reveal on scroll ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function inView(el) {
    var r = el.getBoundingClientRect();
    var h = window.innerHeight || document.documentElement.clientHeight;
    return r.top < h * 0.94 && r.bottom > -60;
  }

  function scan() {
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      if (!el.classList.contains('is-visible') && inView(el)) {
        el.classList.add('is-visible');
      }
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      scan();
      ticking = false;
    });
  }

  if (items.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', scan);
    scan();
    setTimeout(scan, 500);
    setTimeout(scan, 1600);
  }
})();

/* ---------- PWA: تثبيت التطبيق + service worker ---------- */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  var bar = document.getElementById('installBar');
  var text = document.getElementById('installText');
  var btn = document.getElementById('installBtn');
  var close = document.getElementById('installClose');
  var deferred = null;

  function show() {
    if (!bar) return;
    bar.classList.add('show');
    document.body.classList.add('has-install');
  }
  function hide() {
    if (!bar) return;
    bar.classList.remove('show');
    document.body.classList.remove('has-install');
  }

  if (close) close.addEventListener('click', hide);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (btn) btn.hidden = false;
    show();
  });

  if (btn) {
    btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () {
        deferred = null;
        hide();
      });
    });
  }

  window.addEventListener('appinstalled', function () {
    deferred = null;
    hide();
  });

  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (isIOS && !standalone) {
    if (text) text.textContent = 'لتثبيت التطبيق على الآيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».';
    if (btn) btn.hidden = true;
    setTimeout(show, 1500);
  }
})();
