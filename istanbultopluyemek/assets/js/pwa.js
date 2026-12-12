(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var deferred = null;
  function paintInstall() {
    var buttons = document.querySelectorAll('[data-install]');
    for (var i = 0; i < buttons.length; i++) buttons[i].hidden = !deferred;
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    paintInstall();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    paintInstall();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-install]');
    if (!b) return;
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; paintInstall(); });
    } else {
      var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      alert(ios
        ? 'Safari’de Paylaş → “Ana Ekrana Ekle” ile uygulamayı yükleyebilirsiniz.'
        : 'Tarayıcı menüsünden “Uygulamayı yükle” veya “Ana ekrana ekle” seçeneğini kullanın.');
    }
  });

  function net(ok) {
    var el = document.getElementById('netBar');
    if (!el) return;
    el.hidden = ok;
    if (!ok) el.textContent = 'Çevrimdışısınız — önbellekteki son sürüm gösteriliyor.';
  }
  window.addEventListener('online', function () { net(true); });
  window.addEventListener('offline', function () { net(false); });
  if (!navigator.onLine) net(false);
})();
