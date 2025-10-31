// controllers/genreController.js
const Genre = require('../models/genre');
const Book = require('../models/book');
const { body, validationResult } = require('express-validator');

exports.genre_create_get = (req, res) => {
  res.render('genre_form', { title: 'Create Genre' });
};

// DELETE GET – show books using this genre
exports.genre_delete_get = async (req, res, next) => {
  try {
    const [genre, books] = await Promise.all([
      Genre.findById(req.params.id).exec(),
      Book.find({ genre: req.params.id }, 'title author').populate('author').exec(),
    ]);
    if (!genre) return res.redirect('/catalog/genres');
    res.render('genre_delete', { title: 'Delete Genre', genre, books });
  } catch (err) { next(err); }
};

// DELETE POST – only if no books
exports.genre_delete_post = async (req, res, next) => {
  try {
    const [genre, books] = await Promise.all([
      Genre.findById(req.body.genreid).exec(),
      Book.find({ genre: req.body.genreid }).exec(),
    ]);
    if (books.length > 0) {
      return res.render('genre_delete', { title: 'Delete Genre', genre, books });
    }
    await Genre.findByIdAndDelete(req.body.genreid).exec();
    res.redirect('/catalog/genres');
  } catch (err) { next(err); }
};
exports.genre_update_get = async (req, res, next) => {
  try {
    const genre = await Genre.findById(req.params.id).exec();
    if (!genre) { const err = new Error('Genre not found'); err.status = 404; throw err; }
    res.render('genre_form', { title: 'Update Genre', genre });
  } catch (err) { next(err); }
};

// UPDATE POST
exports.genre_update_post = [
  body('name', 'Genre name required').trim().isLength({ min: 1 }).escape(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      const genre = new Genre({ name: req.body.name, _id: req.params.id });

      if (!errors.isEmpty()) {
        return res.render('genre_form', { title: 'Update Genre', genre, errors: errors.array() });
      }

      await Genre.findByIdAndUpdate(req.params.id, genre, {});
      res.redirect(genre.url);
    } catch (err) { next(err); }
  },
];

exports.genre_create_post = [
  body('name', 'Genre name required').trim().isLength({ min: 1 }).escape(),
  async (req, res, next) => {
    const errors = validationResult(req);
    const genre = new Genre({ name: req.body.name });

    if (!errors.isEmpty()) {
      return res.render('genre_form', { title: 'Create Genre', genre, errors: errors.array() });
    }

    const existing = await Genre.findOne({ name: req.body.name }).exec();
    if (existing) return res.redirect(existing.url);

    await genre.save();
    res.redirect(genre.url);
  },
];

exports.genre_list = async (req, res, next) => {
  try {
    const list = await Genre.find().sort({ name: 1 }).exec();
    res.render('genre_list', { title: 'Genre List', genre_list: list });
  } catch (err) { next(err); }
};

exports.genre_detail = async (req, res, next) => {
  try {
    const [genre, genre_books] = await Promise.all([
      Genre.findById(req.params.id).exec(),
      Book.find({ genre: req.params.id }, 'title summary').exec(),
    ]);
    if (!genre) {
      const err = new Error('Genre not found');
      err.status = 404;
      throw err;
    }
    res.render('genre_detail', { title: 'Genre Detail', genre, genre_books });
  } catch (err) { next(err); }
};



