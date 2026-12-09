import { Router } from 'express';
import { listingStore } from '../store.js';

const router = Router();

function validateCreateBody(body) {
  const textFields = [
    ['studentName', 80],
    ['title', 120],
    ['description', 1000],
    ['category', 40],
    ['contact', 120],
  ];
  const cleaned = {};

  for (const [field, maxLength] of textFields) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${field} is required` };
    }
    if (value.trim().length > maxLength) {
      return { error: `${field} must be ${maxLength} characters or fewer` };
    }
    cleaned[field] = value.trim();
  }

  if (body.type !== 'request' && body.type !== 'offer') {
    return { error: 'type must be request or offer' };
  }

  if (
    typeof body.price !== 'number'
    || !Number.isFinite(body.price)
    || body.price < 0
    || body.price > 50
  ) {
    return { error: 'price must be a finite number from 0 through 50' };
  }

  cleaned.type = body.type;
  cleaned.price = body.price;

  if (body.status !== undefined
    && body.status !== 'pending'
    && body.status !== 'accepted'
    && body.status !== 'rejected') {
    return { error: 'status must be pending, accepted, or rejected' };
  }
  if (body.status !== undefined) {
    cleaned.status = body.status;
  }

  return { cleaned };
}

router.get('/', (req, res) => {
  const { type, category } = req.query;

  if (type !== undefined && type !== 'request' && type !== 'offer') {
    return res.status(400).json({ error: 'Invalid type filter' });
  }

  let listings = listingStore.getAll();

  if (type !== undefined) {
    listings = listings.filter((listing) => listing.type === type);
  }

  if (category !== undefined) {
    listings = listings.filter((listing) => listing.category === category);
  }

  return res.json(listings);
});

router.get('/:id', (req, res) => {
  const listing = listingStore.getById(req.params.id);

  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  return res.json(listing);
});

router.post('/', (req, res) => {
  const validation = validateCreateBody(req.body);

  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const listing = listingStore.create({
    ...validation.cleaned,
    status: validation.cleaned.status ?? 'pending',
    createdAt: new Date().toISOString(),
  });

  return res.status(201).json(listing);
});

router.put('/:id', (req, res) => {
  const validation = validateCreateBody(req.body);

  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const existing = listingStore.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  const listing = listingStore.update(req.params.id, {
    ...validation.cleaned,
    status: validation.cleaned.status ?? existing.status ?? 'pending',
  });
  return res.json(listing);
});

router.delete('/:id', (req, res) => {
  const removed = listingStore.remove(req.params.id);

  if (!removed) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  return res.status(204).send();
});

export default router;
