# chinthana-w.github.io

Personal portfolio and resume supplement website for Chinthana, built with **Next.js**, **TypeScript**, and **Tailwind CSS**. Hosted at [chinthana-w.github.io](https://chinthana-w.github.io).

## Features

- **Portfolio sections**: Hero, About, Skills, Projects, Contact
- **Live GitHub Projects**: Fetches public repositories from the GitHub API
- **Responsive Design**: Works on all screen sizes
- **Dark theme**: Professional dark color scheme
- **Static Export**: Fully static site, optimized for GitHub Pages hosting
- **CI/CD Pipeline**: Automatic deployment via GitHub Actions on every push to `main`

## Tech Stack

- [Next.js 16](https://nextjs.org/) — React framework with static export
- [TypeScript](https://www.typescriptlang.org/) — Type-safe JavaScript
- [Tailwind CSS v4](https://tailwindcss.com/) — Utility-first CSS framework
- [GitHub Actions](https://github.com/features/actions) — CI/CD pipeline

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build static site
npm run build

# Lint code
npm run lint
```

## Deployment

The site is automatically deployed to GitHub Pages via the CI/CD pipeline defined in `.github/workflows/deploy.yml` whenever changes are pushed to the `main` branch. The chatbot is not part of that build. How the separate Vercel chat endpoint works, and how to turn it back on, is in [docs/DEPLOY-VERCEL.md](docs/DEPLOY-VERCEL.md).

To enable GitHub Pages on your fork:
1. Go to **Settings → Pages**
2. Set **Source** to **GitHub Actions**
3. Push to `main` — the pipeline will build and deploy automatically

## Customization

Update `app/lib/constants.ts` to customize your name, skills, social links, and GitHub username.

## Updating “What I’m Following”

The home-page section is rendered from [`data/trends.json`](data/trends.json). A monthly refresh should only need that file.

- `lastUpdated` is the visible “Last updated” line. Write it as `Month YYYY`, for example `December 2026`.
- `items` is the list of topics, usually four to six. Each item has:
  - `title` — a short heading
  - `body` — one or two sentences on why the topic is interesting
  - `sourceLabel` — optional visible credit, such as `Synopsys, 1 December 2026`
  - `sourceUrl` — optional link. Leave it off if there is no source.
- Describe topics he is reading or exploring. Do not describe them as skills, job duties, or shipped projects.
- Use a real source that still loads. If a sentence is not supported by that source, leave it out.

