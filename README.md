# California Policy Monitor

Live California policy news aggregator with AI-powered research, powered by React + Vite and deployed on Netlify.

## Project Structure

```
├── index.html
├── package.json
├── vite.config.js
├── netlify.toml
├── netlify/
│   └── functions/
│       └── ask.js        ← Serverless API proxy (keeps your API key secret)
├── src/
│   ├── main.jsx
│   └── App.jsx
└── public/
    ├── favicon.svg
    ├── logo-original.png
    └── original-logo.png
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install Netlify CLI (to run functions locally):
   ```bash
   npm install -g netlify-cli
   ```

3. Create a `.env` file in the project root:
   ```
   ANTHROPIC_API_KEY=your_api_key_here
   ```

4. Run the dev server with functions:
   ```bash
   netlify dev
   ```

## Deploying to Netlify

1. Push this repo to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from GitHub**.
3. Select this repository.
4. Build settings (auto-detected from `netlify.toml`):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Before deploying, add your environment variable:
   - Go to **Site settings → Environment variables**
   - Add: `ANTHROPIC_API_KEY` = your Anthropic API key
6. Click **Deploy site**.

## Adding Your Logo/Images

Place your image files in the `/public` folder:
- `logo-original.png` — used in ad slots
- `favicon.svg` — browser tab icon

## Notes

- The `/api/ask` route is redirected to `/.netlify/functions/ask` via `netlify.toml`.
- The API key is never exposed to the browser — all Anthropic calls go through the serverless function.
- Rate limiting is 20 requests/hour per IP (in-memory, resets on cold start).
