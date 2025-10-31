// controllers/bookController.js
const Book = require("../models/book");
const Author = require("../models/author");       // keep exactly one of these
const Genre = require("../models/genre");
const BookInstance = require("../models/bookinstance");

const { body, validationResult } = require("express-validator");

// GET create
exports.book_create_get = async (req, res, next) => {
  try {
    const [authors, genres] = await Promise.all([
      Author.find().sort({ family_name: 1 }),
      Genre.find().sort({ name: 1 }),
    ]);
    res.render("book_form", { title: "Create Book", authors, genres, book: {} });
  } catch (err) { next(err); }
};

// DELETE: Book (blocked if copies exist)
exports.book_delete_get = async (req, res, next) => {
  try {
    const [book, book_instances] = await Promise.all([
      Book.findById(req.params.id).exec(),
      BookInstance.find({ book: req.params.id }, "imprint status due_back").exec(),
    ]);
    if (!book) return res.redirect("/catalog/books");
    res.render("book_delete", { title: "Delete Book", book, book_instances });
  } catch (err) { next(err); }
};

exports.book_delete_post = async (req, res, next) => {
  try {
    const [book, book_instances] = await Promise.all([
      Book.findById(req.body.bookid).exec(),
      BookInstance.find({ book: req.body.bookid }).exec(),
    ]);
    if (book_instances.length > 0) {
      return res.render("book_delete", { title: "Delete Book", book, book_instances });
    }
    await Book.findByIdAndDelete(req.body.bookid).exec();
    res.redirect("/catalog/books");
  } catch (err) { next(err); }
};


// POST create
exports.book_create_post = [
  (req, _res, next) => {
    if (!Array.isArray(req.body.genre)) req.body.genre = req.body.genre ? [req.body.genre] : [];
    next();
  },
  body("title").trim().isLength({ min: 1 }).escape().withMessage("Title required"),
  body("author").trim().isLength({ min: 1 }).escape().withMessage("Author required"),
  body("summary").trim().isLength({ min: 1 }).escape().withMessage("Summary required"),
  body("isbn").trim().isLength({ min: 1 }).escape().withMessage("ISBN required"),
  body("genre.*").escape(),
  async (req, res, next) => {
    const errors = validationResult(req);
    const book = new Book({
      title: req.body.title,
      author: req.body.author,
      summary: req.body.summary,
      isbn: req.body.isbn,
      genre: req.body.genre,
    });

    if (!errors.isEmpty()) {
      const [authors, genres] = await Promise.all([
        Author.find().sort({ family_name: 1 }),
        Genre.find().sort({ name: 1 }),
      ]);
      for (const g of genres) g.checked = book.genre.includes(g._id.toString());
      return res.render("book_form", { title: "Create Book", authors, genres, book, errors: errors.array() });
    }

    await book.save();
    res.redirect(book.url);
  },
];

// UPDATE GET
exports.book_update_get = async (req, res, next) => {
  try {
    const [book, authors, genres] = await Promise.all([
      Book.findById(req.params.id).populate("author").populate("genre").exec(),
      Author.find().sort({ family_name: 1 }).exec(),
      Genre.find().sort({ name: 1 }).exec(),
    ]);
    if (!book) {
      const err = new Error("Book not found");
      err.status = 404;
      throw err;
    }
    // mark selected genres
    const bookGenreIds = book.genre.map(g => g._id.toString());
    for (const g of genres) g.checked = bookGenreIds.includes(g._id.toString());
    res.render("book_form", { title: "Update Book", authors, genres, book });
  } catch (err) { next(err); }
};

// UPDATE POST
exports.book_update_post = [
  (req, _res, next) => {
    if (!Array.isArray(req.body.genre)) req.body.genre = req.body.genre ? [req.body.genre] : [];
    next();
  },
  body("title").trim().isLength({ min: 1 }).escape().withMessage("Title required"),
  body("author").trim().isLength({ min: 1 }).escape().withMessage("Author required"),
  body("summary").trim().isLength({ min: 1 }).escape().withMessage("Summary required"),
  body("isbn").trim().isLength({ min: 1 }).escape().withMessage("ISBN required"),
  body("genre.*").escape(),

  async (req, res, next) => {
    const errors = validationResult(req);
    const book = new Book({
      title: req.body.title,
      author: req.body.author,
      summary: req.body.summary,
      isbn: req.body.isbn,
      genre: req.body.genre,
      _id: req.params.id, // IMPORTANT, otherwise a new book will be created
    });

    if (!errors.isEmpty()) {
      const [authors, genres] = await Promise.all([
        Author.find().sort({ family_name: 1 }).exec(),
        Genre.find().sort({ name: 1 }).exec(),
      ]);
      for (const g of genres) g.checked = book.genre.includes(g._id.toString());
      return res.render("book_form", { title: "Update Book", authors, genres, book, errors: errors.array() });
    }

    await Book.findByIdAndUpdate(req.params.id, book, {});
    res.redirect(book.url);
  },
];
 
exports.index = async (req, res, next) => {
  try {
    const [
      book_count,
      book_instance_count,
      book_instance_available_count,
      author_count,
      genre_count,
    ] = await Promise.all([
      Book.countDocuments({}).exec(),
      BookInstance.countDocuments({}).exec(),
      BookInstance.countDocuments({ status: 'Available' }).exec(),
      Author.countDocuments({}).exec(),
      Genre.countDocuments({}).exec(),
    ]);

    res.render('index', {
      title: 'Local Library Home',
      data: {
        book_count,
        book_instance_count,
        book_instance_available_count,
        author_count,
        genre_count,
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.book_list = async (req, res, next) => {
  try {
    const list_books = await Book.find({}, 'title author')
      .sort({ title: 1 })
      .populate('author')
      .exec();
    res.render('book_list', { title: 'Book List', book_list: list_books });
  } catch (err) {
    next(err);
  }
};

exports.book_detail = async (req, res, next) => {
  try {
    const [book, book_instances] = await Promise.all([
      Book.findById(req.params.id).populate('author').populate('genre').exec(),
      BookInstance.find({ book: req.params.id }).exec(),
    ]);
    if (!book) {
      const err = new Error('Book not found');
      err.status = 404;
      throw err;
    }
    res.render('book_detail', { title: book.title, book, book_instances });
  } catch (err) {
    next(err);
  }
};


