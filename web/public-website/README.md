# SunNext public website

The public website is an Angular standalone application. The Express API serves its production build, stores enquiries in MongoDB, and sends inquiry notifications through SMTP.

## Requirements

- Node.js supported by the Angular CLI in `client/package.json`
- npm
- MongoDB running locally, or a MongoDB Atlas connection URI

## Install and run

From `web`, install all workspace dependencies:

```powershell
npm install
```

Copy `.env.example` to `.env` in `web/public-website` and configure SMTP values if enquiry emails are required. The default MongoDB URI is `mongodb://127.0.0.1:27017/sunnext`.

Run Angular and the Express API together in development:

```powershell
npm run dev
```

The Angular dev server runs on port 4200 and proxies `/api` requests to Express on port 3000.

Build and run the production app:

```powershell
npm run build
npm start
```

Production runs on port 3000. `GET /api/health` reports whether MongoDB is connected.

## Shared UI and tests

Reusable standalone Angular components, API/JWT services and the login guard are in `web/shared-ui`.

From `web`, run `npm test` for desktop, iPhone and Android-browser Playwright coverage. The Playwright server uses a test SMTP transport and does not write enquiries to the database.
