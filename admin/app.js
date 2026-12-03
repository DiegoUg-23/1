import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBSYxjm0f0dZ0GOqCq_coa0Bkp3iW1tjVw',
  authDomain: 'my-portfolio-987d2.firebaseapp.com',
  projectId: 'my-portfolio-987d2',
  storageBucket: 'my-portfolio-987d2.firebasestorage.app',
  messagingSenderId: '690124452308',
  appId: '1:690124452308:web:2cf65a666a4d424765a641',
  measurementId: 'G-8VB1NWCPC8'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const OWNER_EMAIL = 'danielleodyek12@gmail.com';

const form = document.getElementById('portfolio-form');
const status = document.getElementById('editor-status');
const adminStatus = document.getElementById('admin-status');
const signInButton = document.getElementById('google-sign-in');
const signOutButton = document.getElementById('google-sign-out');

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

signInButton.addEventListener('click', async () => {
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/popup-closed-by-user') {
      await signInWithRedirect(auth, provider);
    } else if (error.code === 'auth/unauthorized-domain') {
      adminStatus.textContent = 'Add diegoug-23.github.io to Firebase Authentication authorized domains.';
    } else {
      adminStatus.textContent = `Sign-in failed: ${error.code || error.message}`;
    }
  }
});

signOutButton.addEventListener('click', () => signOut(auth));

function setOwnerMode(owner) {
  form.hidden = !owner;
  signInButton.hidden = owner;
  signOutButton.hidden = !owner;
  adminStatus.textContent = owner ? 'Owner verified. Editing mode is active.' : 'Owner verification required.';
}

setOwnerMode(false);

onAuthStateChanged(auth, async (user) => {
  if (user && user.email?.toLowerCase() === OWNER_EMAIL) {
    setOwnerMode(true);
  } else {
    if (user) {
      await signOut(auth);
      adminStatus.textContent = 'This Google account is not authorized.';
    }
    setOwnerMode(false);
  }
});

getRedirectResult(auth).catch((error) => {
  adminStatus.textContent = `Sign-in failed: ${error.code || error.message}`;
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (auth.currentUser?.email?.toLowerCase() !== OWNER_EMAIL) {
    setOwnerMode(false);
    return;
  }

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
