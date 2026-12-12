(function (I) {
  'use strict';
  document.addEventListener('click', function (e) {
    var demoGo = e.target.closest('[data-demo-go]');
    if (demoGo) { switchDemo(demoGo.getAttribute('data-demo-go')); return; }
    var burger = e.target.closest('#appBurger');
    if (burger) {
      var d = document.getElementById('appDrawer');
      if (d) { d.hidden = !d.hidden; burger.setAttribute('aria-expanded', d.hidden ? 'false' : 'true'); }
      return;
    }
    var copy = e.target.closest('[data-copy]');
    if (copy) {
      var sel = copy.getAttribute('data-copy'), text = sel;
      if (sel && sel.charAt(0) === '#') { var el = document.querySelector(sel); text = el ? el.value : ''; }
      I.copyText(text || '', copy); return;
    }
    var share = e.target.closest('[data-share-wa]');
    if (share) { window.open(I.wa(share.getAttribute('data-share-wa') || ''), '_blank', 'noopener'); return; }
    var dlgBtn = e.target.closest('[data-dialog]');
    if (dlgBtn) { var dlg = document.getElementById(dlgBtn.getAttribute('data-dialog')); if (dlg) dlg.showModal(); return; }
    var closeBtn = e.target.closest('[data-close-dialog]');
    if (closeBtn) { var cd = closeBtn.closest('dialog'); if (cd) cd.close(); return; }
    var hc = e.target.closest('[data-hc]');
    if (hc) { var input = document.querySelector('form[data-wizard] [name=headcount]'); if (input) { input.value = hc.getAttribute('data-hc'); if (I.updateWizard) I.updateWizard(); } return; }
    var act = e.target.closest('[data-act]');
    if (act) doAction(act);
  });

  function switchDemo(role) {
    var path = role === 'admin' ? '/admin' : role === 'supplier' ? '/firma' : '/';
    if (role === 'admin') {
      Store.logoutSupplier();
      if (!Store.loginAdmin('admin@istanbultopluyemek.com', 'demo1234')) { I.setFlash('Demo yönetici oturumu açılamadı.', 'error'); I.render(); return; }
      I.setFlash('Demo yönetici oturumu açıldı. Tüm yönetim panelleri üst menüde.', 'success');
    } else if (role === 'supplier') {
      Store.logoutAdmin();
      if (!Store.loginSupplier('firma@demo.com', 'demo1234')) { I.setFlash('Demo firma oturumu açılamadı.', 'error'); I.render(); return; }
      I.setFlash('Demo firma oturumu açıldı. Panel, belgeler ve teklif ekranları hazır.', 'success');
    } else {
      Store.logoutAdmin(); Store.logoutSupplier();
      I.setFlash('Müşteri görünümüne geçildi.', 'success');
    }
    if (I.currentPath() === path) I.render(); else I.go(path);
  }

  function doAction(el) {
    var act = el.getAttribute('data-act'), id = Number(el.getAttribute('data-id') || 0);
    if (act === 'logout-supplier') { Store.logoutSupplier(); I.setFlash('Firma oturumu kapatıldı.', 'success'); I.go('/firma/giris'); return; }
    if (act === 'logout-admin') { Store.logoutAdmin(); I.setFlash('Yönetici oturumu kapatıldı.', 'success'); I.go('/admin/giris'); return; }
    if (act === 'approve-supplier') { Store.approveSupplier(id); I.setFlash('Firma onaylandı; belgeleri de onaylandı.', 'success'); I.render(); return; }
    if (act === 'reject-supplier') { var reason = prompt('Red gerekçesi (firmaya bildirilecek):', 'Belgeleriniz uygun bulunmadı. Lütfen eksik belgeleri tamamlayın.'); if (reason === null) return; Store.rejectSupplier(id, reason); I.setFlash('Firma reddedildi.', 'warn'); I.render(); return; }
    if (act === 'suspend-supplier') { if (!confirm('Firma askıya alınsın mı? Teklif veremeyecek.')) return; Store.suspendSupplier(id); I.setFlash('Firma askıya alındı.', 'warn'); I.render(); return; }
    if (act === 'close-request') { if (!confirm('Talep kapatılsın mı? Yeni teklif alınmayacak.')) return; Store.closeRequest(id); I.setFlash('Talep kapatıldı.', 'success'); I.render(); return; }
    if (act === 'refund') { var r = Store.refundPayment(id); I.setFlash(r.error ? r.error : 'Ödeme iade edildi ve teklif yayından kaldırıldı.', r.error ? 'error' : 'success'); I.render(); return; }
    if (act === 'doc-approve') { Store.setDocumentStatus(id, 'approved'); I.setFlash('Belge onaylandı.', 'success'); I.render(); return; }
    if (act === 'doc-reject') { Store.setDocumentStatus(id, 'rejected'); I.setFlash('Belge reddedildi.', 'warn'); I.render(); return; }
    if (act === 'reset-demo') { if (!confirm('Tüm demo verisi sıfırlanacak. Emin misiniz?')) return; Store.reset(); I.setFlash('Demo verisi sıfırlandı.', 'success'); I.go('/admin'); return; }
    if (act === 'open-link') { var v = (document.getElementById('pasteLink') || {}).value || ''; var m = v.match(/#\/(?:takip|ozet)\/([A-Za-z0-9_-]+)/); if (m) I.go('/takip/' + m[1]); else I.setFlash('Geçerli bir takip bağlantısı yapıştırın.', 'error'); return; }
    if (act === 'edit-ad') {
      var ad = Store.state.district_ads.filter(function (x) { return x.id === id; })[0];
      var form = document.querySelector('form[data-form="ad"]');
      if (ad && form) { form.district.value = ad.district; form.headline.value = ad.headline || ''; form.subline.value = ad.subline || ''; form.sponsor_supplier_id.value = ad.sponsor_supplier_id || ''; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    if (act === 'doc-preview') {
      var doc = Store.state.documents.filter(function (x) { return x.id === id; })[0];
      if (!doc) return;
      var sup = Store.supplier(doc.supplier_id), dlg = document.getElementById('docDialog'), body = document.getElementById('docDialogBody');
      if (dlg && body) {
        body.innerHTML = '<div class="doc-preview"><div class="doc-seal">' + I.icon('shield', 30) + '</div><h3>' + I.esc(doc.doc_type) + '</h3><p class="small muted">' + I.esc(sup ? sup.company_name : '') + '</p><div class="doc-lines"><span></span><span></span><span></span><span></span></div><p class="small">Dosya: <strong>' + I.esc(doc.filename) + '</strong></p><div class="notice notice--gray">Bu bir demo belge önizlemesidir; gerçek dosya içeriği yüklenmez.</div></div>';
        dlg.showModal();
      }
    }
  }

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    var fd = new FormData(f), kind = f.getAttribute('data-form');
    if (kind === 'request') {
      var d = {}; fd.forEach(function (v, k) { d[k] = v; });
      var errs = [];
      if (!d.district || Store.state.districts.indexOf(d.district) === -1) errs.push('Geçerli bir ilçe seçin.');
      if (!(Number(d.headcount) >= 10 && Number(d.headcount) <= 10000)) errs.push('Kişi sayısı 10–10.000 arasında olmalı.');
      ['contact_name', 'phone', 'email', 'address'].forEach(function (k) { if (!String(d[k] || '').trim()) errs.push(k + ' zorunludur.'); });
      if (!d.kvkk) errs.push('KVKK onayı gerekli.');
      if (errs.length) { I.setDraft(d); I.setFlash(errs.join(' '), 'error'); I.render(); return; }
      var req = Store.createRequest(d); I.setDraft(null);
      I.setFlash('Talebiniz oluşturuldu. Takip bağlantınız hazır.', 'success'); I.go('/talep/alindi/' + req.token); return;
    }
    if (kind === 'track') {
      var req2 = Store.requestByNo(fd.get('public_no'), fd.get('phone'));
      if (!req2) { I.setFlash('Talep numarası ve telefon eşleşmedi. Hazır demo taleplerini deneyin.', 'error'); I.render(); return; }
      I.go('/takip/' + req2.token); return;
    }
    if (kind === 'select') {
      var err = Store.selectOffer(fd.get('token'), fd.get('offer_id'), fd.get('consent'));
      if (err) { I.setFlash(err, 'error'); I.render(); return; }
      var dl = f.closest('dialog'); if (dl) dl.close();
      I.setFlash('Firma ile eşleşme sağlandı. İletişim bilgileri açıldı.', 'success');
      var tp = '/takip/' + fd.get('token');
      if (I.currentPath() === tp) I.render(); else I.go(tp);
      return;
    }
    if (kind === 'login-supplier') {
      var sup = Store.loginSupplier(fd.get('email'), fd.get('password'));
      if (!sup) { I.setFlash('E-posta veya şifre hatalı.', 'error'); I.render(); return; }
      I.setFlash('Hoş geldiniz, ' + sup.company_name + '.', 'success'); I.go('/firma'); return;
    }
    if (kind === 'login-admin') {
      if (!Store.loginAdmin(fd.get('email'), fd.get('password'))) { I.setFlash('E-posta veya şifre hatalı.', 'error'); I.render(); return; }
      I.setFlash('Yönetim paneline hoş geldiniz.', 'success'); I.go('/admin'); return;
    }
    if (kind === 'apply') {
      var a = {};
      fd.forEach(function (v, k) { if (k !== 'districts' && k !== 'menu_types' && k.indexOf('doc_') !== 0 && k.indexOf('password') !== 0 && k !== 'kvkk') a[k] = v; });
      a.districts = fd.getAll('districts'); a.menu_types = fd.getAll('menu_types');
      var errs2 = [];
      ['company_name', 'contact_name', 'email', 'phone', 'tax_no'].forEach(function (k) { if (!String(a[k] || '').trim()) errs2.push(k + ' zorunludur.'); });
      if (!a.districts.length) errs2.push('En az bir hizmet ilçesi seçin.');
      if (String(fd.get('password') || '').length < 6) errs2.push('Şifre en az 6 karakter olmalı.');
      if (fd.get('password') !== fd.get('password2')) errs2.push('Şifreler eşleşmiyor.');
      if (!fd.get('kvkk')) errs2.push('KVKK onayı gerekli.');
      var docs = [];
      for (var i = 0; i < 3; i++) { var file = f.querySelector('[name=doc_file_' + i + ']'); if (file && file.files && file.files[0]) docs.push({ doc_type: fd.get('doc_type_' + i), filename: file.files[0].name }); }
      if (!docs.length) errs2.push('En az bir işletme belgesi yükleyin.');
      if (errs2.length) { I.applyDraft = a; I.setFlash(errs2.join(' '), 'error'); I.render(); return; }
      var res = Store.applySupplier(a, docs);
      if (res.error) { I.applyDraft = a; I.setFlash(res.error, 'error'); I.render(); return; }
      I.applyDraft = null; I.setFlash('Başvurunuz alındı. Belgeleriniz yönetici onayına gönderildi.', 'success'); I.go('/firma'); return;
    }
    if (kind === 'offer') {
      var sup2 = Store.currentSupplier(), req3 = Store.request(fd.get('rid'));
      if (!sup2 || !req3) { I.setFlash('Talep bulunamadı.', 'error'); I.render(); return; }
      var r = Store.createOffer(sup2, req3, fd.get('unit_price'), fd.get('menu_summary'), fd.get('notes'));
      if (r.error) { I.setFlash(r.error, 'error'); I.render(); return; }
      I.setFlash('Teklif taslağı hazır. Teklif ücretini ödeyerek müşteriye gönderin.', 'success'); I.go('/odeme/' + r.offer.id); return;
    }
    if (kind === 'pay') {
      var sup3 = Store.currentSupplier(), o = Store.offer(fd.get('oid'));
      if (!sup3 || !o) { I.setFlash('Teklif bulunamadı.', 'error'); I.render(); return; }
      var pay = Store.payOffer(sup3, o, fd.get('card_number'));
      if (pay.error) { I.setFlash(pay.error, 'error'); I.render(); return; }
      I.setFlash('Ödeme başarılı; teklifiniz müşteriye iletildi.', 'success'); I.go('/odeme/' + o.id + '/basarili'); return;
    }
    if (kind === 'upload-doc') {
      var sup4 = Store.currentSupplier(), fileEl = f.querySelector('[name=document]');
      if (!sup4 || !fileEl || !fileEl.files[0]) { I.setFlash('Dosya seçin.', 'error'); I.render(); return; }
      var ext = fileEl.files[0].name.split('.').pop().toLowerCase();
      if (['pdf', 'jpg', 'jpeg', 'png'].indexOf(ext) === -1) { I.setFlash('Yalnızca PDF, JPG veya PNG yükleyebilirsiniz.', 'error'); I.render(); return; }
      Store.addDocument(sup4.id, fd.get('doc_type'), fileEl.files[0].name);
      I.setFlash('Belge yüklendi, yönetici onayına gönderildi.', 'success'); I.render(); return;
    }
    if (kind === 'settings') { Store.saveSettings(Object.fromEntries(fd.entries())); I.setFlash('Ayarlar güncellendi.', 'success'); I.render(); return; }
    if (kind === 'ad') { Store.saveAd(Object.fromEntries(fd.entries())); I.setFlash('İlçe bannerı kaydedildi.', 'success'); I.render(); return; }
  });

  document.addEventListener('input', function (e) {
    if (e.target.closest('form[data-wizard]') && I.updateWizard) I.updateWizard();
    if (e.target.id === 'unit_price') {
      var f = e.target.closest('form[data-form="offer"]'); if (!f) return;
      var hc = Number(f.getAttribute('data-headcount') || 0), days = Number(f.getAttribute('data-days') || 0);
      var prev = document.getElementById('totalPreview');
      if (prev) { var v = Store.num(e.target.value); prev.textContent = v > 0 ? I.money(v * hc * days) : '—'; }
    }
  });
  document.addEventListener('change', function (e) { if (e.target.closest('form[data-wizard]') && I.updateWizard) I.updateWizard(); });

  window.addEventListener('hashchange', I.render);
  I.render();
})(window.ITP);
