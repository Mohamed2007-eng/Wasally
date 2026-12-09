# Frontend — CLAUDE.md

## Who you're working with

The developers on this project are **new to JavaScript and React**. This is a learning workshop: understanding the code matters as much as the code working.

- After every change, explain in a few plain sentences what you changed and why.
- When you use a React or JavaScript concept they may not know (JSX, props, `useState`, `useEffect`, async/await, `.map()` for lists), explain it in one or two lines the first time it appears.
- Work in small steps: do one thing, verify it, then stop and summarize. Don't build anything that wasn't asked for.
- If a request is unclear or conflicts with this file, ask before writing code.

## Project

> Keep the endpoint list in sync with `backend/CLAUDE.md`.

- **App name:** Wasally
- **What it does (1–2 sentences):** A public site that helps students connect to request or offer items and services. Listings can be free or offered for a fee.
- **Screens / views:** Listings: browse requests and offers, filter by type or category, and view an empty state when no listings match. Listing form: create or edit a listing. Listing details: view the full listing and its public contact information.
- **Main user actions:** browse and filter listings, view listing details, create a request or offer, edit a listing, and delete a listing.
- **Listing behavior:** Prices are amounts in EGP, displayed without a currency symbol; offers use the price as their fee and requests use it as their maximum budget. Prices range from 0 to 50 EGP, with 0 meaning free. There are no accounts or authentication, so any visitor can accept, reject, edit, or delete a listing if they know its ID.
- **API used:** `GET /api/listings` (optional `type` and `category` filters), `GET /api/listings/:id`, `POST /api/listings`, `PUT /api/listings/:id`, and `DELETE /api/listings/:id`. The **Endpoints** list in `backend/CLAUDE.md` is the source of truth for request and response behavior.

## Stack

- React with Vite, **plain JavaScript (`.jsx`), no TypeScript**
- Function components and hooks only (`useState`, `useEffect`)
- Plain CSS
- The browser's built-in `fetch`

## Structure

```
frontend/
  src/
    main.jsx        # entry point
    App.jsx         # top-level component
    api.js          # ALL calls to the backend live here
    components/     # one component per file, PascalCase.jsx
    index.css       # global styles
  vite.config.js    # proxies /api → http://localhost:3001
```

## Commands

- `npm run dev`: start at http://localhost:5173 (the backend must be running too)
- `npm run build`: production build (catches many errors)
- `npm run lint`: lint the code

## Rules

### Talking to the backend

- Components never call `fetch` directly. They call functions from `api.js`, such as `getBooks()` or `createBook(data)`.
- Use relative URLs (`/api/...`), which the Vite proxy forwards. Never hard-code `localhost:3001`.
- When a response is not OK, `api.js` throws an `Error` that carries the server's `error` message.
- **Don't invent endpoints.** If the UI needs one that isn't listed in `backend/CLAUDE.md`, stop and say so.

### Components and state

- Keep components small. If one grows past ~100 lines, suggest splitting it.
- Keep state in the lowest component that needs it, and lift it up only when necessary.
- Every view that loads data handles three states: **loading**, **error**, and **empty**.
- Forms use controlled inputs, disable the submit button while saving, and show the server's validation message.
- List items use a stable `key` (the record's `id`, never the array index).
- Use conditional rendering to switch between 2–3 views. Don't add a router unless asked.

### Styling and accessibility

- Plain CSS that is simple and readable. No UI libraries and no Tailwind.
- Use semantic HTML: `<button>` for actions, a `<label>` for every input, `<form>` for forms.

### Dependencies

- Use only what the Vite React template installs. For anything else (router, state library, UI kit, axios), **ask first**, explain why it's needed, and confirm the package really exists on npm.

### Verifying changes

- This project has no automated frontend tests (time-boxed workshop). After every change:
  1. Run `npm run lint` and `npm run build`, then report the results.
  2. Tell the user exactly what to click in the browser to check the change, and what they should see.
  3. Remind them to check the browser console for errors.

### Don'ts

- No `dangerouslySetInnerHTML`.
- No secrets or API keys in frontend code: everything here is visible to the browser.
- Don't modify files in `backend/` unless asked.
