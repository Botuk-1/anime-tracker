# 🎬 Anime Tracker

A personal anime tracking website built with React, Vite, and Supabase. Hosted on GitHub Pages.

## Features

- 🔐 User authentication (sign up / sign in)
- 🔍 Search anime via MyAnimeList API (Jikan)
- 📋 Track your watchlist with custom statuses
- ⭐ Rate anime from 1-10
- 📊 Track episodes watched
- 🎨 Beautiful dark theme UI

## Tech Stack

- **Frontend:** React + Vite
- **Auth & Database:** Supabase (Firebase alternative)
- **Anime Data:** Jikan API (MyAnimeList unofficial API)
- **Hosting:** GitHub Pages

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project
3. Copy your **Project URL** and **anon/public key** from Settings → API

### 2. Set Up the Database

1. Go to SQL Editor in your Supabase dashboard
2. Run the SQL from `schema.sql` (copy-paste the contents)

This creates:
- `anime_watchlist` table with all necessary columns
- Row Level Security policies so users only see their own data
- Proper indexes for performance

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 4. Install Dependencies & Run Locally

```bash
cd anime-tracker
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 5. Deploy to GitHub Pages

#### Option A: Using gh-pages (recommended)

```bash
# Create a GitHub repository named "anime-tracker"
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/anime-tracker.git
git push -u origin main

# Install deploy dependency and build
npm install gh-pages --save-dev
npm run deploy
```

Your site will be live at: `https://YOUR_USERNAME.github.io/anime-tracker/`

#### Option B: Manual Deploy

```bash
npm run build
```

Then upload the contents of the `dist/` folder to GitHub Pages (Settings → Pages → Source → Deploy from a branch).

### 6. Configure Supabase Auth

1. In your Supabase dashboard, go to Authentication → Providers
2. Enable **Email** provider
3. (Optional) Disable email confirmation if you want instant access:
   - Go to Authentication → URL Configuration
   - Set Site URL to `https://YOUR_USERNAME.github.io/anime-tracker/`

## Project Structure

```
anime-tracker/
├── public/              # Static assets
├── src/
│   ├── components/
│   │   └── AuthContext.jsx    # Auth state management
│   ├── lib/
│   │   └── supabase.js        # Supabase client
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Register.jsx       # Registration page
│   │   ├── Dashboard.jsx      # Main watchlist page
│   │   └── AnimeDetail.jsx    # Individual anime details
│   ├── App.jsx                # Router & layout
│   ├── main.jsx               # Entry point
│   └── index.css              # Styles
├── schema.sql                 # Database schema
├── .env.example               # Environment variables template
├── package.json
└── vite.config.js
```

## Customization

- **Colors:** Edit the CSS variables in `src/index.css` (search for `#e94560` to change the accent color)
- **Anime Search:** The app uses Jikan API. You can add more filters or sorting options in `Dashboard.jsx`
- **Additional Fields:** Modify `schema.sql` and the Dashboard component to track more data (e.g., favorites, notes)

## License

MIT

