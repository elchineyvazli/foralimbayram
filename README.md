# Alim Bayram — Architecture Portfolio

A responsive, dependency-free portfolio for Alim Bayram’s architectural work. The visual system combines technical drawing grids, editorial typography, high-contrast project imagery, and restrained interactive motion.

## Run locally

```bash
npm run dev
```

Open `http://localhost:4173`. No install step, framework, or runtime dependency is required beyond Node.js.

## Validate

```bash
npm run check
```

The check verifies JavaScript syntax, page metadata, duplicate IDs, image descriptions, and every local asset/link reference.

## Structure

- `index.html` — home, selected work, profile, and contact
- `pages/` — four detailed project stories
- `style/site.css` — shared responsive design system
- `page_functions/site.js` — theme, navigation, reveal, gallery, and contact interactions
- `assets/` and `pageVideos/` — original project media

The contact form intentionally opens the visitor’s email application; it does not pretend to send data without a configured backend.
