(function () {
  'use strict';
  var KEY = 'itp_demo_v1';
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() {
    var s = clone(window.SEED);
    s.version = 1;
    s.session = { supplier_id: null, admin: false };
    return s;
  }
  function persist(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.version === 1 && s.requests && s.suppliers) return s; }
    } catch (e) {}
    var f = fresh(); persist(f); return f;
  }
  function now() { return new Date().toISOString(); }
  function num(v) {
    if (typeof v === 'number') return v;
    return parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.')) || 0;
  }
  function money(v) {
    var n = Number(v) || 0;
    try { return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n) + ' TL'; }
    catch (e) { return n.toFixed(2) + ' TL'; }
  }
  function date(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function dateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
      d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  function token() {
    var chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '', a = new Uint8Array(10);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) out += chars[a[i] % chars.length];
    return out;
  }
  function nextId(key) {
    var s = Store.state, v = s.seq[key] || 1;
    s.seq[key] = v + 1;
    return v;
  }
  var Store = {
    state: load(), KEY: KEY, clone: clone, money: money, num: num, date: date, dateTime: dateTime,
    save: function () { persist(Store.state); },
    reset: function () { var f = fresh(); persist(f); Store.state = f; return f; },
    supplier: function (id) { return Store.state.suppliers.filter(function (s) { return s.id === Number(id); })[0] || null; },
    currentSupplier: function () { var id = Store.state.session.supplier_id; return id ? Store.supplier(id) : null; },
    isAdmin: function () { return !!Store.state.session.admin; },
    request: function (id) { return Store.state.requests.filter(function (r) { return r.id === Number(id); })[0] || null; },
    requestByToken: function (t) { return Store.state.requests.filter(function (r) { return r.token === t; })[0] || null; },
    requestByNo: function (no, phone) {
      no = String(no || '').trim().toUpperCase(); phone = String(phone || '').replace(/\s+/g, '');
      return Store.state.requests.filter(function (r) {
        return r.public_no === no && String(r.phone).replace(/\s+/g, '') === phone;
      })[0] || null;
    },
    offer: function (id) { return Store.state.offers.filter(function (o) { return o.id === Number(id); })[0] || null; },
    offersFor: function (reqId) { return Store.state.offers.filter(function (o) { return o.request_id === Number(reqId); }); },
    visibleOffers: function (reqId) {
      return Store.offersFor(reqId).filter(function (o) { return o.status === 'paid' || o.status === 'selected' || o.status === 'rejected'; });
    },
    offerCount: function (reqId) {
      return Store.state.offers.filter(function (o) {
        return o.request_id === Number(reqId) && (o.status === 'paid' || o.status === 'selected');
      }).length;
    },
    nextCode: function (reqId) {
      var used = Store.state.offers.filter(function (o) { return o.request_id === Number(reqId) && o.code; }).map(function (o) { return o.code; });
      var letters = 'ABCDEFGH';
      for (var i = 0; i < letters.length; i++) if (used.indexOf(letters[i]) === -1) return letters[i];
      return 'D';
    },
    supplierOffers: function (sid) {
      return Store.state.offers.filter(function (o) { return o.supplier_id === Number(sid); })
        .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    },
    supplierPayments: function (sid) { return Store.state.payments.filter(function (p) { return p.supplier_id === Number(sid); }); },
    paymentForOffer: function (oid) {
      var list = Store.state.payments.filter(function (p) { return p.offer_id === Number(oid); });
      return list.length ? list[list.length - 1] : null;
    },
    docsFor: function (sid) { return Store.state.documents.filter(function (d) { return d.supplier_id === Number(sid); }); },
    notesFor: function (sid) {
      return Store.state.notifications.filter(function (n) { return n.supplier_id === Number(sid); })
        .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    },
    service: function (key) { return Store.state.service_options[key] || Store.state.service_options['5g']; },
    districtsOf: function (sup) { return (sup && sup.districts) || []; }
  };
  window.Store = Store;
})();
