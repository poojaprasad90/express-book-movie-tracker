'use strict';

/*
 * MongoDB connection.
 *
 * Cross-platform strategy (Mac dev / Windows test):
 *   - If MONGODB_URI is set in .env (a local mongod or a MongoDB Atlas URI),
 *     connect to that real database.
 *   - Otherwise (or if USE_MEMORY_DB=true) start an in-process MongoDB via
 *     mongodb-memory-server. It auto-downloads the correct binary for the
 *     current OS, so the app runs with ZERO database install on both macOS
 *     and Windows. (In-memory data is ephemeral; the app seeds it on startup.)
 */

const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const envUri = process.env.MONGODB_URI;
  const forceMemory = process.env.USE_MEMORY_DB === 'true';

  let uri;
  let usingMemory = false;

  if (envUri && !forceMemory) {
    uri = envUri;
    console.log('[db] Connecting using MONGODB_URI from environment...');
  } else {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    usingMemory = true;
    console.log('[db] No MONGODB_URI set - using in-memory MongoDB (mongodb-memory-server).');
  }

  await mongoose.connect(uri);
  console.log('[db] Connected to MongoDB.');
  return { uri, usingMemory };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
