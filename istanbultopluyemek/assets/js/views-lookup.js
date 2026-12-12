(function (I) {
  'use strict';
  I.viewTrackLookup = function () {
    var rows = Store.state.requests.slice(0, 3).map(function (r, i) {
      var count = Store.offerCount(r.id);
      return '<div class="list-row"><div class="thumb">' + String.fromCharCode(65 + i) + '</div><div class="list-main"><div class="t">' + I.esc(r.public_no) + ' · ' + I.esc(r.district) + '</div><div class="s">' + r.headcount + ' kişi · ' + (count ? count + ' teklif geldi' : 'teklif bekleniyor') + '</div></div><a class="btn btn-ghost btn-sm" href="' + I.rel('/takip/' + r.token) + '">Aç</a></div>';
    }).join('');
    return '<div class="small muted mb-8"><a href="./index.html">Ana Sayfa</a> / Teklif takibi</div>' +
      '<div class="page-head"><div><span class="eyebrow">Müşteri paneli</span><h1>Tekliflerinizi görüntüleyin</h1><p>Talep numaranız ve telefonunuzla giriş yapın. Bağlantınız varsa doğrudan açılır.</p></div><a href="' + I.rel('/talep') + '" class="btn btn-primary btn-sm">Yeni talep</a></div>' +
      '<div class="grid grid-2"><form class="form-card" data-form="track"><div class="field"><label for="public_no">Talep numarası</label><input type="text" id="public_no" name="public_no" placeholder="TAL-2026-0001" required></div>' +
      '<div class="field mt-16"><label for="phone">Telefonda kayıtlı numara</label><input type="tel" id="phone" name="phone" placeholder="05xx xxx xx xx" required></div>' +
      '<button type="submit" class="btn btn-primary btn-block mt-24">Teklifleri Göster</button><p class="small muted mt-16 mb-0">Bağlantıyı kaybettiyseniz talep numarası ve telefonla erişebilirsiniz.</p></form>' +
      '<div class="card card--soft"><h3 style="font-size:17px">Önizleme için hazır talepler</h3><p class="small">Demo verisindeki talepleri doğrudan açabilirsiniz.</p>' + rows +
      '<div class="notice notice--gray mt-16">İpucu: Firma panelinden bir talebe teklif verip ödeme yaparsanız, müşteri tarafında teklif ve karşılaştırma ekranını görebilirsiniz.</div></div></div>' +
      '<div class="panel mt-24"><div class="panel-head"><h2>Takip bağlantısıyla aç</h2><span class="sub">Bağlantıyı yapıştırın</span></div><div class="flex wrap"><input type="text" id="pasteLink" class="grow" placeholder="https://.../app.html#/takip/xxxxxxxx"><button type="button" class="btn btn-dark btn-sm" data-act="open-link">Aç</button></div></div>';
  };
  I.viewSummary = function (t) {
    var req = Store.requestByToken(t);
    if (!req) return I.viewNotFound();
    var count = Store.offerCount(req.id);
    var base = location.href.split('#')[0];
    var url = base + '#/ozet/' + req.token;
    return '<div class="narrow" style="max-width:720px"><div class="panel" style="padding:38px">' +
      '<span class="eyebrow">Anonim talep özeti</span><h1 style="font-family:var(--sans);font-weight:800;font-size:30px">' + I.esc(req.district) + ' · ' + req.headcount + ' kişi</h1>' +
      '<p>Talebin müşteri kimliği gizlenmiştir. Onaylı yemek üretim firmaları bu özet üzerinden teklif verebilir.</p>' +
      I.kv([['Talep no', req.public_no], ['İlçe', req.district], ['Kişi sayısı', req.headcount + ' kişi'], ['Hizmet', req.service_desc], ['Menü', req.menu_type], ['Başlangıç', I.dt(req.start_date)], ['Teklif sayısı', count + ' / ' + Store.state.settings.max_offers]]) +
      '<div class="notice notice--blue mt-16">' + I.icon('lock', 15) + ' Ad, telefon, e-posta ve açık adres paylaşılmaz. İletişim yalnızca müşteri onayıyla açılır.</div>' +
      '<div class="flex wrap mt-24"><a class="btn btn-primary" href="' + I.rel('/firma/giris') + '">Firma girişi / teklif ver</a><button type="submit" class="btn btn-ghost" data-copy="#summaryPublic">Bağlantıyı kopyala</button><a class="btn btn-ghost" target="_blank" rel="noopener" href="' + I.wa('İstanbul toplu yemek talebi · ' + req.district + ' · ' + req.headcount + ' kişi · ' + req.menu_type + '\n' + url) + '">' + I.icon('whatsapp', 15) + ' WhatsApp</a></div>' +
      '<input type="hidden" id="summaryPublic" value="' + I.esc(url) + '"></div></div>';
  };
})(window.ITP);
