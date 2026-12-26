/* TRAVEL HUB EGYPT — صفحة الدفع */
(function () {
  'use strict';

  var WA_NUMBER = '201509025388';   // 01509025388
  var PAY_NUMBER = '01509025388';

  var PACKAGES = {
    'STARTER': { label: 'STARTER', price: 350, unit: 'monthly' },
    'BUSINESS': { label: 'BUSINESS', price: 700, unit: 'monthly' },
    'PREMIUM': { label: 'PREMIUM', price: 1200, unit: 'monthly' },
    'ELITE PARTNER': { label: 'ELITE PARTNER', price: 2000, unit: 'monthly' },
    'PAGE': { label: 'إدارة صفحة الفيسبوك', price: 1500, unit: 'monthly' },
    'WHATSAPP': { label: 'إدارة واتساب الشركة', price: 1000, unit: 'monthly' },
    'PAGE+WHATSAPP': { label: 'إدارة الصفحة والواتساب', price: 2200, unit: 'monthly' },
    'WEBSITE': { label: 'تصميم موقع للشركة', price: 1000, unit: 'once' },
    'APP': { label: 'تصميم تطبيق للشركة أو تحويل الموقع إلى تطبيق', price: 1500, unit: 'once' },
    'AD': { label: 'تصميم إعلان منفرد', price: 150, unit: 'once' },
    'CONTENT': { label: 'كتابة محتوى إعلاني', price: 100, unit: 'once' },
    'URGENT': { label: 'منشور إعلاني عاجل', price: 200, unit: 'once' },
    'COVER': { label: 'تصميم غلاف للشركة', price: 250, unit: 'once' },
    'CAMPAIGN': { label: 'حملة تسويقية خاصة', price: null, unit: 'once' },
    'EXTRA': { label: 'خدمة إضافية خارج الباقات', price: null, unit: 'once' }
  };

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- أرقام عربية للعرض ---------- */
  function ar(n) {
    var d = '٠١٢٣٤٥٦٧٨٩';
    return String(n).replace(/[0-9]/g, function (c) { return d[+c]; });
  }

  /* ---------- قراءة اسم الشركة والباقة من اللينك ---------- */
  var qs = new URLSearchParams(window.location.search);
  var companyName = (qs.get('company') || '').trim();
  var pkgCode = (qs.get('pkg') || '').trim();
  var pkg = PACKAGES[pkgCode] || null;

  var companyInput = document.getElementById('payCompany');
  var sumPackage = document.getElementById('sumPackage');
  var sumAmount = document.getElementById('sumAmount');
  var missingBox = document.getElementById('missingBox');
  var payFlow = document.getElementById('payFlow');

  function amountText() {
    if (!pkg || pkg.price === null) return 'حسب الاتفاق';
    return ar(pkg.price) + ' جنيه';
  }

  function packageText() {
    if (!pkg) return '—';
    if (pkg.price === null) return pkg.label + ' — حسب الاتفاق';
    return pkg.label + ' — ' + ar(pkg.price) + ' جنيه ' + (pkg.unit === 'monthly' ? 'شهرياً' : 'مرة واحدة');
  }

  var ready = !!pkg;
  if (companyInput && companyName) companyInput.value = companyName;
  if (sumPackage) sumPackage.textContent = packageText();
  if (sumAmount) sumAmount.textContent = ready ? amountText() : '—';

  if (!ready) {
    if (missingBox) missingBox.hidden = false;
    if (payFlow) payFlow.hidden = true;
    return;
  }

  function currentCompany() {
    return (companyInput && companyInput.value.trim()) || companyName || '';
  }

  if (companyInput) {
    companyInput.addEventListener('input', function () {
      companyInput.classList.remove('invalid');
    });
  }

  /* ---------- نسخ رقم التحويل ---------- */
  var copyBtn = document.getElementById('copyBtn');
  var payNumber = document.getElementById('payNumber');

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyNumber() {
    var text = (payNumber && payNumber.textContent.trim()) || PAY_NUMBER;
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

  /* ---------- الخطوة ١: طريقة التحويل ---------- */
  var method = '';
  var numberBox = document.getElementById('numberBox');
  var methodHint = document.getElementById('methodHint');
  var doneBtn = document.getElementById('doneBtn');
  var methods = document.querySelectorAll('.method');

  Array.prototype.forEach.call(methods, function (btn) {
    btn.addEventListener('click', function () {
      method = btn.getAttribute('data-method') || '';
      Array.prototype.forEach.call(methods, function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      if (numberBox) numberBox.hidden = false;
      if (methodHint) methodHint.textContent = 'حوّل المبلغ على الرقم اللي فوق عن طريق ' + method + '، وبعد ما تخلص اضغط «تم التحويل».';
      if (doneBtn) doneBtn.disabled = false;
    });
  });

  /* ---------- الخطوة ٢: رفع صورة التحويل ---------- */
  var step1 = document.getElementById('step1');
  var step2 = document.getElementById('step2');
  var receipt = document.getElementById('receipt');
  var previewWrap = document.getElementById('previewWrap');
  var preview = document.getElementById('preview');
  var waSend = document.getElementById('waSend');
  var shareHint = document.getElementById('shareHint');
  var receiptFile = null;
  var previewUrl = null;

  if (doneBtn) {
    doneBtn.addEventListener('click', function () {
      if (!method) return;
      if (!currentCompany()) {
        if (companyInput) {
          companyInput.classList.add('invalid');
          companyInput.focus();
          companyInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        toast('اكتب اسم الشركة الأول');
        return;
      }
      if (step2) {
        step2.hidden = false;
        step2.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      toast('تمام — ارفع صورة التحويل دلوقتي');
    });
  }

  if (receipt) {
    receipt.addEventListener('change', function () {
      var f = receipt.files && receipt.files[0];
      if (!f) return;
      if (f.type.indexOf('image/') !== 0) {
        toast('ارفع صورة أو سكرين التحويل');
        receipt.value = '';
        return;
      }
      receiptFile = f;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(f);
      if (preview) preview.src = previewUrl;
      if (previewWrap) previewWrap.hidden = false;
      if (waSend) waSend.disabled = false;
      toast('اترفعت صورة التحويل ✓');
    });
  }

  /* ---------- رسالة واتساب ---------- */
  function message() {
    return [
      'السلام عليكم، أنا من ' + currentCompany() + '.',
      'الطلب: ' + (pkg ? pkg.label : ''),
      'المبلغ: ' + amountText(),
      'طريقة التحويل: ' + method + ' — على رقم ' + PAY_NUMBER,
      'مرفق صورة التحويل.'
    ].join('\n');
  }

  function waUrl() {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message());
  }

  if (waSend) {
    waSend.addEventListener('click', function () {
      if (!receiptFile) return;
      var text = message();
      var url = waUrl();
      var file = receiptFile;

      var canShareFiles = !!(navigator.canShare && window.File && file);
      if (canShareFiles) {
        try {
          canShareFiles = navigator.canShare({ files: [file] });
        } catch (err) {
          canShareFiles = false;
        }
      }

      if (canShareFiles && navigator.share) {
        navigator.share({ files: [file], text: text }).then(function () {
          toast('اتفتحت نافذة المشاركة — اختار واتساب');
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          if (shareHint) shareHint.hidden = false;
          window.open(url, '_blank', 'noopener');
        });
        return;
      }

      if (shareHint) shareHint.hidden = false;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* لو المتصفح مش بيدعم مشاركة الملفات، نوضّح للمستخدم من الأول */
  (function () {
    var supports = !!(navigator.canShare && navigator.share);
    if (supports) {
      try { supports = navigator.canShare({ files: [new File(['x'], 't.png', { type: 'image/png' })] }); }
      catch (err) { supports = false; }
    }
    if (!supports && shareHint) shareHint.hidden = false;
  })();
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
