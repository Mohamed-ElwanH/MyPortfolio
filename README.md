# Portfolio

Angular 22 + Express 5 + MongoDB portfolio template with an admin panel.

<img width="1445" height="910" alt="image" src="https://github.com/user-attachments/assets/340ab025-2c7e-446f-8ab4-367efc38a54c" />


## Features

- Public pages: Home, About, Skills, Projects, Education
- Admin panel at `/admin`: dashboard with visitor messages (read/unread, delete) and CRUD for About, Skills, Projects, Education
- Dark mode with persisted preference
- Skeleton loaders while content loads
- JWT-protected admin API; public contact form posts to `/api/messages`

## Stack and folder layout

- `client/` - Angular 22 (standalone components, signals), built with `@angular/build`
- `server/` - Express 5, Mongoose, JWT auth, helmet, express-rate-limit

```
server/
  server.js          Express app and route mounting
  config/            DB connection, env validation
  middleware/auth.js Bearer-token check
  models/            Mongoose schemas
  routes/            about, education, certification, projects, skills, messages, auth
  scripts/           hash-password generator
client/
  src/app/layout/    Public pages (home, about, skills, projects, education)
  src/app/admin/     Admin panel (login, dashboard, forms)
  src/app/core/      Services, guards, interceptors, models
```

## Local setup

Prerequisites:

- Node >= 22.9 (the start scripts use `--env-file-if-exists`)
- MongoDB running locally, or a MongoDB Atlas cluster

Server:

```bash
cd server
npm install
# Windows:
copy .env.example .env
# macOS/Linux:
cp .env.example .env
```

Fill in `.env` (see the environment variables table below), then:

```bash
npm run hash-password   # interactive; prints ADMIN_PASSWORD_HASH
npm run dev             # http://localhost:3000
```

Client:

```bash
cd client
npm install
npm start               # http://localhost:4200
```

In development the client calls `http://localhost:3000/api` (see `client/src/environments/environment.ts`).

## First admin

1. Choose an admin username and put it in `.env` as `ADMIN_USERNAME`.
2. Inside `server/`, run `npm run hash-password`, enter a password, and paste the printed `salt:hash` value into `ADMIN_PASSWORD_HASH`.
3. Start the server and open `http://localhost:4200/admin`. You are redirected to `/admin/login`; sign in with the username and password.
4. Add your content in `/admin`: About (including the photo URL), Skills, Projects, Education. The public pages read from the same records.

## Environment variables

| Name                | Required | Description |
|---------------------|----------|-------------|
| `MONGO_URI`         | Yes      | MongoDB connection string (local or Atlas) |
| `JWT_SECRET`        | Yes      | Secret for signing JWTs; long random string, minimum 32 characters (enforced at startup) |
| `ADMIN_USERNAME`    | Yes      | Admin login username |
| `ADMIN_PASSWORD_HASH` | Yes    | scrypt hash in `salt:hash` (hex) format from `npm run hash-password` |
| `JWT_EXPIRES_IN`    | No       | Token lifetime, e.g. `1h`, `12h`, `7d` (default `1h`) |
| `PORT`              | No       | Server port (default `3000`) |
| `CORS_ORIGIN`       | Prod     | Comma-separated allowed origins; must include the deployed client origin (default `http://localhost:4200`) |
| `TRUST_PROXY`       | Prod     | Number of proxies in front of the server; set `1` behind one proxy (unset for local dev) |

See `server/.env.example` for the same list with placeholders.

## Deployment

Client (static site):

```bash
cd client
npm run build
```

`client/angular.json` sets no `outputPath`, so the `@angular/build:application` default applies: the build lands in `dist/client`, and the deployable static files are in `client/dist/client/browser`. Deploy that directory to any static host.

Server (Node host, e.g. Render or Railway):

- Root directory: `server`
- Start command: `npm start`
- Set every environment variable from the table above
- Set `CORS_ORIGIN` to the client origin and `TRUST_PROXY=1`

The deployed client must reach the API at `/api`. On Vercel, add a `client/vercel.json` (create it yourself; it is not part of this repo) mapping `/api` to your server host plus an SPA fallback:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://<your-server-host>/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

MongoDB Atlas:

1. Create a cluster and a database user.
2. Under Network Access, allow connections from your server host (or `0.0.0.0/0` for hosts without static egress IPs).
3. Copy the cluster connection string into `MONGO_URI` on the server host.

## Security checklist

- Use a strong `JWT_SECRET` (minimum 32 characters; the server refuses to start without one)
- Rotate credentials if `JWT_SECRET`, `ADMIN_PASSWORD_HASH`, or `.env` is ever exposed
- Never commit `.env`; it is git-ignored
- Serve both client and server over HTTPS in production

## Customizing

- Footer creator links are the `CREATOR` constant in `client/src/app/shared/footer/footer.ts`; replace or remove them when you fork.
- The About photo is a URL field in `/admin` -> About; the hero shows the image if it loads and an initials circle otherwise.

## License

Add your license here.
