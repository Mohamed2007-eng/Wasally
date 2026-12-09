import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { listingStore } from '../src/store.js';

beforeEach(() => {
  listingStore.reset();
});

test('GET /api/health returns ok', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown /api route returns a JSON 404', async () => {
  const response = await request(app).get('/api/nope');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Route not found' });
});

test('broken JSON returns a JSON 400', async () => {
  const response = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{ broken');

  assert.equal(response.status, 400);
  assert.equal(typeof response.body.error, 'string');
});

test('GET /api/listings returns all listings', async () => {
  const response = await request(app).get('/api/listings');

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 4);
});

test('GET /api/listings filters by exact type', async () => {
  const response = await request(app).get('/api/listings?type=request');

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 2);
  assert.ok(response.body.every((listing) => listing.type === 'request'));
});

test('GET /api/listings filters by exact category', async () => {
  const response = await request(app).get('/api/listings?category=Electronics');

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 2);
  assert.ok(response.body.every((listing) => listing.category === 'Electronics'));

  const caseMismatch = await request(app).get('/api/listings?category=electronics');
  assert.equal(caseMismatch.status, 200);
  assert.deepEqual(caseMismatch.body, []);
});

test('GET /api/listings supports combined type and category filters', async () => {
  const response = await request(app).get('/api/listings?type=offer&category=Electronics');

  assert.equal(response.status, 200);
  assert.equal(response.body.length, 1);
  assert.equal(response.body[0].studentName, 'Lina');
});

test('GET /api/listings rejects an invalid type filter', async () => {
  const response = await request(app).get('/api/listings?type=other');

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'Invalid type filter' });
});

test('GET /api/listings/:id returns one listing', async () => {
  const listings = listingStore.getAll();
  const response = await request(app).get(`/api/listings/${listings[0].id}`);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, listings[0]);
});

test('GET /api/listings/:id returns 404 for an unknown id', async () => {
  const response = await request(app).get('/api/listings/nope');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Listing not found' });
});

test('POST /api/listings creates a trimmed listing', async () => {
  const response = await request(app).post('/api/listings').send({
    studentName: '  Nour  ',
    title: '  English tutoring  ',
    description: '  Helping students practice English.  ',
    category: '  Tutoring  ',
    type: 'offer',
    price: 15,
    contact: '  nour@example.test  ',
  });

  assert.equal(response.status, 201);
  assert.equal(typeof response.body.id, 'string');
  assert.notEqual(response.body.id, '');
  assert.equal(response.body.studentName, 'Nour');
  assert.equal(response.body.title, 'English tutoring');
  assert.equal(response.body.description, 'Helping students practice English.');
  assert.equal(response.body.category, 'Tutoring');
  assert.equal(response.body.contact, 'nour@example.test');
  assert.equal(response.body.type, 'offer');
  assert.equal(response.body.price, 15);
  assert.equal(typeof response.body.createdAt, 'string');
});

test('POST /api/listings rejects missing text fields', async () => {
  const response = await request(app).post('/api/listings').send({
    studentName: ' ',
    title: 'A title',
    description: 'A description',
    category: 'Books',
    type: 'request',
    price: 10,
    contact: 'student@example.test',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'studentName is required' });
});

test('POST /api/listings rejects text fields that are too long', async () => {
  const response = await request(app).post('/api/listings').send({
    studentName: 'Nour',
    title: 'x'.repeat(121),
    description: 'A description',
    category: 'Books',
    type: 'request',
    price: 10,
    contact: 'student@example.test',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'title must be 120 characters or fewer' });
});

test('POST /api/listings rejects an invalid type', async () => {
  const response = await request(app).post('/api/listings').send({
    studentName: 'Nour',
    title: 'English tutoring',
    description: 'Helping students practice English.',
    category: 'Tutoring',
    type: 'sale',
    price: 15,
    contact: 'nour@example.test',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'type must be request or offer' });
});

test('POST /api/listings rejects a price outside 0 through 50', async () => {
  for (const price of [-1, 51, '15', Number.NaN]) {
    const response = await request(app).post('/api/listings').send({
      studentName: 'Nour',
      title: 'English tutoring',
      description: 'Helping students practice English.',
      category: 'Tutoring',
      type: 'offer',
      price,
      contact: 'nour@example.test',
    });

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, {
      error: 'price must be a finite number from 0 through 50',
    });
  }
});

test('PUT /api/listings/:id updates a complete listing', async () => {
  const listings = listingStore.getAll();
  const listing = listings[0];
  const response = await request(app).put(`/api/listings/${listing.id}`).send({
    studentName: ' Salma Updated ',
    title: ' Biology textbook ',
    description: ' Updated description ',
    category: ' Books ',
    type: 'offer',
    price: 35,
    contact: ' salma.updated@example.test ',
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.id, listing.id);
  assert.equal(response.body.createdAt, listing.createdAt);
  assert.equal(response.body.studentName, 'Salma Updated');
  assert.equal(response.body.title, 'Biology textbook');
  assert.equal(response.body.description, 'Updated description');
  assert.equal(response.body.category, 'Books');
  assert.equal(response.body.type, 'offer');
  assert.equal(response.body.price, 35);
  assert.equal(response.body.contact, 'salma.updated@example.test');
});

test('PUT /api/listings/:id rejects invalid input', async () => {
  const listing = listingStore.getAll()[0];
  const response = await request(app).put(`/api/listings/${listing.id}`).send({
    studentName: 'Salma',
    title: ' ',
    description: 'Description',
    category: 'Books',
    type: 'request',
    price: 10,
    contact: 'salma@example.test',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: 'title is required' });
});

test('PUT /api/listings/:id returns 404 for an unknown id', async () => {
  const response = await request(app).put('/api/listings/nope').send({
    studentName: 'Salma',
    title: 'Textbook',
    description: 'Description',
    category: 'Books',
    type: 'request',
    price: 10,
    contact: 'salma@example.test',
  });

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Listing not found' });
});

test('DELETE /api/listings/:id removes a listing', async () => {
  const listing = listingStore.getAll()[0];
  const response = await request(app).delete(`/api/listings/${listing.id}`);

  assert.equal(response.status, 204);
  assert.equal(response.text, '');
  assert.equal(listingStore.getById(listing.id), undefined);
});

test('DELETE /api/listings/:id returns 404 for an unknown id', async () => {
  const response = await request(app).delete('/api/listings/nope');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Listing not found' });
});

test('PUT /api/listings/:id can accept a listing', async () => {
  const listing = listingStore.getAll()[0];
  const response = await request(app).put(`/api/listings/${listing.id}`).send({
    studentName: listing.studentName,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    type: listing.type,
    price: listing.price,
    contact: listing.contact,
    status: 'accepted',
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'accepted');
});

test('PUT /api/listings/:id can reject a listing', async () => {
  const listing = listingStore.getAll()[0];
  const response = await request(app).put(`/api/listings/${listing.id}`).send({
    studentName: listing.studentName,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    type: listing.type,
    price: listing.price,
    contact: listing.contact,
    status: 'rejected',
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'rejected');
});

test('PUT /api/listings/:id rejects an invalid response status', async () => {
  const listing = listingStore.getAll()[0];
  const response = await request(app).put(`/api/listings/${listing.id}`).send({
    studentName: listing.studentName,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    type: listing.type,
    price: listing.price,
    contact: listing.contact,
    status: 'maybe',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    error: 'status must be pending, accepted, or rejected',
  });
});
