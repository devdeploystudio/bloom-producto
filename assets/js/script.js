/* BLOOM · base: reveal, cuenta regresiva, ripple en botones y formulario */
document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initCountdown();
  initRipple();
  initEmailForm();
});

function initReveal() {
  const targets = document.querySelectorAll('.cta-card');
  targets.forEach(el => el.classList.add('reveal'));
  if (!('IntersectionObserver' in window)) { targets.forEach(el => el.classList.add('visible')); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.15 });
  targets.forEach(el => observer.observe(el));
}

function initCountdown() {
  const launchDate = new Date();
  launchDate.setDate(launchDate.getDate() + 12);

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  if (!daysEl) return;

  function update() {
    const diff = launchDate - new Date();
    if (diff <= 0) return;
    const pad = (n) => String(n).padStart(2, '0');
    daysEl.textContent = pad(Math.floor(diff / 864e5));
    hoursEl.textContent = pad(Math.floor((diff / 36e5) % 24));
    minutesEl.textContent = pad(Math.floor((diff / 6e4) % 60));
    secondsEl.textContent = pad(Math.floor((diff / 1000) % 60));
  }
  update();
  setInterval(update, 1000);
}

function initRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (event) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.classList.add('ripple');
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

function initEmailForm() {
  const form = document.getElementById('emailForm');
  const input = document.getElementById('emailInput');
  const message = document.getElementById('formMsg');
  if (!form) return;

  /* aviso propio (sin el globito del navegador) */
  const fail = (text) => {
    message.textContent = text;
    message.classList.remove('is-ok');
    message.classList.add('is-error');
    input.classList.remove('is-invalid');
    void input.offsetWidth;
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };
  const clearError = () => {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    if (message.classList.contains('is-error')) { message.textContent = ''; message.classList.remove('is-error'); }
  };
  input.addEventListener('input', clearError);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return fail('Escribí tu correo para anotarte.');
    if (value.indexOf('@') === -1) return fail('Al correo le falta el @. Por ejemplo: nombre@mail.com');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return fail('Ese correo no parece válido. Revisalo y probá de nuevo.');
    clearError();
    message.classList.add('is-ok');
    message.textContent = `¡Listo! Te avisamos a ${value} apenas abramos la preventa.`;
    launchPetals();
    if (window.BloomFX) {
      const r = form.getBoundingClientRect();
      window.BloomFX.kiss(r.left + r.width / 2, r.top + r.height / 2);
    }
    form.reset();
  });
}

/* lluvia de pétalos (reemplaza al confeti de cuadraditos) */
function launchPetals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const count = 26;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('img');
    p.src = 'assets/img/fx/petalo.webp';
    p.alt = '';
    p.className = 'petal-piece';
    const dur = 2.6 + Math.random() * 2;
    p.style.left = `${Math.random() * 100}vw`;
    p.style.width = `${18 + Math.random() * 26}px`;
    p.style.setProperty('--sway', `${(Math.random() - 0.5) * 160}px`);
    p.style.animationDuration = `${dur}s`;
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), (dur + 1) * 1000);
  }
}
