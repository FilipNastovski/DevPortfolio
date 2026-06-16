# Filip Nastovski — Developer Portfolio

Personal portfolio website built with Next.js, Tailwind CSS, and Framer Motion.

## Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **AI Chat:** NVIDIA API (serverless proxy via `/api/chat`)

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create `.env.local` for local development:

```
NVIDIA_API_KEY=your_api_key_here
```

For production, set this in your hosting platform's environment variables (e.g. Vercel Project Settings > Environment Variables).

## Deployment

Deployed on Vercel. Push to `main` to trigger automatic deployments.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata
│   ├── page.tsx            # Single-page portfolio
│   ├── globals.css         # Global styles + glassmorphism utilities
│   └── api/chat/route.ts   # Serverless AI chat proxy with rate limiting
├── components/
│   ├── Navbar.tsx           # Sticky glass nav
│   ├── Hero.tsx             # Animated hero section
│   ├── About.tsx            # Bio + interests
│   ├── Projects.tsx         # Project cards grid
│   ├── ProjectCard.tsx      # Glass card component
│   ├── SnakeDemo.tsx        # Playable snake game + AI demo
│   └── AIChat.tsx           # Chat interface
└── lib/
    ├── ollama.ts            # Chat API client
    ├── snake-ai.ts          # A* pathfinding AI
    └── rate-limit.ts        # Per-IP rate limiting
```
