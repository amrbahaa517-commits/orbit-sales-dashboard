# Orbit: sales dashboard (demo)

A personal demo project built with React to practise dashboard UI: URL-driven filters, hand-drawn SVG charts, a sortable and paginated orders table, and order detail pages. All data is generated sample data. Orbit is not a real business and this is not client work.

Live demo: https://amrbahaa517-commits.github.io/orbit-sales-dashboard/

## What it does
- Date range, category, region and status filters. They live in the URL, so a filtered view can be bookmarked or shared.
- KPI cards compared with the previous period, an area chart with hover and touch tooltips, bars and a donut.
- Orders table with search, sorting and pagination. It turns into cards on phones.
- Routing with React Router (hash routes, so it works on GitHub Pages).

## Run it
```
npm install
npm run dev
npm run build   # writes index.html, app.js and style.css to the repo root (the Pages site)
```
The repo is flat: `dev.html` is the Vite entry and the build turns it into `index.html`.

Stack: React 18, React Router 6, Vite. No chart library.
