// controllers/bookinstanceController.js
const BookInstance = require('../models/bookinstance');
const Book = require('../models/book');
const { body, validationResult } = require("express-validator");

// LIST
exports.bookinstance_list = async (req, res, next) => {
  try {
    const list = await BookInstance.find().populate('book').exec();
    res.render('bookinstance_list', { title: 'Book Instance List', bookinstance_list: list });
  } catch (err) { next(err); }
};

// DETAIL
exports.bookinstance_detail = async (req, res, next) => {
  try {
    const instance = await BookInstance.findById(req.params.id).populate('book').exec();
    if (!instance) {
      const err = new Error('Book copy not found');
      err.status = 404;
      throw err;
    }
    res.render('bookinstance_detail', { title: 'Copy: ' + (instance.book ? instance.book.title : 'Unknown'), bookinstance: instance });
  } catch (err) { next(err); }
};

// CREATE GET
exports.bookinstance_create_get = async (req, res, next) => {
  try {
    const books = await Book.find().sort({ title: 1 }).exec();
    res.render('bookinstance_form', { title: 'Create Book Instance', book_list: books, bookinstance: {} });
  } catch (err) { next(err); }
};

// CREATE POST
exports.bookinstance_create_post = [
  body("book").trim().isLength({ min: 1 }).escape().withMessage("Book must be specified"),
  body("imprint").trim().isLength({ min: 1 }).escape().withMessage("Imprint must be specified"),
  body("status").trim().escape(),
  body("due_back","Invalid date").optional({ values: "falsy" }).isISO8601().toDate(),

  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      const bookinstance = new BookInstance({
        book: req.body.book,
        imprint: req.body.imprint,
        status: req.body.status,
        due_back: req.body.due_back,
      });

      if (!errors.isEmpty()) {
        const books = await Book.find().sort({ title: 1 }).exec();
        return res.render("bookinstance_form", {
          title: "Create Book Instance",
          book_list: books,
          bookinstance,
          errors: errors.array(),
        });
      }

      await bookinstance.save();
      res.redirect(bookinstance.url);
    } catch (err) { next(err); }
  },
];

// UPDATE GET
exports.bookinstance_update_get = async (req, res, next) => {
  try {
    const [books, bi] = await Promise.all([
      Book.find().sort({ title: 1 }).exec(),
      BookInstance.findById(req.params.id).exec(),
    ]);
    if (!bi) { const err = new Error('BookInstance not found'); err.status = 404; throw err; }
    res.render('bookinstance_form', { title: 'Update Book Instance', book_list: books, bookinstance: bi });
  } catch (err) { next(err); }
};

// UPDATE POST
exports.bookinstance_update_post = [
  body("book").trim().isLength({ min: 1 }).escape().withMessage("Book must be specified"),
  body("imprint").trim().isLength({ min: 1 }).escape().withMessage("Imprint must be specified"),
  body("status").trim().escape(),
  body("due_back","Invalid date").optional({ values: "falsy" }).isISO8601().toDate(),

  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      const bi = new BookInstance({
        book: req.body.book,
        imprint: req.body.imprint,
        status: req.body.status,
        due_back: req.body.due_back,
        _id: req.params.id, // IMPORTANT: keep same id
      });

      if (!errors.isEmpty()) {
        const books = await Book.find().sort({ title: 1 }).exec();
        return res.render('bookinstance_form', {
          title: 'Update Book Instance',
          book_list: books,
          bookinstance: bi,
          errors: errors.array(),
        });
      }

      await BookInstance.findByIdAndUpdate(req.params.id, bi, {});
      res.redirect(bi.url);
    } catch (err) { next(err); }
  },
];

// DELETE GET
exports.bookinstance_delete_get = async (req, res, next) => {
  try {
    const bi = await BookInstance.findById(req.params.id).populate('book').exec();
    if (!bi) return res.redirect('/catalog/bookinstances');
    res.render('bookinstance_delete', { title: 'Delete Copy', bookinstance: bi });
  } catch (err) { next(err); }
};

// DELETE POST
exports.bookinstance_delete_post = async (req, res, next) => {
  try {
    await BookInstance.findByIdAndDelete(req.body.bookinstanceid).exec();
    res.redirect('/catalog/bookinstances');
  } catch (err) { next(err); }
};





