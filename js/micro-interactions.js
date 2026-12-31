/* ==========================================================================
   Aurawave — Global UI Micro-Interactions Controller
   Zero-dependency progressive enhancement respecting prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  // 6. Magnetic button (pointer tracking on primary play/CTA buttons)
  const MAGNETIC_SELECTOR = '.btn-play-hero, .play-playlist-btn, .mi-magnetic';
  document.addEventListener('pointermove', (e) => {
    const btn = e.target.closest(MAGNETIC_SELECTOR);
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }, { passive: true });

  document.addEventListener('pointerout', (e) => {
    const btn = e.target.closest(MAGNETIC_SELECTOR);
    if (btn && !btn.contains(e.relatedTarget)) {
      btn.style.transform = '';
    }
  }, { passive: true });

  // 8. Velocity tilt on cards
  const CARD_SELECTOR = '.music-card, .mood-card, .track-card, .album-card, .artist-card, .playlist-card';
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest(CARD_SELECTOR);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 6).toFixed(2);
    const ry = (px * 6).toFixed(2);
    card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px) scale(1.02)`;
  }, { passive: true });

  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest(CARD_SELECTOR);
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = '';
    }
  }, { passive: true });

  // 10. Liquid hearts animation on like/heart buttons
  document.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('.like-btn, .heart-btn, [aria-label*="Like"], [aria-label*="like"], .fa-heart');
    if (!likeBtn) return;
    const icon = likeBtn.classList.contains('fa-heart') ? likeBtn : (likeBtn.querySelector('.fa-heart') || likeBtn);
    icon.classList.remove('mi-heart-pop');
    void icon.offsetWidth; // restart animation
    icon.classList.add('mi-heart-pop');
  });

  // 9. Hold to confirm (opt-in via .mi-hold-btn)
  document.addEventListener('pointerdown', (e) => {
    const holdBtn = e.target.closest('.mi-hold-btn');
    if (!holdBtn) return;
    holdBtn.classList.add('mi-holding');
    holdBtn._miHoldTimer = setTimeout(() => {
      holdBtn.classList.remove('mi-holding');
      holdBtn.dispatchEvent(new CustomEvent('mi:hold-confirmed', { bubbles: true }));
    }, 600);
  });
  const cancelHold = (e) => {
    const holdBtn = e.target && e.target.closest ? e.target.closest('.mi-hold-btn') : null;
    if (holdBtn && holdBtn._miHoldTimer) {
      clearTimeout(holdBtn._miHoldTimer);
      holdBtn._miHoldTimer = null;
      holdBtn.classList.remove('mi-holding');
    }
  };
  document.addEventListener('pointerup', cancelHold);
  document.addEventListener('pointercancel', cancelHold);
  document.addEventListener('pointerleave', cancelHold);

  // 12. Shrinking headline on scroll
  const mainEl = document.getElementById('main') || document.querySelector('.main') || window;
  const onScroll = () => {
    const top = mainEl === window ? window.scrollY : mainEl.scrollTop;
    document.querySelectorAll('.hero-title, .view-title').forEach((el) => {
      el.classList.toggle('mi-headline-shrunk', top > 48);
    });
  };
  mainEl.addEventListener('scroll', onScroll, { passive: true });

  // 19. Page slide & 2. Skeleton handoff on hash navigation
  window.addEventListener('hashchange', () => {
    const container = document.getElementById('router-view-container');
    if (!container) return;
    container.classList.remove('mi-page-slide');
    void container.offsetWidth;
    container.classList.add('mi-page-slide');
  });

  // Public helper API for 7. Button to progress, 14. Button to tick, 16. Soft shake
  window.AuraMI = {
    setLoading(btn, loading) {
      if (!btn) return;
      btn.classList.toggle('mi-btn-loading', !!loading);
      btn.disabled = !!loading;
    },
    tick(btn, duration = 1200) {
      if (!btn) return;
      btn.classList.add('mi-btn-tick');
      setTimeout(() => btn.classList.remove('mi-btn-tick'), duration);
    },
    shake(el) {
      if (!el) return;
      el.classList.remove('mi-shake');
      void el.offsetWidth;
      el.classList.add('mi-shake');
    },
  };
})();
