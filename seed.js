'use strict';

/*
 * Standalone seed script (for a real MongoDB set via MONGODB_URI).
 * Usage:  npm run seed
 *
 * Note: with the default in-memory DB, the app auto-seeds on startup, so this
 * script is mainly useful when pointing MONGODB_URI at a local mongod or Atlas.
 */

require('dotenv').config();

const { connectDB, disconnectDB } = require('./config/db');
const { seedItems } = require('./seedData');

(async () => {
  try {
    const { usingMemory } = await connectDB();
    const result = await seedItems({ force: true });
    console.log(`[seed] Inserted ${result.inserted} sample entries.`);
    if (usingMemory) {
      console.log('[seed] WARNING: used the in-memory DB (data is ephemeral). ' +
                  'Set MONGODB_URI in .env to seed a persistent database.');
    }
  } catch (err) {
    console.error('[seed] Error:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
    process.exit();
  }
})();
