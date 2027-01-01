# SunNext public website

SunNext is a MERN public website with React and JavaScript, Express, and MongoDB.

## Structure

- `client/` - React + Vite public website
- `server/` - Express server, MongoDB model and middleware
- `web/shared-ui/` - shared React JavaScript components and API/JWT helpers

## Run

From `web`:

```powershell
npm install
npm run dev
```

The React app runs on port 4200 and proxies `/api` requests to Express on port 3000.

For production:

```powershell
npm start
```

Copy `web/public-website/.env.example` to `.env` and configure `MONGODB_URI`, SMTP, and `ENQUIRY_TO_EMAIL`.
