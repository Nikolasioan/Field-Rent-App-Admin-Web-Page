# SportSpot Admin

The web console the SportSpot team uses to support players and venue owners, moderate content,
handle refunds and watch the platform's numbers. It talks only to the admin API of
[Field-Rent-App-Backend](https://github.com/Nikolasioan/Field-Rent-App-Backend) (`/api/v1/admin`),
which checks every request on its own; this app only shapes the interface.

English and Greek, light and dark, works on a phone.

## What it does

| Page | What you can do there |
| --- | --- |
| Dashboard | Bookings, booked value, card payments, refunds, sign-ups and cancellations for 7/30/90 days against the previous period; activity per day; bookings by sport; top venues; a "needs attention" list (new venues to check, 1–2 star reviews, failed payments, suspended accounts). |
| Users | Search players and owners; see their bookings, payments, reviews, venues and signed-in devices; suspend (with an email telling them why), reinstate, sign out everywhere. |
| Venues | Search and filter; a queue of new venues nobody has checked yet; fields, prices, policies, Stripe status, owner and contact; mark as checked, suspend (optionally cancelling and refunding upcoming bookings), reinstate. |
| Bookings | Find any booking by code, customer, venue, dates, status or payment; cancel on behalf of SportSpot (card payments refunded, player and venue emailed); full or partial refunds. |
| Payments | Every card payment, filterable by state (failed, refunded, …) and date. |
| Reviews | Moderate reviews and owners' replies; remove either, with the text kept in the audit log. |
| Leagues | See every league with its host, coordinators and progress; remove abusive ones. |
| Audit log | Every sign-in and admin action with who, what, why, when and from where. Entries can't be changed or deleted. |
| Admins | Invite admins, change roles, deactivate, reset a lost authenticator. |
| My account | Change password, renew recovery codes, see and end your signed-in browsers. |

Roles: **Super admin** (everything), **Support** (support, moderation, refunds, audit log),
**Read-only**. The sidebar shows only what your role can use.

## Security

- **Separate admin accounts**: app users can never become admins; admins are invited by a super admin
  (or created with `python -m scripts.create_admin` on the server for the first one).
- **Two-step sign-in**: password, then a code from an authenticator app (or a one-time recovery
  code). Five wrong attempts lock the account for 15 minutes.
- **Fresh code for sensitive actions**: suspending, refunding, removing content and managing admins
  ask for a new authenticator code if you haven't entered one in the last 5 minutes.
- **Short sessions**: signed out after 30 minutes without activity and after 12 hours at most. The
  session is an `HttpOnly`, `Secure`, `SameSite=Strict`, `__Host-` cookie that scripts can't read;
  every change also carries a CSRF token kept only in memory.
- **One origin**: nginx serves the app and forwards only `/api/v1/admin/` to the API, so there is no
  CORS. A strict Content-Security-Policy allows only this site's own scripts, and the console can't
  be framed.
- **Optional IP allowlist** on the API (`ADMIN_IP_ALLOWLIST`): from anywhere else the admin API
  answers 404.
- **Every action needs a reason** and is written to an append-only audit log.
- Setup links carry their token in the URL fragment (never sent to a server or in a Referer) and are
  removed from the address bar as soon as the page reads them.

See `docs/ADMIN_CONSOLE.md` in the backend repository for the full model.

## Run it locally

You need Node 20.19+ and the API running on `http://localhost:8000` with `ADMIN_ORIGIN=http://localhost:5173`
(the default in the API's `.env.example`).

```bash
npm install
npm run dev          # http://localhost:5173, /api/v1/admin is forwarded to the API
```

Point the dev server elsewhere with `API_URL=http://host:port npm run dev`.

Create the first admin on the API side and open the link it prints:

```bash
python -m scripts.create_admin --email you@example.com --name "Your Name"
```

| Command | |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit and component tests (Vitest) |
| `npm run build` | Production build in `dist/` |

## Deploy

Build the image and run it behind your TLS terminator (or a load balancer) on its own subdomain,
for example `admin.yourdomain.com`:

```bash
docker build -t sportspot-admin .
docker run -p 8080:8080 \
  -e SERVER_NAME=admin.yourdomain.com \
  -e API_UPSTREAM=http://api:8000 \
  -e API_MEDIA_ORIGIN=https://api.yourdomain.com \
  sportspot-admin
```

On the API set `ADMIN_ORIGIN=https://admin.yourdomain.com`, a long random `ADMIN_SECRET_KEY`, and
ideally `ADMIN_IP_ALLOWLIST` with your office or VPN addresses. The nginx configuration is in
`deploy/`.

## Layout

```
src/
  api/          HTTP client (cookies, CSRF, errors) and one file of calls per area
  app/          App providers, router, sign-in guard
  auth/         Session, "confirm it's you" prompt, admin action helper
  components/   Reusable UI, one folder per component
  hooks/        List filters in the URL, select options
  i18n/         English and Greek texts
  layout/       Signed-in frame (sidebar) and sign-in frame
  lib/          Formatting, status colours, error messages
  pages/        One folder per page, with the parts only that page uses
  styles/       Tailwind theme (SportSpot colours and fonts)
  theme/        Light, dark, system
```
