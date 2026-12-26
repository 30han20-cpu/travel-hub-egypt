/* TRAVEL HUB EGYPT — interactions */
(function () {
  'use strict';

  var WA_NUMBER = '201509025388'; // 01509025388 with +20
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

  /* ---------- copy the payment number ---------- */
  var copyBtn = document.getElementById('copyBtn');
  var payNumber = document.getElementById('payNumber');
  var PAY = '01509025388';

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyNumber() {
    var text = (payNumber && payNumber.textContent.trim()) || PAY;
    function done() {
      toast('تم نسخ الرقم ' + text);
      if (copyBtn) {
        copyBtn.textContent = 'تم النسخ ✓';
        setTimeout(function () { copyBtn.textContent = 'نسخ الرقم'; }, 2200);
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (legacyCopy(text)) { done(); } else { toast('الرقم: ' + text); }
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      toast('الرقم: ' + text);
    }
  }
  if (copyBtn) copyBtn.addEventListener('click', copyNumber);

  /* ---------- package pick + WhatsApp message ---------- */
  var form = document.getElementById('subForm');
  var company = document.getElementById('companyName');
  var select = document.getElementById('packageSelect');
  var waBtn = document.getElementById('waBtn');
  var hint = document.getElementById('formHint');

  function waLink() {
    var companyName = (company && company.value.trim()) || '';
    var pkg = (select && select.value) || '';
    var lines = [
      'السلام عليكم، أنا من شركة ' + (companyName || '…') + '.',
      'حابب أشترك في باقة ' + (pkg || '…') + ' في TRAVEL HUB EGYPT.',
      'محتاج تفاصيل الدفع والاشتراك.'
    ];
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function refreshWa() {
    if (waBtn) waBtn.href = waLink();
  }

  if (company) {
    company.addEventListener('input', function () {
      company.classList.remove('invalid');
      refreshWa();
    });
  }
  if (select) {
    select.addEventListener('change', function () {
      select.classList.remove('invalid');
      refreshWa();
    });
  }

  if (waBtn) {
    waBtn.addEventListener('click', function (e) {
      var companyName = company ? company.value.trim() : '';
      var pkg = select ? select.value : '';
      if (!companyName || !pkg) {
        e.preventDefault();
        if (!companyName && company) company.classList.add('invalid');
        if (!pkg && select) select.classList.add('invalid');
        if (hint) hint.textContent = 'اكتب اسم الشركة واختار الباقة الأول عشان الرسالة تطلع كاملة.';
        toast('اكتب اسم الشركة واختار الباقة الأول');
        return;
      }
      refreshWa();
    });
  }

  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

  Array.prototype.forEach.call(document.querySelectorAll('.pick'), function (btn) {
    btn.addEventListener('click', function () {
      var pkg = btn.getAttribute('data-package');
      if (select && pkg) {
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].value.indexOf(pkg) === 0) {
            select.selectedIndex = i;
            break;
          }
        }
        select.classList.remove('invalid');
        refreshWa();
      }
      var target = document.getElementById('payment');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('اتاختارت باقة ' + pkg + ' — كمّل اسم الشركة');
    });
  });

  refreshWa();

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
