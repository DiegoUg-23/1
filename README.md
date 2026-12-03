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

## Owner Google login setup

Use exactly these settings:

1. Firebase Console → **Authentication → Sign-in method** → enable **Google**.
2. Firebase Console → **Authentication → Settings → Authorized domains** → add `localhost`, `127.0.0.1`, and your public hosting domain.
3. Firebase Console → **Firestore Database** → create a database and publish `firestore.rules`.
4. Firebase Console → **Storage** → enable Storage and publish `storage.rules`.
5. Run or host the site through `http://localhost:8080` or your public HTTPS domain, not by opening `index.html` directly.
6. Click **Owner sign in** and sign in with `danielleodyek12@gmail.com`.

Visitors can open the Photos and Files libraries without signing in. Only the owner can see upload controls and generate or edit the CV.


