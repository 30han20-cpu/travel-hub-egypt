/* TRAVEL HUB EGYPT — تتبّع الإحصائيات
   بيسجّل: زيارة الصفحة، اختيار باقة، فتح صفحة الدفع، اختيار طريقة التحويل،
   رفع صورة التحويل، ضغط «ابعت على واتساب»، وضغط واتساب/اتصال في التواصل.
   مفيش أي بيانات شخصية بتتبعت: لا اسم شركة ولا أرقام. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://rdayrbnpeoariyogdynz.supabase.co';
  var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkYXlyYm5wZW9hcml5b2dkeW56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0OTk4NDksImV4cCI6MjExMzA3NTg0OX0.l9iX2MdjEUNN8ckff1oxCL1tFGKJ8CJq5DQUNNX4F7U';

  function rand() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function keep(store, key) {
    try {
      var v = store.getItem(key);
      if (!v) {
        v = rand();
        store.setItem(key, v);
      }
      return v;
    } catch (e) {
      return rand();
    }
  }

  var SID = keep(window.localStorage, 'th_sid');       // زائر (بيفضل على نفس الجهاز)
  var VID = keep(window.sessionStorage, 'th_vid');     // جلسة

  function send(kind, data) {
    data = data || {};
    if (!window.fetch) return;
    try {
      fetch(SUPABASE_URL + '/rest/v1/rpc/th_track', {
        method: 'POST',
        keepalive: true,
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          p_kind: kind,
          p_page: data.page || location.pathname,
          p_pkg: data.pkg || '',
          p_method: data.method || '',
          p_sid: SID,
          p_vid: VID,
          p_ref: (document.referrer || '').slice(0, 120),
          p_ua: (navigator.userAgent || '').slice(0, 200)
        })
      }).catch(function () {});
    } catch (e) {}
  }

  window.THTrack = send;

  var qs = new URLSearchParams(location.search);
  var path = (location.pathname || '/').replace(/index\.html$/i, '/').replace(/\.html$/i, '') || '/';
  var pkgParam = qs.get('pkg') || '';

  /* ١) زيارة الصفحة */
  send('view', { page: path });

  /* ٢) فتح صفحة الدفع */
  if (path === '/pay') send('pay', { page: '/pay', pkg: pkgParam });

  /* ٣) اختيار باقة — زرار «اختار الباقة» */
  Array.prototype.forEach.call(document.querySelectorAll('.pick[data-package]'), function (btn) {
    btn.addEventListener('click', function () {
      send('pkg', { page: '/', pkg: btn.getAttribute('data-package') || '' });
    });
  });

  /* اختيار باقة من القائمة */
  var select = document.getElementById('packageSelect');
  if (select) {
    select.addEventListener('change', function () {
      if (select.value) send('pkg', { page: '/', pkg: select.value });
    });
  }

  /* ٤) اختيار طريقة التحويل */
  Array.prototype.forEach.call(document.querySelectorAll('.method[data-method]'), function (btn) {
    btn.addEventListener('click', function () {
      send('method', { page: '/pay', pkg: pkgParam, method: btn.getAttribute('data-method') || '' });
    });
  });

  /* ٥) رفع صورة التحويل */
  var receipt = document.getElementById('receipt');
  if (receipt) {
    receipt.addEventListener('change', function () {
      if (receipt.files && receipt.files.length) send('proof', { page: '/pay', pkg: pkgParam });
    });
  }

  /* ٦) ضغط «ابعت على واتساب» */
  var waSend = document.getElementById('waSend');
  if (waSend) {
    waSend.addEventListener('click', function () {
      send('wa_send', { page: '/pay', pkg: pkgParam });
    });
  }

  /* ٧) زراير التواصل: واتساب / اتصال */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me') !== -1 || href.indexOf('api.whatsapp.com') !== -1) {
      send('contact_wa', { page: path });
    } else if (href.indexOf('tel:') === 0) {
      send('contact_call', { page: path });
    }
  }, true);
})();
