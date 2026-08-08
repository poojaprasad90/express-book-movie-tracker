'use strict';

const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/itemsController');

const router = express.Router();

// Server-side validation rules (shared by create + update).
const validateItem = [
  body('title').trim().notEmpty().withMessage('Title is required.')
    .isLength({ max: 200 }).withMessage('Title must be at most 200 characters.'),
  body('type').trim().notEmpty().withMessage('Type is required.')
    .isIn(['Book', 'Movie']).withMessage('Type must be Book or Movie.'),
  body('creator').trim().notEmpty().withMessage('Creator (author / director) is required.')
    .isLength({ max: 120 }).withMessage('Creator must be at most 120 characters.'),
  body('genre').trim().notEmpty().withMessage('Genre is required.')
    .isLength({ max: 60 }).withMessage('Genre must be at most 60 characters.'),
  body('rating').notEmpty().withMessage('Rating is required.')
    .bail().isInt({ min: 1, max: 5 }).withMessage('Rating must be a whole number from 1 to 5.'),
  body('review').optional({ checkFalsy: true })
    .isLength({ max: 2000 }).withMessage('Review must be at most 2000 characters.')
];

// Order matters: '/new' must be declared before '/:id'.
router.get('/', ctrl.list);
router.get('/new', ctrl.newForm);
router.post('/', validateItem, ctrl.create);
router.get('/:id', ctrl.detail);
router.get('/:id/edit', ctrl.editForm);
router.put('/:id', validateItem, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
