import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import BooksPage from './pages/BooksPage';
import BorrowPage from './pages/BorrowPage';
import MiddlewarePage from './pages/MiddlewarePage';

// Task 2: Configure React Router with routes: /, /books, /borrow, /middleware
function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/borrow" element={<BorrowPage />} />
            <Route path="/middleware" element={<MiddlewarePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
