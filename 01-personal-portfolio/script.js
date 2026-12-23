const menuToggle = document.querySelector('#menuToggle');
const navLinks = document.querySelector('#navLinks');
menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const progress = document.querySelector('#progress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
}, { passive: true });

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const sections = [...document.querySelectorAll('main section[id]')];
const navItems = [...navLinks.querySelectorAll('a[href^="#"]')];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(section => sectionObserver.observe(section));

const form = document.querySelector('#contactForm');
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    message: form.message.value.trim()
  };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email);
  const checks = {
    name: values.name.length >= 2 ? '' : 'Please enter at least 2 characters.',
    email: emailOk ? '' : 'Please enter a valid email address.',
    message: values.message.length >= 10 ? '' : 'Your message should be at least 10 characters.'
  };
  Object.entries(checks).forEach(([key, message]) => {
    document.querySelector(`#${key}Error`).textContent = message;
    form.elements[key].setAttribute('aria-invalid', String(Boolean(message)));
  });
  const status = document.querySelector('#formStatus');
  if (Object.values(checks).some(Boolean)) {
    status.textContent = 'Please fix the highlighted fields and try again.';
    return;
  }
  status.textContent = 'Thanks! Your message is validated. Connect this form to a backend or form service to receive submissions.';
  form.reset();
  Object.keys(checks).forEach(key => form.elements[key].removeAttribute('aria-invalid'));
});
