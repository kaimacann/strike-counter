# Strike Counter

## Overview

Are your friends regularly committing "atrocities" like using voice dictation?

Strike Counter turns friendly infractions into a shared scoreboard, so groups can keep track of each player's strikes.

- **Features:** Create scoreboards, invite players, and count strikes.
- **Limitations:** Invites don't send email or SMS.

Scoreboards and invitations use Neon Postgres through the Neon Data API. The invited person signs up with the shared email address; the app does not send email or SMS messages.

The public endpoint URLs are client settings, not secrets. Neon Auth provides short-lived session tokens, and row-level security restricts boards to their owner or invited email.

## Configuration

### Installation

1. Use Node.js 22.19 or later and pnpm 10.30.3.
2. Provision a Neon dev branch with Auth and the Data API enabled.
3. Copy `config/.env.example` to `.env` and set the public endpoint URLs:

```sh
cp config/.env.example .env
pnpm install --frozen-lockfile
```

4. Add the local and deployed site origins to Neon Auth’s trusted domains.

Without the endpoint URLs, the local page shows a setup message. Authentication and persistent accounts need Neon Auth and the Data API.

### Lifecycle

The live [Strike Counter demo](https://kaimacann.netlify.app/bridgette/) is hosted by Kai's Portfolio. It uses the minimal root package/workspace adapters to run the canonical package manifest in `config/`, then publishes `dist/site/`, as configured in [`netlify.toml`](netlify.toml). Build caches and Astro-generated types live under `dist/cache/`. Set the two public endpoint variables in Netlify’s build environment after Neon is provisioned. The static site does not need a shared editor secret or serverless function.

## Development

### Local servers

After setting the public Neon endpoint URLs, start Astro and open the app in your browser on port `4030`:

```sh
pnpm run dev
```

### Checks

| Command                | Checks                        |
| ---------------------- | ----------------------------- |
| `pnpm run hygiene`     | Changed and untracked files   |
| `pnpm run hygiene:all` | Full configured Hygiene scope |
| `pnpm run test`        | Project test suite            |
| `pnpm run build`       | Build output                  |

Hygiene may apply safe fixes; review the diff before committing.

### Contributing

#### Repository contents

| Path          | Purpose                                 |
| ------------- | --------------------------------------- |
| `src/`        | Astro app, scoreboard, and account gate |
| `migrations/` | Tables and access policies              |
| `tests/`      | API and theme coverage                  |

Open a pull request against `development` and review the results of [`repository-check.yml`](.github/workflows/repository-check.yml) before merging. Keep unrelated changes out of the pull request.
