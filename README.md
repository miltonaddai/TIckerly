# Tickerly

Stock screener with custom screens, live alerts, and a shader-backed UI.

This is a Yarn workspaces monorepo:

```
.
├── package.json     # root scripts + workspaces
├── yarn.lock        # single lockfile for all packages
├── backend/         # @tickerly/api  — Node + Hono API and alert worker
└── frontend/        # @tickerly/web  — React + Vite app
```

## Quick start

Requires Node 20+ and Yarn 1.x.

```bash
yarn install   # once, from the repo root
yarn dev       # API (3101) + web (5173) + alert worker
```

Open http://localhost:5173. Every page (`/home`, `/screener`, `/alerts`, `/profile`) opens directly. There are no accounts or logins: the app runs as a single local user.

The app has no external services and no API keys:

| Feature | Implementation |
| --- | --- |
| Profile, watchlist, alerts | In-memory store (reset on API restart) |
| Market data | Generated quotes for 114 fictional companies and index funds that drift every 5 minutes. **Not real prices or real companies.** |
| AI assistant | Rule-based summary of the current quotes |
| Limits | 50 watchlist symbols and 50 alert rules per user. No plans or payments |
| Rate limits / alert worker | In-process |
| Fonts | Bundled via `@fontsource` |

## Scripts (run from the root)

| Command | What it does |
| --- | --- |
| `yarn dev` | API + web + worker with hot reload |
| `yarn dev:api` / `yarn dev:web` / `yarn worker` | Run one piece |
| `yarn build` | Type-check the API and build the web app |
| `yarn start` | Run the API and preview the built web app |
| `yarn test` | Backend and frontend test suites |

App: http://localhost:5173 · API health: http://localhost:3101/api/health

`yarn dev` and `yarn start` first check that ports 3101 and 5173 are free. If either is taken, they stop and name the busy port instead of starting against the wrong server. To use another API port, set `PORT` in `backend/.env`; the web app's proxy reads the same value.

## Configuration

`backend/.env.example` lists the only settings: `PORT` and `APP_ORIGIN`. Both have defaults, so a `.env` file is optional.

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, shadcn-style UI, Framer Motion, TanStack Query / Router / Table, Zustand
- **Backend:** Node.js + Hono + Zod (in-memory data, no database)

## Security note

There is no authentication: every route is open and all requests share one user. Origin checks, rate limiting, Zod validation, and security headers stay on. Don't expose this publicly as-is.

## Contributing

Issues and pull requests are welcome. Before opening a PR, run `yarn build` and `yarn test` from the root.

## License

[MIT](LICENSE)
