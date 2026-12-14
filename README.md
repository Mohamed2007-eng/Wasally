# Wasally

A student marketplace where students request or offer items and services, free or for a small fee (0 to 50 EGP).

Built at the **AI-Powered Software Engineering** workshop at the German International University (GIU), with an AI coding agent, starting from the workshop's starter template.

![Home page](docs/wasally-home.png)

## Features

- Browse requests and offers
- Search, filter by type and category, and sort
- View listing details and public contact information
- Create listings; edit and delete offers
- Accept or reject requests
- Light and dark mode

## Tech stack

- **Frontend:** React, Vite, plain CSS
- **Backend:** Node.js, Express
- **Tests:** `node:test` and Supertest

## Run it

Requires Node.js 22 or newer. Use two terminals.

```bash
# Terminal 1
cd backend
npm install
npm run dev
```

```bash
# Terminal 2
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

Run the backend tests with `npm test` inside `backend`.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/listings` | List all (`?type=`, `?category=`) |
| GET | `/api/listings/:id` | Get one |
| POST | `/api/listings` | Create |
| PUT | `/api/listings/:id` | Update |
| DELETE | `/api/listings/:id` | Delete |

## Limitations

- Data is kept in memory and resets when the backend restarts
- No accounts or authentication
