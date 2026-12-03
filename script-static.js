const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  links?.classList.toggle('open');
  document.body.classList.toggle('menu-open');
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    links?.classList.remove('open');
    document.body.classList.remove('menu-open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

function getRegionalGreeting() {
  const hour = new Date().getHours();
  const language = (navigator.language || 'en').toLowerCase();
  if (language.startsWith('sw')) return hour < 12 ? 'Habari za asubuhi' : hour < 18 ? 'Habari za mchana' : 'Habari za jioni';
  if (language.startsWith('fr')) return hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  if (language.startsWith('es')) return hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

const greeting = document.getElementById('regional-greeting');
if (greeting) greeting.textContent = getRegionalGreeting();

function updateRegionalDateTime() {
  const container = document.getElementById('regional-date-time');
  if (!container) return;

  const now = new Date();
  const locale = navigator.language || 'en-US';
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(now);
  const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(now);
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';
  const timeElement = container.querySelector('#live-local-time') || container.querySelector('time') || document.createElement('time');

  timeElement.dateTime = now.toISOString();
  timeElement.textContent = `${weekday}, ${date} · ${time} · ${zone}`;
  if (!timeElement.parentElement) container.append(timeElement);
}

updateRegionalDateTime();
setInterval(updateRegionalDateTime, 1000);

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value || '';
  return element.innerHTML;
}

const cvModal = document.getElementById('cv-builder');
const cvClose = document.getElementById('cv-close');
const cvForm = document.getElementById('cv-form');
const printButton = document.getElementById('print-cv');

function openCvGenerator() {
  cvModal?.showModal?.();
  document.body.classList.add('modal-open');
}

function closeCvGenerator() {
  cvModal?.close?.();
  document.body.classList.remove('modal-open');
}

document.querySelectorAll('.open-cv-generator').forEach((button) => button.addEventListener('click', openCvGenerator));
cvClose?.addEventListener('click', closeCvGenerator);
cvModal?.addEventListener('close', () => document.body.classList.remove('modal-open'));

function createCvHtml(form) {
  const data = new FormData(form);
  const field = (name) => escapeHtml(data.get(name) || '').replace(/\n/g, '<br>');
  const skillItems = String(data.get('skills') || '').split(',').filter((item) => item.trim()).map((item) => `<span>${escapeHtml(item.trim())}</span>`).join('');
  const experience = String(data.get('experience') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line.replace(/^[-•]\s*/, ''))}</li>`).join('');
  const education = String(data.get('education') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const certificates = String(data.get('certificates') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line)}</li>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><title>${field('name')} - CV</title><style>@page{size:A4;margin:12mm 14mm}body{font-family:Arial,sans-serif;color:#17211b;max-width:210mm;margin:18px auto;line-height:1.35;font-size:10.5px}.header{display:flex;justify-content:space-between;border-bottom:2px solid #274331;padding-bottom:9px}h1{margin:0;font-size:27px}.title{color:#4f6753;font-size:13px;font-weight:bold}.contact{text-align:right;color:#687069}.skills span{display:inline-block;border:1px solid #c7d1c3;border-radius:12px;padding:2px 7px;margin:2px}h2{border-bottom:1px solid #d5ddd2;color:#274331;font-size:12px;text-transform:uppercase;letter-spacing:.08em}ul{padding-left:17px}@media print{.print-button{display:none}body{margin:0}}</style></head><body><header class="header"><div><h1>${field('name')}</h1><div class="title">${field('title')}</div></div><div class="contact">${field('email')}<br>${field('phone')}<br>${field('location')}<br>${field('website')}</div></header><h2>Professional Profile</h2><p>${field('summary')}</p><h2>Core Competencies</h2><div class="skills">${skillItems}</div><h2>Professional Experience</h2><ul>${experience}</ul><h2>Education</h2><ul>${education}</ul><h2>Certifications</h2><ul>${certificates}</ul><button class="print-button" onclick="window.print()">Print / Save as PDF</button></body></html>`;
}

cvForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const preview = window.open('', '_blank');
  if (!preview) return;
  preview.document.write(createCvHtml(cvForm));
  preview.document.close();
});

printButton?.addEventListener('click', () => {
  const preview = window.open('', '_blank');
  if (!preview) return;
  preview.document.write(createCvHtml(cvForm));
  preview.document.close();
  preview.onload = () => preview.print();
});

