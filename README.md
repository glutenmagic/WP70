# WP70 microsite

Static Astro site built from the "WP70 Microsite" Figma file.

```
npm install
npm run dev      # local dev server
npm run build    # static output in dist/
```

- Pages live in `src/pages`, shared pieces in `src/components`, tokens in `src/styles/global.css`.
- Placeholder memories for the map are in `src/data/memories.ts`.
- `node scripts/build-map-hd.mjs` rebuilds `src/assets/sg-map.svg` from the official GE2025 boundaries and water bodies (data.gov.sg) in `scripts/data`, fitted onto the Figma map frame (`public/img/sg-map-wards.svg`).
- External sign-up and donation links are in `src/data/links.ts` and need confirming.
- Forms have no backend yet; they show a success message only.
