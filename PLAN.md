# Wasally build plan

## Resolved details

- Successful API responses: `GET /api/listings` returns a bare array; get/create/update return a bare listing object; delete returns no body.
- Category filtering is exact and case-sensitive. Invalid `type` filters return `400`.
- Frontend views switch with component state; no router is added.
- `price` must be a finite JSON number from 0 through 50 EGP. Seed contacts use fictional `.test` addresses.

## Steps

- [x] Step 1: Seed the in-memory store with the four specified fictional Wasally listings and expose the listing store. **Produces:** Wasally seed data and focused store tests. **Test:** `cd backend; npm test` (initial data and reset behavior).
  - Note: Added fixed ISO `createdAt` timestamps and `.test` contact addresses to complete the listing fields.
- [x] Step 2: Add and mount `GET /api/listings` and `GET /api/listings/:id`, with exact `type` and `category` filters and appropriate invalid-filter/not-found responses. **Produces:** listing read routes and endpoint tests. **Test:** `cd backend; npm test` (list, filters, one listing, unknown ID, invalid `type`).
- [x] Step 3: Add `POST /api/listings` with required-field, trimming, length, type, and price validation. **Produces:** create route and happy/error endpoint tests. **Test:** `cd backend; npm test`.
- [x] Step 4: Add `PUT /api/listings/:id`, validating a complete listing body. **Produces:** update route and success/invalid-input/not-found tests. **Test:** `cd backend; npm test`.
- [x] Step 5: Add `DELETE /api/listings/:id`, returning `204` on success and `404` when absent. **Produces:** delete route and endpoint tests. **Test:** `cd backend; npm test`.
- [x] Step 6: Add list/get/create/update/delete API functions in `frontend/src/api.js`, using relative URLs and the existing shared error handling. **Produces:** frontend API client for all listing endpoints. **Test:** from `frontend`, run `npm run lint` and `npm run build`.
- [x] Step 7: Replace the starter health screen with listing loading, error, empty, and populated states, plus type/category filters. **Produces:** listings browser using only `api.js` for backend calls. **Test:** from `frontend`, run lint/build; in the browser verify all four states and both filters.
- [x] Step 8: Add a listing details view that shows all fields, including public contact information, and a way back to browsing. **Produces:** selectable listing details. **Test:** run frontend lint/build; open a listing, check its details, and return to the list.
- [x] Step 9: Add a controlled listing creation form with labels, saving state, server validation messages, and a create action. **Produces:** create-listing UI. **Test:** run frontend lint/build; create a valid listing and verify invalid values show feedback.
- [x] Step 10: Reuse the form for editing, prefill the selected listing, and submit a complete body. **Produces:** edit-listing flow. **Test:** run frontend lint/build; edit and verify a listing, then check invalid-update feedback.
- [x] Step 11: Add a delete action, visible error handling, and browser-state updates after successful deletion. **Produces:** delete-listing UI. **Test:** run frontend lint/build; delete a listing and verify it disappears.
- [x] Step 12: Finish readable plain-CSS styling and semantic/accessibility details without adding a router or dependencies. **Produces:** polished, accessible full workflow. **Test:** run backend `npm test` and frontend `npm run lint` plus `npm run build`; manually browse, filter, view, create, edit, and delete, and check the browser console.
  - Note: Implemented all remaining steps together as requested, with component state used for view switching instead of a router.
  - Added accept/reject response state for listings using the existing PUT endpoint.

Each step is intended to be small enough to test and commit independently.
