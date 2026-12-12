(function (I) {
  'use strict';
  I.viewSupplierLogin = function () {
    return '<section class="section"><div class="narrow" style="max-width:560px"><div class="card" style="padding:36px"><span class="eyebrow">Tedarikçi</span><h1 style="font-family:var(--sans);font-weight:800;font-size:30px">Firma girişi</h1><p class="small">Onaylı firma hesabınızla giriş yapın; ilçe kapsamınızdaki taleplere teklif verin.</p>' +
      '<form class="mt-24" data-form="login-supplier"><div class="field"><label for="email">E-posta</label><input type="email" id="email" name="email" value="firma@demo.com" required autofocus></div><div class="field mt-16"><label for="password">Şifre</label><input type="password" id="password" name="password" value="demo1234" required></div><button type="submit" class="btn btn-primary btn-block mt-24">Giriş Yap</button></form>' +
      '<div class="notice notice--blue mt-24"><strong>Demo hesabı</strong><br>E-posta: <strong>firma@demo.com</strong> · Şifre: <strong>demo1234</strong></div><p class="small mt-16 mb-0">Hesabınız yok mu? <a class="link" href="' + I.rel('/firma/basvuru') + '">Firma başvurusu yapın</a>.</p></div></div></section>';
  };
  I.viewSupplierApply = function () {
    var d = I.applyDraft || {};
    var districts = Store.state.districts.map(function (x) {
      return '<label class="check-mini"><input type="checkbox" name="districts" value="' + I.esc(x) + '"' + ((d.districts || []).indexOf(x) !== -1 ? ' checked' : '') + '><span>' + I.esc(x) + '</span></label>';
    }).join('');
    var menus = Store.state.menu_types.map(function (x) {
      return '<label class="check-mini"><input type="checkbox" name="menu_types" value="' + I.esc(x) + '"' + ((d.menu_types || []).indexOf(x) !== -1 ? ' checked' : '') + '><span>' + I.esc(x) + '</span></label>';
    }).join('');
    var docTypes = ['Vergi Levhası', 'Gıda Üretim / İşletme Kayıt Belgesi', 'Hijyen Sertifikası (ISO 22000)', 'Ticaret Sicil Gazetesi', 'Diğer'];
    var docRows = [0, 1, 2].map(function (i) {
      return '<div class="doc-upload-row"><select name="doc_type_' + i + '">' + docTypes.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select><input type="file" name="doc_file_' + i + '" accept=".pdf,.jpg,.jpeg,.png"><span class="small muted">PDF/JPG/PNG</span></div>';
    }).join('');
    return '<div class="small muted mb-8"><a href="./index.html">Ana Sayfa</a> / Firma başvurusu</div><div class="page-head"><div><span class="eyebrow">Tedarikçi başvurusu</span><h1>Firmanızı platforma ekleyin</h1><p>Belgeleriniz yönetici onayından geçtikten sonra ilçe kapsamınızdaki taleplere teklif verebilirsiniz.</p></div><a class="btn btn-ghost btn-sm" href="' + I.rel('/firma/giris') + '">Zaten hesabım var</a></div>' +
      '<form class="form-card" data-form="apply"><div id="formError" class="form-error" hidden></div><div class="fieldset-title">Firma bilgileri</div><div class="form-grid">' +
      '<div class="field"><label>Firma adı *</label><input name="company_name" value="' + I.esc(d.company_name || '') + '" required></div><div class="field"><label>Yetkili adı *</label><input name="contact_name" value="' + I.esc(d.contact_name || '') + '" required></div>' +
      '<div class="field"><label>E-posta *</label><input type="email" name="email" value="' + I.esc(d.email || '') + '" required></div><div class="field"><label>Telefon *</label><input type="tel" name="phone" value="' + I.esc(d.phone || '') + '" required></div>' +
      '<div class="field"><label>Vergi no *</label><input name="tax_no" value="' + I.esc(d.tax_no || '') + '" required></div><div class="field"><label>Günlük kapasite (kişi)</label><input type="number" name="capacity" min="0" value="' + I.esc(d.capacity || '') + '"></div></div>' +
      '<div class="fieldset-title">Hizmet ilçeleri *</div><div class="check-grid">' + districts + '</div><div class="fieldset-title">Menü yetkinlikleri</div><div class="check-grid">' + menus + '</div>' +
      '<div class="field mt-24"><label>Firma hakkında</label><textarea name="about" placeholder="Üretim tesisi, deneyim, teslimat modeli…">' + I.esc(d.about || '') + '</textarea></div>' +
      '<div class="fieldset-title">İşletme belgeleri *</div><div class="notice notice--blue mb-16">' + I.icon('doc', 15) + ' En az bir belge yükleyin. Demo önizlemede dosya içeriği saklanmaz; dosya adı ve belge türü kaydedilir.</div>' + docRows +
      '<div class="fieldset-title">Hesap</div><div class="form-grid"><div class="field"><label>Şifre *</label><input type="password" name="password" minlength="6" required></div><div class="field"><label>Şifre tekrar *</label><input type="password" name="password2" minlength="6" required></div></div>' +
      '<label class="check mt-16"><input type="checkbox" name="kvkk" required><span>KVKK aydınlatma metnini okudum; belgelerimin doğruluğunu onaylıyorum.</span></label><button type="submit" class="btn btn-primary btn-block mt-24">Başvuruyu Gönder ' + I.icon('arrow', 17) + '</button></form>';
  };
})(window.ITP);
