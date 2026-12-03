# Personal Portfolio

A responsive, accessible portfolio for GitHub Pages built with vanilla HTML, CSS, and JavaScript.

## Included sections

- About
- Skills
- Projects
- Work experience
- Education
- Qualifications and certificates
- Courses in progress
- Downloadable CV
- Contact

## Customize

1. Replace all square-bracket placeholder text in `index.html`.
2. Replace `[YOUR EMAIL]`, LinkedIn, and GitHub links with your real details.
3. Add project URLs to the project card links.
4. Replace the existing profile and credential cards with your real information.
5. Put your CV PDF in `assets/` and rename it `your-cv.pdf`, or update the CV link in `index.html`.
6. Edit colors and typography in `styles.css`.

Do not add a credential or employment claim that you cannot verify.

## Preview locally

Open `index.html` directly in a browser, or run:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a GitHub repository and push this project to its `main` branch.
2. Open **Settings â†’ Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose `main` and `/ (root)`, then save.
5. Wait for GitHub to publish the site and use the URL shown by Pages.

Keep all files and relative links in the repository root for the simplest deployment.

## Add social media links

The contact section includes WhatsApp and slots for IMO, X, TikTok, YouTube, LinkedIn, Facebook, Instagram, and Telegram.

- WhatsApp already uses the phone number from the CV in the standard `https://wa.me/256766304396` format.
- Replace each `href="#"` in the social-links section of `index.html` with the full profile or channel URL.
- Add or remove platforms as needed; use `target="_blank" rel="noopener noreferrer"` for links that open in a new tab.
- Do not publish sensitive or personal phone numbers beyond those you want publicly available.


## Documents and slides

The website does not publish either of the original sample documents as public downloads. Visitors may use the CV builder or upload their own documents and media.

To add other Word, Excel, PDF, or presentation files:

1. Copy the file into `assets/documents/`.
2. Add or update a document card in `index.html`.
3. Set the card link to `assets/documents/your-file-name.ext`.
4. Use the `download` attribute for direct downloads or remove it for an in-browser link.

## Admin setup with GitHub OAuth

The public portfolio remains read-only. The `/admin/` editor is accessible only after the configured GitHub account authenticates.

### 1. Create a GitHub OAuth App

Open **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.

Use:

- **Application name:** Portfolio Admin
- **Homepage URL:** your Render URL
- **Authorization callback URL:** `https://YOUR-RENDER-SERVICE.onrender.com/auth/github/callback`

Copy the OAuth App **Client ID** and generate a **Client Secret**.

### 2. Create a fine-grained GitHub token

Open **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**.

Grant access only to `DiegoUg-23/1`, with repository permissions:

- **Contents:** Read and write
- **Actions:** Read (optional, for deployment monitoring)

### 3. Configure Render

Create a Render Web Service from this repository and set these environment variables:

- `PUBLIC_URL=https://YOUR-RENDER-SERVICE.onrender.com`
- `GITHUB_OWNER=DiegoUg-23`
- `GITHUB_REPO=1`
- `GITHUB_ADMIN_LOGIN=diegoug`
- `GITHUB_OAUTH_CLIENT_ID=<OAuth App Client ID>`
- `GITHUB_OAUTH_CLIENT_SECRET=<OAuth App Client Secret>`
- `GITHUB_TOKEN=<fine-grained GitHub token>`
- `SESSION_SECRET=<long random secret>`

The callback URL must exactly match `PUBLIC_URL` plus `/auth/github/callback`.

### 4. Deploy and sign in

Deploy the Render service, open `https://YOUR-RENDER-SERVICE.onrender.com/admin/`, and sign in with GitHub account `diegoug`. Only that login can load or save `index.html`.

GitHub Pages remains the public read-only site. Saving in the admin commits to `main`, which triggers the existing Pages workflow.


