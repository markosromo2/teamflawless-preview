/* ============================================
   TEAM FLAWLESS — THEME JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Announcement bar + header positioning ----
  const header = document.querySelector('.site-header');
  const announcementBar = document.querySelector('.announcement-bar');
  const announcementSpacer = document.querySelector('.announcement-spacer');

  const syncHeaderPosition = () => {
    const annHeight = announcementBar ? announcementBar.offsetHeight : 0;
    if (header) header.style.top = annHeight + 'px';
    if (announcementSpacer) announcementSpacer.style.height = annHeight + 'px';
  };

  syncHeaderPosition();
  window.addEventListener('resize', syncHeaderPosition);

  const updateHeader = () => {
    const annHeight = announcementBar ? announcementBar.offsetHeight : 0;
    if (window.scrollY > annHeight + 20) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // ---- Mobile nav ----
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileNavClose = document.querySelector('.mobile-nav-close');

  mobileMenuBtn?.addEventListener('click', () => {
    mobileNav?.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
  mobileNavClose?.addEventListener('click', closeMobileNav);

  // Close nav when any nav link is tapped
  mobileNav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Close nav on backdrop tap (tapping outside the nav panel)
  document.addEventListener('touchstart', (e) => {
    if (mobileNav?.classList.contains('open') && !mobileNav.contains(e.target) && e.target !== mobileMenuBtn) {
      closeMobileNav();
    }
  }, { passive: true });

  function closeMobileNav() {
    mobileNav?.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ---- Cart drawer ----
  const cartToggle = document.querySelectorAll('[data-cart-toggle]');
  const cartDrawer = document.querySelector('.cart-drawer');
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartClose = document.querySelector('.cart-close');

  cartToggle.forEach(btn => btn.addEventListener('click', openCart));
  cartClose?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);

  function openCart() {
    cartDrawer?.classList.add('open');
    cartOverlay?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartDrawer?.classList.remove('open');
    cartOverlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ---- Testimonials slider ----
  const track = document.querySelector('.testimonials-track');
  const prevBtn = document.querySelector('.testimonials-prev');
  const nextBtn = document.querySelector('.testimonials-next');

  if (track && prevBtn && nextBtn) {
    const getCardWidth = () => {
      const card = track.querySelector('.testimonial-card');
      if (!card) return 0;
      return card.offsetWidth + 2;
    };

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getCardWidth(), behavior: 'smooth' });
    });
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getCardWidth(), behavior: 'smooth' });
    });
  }

  // Testimonials touch swipe (mobile)
  if (track) {
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      const card = track.querySelector('.testimonial-card');
      const w = card ? card.offsetWidth + 2 : 0;
      if (Math.abs(delta) > 40 && w) {
        track.scrollBy({ left: delta > 0 ? w : -w, behavior: 'smooth' });
      }
    }, { passive: true });
  }

  // ---- Product gallery ----
  const mainImage = document.querySelector('.product-main-image img');
  const thumbs = document.querySelectorAll('.product-thumb');

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const src = thumb.querySelector('img')?.src;
      if (mainImage && src) {
        mainImage.src = src;
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      }
    });
  });

  // ---- Qty buttons ----
  document.querySelectorAll('.qty-minus, .qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.product-qty, .cart-item-qty')?.querySelector('input, span[data-qty]');
      if (!input) return;
      const isInput = input.tagName === 'INPUT';
      let val = parseInt(isInput ? input.value : input.textContent) || 1;
      if (btn.classList.contains('qty-minus')) val = Math.max(1, val - 1);
      else val += 1;
      if (isInput) input.value = val;
      else input.textContent = val;
    });
  });

  // ---- Fade-up animation ----
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // ---- Add to cart ----
  document.querySelectorAll('.product-card-add, .product-add-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const form = btn.closest('form[action="/cart/add"]');
      if (!form) return;
      e.preventDefault();

      const originalText = btn.textContent;
      btn.textContent = 'Adding...';
      btn.disabled = true;

      try {
        const formData = new FormData(form);
        const response = await fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: formData.get('id'),
            quantity: parseInt(formData.get('quantity') || '1')
          })
        });

        if (response.ok) {
          btn.textContent = 'Added ✓';
          setTimeout(() => {
            btn.textContent = originalText;
            btn.disabled = false;
          }, 2000);
          updateCartCount();
          openCart();
        } else {
          btn.textContent = 'Error';
          setTimeout(() => { btn.textContent = originalText; btn.disabled = false; }, 2000);
        }
      } catch {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  });

  // ---- Cart count ----
  async function updateCartCount() {
    try {
      const res = await fetch('/cart.js');
      const cart = await res.json();
      const counts = document.querySelectorAll('.cart-count');
      counts.forEach(el => {
        el.textContent = cart.item_count;
        el.style.display = cart.item_count > 0 ? 'inline-flex' : 'none';
      });
    } catch {}
  }
  updateCartCount();

  // ---- Newsletter ----
  const newsletterForm = document.querySelector('.newsletter-form');
  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input[type="email"]')?.value;
    if (!email) return;
    const btn = newsletterForm.querySelector('button');
    if (btn) {
      btn.textContent = 'Thank you ✦';
      btn.disabled = true;
    }
  });

  // ---- Marquee pause on hover ----
  const marqueeTrack = document.querySelector('.marquee-track');
  marqueeTrack?.addEventListener('mouseenter', () => {
    marqueeTrack.style.animationPlayState = 'paused';
  });
  marqueeTrack?.addEventListener('mouseleave', () => {
    marqueeTrack.style.animationPlayState = 'running';
  });

});
