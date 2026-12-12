(function (I) {
  'use strict';
  var RANGES = {
    'Tabldot (4 kap)': [105, 135], 'Tabldot (3 kap)': [90, 115], 'Günlük Program': [110, 145],
    'Etkinlik Büfesi': [190, 320], 'Toplantı Büfe': [150, 240],
    'Vegan/Vejetaryen': [115, 155], 'Glutensiz': [125, 170]
  };
  function rangeFor(m) { return RANGES[m] || [105, 135]; }
  function fmtRange(a, b) { return I.money(Math.round(a)) + ' – ' + I.money(Math.round(b)); }
  I.updateWizard = function () {
    var form = document.querySelector('form[data-wizard]');
    if (!form) return;
    var district = form.querySelector('[name=district]').value;
    var hc = Store.num(form.querySelector('[name=headcount]').value);
    var svc = Store.service(form.querySelector('[name=service]').value);
    var menuEl = form.querySelector('[name=menu_type]:checked');
    var menu = menuEl ? menuEl.value : Store.state.menu_types[0];
    var range = rangeFor(menu), days = svc[1];
    var wizSup = document.getElementById('wizSup');
    var wizDays = document.getElementById('wizDays');
    var wizRange = document.getElementById('wizRange');
    var wizUnit = document.getElementById('wizUnit');
    var wizBars = document.getElementById('wizBars');
    var wizNote = document.getElementById('wizNote');
    if (!wizSup) return;
    var adEl = document.getElementById('wizAd');
    if (adEl) adEl.innerHTML = district ? I.adBanner(district) : '';
    var stats = district ? Store.districtStats(district) : { suppliers: 0, open: 0 };
    wizSup.textContent = district ? stats.suppliers + ' onaylı firma' : 'İlçe seçin';
    wizDays.textContent = days + ' gün';
    if (!district || !hc) {
      wizRange.textContent = '—'; wizUnit.textContent = 'İlçe ve kişi sayısı seçin'; wizBars.innerHTML = '';
      wizNote.innerHTML = I.icon('spark', 15) + ' Öneri için ilçe ve kişi sayısı girin.';
      return;
    }
    var low = hc * days * range[0], high = hc * days * range[1];
    var mid = (low + high) / 2;
    wizRange.textContent = fmtRange(low, high);
    wizUnit.textContent = I.money(range[0]) + ' – ' + I.money(range[1]) + ' / kişi / gün · ' + days + ' gün';
    var max = high || 1;
    var rows = [
      ['Ekonomik', range[0] * 0.94, 'price'],
      ['Dengeli', (range[0] + range[1]) / 2, 'best'],
      ['Premium', range[1] * 1.06, 'premium']
    ];
    wizBars.innerHTML = rows.map(function (r) {
      var total = hc * days * r[1];
      var pct = Math.max(12, Math.min(100, Math.round(total / (max * 1.06) * 100)));
      return '<div class="wiz-bar ' + r[2] + '"><div class="wiz-bar-top"><span>' + r[0] + '</span><strong>' + I.money(Math.round(total)) + '</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div></div>';
    }).join('');
    wizNote.innerHTML = I.icon('spark', 15) + ' <strong>Dengeli menü</strong> öneriliyor: ' + I.money(Math.round(mid)) + ' / ay. İlçenizde ' + stats.suppliers + ' onaylı firma var' + (stats.open ? ' ve şu an ' + stats.open + ' açık talep bulunuyor.' : '.');
  };
  I.viewRequestDone = function (t) {
    var req = Store.requestByToken(t);
    if (!req) return I.viewNotFound();
    var base = location.href.split('#')[0];
    var track = base + '#/takip/' + req.token;
    return '<section class="section"><div class="narrow" style="max-width:760px"><div class="card" style="text-align:center;padding:46px 34px">' +
      '<div class="icon-circle" style="margin:0 auto 18px;width:60px;height:60px;border-radius:50%;background:var(--green-soft);color:var(--green)">' + I.icon('check', 28) + '</div>' +
      '<span class="eyebrow">Talep alındı</span><h2 style="font-family:var(--sans);font-weight:800;font-size:32px">Talebiniz onaylı firmalara iletildi</h2>' +
      '<p class="mt-8">Talep numaranız <strong>' + I.esc(req.public_no) + '</strong>. İlçenizde hizmet veren firmalar talebi inceleyip teklif hazırlayabilir.</p>' +
      '<div class="progress mt-32"><div class="done">Talep oluşturuldu</div><div class="active">Firmalar teklif veriyor</div><div>Karşılaştırma</div><div>Firma seçimi</div></div>' +
      '<div class="notice notice--blue" style="text-align:left"><strong>Takipte kalın.</strong> Teklifler geldikçe bu bağlantıdan görebilirsiniz. Bağlantıyı kaydedin veya WhatsApp’ta kendinize gönderin.</div>' +
      '<div class="field mt-24" style="text-align:left"><label>Takip bağlantınız</label><input type="text" id="trackUrl" value="' + I.esc(track) + '" readonly onclick="this.select()"></div>' +
      '<div class="flex wrap mt-16"><a href="' + I.rel('/takip/' + req.token) + '" class="btn btn-primary grow">Teklifleri görüntüle ' + I.icon('arrow', 17) + '</a>' +
      '<button type="button" class="btn btn-ghost" data-copy="#trackUrl">Bağlantıyı kopyala</button>' +
      '<a class="btn btn-ghost" target="_blank" rel="noopener" href="' + I.wa('Toplu yemek talebim: ' + req.public_no + ' · ' + track) + '">' + I.icon('whatsapp', 16) + ' Paylaş</a></div>' +
      '<p class="small muted mt-16 mb-0">Talebinizde adınız, telefonunuz ve açık adresiniz firmalara gösterilmez.</p></div>' +
      '<div class="grid grid-2 mt-24"><div class="card card--soft"><h3 style="font-size:17px">Talep özeti</h3>' +
      I.kv([['İlçe', req.district], ['Kişi sayısı', req.headcount + ' kişi'], ['Hizmet', req.service_desc], ['Menü', req.menu_type], ['Başlangıç', I.dt(req.start_date)]]) +
      '</div><div class="card card--flat"><h3 style="font-size:17px">Sonraki adım</h3><p class="small mt-8">Teklifler geldiğinde firmalar <strong>Firma A, Firma B, Firma C</strong> kodlarıyla listelenir. Görüşmek istediğiniz firmayı seçtiğinizde kimlik ve iletişim bilgileri karşılıklı açılır.</p><a href="' + I.rel('/takip/' + req.token) + '" class="link">Takip ekranını aç ' + I.icon('arrow', 14) + '</a></div></div></div></section>';
  };
})(window.ITP);
