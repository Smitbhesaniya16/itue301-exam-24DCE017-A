import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';

// Task 4: REST API Consumption in React
const BooksPage = () => {
  // Maintain three states as specified in Task 4 instructions: data, loading, error
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterAvailability, setFilterAvailability] = useState('all');

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/v1/books');

      if (!response.ok) {
        throw new Error(`Failed to fetch books from server (${response.status} ${response.statusText})`);
      }

      const jsonResult = await response.json();

      if (jsonResult.success && Array.isArray(jsonResult.data)) {
        setData(jsonResult.data);
      } else {
        setData(jsonResult.data || jsonResult);
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An unexpected error occurred while fetching books.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Compute unique categories
  const categories = ['All', ...Array.from(new Set(data.map(b => b.category).filter(Boolean)))];

  // Filtered books
  const filteredBooks = data.filter((book) => {
    const matchesSearch =
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || book.category === selectedCategory;

    const matchesAvailability =
      filterAvailability === 'all' ||
      (filterAvailability === 'available' && book.available) ||
      (filterAvailability === 'unavailable' && !book.available);

    return matchesSearch && matchesCategory && matchesAvailability;
  });

  return (
    <div className="books-page">
      {/* Page Header */}
      <div className="page-header-container">
        <div>
          <h1 className="page-title">📚 Books Directory</h1>
          <p className="page-subtitle">Real-time repository loaded dynamically from Express Backend REST API</p>
        </div>
        <button className="btn-refresh" onClick={fetchBooks} disabled={loading} title="Reload books">
          🔄 Refresh
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="controls-panel">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, author, or ISBN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="btn-clear" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        <div className="filter-group">
          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="availability-select-wrapper">
            <select
              className="select-control"
              value={filterAvailability}
              onChange={(e) => setFilterAvailability(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="available">Available Only</option>
              <option value="unavailable">Issued / Borrowed Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task 4: Display a loading message/indicator while request is in progress */}
      {loading && (
        <div className="state-message loading-box">
          <div className="spinner"></div>
          <p><strong>Loading books...</strong> Connecting to backend REST API</p>
        </div>
      )}

      {/* Task 4: Display an error message if the request fails */}
      {error && !loading && (
        <div className="state-message error-box">
          <div className="error-icon">⚠️</div>
          <div className="error-content">
            <h3>Unable to fetch books</h3>
            <p>{error}</p>
            <button className="btn-retry" onClick={fetchBooks}>
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Task 4: Display book data after successful request */}
      {!loading && !error && (
        <div>
          <div className="results-count">
            Showing <strong>{filteredBooks.length}</strong> of {data.length} books
          </div>

          {filteredBooks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No books match your criteria</h3>
              <p>Try clearing filters or search query to view all books.</p>
              <button
                className="btn-clear-filters"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setFilterAvailability('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="book-grid">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book._id || book.id || book.isbn}
                  title={book.title}
                  author={book.author}
                  category={book.category || 'General'}
                  available={book.available}
                  isbn={book.isbn}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BooksPage;
