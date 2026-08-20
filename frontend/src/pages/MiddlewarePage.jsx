import React, { useState } from 'react';

const MiddlewarePage = () => {
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('tester');
  const [loading, setLoading] = useState(false);

  const executeApiTest = async (testName, endpoint, options = {}) => {
    setLoading(true);
    const startTime = performance.now();
    const timestamp = new Date().toISOString();

    const logEntry = {
      id: Date.now(),
      testName,
      method: options.method || 'GET',
      endpoint,
      timestamp,
      status: 'pending',
      response: null,
      duration: 0
    };

    setLogs((prev) => [logEntry, ...prev]);

    try {
      const res = await fetch(endpoint, options);
      const data = await res.json().catch(() => ({ message: 'Non-JSON response' }));
      const duration = (performance.now() - startTime).toFixed(1);

      setLogs((prev) =>
        prev.map((l) =>
          l.id === logEntry.id
            ? { ...l, status: res.status, ok: res.ok, response: data, duration }
            : l
        )
      );
    } catch (err) {
      const duration = (performance.now() - startTime).toFixed(1);
      setLogs((prev) =>
        prev.map((l) =>
          l.id === logEntry.id
            ? { ...l, status: 'ERR', ok: false, response: { error: err.message }, duration }
            : l
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const testGetBooks = () => {
    executeApiTest('Fetch All Books (Task 3)', '/api/v1/books', { method: 'GET' });
  };

  const testGetBorrowings = () => {
    executeApiTest('Fetch Borrowings (Task 3 with Mongoose Populate)', '/api/v1/borrowings', { method: 'GET' });
  };

  const testValidBorrowing = () => {
    executeApiTest('Create Borrowing Record (Task 3 & 5)', '/api/v1/borrowings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memberName: 'Amit Sharma',
        bookTitle: 'Clean Code',
        borrowDate: new Date().toISOString().split('T')[0],
        returnDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        status: 'borrowed'
      })
    });
  };

  const testValidationError = () => {
    executeApiTest('Trigger Mongoose Schema ValidationError (Task 5)', '/api/v1/test-validation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Missing required memberId, bookId, and invalid status
        borrowDate: '2026-08-20',
        returnDate: '2026-08-10', // Invalid: returnDate is before borrowDate
        status: 'invalid_status_enum'
      })
    });
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="middleware-page">
      <div className="page-header-container">
        <div>
          <h1 className="page-title">⚡ Express & Custom Middleware Monitor</h1>
          <p className="page-subtitle">
            Inspect custom request logging, error interceptors, and test backend REST endpoints in real time (Task 3 & 5)
          </p>
        </div>
        <div className="tab-pill-group">
          <button
            className={`tab-btn ${activeTab === 'tester' ? 'active' : ''}`}
            onClick={() => setActiveTab('tester')}
          >
            🧪 API Tester & Logs
          </button>
          <button
            className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            📄 Middleware Architecture
          </button>
        </div>
      </div>

      {activeTab === 'tester' && (
        <div className="middleware-grid">
          {/* Left Panel: Trigger Actions */}
          <div className="card-panel">
            <div className="panel-header">
              <h3>Interactive Endpoint Triggers</h3>
              <p>Click any test case to fire an HTTP request through Express middleware</p>
            </div>

            <div className="test-actions-list">
              <div className="test-item">
                <div className="test-info">
                  <div className="test-badges">
                    <span className="badge-get">GET</span>
                    <span className="endpoint-tag">/api/v1/books</span>
                  </div>
                  <h4>Test Request Logging & Book List</h4>
                  <p>Fires a GET request logged by <code>requestLogger</code> in terminal.</p>
                </div>
                <button className="btn-run" onClick={testGetBooks} disabled={loading}>
                  Execute →
                </button>
              </div>

              <div className="test-item">
                <div className="test-info">
                  <div className="test-badges">
                    <span className="badge-get">GET</span>
                    <span className="endpoint-tag">/api/v1/borrowings</span>
                  </div>
                  <h4>Test Borrowings + Populate</h4>
                  <p>Tests Mongoose document population across Member and Book references.</p>
                </div>
                <button className="btn-run" onClick={testGetBorrowings} disabled={loading}>
                  Execute →
                </button>
              </div>

              <div className="test-item">
                <div className="test-info">
                  <div className="test-badges">
                    <span className="badge-post">POST</span>
                    <span className="endpoint-tag">/api/v1/borrowings</span>
                  </div>
                  <h4>Test Valid Borrowing Creation</h4>
                  <p>Sends valid payload returning <code>201 Created</code> with populated record.</p>
                </div>
                <button className="btn-run" onClick={testValidBorrowing} disabled={loading}>
                  Execute →
                </button>
              </div>

              <div className="test-item highlight-error-test">
                <div className="test-info">
                  <div className="test-badges">
                    <span className="badge-post">POST</span>
                    <span className="endpoint-tag">/api/v1/test-validation</span>
                  </div>
                  <h4>Test Mongoose Validation Failure</h4>
                  <p>Sends invalid schema payload to test centralized <code>ValidationError</code> interceptor.</p>
                </div>
                <button className="btn-run btn-run-error" onClick={testValidationError} disabled={loading}>
                  Trigger Error →
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Live Response Console */}
          <div className="terminal-panel">
            <div className="terminal-header">
              <div className="terminal-dots">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
              </div>
              <span className="terminal-title">LIVE API & MIDDLEWARE OUTPUT CONSOLE</span>
              {logs.length > 0 && (
                <button className="btn-terminal-clear" onClick={clearLogs}>
                  Clear
                </button>
              )}
            </div>

            <div className="terminal-body">
              {logs.length === 0 ? (
                <div className="terminal-empty">
                  <span className="term-icon">💻</span>
                  <p>No requests executed yet.</p>
                  <span>Click any button on the left to test Express middleware execution and inspect responses.</span>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="terminal-entry">
                    <div className="entry-header">
                      <span className={`entry-method ${log.method.toLowerCase()}`}>{log.method}</span>
                      <span className="entry-endpoint">{log.endpoint}</span>
                      <span className={`entry-status ${log.ok ? 'ok' : 'err'}`}>
                        {log.status === 'pending' ? '...' : `HTTP ${log.status}`}
                      </span>
                      <span className="entry-duration">{log.duration}ms</span>
                    </div>

                    <div className="entry-meta">
                      <span className="meta-label">Middleware Log:</span>
                      <code>[{log.method}] {log.endpoint} [{log.timestamp}]</code>
                    </div>

                    <div className="entry-json">
                      <pre>{JSON.stringify(log.response, null, 2)}</pre>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div className="code-overview-container">
          <div className="code-card">
            <div className="code-header">
              <h3>1. Custom Request Logger Middleware (Task 3)</h3>
              <span className="badge-task">Task 3 Requirement</span>
            </div>
            <p className="code-desc">
              Executes on every incoming HTTP request and outputs formatted logs with timestamp.
            </p>
            <pre className="code-block">
{`// backend/server.js
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(\`[\${req.method}] \${req.originalUrl} [\${timestamp}]\`);
  next();
};

app.use(requestLogger);`}
            </pre>
          </div>

          <div className="code-card">
            <div className="code-header">
              <h3>2. Centralized Error-Handling Middleware (Task 3 & 5)</h3>
              <span className="badge-task">Task 3 & 5 Requirement</span>
            </div>
            <p className="code-desc">
              Registered at the bottom of the middleware pipeline to capture Mongoose Schema errors, duplicate keys, and invalid ObjectIds.
            </p>
            <pre className="code-block">
{`// backend/server.js
app.use((err, req, res, next) => {
  console.error(\`[ERROR] \${err.name}: \${err.message}\`);
  let statusCode = err.statusCode || 500;

  // Handle Mongoose ValidationError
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

  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default MiddlewarePage;
