(function (I) {
  'use strict';
  I.viewSupplierDash = function () {
    var sup = Store.currentSupplier();
    if (!sup) { I.setFlash('Devam etmek için firma hesabınızla giriş yapın.', 'warn'); I.go('/firma/giris'); return ''; }
    Store.marksRead(sup.id);
    var rs = Store.state.requests.filter(function (r) { return r.status === 'open' && (sup.districts || []).indexOf(r.district) !== -1; }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    var offers = Store.supplierOffers(sup.id);
    var selected = offers.filter(function (o) { return o.status === 'selected'; }).length;
    var spent = Store.supplierPayments(sup.id).filter(function (p) { return p.status === 'paid'; }).reduce(function (a, p) { return a + Number(p.amount); }, 0);
    var notes = Store.notesFor(sup.id).slice(0, 6);
    var visible = sup.status === 'approved' ? rs : [];
    var reqRows = visible.map(function (r) {
      var mine = Store.offersFor(r.id).filter(function (o) { return o.supplier_id === sup.id; })[0];
      var count = Store.offerCount(r.id), action = '';
      if (mine) {
        if (mine.status === 'draft') action = '<a href="' + I.rel('/odeme/' + mine.id) + '" class="btn btn-primary btn-sm">Ödemeyi tamamla</a>';
        else if (mine.status === 'selected') action = '<span class="badge badge-green">Seçildiniz</span>';
        else if (mine.status === 'refunded') action = '<span class="badge badge-red">İade edildi</span>';
        else action = '<span class="badge badge-blue">Teklifiniz iletildi</span>';
      } else if (count >= Number(Store.state.settings.max_offers || 3)) action = '<span class="badge badge-amber">Teklif limiti doldu</span>';
      else action = '<a href="' + I.rel('/firma/talep/' + r.id) + '" class="btn btn-primary btn-sm">Teklif ver</a>';
      return '<div class="list-row" style="align-items:flex-start;padding:16px 0"><div class="thumb" style="margin-top:2px">' + I.esc(r.district.slice(0, 2).toUpperCase()) + '</div><div class="list-main"><div class="t">' + I.esc(r.district) + ' · ' + r.headcount + ' kişi · ' + I.esc(r.menu_type) + '</div><div class="s">' + I.esc(r.service_desc) + ' · Başlangıç ' + I.dt(r.start_date) + ' · ' + I.dt(r.created_at) + '</div><div class="s">Kurumsal müşteri · ' + count + '/' + Store.state.settings.max_offers + ' teklif verildi</div></div><div style="text-align:right">' + action + '<div class="s mt-8"><a class="link" href="' + I.rel('/firma/talep/' + r.id) + '">Detay</a></div></div></div>';
    }).join('');
    var offerRows = offers.map(function (o) {
      var r = Store.request(o.request_id) || {};
      var customer = o.status === 'selected' ? '<div class="small"><strong>' + I.esc(r.contact_name || '') + '</strong><br>' + I.esc(r.phone || '') + '<br>' + I.esc(r.email || '') + '</div>' : '<span class="small muted">Gizli</span>';
      return '<tr><td><a class="link" href="' + I.rel('/firma/talep/' + o.request_id) + '">' + I.esc(r.public_no || '') + '</a><div class="s muted">' + I.dt(o.created_at) + '</div></td><td>' + I.esc(r.district || '') + '</td><td class="num">' + I.money(o.total_price) + '<div class="s muted">' + I.money(o.unit_price) + '/kişi/gün</div></td><td>' + (o.code ? '<span class="badge badge-blue">Firma ' + I.esc(o.code) + '</span>' : '—') + '</td><td>' + I.badge(o.status) + '</td><td>' + customer + '</td></tr>';
    }).join('');
    var notesHtml = notes.map(function (n) {
      return '<div class="list-row"><div class="thumb" style="width:34px;height:34px;font-size:13px">' + I.icon('check', 15) + '</div><div class="list-main"><div class="t" style="font-size:13.5px">' + I.esc(n.title) + '</div><div class="s">' + I.dtt(n.created_at) + '</div></div></div>';
    }).join('') || '<div class="empty" style="padding:20px">Bildirim yok.</div>';
    return '<div class="page-head"><div><span class="eyebrow">Tedarikçi paneli</span><h1>' + I.esc(sup.company_name) + '</h1><p>' + I.esc(sup.code) + ' · ' + sup.capacity + ' kişi/gün kapasite · Teklif ücreti ' + I.money(Store.state.settings.offer_fee) + '</p></div><div class="flex wrap"><a href="' + I.rel('/firma/belgeler') + '" class="btn btn-ghost btn-sm">' + I.icon('doc', 15) + ' Belgelerim</a><a href="' + I.rel('/firma/profil/' + sup.id) + '" class="btn btn-ghost btn-sm">Herkese açık profil</a></div></div>' +
      (sup.status !== 'approved' ? '<div class="notice notice--gray mb-24"><strong>' + (sup.status === 'pending' ? 'Hesabınız onay bekliyor.' : 'Başvurunuz onaylanmadı.') + '</strong> ' + (sup.status === 'pending' ? 'Belgeleriniz yönetici incelemesinde. Onaylandığında ilçe kapsamınızdaki talepler burada listelenir.' : 'Eksik belgeleri Belgelerim sayfasından tamamlayabilirsiniz.') + '</div>' : '') +
      '<div class="kpis"><div class="kpi"><div class="k-label">Bölgenizde açık talep</div><div class="k-value">' + visible.length + '</div><div class="k-sub">' + (sup.districts || []).length + ' ilçe kapsamı</div></div><div class="kpi"><div class="k-label">Verilen teklif</div><div class="k-value">' + offers.filter(function (o) { return o.status !== 'draft'; }).length + '</div><div class="k-sub">Ödeme sonrası iletilen</div></div><div class="kpi"><div class="k-label">Seçilme</div><div class="k-value">' + selected + '</div><div class="k-sub">Müşteri sizi seçti</div></div><div class="kpi kpi--brand"><div class="k-label">Teklif ücreti harcaması</div><div class="k-value">' + I.money(spent) + '</div><div class="k-sub">Ödenen toplam</div></div></div>' +
      '<div class="grid split mt-24" id="talepler"><div class="panel"><div class="panel-head"><div><h2>Bölgenizdeki açık talepler</h2><div class="sub">Müşteri kimliği gizlidir · her talebe en fazla ' + Store.state.settings.max_offers + ' teklif</div></div><span class="badge badge-blue">' + visible.length + ' talep</span></div>' +
      (sup.status !== 'approved' ? '<div class="empty"><strong>Talep listesi onay sonrası açılır</strong>Belgeleriniz onaylandığında burada görünecek.</div>' : (!visible.length ? '<div class="empty"><strong>Şu an bölgenizde açık talep yok</strong>Yeni talepler geldiğinde burada listelenir.</div>' : reqRows)) + '</div><div><div class="panel"><div class="panel-head"><h2>Bildirimler</h2><span class="sub">' + notes.length + '</span></div>' + notesHtml + '</div><div class="panel"><div class="panel-head"><h2>İlçe kapsamınız</h2></div><div class="pill-row">' + (sup.districts || []).map(function (x) { return '<span class="pill">' + I.esc(x) + '</span>'; }).join('') + '</div><p class="small muted mt-16 mb-0">Kapsam değişikliği için yöneticiyle iletişime geçin.</p></div></div></div>' +
      '<div class="panel mt-24" id="teklifler"><div class="panel-head"><div><h2>Tekliflerim</h2><div class="sub">Teklif ücreti ödenmeden teklif müşteriye gösterilmez.</div></div><span class="badge badge-brand">' + offers.length + ' kayıt</span></div>' +
      (offers.length ? '<div class="table-wrap"><table><thead><tr><th>Talep</th><th>İlçe</th><th>Teklif</th><th>Firma kodu</th><th>Durum</th><th>Müşteri</th></tr></thead><tbody>' + offerRows + '</tbody></table></div>' : '<div class="empty"><strong>Henüz teklif vermediniz</strong>Bölgenizdeki taleplerden birini seçerek başlayın.</div>') + '</div>';
  };
})(window.ITP);