const themeToggle = document.getElementById('theme-toggle');
const accentPicker = document.getElementById('accent-picker');

function applyTheme(theme, accent) {
  document.documentElement.dataset.theme = theme;
  if (accent) document.documentElement.style.setProperty('--accent-choice', accent);
  if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  if (accentPicker && accent) accentPicker.value = accent;
}

const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
const savedAccent = localStorage.getItem('portfolio-accent') || '#2f66b3';
applyTheme(savedTheme, savedAccent);

themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next, accentPicker?.value || savedAccent);
  localStorage.setItem('portfolio-theme', next);
});

accentPicker?.addEventListener('input', () => {
  applyTheme(document.documentElement.dataset.theme || 'light', accentPicker.value);
  localStorage.setItem('portfolio-accent', accentPicker.value);
});

const searchInput = document.getElementById('portfolio-search');
const searchResults = document.getElementById('search-results');
const searchItems = [
  { title: 'About', description: 'Professional background biography developer tech enthusiast', target: '#about' },
  { title: 'Skills', description: 'IT support networking cybersecurity Linux Adobe Microsoft', target: '#skills' },
  { title: 'Projects', description: 'Computer hardware networking graphic design', target: '#projects' },
  { title: 'Experience', description: 'Work leadership LASA SACCO Mobile Money', target: '#experience' },
  { title: 'Education', description: 'Degree certificates qualifications', target: '#education' },
  { title: 'Photos', description: 'Personal photo gallery', library: 'photos' },
  { title: 'Documents', description: 'Public documents and media', library: 'documents', tab: 'documents' },
  { title: 'Videos', description: 'Public video media', library: 'documents', tab: 'videos' },
  { title: 'Contact', description: 'Email phone social profiles', target: '#contact' },
  { title: 'Generate CV', description: 'Create print or save CV', action: 'cv' }
];

searchInput?.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = '';
  if (!query) { searchResults.hidden = true; return; }
  const matches = searchItems.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(query));
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'search-empty';
    empty.textContent = 'No matching information found.';
    searchResults.append(empty);
  } else {
    matches.slice(0, 8).forEach((item) => {
      const result = document.createElement('button');
      result.type = 'button';
      result.className = 'search-result';
      result.setAttribute('role', 'option');
      result.innerHTML = `<strong>${item.title}</strong><span>${item.description}</span>`;
      result.addEventListener('click', () => {
        searchResults.hidden = true;
        searchInput.value = '';
        if (item.action === 'cv') openCvGenerator();
        else if (item.library) openLibrary(item.library);
        else document.querySelector(item.target)?.scrollIntoView({ behavior: 'smooth' });
      });
      searchResults.append(result);
    });
  }
  searchResults.hidden = false;
});

searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { searchResults.hidden = true; searchInput.value = ''; }
  if (event.key === 'Enter') searchResults.querySelector('.search-result')?.click();
});

function openLibrary(id) {
  const modal = document.getElementById(id);
  modal?.showModal?.();
  document.body.classList.add('modal-open');
}

document.querySelectorAll('[data-open-library]').forEach((button) => button.addEventListener('click', () => openLibrary(button.dataset.openLibrary)));
document.querySelectorAll('[data-close-library]').forEach((button) => button.addEventListener('click', () => document.getElementById(button.dataset.closeLibrary)?.close?.()));

const chatLauncher = document.getElementById('chat-launcher');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatForm = document.getElementById('chat-form');

function setChatOpen(open) {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.hidden = !open;
  chatLauncher.setAttribute('aria-expanded', String(open));
  if (open) document.getElementById('chat-name')?.focus();
}

chatLauncher?.addEventListener('click', () => setChatOpen(chatPanel.hidden));
chatClose?.addEventListener('click', () => setChatOpen(false));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && chatPanel && !chatPanel.hidden) setChatOpen(false);
});

chatForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('chat-name')?.value.trim();
  const message = document.getElementById('chat-message')?.value.trim();
  if (!name || !message) return;

  const text = `Hello Odyek, I'm ${name}. ${message}`;
  const whatsappUrl = `https://wa.me/256766304396?text=${encodeURIComponent(text)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});
