/* ═════════════════════════════════════════
   ARCVIA STUDIO — Interactive JS
   ═════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollAnimations();
  initCounters();
  initTestimonialCarousel();
  initContactForm();
});

/* ── Navigation ── */
function initNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  // Scrolled state
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 60);
  }, { passive: true });

  // Mobile toggle
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    links.classList.toggle('nav__links--open');
    document.body.style.overflow = links.classList.contains('nav__links--open') ? 'hidden' : '';
  });

  // Close on link click
  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      links.classList.remove('nav__links--open');
      document.body.style.overflow = '';
    });
  });
}

/* ── Scroll Reveal Animations ── */
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el.classList.contains('reveal')) el.classList.add('reveal--visible');
        if (el.classList.contains('reveal-left')) el.classList.add('reveal-left--visible');
        if (el.classList.contains('reveal-right')) el.classList.add('reveal-right--visible');
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

/* ── Animated Counters ── */
function initCounters() {
  const counters = document.querySelectorAll('.counter');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'));
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out quad
    const eased = 1 - (1 - progress) * (1 - progress);
    el.textContent = Math.floor(eased * target);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}

/* ── Testimonial Carousel ── */
function initTestimonialCarousel() {
  const track = document.querySelector('.testimonials__track');
  const cards = track.querySelectorAll('.testimonial-card');
  const dotsContainer = document.getElementById('testimonialDots');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  let current = 0;
  const total = cards.length;

  // Create dots
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.classList.add('testimonials__dot');
    if (i === 0) dot.classList.add('testimonials__dot--active');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  }

  function goTo(index) {
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    // Update dots
    dotsContainer.querySelectorAll('.testimonials__dot').forEach((d, i) => {
      d.classList.toggle('testimonials__dot--active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => goTo((current - 1 + total) % total));
  nextBtn.addEventListener('click', () => goTo((current + 1) % total));

  // Auto-advance
  let autoPlay = setInterval(() => goTo((current + 1) % total), 5000);

  // Pause on hover
  const carousel = document.getElementById('testimonialCarousel');
  carousel.addEventListener('mouseenter', () => clearInterval(autoPlay));
  carousel.addEventListener('mouseleave', () => {
    autoPlay = setInterval(() => goTo((current + 1) % total), 5000);
  });

  // Touch support
  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    clearInterval(autoPlay);
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goTo((current + 1) % total);
      else goTo((current - 1 + total) % total);
    }
    autoPlay = setInterval(() => goTo((current + 1) % total), 5000);
  }, { passive: true });
}

/* ── Phone Formatting & Validation ── */
function initPhoneField() {
  const phoneInput = document.getElementById('formPhone');
  if (!phoneInput) return;

  // Auto-format as (XXX) XXX-XXXX while typing
  phoneInput.addEventListener('input', (e) => {
    // Strip everything except digits
    const digits = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    let formatted = '';

    if (digits.length === 0) {
      formatted = '';
    } else if (digits.length <= 3) {
      formatted = `(${digits}`;
    } else if (digits.length <= 6) {
      formatted = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    } else {
      formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }

    phoneInput.value = formatted;
    validatePhone();
  });

  // Block non-numeric keypresses (allow control keys)
  phoneInput.addEventListener('keydown', (e) => {
    const allowed = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];
    if (!allowed.includes(e.key) && !/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
    }
  });

  // Paste: strip non-digits and re-format
  phoneInput.addEventListener('paste', (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    const digits = pasted.replace(/\D/g, '').slice(0, 10);
    phoneInput.value = digits;
    phoneInput.dispatchEvent(new Event('input'));
  });

  phoneInput.addEventListener('blur', validatePhone);
}

function validatePhone() {
  const phoneInput = document.getElementById('formPhone');
  const digits = phoneInput.value.replace(/\D/g, '');
  const wrapper = phoneInput.closest('.form-group');

  // Remove any existing error message
  const existing = wrapper.querySelector('.phone-error');
  if (existing) existing.remove();

  // Only validate if there's something entered (field is optional)
  if (phoneInput.value.trim() === '') {
    phoneInput.style.borderColor = '';
    return true;
  }

  if (digits.length !== 10) {
    phoneInput.style.borderColor = '#e53935';
    const err = document.createElement('span');
    err.className = 'phone-error';
    err.textContent = 'Please enter a valid 10-digit US phone number.';
    err.style.cssText = 'display:block;font-size:0.78rem;color:#e57373;margin-top:4px;padding-left:4px;';
    wrapper.appendChild(err);
    return false;
  }

  phoneInput.style.borderColor = '#4CAF50';
  return true;
}

/* ── Contact Form ── */
function initContactForm() {
  const form = document.getElementById('contactForm');
  initPhoneField();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate phone before submit
    if (!validatePhone()) {
      document.getElementById('formPhone').focus();
      return;
    }

    const btn = document.getElementById('formSubmit');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span>Sending...</span>';
    btn.disabled = true;

    // Collect form data
    const formData = {
      access_key: '2e0ba709-02b3-4189-aeb1-16b219f05fdf',
      subject: `New Project Inquiry from ${document.getElementById('formName').value} — Arcvia Studio`,
      from_name: 'Arcvia Studio Website',
      name: document.getElementById('formName').value,
      email: document.getElementById('formEmail').value,
      phone: document.getElementById('formPhone').value,
      service: document.getElementById('formService').value,
      message: document.getElementById('formMessage').value,
      botcheck: '',
    };

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        btn.innerHTML = '<span>Message Sent! ✓</span>';
        btn.style.background = 'linear-gradient(135deg, #4CAF50, #2E7D32)';
        showToast('Thank you! We\'ll be in touch shortly at (936) 463-1650 or hello@arcviastudio.com.');
        setTimeout(() => {
          form.reset();
          document.getElementById('formPhone').style.borderColor = '';
          btn.innerHTML = originalHTML;
          btn.disabled = false;
          btn.style.background = '';
        }, 3500);
      } else {
        console.error('Web3Forms error:', data.message);
        throw new Error(data.message || 'Form submission failed');
      }
    } catch (err) {
      console.error('Form error:', err.message);
      btn.innerHTML = '<span>Try Again</span>';
      btn.disabled = false;
      btn.style.background = 'linear-gradient(135deg, #e53935, #b71c1c)';
      showToast('Oops! Something went wrong. Please call us at (936) 463-1650.');
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.background = '';
      }, 3000);
    }
  });
}

/* ── Toast Notification ── */
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('toast--show');
  });

  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* ── Smooth Scroll for legacy browsers ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
