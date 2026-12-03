const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const port = Number(process.env.PORT || 8080);
const root = __dirname;
const publicUrl = process.env.PUBLIC_URL || `http://127.0.0.1:${port}`;

const config = {
  owner: process.env.GITHUB_OWNER || 'DiegoUg-23',
  repo: process.env.GITHUB_REPO || '1',
  adminLogin: (process.env.GITHUB_ADMIN_LOGIN || 'diegoug').toLowerCase(),
  clientId: process.env.GITHUB_OAUTH_CLIENT_ID || '',
  clientSecret: process.env.GITHUB_OAUTH_CLIENT_SECRET || '',
  token: process.env.GITHUB_TOKEN || '',
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex')
};

const sessions = new Map();

function send(response, status, body, type = 'text/plain; charset=utf-8') {
  response.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(body);
}

function json(response, status, value) {
  send(response, status, JSON.stringify(value), 'application/json; charset=utf-8');
}

function parseCookies(header) {
  const cookies = {};
  for (const item of String(header || '').split(';')) {
    const separator = item.indexOf('=');
    if (separator > -1) cookies[item.slice(0, separator).trim()] = decodeURIComponent(item.slice(separator + 1).trim());
  }
  return cookies;
}

function createSession(login) {
  const id = crypto.randomBytes(32).toString('hex');
  sessions.set(id, { login, expires: Date.now() + 8 * 60 * 60 * 1000 });
  return id;
}

function getSession(request) {
  const id = parseCookies(request.headers.cookie).portfolio_session;
  const session = id && sessions.get(id);
  if (!session || session.expires < Date.now()) {
    if (id) sessions.delete(id);
    return null;
  }
  return session;
}

function requireOwner(request, response) {
  const session = getSession(request);
  if (!session || session.login !== config.adminLogin) {
    json(response, 401, { error: 'Unauthorized' });
    return null;
  }
  return session;
}

async function githubApi(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${config.token}`,
      'User-Agent': 'portfolio-admin',
      ...options.headers
    }
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(data?.message || `GitHub API error ${response.status}`);
  return data;
}

async function readJsonBody(request) {
  let body = '';
  for await (const chunk of request) body += chunk;
  if (body.length > 2_000_000) throw new Error('Request too large');
  return JSON.parse(body || '{}');
}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm' };

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, publicUrl);

    if (url.pathname === '/auth/github') {
      if (!config.clientId) return send(response, 500, 'GITHUB_OAUTH_CLIENT_ID is not configured');
      const state = crypto.randomBytes(24).toString('hex');
      sessions.set(`oauth:${state}`, { state, expires: Date.now() + 10 * 60 * 1000 });
      const redirect = new URL('https://github.com/login/oauth/authorize');
      redirect.searchParams.set('client_id', config.clientId);
      redirect.searchParams.set('redirect_uri', `${publicUrl}/auth/github/callback`);
      redirect.searchParams.set('scope', 'repo read:user');
      redirect.searchParams.set('state', state);
      response.writeHead(302, { Location: redirect.toString(), 'Cache-Control': 'no-store' });
      response.end();
      return;
    }

    if (url.pathname === '/auth/github/callback') {
      const state = url.searchParams.get('state');
      const oauthState = state && sessions.get(`oauth:${state}`);
      if (!oauthState || oauthState.expires < Date.now()) return send(response, 400, 'Invalid OAuth state');
      sessions.delete(`oauth:${state}`);

      const code = url.searchParams.get('code');
      if (!code) return send(response, 400, 'Missing OAuth code');

      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'portfolio-admin' },
        body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code, redirect_uri: `${publicUrl}/auth/github/callback` })
      });
      const tokenData = await tokenResponse.json();
      if (!tokenData.access_token) return send(response, 403, 'GitHub authorization failed');

      const profileResponse = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-admin' }
      });
      const profile = await profileResponse.json();
      if (!profile.login || profile.login.toLowerCase() !== config.adminLogin) {
        return send(response, 403, 'This GitHub account is not authorized');
      }

      const sessionId = createSession(profile.login.toLowerCase());
      response.writeHead(302, {
        Location: '/admin/',
        'Set-Cookie': `portfolio_session=${sessionId}; HttpOnly; Path=/; SameSite=Lax${publicUrl.startsWith('https') ? '; Secure' : ''}; Max-Age=${8 * 60 * 60}`,
        'Cache-Control': 'no-store'
      });
      response.end();
      return;
    }

    if (url.pathname === '/auth/status') {
      const session = getSession(request);
      json(response, 200, { authenticated: Boolean(session && session.login === config.adminLogin), login: session?.login || null });
      return;
    }

    if (url.pathname === '/auth/logout') {
      const id = parseCookies(request.headers.cookie).portfolio_session;
      if (id) sessions.delete(id);
      response.writeHead(302, { Location: '/admin/', 'Set-Cookie': 'portfolio_session=; HttpOnly; Path=/; Max-Age=0', 'Cache-Control': 'no-store' });
      response.end();
      return;
    }

    if (url.pathname === '/api/admin/content' && request.method === 'GET') {
      if (!requireOwner(request, response)) return;
      const content = await githubApi(`https://api.github.com/repos/${config.owner}/${config.repo}/contents/index.html?ref=main`);
      const html = Buffer.from(content.content, 'base64').toString('utf8');
      json(response, 200, { html, sha: content.sha });
      return;
    }

    if (url.pathname === '/api/admin/content' && request.method === 'PUT') {
      if (!requireOwner(request, response)) return;
      if (!config.token) return json(response, 500, { error: 'GITHUB_TOKEN is not configured' });
      const body = await readJsonBody(request);
      if (typeof body.html !== 'string') return json(response, 400, { error: 'html is required' });
      await githubApi(`https://api.github.com/repos/${config.owner}/${config.repo}/contents/index.html`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Update portfolio from admin', content: Buffer.from(body.html, 'utf8').toString('base64'), sha: body.sha, branch: 'main' })
      });
      json(response, 200, { updated: true });
      return;
    }

    let relativePath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
    if (relativePath.endsWith('/')) relativePath += 'index.html';
    const filePath = path.resolve(root, relativePath);
    if (!filePath.startsWith(root)) return send(response, 403, 'Forbidden');

    fs.readFile(filePath, (error, data) => {
      if (error) return send(response, error.code === 'ENOENT' ? 404 : 500, error.code === 'ENOENT' ? 'Not found' : 'Server error');
      send(response, 200, data, types[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    });
  } catch (error) {
    json(response, 500, { error: error.message });
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Portfolio and admin available at ${publicUrl}`);
});
