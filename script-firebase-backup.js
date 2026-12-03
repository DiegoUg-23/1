import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js';
import { getFirestore, collection, addDoc, getDocs, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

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
const storage = getStorage(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
const OWNER_EMAIL = 'danielleodyek12@gmail.com';
let isOwner = false;

const ownerControls = document.querySelectorAll('.owner-only');
const signInButton = document.getElementById('owner-sign-in');
const signOutButton = document.getElementById('owner-sign-out');
const ownerStatus = document.getElementById('owner-status');

function setOwnerMode(owner) {
  isOwner = owner;
  document.body.classList.toggle('owner-mode', owner);
  ownerControls.forEach((control) => { control.hidden = !owner; });
  if (signInButton) signInButton.hidden = owner;
  if (signOutButton) signOutButton.hidden = !owner;
  if (ownerStatus) ownerStatus.textContent = owner ? 'Editing mode' : 'Public view';
}

setOwnerMode(false);

signInButton?.addEventListener('click', async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirectError) {
        alert(`Sign-in failed: ${redirectError.message}`);
        return;
      }
    }
    if (error.code === 'auth/unauthorized-domain') {
      alert('This website domain is not authorized in Firebase Authentication. Add this exact domain under Authentication → Settings → Authorized domains.');
      return;
    }
    alert(`Sign-in failed: ${error.code || error.message}`);
  }
});

signOutButton?.addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (user && user.email?.toLowerCase() === OWNER_EMAIL) {
    setOwnerMode(true);
  } else {
    if (user) {
      await signOut(auth);
      alert('This Google account is not authorized to edit the portfolio.');
    }
    setOwnerMode(false);
  }
}, (error) => {
  setOwnerMode(false);
  if (ownerStatus) ownerStatus.textContent = 'Firebase setup needed';
  console.error('Firebase Authentication status error:', error.code || error.message);
});

const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');

toggle.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  links.classList.toggle('open');
  document.body.classList.toggle('menu-open');
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    links.classList.remove('open');
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

const cvForm = document.getElementById('cv-form');
const printCvButton = document.getElementById('print-cv');

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value || '';
  return element.innerHTML;
}

