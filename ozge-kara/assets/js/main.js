/* Özge Kara — site interactions (no dependencies) */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── menu overlay ───────────────────────────────────────────── */
  const menuBtn = $('#menuBtn');
  const menu = $('#menuOverlay');

  const setMenu = (open) => {
    if (!menu || !menuBtn) return;
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.sr-only', menuBtn).textContent = open ? 'Menüyü kapat' : 'Menüyü aç';
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      const first = $('a', menu);
      first && first.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { menu.hidden = true; }, 450);
    }
  };

  menuBtn && menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu && $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
  });

  /* ── sticky nav + scroll progress ───────────────────────────── */
  const nav = $('#nav');
  const progress = $('.progress span');
  const hero = $('.hero');
  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) {
      nav.classList.toggle('is-stuck', y > 40);
      const goingDown = y > lastY && y > 480;
      nav.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('menu-open'));
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    }
    if (hero && !reduceMotion && y < window.innerHeight * 1.2) {
      const video = $('.hero-video', hero);
      if (video) video.style.transform = `scale(${1.03 + y / window.innerHeight * 0.06}) translateY(${y * 0.06}px)`;
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── reveal on scroll ───────────────────────────────────────── */
  const revealEls = $$('.reveal');
  requestAnimationFrame(() => {
    $$('.hero .reveal').forEach((el, i) => {
      el.style.transitionDelay = `${i * 90 + 120}ms`;
      el.classList.add('in');
    });
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ── collage parallax ───────────────────────────────────────── */
  const collage = $('.collage');
  if (collage && !reduceMotion) {
    const items = $$('[data-parallax]', collage);
    let ticking = false;
    const move = () => {
      const rect = collage.getBoundingClientRect();
      const p = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      items.forEach((el) => {
        el.style.transform = `translate3d(0, ${p * parseFloat(el.dataset.parallax) * 160}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(move);
        }
      },
      { passive: true }
    );
    move();
  }

  /* ── hero video ─────────────────────────────────────────────── */
  const heroVideo = $('#heroVideo');
  if (heroVideo) {
    const kick = () => { if (heroVideo.paused) heroVideo.play().catch(() => {}); };
    kick();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    window.addEventListener('pageshow', kick);
  }

  /* ── reel video ─────────────────────────────────────────────── */
  const reelCard = $('.video-card');
  const reel = $('#reelVideo');
  const reelBtn = $('#reelBtn');
  if (reel && reelBtn) {
    const sync = () => reelCard.classList.toggle('is-playing', !reel.paused);
    reelBtn.addEventListener('click', () => {
      if (reel.paused) {
        reel.muted = false;
        reel.play().catch(() => {
          reel.muted = true;
          reel.play().catch(() => {});
        });
      } else {
        reel.pause();
      }
    });
    reel.addEventListener('play', sync);
    reel.addEventListener('pause', sync);
    reel.addEventListener('ended', sync);
  }

  /* ── pricing tabs ───────────────────────────────────────────── */
  const tabs = $$('.tab');
  tabs.forEach((tab) => {
    const activate = () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(`panel-${t.dataset.tab}`);
        if (panel) {
          panel.classList.toggle('is-active', on);
          panel.hidden = !on;
          if (on) $$('.reveal', panel).forEach((el) => el.classList.add('in'));
        }
      });
    };
    tab.addEventListener('click', activate);
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      next.click();
    });
  });

  /* ── accordion ──────────────────────────────────────────────── */
  const items = $$('.acc-item');
  items.forEach((item) => {
    const btn = $('.acc-btn', item);
    btn.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        $('.acc-btn', other).setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ── before / after ─────────────────────────────────────────── */
  /* Vaka görselleri: yeni vaka eklemek için dosyaları assets/img/ içine atıp
     aşağıdaki listeye bir satır ekleyin (before/after 1600x1200 önerilir). */
  const CASES = [
    {
      meta: 'FUE · 3.000 greft · 12 ay',
      before: 'assets/img/result-before.jpg',
      after: 'assets/img/result-after.jpg'
    }
  ];

  const compare = $('#compare');
  if (compare) {
    const stage = $('#compareStage');
    const handle = $('#compareHandle', compare);
    const after = $('#compareAfter', compare);
    const before = $('#compareBefore', compare);
    const rail = $('#caseRail');
    const caseId = $('#caseId');
    const caseMeta = $('#caseMeta');
    let value = 52;

    const apply = (v) => {
      value = Math.max(0, Math.min(100, v));
      after.style.clipPath = `inset(0 0 0 ${value}%)`;
      handle.style.left = `${value}%`;
      handle.setAttribute('aria-valuenow', String(Math.round(value)));
    };

    const fromEvent = (clientX) => {
      const rect = stage.getBoundingClientRect();
      apply(((clientX - rect.left) / rect.width) * 100);
    };

    let dragging = false;
    const start = (e) => {
      dragging = true;
      stage.setPointerCapture?.(e.pointerId);
      fromEvent(e.clientX);
    };
    stage.addEventListener('pointerdown', start);
    stage.addEventListener('pointermove', (e) => dragging && fromEvent(e.clientX));
    stage.addEventListener('pointerup', () => { dragging = false; });
    stage.addEventListener('pointercancel', () => { dragging = false; });

    handle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 3;
      if (e.key === 'ArrowLeft') { e.preventDefault(); apply(value - step); }
      if (e.key === 'ArrowRight') { e.preventDefault(); apply(value + step); }
      if (e.key === 'Home') { e.preventDefault(); apply(0); }
      if (e.key === 'End') { e.preventDefault(); apply(100); }
    });

    const selectCase = (index) => {
      const item = CASES[index];
      if (!item) return;
      before.src = item.before;
      after.src = item.after;
      before.alt = `Vaka ${index + 1} — işlem öncesi saç durumu (temsili görsel)`;
      after.alt = `Vaka ${index + 1} — ${item.meta} sonrası saç durumu (temsili görsel)`;
      if (caseId) caseId.textContent = `Vaka ${String(index + 1).padStart(2, '0')}`;
      if (caseMeta) caseMeta.textContent = item.meta;
      apply(52);
      $$('.case-thumb', rail).forEach((b, i) => {
        const on = i === index;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    };

    if (rail && CASES.length > 1) {
      rail.hidden = false;
      CASES.forEach((item, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'case-thumb' + (i === 0 ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(i === 0));
        btn.setAttribute('aria-label', `Vaka ${String(i + 1).padStart(2, '0')}: ${item.meta}`);
        const img = document.createElement('img');
        img.src = item.after;
        img.alt = '';
        img.loading = 'lazy';
        img.width = 192;
        img.height = 192;
        btn.appendChild(img);
        btn.addEventListener('click', () => selectCase(i));
        rail.appendChild(btn);
      });
    }

    apply(value);
  }

  /* ── forms ──────────────────────────────────────────────────── */
  const form = $('#contactForm');
  if (form) {
    const ok = $('#formOk');
    const showError = (input, message) => {
      const field = input.closest('.field');
      field.classList.toggle('has-error', Boolean(message));
      const slot = $(`.field-err[data-for="${input.id}"]`);
      if (slot) slot.textContent = message || '';
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#f-name');
      const phone = $('#f-phone');
      const mail = $('#f-mail');
      let firstBad = null;

      const checks = [
        [name, name.value.trim().length >= 3 ? '' : 'Lütfen adınızı ve soyadınızı yazın.'],
        [phone, /^[+0-9()\s.-]{10,}$/.test(phone.value.trim()) ? '' : 'Geçerli bir telefon numarası girin.'],
        [mail, !mail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim()) ? '' : 'Geçerli bir e-posta girin.'],
      ];
      checks.forEach(([input, msg]) => {
        showError(input, msg);
        if (msg && !firstBad) firstBad = input;
      });

      if (firstBad) {
        firstBad.focus();
        return;
      }
      form.reset();
      form.classList.add('is-sent');
      if (ok) {
        ok.hidden = false;
        ok.querySelector('[data-form-reset]')?.addEventListener('click', () => {
          form.classList.remove('is-sent');
          form.reset();
          ok.hidden = true;
          $('#f-name')?.focus();
        });
        ok.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });

    $$('input, textarea', form).forEach((input) => {
      input.addEventListener('input', () => showError(input, ''));
    });
  }

  const news = $('#newsForm');
  if (news) {
    news.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#newsMail', news);
      const ok = $('#newsOk');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
        input.focus();
        input.style.color = '#FF7A9E';
        return;
      }
      input.style.color = '';
      news.reset();
      if (ok) ok.hidden = false;
    });
  }
})();
