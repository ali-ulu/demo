window.ITP = window.ITP || {};
(function (I) {
  'use strict';
  var ICONS = {
    plate: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.26-1.26a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h1a2 2 0 0 0 2-2V2M6 2v20M17 2c-1.7 1.5-2.5 3.7-2.5 6 0 2 .8 3.5 2.5 4.5V22M20 2v20"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    wallet: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    whatsapp: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 9.5c0 3 2 5 5 5 .6 0 1.2-.6 1.2-1.2 0-.4-.9-1-1.2-1-.4 0-.7.7-1.1.6-1-.3-1.8-1.1-2-2.1 0-.4.6-.7.6-1.1 0-.3-.6-1.2-1-1.2-.6 0-1.2.6-1.5 1z"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
    spark: '<path d="m12 2 1.7 5.3L19 9l-5.3 1.7L12 16l-1.7-5.3L5 9l5.3-1.7z"/><path d="M19 15l.9 2.6L22.5 19l-2.6.9L19 22l-.9-2.1L15.5 19l2.6-1.4z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    install: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3"/>'
  };
  I.icon = function (name, size) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (size || 18) + '" height="' + (size || 18) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  };
  I.esc = function (v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  I.money = function (v) { return Store.money(v); };
  I.dt = function (v) { return Store.date(v); };
  I.dtt = function (v) { return Store.dateTime(v); };
  I.nl2br = function (v) { return I.esc(v).replace(/\n/g, '<br>'); };
  I.setFlash = function (msg, type) { try { sessionStorage.setItem('itp_flash', JSON.stringify({ msg: msg, type: type || 'success' })); } catch (e) {} };
  I.takeFlash = function () {
    try {
      var raw = sessionStorage.getItem('itp_flash');
      if (!raw) return '';
      sessionStorage.removeItem('itp_flash');
      var f = JSON.parse(raw);
      return '<div class="flash ' + I.esc(f.type) + '">' + I.esc(f.msg) + '</div>';
    } catch (e) { return ''; }
  };
  I.go = function (path) {
    if (!path) path = '/';
    if (path.charAt(0) !== '/') path = '/' + path;
    location.hash = path;
  };
  I.rel = function (path) { return './app.html#' + path; };
  I.wa = function (text) { return 'https://wa.me/?text=' + encodeURIComponent(text); };
  I.brand = function () {
    return '<a class="brand" href="./index.html" aria-label="İstanbul Toplu Yemek ana sayfa">' +
      '<span class="brand-mark">' + I.icon('utensils', 22) + '</span>' +
      '<span><span class="brand-name">İstanbul Toplu Yemek</span><span class="brand-tag">Kurumsal Catering &amp; Toplu Yemek</span></span></a>';
  };
  I.badge = function (status) {
    var map = { open: 'badge-blue', matched: 'badge-green', closed: '', pending: 'badge-amber', approved: 'badge-green', rejected: 'badge-red', draft: 'badge-amber', paid: 'badge-blue', selected: 'badge-green', refunded: 'badge-red' };
    return '<span class="badge ' + (map[status] || '') + '">' + I.esc(Store.statusLabel(status)) + '</span>';
  };
  I.kv = function (rows) {
    return '<dl class="kv">' + rows.map(function (r) {
      return '<dt>' + I.esc(r[0]) + '</dt><dd>' + (r[2] ? r[1] : I.esc(r[1])) + '</dd>';
    }).join('') + '</dl>';
  };
  I.adBanner = function (district) {
    var ad = (Store.state.district_ads || []).filter(function (x) { return x.district === district; })[0];
    if (!ad) return '';
    var sup = ad.sponsor_supplier_id ? Store.supplier(ad.sponsor_supplier_id) : null;
    return '<div class="ad-banner"><div><span class="badge badge-brand">' + I.icon('spark', 11) + ' Sponsorlu</span><h3>' + I.esc(ad.headline || '') + '</h3><p class="small mb-0">' + I.esc(ad.subline || '') + '</p></div>' +
      (sup ? '<div class="ad-sponsor"><span class="small muted">Sponsor firma</span><strong>' + I.esc(sup.company_name) + '</strong></div>' : '') + '</div>';
  };
  I.empty = function (title, text, action) {
    return '<div class="empty"><strong>' + I.esc(title) + '</strong>' + I.esc(text || '') +
      (action ? '<div class="mt-16">' + action + '</div>' : '') + '</div>';
  };
  I.currentPath = function () {
    var raw = location.hash.replace(/^#/, '') || '/';
    var q = raw.indexOf('?'); if (q !== -1) raw = raw.slice(0, q);
    if (raw.charAt(0) !== '/') raw = '/' + raw;
    return raw;
  };
  I.query = function () {
    var raw = location.hash.replace(/^#/, ''), q = raw.indexOf('?');
    return new URLSearchParams(q === -1 ? '' : raw.slice(q + 1));
  };
  I.active = function (path, prefix) {
    return (prefix === '/' ? path === '/' : path === prefix || path.indexOf(prefix + '/') === 0) ? 'active' : '';
  };
  I.copyText = function (text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', old); btn.textContent = 'Kopyalandı ✓';
      setTimeout(function () { btn.textContent = old; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { I.fallbackCopy(text); done(); });
    } else { I.fallbackCopy(text); done(); }
  };
  I.fallbackCopy = function (text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  };
})(window.ITP);