function createCvHtml(form) {
  const data = new FormData(form);
  const asBullets = (value) => String(value || '').split('\n').filter(Boolean).map((line) => {
    const text = line.replace(/^[-•]\s*/, '');
    return line.startsWith('•') || line.startsWith('-') ? `<li>${escapeHtml(text)}</li>` : `<li class="entry-heading">${escapeHtml(text)}</li>`;
  }).join('');
  const skillItems = String(data.get('skills') || '').split(',').filter((skill) => skill.trim()).map((skill) => `<span>${escapeHtml(skill.trim())}</span>`).join('');
  const experience = String(data.get('experience') || '').split('\n').filter(Boolean).map((line) => {
    if (line.startsWith('•') || line.startsWith('-')) return `<li>${escapeHtml(line.replace(/^[-•]\s*/, ''))}</li>`;
    return `<li class="entry-heading">${escapeHtml(line)}</li>`;
  }).join('');
  const education = String(data.get('education') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const certificates = String(data.get('certificates') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const languages = escapeHtml(data.get('languages') || '').replace(/\n/g, '<br>');
  const references = String(data.get('references') || '').split('\n').filter(Boolean).map((line) => `<li>${escapeHtml(line)}</li>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(data.get('name'))} - Curriculum Vitae</title><style>
    @page { size: A4; margin: 12mm 14mm; } * { box-sizing: border-box; } body { font-family: Arial, Helvetica, sans-serif; color: #1a1f1b; max-width: 210mm; margin: 18px auto; line-height: 1.32; font-size: 10.5px; } .header { display:flex; justify-content:space-between; align-items:flex-end; border-bottom: 2px solid #2e4d35; padding-bottom:9px; } h1 { margin:0; font-size:27px; letter-spacing:.01em; } .title { color:#4f6753; font-size:13.5px; font-weight:700; margin-top:3px; } .contact { text-align:right; color:#4e574f; max-width:220px; overflow-wrap:anywhere; } h2 { margin:12px 0 5px; padding:0 0 4px; border-bottom:1px solid #d5ddd2; color:#274331; font-size:12px; text-transform:uppercase; letter-spacing:.09em; } p { margin:4px 0; } .skills { display:flex; flex-wrap:wrap; gap:4px; } .skills span { border:1px solid #c7d1c3; border-radius:12px; padding:2px 7px; } ul { margin:3px 0 6px; padding-left:17px; } li { margin:2px 0; } .entry-heading { list-style:none; margin-top:6px; margin-left:-17px; font-weight:800; } .grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; } .print-button { margin-top:14px; border:0; background:#274331; color:white; padding:9px 15px; cursor:pointer; } @media print { body { margin:0; max-width:none; } .print-button { display:none; } }
  </style></head><body>
    <header class="header"><div><h1>${escapeHtml(data.get('name'))}</h1><div class="title">${escapeHtml(data.get('title'))}</div></div><div class="contact">${escapeHtml(data.get('email'))}<br>${escapeHtml(data.get('phone'))}<br>${escapeHtml(data.get('location'))}${data.get('website') ? '<br>' + escapeHtml(data.get('website')) : ''}</div></header>
    <h2>Professional Profile</h2><p>${escapeHtml(data.get('summary')).replace(/\n/g, '<br>')}</p>
    <h2>Core Competencies</h2><div class="skills">${skillItems}</div>
    <h2>Professional Experience</h2><ul>${experience}</ul>
    <div class="grid"><div><h2>Education</h2><ul>${education}</ul></div><div><h2>Certifications and Training</h2><ul>${certificates}</ul></div></div>
    <div class="grid"><div><h2>Languages</h2><p>${languages}</p></div><div><h2>References</h2><ul>${references}</ul></div></div>
    <button class="print-button" onclick="window.print()">Print / Save as PDF</button>
  </body></html>`;
}

cvForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const preview = window.open('', '_blank');
  if (!preview) return;
  preview.document.write(createCvHtml(cvForm));
  preview.document.close();
});

printCvButton?.addEventListener('click', () => {
  const preview = window.open('', '_blank');
  if (!preview) return;
  preview.document.write(createCvHtml(cvForm));
  preview.document.close();
  preview.onload = () => preview.print();
});

function appendUploadedFile(file, list, kind) {
  const row = document.createElement('article');
  row.className = 'uploaded-file';
  const url = URL.createObjectURL(file);

  if (kind === 'photo') {
    const image = document.createElement('img');
    image.src = url;
    image.alt = file.name;
    image.className = 'uploaded-image';
    row.append(image);
  } else if (kind === 'video') {
    const video = document.createElement('video');
    video.src = url;
    video.controls = true;
    video.preload = 'metadata';
    video.className = 'uploaded-video';
    row.append(video);
  } else if (kind === 'audio') {
    const audio = document.createElement('audio');
    audio.src = url;
    audio.controls = true;
    row.append(audio);
  }

  const name = document.createElement('span');
  name.textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB`;
  const download = document.createElement('a');
  download.href = url;
  download.download = file.name;
  download.textContent = 'Download';
  row.append(name, download);
  list.append(row);
}

function getMediaKind(file) {
  if (file.type.startsWith('image/')) return 'photo';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  if (/\.pdf$|\.docx?$|\.pptx?$|\.xlsx?$|\.csv$|\.txt$|\.odt$|\.rtf$/i.test(file.name)) return 'document';
  return 'other';
}

function attachLibraryUpload(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener('change', () => {
    if (!isOwner) {
      alert('Owner sign-in is required to upload files.');
      input.value = '';
      return;
    }

    Array.from(input.files).forEach(async (file) => {
      const kind = getMediaKind(file);
      try {
        const url = await uploadOwnerFile(file, kind);
        const listId = kind === 'photo' ? 'photo-list' : `${kind}-list`;
        const list = document.getElementById(listId);

        if (kind === 'photo') {
          const figure = document.createElement('figure');
          const image = document.createElement('img');
          image.src = url;
          image.alt = file.name;
          const caption = document.createElement('figcaption');
          caption.textContent = file.name;
          figure.append(image, caption);
          list.append(figure);
        } else {
          appendUploadedFile(file, list, kind);
        }
      } catch (error) {
        alert(`Upload failed: ${error.message}`);
      }
    });
  });
}

['library-upload', 'photo-upload', 'document-upload', 'video-upload', 'audio-upload', 'other-upload'].forEach(attachLibraryUpload);

function updateRegionalGreeting() {
  const greetingElement = document.getElementById('regional-greeting');
  if (!greetingElement) return;

  const hour = new Date().getHours();
  const language = (navigator.language || 'en').toLowerCase();
  let greeting;

  if (language.startsWith('sw')) greeting = hour < 12 ? 'Habari za asubuhi' : hour < 18 ? 'Habari za mchana' : 'Habari za jioni';
  else if (language.startsWith('fr')) greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  else if (language.startsWith('es')) greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
  else greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  greetingElement.textContent = greeting;
}

updateRegionalGreeting();

const cvModal = document.getElementById('cv-builder');
const cvClose = document.getElementById('cv-close');

function openCvGenerator() {
  if (!isOwner) {
    alert('Owner sign-in is required to edit or generate the CV.');
    signInButton?.click();
    return;
  }
  if (!cvModal) return;
  if (typeof cvModal.showModal === 'function') cvModal.showModal();
  else cvModal.setAttribute('open', '');
  document.body.classList.add('modal-open');
}

function closeCvGenerator() {
  if (!cvModal) return;
  if (typeof cvModal.close === 'function') cvModal.close();
  else cvModal.removeAttribute('open');
  document.body.classList.remove('modal-open');
}

document.querySelectorAll('.open-cv-generator').forEach((button) => {
  button.addEventListener('click', openCvGenerator);
});

cvClose?.addEventListener('click', closeCvGenerator);
cvModal?.addEventListener('close', () => document.body.classList.remove('modal-open'));
cvModal?.addEventListener('click', (event) => {
  if (event.target === cvModal) closeCvGenerator();
});

const chatLauncher = document.getElementById('chat-launcher');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatForm = document.getElementById('chat-form');

function openChat() {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.hidden = false;
  chatLauncher.setAttribute('aria-expanded', 'true');
  document.getElementById('chat-name')?.focus();
}

function closeChat() {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.hidden = true;
  chatLauncher.setAttribute('aria-expanded', 'false');
  chatLauncher.focus();
}

chatLauncher?.addEventListener('click', () => {
  if (chatPanel?.hidden) openChat();
  else closeChat();
});
chatClose?.addEventListener('click', closeChat);

chatForm?.addEventListener('submit', (event) => {

  event.preventDefault();
  const name = document.getElementById('chat-name').value.trim();
  const message = document.getElementById('chat-message').value.trim();
  if (!name || !message) return;

  const text = `Hello Odyek, my name is ${name}. ${message}`;
  window.open(`https://wa.me/256766304396?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
});

