(function (I) {
  'use strict';
  I.viewHome = function () {
    var s = Store.state;
    var open = s.requests.filter(function (r) { return r.status === 'open'; }).length;
    var approved = s.suppliers.filter(function (x) { return x.status === 'approved'; }).length;
    var offers = s.offers.filter(function (o) { return o.status === 'paid' || o.status === 'selected'; }).length;
    return '<section class="app-hero"><div class="app-hero-copy"><span class="eyebrow">Talep &amp; teklif merkezi</span>' +
      '<h1>Kurumsal yemekte <em>akıllı</em> teklif platformu</h1>' +
      '<p>İlçenizi ve kişi sayınızı seçin; onaylı üretim firmalarından en fazla 3 karşılaştırmalı teklif alın. Firma kimlikleri siz seçim yapana kadar gizli kalır.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="' + I.rel('/talep') + '">Ücretsiz talep oluştur ' + I.icon('arrow', 17) + '</a><a class="btn btn-ghost" href="' + I.rel('/takip') + '">Tekliflerimi görüntüle</a></div>' +
      '<div class="hero-trust"><div><strong>' + approved + '</strong><span>onaylı firma</span></div><div><strong>' + open + '</strong><span>açık talep</span></div><div><strong>' + offers + '</strong><span>iletilen teklif</span></div><div><strong>3</strong><span>firma karşılaştırma</span></div></div></div>' +
      '<div class="app-hero-card"><div class="wizard-mini"><div class="wizard-mini-top"><span class="badge badge-brand">' + I.icon('spark', 13) + ' Yeni</span><span class="small muted">Akıllı menü sihirbazı</span></div>' +
      '<h3>Bütçenizi talep göndermeden görün</h3><p class="small">İlçe, kişi sayısı ve menü tercihine göre tahmini aylık bütçe aralığı; ilçenizdeki onaylı firma sayısı.</p>' +
      '<div class="wizard-mini-bars"><span style="width:44%"></span><span style="width:68%"></span><span style="width:92%"></span></div>' +
      '<a class="btn btn-dark btn-sm btn-block" href="' + I.rel('/talep') + '">Sihirbazı aç ' + I.icon('arrow', 14) + '</a></div>' +
      '<div class="wizard-mini-note">' + I.icon('shield', 15) + ' Talep ücretsiz · ödeme yalnızca teklif veren firmadan</div></div></section>' +
      '<section class="section section--tight"><div class="grid grid-3">' +
      '<div class="card"><div class="icon-circle">' + I.icon('utensils', 22) + '</div><h3>1. Talebinizi oluşturun</h3><p class="small">İlçe, kişi sayısı, hizmet günleri ve menü tercihinizi 1 dakikada paylaşın. Ücretsizdir.</p></div>' +
      '<div class="card"><div class="icon-circle">' + I.icon('building', 22) + '</div><h3>2. Onaylı firmalar teklif verir</h3><p class="small">Belgeleri yönetici tarafından onaylanmış, ilçenizde hizmet veren firmalar teklif hazırlar.</p></div>' +
      '<div class="card"><div class="icon-circle">' + I.icon('chart', 22) + '</div><h3>3. Karşılaştırın ve seçin</h3><p class="small">Firma kodlarıyla karşılaştırın; seçtiğiniz firmanın kimliği ve iletişim bilgileri açılır.</p></div></div></section>' +
      '<section class="section section--tight"><div class="panel wow-panel"><div><span class="eyebrow">Neden wow?</span><h2 style="font-family:var(--sans);font-weight:800;font-size:26px">Akıllı karşılaştırma skoru</h2>' +
      '<p class="small">Teklifler yalnızca fiyatla değil; fiyat (%55), firma puanı (%25), menü kapsamı (%12) ve ilçe kapsaması (%8) ile puanlanır. En iyi değeri tek bakışta görün.</p>' +
      '<div class="score-demo"><span>Firma A</span><div class="bar-track"><div class="bar-fill" style="width:88%"></div></div><strong>88</strong></div>' +
      '<div class="score-demo"><span>Firma B</span><div class="bar-track"><div class="bar-fill" style="width:74%"></div></div><strong>74</strong></div>' +
      '<div class="score-demo"><span>Firma C</span><div class="bar-track"><div class="bar-fill" style="width:63%"></div></div><strong>63</strong></div></div>' +
      '<div class="wow-cta"><a class="btn btn-primary" href="' + I.rel('/takip') + '">Demo teklifleri karşılaştır</a></div></div></section>' +
      '<section class="section section--tight"><div class="panel-head"><div><span class="eyebrow">İlçe sponsorları</span><h2 style="font-family:var(--sans);font-weight:800;font-size:26px">Bölgenizde öne çıkan firmalar</h2><p class="small mb-0">İlçe bazlı sponsorlu alanlar; talep ve teklif akışını değiştirmez.</p></div></div><div class="ad-grid">' + (Store.state.district_ads || []).map(function (a) { return I.adBanner(a.district); }).join('') + '</div></section>' +
      '<section class="section section--tight"><div class="pwa-card"><div class="pwa-icon">' + I.icon('install', 26) + '</div><div class="grow"><h3>Uygulamayı telefonunuza yükleyin</h3><p class="small mb-0">PWA desteğiyle ana ekrana eklenir; çevrimdışıyken son görüntülenen sayfalar açılır. Ayrı uygulama mağazası gerekmez.</p></div><button type="button" class="btn btn-dark btn-sm" data-install hidden>Yükle</button><span class="badge badge-green">PWA hazır</span></div></section>';
  };
})(window.ITP);
