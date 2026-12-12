(function (I) {
  'use strict';
  var draft = null;
  I.setDraft = function (d) { draft = d; };
  I.viewRequest = function () {
    var d = draft || {};
    var districts = Store.state.districts.map(function (x) {
      return '<option value="' + I.esc(x) + '"' + (d.district === x ? ' selected' : '') + '>' + I.esc(x) + '</option>';
    }).join('');
    var services = Object.keys(Store.state.service_options).map(function (k) {
      var v = Store.state.service_options[k];
      return '<option value="' + k + '"' + ((d.service || '5g') === k ? ' selected' : '') + '>' + I.esc(v[0]) + '</option>';
    }).join('');
    var menus = Store.state.menu_types.map(function (m) {
      return '<label class="choice"><input type="radio" name="menu_type" value="' + I.esc(m) + '"' + ((d.menu_type || Store.state.menu_types[0]) === m ? ' checked' : '') + '><span>' + I.esc(m) + '</span></label>';
    }).join('');
    return '<div class="small muted mb-8"><a href="./index.html">Ana Sayfa</a> / Talep oluştur</div>' +
      '<div class="page-head"><div><span class="eyebrow">Müşteri talebi</span><h1>Ücretsiz talep oluşturun</h1><p>Yaklaşık 1 dakika. Talebiniz yalnızca ilçenizde hizmet veren onaylı firmalara gösterilir.</p></div><a href="' + I.rel('/takip') + '" class="btn btn-ghost btn-sm">Talebim var, teklifleri göster</a></div>' +
      '<div class="grid split"><form method="post" class="form-card" id="talepForm" data-wizard data-form="request"><div id="formError" class="form-error" hidden></div>' +
      '<div class="fieldset-title">Talep detayları</div><div class="form-grid">' +
      '<div class="field"><label for="district">İlçe *</label><select id="district" name="district" required><option value="">Seçin…</option>' + districts + '</select></div>' +
      '<div class="field"><label for="headcount">Kişi sayısı *</label><input type="number" id="headcount" name="headcount" min="10" max="10000" step="1" value="' + I.esc(d.headcount || '') + '" placeholder="Örn. 250" required><div class="hint">10–10.000 kişi arası.</div><div class="hc-chips"><button type="button" data-hc="50">50</button><button type="button" data-hc="100">100</button><button type="button" data-hc="250">250</button><button type="button" data-hc="500">500</button></div></div>' +
      '<div class="field"><label for="service">Hizmet günleri *</label><select id="service" name="service">' + services + '</select></div>' +
      '<div class="field"><label for="start_date">Başlangıç tarihi</label><input type="date" id="start_date" name="start_date" value="' + I.esc(d.start_date || '') + '"></div>' +
      '<div class="field full"><label>Menü tercihi *</label><div class="choice-grid">' + menus + '</div></div></div>' +
      '<div class="fieldset-title">İletişim bilgileri</div><div class="notice notice--blue mb-16">' + I.icon('lock', 15) + ' Firma teklif verirken adınız, telefonunuz ve açık adresiniz <strong>gizli tutulur</strong>. Bilgileriniz yalnızca sizin seçtiğiniz firmayla paylaşılır.</div>' +
      '<div class="form-grid"><div class="field"><label for="company">Kurum / şirket adı</label><input type="text" id="company" name="company" value="' + I.esc(d.company || '') + '" placeholder="Örn. Nova Yazılım A.Ş."></div>' +
      '<div class="field"><label for="contact_name">Ad soyad *</label><input type="text" id="contact_name" name="contact_name" value="' + I.esc(d.contact_name || '') + '" required></div>' +
      '<div class="field"><label for="phone">Telefon *</label><input type="tel" id="phone" name="phone" value="' + I.esc(d.phone || '') + '" placeholder="05xx xxx xx xx" required></div>' +
      '<div class="field"><label for="email">E-posta *</label><input type="email" id="email" name="email" value="' + I.esc(d.email || '') + '" required></div>' +
      '<div class="field full"><label for="address">Açık adres *</label><textarea id="address" name="address" placeholder="Mahalle, sokak, bina no, kat — teslimat için gerekli" required>' + I.esc(d.address || '') + '</textarea></div>' +
      '<div class="field full"><label for="notes">Ek notlar</label><textarea id="notes" name="notes" placeholder="Alerji, vejetaryen kişi sayısı, teslimat saati, vardiya bilgisi…">' + I.esc(d.notes || '') + '</textarea></div></div>' +
      '<label class="check mt-16"><input type="checkbox" name="kvkk" required><span>Talebimin onaylı yemek firmalarına iletilmesini ve seçtiğim firma ile iletişim bilgilerimin paylaşılmasını kabul ediyorum. <a class="link" href="./kvkk.html" target="_blank" rel="noopener">KVKK aydınlatma metni</a></span></label>' +
      '<button type="submit" class="btn btn-primary btn-block mt-24">Talebi Gönder ' + I.icon('arrow', 17) + '</button>' +
      '<p class="small muted center mt-8 mb-0">Talep oluşturmak ücretsizdir. Ödeme yalnızca teklif veren firmalar tarafından yapılır.</p></form>' +
      '<aside class="wizard-wrap"><div class="wizard"><div class="wizard-head"><span class="eyebrow">Akıllı menü sihirbazı</span><h3>Bütçenizi anında görün</h3><p class="small mb-0">Seçimlerinize göre tahmini pazar aralığı ve ilçe kapsaması.</p></div>' +
      '<div class="wizard-kpis"><div><span>İlçe kapsaması</span><strong id="wizSup">—</strong></div><div><span>Hesaplanan gün</span><strong id="wizDays">—</strong></div></div>' +
      '<div class="wiz-range"><span>Tahmini aylık bütçe</span><strong id="wizRange">—</strong><small id="wizUnit">İlçe ve kişi sayısı seçin</small></div>' +
      '<div class="wiz-bars" id="wizBars"></div><div class="wiz-note" id="wizNote">' + I.icon('spark', 15) + ' Öneri için ilçe ve kişi sayısı girin.</div><div class="wiz-foot">' + I.icon('shield', 14) + ' 3 firmaya kadar ücretsiz karşılaştırma</div></div><div id="wizAd"></div>' +
      '<div class="card card--soft mt-16"><h3 style="font-size:16px">Talebiniz sonrası</h3>' +
      '<div class="list-row"><div class="thumb">1</div><div class="list-main"><div class="t">Talep numarası</div><div class="s">Takip bağlantınız oluşturulur.</div></div></div>' +
      '<div class="list-row"><div class="thumb">2</div><div class="list-main"><div class="t">Onaylı firmalar</div><div class="s">İlçenizde hizmet veren firmalar talebi görür.</div></div></div>' +
      '<div class="list-row"><div class="thumb">3</div><div class="list-main"><div class="t">En fazla 3 teklif</div><div class="s">Teklif ücretini ödeyen ilk 3 firma iletilir.</div></div></div></div></aside></div>';
  };
})(window.ITP);
