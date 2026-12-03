# FLOWERS 🌸🪷✨

Animated flower projects made with **React + Vite + Tailwind CSS v4**.
Flowers are SVG (CSS animations); stars, shooting stars and sparkles are drawn on a canvas.

| Folder | What it is |
|---|---|
| `01-Blooming-Flowers` | Glowing neon flowers that grow and bloom on a starry night, with rising glitter |
| `02-Lotus-Pond` | A lotus opening petal by petal on a moonlit pond, with reflections, ripples and fireflies |
| `03-Python-Bouquet` | A 3D text-character bouquet that grows and sways in the terminal (Python, no installs) |

## Run one

**From the VS Code menu:** Terminal → Run Task… → pick 🌸 or 🪷.

**Or in the terminal:**

```bash
cd 01-Blooming-Flowers
npm install
npm run dev
```

Then open the link Vite prints (usually http://localhost:5173). Tap or click anywhere to make sparkles burst out.

## Add a new flower

Copy a folder (e.g. `01-Blooming-Flowers` → `03-Rose`), but leave out its `node_modules`, then change the
`name` in `package.json`. Every project keeps its own copy of `src/components/Starfield.jsx` (the sparkle engine).
