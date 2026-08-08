'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const methodOverride = require('method-override');
const session = require('express-session');
const flash = require('connect-flash');

const { connectDB } = require('./config/db');
const itemsRouter = require('./routes/items');

const app = express();
const PORT = process.env.PORT || 3000;

// --- View engine (Pug) ---
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// --- Middleware ---
app.use(express.urlencoded({ extended: true }));      // parse form bodies
// Support PUT/DELETE from HTML forms via a hidden _method field (body) or ?_method (query)
app.use(methodOverride(function (req) {
  if (req.body && typeof req.body === 'object' && '_method' in req.body) {
    const method = req.body._method;
    delete req.body._method;
    return method;
  }
  if (req.query && '_method' in req.query) {
    return req.query._method;
  }
}));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false
}));
app.use(flash());

// Expose flash messages to every view.
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// --- Routes ---
app.get('/', (req, res) => res.redirect('/items'));
app.use('/items', itemsRouter);

// --- 404 ---
app.use((req, res) => {
  res.status(404).render('error', { title: 'Not Found', message: 'Sorry, that page was not found (404).' });
});

// --- Error handler (no crashes) ---
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(500).render('error', { title: 'Server Error', message: 'Something went wrong on the server.' });
});

// --- Start after DB connects ---
connectDB()
  .then(async ({ usingMemory }) => {
    if (usingMemory) {
      const { seedItems } = require('./seedData');
      const r = await seedItems({ force: true });
      console.log(`[app] In-memory DB seeded with ${r.inserted} sample entries.`);
    }
    app.listen(PORT, () => {
      console.log(`[app] Book & Movie Catalogue running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[app] Failed to start:', err);
    process.exit(1);
  });

module.exports = app;
