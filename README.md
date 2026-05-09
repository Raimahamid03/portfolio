# Raima Hamid — Portfolio

Premium single-page portfolio for a Full-Stack .NET & Angular developer: glassmorphism, warm gradients, Lenis smooth scrolling, GSAP reveals, Typed.js hero line, canvas particles, dark/light theme with persistence, and EmailJS-ready contact form.

## Stack

- [Vite](https://vitejs.dev/) (dev server & production build)
- [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- [GSAP](https://greensock.com/gsap/) + ScrollTrigger
- [Lenis](https://github.com/darkroomengineering/lenis)
- [Typed.js](https://github.com/mattboldt/typed.js) (GPL-3.0 — verify licensing fits your use case)
- [@emailjs/browser](https://www.emailjs.com/)

## Setup

```bash
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`).

## EmailJS (contact form)

The form posts through [EmailJS](https://www.emailjs.com/) using `@emailjs/browser`. Field names in `index.html` are **`user_name`**, **`user_email`**, and **`message`** — your EmailJS template must use the same parameter names (e.g. `{{user_name}}`, `{{user_email}}`, `{{message}}`).

### One-time EmailJS setup

1. Sign up at [EmailJS](https://www.emailjs.com/) and open the **Email Services** tab.
2. **Add New Service** (e.g. Gmail), connect the inbox that should receive portfolio messages, and note the **Service ID**.
3. Open **Email Templates** → **Create New Template**.
   - Set **To Email** to yourself (or use `{{user_email}}` only if you intend to reply-to the visitor — for a simple “contact me” inbox, use your fixed address).
   - In the body, include something like:
     - `From: {{user_name}} <{{user_email}}>`
     - `{{message}}`
4. Save and copy the **Template ID**.
5. Open **Account** → **General** (or **Integration**) and copy your **Public Key** (formerly “User ID”).

### Local development

1. Copy `.env.example` to `.env` in the project root.
2. Set:

   - `VITE_EMAILJS_PUBLIC_KEY` — public key  
   - `VITE_EMAILJS_SERVICE_ID` — service ID  
   - `VITE_EMAILJS_TEMPLATE_ID` — template ID  

3. Run `npm run dev` again and submit the form — check your service inbox.

### Production (required for live site)

Vite **inlines** `import.meta.env.VITE_*` when it runs **`npm run build`**. Your host must expose those variables **during the build**, then you **redeploy** after any change.

**Vercel**

1. Project → **Settings** → **Environment Variables**.
2. Add the three variables above for **Production** (and **Preview** if you want the form on preview URLs too).
3. Trigger a new deployment (**Deployments** → … → **Redeploy**).

**Netlify**

1. **Site configuration** → **Environment variables**.
2. Add the same three keys for **Production** (and branch deploys if needed).
3. Trigger a new deploy.

If any variable is missing at build time, the production bundle will not contain it and submits will fall back to the “email me directly” message.

## Resume PDF

Add `public/assets/resume/Raima-Hamid-Resume.pdf` so the **Download Resume** button works. See `public/assets/resume/README.txt`.

## Customize

- **Colors / typography:** `src/style.css` (`:root` and `html[data-theme='light']`).
- **Copy & sections:** `index.html`.
- **Motion / scroll / form logic:** `src/main.js`.
- **SEO / social:** update `<meta property="og:url">`, JSON-LD `url`, and GitHub/LinkedIn links in `index.html`.

## Build & preview

```bash
npm run build
npm run preview
```

Output is in `dist/`.

## Deploy (Vercel / Netlify)

The repo includes **`vercel.json`** and **`netlify.toml`** so the host runs `npm run build` and publishes **`dist/`**.

### Option A — GitHub + dashboard (recommended)

1. Create a new repository on [GitHub](https://github.com/new) (e.g. `portfolio`), **without** adding a README (this folder already has one).
2. In PowerShell at the project root:

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/portfolio.git
   git branch -M main
   git push -u origin main
   ```

   Use your real GitHub username and repo name in the URL.

3. **Vercel:** [vercel.com/new](https://vercel.com/new) → **Import** the repo → confirm **Build Command** `npm run build` and **Output** `dist` → **Deploy**.
4. **Netlify:** [app.netlify.com](https://app.netlify.com/) → **Add new site** → **Import an existing project** → same build/output as above.

5. **Environment variables:** add `VITE_EMAILJS_PUBLIC_KEY`, `VITE_EMAILJS_SERVICE_ID`, and `VITE_EMAILJS_TEMPLATE_ID` (see **EmailJS**) for **Production**, then **Redeploy** so Vite embeds them.

### Option B — Vercel CLI (from this folder)

```bash
npx vercel login
npx vercel --prod
```

The CLI will prompt to link the folder to a Vercel project. Add the same three env vars in the Vercel project settings afterward if you need the contact form on production.

## Repository layout

```
├── index.html          # Page structure & SEO
├── vite.config.js
├── src/
│   ├── main.js         # App behavior
│   └── style.css       # Tailwind import + design system
├── public/
│   └── assets/         # Images & resume (static)
└── sections/           # Optional future HTML partials
```
