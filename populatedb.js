require('dotenv').config();
const mongoose = require('mongoose');

const Author = require('./models/author');
const Book = require('./models/book');
const BookInstance = require('./models/bookinstance');
const Genre = require('./models/genre');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected for seeding');

  // Clear old data (handy during tutorial)
  await Promise.all([
    Author.deleteMany({}),
    Book.deleteMany({}),
    BookInstance.deleteMany({}),
    Genre.deleteMany({}),
  ]);

  const [fantasy, scifi] = await Genre.create([
    { name: 'Fantasy' },
    { name: 'Science Fiction' },
  ]);

  const [tolkien, asimov] = await Author.create([
    { first_name: 'J.R.R.', family_name: 'Tolkien', date_of_birth: new Date(1892, 0, 3), date_of_death: new Date(1973, 8, 2) },
    { first_name: 'Isaac', family_name: 'Asimov', date_of_birth: new Date(1920, 0, 2), date_of_death: new Date(1992, 3, 6) },
  ]);

  const [lotr, foundation] = await Book.create([
    { title: 'The Lord of the Rings', author: tolkien._id, summary: 'Epic high-fantasy novel.', isbn: '9780261102385', genre: [fantasy._id] },
    { title: 'Foundation', author: asimov._id, summary: 'Classic science fiction saga.', isbn: '9780553293357', genre: [scifi._id] },
  ]);

  await BookInstance.create([
    { book: lotr._id, imprint: '1st ed.', status: 'Available' },
    { book: lotr._id, imprint: '2nd ed.', status: 'Loaned', due_back: new Date(Date.now() + 14*24*60*60*1000) },
    { book: foundation._id, imprint: '1st pb', status: 'Maintenance' },
  ]);

  console.log('Seed complete');
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
