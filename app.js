// 1) Load .env
require('dotenv').config();

// 2) Connect Mongoose
const mongoose = require('mongoose');
mongoose.set('strictQuery', false);

const mongoDB = process.env.MONGODB_URI;

if (!mongoDB) {
  console.error('❌ MONGODB_URI is missing. Is .env in the project root, and did you restart the server?');
} else {
  // Print a safe version (hide username & password)
  const safeURI = mongoDB.replace(/\/\/.*?:.*?@/, '//<user>:<pass>@');
  console.log('🔍 Using connection string:', safeURI);
}

mongoose
  .connect(mongoDB)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

// 3) Express setup
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

// ✅ Add these two lines
const compression = require('compression');
const helmet = require('helmet');

const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const aboutRouter = require('./routes/about');
const catalogRouter = require('./routes/catalog');

const app = express();

// ✅ Use Helmet and Compression early in the middleware chain
app.use(helmet());
app.use(compression());

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 4) Routers
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/about', aboutRouter);
app.use('/catalog', catalogRouter);

// 5) catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// 6) error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;


