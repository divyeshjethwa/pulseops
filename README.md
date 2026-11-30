<div align="center">

<img src="src/app/icon.svg" width="72" alt="PulseOps logo" />

# PulseOps

**Self-hosted uptime and performance monitoring for the sites and APIs you ship.**

Know when something goes down, how fast it's responding, and whether your last deploy made it better or worse.

[Live demo](https://pulseops-monitoring.netlify.app/) · [Features](#features) · [Quick start](#quick-start) · [Deploy](#deploy-to-netlify) · [API](#api)

</div>

![PulseOps dashboard with monitor stats, worker health, and a check timeline](docs/screenshots/dashboard.png)

## Why PulseOps

You deployed something, and now you want to know it's still up. PulseOps checks your URLs on a schedule and turns the results into something you can act on:

- **A clear status for every monitor:** operational, down, or paused, plus the latest response time.
- **Incidents that open and close themselves:** two failed checks in a row open an incident, and the next successful check resolves it.
- **Email alerts** when an incident opens and when it's resolved. Failed sends are retried automatically.
- **Release tracking:** tell PulseOps when you deploy, then compare response times before and after.

It's a single Next.js app backed by PostgreSQL. You can run it on your own machine or deploy it to Netlify.

## Features

### Uptime you can read at a glance

![Monitor detail page with 24-hour and 7-day uptime, hourly uptime history, and response-time stats](docs/screenshots/monitor-uptime.png)

- 24-hour and 7-day uptime percentages, based on recorded checks.
- Uptime history in hourly blocks for the last 24 hours, or daily blocks for 7 or 30 days. Each block is marked all up, mixed, all down, or no data.
- Average, minimum, maximum, and P95 response times.
- A response-time threshold for each monitor (100 ms to 30 s), so slow responses are flagged even while the site is technically up.

### Deploys, response times, and incidents in one place

![Deployment history, response-time chart, and incident history for a monitor](docs/screenshots/monitor-releases.png)

- **Deployment history:** register releases from your CI pipeline, then compare performance before and after any release.
- **Response-time chart** of the latest checks.
- **Incident history** with start time, resolution time, and duration.

### Manage monitors from the dashboard

![Add-a-monitor form and a monitor list showing operational, down, and paused monitors](docs/screenshots/monitors.png)

- Add a public website or API URL, then pause or resume it whenever you like.
- See every monitor's status and latest response time in one list.

### Built to be safe and reliable

- **Safe URL checks:** PulseOps only checks public `http`/`https` URLs. It rejects localhost, internal hostnames, literal IP addresses, and URLs with embedded credentials. It also checks that DNS resolves to public addresses only, so it can't be used to probe your private network. Redirects aren't followed, and each request times out after 5 seconds.
- **Reliable notifications:** alerts go through a database outbox. Failed sends are retried with exponential backoff (30 s, doubling up to 1 hour) and marked failed after 5 attempts.
- **Visible workers:** the monitor and notification workers send heartbeats, so the dashboard shows whether they're healthy. Queue counts and recent failed jobs are shown too, with one-click retry.

## How it works

```
                ┌───────────────────────────┐
                │  Next.js app (dashboard   │
   you  ──────▶ │  + REST API)              │
                └─────────────┬─────────────┘
                              │ reads / writes
                              ▼
                ┌───────────────────────────┐
                │        PostgreSQL         │  monitors, checks, incidents,
                │                           │  releases, notification outbox
                └──────▲─────────────▲──────┘
                       │             │
     ┌─────────────────┴───┐   ┌─────┴───────────────────┐
     │  Monitor worker     │   │  Notification worker    │
     │  checks each URL,   │   │  sends incident emails, │
     │  opens / resolves   │   │  retries with backoff   │
     │  incidents          │   │                         │
     └─────────────────────┘   └─────────────────────────┘
```

PulseOps runs in two modes:

| | Self-hosted (local or server) | Netlify |
| --- | --- | --- |
| Scheduler | BullMQ on Redis, every 60 s per monitor | Netlify Scheduled Functions |
| Monitor checks | `scripts/monitor-worker.mjs` | `netlify/functions/monitor-sites.mjs`, every 15 min |
| Notifications | `scripts/notification-worker.mjs` | `netlify/functions/process-notifications.mjs`, every 5 min |
| Database | Any PostgreSQL | Hosted PostgreSQL such as Neon, through `DATABASE_URL` |

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (`pg`) · BullMQ + Redis · Recharts · Nodemailer · Netlify Functions

## Quick start

### Prerequisites

- Node.js 20 or later
- PostgreSQL 14 or later
- Redis 6 or later (self-hosted mode only)

### 1. Clone and install

```bash
git clone https://github.com/divyeshjethwa/pulseops.git
cd pulseops
npm install
```

### 2. Create the database

```bash
createdb pulseops
psql -d pulseops -f database/schema.sql
```

### 3. Configure your environment

Copy the example file and fill it in:

```bash
cp .env.production.example .env.local
```

| Variable | Required | What it's for |
| --- | --- | --- |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` | Yes, self-hosted | PostgreSQL connection |
| `DATABASE_URL` | Yes, on Netlify | PostgreSQL connection string (used instead of the `PG*` variables) |
| `REDIS_URL` | Self-hosted | Redis for the BullMQ scheduler. Defaults to `redis://127.0.0.1:6379` |
| `PULSEOPS_RELEASE_TOKEN` | For the release API | Bearer token for registering deploys, at least 32 characters |
| `PULSEOPS_ALLOWED_HOSTS` | On Netlify | Comma-separated hostnames the scheduled function may check |
| `EMAIL_MODE` | No | `preview` (default) prepares alert emails without sending them. `smtp` sends them |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | For `smtp` mode | Outgoing mail server |
| `ALERT_EMAIL` | For `smtp` mode | Where incident alerts are sent |

### 4. Run it

Start each process in its own terminal:

```bash
npm run dev:web
```

```bash
npm run dev:monitor
```

```bash
node --env-file=.env.local scripts/notification-worker.mjs --watch
```

Once SMTP is configured, `npm run dev:all` starts all three at once with email sending turned on.

Then schedule checks for every active monitor:

```bash
node --env-file=.env.local scripts/schedule-all-monitors.mjs
```

Open [http://localhost:3000](http://localhost:3000) and add your first URL.

## Deploy to Netlify

1. Push the repo to GitHub and import it in Netlify. `netlify.toml` already sets the build command and the functions directory.
2. Create a hosted PostgreSQL database (Neon's free tier works) and run `database/schema.sql` against it.
3. In Netlify's environment settings, set `DATABASE_URL`, `PULSEOPS_ALLOWED_HOSTS`, `PULSEOPS_RELEASE_TOKEN`, and the email variables if you want alerts.
4. Deploy. The scheduled functions start checking your monitors automatically.

## API

All endpoints return JSON.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` / `POST` | `/api/monitors` | List monitors / add a monitor |
| `PATCH` | `/api/monitors/:id` | Pause or resume a monitor |
| `GET` / `PATCH` | `/api/monitors/:id/threshold` | Read or update the slow-response threshold |
| `GET` | `/api/monitors/:id/checks` | Recent health checks |
| `GET` | `/api/monitors/:id/uptime` | 24-hour and 7-day uptime |
| `GET` | `/api/monitors/:id/uptime/history` | Hourly uptime blocks |
| `GET` | `/api/monitors/:id/performance` | Response-time statistics |
| `GET` | `/api/monitors/:id/incidents` | Incident history |
| `GET` / `POST` | `/api/monitors/:id/releases` | List releases / register a release |
| `GET` | `/api/monitors/:id/releases/:releaseId/compare` | Before and after performance for a release |
| `GET` | `/api/system/health` | Worker heartbeats |
| `GET` | `/api/system/activity` | Check counts for the last hour |
| `GET` | `/api/system/activity/timeline` | Up/down checks over time (`range=1h`, `6h`, or `24h`) |
| `GET` | `/api/system/queue` | Queue counts |
| `GET` / `POST` | `/api/system/queue/failed`, `/api/system/queue/retry` | Failed jobs / retry a job |

### Register a deploy from CI

Add this step to your deploy pipeline so every release shows up on the monitor's page:

```bash
curl -X POST "https://your-pulseops.example.com/api/monitors/<monitor-id>/releases" \
  -H "Authorization: Bearer $PULSEOPS_RELEASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"version": "v1.6.1"}'
```

## Tests

```bash
node --test scripts/url-safety.test.mjs scripts/dns-safety.test.mjs scripts/outbox-retry.test.mjs
npm run test:api   # API smoke tests; needs the app running (set PULSEOPS_BASE_URL to target another host)
```

## Current limits

PulseOps is under active development. Before you rely on it, know that:

- **There's no authentication yet.** Adding, pausing, and resuming monitors from the dashboard is only enabled in development mode, and the release API is protected by a shared token. Keep a production instance read-only, or put it behind your own access control.
- **Email alerts send only to the Resend test inbox.** In `smtp` mode, alerts are only delivered when `ALERT_EMAIL` is `delivered@resend.dev`. To send alerts to your own inbox, change that guard in `scripts/notification-worker.mjs` and `netlify/functions/process-notifications.mjs`.
- **The Netlify mode is tuned for free tiers.** It checks every 15 minutes, checks the first 2 active monitors, and only checks hosts listed in `PULSEOPS_ALLOWED_HOSTS`. For more monitors or faster checks, raise the limit in `netlify/functions/monitor-sites.mjs`, or use self-hosted mode.
- **Only default ports are supported.** URLs on custom ports are rejected.

## Contributing

Issues and pull requests are welcome. If you're planning a larger change, please open an issue first so we can talk it through.