function openLibrary(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  if (typeof modal.showModal === 'function') modal.showModal();
  else modal.setAttribute('open', '');
  document.body.classList.add('modal-open');
  loadPublicLibraryFiles();
}

function closeLibrary(modal) {
  if (!modal) return;
  if (typeof modal.close === 'function') modal.close();
  else modal.removeAttribute('open');
  document.body.classList.remove('modal-open');
}

document.querySelectorAll('[data-open-library]').forEach((button) => {
  button.addEventListener('click', () => openLibrary(button.dataset.openLibrary));
});

document.querySelectorAll('[data-close-library]').forEach((button) => {
  button.addEventListener('click', () => closeLibrary(document.getElementById(button.dataset.closeLibrary)));
});

document.querySelectorAll('.library-modal').forEach((modal) => {
  modal.addEventListener('close', () => document.body.classList.remove('modal-open'));
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeLibrary(modal);
  });
});

document.querySelectorAll('[data-library-tab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const container = tab.closest('.library-modal');
    container.querySelectorAll('[data-library-tab]').forEach((item) => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    container.querySelectorAll('.library-content').forEach((panel) => {
      panel.hidden = panel.id !== `library-${tab.dataset.libraryTab}`;
    });
  });
});

const searchInput = document.getElementById('portfolio-search');
const searchResults = document.getElementById('search-results');

const searchItems = [
  { title: 'About', description: 'Professional background biography Odyek Daniel developer tech enthusiast web development visual design', target: '#about' },
  { title: 'Skills', description: 'Technical software professional IT support networking cybersecurity Linux Excel Adobe Illustrator Photoshop', target: '#skills' },
  { title: 'Projects', description: 'Computer hardware maintenance networking operating systems graphic design project work', target: '#projects' },
  { title: 'Experience', description: 'Secretary LASA SACCO project manager KIULASA managing director retail Mobile Money work', target: '#experience' },
  { title: 'Education', description: 'Bachelor Information Technology Kampala International University UACE UCE PLE certificates qualifications', target: '#education' },
  { title: 'Photos', description: 'Personal photo gallery images pictures', library: 'photos' },
  { title: 'Documents', description: 'CV certificates curriculum vitae office PDF Word Excel PowerPoint files', library: 'documents', tab: 'documents' },
  { title: 'Videos', description: 'Uploaded video clips media presentations', library: 'documents', tab: 'videos' },
  { title: 'Audio', description: 'Uploaded sound and audio media', library: 'documents', tab: 'audio' },
  { title: 'Contact', description: 'Email phone social WhatsApp Facebook Instagram TikTok YouTube LinkedIn Telegram IMO', target: '#contact' },
  { title: 'Generate CV', description: 'Create preview print save professional resume curriculum vitae', action: 'cv' }
];

