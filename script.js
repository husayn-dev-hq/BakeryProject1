/* ---------- 0. Pictures (drawn here so no image files are needed) ---------- */
const ART = {
  cake:     ['🎂', 'Celebration cake', '#f6d5dc'],
  croissant:['🥐', 'Croissant',        '#fde7b8'],
  bread:    ['🍞', 'Sourdough',        '#e9d3b8'],
  cupcake:  ['🧁', 'Cupcake',          '#d9ecf2'],
  doughnut: ['🍩', 'Doughnut',         '#f9d9c8'],
  cookies:  ['🍪', 'Cookies',          '#e6dcc9']
};
document.querySelectorAll('img[data-art]').forEach(img => {
  const [emoji, label, colour] = ART[img.dataset.art];
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 260'>" +
    "<rect width='400' height='260' fill='" + colour + "'/>" +
    "<text x='200' y='150' font-size='110' text-anchor='middle'>" + emoji + "</text>" +
    "<text x='200' y='225' font-size='24' text-anchor='middle' fill='#4a2c2a' font-family='Georgia,serif'>" + label + "</text></svg>";
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});

/* =========================================================
   Crumb & Co. Bakery - script.js
   1. Footer year        5. Cake builder (live price)
   2. Active nav link    6. Form validation
   3. Image slider       7. Form submit handling
   4. Product filter
   ========================================================= */

/* ---------- 1. Footer year (DOM manipulation) ---------- */
document.querySelectorAll('.year').forEach(el => {
  el.textContent = new Date().getFullYear();
});

/* ---------- 2. Highlight the nav link of the section in view ---------- */
const navLinks = document.querySelectorAll('.site-header nav a');
const sections = document.querySelectorAll('main > section');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id)
        );
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => observer.observe(s));
}

/* ---------- 3. Image slider ---------- */
(function initSlider() {
  const slider = document.getElementById('slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.slides img');
  const dotsBox = slider.querySelector('.dots');
  let current = 0;
  let timer;

  // Build one dot button per slide
  const dots = Array.from(slides).map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', () => { show(i); restart(); });
    dotsBox.appendChild(dot);
    return dot;
  });

  function show(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function start() { timer = setInterval(() => show(current + 1), 4000); }
  function restart() { clearInterval(timer); start(); }

  slider.querySelector('.next').addEventListener('click', () => { show(current + 1); restart(); });
  slider.querySelector('.prev').addEventListener('click', () => { show(current - 1); restart(); });
  slider.addEventListener('mouseenter', () => clearInterval(timer));  // pause on hover
  slider.addEventListener('mouseleave', start);

  show(0);
  start();
})();

/* ---------- 4. Product filter ---------- */
(function initFilters() {
  const buttons = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.gallery .card');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.filter;
      buttons.forEach(b => b.classList.toggle('active', b === btn));
      cards.forEach(card => {
        card.hidden = !(type === 'all' || card.dataset.cat === type);
      });
    });
  });
})();

/* ---------- 5. Cake builder with live price ---------- */
const sizeEl = document.getElementById('size');
const flavourEl = document.getElementById('flavour');
const layersEl = document.getElementById('layers');
const summaryList = document.getElementById('summary-list');
const totalEl = document.getElementById('total');

const LAYER_EXTRA = 800;   // KSh added for each layer after the first

function formatPrice(n) {
  return 'KSh ' + n.toLocaleString('en-US');
}

function selectedText(select) {
  return select.options[select.selectedIndex].text;
}

function updateOrderSummary() {
  const sizeChosen = sizeEl.value !== '';
  const flavourChosen = flavourEl.value !== '';

  const total = (sizeChosen ? Number(sizeEl.value) : 0)
              + (flavourChosen ? Number(flavourEl.value) : 0)
              + (Number(layersEl.value) - 1) * LAYER_EXTRA;

  summaryList.innerHTML = '';
  const rows = [];
  if (sizeChosen) rows.push('Size: ' + selectedText(sizeEl));
  if (flavourChosen) rows.push('Flavour: ' + selectedText(flavourEl));
  rows.push('Layers: ' + selectedText(layersEl));

  if (!sizeChosen && !flavourChosen) {
    rows.unshift('Choose a size and flavour to see your price.');
  }
  rows.forEach(text => {
    const li = document.createElement('li');
    li.textContent = text;
    summaryList.appendChild(li);
  });

  totalEl.textContent = formatPrice(total);
  return total;
}

[sizeEl, flavourEl, layersEl].forEach(el => el.addEventListener('change', updateOrderSummary));
updateOrderSummary();

// Pickup date cannot be in the past
const dateEl = document.getElementById('date');
dateEl.min = new Date().toISOString().split('T')[0];

/* ---------- 6. Form validation ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\s()-]{7,16}$/;

function showError(field, message) {
  const box = field.closest('.field').querySelector('.error');
  box.textContent = message;
  field.classList.toggle('invalid', message !== '');
}

function checkField(field) {
  const value = field.value.trim();
  let message = '';

  if (field.required && value === '') {
    message = field.tagName === 'SELECT' ? 'Please choose an option.' : 'This field is required.';
  } else if (field.type === 'email' && value && !EMAIL_RE.test(value)) {
    message = 'Enter a valid email address, e.g. name@example.com.';
  } else if (field.type === 'tel' && value && !PHONE_RE.test(value)) {
    message = 'Enter a valid phone number (digits, +, spaces).';
  } else if (field.type === 'date' && value && value < field.min) {
    message = 'Pickup date must be today or later.';
  } else if (field.minLength > 0 && value && value.length < field.minLength) {
    message = 'Please write at least ' + field.minLength + ' characters.';
  }

  showError(field, message);
  return message === '';
}

function validateForm(form) {
  let allValid = true;
  form.querySelectorAll('[required]').forEach(field => {
    if (!checkField(field)) allValid = false;
  });
  return allValid;
}

/* ---------- 7. Form submit handling ---------- */
function setupForm(formId, makeMessage, onDone) {
  const form = document.getElementById(formId);
  const successBox = form.querySelector('.success');

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (validateForm(form)) {
      successBox.textContent = makeMessage(form);
      successBox.hidden = false;
      form.reset();
      if (onDone) onDone();
    } else {
      successBox.hidden = true;
      const firstBad = form.querySelector('.invalid');
      if (firstBad) firstBad.focus();
    }
  });

  // Check each field when the user leaves it, and clear errors while typing
  form.querySelectorAll('[required]').forEach(field => {
    field.addEventListener('blur', () => checkField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('invalid')) checkField(field);
    });
  });
}

setupForm('order-form', form => {
  const name = form.querySelector('#name').value.trim();
  const email = form.querySelector('#email').value.trim();
  const date = form.querySelector('#date').value;
  return 'Thank you, ' + name + '! Your order (' + totalEl.textContent +
         ') is booked for ' + date + '. We will confirm by email at ' + email + '.';
}, updateOrderSummary);

setupForm('contact-form', form => {
  const name = form.querySelector('#c-name').value.trim();
  return 'Thanks, ' + name + '! Your message has been sent. We will reply soon.';
});