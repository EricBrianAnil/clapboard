# Deploying Clapboard

These commands assume macOS and the project folder at `~/Desktop/clapboard`.

## 1. Check it runs

```bash
cd ~/Desktop/clapboard
npm install
npm test          # 19 tests
npm run build
npm run preview   # open http://localhost:4173/clapboard/
```

## 2. Push to a public GitHub repo

With the GitHub CLI (`gh auth login` once):

```bash
git branch -M main
gh repo create clapboard --public --source=. --remote=origin --push
```

Without the CLI: create an empty public repo named `clapboard` on github.com (no README), then:

```bash
git branch -M main
git remote add origin https://github.com/<you>/clapboard.git
git push -u origin main
```

## 3. Deploy on Vercel

1. vercel.com, then Add New, then Project, then Import the `clapboard` repo.
2. Keep the defaults (`vercel.json` sets Vite, `npm run build` and `dist`). Click Deploy.
3. Live links (this deployment: https://clapboard-wine.vercel.app/):
   - `https://<project>.vercel.app/`: redirects to `/clapboard`, the one to submit
   - `https://<project>.vercel.app/basic`: the base app

The CLI works too: `npx vercel`, then `npx vercel --prod`.

## 4. Optional: live confirmations with Supabase (POC)

1. Create a free project on supabase.com.
2. Open the SQL Editor, paste `supabase/schema.sql` and run it.
3. Copy the Project URL and the anon or publishable key into `public/clapboard/config.js`.
4. Commit and push; Vercel redeploys on its own.

To check it: open Share, send yourself a personal link, tap Confirm on your phone, then reopen Share. The person shows "Confirmed" with the time.

## 5. Optional: AI fallback in the base app

In Vercel, under Project settings and Environment variables, set `LLM_BASE_URL`, `LLM_API_KEY` and `LLM_MODEL` (any OpenAI-compatible endpoint), then redeploy.
