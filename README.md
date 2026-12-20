# Strike Counter

## Overview

Are your friends regularly committing "atrocities" like using voice dictation?

Strike Counter turns friendly infractions into a shared scoreboard, so groups can keep track of each player's strikes.

- **Features:** Create scoreboards, invite players, and count strikes.
- **Limitations:** Invites don't send email or SMS.

Authentication is provided by `@terra-symposium/auth` using the project's PostgreSQL database. Email and password sign-in, staged registration, and email verification use the shared Terra Auth flow and mailer. Scoreboards and invitations are served through authenticated same-origin API routes; the browser no longer uses Neon Auth or the Neon Data API.

## Configuration

### Installation

1. Use Node.js 22.19 or later and pnpm 10.30.3.
2. Provision the project PostgreSQL database and make its server connection string available as `DATABASE_URL`. Configure `BETTER_AUTH_SECRET` (at least 32 random characters), `BETTER_AUTH_URL`, and the shared SMTP variables shown in `config/.env.example` in the local secret store and Netlify environment.
3. Install dependencies and run the shared Auth migration plus the Strike Counter database migration once:

```sh
pnpm install --frozen-lockfile
pnpm --dir config run auth:migrate
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/0002_shared_terra_auth.sql
```

The Auth migration creates Better Auth's account, session, verification, and factor tables in this project's database. The Strike Counter migration creates or adapts the scoreboard tables and removes the old Neon Auth policies. The server connection must own these tables or have appropriate access. Authenticated API routes check the shared Auth session before accessing scoreboard rows. Existing scoreboard data is retained, while account identifiers are owned by the new Auth database.

### Lifecycle

The live [Strike Counter demo](https://kaimacann.netlify.app/bridgette/) is hosted by Kai's Portfolio. Netlify must use the server output configured in [`config/astro.config.mjs`](config/astro.config.mjs) so the Auth and scoreboard API routes execute as functions. Configure `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and the SMTP variables in the Netlify environment. The local `.env.example` contains names only; do not commit secret values.

## Development

### Local servers

After configuring the server-only database, Auth, and mailer environment, start Astro and open the app in your browser on port `4030`:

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

## Independent social sign-in

This app runs its own Terra Auth server and uses its own Infisical project,
identified in `.infisical.json`. Google credentials and the session secret
must be available server-side as `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
and `BETTER_AUTH_SECRET`. Set `BETTER_AUTH_URL` to the app's origin.

For local development, register `http://127.0.0.1:4030/api/auth/callback/google`
on this app's Google OAuth web client. Create a separate client and secret
for each production environment and register its exact HTTPS callback.
See the Styling `terra-social-sso` skill for setup and verification.

Microsoft sign-in can be configured with this app's own
`MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` and its
`/api/auth/callback/microsoft` redirect.
