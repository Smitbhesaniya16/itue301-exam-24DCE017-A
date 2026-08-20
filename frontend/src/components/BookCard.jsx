import React from 'react';
import { Link } from 'react-router-dom';

// Task 1: Reusable BookCard component accepting props: title, author, category, available
const BookCard = ({ title, author, category, available, isbn }) => {
  return (
    <div className={`book-card ${available ? 'is-available' : 'is-unavailable'}`}>
      <div className="book-card-header">
        <div className="book-icon-wrapper">
          <span className="book-icon">📖</span>
        </div>
        <span className={`availability-badge ${available ? 'available' : 'unavailable'}`}>
          <span className="status-dot"></span>
          {available ? 'Available' : 'Issued'}
        </span>
      </div>

      <div className="book-card-body">
        <span className="book-card-category">{category || 'General'}</span>
        <h3 className="book-card-title" title={title}>{title}</h3>
        <p className="book-card-author">
          <span className="author-label">Author:</span> {author}
        </p>
        {isbn && <span className="book-isbn-tag">ISBN: {isbn}</span>}
      </div>

      <div className="book-card-footer">
        {available ? (
          <Link
            to={`/borrow?book=${encodeURIComponent(title)}`}
            className="btn-borrow-quick"
          >
            Borrow Now →
          </Link>
        ) : (
          <span className="badge-reserved">Currently Borrowed</span>
        )}
      </div>
    </div>
  );
};

export default BookCard;