function selectSearchItem(item) {
  searchResults.hidden = true;
  searchInput.value = '';

  if (item.library) {
    openLibrary(item.library);
    if (item.tab) {
      requestAnimationFrame(() => {
        const tab = document.querySelector(`[data-library-tab="${item.tab}"]`);
        tab?.click();
      });
    }
  } else if (item.action === 'cv') {
    openCvGenerator();
  } else if (item.target) {
    document.querySelector(item.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

searchInput?.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = '';

  if (!query) {
    searchResults.hidden = true;
    return;
  }

  const matches = searchItems.filter((item) => {
    const combined = `${item.title} ${item.description}`.toLowerCase();
    return combined.includes(query);
  });

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'search-empty';
    empty.textContent = 'No matching portfolio information found.';
    searchResults.append(empty);
  } else {
    matches.slice(0, 8).forEach((item) => {
      const result = document.createElement('button');
      result.type = 'button';
      result.className = 'search-result';
      result.setAttribute('role', 'option');
      result.innerHTML = `<strong>${item.title}</strong><span>${item.description}</span>`;
      result.addEventListener('click', () => selectSearchItem(item));
      searchResults.append(result);
    });
  }

  searchResults.hidden = false;
});

searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    searchResults.hidden = true;
    searchInput.value = '';
  }

  if (event.key === 'Enter') {
    event.preventDefault();
    const firstResult = searchResults.querySelector('.search-result');
    if (firstResult) firstResult.click();
  }
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-search')) searchResults.hidden = true;
});

async function uploadOwnerFile(file, kind) {
  if (!isOwner) throw new Error('Owner sign-in is required.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const fileRef = ref(storage, `portfolio/${kind}/${Date.now()}-${safeName}`);
  await uploadBytes(fileRef, file, { contentType: file.type || 'application/octet-stream' });
  const url = await getDownloadURL(fileRef);
  await addDoc(collection(db, 'portfolioFiles'), {
    name: file.name,
    kind,
    url,
    storagePath: fileRef.fullPath,
    size: file.size,
    type: file.type || 'application/octet-stream',
    createdAt: serverTimestamp()
  });
  return url;
}

async function loadPublicLibraryFiles() {
  try {
    const snapshot = await getDocs(collection(db, 'portfolioFiles'));
    snapshot.forEach((documentSnapshot) => {
      const file = documentSnapshot.data();
      const listId = file.kind === 'photo' ? 'photo-list' : `${file.kind}-list`;
      const list = documentSnapshot.id && document.getElementById(listId);
      if (!list || list.dataset.loaded?.includes(documentSnapshot.id)) return;

      if (file.kind === 'photo') {
        const figure = document.createElement('figure');
        const image = document.createElement('img');
        image.src = file.url;
        image.alt = file.name;
        const caption = document.createElement('figcaption');
        caption.textContent = file.name;
        figure.append(image, caption);
        list.append(figure);
      } else {
        const row = document.createElement('article');
        row.className = 'uploaded-file';

        if (file.kind === 'video') {
          const video = document.createElement('video');
          video.src = file.url;
          video.controls = true;
          video.preload = 'metadata';
          video.className = 'uploaded-video';
          row.append(video);
        } else if (file.kind === 'audio') {
          const audio = document.createElement('audio');
          audio.src = file.url;
          audio.controls = true;
          row.append(audio);
        }

        const name = document.createElement('span');
        name.textContent = file.name;
        const download = document.createElement('a');
        download.href = file.url;
        download.target = '_blank';
        download.rel = 'noopener noreferrer';
        download.textContent = 'View / Download';
        row.append(name, download);
        list.append(row);
      }
      list.dataset.loaded = `${list.dataset.loaded || ''}|${documentSnapshot.id}`;
    });
  } catch (error) {
    console.warn('Public library could not be loaded:', error.message);
  }
}

loadPublicLibraryFiles();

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
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme, accentPicker?.value || savedAccent);
  localStorage.setItem('portfolio-theme', nextTheme);
});

accentPicker?.addEventListener('input', () => {
  applyTheme(document.documentElement.dataset.theme || 'light', accentPicker.value);
  localStorage.setItem('portfolio-accent', accentPicker.value);
});





