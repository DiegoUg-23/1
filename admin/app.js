const form = document.getElementById('portfolio-form');
const status = document.getElementById('editor-status');

const fields = {
  name: document.getElementById('full-name'),
  title: document.getElementById('professional-title'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
  summary: document.getElementById('summary')
};

async function loadPortfolio() {
  try {
    const response = await fetch('../index.html', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load portfolio page.');
    const html = await response.text();
    const document = new DOMParser().parseFromString(html, 'text/html');

    fields.name.value = document.querySelector('#hero-heading')?.textContent?.replace(/^Hello, I'm\s*/i, '').replace(/[.]$/, '').trim() || '';
    fields.title.value = document.querySelector('.hero-role')?.textContent?.trim() || '';
    fields.email.value = document.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.replace('mailto:', '').trim() || '';
    fields.phone.value = document.querySelector('a[href^="tel:"]')?.getAttribute('href')?.replace('tel:', '').trim() || '';
    fields.summary.value = document.querySelector('.hero-copy')?.textContent?.trim() || '';

    status.textContent = 'Portfolio content loaded. Changes are generated as a preview for now.';
  } catch (error) {
    status.textContent = error.message;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const preview = window.open('', '_blank');
  if (!preview) {
    status.textContent = 'Allow pop-ups to preview the generated portfolio.';
    return;
  }

  preview.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Portfolio Preview</title><link rel="stylesheet" href="../styles.css"></head><body><main class="hero" style="min-height:100vh"><div class="hero-copy"><p class="eyebrow">${fields.title.value.replace(/[&<>]/g, '')}</p><h1 class="hero-title">${fields.name.value.replace(/[&<>]/g, '')}</h1><p class="hero-description">${fields.summary.value.replace(/[&<>]/g, '')}</p><p>${fields.email.value.replace(/[&<>]/g, '')} · ${fields.phone.value.replace(/[&<>]/g, '')}</p></div></main></body></html>`);
  preview.document.close();
  status.textContent = 'Preview generated. Publishing requires saving these values into index.html.';
});

loadPortfolio();
