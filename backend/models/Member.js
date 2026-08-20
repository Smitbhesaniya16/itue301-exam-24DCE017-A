const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Member name is required'],
    trim: true,
    minlength: [2, 'Member name must be at least 2 characters long']
  },
  email: {
    type: String,
    required: [true, 'Member email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Member department is required'],
    trim: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
