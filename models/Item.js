'use strict';

const mongoose = require('mongoose');

/*
 * Item - a single catalogue entry (a Book or a Movie).
 * One collection covers both, distinguished by the `type` field.
 * Schema-level validation enforces required fields, the 1-5 rating range,
 * and the Book/Movie enum (this is server-side validation).
 */
const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 characters.']
    },
    creator: {
      type: String,
      required: [true, 'Creator (author / director) is required.'],
      trim: true,
      maxlength: [120, 'Creator must be at most 120 characters.']
    },
    genre: {
      type: String,
      required: [true, 'Genre is required.'],
      trim: true,
      maxlength: [60, 'Genre must be at most 60 characters.']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required.'],
      min: [1, 'Rating must be at least 1.'],
      max: [5, 'Rating must be at most 5.']
    },
    review: {
      type: String,
      trim: true,
      maxlength: [2000, 'Review must be at most 2000 characters.'],
      default: ''
    },
    type: {
      type: String,
      required: [true, 'Type is required.'],
      enum: { values: ['Book', 'Movie'], message: 'Type must be Book or Movie.' }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
