'use strict';

const { validationResult } = require('express-validator');
const Item = require('../models/Item');

const TYPES = ['Book', 'Movie'];
const RATINGS = [1, 2, 3, 4, 5];

/* ---------- helpers ---------- */

// Pull only the fields we accept from the submitted form.
function pickBody(body) {
  return {
    title: (body.title || '').trim(),
    creator: (body.creator || '').trim(),
    genre: (body.genre || '').trim(),
    rating: body.rating,
    review: (body.review || '').trim(),
    type: body.type || ''
  };
}

// express-validator result -> { field: message }
function mapValidationErrors(result) {
  const out = {};
  for (const e of result.array()) {
    if (!out[e.path]) out[e.path] = e.msg;
  }
  return out;
}

// Mongoose ValidationError -> { field: message }
function mapMongooseErrors(err) {
  const out = {};
  for (const key of Object.keys(err.errors || {})) {
    out[key] = err.errors[key].message;
  }
  return out;
}

function renderForm(res, status, { heading, item, errors, formAction, override, title }) {
  return res.status(status).render('items/form', {
    title, heading, item, errors: errors || {}, types: TYPES, ratings: RATINGS,
    formAction, override: override || null
  });
}

// Treat a bad ObjectId as "not found" rather than a 500.
function handleLookupError(err, req, res, next) {
  if (err && err.name === 'CastError') {
    req.flash('error', 'Invalid entry id.');
    return res.redirect('/items');
  }
  return next(err);
}

/* ---------- actions ---------- */

// GET /items  - list all (Read)
exports.list = async (req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 }).lean();
    res.render('items/list', { title: 'Catalogue', items });
  } catch (err) { next(err); }
};

// GET /items/new  - blank create form
exports.newForm = (req, res) => {
  renderForm(res, 200, {
    title: 'Add Entry', heading: 'Add a New Entry', item: {}, errors: {}, formAction: '/items'
  });
};

// POST /items  - create
exports.create = async (req, res, next) => {
  const data = pickBody(req.body);
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return renderForm(res, 400, {
      title: 'Add Entry', heading: 'Add a New Entry', item: data,
      errors: mapValidationErrors(result), formAction: '/items'
    });
  }
  try {
    await Item.create(data);
    req.flash('success', 'Entry created successfully.');
    res.redirect('/items');
  } catch (err) {
    if (err.name === 'ValidationError') {
      return renderForm(res, 400, {
        title: 'Add Entry', heading: 'Add a New Entry', item: data,
        errors: mapMongooseErrors(err), formAction: '/items'
      });
    }
    next(err);
  }
};

// GET /items/:id  - detail (Read)
exports.detail = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).lean();
    if (!item) { req.flash('error', 'Entry not found.'); return res.redirect('/items'); }
    res.render('items/detail', { title: item.title, item });
  } catch (err) { handleLookupError(err, req, res, next); }
};

// GET /items/:id/edit  - pre-filled edit form
exports.editForm = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).lean();
    if (!item) { req.flash('error', 'Entry not found.'); return res.redirect('/items'); }
    renderForm(res, 200, {
      title: 'Edit Entry', heading: 'Edit Entry', item,
      errors: {}, formAction: `/items/${item._id}`, override: 'PUT'
    });
  } catch (err) { handleLookupError(err, req, res, next); }
};

// PUT /items/:id  - update
exports.update = async (req, res, next) => {
  const id = req.params.id;
  const data = pickBody(req.body);
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return renderForm(res, 400, {
      title: 'Edit Entry', heading: 'Edit Entry', item: { ...data, _id: id },
      errors: mapValidationErrors(result), formAction: `/items/${id}`, override: 'PUT'
    });
  }
  try {
    const item = await Item.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!item) { req.flash('error', 'Entry not found.'); return res.redirect('/items'); }
    req.flash('success', 'Entry updated successfully.');
    res.redirect(`/items/${id}`);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return renderForm(res, 400, {
        title: 'Edit Entry', heading: 'Edit Entry', item: { ...data, _id: id },
        errors: mapMongooseErrors(err), formAction: `/items/${id}`, override: 'PUT'
      });
    }
    handleLookupError(err, req, res, next);
  }
};

// DELETE /items/:id  - delete
exports.remove = async (req, res, next) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    req.flash(item ? 'success' : 'error', item ? 'Entry deleted.' : 'Entry not found.');
    res.redirect('/items');
  } catch (err) { handleLookupError(err, req, res, next); }
};
