(function (I) {
  'use strict';
  I.viewCheckout = function (oid) {
    var sup = Store.currentSupplier();
    if (!sup) { I.setFlash('Devam etmek için firma hesabınızla giriş yapın.', 'warn'); I.go('/firma/giris'); return ''; }
    var offer = Store.offer(oid);
    if (!offer || offer.supplier_id !== sup.id) return I.viewNotFound();
    var req = Store.request(offer.request_id) || {};
    if (offer.status !== 'draft') { I.setFlash('Bu teklif için ödeme zaten alınmış.', 'warn'); I.go('/odeme/' + offer.id + '/basarili'); return ''; }
    var fee = Number(Store.state.settings.offer_fee || 299), next = Store.nextCode(offer.request_id);
    return '<div class="page-head"><div><div class="small muted mb-8"><a href="' + I.rel('/firma') + '">Panel</a> / Ödeme</div><h1>Teklif ücreti ödemesi</h1><p>Ödeme onaylandığında teklifiniz müşteriye iletilir ve firma kodunuz atanır.</p></div></div>' +
      '<div class="checkout-grid"><form class="panel" data-form="pay"><input type="hidden" name="oid" value="' + offer.id + '"><div class="panel-head"><h2>Kart ile öde</h2><span class="badge badge-blue">' + I.icon('lock', 12) + ' 3D Secure</span></div><div class="test-card mb-16"><strong>Test ortamı.</strong> 4242 ile başlayan herhangi bir kart numarası başarılı sayılır. Gerçek tahsilat yapılmaz.</div>' +
      '<div class="field"><label>Kart numarası</label><input type="text" name="card_number" value="4242 4242 4242 4242" inputmode="numeric" required></div><div class="form-grid mt-16"><div class="field"><label>Kart üzerindeki isim</label><input name="card_name" value="' + I.esc(sup.contact_name) + '" required></div><div class="field"><label>Son kullanma</label><input name="expiry" value="12/29" required></div><div class="field"><label>CVV</label><input name="cvv" value="123" inputmode="numeric" required></div><div class="field"><label>Ödeme sağlayıcı</label><input value="iyzico (test)" readonly></div></div>' +
      '<label class="check mt-16"><input type="checkbox" required checked><span>Teklif ücretinin iadesiz olduğunu ve teklifin ödeme sonrası müşteriye iletileceğini kabul ediyorum.</span></label><button type="submit" class="btn btn-primary btn-block mt-24">Öde ve teklifi gönder · ' + I.money(fee) + '</button><p class="small muted center mt-8 mb-0">Kart bilgileriniz platformda saklanmaz.</p></form>' +
      '<aside><div class="summary-box"><h3>Teklif özeti</h3><div class="row"><span>Talep</span><strong>' + I.esc(req.public_no || '') + '</strong></div><div class="row"><span>İlçe</span><strong>' + I.esc(req.district || '') + '</strong></div><div class="row"><span>Kişi sayısı</span><strong>' + (req.headcount || '') + '</strong></div><div class="row"><span>Hizmet</span><strong>' + I.esc(req.service_desc || '') + '</strong></div><div class="row"><span>Teklif tutarı</span><strong>' + I.money(offer.total_price) + '</strong></div><div class="row"><span>Kişi başı / gün</span><strong>' + I.money(offer.unit_price) + '</strong></div><div class="row"><span>Teklif ücreti</span><strong>' + I.money(fee) + '</strong></div><div class="row total"><span>Ödenecek</span><span>' + I.money(fee) + '</span></div></div><div class="notice notice--blue mt-16">Teklif müşteriye <strong>Firma ' + I.esc(next) + '</strong> koduyla gösterilir. Müşteri sizi seçerse iletişim bilgileri açılır.</div></aside></div>';
  };
  I.viewCheckoutSuccess = function (oid) {
    var sup = Store.currentSupplier();
    if (!sup) { I.go('/firma/giris'); return ''; }
    var offer = Store.offer(oid);
    if (!offer || offer.supplier_id !== sup.id) return I.viewNotFound();
    var req = Store.request(offer.request_id) || {}, pay = Store.paymentForOffer(offer.id);
    return '<div class="narrow" style="max-width:720px"><div class="panel" style="text-align:center;padding:46px 34px"><div class="icon-circle" style="margin:0 auto 18px;width:60px;height:60px;border-radius:50%;background:var(--green-soft);color:var(--green)">' + I.icon('check', 28) + '</div><span class="eyebrow">Ödeme başarılı</span><h1 style="font-size:32px;font-family:var(--sans);font-weight:800">Teklifiniz müşteriye iletildi</h1><p class="mt-8">Teklifiniz <strong>Firma ' + I.esc(offer.code) + '</strong> koduyla müşterinin karşılaştırma ekranında görünüyor.</p>' +
      '<div class="card card--soft mt-24" style="text-align:left">' + I.kv([['Talep', (req.public_no || '') + ' · ' + (req.district || '') + ' · ' + (req.headcount || '') + ' kişi'], ['Teklif tutarı', I.money(offer.total_price)], ['Firma kodu', 'Firma ' + offer.code], ['Ödeme referansı', pay ? pay.ref_no : '—'], ['Ödenen', pay ? I.money(pay.amount) : '—']]) + '</div>' +
      '<div class="notice notice--blue mt-16" style="text-align:left">Müşteri sizinle görüşmeyi seçerse bildirim alacaksınız ve müşterinin iletişim bilgileri panelinizde açılacak.</div><div class="flex wrap mt-24" style="justify-content:center"><a href="' + I.rel('/firma') + '" class="btn btn-primary">Panele dön</a><a href="' + I.rel('/firma') + '#teklifler" class="btn btn-ghost">Tekliflerim</a></div></div></div>';
  };
  I.viewSupplierDocs = function () {
    var sup = Store.currentSupplier();
    if (!sup) { I.go('/firma/giris'); return ''; }
    var docs = Store.docsFor(sup.id);
    var rows = docs.map(function (d) {
      return '<div class="list-row"><div class="thumb" style="width:38px;height:38px">' + I.icon('doc', 18) + '</div><div class="list-main"><div class="t">' + I.esc(d.doc_type) + '</div><div class="s">' + I.esc(d.filename) + ' · ' + I.dtt(d.uploaded_at) + '</div></div>' + I.badge(d.status) + '<button type="submit" class="btn btn-ghost btn-sm" data-act="doc-preview" data-id="' + d.id + '">Önizle</button></div>';
    }).join('') || '<div class="empty">Henüz belge yüklenmedi.</div>';
    var types = ['Vergi Levhası', 'Gıda Üretim / İşletme Kayıt Belgesi', 'Hijyen Sertifikası (ISO 22000)', 'Ticaret Sicil Gazetesi', 'Diğer'];
    return '<div class="page-head"><div><div class="small muted mb-8"><a href="' + I.rel('/firma') + '">Panel</a> / Belgeler</div><h1>Belgelerim</h1><p>Belgeler yönetici onayına gönderilir; onay durumunu buradan takip edin.</p></div></div><div class="grid split"><div class="panel"><div class="panel-head"><h2>Yüklü belgeler</h2><span class="badge badge-blue">' + docs.length + '</span></div>' + rows + '</div>' +
      '<div class="panel"><h2 style="font-family:var(--sans);font-size:17px;font-weight:800">Yeni belge yükle</h2><form class="mt-16" data-form="upload-doc"><div class="field"><label>Belge türü</label><select name="doc_type">' + types.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div><div class="field mt-16"><label>Dosya</label><input type="file" name="document" accept=".pdf,.jpg,.jpeg,.png" required></div><button type="submit" class="btn btn-primary btn-block mt-16">Yükle</button></form><p class="small muted mt-16 mb-0">PDF, JPG veya PNG · en fazla 10 MB (demo).</p></div></div>' +
      '<dialog id="docDialog"><div class="dialog-body"><div id="docDialogBody"></div><div class="dialog-actions"><button type="submit" class="btn btn-ghost" data-close-dialog>Kapat</button></div></div></dialog>';
  };
  I.viewSupplierProfile = function (sid) {
    var sup = Store.supplier(sid);
    if (!sup || sup.status !== 'approved') return I.viewNotFound();
    var docs = Store.docsFor(sup.id).filter(function (d) { return d.status === 'approved'; });
    return '<div class="narrow" style="max-width:760px"><div class="panel" style="padding:36px"><span class="eyebrow">Onaylı tedarikçi</span><h1 style="font-family:var(--sans);font-weight:800;font-size:30px">' + I.esc(sup.company_name) + '</h1><div class="flex wrap mt-8"><span class="rating">★ ' + Number(sup.rating || 0).toFixed(1) + '</span><span class="badge badge-green">' + I.icon('shield', 12) + ' Belgeleri onaylı</span><span class="badge">' + I.esc(sup.code) + '</span></div><p class="mt-16">' + I.esc(sup.about || '') + '</p>' +
      I.kv([['Kapasite', sup.capacity + ' kişi/gün'], ['Hizmet ilçeleri', (sup.districts || []).join(', ')], ['Menü yetkinlikleri', (sup.menu_types || []).join(', ')], ['Onaylı belge', docs.length + ' adet']]) +
      '<div class="flex wrap mt-24"><a class="btn btn-primary" href="' + I.rel('/talep') + '">Bu firmayla görüşmek için talep oluştur</a><a class="btn btn-ghost" href="' + I.rel('/firma/giris') + '">Firma girişi</a></div></div></div>';
  };
})(window.ITP);
