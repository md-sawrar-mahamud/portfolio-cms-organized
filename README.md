# Sarwar portfolio — Render version

Folder layout (what your GitHub repo must look like):

```
server.js  api.js  package.json  .gitignore  .env.example  README.md
public/
  index.html  style.css  script.js  site.js  admin.html  travels.html  page.html
  Md_Sarwar_Mahamud_CV.pdf        <- move your existing CV here
  assets/                         <- move your existing assets folder here
```
Only the `public` folder is visible on the internet. `.env` must never be committed.

## Render settings
Service type: Web Service · Language: Node · Build command: `npm install` · Start command: `node server.js` · Instance: Free · Health check path: `/healthz`

## Environment variables (Render → your service → Environment)
MONGODB_URI, MONGODB_DB (portfolio), CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, ADMIN_PASSWORD, TOKEN_SECRET (64 random chars), SITE_URL (your https://NAME.onrender.com, no trailing slash).
Optional (Forgot password email): ADMIN_EMAIL (your Resend sign-up email), RESEND_API_KEY.

## Local test
Needs Node 20.6+. Copy `.env.example` to `.env`, fill it in, then: `npm install` then `npm run dev` → http://localhost:3000 and http://localhost:3000/admin.html

## Free-plan behaviour
A free Render web service sleeps after 15 minutes without traffic and needs up to about a minute to wake. Ping `https://NAME.onrender.com/healthz` every 10 minutes from a free cron service to keep it awake (one always-on service fits inside the 750 free hours per month).

## Recovery
If the reset email does not work: Atlas → Browse Collections → `portfolio` → `private` → delete the document with `_id: "auth"`. Then ADMIN_PASSWORD works again.


## Separate portfolio pages

The portfolio navigation now uses standalone pages:

- `index.html` — Home
- `about.html` — About
- `education.html` — Education
- `skills.html` — Technical skills
- `training.html` — Training
- `research.html` — Research and publications
- `experience.html` — Experience and leadership
- `achievements.html` — Achievements and campus ambassador programs
- `certificates.html` — Certificates
- `gallery.html` — Photo gallery
- `travels.html` — Travels
- `contact.html` — Contact

All pages share the same stylesheet, navigation, theme control, background animation, footer, and backend integration. Keep your local `.env` file private; it is intentionally not included in the redistributed ZIP. Install dependencies with `npm install` and start the server using the existing start command.


## Admin Control Center (`/admin` or `/admin.html`)

Open `/admin` (or `/admin.html`) and sign in with `ADMIN_PASSWORD` to edit the entire portfolio from one responsive dashboard:

- **Overview & Inbox**: Live collection counts, system health, and visitor messages submitted from `contact.html` (mark read/unread, reply via email, delete).
- **Hero & Brand**: Navbar brand/tag, availability status pill, location eyebrow, name, animated typewriter roles, bio lede, hero & background photo upload, and floating achievement badges.
- **About & Engineering Bento**: About portrait, quick-fact tiles, biography paragraphs, highlights, 4 Civil Engineering pillars, DigComp 2.1 competence bars, and language cards.
- **Structured Collections (Add / Edit / Delete / Drag-Reorder)**:
  - **Impact Stats** (`stats`)
  - **Education** (`education`)
  - **Technical Skills** (`skills`)
  - **Trainings** (`training`)
  - **Experience & Leadership** (`experience`)
  - **Achievements** (`achievements`)
  - **Research Papers & CV PDFs** (`research`, `documents`)
  - **Photos, Gallery, Ambassador & Certificates** (`media`)
  - **Travels, Extra Sections, Page Overrides & Standalone Pages** (`travels`, `sections`, `content`, `pages`)
  - **Contact Cards, Social Links, CTA & Footer** (`contacts`, `settings.profile`)
  - **Navigation Menu & Admin Password** (`settings.nav`, `private`)

On first sign-in, empty collections automatically populate from `public/defaults.js` so all existing portfolio items are immediately editable, and every tab includes a one-click **Restore Defaults** option.
