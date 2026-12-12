(function (I) {
  'use strict';
  I.monthlyData = function () {
    var map = {};
    Store.state.payments.filter(function (p) { return p.status === 'paid'; }).forEach(function (p) {
      var m = String(p.created_at).slice(0, 7); map[m] = (map[m] || 0) + Number(p.amount);
    });
    return Object.keys(map).sort().map(function (m) { return { m: m, total: map[m] }; });
  };
  I.bars = function (rows, max) {
    if (!rows.length) return '<div class="empty">Veri yok.</div>';
    return rows.map(function (r) {
      return '<div class="bar-row"><span>' + I.esc(r.label || r.m) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(3, Math.round((r.total || 0) / (max || 1) * 100)) + '%"></div></div><strong>' + I.money(r.total || 0) + '</strong></div>';
    }).join('');
  };
  I.viewAdminLogin = function () {
    return '<section class="section"><div class="narrow" style="max-width:560px"><div class="card" style="padding:36px"><span class="eyebrow">Yönetim</span><h1 style="font-family:var(--sans);font-weight:800;font-size:30px">Yönetici girişi</h1><p class="small">Talepleri, firma belgelerini, ödemeleri ve ilçe bannerlarını yönetin.</p><form class="mt-24" data-form="login-admin"><div class="field"><label>E-posta</label><input type="email" name="email" value="admin@istanbultopluyemek.com" required></div><div class="field mt-16"><label>Şifre</label><input type="password" name="password" value="demo1234" required></div><button type="submit" class="btn btn-dark btn-block mt-24">Giriş Yap</button></form><div class="notice notice--blue mt-24"><strong>Demo hesabı</strong><br>E-posta: <strong>admin@istanbultopluyemek.com</strong> · Şifre: <strong>demo1234</strong></div></div></div></section>';
  };
  I.viewAdminDash = function () {
    if (!Store.isAdmin()) { I.setFlash('Yönetim paneline giriş yapın.', 'warn'); I.go('/admin/giris'); return ''; }
    var s = Store.state;
    var kpi = {
      requests: s.requests.length, open: s.requests.filter(function (r) { return r.status === 'open'; }).length,
      suppliers: s.suppliers.filter(function (x) { return x.status === 'approved'; }).length,
      pending: s.suppliers.filter(function (x) { return x.status === 'pending'; }).length,
      offers: s.offers.filter(function (o) { return o.status === 'paid' || o.status === 'selected'; }).length,
      revenue: s.payments.filter(function (p) { return p.status === 'paid'; }).reduce(function (a, p) { return a + Number(p.amount); }, 0),
      refund: s.payments.filter(function (p) { return p.status === 'refunded'; }).reduce(function (a, p) { return a + Number(p.amount); }, 0)
    };
    var recent = s.requests.slice().sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); }).slice(0, 6);
    var pending = s.suppliers.filter(function (x) { return x.status === 'pending'; });
    var pays = s.payments.slice().sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); }).slice(0, 6);
    var monthly = I.monthlyData(), max = Math.max.apply(null, monthly.map(function (m) { return m.total; }).concat([1]));
    return '<div class="page-head"><div><span class="eyebrow">Yönetim paneli</span><h1>Platform özeti</h1><p>Talepler, firma onayları, teklif ücretleri ve iadeler tek ekranda.</p></div><div class="flex wrap"><a class="btn btn-ghost btn-sm" href="' + I.rel('/admin/raporlar') + '">Raporlar</a><button type="submit" class="btn btn-ghost btn-sm" data-act="reset-demo">Demo sıfırla</button></div></div>' +
      '<div class="kpis"><div class="kpi"><div class="k-label">Toplam talep</div><div class="k-value">' + kpi.requests + '</div><div class="k-sub">' + kpi.open + ' açık</div></div><div class="kpi"><div class="k-label">Onaylı firma</div><div class="k-value">' + kpi.suppliers + '</div><div class="k-sub">' + kpi.pending + ' onay bekliyor</div></div><div class="kpi"><div class="k-label">İletilen teklif</div><div class="k-value">' + kpi.offers + '</div><div class="k-sub">Ödeme sonrası</div></div><div class="kpi kpi--brand"><div class="k-label">Net teklif geliri</div><div class="k-value">' + I.money(kpi.revenue - kpi.refund) + '</div><div class="k-sub">' + I.money(kpi.refund) + ' iade</div></div></div>' +
      '<div class="grid split mt-24"><div class="panel"><div class="panel-head"><div><h2>Son talepler</h2><div class="sub">Müşteri bilgileri yalnızca yönetimde görünür</div></div><a class="link small" href="' + I.rel('/admin/talepler') + '">Tümü</a></div>' +
      (recent.length ? recent.map(function (r) {
        return '<div class="list-row"><div class="thumb">' + I.esc(r.district.slice(0, 2).toUpperCase()) + '</div><div class="list-main"><div class="t">' + I.esc(r.public_no) + ' · ' + I.esc(r.district) + '</div><div class="s">' + r.headcount + ' kişi · ' + I.esc(r.menu_type) + ' · ' + I.dt(r.created_at) + '</div></div>' + I.badge(r.status) + '<a class="btn btn-ghost btn-sm" href="' + I.rel('/admin/talep/' + r.id) + '">Aç</a></div>';
      }).join('') : '<div class="empty">Talep yok.</div>') + '</div>' +
      '<div><div class="panel"><div class="panel-head"><h2>Onay bekleyen firmalar</h2><span class="badge badge-amber">' + pending.length + '</span></div>' +
      (pending.length ? pending.map(function (x) {
        return '<div class="list-row"><div class="thumb">' + I.icon('building', 18) + '</div><div class="list-main"><div class="t">' + I.esc(x.company_name) + '</div><div class="s">' + I.esc((x.districts || []).join(', ')) + '</div></div><a class="btn btn-primary btn-sm" href="' + I.rel('/admin/firma/' + x.id) + '">İncele</a></div>';
      }).join('') : '<div class="empty" style="padding:20px">Onay bekleyen firma yok.</div>') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Son ödemeler</h2><a class="link small" href="' + I.rel('/admin/odemeler') + '">Tümü</a></div>' +
      (pays.length ? pays.map(function (p) {
        var sup = Store.supplier(p.supplier_id);
        return '<div class="list-row"><div class="thumb" style="width:34px;height:34px">' + I.icon('wallet', 16) + '</div><div class="list-main"><div class="t" style="font-size:13.5px">' + I.esc(sup ? sup.company_name : '') + '</div><div class="s">' + I.esc(p.ref_no) + ' · ' + I.dt(p.created_at) + '</div></div><strong class="small">' + I.money(p.amount) + '</strong></div>';
      }).join('') : '<div class="empty" style="padding:20px">Ödeme yok.</div>') + '</div></div></div>' +
      '<div class="panel mt-24"><div class="panel-head"><h2>Aylık teklif geliri</h2><span class="sub">Ödenen teklif ücretleri</span></div>' + I.bars(monthly.map(function (m) { return { label: m.m, total: m.total }; }), max) + '</div>' +
      '<div class="grid grid-3 mt-24"><a class="card" href="' + I.rel('/admin/talepler') + '"><h3>Talep yönetimi</h3><p class="small">İlçe, kişi sayısı, teklifler ve kapatma işlemleri.</p></a><a class="card" href="' + I.rel('/admin/firmalar') + '"><h3>Firma &amp; belgeler</h3><p class="small">Başvuru onayı, belge kontrolü ve askıya alma.</p></a><a class="card" href="' + I.rel('/admin/bolgeler') + '"><h3>İlçe bannerları</h3><p class="small">Banner metni ve sponsor firma yönetimi.</p></a></div>';
  };
  I.viewAdminRequests = function () {
    if (!Store.isAdmin()) { I.go('/admin/giris'); return ''; }
    var status = I.query().get('durum') || '';
    var tabs = [['', 'Tümü'], ['open', 'Teklife açık'], ['matched', 'Eşleşti'], ['closed', 'Kapandı']];
    var list = Store.state.requests.filter(function (r) { return !status || r.status === status; }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    var rows = list.map(function (r) {
      return '<tr><td><a class="link" href="' + I.rel('/admin/talep/' + r.id) + '">' + I.esc(r.public_no) + '</a><div class="s muted">' + I.dt(r.created_at) + '</div></td><td>' + I.esc(r.district) + '</td><td>' + r.headcount + '</td><td>' + I.esc(r.menu_type) + '</td><td>' + Store.offerCount(r.id) + '/' + Store.state.settings.max_offers + '</td><td>' + I.badge(r.status) + '</td><td><a class="btn btn-ghost btn-sm" href="' + I.rel('/admin/talep/' + r.id) + '">Detay</a></td></tr>';
    }).join('');
    return '<div class="page-head"><div><span class="eyebrow">Talepler</span><h1>Talep yönetimi</h1><p>İlçe, kişi sayısı, teklif sayısı ve durum.</p></div><a class="btn btn-ghost btn-sm" href="' + I.rel('/admin') + '">Panele dön</a></div><div class="tabs">' + tabs.map(function (t) { return '<a class="' + (status === t[0] ? 'active' : '') + '" href="' + I.rel('/admin/talepler' + (t[0] ? '?durum=' + t[0] : '')) + '">' + t[1] + '</a>'; }).join('') + '</div><div class="panel"><div class="table-wrap"><table><thead><tr><th>Talep</th><th>İlçe</th><th>Kişi</th><th>Menü</th><th>Teklif</th><th>Durum</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="7"><div class="empty">Kayıt yok.</div></td></tr>') + '</tbody></table></div></div>';
  };
  I.viewAdminRequest = function (rid) {
    if (!Store.isAdmin()) { I.go('/admin/giris'); return ''; }
    var req = Store.request(rid);
    if (!req) return I.viewNotFound();
    var offers = Store.offersFor(req.id).map(function (o) { var sup = Store.supplier(o.supplier_id) || {}; return Object.assign({}, o, { company_name: sup.company_name }); });
    var payments = Store.state.payments.filter(function (p) { var o = Store.offer(p.offer_id); return o && o.request_id === req.id; });
    var base = location.href.split('#')[0], shareUrl = base + '#/ozet/' + req.token;
    var shareText = 'Yeni toplu yemek talebi · ' + req.district + '\n' + req.headcount + ' kişi · ' + req.service_desc + '\nMenü: ' + req.menu_type + ' · Başlangıç: ' + (req.start_date || 'belirtilmedi') + '\nOnaylı tedarikçiler teklif verebilir: ' + shareUrl;
    var offerRows = offers.map(function (o) { return '<tr><td>' + I.esc(o.company_name || '') + '</td><td>' + (o.code ? 'Firma ' + I.esc(o.code) : '—') + '</td><td class="num">' + I.money(o.total_price) + '</td><td>' + I.badge(o.status) + '</td><td>' + I.dt(o.created_at) + '</td></tr>'; }).join('');
    var payRows = payments.map(function (p) { return '<tr><td>' + I.esc(p.ref_no) + '</td><td>' + I.money(p.amount) + '</td><td>' + I.badge(p.status) + '</td><td>' + I.dt(p.created_at) + '</td></tr>'; }).join('');
    return '<div class="page-head"><div><div class="small muted mb-8"><a href="' + I.rel('/admin/talepler') + '">Talepler</a> / ' + I.esc(req.public_no) + '</div><h1>' + I.esc(req.district) + ' · ' + req.headcount + ' kişi</h1><p>' + I.esc(req.service_desc) + ' · ' + I.esc(req.menu_type) + '</p></div><div class="flex wrap">' + I.badge(req.status) + (req.status !== 'closed' ? '<button type="submit" class="btn btn-ghost btn-sm" data-act="close-request" data-id="' + req.id + '">Talebi kapat</button>' : '') + '</div></div>' +
      '<div class="grid split"><div><div class="panel"><div class="panel-head"><h2>Talep ve müşteri</h2><span class="sub">Yalnızca yönetim görür</span></div>' + I.kv([['Talep no', req.public_no], ['İlçe', req.district], ['Kişi sayısı', req.headcount], ['Hizmet', req.service_desc + ' / ' + req.service_days + ' gün'], ['Menü', req.menu_type], ['Başlangıç', I.dt(req.start_date)], ['Kurum', req.company || '—'], ['Yetkili', req.contact_name], ['Telefon', req.phone], ['E-posta', req.email], ['Adres', req.address], ['Not', req.notes || '—']]) + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Teklifler</h2><span class="badge badge-blue">' + offers.length + '</span></div>' + (offers.length ? '<div class="table-wrap"><table><thead><tr><th>Firma</th><th>Kod</th><th>Tutar</th><th>Durum</th><th>Tarih</th></tr></thead><tbody>' + offerRows + '</tbody></table></div>' : '<div class="empty">Henüz teklif yok.</div>') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Ödemeler</h2><span class="badge badge-blue">' + payments.length + '</span></div>' + (payments.length ? '<div class="table-wrap"><table><thead><tr><th>Referans</th><th>Tutar</th><th>Durum</th><th>Tarih</th></tr></thead><tbody>' + payRows + '</tbody></table></div>' : '<div class="empty">Ödeme yok.</div>') + '</div></div>' +
      '<aside><div class="panel"><div class="panel-head"><h2>WhatsApp paylaşımı</h2></div><p class="small">Anonim özet bağlantısını manuel olarak WhatsApp kanalında paylaşabilirsiniz.</p><textarea class="copy-area" id="shareText" rows="9" readonly>' + I.esc(shareText) + '</textarea><div class="flex wrap mt-16"><button type="submit" class="btn btn-ghost btn-sm" data-copy="#shareText">Metni kopyala</button><button type="submit" class="btn btn-ghost btn-sm" data-copy="#shareUrl">Bağlantıyı kopyala</button><a class="btn btn-dark btn-sm" target="_blank" rel="noopener" href="' + I.wa(shareText) + '">' + I.icon('whatsapp', 15) + ' WhatsApp</a></div><input type="hidden" id="shareUrl" value="' + I.esc(shareUrl) + '"></div>' +
      '<div class="panel"><div class="panel-head"><h2>Hızlı işlem</h2></div><p class="small">Talebi kapatmak yeni teklif alımını durdurur; mevcut teklifler ve seçim korunur.</p><button type="submit" class="btn btn-danger btn-block" data-act="close-request" data-id="' + req.id + '">Talebi kapat</button></div></aside></div>';
  };
})(window.ITP);
