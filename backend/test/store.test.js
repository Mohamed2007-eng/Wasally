import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, listingStore } from '../src/store.js';

// Made-up data, used only by these tests.
const seed = [
  { id: '1', name: 'First', done: false },
  { id: '2', name: 'Second', done: false },
];

const store = createStore(seed);

// Every test starts from the same data.
beforeEach(() => {
  store.reset();
});

test('create assigns an id and saves the item', () => {
  const created = store.create({ name: 'Third', done: false });

  assert.equal(typeof created.id, 'string');
  assert.notEqual(created.id, '');
  assert.deepEqual(store.getById(created.id), created);
});

test('getById returns undefined for an unknown id', () => {
  assert.equal(store.getById('nope'), undefined);
});

test('update changes only the given fields', () => {
  store.update('1', { done: true });

  assert.deepEqual(store.getById('1'), { id: '1', name: 'First', done: true });
  assert.deepEqual(store.getById('2'), seed[1]);
});

test('remove deletes the item', () => {
  assert.equal(store.remove('1'), true);

  assert.equal(store.getById('1'), undefined);
  assert.deepEqual(store.getAll(), [seed[1]]);
});

test('reset restores the seed data', () => {
  store.create({ name: 'Third', done: false });
  store.update('1', { name: 'Changed' });
  store.remove('2');

  store.reset();

  assert.deepEqual(store.getAll(), seed);
});

test('listingStore starts with the four fictional Wasally listings', () => {
  listingStore.reset();
  const listings = listingStore.getAll();

  assert.equal(listings.length, 4);
  assert.deepEqual(
    listings.map(({ studentName, title, category, type, price, contact }) => ({
      studentName,
      title,
      category,
      type,
      price,
      contact,
    })),
    [
      {
        studentName: 'Salma',
        title: 'Used biology textbook',
        category: 'Books',
        type: 'request',
        price: 50,
        contact: 'salma@example.test',
      },
      {
        studentName: 'Omar',
        title: 'Math tutoring',
        category: 'Tutoring',
        type: 'offer',
        price: 40,
        contact: 'omar@example.test',
      },
      {
        studentName: 'Lina',
        title: 'Free desk lamp',
        category: 'Electronics',
        type: 'offer',
        price: 0,
        contact: 'lina@example.test',
      },
      {
        studentName: 'Youssef',
        title: 'Calculator needed',
        category: 'Electronics',
        type: 'request',
        price: 25,
        contact: 'youssef@example.test',
      },
    ],
  );

  for (const listing of listings) {
    assert.equal(typeof listing.id, 'string');
    assert.notEqual(listing.id, '');
    assert.equal(typeof listing.description, 'string');
    assert.equal(typeof listing.createdAt, 'string');
  }
});

test('listingStore reset restores seed listings after changes', () => {
  listingStore.reset();
  const original = listingStore.getAll();
  const created = listingStore.create({ title: 'Temporary' });

  listingStore.update(original[0].id, { title: 'Changed' });
  listingStore.remove(original[1].id);
  listingStore.reset();

  assert.deepEqual(listingStore.getAll(), original);
  assert.equal(listingStore.getById(created.id), undefined);
});
