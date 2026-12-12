(function (I) {
  'use strict';
  I.layout = function (content) {
    var path = I.currentPath();
    var sup = Store.currentSupplier();
    var admin = Store.isAdmin();
    var tabs = [
      ['/talep', 'Talep Oluştur'],
      ['/takip', 'Tekliflerim'],
      [sup ? '/firma' : '/firma/giris', sup ? 'Firma Panelim' : 'Firma Girişi'],
      ['/nasil-calisir', 'Nasıl Çalışır?']
    ];
    if (admin) tabs.push(['/admin', 'Yönetim']);
    var nav = tabs.map(function (t) {
      return '<a href="' + I.rel(t[0]) + '" class="' + I.active(path, t[0]) + '">' + I.esc(t[1]) + '</a>';
    }).join('');
    var user = admin
      ? '<a class="btn btn-ghost btn-sm" href="' + I.rel('/admin') + '">Admin</a><a class="btn btn-ghost btn-sm" href="' + I.rel('/admin/cikis') + '">Çıkış</a>'
      : (sup
        ? '<a class="btn btn-ghost btn-sm hide-sm" href="' + I.rel('/firma') + '">' + I.esc(sup.company_name.split(' ')[0]) + '</a><a class="btn btn-ghost btn-sm hide-sm" href="' + I.rel('/firma/cikis') + '">Çıkış</a>'
        : '<a class="btn btn-ghost btn-sm hide-sm" href="' + I.rel('/firma/giris') + '">Firma Girişi</a>');
    var drawer = tabs.map(function (t) {
      return '<a href="' + I.rel(t[0]) + '" class="' + I.active(path, t[0]) + '">' + I.esc(t[1]) + '</a>';
    }).join('') + '<a href="' + I.rel('/admin/giris') + '">Yönetim Paneli</a>' + (admin ? '<a href="' + I.rel('/admin/cikis') + '">Yönetici çıkışı</a>' : '') + (sup ? '<a href="' + I.rel('/firma/cikis') + '">Firma çıkışı</a>' : '') + '<a href="./index.html">Site Ana Sayfası</a>';
    return '<header class="app-header"><div class="container">' + I.brand() +
      '<nav class="app-tabs" aria-label="Platform menüsü">' + nav + '</nav>' +
      '<div class="app-user"><button type="button" class="btn btn-soft btn-sm install-btn" data-install hidden>' + I.icon('install', 14) + ' Uygulamayı Yükle</button>' + user +
      '<button type="button" class="app-burger" id="appBurger" aria-label="Menüyü aç" aria-expanded="false">' + I.icon('menu', 22) + '</button></div></div>' +
      '<div class="app-drawer" id="appDrawer" hidden>' + drawer + '</div></header>' +
      '<main class="app-main"><div class="container">' + I.takeFlash() + content + '</div></main>' +
      '<footer class="site-footer app-footer"><div class="container"><div class="footer-bottom" style="margin-top:0;border-top:0"><div>© ' + new Date().getFullYear() + ' İstanbul Toplu Yemek — demo önizleme</div>' +
      '<div><a href="./ekranlar.html">Tüm ekranlar</a> · <a href="./kvkk.html">KVKK</a> · <a href="./gizlilik.html">Gizlilik</a> · <a href="' + I.rel('/nasil-calisir') + '">Nasıl çalışır?</a></div></div></div></footer>' +
      '<nav class="mobile-dock" aria-label="Hızlı menü">' +
      '<a href="./index.html">' + I.icon('home', 20) + '<span>Ana Sayfa</span></a>' +
      '<a href="' + I.rel('/talep') + '" class="' + I.active(path, '/talep') + '">' + I.icon('utensils', 20) + '<span>Talep</span></a>' +
      '<a href="' + I.rel('/takip') + '" class="' + I.active(path, '/takip') + '">' + I.icon('doc', 20) + '<span>Tekliflerim</span></a>' +
      '<a href="' + I.rel(sup ? '/firma' : '/firma/giris') + '" class="' + I.active(path, '/firma') + '">' + I.icon('building', 20) + '<span>Firma</span></a></nav>' +
      '<button type="button" class="install-fab" data-install hidden aria-label="Uygulamayı yükle">' + I.icon('install', 18) + '</button>';
  };

  I.render = function () {
    var path = I.currentPath();
    var seg = path.split('/').filter(Boolean);
    var html = '';
    if (!seg.length) html = I.viewHome();
    else if (seg[0] === 'talep' && seg.length === 1) html = I.viewRequest();
    else if (seg[0] === 'talep' && seg[1] === 'alindi') html = I.viewRequestDone(seg[2]);
    else if (seg[0] === 'takip' && seg.length === 1) html = I.viewTrackLookup();
    else if (seg[0] === 'takip' && seg.length === 2) html = I.viewTrack(seg[1]);
    else if (seg[0] === 'ozet' && seg.length === 2) html = I.viewSummary(seg[1]);
    else if (seg[0] === 'firma' && seg.length === 1) html = I.viewSupplierDash();
    else if (seg[0] === 'firma' && seg[1] === 'giris') html = I.viewSupplierLogin();
    else if (seg[0] === 'firma' && seg[1] === 'basvuru') html = I.viewSupplierApply();
    else if (seg[0] === 'firma' && seg[1] === 'talep') html = I.viewSupplierRequest(seg[2]);
    else if (seg[0] === 'firma' && seg[1] === 'belgeler') html = I.viewSupplierDocs();
    else if (seg[0] === 'firma' && seg[1] === 'profil') html = I.viewSupplierProfile(seg[2]);
    else if (seg[0] === 'firma' && seg[1] === 'cikis') { Store.logoutSupplier(); I.setFlash('Firma oturumu kapatıldı.', 'success'); I.go('/firma/giris'); return; }
    else if (seg[0] === 'odeme' && seg.length === 2) html = I.viewCheckout(seg[1]);
    else if (seg[0] === 'odeme' && seg[2] === 'basarili') html = I.viewCheckoutSuccess(seg[1]);
    else if (seg[0] === 'admin' && seg.length === 1) html = I.viewAdminDash();
    else if (seg[0] === 'admin' && seg[1] === 'giris') html = I.viewAdminLogin();
    else if (seg[0] === 'admin' && seg[1] === 'cikis') { Store.logoutAdmin(); I.setFlash('Yönetici oturumu kapatıldı.', 'success'); I.go('/admin/giris'); return; }
    else if (seg[0] === 'admin' && seg[1] === 'talepler') html = I.viewAdminRequests();
    else if (seg[0] === 'admin' && seg[1] === 'talep') html = I.viewAdminRequest(seg[2]);
    else if (seg[0] === 'admin' && seg[1] === 'firmalar') html = I.viewAdminSuppliers();
    else if (seg[0] === 'admin' && seg[1] === 'firma') html = I.viewAdminSupplier(seg[2]);
    else if (seg[0] === 'admin' && seg[1] === 'odemeler') html = I.viewAdminPayments();
    else if (seg[0] === 'admin' && seg[1] === 'bolgeler') html = I.viewAdminDistricts();
    else if (seg[0] === 'admin' && seg[1] === 'ayarlar') html = I.viewAdminSettings();
    else if (seg[0] === 'admin' && seg[1] === 'raporlar') html = I.viewAdminReports();
    else if (seg[0] === 'admin' && seg[1] === 'bildirimler') html = I.viewAdminNotifications();
    else if (seg[0] === 'nasil-calisir') html = I.viewHow();
    else html = I.viewNotFound();
    if (!html) return;
    document.getElementById('app').innerHTML = I.layout(html);
    if (document.querySelector('form[data-wizard]') && I.updateWizard) I.updateWizard();
    var drawer = document.getElementById('appDrawer');
    if (drawer) drawer.hidden = true;
    window.scrollTo(0, 0);
  };
})(window.ITP);
