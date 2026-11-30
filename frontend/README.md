# Full-Stack Playground Frontend

A React and TypeScript single-page application built with Vite. The current UI is a minimal landing screen; the repository also contains shared infrastructure for API access, query management, authentication state, notifications, and localization that can support future features.

## Architecture

```text
src/
├── api/                 Axios client and API error parsing
├── app/                 Application-level providers
├── components/
│   ├── common/           Shared components such as the snackbar
│   ├── ui/               Reusable UI primitives
│   └── user/             Reserved for user-related components
├── i18n/                 i18next setup and English/Polish translations
├── stores/               Zustand authentication and snackbar state
├── app.tsx               Current application screen
├── index.css             Tailwind, theme tokens, and base styles
└── main.tsx              Browser entry point
__tests__/                Vitest setup and placeholders for test areas
```

### Startup and rendering

`index.html` provides the `root` element and loads `src/main.tsx`. The entry point initializes i18next and global styles, then renders the app in React `StrictMode` inside `AppProviders`. The provider creates a TanStack Query client, installs global query and mutation error handlers, and mounts the snackbar and React Query Devtools. `src/app.tsx` currently renders the translated “Full-Stack Playground” heading; there are not yet feature screens or API-backed queries in the application UI.

### Data, API, and state

- `src/api/client.ts` creates Axios clients using `VITE_API_URL` and sends requests with credentials. It adds the in-memory access token as a bearer token when available.
- On a `401` from a non-auth request, the client attempts `/auth/refresh`, validates the returned access token with Zod, and retries the failed request once. Concurrent refresh attempts share one refresh request. A failed refresh clears auth state.
- API failures are represented as `ApiError`; Problem Details responses and refresh responses are validated with Zod. Query and mutation errors are routed to the global snackbar for API and invalid-response errors.
- TanStack Query uses a 30-second query stale time, disables refetch on window focus, and retries a failed query at most once except for HTTP 4xx errors.
- Zustand holds the current access token in memory only, plus the transient snackbar message and severity. No persistence or complete sign-in/sign-out flow is currently implemented.

### Localization and styling

i18next is initialized in `src/i18n/index.ts` with browser language detection, English and Polish resources, and English as the fallback. Add matching keys to both files under `src/i18n/locales/` when introducing translated UI.

Styling uses Tailwind CSS v4 through the Vite plugin, with theme variables and base styles in `src/index.css`. The stylesheet also loads shadcn styling, animation utilities, and the Geist variable font. The `@/` import alias points to `src/` in Vite and TypeScript.

## Getting started

Install dependencies, create a local environment file from the example, and set the API base URL if connecting to a backend:

```sh
npm install
cp .env.example .env
```

Set `VITE_API_URL` in `.env`, then start the development server:

```sh
npm run dev
```

The API URL may be left blank when working only on the current static screen. Vite exposes `VITE_`-prefixed variables to the browser bundle; do not put secrets in them.

## Useful scripts

| Script              | Purpose                                               |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Start the Vite development server.                    |
| `npm run build`     | Type-check the project and create a production build. |
| `npm run preview`   | Preview the production build locally.                 |
| `npm run typecheck` | Run the TypeScript project check.                     |
| `npm run lint`      | Run ESLint.                                           |
| `npm test`          | Run Vitest.                                           |
| `npm run coverage`  | Run Vitest with V8 coverage reporting.                |
| `npm run format`    | Format project files with Prettier.                   |

Vitest is configured to use `jsdom`, globals, and `__tests__/setup.ts`. Test-area directories currently contain placeholders rather than feature test suites.

## Portability note

`src/app/providers.tsx` imports `@/components/common/Snackbar`, while the component file is named `src/components/common/snackbar.tsx`. This casing mismatch can prevent module resolution on case-sensitive file systems; keep import and file-name casing aligned when addressing it.
