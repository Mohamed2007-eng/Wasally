import crypto from 'node:crypto';

// An in-memory store. Data is lost when the server restarts.
//
// How to use it for your own resource (add this at the bottom of this file):
//
//   export const bookStore = createStore([
//     { id: crypto.randomUUID(), title: 'Dune', author: 'Frank Herbert' },
//   ]);
//
// Then in src/routes/books.js:
//
//   import { bookStore } from '../store.js';
//   const books = bookStore.getAll();
//
export function createStore(seedItems = []) {
  // structuredClone makes a deep copy, so changes never touch the seed data.
  let items = structuredClone(seedItems);

  return {
    // Every method returns copies: the only way to change data is through the store.
    getAll() {
      return structuredClone(items);
    },

    // Returns the item, or undefined if there is no item with that id.
    getById(id) {
      return structuredClone(items.find((item) => item.id === id));
    },

    create(data) {
      // `id` comes last so that it overrides any id sent in `data`.
      const item = { ...structuredClone(data), id: crypto.randomUUID() };
      items.push(item);
      return structuredClone(item);
    },

    // Changes only the fields in `changes`. Returns undefined if not found.
    update(id, changes) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return undefined;
      }
      items[index] = { ...items[index], ...structuredClone(changes), id };
      return structuredClone(items[index]);
    },

    // Returns true if an item was removed, false if not found.
    remove(id) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return false;
      }
      items.splice(index, 1);
      return true;
    },

    reset() {
      items = structuredClone(seedItems);
    },
  };
}

export const listingStore = createStore([
  {
    id: crypto.randomUUID(),
    studentName: 'Salma',
    title: 'Used biology textbook',
    description: 'Looking for a used biology textbook in good condition.',
    category: 'Books',
    type: 'request',
    price: 50,
    contact: 'salma@example.test',
    createdAt: '2026-01-01T09:00:00.000Z',
    status: 'pending',
  },
  {
    id: crypto.randomUUID(),
    studentName: 'Omar',
    title: 'Math tutoring',
    description: 'I can help with math for university students.',
    category: 'Tutoring',
    type: 'offer',
    price: 40,
    contact: 'omar@example.test',
    createdAt: '2026-01-02T10:00:00.000Z',
    status: 'pending',
  },
  {
    id: crypto.randomUUID(),
    studentName: 'Lina',
    title: 'Free desk lamp',
    description: 'Offering a working desk lamp for free.',
    category: 'Electronics',
    type: 'offer',
    price: 0,
    contact: 'lina@example.test',
    createdAt: '2026-01-03T11:00:00.000Z',
    status: 'pending',
  },
  {
    id: crypto.randomUUID(),
    studentName: 'Youssef',
    title: 'Calculator needed',
    description: 'Looking for a calculator for my upcoming exam.',
    category: 'Electronics',
    type: 'request',
    price: 25,
    contact: 'youssef@example.test',
    createdAt: '2026-01-04T12:00:00.000Z',
    status: 'pending',
  },
]);
