import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

// Task 2: BorrowPage with controlled form and state management
const BorrowPage = () => {
  const [searchParams] = useSearchParams();
  const prefilledBook = searchParams.get('book') || '';

  // Use useState to manage form data (at least two state values used meaningfully)
  const [formData, setFormData] = useState({
    memberName: '',
    bookTitle: prefilledBook || '',
    borrowDate: new Date().toISOString().split('T')[0],
    returnDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  });

  const [availableBooks, setAvailableBooks] = useState([]);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load available book suggestions
  useEffect(() => {
    fetch('/api/v1/books')
      .then((res) => res.json())
      .then((json) => {
        if (json.data) {
          setAvailableBooks(json.data);
        }
      })
      .catch(() => {});
  }, []);

  // Update bookTitle if URL param changes
  useEffect(() => {
    if (prefilledBook) {
      setFormData((prev) => ({ ...prev, bookTitle: prefilledBook }));
    }
  }, [prefilledBook]);

  // Controlled component input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  // Quick preset helper for return date
  const setReturnDays = (days) => {
    const borrowTime = new Date(formData.borrowDate || Date.now()).getTime();
    const newReturn = new Date(borrowTime + days * 86400000).toISOString().split('T')[0];
    setFormData((prev) => ({ ...prev, returnDate: newReturn }));
  };

  // Form submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch('/api/v1/borrowings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to submit borrowing record.');
      }

      setSubmitStatus({
        type: 'success',
        title: 'Borrow Request Issued Successfully!',
        message: `Book "${formData.bookTitle}" has been recorded for ${formData.memberName}.`,
        details: data.data
      });

      // Reset form
      setFormData({
        memberName: '',
        bookTitle: '',
        borrowDate: new Date().toISOString().split('T')[0],
        returnDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Error creating borrowing record in backend.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="borrow-page">
      <div className="page-header-container">
        <div>
          <h1 className="page-title">📝 Issue & Borrow Book</h1>
          <p className="page-subtitle">Submit member borrowing transactions with real-time reactive preview</p>
        </div>
      </div>

      {submitStatus && (
        <div className={`alert-banner ${submitStatus.type}`}>
          <div className="alert-icon">{submitStatus.type === 'success' ? '🎉' : '⚠️'}</div>
          <div className="alert-content">
            <h4>{submitStatus.title}</h4>
            <p>{submitStatus.message}</p>
          </div>
          <button className="btn-close-alert" onClick={() => setSubmitStatus(null)}>✕</button>
        </div>
      )}

      <div className="form-container">
        {/* Controlled Form Section */}
        <div className="form-card">
          <div className="card-header">
            <h3>Borrow Transaction Details</h3>
            <p>Fill in member and book information</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="memberName">
                Member Full Name <span className="req">*</span>
              </label>
              <div className="input-with-icon">
                <span className="field-icon">👤</span>
                <input
                  type="text"
                  id="memberName"
                  name="memberName"
                  className="form-control"
                  value={formData.memberName}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Patel"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="bookTitle">
                Book Title <span className="req">*</span>
              </label>
              <div className="input-with-icon">
                <span className="field-icon">📖</span>
                <input
                  type="text"
                  id="bookTitle"
                  name="bookTitle"
                  list="bookSuggestions"
                  className="form-control"
                  value={formData.bookTitle}
                  onChange={handleChange}
                  placeholder="Type or select a book..."
                  required
                />
                <datalist id="bookSuggestions">
                  {availableBooks.map((b) => (
                    <option key={b._id || b.isbn || b.title} value={b.title}>
                      {b.author} ({b.category})
                    </option>
                  ))}
                </datalist>
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="borrowDate">
                  Borrow Date <span className="req">*</span>
                </label>
                <input
                  type="date"
                  id="borrowDate"
                  name="borrowDate"
                  className="form-control"
                  value={formData.borrowDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="returnDate">
                  Return Due Date <span className="req">*</span>
                </label>
                <input
                  type="date"
                  id="returnDate"
                  name="returnDate"
                  className="form-control"
                  value={formData.returnDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Quick date presets */}
            <div className="date-presets">
              <span className="preset-label">Duration Presets:</span>
              <button type="button" className="btn-preset" onClick={() => setReturnDays(7)}>+7 Days</button>
              <button type="button" className="btn-preset active" onClick={() => setReturnDays(14)}>+14 Days</button>
              <button type="button" className="btn-preset" onClick={() => setReturnDays(30)}>+30 Days</button>
            </div>

            <button type="submit" className="btn-submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>⏳ Submitting Record...</>
              ) : (
                <>🚀 Submit Borrow Transaction</>
              )}
            </button>
          </form>
        </div>

        {/* Task 2 Requirement: Interactive Digital Borrowing Pass / Live State Preview */}
        <div className="preview-container">
          <div className="live-preview-box ticket-card">
            <div className="ticket-header">
              <div className="ticket-chip">DIGITAL BORROWING PASS</div>
              <span className="ticket-badge">LIVE PREVIEW</span>
            </div>

            <div className="ticket-body">
              <div className="ticket-row highlight-row">
                <span className="ticket-label">Member Name</span>
                <span className="ticket-value member-value">
                  {formData.memberName || '— Awaiting Input —'}
                </span>
              </div>

              <div className="ticket-row">
                <span className="ticket-label">Selected Book</span>
                <span className="ticket-value book-value">
                  {formData.bookTitle || '— Awaiting Selection —'}
                </span>
              </div>

              <div className="ticket-meta-grid">
                <div>
                  <span className="ticket-label">Issued On</span>
                  <span className="ticket-value date-val">{formData.borrowDate}</span>
                </div>
                <div>
                  <span className="ticket-label">Return Due</span>
                  <span className="ticket-value date-val due">{formData.returnDate}</span>
                </div>
              </div>

              <div className="ticket-row status-row">
                <span className="ticket-label">Transaction Status</span>
                <span className="ticket-status-pill">
                  <span className="status-dot"></span> Active Borrowing
                </span>
              </div>
            </div>

            <div className="ticket-footer">
              <div className="barcode-simulation">
                <span>||| | ||||| || |||| ||| ||||| ||| |</span>
              </div>
              <p className="ticket-note">Updates automatically in real time as you type (Task 2 Reactive State)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowPage;
