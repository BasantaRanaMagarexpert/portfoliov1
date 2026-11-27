# Basanta Rana Magar · Portfolio

An interactive, network-themed portfolio. Visitors fly around a 3D network (built with
three.js), click a device to send a packet to it, and a window opens with that section.

Live site: **https://basantaranamagar.com.np**

## Tech stack

- [React 18](https://react.dev) for the interface
- [Vite 5](https://vitejs.dev) for the dev server and production build
- [three.js](https://threejs.org) (pinned to r128) for the 3D scene, including a rotating 4D tesseract
- Plain CSS split by area, no CSS framework
- GitHub Actions + GitHub Pages for hosting

## Project structure

```
.
├── index.html                  Page shell, meta tags, fonts
├── vite.config.js              Vite configuration
├── public/
│   ├── CNAME                   Custom domain for GitHub Pages
│   └── favicon.svg
├── .github/workflows/
│   └── deploy.yml              Builds and deploys on every push to main
└── src/
    ├── main.jsx                Entry point
    ├── App.jsx                 State, navigation and layout
    ├── config/site.js          Your name, title, email, phone, social links
    ├── data/                   All portfolio content (edit these to update the site)
    │   ├── nodes.js            Navigation nodes in the 3D scene
    │   ├── skills.js
    │   ├── projects.js
    │   ├── experience.js
    │   ├── education.js
    │   ├── certs.js
    │   └── reviews.js
    ├── windows/                One component per window
    │   ├── Home.jsx  About.jsx  Skills.jsx  Projects.jsx
    │   ├── Experience.jsx  Certs.jsx  Reviews.jsx  Contact.jsx
    │   └── index.js            Maps node id -> window component
    ├── components/             Shared UI: Scene, Window, Sidebar, BootScreen, ProjectArt, ...
    ├── three/                  three.js code: scene, device models, tesseract, textures
    ├── hooks/                  useType (typewriter), useCount (count-up)
    ├── utils/                  helpers and the 3D tilt effect
    └── styles/                 CSS split by area; index.css sets the import order
```

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer (20 recommended, see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run format     # format the code with Prettier
```

## Updating your content

| To change...                         | Edit                          |
| ------------------------------------ | ----------------------------- |
| Name, title, email, phone, links     | `src/config/site.js`          |
| Projects (title, tags, link, image)  | `src/data/projects.js`        |
| Work experience                      | `src/data/experience.js`      |
| Certifications                       | `src/data/certs.js`           |
| Reviews from other people            | `src/data/reviews.js`         |
| Skills                               | `src/data/skills.js`          |
| Education                            | `src/data/education.js`       |
| Longer "about" text                  | `src/windows/About.jsx`       |
| Colours and design tokens            | `src/styles/base.css`         |

To add a new section, add a node in `src/data/nodes.js` (and a 3D model in
`src/three/devices.js` if you want a new shape), create a component in `src/windows/`, and register it in
`src/windows/index.js`.

### Contact form

On a static host there is no server, so by default the form opens the visitor's mail client with the
message filled in. To make it send directly, create a free form endpoint (for example at
[Formspree](https://formspree.io)) and put its URL in `endpoint` in `src/config/site.js`.

## Publish on GitHub

1. Create a new repository on GitHub (for example `portfolio`).
2. From this folder:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/BasantaRanaMagarexpert/portfolio.git
   git push -u origin main
   ```

## Host it on basantaranamagar.com.np

The repository already contains everything needed (`public/CNAME` and the deploy workflow).

### 1. Turn on GitHub Pages

In the repository go to **Settings → Pages**, and under **Build and deployment** set **Source** to
**GitHub Actions**. Push to `main` (or run the workflow from the **Actions** tab) and wait for the
**Deploy to GitHub Pages** workflow to finish.

### 2. Point your domain at GitHub

Open the DNS settings for `basantaranamagar.com.np` where you registered the free Nepal domain and add:

| Type  | Host / Name | Value                                  |
| ----- | ----------- | -------------------------------------- |
| A     | `@`         | `185.199.108.153`                      |
| A     | `@`         | `185.199.109.153`                      |
| A     | `@`         | `185.199.110.153`                      |
| A     | `@`         | `185.199.111.153`                      |
| CNAME | `www`       | `basantaranamagarexpert.github.io`     |

Optional IPv6 records (type `AAAA`, host `@`): `2606:50c0:8000::153`, `2606:50c0:8001::153`,
`2606:50c0:8002::153`, `2606:50c0:8003::153`.

If your registrar's panel only lets you change **nameservers** and does not let you add records, host
the DNS with a DNS provider that does, and then add the records above there.

### 3. Set the custom domain and HTTPS

Back in **Settings → Pages**, enter `basantaranamagar.com.np` under **Custom domain** and save. When
GitHub finishes checking the DNS (this can take from a few minutes to a day), tick **Enforce HTTPS**.

DNS changes can take a while to spread. Until then the site may not open on the new domain.

### Notes

- Your existing project sites, such as `basantaranamagarexpert.github.io/chatting-system/`, keep
  working. They are separate repositories.
- If you ever host this at `username.github.io/<repo>/` instead of a custom domain, change `base`
  in `vite.config.js` to `'/<repo>/'`.
