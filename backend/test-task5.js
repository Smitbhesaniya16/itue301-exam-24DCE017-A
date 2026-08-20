const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

console.log('=== RUNNING TASK 5 MONGOOSE SCHEMA VALIDATION TESTS ===\n');

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    failCount++;
  }
}

async function runTests() {
  // Test 1: Member missing required fields
  try {
    const invalidMember = new Member({});
    await invalidMember.validate();
    assert(false, 'Member should fail validation when required fields are missing');
  } catch (err) {
    assert(err.name === 'ValidationError', 'Member fails validation with ValidationError on missing fields');
    assert(err.errors.name !== undefined, 'Member validation catches missing name');
    assert(err.errors.email !== undefined, 'Member validation catches missing email');
    assert(err.errors.department !== undefined, 'Member validation catches missing department');
  }

  // Test 2: Member invalid email regex
  try {
    const invalidEmailMember = new Member({
      name: 'John Doe',
      email: 'not-an-email',
      department: 'IT'
    });
    await invalidEmailMember.validate();
    assert(false, 'Member should fail validation for invalid email format');
  } catch (err) {
    assert(err.name === 'ValidationError' && err.errors.email !== undefined, 'Member validates email regex');
  }

  // Test 3: Book missing required fields
  try {
    const invalidBook = new Book({});
    await invalidBook.validate();
    assert(false, 'Book should fail validation when required fields are missing');
  } catch (err) {
    assert(err.name === 'ValidationError', 'Book fails validation on missing title/author/category');
    assert(err.errors.title !== undefined, 'Book validation catches missing title');
    assert(err.errors.author !== undefined, 'Book validation catches missing author');
  }

  // Test 4: Borrowing returnDate before borrowDate
  try {
    const invalidBorrowing = new Borrowing({
      memberId: '507f1f77bcf86cd799439011',
      bookId: '507f1f77bcf86cd799439012',
      borrowDate: new Date('2026-08-20'),
      returnDate: new Date('2026-08-10'), // Before borrowDate
      status: 'borrowed'
    });
    await invalidBorrowing.validate();
    assert(false, 'Borrowing should fail when returnDate is before borrowDate');
  } catch (err) {
    assert(err.name === 'ValidationError' && err.errors.returnDate !== undefined, 'Borrowing custom validator catches returnDate < borrowDate');
  }

  // Test 5: Borrowing invalid enum status
  try {
    const invalidStatusBorrowing = new Borrowing({
      memberId: '507f1f77bcf86cd799439011',
      bookId: '507f1f77bcf86cd799439012',
      borrowDate: new Date('2026-08-20'),
      returnDate: new Date('2026-08-25'),
      status: 'invalid_status'
    });
    await invalidStatusBorrowing.validate();
    assert(false, 'Borrowing should fail on invalid enum value');
  } catch (err) {
    assert(err.name === 'ValidationError' && err.errors.status !== undefined, 'Borrowing validates status enum values (borrowed, returned, overdue)');
  }

  // Test 6: Valid Borrowing document passes validation
  try {
    const validBorrowing = new Borrowing({
      memberId: '507f1f77bcf86cd799439011',
      bookId: '507f1f77bcf86cd799439012',
      borrowDate: new Date('2026-08-20'),
      returnDate: new Date('2026-08-27'),
      status: 'borrowed'
    });
    await validBorrowing.validate();
    assert(true, 'Valid borrowing document passes schema validation');
  } catch (err) {
    assert(false, `Valid borrowing document should pass, but threw: ${err.message}`);
  }

  console.log(`\n=== RESULTS: ${passCount} PASSED, ${failCount} FAILED ===`);
}

runTests();
