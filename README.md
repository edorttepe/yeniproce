# CalorAI 🌊

Your personal Mediterranean diet companion with AI photo meal recognition.

## Deploy to Vercel (step by step)

### Step 1 — Upload to GitHub
1. Go to github.com and log in
2. Click the "+" button (top right) → "New repository"
3. Name it: caloriai
4. Click "Create repository"
5. Click "uploading an existing file"
6. Drag ALL files from this folder into the GitHub page
7. Click "Commit changes"

### Step 2 — Deploy on Vercel
1. Go to vercel.com and log in
2. Click "Add New Project"
3. Find your "caloriai" GitHub repo and click "Import"
4. Click "Deploy" (don't change any settings)
5. Wait ~1 minute for it to build

### Step 3 — Add your API key
1. In Vercel, go to your project → Settings → Environment Variables
2. Name: ANTHROPIC_API_KEY
3. Value: paste your sk-ant-... key
4. Click Save
5. Go to Deployments → click the 3 dots → "Redeploy"

### Done! 🎉
Your app is live at: yourproject.vercel.app
