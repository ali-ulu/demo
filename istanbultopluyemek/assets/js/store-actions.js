(function () {
  'use strict';
  var S = window.Store;
  function nextId(key) { var st = S.state, v = st.seq[key] || 1; st.seq[key] = v + 1; return v; }
  function now() { return new Date().toISOString(); }
  function token() {
    var chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '', a = new Uint8Array(10);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) out += chars[a[i] % chars.length];
    return out;
  }
  S.notify = function (sid, title, body) {
    S.state.notifications.push({ id: nextId('notification'), supplier_id: Number(sid), title: title, body: body, created_at: now(), read_at: null });
  };
  S.marksRead = function (sid) {
    S.state.notifications.forEach(function (n) { if (n.supplier_id === Number(sid) && !n.read_at) n.read_at = now(); });
    S.save();
  };
  S.createRequest = function (d) {
    var id = nextId('request'), svc = S.service(d.service), year = new Date().getFullYear();
    var req = {
      id: id, public_no: 'TAL-' + year + '-' + String(id).padStart(4, '0'), token: token(),
      district: d.district, headcount: Number(d.headcount), service_desc: svc[0], service_days: svc[1],
      start_date: d.start_date || null, menu_type: d.menu_type, company: d.company || '',
      contact_name: d.contact_name, phone: d.phone, email: d.email, address: d.address,
      notes: d.notes || '', status: 'open', created_at: now()
    };
    S.state.requests.unshift(req); S.save(); return req;
  };
  S.selectOffer = function (t, offerId, consent) {
    if (!consent) return 'İletişim bilgilerinizin paylaşılması için onay vermelisiniz.';
    var req = S.requestByToken(t);
    if (!req) return 'Talep bulunamadı.';
    if (req.status === 'matched') return 'Bu talep için firma seçimi zaten yapıldı.';
    if (req.status !== 'open') return 'Bu talep teklif almaya kapatıldı.';
    var offer = S.offer(offerId);
    if (!offer || offer.request_id !== req.id || offer.status !== 'paid') return 'Seçilecek teklif bulunamadı.';
    offer.status = 'selected';
    S.state.offers.forEach(function (o) {
      if (o.request_id === req.id && o.id !== offer.id && o.status === 'paid') o.status = 'rejected';
    });
    req.status = 'matched';
    S.notify(offer.supplier_id, 'Müşteri firmanızı seçti',
      req.public_no + ' · ' + req.district + ' · ' + req.headcount + ' kişi talebinde müşteri sizinle görüşmek istiyor. İletişim: ' +
      req.contact_name + ' · ' + req.phone + ' · ' + req.email + ' · ' + req.address);
    S.save(); return null;
  };
  S.applySupplier = function (d, docs) {
    var email = String(d.email || '').trim().toLowerCase();
    if (S.state.suppliers.some(function (x) { return x.email === email; })) return { error: 'Bu e-posta ile bir başvuru zaten var.' };
    var id = nextId('supplier'), sup = {
      id: id, code: 'TY-' + Math.random().toString(16).slice(2, 6).toUpperCase(),
      company_name: d.company_name, contact_name: d.contact_name, email: email, phone: d.phone,
      password: d.password, tax_no: d.tax_no, districts: d.districts || [], capacity: Number(d.capacity) || 0,
      menu_types: d.menu_types || [], about: d.about || '', status: 'pending', rating: 0, sponsored: 0,
      sponsor_note: null, created_at: now(), approved_at: null
    };
    S.state.suppliers.push(sup);
    (docs || []).forEach(function (doc) {
      S.state.documents.push({ id: nextId('document'), supplier_id: id, doc_type: doc.doc_type, filename: doc.filename, stored_name: null, status: 'pending', uploaded_at: now() });
    });
    S.state.session.supplier_id = id; S.save();
    return { supplier: sup };
  };
  S.addDocument = function (sid, docType, filename) {
    S.state.documents.push({ id: nextId('document'), supplier_id: Number(sid), doc_type: docType, filename: filename, stored_name: null, status: 'pending', uploaded_at: now() });
    S.save();
  };
  S.setDocumentStatus = function (docId, status) {
    var d = S.state.documents.filter(function (x) { return x.id === Number(docId); })[0];
    if (d) { d.status = status; S.save(); }
  };
  S.loginSupplier = function (email, password) {
    var sup = S.state.suppliers.filter(function (s) { return s.email === String(email || '').trim().toLowerCase() && s.password === password; })[0];
    if (!sup) return null;
    S.state.session.supplier_id = sup.id; S.save(); return sup;
  };
  S.logoutSupplier = function () { S.state.session.supplier_id = null; S.save(); };
  S.loginAdmin = function (email, password) {
    var a = S.state.admin;
    if (a.email !== String(email || '').trim().toLowerCase() || a.password !== password) return false;
    S.state.session.admin = true; S.save(); return true;
  };
  S.logoutAdmin = function () { S.state.session.admin = false; S.save(); };
})();
(function () {
  'use strict';
  var S = window.Store;
  function nextId(key) { var st = S.state, v = st.seq[key] || 1; st.seq[key] = v + 1; return v; }
  function now() { return new Date().toISOString(); }
  S.createOffer = function (sup, req, unit, menu, notes) {
    if (!sup || sup.status !== 'approved') return { error: 'Firma hesabınız onaylanmadan teklif veremezsiniz.' };
    if (req.status !== 'open') return { error: 'Bu talep teklif almaya kapatıldı.' };
    if (S.offerCount(req.id) >= Number(S.state.settings.max_offers || 3)) return { error: 'Bu talep teklif limitine ulaştı.' };
    if (S.offersFor(req.id).some(function (o) { return o.supplier_id === sup.id; })) return { error: 'Bu talep için zaten teklifiniz var.' };
    var u = S.num(unit);
    if (u <= 0) return { error: 'Geçerli bir kişi başı fiyat girin.' };
    if (!menu) return { error: 'Menü özeti gerekli.' };
    var offer = {
      id: nextId('offer'), request_id: req.id, supplier_id: sup.id, code: null,
      unit_price: u, total_price: Math.round(u * req.headcount * req.service_days * 100) / 100,
      menu_summary: menu, notes: notes || '', status: 'draft', created_at: now(), paid_at: null
    };
    S.state.offers.push(offer); S.save(); return { offer: offer };
  };
  S.payOffer = function (sup, offer, card) {
    if (!offer || offer.status !== 'draft') return { error: 'Bu teklif için ödeme zaten alınmış.' };
    if (S.offerCount(offer.request_id) >= Number(S.state.settings.max_offers || 3)) return { error: 'Teklif limiti doldu. Ödeme alınmadı.' };
    card = String(card || '').replace(/\s+/g, '');
    if (card[0] !== '4' || card.length < 15) return { error: 'Test ortamı: 4242 ile başlayan bir kart numarası kullanın.' };
    var code = S.nextCode(offer.request_id);
    offer.status = 'paid'; offer.code = code; offer.paid_at = now();
    var ref = 'IYZ-' + new Date().getFullYear() + '-' + String(Math.floor(100000 + Math.random() * 900000));
    var pay = {
      id: nextId('payment'), offer_id: offer.id, supplier_id: sup.id,
      amount: Number(S.state.settings.offer_fee || 299), provider: 'iyzico (test)',
      ref_no: ref, status: 'paid', created_at: now(), refunded_at: null
    };
    S.state.payments.push(pay);
    S.notify(sup.id, 'Teklifiniz müşteriye iletildi', 'Teklifiniz iletildi. Firma kodu: Firma ' + code + '.');
    S.save(); return { payment: pay, offer: offer };
  };
  S.approveSupplier = function (sid) {
    var s = S.supplier(sid); if (!s) return;
    s.status = 'approved'; s.approved_at = now();
    S.state.documents.forEach(function (d) { if (d.supplier_id === s.id && d.status === 'pending') d.status = 'approved'; });
    S.notify(s.id, 'Firma başvurunuz onaylandı', 'Belgeleriniz onaylandı. Artık hizmet verdiğiniz ilçelerdeki taleplere teklif verebilirsiniz.');
    S.save();
  };
  S.rejectSupplier = function (sid, reason) {
    var s = S.supplier(sid); if (!s) return;
    s.status = 'rejected';
    S.notify(s.id, 'Firma başvurunuz reddedildi', reason || 'Belgeleriniz uygun bulunmadı. Lütfen eksik belgeleri tamamlayın.');
    S.save();
  };
  S.suspendSupplier = function (sid) { var s = S.supplier(sid); if (s) { s.status = 'pending'; S.save(); } };
  S.closeRequest = function (rid) { var r = S.request(rid); if (r) { r.status = 'closed'; S.save(); } };
  S.refundPayment = function (pid) {
    var p = S.state.payments.filter(function (x) { return x.id === Number(pid); })[0];
    if (!p) return { error: 'Ödeme bulunamadı.' };
    var o = S.offer(p.offer_id);
    if (o && o.status === 'selected') return { error: 'Seçilmiş teklifin ücreti iade edilemez. Önce talebi kapatın.' };
    if (p.status !== 'paid') return { error: 'Bu ödeme zaten iade edilmiş.' };
    p.status = 'refunded'; p.refunded_at = now();
    if (o) o.status = 'refunded';
    S.notify(p.supplier_id, 'Teklif ücreti iade edildi', p.ref_no + ' numaralı teklif ücreti iade edildi. Tutar: ' + S.money(p.amount) + '.');
    S.save(); return { ok: true };
  };
  S.saveSettings = function (d) {
    ['offer_fee', 'max_offers', 'whatsapp_number', 'support_email', 'site_name'].forEach(function (k) {
      if (d[k] != null) S.state.settings[k] = String(d[k]).trim();
    });
    S.save();
  };
  S.saveAd = function (d) {
    var ad = S.state.district_ads.filter(function (x) { return x.district === d.district; })[0];
    if (!ad) { ad = { id: nextId('ad'), district: d.district }; S.state.district_ads.push(ad); }
    ad.headline = d.headline || ''; ad.subline = d.subline || '';
    ad.sponsor_supplier_id = d.sponsor_supplier_id ? Number(d.sponsor_supplier_id) : null;
    S.save();
  };
  S.districtStats = function (name) {
    return {
      suppliers: S.state.suppliers.filter(function (s) { return s.status === 'approved' && (s.districts || []).indexOf(name) !== -1; }).length,
      open: S.state.requests.filter(function (r) { return r.district === name && r.status === 'open'; }).length
    };
  };
  S.score = function (offers) {
    if (!offers.length) return [];
    var prices = offers.map(function (o) { return o.total_price; });
    var min = Math.min.apply(null, prices), max = Math.max.apply(null, prices);
    return offers.map(function (o) {
      var priceScore = max === min ? 55 : 55 - ((o.total_price - min) / (max - min)) * 55;
      var rating = Number(o.rating) || 4;
      var total = Math.round(priceScore + (rating / 5) * 25 + Math.min(12, String(o.menu_summary || '').length / 8) + Math.min(8, ((o.districts || []).length) * 1.4));
      return { offer: o, total: Math.max(0, Math.min(100, total)) };
    }).sort(function (a, b) { return b.total - a.total; });
  };
  S.statusLabel = function (s) {
    return ({ pending: 'Onay bekliyor', approved: 'Onaylı', rejected: 'Reddedildi', open: 'Teklife açık', matched: 'Eşleşti', closed: 'Kapandı', draft: 'Ödeme bekliyor', paid: 'Müşteriye iletildi', selected: 'Seçildi', refunded: 'İade edildi' })[s] || s;
  };
})();
