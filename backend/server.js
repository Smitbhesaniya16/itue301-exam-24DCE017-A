const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config(); // Backup check for local backend .env

const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/library_db';

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Task 3: Custom requestLogger Middleware
// Format: [METHOD] [PATH] [TIMESTAMP]
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.originalUrl} [${timestamp}]`);
  next();
};

// Apply requestLogger globally
app.use(requestLogger);

// In-memory fallback books array (for Task 3 offline testing requirement)
const initialBooks = [
  { _id: '1', title: 'Clean Code', author: 'Robert C. Martin', category: 'Software Engineering', isbn: '9780132350884', available: true },
  { _id: '2', title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', category: 'Web Development', isbn: '9780596517748', available: false },
  { _id: '3', title: 'Design Patterns', author: 'Erich Gamma et al.', category: 'Computer Science', isbn: '9780201633610', available: true },
  { _id: '4', title: 'Node.js Design Patterns', author: 'Mario Casciaro', category: 'Backend Development', isbn: '9781839214110', available: true }
];

const initialBorrowings = [
  {
    _id: '101',
    memberName: 'Rahul Patel',
    bookTitle: 'JavaScript: The Good Parts',
    borrowDate: '2026-08-01',
    returnDate: '2026-08-15',
    status: 'borrowed'
  }
];

let isDbConnected = false;

// Seed initial books into MongoDB if DB is empty
const seedDatabase = async () => {
  try {
    const count = await Book.countDocuments();
    if (count === 0) {
      await Book.insertMany(initialBooks.map(b => ({
        title: b.title,
        author: b.author,
        category: b.category,
        isbn: b.isbn,
        available: b.available
      })));
      console.log('Database seeded with initial books successfully.');
    }
  } catch (err) {
    console.error('Database seeding error:', err.message);
  }
};

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(async () => {
    isDbConnected = true;
    console.log(`Successfully connected to MongoDB at ${MONGO_URI}`);
    await seedDatabase();
  })
  .catch((err) => {
    console.warn(`MongoDB Connection Warning: ${err.message}`);
    console.warn('Backend operating in hybrid mode (using DB when connected, fallback in-memory arrays if unavailable).');
  });

// --- REST API ENDPOINTS ---

// Task 3 & 4: GET /api/v1/books
app.get('/api/v1/books', async (req, res, next) => {
  try {
    if (isDbConnected && mongoose.connection.readyState === 1) {
      const books = await Book.find();
      return res.status(200).json({ success: true, count: books.length, data: books });
    }
    // Fallback in-memory response
    res.status(200).json({ success: true, count: initialBooks.length, data: initialBooks });
  } catch (err) {
    next(err);
  }
});

// Helper POST /api/v1/books
app.post('/api/v1/books', async (req, res, next) => {
  try {
    const { title, author, category, isbn, available } = req.body;
    if (isDbConnected && mongoose.connection.readyState === 1) {
      const newBook = await Book.create({ title, author, category, isbn, available });
      return res.status(201).json({ success: true, data: newBook });
    }
    const newBook = { _id: String(Date.now()), title, author, category, isbn, available: available ?? true };
    initialBooks.push(newBook);
    res.status(201).json({ success: true, data: newBook });
  } catch (err) {
    next(err);
  }
});

// Task 3: GET /api/v1/borrowings
app.get('/api/v1/borrowings', async (req, res, next) => {
  try {
    if (isDbConnected && mongoose.connection.readyState === 1) {
      const borrowings = await Borrowing.find()
        .populate('memberId', 'name email department')
        .populate('bookId', 'title author category');
      return res.status(200).json({ success: true, count: borrowings.length, data: borrowings });
    }
    res.status(200).json({ success: true, count: initialBorrowings.length, data: initialBorrowings });
  } catch (err) {
    next(err);
  }
});

// Task 3 & 5: POST /api/v1/borrowings
app.post('/api/v1/borrowings', async (req, res, next) => {
  try {
    const { memberId, bookId, memberName, bookTitle, borrowDate, returnDate, status } = req.body;

    if (isDbConnected && mongoose.connection.readyState === 1) {
      // Validate or handle Mongoose reference insertion
      let mId = memberId;
      let bId = bookId;

      // Helper: If raw memberName/bookTitle supplied instead of IDs, auto-create/find
      if (!mId && memberName) {
        let member = await Member.findOne({ name: memberName });
        if (!member) {
          member = await Member.create({
            name: memberName,
            email: `${memberName.toLowerCase().replace(/\s+/g, '.')}@univ.edu`,
            department: 'Computer Engineering'
          });
        }
        mId = member._id;
      }

      if (!bId && bookTitle) {
        let book = await Book.findOne({ title: bookTitle });
        if (!book) {
          book = await Book.create({
            title: bookTitle,
            author: 'Unknown Author',
            category: 'General',
            available: false
          });
        }
        bId = book._id;
      }

      const newBorrowing = await Borrowing.create({
        memberId: mId,
        bookId: bId,
        borrowDate: borrowDate || new Date(),
        returnDate: returnDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        status: status || 'borrowed'
      });

      const populated = await Borrowing.findById(newBorrowing._id)
        .populate('memberId', 'name email department')
        .populate('bookId', 'title author category');

      return res.status(201).json({ success: true, message: 'Borrowing record created successfully', data: populated });
    }

    // In-memory fallback create
    if (!memberName || !bookTitle) {
      const err = new Error('Member name and Book title are required');
      err.statusCode = 400;
      throw err;
    }

    const newRecord = {
      _id: String(Date.now()),
      memberName,
      bookTitle,
      borrowDate: borrowDate || new Date().toISOString().split('T')[0],
      returnDate: returnDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: status || 'borrowed'
    };
    initialBorrowings.push(newRecord);
    res.status(201).json({ success: true, message: 'Borrowing record created', data: newRecord });
  } catch (err) {
    next(err);
  }
});

// Helper & Task 5 validation test endpoints:
app.get('/api/v1/members', async (req, res, next) => {
  try {
    if (isDbConnected && mongoose.connection.readyState === 1) {
      const members = await Member.find();
      return res.status(200).json({ success: true, count: members.length, data: members });
    }
    res.status(200).json({ success: true, data: [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/v1/members', async (req, res, next) => {
  try {
    const member = await Member.create(req.body);
    res.status(201).json({ success: true, data: member });
  } catch (err) {
    next(err);
  }
});

// Task 5: Endpoint to explicitly test and demonstrate Mongoose Schema Validation Failures
app.post('/api/v1/test-validation', async (req, res, next) => {
  try {
    // Attempting to create a borrowing with missing/invalid fields to trigger Mongoose validation error
    const testDoc = new Borrowing(req.body);
    await testDoc.validate();
    res.status(200).json({ success: true, message: 'Validation passed successfully' });
  } catch (err) {
    next(err);
  }
});

// Task 3: Global Error-Handling Middleware (must be registered last)
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.name}: ${err.message}`);

  let statusCode = err.statusCode || 500;
  let errorMessage = err.message || 'Internal Server Error';

  // Handle Mongoose Validation Error (Task 5 requirement)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.keys(err.errors).reduce((acc, key) => {
      acc[key] = err.errors[key].message;
      return acc;
    }, {});
    return res.status(statusCode).json({
      success: false,
      error: 'Schema Validation Error',
      details: errors
    });
  }

  // Handle Duplicate Key Error (e.g. unique email or isbn)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    return res.status(statusCode).json({
      success: false,
      error: 'Duplicate Key Error',
      message: `A record with this ${field} already exists.`
    });
  }

  // Handle CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    statusCode = 400;
    return res.status(statusCode).json({
      success: false,
      error: 'Invalid ID Format',
      message: `Invalid format for field '${err.path}'`
    });
  }

  // Standard error response without exposing raw error stack to client
  res.status(statusCode).json({
    success: false,
    error: errorMessage
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
