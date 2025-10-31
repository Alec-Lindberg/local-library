// controllers/authorController.js
const Author = require("../models/author");
const Book = require("../models/book");
const { body, validationResult } = require("express-validator");

/* =========================
 * CREATE
 * =======================*/

// GET: render empty form
exports.author_create_get = (req, res) => {
  res.render("author_form", { title: "Create Author" });
};

// POST: create with validation/sanitization
exports.author_create_post = [
  body("first_name")
    .trim().isLength({ min: 1 }).withMessage("First name must be specified.")
    .isAlphanumeric().withMessage("First name has non-alphanumeric characters.")
    .escape(),
  body("family_name")
    .trim().isLength({ min: 1 }).withMessage("Family name must be specified.")
    .isAlphanumeric().withMessage("Family name has non-alphanumeric characters.")
    .escape(),
  body("date_of_birth", "Invalid date of birth").optional({ values: "falsy" }).isISO8601().toDate(),
  body("date_of_death", "Invalid date of death").optional({ values: "falsy" }).isISO8601().toDate(),

  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      const author = new Author({
        first_name: req.body.first_name,
        family_name: req.body.family_name,
        date_of_birth: req.body.date_of_birth,
        date_of_death: req.body.date_of_death,
      });

      if (!errors.isEmpty()) {
        return res.render("author_form", {
          title: "Create Author",
          author,
          errors: errors.array(),
        });
      }

      await author.save();
      res.redirect(author.url);
    } catch (err) { next(err); }
  },
];

/* =========================
 * LIST / DETAIL
 * =======================*/

exports.author_list = async (req, res, next) => {
  try {
    const authors = await Author.find().sort({ family_name: 1 }).exec();
    res.render("author_list", { title: "Author List", author_list: authors });
  } catch (err) { next(err); }
};

exports.author_detail = async (req, res, next) => {
  try {
    const [author, author_books] = await Promise.all([
      Author.findById(req.params.id).exec(),
      Book.find({ author: req.params.id }, "title summary").exec(),
    ]);
    if (!author) {
      const err = new Error("Author not found");
      err.status = 404;
      throw err;
    }
    res.render("author_detail", { title: "Author Detail", author, author_books });
  } catch (err) { next(err); }
};

/* =========================
 * DELETE
 * =======================*/

// GET: confirm delete (blocked if books exist)
exports.author_delete_get = async (req, res, next) => {
  try {
    const [author, authors_books] = await Promise.all([
      Author.findById(req.params.id).exec(),
      Book.find({ author: req.params.id }, "title summary").exec(),
    ]);
    if (!author) return res.redirect("/catalog/authors");
    res.render("author_delete", { title: "Delete Author", author, author_books: authors_books });
  } catch (err) { next(err); }
};

// POST: delete only if no books
exports.author_delete_post = async (req, res, next) => {
  try {
    const [author, authors_books] = await Promise.all([
      Author.findById(req.body.authorid).exec(),
      Book.find({ author: req.body.authorid }).exec(),
    ]);
    if (authors_books.length > 0) {
      return res.render("author_delete", { title: "Delete Author", author, author_books: authors_books });
    }
    await Author.findByIdAndDelete(req.body.authorid).exec();
    res.redirect("/catalog/authors");
  } catch (err) { next(err); }
};

/* =========================
 * UPDATE
 * =======================*/

// GET: render form pre-filled
exports.author_update_get = async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id).exec();
    if (!author) {
      const err = new Error("Author not found");
      err.status = 404;
      throw err;
    }
    res.render("author_form", { title: "Update Author", author });
  } catch (err) { next(err); }
};

// POST: validate/sanitize and update
exports.author_update_post = [
  body("first_name")
    .trim().isLength({ min: 1 }).withMessage("First name must be specified.")
    .isAlphanumeric().withMessage("First name has non-alphanumeric characters.")
    .escape(),
  body("family_name")
    .trim().isLength({ min: 1 }).withMessage("Family name must be specified.")
    .isAlphanumeric().withMessage("Family name has non-alphanumeric characters.")
    .escape(),
  body("date_of_birth", "Invalid date of birth").optional({ values: "falsy" }).isISO8601().toDate(),
  body("date_of_death", "Invalid date of death").optional({ values: "falsy" }).isISO8601().toDate(),

  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      const author = new Author({
        first_name: req.body.first_name,
        family_name: req.body.family_name,
        date_of_birth: req.body.date_of_birth,
        date_of_death: req.body.date_of_death,
        _id: req.params.id, // Important: keep same ID
      });

      if (!errors.isEmpty()) {
        return res.render("author_form", {
          title: "Update Author",
          author,
          errors: errors.array(),
        });
      }

      await Author.findByIdAndUpdate(req.params.id, author, {});
      res.redirect(author.url);
    } catch (err) { next(err); }
  },
];



