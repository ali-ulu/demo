(function (I) {
  'use strict';
  I.trackBody = function (d) {
    var req = d.req, offers = d.offers, scores = d.scores, best = scores[0], selected = d.selected;
    var base = location.href.split('#')[0];
    var summaryUrl = base + '#/ozet/' + req.token;
    var table = '';
    if (offers.length) {
      var rows = [
        ['Toplam tutar', offers.map(function (o) { return '<span class="strong">' + I.money(o.total_price) + '</span>'; })],
        ['Kişi başı / gün', offers.map(function (o) { return I.money(o.unit_price); })],
        ['Puan', offers.map(function (o) { return '★ ' + Number(o.rating || 0).toFixed(1); })],
        ['Akıllı skor', offers.map(function (o) { return '<strong>' + (d.scoreById[o.id] || { total: 0 }).total + '/100</strong>'; })],
        ['Menü', offers.map(function (o) { return '<span class="small">' + I.esc(o.menu_summary) + '</span>'; })],
        ['Kapsam', offers.map(function (o) { return '<span class="small">' + I.esc((o.districts || []).join(', ')) + '</span>'; })]
      ];
      table = '<div class="panel mt-32"><div class="panel-head"><h2>Karşılaştırma tablosu</h2><span class="sub">Fiyatlar ' + req.service_days + ' iş günü üzerinden hesaplanmıştır.</span></div><div class="table-wrap"><table class="compare"><thead><tr><th>Kriter</th>' + offers.map(function (o) { return '<th>Firma ' + I.esc(o.code) + (o.status === 'selected' ? ' ★' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td>' + r[1].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>';
    }
    var smart = offers.length > 1 ? '<div class="panel mt-24 smart-compare"><div class="panel-head"><div><h2>Akıllı karşılaştırma</h2><div class="sub">Fiyat %55 · firma puanı %25 · menü %12 · ilçe kapsaması %8</div></div><span class="badge badge-brand">' + I.icon('spark', 12) + ' Öneri</span></div>' +
      scores.map(function (s) {
        var o = s.offer;
        return '<div class="score-row"><div class="score-label"><span class="code-chip" style="width:28px;height:28px;font-size:12px">' + I.esc(o.code) + '</span><div><strong>Firma ' + I.esc(o.code) + '</strong><div class="small muted">' + I.money(o.total_price) + ' · ★ ' + Number(o.rating || 0).toFixed(1) + '</div></div></div><div class="bar-track"><div class="bar-fill" style="width:' + s.total + '%"></div></div><strong class="score-num">' + s.total + '</strong></div>';
      }).join('') + '<div class="notice notice--green mt-16">' + I.icon('spark', 15) + ' <strong>Öneri:</strong> Firma ' + I.esc(best.offer.code) + ', fiyat ve firma puanı dengesiyle en yüksek akıllı skoru alıyor. Son karar sizin; tüm teklifler bağlayıcı değildir.</div></div>' : '';
    var share = '<div class="panel mt-24"><div class="panel-head"><h2>Anonim özeti paylaş</h2><span class="sub">Müşteri bilgisi içermez</span></div><div class="flex wrap"><input type="text" id="summaryUrl" class="grow" value="' + I.esc(summaryUrl) + '" readonly><button type="submit" class="btn btn-ghost btn-sm" data-copy="#summaryUrl">Kopyala</button><a class="btn btn-dark btn-sm" target="_blank" rel="noopener" href="' + I.wa('İstanbul toplu yemek talebi · ' + req.district + ' · ' + req.headcount + ' kişi · ' + req.menu_type + '\n' + summaryUrl) + '">' + I.icon('whatsapp', 15) + ' WhatsApp</a></div><p class="small muted mt-8 mb-0">Bu bağlantı yalnızca ilçe, kişi sayısı, hizmet ve menü bilgisini gösterir; ad, telefon ve adres gizlidir.</p></div>';
    var detail = '<div class="grid grid-2 mt-32"><div class="card card--soft"><h3 style="font-size:17px">Talebiniz</h3>' +
      I.kv([['İlçe', req.district], ['Kişi sayısı', req.headcount], ['Hizmet', req.service_desc], ['Menü', req.menu_type], ['Başlangıç', I.dt(req.start_date)], ['Notunuz', req.notes || '—']]) + '</div>' +
      '<div class="card card--flat"><h3 style="font-size:17px">Gizlilik</h3><p class="small mt-8">Adınız, telefonunuz ve açık adresiniz teklif aşamasında firmalara gösterilmez. Yalnızca seçtiğiniz firma bu bilgilere erişir. Teklifler bağlayıcı değildir; sözleşme firmayla doğrudan yapılır.</p><div class="notice notice--gray mt-8">Sorularınız için: <strong>+90 507 191 39 89</strong></div></div></div>';
    return table + smart + share + detail;
  };
})(window.ITP);
