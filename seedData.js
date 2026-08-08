'use strict';

const Item = require('./models/Item');

// Sample catalogue used for the live demo (books + movies).
const sampleItems = [
  { title: 'The Hobbit',     creator: 'J.R.R. Tolkien',       genre: 'Fantasy',    rating: 5, review: 'A cozy there-and-back-again adventure.', type: 'Book'  },
  { title: 'Dune',           creator: 'Frank Herbert',        genre: 'Sci-Fi',     rating: 5, review: 'Epic world-building and politics.',        type: 'Book'  },
  { title: '1984',           creator: 'George Orwell',        genre: 'Dystopian',  rating: 4, review: '',                                          type: 'Book'  },
  { title: 'Inception',      creator: 'Christopher Nolan',    genre: 'Sci-Fi',     rating: 5, review: 'Dreams within dreams.',                     type: 'Movie' },
  { title: 'The Matrix',     creator: 'The Wachowskis',       genre: 'Action',     rating: 5, review: '',                                          type: 'Movie' },
  { title: 'Parasite',       creator: 'Bong Joon-ho',         genre: 'Drama',      rating: 4, review: 'Sharp, surprising, unforgettable.',         type: 'Movie' }
];

/*
 * Seed the Item collection.
 *   force=true  -> wipe and re-insert (used on in-memory startup and by seed.js)
 *   force=false -> only insert if the collection is empty
 */
async function seedItems({ force = false } = {}) {
  const count = await Item.countDocuments();
  if (count > 0 && !force) {
    return { inserted: 0, skipped: true };
  }
  await Item.deleteMany({});
  await Item.insertMany(sampleItems);
  return { inserted: sampleItems.length, skipped: false };
}

module.exports = { sampleItems, seedItems };
