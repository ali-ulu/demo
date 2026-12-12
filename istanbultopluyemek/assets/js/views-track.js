(function (I) {
  'use strict';
  I.trackData = function (t) {
    var req = Store.requestByToken(t);
    if (!req) return null;
    var offers = Store.visibleOffers(req.id).map(function (o) {
      var sup = Store.supplier(o.supplier_id) || {};
      return Object.assign({}, o, {
        company_name: sup.company_name, rating: sup.rating, districts: sup.districts || [],
        supplier_phone: sup.phone, supplier_email: sup.email, about: sup.about
      });
    }).sort(function (a, b) { return a.total_price - b.total_price; });
    var scores = Store.score(offers), scoreById = {};
    scores.forEach(function (s) { scoreById[s.offer.id] = s; });
    return { req: req, offers: offers, scores: scores, scoreById: scoreById, selected: offers.filter(function (o) { return o.status === 'selected'; })[0] };
  };
  I.viewTrack = function (t) {
    var d = I.trackData(t);
    if (!d) return I.viewNotFound();
    var req = d.req, offers = d.offers, selected = d.selected, scoreById = d.scoreById, best = d.scores[0];
    var progress = '<div class="progress mt-32" style="max-width:760px"><div class="done">Talep oluşturuldu</div><div class="' + (offers.length ? 'done' : 'active') + '">Firmalar teklif veriyor</div><div class="' + (req.status === 'matched' ? 'done' : (offers.length ? 'active' : '')) + '">Karşılaştırma</div><div class="' + (req.status === 'matched' ? 'active' : '') + '">Firma seçimi</div></div>';
    var head = '<div class="small muted mb-8"><a href="./index.html">Ana Sayfa</a> / Takip / ' + I.esc(req.public_no) + '</div><div class="page-head"><div><span class="eyebrow">Talep ' + I.esc(req.public_no) + '</span><h1>' + I.esc(req.district) + ' · ' + req.headcount + ' kişi</h1><p>' + I.esc(req.service_desc) + ' · ' + I.esc(req.menu_type) + (req.start_date ? ' · Başlangıç ' + I.dt(req.start_date) : '') + '</p></div><span class="badge ' + (req.status === 'matched' ? 'badge-green' : (offers.length ? 'badge-blue' : 'badge-amber')) + '">' + (req.status === 'matched' ? 'Firma seçildi' : (offers.length ? 'Teklifler hazır' : 'Teklif bekleniyor')) + '</span></div>' + I.adBanner(req.district) + progress;
    var selectedBox = selected ? '<div class="reveal mb-24"><div class="flex-between wrap"><div><span class="eyebrow" style="color:var(--green)">Eşleşme sağlandı</span><h3 style="font-size:24px">' + I.esc(selected.company_name) + '</h3><p class="small mb-0">Firma kimliği ve iletişim bilgileri açıldı. Firma da sizin iletişim bilgilerinizi görüyor.</p></div><div class="flex wrap"><a href="tel:' + I.esc(selected.supplier_phone) + '" class="btn btn-dark btn-sm">' + I.icon('phone', 15) + ' ' + I.esc(selected.supplier_phone) + '</a><a href="mailto:' + I.esc(selected.supplier_email) + '" class="btn btn-ghost btn-sm">' + I.icon('mail', 15) + ' E-posta</a></div></div><div class="grid grid-2 mt-16"><div><div class="small muted">Teklif tutarı</div><div class="strong">' + I.money(selected.total_price) + ' <span class="small muted">(' + I.money(selected.unit_price) + ' / kişi / gün)</span></div></div><div><div class="small muted">Kapsam</div><div class="strong">' + I.esc((selected.districts || []).join(', ')) + '</div></div></div><p class="small mt-16 mb-0">Yemek sözleşmesi, fatura ve teslimat doğrudan sizinle firma arasında yürütülür. Platform taraf değildir.</p></div>' : '';
    var cards = offers.map(function (o) {
      var sc = scoreById[o.id] || { total: 0 };
      var isBest = best && best.offer.id === o.id && offers.length > 1 && req.status === 'open';
      return '<div class="offer-card ' + (o.status === 'selected' ? 'is-selected' : '') + '"><div class="flex-between"><span class="offer-code"><span class="code-chip">' + I.esc(o.code || '?') + '</span> Firma ' + I.esc(o.code || '?') + '</span>' + (o.status === 'selected' ? '<span class="badge badge-green">Seçildi</span>' : (o.status === 'rejected' ? '<span class="badge">Seçilmedi</span>' : '<span class="rating">★ ' + Number(o.rating || 0).toFixed(1) + '</span>')) + '</div>' +
        (isBest ? '<div class="best-badge">' + I.icon('spark', 13) + ' En iyi değer · ' + sc.total + '/100</div>' : (o.status === 'paid' ? '<div class="score-line">Akıllı skor <strong>' + sc.total + '/100</strong></div>' : '')) +
        '<div class="offer-price">' + I.money(o.total_price) + '<small>' + I.money(o.unit_price) + ' / kişi / gün · ' + req.service_days + ' gün</small></div>' +
        '<div class="offer-meta">' + req.headcount + ' kişi · ' + I.esc(req.menu_type) + '</div><div class="offer-menu">' + I.nl2br(o.menu_summary) + '</div>' + (o.notes ? '<p class="small muted">' + I.nl2br(o.notes) + '</p>' : '') +
        '<div class="pill-row mb-16">' + (o.districts || []).map(function (x) { return '<span class="pill">' + I.esc(x) + '</span>'; }).join('') + '</div>' +
        (req.status === 'open' && o.status === 'paid'
          ? '<button type="button" class="btn btn-soft btn-block" data-dialog="sec' + o.id + '">Bu firmayla görüşmek istiyorum</button><dialog id="sec' + o.id + '"><form data-form="select"><div class="dialog-body"><h2>Firma ' + I.esc(o.code) + ' ile eşleşme</h2><p class="small">Seçim yaptığınızda firma kimliği açılır ve <strong>adınız, telefonunuz, e-postanız ve açık adresiniz</strong> bu firmayla paylaşılır. Diğer teklifler kapanır.</p><div class="notice notice--gray"><div class="flex-between"><span>Teklif tutarı</span><strong>' + I.money(o.total_price) + '</strong></div><div class="flex-between mt-8"><span>Firma</span><strong>Firma ' + I.esc(o.code) + '</strong></div></div><label class="check mt-16"><input type="checkbox" name="consent" value="1" required><span>İletişim bilgilerimin bu firmayla paylaşılmasını onaylıyorum.</span></label><input type="hidden" name="offer_id" value="' + o.id + '"><input type="hidden" name="token" value="' + I.esc(req.token) + '"><div class="dialog-actions"><button type="button" class="btn btn-ghost" data-close-dialog>Vazgeç</button><button type="submit" class="btn btn-primary">Onayla ve firmayı aç</button></div></div></form></dialog>'
          : '<div class="small muted">' + (o.status === 'selected' ? 'Bu teklif seçildi.' : (req.status === 'closed' ? 'Bu talep kapatıldı.' : 'Bu talep için firma seçimi yapıldı.')) + '</div>') + '</div>';
    }).join('');
    var noOffers = !offers.length ? '<div class="card" style="text-align:center;padding:44px 30px"><div class="icon-circle" style="margin:0 auto 16px">' + I.icon('clock', 24) + '</div><h3>Teklifler hazırlanıyor</h3><p class="small" style="max-width:560px;margin:0 auto 20px">Talebiniz ilçenizdeki onaylı firmalara iletildi. Firmalar teklif hazırlayıp teklif ücretini ödediğinde burada görünecek. Genellikle 24 saat içinde tamamlanır.</p><div class="flex wrap" style="justify-content:center"><a href="' + I.rel('/takip/' + req.token) + '" class="btn btn-ghost">Sayfayı yenile</a><a href="' + I.rel('/talep') + '" class="btn btn-primary">Yeni talep</a></div><div class="notice notice--blue mt-24" style="text-align:left">Demo ipucu: Firma paneliyle giriş yapıp bu talebe teklif verin; ödeme sonrası teklif burada görünür.</div></div>' : '';
    return head + '<section class="section" style="padding-top:20px"><div class="container">' + selectedBox +
      '<div class="flex-between mb-16 wrap"><div><h2 style="font-size:28px;font-family:var(--sans);font-weight:800">' + (selected ? 'Seçtiğiniz teklif' : 'Gelen teklifler') + ' <span class="muted" style="font-weight:600">(' + offers.length + ')</span></h2><p class="small mb-0">' + (selected ? 'Diğer teklifler kapatıldı; firma kimlikleri gizli kalır.' : 'Firmalar, siz seçim yapana kadar kodla gösterilir. Karşılaştırma fiyat ve menü üzerinden yapılır.') + '</p></div>' + (!selected && offers.length ? '<span class="badge badge-amber">' + I.icon('lock', 12) + ' Kimlikler gizli</span>' : '') + '</div>' +
      (offers.length ? '<div class="offer-grid">' + cards + '</div>' : noOffers) + I.trackBody(d) + '</div></section>';
  };
})(window.ITP);
