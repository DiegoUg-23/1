const status = document.getElementById('status');
const login = document.getElementById('login');
const logout = document.getElementById('logout');
const editor = document.getElementById('editor');
const save = document.getElementById('save');
let currentSha = '';

async function checkAuth() {
  const response = await fetch('/auth/status', { cache: 'no-store' });
  const result = await response.json();

  if (!result.authenticated) {
    status.textContent = 'Sign in with the authorized GitHub account to edit.';
    login.hidden = false;
    logout.hidden = true;
    editor.hidden = true;
    save.hidden = true;
    return;
  }

  status.textContent = `Authorized as @${result.login}`;
  login.hidden = true;
  logout.hidden = false;
  editor.hidden = false;
  save.hidden = false;
  await loadContent();
}

async function loadContent() {
  status.textContent = 'Loading portfolio…';
  const response = await fetch('/api/admin/content', { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not load portfolio');
  editor.value = result.html;
  currentSha = result.sha;
  status.textContent = 'Loaded. Edit index.html and save to publish.';
}

login.addEventListener('click', () => {
  window.location.href = '/auth/github';
});

save.addEventListener('click', async () => {
  save.disabled = true;
  status.textContent = 'Saving and publishing…';
  try {
    const response = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: editor.value, sha: currentSha })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Save failed');
    status.textContent = 'Saved. GitHub Pages will redeploy the updated portfolio.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    save.disabled = false;
  }
});

checkAuth().catch((error) => { status.textContent = error.message; });
