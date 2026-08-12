# HSK 5 Vocab

A React + Vite vocabulary learning app for HSK 5 Mandarin Chinese.

The vocabulary database combines the app's curated entries with the 1,298-word HSK 5 list from [plaktos/hsk_csv](https://github.com/plaktos/hsk_csv). Imported English glosses are machine-translated into Vietnamese and should be reviewed for nuance.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Import this repository into Vercel. The project is configured as a Vite app:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

No server or environment variables are required. This is a static frontend and Vercel will serve the generated files.
